# ESKD classifier: the faces and the edges of a measured part for the picture beside «Почему этот код» (js/05-class-view.js). Plain data of read_shape74 only.
# Every face gets one tag, by the same rules that gave the code: base; step, slot, end; bore, off; tin, tout, toff (threads); skip (left out
# by the rules); '' — nothing is said about it. The picture explains the found signs, it is not a new source of them.
RANK200=('tin','tout','toff','bore','off','end','slot','step','skip','base','')

def neighbours200(shape):
    """{ref of a face: refs of the faces beside it}."""
    owners={}
    for x in shape['faces']:
        for r in {r for l in x['loops'] for r in l['edges']}:owners.setdefault(r,[]).append(x['ref'])
    beside={x['ref']:set() for x in shape['faces']}
    for refs in owners.values():
        for a in refs:beside[a].update(b for b in refs if b!=a)
    return beside

def walls200(shape,groups):
    """{ref: is it a wall of a hole} for round faces: only the radii that go round the axis, not a rounding that shares it."""
    refs=set()
    for g in holes74(groups):
        turn={}
        for x in g:
            if x['inner']:turn[round(x['r'],3),x['kind']]=turn.get((round(x['r'],3),x['kind']),0)+(x['share'] if x['kind']=='cyl' else 1)
        refs.update(x['ref'] for x in g if x['inner'] and turn[round(x['r'],3),x['kind']]>.45)
    return refs

def round_marks200(f,shape,tree):
    """A turned part: tags by the axis of suggest71."""
    import math
    pts,cyl,radial,dot,refs=tree_geometry71(tree)
    axes=[(r*(b-a),k) for k,patches in cyl.items() for r,a,b,out,n in patches if out and b>a]
    key=max(axes)[1] if axes else axis71(shape);v,o=key
    R,L=f['diameter']/2,f['length'];E=shape['edges'];tags={}
    off=lambda p:math.dist(tuple(x-dot(p,v)*y for x,y in zip(p,v)),o)
    allz=[dot(p,v) for e in E.values() for p in e['pts']];low,high=min(allz),max(allz)
    mine=[t for t in cyl.get(key,())];top=max((r for r,a,b,out,n in mine if not out),default=0)
    around=lambda r,a,b:any(q>r+.01 and out and min(b,d)-max(a,c)>.001 for q,c,d,out,n in mine)
    holes=walls200(shape,round74(shape,None));beside=neighbours200(shape);bored=set()
    # The round faces first: a flat one belongs to a hole only when nothing but the walls of the hole is beside it.
    for x in sorted(shape['faces'],key=lambda x:x['kind']=='plane'):
        ref=x['ref'];tag='';P=[p for l in x['loops'] for r in l['edges'] for p in E[r]['pts']]
        if not P:continue
        z=[dot(p,v) for p in P]
        if ref in refs:
            k,out=refs[ref]
            if k!=key:tag='' if out else 'off' if ref in holes else 'slot' if f.get('slots') else ''
            elif out:tag='end' if f.get('end') and around(x['r'],min(z),max(z)) else 'base' if x['r']>R-.01 else 'step'
            else:tag='end' if f.get('end') and x['r']>top-.01 and any(out and r<x['r']-.01 and min(b,max(z))-max(a,min(z))>.001 for r,a,b,out,n in mine) else 'bore'
        elif x['kind']=='plane':
            q=[off(p) for p in P]
            if abs(dot(x['n'],v))>.999:
                if beside[ref] and beside[ref]<=holes and not beside[ref]&bored:tag='off'
                elif beside[ref] and beside[ref]<=bored|holes:tag='bore'
                elif min(abs(z[0]-low),abs(z[0]-high))<.01:tag='base'
                else:tag='step'
            elif f.get('slots') and max(q)>top+.01:tag='slot'
        else:
            t=turned71(dict(shape,faces=[x]),key)
            if t:tag=('base' if t[0]['outer'] else 'bore') if counted71(t[0],L,R) else 'skip'
            elif ref in holes:tag='off'
            if t and not t[0]['outer']:bored.add(ref)
        if ref in refs and refs[ref]==(key,False):bored.add(ref)
        tags[ref]=tag
    return tags,v

