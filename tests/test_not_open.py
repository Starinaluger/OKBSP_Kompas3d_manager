import tempfile, unittest
from pathlib import Path

PART = (Path(__file__).parent.parent / 'src/py/03-kompas.py').read_text(encoding='utf-8')
CODE = PART[PART.index('def held200'):PART.index('@contextmanager\ndef document')]


class Documents:
    def __init__(self, items): self.items, self.Count = items, len(items)
    def Item(self, i): return self.items[i]


class App:
    def __init__(self, items): self.Documents = Documents(items)


class NotOpen(unittest.TestCase):
    def setUp(self):
        self.space = {'Path': Path}
        exec(CODE, self.space)
        self.folder = tempfile.TemporaryDirectory()
        self.file = Path(self.folder.name) / 'Блок.a3d'
        self.file.write_bytes(b'x')

    def tearDown(self): self.folder.cleanup()

    def text(self, items):
        self.space['app'] = App(items)
        return self.space['not_open200'](self.file)

    def test_held_file_and_empty_place(self):
        with open(self.file, 'rb'):
            self.assertIn('КОМПАС держит его', self.text([None, object()]))
            self.assertEqual(self.text([object()]), 'Не открылся файл Блок.a3d.')

    def test_free_file(self):
        self.assertFalse(self.space['held200'](self.file))
        self.assertFalse(self.space['held200'](self.file.with_name('нет.a3d')))
        self.assertEqual(self.text([None]), 'Не открылся файл Блок.a3d.')


if __name__ == '__main__':
    unittest.main()
