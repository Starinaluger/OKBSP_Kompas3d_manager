"""Parts bent of a sheet, cones, tubes and grooves on the ends: plain data, no КОМПАС."""
import json
import math
import re
import unittest
from pathlib import Path

ns={'Path':Path,'re':re}
for name in ('19-class71.py','19-class721.py','19-class753.py','19-class73.py','19-class74.py','19-class745.py'):
    exec(Path(__file__).resolve().parents[1].joinpath('src/py',name).read_text('utf8'),ns)


class Sheet:
    """A strip bent along its way: walk(length), bend(angle, radius); left turns are positive."""
    def __init__(self,width,T=2.):
        self.w=width;self.T=T;self.p=(0.,0.);self.h=0.;self.faces=[];self.edges={}
        self.last=None
    def edge(self,kind,pts,**more):
        k=len(self.edges)+1;self.edges[k]=dict(k=kind,pts=pts,**more);return k
    def across(self,p):return self.edge('L',[(p[0],p[1],0.),(p[0],p[1],self.w)])
    def sides(self,p,h):
        n=(-math.sin(h),math.cos(h));return (p[0]+self.T*n[0],p[1]+self.T*n[1]),p,n
    def start(self):
        if self.last is None:
            a,b,n=self.sides(self.p,self.h);self.last=self.across(a),self.across(b)
        return self.last
    def walk(self,l,hole=False):
        ea,eb=self.start();a,b,n=self.sides(self.p,self.h);self.p=(self.p[0]+l*math.cos(self.h),self.p[1]+l*math.sin(self.h));a1,b1,_=self.sides(self.p,self.h)
        self.last=self.across(a1),self.across(b1)
        for q,q1,e,e1,s in ((a,a1,ea,self.last[0],1),(b,b1,eb,self.last[1],-1)):
            ends=[self.edge('L',[(q[0],q[1],z),(q1[0],q1[1],z)]) for z in (0.,self.w)];loops=[dict(outer=True,edges=[e,ends[0],e1,ends[1]])]
            if hole:
                c=((q[0]+q1[0])/2,(q[1]+q1[1])/2,self.w/2);u=(math.cos(self.h),math.sin(self.h))
                loops.append(dict(outer=False,edges=[self.edge('A',[(c[0]+3*math.cos(t)*u[0],c[1]+3*math.cos(t)*u[1],c[2]+3*math.sin(t)) for t in [i*math.pi/8 for i in range(17)]],c=c,r=3.)]))
            self.faces.append(dict(ref=len(self.faces)+1,kind='plane',n=(s*n[0],s*n[1],0.),area=l*self.w,loops=loops))
        return self
    def bend(self,angle,r):
        ea,eb=self.start();a,b,n=self.sides(self.p,self.h);t=math.radians(angle);left=t>0;T=self.T
        c=tuple(p+(r+T if left else -r)*k for p,k in zip(self.p,n))
        def arc(q,z):
            d=(q[0]-c[0],q[1]-c[1]);m=8
            return [(c[0]+d[0]*math.cos(t*i/m)-d[1]*math.sin(t*i/m),c[1]+d[0]*math.sin(t*i/m)+d[1]*math.cos(t*i/m),z) for i in range(m+1)]
        self.p=arc(b,0.)[-1][:2];self.h+=t;a1,b1,_=self.sides(self.p,self.h);self.last=self.across(a1),self.across(b1)
        for q,e,e1,inner in ((a,ea,self.last[0],left),(b,eb,self.last[1],not left)):
            R=r if inner else r+T;arcs=[self.edge('A',arc(q,z),c=(c[0],c[1],z),r=R) for z in (0.,self.w)];m=arc(q,self.w/2)[4]
            k=-1 if inner else 1
            self.faces.append(dict(ref=len(self.faces)+1,kind='cyl',n=(k*(m[0]-c[0])/R,k*(m[1]-c[1])/R,0.),p=m,v=(0.,0.,1.),r=R,area=R*abs(t)*self.w,loops=[dict(outer=True,edges=[e,arcs[0],e1,arcs[1]])]))
        return self
    def fold(self,angle):
        # Both sides are cut by the bisector: the last edges move along the old flange.
        t=math.radians(angle);k=self.T*math.tan(t/2);u=(math.cos(self.h),math.sin(self.h));n=(-u[1],u[0]);self.h+=t;w=(math.cos(self.h),math.sin(self.h))
        a=(self.p[0]+self.T*n[0]-k*u[0],self.p[1]+self.T*n[1]-k*u[1]);e=self.last[0]
        for z,i in ((0.,0),(self.w,1)):self.edges[e]['pts'][i]=(a[0],a[1],z)
        self.skew=a;return self
    def item(self):return ns['eskd_item71'](ns['suggest745'](dict(bodies=1,faces=self.faces,edges=self.edges)))
    def code(self):
        got=self.item();return got['code'] or '/'.join(v['code'] for v in got['variants'])