def flat_marks200(f,shape):
    """A flat part of 741: the main planes with the outer contour, what stands on them, the holes and what is left out."""
    import math
    flat=flatten74(shape);d=flat['d'];E=flat['E'];low,high=flat['z'];tags={}
    inner=walls200(shape,round74(shape,flat));beside=neighbours200(shape)
    raw=outline74(flat)[0][1];left,_=corners74(raw,f['width'],(.1,.2))
    same=lambda a,b:abs(math.sin(a['h0']-b['h0']))<.01 and abs((b['a'][0]-a['a'][0])*math.sin(a['h0'])-(b['a'][1]-a['a'][1])*math.cos(a['h0']))<.02
    cut=[e for e in raw if e['k'] in 'LA' and not any(s['k']==e['k'] and (math.dist(s['c'],e['c'])<.02 and abs(s['r']-e['r'])<.02 if 'c' in e and 'c' in s else same(e,s)) for s in left)]
    def cornered(q):
        for e in cut:
            if e['k']=='A' and 'c' in e:
                near=all(abs(math.dist(p,e['c'])-e['r'])<.02 for p in q)
            else:near=all(abs((p[0]-e['a'][0])*math.sin(e['h0'])-(p[1]-e['a'][1])*math.cos(e['h0']))<.02 for p in q)
            if near and all(math.dist(p,e['a'])+math.dist(p,e['b'])<2*math.dist(e['a'],e['b'])+.05 for p in q):return True
    levels={}   # edge: [(z of a flat face, its side, is the edge on its outer loop, is it a main plane)]
    for g in flat['F']:
        if not g['flat']:continue
        z=sum(g['z'])/2;side=1 if g['n']>0 else -1;main=abs(z-(high if side>0 else low))<.02
        for l in g['f']['loops']:
            for r in l['edges']:levels.setdefault(r,[]).append((z,side,l['outer'],main))
    for g in flat['F']:
        x=g['f'];ref=x['ref'];loops=[r for l in x['loops'] for r in l['edges']];q=[flat['P'](p) for r in loops for p in shape['edges'][r]['pts']];tag=''
        if ref in inner:tag='off'
        elif g['flat']:
            z=sum(g['z'])/2
            if min(abs(z-high) if g['n']>0 else 9e9,abs(z-low) if g['n']<0 else 9e9)<.02:tag='base'
            elif beside[ref] and beside[ref]<=inner:tag='off'
            elif f['steps'] or f['grooves']:tag='step'
        elif abs(g['n'])<.02:
            near=[t for r in loops for t in levels.get(r,())]
            # A riser stands on a lower level and goes out from it.
            if any(not m and (g['z'][1]>z+.01 if s>0 else g['z'][0]<z-.01) for z,s,o,m in near):tag='step' if f['steps'] or f['grooves'] else ''
            elif cornered(q):tag='skip'
            elif any(m and not o for z,s,o,m in near):tag='off' if f.get('other') else 'step' if f['grooves'] else ''
            elif near:tag='base'
        elif g['z'][1]-g['z'][0]<.3*f['height']+.02:tag='skip'
        tags[ref]=tag
    return tags,d

def marks200(f,shape,tree=None):
    """({ref of a face: tag}, the direction that looks along the part or up from it)."""
    f=f or {};threads={t['ref']:t for t in (tree or {}).get('threads',())};kind=f.get('kind')
    if kind in (None,72) and 'diameter' in f and tree:tags,v=round_marks200(f,shape,tree)
    elif kind==74:tags,v=flat_marks200(f,shape)
    else:
        # The purpose is chosen by the user: only what is seen for sure.
        tags={};v=None
        try:b=bases73(shape)
        except (ValueError,ZeroDivisionError):b=None
        if b:
            v=b['base'];main=[(h['v'],h['o']) for h in b['main']] if kind==73 else []
            groups=round74(shape,None);walls=walls200(shape,groups)
            for g in holes74(groups):
                big=any(abs(dot74(g[0]['v'],w))>.9999 and sum((p-q)**2 for p,q in zip(g[0]['o'],o))<4e-4 for w,o in main)
                for x in g:
                    if x['ref'] in walls:tags[x['ref']]='bore' if big else 'off'
            if kind in (73,745):
                planes=[x for x in shape['faces'] if x['kind']=='plane' and abs(dot74(x['n'],v))>.999];top=max((x['area'] for x in planes),default=0)
                for x in planes:
                    if x['area']>.5*top:tags[x['ref']]='base'
    for ref,t in threads.items():
        if tags.get(ref) in ('bore','off'):tags[ref]='tin' if tags[ref]=='bore' else 'toff'
        elif tags.get(ref) in ('base','step'):tags[ref]='tout'
    return tags,v

