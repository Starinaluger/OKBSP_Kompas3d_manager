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
