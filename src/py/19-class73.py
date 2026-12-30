# ESKD classifier: codes that depend on the purpose of a part (ОК 012-93). The purpose is not seen in the shape: the user chooses it in the window,
# here every purpose gets its code beforehand by the bases, the holes and the outside. Plain data of read_shape74 only.
# OWN THRESHOLDS: a base hole is not smaller than 0.6 of the largest one and stands out: a tenth of the width of the part, or 1.5 times the other holes; a curved outside under 1 % is prismatic, over 10 % is not, between them both are offered.
def bases73(shape):
    import math
    groups=round74(shape,None);E=shape['edges'];pts=[p for e in E.values() for p in e['pts']]
    box=[(min(p[k] for p in pts),max(p[k] for p in pts)) for k in range(3)];size=sorted((b-a for a,b in box),reverse=True)
    holes=[dict(v=h[0]['v'],o=h[0]['o'],r=max(x['r'] for x in h if x['inner']),z=(min(x['z'][0] for x in h if x['inner']),max(x['z'][1] for x in h if x['inner']))) for h in holes74(groups)]
    top=max((h['r'] for h in holes),default=0);main=[h for h in holes if h['r']>=.6*top];rest=[h['r'] for h in holes if h['r']<.6*top]
    if not (2*top>=.1*size[1] or rest and top>=1.5*max(rest)):main=[]
    small=[h for h in holes if not any(h is m for m in main)]
    def blind(h):
        # A round floor inside the hole, or a cone that comes to a point.
        for f in shape['faces']:
            if f['kind'] not in ('plane','cone') or not f['loops']:continue
            edges=[E[r] for l in f['loops'] for r in l['edges']]
            if not all(e['k']=='A' for e in edges):continue
            on=lambda e:math.dist([p-dot74(e['c'],h['v'])*q for p,q in zip(e['c'],h['v'])],h['o'])<.02 and e['r']<=h['r']+.02
            # A ring or a chamfer has two circles: it is no floor.
            if len({round(e['r'],3) for e in edges})==1 and len({round(dot74(e['c'],h['v']),2) for e in edges})==1 and all(on(e) for e in edges):
                z=dot74(edges[0]['c'],h['v'])
                if h['z'][0]-.02<=z<=h['z'][1]+.02 and (f['kind']=='cone' or abs(dot74(f['n'],h['v']))>.999):return True
        return False
    for h in main:h['blind']=blind(h)
    ways=lambda hs:[v for i,v in enumerate(h['v'] for h in hs) if not any(abs(dot74(v,h['v']))>.999 for h in hs[:i])]
    areas=[]
    for f in shape['faces']:
        if f['kind']!='plane':continue
        a=next((a for a in areas if abs(dot74(a[1],f['n']))>.999),None)
        if a:a[0]+=f['area']
        else:areas.append([f['area'],f['n']])
    flat=lambda v:sum(a for a,n in areas if abs(dot74(n,v))>.999)
    # The main base: the plane under the fasteners, without them the largest plane.
    fasten=max(ways(small),key=flat,default=None);base=fasten if fasten and flat(fasten)>0 else max(areas,default=[0,(0,0,1)])[1]
    whole=sum(f['area'] for f in shape['faces']) or 1
    curve=sum(x['share']*2*math.pi*x['r']*x['h'] for g in groups for x in g if x['kind']=='cyl' and not x['inner'] and not (x['share']<.3 and x['r']<.1*size[1]))/whole
    outside=['prism'] if curve<.01 else ['comb'] if curve>.1 else ['prism','comb']
    centre=[(a+b)/2 for a,b in box]
    for h in main:
        w=[c-dot74(centre,h['v'])*q-p for c,q,p in zip(centre,h['v'],h['o'])];h['off']=math.sqrt(dot74(w,w))/(size[0]/2)
    return dict(size=[round(x,2) for x in size],main=main,small=small,ways=ways(small),base=base,outside=outside,holes=holes)

OUT73=dict(prism='снаружи призматическая',comb='снаружи криволинейная или комбинированная')
def purpose73(signs,sub,name,mask=''):
    """signs: {code: what has chosen it}. Without codes only the known digits."""
    import os
    codes=list(signs);head=[[sub,'назначение выбрано вами: '+name]]
    if not codes:return dict(code='',mask=mask.ljust(6,'_'),why=head+[[mask,'базовое отверстие не найдено, дальше выберите ступень в дереве']],variants=[])
    return dict(code=codes[0] if len(codes)==1 else '',mask=os.path.commonprefix(codes).ljust(6,'_'),why=head+[[c,t] for c,t in signs.items()],variants=[dict(code=c) for c in codes])

def gasket73(flat):
    """754 by the signs of the flat part: they may be corrected by hand, then it is counted again."""
    import itertools
    signs={};doubt=flat.get('doubt') or {};keys=[k for k in ('form','convex') if k in doubt]
    for vals in itertools.product(*[[flat[k]]+list(doubt[k]) for k in keys]):
        f=dict(flat,**dict(zip(keys,vals)));hole=f['holes']!='no';straight=f['form'] in ('tri','quad','poly');curve=f['form']=='curve'
        bulge=True if f['form'] in ('tri','quad') else f['convex']
        c='7541'+('4' if straight else '5' if curve else '6')+str((5 if bulge else 7)+hole if curve else (1 if bulge else 4)+hole)
        signs.setdefault(c,('если ' if keys else '')+SAY74['form'][f['form']]+', '+SAY74['convex'][bool(bulge)]+', '+('отверстия есть' if hole else 'отверстий нет'))
    if len(signs)==1:signs={c:t[5:] if t.startswith('если ') else t for c,t in signs.items()}
    return purpose73(signs,'754','прокладка')

