"""ESKD 741 on synthetic solids. No КОМПАС, no installed classifier: the solids are written as plain data of read_shape74."""
import math
import re
import unittest
from pathlib import Path

SRC=Path(__file__).resolve().parents[1]/'src/py'
api={'Path':Path,'re':re}
for name in ('19-class71.py','19-class721.py','19-class753.py','19-class73.py','19-class74.py'):exec((SRC/name).read_text('utf8'),api)

def poly(*pts):return [('L',a,b) for a,b in zip(pts,pts[1:]+pts[:1])]
def rect(L,B):return poly((0,0),(L,0),(L,B),(0,B))
def circle(x,y,r):return [('A',(x,y),r,0,2*math.pi)]
def hole(x,y,r):return [('A',(x,y),r,2*math.pi,0)]
def arc(c,r,a,b):return ('A',c,r,math.radians(a),math.radians(b))
def rounded(L,B,r):
    return [('L',(r,0),(L-r,0)),arc((L-r,r),r,-90,0),('L',(L,r),(L,B-r)),arc((L-r,B-r),r,0,90),
            ('L',(L-r,B),(r,B)),arc((r,B-r),r,90,180),('L',(0,B-r),(0,r)),arc((r,r),r,180,270)]
def slot(x,y,w,r):   # an oval opening, clockwise
    return [('L',(x,y+r),(x+w,y+r)),arc((x+w,y),r,90,-90),('L',(x+w,y-r),(x,y-r)),arc((x,y),r,270,90)]

class Solid:
    """A prism of a closed contour with openings; the contour goes counterclockwise, the openings clockwise."""
    def __init__(self,outer,H,holes=(),sinks=()):
        self.faces=[];self.edges={};self.n=0
        area=self.area(outer)-sum(abs(self.area(h)) for h in holes)
        top=dict(kind='plane',n=(0,0,1),area=area,loops=[]);bottom=dict(kind='plane',n=(0,0,-1),area=area,loops=[])
        for i,loop in enumerate([outer]+list(holes)):
            low,high=self.wall(loop,0,H)
            bottom['loops'].append(dict(outer=not i,edges=low));top['loops'].append(dict(outer=not i,edges=high))
        for x,y,r,R,deep,flat in sinks:   # a round hole with a countersink or a counterbore
            hole=[('A',(x,y),r,2*math.pi,0)];wide=[('A',(x,y),R,2*math.pi,0)]
            low,mid=self.wall(hole,0,H-deep);bottom['loops'].append(dict(outer=False,edges=low))
            if flat:
                a,b=self.wall(wide,H-deep,H)
                self.add(dict(kind='plane',n=(0,0,1),area=math.pi*(R*R-r*r),loops=[dict(outer=True,edges=a),dict(outer=False,edges=mid)]))
            else:
                b=[self.edge(wide[0],H)];w=math.hypot(deep,R-r)
                self.add(dict(kind='cone',n=(-deep/w,0,(R-r)/w),p=(x+(r+R)/2,y,H-deep/2),area=math.pi*(r+R)*w,
                              loops=[dict(outer=True,edges=b),dict(outer=False,edges=mid)]))
            top['loops'].append(dict(outer=False,edges=b))
        self.add(top);self.add(bottom)
    @staticmethod
    def points(e):
        if e[0]=='L':return [e[1],e[2]]
        _,c,r,a,b=e;m=max(4,int(abs(b-a)*9))
        return [(c[0]+r*math.cos(a+(b-a)*i/m),c[1]+r*math.sin(a+(b-a)*i/m)) for i in range(m+1)]
    def area(self,loop):
        p=[q for e in loop for q in self.points(e)[:-1]]
        return sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(p,p[1:]+p[:1]))/2
    def add(self,f):f['ref']=len(self.faces)+1;self.faces.append(f)
    def new(self,e):self.n+=1;self.edges[self.n]=e;return self.n
    def edge(self,e,z):
        rec=dict(k=e[0],pts=[(x,y,z) for x,y in self.points(e)])
        if e[0]=='A':rec.update(r=e[2],c=(*e[1],z))
        return self.new(rec)
    def wall(self,loop,z0,z1):
        low=[self.edge(e,z0) for e in loop];high=[self.edge(e,z1) for e in loop]
        side=[self.new(dict(k='L',pts=[(*self.points(e)[0],z) for z in (z0,z1)])) for e in loop] if len(loop)>1 else []
        for i,e in enumerate(loop):
            ids=[low[i],high[i]]+([side[i],side[(i+1)%len(loop)]] if side else [])
            p=self.points(e);size=sum(math.dist(a,b) for a,b in zip(p,p[1:]))
            f=dict(kind='plane',area=size*(z1-z0),loops=[dict(outer=True,edges=ids)])
            if e[0]=='L':f['n']=((e[2][1]-e[1][1])/size,(e[1][0]-e[2][0])/size,0)
            else:
                m=(e[3]+e[4])/2;s=1 if e[4]>e[3] else -1;x,y=math.cos(m),math.sin(m)
                f.update(kind='cyl',n=(s*x,s*y,0),r=e[2],v=(0,0,1),p=(e[1][0]+e[2]*x,e[1][1]+e[2]*y,(z0+z1)/2))
            self.add(f)
        return low,high
    def shape(self,turn=False):
        def T(v,move=0):
            if not turn:return v
            x,y,z=v
            for a,b in ((.7,1.1),(1.9,.4)):
                x,y=x*math.cos(a)-y*math.sin(a),x*math.sin(a)+y*math.cos(a)
                y,z=y*math.cos(b)-z*math.sin(b),y*math.sin(b)+z*math.cos(b)
            return x+31*move,y-7*move,z+118*move
        faces=[dict(f,**{k:T(f[k],k=='p') for k in ('n','p','v') if k in f}) for f in self.faces]
        edges={k:dict(e,pts=[T(p,1) for p in e['pts']],**({'c':T(e['c'],1)} if 'c' in e else {})) for k,e in self.edges.items()}
        return dict(bodies=1,faces=faces,edges=edges)

