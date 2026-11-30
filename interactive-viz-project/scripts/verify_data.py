"""Independent checks of every published numeric series against source records.
Does not import the exporter or reuse its aggregation/variance functions.
"""
import argparse
import json
from pathlib import Path
import zipfile

import numpy as np
import pandas as pd
from scipy.stats import t

SPECS = {
    'Depression': ('V07655', ['V00989', 'V00991', 'V00992'], 'V01013', 'V00995'),
    'Generalized anxiety': ('V07613', ['V01867', 'V01869', 'V01870'], 'V01891', 'V01874'),
    'Panic disorder': ('V07716', ['V01350', 'V01352', 'V01353'], 'V01394', 'V01357'),
    'Social phobia': ('V07748', ['V01576', 'V01578', 'V01579'], 'V01621', 'V01583'),
    'Agoraphobia': ('V07513', ['V01689', 'V01691', 'V01692'], 'V01734', 'V01697'),
    'PTSD': ('V07725', ['V04034', 'V04036', 'V04037'], 'V04040', None),
}
DOMAINS = ['Home management', 'Close relationships', 'Social life']
ROOT = Path(__file__).resolve().parents[1]


def independent_estimate(frame, values, mask, design, ceiling=1):
    weight, stratum, cluster = [frame[col].to_numpy() for col in design]
    values = np.asarray(values, dtype=float)
    active = np.asarray(mask) & np.isfinite(values)
    n = int(active.sum())
    if n < 30:
        return {'n': n, 'estimate': None, 'lower': None, 'upper': None}
    denominator = weight[active].sum()
    estimate = float((weight[active] * values[active]).sum() / denominator)
    influence = np.zeros(len(frame))
    influence[active] = weight[active] * (values[active] - estimate) / denominator
    variance, df = 0., 0
    for key in np.unique(stratum):
        in_stratum = stratum == key
        totals = np.array([influence[in_stratum & (cluster == psu)].sum()
                           for psu in np.unique(cluster[in_stratum])])
        m = len(totals)
        if m < 2:
            raise ValueError('A stratum has fewer than two clusters.')
        variance += m / (m - 1) * ((totals - totals.mean()) ** 2).sum()
        df += m - 1
    margin = float(t.ppf(.975, df) * np.sqrt(variance))
    return {'n': n, 'estimate': estimate, 'lower': max(0, estimate - margin),
            'upper': min(ceiling, estimate + margin)}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--cpes', type=Path, required=True)
    parser.add_argument('--nsduh', type=Path, required=True)
    parser.add_argument('--data', type=Path, default=ROOT / 'site/data/aggregates.json')
    parser.add_argument('--report', type=Path, required=True)
    args = parser.parse_args()
    published = json.loads(args.data.read_text())
    columns = {'NCNLWTLG', 'SESTRAT', 'SECLUSTR'}
    for diagnosis, scores, care, lifetime in SPECS.values():
        columns.update([diagnosis, *scores, care])
        if lifetime:
            columns.add(lifetime)
    with pd.read_stata(args.cpes, iterator=True) as reader:
        variable_labels = reader.variable_labels()
    raw = pd.read_stata(args.cpes, columns=sorted(columns), convert_categoricals=False)
    cp = raw.loc[raw.NCNLWTLG > 0].copy()
    with zipfile.ZipFile(args.nsduh) as archive:
        with archive.open('NSDUH_2024_Tab.txt') as stream:
            ns = pd.read_csv(stream, sep='\t', na_values=['.'], usecols=[
                'IRAMDEYR', 'IRAMDEIMP', 'IRINSUR4', 'ATXMDEYR', 'ARXMDEYR',
                'ANALWT2_C', 'VESTR_C', 'VEREP'])
    mismatches, checked = [], 0

    def compare(name, actual, expected):
        nonlocal checked
        for field, value in expected.items():
            checked += 1
            observed = actual[field]
            match = observed is None if value is None else (observed is not None and np.isclose(observed, value, atol=1e-10, rtol=1e-10))
            if not match:
                mismatches.append({'series': name, 'field': field, 'published': observed, 'raw': value})

    cd = ['NCNLWTLG', 'SESTRAT', 'SECLUSTR']
    nd = ['ANALWT2_C', 'VESTR_C', 'VEREP']
    flags = {name: cp[spec[0]].eq(1) for name, spec in SPECS.items()}
    means = []
    for name, (diagnosis, scores, care_col, lifetime) in SPECS.items():
        valid = flags[name] & cp[scores].ge(0).all(axis=1) & cp[scores].le(10).all(axis=1)
        for domain, col in zip(DOMAINS, scores):
            row = next(r for r in published['domainScores'] if r['disorder'] == name and r['domain'] == domain)
            result = independent_estimate(cp, cp[col], valid, cd, 10)
            compare(name + '/' + domain, row, result)
            shares = []
            for score in range(11):
                share = float(cp.loc[valid & cp[col].eq(score), 'NCNLWTLG'].sum() / cp.loc[valid, 'NCNLWTLG'].sum())
                shares.append(share)
                compare(name + '/' + domain + '/score ' + str(score), {'value': row['distribution'][score]}, {'value': share})
            compare(name + '/' + domain + '/distribution mean', {'mean': sum(i * x for i, x in enumerate(shares))}, {'mean': row['estimate']})
            only_domain = flags[name] & cp[col].between(0, 10)
            means.append({'disorder': name, 'domain': domain, 'n': result['n'], 'mean': result['estimate'],
                          'domain_only_n': int(only_domain.sum()),
                          'domain_only_mean': float(np.average(cp.loc[only_domain, col], weights=cp.loc[only_domain, 'NCNLWTLG']))})
        care = cp[care_col].map({1: 1., 5: 0.})
        if lifetime:
            care.loc[cp[care_col].isna() & cp[lifetime].eq(5)] = 0.
        for other in SPECS:
            if other == name:
                continue
            row = next(r for r in published['overlap'] if r['disorder'] == name and r['other'] == other)
            compare(name + '/' + other, row['overlap'], independent_estimate(cp, flags[other], flags[name], cd))
            masks = [flags[name] & flags[other], flags[name] & ~flags[other], flags[name]]
            for record, mask in zip(row['care'], masks):
                compare(name + '/' + other + '/' + record['group'], record, independent_estimate(cp, care, mask, cd))
                compare(name + '/case count', record, {'case_n': int(mask.sum())})
    known = ns.ATXMDEYR.isin([0, 1]) & ns.ARXMDEYR.isin([0, 1])
    adult_mde = ns.IRAMDEYR.eq(1)
    contact, medication = ns.ATXMDEYR.eq(1), ns.ARXMDEYR.eq(1)
    care_flags = [contact & medication, contact & ~medication, ~contact & medication, ~contact & ~medication]
    complete = adult_mde & known & ns.IRAMDEIMP.isin([0, 1]) & ns.IRINSUR4.isin([1, 2])
    impairment_masks = {'All impairment levels': ns.IRAMDEIMP.isin([0, 1]), 'Severe impairment': ns.IRAMDEIMP.eq(1), 'No severe impairment': ns.IRAMDEIMP.eq(0)}
    for row in published['insurance']:
        code = 1 if row['insurance'] == 'Insured' else 2
        base = complete & impairment_masks[row['impairment']]
        group = base & ns.IRINSUR4.eq(code)
        values = ns.IRINSUR4.eq(code).astype(float).where(base)
        compare(row['insurance'] + '/population', row['population'], independent_estimate(ns, values, base, nd))
        for record, flag in zip(row['care'], care_flags):
            compare(row['insurance'] + '/' + record['group'], record,
                    independent_estimate(ns, flag.astype(float).where(known), group, nd))
        compare(row['insurance'] + '/all cases', row,
                {'case_n': int((adult_mde & impairment_masks[row['impairment']] & ns.IRINSUR4.eq(code)).sum())})
    for row in published['flow']:
        mask = complete & ns.IRAMDEIMP.eq(row['impairment']) & ns.IRINSUR4.eq(row['insurance']) & (contact | medication).eq(bool(row['care']))
        share = float(ns.loc[mask, 'ANALWT2_C'].sum() / ns.loc[complete, 'ANALWT2_C'].sum())
        compare('flow/' + str((row['impairment'], row['insurance'], row['care'])), row, {'n': int(mask.sum()), 'share': share})
    for row in published.get('careFlow', []):
        parent = complete & ns.IRAMDEIMP.eq(row['impairment']) & ns.IRINSUR4.eq(row['insurance'])
        mask = parent & care_flags[row['care']]
        share = float(ns.loc[mask, 'ANALWT2_C'].sum() / ns.loc[complete, 'ANALWT2_C'].sum())
        compare('detailed care/' + str((row['impairment'], row['insurance'], row['care'])), row,
                {'n': int(mask.sum()), 'parent_n': int(parent.sum()),
                 'share': share if parent.sum() >= 30 else None})
    report = {'checks': checked, 'mismatches': mismatches, 'cpes_source_rows': len(raw),
              'cpes_analysis_rows': len(cp), 'nsduh_source_rows': len(ns),
              'nsduh_flow_rows': int(complete.sum()), 'domain_means': means,
              'variable_labels': {col: variable_labels[col] for spec in SPECS.values() for col in [spec[0], *spec[1]]}}
    args.report.parent.mkdir(parents=True, exist_ok=True)
    args.report.write_text(json.dumps(report, indent=2) + '\n')
    print(f'{checked} comparisons; {len(mismatches)} mismatches.')
    print(pd.DataFrame(means).pivot(index='disorder', columns='domain', values='mean').round(4).to_string())
    if mismatches:
        raise SystemExit(1)


if __name__ == '__main__':
    main()
