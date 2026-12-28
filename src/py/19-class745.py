# ESKD classifier, subclass 745: parts bent of a sheet (ОК 012-93). Plain data of read_shape74 only, as in 19-class74.py.
# OWN THRESHOLDS: a radius up to 5 thicknesses is an angular bend, from 10 a radial one, between them both are offered; a bend that takes less
# than a third of its flange is a local one. L is measured along the bend, H is the height of the larger flange: the classifier does not say it in words.
def contour745(shape,f):
    """The contour of a flat face (contour74), small chamfers and roundings of the corners left out."""
    import math
    n=f['n'];e=min(((1,0,0),(0,1,0),(0,0,1)),key=lambda v:abs(dot74(v,n)));k=dot74(e,n)
    x=[p-k*q for p,q in zip(e,n)];m=math.sqrt(dot74(x,x));x=[p/m for p in x]
    y=(n[1]*x[2]-n[2]*x[1],n[2]*x[0]-n[0]*x[2],n[0]*x[1]-n[1]*x[0]);P=lambda p:(dot74(p,x),dot74(p,y))
    loops=[l for l in f['loops'] if l['outer']] or f['loops'][:1];left=[]
    for r in loops[0]['edges']:
        d=shape['edges'][r];c=P(d['c'])+(d['r'],) if d['k']=='A' else None;left.append(([P(p) for p in d['pts']],c,d['k']))
    line=[left.pop(0)]
    while left:
        end=line[-1][0][-1];i,far=min(((i,w) for i in range(len(left)) for w in (0,-1)),key=lambda t:math.dist(left[t[0]][0][t[1]],end))
        q,c,kind=left.pop(i);line.append((q if far==0 else q[::-1],c,kind))
    if len(line)>1 and math.dist(line[0][0][-1],line[1][0][0])>TOL74 and math.dist(line[0][0][0],line[1][0][0])<TOL74:line[0]=(line[0][0][::-1],)+line[0][1:]
    loop=[(a,b,c,kind) for q,c,kind in line for a,b in zip(q,q[1:])]
    if sum(a[0]*b[1]-a[1]*b[0] for a,b,_,_ in loop)<0:loop=[(b,a,c,kind) for a,b,c,kind in loop[::-1]]
    raw=elements74(loop)
    return contour74(corners74(raw,box74(list(points74(raw)))[1],(.2,.35))[0])

