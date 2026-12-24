# -*- coding: utf-8 -*-
"""The reader of a printed specification (18-spw-sheet.py): rows, sections and the texts on the margins."""
import re
import unittest
from pathlib import Path

try:import fitz
except ImportError:fitz=None

ROOT=Path(__file__).resolve().parent.parent
FONT=Path(r'C:\Windows\Fonts\GOST_A.TTF')


@unittest.skipUnless(fitz and FONT.is_file(),'PyMuPDF or the font is missing')
class SheetTest(unittest.TestCase):
    def setUp(self):
        self.ns={'Path':Path,'re':re}
        exec(compile((ROOT/'src'/'py'/'18-spw-sheet.py').read_text(encoding='utf-8'),'sheet','exec'),self.ns)
        k=72/25.4;self.doc=fitz.open();page=self.doc.new_page(width=210*k,height=297*k)
        def put(x,y,text,h=5.08,turn=0):page.insert_text((x*k,y*k),text,fontsize=h*k,fontfile=str(FONT),fontname='G',rotate=turn)
        put(60,15,'Обозначение');put(125,15,'Наименование')
        put(134,33.8,'Детали')
        put(35,49.8,'1');put(40.5,49.8,'АШСД.741131.018');put(110.5,49.8,'Балка');put(176.6,49.8,'1')
        put(110.5,57.8,'длинная')
        put(114,263,'АШСД.203625.001',10.29);put(105,282,'Резонатор',7.31)
        # The code of the project stands between «Справ. №» and «Подп. и дата».
        put(14.4,145.7,'Л10-30',7.31,90)
    def test_sheet(self):
        r=self.ns['sheet_read200'](self.doc)
        self.assertEqual([x['title'] for x in r['rows'] if 'title' in x],['Детали'])
        row=[x for x in r['rows'] if 'title' not in x]
        self.assertEqual(len(row),1)
        self.assertEqual((row[0]['position'],row[0]['mark'],row[0]['name'],row[0]['quantity'],row[0]['slot']),('1','АШСД.741131.018','Балка\nдлинная','1',3))
        self.assertEqual((r['stamp']['mark'],r['stamp']['name']),('АШСД.203625.001','Резонатор'))
    def test_empty_line_of_a_column(self):
        # КОМПАС prints «Примечания» alone and the replacement beside the next line: the name begins with an empty line.
        k=72/25.4;put=lambda x,y,text:self.doc[0].insert_text((x*k,y*k),text,fontsize=5.08*k,fontfile=str(FONT),fontname='G')
        put(40.5,73.8,'Примечания');put(40.5,81.8,'* Замена');put(110.5,81.8,'на DIN933');put(40.5,89.8,'** Ещё');put(40.5,97.8,'*** Замена');put(110.5,97.8,'на DIN912')
        row=self.ns['sheet_read200'](self.doc)['rows'][-1]
        self.assertEqual((row['mark'],row['name'],row['lines']),('Примечания\n* Замена\n** Ещё\n*** Замена','\nна DIN933\n\nна DIN912',4))
    def test_registration_sheet(self):
        # The last sheet: its cells get the numbers of КОМПАС; one that holds only a space is there too, so it can be filled.
        k=72/25.4;page=self.doc.new_page(width=210*k,height=297*k)
        def put(x,y,text):page.insert_text((x*k,y*k),text,fontsize=5.08*k,fontfile=str(FONT),fontname='G')
        for x in self.ns['SHEET_CHANGE200']:page.draw_line((x*k,16*k),(x*k,277*k))
        put(75,12,'Лист регистрации изменений');put(23.62,49.77,'1');put(93.5,49.77,'АШСД.34-2026');put(44,57.77,'\u00a0')
        r=self.ns['sheet_read200'](self.doc);f=r['stamp']['fields']
        self.assertEqual({k:f[k]['text'] for k in f if len(k)==5},{'10010':'1','10016':'АШСД.34-2026','10022':''})
        self.assertTrue(r['pages'][1]['change']);self.assertNotIn('change',r['pages'][0])
        self.assertNotIn('АШСД.34-2026',[t[5] for t in r['pages'][1]['texts']])
    def test_registration_key(self):
        ns={'re':re,'Path':Path};exec(compile((ROOT/'src'/'py'/'18-spw-stamp.py').read_text(encoding='utf-8'),'stamp','exec'),ns)
        self.assertEqual([ns['stamp_key200'](k) for k in ('10010','10299','10009','10300','160_2')],[('10010',0),('10299',0),None,None,('160',2)])
        self.assertEqual(ns['stamp_title200']('10016'),'Лист регистрации · строка 1 · № докум.')
    def test_project_code(self):
        texts=self.ns['sheet_read200'](self.doc)['pages'][0]['texts']
        self.assertEqual([(t[0],t[4],t[5]) for t in texts if 125<t[2]<147],[])
        f=self.ns['sheet_read200'](self.doc)['stamp']['fields']['1500'];self.assertEqual((f['h'],f['text']),(7.31,'Л10-30'))

    def test_changes_of_next_sheet(self):
        # The line of the changes stands at the bottom of the next sheets; its cells carry the number of the sheet.
        k=72/25.4;page=self.doc.new_page(width=210*k,height=297*k)
        put=lambda x,y,text:page.insert_text((x*k,y*k),text,fontsize=5.08*k,fontfile=str(FONT),fontname='G')
        put(60,15,'Обозначение');put(125,15,'Наименование');put(22,286.3,'1');put(28,286.3,'Зам');put(37.5,286.3,'АШСД.34');put(37.5,291.3,'№ докум.')
        r=self.ns['sheet_read200'](self.doc)
        self.assertEqual({k:v['text'] for k,v in r['stamp']['fields'].items() if '_' in k},{'140_2':'1','150_2':'Зам','160_2':'АШСД.34'})
        self.assertIn('№ докум.',[t[5] for t in r['pages'][1]['texts']])


