"""Свои рисунки групп классификатора ЕСКД: детали заданы размерами, изометрия, видны только видимые линии.

Группы 7411–7416 и 7451–7456 нарисованы здесь, остальные — объёмными деталями в class_parts_71…76.py (класс class_solids.py).
python class_pictures.py — пересобрать src/ui/js/05-class-pics.js, около двух минут, нужен numpy. Новая группа — ещё одна функция gNNNN; цвета в 06-edits-home.css (.draw74).
"""
import re,math
from pathlib import Path
C,H=math.cos(math.pi/6),.5
def iso(p):x,y,z=p;return ((x-y)*C,(x+y)*H-z)
def arc(cx,cy,r,a,b,n=24,ry=None):
    return [(cx+r*math.cos(math.radians(a+(b-a)*i/n)),cy+(ry or r)*math.sin(math.radians(a+(b-a)*i/n))) for i in range(n+1)]
class Pic:
    def __init__(s):s.out=[];s.pts=[];s.clips=0
    def path(s,ps,close=True):
        q=[iso(p) for p in ps];s.pts+=q
        return 'M'+'L'.join(' '.join(('%.2f'%v).rstrip('0').rstrip('.') for v in a) for a in q)+('Z' if close else '')
    def fill(s,ps,cls):s.out.append('<path class="%s" d="%s"/>'%(cls,s.path(ps)))
    def line(s,ps,cls='l'):s.out.append('<path class="%s" d="%s"/>'%(cls,s.path(ps,False)))
    def prism(s,prof,axis,a,b,at=(0,0,0),mark=(),cap='f1'):
        """prof: the outline in the two other axes, a..b along the axis; the end b is towards the viewer. mark: numbers of the sides of the shown feature."""
        put={'z':lambda u,v,w:(u,v,w),'y':lambda u,v,w:(u,w,v),'x':lambda u,v,w:(w,u,v)}[axis]
        P=lambda q,w:tuple(i+j for i,j in zip(put(q[0],q[1],w),at))
        prof=[q for i,q in enumerate(prof) if math.dist(q,prof[i-1])>1e-6]
        if sum(p[0]*q[1]-q[0]*p[1] for p,q in zip(prof,prof[1:]+prof[:1]))<0:prof=prof[::-1]
        n=len(prof);seen=[];sharp=[]
        for i in range(n):
            p,q,o=prof[i],prof[(i+1)%n],prof[i-1]
            nu,nv=q[1]-p[1],p[0]-q[0];nx,ny,nz=put(nu,nv,0);seen.append(nx+ny+nz>1e-9)
            t=math.atan2(q[1]-p[1],q[0]-p[0])-math.atan2(p[1]-o[1],p[0]-o[0]);sharp.append(abs((t+math.pi)%(2*math.pi)-math.pi)>math.radians(20))
        quads=[]
        for i in range(n):
            if not seen[i]:continue
            p,q=prof[i],prof[(i+1)%n];nx,ny,nz=put(q[1]-p[1],p[0]-q[0],0);size=math.hypot(nx,ny,nz)
            shade='f1' if nz/size>.9 else 'f2' if nx>=ny else 'f3'
            if axis=='z' and not (sharp[i] and sharp[(i+1)%n]):shade='f3'   # a round wall has one shade
            quads.append((sum(P(p,b))+sum(P(q,b)),i,p,q,shade))
        quads.sort();late={}
        def wait(nth,pts):
            near=[k for k,x in enumerate(quads) if min(math.dist(u,v) for u in x[2:4] for v in pts)<2.5]
            late.setdefault(max([nth]+near),[]).append(pts)
        for nth,(_,i,p,q,shade) in enumerate(quads):
            j=(i+1)%n;wait(nth,(p,q))
            if sharp[i] or not seen[i-1]:wait(nth,(p,))
            if sharp[j] or not seen[j]:wait(nth,(q,))
        for nth,(_,i,p,q,shade) in enumerate(quads):
            mk=any(math.dist(p,m[0])<1e-6 and math.dist(q,m[1])<1e-6 or math.dist(p,m[1])<1e-6 and math.dist(q,m[0])<1e-6 for m in mark)
            s.fill([P(p,a),P(q,a),P(q,b),P(p,b)],('m' if mk else shade)+' j')
            for pts in late.get(nth,()):s.line([P(pts[0],a),P(pts[-1],a if len(pts)>1 else b)])
        s.fill([P(q,b) for q in prof],cap);s.line([P(q,b) for q in prof+prof[:1]])
    def hole(s,prof,z,deep,through=True,mark=False,up=False):
        """An opening in a horizontal face, with up in the face y = z: its walls and the far edge are seen only inside of it."""
        s.clips+=1;c='c%s'%s.clips;put=(lambda u,v,w:(u,w,v)) if up else (lambda u,v,w:(u,v,w));top=[put(u,v,z) for u,v in prof];low=[put(u,v,z-deep) for u,v in prof]
        s.out.append('<clipPath id="@%s"><path d="%s"/></clipPath>'%(c,s.path(top)))
        s.fill(top,'m' if mark else 'f3')
        s.out.append('<g clip-path="url(#@%s)">'%c);s.fill(low,'bg' if through else 'f1');s.line(low+low[:1])
        if len(prof)<9:
            for a,b in zip(top,low):s.line([a,b])
        s.out.append('</g>');s.line(top+top[:1])
    def drill(s,x,y,z,r,deep,over=3.5):
        s.hole(arc(x,y,r,0,360,48)[:-1],z,deep)
        for a,b in (((x-r-over,y),(x+r+over,y)),((x,y-r-over),(x,y+r+over))):s.line([(*a,z),(*b,z)],'ax')
    def svg(s,name):
        """Every picture is one size, 180 x 120, so the lines and the numbers are alike; --k undoes the scale of the part."""
        W,H,pad,foot=180,120,6,16
        xs,ys=zip(*s.pts);k=max((max(xs)-min(xs))/(W-2*pad),(max(ys)-min(ys))/(H-pad-foot))
        x=(max(xs)+min(xs))/2-W*k/2;y=(max(ys)+min(ys))/2-(pad+(H-pad-foot)/2)*k
        out=re.sub(r'(<path class="([^"]+)" d="[^"]+)"/>(?=<path class="\2")',r'\1"/>',''.join(s.out))
        while True:   # neighbours of one kind become one path
            less=re.sub(r'<path class="([^"]+)" d="([^"]+)"/><path class="\1" d="([^"]+)"/>',r'<path class="\1" d="\2\3"/>',out)
            if less==out:break
            out=less
        return '<svg class="draw74" xmlns="http://www.w3.org/2000/svg" viewBox="%.1f %.1f %.1f %.1f" style="--k:%.3f" role="img" aria-label="Рисунок группы %s">'%(x,y,W*k,H*k,k,name)+out.replace('@','d'+name)+'<text x="%.1f" y="%.1f">%s00</text></svg>'%(x+(W-pad)*k,y+(H-5)*k,name)
