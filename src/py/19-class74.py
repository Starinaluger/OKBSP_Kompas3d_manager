# Experimental ESKD classifier for flat parts, subclass 741. Read-only: works on the document opened by export71 (19-class71.py).
# RULES (ОК 012-93, explanatory note to the illustrated guide, class 74; Р 50-63-88, section 7): main planes are the two opposite flat
# surfaces of the largest area; L > B > H; equal elements of the contour repeat when there are three or more; a slot in the contour belongs
# to the contour, not to the grooves; bent sheets go to 745, levers to 743, bodies and supports to 73.
# BY ANALOGY: chamfers and roundings are left out. The note says so for bodies of revolution, for class 74 nothing is written.
# OWN THRESHOLDS: every share of B, L or area below. They are guesses, so a value near a threshold is given as doubtful.
def read_shape74(doc,limit=4000):
    """Every face of the solid as plain data: outward normal, area, loops of edges with points. All in mm, axes of the model."""
    from win32com.client import CastTo
    top=CastTo(doc,'IKompasDocument3D').TopPart
    def many(x):return () if x is None else x if isinstance(x,(tuple,list)) else (x,)
    def xyz(v):
        if not v[0]:raise ValueError('Нет координат')
        return tuple(v[1:4])
    faces=[];edges={};bodies=set();skipped=0
    objs=many(CastTo(top,'IFeature7').ModelObjects(6))
    if len(objs)>limit:raise ValueError('Слишком много граней: '+str(len(objs)))
    for obj in objs:
        f=CastTo(obj,'IFace');body=f.Body
        if not body or not body.IsSolid:continue
        bodies.add(body.BodyId)
        s=f.MathSurface
        u=(s.ParamUMin+s.ParamUMax)/2;v=(s.ParamVMin+s.ParamVMax)/2
        kind='plane' if f.IsPlanar else 'cyl' if f.IsCylinder else 'cone' if f.IsCone else 'torus' if f.IsTorus else 'other'
        n=xyz(s.GetNormal(u,v))
        if not f.NormalOrientation:n=tuple(-x for x in n)
        face=dict(ref=f.Reference,kind=kind,n=n,area=f.GetArea(1),loops=[])
        if kind!='plane':face['p']=xyz(s.GetPoint(u,v))
        if kind=='cyl':face.update(r=f.Radius,v=xyz(s.GetTangentVectorV(u,v)))
        for l in many(f.Loops):
            l=CastTo(l,'ILoop7');ids=[]
            for o in many(l.OrientedEdges):
                o=CastTo(o,'IOrientedEdge7')
                edge=o.Edge
                if edge is None or o.IsPole:continue   # the seam of a full cylinder is not an edge of the part
                ref=CastTo(edge,'IEdge').Reference
                if ref not in edges:
                    c=CastTo(o.MathCurve,'IMathCurve3D')
                    e=dict(k='L' if c.IsStraight else 'A' if c.IsArc or c.IsCircle else 'S')
                    if e['k']=='A':e.update(r=c.Radius,c=xyz(c.GetCentre()))
                    if e['k']=='L':q=[xyz(c.GetPoint(c.ParamMin)),xyz(c.GetPoint(c.ParamMax))]
                    else:
                        a,b=c.ParamMin,c.ParamMax
                        m=max(4,int((b-a)*9)+1) if e['k']=='A' and b-a<7 else 24
                        q=[xyz(c.GetPoint(a+(b-a)*i/m)) for i in range(m+1)]
                    e['pts']=q;edges[ref]=e
                ids.append(ref)
            face['loops'].append(dict(outer=bool(l.IsOuter),edges=ids))
        # The triangles of the face for the picture (19-class-view.py). The rules of the codes do not look at them.
        try:
            t=f.Tessellation;t.FacetAngle=.1;t.RebuildTessellation()
            good,points,order,normals=t.GetFacetPoints()
            if good and len(points)==len(normals):face['mesh']=(points,order,normals)
        except Exception:pass
        faces.append(face)
    return dict(bodies=len(bodies),faces=faces,edges=edges)

# ---- geometry on plain data, no КОМПАС ----
TOL74=.004
def dot74(a,b):return sum(x*y for x,y in zip(a,b))

def shells74(shape):
    """Faces joined by common edges. BodyId is different for faces of one solid when operations of several bodies made it."""
    par=list(range(len(shape['faces'])));own={}
    def root(i):
        while par[i]!=i:par[i]=par[par[i]];i=par[i]
        return i
    for i,f in enumerate(shape['faces']):
        for l in f['loops']:
            for r in l['edges']:
                if r in own:par[root(i)]=root(own[r])
                else:own[r]=i
    return len({root(i) for i in range(len(par))})

def plane_pair74(faces):
    """Р 50-63-88, 7.1: the main planes are the two opposite flat surfaces of the largest area. Levels of one side are summed, else a
    pocket or a step would move the choice to a side wall."""
    dirs=[]
    for f in faces:
        if f['kind']!='plane':continue
        for g in dirs:
            c=dot74(g[0],f['n'])
            if abs(c)>.99999:g[1 if c>0 else 2]+=f['area'];break
        else:dirs.append([f['n'],f['area'],0.])
    dirs=sorted((g for g in dirs if min(g[1:])>0),key=lambda g:-min(g[1:]))
    if not dirs:raise ValueError('Нет двух параллельных плоскостей')
    return dirs[0][0],len(dirs)>1 and min(dirs[1][1:])>.97*min(dirs[0][1:])

