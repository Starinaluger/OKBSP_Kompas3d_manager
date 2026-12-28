"""Детали для рисунков классификатора ЕСКД, класс 75: кулачки, арматура, пружины, ручки, оптика, электротехника, крепёж, платы."""
from class_solids import *
from class_parts_72 import lay,front
X=lambda L,k=14:axis((L,0,0),(L+k,0,0))
Z=lambda h,k=14:axis((0,0,h),(0,0,h+k))
def cam(r0,rise,n=72,a=250):
    """A cam plate: the radius grows evenly by rise over a degrees and comes back by a smooth curve."""
    q=[]
    for i in range(n):
        g=360*i/n;r=r0+rise*(.5-.5*math.cos(math.pi*g/a)) if g<=a else r0+rise*(.5+.5*math.cos(math.pi*(g-a)/(360-a)));q.append((r*math.cos(math.radians(g)),r*math.sin(math.radians(g))))
    return q
def g7511():
    q=[(r*math.cos(math.radians(a)),r*math.sin(math.radians(a))) for a,r in [(i*5,20+26*i/62) for i in range(63)]]+[(24*math.cos(math.radians(a)),24*math.sin(math.radians(a))) for a in (322,335,350)]
    b=ext(q,'z',0,12)+cyl(14,0,20,c=1)-cyl(8,-9,99)-box(-2.5,0,-9,5,11,99);return Pic(lay(b.turn('z',40)),front(20,8))
def g7512():
    e=ext(hull((0,0,17),(-25,0,8)),'z',0,10);b=e.move(z=12)+e.turn('z',110).move(z=36)+cyl(12,0,60,c=1)-cyl(7,-9,99)-box(-2,0,-9,4,9.6,99);return Pic(lay(b),front(60,7))
def g7513():
    g=Tube([(20*math.cos(t),20*math.sin(t),30+13*math.sin(t+.6)) for t in [2*math.pi*i/48 for i in range(49)]],3.6,False);a=cyl(20,0,60,c=1)+cyl(11,-14,74,c=1)-g
    c=cyl(22,0,14,c=1)+(tube(22,12,13,24)&many(*[ext([(0,0),(99,-34),(99,34)],'z',-9,99).turn('z',k*120) for k in range(3)]))-cyl(8,-9,99);return Pic(lay(a)+lay(c).move(x=30,y=62,z=-8),[X(74),axis((54,62,-8),(68,62,-8))])
def g7514():
    b=Tint(Taper(Twist(ext(hull((0,0,20),(-20,0,12)),'z',0,54),1.7,36),190,.6),'f2')+cyl(10,-16,72,c=1);return Pic(lay(b),[X(72)])
def g7515():
    q=arc(0,-86,100,112,68,20)+arc(0,-86,84,68,112,20);b=ext(q,'y',0,34)-ext(rounded(rect(-17,10,34,14),6.9),'z',-9,99);return Pic(b)
def g7516():
    w=lambda x,s:ext(hull((0,s*-8,13),(0,s*16,10)),'x',x,x+8);b=cyl(9,-18,0,'x',c=1)+cyl(9,100,124,'x',c=1)+cyl(9,42,58,'x')
    for x,s in ((0,1),(58,-1)):b=b+w(x,s)+w(x+34,s)+cyl(7.5,x+8,x+34,'x',(0,0,s*16))
    return Pic(b,[X(124),axis((-34,0,0),(-18,0,0))])
def g7517():
    a=(Screw([(7,0),(7,10),(23,11),(23,13),(7,14),(7,24)],24)&cyl(24,0,84))+cyl(7,-16,100,c=1)
    f=cyl(11,0,26,'x',c=1)+box(24,-17,-11,8,34,22)+many(*[ext(hull((32,0,11),(54,0,11)),'y',y,y+8) for y in (-17,9)])-cyl(5.5,-99,99,'y',(54,0,0));return Pic(lay(a)+f.move(x=16,y=62,z=-14),[X(100),axis((70,34,-14),(70,88,-14))])
def g7518():
    n=16;P=38;b=cyl(42,0,9)-circle(n,P,lambda x,y:cyl(6.2,-9,99,at=(x,y,0)));b=b+cyl(17,0,24,c=1);b=(b&Rev([(0,-9),(36,0),(44,2.5),(44,6.5),(36,9),(18,9),(18,30),(0,30)]))-cyl(9,-9,99)-box(-3,0,-9,6,12.4,99)
    return Pic(lay(b),front(24,9))