class BentSheet(unittest.TestCase):
    def test_one_bend(self):
        self.assertEqual(Sheet(30).walk(40).bend(90,2).walk(20).code(),'745211')
        self.assertEqual(Sheet(200).walk(40,hole=True).bend(90,2).walk(20).code(),'745222')
        self.assertEqual(Sheet(30).walk(40).bend(60,2).walk(20).code(),'745241')
        self.assertEqual(Sheet(30).walk(40).bend(90,40).walk(20).code(),'745261')
    def test_a_doubtful_radius_gives_both(self):
        self.assertEqual(Sheet(30).walk(40).bend(90,14).walk(20).code(),'745211/745261')
    def test_a_channel_and_a_z(self):
        self.assertEqual(Sheet(100).walk(20).bend(90,2).walk(40).bend(90,2).walk(20).code(),'745321')
        self.assertEqual(Sheet(100).walk(20).bend(90,2).walk(40).bend(-90,2).walk(20).code(),'745351')
        self.assertEqual(Sheet(100).walk(20).bend(90,2).walk(40).bend(45,2).walk(20).code(),'745341')
        self.assertEqual(Sheet(100).walk(20).bend(45,2).walk(40).bend(45,2).walk(20).code(),'745331')
    def test_many_bends(self):
        s=Sheet(100).walk(20)
        for _ in range(3):s.bend(90,2).walk(40)
        self.assertEqual(s.code(),'745411')
        s=Sheet(100).walk(20)
        for i in range(5):s.bend(90 if i%2 else -90,2).walk(40,hole=True)
        self.assertEqual(s.code(),'745442')
    def test_a_fold_without_a_radius_is_an_axis_too(self):
        s=Sheet(100).walk(20).fold(-20).walk(20).bend(69,2).walk(20).fold(-20).walk(20,hole=True)
        self.assertEqual(s.code(),'745242/745422');self.assertIn('без радиуса',s.item()['why'][1][1]);self.assertEqual(s.item()['code'],'')
        # Sharp corners alone are a milled part, not a sheet.
        with self.assertRaises(ValueError):Sheet(100).walk(20).fold(90).walk(20).item()
    def test_reasons_follow_the_steps(self):
        got=Sheet(100).walk(20).bend(90,2).walk(40).bend(90,2).walk(20).item()
        self.assertEqual([w[0] for w in got['why']],['745','7453','74532','745321']);json.dumps(got)
        self.assertIn('в одну сторону',got['why'][2][1]);self.assertEqual(got['features']['thick'],2)
    def test_a_milled_corner_is_not_a_sheet(self):
        s=Sheet(30).walk(40).bend(90,2).walk(20)
        s.faces.append(dict(ref=99,kind='plane',n=(0.,0.,1.),area=9000.,loops=[]))
        with self.assertRaises(ValueError):s.item()


