"""Тела для рисунков классификатора ЕСКД: деталь задана размерами, видимые кромки и тона находятся лучами, рисунок векторный.

Нужен numpy (только для пересборки рисунков, программе он не нужен). Сами детали — class_parts.py.
Оси: x вправо-вниз, y влево-вниз, z вверх. Смотрим из точки (1,1,1): видны грани +x, +y, +z.
"""
import math
import numpy as np
F=np.float32
class Reg:
    """The surfaces of one picture: number → (line group, tone). A line is drawn between two groups, not between two tones of one group."""
    def __init__(s):s.keys={};s.groups=[0];s.tones=[''];s.uid=0
    def new(s,key,tone):
        k=(key,tone)
        if k not in s.keys:
            s.keys[k]=len(s.groups);s.groups.append(s.keys.setdefault(('g',key),len(s.keys)+1000));s.tones.append(tone)
        return s.keys[k]
def tone_of(n):
    x,y,z=n
    return 'f1' if z>.8 else 'f2' if x>=y else 'f3'
def plane(reg,M,n,p,force=None):
    R,t=M;n=R@np.array(n,float);p=R@np.array(p,float)+t;o=float(n@p)
    return reg.new(('p',)+tuple(round(float(v)+1e-7,2) for v in n)+(round(o+1e-5,2),),force or tone_of(n))
class Node:
    tint=None;bent=False
    def __add__(a,b):return Many([a,b])
    def __sub__(a,b):return Less(a,b)
    def __and__(a,b):return Both(a,b)
    def move(s,x=0,y=0,z=0):return Move(s,np.eye(3),(x,y,z))
    def turn(s,ax,deg,at=(0,0,0)):
        a=math.radians(deg);c,n=math.cos(a),math.sin(a)
        R=np.array({'x':[[1,0,0],[0,c,-n],[0,n,c]],'y':[[c,0,n],[0,1,0],[-n,0,c]],'z':[[c,-n,0],[n,c,0],[0,0,1]]}[ax]);at=np.array(at,float)
        return Move(s,R,at-R@at)
    def mark(s):return Tint(s,'m')
    def cut(s):return Tint(s,'h')
class Many(Node):
    def __init__(s,items):s.items=[y for x in items for y in (x.items if isinstance(x,Many) else [x])]
    def prep(s,reg,M,tint=None,bent=False):
        for x in s.items:x.prep(reg,M,tint,bent)
    def d(s,P):
        r=s.items[0].d(P)
        for x in s.items[1:]:r=np.minimum(r,x.d(P))
        return r
    def lab(s,P):
        r,l=s.items[0].lab(P)
        for x in s.items[1:]:
            a,b=x.lab(P);k=a<r-1e-4;r=np.where(k,a,r);l=np.where(k,b,l)
        return r,l
class Less(Node):
    def __init__(s,a,b):s.a,s.b=a,b
    def prep(s,reg,M,tint=None,bent=False):s.a.prep(reg,M,tint,bent);s.b.prep(reg,(M[0],M[1],-1) if len(M)==2 else (M[0],M[1]),tint,bent)
    def d(s,P):return np.maximum(s.a.d(P),-s.b.d(P))
    def lab(s,P):
        r,l=s.a.lab(P);a,b=s.b.lab(P);k=-a>r+1e-4
        return np.where(k,-a,r),np.where(k,b,l)
class Both(Node):
    def __init__(s,a,b):s.a,s.b=a,b
    def prep(s,reg,M,tint=None,bent=False):s.a.prep(reg,M,tint,bent);s.b.prep(reg,M,tint,bent)
    def d(s,P):return np.maximum(s.a.d(P),s.b.d(P))
    def lab(s,P):
        r,l=s.a.lab(P);a,b=s.b.lab(P);k=a>r+1e-4
        return np.where(k,a,r),np.where(k,b,l)
class Move(Node):
    def __init__(s,a,R,t):s.a,s.R,s.t=a,np.array(R,float),np.array(t,float)
    def prep(s,reg,M,tint=None,bent=False):s.a.prep(reg,(M[0]@s.R,M[0]@s.t+M[1])+tuple(M[2:]),tint,bent)
    def to(s,P):
        q=[p-F(t) for p,t in zip(P,s.t)];R=s.R
        return tuple(sum((F(R[i,j])*q[i] for i in range(3) if abs(R[i,j])>1e-9),F(0)) for j in range(3))
    def d(s,P):return s.a.d(s.to(P))
    def lab(s,P):return s.a.lab(s.to(P))
class Tint(Node):
    def __init__(s,a,c):s.a,s.c=a,c
    def prep(s,reg,M,tint=None,bent=False):s.a.prep(reg,M,s.c,bent)
    def d(s,P):return s.a.d(P)
    def lab(s,P):return s.a.lab(P)