def g7521():
    o=[(40,0),(40,7),(29,7)]+arc(0,7,29,0,58,10)[1:]+[(15,46),(25,46),(25,53),(0,53)];b=Rev([(0,0)]+o)-Rev([(0,-1)]+[(23,-1),(23,7)]+arc(0,7,23,0,66,10)[1:]+[(9,60),(0,60)])
    f=[(34.5*math.cos(math.radians(a)),34.5*math.sin(math.radians(a))) for a in (-15,105,165,-75,-135)];b-=many(*[cyl(2.6,-9,20,at=(x,y,0)) for x,y in f]);b-=circle(4,20,lambda x,y:cyl(2,40,99,at=(x,y,0)),45);return Pic(quarter(b),[axis((0,0,-6),(0,0,68))])
def g7522():
    l=bendline([(0,0,60),(0,0,0),(60,0,0)],44,14);b=Tube(l,16)+cyl(26,54,60)+cyl(26,54,60,'x')-pipe([(0,0,69)]+l+[(69,0,0)],11)
    p=[(21*math.cos(a),21*math.sin(a)) for a in [math.pi/4+math.pi/2*i for i in range(4)]];b-=many(*[cyl(2,40,99,at=(x,y,0)) for x,y in p])+many(*[cyl(2,40,99,'x',(0,x,y)) for x,y in p]);return Pic(b,[Z(60),X(60)])
def g7523():
    w=ext([(-9,-60),(9,-60),(15,60),(-15,60)],'y',-60,60).turn('z',0);b=(cyl(40,-30,30,'x')&w)+(box(-7,-48,-9,14,96,18))+box(-9,-11,34,18,22,18);b=b-Rev([(0,8.5),(27,8.5),(27,40),(0,40)],'x')-box(-4,-20,44,8,40,4)-box(-2.2,-20,44,4.4,40,20)
    return Pic(b)
def g7524():
    a=Rev([(0,0),(25,0),(25,3),(20,8)]+arc(14,24,10,-60,-180,8)+[(4,86),(3,88),(3,90),(4,92),(4,97),(0,97)]);p=Rev([(0,-16),(7,-16),(7,-4),(11,-4),(11,2),(15,2),(20,46),(20,50),(10,50),(0,50)])+box(-8,-8,48,16,16,18)-cyl(7.5,-50,50,'y',(0,0,24))
    return Pic(a.turn('x',180).move(z=80)+p.move(x=36,y=-36,z=0))
def g7525():
    b=Rev([(0,56),(9,56),(9,70),(27,84),(27,89),(0,89)])+pipe(bendline([(0,0,58),(0,0,-10),(38,0,-10),(38,0,34),(84,0,34)],18.9),9)
    b=Rev([(0,56),(9,56),(9,70),(27,84),(27,89),(0,89)])+pipe(bendline([(0,0,58),(0,0,-10),(38,0,-10),(38,0,34),(84,0,34)],18.9),9)-Rev([(0,50),(6.4,50),(6.4,72),(24,86),(24,99),(0,99)])-pipe(bendline([(0,0,70),(0,0,-10),(38,0,-10),(38,0,34),(94,0,34)],18.9),6.4)
    return Pic(b)
def g7526():
    b=box(0,0,0,112,58,4)+box(0,0,0,112,4,14)+box(0,54,0,112,4,14);return Pic(b-many(*[ext(rounded(rect(8+i*13.2,9+j*23,6,17),2.9),'z',-9,20) for i in range(8) for j in range(2)]))
def g7531():
    b=thread(16,-34,-10,3.4,1.7)+ext(ngon(6,26,0),'z',-9,9)+thread(16,10,36,3.4,1.7)+cyl(13,-12,12);b=(b&Rev([(0,-60),(18,-60),(18,-9),(23,-9),(27,-6),(27,6),(23,9),(18,9),(18,60),(0,60)]))-cyl(9,-99,99);return Pic(lay(b),front(36,9))
def g7532():
    b=cyl(6,-62,-16,'x',c=1.5)+box(-17,-15,-15,34,30,30)+cyl(6,16,62,'x',c=1.5);return Pic(b,[X(62)])
def g7533():
    q=rounded([(-48,-30),(48,-30),(0,54)],14);b=ext(q,'z',0,9)+cyl(19,0,30,c=1.5)-cyl(11,-9,99);h=[(-27,-20),(27,-20),(0,29)];b-=many(*[cyl(3.6,-9,99,at=(x,y,0)) for x,y in h]);t=-45
    c,n=math.cos(math.radians(t)),math.sin(math.radians(t));return Pic(b.turn('z',t),cross(0,0,30,11)+[l for x,y in h for l in cross(x*c-y*n,x*n+y*c,9,3.6)])
