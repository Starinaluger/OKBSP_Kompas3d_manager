"""Gears 721 and springs 7535 on synthetic solids."""
import math
import re
import unittest
from pathlib import Path
from test_class74 import Solid,hole,circle

SRC=Path(__file__).resolve().parents[1]/'src/py'
api={'Path':Path,'re':re}
for name in ('19-class71.py','19-class721.py','19-class753.py','19-class73.py','19-class74.py','19-class745.py'):exec((SRC/name).read_text('utf8'),api)

def gear(z,m,H=10,bore=0,hub=0,rh=0,beta=0,flat=False,both=False):
    """Trapezoid teeth with curved-side faces; hub over the rim, a bore through all, teeth twisted by beta."""
    zz=z/math.cos(beta);R=m*(zz/2+1);r=m*(zz/2-1.25);t=2*math.pi/z;loop=[]
    P=lambda q,a:(q*math.cos(a),q*math.sin(a))
    for i in range(z):
        a=i*t;loop+=[('A',(0,0),R,a-.12*t,a+.12*t),('L',P(R,a+.12*t),P(r,a+.38*t)),('A',(0,0),r,a+.38*t,a+.62*t),('L',P(r,a+.62*t),P(R,a+.88*t))]
    s=Solid(loop,H);top,bottom=s.faces[-2:]
    if not flat:
        for f in s.faces[:-2]:
            if f['kind']=='plane':
                f['kind']='other';p=[q for e in f['loops'][0]['edges'] for q in s.edges[e]['pts']];f['p']=tuple(sum(c)/len(p) for c in zip(*p))
    z0,z1=0,H
    def boss(face,a,b,n):
        low,high=s.wall(circle(0,0,rh),a,b);near,far=(low,high) if n>0 else (high,low)
        face['loops'].append(dict(outer=False,edges=near));end=dict(kind='plane',n=(0,0,n),area=math.pi*rh*rh,loops=[dict(outer=True,edges=far)]);s.add(end);return end
    if hub:top=boss(top,H,H+hub,1);z1=H+hub
    if both:bottom=boss(bottom,-hub,0,-1);z0=-hub
    if bore:
        low,high=s.wall(hole(0,0,bore),z0,z1);bottom['loops'].append(dict(outer=False,edges=low));top['loops'].append(dict(outer=False,edges=high))
    if beta:
        k=math.tan(beta)/(m*zz/2)
        def turn(p,z):a=k*z;return (p[0]*math.cos(a)-p[1]*math.sin(a),p[0]*math.sin(a)+p[1]*math.cos(a),p[2])
        for e in s.edges.values():e['pts']=[turn(p,p[2]) for p in e['pts']]
        for f in s.faces:
            if 'p' in f:f['n']=turn(f['n'],f['p'][2]);f['p']=turn(f['p'],f['p'][2])
    return s
def codes(s,turn=False):
    x=api['eskd_item721'](api['suggest721'](s.shape(turn)));return [x['code']] if x['code'] else [v['code'] for v in x['variants']] or [x['mask']]

class Gears(unittest.TestCase):
    def test_module_and_hub(self):
        for turn in (False,True):
            self.assertEqual(codes(gear(28,1,5,5,7,8),turn),['721146'])
            self.assertEqual(codes(gear(40,.5,5,3),turn),['721134'])
        self.assertEqual(codes(gear(30,2,10,8)),['721332'])
        self.assertEqual(codes(gear(30,2.5,10,8,8,15)),['721343'])
        self.assertEqual(codes(gear(30,2.5,10,8,8,15,both=True)),['721353'])

    def test_every_module_of_the_row_is_found(self):
        for m in (.2,.3,.5,.8,1,1.25,1.5,2,3,4,5,8,10):
            for z in (17,40,90):self.assertEqual(api['suggest721'](gear(z,m,10*m,3*m).shape())['modules'][0],m,(m,z))

    def test_shaft_gear(self):
        self.assertEqual(codes(gear(20,2,20,0,30,10)),['721312'])
        self.assertEqual(codes(gear(20,2,20,0,30,10,both=True)),['721322'])
        self.assertEqual(codes(gear(20,.5,5,0,5,3)),['721114'])

    def test_helical(self):
        f=api['suggest721'](gear(30,2,15,8,beta=math.radians(15)).shape())
        self.assertEqual((f['modules'][0],round(f['angle'])),(2,15))
        self.assertEqual(codes(gear(30,2,15,8,beta=math.radians(15))),['721432'])

    def test_ring_is_a_question(self):
        self.assertEqual(codes(gear(60,1,5,26)),['721136','721196'])

    def test_not_a_gear(self):
        with self.assertRaises(ValueError):api['suggest721'](gear(20,2,10,8,flat=True).shape())
        with self.assertRaises(ValueError):api['suggest721'](Solid(circle(0,0,30),5,[hole(20*math.cos(i),20*math.sin(i),3) for i in range(6)]).shape())