def rect(x,y,a,b):return [(x,y),(x+a,y),(x+a,y+b),(x,y+b)]
def g7411():
    p=Pic();p.prism(rect(0,0,84,64),'z',0,14)
    for x in (14,70):
        for y in (13,51):p.drill(x,y,14,5,14)
    return p
def g7412():
    p=Pic();c=14;p.prism([(c,0),(96-c,0),(96,c),(96,44-c),(96-c,44),(c,44),(0,44-c),(0,c)],'z',0,18)
    for x in (18,78):p.drill(x,22,18,6,18)
    return p
def g7413():
    p=Pic();h=10
    # a curved outline: two long arcs, the ends are rounded and tangent to them; 104 x 52
    r,e,d=12,40,1404/28;B=d+26;f=math.degrees(math.atan2(e,d));c=52
    lens=arc(c,d,B,-90-f,-90+f,36)+arc(c+e,0,r,-90+f,90-f,16)+arc(c,-d,B,90-f,90+f,36)+arc(c-e,0,r,90+f,270-f,16)
    p.prism([(v,u) for u,v in lens],'z',0,h);p.drill(0,c,h,11,h)
    for y in (c-e,c+e):p.drill(0,y,h,4.5,h,3)
    # a combined one: a straight bar with a round tongue at its side
    bar=[(0,0),(22,0),(22,62),(0,62),(0,44)]+arc(-9,31,13,90,270,24)+[(0,18)]
    p.prism(bar,'z',0,h,at=(58,-58,0));return p