def code(solid,turn=False):
    r=api['eskd_item74'](api['suggest74'](solid.shape(turn)))
    return r['code'] or [v['code'] for v in r['variants']]

# corner cuts of 2 mm on a 60 x 30 plate
CUT=poly((2,0),(58,0),(60,2),(60,28),(58,30),(2,30),(0,28),(0,2))

class TestClass74(unittest.TestCase):
    def test_rectangle_and_ratio(self):
        self.assertEqual(code(Solid(rect(60,30),4)),'741121')
        self.assertEqual(code(Solid(rect(91,30),4)),'741131')

    def test_size_does_not_depend_on_position(self):
        solid=Solid(CUT,4,[hole(10,10,3)],[(40,15,3,5,2,False)])
        for turn in (False,True):
            f=api['suggest74'](solid.shape(turn))
            self.assertEqual((f['length'],f['width'],f['height']),(60,30,4))
            self.assertEqual((f['round'],f['chamfers'],f['holes']),(2,4,'round'))
            self.assertEqual(code(solid,turn),'741124')

    def test_corner_cuts_are_not_the_contour(self):
        self.assertEqual(code(Solid(CUT,4)),code(Solid(rect(60,30),4)))
        self.assertEqual(code(Solid(rounded(60,30,4),4)),code(Solid(rect(60,30),4)))

    def test_large_rounding_is_doubtful(self):
        f=api['suggest74'](Solid(rounded(60,30,9),4).shape())
        self.assertIn('form',f['doubt']);self.assertEqual(f['src']['form'],'check')
        r=api['eskd_item74'](f)
        self.assertEqual(r['code'],'');self.assertGreater(len(r['variants']),1)
        # the drawing of each variant needs its own signs
        for v in r['variants']:self.assertEqual(api['number74'](dict(f,**v['signs'])),v['code'])
        # the choice of the user removes the doubt and gives one code
        f['doubt'].pop('form');f['src']['form']='user'
        self.assertTrue(api['eskd_item74'](f)['code'])

    def test_holes(self):
        round_=code(Solid(rect(60,30),4,[hole(10,10,3)]))
        other=code(Solid(rect(60,30),4,[slot(20,15,12,3)]))
        both=code(Solid(rect(60,30),4,[hole(10,10,3),slot(20,15,12,3)]))
        self.assertEqual(round_,'741124')
        self.assertEqual(len({round_,other,both,code(Solid(rect(60,30),4))}),4)

    def test_coaxial_surfaces_are_one_hole(self):
        for flat in (False,True):
            f=api['suggest74'](Solid(rect(60,30),4,(),[(30,15,3,5,2,flat)]).shape())
            self.assertEqual((f['round'],f['steps'],f['grooves']),(1,0,False))
            self.assertEqual(code(Solid(rect(60,30),4,(),[(30,15,3,5,2,flat)])),'741124')

    def test_polygon(self):
        f=api['suggest74'](Solid(poly((0,0),(40,0),(60,20),(40,40),(0,40)),4).shape())
        self.assertEqual((f['form'],f['convex'],f['sides_n']),('poly',True,5))
        f=api['suggest74'](Solid(poly((0,0),(60,0),(60,20),(25,20),(25,40),(0,40)),4).shape())
        self.assertEqual((f['form'],f['convex'],f['angles']),('poly',False,'right'))

    def test_notch_belongs_to_the_contour(self):
        f=api['suggest74'](Solid(poly((0,0),(60,0),(60,40),(35,40),(35,25),(25,25),(25,40),(0,40)),4).shape())
        self.assertFalse(f['grooves']);self.assertFalse(f['convex'])

    def test_groove_and_step(self):
        # The profile is drawn in L and H, the prism goes along B.
        groove=Solid(poly((0,0),(60,0),(60,6),(33,6),(33,4),(27,4),(27,6),(0,6)),30)
        self.assertTrue(api['suggest74'](groove.shape())['grooves'])
        self.assertTrue(code(groove,True).startswith('7414'))
        step=Solid(poly((0,0),(60,0),(60,3),(30,3),(30,6),(0,6)),30)
        self.assertEqual(api['suggest74'](step.shape())['steps'],1)
        self.assertTrue(code(step,True).startswith('7415'))

    def test_side_hole_does_not_bend_the_contour(self):
        # The edge of a side hole gives a short straight piece of a curve on a side of the contour.
        P=[(0,0),(20,0),(20,3),(20,3.1),(20,8),(0,8)]
        loop=[(a,b,None,'S' if a==(20,3) else 'L') for a,b in zip(P,P[1:]+P[:1])]
        els=api['elements74'](loop)
        self.assertEqual([(e['k'],round(e['len'],3)) for e in els],[('L',20),('L',8),('L',20),('L',8)])
        # A real curve stays.
        loop[2:3]=[((20,3),(20.05,3.05),None,'S'),((20.05,3.05),(20,3.1),None,'S')]
        self.assertIn('S',[e['k'] for e in api['elements74'](loop)])

    def test_not_flat(self):
        for solid in (Solid(rect(30,30),40),Solid(circle(0,0,20),5),Solid(circle(0,0,5),40)):
            with self.assertRaises(ValueError):code(solid)

    def test_two_solids(self):
        a=Solid(rect(60,30),4).shape();b=Solid(rect(60,30),4).shape()
        shift=max(a['edges'])
        for f in b['faces']:f['loops']=[dict(l,edges=[i+shift for i in l['edges']]) for l in f['loops']]
        a['faces']+=b['faces'];a['edges'].update({i+shift:e for i,e in b['edges'].items()})
        self.assertEqual(api['shells74'](a),2)
        with self.assertRaises(ValueError):api['suggest74'](a)

    def test_purpose_is_asked_from_the_user(self):
        f=api['suggest74'](Solid(rect(60,30),4).shape())
        self.assertNotEqual(f['src']['use'],'geometry')
        with self.assertRaises(ValueError):api['eskd_item74'](dict(f,use='other'))