class Twist(Node):
    """Turned about z evenly along the height: deg for one unit. r: the outer radius."""
    def __init__(s,a,deg,r):s.a,s.k,s.f=a,math.radians(deg),F(1/math.hypot(1,math.radians(deg)*r))
    def prep(s,reg,M,tint=None,bent=False):s.a.prep(reg,M,tint,True)
    def to(s,P):
        x,y,z=P;a=-F(s.k)*z;c,n=np.cos(a),np.sin(a);return c*x-n*y,n*x+c*y,z
    def d(s,P):return s.a.d(s.to(P))*s.f
    def lab(s,P):
        a,b=s.a.lab(s.to(P));return a*s.f,b
class Polar(Node):
    """n equal parts about z: a is drawn about the axis +x and must be symmetrical there."""
    def __init__(s,a,n,start=0):s.a,s.w,s.o=a,2*math.pi/n,math.radians(start)
    def prep(s,reg,M,tint=None,bent=False):s.a.prep(reg,M,tint,True)
    def to(s,P):
        x,y,z=P;r=np.hypot(x,y);a=np.arctan2(y,x)-F(s.o);s.i=np.round(a/F(s.w));a=a-s.i*F(s.w);return r*np.cos(a),r*np.sin(a),z
    def d(s,P):return s.a.d(s.to(P))
    def lab(s,P):
        # The same wall of the neighbouring part is another wall.
        a,b=s.a.lab(s.to(P));return a,b
def turnside(prof):
    n=len(prof);out=[]
    for i in range(n):
        o,p,q=prof[i-1],prof[i],prof[(i+1)%n]
        t=math.atan2(q[1]-p[1],q[0]-p[0])-math.atan2(p[1]-o[1],p[0]-o[0]);out.append(abs(math.remainder(t,2*math.pi)))
    return out
class Poly:
    def __init__(s,prof,open_axis=False):
        prof=[tuple(map(float,q)) for q in prof];prof=[q for i,q in enumerate(prof) if math.dist(q,prof[i-1])>1e-6]
        if sum(p[0]*q[1]-q[0]*p[1] for p,q in zip(prof,prof[1:]+prof[:1]))<0:prof=prof[::-1]
        s.p=prof;n=len(prof);s.n=n;turn=turnside(prof);sharp=[t>math.radians(20) for t in turn]
        first=next((i for i in range(n) if sharp[i]),0);s.g=[0]*n;g=0
        for k in range(n):
            i=(first+k)%n
            if k and sharp[i]:g+=1
            s.g[i]=g
        size=[math.dist(prof[i],prof[(i+1)%n]) for i in range(n)]
        s.flat=[(sharp[i] or turn[i]<1e-6 or size[i]>3*size[i-1]) and (sharp[(i+1)%n] or turn[(i+1)%n]<1e-6 or size[i]>3*size[(i+1)%n]) for i in range(n)]
        s.single=[sharp[i] and sharp[(i+1)%n] for i in range(n)]
        s.skip=[open_axis and abs(prof[i][0])<1e-6 and abs(prof[(i+1)%n][0])<1e-6 for i in range(n)]
        s.norm=[((prof[(i+1)%n][1]-prof[i][1])/size[i],(prof[i][0]-prof[(i+1)%n][0])/size[i]) for i in range(n)]
    def dist(s,u,v,which=False):
        best=None;sign=np.zeros(u.shape,bool);idx=np.zeros(u.shape,np.int16) if which else None
        for i in range(s.n):
            (ax,ay),(bx,by)=s.p[i],s.p[(i+1)%s.n];ex,ey=bx-ax,by-ay
            wx,wy=u-F(ax),v-F(ay)
            if abs(ey)>1e-9:
                c=(v>=F(min(ay,by)))&(v<F(max(ay,by)));sign^=c&(wx<wy*F(ex/ey))
            if s.skip[i]:continue
            t=np.clip((wx*F(ex)+wy*F(ey))*F(1/(ex*ex+ey*ey)),0,1);dx,dy=wx-t*F(ex),wy-t*F(ey);q=dx*dx+dy*dy
            if best is None:best=q;idx=np.full(u.shape,i,np.int16) if which else None
            else:
                if which:
                    # At a corner the edge that faces the point wins.
                    k=q<best-1e-6;idx[k]=i
                best=np.minimum(best,q)
        r=np.sqrt(best);r=np.where(sign,-r,r)
        return (r,idx) if which else r
AX={'z':(0,1,2),'y':(0,2,1),'x':(1,2,0)}   # u, v, w of the profile → the axes of the space
def full(ax,u,v,w):
    q=[0,0,0]
    for i,k in zip(AX[ax],(u,v,w)):q[i]=k
    return tuple(q)
