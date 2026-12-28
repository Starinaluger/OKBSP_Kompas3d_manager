"""Детали для рисунков классификатора ЕСКД, класс 72: зубчатые, трубы, секторы, корпуса и сосуды вращения, подшипники."""
from class_solids import *
def lay(b):return b.turn('y',90)   # the axis z becomes x
def key(r,w,h):return box(-w/2,0,-99,w,r+h,300)
def front(L,r):return [axis((L,0,0),(L+16,0,0))]
def inner(r0,r1,n,a,b):return polar(ext(tooth(r0,r1,n),'z',a,b),n)
def g7211():
    b=gear(38,42,44,0,14)+cyl(16,0,32,c=1.5);b=b-tube(33,20,9,40)-cyl(8,-9,99);return Pic(lay(b),front(32,8))
def g7212():
    d=(cyl(42,0,9)-ext([(0,0)]+[(99*math.cos(math.radians(a)),99*math.sin(math.radians(a))) for a in (130,160,200,230)],'z',-9,99)-cyl(24,-9,99))+tube(24,17,0,9)+cyl(16,0,9)
    d+=ext(rounded([(-14,-6),(-36,-4),(-46,-6),(-52,0),(-46,6),(-36,4),(-14,6)],[0,8,4,5,4,8,0]),'z',0,9)+cyl(12,0,18)
    return Pic(lay(d-cyl(6,-9,99)-many(*[cyl(0.1,0,1)])),front(18,6)+cross(18,0,0,6,'x'))
def g7213():
    b=gear(31,42,18,0,26);b=b-tube(26,16,20,40)-cyl(10,-9,99)-key(10,6,3.4);return Pic(lay(b),front(26,10))
def g7214():
    b=twist(gear(33,42,20,0,34),.75,42)-cyl(12,-9,99)-key(12,6,3.4);return Pic(lay(b),front(34,12))
def g7215():
    b=cyl(44,0,30,c=1.5)+cyl(24,-22,2);n=26
    b=b-(cyl(37,8,40)-inner(39,31,n,-9,99))-cyl(12,-40,99);return Pic(lay(b),front(30,12))
def g7216():
    b=gear(20,26,16,0,16)+gear(34,41,26,24,40)+gear(24,30,18,48,64)+cyl(17,0,64);return Pic(lay(b-cyl(9,-9,99)-key(9,5,3)),front(64,9))
def bevel(n,r0,r1,h,H,tw=0):
    g=gear(r0,r1,n,0,h);g=twist(g,tw,r1) if tw else g;return Taper(g,H,1-h/H-.02)
def g7223():
    b=bevel(20,33,42,20,52)&Rev([(0,-20),(30,-20),(44,1),(29,19),(0,19)]);b=b+cyl(20,-24,2)
    return Pic(lay(b-cyl(9,-60,99)-key(9,5,3)),[axis((20,0,0),(36,0,0))])
def g7224():
    b=bevel(18,33,42,20,52,1.5)&Rev([(0,-20),(30,-20),(44,1),(29,19),(0,19)]);b=b+cyl(20,-24,2)
    return Pic(lay(b-cyl(9,-60,99)-key(9,5,3)),[axis((20,0,0),(36,0,0))])
def worm(r0,r1,p,a,b,ax=None):return Screw([(r0,0),(r0,p*.22),(r1,p*.4),(r1,p*.6),(r0,p*.78),(r0,p)],p)&cyl(r1+1,a,b)
def g7225():
    w=(worm(13,20,13,0,60)+cyl(11,-22,82)+cyl(8,80,100,c=1)+cyl(8,-40,-20,c=1)).turn('x',90).turn('z',-90).move(x=20,y=56,z=-34)
    g=(gear(33,41,28,0,22)-Rev([(46+11*math.cos(t),11+11*math.sin(t)) for t in [2*math.pi*i/32 for i in range(32)]])+cyl(16,0,32,c=1))-cyl(9,-9,99)-key(9,5,3)
    return Pic(lay(g)+w,[axis((32,0,0),(46,0,0))])
def g7226():
    b=gear(34,42,24,-30,-12)+cyl(20,-32,2)+(bevel(18,24,32,16,42).move(z=0)&Rev([(0,-9),(22,-9),(34,1),(23,15),(0,15)]));return Pic(lay(b-cyl(9,-60,99)-key(9,5,3)),[axis((16,0,0),(32,0,0))])
def g7231():
    b=tube(17,12,0,150,'x')-box(96,0,0,60,40,40).cut();return Pic(b,[axis((150,0,0),(166,0,0))])
def g7232():
    a=tube(22,15,0,56,'x',c=1.5)-box(-9,-2.5,0,99,5,60)
    c=Rev([(0,0),(13,0),(13,50),(21,62),(21,70),(0,70)],'x')-cyl(8,-9,99,'x');c-=many(*[box(20,-1.4,0,99,2.8,60).turn('x',k) for k in (0,120,240)])
    return Pic(a+c.move(x=18,y=66,z=-8),[axis((56,0,0),(68,0,0)),axis((88,66,-8),(102,66,-8))])