def g7534():
    b=Rev([(0,-9),(16,-9),(20,-5),(20,5),(16,9),(0,9)])+cyl(8,9,11)+many(*[(cyl(6.5,14,56,'x',c=1)-box(42,-20,2.4,40,40,20)-cyl(2.6,-20,20,at=(49,0,0))).turn('z',k*60+15) for k in range(6)]);return Pic(b)
def g7535():
    r=26;l=spring_line(r,92,7,22);b=Tube([(x,y,z-6) for x,y,z in spring_line(r,6,1,22)][:-1]+l+[(x,y,z) for x,y,z in spring_line(r,6,1,22,92)][1:],4);return Pic(lay(b),[axis((104,0,0),(120,0,0)),axis((-26,0,0),(-10,0,0))])
def g7536():
    b=Rev([(17,14),(46,0),(46,2.4),(17,16.4)])-many(*[ext(rounded([(10,-3.4),(35,-3.4),(35,3.4),(10,3.4)],[0,3.3,3.3,0]),'z',-9,99).turn('z',k*45+22) for k in range(8)])
    m=[(x,7*math.cos(x/48*2*math.pi)) for x in [i*4-48 for i in range(25)]];w=ext([(x,z) for x,z in m]+[(x,z+2.6) for x,z in m[::-1]],'y',-12,12)-cyl(5,-40,40);return Pic(b+w.move(x=52,y=52,z=-10))
def g7537():
    b=torus(42,5.5,14)+cyl(10,0,20,c=1)+many(*[Tube([(6*math.cos(a),6*math.sin(a),9),(40*math.cos(a),40*math.sin(a),14)],3.6,False) for a in (math.radians(k) for k in (15,135,255))])-ext(rect(-4.5,-4.5,9,9),'z',-9,99)
    b+=cyl(3,14,22,at=(0,42,0))+Rev([(0,20),(4,20),(6.4,32),(4.4,42),(0,46)],'z',(0,42,0));return Pic(b,[Z(20)])
def g7541():
    o=torus(28,5);c=Rev([(22,0),(40,0),(40,22),(37,22),(35,8),(29,8),(20,22),(17,20)]);return Pic(quarter(c)+o.move(x=78,y=-30,z=-2),[Z(22,18)])
def g7542():
    b=cyl(46,0,4)-cyl(3,-9,9);l=[]
    for i in range(31):
        a=math.radians(-15+i*10);k=8 if i%5==0 else 4.5;c,n=math.cos(a),math.sin(a);l.append(((42*c,42*n,4),((42-k)*c,(42-k)*n,4),'l' if i%5==0 else 'hx'))
    return Pic(b,l)
def ln(q,z,cls='hx'):return [((*a,z),(*b,z),cls) for a,b in zip(q,q[1:]+q[:1])]
def g7543():
    a=ext(rounded([(0,0),(74,0),(96,18),(74,36),(0,36)],[4,14,14,14,4]),'z',0,3)-cyl(4,-9,9,at=(82,18,0));q=arc(0,0,58,20,70,20);m=arc(0,0,44,70,20,20);b=ext(q[:-1]+arc(51*math.cos(math.radians(70)),51*math.sin(math.radians(70)),7,70,250,10)+m[1:-1]+arc(51*math.cos(math.radians(20)),51*math.sin(math.radians(20)),7,200,380,10)[1:-1],'z',0,3)
    b=b-many(*[cyl(2.6,-9,9,at=(51*math.cos(math.radians(k)),51*math.sin(math.radians(k)),0)) for k in (20,70)]);return Pic(a+b.move(x=8,y=26),ln(rect(8,7,46,22),3)+[((13,13+i*5,3),(49-i*9,13+i*5,3),'hx') for i in range(3)])
def g7544():
    b=box(0,0,0,110,70,4,3)-box(7,7,3,96,56,9,2)+box(14,13,2,24,18,1.8)+box(44,13,2,52,8,1.8)+box(44,26,2,52,8,1.8)+box(14,40,2,34,14,1.8)+box(54,40,2,42,14,1.8);f=[(3.6,3.6),(3.6,66.4),(106.4,66.4),(106.4,3.6)]
    return Pic(b-many(*[cyl(1.5,-9,9,at=(x,y,0)) for x,y in f]))