def turned(parts,threads=()):
    """A body of revolution round z: ('cyl'|'cone'|'curve', z0, z1, r0, r1, outer). Returns the tree and the shape."""
    faces=[];shape=dict(faces=[],edges={},bodies=1);pts=[]
    for kind,a,b,ra,rb,out in parts:
        pts+=[(ra,0.,float(a)),(rb,0.,float(b))]
        rings=[]
        for z,r in ((a,ra),(b,rb)):
            k=len(shape['edges'])+1;rings.append(k)
            shape['edges'][k]=dict(k='A',c=(0.,0.,float(z)),r=float(r),pts=[(r*math.cos(t),r*math.sin(t),float(z)) for t in [i*math.pi/8 for i in range(17)]])
        m=(ra+rb)/2;n=(1.,0.,0.) if out else (-1.,0.,0.)
        if kind=='cyl':faces.append(dict(ref=len(faces),r=float(ra),v=(0.,0.,1.),p=(ra,0.,(a+b)/2),n=(1.,0.,0.),span=(0.,2*math.pi),normal=out,salient=1,pts=[(ra,0.,float(a))]*2+[(rb,0.,float(b))]*2))
        shape['faces'].append(dict(ref=len(shape['faces']),kind={'curve':'torus'}.get(kind,kind),n=n,p=(m,0.,(a+b)/2),area=1.,loops=[dict(outer=True,edges=rings)]))
    return dict(bodies=1,ops=[],threads=list(threads),faces=faces,pts=pts,box=None),shape

def code(*parts,**k):
    tree,shape=turned(parts,**k);got=ns['eskd_item71'](ns['suggest71'](tree=tree,shape=shape))
    return got['code'] or '/'.join(v['code'] for v in got['variants'])

class Turned(unittest.TestCase):
    def test_cones(self):
        self.assertEqual(code(('cone',0,30,10,20,True)),'714111')
        self.assertEqual(code(('cone',4,74,17,10,True),('cyl',0,4,22,22,True),('cyl',0,74,7,7,False)),'714341')
        self.assertEqual(code(('cone',0,300,10,20,True)),'716111')
        self.assertEqual(code(('curve',0,30,10,20,True)),'714211')
        self.assertEqual(code(('cyl',0,20,20,20,True),('cone',20,40,20,10,True)),'714311')
        self.assertEqual(code(('cone',0,10,10,20,True),('cyl',10,30,20,20,True),('cone',30,40,20,10,True)),'714411')
    def test_a_chamfer_is_not_a_cone(self):
        self.assertEqual(code(('cone',0,1,9,10,True),('cyl',1,30,10,10,True)),'713111')
        # A thin washer with large chamfers stays cylindrical.
        self.assertEqual(code(('cone',0,1,19,20,True),('cyl',1,3,20,20,True),('cyl',0,3,5,5,False)),'711141')
    def test_a_short_cone_gives_both(self):
        self.assertEqual(code(('cone',0,8,14,20,True),('cyl',8,40,20,20,True)),'714311/713111')
        self.assertEqual(code(('cone',0,12,14,20,True),('cyl',12,40,20,20,True)),'714311/713111')
    def test_a_cone_inside(self):
        self.assertEqual(code(('cyl',0,30,20,20,True),('cone',0,30,5,12,False)),'713171')
        self.assertEqual(code(('cone',0,300,10,20,True),('cyl',0,300,5,5,False)),'716151')
    def test_a_groove_on_the_end(self):
        self.assertEqual(code(('cyl',0,10,30,30,True),('cyl',6,10,20,20,False),('cyl',6,10,15,15,True)),'711115')
        self.assertEqual(code(('cyl',0,10,30,30,True),('cyl',0,10,5,5,False),('cyl',6,10,20,20,False),('cyl',6,10,15,15,True)),'711145')
        # A hub with a flange is not a groove.
        self.assertEqual(code(('cyl',0,10,30,30,True),('cyl',10,20,15,15,True)),'711311')
    def test_a_tube(self):
        self.assertEqual(code(('cyl',0,200,10,10,True),('cyl',0,200,9,9,False)),'715141/72311')
        self.assertEqual(code(('cyl',0,30,10,10,True),('cyl',0,30,9,9,False)),'713141')
    def test_every_code_is_built(self):
        f=dict(length=10,diameter=10,holes=False,slots=False,end=True)
        self.assertEqual(ns['number71'](dict(f,shape=4,bore=7,surface='comb')),'714475')
        self.assertEqual(ns['number71'](dict(f,shape=1,bore=4,surface='cone')),'714141')
        for surface in ('cyl','cone','curve','comb'):
            for shape in range(1,8):
                for bore in range(1,9):
                    for L in (2,10,50):
                        x=dict(f,length=L,shape=shape,bore=bore,surface=surface);c=ns['number71'](x);self.assertEqual(len(c),6);self.assertEqual(ns['why71'](x,c)[-1][0],c)

if __name__=='__main__':unittest.main()