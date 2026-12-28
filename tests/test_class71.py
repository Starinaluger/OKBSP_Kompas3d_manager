import json
import base64,zlib,xml.dom.minidom
import uuid
"""Read-only ESKD 71. No installed classifier or running KOMPAS required."""
import re
import runpy
import tempfile
import unittest
from types import SimpleNamespace
from unittest.mock import patch
import zipfile
from pathlib import Path

api=runpy.run_path(str(Path(__file__).resolve().parents[1]/'src/py/19-class71.py'),
                   init_globals={'Path':Path,'re':re})

class TestClass71(unittest.TestCase):
    def test_dimensions_and_features(self):
        f=dict(length=5,diameter=10,shape=1,bore=4,slots=False,holes=True,end=False)
        self.assertEqual(api['number71'](f),'711142')
        self.assertEqual(api['number71'](dict(f,length=20,slots=True,end=True)),'713148')
        self.assertEqual(api['number71'](dict(f,length=20.01,slots=True,end=True)),'715144')
        with self.assertRaises(ValueError):api['number71'](dict(f,diameter=0))

    def test_only_geometry(self):
        # Two circles bounding a cylinder along Y. The misleading label must not affect the code.
        step="""ISO-10303-21;
#1=MANIFOLD_SOLID_BREP('715613',#20);
#2=CARTESIAN_POINT('',(0.,0.,0.));
#3=DIRECTION('',(0.,1.,0.));
#4=AXIS2_PLACEMENT_3D('',#2,#3,#3);
#5=CYLINDRICAL_SURFACE('',#4,5.);
#6=CARTESIAN_POINT('',(5.,0.,0.));
#7=CARTESIAN_POINT('',(5.,12.,0.));
#8=VERTEX_POINT('',#6);
#9=VERTEX_POINT('',#7);
#10=EDGE_CURVE('',#8,#8,#30,.T.);
#11=EDGE_CURVE('',#9,#9,#31,.T.);
#12=ORIENTED_EDGE('',*,*,#10,.F.);
#13=ORIENTED_EDGE('',*,*,#11,.T.);
#14=EDGE_LOOP('',(#12));
#15=EDGE_LOOP('',(#13));
#16=FACE_BOUND('',#14,.T.);
#17=FACE_BOUND('',#15,.T.);
#18=ADVANCED_FACE('',(#16,#17),#5,.T.);
END-ISO-10303-21;"""
        with tempfile.TemporaryDirectory() as tmp:
            p=Path(tmp)/'711111.step'
            p.write_text(step)
            f=api['suggest71'](p)
            self.assertEqual(api['number71'](f),'713111')
            # A face on a spline surface has a record of several types. It is not a cylinder and does not stop the reading.
            spline="#40=(BOUNDED_SURFACE()B_SPLINE_SURFACE(3,2,((#2,#6)),.UNSPECIFIED.,.F.,.F.,.F.)SURFACE());\n#41=ADVANCED_FACE('',(#16),#40,.T.);\n"
            p.write_text(step.replace('END-ISO',spline+'END-ISO'))
            self.assertEqual(api['number71'](api['suggest71'](p)),'713111')
            p.write_text(step.replace('END-ISO',"#41=ADVANCED_FACE('',(#16),#99,.T.);\nEND-ISO"))
            with self.assertRaises(KeyError):api['suggest71'](p)
            p.write_text(step.replace('#5,.T.','#5,.F.'))
            with self.assertRaises(ValueError):api['suggest71'](p)

    def test_source_guard(self):
        with tempfile.TemporaryDirectory() as tmp:
            root=Path(tmp)
            p=root/'test.m3d'
            for i,s in enumerate(['<ref/>','']):
                with zipfile.ZipFile(p,'w') as z:
                    z.writestr('Sources',('<?xml version="1.0"?>'+s).encode('utf16'))
                    z.writestr('MetaProductInfo','<property id="fullFileName" value="C:/old.m3d"/>'.encode('utf16'))
                before=p.read_bytes()
                if not i:
                    with self.assertRaises(ValueError):api['copy71'](p,root/'reject.m3d')
                else:
                    api['copy71'](p,root/'copy.m3d')
                    with zipfile.ZipFile(root/'copy.m3d') as z:
                        self.assertNotIn('old',z.read('MetaProductInfo').decode('utf16'))
                self.assertEqual(p.read_bytes(),before)

    def test_assembly_link_is_left_out(self):
        link='<externalReference id="1" type="19" relSource="%s" absSource="C:\\\\Проект\\\\%s" modified="0"/>'
        def model(p,*names):
            with zipfile.ZipFile(p,'w') as z:
                z.writestr('Sources','<?xml version="1.0"?>'.encode('utf16'))
                z.writestr('MetaProductInfo','<property id="fullFileName" value="C:/old.m3d"/>'.encode('utf16'))
                z.writestr('MetaInfo',('<document><externalReferences>'+''.join(link%(n,n) for n in names)+'</externalReferences></document>').encode('utf16'))
            return p.read_bytes()
        with tempfile.TemporaryDirectory() as tmp:
            root=Path(tmp);p=root/'part.m3d'
            before=model(p,'Блок.a3d')
            api['copy71'](p,root/'copy.m3d')
            with zipfile.ZipFile(root/'copy.m3d') as z:text=z.read('MetaInfo').decode('utf16')
            self.assertNotIn('Блок',text);self.assertNotIn('Проект',text)
            self.assertEqual(p.read_bytes(),before)
            # A link to a part is not cut off: the shape can depend on it.
            model(p,'Блок.a3d','Корпус.m3d')
            with self.assertRaisesRegex(ValueError,'«Корпус.m3d»'):api['copy71'](p,root/'two.m3d')

    def test_steps_of_the_classifier(self):
        row=lambda n,s:'<a href="https://classinform.ru/ok-eskd/kod-'+n+'.html">- '+n+'</a><a href="https://classinform.ru/ok-eskd/kod-'+n+'.html">'+s+'</a>'
        page=row('74','Детали')+'<h3>741</h3></div><div> <h3>Плоские</h3>'+row('7411','С&nbsp;контуром')+row('7412','Прочие')+row('7511','Чужая')
        got=api['guide_page74'](page,'741')
        self.assertEqual(got['way'],[dict(code='74',name='Детали'),dict(code='741',name='Плоские')])
        self.assertEqual(got['items'],[dict(code='7411',name='С контуром'),dict(code='7412',name='Прочие')])
        # 740 is for documents.
        self.assertEqual([x['code'] for x in api['guide_page74'](row('740','Документы')+row('741','Плоские'),'74')['items']],['741'])
        for bad in ('7','77','741111','../74','74a'):
            with self.assertRaises(ValueError):api['guide74'](bad)

    def test_classes_of_assemblies(self):
        g=api['guide74'].__globals__
        with tempfile.TemporaryDirectory() as d,patch.dict(g,json=json,uuid=uuid,storage=Path(d),site74=lambda path:('<a href="kod-3011.html">Корпусные</a>'+path).encode('cp1251')):
            self.assertEqual(api['guide74']('301')['items'],[dict(code='3011',name='Корпусные')])
            for bad in ('05','3','99','301111'):
                with self.assertRaises(ValueError):api['guide74'](bad)
        # The window and the server know the same classes.
        tree=(Path(__file__).parents[1]/'src/ui/js/05-class-tree.js').read_text('utf8')
        self.assertEqual(re.findall(r"^ \['(\d\d)','",tree,re.M),g['OTHER74'])
        self.assertEqual(len(g['OTHER74']),34)

    def test_names_stay_on_this_computer(self):
        asked=[]
        def site(path,limit=0):
            asked.append(path)
            code=path[4:-5];below=[code+'1'] if code=='74' else ['7411','7412'] if code=='741' else ['74111'] if code=='7411' else ['741111','741112'] if code=='74111' else []
            return ''.join('<a href="kod-'+n+'.html">Ступень</a>' for n in below).encode('cp1251')
        g=api['keep_all74'].__globals__
        with tempfile.TemporaryDirectory() as folder,patch.dict(g,storage=Path(folder),site74=site,json=__import__('json'),uuid=__import__('uuid')):
            g['keep_state74'].update(run=True,done=0,total=0,error='',stop=False)
            api['keep_all74'](0)
            state=api['keep74']('state')
            self.assertEqual((state['run'],state['done'],state['total'],state['full'],state['error']),(False,1,1,True,''))
            self.assertEqual([x['code'] for x in api['guide74']('74111')['items']],['741111','741112'])
            # A step read once is not asked for again.
            self.assertEqual(asked.count('kod-741.html'),1)
            def gone(*a):raise OSError
            with patch.dict(g,site74=gone):
                self.assertEqual(api['guide74']('741')['items'][0]['code'],'7411')
                self.assertTrue(api['guide74']('745')['offline'])
                api['keep_all74'](0);self.assertIn('Нет связи',api['keep74']('state')['error'])

    def test_length_with_a_round_end(self):
        box=[(-39.75,-9.75,-9.75),(3.25,9.75,9.75)]
        self.assertAlmostEqual(api['length71'](39.75,(1.,0.,0.),box),43)
        self.assertEqual(api['length71'](39.75,(1.,0.,0.),None),39.75)
        # An axis across the model: the box says nothing about the length.
        self.assertEqual(api['length71'](39.75,(.6,.8,0.),box),39.75)

    def test_direct_cap(self):
        def cylinder(ref,x,r,z,stop,inside):
            return dict(ref=ref,r=r,v=[0,0,1],n=[1,0,0],p=[x+r,0,z],
                        salient=1,normal=not inside,pts=[[x+r,0,a] for a in [z,z,stop,stop]])
        thread=dict(ref=3,internal=True,diameter=21,pitch=.5)
        faces=[cylinder(1,0,12,0,10,False),cylinder(2,0,7.5,0,3,True),cylinder(3,0,10.2,3,10,True)]
        faces.extend(cylinder(i+4,i+1,1,0,1,True) for i in range(6))
        tree=dict(bodies=1,faces=faces,pts=[[12,0,0],[12,0,10]],threads=[dict(thread,ref=4)])
        self.assertEqual(api['number71'](api['suggest71'](tree=tree)),'711152')
        tree['threads']+=[thread,thread]
        result=api['suggest71'](tree=tree)
        self.assertEqual(result['offAxis'],6)
        self.assertEqual(result['threads'],[thread])
        self.assertEqual(api['number71'](result),'711162')
        with self.assertRaises(ValueError):api['suggest71'](tree=dict(tree,bodies=2))

    def test_all_embodiments(self):
        manager=SimpleNamespace(CurrentEmbodimentIndex=1,EmbodimentCount=3)
        def switch(index):
            if index!=2:manager.CurrentEmbodimentIndex=index
            return False  # check actual state, not the COM return value
        manager.SetCurrentEmbodiment=switch
        class Document:
            @property
            def TopPart(self):
                return SimpleNamespace(Marking=['ABCD.713141.040','ABCD.713141.040-01'][manager.CurrentEmbodimentIndex],Name='Втулка')
        def measure(i):
            self.assertEqual(manager.CurrentEmbodimentIndex,i)
            return dict(length=[23,21][i],diameter=10.5,shape=1,bore=4,holes=False,slots=False,end=False)
        collect=api['all_embodiments71']
        client=SimpleNamespace(CastTo=lambda x,t:manager if t=='IEmbodimentsManager' else x)
        with patch.dict('sys.modules',{'win32com.client':client}):
            items=collect(Document(),measure)
            self.assertEqual([r.get('code') for r in items],['715141','713141',None])
            self.assertTrue(items[1]['mark'].endswith('-01'))
            self.assertIn('error',items[2])
            manager.CurrentEmbodimentIndex=0
            manager.EmbodimentCount=2
            def fail(i):
                if i:raise ValueError('Не удалось измерить')
                return measure(i)
            self.assertIn('error',collect(Document(),fail)[1])
            self.assertEqual(manager.CurrentEmbodimentIndex,0)

    def test_invalid_import(self):
        for code in ['710000','713141.021','771122','740122','71234']:
            with self.assertRaises(ValueError):api['class_action71']({'code':code})