def g7414():
    p=Pic();e=96;f=66;h=16;prof=[(0,0),(e,0),(e,h),(84,h),(84,h-7),(68,h-7),(68,h),(0,h)]
    p.prism(prof,'y',0,f,mark=[((84,h),(84,h-7)),((84,h-7),(68,h-7)),((68,h-7),(68,h))])
    p.hole(rect(30,20,24,26),h,h,mark=True);p.drill(14,33,h,5,h,3);return p
def g7415():
    p=Pic();h=10;t=22;q=[(0,0),(92,0),(92,t),(74,t),(74,h),(36,h),(36,t),(18,t),(18,h),(0,h)]
    p.prism(q,'y',0,72,mark=[((92,t),(74,t)),((36,t),(18,t))]);return p
def bend(angle,long,s=5,ri=5):
    """A strip bent once: the flat leg lies along +u, the other one goes up at the angle to it."""
    ro=ri+s;a=180-angle;base=[(long,0),(long,s)]
    inner=arc(0,ro,ri,270,270-a,18);outer=arc(0,ro,ro,270-a,270,18)
    e=math.radians(270-a);u=(math.sin(e),-math.cos(e))   # along the second leg, away from the bend
    if u[1]<0:u=(-u[0],-u[1])
    L=long*.92;i,o=inner[-1],outer[0]
    return base+inner+[(i[0]+u[0]*L,i[1]+u[1]*L),(o[0]+u[0]*L,o[1]+u[1]*L)]+outer
def g7452():
    p=Pic()
    for an,at,w in ((90,(0,0,0),44),(50,(62,-62,0),44)):
        q=bend(an,46);p.prism(q,'y',0,w,at=at)
        # the only axis of the bend
        c=(0,10);p.line([(at[0]+c[0],at[1]+w+16,at[2]+c[1]),(at[0]+c[0],at[1]+w,at[2]+c[1])],'mx')
    return p
def strip(corners,s=5,ri=5,n=12):
    """A strip bent at the corners of its middle line: the outline of its end and the centres of the bends."""
    r=ri+s/2;mid=[];centres=[]   # the points of the middle line with the direction there
    for i,(x,y) in enumerate(corners):
        if i in (0,len(corners)-1):
            a,b=(corners[0],corners[1]) if i==0 else (corners[-2],corners[-1]);d=math.dist(a,b)
            mid.append((x,y,(b[0]-a[0])/d,(b[1]-a[1])/d));continue
        a,b=corners[i-1],corners[i+1];da,db=math.dist(a,(x,y)),math.dist(b,(x,y))
        u=((x-a[0])/da,(y-a[1])/da);v=((b[0]-x)/db,(b[1]-y)/db);side=1 if u[0]*v[1]-u[1]*v[0]>0 else -1
        turn=math.acos(max(-1,min(1,u[0]*v[0]+u[1]*v[1])));k=r*math.tan(turn/2)
        sx,sy=x-u[0]*k,y-u[1]*k;cx,cy=sx-u[1]*r*side,sy+u[0]*r*side;centres.append((cx,cy))
        for j in range(n+1):
            g=turn*j/n*side;w=(sx-cx,sy-cy);c,z=math.cos(g),math.sin(g)
            mid.append((cx+w[0]*c-w[1]*z,cy+w[0]*z+w[1]*c,u[0]*c-u[1]*z,u[0]*z+u[1]*c))
    h=s/2
    return [(x-v*h,y+u*h) for x,y,u,v in mid]+[(x+v*h,y-u*h) for x,y,u,v in mid[::-1]],centres
def axes(p,centres,w,at=(0,0,0),out=14):
    for x,z in centres:p.line([(at[0]+x,at[1]+w+out,at[2]+z),(at[0]+x,at[1]+w,at[2]+z)],'mx')
def g7416():
    p=Pic();h=18;q=[(0,0),(66,0),(66,7),(96,7),(96,h),(36,h),(36,32),(0,32)]
    p.prism(q,'y',0,62,mark=[((36,32),(0,32)),((66,0),(66,7))])
    for y in (15,47):p.drill(72,y,h,5,11)
    return p
