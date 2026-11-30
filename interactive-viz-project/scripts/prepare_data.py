"""Build aggregate website data; never copy respondent-level records to site/.

Uses the static project's documented variable mappings and design estimator.
Run from any directory; source files remain outside the published site.
"""
import argparse
import json
from pathlib import Path
import zipfile

import numpy as np
import pandas as pd
from scipy.stats import t

ROOT = Path(__file__).resolve().parents[1]
LABELS = ['Depression', 'Generalized anxiety', 'Panic disorder', 'Social phobia', 'Agoraphobia', 'PTSD']
DOMAINS = ['Home management', 'Close relationships', 'Social life']
MIN_N = 30  # Display safeguard, not a claim of statistical reliability.


# Variable mappings and survey estimator copied explicitly from the existing
# static analysis. No notebook parsing or dynamic execution is needed.
DISORDERS = {
    "Major depressive disorder": {
        "diagnosis": "V07655", "social": "V00992",
        "domains": ["V00989", "V00991", "V00992"],
        "professional_care": "V01013", "ever_help": "V00995",
    },
    "Generalized anxiety disorder": {
        "diagnosis": "V07613", "social": "V01870",
        "domains": ["V01867", "V01869", "V01870"],
        "professional_care": "V01891", "ever_help": "V01874",
    },
    "Panic disorder": {
        "diagnosis": "V07716", "social": "V01353",
        "domains": ["V01350", "V01352", "V01353"],
        "professional_care": "V01394", "ever_help": "V01357",
    },
    "Social phobia": {
        "diagnosis": "V07748", "social": "V01579",
        "domains": ["V01576", "V01578", "V01579"],
        "professional_care": "V01621", "ever_help": "V01583",
    },
    "Agoraphobia without panic disorder": {
        "diagnosis": "V07513", "social": "V01692",
        "domains": ["V01689", "V01691", "V01692"],
        "professional_care": "V01734", "ever_help": "V01697",
    },
    "PTSD": {
        "diagnosis": "V07725", "social": "V04037",
        "domains": ["V04034", "V04036", "V04037"],
        "professional_care": "V04040", "ever_help": None,
    },
}

def survey_mean(frame, values, domain=None, *, weight, strata, cluster):
    """
    Calculate a weighted mean and a 95% CI using the survey design.

    Use Taylor linearization and keep the full sample when estimating a
    subgroup.

    Inputs:
      frame (pd.DataFrame): the full analysis pool with design columns.
      values (pd.Series): the answer for each respondent; missing answers
        are left out of the mean.
      domain (pd.Series of bool or None): the subgroup to estimate for;
        None uses everyone.
      weight, strata, cluster (str): the names of the survey weight,
        stratum, and sampling-cluster columns in frame.

    Returns:
      (dict) the estimate, standard error, lower and upper 95% bounds,
        respondent count n, and design degrees of freedom.

    Raises ValueError for invalid weights, missing design identifiers, an
    empty domain, or a stratum with a single sampling cluster.
    """
    # domain selects a subgroup; only its non-missing answers enter the mean.
    y = pd.Series(values, index=frame.index, dtype=float)
    active = y.notna()
    if domain is not None:
        active &= (pd.Series(domain, index=frame.index)
                   .fillna(False).astype(bool))
    w = frame[weight].astype(float)
    if not np.isfinite(w).all() or not w.gt(0).all():
        raise ValueError("Use a full analysis pool with finite, positive "
                         "survey weights.")
    if frame[[strata, cluster]].isna().any().any():
        raise ValueError("Missing survey design identifiers need "
                         "investigation.")
    denominator = w.loc[active].sum()
    if denominator <= 0:
        raise ValueError("No valid weighted observations in the requested "
                         "domain.")
    # For 0/1 answers, a weighted mean is the estimated population proportion.
    estimate = float(np.average(y.loc[active], weights=w.loc[active]))
    # Other respondents contribute zero here but stay in the sampling design.
    residual = (y - estimate).where(active, 0.0)
    # Estimate variation between clusters within each sampling stratum.
    design = frame[[strata, cluster]].copy()
    design["linearized"] = w * residual / denominator
    psu_totals = (design.groupby([strata, cluster], observed=True)
                  ["linearized"].sum())
    components = psu_totals.groupby(level=0).agg(["count", "sum"])
    if components["count"].lt(2).any():
        raise ValueError("A single-PSU stratum needs a documented variance "
                         "treatment.")
    centered = psu_totals - psu_totals.groupby(level=0).transform("mean")
    square_sums = centered.pow(2).groupby(level=0).sum()
    m = components["count"]
    # Combine the stratum contributions to calculate the standard error.
    variance = float((m / (m - 1) * square_sums).sum())
    se = float(np.sqrt(max(variance, 0)))
    # The survey design determines the t multiplier for a 95% interval.
    degrees_freedom = int((m - 1).sum())
    critical = float(t.ppf(0.975, degrees_freedom))
    return {
        "estimate": estimate, "se": se,
        "lower": estimate - critical * se, "upper": estimate + critical * se,
        "n": int(active.sum()), "design_df": degrees_freedom,
    }