class Ext(Node):
    """A profile (u,v) drawn along an axis from a to b. Axis z: u=x, v=y; y: u=x, v=z; x: u=y, v=z."""
    def __init__(s,prof,ax,a,b):s.q=Poly(prof);s.ax=ax;s.a,s.b=min(a,b),max(a,b)
    def prep(s,reg,M,tint=None,bent=False):
        side=M[2] if len(M)>2 else 1;M=M[:2];reg.uid+=1;me=reg.uid
        def flat(n,p):
            n=tuple(side*k for k in n)
            return reg.new((me,'c',n),tint or tone_of(M[0]@np.array(n))) if bent else plane(reg,M,n,p,tint)
        s.cap=[flat(full(s.ax,0,0,-1),full(s.ax,0,0,s.a)),flat(full(s.ax,0,0,1),full(s.ax,0,0,s.b))]
        s.lb=[]
        for i in range(s.q.n):
            n=full(s.ax,*s.q.norm[i],0);p=full(s.ax,*s.q.p[i],0)
            if s.q.single[i]:s.lb.append(flat(n,p))
            else:
                w=M[0]@np.array(n,float)*side
                s.lb.append(reg.new((me,'s',s.q.g[i]),tint or (tone_of(w) if s.q.flat[i] or w[2]>.9 else 'f3')))
        s.lb=np.array(s.lb,np.int32)
    def d(s,P):
        u,v,w=(P[i] for i in AX[s.ax]);return np.maximum(s.q.dist(u,v),np.maximum(F(s.a)-w,w-F(s.b)))
    def lab(s,P):
        u,v,w=(P[i] for i in AX[s.ax]);r,i=s.q.dist(u,v,True);l=s.lb[i];lo,hi=F(s.a)-w,w-F(s.b)
        k=lo>r;r=np.where(k,lo,r);l=np.where(k,s.cap[0],l);k=hi>r;return np.where(k,hi,r),np.where(k,s.cap[1],l)
class Rev(Node):
    """A profile (r, w) turned about an axis through at; w goes along the axis."""
    def __init__(s,prof,ax='z',at=(0,0,0)):s.q=Poly(prof,True);s.ax=ax;s.at=at
    def prep(s,reg,M,tint=None,bent=False):
        side=M[2] if len(M)>2 else 1;M=M[:2];reg.uid+=1;me=reg.uid;s.lb=[];axis=M[0]@np.array(full(s.ax,0,0,1),float)
        for i in range(s.q.n):
            nr,nw=s.q.norm[i];p=s.q.p[i]
            if s.q.single[i] and abs(nr)<1e-6:
                n=full(s.ax,0,0,nw*side);q=np.array(full(s.ax,0,0,p[1]))+np.array(s.at)
                s.lb.append(reg.new((me,'c',i),tint or tone_of(M[0]@np.array(n))) if bent else plane(reg,M,n,q,tint))
            else:s.lb.append(reg.new((me,'s',s.q.g[i]),tint or (tone_of(axis*nw*side) if abs(nw)>.93 and s.q.flat[i] else 'f3')))
        s.lb=np.array(s.lb,np.int32)
    def rw(s,P):
        u,v,w=(P[i]-F(s.at[i]) for i in AX[s.ax]);return np.hypot(u,v),w
    def d(s,P):return s.q.dist(*s.rw(P))
    def lab(s,P):
        r,i=s.q.dist(*s.rw(P),True);return r,s.lb[i]
class Tube(Node):
    """A round rod along a line of points."""
    def __init__(s,pts,r,ends=True):s.p=[np.array(p,float) for p in pts];s.r=r;s.ends=ends
    def prep(s,reg,M,tint=None,bent=False):
        side=M[2] if len(M)>2 else 1;reg.uid+=1;s.l=reg.new((reg.uid,'t'),tint or 'f3');s.cap=[]
        for p,q in ((s.p[0],s.p[1]),(s.p[-1],s.p[-2])):
            n=(p-q)/np.linalg.norm(p-q);s.cap.append((n,float(n@p),plane(reg,M[:2],n*side,p,tint)))
    def body(s,P):
        best=None
        for a,b in zip(s.p,s.p[1:]):
            e=b-a;w=[p-F(k) for p,k in zip(P,a)];t=np.clip(sum(F(k)*x for k,x in zip(e,w))*F(1/(e@e)),0,1)
            q=sum((x-t*F(k))**2 for k,x in zip(e,w));best=q if best is None else np.minimum(best,q)
        return np.sqrt(best)-F(s.r)
    def lab(s,P):
        r=s.body(P);l=np.full(r.shape,s.l,np.int32)
        if s.ends:
            for (n,o,k),p in zip(s.cap,(s.p[0],s.p[-1])):
                h=sum(F(a)*x for a,x in zip(n,P))-F(o)
                near=sum((x-F(a))**2 for x,a in zip(P,p))<F((s.r*1.6)**2)
                h=np.where(near,h,-9e3);c=h>r;r=np.where(c,h,r);l=np.where(c,k,l)
        return r,l
    def d(s,P):
        r=s.body(P)
        if s.ends:
            for (n,o,k),p in zip(s.cap,(s.p[0],s.p[-1])):
                h=sum(F(a)*x for a,x in zip(n,P))-F(o)
                # Near the end the flat cuts the round cap away; farther the rod is counted alone.
                near=sum((x-F(a))**2 for x,a in zip(P,p))<F((s.r*1.6)**2);r=np.where(near,np.maximum(r,h),r)
        return r

