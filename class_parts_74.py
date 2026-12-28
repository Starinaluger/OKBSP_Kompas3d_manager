"""Детали для рисунков классификатора ЕСКД, подклассы 742, 743, 744, 746, 747. Группы 7411–7416 и 7451–7456 — в class_pictures.py."""
from class_solids import *
def g7421():
    a=ext([(0,0),(78,0),(78,30),(0,12)],'y',0,34);q=[(0,0),(64,0),(64,20)]
    for i in range(5):x=64-i*12.8;h=20-i*1.6;q+=[(x-5,h),(x-5,h-5),(x-9,h-5),(x-9,h-1.2)]
    b=ext(q+[(0,12)],'y',0,30)-ext([(0,-1),(5,-1),(5,8),(0,8)],'x',-9,99)-ext([(25,-1),(31,-1),(31,8),(25,8)],'x',-9,99)
    return Pic(a+b.move(x=46,y=-54,z=22))
def g7422():
    a=ext([(0,0),(14,0),(22,12),(30,0),(44,0),(44,26),(0,26)],'x',0,84);b=ext([(12,0),(32,0),(32,6),(44,6),(44,14),(30,28),(14,28),(0,14),(0,6),(12,6)],'x',0,84)
    return Pic(a+b.move(x=20,y=62,z=-16))
def g7423():
    b=ext([(0,0),(112,0),(120,24),(0,24)],'y',0,24)-ext([(-9,-9),(3,-9),(-9,3)],'z',-9,99);b=b-box(94,-9,17,60,50,20)-cyl(3.5,0,99,at=(104,12,0));return Pic(b,cross(104,12,17,3.5))
def lever(a,ra,b,rb,z0,z1,ha,hb,ia,ib):
    d=1.4;s=ext(hull((a[0],a[1],ra*.62),(b[0],b[1],rb*.62)),'z',z0,z1)+cyl(ra,z0-ha,z1+ha,at=(*a,0),c=.8)+cyl(rb,z0-hb,z1+hb,at=(*b,0),c=.8);return s-cyl(ia,-99,99,at=(*a,0))-cyl(ib,-99,99,at=(*b,0))
def g7431():
    b=lever((0,0),21,(88,0),13,0,9,6,3,11,6);return Pic(b,cross(0,0,15,11)+cross(88,0,12,6))
def star(n,L,R,r,z=lambda i:0,start=0,H=8):
    b=cyl(R,-8,H+8+max(z(i) for i in range(n)),c=1);l=[]
    for i in range(n):
        a=math.radians(start+360*i/n);x,y=L*math.cos(a),L*math.sin(a);k=z(i);b=b+ext(hull((0,0,R*.6),(x,y,r*.62)),'z',k,k+H)+cyl(r,k-4,k+H+4,at=(x,y,0),c=.8);l.append((x,y,k+H+4))
    for x,y,_ in l:b=b-cyl(r*.5,-99,99,at=(x,y,0))
    return b,l
def g7432():
    b,l=star(3,58,18,11,start=15);return Pic(b-cyl(9,-99,99),cross(0,0,16,9)+[c for x,y,z in l for c in cross(x,y,z,5.5)])
def g7433():
    b,l=star(3,62,14,11,z=lambda i:(0,24,48)[i],start=30);return Pic(b-cyl(7,-99,199),cross(0,0,64,7)+[c for x,y,z in l for c in cross(x,y,z,5.5)])
def g7434():
    b=cyl(15,0,18,c=1)+ext([(0,-8),(86,-13),(86,13),(0,8)],'z',2,16)-ext([(20,-4),(74,-7),(74,7),(20,4)],'z',12,40)-ext([(20,-4),(74,-7),(74,7),(20,4)],'z',-9,6)
    b+=cyl(31,0,18,at=(108,0,0))+box(92,-40,2,16,80,14);b=b-cyl(19,-9,99,at=(108,0,0))-box(108,-99,-9,200,198,99)-cyl(9,-9,99)-many(*[cyl(3,0,200,'x',(0,y,9)) for y in (-35,35)])
    return Pic(b,cross(0,0,18,9)+[axis((108,0,-6),(108,0,34))])
def g7436():
    f=lambda s:Tube([(0,0,0)]+[(s*(24-24*math.cos(math.radians(a))),0,-14-24*math.sin(math.radians(a))) for a in range(0,196,12)],8,False)+ball(8,(s*47.3,0,-7.6))
    b=cyl(9,-6,34)+cyl(7,34,40)+thread(9,40,62,4,1.6)+f(1)+f(-1);return Pic(b.turn('z',-12),[axis((0,0,62),(0,0,76))])
def foil(L,h,t):
    """The section of a blade: a crescent with rounded edges."""
    o=[(L*(i/16-.5),h*4*(i/16)*(1-i/16)) for i in range(17)];th=[t*(math.sin(math.pi*min(1,(i/16)**.6))**.8) for i in range(17)]
    return [(x,y-.6) for x,y in o]+[(x,y+max(1.2,k)) for (x,y),k in zip(o[::-1],th[::-1])]
def tee(y0,h):return ext([(-7,0),(-7,-h+10),(-14,-h+10),(-14,-h),(14,-h),(14,-h+10),(7,-h+10),(7,0)],'x',-26,26)
def g7441():
    b=ext([(y,x) for x,y in foil(46,13,9)],'z',8,96).turn('z',90)+box(-26,-16,0,52,32,8)+tee(0,26);return Pic(b)
