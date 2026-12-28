# ESKD classifier 721: spur and helical gears with outside teeth, one crown (ОК 012-93). Plain data of read_shape74 only.
# The module is not written in the model: it comes from the number of teeth and the circles of tips and roots, rounded to the row of ГОСТ 9563.
# OWN THRESHOLDS: a tooth is 1.9 to 2.7 modules high, lower ones are splines; a part with a bore longer than 1.5 tip diameters may be a shaft; a ring has a bore over 0.7 of the roots.
MODULES721=(.05,.055,.06,.07,.08,.09,.1,.11,.12,.14,.15,.18,.2,.22,.25,.28,.3,.35,.4,.45,.5,.55,.6,.7,.8,.9,1,1.125,1.25,1.375,1.5,1.75,2,2.25,2.5,2.75,3,3.5,4,4.5,5,5.5,6,7,8,9,10,11,12,14,16,18,20,22,25,28,32,36,40,45,50)

def rows721(faces):
    """Quick look at the cylinders of read_tree71: six or more pieces of one cylinder may be teeth."""
    from collections import Counter
    c=Counter()
    for f in faces:
        v=f['v'];o=[p-f['r']*f['salient']*n for p,n in zip(f['p'],f['n'])];k=sum(a*b for a,b in zip(o,v))
        c[(round(f['r'],2),)+tuple(round(abs(a),3) for a in v)+tuple(round(a-k*b,2)+0. for a,b in zip(o,v))]+=1
    return max(c.values(),default=0)>=6