class PartsOfRings(unittest.TestCase):
    def tree(self,out,inner=(),r=40,L=30,ops=(),more=()):
        """Cylinders of R 50 and r round the axis z; an arc is (from, to) in degrees."""
        import math
        at=lambda q,a,z:(q*math.cos(math.radians(a)),q*math.sin(math.radians(a)),z)
        faces=[]
        for q,arcs,s in ((50.,out,1),(float(r),inner,-1)):
            for a,b in arcs:
                m=(a+b)/2
                # The normal of the surface always looks from the axis; the outer side is told by normal.
                faces.append(dict(ref=len(faces),r=q,v=(0.,0.,1.),p=at(q,m,L/2),n=at(1.,m,0.),span=(math.radians(a),math.radians(b)),normal=s>0,salient=1,
                                  pts=[at(q,x,z) for x in (a,b) for z in (0.,float(L))]))
        return dict(bodies=1,ops=list(ops),threads=[],faces=faces,pts=[p for f in faces for p in f['pts']]+list(more),box=None)
    def code(self,*a,**k):
        got=api['eskd_item71'](api['suggest71'](tree=self.tree(*a,**k)))
        return got['code'] or '/'.join(v['code'] for v in got['variants'])
    def test_parts_go_to_class_72(self):
        self.assertEqual(self.code([(10,190)],[(10,190)]),'723374')
        self.assertEqual(self.code([(350,470)],[(350,470)]),'723324')
        self.assertEqual(self.code([(0,40)],[(0,40)]),'723321')
        self.assertEqual(self.code([(0,200)],[(0,200)]),'723327')
        # Cut by a plane, not along the radii.
        self.assertEqual(self.code([(30,150)],[(50,130)]),'723351')
        self.assertEqual(self.code([(0,355)],[(0,354)]),'72321')
    def test_a_half_of_a_shaft(self):
        self.assertEqual(self.code([(0,180)]),'723375')
        self.assertEqual(self.code([(0,120)],more=[(0.,0.,0.)]),'723331')
        self.assertEqual(self.code([(0,120)]),'723361')
    def test_a_sheet_and_a_whole(self):
        self.assertEqual(self.code([(0,120)],[(0,120)],r=47,ops=['Обечайка:1','Согнуть:1']),'723414')
        self.assertEqual(self.code([(0,121.5)],[(0,119)],r=47,ops=['Обечайка:1','Элемент выдавливания:3']),'723414/723325')
        # The way it is made is not seen: a thin even wall may be a sheet.
        self.assertEqual(self.code([(0,120)],[(0,120)],r=47),'723324/723414')
    def test_two_halves_of_one_face_and_a_flat_inside_the_arc(self):
        self.assertEqual(self.code([(0,80),(100,180)],[(0,80),(100,180)]),'723374')
    def test_whole_parts_stay_in_class_71(self):
        self.assertEqual(self.code([(0,360)],[(0,360)])[:2],'71')
        # A flat and a keyway outside leave the bore whole, a groove in the bore leaves the outside whole.
        self.assertEqual(self.code([(0,300)],[(0,360)])[:2],'71')
        self.assertEqual(self.code([(0,170)],[(0,360)])[:2],'71')
        self.assertEqual(self.code([(0,360)],[(0,340)])[:2],'71')
        self.assertEqual(self.code([(0,300)])[:2],'71')