class Taper(Node):
    """Every section across z is smaller by (1-z/h): the teeth of a bevel gear."""
    def __init__(s,a,h,low=.2):s.a,s.h,s.low=a,h,low
    def prep(s,reg,M,tint=None,bent=False):s.a.prep(reg,M,tint,True)
    def to(s,P):
        x,y,z=P;k=np.clip(1-z/F(s.h),F(s.low),F(1.3));return x/k,y/k,z
    def d(s,P):return s.a.d(s.to(P))*F(s.low*.8)
    def lab(s,P):
        a,b=s.a.lab(s.to(P));return a*F(s.low*.8),b
class Screw(Node):
    """A thread with a real helix about z: prof is (r, w) for one pitch, w from 0 to the pitch, the ends equal."""
    def __init__(s,prof,pitch,left=False):
        s.p=pitch;s.k=(-1 if left else 1)*pitch/(2*math.pi);line=[(r,w+pitch*i) for i in (-1,0,1) for r,w in prof];s.m=len(prof)-1
        s.q=Poly([(0,line[0][1])]+line+[(0,line[-1][1])],True);s.r=min(r for r,_ in prof);s.f=F(1/math.hypot(1,s.k/s.r)*.95)
    def prep(s,reg,M,tint=None,bent=False):
        side=M[2] if len(M)>2 else 1;reg.uid+=1;me=reg.uid;s.lb=[]
        for i in range(s.q.n):
            nr,nw=s.q.norm[i];s.lb.append(reg.new((me,'w',round(nr,2),round(nw,2)),tint or 'f3' if abs(nw)<.5 else tint or ('f2' if nw*side>0 else 'f3')))
        s.lb=np.array(s.lb,np.int32)
    def rw(s,P):
        x,y,z=P;return np.hypot(x,y),np.mod(z-F(s.k)*np.arctan2(y,x),F(s.p))
    def d(s,P):return s.q.dist(*s.rw(P))*s.f
    def lab(s,P):
        r,i=s.q.dist(*s.rw(P),True);return r*s.f,s.lb[i]
# --- short words for the parts
def arc(cx,cy,r,a,b,n=24,ry=None):return [(cx+r*math.cos(math.radians(a+(b-a)*i/n)),cy+(ry or r)*math.sin(math.radians(a+(b-a)*i/n))) for i in range(n+1)]
def ring(r,cx=0,cy=0,n=64):return arc(cx,cy,r,0,360,n)[:-1]
def rect(x,y,a,b,r=0):
    if not r:return [(x,y),(x+a,y),(x+a,y+b),(x,y+b)]
    return arc(x+a-r,y+r,r,-90,0,8)+arc(x+a-r,y+b-r,r,0,90,8)+arc(x+r,y+b-r,r,90,180,8)+arc(x+r,y+r,r,180,270,8)
def ngon(n,r,start=0,cx=0,cy=0):return [(cx+r*math.cos(math.radians(start+360*i/n)),cy+r*math.sin(math.radians(start+360*i/n))) for i in range(n)]
def rounded(pts,r):
    """The corners of an outline rounded; r: one radius or one for each corner."""
    out=[];n=len(pts);rs=r if isinstance(r,(list,tuple)) else [r]*n
    for i,p in enumerate(pts):
        if not rs[i]:out.append(p);continue
        a,b=pts[i-1],pts[(i+1)%n];u=(a[0]-p[0],a[1]-p[1]);v=(b[0]-p[0],b[1]-p[1]);lu,lv=math.hypot(*u),math.hypot(*v)
        u=(u[0]/lu,u[1]/lu);v=(v[0]/lv,v[1]/lv);w=math.acos(max(-1,min(1,u[0]*v[0]+u[1]*v[1])));k=rs[i]/math.tan(w/2)
        s=(p[0]+u[0]*k,p[1]+u[1]*k);e=(p[0]+v[0]*k,p[1]+v[1]*k);h=rs[i]/math.sin(w/2);m=(u[0]+v[0],u[1]+v[1]);lm=math.hypot(*m);c=(p[0]+m[0]/lm*h,p[1]+m[1]/lm*h)
        a0=math.atan2(s[1]-c[1],s[0]-c[0]);da=math.remainder(math.atan2(e[1]-c[1],e[0]-c[0])-a0,2*math.pi)
        out+=[(c[0]+rs[i]*math.cos(a0+da*j/8),c[1]+rs[i]*math.sin(a0+da*j/8)) for j in range(9)]
    return out