def suggest745(shape,creased=True):
    """creased: folds without a radius are axes too. The answer without them is kept in plain: the bureau may leave them out."""
    import math
    faces=shape['faces'];E=shape['edges'];groups=round74(shape,None);by={f['ref']:f for f in faces}
    pts=lambda f:[p for l in f['loops'] for r in l['edges'] for p in E[r]['pts']]
    # Bends: a coaxial pair of partial cylinders, the thickness between them. The commonest thickness is that of the sheet.
    pairs=[]
    for g in groups:
        arcs={}
        for x in g:
            if x['kind']=='cyl' and x['share']<.8:arcs.setdefault((x['inner'],round(x['r'],3)),[]).append(x)
        for (inner,r),a in arcs.items():
            for (other,q),b in arcs.items():
                if inner and not other and q>r and abs(sum(x['share']*x['h'] for x in a)-sum(x['share']*x['h'] for x in b))<.15*sum(x['share']*x['h'] for x in a)+.01:
                    pairs.append(dict(v=g[0]['v'],o=g[0]['o'],r=r,t=q-r,h=sum(x['h'] for x in a),z=(min(x['z'][0] for x in a),max(x['z'][1] for x in a)),
                                      angle=360*max(x['share'] for x in a),inn=[x['ref'] for x in a],out=[x['ref'] for x in b]))
    if not pairs:raise ValueError('Гибы листа не найдены')
    weight={}
    for p in pairs:weight[round(p['t'],2)]=weight.get(round(p['t'],2),0)+p['h']
    T=max(weight,key=weight.get);bends=[p for p in pairs if abs(p['t']-T)<=.02+.01*T]
    planes=[(f,pts(f)) for f in faces if f['kind']=='plane' and f['loops']];flat=set();back={}
    for i,(f,q) in enumerate(planes):
        for g,w in planes[i+1:]:
            if dot74(f['n'],g['n'])<-.99999 and abs(dot74(f['n'],q[0])+dot74(g['n'],w[0])-T)<=.02+.01*T and min(f['area'],g['area'])>4*T*T:
                flat|={f['ref'],g['ref']};back.setdefault(f['ref'],set()).add(g['ref']);back.setdefault(g['ref'],set()).add(f['ref'])
    # Folds without a radius: two flanges meet in a line on both sides of the sheet. They count only beside a real bend.
    meet={};folds=[]
    for f in faces:
        if f['ref'] in flat:
            for l in f['loops']:
                for e in l['edges']:
                    if E[e]['k']=='L':meet.setdefault(e,[]).append(f['ref'])
    meet={e:q for e,q in meet.items() if len(set(q))==2 and dot74(by[q[0]]['n'],by[q[1]]['n'])<.9999}
    way=lambda e:[a-b for a,b in zip(E[e]['pts'][-1],E[e]['pts'][0])]
    def hollow745(e,a,b):
        q=pts(by[b]);return dot74([sum(p[k] for p in q)/len(q)-E[e]['pts'][0][k] for k in range(3)],by[a]['n'])>0
    for e,(a,b) in meet.items():
        if not hollow745(e,a,b):continue
        far=next((q for q in meet.values() if q[0] in back[a] and q[1] in back[b] or q[1] in back[a] and q[0] in back[b]),None)
        w=way(e);m=math.sqrt(dot74(w,w))
        if not far or m<TOL74:continue
        v=tuple(x/m for x in w);p=E[e]['pts'][0];k=dot74(p,v);z=[dot74(q,v) for q in E[e]['pts']]
        folds.append(dict(v=v,o=tuple(x-k*y for x,y in zip(p,v)),r=0.,t=T,h=m,z=(min(z),max(z)),inn=[],out=[],pair=[(a,b),tuple(far)],
                          angle=math.degrees(math.acos(max(-1,min(1,dot74(by[a]['n'],by[b]['n'])))))))
    skin=flat|{r for p in bends for r in p['inn']+p['out']}
    if sum(by[r]['area'] for r in skin)<.6*sum(f['area'] for f in faces):raise ValueError('Стенка не одной толщины')
    # Two sides of the sheet: smooth neighbours belong to one side.
    owner={};near={r:set() for r in skin};up={r:r for r in skin}
    def root(r):
        while up[r]!=r:r=up[r]
        return r
    curved=skin-flat
    for b in folds:
        for p,q in b['pair']:up[root(p)]=root(q)
    for f in faces:
        if f['ref'] not in skin:continue
        for l in f['loops']:
            for e in l['edges']:
                a=owner.setdefault(e,f['ref'])
                if a!=f['ref'] and (a in curved or f['ref'] in curved) and E[e]['k']=='L':up[root(a)]=root(f['ref']);near[a].add(f['ref']);near[f['ref']].add(a)
    sides={}
    for r in skin:sides.setdefault(root(r),[]).append(r)
    main=sorted(sides.values(),key=lambda q:-sum(by[r]['area'] for r in q))[0]
    here=[r for r in main if r in flat]
    if not here:raise ValueError('Полки листа не найдены')
    base=max(here,key=lambda r:by[r]['area']);span=lambda r,v:max(dot74(p,v) for p in pts(by[r]))-min(dot74(p,v) for p in pts(by[r]))
    local=[];big=[];tabs=set()
    for b in bends+(folds if creased else []):
        if 'pair' in b:b['side']=b['pair'][0][0] in main;b['at']=set(b['pair'][0 if b['side'] else 1])
        else:
            mine=[r for r in b['inn']+b['out'] if r in main];b['at']={q for r in mine for q in near[r] if q in flat}
            b['side']=any(r in main for r in b['inn'])
        small=min(b['at'],key=lambda r:by[r]['area'],default=None);wide=max((span(r,b['v']) for r in b['at']),default=b['h'])
        if small is not None and small!=base and b['h']<.34*wide and by[small]['area']<.15*by[base]['area']:local.append(b);tabs.add(small)
        else:big.append(b)
    flanges=[r for r in here if r not in tabs]
    out=dict(kind=745,thick=T,bends=len(big),local=len(local),folds=sum('pair' in b for b in big),src={})
    axes=[]
    for b in big:
        if not any(abs(dot74(a['v'],b['v']))>.9999 and math.dist(a['o'],b['o'])<.05 for a in axes):axes.append(b)
    links={r:set() for r in flanges}
    for b in big:
        for r in b['at']:
            if r in links:links[r]|={q for q in b['at'] if q!=r and q in links}
    seen={base:0};line=[base]
    for r in line:
        for q in links[r]:
            if q not in seen:seen[q]=seen[r]+1;line.append(q)
    forms=[contour745(shape,by[r]) for r in flanges]
    hole=bool(holes74(groups)) or any(not l['outer'] for r in here for l in by[r]['loops'])
    v=axes[0]['v'] if axes else (1.,0.,0.);L=max(span(r,v) for r in flanges)
    def height(r):
        n=by[r]['n'];w=(v[1]*n[2]-v[2]*n[1],v[2]*n[0]-v[0]*n[2],v[0]*n[1]-v[1]*n[0]);return span(r,w)+sum(b['r']+T for b in big if r in b['at'])
    tall=[height(r) for r in flanges if len(axes)<2 or r!=base] or [height(base)];H=max(tall);all_=[p for f in faces for p in pts(f)]
    size=sorted((max(p[k] for p in all_)-min(p[k] for p in all_) for k in range(3)),reverse=True)
    out.update(axes=len(axes),parallel=all(abs(dot74(a['v'],v))>.9999 for a in axes),one=len({b['side'] for b in big})<2,right=[abs(b['angle']-90)<1.5 for b in axes],
               sharp=[1 if b['r']<=5*T else -1 if b['r']>=10*T else 0 for b in axes],straight=all(w['form'] in ('quad','tri','poly') for w in forms),
               convex=[w['convex'] for w in forms],holes=hole,extra=max(seen.values())>1,closed=sum(len(q) for q in links.values())//2>=len(links)>2,
               along=round(L,2),flange=round(H,2),length=round(size[0],2),width=round(size[1],2),height=round(size[2],2))
    if out['folds']:
        try:out['plain']=suggest745(shape,False)
        except ValueError:pass
    return out

