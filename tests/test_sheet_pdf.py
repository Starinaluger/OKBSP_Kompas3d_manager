"""«PDF без связи»: the sheet becomes a PDF without КОМПАС."""
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CODE = ROOT / 'src' / 'py'


class SheetPdf(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.app = {'__name__': 'probe', '__file__': str(CODE / 'probe.py')}
        code = '\n'.join(p.read_text(encoding='utf-8') for p in sorted(CODE.glob('[0-9][0-9]-*.py')) if int(p.name[:2]) < 20)
        exec(compile(code, 'parts', 'exec'), cls.app)

    def test_texts_and_size(self):
        import fitz
        page = dict(lines=[[.6, 20, 5, 205, 5]], texts=[[0, 80, 50, 30, 5, 'Каретка'], [1, 15, 150, 30, 5, 'Шторка']])
        with tempfile.TemporaryDirectory() as folder:
            target = Path(folder) / 'a.pdf'
            self.app['sheet_draw200']([page, page], target)
            with fitz.open(str(target)) as doc:
                self.assertEqual(len(doc), 2)
                self.assertAlmostEqual(doc[0].rect.width, 595.3, delta=.5)
                text = doc[0].get_text()
        self.assertIn('Каретка', text)
        self.assertIn('Шторка', text)

    def test_wrong_input_is_refused(self):
        for pages in (None, [], [dict(lines=[], texts=[[0, 1, 1, 0, 5, 'x']])], [dict(lines=[[1, 2, 3, 4, 'x']], texts=[])]):
            with self.assertRaises(ValueError):
                self.app['sheet_pages200'](pages)


if __name__ == '__main__':
    unittest.main()