def purposes73(shape,flat=None):
    """{subclass: its code}: 731, 732, 733, 735, 743 for any part, 754 for a flat one (flat: its signs of 741)."""
    b=bases73(shape);H=b['main'];n=len(H);out={}
    # Along the base or not: a hole is along it when its axis lies in the plane.
    along=[abs(dot74(h['v'],b['base']))<.02 for h in H];upright=[abs(dot74(h['v'],b['base']))>.999 for h in H]
    par=all(abs(dot74(h['v'],H[0]['v']))>.999 for h in H);blind=[h['blind'] for h in H]
    how=lambda one,two,mix:one if all(blind) else two if not any(blind) else mix
    if n==1:say='базовое отверстие '+('глухое' if blind[0] else 'сквозное')+' Ø'+comma71(2*H[0]['r'])+', '+('параллельно' if along[0] else 'не параллельно')+' основной базе'
    else:say='базовых отверстий: '+str(n)+', '+('параллельны' if par else 'не параллельны')+' между собой'
    # 731: a body without a joint. The base may be flat, or the bore itself.
    signs={}
    for o in b['outside'] if n else ():
        four='7311' if o=='prism' else '7313'
        if n==1:c=four+('1' if along[0] else '2')+how('1','3','3')
        elif all(along):c=four+'4'+(how('1','3','6') if par else how('2','4','7'))
        elif not any(along):c=four+('5'+how('1','3','8') if all(upright) else '6'+(how('1','3','6') if par else how('2','4','7')))
        else:c=four+'7'+how('1','3','8')
        signs[c]='если основная база плоская: '+OUT73[o]+', '+say
        c=('7314'+('1' if o=='prism' else '5')+how('1','3','3')) if n==1 else '7314'+('2' if o=='prism' else '6')+(how('1','3','6') if par else how('2','4','7'))
        signs[c]='если основная база неплоская: '+OUT73[o]+', '+say.replace(', параллельно основной базе','').replace(', не параллельно основной базе','')
    out['731']=purpose73(signs,'731','корпус без разъёма','731')
    # 732: the joint is not seen in one part, so both its positions are given.
    signs={}
    for o in b['outside'] if n else ():
        end='1' if n==1 else '5' if par else '6'
        signs['7322'+('1' if o=='prism' else '2')+end]='если разъём не параллелен основной базе: '+OUT73[o]+', '+say
        if o=='prism':
            c=('73211'+(how('2','1','1') if n==1 else '7' if not par else how('6','5','6'))) if all(along) else ('73212'+('9' if n==1 else '3' if not par else how('2','1','2')))
        else:c='732131' if n==1 else '73215'+('4' if par else '5')
        signs[c]='если разъём параллелен основной базе: '+OUT73[o]+', '+say
    out['732']=purpose73(signs,'732','корпус с разъёмом','732')
    # 733: two bases, the case of nearly all brackets. Fasteners in several directions mean bases that are not parallel.
    two={'733121':'две плоские базы не параллельны','733111':'две плоские базы параллельны'}
    signs={'733121':two['733121']+': крепёжные отверстия идут в разных направлениях'} if len(b['ways'])>1 else {c:'если '+t for c,t in two.items()}
    out['733']=purpose73(signs,'733','опорная')
    any_='отверстия есть: '+str(len(b['holes'])) if b['holes'] else 'отверстий нет'
    out['735']=purpose73({'7352'+('1' if o=='prism' else '2')+('4' if b['holes'] else '3'):'из твёрдого материала, не откидная, без патрубков, '+OUT73[o]+', '+any_ for o in b['outside']},'735','крышка, короб')
    # 743: the arms are told by the place of the base hole.
    signs={}
    if n==1 and H[0]['off']>.35:signs={'743111':'одно плечо, если отверстие Ø'+comma71(2*H[0]['r'])+' без хомута','743112':'одно плечо, если отверстие Ø'+comma71(2*H[0]['r'])+' с хомутом'}
    elif n==1:signs={'743211':'два плеча на одной прямой, одно базовое отверстие Ø'+comma71(2*H[0]['r'])}
    elif n==2:signs={'74312'+('1' if par else '3'):'одно плечо, два базовых отверстия, если без хомута','74312'+('2' if par else '4'):'одно плечо, два базовых отверстия, если с хомутом'}
    out['743']=purpose73(signs,'743','рычаг','743')
    if n>2:out['743']['why'][-1][1]='базовых отверстий: '+str(n)+', число плеч выберите в дереве'
    if flat:out['754']=gasket73(flat)
    return b,out

def unflat73(shape,error,first='',ops=()):
    """A part that is neither turned nor flat: the window asks for its purpose. None when the refusal names another class."""
    if not shape or not shape['faces'] or any(first.startswith(x) for x in ('Прерывистый',)) or any(error.startswith(x) for x in ('Зубчатый','Контур вписан','Похоже на гнутую')):return None
    if any(str(x).startswith(('Пружина','Шестерня')) for x in ops):return None
    b,codes=purposes73(shape);L,B,H=b['size']
    return dict(kind=73,length=L,width=B,height=H,bases=[dict(d=round(2*h['r'],2),blind=h['blind']) for h in b['main']],reason=error[:1].lower()+error[1:].replace('.',','),purposes=codes)

def eskd_item73(f):
    return dict(features=f,code='',mask='73____',variants=[],why=[['73','не тело вращения; '+f['reason']],['?','назначение по форме не видно: его выбираете вы']])