def ext(prof,ax,a,b):return Ext(prof,ax,a,b)
def rev(prof,ax='z',at=(0,0,0)):return Rev(prof,ax,at)
def box(x,y,z,a,b,c,r=0):return Ext(rect(x,y,a,b,r),'z',z,z+c)
def cyl(r,a,b,ax='z',at=(0,0,0),c=0):
    """c: the size of the chamfers."""
    return Rev([(0,a),(r-c,a),(r,a+c),(r,b-c),(r-c,b),(0,b)],ax,at)
def tube(R,r,a,b,ax='z',at=(0,0,0),c=0):return cyl(R,a,b,ax,at,c)-cyl(r,a-9,b+9,ax,at)
def ball(r,at=(0,0,0)):return Rev([(r*math.cos(t),r*math.sin(t)) for t in (math.pi*(i/40-.5) for i in range(41))],'z',at)
def many(*items):return Many(list(items))
def circle(n,r,f,start=0):
    """f(x, y) at n places of a circle."""
    return many(*[f(r*math.cos(math.radians(start+360*i/n)),r*math.sin(math.radians(start+360*i/n))) for i in range(n)])
def polar(node,n,start=0):return Polar(node,n,start)
def twist(node,deg,r):return Twist(node,deg,r)
def quarter(node,x=0,y=0,z=-500,size=500,top=500):
    """The quarter towards the viewer is cut away, the section is hatched."""
    return node-box(x,y,z,size,size,top-z).cut()
def half(node,ax='x',at=0,size=500):
    return node-(box(at,-size,-size,size,2*size,2*size) if ax=='x' else box(-size,at,-size,2*size,size,2*size)).cut()
def thread(r,a,b,p=3,h=1.6,ax='z',at=(0,0,0),r0=0):
    """A threaded rod: rings instead of the helix."""
    n=max(1,round((b-a)/p));p=(b-a)/n;q=[(r0,a),(r-h,a)]
    for i in range(n):q+=[(r,a+p*(i+.5)),(r-h,a+p*(i+1))]
    return Rev(q+[(r0,b)],ax,at)
def spring_line(r,h,turns,n=24,z=0,cx=0,cy=0,start=0):
    m=int(turns*n);return [(cx+r*math.cos(2*math.pi*i/n+start),cy+r*math.sin(2*math.pi*i/n+start),z+h*i/m) for i in range(m+1)]
def tooth(r0,r1,n,w=.5,tip=.45,root=1.):
    """One tooth of a gear with n teeth about +x: from the circle r0 to r1. w: the part of the pitch at the middle."""
    t=math.pi*(r0+r1)/n*w/2;return [(r0-2,-t*1.35*root),(r0,-t*1.35*root),((r0+r1)/2,-t),(r1,-t*tip*1.4),(r1,t*tip*1.4),((r0+r1)/2,t),(r0,t*1.35*root),(r0-2,t*1.35*root)]
def gear(r0,r1,n,a,b,start=0):return cyl(r0,a,b)+polar(ext(tooth(r0,r1,n),'z',a,b),n,start)

def turned(parts,ch=2,at=0,p=5.,h=1.9):
    """A body turned about x: parts (length, r), (length, r, 't') with a thread, (length, r, r2) a cone, (length, [(share of the length, r)…]) a curve."""
    q=[(0,at)];w=at;n=len(parts)
    for i,x in enumerate(parts):
        L,r=x[:2];kind=x[2] if len(x)>2 else None;a,b=(ch if i==0 else 0),(ch if i==n-1 else 0)
        if isinstance(r,list):q+=[(v,w+L*k) for k,v in r]
        elif kind=='t':
            if a:q.append((r-a,w))
            m=max(1,round((L-a-b)/p));s=(L-a-b)/m;q.append((r-h,w+a))
            for j in range(m):q+=[(r,w+a+s*(j+.5)),(r-h,w+a+s*(j+1))]
            if b:q.append((r-b,w+L))
        elif kind is not None:q+=[(r,w),(kind,w+L)]
        else:q+=([(r-a,w)] if a else [])+[(r,w+a),(r,w+L-b)]+([(r-b,w+L)] if b else [])
        w+=L
    return Rev(q+[(0,w)],'x')
