import re
import unittest
from pathlib import Path

UI = Path(__file__).resolve().parents[1] / 'src' / 'ui'


class FirstUse(unittest.TestCase):
    """The field stands in the card and in the graph, and nothing is written without a window that shows the change."""

    def setUp(self):
        self.js = lambda n: (UI / 'js' / n).read_text('utf8')

    def test_places(self):
        self.assertIn('firstField200(r)', self.js('24-card.js'))
        self.assertIn('firstBox200(r)', self.js('90-graph200.js'))
        self.assertIn('firstAll200()', self.js('63-zones200.js'))
        self.assertIn('js/99-first200.js', (UI / 'page.html').read_text('utf8'))

    def test_writing_is_asked_first(self):
        text = self.js('99-first200.js')
        body = text[text.index('function firstWrite200'):]
        self.assertLess(body.index('modal('), body.index('writeStamp200('))
        self.assertLess(body.index('modal('), body.index('zoneWrite200('))
        self.assertEqual(len(re.findall(r'zoneWrite200\(|writeStamp200\(', text)), 2)


if __name__ == '__main__':
    unittest.main()
