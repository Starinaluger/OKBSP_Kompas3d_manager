"""Связь чертежа с моделью после переименования: старое чтение не выдаётся за нарушение. КОМПАС не нужен."""
import json
import os
import runpy
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch


class LinkReading(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.temp = tempfile.TemporaryDirectory()
        with patch.dict(os.environ, LOCALAPPDATA=cls.temp.name):
            cls.app = runpy.run_path(str(Path(__file__).resolve().parents[1] / 'src' / 'Менеджер проекта.pyw'))
        cls.space = cls.app['cached_drawings130'].__globals__
        cls.space['storage'] = cls.space['storage'].resolve()

    @classmethod
    def tearDownClass(cls):
        cls.temp.cleanup()

    def test_drawing_written_after_reading(self):
        base = Path(tempfile.mkdtemp(dir=self.temp.name)).resolve()
        drawing = base / 'Крышка.cdw'
        drawing.write_bytes(b'before')
        old, new = str(base / 'Крышка (плохая).m3d'), str(base / 'Крышка.m3d')
        root = dict(filename=str(base / 'Блок.a3d'), docs=[], spw=[])
        with patch.dict(self.space, snapshot=dict(rows=[root], files={}, project='p')):
            file, _ = self.app['drawing_cache77'](base)
            data = dict(fields=dict(name='Крышка'), links=[old])
            file.write_text(json.dumps(dict(format=1, items={str(drawing): dict(version=self.app['pathstat'](drawing), data=data)})), 'utf8')
            read = lambda: self.app['cached_drawings130']({'d': drawing}, base)['items'][0]
            # The file is the one that was read: its links are a verdict.
            self.assertEqual((read()['links'], read().get('old200')), ([old], None))

            # The model was renamed, the program wrote the new link into the drawing.
            drawing.write_bytes(b'after the renaming')
            self.assertTrue(read()['old200'])

            # The links were read again after that, the rest of the sheet was not.
            stat = drawing.stat()
            links = self.space['storage'] / ('cdw43-' + self.app['ident'](str(base)) + '.json')
            links.write_text(json.dumps({str(drawing): dict(version=[stat.st_size, stat.st_mtime_ns], refs=[new], views=[new])}), 'utf8')
            self.assertEqual((read()['links'], read().get('old200')), ([new], None))
            self.assertEqual(data['links'], [old])


if __name__ == '__main__':
    unittest.main()