def pack200(names,solid,lines):
    """The numbers for the page. solid: (number of the tag, points, normals, order), lines: (tag, tag, points)."""
    import math,base64
    from array import array
    every=[p for s in solid for p in s[1]]
    box=[(min(p[i] for p in every),max(p[i] for p in every)) for i in range(3)]
    mid=[(a+b)/2 for a,b in box];scale=30000/(math.dist([a for a,b in box],[b for a,b in box])/2 or 1)
    put=lambda p:[max(-32767,min(32767,round((c-m)*scale))) for c,m in zip(p,mid)]
    pos,nor,order=array('h'),array('b'),array('I');faces=[];start=0
    for tag,points,normals,numbers in solid:
        for p in points:pos.extend(put(p))
        for n in normals:nor.extend([max(-127,min(127,round(127*c))) for c in n])
        order.extend([start+int(i) for i in numbers]);start+=len(points);faces.append([tag,len(points),len(numbers)])
    line=array('h');edges=[]
    for a,b,q in lines:
        for p in q:line.extend(put(p))
        edges.append([a,b,len(q)])
    pack=lambda x:base64.b64encode(x.tobytes()).decode()
    if start<65536:order=array('H',order)
    used=sorted({s[0] for s in solid})
    return dict(origin=mid,mmPerUnit=1/scale,bounds=[b-a for a,b in box],tags=names,used=[names[i] for i in used if names[i]],faces=faces,edges=edges,pos=pack(pos),nor=pack(nor),order=pack(order),line=pack(line))

def view200(f,shape,tree=None,limit=150000):
    """The part for the picture. tags — names, used — those of this part; faces — [tag, vertices, numbers of the order] one after another;
    edges — [tag, tag, points]; pos, nor, order, line — the numbers in base64 (int16, int8, uint16 or uint32, int16)."""
    import math
    if not shape or not shape['faces'] or not shape['edges']:return None
    if not any(x.get('mesh') for x in shape['faces']):return dict(skip='КОМПАС не отдал поверхности детали')
    try:tags,v=marks200(f,shape,tree)
    except (ValueError,KeyError,IndexError,ZeroDivisionError,TypeError):tags,v={},None
    # The picture stands on the main plane, a turned part lies along its axis.
    turned=bool(v) and (f or {}).get('kind') in (None,72)
    v=v or (0,0,1);m=math.sqrt(dot74(v,v));v=tuple(x/m for x in v)
    a=min(((0,0,1),(0,1,0),(1,0,0)),key=lambda w:abs(dot74(w,v)));k=dot74(a,v);x=[p-k*q for p,q in zip(a,v)];m=math.sqrt(dot74(x,x));x=tuple(p/m for p in x)
    y=(v[1]*x[2]-v[2]*x[1],v[2]*x[0]-v[0]*x[2],v[0]*x[1]-v[1]*x[0]);axes=(v,x,y) if turned else (x,y,v)
    turn=lambda p:[p[0]*w[0]+p[1]*w[1]+p[2]*w[2] for w in axes]
    names=list(RANK200);solid=[];count=0
    for face in shape['faces']:
        if not face.get('mesh'):continue
        points,order,normals=face['mesh'];count+=len(points)//3
        if count>limit:return dict(skip='Деталь слишком сложная для показа')
        three=lambda q:[turn(q[i:i+3]) for i in range(0,len(q),3)]
        solid.append((names.index(tags.get(face['ref'],'')),three(points),three(normals),order))
    owners={}
    for face in shape['faces']:
        for r in {r for l in face['loops'] for r in l['edges']}:owners.setdefault(r,[]).append(names.index(tags.get(face['ref'],'')))
    lines=[]
    for r,e in shape['edges'].items():
        if r not in owners:continue
        q=[turn(p) for p in e['pts']];n=len(q)-1
        if e['k']=='A' and n<48:
            # КОМПАС gives some circles with few points: the others are put on the same circle.
            c=turn(e['c']);full=[q[0]];parts=-(-48//n)
            for a,b in zip(q,q[1:]):
                for i in range(1,parts):
                    w=[x+(y-x)*i/parts-z for x,y,z in zip(a,b,c)];m=math.sqrt(dot74(w,w))
                    if m>.3*e['r']:full.append([z+x*e['r']/m for x,z in zip(w,c)])
                full.append(b)
            q=full
        lines.append((owners[r][0],owners[r][-1],q))
    return pack200(names,solid,lines)

def viewer200(seen,read):
    """For all_embodiments71: the picture of the execution just measured. The faces are read here only when the measuring did not need them,
    and not longer than a few seconds for all executions."""
    import time
    spent=[0.]
    def view(features):
        try:
            shape=seen.get('shape')
            if shape is None:
                if spent[0]>6:return dict(skip='Геометрия этого исполнения не прочитана: у детали много исполнений')
                start=time.time()
                try:shape=read()
                finally:spent[0]+=time.time()-start
            return view200(features,shape,seen.get('tree'))
        except Exception as e:return dict(skip=str(e) if isinstance(e,ValueError) else 'Геометрия не прочитана')
    return view