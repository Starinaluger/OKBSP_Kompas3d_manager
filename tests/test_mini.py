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
        self.title=title;self.address=address;self.on_top=k.get('on_top',False);self.js=[];self.seen=not k.get('hidden',False)
        self.native=types.SimpleNamespace(Handle=types.SimpleNamespace(ToInt64=lambda:0))
        self.events=types.SimpleNamespace(shown=Event(),closing=Event(),closed=Event())
    def restore(self):pass
    def show(self):self.seen=True
    def hide(self):self.seen=False
    def close(self):
        if any(fn() is False for fn in self.events.closing.all):return
        self.seen=None
        for fn in self.events.closed.all:fn()
    destroy=close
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

    def test_closed_windows_wait_unseen(self):
        made=[];act=self.app['mini_action200'];g=self.g
        def create(*a,**k):made.append(Window(*a,**k));return made[-1]
        g['native']=Window();g['place_window130']=g['save_place130']=lambda *a:None
        with patch.dict(sys.modules,webview=types.SimpleNamespace(create_window=create)):
            act({'action':'warm','sid':'a'})
            self.assertEqual([w.seen for w in made],[False])
            act({'action':'warm','sid':'a'});act({'action':'viewer','sid':'b','row':3,'stamp':'s'})
            self.assertEqual([w.seen for w in made],[True])
            self.assertEqual(made[0].js,['window.seekViewer200?.("b", 3, "s")'])
            # The key in the window and the cross on its frame both hide it.
            act({'action':'closeViewer','sid':'b'});self.assertEqual((made[0].seen,g['viewer_windows200']),(False,{}))
            act({'action':'viewer','sid':'a','row':1});made[0].close();self.assertFalse(made[0].seen)
            # Two projects at once: only one window is kept.
            act({'action':'viewer','sid':'a'});act({'action':'viewer','sid':'b'})
            act({'action':'closeViewer','sid':'a'});act({'action':'closeViewer','sid':'b'})
            self.assertEqual([w.seen for w in made],[False,None])
            act({'action':'class','sid':'a','row':2});c=made[2]
            self.assertTrue(c.on_top and c.address.endswith('/?class=a&row=2'))
            self.assertEqual(self.app['pin_window']({'window':'class','toggle':True}),dict(pinned=False))
            c.close();self.assertFalse(c.seen)
            act({'action':'class','sid':'b','row':4});self.assertTrue(c.seen and len(made)==3 and '"b", 4' in c.js[0])
            g['mini_window200']=None;self.app['close_mini200']()
            self.assertEqual([w.seen for w in made],[None]*3)

    def test_refusals(self):
        for params in ({'action':'show','sid':'no'},{'action':'show','sid':'a'},{'action':'open'}):
            with self.assertRaises(ValueError):self.app['mini_action200'](params)


if __name__=='__main__':
    unittest.main()
