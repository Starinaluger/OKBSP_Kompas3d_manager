# ESKD classifier 7535: coil springs of wire (ОК 012-93). Compression, tension or torsion is not seen in the shape: the user chooses, as with class 73.
# OWN THRESHOLDS: the wire makes at least two turns; an end is bent when it is straight for more than the radius of the wire or leaves the coil.
def suggest753(shape,ops=(),box=None):
    import math
    E=shape['edges'];F=shape['faces'];named=any(str(x).startswith('Пружина') for x in ops)
    arcs=[e for e in E.values() if e['k']=='A'];whole=sum(f['area'] for f in F) or 1
    if not arcs or sum(f['area'] for f in F if f['kind'] in ('other','torus'))<.7*whole or len(F)>60:raise ValueError('Витков нет')
    w=sorted(e['r'] for e in arcs)[len(arcs)//2];cuts=[e for e in arcs if abs(e['r']-w)<.02*w]
    if len(cuts)<.6*len(arcs):raise ValueError('Витков нет')
    pts=[p for e in E.values() for p in e['pts']]
    box=box or [[min(p[k] for p in pts) for k in range(3)],[max(p[k] for p in pts) for k in range(3)]]
    lo,hi=box;size=[b-a for a,b in zip(lo,hi)];mid=[(a+b)/2 for a,b in zip(lo,hi)];best=None
    for k in range(3):
        i,j=[q for q in range(3) if q!=k]
        if abs(size[i]-size[j])>.03*max(size[i],size[j]):continue
        away=[math.hypot(e['c'][i]-mid[i],e['c'][j]-mid[j]) for e in cuts];spread=max(away)-min(away)
        if best is None or spread<best[0]:best=spread,k,size[i],[a for _,a in sorted(zip((e['c'][k] for e in cuts),away))]
    wire=whole/(2*math.pi*w)
    if not best:
        if not named:raise ValueError('Витков нет')
        return dict(kind=753,wire=round(2*w,2),length=round(max(size),2),diameter=round(sorted(size)[1],2),turns=0,shape='',ends='',purposes=springs753('',None,False,False))
    _,k,D,away=best;coil=D/2-w;turns=wire/(2*math.pi*coil) if coil>w/2 else 0
    if turns<2 and not named:raise ValueError('Витков нет')
    axis=[float(q==k) for q in range(3)]
    legs=any(f['kind']=='cyl' and abs(f['r']-w)<.02*w and f['area']>2*math.pi*w*w for f in F)
    on=[abs(a-coil)<.06*coil for a in away]
    form='cyl' if all(on) else 'cone' if not legs and abs(away[0]-away[-1])>.15*coil else 'cyl' if legs or any(on) else ''
    bent=legs or form=='cyl' and not (on[0] and on[-1])
    # A ground end is a plane across the axis, larger than the cut of the wire.
    ground=sum(f['kind']=='plane' and abs(dot74(f['n'],axis))>.999 and f['area']>1.3*math.pi*w*w for f in F)>=2
    two=sorted((f['area'] for f in F if f['kind']=='other'),reverse=True);double=len(two)>1 and two[1]>.6*two[0]
    return dict(kind=753,wire=round(2*w,2),length=round(size[k],2),diameter=round(D,2),turns=round(turns,1),shape=form,ends='bent' if bent else 'ground' if ground else 'plain',purposes=springs753(form,bent,ground,double))

def springs753(form,bent,ground,double):
    """{purpose: its code}. An unknown form leaves only the known digits."""
    names=dict(press='пружина сжатия',pull='пружина растяжения',turn='пружина кручения');end='концы отогнуты' if bent else 'концы не отогнуты';signs=dict(press={},pull={},turn={})
    if form=='cyl':
        signs['press']={'753514':end} if bent else {'753513':'крайние витки прижаты, торцы плоские'} if ground else {'753511':'если крайние витки не прижаты','753512':'если крайние витки прижаты, без торцовки'}
        signs['pull']={'753552':'если концы отогнуты в кольцо или полукольцо','753553':'если концы фасонной отгибки'} if bent else {'753551':end}
        one,both=('753572','753574') if bent else ('753571','753573')
        signs['turn']={one:'если навивка в одну сторону, '+end,both:'если навивка в разные стороны, '+end} if double else {one:'навивка в одну сторону, '+end}
    elif form=='cone':signs=dict(press={'753521':'если крайние витки не прижаты','753522':'если крайние витки прижаты'},pull={'753561':'коническая'},turn={'753586':'коническая'})
    res={}
    for key,five in (('press','75351'),('pull','75355'),('turn','75357')):
        res[key]=purpose73(signs[key],'7535',names[key],five if form=='cyl' else '7535')
        if not signs[key]:res[key]['why'][-1]=['7535','форма витков не определена, дальше выберите ступень в дереве']
        elif form:res[key]['why'].insert(1,[os_prefix753(signs[key])[:5],'цилиндрическая, гладкая' if form=='cyl' else 'коническая'])
    return res

def os_prefix753(codes):
    import os
    return os.path.commonprefix(list(codes))

def eskd_item753(f):
    say='Проволока Ø'+comma71(f['wire'])+', наружный Ø'+comma71(f['diameter'])+(', витков около '+comma71(f['turns'],1) if f['turns'] else '')
    return dict(features=dict(f,say=say),code='',mask='7535__',variants=[],why=[['7535','пружина из проволоки: '+say[0].lower()+say[1:]],['?','сжатие, растяжение или кручение по форме не видно: выбираете вы']])
