import os
import runpy
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch


class Kind(unittest.TestCase):
    def setUp(self):
        profile=tempfile.TemporaryDirectory()
        self.addCleanup(profile.cleanup)
        with patch.dict(os.environ,LOCALAPPDATA=profile.name):
            self.kind=runpy.run_path(str(Path(__file__).resolve().parents[1]/'src'/'Менеджер проекта.pyw'))['kind200']

    def test_designed_screw_is_a_part(self):
        self.assertEqual(self.kind(False,'Винт ходовой','АШСД.715211.007',False,False,True),'Деталь')
        self.assertEqual(self.kind(False,'Шайба','АШСД.711141.204',False,False,True),'Деталь')

    def test_fasteners_stay(self):
        for name,mark,standard,other,own in (
            ('Винт ГОСТ ISO 14583 -М2 x 3','',False,False,True),
            ('Винт','ГОСТ 17473-80',False,False,True),
            ('Шайба','DIN 125',False,False,True),
            ('Болт','АШСД.715211.007',True,False,True),
            ('Гайка ШВП MIA0602','MIA0602',False,True,True),
            ('Винт','АШСД.715211.007',False,False,False),
        ):
            with self.subTest(name=name,mark=mark):self.assertEqual(self.kind(False,name,mark,standard,other,own),'Крепёж')

    def test_others(self):
        self.assertEqual(self.kind(True,'Винт в сборе','',False,False,True),'Сборка')
        self.assertEqual(self.kind(False,'Подшипник','',False,True,True),'ПКИ')
        self.assertEqual(self.kind(False,'Крышка','АШСД.731143.017',False,False,True),'Деталь')


if __name__=='__main__':unittest.main()