def spun(parts,r,**k):
    """The picture of a turned body with its axis; r: the radius of the end the viewer sees."""
    L=sum(x[0] for x in parts);return Pic(turned(parts,**k),[((L-.0,0,0),(L+16,0,0),'ax')]+(cross(L,0,0,max(1,r*.45),'x') if r else []))
def bendline(pts,r,n=8):
    """The line of a bent tube: the corners of a line in the space are rounded with the radius r."""
    p=[np.array(q,float) for q in pts];out=[p[0]]
    for a,b,c in zip(p,p[1:],p[2:]):
        u,v=(a-b)/np.linalg.norm(a-b),(c-b)/np.linalg.norm(c-b);w=math.acos(max(-1,min(1,float(u@v))))
        if w>math.pi-1e-3:continue
        k=min(r/math.tan(w/2),.49*np.linalg.norm(a-b),.49*np.linalg.norm(c-b));q=k*math.tan(w/2);m=u+v;o=b+m/np.linalg.norm(m)*q/math.sin(w/2);s,e=b+u*k-o,b+v*k-o;g=math.pi-w
        out+=[o+(s*math.sin(g*(1-i/n))+e*math.sin(g*i/n))/math.sin(g) for i in range(n+1)]
    return [tuple(q) for q in out+[p[-1]]]
def pipe(pts,R,r=0):
    """A tube along a line, open at the ends when r is given."""
    b=Tube(pts,R)
    if not r:return b
    p=[np.array(q,float) for q in pts];f=lambda a,b:a+(a-b)/np.linalg.norm(a-b)*6;return b-Tube([f(p[0],p[1])]+p+[f(p[-1],p[-2])],r,False)
def hull(*rounds):
    """The outline around circles (x, y, r): the flat of a lever."""
    q=sorted({(round(x+r*math.cos(2*math.pi*i/40),4),round(y+r*math.sin(2*math.pi*i/40),4)) for x,y,r in rounds for i in range(40)});out=[]
    for run in (q,q[::-1]):
        h=[]
        for c in run:
            while len(h)>1 and (h[-1][0]-h[-2][0])*(c[1]-h[-2][1])-(h[-1][1]-h[-2][1])*(c[0]-h[-2][0])<=1e-7:h.pop()
            h.append(c)
        out+=h[:-1]
    return out
def torus(R,r,z=0,ax='z',at=(0,0,0),n=32):return Rev([(R+r*math.cos(2*math.pi*i/n),z+r*math.sin(2*math.pi*i/n)) for i in range(n)],ax,at)
class Pic:
    """One picture. solid: the parts; lines: the axes [(p, q, class)] over them."""
    def __init__(s,solid,lines=(),view=(1,1,1)):s.solid=solid;s.lines=list(lines);s.view=view
def axis(a,b,cls='ax'):return (a,b,cls)
def cross(x,y,z,r,n='z',over=3):
    d=r+over;p={'z':((d,0,0),(0,d,0)),'x':((0,d,0),(0,0,d)),'y':((d,0,0),(0,0,d))}[n]
    return [((x-a,y-b,z-c),(x+a,y+b,z+c),'ax') for a,b,c in p]
def camera(view):
    e=np.array(view,float);e/=np.linalg.norm(e);r=np.array([e[1],-e[0],0]) if abs(e[2])<.999 else np.array([0,1.,0]);r=np.array([-e[1],e[0],0]) if abs(e[2])<.999 else r
    r/=np.linalg.norm(r);r=r if r@np.array([1,-1,0])>=0 else -r;up=np.cross(e,r);up=up if up[2]>=0 or abs(up[2])<1e-9 else -up
    return e,r,up
def shoot(solid,e,r,up,U,V,start,reach,eps,steps):
    """Down the rays from start (the distance along e). Returns the distance where a surface is met, nan where there is none."""
    u=U.ravel().astype(F);v=V.ravel().astype(F);t=start.ravel().astype(F).copy();hit=np.full(t.shape,np.nan,F);act=np.flatnonzero(~np.isnan(t))
    base=[F(r[i])*u+F(up[i])*v for i in range(3)]
    for _ in range(steps):
        if not len(act):break
        ta=t[act];d=solid.d(tuple(base[i][act]+F(e[i])*ta for i in range(3)))
        near=d<eps;hit[act[near]]=ta[near];ta=ta-np.maximum(d,eps*.5);t[act]=ta;act=act[~near&(ta>-reach)]
    return hit.reshape(U.shape)
def chains(ed):
    """The cracks between the pixels joined to lines: a list of (points, closed)."""
    link={}
    for a,b in ed:link.setdefault(a,[]).append(b);link.setdefault(b,[]).append(a)
    used=set();out=[]
    def go(a,b):
        line=[a,b];used.add((a,b));used.add((b,a))
        while len(link[line[-1]])==2:
            p,q=line[-2],line[-1];n=next((x for x in link[q] if x!=p),None)
            if n is None or (q,n) in used:break
            used.add((q,n));used.add((n,q));line.append(n)
        return line
    for a in link:
        if len(link[a])!=2:
            for b in link[a]:
                if (a,b) not in used:out.append((go(a,b),False))
    for a in link:
        for b in link[a]:
            if (a,b) not in used:out.append((go(a,b),True))
    return out