class ModelFromAnyFolder(unittest.TestCase):
    def send(self,body,size=None,**say):
        import io
        from urllib.parse import quote
        seen={}
        def measure(path,direct,mode):
            seen.update(path=path,data=path.read_bytes(),mode=mode,direct=direct)
            return [dict(index=0,code='711142'),dict(index=1,code='713141')]
        headers={'Content-Length':str(len(body) if size is None else size),'X-Model':quote(json.dumps(say))}
        with patch.dict(api['upload71'].__globals__,json=json,base64=base64,unquote=__import__('urllib.parse').parse.unquote,measure_copy71=measure,
                        model_thumb=lambda p:None,snapshot=self.snapshot,read_shared200=lambda p:Path(p).read_bytes()):
            try:return api['upload71'](SimpleNamespace(headers=headers,rfile=io.BytesIO(body))),seen
            finally:self.assertFalse(seen and seen['path'].parent.exists())
    snapshot=dict(rows=[],files={})
    def test_the_dropped_model_is_measured_and_not_kept(self):
        got,seen=self.send(b'model',name='C:\\x\\Деталь.M3D',mode='auto',method='tree',emb=1)
        self.assertEqual((got['code'],len(got['embodiments']),got['same']),('713141',2,''))
        self.assertEqual((seen['data'],seen['mode'],seen['direct'],seen['path'].suffix),(b'model','auto',True,'.m3d'))
        got,seen=self.send(b'ISO',name='АБВГ.711142.001 - Втулка.STP',mode='auto')
        self.assertEqual((seen['path'].suffix,got['mark'],got['name'],got['picture'],got['embodiments'][1]['name']),('.stp','АБВГ.711142.001','Втулка','','Втулка'))
    def test_the_same_file_of_the_project_is_known(self):
        with tempfile.TemporaryDirectory() as d:
            own=Path(d)/'Деталь.m3d';own.write_bytes(b'model')
            self.snapshot=dict(rows=[dict(file='k')],files={'k':str(own)})
            self.assertEqual(self.send(b'model',name='деталь.m3d',mode='auto')[0]['same'],'k')
            self.assertEqual(self.send(b'other',name='деталь.m3d',mode='auto')[0]['same'],'')
    def test_other_files_and_a_broken_sending_are_refused(self):
        for name,size in (('a.a3d',None),('a.igs',None),('a.m3d',0),('a.m3d',99),('a.m3d',500_000_000)):
            with self.assertRaises(ValueError):self.send(b'model',size,name=name,mode='auto')


class OwnPictures(unittest.TestCase):
    def test_every_group_is_drawn(self):
        root=Path(__file__).parents[1];api=runpy.run_path(str(root/'class_pictures.py'))
        kept=(root/'src/ui/js/05-class-pics.js').read_text('utf8')
        self.assertIn(api['mark'](),kept.split('\n')[0],'Запусти python class_pictures.py')
        made=json.loads(zlib.decompress(base64.b64decode(re.search(r"packPics74='([^']+)'",kept)[1])))
        self.assertEqual(list(made),re.search(r"ownGroups74='([^']+)'",kept)[1].split())
        self.assertEqual(list(made),api['groups']());self.assertEqual(len(made),204)
        for g,svg in made.items():
            self.assertRegex(svg,r'^<svg[^>]*class="draw74"');self.assertIn('>%s00</text>'%g,svg)
            self.assertNotIn('nan',svg);xml.dom.minidom.parseString(svg)