def g7233():
    q=[(0,0)]+arc(0,0,76,20,70,24);b=ext(rounded(q,[9]+[0]*25),'z',0,13)+cyl(13,0,13,at=(14,14,0));return Pic(b-cyl(6,-9,99,at=(14,14,0)),cross(14,14,13,6))
def g7234():return Pic((tube(34,29,0,110,'x')&box(-9,-99,0,200,198,99)),[axis((-8,0,0),(124,0,0))])
def blade(r0,r1,t,bow,a,b):
    """A bent plate from the circle r0 to r1."""
    m=[(r0+(r1-r0)*i/10,bow*math.sin(math.pi*i/10*.5)**2*4) for i in range(11)];return ext([(x,y-t/2) for x,y in m]+[(x,y+t/2) for x,y in m[::-1]],'z',a,b)
def g7235():
    b=cyl(44,0,5)+Rev([(0,0),(17,0),(15,16),(11,28),(0,28)])+many(*[(blade(13,43,2.4,4.5,3,22)&Rev([(0,0),(44,0),(44,12),(22,22),(0,22)])).turn('z',k*45) for k in range(8)]);return Pic(b-cyl(6,-9,99),[axis((0,0,28),(0,0,44))])
def g7236():
    v=ext([(30,-2),(44,8),(46,13),(41,12),(30,3)],'z',5,15);b=tube(47,27,0,5)+tube(33,27,0,15)+many(*[v.turn('z',k*24) for k in range(15)]);return Pic(b,[axis((0,0,15),(0,0,34)),axis((0,0,-14),(0,0,0))])
def g7241():
    b=cyl(17,0,126,'x',c=2)-box(108,-6,-6,40,12,12)-box(96,-40,9,40,80,40)-cyl(3.4,0,40,at=(116,0,0));return Pic(b,cross(116,0,9,3.4)+[axis((126,0,0),(140,0,0))])
def g7242():
    b=cyl(38,0,8)+cyl(30,0,62,c=2)-cyl(20,8,50)-cyl(9,-9,99)-tube(24,16,54,70);p=[(33*math.cos(math.radians(a)),33*math.sin(math.radians(a))) for a in (-10,100,155,-65)]
    b-=many(*[cyl(2.2,-9,20,at=(x,y,0)) for x,y in p]);b-=circle(4,20,lambda x,y:cyl(2.4,40,99,at=(x,y,0)),45)
    return Pic(quarter(b),[axis((0,0,-8),(0,0,76))])
def g7245():
    q=[(-40,0)]+arc(0,0,40,180,360,40)+[(26,0),(26,-6),(18,-6),(18,0),(6,0),(6,-5),(9,-5),(9,-10),(-9,-10),(-9,-5),(-6,-5),(-6,0),(-18,0),(-18,-6),(-26,-6),(-26,0)]
    b=ext(q,'x',0,116);b-=many(*[tube(60,36,x,x+7,'x')&box(0,-99,-99,200,198,92) for x in (34,58,82)]);return Pic(b)
def g7251():
    b=Rev(rounded([(0,0),(30,0),(30,70),(27,70),(27,3),(0,3)],[0,8,0,0,5,0]));return Pic(quarter(b),[axis((0,0,-8),(0,0,84))])
def g7252():
    b=Rev(rounded([(8,0),(28,0),(28,36),(44,36),(44,39),(25,39),(25,3),(11,3),(11,22),(8,22)],[0,8,4,0,0,7,5,0,0,0]));return Pic(quarter(b),[axis((0,0,-8),(0,0,54))])
def g7253():
    b=Rev(rounded([(0,0),(28,0),(28,46),(13,58),(13,64),(17,64),(17,72),(8,72),(8,54),(23,42),(23,5),(0,5)],[0,4,8,5,0,0,0,0,3,6,3,0]));return Pic(quarter(b),[axis((0,0,-8),(0,0,86))])
def g7261():
    b=tube(42,30,0,24,c=1.5)-Rev([(30+7*math.cos(t),12+7*math.sin(t)) for t in [2*math.pi*i/32 for i in range(32)]]);return Pic(quarter(b),[axis((0,0,-6),(0,0,42))])
def g7262():
    b=tube(38,24,0,26,c=1.5)-Rev([(38+7*math.cos(t),13+7*math.sin(t)) for t in [2*math.pi*i/32 for i in range(32)]]);return Pic(quarter(b),[axis((0,0,-6),(0,0,42))])
def g7263():
    b=tube(42,34,0,24,c=1);b-=many(*[cyl(6.4,0,60,'x',(0,0,12)).turn('z',k*30) for k in range(12)]);return Pic(b,[axis((0,0,-6),(0,0,42))])
def g7264():
    a=[(34*math.cos(math.radians(t)),30+34*math.sin(math.radians(t))) for t in range(-44,45,4)];b=Rev([(17,0),(24,0),(24,6)]+a+[(24,54),(24,60),(17,60)])-Rev([(16,14),(20,14),(20,24),(16,24)])-Rev([(16,36),(20,36),(20,46),(16,46)]);b-=cyl(2.6,0,60,'x',(0,0,30)).turn('z',180)
    return Pic(quarter(b),[axis((0,0,-8),(0,0,76))])
