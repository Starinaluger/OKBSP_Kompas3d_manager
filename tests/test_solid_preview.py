"""Detached preview, no running CAD server required."""
import hashlib
import json
import tempfile
import threading
import unittest
from pathlib import Path
from unittest.mock import Mock, patch


class SolidPreview(unittest.TestCase):
    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.root = Path(folder.name)
        self.model = self.root / 'sample.m3d'
        self.model.write_bytes(b'v1')
        def keep(path, value):
            path.parent.mkdir(exist_ok=True)
            path.write_bytes(value)
        scope = dict(Path=Path, threading=threading, json=json, storage=self.root,
                     keep_file74=keep, pathstat=lambda p: p.read_text(),
                     ident=lambda s: hashlib.sha256(str(s).encode()).hexdigest(),
                     snapshot=dict(project='copy', rows=[dict(file='m')], files={'m': str(self.model)}))
        module = Path(__file__).resolve().parents[1] / 'src/py/19-solid.py'
        exec(module.read_text('utf-8-sig'), scope)
        self.scope=scope
        self.labels = scope['thread_labels200']
        self.read = scope['read_solid200'] = Mock(side_effect=lambda p, i, *report: dict(index=i))
        scope['read_assembly_meshes200'] = Mock(return_value={})
        self.ask = lambda **kw: scope['solid200'](dict({'project':'copy','file':'m'}, **kw))

    def face_reader(self, first=None):
        # Dispatches returned by ModelObjects(6), with or without shared tessellation.
        api=Mock(MakeIID=lambda iid:iid,com_error=RuntimeError)
        client=Mock(CastTo=lambda obj,_:obj)
        self.scope['thread_labels200']=lambda *args:{}
        points=(0,0,0, 1,0,0, 0,1,0)
        triangle=(True,points,(0,1,2),(0,0,1)*3)
        top=Mock()
        faces=[Mock(),Mock()]
        top._oleobj_.InvokeTypes.return_value=faces
        for face in faces:
            face.GetTypeInfo().GetTypeAttr().iid='{299A549E-3F82-4F60-98A3-258D632AA635}'
            mesh=face.Tessellation
            mesh.QueryInterface.return_value=mesh
            mesh.InvokeTypes.side_effect=lambda key,*args:{2005:True,2006:triangle}[key]
            def dispatch(key,*args,f=face):
                if key==12:return f.Tessellation
                if key==2006 and f is faces[0] and first is not None:return first
                return {2005:True,2006:triangle}[key]
            face.InvokeTypes.side_effect=dispatch
        if first=='unsupported':faces[0].Invoke.side_effect=RuntimeError()
        with patch.dict('sys.modules',{'pythoncom':api,'win32com.client':client}):
            result=self.scope['faces_mesh200'](top)
        self.assertEqual([x[:3] for x in result],[triangle[1:]]*2)
        return faces

    def test_face_dispatch_avoids_proxy_without_changing_tessellation(self):
        for face in self.face_reader():
            face.Invoke.assert_called_once_with(2003,0,4,0,.1)
            self.assertEqual([args[0][0] for args in face.InvokeTypes.call_args_list],[2005,2006])
            face.Tessellation.QueryInterface.assert_not_called()

    def test_unsupported_face_dispatch_uses_proxy_for_component(self):
        a,b=self.face_reader('unsupported')
        b.Invoke.assert_not_called()
        for face in (a,b):
            face.Tessellation.Invoke.assert_called_once_with(2003,0,4,0,.1)

    def test_incomplete_face_is_retried_through_tessellation(self):
        a,b=self.face_reader((True,(1,2,3),(0,1,2),()))
        a.Tessellation.Invoke.assert_called_once()
        b.Tessellation.Invoke.assert_not_called()

    def shown_in_cad(self):
        """Two equal bushings and a plate inside a turned unit, and the КОМПАС document that holds them."""
        turn=[0,1,0,0, -1,0,0,0, 0,0,1,0, 100,20,-30,1]
        at=lambda x:[1,0,0,0, 0,1,0,0, 0,0,1,0, x,0,0,1]
        files={k:str(self.root/n) for k,n in dict(top='top.a3d',unit='unit.a3d',b='Bush.m3d',p='plate.m3d').items()}
        rows=[dict(id=0,uid='u0',parent=None,a=True,file='top'),
              dict(id=1,parent=0,a=True,file='unit',qty=1,poses200=[turn]),
              dict(id=2,parent=1,a=False,file='b',qty=2,poses200=[at(0),at(50)],name='bush'),
              dict(id=3,parent=1,a=False,file='p',qty=1,poses200=[at(0)],name='plate')]
        self.scope['snapshot']=dict(project='copy',rows=rows,files=files)
        def part(name,pose,inside=()):
            x=Mock(FileName=name,Detail=not inside);x.Placement.GetMatrix3D.return_value=pose
            x.Parts.Count=len(inside);x.Parts.Item.side_effect=lambda i:inside[i];return x
        cad=[part('Bush.m3d',at(50)),part('bush.m3d',at(0)),part('plate.m3d',at(0))]
        doc=Mock();doc.TopPart=part('top.a3d',None,[part('unit.a3d',turn,cad)])
        doc.SelectionManager.Select.return_value=True
        front=Mock()
        self.scope.update(CastTo=lambda x,_:x,app=Mock(),connect=Mock(),opened=lambda:{Path(files['top']):doc},
                          open_for_edit=Mock(side_effect=AssertionError('opened again')),kompas_front200=front)
        show=lambda *parts:self.scope['show_parts200'](dict(project='copy',file='top',uid='u0',parts=parts))
        return doc,cad,show,front

    def test_pair_is_selected_by_its_place(self):
        doc,cad,show,front=self.shown_in_cad()
        self.assertEqual(show([[1,2],1],[[1,3],0]),{'selected':2})
        doc.SelectionManager.Select.assert_called_once_with([cad[0],cad[2]])
        show([[1,2],0])
        doc.SelectionManager.Select.assert_called_with([cad[1]])
        self.assertEqual(front.call_count,2)

    def test_moved_or_busy_document_is_told(self):
        doc,cad,show,front=self.shown_in_cad()
        with self.assertRaisesRegex(ValueError,'Состав изменился'):show([[1,2],2])
        cad[1].Placement.GetMatrix3D.return_value=[1,0,0,0, 0,1,0,0, 0,0,1,0, 3,0,0,1]
        with self.assertRaisesRegex(ValueError,'стоят иначе'):show([[1,2],0])
        doc.SelectionManager.UnselectAll.assert_not_called()
        doc.SelectionManager.Select.return_value=False
        with self.assertRaisesRegex(ValueError,'не выделил'):show([[1,2],1])
        front.assert_not_called()

    def test_only_valid_thread_faces(self):
        t = Mock(Valid=True, Excluded=False, Internal=True, Diameter=21, Pitch=.5)
        t.BaseObject.Reference = 123
        top = Mock()
        top.Threads.Count = 4
        top.Threads.Item.side_effect = [Mock(Valid=False), Mock(Valid=True, Excluded=True),
                                       Mock(Valid=True, Excluded=False, BaseObject=None), t]
        result = self.labels(top, lambda obj, interface: obj)
        self.assertEqual(result, {123:'Внутренняя резьба · Ø21 мм · шаг 0,5 мм'})

    def test_only_explicit_click_reads_and_refreshes(self):
        self.assertEqual(self.ask(), {'wait': True})
        self.assertEqual(self.ask(fresh=True), {'wait': True})
        self.read.assert_not_called()
        self.assertEqual(self.ask(read=True), self.ask())
        self.assertEqual(self.ask(emb=1), {'wait': True})
        self.assertEqual(self.ask(emb=1, read=True), {'index': 1})
        self.assertEqual(self.ask(), {'index': 0})
        self.ask(read=True, fresh=True)
        self.assertEqual(self.read.call_count, 3)
        self.model.write_bytes(b'v2')
        self.assertEqual(self.ask(), {'wait': True})

    def test_thread_of_a_lost_face_goes_to_its_hole(self):
        import re
        self.scope['re']=re
        hole=lambda d,external=False,length=5,label='':([],[],[],label,dict(axis=[0,0,1],center=[0,0,0],d=d,length=length,external=external))
        text='Внутренняя резьба · Ø3 мм · шаг 0,5 мм'
        named=lambda out,n:[bool(x[3]) for x in self.scope['lost_threads200'](out,{text:n})]
        # The face КОМПАС names is gone: the only hole of this size. Not a shaft, not another diameter.
        self.assertEqual(named([hole(2.4587),hole(2.4587,True),hole(3),([],[],[],'',None)],1),[True,False,False,False])
        # An array of three: the other two holes of the same size and depth.
        self.assertEqual(named([hole(2.4587,label=text),hole(2.4587),hole(2.4587),hole(2.4587,length=9)],3),[True,True,True,False])
        # More holes than threads: it is not known which.
        self.assertEqual(named([hole(2.4587),hole(2.4587)],1),[False,False])
        self.assertEqual(named([hole(2.4587,label=text),hole(2.4587)],1),[True,False])

    def test_progress_reports_file_and_counter(self):
        native=self.scope['native']=Mock()
        def read(p,index,report):
            for n in range(100):report('Читаю грани',None,(n,100))
            report('Читаю грани',None,(100,100))
            return dict(index=index)
        self.read.side_effect=read
        self.ask(read=True,progress='one',counter='1 из 2')
        # The cache, the last face and hardly any of the hundred between them.
        self.assertLess(native.run_js.call_count,20)
        self.assertIn('"face": [100, 100]',native.run_js.call_args.args[0])
        text=native.run_js.call_args.args[0]
        self.assertIn('sample.m3d',text)
        self.assertIn('one',text)
        self.assertIn('1 '+json.dumps('из')[1:-1]+' 2',text)

    def test_cache_date_and_mtime_only_change(self):
        import os
        first=self.ask(meta=True,read=True)['cacheInfo']
        self.assertFalse(first['cached'])
        second=self.ask(meta=True)['cacheInfo']
        self.assertEqual(first['saved'],second['saved'])
        self.assertTrue(second['cached'])
        os.utime(self.model,(first['modified']+4,)*2)
        old=self.ask(meta=True)
        self.assertEqual(old['index'],0)
        self.assertTrue(old['cacheInfo']['stale'])
        self.assertEqual(old['cacheInfo']['newer'],['sample.m3d'])
        self.assertNotIn('index',self.ask(meta=True,check=True))
        self.assertNotIn('stale',self.ask(meta=True,read=True)['cacheInfo'])
        self.assertEqual(self.read.call_count,2)
        self.assertNotIn('stale',self.ask(meta=True)['cacheInfo'])

    def test_assembly_stale_and_parts_kept(self):
        one=[int(i%5==0) for i in range(16)]
        top=self.root/'top.a3d';top.write_bytes(b'a1')
        self.scope['snapshot']['files']['a']=str(top)
        root=dict(id=0,file='a',a=True)
        rows=[root,dict(id=1,parent=0,file='m',emb=0,poses200=[one]),dict(id=2,parent=0,file='m',emb=1,poses200=[one])]
        self.scope['assembly_mesh200']=lambda items,load:dict(got=[load(r)['index'] for r,_,_ in items])
        ask=lambda **kw:self.scope['assembly_solid200'](dict({'project':'copy','meta':True},**kw),root,rows)
        self.assertEqual(ask(),{'wait':True})
        self.assertEqual(ask(read=True)['got'],[0,1])
        self.assertEqual(self.read.call_count,2)
        # Both embodiments are ready for leafing through, no КОМПАС for them.
        self.assertEqual([self.ask(emb=0)['index'],self.ask(emb=1)['index']],[0,1])
        self.assertEqual(self.read.call_count,2)
        self.assertNotIn('stale',ask()['cacheInfo'])
        self.model.write_bytes(b'v2')
        old=ask()
        self.assertEqual(old['got'],[0,1])
        self.assertEqual((old['cacheInfo']['newer'],old['cacheInfo']['project']),(['sample.m3d'],False))
        top.write_bytes(b'a2')
        self.assertTrue(ask(check=True)['cacheInfo']['project'])
        self.assertNotIn('got',ask(check=True))
        self.assertNotIn('stale',ask(read=True,fresh=True)['cacheInfo'])
        rows[1]['poses200']=[one[:12]+[5,0,0,1]]
        self.assertEqual(ask(),{'wait':True})

    def assembly(self,count,library=()):
        """An assembly of count own parts and of screws of the library: (rows, ask, opened) with a КОМПАС that only writes down what it was asked for."""
        one=[int(i%5==0) for i in range(16)];files=self.scope['snapshot']['files']
        top=self.root/'top.a3d';top.write_bytes(b'a1');files['a']=str(top)
        rows=[dict(id=0,file='a',a=True)]
        for n in range(count):
            q=self.root/f'p{n}.m3d';q.write_bytes(b'v1');files[f'p{n}']=str(q)
            rows.append(dict(id=n+1,parent=0,file=f'p{n}',name=f'P{n}',emb=0,poses200=[one]))
        for n,name in enumerate(library):rows.append(dict(id=100+n,parent=0,file=None,filename=str(self.root/'lib/screw.m3d'),name=name,emb=0,poses200=[one]))
        opened=[]
        def whole(src,own,skip,keep,report):
            for r in rows[1:]:
                path=files.get(r['file']) or r['filename'];key=self.scope['assembly_part200'](path,0,r['name'],own)
                if key not in skip:opened.append(r['name']);keep(key,dict(index=r['name']))
        self.scope['read_assembly_meshes200']=Mock(side_effect=whole)
        self.scope['assembly_mesh200']=lambda items,load:dict(got=[(load(r) or {}).get('index') for r,_,_ in items])
        ask=lambda **kw:self.scope['assembly_solid200'](dict({'project':'copy','meta':True},**kw),rows[0],rows)
        return rows,ask,opened

    def test_suppressed_in_standalone_a3d_but_active_in_project(self):
        rows, ask, opened = self.assembly(6)
        read_all = self.scope['read_assembly_meshes200']
        whole = read_all.side_effect
        def standalone(src, own, skip, keep, report):
            first = self.root / 'p0.m3d'
            key = self.scope['assembly_part200'](first, 0, rows[1]['name'], own)
            whole(src, own, skip | {key}, keep, report)
            keep(key, None)  # Assembly occurrence exists, but offers no usable mesh.
        read_all.side_effect = standalone
        self.assertEqual(ask(read=True)['got'], [0, 'P1', 'P2', 'P3', 'P4', 'P5'])
        self.assertEqual(self.read.call_args.args[:2], (self.root / 'p0.m3d', 0))
        self.assertTrue(ask(read=True)['cacheInfo']['cached'])
        self.read.assert_called_once()

    def test_local_component_belongs_to_its_own_a3d(self):
        rows, ask, opened = self.assembly(0, ['Цеолит'])
        raw = '>>Деталь (локальная) 1.m3d'
        rows[1]['filename'] = raw
        key = self.scope['assembly_part200']
        def local(src, own, skip, keep, report):
            self.assertNotEqual(key(raw, 0, '', own, src), key(raw, 0, '', own, src.parent / 'other.a3d'))
            keep(key(raw, 0, 'Цеолит', own, src), dict(index='local'))
        reader = self.scope['read_assembly_meshes200']
        reader.side_effect = local
        self.assertEqual(ask(read=True)['got'], ['local'])
        self.assertEqual(ask(read=True)['got'], ['local'])
        reader.assert_called_once()
        self.read.assert_not_called()

    def test_only_a_changed_part_is_read(self):
        rows,ask,opened=self.assembly(8,['Винт M3 x 6','Винт M3 x 10'])
        # One file for both screws, the picture of each is its own.
        self.assertEqual(ask(read=True)['got'],['P%d'%n for n in range(8)]+['Винт M3 x 6','Винт M3 x 10'])
        self.assertEqual(len(opened),10)
        (self.root/'p3.m3d').write_bytes(b'v2')
        self.assertEqual(ask()['cacheInfo']['newer'],['p3.m3d'])
        got=ask(read=True,fresh=True)
        self.assertEqual((got['got'][3],got['got'][4]),(0,'P4'))
        # The assembly itself was not opened again.
        self.assertEqual((self.read.call_count,len(opened)),(1,10))
        # Nothing is newer and «Обновить» is pressed all the same: everything anew.
        ask(read=True,fresh=True)
        self.assertEqual(len(opened),20)

    def test_interrupted_reading_goes_on(self):
        rows,ask,opened=self.assembly(9,['Винт M3 x 6'])
        full=self.scope['read_assembly_meshes200'].side_effect
        def broken(src,own,skip,keep,report):
            def some(key,m):
                if len(opened)>7:raise ValueError('closed')
                keep(key,m)
            full(src,own,skip,some,report)
        self.scope['read_assembly_meshes200'].side_effect=broken
        with self.assertRaises(ValueError):ask(read=True)
        self.scope['read_assembly_meshes200'].side_effect=full;del opened[:]
        self.assertEqual(len(ask(read=True)['got']),10)
        self.assertEqual(opened,['P7','P8','Винт M3 x 6'])

    def test_picture_of_the_previous_version(self):
        import gzip
        rows,ask,opened=self.assembly(2)
        one=rows[1]['poses200'][0];ident=self.scope['ident'];top=Path(self.scope['snapshot']['files']['a'])
        paths=sorted([top]+[self.root/f'p{n}.m3d' for n in range(2)])
        stamp=ident(('assembly1',[(str(p),p.read_text()) for p in paths],[(r['file'],0,one,[r['id']]) for r in rows[1:]]))
        kept=self.scope['solid_folder200']()/(ident(('assembly',str(top),None))+'.json.gz')
        self.scope['keep_file74'](kept,gzip.compress(json.dumps(dict(stamp=stamp,view=dict(got='old'))).encode()))
        got=ask()
        self.assertEqual((got['got'],got['cacheInfo']['old']),('old',True))
        (self.root/'p1.m3d').write_bytes(b'v2')
        self.assertEqual(ask(),{'wait':True})

    def test_bore_shaft_and_fillet(self):
        import math
        def read(sign,turn=2*math.pi,radius=3):
            points=[];normals=[]
            for k in range(65):
                a=turn*k/64
                for z in (0,5):
                    points+=[1+3*math.cos(a),1+3*math.sin(a),z];normals+=[sign*math.cos(a),sign*math.sin(a),0]
            return self.scope['solid_surface200'](points,normals,lambda:radius)
        bore=read(-1)
        for a,b in zip(bore['center'],[1,1,2.5]):self.assertAlmostEqual(a,b)
        self.assertAlmostEqual(bore['length'],5)
        self.assertFalse(bore['external'])
        self.assertTrue(read(1)['external'])
        self.assertEqual(read(1)['d'],6)
        self.assertIsNone(read(-1,math.pi/2))
        self.assertIsNone(read(-1,1.8*math.pi))
        # Not a cylinder for КОМПАС, a cone for instance.
        self.assertIsNone(read(-1,radius=None))
        flat=self.scope['solid_surface200']([0,0,1,1,0,1,0,1,1],[0,0,1]*3,lambda:self.fail('a plane is seen by the mesh'))
        self.assertEqual(flat,dict(plane=[0,0,1],point=[0,0,1]))

    def test_large_assembly_repeated_mesh_and_32bit_offsets(self):
        import base64
        from array import array
        def packed(code,seq):
            return base64.b64encode(array(code,seq)).decode()
        n=15000
        mesh=dict(origin=[0,0,0],mmPerUnit=.01,
                  pos=packed('h',[0,0,0,100,0,0,0,100,0]*(n//3)),
                  nor=packed('b',[0,0,127]*n),order=packed('H',range(n)),
                  faces=[[0,n,n]],edges=[[0,0,2]],line=packed('h',[0,0,0,100,0,0]),
                  planes={},threads={},holes={})
        items=[]
        for i in range(21):
            m=[int(j%5==0) for j in range(16)]
            m[12]=2*i
            items.append(({},m,[i]))
        v=self.scope['assembly_mesh200'](items,lambda r:mesh)
        self.assertEqual(len(v['groups']),21)
        self.assertEqual(v['bounds'],[41,1,0])
        self.assertEqual(len(v['edges']),21)
        indices=array('I',base64.b64decode(v['order']))
        self.assertEqual(indices[-1],21*n-1)
        self.assertEqual(len(base64.b64decode(v['pos'])),21*n*6)

    def test_nested_instances_and_missing_pose(self):
        ident=[int(i%5==0) for i in range(16)]
        m=ident[:];m[12]=5
        rot=[0,1,0,0,-1,0,0,0,0,0,1,0,0,0,0,1]
        root=dict(id=0,file='a',a=True)
        sub=dict(id=1,parent=0,file='a',a=True,poses200=[rot])
        part=dict(id=2,parent=1,file='m',poses200=[m,ident])
        rows=[root,sub,part,dict(id=3,parent=0,excluded=True)]
        self.scope['snapshot']['files']['a']=str(self.model)
        combine=self.scope['assembly_mesh200']=Mock(return_value={'groups':[]})
        call=lambda:self.scope['assembly_solid200'](dict(project='copy',read=True),root,rows)
        call()
        items=combine.call_args.args[0]
        self.assertEqual(len(items),2)
        self.assertEqual(items[0][1][12:15],[0,5,0])
        self.assertEqual(items[0][2],[1,2])
        part.pop('poses200')
        with self.assertRaises(ValueError):call()

    def test_stale_tab_and_nonpart(self):
        for args in (dict(project='other'), dict(file='other')):
            with self.assertRaises(ValueError):
                self.ask(read=True, **args)
        self.model.unlink()
        with self.assertRaises(ValueError):
            self.ask(read=True)
        self.read.assert_not_called()