def flatten74(shape):
    """Projection on the main plane. An edge becomes pieces with a tag: a line, a circle (centre, radius) or a curve."""
    import math
    d,tie=plane_pair74(shape['faces'])
    a=min(((1,0,0),(0,1,0),(0,0,1)),key=lambda v:abs(dot74(v,d)))
    k=dot74(a,d);x=[p-k*q for p,q in zip(a,d)];m=math.sqrt(dot74(x,x));x=[p/m for p in x]
    y=(d[1]*x[2]-d[2]*x[1],d[2]*x[0]-d[0]*x[2],d[0]*x[1]-d[1]*x[0])
    c,s=math.cos(.377),math.sin(.377)   # a skew frame: no edge of a usual part is parallel to the test ray
    x,y=[c*p+s*q for p,q in zip(x,y)],[c*q-s*p for p,q in zip(x,y)]
    def P(p):return dot74(p,x),dot74(p,y)
    def Z(p):return dot74(p,d)
    circles={};E={}
    def circle(c2,r):
        for key in circles:
            if abs(key[0]-c2[0])<TOL74 and abs(key[1]-c2[1])<TOL74 and abs(key[2]-r)<TOL74:return key
        key=(c2[0],c2[1],r);circles[key]=set(range(0,360,10));return key
    for ref,e in shape['edges'].items():
        zs=[Z(p) for p in e['pts']];q=[P(p) for p in e['pts']]
        rec=dict(z=(min(zs),max(zs)),q=q,tag=None,k=e['k'])
        if max(math.dist(q[0],p) for p in q)<TOL74:continue   # an edge along the thickness
        if e['k']=='A':
            if rec['z'][1]-rec['z'][0]<TOL74:
                key=circle(P(e['c']),e['r']);rec['tag']=key
                ang=[math.degrees(math.atan2(p[1]-key[1],p[0]-key[0])) for p in q]
                full=math.dist(q[0],q[-1])<TOL74 and len(q)>3
                if full:rec['span']=(0.,360.)
                else:
                    t=0
                    for u,v in zip(ang,ang[1:]):t+=(v-u+180)%360-180
                    a0=ang[0] if t>0 else ang[0]+t
                    rec['span']=(a0%360,a0%360+abs(t))
                    circles[key].update((round(rec['span'][0],4),round(rec['span'][1]%360,4)))
            else:rec['k']='S'
        if e['k']!='L' and rec['tag'] is None:   # a curve seen from its edge is a line
            u=max(q,key=lambda p:math.dist(p,q[0]));w=math.dist(u,q[0])
            if all(abs((u[0]-q[0][0])*(p[1]-q[0][1])-(u[1]-q[0][1])*(p[0]-q[0][0]))<TOL74*w for p in q):rec['k']='L'   # every piece stays: there and back is not one line
        E[ref]=rec
    for rec in E.values():
        key=rec['tag']
        if key is None:rec['seg']=list(zip(rec['q'],rec['q'][1:]));continue
        a0,a1=rec['span'];br=sorted(circles[key])
        A=[a0]+[b+t for t in (0,360) for b in br if a0+1e-3<b+t<a1-1e-3]+[a1]
        pt=[(key[0]+key[2]*math.cos(math.radians(t)),key[1]+key[2]*math.sin(math.radians(t))) for t in A]
        rec['seg']=list(zip(pt,pt[1:]))
    F=[]
    for f in shape['faces']:
        refs=[r for l in f['loops'] for r in l['edges']]
        zs=[z for r in refs for z in [Z(p) for p in shape['edges'][r]['pts']]]
        if 'p' in f:zs.append(Z(f['p']))
        if not zs:continue
        n=dot74(f['n'],d)
        g=dict(f=f,n=n,z=(min(zs),max(zs)),flat=f['kind']=='plane' and abs(n)>.99999)
        if abs(n)>.02:
            g['seg']=[t for r in refs if r in E for t in E[r]['seg']]
            if g['seg']:
                X=[p[0] for t in g['seg'] for p in t];Y=[p[1] for t in g['seg'] for p in t];g['box']=min(X),max(X),min(Y),max(Y)
        F.append(g)
    zs=[v for g in F for v in g['z']]
    return dict(d=d,tie=tie,E=E,F=F,z=(min(zs),max(zs)),P=P,Z=Z)

def in_face74(g,p):
    b=g.get('box')
    if not b or not (b[0]<=p[0]<=b[1] and b[2]<=p[1]<=b[3]):return False
    hit=False
    for (x1,y1),(x2,y2) in g['seg']:
        if (y1>p[1])!=(y2>p[1]) and x1+(p[1]-y1)*(x2-x1)/(y2-y1)>p[0]:hit=not hit
    return hit