class StampTest(unittest.TestCase):
    """18-spw-stamp.py: what the page may write into the stamp of a SPW."""
    def setUp(self):
        def require(ok,text):
            if not ok:raise ValueError(text)
        self.ns={'Path':Path,'re':re,'require':require}
        exec(compile((ROOT/'src'/'py'/'18-spw-stamp.py').read_text(encoding='utf-8'),'stamp','exec'),self.ns)
        self.now=dict.fromkeys(self.ns['SPW_STAMP200'],'');self.now.update({'1':'Блок питания','2':'АШСД.1','25':'АШСД.0'})
    def patch(self,**cells):return self.ns['stamp_patch200']({k[1:]:v for k,v in cells.items()},self.now)
    def test_written(self):
        self.assertEqual(self.patch(c25={'from':'АШСД.0','to':' АШСД.7 '},c1500={'from':'','to':'Л10-30'}),{'25':'АШСД.7','1500':'Л10-30'})
        # The name may take two lines; the same name divided otherwise is not a change.
        self.assertEqual(self.patch(c1={'from':'Блок питания','to':'Блок\nпитания'}),{})
        self.assertEqual(self.patch(c1={'from':'Блок питания','to':'Блок\nсвязи'}),{'1':'Блок\nсвязи'})
        self.assertEqual(self.patch(c25={'from':'АШСД.0','to':''}),{'25':''})
    def test_refused(self):
        for bad in (dict(c25={'from':'старое','to':'новое'}),dict(c2={'from':'АШСД.1','to':''}),dict(c7={'from':'','to':'1'}),
                    dict(c25={'from':'АШСД.0','to':'а\nб'}),dict(c25={'from':'АШСД.0','to':'а'*251}),dict(c25={'from':'АШСД.0'}),{}):
            with self.assertRaises(ValueError):self.patch(**bad)

    def test_next_sheet(self):
        class Cell:Str=''
        class Sheet:
            def __init__(self):
                cells={};self.Stamp=type('S',(),{'Text':staticmethod(lambda n:cells.setdefault(n,Cell()))})
        sheets=[Sheet(),Sheet()]
        d=type('D',(),{'LayoutSheets':type('L',(),{'Count':2,'Item':staticmethod(lambda i:sheets[i])})})
        sheets[1].Stamp.Text(160).Str='АШСД.34'
        self.now=self.ns['stamp_cells200'](d,['160_2'])
        self.assertEqual((self.now['160'],self.now['160_2']),('','АШСД.34'))
        self.assertEqual(self.patch(c160_2={'from':'АШСД.34','to':'АШСД.35'}),{'160_2':'АШСД.35'})
        with self.assertRaises(ValueError):self.ns['stamp_cells200'](d,['160_3'])
        for bad in ('160_1','25_2','160_x','1_2'):self.assertIsNone(self.ns['stamp_key200'](bad))


if __name__=='__main__':unittest.main()