def shell(o,t):
    """A thin vessel turned about z: the outside line and the thickness of the wall."""
    n=len(o);u=[]
    for i,(r,z) in enumerate(o):
        a,b=o[max(0,i-1)],o[min(n-1,i+1)];d=math.dist(a,b);u.append((max(0,r-(b[1]-a[1])/d*t),z+(b[0]-a[0])/d*t))
    u[0]=(0,o[0][1]+t);u[-1]=(o[-1][0]-t,o[-1][1]);return Rev(o+u[::-1])
def g7547():
    o=[(0,0),(14,0)]+arc(14,8,8,-90,-50,4)[1:]+arc(0,26,26.5,-28,66,16)+[(9,58),(9,96),(12,99)];return Pic(shell(o,1.8),[axis((0,0,99),(0,0,112))])
def g7548():
    o=[(0,0),(20,0),(25,3)]+arc(6,28,34,-42,50,14)+[(28,56),(32,62)];b=shell(o,2.6);return Pic(quarter(b),[axis((0,0,-6),(0,0,78))])
def g7551():return Pic(ext([(0,0),(104,0),(74,40),(30,40)],'y',0,36))
def g7554():return Pic(box(0,0,0,100,64,9))
def g7555():
    b=cyl(44,0,8);return Pic(lay(b)+lay(cyl(43.9,7,8.4)).mark(),[X(8.4,18)]+cross(8.4,0,0,14,'x'))
def g7557():
    a=cyl(17,0,120,'x',c=1);f=many(*[Tube(bendline([(0,y,z),(80,y,z),(126,y*2.2+16,z*2.2)],50,8),2.6) for y in (-5.6,0,5.6) for z in (-3,3)]);return Pic(a+f.move(y=52,z=-16)+cyl(13,0,34,'x',(0,52,-16)),[X(120)])
def lens(R1,R2,r,t,k1=0,k2=0):
    """The section of a lens turned about z: sags of the two faces, k makes a face not spherical."""
    f=lambda R,k,x:0 if not R else math.copysign(1,R)*x*x/abs(R)/(1+math.sqrt(max(.02,1-(1+k)*x*x/R/R)))
    xs=[r*i/20 for i in range(21)];return [(x,f(R1,k1,x)) for x in xs]+[(x,t-f(R2,k2,x)) for x in xs[::-1]]
def optic(q,h):return Pic(quarter(lay(Rev(q)).turn('y',-90)),[axis((0,0,-14),(0,0,h+16))])
def g7561():return optic(lens(64,64,42,34),34)
def g7562():return Pic(quarter(Rev(lens(46,46,42,46,-1.6,-1.6))),[axis((0,0,46),(0,0,66),'mx'),axis((0,0,46),(50,0,46),'mx')])
def g7563():
    return optic(lens(-60,46,42,14),14)
def g7564():return optic(lens(0,62,42,24),24)
def g7565():
    q=lens(0,-54,42,8);f=q[21:];return Pic(quarter(Rev(q)+Rev(f+[(x,z+.8) for x,z in f[::-1]]).mark()),[axis((0,0,-8),(0,0,36))])
def g7566():
    q=lens(0,40,42,40,0,-1.8);return Pic(quarter(Rev(q)),[axis((0,0,40),(0,0,60),'mx'),axis((0,0,40),(50,0,40),'mx')])
def g7572():
    b=ext(rounded(rect(0,0,90,62),9),'z',0,30)-ext(rect(20,18,50,26),'z',-9,99);l=[]
    for z in range(3,30,3):l+=[((9,62,z),(81,62,z),'hx'),((90,9,z),(90,53,z),'hx')]
    return Pic(b,l)
def g7574():
    a=cyl(9,0,84,'x',c=1)+cyl(4.5,-14,98,'x')+cyl(1.6,-30,114,'x');t=lambda s:Tube([(x,48+4.3*math.cos(x/9+s),-10+4.3*math.sin(x/9+s)) for x in range(-20,109,3)],3.6);return Pic(a+t(0)+t(math.pi),[])
def g7575():
    a=Rev([(9,0),(20,0),(23,3),(23,34),(15,46),(15,72),(12,72),(12,40),(9,34)]);k=box(-26,-20,0,52,40,4)+box(-26,-20,44,52,40,4)+box(-14,-9,0,28,18,48)-box(-11,-6,-9,22,12,99);return Pic(quarter(a)+k.move(x=62,y=-62,z=0),[Z(72)])
