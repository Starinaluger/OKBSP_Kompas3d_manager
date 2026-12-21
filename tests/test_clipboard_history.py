import os
import runpy
import struct
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch


class ClipboardHistory(unittest.TestCase):
    def setUp(self):
        profile=tempfile.TemporaryDirectory()
        self.addCleanup(profile.cleanup)
        with patch.dict(os.environ,LOCALAPPDATA=profile.name):
            self.app=runpy.run_path(str(Path(__file__).resolve().parents[1]/'src'/'Менеджер проекта.pyw'))

    def test_unicode_dropfiles(self):
        paths=['C:\\Проект\\Деталь.m3d','D:\\Крышка.pdf']
        packed=self.app['clipboard_drop131'](paths)
        self.assertEqual(struct.unpack('<IiiII',packed[:20]),(20,0,0,0,1))
        self.assertEqual(packed[20:].decode('utf-16-le'),'\0'.join(paths)+'\0\0')

    def test_deduplication_and_restore_by_id(self):
        remember=self.app['remember_clipboard131']
        action=self.app['clipboard_action131']
        remember('files',['C:\\Деталь.m3d'])
        item=action({'action':'list'})['items'][0]
        remember('text','Обозначение')
        remember('files',['C:\\Деталь.m3d'])
        self.assertEqual(action({'action':'list'})['items'],[item,dict(
            id=action({'action':'list'})['items'][1]['id'],kind='text',value='Обозначение')])
        with patch.dict(action.__globals__,restore_clipboard131=lambda entry:self.assertEqual(entry,item)):
            self.assertEqual(action({'action':'restore','id':item['id']}),{'ok':True})
        for i in range(40):remember('text',str(i))
        self.assertEqual(len(action({'action':'list'})['items']),30)
        with self.assertRaises(ValueError):action({'action':'restore','id':item['id']})
