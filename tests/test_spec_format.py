import os
import runpy
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch


def line(model, fmt, *docs, pos='1', section=20):
    return dict(section=section, format=fmt, pos=pos, mark='М', name='Н', docs=[model, *docs])


class SpecFormat(unittest.TestCase):
    """format_issues200: why a row has no format, without КОМПАС (18-spec-format.py)."""

    def setUp(self):
        profile = tempfile.TemporaryDirectory()
        self.addCleanup(profile.cleanup)
        with patch.dict(os.environ, LOCALAPPDATA=profile.name):
            app = runpy.run_path(str(Path(__file__).resolve().parents[1] / 'src' / 'Менеджер проекта.pyw'))
        self.issues = app['format_issues200']
        self.files = {'new': r'C:\P\17 Прижим.cdw', 'spec': r'C:\P\20 Узел.spw', 'sb': r'C:\P\20 Узел СБ.cdw'}

    def check(self, lines, asm=False, docs=(), spw=(), gone=()):
        part = dict(uid='u', a=asm, filename=r'C:\P\17.m3d', name='Прижим', mark='М', docs=list(docs), spw=list(spw))
        return [(x['kind'], x['level'], [f['key'] for f in x['found']])
                for x in self.issues(lines, [part], self.files, lambda p: str(p) not in gone)]

    def test_format_in_place(self):
        self.assertEqual(self.check([line(r'C:\P\17.m3d', 'A3', r'C:\P\17 Прижим.cdw')], docs=['new']), [])

    def test_renamed_drawing(self):
        old = r'C:\P\17 Лапка.cdw'
        self.assertEqual(self.check([line(r'c:\p\17.M3D', '', old)], docs=['new'], gone=[old]), [('lost', 'bad', ['new'])])
        self.assertEqual(self.check([line(r'C:\P\17.m3d', '', old)], gone=[old]), [('lost', 'bad', [])])
        # The format is still printed, but the next check with the assembly loses it.
        self.assertEqual(self.check([line(r'C:\P\17.m3d', 'A4', old)], docs=['new'], gone=[old]), [('lost', 'warn', ['new'])])

    def test_drawing_not_attached(self):
        self.assertEqual(self.check([line(r'C:\P\17.m3d', '')], docs=['new']), [('free', 'bad', ['new'])])
        self.assertEqual(self.check([line(r'C:\P\17.m3d', '')]), [('none', 'warn', [])])
        self.assertEqual(self.check([line(r'C:\P\17.m3d', '', r'C:\P\17 Прижим.cdw')], docs=['new']), [('off', 'bad', ['new'])])

    def test_subassembly_takes_the_specification(self):
        found = self.check([line(r'C:\P\17.m3d', '', r'C:\P\20 Узел СБ.cdw', section=15)], asm=True, docs=['sb'], spw=['spec'])
        self.assertEqual(found, [('free', 'bad', ['spec'])])

    def test_any_of_the_rows_of_one_model(self):
        rows = [line(r'C:\P\17.m3d', 'A3'), line(r'C:\P\17.m3d', '')]
        self.assertEqual(self.check(rows, docs=['new']), [('free', 'bad', ['new'])])


if __name__ == '__main__':
    unittest.main()
