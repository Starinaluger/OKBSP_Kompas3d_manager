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
            code=path[4:-5];below=[code+'1'] if code=='74' else ['7411','7412'] if code=='741' else ['74111'] if code=='7411' else []
            return ''.join('<a href="kod-'+n+'.html">Ступень</a>' for n in below).encode('cp1251')
        g=api['keep_all74'].__globals__
        with tempfile.TemporaryDirectory() as folder,patch.dict(g,storage=Path(folder),site74=site,json=__import__('json'),uuid=__import__('uuid')):
            g['keep_state74'].update(run=True,done=0,total=0,error='',stop=False)
            api['keep_all74'](0)
            state=api['keep74']('state')
            self.assertEqual((state['run'],state['done'],state['total'],state['full'],state['error']),(False,2,2,True,''))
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
        with patch.dict('sys.modules',{'win32com.client':client}),patch.dict(collect.__globals__,local_codes71=lambda:None):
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