def g7442():
    b=ext([(y,x) for x,y in foil(60,20,11)],'z',0,92).turn('z',90);return Pic(b.turn('z',20))
def twisted(L,h,t,H,deg,k):return Taper(Twist(ext([(x,y-h*.7) for x,y in foil(L,h,t)],'z',0,H),deg,L*.55),H/k,1-k-.02)
def g7443():
    b=twisted(50,13,9,100,-.42,.45)+box(-28,-17,-8,56,34,8);q=[(-12,-8),(-12,-12),(-7,-15),(-10,-19),(-5,-22),(-7,-26),(-3,-30),(3,-30),(7,-26),(5,-22),(10,-19),(7,-15),(12,-12),(12,-8)]
    return Pic(b+ext(q,'x',-28,28))
def g7444():return Pic(twisted(64,20,11,104,-.5,.42))
def g7461():return Pic(ext(rounded([(0,0),(46,0),(46,7),(7,7),(7,46),(0,46)],[0,0,5,6,5,0]),'x',0,110))
def g7462():return Pic(ext(rounded([(0,0),(56,0),(56,38),(49,38),(49,8),(7,8),(7,38),(0,38)],[0,0,0,5,6,6,5,0]),'x',0,110))
def g7463():
    a=ext(rounded([(0,0),(34,0),(34,6),(20,8),(20,36),(34,38),(34,44),(0,44),(0,38),(14,36),(14,8),(0,6)],[0,0,2,4,4,2,0,0,2,4,4,2]),'x',0,90)
    b=ext(rounded([(0,0),(46,0),(46,4),(27,10),(27,34),(34,38),(34,50),(12,50),(12,38),(19,34),(19,10),(0,4)],[0,0,2,6,5,2,5,5,2,5,6,2]),'x',0,90);return Pic(a+b.move(x=22,y=60,z=-12))
def g7464():
    q=[(0,0),(60,0),(60,9)]+arc(45,15,7,0,-180,10)+[(38,24),(30,24),(30,12),(22,12),(22,24),(12,32),(0,32)];return Pic(ext(q,'x',0,96))
def g7465():
    t=3.4;q=[(0,0),(12,0),(22,20),(36,20),(46,0),(60,0),(70,20),(84,20),(94,0),(106,0)];n=len(q);up=[]
    for i,(x,z) in enumerate(q):
        a=q[max(0,i-1)];b=q[min(n-1,i+1)];u=np.array([x-a[0],z-a[1]],float);v=np.array([b[0]-x,b[1]-z],float);u=u/np.linalg.norm(u) if u.any() else v/np.linalg.norm(v);v=v/np.linalg.norm(v) if v.any() else u
        m=np.array([-u[1]-v[1],u[0]+v[0]]);m/=np.linalg.norm(m);up.append((x+m[0]*t/(m@np.array([-u[1],u[0]])),z+m[1]*t/(m@np.array([-u[1],u[0]]))))
    return Pic(ext(q+up[::-1],'x',0,96))
def g7466():
    a=ext(ngon(6,18,0),'x',0,84);b=ext(rect(-15,-15,30,30,3),'x',0,84)-ext(rect(-10,-10,20,20,1.5),'x',-9,99)
    c=ext(arc(0,0,16,60,300,24)+[(30,0)],'x',0,84)-cyl(8,-9,99,'x');return Pic(a.move(y=-44,z=8)+b.move(y=0)+c.move(y=46,z=-4))
def g7467():
    a=pipe(bendline([(0,0,0),(34,0,0),(34,34,0),(70,34,0)],14),6);b=pipe(bendline([(0,0,0),(60,0,0),(60,0,30),(28,0,30)],14),6)+(cyl(11,-3.5,3.5,at=(-10,0,0))-cyl(5,-9,9,at=(-10,0,0)))
    return Pic(a.move(y=44,z=-10)+b)
def g7471():
    b=pipe(bendline([(0,0,56),(0,0,-16),(50,0,-16),(50,0,34),(96,0,34)],20),10,7);return Pic(b)
def g7473():
    b=pipe(bendline([(0,0,30),(38,0,30),(38,0,-8),(88,0,-8),(88,-56,-8)],13),7,4.6);return Pic(b)
def g7474():
    q=[(0,0,0)]
    for i in range(3):x=i*38;q+=[(x+12,0,0),(x+12,0,30),(x+31,0,30),(x+31,0,0)]
    b=pipe(bendline(q+[(128,0,0),(128,44,0)],7,6),4.6,3);return Pic(b)
def g7476():
    b=pipe(bendline([(0,0,0),(44,0,0),(44,0,44),(44,-56,44),(90,-56,4)],13),7,4.6);return Pic(b)
def g7477():
    z=[(0,0,0)]
    for i in range(4):y=i*22;z+=[(66,y,0),(66,y+11,0),(0,y+11,0),(0,y+22,0)] if i<3 else [(80,y,0)]
    a=pipe(bendline(z,5.4,6),4);k=pipe([(0,0,0),(34,0,0)],9,6.4)+(ext([(30,-8),(46,-16),(66,-16),(66,16),(46,16),(30,8)],'z',-4.5,4.5)-ext([(28,-5),(46,-13),(99,-13),(99,13),(46,13),(28,5)],'z',-2.2,2.2))
    return Pic(a+k.move(x=10,y=100,z=-8))