def number745(f):
    """Signs decided: kind of the bends (angular, radial, both), long: L over 2H."""
    hull='convex' if all(f['convex']) else 'hollow' if not any(f['convex']) else 'mixed'
    if not f['axes']:return '7451' if f['local'] else '745'
    six=lambda hollow:(7 if hollow else 3) if f['local'] else (5 if hollow else 1)+int(f['holes']);hollow=hull!='convex'
    if not f['parallel']:
        if f['bend']=='radial':return '74555'+('6' if f['extra'] else '1' if f['one'] else '2')
        five=(3 if f['extra'] else 1 if f['one'] else 2) if f['bend']=='angular' else 8 if f['extra'] else 7
        return '7455'+str(five)+('5' if f['closed'] else '3' if f['local'] else '2' if f['holes'] else '1')
    if f['axes']==1:
        if f['bend']=='radial':return '74526'+('5' if hollow else '1')
        five=((2 if f['long'] else 1) if f['straight'] else 3) if f['right'][0] else 4 if f['straight'] else 5
        return '7452'+str(five)+str(six(hollow))
    if f['axes']==2:
        if f['bend']!='angular':return '7453'+str((6 if f['bend']=='radial' else 8)+int(not f['one']))+str({'convex':1,'hollow':2,'mixed':3}[hull]+3*int(f['closed']))
        five=5 if not f['one'] else (2 if f['long'] else 1) if all(f['right']) else 4 if any(f['right']) else 3
        return '7453'+str(five)+str(six(hollow))
    five={'angular':1 if f['axes']<5 else 3,'radial':5,'both':7}[f['bend']]+int(not f['one'])
    if f['bend']!='radial' and f['closed']:return '7454'+str(five)+'8'
    if f['bend']!='radial' and hull=='mixed':return '7454'+str(five)+'7'
    return '7454'+str(five)+str((4 if hollow else 1)+(2 if f['local'] else int(f['holes'])))

