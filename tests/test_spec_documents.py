import os
import runpy
import tempfile
import unittest
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import patch


class SpecDocuments(unittest.TestCase):
    def setUp(self):
        profile = tempfile.TemporaryDirectory()
        self.addCleanup(profile.cleanup)
        self.folder = Path(profile.name)
        launcher = Path(__file__).resolve().parents[1] / 'src' / 'Менеджер проекта.pyw'
        with patch.dict(os.environ, LOCALAPPDATA=profile.name):
            self.app = runpy.run_path(str(launcher))
        self.spec = self.folder / 'Сборка.spw'

    def file(self, name):
        path = self.folder / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.touch()
        return path

    def test_attached_file_takes_priority_over_filename_matches(self):
        actual = self.file('CDW/Другое имя.cdw')
        self.file('АШСД.468242.001Э4-Схема.pdf')
        rows = [dict(mark='АШСД.468242.001Э4', name='Схема', docs=['CDW/Другое имя.cdw'])]
        found, missing, attached = self.app['spec_doc_candidates200'](
            self.spec, self.folder, rows, 'ашсд.468242.001э4', 'Схема')
        self.assertEqual((found, missing, attached), ([actual], [], True))

    def test_missing_link_and_all_valid_filename_matches(self):
        expected = {self.file('Чертежи/АШСД.468242.001 Э4 - Схема.CDW'),
                    self.file('PDF/АШСД.468242.001Э4-Схема.pdf')}
        self.file('АШСД.468242.001Э40.pdf')
        self.file('АШСД.468242.001Э4-01.pdf')
        self.file('Old/АШСД.468242.001Э4.pdf')
        rows = [dict(mark='АШСД.468242.001Э4', name='Схема', docs=['Удалённый.cdw'])]
        found, missing, attached = self.app['spec_doc_candidates200'](
            self.spec, self.folder, rows, 'АШСД.468242.001Э4', 'Схема')
        self.assertEqual(set(found), expected)
        self.assertEqual(missing, [str(self.folder / 'Удалённый.cdw')])
        self.assertFalse(attached)

    def test_documentation_uses_attachments_of_each_base_object(self):
        def base(section, mark, name, path):
            columns = {4: mark, 5: name}
            return SimpleNamespace(ObjectType=1, Section=section,
                Columns=SimpleNamespace(Column=lambda n, *_: SimpleNamespace(Text=SimpleNamespace(Str=columns[n]))
                    if n in columns else None),
                AttachedDocuments=SimpleNamespace(Count=1, Item=lambda _: SimpleNamespace(Name=path)))

        desc = SimpleNamespace(BaseObjects=[base(5, 'АШСД.1Э4', 'Схема', 'Схема.cdw'),
                                            base(20, 'АШСД.2', 'Деталь', 'Деталь.m3d')])
        doc = SimpleNamespace(SpecificationDescriptions=SimpleNamespace(Count=1, Item=lambda _: desc))
        read = self.app['format_rows200']
        with patch.dict(read.__globals__, CastTo=lambda obj, _: obj):
            rows = read(doc, sections=(5,))
        self.assertEqual([(r['section'], r['mark'], r['docs']) for r in rows],
                         [(5, 'АШСД.1Э4', ['Схема.cdw'])])

    def test_files_named_by_the_index_of_the_assembly(self):
        spec = self.folder / 'АШСД.09.00.00 Блок крышки.spw'
        expected = {self.file('АШСД.09.00.00Э4 Блок крышки.cdw'), self.file('PDF/АШСД.09.00.00Э4 Блок крышки.pdf')}
        for name in ('АШСД.09.00.00Э5 Блок крышки.cdw', 'АШСД.09.20.00Э4 Крышка.cdw', 'АШСД.09.00.00 Блок крышки.pdf'):
            self.file(name)
        also = self.app['spec_doc_also200'](spec, 'АШСД.468242.001', 'АШСД.468242.001Э4')
        self.assertEqual([x.casefold() for x in also], ['ашсд.09.00.00э4'])
        found, _, attached = self.app['spec_doc_candidates200'](
            spec, self.folder, [], 'АШСД.468242.001Э4', 'Схема', also)
        self.assertEqual(set(found), expected)
        self.assertFalse(attached)

    def test_no_index_for_a_foreign_or_equal_designation(self):
        also = self.app['spec_doc_also200']
        spec = self.folder / 'АШСД.09.00.00 Блок крышки.spw'
        self.assertEqual(also(spec, 'АШСД.468242.001', 'АШСД.111111.001Э4'), [])
        self.assertEqual(also(spec, 'АШСД.468242.001', 'АШСД.468242.001-01'), [])
        self.assertEqual(also(spec, 'АШСД.468242.001', 'АШСД.468242.0012'), [])
        self.assertEqual(also(spec, '', 'АШСД.468242.001Э4'), [])
        self.assertEqual(also(self.folder / 'Сборка.spw', 'АШСД.468242.001', 'АШСД.468242.001Э4'), [])

    def test_files_are_found_by_name_without_kompas(self):
        spec = self.file('АШСД.09.00.00 Блок крышки.spw')
        drawing = self.file('АШСД.09.00.00Э4 Блок крышки.cdw')
        model = self.file('АШСД.09.00.00 Блок крышки.a3d')
        act = self.app['spec_documents200']

        def closed():
            raise ValueError('КОМПАС закрыт')
        snap = dict(project='p', files={'s': str(spec)},
                    rows=[dict(filename=str(model), mark='АШСД.468242.001', spw=['s'])])
        with patch.dict(act.__globals__, connect=closed, snapshot=snap, project_base=lambda _: self.folder):
            res = act(dict(spw='s', mark='АШСД.468242.001Э4', name='Схема'))
        self.assertEqual([f['name'] for f in res['files']], [drawing.name])
        self.assertEqual((res['why'], res['edit'], res['files'][0]['attached']), ('off', None, False))