def outline74(flat):
    """The boundary of the union of all projected faces: the first loop is the outer contour, the others are through openings.
    Exact pieces, so a step, a pocket or an edge chamfer does not distort the contour."""
    import math
    from collections import defaultdict
    F=[g for g in flat['F'] if 'box' in g]
    segs=[(a,b,e['tag'],e['k']) for e in flat['E'].values() for a,b in e['seg'] if math.dist(a,b)>TOL74/4]
    if len(segs)>9000:raise ValueError('Слишком сложный контур')
    X=[p[0] for s in segs for p in s[:2]];Y=[p[1] for s in segs for p in s[:2]]
    size=max(max(X)-min(X),max(Y)-min(Y));cell=max(size/40,.05)
    grid=defaultdict(list)
    def cells(a,b):
        for i in range(int((min(a[0],b[0])-TOL74)//cell),int((max(a[0],b[0])+TOL74)//cell)+1):
            for j in range(int((min(a[1],b[1])-TOL74)//cell),int((max(a[1],b[1])+TOL74)//cell)+1):yield i,j
    for i,s in enumerate(segs):
        for c in cells(*s[:2]):grid[c].append(i)
    done={};tiles=defaultdict(list)
    for g in F:
        b=g['box']
        for i in range(int(b[0]//cell),int(b[1]//cell)+1):
            for j in range(int(b[2]//cell),int(b[3]//cell)+1):tiles[i,j].append(g)
    def inside(p):return any(in_face74(g,p) for g in tiles.get((int(p[0]//cell),int(p[1]//cell)),()))
    for i,(a,b,tag,k) in enumerate(segs):
        l=math.dist(a,b);ux,uy=(b[0]-a[0])/l,(b[1]-a[1])/l;cut={0.,l}
        for j in {j for c in cells(a,b) for j in grid[c] if j!=i}:
            p,q=segs[j][:2]
            t1,h1=(p[0]-a[0])*ux+(p[1]-a[1])*uy,(p[1]-a[1])*ux-(p[0]-a[0])*uy
            t2,h2=(q[0]-a[0])*ux+(q[1]-a[1])*uy,(q[1]-a[1])*ux-(q[0]-a[0])*uy
            if abs(h1)<TOL74:cut.add(t1)
            if abs(h2)<TOL74:cut.add(t2)
            if h1*h2<0 and min(abs(h1),abs(h2))>=TOL74:cut.add(t1+(t2-t1)*h1/(h1-h2))
        T=[]
        for t in sorted(t for t in cut if 0<=t<=l):
            if not T or t-T[-1]>TOL74/2:T.append(t)
            elif t==l:T[-1]=l
        for t,u in zip(T,T[1:]):
            m=(t+u)/2;mx,my=a[0]+ux*m,a[1]+uy*m;e=TOL74*1.3
            key=round(mx/.01),round(my/.01)
            if any((key[0]+i,key[1]+j) in done for i in (-1,0,1) for j in (-1,0,1)):continue
            left,right=inside((mx-uy*e,my+ux*e)),inside((mx+uy*e,my-ux*e))
            done[key]=None
            if left==right:continue
            p,q=(a[0]+ux*t,a[1]+uy*t),(a[0]+ux*u,a[1]+uy*u)
            done[key]=(p,q,tag,k) if left else (q,p,tag,k)   # material on the left
    nodes=defaultdict(list);out=defaultdict(list)
    def node(p):
        c=int(p[0]//.02),int(p[1]//.02);best=None
        for i in (-1,0,1):
            for j in (-1,0,1):
                for n in nodes.get((c[0]+i,c[1]+j),()):
                    if math.dist(n,p)<.02 and (best is None or math.dist(n,p)<math.dist(best,p)):best=n
        if best is None:best=p;nodes[c].append(p)
        return best
    for s in done.values():
        if s:
            a,b=node(s[0]),node(s[1])
            if a!=b:out[a].append((b,s[2],s[3]))
    loops=[]
    while True:
        start=next((a for a,v in out.items() if v),None)
        if start is None:break
        at=start;loop=[];prev=None
        while True:
            v=out.get(at)
            if not v:
                if at==start:break
                near=min((a for a,x in out.items() if x),key=lambda a:math.dist(a,at),default=None)
                if math.dist(at,start)<size*.01 and (near is None or math.dist(at,start)<=math.dist(at,near)):at=start;break
                if near is None or math.dist(near,at)>size*.01:break
                loop.append((at,near,None,'S'));prev,at=at,near;v=out[at]
            if len(v)>1 and prev:   # touching loops: turn left, do not merge them
                h=math.atan2(at[1]-prev[1],at[0]-prev[0])
                v.sort(key=lambda s:-((math.atan2(s[0][1]-at[1],s[0][0]-at[0])-h+math.pi)%(2*math.pi)))
            b,tag,k=v.pop(0);loop.append((at,b,tag,k));prev,at=at,b
            if at==start:break
        if at==start and len(loop)>1:loops.append(loop)
        elif sum(math.dist(s[0],s[1]) for s in loop)>size*.01:raise ValueError('Контур не замкнулся')
    def area(l):return sum(a[0]*b[1]-a[1]*b[0] for a,b,_,_ in l)/2
    loops=sorted(((area(l),l) for l in loops),key=lambda t:-abs(t[0]))
    loops=[t for t in loops if abs(t[0])>1e-4*size]
    if not loops or loops[0][0]<=0:raise ValueError('Наружный контур не найден')
    if any(a>0 for a,l in loops[1:]):raise ValueError('Проекция распадается на части')
    return [(abs(a),elements74(l)) for a,l in loops]

def elements74(loop):
    """Pieces of one line or one circle are joined: dict(k,a,b,len,turn) with the direction at both ends."""
    import math
    def same(p,q):
        if p[2] is not None or q[2] is not None:return p[2]==q[2]
        if p[3]=='S' and q[3]=='S':return True
        if 'S' in (p[3],q[3]):return False
        u=(p[1][0]-p[0][0],p[1][1]-p[0][1]);v=(q[1][0]-q[0][0],q[1][1]-q[0][1])
        return abs(u[0]*v[1]-u[1]*v[0])<2.5e-3*math.hypot(*u)*math.hypot(*v) and u[0]*v[0]+u[1]*v[1]>0
    n=len(loop);cut=[i for i in range(n) if not same(loop[i-1],loop[i])]
    groups=[loop] if not cut else [[loop[j%n] for j in range(i,(cut+[cut[0]+n])[t+1])] for t,i in enumerate(cut)]
    res=[]
    for g in groups:
        pts=[g[0][0]]+[s[1] for s in g];tag=g[0][2]
        h=[math.atan2(b[1]-a[1],b[0]-a[0]) for a,b in zip(pts,pts[1:])]
        w=[(b-a+math.pi)%(2*math.pi)-math.pi for a,b in zip(h,h[1:])]
        e=dict(k='A' if tag else g[0][3],a=pts[0],b=pts[-1],len=sum(math.dist(a,b) for a,b in zip(pts,pts[1:])),h0=h[0],h1=h[-1],pts=pts,turn=sum(w))
        if tag:
            c,r=tag[:2],tag[2];ang=[math.atan2(p[1]-c[1],p[0]-c[0]) for p in pts]
            t=sum((b-a+math.pi)%(2*math.pi)-math.pi for a,b in zip(ang,ang[1:]));s=1 if t>0 else -1
            e.update(r=r,c=c,turn=t,len=abs(t)*r,h0=ang[0]+s*math.pi/2,h1=ang[-1]+s*math.pi/2)
        elif e['k']=='S':e['mixed']=min(w,default=0)<-.02 and max(w,default=0)>.02
        res.append(e)
    # A side hole seen from its edge leaves a straight piece of a curve on the side of the contour: it is a part of this side.
    i=0
    while len(res)>4 and i<len(res):
        e,p,q=res[i],res[i-1],res[(i+1)%len(res)];l=math.dist(p['a'],q['b'])
        if e['k']=='S' and p['k']==q['k']=='L' and abs(gap74(p['h1'],q['h0']))<2.5e-3 and all(
                abs((q['b'][0]-p['a'][0])*(y-p['a'][1])-(q['b'][1]-p['a'][1])*(x-p['a'][0]))<TOL74*l for x,y in e['pts']+[p['b'],q['a']]):
            p.update(b=q['b'],len=l,h1=q['h1'],pts=[p['a'],q['b']])
            res=[x for x in res if x is not e and x is not q];i=0
        else:i+=1
    return res

def points74(els):
    import math
    for e in els:
        if 'c' not in e:yield from e['pts'];continue
        a=math.atan2(e['a'][1]-e['c'][1],e['a'][0]-e['c'][0]);m=int(abs(e['turn'])*60)+1
        for i in range(m+1):yield e['c'][0]+e['r']*math.cos(a+e['turn']*i/m),e['c'][1]+e['r']*math.sin(a+e['turn']*i/m)

def box74(pts):
    """L and B: sides of the smallest rectangle round the contour, whatever its position in the model."""
    import math
    P=sorted(set(pts));H=[]
    for pp in (P,P[::-1]):
        h=[]
        for p in pp:
            while len(h)>1 and (h[-1][0]-h[-2][0])*(p[1]-h[-2][1])-(h[-1][1]-h[-2][1])*(p[0]-h[-2][0])<=0:h.pop()
            h.append(p)
        H+=h[:-1]
    best=None
    for a,b in zip(H,H[1:]+H[:1]):
        l=math.dist(a,b)
        if l<TOL74:continue
        u=(b[0]-a[0])/l,(b[1]-a[1])/l
        s=[p[0]*u[0]+p[1]*u[1] for p in H];t=[p[1]*u[0]-p[0]*u[1] for p in H]
        w=max(s)-min(s),max(t)-min(t)
        if best is None or w[0]*w[1]<best[0]*best[1]-1e-6:best=w
    return max(best),min(best)

def gap74(h,g):
    import math
    return (g-h+math.pi)%(2*math.pi)-math.pi

def corners74(els,B,limit):
    """Chamfers and roundings of the corners are left out: a short element between two sides that would meet in one corner.
    limit is an own threshold of the program for a chamfer and for a rounding, a share of B. The classifier gives no number."""
    import math
    els=[dict(e) for e in els];cut=[]
    while len(els)>3:
        best=None
        for i,e in enumerate(els):
            p,q=els[i-1],els[(i+1)%len(els)]
            if p['k']!='L' or q['k']!='L' or e['k']=='S':continue
            t=gap74(p['h0'],q['h0'])
            if abs(math.sin(t))<.02:continue
            t1,t2=gap74(p['h0'],e['h0']),gap74(e['h1'],q['h0'])
            if e['k']=='A':
                if max(abs(t1),abs(t2))>.06 or e['turn']*t<0:continue
            elif t1*t<=0 or t2*t<=0:continue
            u,v=(math.cos(p['h0']),math.sin(p['h0'])),(math.cos(q['h0']),math.sin(q['h0']))
            w=q['a'][0]-p['b'][0],q['a'][1]-p['b'][1];den=u[0]*v[1]-u[1]*v[0]
            s,r=(w[0]*v[1]-w[1]*v[0])/den,(w[0]*u[1]-w[1]*u[0])/den
            if s<0 or r>0:continue
            leg=max(s,-r)
            if leg<=limit[e['k']=='A']*B and (best is None or leg<best[0]):best=leg,i,(p['b'][0]+u[0]*s,p['b'][1]+u[1]*s)
        if not best:break
        leg,i,x=best;e=els[i];p,q=els[i-1],els[(i+1)%len(els)]
        p['b']=q['a']=x
        for s in (p,q):s['len']=math.dist(s['a'],s['b'])
        cut.append((e['k'],leg/B));els.pop(i)
        i=0
        while len(els)>3 and i<len(els):   # two parts of one side met
            p,q=els[i-1],els[i]
            if p['k']==q['k']=='L' and abs(gap74(p['h0'],q['h0']))<.0025:p['b']=q['b'];p['len']=math.dist(p['a'],p['b']);els.pop(i)
            else:i+=1
    return els,cut

def contour74(els):
    """Words of the classifier for a contour: form, angles, convexity, curved elements, repeated elements."""
    import math
    n=len(els);turns=[gap74(e['h1'],els[(i+1)%n]['h0']) for i,e in enumerate(els)] if n>1 else [0]
    curved=[e for e in els if e['k']!='L']
    hollow=any(t<-.03 for t in turns) or any(e['turn']<-.03 or e.get('mixed') for e in curved)
    form='curve' if len(curved)==n else 'comb' if curved else 'tri' if n==3 else 'quad' if n==4 else 'poly'
    square=[abs(abs(math.degrees(t))-90)<.6 for t in turns]
    angles='right' if all(square) else 'mixed' if any(square) else 'oblique'
    sides={s for e in curved for s in (('out','in') if e.get('mixed') else ('out',) if e['turn']>0 else ('in',))}
    # periodic: the same group of elements three times and more in a row, with a hollow inside
    sig=[(e['k'],e['len'],math.degrees(e['turn']),math.degrees(t)) for e,t in zip(els,turns)]
    def like(a,b):return a[0]==b[0] and abs(a[1]-b[1])<.05+.02*b[1] and abs(a[2]-b[2])<(10 if a[0]=='S' else 1.5) and abs(a[3]-b[3])<(10 if a[0]=='S' else 1.5)
    rep=0
    if hollow:
        for p in range(2,min(n//3,24)+1):
            for i in range(min(n,2*p)):
                w=[sig[(i+j)%n] for j in range(p)]
                if not any(s[3]<-1 or s[2]<-1 for s in w):continue
                at=[m for m in range(n) if all(like(sig[(m+j)%n],w[j]) for j in range(p))]
                if any((m+p)%n in at and (m+2*p)%n in at for m in at):rep=max(rep,len(at))
            if rep:break
    return dict(form=form,angles=angles,convex=not hollow,curves='both' if len(sides)>1 else min(sides,default='out'),repeat=rep,n=n)

def round74(shape,flat):
    """Round surfaces: axis, radius, inside or outside, share of the full turn. Coaxial ones make one hole."""
    import math
    res=[]
    for f in shape['faces']:
        if f['kind'] not in ('cyl','cone') or not f['loops']:continue
        refs=[r for l in f['loops'] for r in l['edges']];E=shape['edges']
        arcs=[E[r] for r in refs if E[r]['k']=='A']
        pts=[p for r in refs for p in E[r]['pts']]
        if f['kind']=='cyl':
            v,r=f['v'],f['r'];best=None
            for s in (1,-1):
                c=[p+s*r*n for p,n in zip(f['p'],f['n'])]
                err=0
                for q in pts:
                    w=[a-b for a,b in zip(q,c)];k=dot74(w,v);err=max(err,abs(math.sqrt(max(0,dot74(w,w)-k*k))-r))
                if best is None or err<best[0]:best=err,s,c
            c,inner=best[2],best[1]>0
            z=[dot74(p,v) for p in pts];h=max(z)-min(z)
            share=f['area']/(2*math.pi*r*h) if h>TOL74 else 0
        else:
            full=[e for e in arcs if math.dist(e['pts'][0],e['pts'][-1])<TOL74]
            if not full:continue
            e=max(full,key=lambda e:e['r']);c,r=e['c'],e['r'];q=e['pts']
            a=[x-y for x,y in zip(q[0],c)];b=[x-y for x,y in zip(q[len(q)//4],c)]
            v=(a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]);m=math.sqrt(dot74(v,v))
            if m<1e-9:continue
            v=tuple(x/m for x in v);w=[x-y for x,y in zip(c,f['p'])]
            k=dot74(w,v);inner=dot74([x-k*y for x,y in zip(w,v)],f['n'])>0
            z=[dot74(p,v) for p in pts];h=max(z)-min(z);share=1
        # The heights turn over together with the axis.
        if max(v,key=abs)<0:v=tuple(-x for x in v);z=[-t for t in z]
        k=dot74(c,v)
        res.append(dict(ref=f['ref'],kind=f['kind'],v=v,o=tuple(a-k*b for a,b in zip(c,v)),r=r,inner=inner,share=share,h=h,z=(min(z),max(z))))
    groups=[]
    for x in res:
        g=next((g for g in groups if abs(dot74(g[0]['v'],x['v']))>.99999 and math.dist(g[0]['o'],x['o'])<.02),None)
        if g:g.append(x)
        else:groups.append([x])
    return groups

def holes74(groups):
    """Bore, thread, countersink and counterbore of one axis are one hole. A part of a cylinder (a rounding, the end of a slot) is not one."""
    res=[]
    for g in groups:
        inner={}
        for x in g:
            if x['inner']:inner[round(x['r'],3),x['kind']]=inner.get((round(x['r'],3),x['kind']),0)+(x['share'] if x['kind']=='cyl' else 1)
        # two halves of a bore, also with side openings
        if any(s>.8 for s in inner.values()):res.append(g)
    return res

def relief74(flat,area,B,holes):
    """Levels of both main sides: a step, a groove or the bottom of a hole. Each side of a floor is looked at just past its edge."""
    import math
    F,E,d=flat['F'],flat['E'],flat['d'];notes=[];doubt=False;steps=[False,False];wide=[False,False];grooves=False;hidden=0;planar=[];levels=[]
    def height(p,side,z):
        up=None
        for g in F:
            if g['n']*side<=.02 or not in_face74(g,p):continue
            lo,hi=sorted(side*v for v in g['z'])
            if g['flat'] or lo>=z-TOL74:v=hi
            elif hi<=z+TOL74:v=hi
            else:v=(lo+hi)/2
            up=v if up is None else max(up,v)
        return up
    axes=[flat['P'](g[0]['o']) for g in holes if abs(dot74(g[0]['v'],d))>.9999]
    for si,side in enumerate((1,-1)):
        top=max(side*v for v in flat['z']);rows=[];cover=0
        for g in F:
            if not g['flat'] or g['n']*side<0:continue
            z=side*(g['z'][0]+g['z'][1])/2;walls=[];total=0;under=0;above=[]
            for li,l in enumerate(g['f']['loops']):
                for r in l['edges']:
                    if r not in E:continue
                    for a,b in E[r]['seg']:
                        w=math.dist(a,b)
                        if w<TOL74:continue
                        m=(a[0]+b[0])/2,(a[1]+b[1])/2;u=(b[1]-a[1])/w,(a[0]-b[0])/w;s=.02
                        if in_face74(g,(m[0]+u[0]*s,m[1]+u[1]*s)):u=-u[0],-u[1]
                        h=height((m[0]+u[0]*s,m[1]+u[1]*s),side,z);up=h is not None and h>z+TOL74
                        tag=E[r]['tag']
                        if not up and tag and any(math.dist(tag[:2],x)<.02 for x in axes):continue   # the edge of a hole
                        total+=w;h0=height((m[0]-u[0]*s,m[1]-u[1]*s),side,z)
                        if h0 is not None and h0>z+TOL74:under+=w
                        if up:walls.append((m,u,w,l['outer']));above.append(h)
            if total and under>.6*total:hidden+=1;continue
            cover+=g['f']['area'];rows.append((g,z,walls,total,above))
        planar.append(cover/area)
        size={}
        for g,z,*_ in rows:size[round(z,2)]=size.get(round(z,2),0)+g['f']['area']
        main=max(size,key=size.get) if size else None;levels.append((main,top))
        for g,z,walls,total,above in rows:
            if g['f']['area']<1e-3*area or not walls:continue
            U=sum(w[2] for w in walls)
            if U<.03*total:continue
            loops=g['f']['loops'];outer=[r for l in loops if l['outer'] for r in l['edges'] if r in E]
            ring=len({E[r]['tag'] for r in outer})==1 and E[outer[0]]['tag']
            up=sum(w[2] for w in walls if w[3]);Uin=U-up
            if ring and up>.95*sum(math.dist(a,b) for r in outer for a,b in E[r]['seg']):
                if Uin>TOL74:
                    if abs(min(above)-main)<.02 and ring[2]>.05*B:grooves=True;notes.append('Кольцевая канавка на основной плоскости')
                    else:notes.append('Кольцевая канавка на выступе не учтена')
                elif ring[2]*2>.6*B:wide[si]=True;notes.append('Крупная круглая выборка: ступень или расточка отверстия')
                continue
            if U>.97*total and g['f']['area']<.3*area:
                if Uin<=TOL74:doubt='pocket'
                grooves=True;notes.append('Углубление на основной плоскости');continue
            facing=0;gap=0
            for m,u,w,_ in walls:
                for m2,u2,w2,_ in walls:
                    k=(m[0]-m2[0])*u[0]+(m[1]-m2[1])*u[1];side2=abs((m[0]-m2[0])*u[1]-(m[1]-m2[1])*u[0])
                    if u[0]*u2[0]+u[1]*u2[1]<-.9 and k>TOL74 and side2<=w2/2+TOL74:facing+=w;gap=max(gap,k);break
            if facing>.6*U and gap<=.5*B:grooves=True;notes.append('Паз шириной '+str(round(gap,2)).replace('.',','))
            else:
                steps[si]=True
                if facing>.6*U and U<.97*total:doubt='wide';notes.append('Широкий проход между выступами принят за ступень')
    return dict(steps=[a or b for a,b in zip(steps,wide)],sure=sum(steps),grooves=grooves,hidden=hidden,notes=notes,doubt=doubt,planar=planar,levels=levels)

def bends74(groups,flat,B):
    """A bent sheet: two partial coaxial cylinders, inner and outer, with the axis along the sheet."""
    n=0
    for g in groups:
        if abs(dot74(g[0]['v'],flat['d']))>.02:continue
        a=[x for x in g if x['kind']=='cyl' and x['share']<.8 and x['h']>.4*B]
        if any(x['inner'] and not y['inner'] and y['r']>x['r'] for x in a for y in a):n+=1
    return n

NAMES74=dict(quad='четырёхугольный',tri='треугольный',poly='многоугольный',curve='криволинейный',comb='комбинированный')
def suggest74(shape,threads=()):
    """Signs of subclass 741 by geometry. src says where a sign comes from, doubt holds the other possible values."""
    import math
    if not shape['faces'] or shells74(shape)!=1:raise ValueError('Нужна однотельная деталь')
    flat=flatten74(shape);groups=round74(shape,flat)
    loops=outline74(flat);area,raw=loops[0]
    L,B=box74(list(points74(raw)));H=flat['z'][1]-flat['z'][0]
    if bends74(groups,flat,B):
        try:return suggest745(shape)
        except ValueError as e:raise ValueError('Похоже на гнутую деталь из листа. Проверьте подкласс 745. '+str(e))
    if H>=B:raise ValueError('Не плоская: высота '+str(round(H,2)).replace('.',',')+' не меньше ширины '+str(round(B,2)).replace('.',','))
    P=list(points74(raw))
    for e in raw:
        if 'c' in e and max(math.dist(p,e['c']) for p in P)<e['r']+.02:
            if sum(x['turn'] for x in raw if x.get('c')==e['c'] and x['r']==e['r'])>math.pi:
                raise ValueError('Контур вписан в окружность: тело вращения. Проверьте класс 71')
    els,cut=corners74(raw,B,(.1,.2));w=contour74(els)
    if w['repeat']>=8:raise ValueError('Зубчатый контур. Проверьте 721, 722, 751')
    holes=holes74(groups);rel=relief74(flat,area,B,holes)
    if min(rel['planar'])<.5:raise ValueError('Основные плоскости занимают меньше половины контура')
    doubt={};notes=list(rel['notes'])
    wide,more=corners74(raw,B,(.35,.501));w2=contour74(wide)
    for k in ('form','angles','convex','curves'):
        if w[k]!=w2[k] and not (k=='curves' and w['form']!='comb') and not (k!='form' and w2['form']!=w['form'] and w['form'] in ('comb','curve')):doubt[k]=[w2[k]]
    if 'form' in doubt and doubt['form'][0] in ('tri','quad','poly') and w['form'] in ('comb','curve'):
        notes.append('Крупные скругления: форма контура зависит от того, считать ли их технологическими')
    chamfers=sum(k=='L' for k,_ in cut);fillets=len(cut)-chamfers
    if w['repeat']:doubt['repeat']=[False]
    # through openings of another form than one circle
    other=0
    for a,l in loops[1:]:
        if len(l)==1 and l[0]['k']=='A':continue
        other+=1
    n=len(holes)
    kind='both' if n and other else 'round' if n else 'other' if other else 'no'
    if cut:notes.append('На углах не учтены '+' и '.join(x for x in (chamfers and 'фаски: '+str(chamfers),fillets and 'скругления: '+str(fillets)) if x)+' (правило записано для тел вращения, здесь по аналогии)')
    if rel['doubt']=='pocket':doubt['grooves']=[False]
    if rel['doubt']=='wide':doubt['grooves']=[True]
    if flat['tie']:notes.append('Есть другая пара плоскостей той же площади')
    steps=sum(rel['steps'])
    if rel['sure']<steps:doubt['steps']=[rel['sure']]
    # the top of a side without a flat surface
    boss=not any(s and not any(g['flat'] and abs((g['z'][0]+g['z'][1])/2-z)<.02 for g in flat['F']) for s,z in zip(rel['steps'],flat['z'][::-1]))
    hull=area/(L*B);bulky=H>.4*B or (hull<.5 and w['form']!='tri')
    f=dict(kind=74,length=round(L,2),width=round(B,2),height=round(H,2),form=w['form'],angles=w['angles'],convex=w['convex'],curves=w['curves'],
           repeat=w['repeat']>=3,holes=kind,grooves=rel['grooves'],steps=steps,flat=boss,sides=rel['hidden']>0,use='plain',
           sides_n=w['n'],chamfers=chamfers,fillets=fillets,round=n,other=other,threads=len({t['ref'] for t in threads if t.get('internal')}))
    if bulky:
        doubt['use']=['other']
        notes.append('Высота больше 0,4 ширины: проверьте, не опорная ли это или корпусная деталь (733, 731)' if H>.4*B else 'Вытянутая сложная форма: проверьте, не рычаг ли это (743)')
    f['src']={k:'check' if k in doubt else 'geometry' for k in ('form','angles','convex','curves','repeat','holes','grooves','steps','flat','sides')}
    f['src']['use']='check' if bulky else 'guess'   # a purpose is not seen in geometry
    f['doubt']=doubt;f['notes']=list(dict.fromkeys(notes))
    return f

def number74(f):
    """The code by the signs. The tree of 741xxx: ОК 012-93, class 74."""
    L,B,H=(float(f[k]) for k in ('length','width','height'))
    if not (0<B<=L<1e6 and 0<H<1e6):raise ValueError('Проверьте L, B и H')
    if f.get('use','plain')!='plain':raise ValueError('Для рычажных, опорных, корпусных, гнутых и других деталей по назначению подкласс 741 не подходит')
    form,ang=f['form'],f['angles'];steps=int(f['steps']);far=L>3*B
    if form not in NAMES74 or ang not in ('right','oblique','mixed') or steps not in (0,1,2) or f['holes'] not in ('no','round','other','both') or f['curves'] not in ('out','in','both'):
        raise ValueError('Проверьте признаки')
    hole=dict(no=1,round=4,other=6,both=8)[f['holes']];straight=form in ('tri','quad','poly')
    if steps:
        base='7415' if steps==1 else '7416';open_=f['holes']!='no'
        if not f['flat']:return base+('8' if f['grooves'] else '7')+str((1 if straight else 4)+open_)
        return base+str((1+far if straight else 3)+3*bool(f['grooves']))+str((4 if f['sides'] else 1)+open_)
    if f['grooves']:
        g=1 if form=='tri' else (2 if ang=='right' else 3) if form=='quad' else (5 if f['convex'] else 6) if form=='poly' else 7
        return '7414'+str(g)+str(hole)
    if form=='tri':return '74111'+str(hole)
    if form=='quad':return '7411'+str(4 if ang=='oblique' else (2 if ang=='right' else 5)+far)+str(hole)
    if form=='poly':
        if f['convex']:return '7412'+str(1+far)+str(hole)
        if f['repeat']:return '74129'+('1' if hole==1 else '4')
        return '7412'+str(5 if ang=='oblique' else (3 if ang=='right' else 6)+far)+str(hole)
    if form=='curve':return '7413'+('1' if f['convex'] else '2')+str(hole)
    if f['convex']:return '7413'+str(3+far)+str(hole)
    if f['repeat']:
        if hole>4:raise ValueError('Для некруглых отверстий при повторяющемся контуре вида в 74139 нет')
        return '74139'+str(hole)
    return '7413'+str(dict(out=5,**{'in':6},both=7)[f['curves']])+str(hole)

def variants74(f):
    """{code: its values of the doubtful signs} for all combinations. A doubt that does not change the code is no doubt."""
    import itertools
    doubt=f.get('doubt') or {}
    keys=[k for k in doubt if k!='use'][:6];codes={}
    for vals in itertools.product(*[[f[k]]+list(doubt[k]) for k in keys]):
        signs=dict(zip(keys,vals))
        try:c=number74(dict(f,**signs))
        except ValueError:continue
        codes.setdefault(c,signs)
    return codes

SAY74=dict(form=dict(quad='контур четырёхугольный',tri='контур треугольный',poly='контур пяти- и более угольный',curve='контур криволинейный',comb='контур комбинированный'),
    angles=dict(right='углы прямые',oblique='углы непрямые',mixed='углы прямые и непрямые'),
    convex={True:'в плане выпуклый',False:'в плане вогнутый'},
    curves={'out':'криволинейные элементы выпуклые','in':'криволинейные элементы вогнутые','both':'криволинейные элементы выпуклые и вогнутые'},
    repeat={True:'элементы контура повторяются',False:'элементы контура не повторяются'},
    grooves={True:'пазы на основных плоскостях есть',False:'пазов на основных плоскостях нет'},
    steps={0:'плоскости гладкие',1:'плоскости ступенчатые с одной стороны',2:'плоскости ступенчатые с двух сторон'})

def why74(f,code):
    """[[step, what has chosen it]] for the code of number74: the same order of the questions."""
    L,B,H=(float(f[k]) for k in ('length','width','height'))
    say=lambda *keys:', '.join(SAY74[k][int(f[k]) if k=='steps' else f[k]] for k in keys)
    ratio=', L/B = '+comma71(L/B)+(' — больше 3' if L>3*B else ' — не больше 3')
    top='не тело вращения, плоская'+(' (высота '+comma71(H)+' меньше ширины '+comma71(B)+')' if H<B else '')+', основные плоскости параллельны'
    # The counts are of the model; a sign changed by hand has none.
    counted=(f.get('src') or {}).get('holes')!='user';n=[(int(f.get(k) or 0)) if counted else 0 for k in ('round','other')]
    if f['holes']=='no':hole=seen='отверстий нет'
    else:
        seen='отверстия есть'+(': '+str(sum(n)) if sum(n) else '')
        hole='отверстия '+(dict(round='круглые',other='некруглые',both='круглые и некруглые')[f['holes']])
        if f['holes']=='both' and all(n):hole=f'отверстия круглые: {n[0]}, некруглые: {n[1]}'
        elif sum(n):hole+=': '+str(sum(n))
    form,steps=f['form'],int(f['steps']);straight='контур прямолинейный' if form in ('tri','quad','poly') else SAY74['form'][form]
    if steps:
        four=say('steps')
        if f['flat']:five='выступы плоские, '+say('grooves')+', '+straight+(ratio if form in ('tri','quad','poly') else '');six='пазы на гранях есть, '+seen if f['sides'] else 'пазов на гранях нет, '+seen
        else:five='выступы неплоские, '+say('grooves');six=straight+', '+seen
    else:
        six=hole
        if f['grooves']:
            four=say('steps','grooves');five=say('form')+(', '+say('angles') if form=='quad' else ', '+say('convex') if form=='poly' else '')
        else:
            four=say('steps','grooves','form')
            if form=='tri':five='контур треугольный'
            elif form=='quad' or form=='poly' and not f['convex'] and not f['repeat']:
                five=(say('convex')+', ' if form=='poly' else '')+say('angles')+('' if f['angles']=='oblique' else ratio)
            elif form=='curve':five=say('convex')
            elif f['convex']:five=say('convex')+ratio
            else:five=say('convex','repeat') if f['repeat'] or form=='poly' else say('convex','curves')
    return [['741',top],[code[:4],four],[code[:5],five],[code,six]]

def why_item74(f,signs):
    """One code: its way. Several: the common way and the sign that parts them."""
    import os
    codes=list(signs)
    if len(codes)==1:return why74(dict(f,**signs[codes[0]]),codes[0])
    same=os.path.commonprefix(codes);keys=[k for k in signs[codes[0]] if len({str(signs[c][k]) for c in codes})>1]
    return [r for r in why74(dict(f,**signs[codes[0]]),codes[0]) if same.startswith(r[0])]+[[c,'если '+', '.join(SAY74[k][signs[c][k]] for k in keys)] for c in codes]

def eskd_item74(features):
    """One code only when nothing is doubtful, else the variants and the known digits: 7413__."""
    import os
    for k in ('form','angles','convex','curves','holes','grooves','steps','flat','sides'):
        if k not in features:raise ValueError('Проверьте признаки')
    signs=variants74(features);codes=list(signs)
    if not codes:number74(features);raise ValueError('Проверьте признаки')
    if features.get('use','plain')!='plain':number74(features)
    sure=len(codes)==1 and 'use' not in (features.get('doubt') or {})
    same=os.path.commonprefix(codes)
    return dict(features=features,code=codes[0] if sure else '',mask=same.ljust(6,'_'),
                why=why_item74(features,signs),variants=[dict(code=c,signs=signs[c]) for c in codes])
