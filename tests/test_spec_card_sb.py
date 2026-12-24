"""Карточка СП: чертёж другой сборки отличается от своего по имени файла. КОМПАС не нужен."""
import os
import runpy
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch


class OtherDrawing(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.temp = tempfile.TemporaryDirectory()
        with patch.dict(os.environ, LOCALAPPDATA=cls.temp.name):
            cls.app = runpy.run_path(str(Path(__file__).resolve().parents[1] / 'src' / 'Менеджер проекта.pyw'))
            cls.other = staticmethod(cls.app['sb_other200'])
            cls.older = staticmethod(cls.app['pdf_older200'])

    @classmethod
    def tearDownClass(cls):
        cls.temp.cleanup()

    def setUp(self):
        def row(name, mark, a=True):
            return dict(filename='C:\\p\\' + name, mark=mark, a=a)
        self.top = row('АБВГ.09.00.00 Блок крышки.a3d', 'АБВГ.468242.001')
        self.own = row('АБВГ.09.30.00 Шторка.a3d', 'АБВГ.305362.001')
        self.rows = [self.top, self.own, row('АБВГ.09.30.01 Крышка.m3d', 'АБВГ.711431.002', False)]

    def check(self, name, owner=None):
        return self.other('C:\\p\\' + name, owner or self.own, self.rows)

    def test_own(self):
        for name in ['АБВГ.09.30.00СБ Шторка.cdw', 'АБВГ.09.30.00 СБ Шторка.cdw', 'АБВГ.09.30.00 Шторка СБ.cdw', 'АБВГ.305362.001СБ Шторка.cdw']:
            self.assertEqual(self.check(name), '', name)

    def test_other(self):
        for name in ['АБВГ.09.00.00СБ Блок крышки.cdw', 'АБВГ.468242.001СБ.cdw', 'АБВГ.09.00.00 Блок крышки СБ.cdw']:
            self.assertEqual(self.check(name), 'АБВГ.09.00.00 Блок крышки', name)
        self.assertEqual(self.check('АБВГ.09.30.00СБ Шторка.cdw', self.top), 'АБВГ.09.30.00 Шторка')

    def test_unknown_stays_own(self):
        """Имя ничего не говорит — чертёж остаётся среди своих, деталь сборкой не считается."""
        for name in ['Общий СБ.cdw', 'СБ.cdw', 'АБВГ.09.30.01СБ.cdw', 'АБВГ.09.0СБ.cdw']:
            self.assertEqual(self.check(name), '', name)

    def test_embodiments(self):
        """Групповой чертёж без номера исполнения свой для исполнения -01."""
        own = dict(filename='C:\\p\\АБВГ.10.00.00-01 Рама.a3d', mark='', a=True)
        self.rows.append(dict(filename='C:\\p\\АБВГ.10.00.00 Рама.a3d', mark='', a=True))
        self.assertEqual(self.check('АБВГ.10.00.00СБ Рама.cdw', own), '')

    def test_pdf_older(self):
        """PDF старше СП только если СП сохраняли заметно позже; без файла не гадаем."""
        spw, pdf = Path(self.temp.name) / 'a.spw', Path(self.temp.name) / 'a.pdf'
        spw.write_bytes(b'1')
        pdf.write_bytes(b'1')
        for shift, old in [(-3600, True), (-2, False), (0, False), (60, False)]:
            os.utime(spw, (1000000, 1000000))
            os.utime(pdf, (1000000 + shift, 1000000 + shift))
            self.assertEqual(self.older(pdf, spw), old, shift)
        self.assertFalse(self.older(pdf.with_name('нет.pdf'), spw))


if __name__ == '__main__':
    unittest.main()