def spring(ends,ground=False,w=1,R=8,turns=6,pitch=4):
    """Only what the reader gives: the tube, its end cuts and the straight legs."""
    faces=[];edges={}
    def cut(c,n,r=w):
        a=(0,0,1) if abs(n[2])<.9 else (1,0,0);u=(n[1]*a[2]-n[2]*a[1],n[2]*a[0]-n[0]*a[2],n[0]*a[1]-n[1]*a[0]);m=math.sqrt(sum(x*x for x in u));u=[x/m for x in u]
        q=(n[1]*u[2]-n[2]*u[1],n[2]*u[0]-n[0]*u[2],n[0]*u[1]-n[1]*u[0]);k=len(edges)+1
        edges[k]=dict(k='A',r=r,c=c,pts=[tuple(o+r*(x*math.cos(t/8*math.pi)+y*math.sin(t/8*math.pi)) for o,x,y in zip(c,u,q)) for t in range(17)]);return k
    L=turns*pitch;rs=(R,R) if ends!='cone' else (R,.6*R)
    a,b=cut((rs[0],0,0),(0,1,0)),cut((rs[1],0,L),(0,1,0))
    faces.append(dict(ref=1,kind='other',n=(1,0,0),p=(R,0,L/2),area=2*math.pi*w*2*math.pi*R*turns,loops=[dict(outer=True,edges=[a,b])]))
    if ends=='bent':
        for i,z in enumerate((-6,L+6)):
            c=cut((R,0,z),(0,0,1));faces.append(dict(ref=2+i,kind='cyl',r=w,v=(0,0,1),p=(R+w,0,z),n=(1,0,0),area=2*math.pi*w*6,loops=[dict(outer=True,edges=[(a,b)[i],c])]))
    else:
        for i,e in enumerate((a,b)):faces.append(dict(ref=2+i,kind='plane',n=(0,0,2*i-1) if ground else (0,2*i-1,0),area=(9 if ground else math.pi)*w*w,loops=[dict(outer=True,edges=[e])]))
    return dict(bodies=1,faces=faces,edges=edges),[[-R-w,-R-w,-w],[R+w,R+w,L+w]]
def uses(*a,**k):
    s,box=spring(*a,**k);return {n:[c['code'] for c in u['variants']] for n,u in api['suggest753'](s,(),box)['purposes'].items()}

class Springs(unittest.TestCase):
    def test_by_purpose(self):
        self.assertEqual(uses('bent'),dict(press=['753514'],pull=['753552','753553'],turn=['753572']))
        self.assertEqual(uses('plain'),dict(press=['753511','753512'],pull=['753551'],turn=['753571']))
        self.assertEqual(uses('plain',ground=True)['press'],['753513'])
        self.assertEqual(uses('cone')['press'],['753521','753522'])

    def test_purpose_is_asked(self):
        s,box=spring('bent');x=api['eskd_item71'](api['suggest753'](s,(),box))
        self.assertEqual((x['code'],x['mask']),('','7535__'))

    def test_bent_wire_is_not_a_spring(self):
        s,box=spring('plain',turns=1)
        with self.assertRaises(ValueError):api['suggest753'](s,(),box)
        with self.assertRaises(ValueError):api['suggest753'](Solid(circle(0,0,5),20).shape())

if __name__=='__main__':unittest.main()
