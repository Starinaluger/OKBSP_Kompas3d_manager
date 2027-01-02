"""PDF чужого чертежа не остаётся у детали с тем же номером в имени файла. КОМПАС не нужен."""
import json
import os
import runpy
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch


class ForeignPdf(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.temp = tempfile.TemporaryDirectory()
        with patch.dict(os.environ, LOCALAPPDATA=cls.temp.name):
            cls.app = runpy.run_path(str(Path(__file__).resolve().parents[1] / 'src' / 'Менеджер проекта.pyw'))
        cls.space = cls.app['match43'].__globals__
        cls.space['storage'] = cls.space['storage'].resolve()

    @classmethod
    def tearDownClass(cls):
        cls.temp.cleanup()

    def test_parent_drawing_is_not_the_only_local_subassemblys_sheet(self):
        base = Path(tempfile.mkdtemp(dir=self.temp.name)).resolve()
        parent, child = base / 'Аргус.a3d', base / 'Блок осушки.a3d'
        drawing, pdf = base / 'Аргус СБ.cdw', base / 'Аргус СБ.pdf'
        for p in (parent, child, drawing, pdf):
            p.write_bytes(b'x')
        ident = self.app['ident']
        k, pk = (ident(str(p).casefold()) for p in (drawing, pdf))
        stat = drawing.stat()
        links = self.space['storage'] / ('cdw43-' + ident(str(base)) + '.json')
        saved = dict(version=[stat.st_size, stat.st_mtime_ns], refs=[str(parent), str(child)], views=[str(parent)])
        links.write_text(json.dumps({str(drawing): saved}), 'utf8')
        for full in (False, True):
            sub = dict(file='sub', filename=str(child), mark='', a=True, docs=[k], pdf=[pk], spw=[])
            main = dict(file='top', filename=str(parent), mark='', a=True, docs=[], pdf=[], spw=[])
            state = dict(rows=[main, sub] if full else [sub], files={k: str(drawing), pk: str(pdf)}, specPdf={}, external44={})
            self.app['match43'](state)
            self.assertEqual((sub['docs'], sub['pdf']), ([], []))
            self.assertEqual(state['linked200'], [k] if full else [])
            if full:
                self.assertEqual((main['docs'], main['pdf']), ([k], [pk]))

    def test_pdf_goes_with_its_drawing(self):
        base = Path(tempfile.mkdtemp(dir=self.temp.name)).resolve()
        (base / 'PDF').mkdir()
        root, spring, lid = base / 'Блок.a3d', base / '09.22 Пружина.m3d', base / '102 Крышка.m3d'
        drawing, pdf = base / '09.22 Крышка.cdw', base / 'PDF' / '09.22 Крышка.pdf'
        for p in (root, spring, lid, drawing, pdf):
            p.write_bytes(b'x')
        ident = self.app['ident']
        k, pk = (ident(str(p).casefold()) for p in (drawing, pdf))
        stat = drawing.stat()
        links = self.space['storage'] / ('cdw43-' + ident(str(base)) + '.json')
        links.write_text(json.dumps({str(drawing): dict(version=[stat.st_size, stat.st_mtime_ns], refs=[str(lid)], views=[str(lid)])}), 'utf8')
        # Both files were found by the number; in a saved table only the PDF was left.
        for docs in ([k], []):
            row = lambda p, **x: dict(dict(file=p.name, filename=str(p), mark='', a=False, docs=[], pdf=[], spw=[]), **x)
            rows = [row(root, a=True), row(spring, docs=list(docs), pdf=[pk]), row(lid)]
            state = dict(rows=rows, files={k: str(drawing), pk: str(pdf)}, specPdf={}, external44={})
            self.app['match43'](state)
            self.assertEqual(state['linked200'], [k])
            self.assertEqual([(r['docs'], r['pdf']) for r in rows], [([], []), ([], []), ([k], [pk])])


if __name__ == '__main__':
    unittest.main()
