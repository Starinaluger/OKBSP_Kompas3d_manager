import os
import runpy
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch


class SpecRows(unittest.TestCase):
    """Deleted, edited and moved rows of a SPW, without КОМПАС (18-spec-rows.py)."""

    def setUp(self):
        profile = tempfile.TemporaryDirectory()
        self.addCleanup(profile.cleanup)
        with patch.dict(os.environ, LOCALAPPDATA=profile.name):
            self.app = runpy.run_path(str(Path(__file__).resolve().parents[1] / 'src' / 'Менеджер проекта.pyw'))

    def job(self, section, *names, **more):
        return dict(section=section, rows=[dict(mark='', name=n) for n in names], order=list(range(len(names))), added=[], **more)

    def plan(self, jobs, bases, tied=()):
        """The sheet shows the rows of the jobs that have a base object."""
        space = self.app['rows_plan200'].__globals__
        find = lambda sd, job: {i: ((job['section'], i), b['pos'], b['mark'], b['name'])
                                for i, r in enumerate(job['rows']) for b in bases if b['section'] == job['section'] and b['name'] == r['name']}
        with patch.dict(space, bases200=lambda sd: bases, row_find200=find):
            return self.app['rows_plan200'](None, jobs, set(tied))

    def base(self, key, section, name, pos='1'):
        return dict(o=key, key=key, section=section, pos=pos, mark='', name=name)

    def test_deleted_rows(self):
        bases = [self.base('a', 25, 'Винт'), self.base('b', 25, 'Винт'), self.base('c', 25, 'Клей', '2')]
        plan = self.plan([self.job(25, 'Винт', 'Клей', 'Нет такой', gone=[0, 1, 2])], bases, 'ab')
        self.assertEqual(plan['hide'], {'a': 'Винт', 'b': 'Винт'})
        self.assertEqual(plan['gone'], [((25, 1), 'Клей')])
        self.assertEqual(plan['missed'], ['Нет такой'])

    def test_only_rows_typed_by_hand_are_edited_and_moved(self):
        bases = [self.base('a', 35, 'Винт'), self.base('c', 35, 'Клей', '2'), self.base('d', 35, 'Лак', '3')]
        old = self.job(35, 'Винт', 'Клей', 'Лак', edits=[dict(i=0, patch=dict(name='Болт')), dict(i=1, patch=dict(note='см.'))], away=[2])
        new = self.job(30, 'Лак', moved=[dict(i=0, section=35, **{'from': 2})])
        new['added'] = [0]
        plan = self.plan([old, new], bases, 'a')
        self.assertEqual([(own[0]['key'], p) for own, p, *_ in plan['edits']], [('c', dict(note='см.'))])
        self.assertEqual(len(plan['skipped']), 1)
        self.assertEqual(plan['moved'][30, 0][0]['key'], 'd')
        self.app['rows_drop200']([old, new], plan)
        self.assertEqual(old['rows'][2], dict(mark='', name=''))
        self.assertEqual(new['added'], [0])

    def test_row_of_the_assembly_stays_in_its_section(self):
        old, new = self.job(35, 'Винт', away=[0]), self.job(30, 'Винт', moved=[dict(i=0, section=35, **{'from': 0})])
        new['added'] = [0]
        plan = self.plan([old, new], [self.base('a', 35, 'Винт')], 'a')
        self.assertEqual((len(plan['skipped']), plan['moved']), (1, {}))
        self.app['rows_drop200']([old, new], plan)
        self.assertEqual(new['added'], [])

    def test_lost_row_is_an_error(self):
        with self.assertRaises(ValueError):
            self.plan([self.job(35, 'Клей', edits=[dict(i=0, patch=dict(name='x'))])], [])

    def test_lists_of_the_page_are_checked(self):
        check = self.app['rows_check200']
        check([self.job(35, 'Клей', gone=[0], edits=[dict(i=0, patch=dict(name='а\nб'))])])
        for bad in (dict(gone=[1]), dict(gone=[True]), dict(edits=[dict(i=0, patch=dict(position='5'))]), dict(edits=[dict(i=0, patch=dict(name='a\x07'))]),
                    dict(edits=[dict(i=0, patch={})]), dict(edits=[dict(i=0, patch=dict(mark='а\nб'))]), dict(moved=[dict(i=0, section=20, **{'from': 0})])):
            with self.assertRaises(ValueError):
                check([self.job(35, 'Клей', **bad)])


class ArchiveName(unittest.TestCase):
    """The formats of the sheets in the name of an archive copy (08-export-pdf.py)."""

    def test_formats(self):
        with tempfile.TemporaryDirectory() as profile, patch.dict(os.environ, LOCALAPPDATA=profile):
            app = runpy.run_path(str(Path(__file__).resolve().parents[1] / 'src' / 'Менеджер проекта.pyw'))
            folder = Path(profile).resolve()
            out = folder / 'x.pdf'
            out.write_bytes(b'1')
            space, row = app['archive42'].__globals__, dict(mark='А.01', name='Шток')
            for formats, how, name in (('А3', True, 'А.01 - Шток (А3).pdf'), ('А1 А4 А4', True, 'А.01 - Шток (А1+А4).pdf'),
                                       ('300×500', True, 'А.01 - Шток.pdf'), ('А3', False, 'А.01 - Шток.pdf')):
                with patch.dict(space, pdf_formats=lambda p: formats, publish42=lambda a, b: None):
                    self.assertEqual(app['archive42'](folder, out, 'pdf', row, False, False, set(), dict(PDF_archive=folder), dict(format=how)), name)


if __name__ == '__main__':
    unittest.main()