def g7578():
    q=rect(0,0,64,34);b=ext(q,'x',0,96)-ext([(5,5),(59,5),(59,29),(41,29),(41,22),(23,22),(23,29),(5,29)],'x',-9,99)+(ext(rect(-10,-10,84,54,3),'x',90,97)-ext(rect(1,1,62,32),'x',-9,99))
    return Pic(b-many(*[cyl(2.4,60,120,'x',(0,y,z)) for y in (-4,68) for z in (-4,38)]))
def g7581():
    hexa=(ext(ngon(6,19,0),'z',0,12)&Rev([(0,-1),(15.6,-1),(19.4,2),(19.4,14),(0,14)]));a=hexa+cyl(9.5,12,46)+thread(9.5,44,82,3.2,1.5)
    c=Rev([(0,0),(18,0),(18,2),(8,13),(8,34),(0,34)])+thread(8,34,70,3.2,1.5)-box(-3,-14,-9,6,28,15)-box(-14,-3,-9,28,6,15);return Pic(lay(a).turn('z',180).move(x=82)+lay(c).turn('z',180).move(x=78,y=52,z=-14),[])
def g7582():
    a=thread(10,0,34,3.4,1.6)+cyl(10,34,62)+thread(10,62,96,3.4,1.6);w=(Screw([(4.6,0),(4.6,3.4),(8.4,4.6),(8.4,5),(4.6,6.4),(4.6,8)],8)&Rev([(0,-24),(8.4,2),(8.4,46),(0,46)]))+cyl(6.4,44,66)+Rev([(6,64),(15,66)]+arc(0,66,15,0,90,10)[1:]+[(0,64)])-box(-2,-30,74,4,60,20)
    return Pic(lay(a)+lay(w).move(x=18,y=52,z=-10),[X(96)])
def g7583():
    a=Rev([(0,0),(9,0),(9,72)]+[(18,72)]+arc(0,72,18,0,90,12)[1:]);b=Rev([(0,0),(6,0),(7,1),(11,79),(10,80),(0,80)]);return Pic(lay(a)+lay(b).move(x=16,y=50,z=-12),[X(90)])
def g7584():
    n=(ext(ngon(6,28,0),'z',0,20)&Rev([(0,-1),(23,-1),(28.6,3),(28.6,17),(23,21),(0,21)]))-thread(15,-3,23,3.4,1.6);w=tube(26,15,0,4)-many(*[box(20,-3.4,-9,30,6.8,40).turn('z',k*36) for k in range(10)])+box(-3,-18,0,6,8,4)
    return Pic(n+w.move(x=66,y=-6,z=-4),[Z(20)])
def g7585():
    a=ext(hull((0,0,8),(48,0,8)),'z',0,12);s=ext(arc(0,24,24,180,360,30),'y',0,8);n=cyl(3,0,84)+cyl(8,84,87)+Rev([(0,-9),(3,0.01),(0,0.01)]);return Pic(a+s.move(x=70,y=-40,z=-2)+lay(n).move(x=-20,y=36,z=-6))
def pcb(z):
    n=[(12,12),(12,44),(30,28),(48,12),(48,44),(66,28),(84,12),(84,44),(102,28),(102,52),(30,56),(66,56)];t=[(0,2),(2,4),(1,10),(3,5),(5,7),(6,8),(8,9),(4,11)]
    return n,t
def g7587():
    n,t=pcb(0);b=box(0,0,0,114,66,3)-many(*[cyl(1.2,-9,9,at=(x,y,0)) for x,y in n]);d=many(*[tube(3.4,1.2,2.5,3.4,at=(x,y,0)) for x,y in n])+many(*[ext(hull((*n[i],1),(*n[j],1)),'z',2.5,3.4)-cyl(1.2,-9,9,at=(*n[i],0))-cyl(1.2,-9,9,at=(*n[j],0)) for i,j in t]);c=box(44,25,3,12,9,3)
    return Pic(b+d.mark())
def g7588():
    f=lambda x:9*math.sin(x/114*2*math.pi)
    def band(z0,z1):m=[i*3 for i in range(39)];return ext([(x,f(x)+z0) for x in m]+[(x,f(x)+z1) for x in m[::-1]],'y',0,60)
    n,t=pcb(0);d=many(*[ext(hull((*n[i],1.1),(*n[j],1.1)),'z',-40,60) for i,j in t])+many(*[cyl(3.4,-40,60,at=(x,y,0)) for x,y in n]);return Pic((Tint(band(0,2),'f1')+(band(1.5,2.6)&d).mark())-many(*[cyl(1.2,-40,60,at=(x,y,0)) for x,y in n]))
