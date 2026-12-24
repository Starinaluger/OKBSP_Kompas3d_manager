import os
import runpy
import sys
import tempfile
import types
import unittest
from pathlib import Path
from unittest.mock import patch


class Event:
    def __init__(self):self.all=[]
    def __iadd__(self,fn):self.all.append(fn);return self


class Window:
    def __init__(self,title='',address='',**k):
        self.title=title;self.address=address;self.on_top=k.get('on_top',False);self.js=[]
        self.events=types.SimpleNamespace(shown=Event(),closing=Event(),closed=Event())
    def restore(self):pass
    def show(self):pass
    def run_js(self,text):self.js.append(text)


class Mini(unittest.TestCase):
    """«Структура» in its own window over КОМПАС, 28-mini.py."""
    def setUp(self):
        profile=tempfile.TemporaryDirectory()
        self.addCleanup(profile.cleanup)
        with patch.dict(os.environ,LOCALAPPDATA=profile.name):
            self.app=runpy.run_path(str(Path(__file__).resolve().parents[1]/'src'/'Менеджер проекта.pyw'))
        self.g=self.app['mini_action200'].__globals__
        self.g['projects'].update({k:dict(rows=[dict(name=n)]) for k,n in (('a','Крышка'),('b','Узел'))})

    def test_one_window(self):
        made=[]
        def create(*a,**k):made.append(Window(*a,**k));return made[-1]
        self.g['native']=Window()
        with patch.dict(sys.modules,webview=types.SimpleNamespace(create_window=create)):
            self.app['mini_action200']({'action':'show','sid':'a'})
            self.app['mini_action200']({'action':'show','sid':'b'})
        self.assertEqual(len(made),1)
        w=made[0]
        self.assertTrue(w.title.endswith('Крышка') and w.address.endswith('/?small=a') and w.on_top)
        self.assertIn('"b"',w.js[0])
        # The pin of the small window does not touch the main one.
        self.assertEqual(self.app['pin_window']({'small':True,'toggle':True}),dict(pinned=False))
        self.assertFalse(self.g['native'].on_top)
        self.assertEqual(self.app['pin_window']({'toggle':True}),dict(pinned=True))
        self.assertFalse(w.on_top)
        for fn in w.events.closed.all:fn()
        self.assertIsNone(self.g['mini_window200'])

    def test_refusals(self):
        for params in ({'action':'show','sid':'no'},{'action':'show','sid':'a'},{'action':'open'}):
            with self.assertRaises(ValueError):self.app['mini_action200'](params)


if __name__=='__main__':
    unittest.main()
