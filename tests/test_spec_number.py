import os
import runpy
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch


class SpecNumber(unittest.TestCase):
    """The order of the sheet for the objects of КОМПАС, without КОМПАС (18-spec-number.py)."""

    def setUp(self):
        profile = tempfile.TemporaryDirectory()
        self.addCleanup(profile.cleanup)
        with patch.dict(os.environ, LOCALAPPDATA=profile.name):
            self.app = runpy.run_path(str(Path(__file__).resolve().parents[1] / 'src' / 'Менеджер проекта.pyw'))

    def target(self, objects, rows, order):
        return self.app['number_target200'](objects, [dict(mark=m, name=n) for m, n in rows], order)

    def test_order_of_the_sheet(self):
        objects = [(1, '', 'Винт М3 x 6'), (2, '', 'Подшипник 6700'), (3, '', 'Штифт 2x8')]
        rows = [('', 'Винт М3 x 6'), ('', 'Подшипник\n6700'), ('', 'Штифт 2x8\nПримечание')]
        self.assertEqual(self.target(objects, rows, [2, 0, 1]), [3, 1, 2])
        self.assertEqual(self.target(objects, rows, [0, 1, 2]), [1, 2, 3])

    def test_same_names_and_short_designations(self):
        objects = [(1, 'А.01', 'Опора'), (2, '-01', 'Опора'), (3, 'А.02', 'Опора')]
        rows = [('А.01', 'Опора'), ('А.01-01', 'Опора'), ('А.02', 'Опора')]
        self.assertEqual(self.target(objects, rows, [2, 1, 0]), [3, 2, 1])

    def test_row_that_the_sheet_does_not_know_stays(self):
        objects = [(1, '', 'Гайка'), (9, '', 'Новая деталь'), (2, '', 'Шайба')]
        self.assertEqual(self.target(objects, [('', 'Гайка'), ('', 'Шайба')], [1, 0]), [2, 9, 1])

    def test_empty_lines_above_the_rows(self):
        cell = lambda t: type('C', (), dict(Text=type('T', (), dict(Str=t))))
        line = lambda t: type('O', (), dict(Columns=[cell(t)]))
        items = [(1, 1, line('A')), (2, 2, line('')), (3, 2, line(' ')), (4, 1, line('B')), (5, 2, line('')), (6, 2, line('Примечание')), (7, 1, line('C'))]
        self.assertEqual(self.app['number_gaps200'](items), {4: [2, 3], 7: []})

    def test_added_rows_are_checked(self):
        jobs = self.app['number_jobs200']
        job = dict(section=20, rows=[dict(mark='', name='Гайка'), dict(mark='', name='Новая', quantity='2')], order=[1, 0], added=[1])
        self.assertEqual(jobs(dict(jobs=[job])), [job])
        for bad in (dict(added=[5]), dict(section=99), dict(rows=[dict(name='Гайка'), dict(name='x' * 3000)])):
            with self.assertRaises(ValueError):
                jobs(dict(jobs=[dict(job, **bad)]))

    def test_leader_without_its_row(self):
        lead = lambda *pos: [dict(pos=p, view='Вид 1', linked=True) for p in pos]
        lost = self.app['lost_leads200']('СБ', lead('5', '5', '8'), lead('8', '5', '5'), {'5': '8', '8': '5'})
        self.assertEqual(len(lost), 1)
        self.assertIn('под номером 8', lost[0])


if __name__ == '__main__':
    unittest.main()
