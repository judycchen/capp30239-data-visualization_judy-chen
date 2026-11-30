"""Synthetic test records only; fixtures are never exported with the website."""
import importlib.util
from pathlib import Path
import unittest

import numpy as np
import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location('prepare', ROOT / 'scripts/prepare_data.py')
prepare = importlib.util.module_from_spec(spec)
spec.loader.exec_module(prepare)


class AggregateTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.defs = prepare.definitions()

    def fixture(self):
        n = 320
        index = np.arange(n)
        cp = pd.DataFrame({'NCNLWTLG': 1 + index % 3, 'SESTRAT': index % 4,
                           'SECLUSTR': (index // 4) % 2})
        for j, item in enumerate(self.defs['DISORDERS'].values()):
            cp[item['diagnosis']] = np.where((index + j) % 4 == 0, 5, 1)
            cp[item['professional_care']] = np.where(index % 2, 1., 5.)
            if item['ever_help']:
                cp[item['ever_help']] = 1
            for k, col in enumerate(item['domains']):
                cp[col] = (index + j + k) % 11
        ns = pd.DataFrame({'IRAMDEYR': 1, 'IRAMDEIMP': (index // 2) % 2,
                           'IRINSUR4': 1 + index % 2, 'ATXMDEYR': (index // 4) % 2,
                           'ARXMDEYR': (index // 8) % 2, 'ANALWT2_C': 1 + index % 3,
                           'VESTR_C': index % 4, 'VEREP': (index // 4) % 2})
        return cp, ns

    def test_weighted_population_and_care_partitions(self):
        cp, ns = self.fixture()
        result = prepare.build(cp, ns, self.defs)
        self.assertEqual(len(result['overlap']), 30)
        self.assertEqual(len(result['domainScores']), 18)
        for row in result['insurance']:
            self.assertAlmostEqual(sum(c['estimate'] for c in row['care']), 1)
        for impairment in {r['impairment'] for r in result['insurance']}:
            rows = [r for r in result['insurance'] if r['impairment'] == impairment]
            self.assertAlmostEqual(sum(r['population']['estimate'] for r in rows), 1)
        for row in result['domainScores']:
            self.assertAlmostEqual(sum(row['distribution']), 1)
        all_insured = next(r for r in result['insurance'] if r['impairment'] == 'All impairment levels' and r['insurance'] == 'Insured')
        expected = ns.loc[ns.IRINSUR4.eq(1), 'ANALWT2_C'].sum() / ns.ANALWT2_C.sum()
        self.assertAlmostEqual(all_insured['population']['estimate'], expected)

    def test_unknown_care_is_excluded_not_no(self):
        cp, ns = self.fixture()
        ns.loc[:19, 'ATXMDEYR'] = np.nan
        result = prepare.build(cp, ns, self.defs)
        rows = [r for r in result['insurance'] if r['impairment'] == 'All impairment levels']
        self.assertEqual(sum(r['care'][0]['n'] for r in rows), 300)
        self.assertEqual(sum(r['case_n'] for r in rows), 320)

    def test_common_domain_sample_and_small_group_suppression(self):
        cp, ns = self.fixture()
        item = next(iter(self.defs['DISORDERS'].values()))
        cp.loc[cp[item['diagnosis']].eq(1), item['domains'][0]] = np.nan
        result = prepare.build(cp, ns, self.defs)
        rows = [r for r in result['domainScores'] if r['disorder'] == 'Depression']
        self.assertTrue(all(r['n'] == 0 and r['estimate'] is None for r in rows))
        self.assertTrue(all(all(x is None for x in r['distribution']) for r in rows))

    def test_care_base_question_remains_fixed(self):
        cp, ns = self.fixture()
        result = prepare.build(cp, ns, self.defs)
        entry = next(r for r in result['overlap'] if r['disorder'] == 'Depression' and r['other'] == 'Generalized anxiety')
        both = cp[next(iter(self.defs['DISORDERS'].values()))['diagnosis']].eq(1) & cp[list(self.defs['DISORDERS'].values())[1]['diagnosis']].eq(1)
        expected = np.average(cp.loc[both, next(iter(self.defs['DISORDERS'].values()))['professional_care']].eq(1), weights=cp.loc[both, 'NCNLWTLG'])
        self.assertAlmostEqual(entry['care'][0]['estimate'], expected)

    def test_flow_partitions_and_conditional_care(self):
        cp, ns = self.fixture()
        cp = pd.concat([cp, cp], ignore_index=True)
        ns = pd.concat([ns, ns], ignore_index=True)
        result = prepare.build(cp, ns, self.defs)
        flow = result['flow']
        self.assertEqual(len(flow), 8)
        self.assertEqual(sum(row['n'] for row in flow), 640)
        self.assertAlmostEqual(sum(row['share'] for row in flow), 1)
        for insurance_code, label in [(1, 'Insured'), (2, 'Uninsured')]:
            paths = [row for row in flow if row['insurance'] == insurance_code]
            total = sum(row['share'] for row in paths)
            neither = sum(row['share'] for row in paths if row['care'] == 0) / total
            comparison = next(row for row in result['insurance']
                              if row['impairment'] == 'All impairment levels' and row['insurance'] == label)
            self.assertAlmostEqual(neither, comparison['care'][3]['estimate'])

    def test_flow_excludes_unknown_care(self):
        cp, ns = self.fixture()
        ns.loc[:19, 'ATXMDEYR'] = np.nan
        result = prepare.build(cp, ns, self.defs)
        self.assertEqual(sum(row['n'] for row in result['flow']), 300)

    def test_detailed_care_partitions_and_rates(self):
        cp, ns = self.fixture()
        result = prepare.build(cp, ns, self.defs)
        paths = result['careFlow']
        self.assertEqual(len(paths), 16)
        self.assertEqual(sum(row['n'] for row in paths), 320)
        self.assertAlmostEqual(sum(row['share'] for row in paths), 1)
        for severity, title in [(1, 'Severe impairment'), (0, 'No severe impairment')]:
            for code, name in [(1, 'Insured'), (2, 'Uninsured')]:
                group = [row for row in paths if row['impairment'] == severity and row['insurance'] == code]
                comparison = next(row for row in result['insurance'] if row['impairment'] == title and row['insurance'] == name)
                for row in group:
                    self.assertEqual(row['parent_n'], comparison['care'][row['care']]['n'])
                    self.assertAlmostEqual(row['share'] / sum(item['share'] for item in group),
                                           comparison['care'][row['care']]['estimate'])


if __name__ == '__main__':
    unittest.main()
