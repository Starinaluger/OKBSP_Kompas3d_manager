import os
import runpy
import tempfile
import unittest
from contextlib import contextmanager
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import patch


class Project(unittest.TestCase):
    def setUp(self):
        profile = tempfile.TemporaryDirectory()
        self.addCleanup(profile.cleanup)
        self.root = Path(profile.name).resolve() / 'РКД'
        self.root.mkdir()
        launcher = Path(__file__).resolve().parents[1] / 'src' / 'Менеджер проекта.pyw'
        with patch.dict(os.environ, LOCALAPPDATA=profile.name):
            self.app = runpy.run_path(str(launcher))
        self.find = self.app['archive_find200']
        self.state = dict(files={}, specPdf={}, external44={}, rows=[])

    def file(self, name, time=1000):
        path = self.root / name
        path.parent.mkdir(exist_ok=True)
        path.touch()
        os.utime(path, (time, time))
        return path

    def row(self, model, mark, docs=(), spw=(), a=False, pdf=()):
        def keys(names):
            for n in names:
                self.state['files'][n] = str(self.file(n))
            return list(names)
        self.state['rows'].append(dict(file=model, filename=str(self.root / model), mark=mark, a=a,
                                       docs=keys(docs), spw=keys(spw), pdf=keys(pdf)))
        return self.state['rows'][-1]

    def run_find(self):
        # The size of a sheet needs a real PDF: here the assembly drawings are not specifications.
        with patch.dict(self.find.__globals__, spec_sheets=lambda p: False, prefs_load=lambda: {}):
            self.find(self.state, self.root)

    def names(self, keys):
        return [Path(self.state['files'][k]).name for k in keys]


class PdfArchive(Project):
    """A drawing without a PDF of its own takes the one of «PDF_archive» by the designation in the name."""

    def test_newest_without_watermark(self):
        self.file('PDF_archive/АШСД.1.2.003 - Шток.pdf', 100)
        self.file('PDF_archive/АШСД.1.2.003 - Шток (А3).pdf', 200)
        self.file('PDF_archive/АШСД.1.2.003 - Шток — с водяным знаком.pdf', 300)
        row = self.row('Шток.m3d', 'АШСД.1.2.003', ['Шток.cdw'])
        self.run_find()
        self.assertEqual(self.names(row['pdf']), ['АШСД.1.2.003 - Шток (А3).pdf'])
        self.assertEqual(self.state['archive200'], {row['pdf'][0]: 'Шток.cdw'})

    def test_other_versions_and_documents_are_not_taken(self):
        self.file('PDF_archive/АШСД.1.2.003-02 - Шток.pdf')
        self.file('PDF_archive/АШСД.1.2.0031 - Шток.pdf')
        self.file('PDF_archive/АШСД.1.2.003Э4 - Схема.pdf')
        row = self.row('Шток.m3d', 'АШСД.1.2.003', ['Шток.cdw'])
        self.run_find()
        self.assertEqual(row['pdf'], [])

    def test_code_and_version_of_the_drawing_have_to_match(self):
        self.file('PDF_archive/АШСД.1.2.003СБ - Блок.pdf')
        self.file('PDF_archive/АШСД.1.2.003Э5 - Блок.pdf')
        row = self.row('Блок.a3d', 'АШСД.1.2.003', ['АШСД.01.00.00РЭ Блок.cdw', 'АШСД.01.00.00-01Э5 Блок.cdw'], a=True)
        self.run_find()
        self.assertEqual(row['pdf'], [])

    def test_assembly_and_its_specification(self):
        self.file('PDF_archive/АШСД.1.2.003СБ - Блок Сборочный чертеж.pdf')
        self.file('PDF_archive/АШСД.1.2.003 - Блок — Спецификация (А4).pdf')
        row = self.row('Блок.a3d', 'АШСД.1.2.003', ['Блок.cdw'], ['Блок.spw'], a=True)
        self.run_find()
        self.assertEqual(self.names(row['pdf']), ['АШСД.1.2.003СБ - Блок Сборочный чертеж.pdf'])
        self.assertEqual(self.names([self.state['specPdf']['Блок.spw']]), ['АШСД.1.2.003 - Блок — Спецификация (А4).pdf'])

    def test_own_pdf_stays_and_a_new_one_replaces_the_archive(self):
        self.file('PDF_archive/АШСД.1.2.003 - Шток.pdf')
        self.file('PDF_archive/АШСД.1.2.004 - Вал.pdf')
        own = self.row('Шток.m3d', 'АШСД.1.2.003', ['Шток.cdw'], pdf=['Шток.pdf'])
        other = self.row('Вал.m3d', 'АШСД.1.2.004', ['Вал.cdw'])
        self.run_find()
        self.assertEqual(own['pdf'], ['Шток.pdf'])
        self.assertEqual(len(other['pdf']), 1)
        self.app['archive_drop200'](self.state, 'Вал.cdw')
        self.assertEqual((other['pdf'], self.state['archive200']), ([], {}))

    def test_one_designation_on_two_models(self):
        self.file('PDF_archive/АШСД.1.2.003 - Шток.pdf')
        one = self.row('Шток.m3d', 'АШСД.1.2.003', ['Шток.cdw'])
        two = self.row('Вал.m3d', 'АШСД.1.2.003', ['Вал.cdw'])
        self.run_find()
        self.assertEqual((one['pdf'], two['pdf']), ([], []))


class AuxiliaryRow(Project):
    """The plain text lines of «Документация» are told from the objects of the specification."""

    def test_only_a_text_line_with_the_same_words(self):
        lines = [(5, 3, {5: 'Документация'}), (5, 1, {4: 'А.1СБ', 5: 'Чертёж'}), (5, 2, {}),
                 (5, 2, {4: 'А.1Э4', 5: 'Схема'}), (20, 2, {4: 'А.1Э5', 5: 'Схема'})]
        find = self.app['spec_doc_aux200']
        self.assertEqual(find(lines, 'А.1Э4', 'Схема'), [3])
        self.assertEqual(find(lines, 'А.1СБ', 'Чертёж'), [])
        self.assertEqual(find(lines, 'А.1Э5', 'Схема'), [])

    def test_answer_says_the_line_is_auxiliary(self):
        spw = self.file('Блок.spw')
        ask = self.app['spec_documents200']
        G = ask.__globals__
        doc = SimpleNamespace(Changed=False)
        @contextmanager
        def document(p, docs):
            yield doc
        with patch.dict(G, snapshot=dict(project='t', stamp='s', rows=[dict(spw=['k'], mark='А.1', filename=str(self.root / 'Блок.a3d'))],
                                         files={'k': str(spw)}),
                        connect=lambda *a, **k: None, app=SimpleNamespace(HideMessage=0), opened=lambda: {}, document=document, project_base=lambda *a: self.root,
                        format_rows200=lambda d, sections: [], spec_doc_lines200=lambda d: [(5, 2, {4: 'А.1Э4', 5: 'Схема'})]):
            self.assertEqual(ask(dict(spw='k', mark='А.1Э4', name='Схема'))['why'], 'aux')
            self.assertEqual(ask(dict(spw='k', mark='А.1Э5', name='Схема'))['why'], 'new')


if __name__ == '__main__':
    unittest.main()
