"""Группы извещений: создание по строкам «Структуры», номер изменения, сохранение. Файлы временные, КОМПАС не нужен."""
import json
import os
import runpy
import sys
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parent))
from test_notice_journal import cdw, spw


class Groups(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        base = Path(temp.name).resolve()
        rkd = base / 'Изделие' / '01 РКД'
        rkd.mkdir(parents=True)
        root = rkd / 'Сборка.a3d'
        root.write_bytes(b'model')
        with patch.dict(os.environ, LOCALAPPDATA=str(base)):
            app = runpy.run_path(str(Path(__file__).resolve().parents[1] / 'src' / 'Менеджер проекта.pyw'))
        self.app = app['notice_journal200'].__globals__
        self.assertTrue(str(self.app['storage']).startswith(str(base)))
        self.app['storage'].mkdir(parents=True, exist_ok=True)
        import zipfile
        files = {}
        for key, name, raw in (
                ('c1', 'Корпус.cdw', cdw([(2, 'АБВГ.301111.002'), (110, 'Иванов')])),
                ('c2', 'Шток.cdw', cdw([(2, 'АБВГ.301111.003'), (110, 'Иванов'), (140, '1'), (160, 'АБВГ.34-2026-1')])),
                ('s1', 'Сборка.spw', spw([(2, 'АБВГ.301111.001'), (110, 'Иванов')]))):
            p = rkd / name
            with zipfile.ZipFile(p, 'w') as z:
                z.writestr('Contents', raw)
            files[key] = str(p)
        row = lambda uid, name, mark, **k: dict(dict(uid=uid, name=name, mark=mark, filename=str(root), file=True, a=False, docs=[], spw=[]), **k)
        self.app['snapshot'] = dict(project='t', files=files, rows=[
            row('0', 'Сборка', 'АБВГ.301111.001', a=True, spw=['s1']), row('1', 'Корпус', 'АБВГ.301111.002', docs=['c1']),
            row('2', 'Шток', 'АБВГ.301111.003', docs=['c2']), row('3', 'Шток', 'АБВГ.301111.003', docs=['c2']), row('4', 'Винт', '')])
        self.act = lambda action, **k: self.app['notices_action200'](dict(action=action, **k))

    def test_new_group(self):
        got = self.act('group-new', uids=['0', '1', '2', '3', '4'])
        items = got['groups'][0]['items']
        self.assertEqual([x['name'] for x in items], ['АБВГ.301111.001 Сборка', 'АБВГ.301111.002 Корпус', 'АБВГ.301111.003 Шток'])
        self.assertEqual([x['izm'] for x in items], [1, 1, 2])
        self.assertEqual([x['docs'][0]['key'] for x in items], ['s1', 'c1', 'c2'])
        self.assertEqual(got['skipped'], ['Винт'])
        # Второе извещение на тот же чертёж — следующее изменение, и у группы своё имя.
        again = self.act('group-new', uids=['1'])['groups']
        self.assertEqual(again[0]['items'][0]['izm'], 2)
        self.assertNotEqual(again[0]['name'], again[1]['name'])
        self.assertEqual(self.act('groups')['groups'], again)
        with self.assertRaisesRegex(ValueError, 'нет чертежей'):
            self.act('group-new', uids=['4'])

    def test_save(self):
        got = self.act('group-new', uids=['1', '2'])
        pack = [dict(g, items=[dict(x, docs=[d['path'] for d in x['docs']]) for x in g['items']]) for g in got['groups']]
        pack[0]['items'].reverse()
        pack[0]['items'][0].update(name='  Замена   штока ', number='АБВГ.40-2026-1/2', izm=3)
        saved = self.act('group-save', groups=pack, rev=got['rev'])
        first = saved['groups'][0]['items'][0]
        self.assertEqual((first['name'], first['number'], first['izm'], first['docs'][0]['key']), ('Замена штока', 'АБВГ.40-2026-1/2', 3, 'c2'))
        with self.assertRaisesRegex(ValueError, 'в другом окне'):
            self.act('group-save', groups=pack, rev=got['rev'])
        pack[0]['items'][0]['izm'] = 0
        with self.assertRaisesRegex(ValueError, 'от 1 до 99'):
            self.act('group-save', groups=pack, rev=saved['rev'])
        # Группа без извещений исчезает.
        pack[0]['items'] = []
        self.assertEqual(self.act('group-save', groups=pack, rev=saved['rev'])['groups'], [])

    def test_draft_round_trip(self):
        files = self.act('draft-files')['files']
        docs = [d['path'] for d in files if d['key'] in ('s1','c1')]
        before = {p:Path(p).read_bytes() for p in self.app['snapshot']['files'].values()}
        got = self.act('draft-save', name='Блок', number='АБВГ.12-26', izm=2, docs=docs,
                       details=dict(content='Было 30\nСтало 35', date='2026-12-27'), rev=0)
        self.assertEqual(len(docs),2)
        self.assertEqual(self.act('groups')['groups'],got['groups'])
        item = got['groups'][0]['items'][0]
        self.assertEqual(item['id'],got['edited'])
        item['docs'] = docs
        item['number'] = '123'
        saved = self.act('group-save', groups=got['groups'],rev=got['rev'])
        self.assertEqual(saved['groups'][0]['items'][0]['details']['content'],'Было 30\nСтало 35')
        with self.assertRaisesRegex(ValueError,'другом окне'):
            self.act('draft-save',rev=got['rev'])
        with self.assertRaisesRegex(ValueError,'документы'):
            self.act('draft-save',rev=saved['rev'],id=item['id'],name='A',izm=1,docs=['..\\alien.spw'])
        self.assertEqual(saved,self.act('groups'))
        self.assertEqual(before,{p:Path(p).read_bytes() for p in before})

    def test_notice_references(self):
        catalog=self.act('draft-files')
        docs={d['key']:d for d in catalog['files']}
        self.assertEqual(len(docs['c2']['variants']),1)
        self.assertEqual(docs['s1']['variants'][0]['mark'],'АБВГ.301111.001')
        mark=docs['c1']['variants'][0]['mark']
        head='🔧 Перенести в '
        link=dict(mark=mark,path=docs['c1']['path'],start=len(head.encode('utf-16-le'))//2)
        fields=dict(content=head+mark,links=[link],usage='Узел 1',norm='Контроль',code='3')
        got=self.act('draft-save',name='Изменение СП',izm=1,rev=0,docs=[docs['s1']['path']],details=fields)
        item=got['groups'][0]['items'][0]
        self.assertEqual([d['key'] for d in item['docs']],['s1'])
        item['docs']=[d['path'] for d in item['docs']]
        self.act('group-save',groups=got['groups'],rev=got['rev'])
        saved=self.act('groups')['groups'][0]['items'][0]['details']
        for k,v in fields.items():self.assertEqual(saved[k],v)
        with self.assertRaisesRegex(ValueError,'изменилось'):
            self.app['notice_details200'](dict(fields,content='Новый текст'))

    def test_draft_proof(self):
        import fitz,base64
        docs = [self.act('draft-files')['files'][0]['path']]
        got = self.act('draft-save',name='Статор',izm=1,docs=docs,rev=0,
                       details=dict(content='Изменить отверстие.\n'*65+'Последняя строка'))
        params=dict(rev=got['rev'],id=got['edited'])
        preview=self.act('draft-preview',page=999,**params)
        self.assertGreater(preview['count'],1)
        self.assertEqual(preview['page'],preview['count']-1)
        self.assertTrue(base64.b64decode(preview['image']).startswith(b'\x89PNG'))
        target=Path(self.app['storage'])/'Проверка.pdf'
        from unittest.mock import Mock
        self.app['native']=Mock()
        self.app['native'].create_file_dialog.return_value=[str(target)]
        with patch.dict('sys.modules',webview=Mock()):
            self.act('draft-pdf',**params)
            with self.assertRaisesRegex(ValueError,'уже есть'):
                self.act('draft-pdf',**params)
        with fitz.open(str(target)) as pdf:
            self.assertGreater(pdf[0].rect.width,pdf[0].rect.height)
            self.assertIn('Статор',pdf[0].get_text())
            self.assertIn('Последняя строка',' '.join(pdf[-1].get_text().split()))
            self.assertEqual(len(pdf),preview['count'])

    def test_notice_rich_content(self):
        import fitz
        refs=self.act('draft-files')['files']
        fields=dict(content='Заголовок\n1. Размер 35 ±0,5\n\nØ6',align=[1,0,0,2],
                    runs=[[0,9,1],[13,19,22]])
        saved=self.act('draft-save',name='Бланк',rev=0,izm=1,docs=[refs[0]['path']],details=fields)
        item=self.app['notice_groups_read200']()['groups'][0]['items'][0]
        for k,v in fields.items():self.assertEqual(item['details'][k],v)
        rows=self.app['notice_layout200'](item['details'])['lines']
        self.assertEqual((rows[0]['align'],rows[0]['runs']),(1,[['Заголовок',1]]))
        self.assertEqual(rows[1]['runs'][1],['Размер',22])
        self.assertEqual(rows[-1]['align'],2)
        blob=self.app['notice_proof_bytes200'](item)
        with fitz.open(stream=blob,filetype='pdf') as pdf:
            self.assertIn('Заголовок',pdf[0].get_text())
        with self.assertRaises(ValueError):self.app['notice_details200'](dict(fields,runs=[[0,99,1]]))
        with self.assertRaises(ValueError):self.app['notice_details200'](dict(fields,align=[7]))

    def test_notice_sheet_import(self):
        import fitz
        file=self.app['storage']/'stand.pdf'
        with fitz.open() as pdf:
            p=pdf.new_page(width=842,height=595)
            font=Path(os.environ.get('WINDIR','C:/Windows'))/'Fonts'/'arial.ttf'
            p.insert_font(fontname='NT',fontfile=str(font))
            for x,y,label in [(140,25,'Извещение'),(260,166,'Содержание изменения'),(140,42,'ИЗВ-1'),
                              (110,200,'Заменить'),(110,220,'Строка 2'),(186,76,'24.12.2026')]:
                p.insert_text((x,y),label,fontname='NT',fontsize=9)
            pdf.save(str(file))
        key='test-key'
        self.app['spec_doc_keys200']['t',key]=file
        self.app['notice_files200'][key]=file
        with self.assertRaises(ValueError):self.act('sheet-fields',doc=key,version='stale')
        row=self.act('sheet-fields',doc=key,version=self.app['pathstat'](file))
        self.assertEqual(row['details']['content'],'Заменить\nСтрока 2')
        self.assertEqual(row['details']['date'],'2026-12-24')
        self.assertEqual(row['number'],'ИЗВ-1')
        self.assertEqual(self.act('groups')['groups'],[])

    def test_notice_gallery(self):
        base=self.app['project_base'](self.app['rootfile']())
        folder=base/'Извещения'
        folder.mkdir()
        (folder/'Old').mkdir()
        for name in ['АШСД.34-2026-1.cdw','АШСД.34-2026-1.pdf','Old/old.cdw','другой.doc']:
            (folder/name).write_bytes(b'test')
        (base/'АШСД.34-2026-2.cdw').write_bytes(b'test')
        g=self.act('gallery')['items']
        self.assertEqual(len(g),2)
        pair=next(x for x in g if x['pdf'])
        self.assertEqual(pair['main']['ext'],'.cdw')
        self.assertEqual(pair['pdf']['name'],'АШСД.34-2026-1.pdf')

    def test_issue_copy_guards(self):
        from unittest.mock import Mock
        import zipfile,fitz
        base=self.app['storage']
        template=base/'sample.cdw'
        def write_template(src):
            with zipfile.ZipFile(template,'w') as z:
                z.writestr('MetaInfo','<sheet format="4" orientation="1"><style number="72"/></sheet>'.encode('utf16'))
                z.writestr('Sources',('<?xml version="1.0"?>'+src).encode('utf16'))
                z.writestr('Contents',b'')
        write_template('original.a3d')
        with self.assertRaisesRegex(ValueError,'внешние'):
            self.app['notice_prepare200'](template,base/'bad.cdw')
        write_template('')
        original=template.read_bytes()
        f=self.act('draft-files')['files'][0]
        saved=self.act('draft-save',rev=0,name='Прижим',number='АБВГ.34-2026-4',docs=[f['path']],izm=1,details=dict(content='Изменить'))
        params=dict(id=saved['edited'],rev=saved['rev'],template=str(template))
        self.app['native']=Mock()
        out=base/'release.cdw'
        self.app['native'].create_file_dialog.return_value=[str(out)]
        def fake(app,path,pdf,item):
            self.assertNotEqual(path,template)
            path.write_bytes(b'new')
            with fitz.open() as doc:
                doc.new_page();doc.save(str(pdf))
        with patch.dict('sys.modules',webview=Mock()),patch.dict(self.app,notice_isolated200=lambda f:f(None),notice_cad200=fake):
            self.act('issue',**params)
            self.assertEqual(out.read_bytes(),b'new')
            self.assertEqual(template.read_bytes(),original)
            self.assertEqual(self.act('sheet',**params)['pages'],1)
            with self.assertRaisesRegex(ValueError,'существует'):
                self.act('issue',**params)
            with self.assertRaisesRegex(ValueError,'Обновите'):
                self.act('issue',**dict(params,rev=0))
            out.with_suffix('.pdf').write_bytes(b'changed')
            self.assertTrue(self.act('sheet',**params)['draft'])

    def test_izm_and_damaged(self):
        self.assertEqual(self.act('izm')['izm'], {'c2': dict(n=1, number='АБВГ.34-2026-1', id=self.app['notice_key200']('АБВГ.34-2026-1'))})
        path = self.app['notice_groups_path200']()
        path.write_text('{', 'utf8')
        # Испорченный файл не затирается новым списком.
        with self.assertRaisesRegex(ValueError, 'не читается'):
            self.act('group-new', uids=['1'])
        self.assertEqual(path.read_text('utf8'), '{')
        path.write_text(json.dumps(dict(rev=1, groups=[])), 'utf8')
        self.assertEqual(self.act('groups')['groups'], [])


if __name__ == '__main__':
    unittest.main()