CPES_DESIGN = {"weight": "NCNLWTLG", "strata": "SESTRAT",
               "cluster": "SECLUSTR"}

NSDUH_DESIGN = {"weight": "ANALWT2_C", "strata": "VESTR_C",
                "cluster": "VEREP"}

def definitions():
    """Return the explicit mappings above for the preparation functions."""
    return {'DISORDERS': DISORDERS, 'survey_mean': survey_mean,
            'CPES_DESIGN': CPES_DESIGN, 'NSDUH_DESIGN': NSDUH_DESIGN}


def summarize(frame, values, group, design, estimator, proportion=True):
    """Suppress small/empty domains and retain denominators and uncertainty."""
    active = group & values.notna()
    n = int(active.sum())
    if n < MIN_N:
        return {'n': n, 'estimate': None, 'lower': None, 'upper': None}
    result = estimator(frame, values, group, **design)
    return {'n': n, 'estimate': result['estimate'],
            'lower': max(0, result['lower']),
            'upper': min(1 if proportion else 10, result['upper'])}


def build(cpes_raw, nsduh, defs):
    specs = defs['DISORDERS']
    mean = defs['survey_mean']
    cd, nd = defs['CPES_DESIGN'], defs['NSDUH_DESIGN']
    cpes = cpes_raw.loc[cpes_raw.NCNLWTLG.gt(0)].copy()
    if cpes.empty:
        raise ValueError('No positive CPES combined weights.')
    flags, care = {}, {}
    for label, spec in zip(LABELS, specs.values()):
        diagnosis = cpes[spec['diagnosis']]
        if not diagnosis.isin([1, 5]).all():
            raise ValueError('Unexpected diagnosis codes; investigate missing values.')
        flags[label] = diagnosis.eq(1)
        observed = cpes[spec['professional_care']]
        values = observed.map({1: 1., 5: 0.})
        if spec['ever_help']:
            never = cpes[spec['ever_help']].eq(5)
            if (never & observed.eq(1)).any():
                raise ValueError('Conflicting lifetime and past-year care responses.')
            values = values.mask(observed.isna() & never, 0.)
        care[label] = values
    overlap, domains = [], []
    for label, spec in zip(LABELS, specs.values()):
        cases = flags[label]
        for other in LABELS:
            if other == label:
                continue
            entry = {'disorder': label, 'other': other,
                     'overlap': summarize(cpes, flags[other].astype(float), cases, cd, mean),
                     'care': []}
            for title, group in [('With selected disorder', cases & flags[other]),
                                 ('Without selected disorder', cases & ~flags[other]),
                                 ('All base-disorder cases', cases)]:
                entry['care'].append({'group': title, 'case_n': int(group.sum()),
                                      **summarize(cpes, care[label], group, cd, mean)})
            overlap.append(entry)
        # Common respondents across domains make domain switches comparable.
        scores = cpes[spec['domains']]
        eligible = cases & scores.apply(lambda s: s.between(0, 10)).all(axis=1)
        for domain, column in zip(DOMAINS, spec['domains']):
            values = cpes[column].where(eligible)
            row = {'disorder': label, 'domain': domain,
                   **summarize(cpes, values, eligible, cd, mean, proportion=False)}
            row['distribution'] = [summarize(cpes, values.eq(score).astype(float).where(eligible),
                                             eligible, cd, mean)['estimate'] for score in range(11)]
            domains.append(row)
    # IRAMDEIMP is binary severe role impairment, not a 0–10 score.
    adult_mde = nsduh.IRAMDEYR.eq(1)
    known = nsduh.ATXMDEYR.isin([0, 1]) & nsduh.ARXMDEYR.isin([0, 1])
    statuses = ['Both', 'Professional contact only', 'Medication only', 'Neither reported']
    contact, medication = nsduh.ATXMDEYR.eq(1), nsduh.ARXMDEYR.eq(1)
    categories = [contact & medication, contact & ~medication,
                  ~contact & medication, ~contact & ~medication]
    insurance = []
    for impairment, mask in [('All impairment levels', nsduh.IRAMDEIMP.isin([0, 1])),
                             ('Severe impairment', nsduh.IRAMDEIMP.eq(1)),
                             ('No severe impairment', nsduh.IRAMDEIMP.eq(0))]:
        base = adult_mde & mask & known & nsduh.IRINSUR4.isin([1, 2])
        for code, label in [(1, 'Insured'), (2, 'Uninsured')]:
            group = base & nsduh.IRINSUR4.eq(code)
            insurance.append({'impairment': impairment, 'insurance': label,
                              'case_n': int((adult_mde & mask & nsduh.IRINSUR4.eq(code)).sum()),
                              'population': summarize(nsduh, nsduh.IRINSUR4.eq(code).astype(float).where(base),
                                                      base, nd, mean),
                              'care': [{'group': status, **summarize(nsduh, category.astype(float).where(known),
                                                                   group, nd, mean)}
                                       for status, category in zip(statuses, categories)]})
    flow_base = adult_mde & known & nsduh.IRAMDEIMP.isin([0, 1]) & nsduh.IRINSUR4.isin([1, 2])
    total_weight = float(nsduh.loc[flow_base, 'ANALWT2_C'].sum())
    flow = []
    for impairment in [1, 0]:
        for insured in [1, 2]:
            for either in [True, False]:
                group = (flow_base & nsduh.IRAMDEIMP.eq(impairment)
                         & nsduh.IRINSUR4.eq(insured) & (contact | medication).eq(either))
                n = int(group.sum())
                share = float(nsduh.loc[group, 'ANALWT2_C'].sum()) / total_weight
                flow.append({'impairment': impairment, 'insurance': insured,
                             'care': int(either), 'share': share if n >= MIN_N else None, 'n': n})
    care_flow = []
    for impairment in [1, 0]:
        for insured in [1, 2]:
            parent = flow_base & nsduh.IRAMDEIMP.eq(impairment) & nsduh.IRINSUR4.eq(insured)
            parent_n = int(parent.sum())
            for code, category in enumerate(categories):
                group = parent & category
                share = float(nsduh.loc[group, 'ANALWT2_C'].sum()) / total_weight
                care_flow.append({'impairment': impairment, 'insurance': insured, 'care': code,
                                  'share': share if parent_n >= MIN_N else None,
                                  'n': int(group.sum()), 'parent_n': parent_n})
    return {'schemaVersion': 1, 'minimumN': MIN_N, 'disorders': LABELS,
            'domains': DOMAINS, 'overlap': overlap, 'domainScores': domains,
            'insurance': insurance, 'flow': flow, 'careFlow': care_flow}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--cpes', type=Path, default=ROOT.parent / 'static-viz-project/data/20240-0001-Data.dta')
    parser.add_argument('--nsduh', type=Path, default=ROOT.parent / 'static-viz-project/data/nsduh2024.zip')
    parser.add_argument('--output', type=Path, default=ROOT / 'site/data/aggregates.json')
    args = parser.parse_args()
    for path in [args.cpes, args.nsduh]:
        if not path.is_file():
            parser.error(f'Missing source file: {path}. See data/README.md. No demonstration values are substituted.')
    defs = definitions()
    columns = {'NCNLWTLG', 'SESTRAT', 'SECLUSTR'}
    for spec in defs['DISORDERS'].values():
        columns.update([spec['diagnosis'], spec['professional_care'], *spec['domains']])
        if spec['ever_help']:
            columns.add(spec['ever_help'])
    cpes = pd.read_stata(args.cpes, columns=sorted(columns), convert_categoricals=False)
    with zipfile.ZipFile(args.nsduh) as archive:
        with archive.open('NSDUH_2024_Tab.txt') as stream:
            nsduh = pd.read_csv(stream, sep='\t', na_values=['.'], usecols=[
                'IRAMDEYR', 'IRAMDEIMP', 'ATXMDEYR', 'ARXMDEYR', 'IRINSUR4',
                'ANALWT2_C', 'VESTR_C', 'VEREP'])
    if len(cpes) != 20_013 or len(nsduh) != 58_633:
        raise ValueError('Unexpected source-file dimensions; review source version before exporting.')
    output = build(cpes, nsduh, defs)
    domain_counts = [r['n'] for r in output['domainScores'] if r['domain'] == DOMAINS[0]]
    if domain_counts != [864, 434, 330, 662, 171, 250]:
        raise ValueError('CPES complete-case counts differ from the static analysis.')
    care_counts = [next(r for r in output['overlap'] if r['disorder'] == label)['care'][-1]['n'] for label in LABELS]
    if care_counts != [916, 496, 353, 849, 220, 257]:
        raise ValueError('CPES known-care counts differ from the static analysis.')
    severe = [r['care'][0]['n'] for r in output['insurance'] if r['impairment'] == 'Severe impairment']
    if severe != [3207, 391]:
        raise ValueError('NSDUH severe-impairment counts differ from the static analysis.')
    output['provenance'] = {'cpesRows': len(cpes), 'nsduhRows': len(nsduh),
                            'cpesSource': 'https://doi.org/10.3886/ICPSR20240.v9',
                            'nsduhYear': 2024}
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps(output, indent=2, allow_nan=False) + '\n')
    print(f'Wrote aggregate data to {args.output}')


if __name__ == '__main__':
    main()
