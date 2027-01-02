"""Shared 3D annotations. Temporary project folders only."""
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import tempfile
import unittest
import uuid


class SharedLeaders(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.folder = Path(tmp.name).resolve()
        def require(ok, message):
            if not ok:
                raise ValueError(message)
        self.state = dict(rows=[dict(file='part', uid='A', emb=0), dict(file='part', uid='B', emb=1)],
                          files={'part': str(self.folder/'Детали'/'Деталь.m3d')})
        env = dict(Path=Path, storage=self.folder, here=self.folder, re=re, uuid=uuid, os=os, require=require, json=json,
                   ident=lambda s: hashlib.sha256(str(s).encode()).hexdigest()[:24],
                   projects={'p':self.state}, project_folder=lambda sid:self.folder)
        exec((Path(__file__).resolve().parents[1]/'src/py/04-notes-prefs.py').read_text('utf-8-sig').split('def client_file():')[0], env)
        self.run_action = env['solid_notes2']
        self.pin = dict(text='Клей', color='#ce362c', group=2, scale=.0005, origin=[1,2,3],
                        at=[12.3,78,8], tri=[0,0,0,0,3,7,8,0,6,0,7,9])

    def call(self, **params):
        return self.run_action(dict({'project':'p','uid':'A','file':'part'}, **params))

    def test_shared_per_model_across_different_sync_roots(self):
        self.assertEqual(self.call()['items'], [])
        self.assertFalse((self.folder/'Пометки 3D').exists())
        old=self.call(action='save', **self.pin)['item']
        other=self.call(action='save', **self.pin)['item']
        self.assertEqual(self.call(uid='B')['items'], [])
        self.folder=shutil.copytree(self.folder/'Пометки 3D', self.folder/'Коллега'/'Пометки 3D').parent
        self.state['files']['part']=str(self.folder/'Детали'/'Деталь.m3d')
        self.assertEqual(len(self.call()['items']),2)
        changed=self.call(action='save', **dict(old,text='Зазор',label=[.45,.7]))['item']
        self.assertTrue(self.call(action='save', **old)['conflict'])
        self.assertTrue(self.call(action='delete', **old)['conflict'])
        self.call(action='delete', **other)
        self.assertEqual(self.call()['items'],[changed])
        self.assertTrue(self.call(action='save', **other)['conflict'])

    def test_bad_input_and_damaged_item(self):
        for change in [dict(id='../bad'), dict(uid='wrong'), dict(text='  '), dict(label=[5,.2]),
                       dict(group=-1),dict(scale=float('inf')),dict(at=[0,float('nan'),0]),dict(tri=[])]:
            with self.assertRaises(ValueError):
                self.call(action='save', **dict(self.pin,**change))
        first=self.call(action='save', **self.pin)['item']
        path=next((self.folder/'Пометки 3D').glob('*'+first['id']+'.json'))
        path.write_text('bad json')
        second=self.call(action='save', **self.pin)['item']
        self.assertEqual(self.call(),dict(items=[second],bad=1))
