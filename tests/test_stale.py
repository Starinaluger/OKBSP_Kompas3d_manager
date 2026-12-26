import os
import unittest
from pathlib import Path

import test_fresh_sheet


class Stale(unittest.TestCase):
    """«Обновить»: какие чертежи и PDF устарели. КОМПАС не нужен."""

    def setUp(self):
        test_fresh_sheet.FreshSheet.setUp(self)
        self.folder = Path(self.folder).resolve()
        self.files = {k: v.resolve() for k, v in self.files.items()}
        for k, name, when in (('cp', 'Вал.pdf', 1100), ('sp', 'УзелСБ.pdf', 1100), ('w', 'Узел.spw', 1000), ('wp', 'Узел — Спецификация.pdf', 1100)):
            self.files[k] = self.folder / name
            self.files[k].write_bytes(b'x')
            os.utime(self.files[k], (when, when))
        snap = self.scope['snapshot']
        snap['files'] = {k: str(v) for k, v in self.files.items()}
        snap['specPdf'] = {'w': 'wp'}
        snap['rows'][0].update(pdf=['sp'], spw=['w'])
        snap['rows'][1].update(pdf=['cp'])
        self.snap = snap
        self.scope.update(rootfile=lambda: self.files['a'], project_base=lambda root: self.folder)

    def at(self, key, when):
        os.utime(self.files[key], (when, when))

    def ask(self):
        res = self.scope['stale200']()
        return {x['key']: (x['late'], x['pdf'], x['asm']) for x in res['items']}, res['outside']

    def test_all_fresh(self):
        self.assertEqual(self.ask(), ({}, 0))

    def test_model_saved_later(self):
        self.at('p', 2000)
        self.assertEqual(self.ask()[0], dict(c=(True, True, False), s=(True, True, True)))

    def test_document_saved_later(self):
        self.at('c', 2000)
        self.at('w', 2000)
        self.assertEqual(self.ask()[0], dict(c=(False, True, False), w=(False, True, False)))

    def test_no_pdf_and_archive(self):
        self.at('p', 2000)
        self.snap['rows'][1]['pdf'] = []
        self.snap['archive200'] = dict(sp='s')
        self.assertEqual(self.ask()[0], dict(c=(True, False, False), s=(True, False, True)))

    def test_renamed_drawing(self):
        self.files['cp'] = self.files['cp'].rename(self.folder / 'Старое имя.pdf')
        self.snap['files']['cp'] = str(self.files['cp'])
        self.assertEqual(self.ask()[0], {})
        self.at('c', 2000)
        self.assertEqual(self.ask()[0], dict(c=(False, True, False)))

    def test_outside_is_only_counted(self):
        self.at('c', 2000)
        self.scope['project_base'] = lambda root: self.folder / 'Другая'
        self.assertEqual(self.ask(), ({}, 1))


if __name__ == '__main__':
    unittest.main()