def thin(p,tol):
    p=np.asarray(p,float)
    if len(p)<3:return p
    keep=np.zeros(len(p),bool);keep[[0,-1]]=True;todo=[(0,len(p)-1)]
    while todo:
        a,b=todo.pop()
        if b-a<2:continue
        d=p[b]-p[a];l=math.hypot(*d);w=p[a+1:b]-p[a]
        q=np.abs(w[:,0]*d[1]-w[:,1]*d[0])/l if l>1e-9 else np.hypot(w[:,0],w[:,1])
        i=int(q.argmax())
        if q[i]>tol:keep[a+1+i]=True;todo+=[(a,a+1+i),(a+1+i,b)]
    return p[keep]
def smooth(line,closed,tol):
    p=np.array(line,float)
    if closed and len(p)>4:
        m=(p[:-1]+p[1:])/2;i=int(np.hypot(*(m-m[0]).T).argmax());m=np.vstack([m[i:],m[:i+1]]);k=int(np.hypot(*(m-m[0]).T).argmax())
        return np.vstack([thin(m[:k+1],tol),thin(m[k:],tol)[1:]])
    if len(p)<4:return p[[0,-1]]
    return thin(np.vstack([p[:1],(p[:-1]+p[1:])/2,p[-1:]]),tol)
def path(p,closed=False):
    """Whole tenths, each point counted from the one before: the pictures are half as long. The group is drawn with scale(.1)."""
    q=[(round(a*10),round(b*10)) for a,b in p];q=[x for i,x in enumerate(q) if not i or x!=q[i-1]]
    if closed and len(q)>1 and q[0]==q[-1]:q=q[:-1]
    if len(q)<2:return ''
    pair=lambda a,b:str(a)+('' if b<0 else ' ')+str(b);out='M'+pair(*q[0])+'l';first=True
    for a,b in zip(q,q[1:]):
        w=pair(b[0]-a[0],b[1]-a[1]);out+=w if first or w[0]=='-' else ' '+w;first=False
    return out+('Z' if closed else '')