def g7451():
    p=Pic();t=4;p.prism(rect(0,0,124,88),'z',0,t)
    def rib(x,y,a,b,h=6,i=9,j=4):   # a stiffening rib pressed out of the sheet, sloping at the ends
        A,B,C_,E=[(u,v,t) for u,v in rect(x,y,a,b)];a1,b1,c1,e1=[(u,v,t+h) for u,v in rect(x+i,y+j,a-2*i,b-2*j)]
        for f in ((A,E,e1,a1),(a1,b1,c1,e1),(B,C_,c1,b1),(C_,E,e1,c1)):p.fill(f,'m');p.line(f+f[:1])
    def tab(x,y,a,b,h):   # a tongue cut on three sides and bent up at the fourth
        p.hole(rect(x,y,a,b),t,t);box=[(y,t),(y+t,t),(y+t,h),(y,h)]
        p.prism(box,'x',x,x+a,mark=list(zip(box,box[1:]+box[:1])),cap='m')
    def scoop(x,y,r):   # a louvre: a quarter of a ball pressed out, open to the front
        q=[iso((x+r*math.cos(a)*math.cos(b),y-r*math.sin(b),t+r*math.sin(a)*math.cos(b))) for a in (math.pi*i/24 for i in range(25)) for b in (math.pi/2*k/12 for k in range(13))]
        q=sorted(set(q));half=[]
        for run in (q,q[::-1]):   # the outline of a convex body
            h=[]
            for c in run:
                while len(h)>1 and (h[-1][0]-h[-2][0])*(c[1]-h[-2][1])-(h[-1][1]-h[-2][1])*(c[0]-h[-2][0])<=0:h.pop()
                h.append(c)
            half+=h[:-1]
        out=[(v+u/C/2,v-u/C/2,0) for u,v in half]
        p.fill(out,'m');p.line(out+out[:1]);face=[(u,y,v) for u,v in arc(x,t,r,0,180,24)];p.fill(face,'f3');p.line(face+face[:1])
    rib(14,8,96,16);p.drill(17,44,t,5,t);tab(36,35,24,20,18);scoop(80,50,11);p.drill(107,44,t,5,t);rib(14,64,96,16)
    return p
def g7453():
    p=Pic()
    q,c=strip([(0,34),(0,0),(52,0),(52,34)]);p.prism(q,'y',0,40);axes(p,c,40)
    at=(76,-50,20);q,c=strip([(0,28),(0,0),(36,0),(36,-28)]);p.prism(q,'y',0,40,at=at);axes(p,c,40,at)
    return p
def g7454():
    p=Pic();q,c=strip([(0,0),(26,0),(26,34),(72,34),(72,0),(104,0)]);p.prism(q,'y',0,40)
    p.hole(rect(84,13,14,14),2.5,5);axes(p,c,40);return p
def g7455():
    p=Pic();s=5;h=s/2;r=15;L=134;W=40;g=6;a,b=34,68
    mid=[(r+r*math.cos(w),r+r*math.sin(w),w,-1) for w in (math.radians(70+200*i/28) for i in range(29))]+[(L-r+r*math.cos(w),r+r*math.sin(w),w,1) for w in (math.radians(270+200*i/28) for i in range(29))]
    side=lambda k:[(x+k*h*math.cos(w),z+k*h*math.sin(w)) for x,z,w,_ in mid]
    q,c=strip([(-4,40),(-4,0),(g,0)]);p.prism(q,'x',a,b,cap='f2')   # the tongue bent up at the long side
    p.hole(arc((a+b)/2,24,6,0,360,48)[:-1],h-4,s,up=True)
    for m in (((a+b)/2-9.5,24,(a+b)/2+9.5,24),((a+b)/2,14.5,(a+b)/2,33.5)):p.line([(m[0],h-4,m[1]),(m[2],h-4,m[3])],'ax')
    p.prism(side(1)+side(-1)[::-1],'y',g,W)                          # the strip with both ends rolled
    p.fill([(a+.9,g-1.2,h),(b-.9,g-1.2,h),(b-.9,g+1.2,h),(a+.9,g+1.2,h)],'f1')
    for x in (a,b):p.line([(x,g-1.5,h),(x,g,h)])
    axes(p,[(r,r),(L-r,r)],W);x,z=c[0];p.line([(b+14,x,z),(b,x,z)],'mx');return p
