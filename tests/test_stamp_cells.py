# -*- coding: utf-8 -*-
"""Cells of the stamps that КОМПАС treats in its own way: cleared ones and those nobody has typed into."""
import re
import types
import unittest
from pathlib import Path

ROOT=Path(__file__).resolve().parent.parent

def require(ok,text):
    if not ok:raise ValueError(text)

def load(name,**more):
    ns={'Path':Path,'re':re,'require':require,**more}
    exec(compile((ROOT/'src'/'py'/name).read_text(encoding='utf-8'),name,'exec'),ns)
    return ns


class Stamp:
    """As in КОМПАС: a cell without a text leaves the list at once."""
    def __init__(self,cells):
        self.cells={k:types.SimpleNamespace(Str=v) for k,v in cells.items()}
    def Text(self,n):return self.cells.setdefault(n,types.SimpleNamespace(Str=''))
    def Update(self):pass


class ClearTest(unittest.TestCase):
    def setUp(self):
        self.ns=load('13-stamp-tt.py',stamp_fields={},CastTo=lambda d,_:d)
        self.stamp=Stamp({110:'Иванов',111:'Петров',114:'Сидоров'})
        sheet=types.SimpleNamespace(Stamp=self.stamp)
        self.d=types.SimpleNamespace(LayoutSheets=types.SimpleNamespace(Count=1,Item=lambda i:sheet))
        def slots(d):
            # The walk goes from the last cell to the next one and stops when that cell is gone.
            for n in [k for k,c in self.stamp.cells.items() if c.Str]:
                if not self.stamp.cells[n].Str:return
                yield 'stamp:0:%d'%n,self.stamp.cells[n],self.stamp
                if not self.stamp.cells[n].Str:return
        self.ns['drawing_text_slots']=slots
    def texts(self):return {k:c.Str for k,c in self.stamp.cells.items() if c.Str}
    def test_several_names(self):
        self.ns['apply_text_slots'](self.d,{'stamp:0:110':'','stamp:0:111':'','stamp:0:114':''})
        self.assertEqual(self.texts(),{})
        # Once more: they are empty already, that is no error.
        self.ns['apply_text_slots'](self.d,{'stamp:0:110':'','stamp:0:111':''})
    def test_mixed(self):
        self.ns['apply_text_slots'](self.d,{'stamp:0:110':'','stamp:0:111':'Орлов','stamp:0:130':'01.12.26'})
        self.assertEqual(self.texts(),{111:'Орлов',114:'Сидоров',130:'01.12.26'})
    def test_lost_text(self):
        with self.assertRaises(ValueError):self.ns['apply_text_slots'](self.d,{'text:7':'новое'})


class TypedTest(unittest.TestCase):
    """18-spw-typed.py: which cells of the registration sheet the own КОМПАС has to type into, and where they are."""
    def setUp(self):self.ns=load('18-spw-typed.py')
    def test_lack(self):
        # A space that does not break holds a cleared cell: КОМПАС has it already.
        stamp=Stamp({10010:'1',10012:'\u00a0'})
        self.ns['stamp_sheet200']=lambda d,n:types.SimpleNamespace(Stamp=stamp)
        self.assertEqual(self.ns['change_cells200'](None,['10010','10012','10020']),['10020'])
    def test_columns(self):
        x=self.ns['CHANGE_X200']
        self.assertEqual((len(x),x[0],x[-1]),(11,20,205));self.assertEqual(list(x),sorted(x))
        # The page draws the same table.
        js=(ROOT/'src'/'ui'/'js'/'82-change-sheet200.js').read_text(encoding='utf-8')
        self.assertIn('regCols200=['+','.join(map(str,x))+']',js)
    def test_window(self):
        self.assertEqual(self.ns['main_window200'](types.SimpleNamespace(ksGetHWindow=7)),7)
        self.assertEqual(self.ns['main_window200'](types.SimpleNamespace(ksGetHWindow=lambda:7)),7)


if __name__=='__main__':unittest.main()