def svg(pic,name,px=6.,W=180,H=120,pad=6,foot=16):
    solid=pic.solid;reg=Reg();solid.prep(reg,(np.eye(3),np.zeros(3)));e,r,up=camera(pic.view);R=230.
    # Far first: where is it at all; then the picture is made in its frame.
    g=np.arange(-R,R,2.);U,V=np.meshgrid(g,-g);far=shoot(solid,e,r,up,U,V,np.full(U.shape,R*1.6,F),R*1.6,F(1.5),400)
    ok=~np.isnan(far);assert ok.any(),name+': nothing is seen'
    pts=[(float(np.array(p)@r),float(np.array(p)@up)) for l in pic.lines for p in l[:2]]
    x0,x1=min([U[ok].min()-1]+[p[0] for p in pts]),max([U[ok].max()+1]+[p[0] for p in pts]);y0,y1=min([V[ok].min()-1]+[p[1] for p in pts]),max([V[ok].max()+1]+[p[1] for p in pts])
    k=max((x1-x0)/(W-2*pad),(y1-y0)/(H-pad-foot));cx,cy=(x0+x1)/2,(y0+y1)/2;ox,oy=W/2,pad+(H-pad-foot)/2   # the unit of the part in the picture is 1/k
    step=k/px;nx=int((x1-x0+3*k)/step)+1;ny=int((y1-y0+3*k)/step)+1;left,top=cx-nx*step/2,cy+ny*step/2
    c=8;U,V=np.meshgrid(left+(np.arange(nx//c+2)+.5)*step*c-step*c/2,top-(np.arange(ny//c+2)+.5)*step*c+step*c/2)
    rad=step*c*.9;near=shoot(solid,e,r,up,U,V,np.full(U.shape,R*1.6,F),R*1.6,F(rad),500)
    full_=np.where(np.isnan(near),-1e9,near);big=full_.copy()
    for dy in (-1,0,1):
        for dx in (-1,0,1):big=np.maximum(big,np.roll(np.roll(full_,dy,0),dx,1))
    start=np.repeat(np.repeat(big,c,0),c,1);start=start[c//2:c//2+ny,c//2:c//2+nx];start=np.where(start<-1e8,np.nan,start+rad*2.)
    U,V=np.meshgrid(left+(np.arange(nx)+.5)*step,top-(np.arange(ny)+.5)*step);t=shoot(solid,e,r,up,U,V,start,R*1.6,F(.012),420)
    ok=~np.isnan(t);P=tuple((F(r[i])*U[ok].astype(F)+F(up[i])*V[ok].astype(F)+F(e[i])*t[ok]) for i in range(3))
    lab=np.zeros((ny+2,nx+2),np.int32);lab[1:-1,1:-1][ok]=solid.lab(P)[1];z=np.full((ny+2,nx+2),-1e4);z[1:-1,1:-1][ok]=t[ok]
    # One stray pixel is not a surface.
    for _ in range(3):
        a,b,l,m=lab[:-2,1:-1],lab[2:,1:-1],lab[1:-1,:-2],lab[1:-1,2:];mid=lab[1:-1,1:-1]
        lone=((mid!=a).astype(int)+(mid!=b)+(mid!=l)+(mid!=m))>=3;new=np.where((a==b)|(a==l)|(a==m),a,np.where((b==l)|(b==m),b,np.where(l==m,l,mid)));lab[1:-1,1:-1]=np.where(lone,new,mid)
    groups=np.array(reg.groups)[lab];tones=np.array(reg.tones)[lab]
    X=lambda q:np.column_stack([(q[:,0]*step+left-cx)/k+ox-step/k,(-q[:,1]*0+q[:,1]*step-(top-cy))/k+oy-step/k])
    tol=.62
    def edges(diff_v,diff_h):
        out=[((x+1,y),(x+1,y+1)) for y,x in zip(*np.nonzero(diff_v))];return out+[((x,y+1),(x+1,y+1)) for y,x in zip(*np.nonzero(diff_h))]
    body=[]
    for tone in ('f1','f2','f3','m','h'):
        on=tones==tone
        if not on.any():continue
        d=''
        for line,closed in loops(on):
            if len(line)>14:d+=path(X(smooth(line,True,tol)),True)
        if d:body.append('<path class="%s j" d="%s"/>'%('f1' if tone=='h' else tone,d))
        if tone=='h':
            d='';gap=int(px*3.2);yy,xx=np.nonzero(on);s=xx+yy
            for q in range(int(s.min()//gap)*gap,int(s.max())+1,gap):
                xs=np.arange(max(0,q-on.shape[0]+1),min(on.shape[1],q+1));run=on[q-xs,xs];b=np.flatnonzero(np.diff(np.concatenate([[0],run.astype(int),[0]])))
                for i,j in zip(b[::2],b[1::2]):
                    if j-i>4:d+=path(X(np.array([(xs[i],q-xs[i]),(xs[j-1],q-xs[j-1])],float)+.5))
            body.append('<path class="hx" d="%s"/>'%d)
    jump=3.2
    gv=(groups[:,1:]!=groups[:,:-1])|(np.abs(z[:,1:]-z[:,:-1])>jump);gh=(groups[1:]!=groups[:-1])|(np.abs(z[1:]-z[:-1])>jump);d=''
    net=edges(gv,gh);ends={}
    for a,b in net:ends[a]=ends.get(a,0)+1;ends[b]=ends.get(b,0)+1
    for line,closed in chains(net):
        if closed and len(line)<14 or len(line)<5 and (ends[line[0]]==1 or ends[line[-1]]==1):continue
        d+=path(X(smooth(line,closed,tol)))
    body.append('<path class="l" d="%s"/>'%d)
    for a,b,cls in pic.lines:
        q=[((float(np.array(p)@r)-cx)/k+ox,(cy-float(np.array(p)@up))/k+oy) for p in (a,b)];body.append('<path class="%s" d="%s"/>'%(cls,path(q)))
    return '<svg class="draw74" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 %d %d" style="--k:1;--l:10" role="img" aria-label="Рисунок группы %s">'%(W,H,name)+'<g transform="scale(.1)">'+''.join(body)+'</g><text x="%d" y="%d">%s00</text></svg>'%(W-pad,H-5,name)
def loops(on):
    """The borders of a flat spot, each a closed line."""
    nxt={};a=on.astype(np.int8)
    v=a[:,1:]-a[:,:-1];h=a[1:]-a[:-1]
    for y,x in zip(*np.nonzero(v)):
        p,q=(x+1,y),(x+1,y+1);p,q=(q,p) if v[y,x]>0 else (p,q);nxt.setdefault(p,[]).append(q)
    for y,x in zip(*np.nonzero(h)):
        p,q=(x,y+1),(x+1,y+1);p,q=(p,q) if h[y,x]>0 else (q,p);nxt.setdefault(p,[]).append(q)
    out=[]
    while nxt:
        s=next(iter(nxt));line=[s];p=s
        while True:
            o=nxt[p];q=o.pop()
            if not o:del nxt[p]
            line.append(q);p=q
            if p==s or p not in nxt:break
        out.append((line,True))
    return out