def eskd_item745(f):
    import os
    if f.get('plain'):
        few,all_=eskd_item745(f['plain']),eskd_item745({k:v for k,v in f.items() if k!='plain'});signs={}
        for item,text in ((few,'если перегибы без радиуса не считать гибами'),(all_,'если перегибы без радиуса считать гибами: '+str(f['folds']))):
            for v in item['variants']:signs.setdefault(v['code'],text)
        if len(signs)>1:
            codes=list(signs);same=os.path.commonprefix(codes)
            return dict(features=all_['features'],code='',mask=same.ljust(6,'_'),why=[few['why'][0]]+[[c,signs[c]] for c in codes],variants=[dict(code=c) for c in codes])
        return few
    sharp=f['sharp'];kind=lambda known:'radial' if all(x<0 for x in known) else 'angular' if all(x>0 for x in known) else 'both'
    ways=[(kind([x or 1 for x in sharp]),'радиус гиба технологический'),(kind([x or -1 for x in sharp]),'гиб радиусный')] if 0 in sharp else [(kind(sharp),'')]
    ratio=f['along']/f['flange'] if f['flange'] else 0;longs=[(ratio>2,'')]
    if abs(ratio-2)<.2:longs=[(False,'L не больше 2H'),(True,'L больше 2H')]
    signs={}
    for bend,a in ways:
        for long,b in longs:signs.setdefault(number745(dict(f,bend=bend,long=long)),', '.join(x for x in (a,b) if x))
    codes=list(signs);same=os.path.commonprefix(codes);bend=ways[0][0]
    word={'angular':'угловые','radial':'радиусные','both':'угловые и радиусные'}[bend];n=f['axes']
    if not n:four='изгибы только местные: '+str(f['local'])
    elif not f['parallel']:four='оси гибов прямые, не параллельны: '+str(n)
    else:four='одна ось гиба' if n==1 else 'параллельных осей гиба: '+str(n)
    if n and f.get('folds'):four+=', из них перегибов без радиуса: '+str(f['folds'])
    five=[] if not n else ['гибы '+word if n>1 else 'гиб '+{'angular':'угловой','radial':'радиусный','both':''}[bend]]
    if n and bend=='angular' and f['parallel'] and n<3:five.append('под прямым углом' if all(f['right']) else 'под прямым и непрямым углом' if any(f['right']) else 'под непрямым углом')
    if n>1:five.append('в одну сторону' if f['one'] else 'в разные стороны')
    if n and not f['parallel'] and f['extra']:five.append('полки изогнуты ещё раз')
    if codes[0][:5] in ('74521','74522','74531','74532'):five.append('L/H = '+comma71(ratio)+(' — больше 2' if ratio>2 else ' — не больше 2'))
    if n==1 and bend=='angular':five.append('контур полок '+('прямолинейный' if f['straight'] else 'непрямолинейный'))
    six=[]
    if f['parallel']:six.append('контур полок '+('выпуклый' if all(f['convex']) else 'вогнутый' if not any(f['convex']) else 'разный: выпуклый и вогнутый'))
    if n>2 or not f['parallel'] or bend!='angular':six.append('закрытая' if f['closed'] else 'открытая')
    six+=['местные изгибы есть' if f['local'] else 'местных изгибов нет','отверстия есть' if f['holes'] else 'отверстий нет']
    way=[['745','изогнута из листа толщиной '+comma71(f['thick'])],[codes[0][:4],four]]+([[codes[0][:5],', '.join(five)],[codes[0],', '.join(six)]] if n else [])
    why=way if len(codes)==1 else [r for r in way if same.startswith(r[0])]+[[c,'если '+signs[c]] for c in codes]
    say='L вдоль гиба '+comma71(f['along'])+', высота полки H '+comma71(f['flange'])+', толщина '+comma71(f['thick'])+', гибов '+str(f['bends'])
    return dict(features=dict(f,say=say),code=codes[0] if len(codes)==1 and len(codes[0])==6 else '',mask=same.ljust(6,'_'),why=why,variants=[dict(code=c) for c in codes])