class TestWhy(unittest.TestCase):
    def test_every_code_is_explained(self):
        import itertools
        n=0
        for form,angles,convex,curves,repeat,holes,grooves,steps,flat,sides,L in itertools.product(('quad','tri','poly','curve','comb'),('right','oblique','mixed'),(True,False),
                ('out','in','both'),(False,True),('no','round','other','both'),(False,True),(0,1,2),(True,False),(False,True),(20,90)):
            f=dict(kind=74,length=L,width=20,height=5,form=form,angles=angles,convex=convex,curves=curves,repeat=repeat,holes=holes,grooves=grooves,steps=steps,flat=flat,sides=sides,round=2,other=1)
            try:code=api['number74'](f)
            except ValueError:continue
            why=api['why74'](f,code);n+=1
            self.assertEqual([r[0] for r in why],['741',code[:4],code[:5],code]);self.assertTrue(all(r[1] for r in why))
        self.assertGreater(n,1000)
    def test_ratio_is_said_only_where_it_chooses(self):
        """The same signs with another L: the code changes exactly when the reasons name L/B."""
        base=dict(kind=74,width=20,height=5,angles='right',curves='out',repeat=False,holes='no',sides=False,flat=True)
        for form,angles,convex,steps,grooves in ((a,b,c,d,e) for a in ('quad','tri','poly','curve','comb') for b in ('right','oblique','mixed') for c in (True,False) for d in (0,1) for e in (True,False)):
            f=dict(base,form=form,angles=angles,convex=convex,steps=steps,grooves=grooves)
            a,b=(api['number74'](dict(f,length=L)) for L in (30,90))
            self.assertEqual(a!=b,'L/B' in str(api['why74'](dict(f,length=30),a)),(f,a,b))
    def test_plate(self):
        f=dict(kind=74,length=68,width=44,height=14.8,form='poly',angles='mixed',convex=True,curves='out',repeat=False,holes='both',grooves=False,steps=1,flat=True,sides=False,round=5,other=2)
        r=api['eskd_item74'](f)
        self.assertEqual(r['code'],'741512')
        self.assertEqual(r['why'],[['741','не тело вращения, плоская (высота 14,8 меньше ширины 44), основные плоскости параллельны'],['7415','плоскости ступенчатые с одной стороны'],
            ['74151','выступы плоские, пазов на основных плоскостях нет, контур прямолинейный, L/B = 1,55 — не больше 3'],['741512','пазов на гранях нет, отверстия есть: 7']])
        self.assertIn(['741512','пазов на гранях нет, отверстия есть'],api['eskd_item74'](dict(f,src={'holes':'user'}))['why'])
    def test_two_codes_name_the_sign(self):
        f=dict(kind=74,length=30,width=20,height=5,form='quad',angles='right',convex=True,curves='out',repeat=False,holes='no',grooves=False,steps=0,flat=True,sides=False,doubt={'grooves':[True]})
        r=api['eskd_item74'](f)
        self.assertEqual(r['why'],[['741','не тело вращения, плоская (высота 5 меньше ширины 20), основные плоскости параллельны'],[r['variants'][0]['code'],'если пазов на основных плоскостях нет'],[r['variants'][1]['code'],'если пазы на основных плоскостях есть']])
    def test_round(self):
        r=api['eskd_item71'](dict(length=30,diameter=20,shape=3,bore=4,holes=True,slots=False,end=False,offAxis=2))
        self.assertEqual(r['code'],'713342')
        self.assertEqual([w[0] for w in r['why']],['71','713','7133','71334','713342'])
        self.assertEqual(r['why'][1][1],'L/D = 1,5 — больше 0,5, не больше 2')
        self.assertTrue(r['why'][4][1].startswith('отверстия вне оси есть: 2, '))

class TestDispatch(unittest.TestCase):
    """Class 71 first, then 741; one file with several versions."""
    def setUp(self):
        self.ns={'Path':Path,'re':re}
        for name in ('19-class71.py','19-class721.py','19-class753.py','19-class73.py','19-class74.py'):exec((SRC/name).read_text('utf8'),self.ns)

    def test_manual_codes_of_both_classes(self):
        run=self.ns['class_action71']
        self.assertEqual(run(dict(features=dict(length=5,diameter=10,shape=1,bore=4,slots=False,holes=True,end=False)))['code'],'711142')
        f=api['suggest74'](Solid(CUT,4,[hole(10,10,3)]).shape())
        self.assertEqual(run(dict(features=f))['code'],'741124')

    def test_versions_with_other_form(self):
        items=[self.ns['eskd_item74'](self.ns['suggest74'](s.shape())) for s in
               (Solid(rect(60,30),4),Solid(rect(60,30),4,[hole(10,10,3)]))]
        self.assertEqual([x['code'] for x in items],['741121','741124'])

if __name__=='__main__':unittest.main()