def crowns721(shape):
    """Rows of equal tips on one cylinder: axis, radius, number, step and what the teeth are made of."""
    import math
    from collections import defaultdict
    E=shape['edges'];F={f['ref']:f for f in shape['faces']};own=defaultdict(list)
    for f in shape['faces']:
        for l in f['loops']:
            for r in l['edges']:own[r].append(f['ref'])
    res=[]
    for g in round74(shape,None):
        keys=defaultdict(list)
        for x in g:
            if x['kind']=='cyl' and x['share']<.17:keys[round(x['r'],2),x['inner'],round(x['z'][0],1),round(x['z'][1],1)].append(x)
        for (r,inner,z0,z1),xs in keys.items():
            if len(xs)<3 or max(x['share'] for x in xs)>1.03*min(x['share'] for x in xs):continue
            v,o=xs[0]['v'],xs[0]['o']
            a=min(((1,0,0),(0,1,0),(0,0,1)),key=lambda q:abs(dot74(q,v)));k=dot74(a,v);u=[p-k*q for p,q in zip(a,v)];m=math.sqrt(dot74(u,u));u=[p/m for p in u]
            w=(v[1]*u[2]-v[2]*u[1],v[2]*u[0]-v[0]*u[2],v[0]*u[1]-v[1]*u[0])
            ang=lambda p:math.degrees(math.atan2(dot74([b-c for b,c in zip(p,o)],w),dot74([b-c for b,c in zip(p,o)],u)))
            at=sorted(ang(F[x['ref']]['p'])%360 for x in xs);gaps=[(b-a)%360 or 360 for a,b in zip(at,at[1:]+at[:1])];step=sorted(gaps)[len(gaps)//2]
            if step<=0 or sum(abs(q-step)>.02*step for q in gaps)>1:continue
            count=round(360/step)
            if count<6 or abs(360/step-count)>.05:continue
            sides=set();twist=[]
            for x in xs:
                for r2 in (q for l in F[x['ref']]['loops'] for q in l['edges']):
                    p=E[r2]['pts'];za,zb=dot74(p[0],v),dot74(p[-1],v)
                    if abs(zb-za)<.6*(z1-z0):continue
                    sides|={F[q]['kind'] for q in own[r2] if q!=x['ref']}
                    d=0
                    for i,j in zip(p,p[1:]):d+=(ang(j)-ang(i)+180)%360-180
                    twist.append(math.radians(d)/(zb-za))
            res.append(dict(v=v,o=o,r=xs[0]['r'],inner=inner,z=xs[0]['z'],n=len(xs),count=count,full=len(xs)==count,sides=sides,twist=sum(twist)/len(twist) if twist else 0,group=g))
    # Of two rows on one place the outer are the tips and the inner the roots.
    return [c for c in res if not any(d is not c and d['inner']==c['inner'] and d['count']==c['count'] and abs(d['z'][0]-c['z'][0])<.2 and (d['r']<c['r'] if c['inner'] else d['r']>c['r']) for d in res)]

def suggest721(shape):
    import math
    crowns=crowns721(shape)
    if not crowns:raise ValueError('Зубьев нет')
    if shells74(shape)!=1:raise ValueError('Нужна однотельная деталь')
    teeth=[c for c in crowns if c['sides'] and 'plane' not in c['sides']]
    if not teeth:raise ValueError('Боковые стороны зубьев плоские. Проверьте 721, 722, шлицы')
    E=shape['edges'];pts=[p for e in E.values() for p in e['pts']];v,o=teeth[0]['v'],teeth[0]['o']
    far=lambda p:math.sqrt(max(0,sum((a-b)**2 for a,b in zip(p,o))-dot74([a-b for a,b in zip(p,o)],v)**2))
    z=[dot74(p,v) for p in pts];lo,hi=min(z),max(z)
    size=dict(kind=721,length=round(hi-lo,2),diameter=round(2*max(far(p) for p in pts),2))
    if any(c['inner'] for c in teeth):return dict(size,mask='7216__' if len(teeth)>1 else '7215__',teeth=teeth[0]['count'],inside=True,crowns=len(teeth))
    good=[]
    for c in teeth:
        # The end of the crown: one line round all the teeth.
        ends=[l for f in shape['faces'] if f['kind']=='plane' and abs(dot74(f['n'],v))>.999 for l in f['loops'] if len(l['edges'])>=3*c['n']]
        root=min((far(p) for l in ends for r in l['edges'] for p in E[r]['pts'] if c['full'] or far(p)>.5*c['r']),default=0)
        if not root:continue
        h=c['r']-root;pitch=c['r']-h/2.25;beta=math.atan(abs(c['twist'])*pitch)
        beta=0 if beta<math.radians(.3) else beta;zz=c['count']/math.cos(beta);fit=[]
        for m in MODULES721:
            if not 1.9<=h/m<=2.7:continue
            low=(2*root/m-zz+2.5)/2;top=(2*c['r']/m-zz-2)/2;miss=abs(low)+abs(top-low)
            if abs(low)<=.8:fit.append((miss,m))
        fit.sort()
        if fit:good.append(dict(c,root=root,beta=beta,modules=[m for miss,m in fit if miss<fit[0][0]+.15]))
    if not good:raise ValueError('Похоже на зубья, но модуль не определён. Проверьте 721, 722, шлицы')
    if len(good)>1:return dict(size,mask='7216__',teeth=good[0]['count'],crowns=len(good),inside=False)
    c=good[0];a,b=c['z'];ends=(a-lo>.05,hi-b>.05)
    # The bore: round surfaces of the same axis from end to end.
    bore=[x for x in c['group'] if x['inner'] and x['r']<c['root'] and (x['kind']=='cone' or x['share']>.3)];hole=''
    cyl=[x for x in bore if x['kind']=='cyl'];r=min((x['r'] for x in cyl),default=0)
    # A chamfer cut by a keyway is not seen as a round surface: the bore may stop a little short of the ends.
    gap=max(.1*(hi-lo),.3*r)
    if cyl and min(x['z'][0] for x in bore)-lo<=gap and hi-max(x['z'][1] for x in bore)<=gap:
        hole='round';own={q for x in cyl for f in shape['faces'] if f['ref']==x['ref'] for l in f['loops'] for q in l['edges']};walls=0
        for f in shape['faces']:
            if f['kind']!='plane' or abs(dot74(f['n'],v))>.02:continue
            edges=[q for l in f['loops'] for q in l['edges']]
            if not own.intersection(edges):continue
            p=[p for q in edges for p in E[q]['pts']];zs=[dot74(q,v) for q in p]
            if max(zs)-min(zs)<.5*(hi-lo):continue
            mid=[sum(q[i] for q in p)/len(p) for i in range(3)]
            if far(mid)<.99*r:hole='shaped';break
            walls+=1
        if hole=='round' and walls:hole='key' if walls<=4 else 'shaped'
    else:
        def round_axis(l):
            q=[p for e in l['edges'] for p in E[e]['pts']];ends=[(dot74([a-b for a,b in zip(p,o)],u),dot74([a-b for a,b in zip(p,o)],w)) for p in q]
            return len({(x>0,y>0) for x,y in ends})==4 and max(far(p) for p in q)<c['root']
        t=min(((1,0,0),(0,1,0),(0,0,1)),key=lambda q:abs(dot74(q,v)));k=dot74(t,v);u=[p-k*q for p,q in zip(t,v)];w=(v[1]*u[2]-v[2]*u[1],v[2]*u[0]-v[0]*u[2],v[0]*u[1]-v[1]*u[0])
        level=[f for f in shape['faces'] if f['kind']=='plane' and abs(dot74(f['n'],v))>.999 and any(not l['outer'] and round_axis(l) for l in f['loops'])]
        at={round(dot74(E[f['loops'][0]['edges'][0]]['pts'][0],v),1) for f in level}
        if not cyl and {round(lo,1),round(hi,1)}<=at:hole='shaped'
    # A slot across the end of the hub: a floor between its end and the rim, with straight sides.
    slots=False
    for f in shape['faces']:
        if f['kind']!='plane' or abs(dot74(f['n'],v))<.999:continue
        edges=[q for l in f['loops'] for q in l['edges']];p=[p for q in edges for p in E[q]['pts']];q=dot74(p[0],v)
        if (b+.05<q<hi-.05 and dot74(f['n'],v)>0 or lo+.05<q<a-.05 and dot74(f['n'],v)<0) and max(map(far,p))<c['root'] and sum(E[e]['k']=='L' for e in edges)>=2:slots=True
    return dict(size,teeth=c['count'],full=c['full'],tip=round(2*c['r'],3),root=round(2*c['root'],3),angle=round(math.degrees(c['beta']),1),modules=c['modules'],hub=sum(ends),
                hole=hole,ring=bool(hole and not any(ends) and r>.7*c['root']),shaft=bool(hole and hi-lo>3*c['r'] and any(ends)),slots=slots,splines=any(d is not c and 'plane' in d['sides'] and not d['inner'] for d in crowns))

def number721(f,m,base,shaped):
    """base: in (bore), out (shaft), ring, sector."""
    pick=lambda *rows:next(d for top,d in rows if m<=top)
    inf=float('inf');oblique=f['angle']>0;fine=m<=1;out='4' if oblique else '1' if fine else '3'
    if base=='sector':return ['721197'] if out=='1' else ['721'+out+'96','721'+out+'97']
    if base=='ring':
        return ['721'+out+'9'+(pick((.3,'2'),(.4,'3'),(.5,'4'),(.8,'5'),(inf,'6')) if out=='1' else pick((4,'2'),(10,'3'),(inf,'4')) if out=='3' else pick((1,'1'),(4,'2'),(10,'3'),(inf,'4')))]
    if base=='out':
        five='1' if f['hub']<2 else '2'
        if out=='1':return ['7211'+five+pick((.3,'2'),(.5,'4'),(.8,'5'),(inf,'6'))]
        if f['hole']:return ['721'+out+five+'8']
        return ['721'+out+five+(pick((1,'1')) if fine else str(int(pick((4,'2'),(10,'4'),(inf,'6')))+int(f['splines'])))]
    if out=='1':
        if shaped or not f['hub']:return ['7211'+('8' if shaped else '3')+pick((.3,'2'),(.5,'4'),(.8,'5'),(inf,'6'))]
        return ['7211'+('4' if f['hub']==1 else '6')+pick((.2,'1'),(.3,'2'),(.4,'3'),(.5,'4'),(.8,'5'),(inf,'6'))]
    five=str(3+f['hub']+3*int(shaped))
    if out=='3' and f['hub'] and not shaped and f['slots']:return ['7213'+five+'8']
    return ['721'+out+five+pick((1,'1'),(2,'2'),(4,'3'),(6,'4'),(10,'5'),(inf,'6'))]

def eskd_item721(f):
    import os
    say='Зубьев '+str(f['teeth'])
    if f.get('mask'):
        why=[[f['mask'][:4],('зубья внутренние' if f['inside'] else 'зубчатых венцов: '+str(f['crowns']))+', дальше выберите ступень в дереве']]
        return dict(features=dict(f,say=say),code='',mask=f['mask'],why=why,variants=[])
    bases=[('sector','')] if not f['full'] else [('in','')] if f['hole'] else [('out','')]
    if f['full'] and f['ring']:bases=[('in','если это колесо без ступицы'),('ring','если это венец')]
    if f['full'] and f['shaft']:bases=[('in','если база — отверстие'),('out','если база — наружная поверхность вала')]
    holes=[(False,'если шпоночный паз не считать: отверстие круглое'),(True,'если отверстие с пазом считать некруглым')] if f['hole']=='key' else [(f['hole']=='shaped','')]
    signs={}
    for m in f['modules']:
        for base,a in bases:
            for shaped,b in holes if base=='in' else [(False,'')]:
                for code in number721(f,m,base,shaped):signs.setdefault(code,', '.join(x for x in ('если модуль '+comma71(m,3) if len(f['modules'])>1 else '',a,b,'если сектор '+('кольцевой' if code[-1]=='6' else 'не кольцевой') if base=='sector' and m>1 else '') if x))
    codes=list(signs);same=os.path.commonprefix(codes);m=f['modules'][0];hub=f['hub']
    module=' или '.join(comma71(x,3) for x in f['modules'])
    four=('зубья косые, наклон '+comma71(f['angle'],1)+'°' if f['angle'] else 'зубья прямые, модуль '+('не больше 1' if m<=1 else 'больше 1'))+', один венец'
    where='сектор или сегмент' if not f['full'] else ('венец без ступицы' if not hub else 'ступица выступает за обод с '+('одной стороны' if hub==1 else 'двух сторон')) if f['hole'] else 'вал или триб без сквозного отверстия, венец '+('консольный' if hub<2 else 'между опорами')
    if f['hole']:where+=', отверстие '+{'round':'круглое','key':'со шпоночным пазом','shaped':'некруглое'}[f['hole']]
    six='модуль '+module+': '+str(f['teeth'])+' зубьев, выступы Ø'+comma71(f['tip'])+', впадины Ø'+comma71(f['root'])
    way=[['721','зубчатое колесо, зубья наружные'],[codes[0][:4],four],[codes[0][:5],where],[codes[0],six]]
    why=way if len(codes)==1 else [[way[0][0],way[0][1]+', '+six]]+[r for r in way[1:3] if same.startswith(r[0])]+[[c,signs[c]] for c in codes]
    return dict(features=dict(f,say=say+', модуль '+module),code=codes[0] if len(codes)==1 else '',mask=same.ljust(6,'_'),why=why,variants=[dict(code=c) for c in codes])