def g7456():
    """The strip goes along an arc: every section is the same angle moved sideways, the far edge of the base is straight."""
    p=Pic();W=64;L=88;R=46;n=28;q,c=strip([(0,34),(0,0),(L,0)])
    X=lambda y:math.sqrt(R*R-(y-W/2)**2)-math.sqrt(R*R-W*W/4)
    S=lambda i,y:(q[i][0]+(0 if q[i][0]>L-1 else X(y)),y,q[i][1])
    ys=[W*k/n for k in range(n+1)];m=len(q);seen=[];cells=[]
    for i in range(m):
        j=(i+1)%m;nx,nz=q[j][1]-q[i][1],q[i][0]-q[j][0]
        if sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(q,q[1:]+q[:1]))<0:nx,nz=-nx,-nz
        seen.append(nx+nz>1e-9)
        if seen[i]:
            shade='f1' if nz/math.hypot(nx,nz)>.9 else 'f2'
            for a,b in zip(ys,ys[1:]):cells.append((sum(S(i,a))+sum(S(j,b)),[S(i,a),S(j,a),S(j,b),S(i,b)],shade))
    for _,f,shade in sorted(cells,key=lambda x:x[0]):p.fill(f,shade+' j')
    for i in range(m):
        if not seen[i]:continue
        j=(i+1)%m;p.line([S(i,0),S(j,0)])
        for k,other in ((i,i-1),(j,j)):
            o,b,e=q[k-1],q[k],q[(k+1)%m];t=abs(math.remainder(math.atan2(e[1]-b[1],e[0]-b[0])-math.atan2(b[1]-o[1],b[0]-o[0]),2*math.pi))
            if t>.35 or not seen[other]:p.line([S(k,y) for y in ys])
    p.fill([S(i,W) for i in range(m)],'f1');p.line([S(i%m,W) for i in range(m+1)])
    x,z=c[0];r=5*math.sqrt(.5);d=(X(W)-X(W-.1))/.1   # the axis lies in the bend and shows its curve
    p.line([(x-r+X(W)+14*d,W+14,z-r)]+[(x-r+X(y),y,z-r) for y in ys[::-1]],'mx');return p
PARTS=['class_parts_%d.py'%k for k in range(71,77)]
def mark():
    """The mark of the sources: a test sees by it that the file of the pictures is behind them. The end of a line does not count."""
    import hashlib
    here=Path(__file__).parent;return hashlib.sha256(b''.join((here/n).read_bytes().replace(b'\r\n',b'\n') for n in ['class_pictures.py','class_solids.py']+PARTS)).hexdigest()[:16]
def draw(code):
    if 'g'+code in globals():return code,globals()['g'+code]().svg(code)
    import importlib,class_solids   # numpy is needed only here
    return code,class_solids.svg(getattr(importlib.import_module('class_parts_'+code[:2]),'g'+code)(),code)
def groups():
    here=Path(__file__).parent;own=[k[1:] for k in globals() if re.fullmatch(r'g\d{4}',k)]
    return sorted(own+[c for n in PARTS for c in re.findall(r'^def g(\d{4})\(',(here/n).read_text('utf8'),re.M)])
def script(made):
    import base64,json,zlib
    pack=base64.b64encode(zlib.compress(json.dumps(made,ensure_ascii=False,separators=(',',':')).encode('utf8'),9)).decode()
    return '// Own pictures of the groups of the classifier. Made by class_pictures.py, not to be edited by hand. '+mark()+"\nconst ownGroups74='"+' '.join(made)+"'.split(' '),packPics74='"+pack+"'\n"
if __name__=='__main__':
    from concurrent.futures import ProcessPoolExecutor
    todo=groups();assert len(set(todo))==len(todo)
    with ProcessPoolExecutor(14) as pool:made=dict(pool.map(draw,todo))
    out=script(made);(Path(__file__).parent/'src/ui/js/05-class-pics.js').write_bytes(out.encode('utf8'));print(len(made),'pictures,',len(out)//1024,'KB')
