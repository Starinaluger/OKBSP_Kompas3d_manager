# Experimental ESKD classifier: safe copy, embodiments, class 71, the local base of codes and the address /class71.
# Flat parts are in 19-class74.py. Read-only, no changes to the model.
def copy71(src,dst):
    import zipfile
    if src.suffix.lower()!='.m3d' or not src.is_file() or dst.exists():
        raise ValueError('Нужен отдельный файл M3D')
    with zipfile.ZipFile(src) as source,zipfile.ZipFile(dst,'x') as out:
        for name in source.namelist():
            data=source.read(name)
            if name=='MetaProductInfo':
                xml=data.decode('utf16')
                xml=re.sub(r'(<property id="fullFileName" value=")[^"]+\.m3d"',lambda m:m[1]+dst.name+'"',xml,flags=re.I)
                if re.search(r'[a-z]:[\\/]|\\\\|\.\.[\\/]|[\\/][^"]+\.(?:m3d|cdw|spw)',xml,re.I):
                    raise ValueError('Есть внешние пути')
                data=xml.encode('utf16')
            elif name=='MetaInfo':
                # A part built inside an assembly keeps a link to it. The copy goes without it, the checks below still look at everything.
                xml=data.decode('utf16')
                cut=re.sub(r'<externalReference\b[^>]*\brelSource="[^"]*\.a3d"[^>]*/>','',xml,flags=re.I)
                if cut!=xml:data=cut.encode('utf16')
            out.writestr(name,data)
    with zipfile.ZipFile(dst) as z:
        if 'Sources' not in z.namelist() or re.sub(r'<\?xml[^>]+\?>','',z.read('Sources').decode('utf16')).strip():
            raise ValueError('Не удалось исключить внешние связи модели')
        for name in z.namelist():
            if name in ('Preview','FileInfo'):continue
            if name=='MetaProductInfo':
                for f in re.findall(r'"([^"]+\.(?:m3d|a3d|cdw|spw))"',z.read(name).decode('utf16'),re.I):
                    if Path(f).name!=f or (f!=dst.name and not f.lower().endswith('.cdw')):raise ValueError('Есть внешние ссылки')
                continue
            b=z.read(name).lower().replace(b'\0',b'')
            if re.search(rb'\.(?:m3d|a3d|cdw|spw|step|stp|x_t|frw|xls[x]?)(?![a-z0-9])',b):
                links=re.findall(r'relSource="([^"]+)"',z.read(name).decode('utf16')) if name=='MetaInfo' else []
                raise ValueError('Не прочитано: модель связана с файлом '+', '.join('«'+re.split(r'[\\/]',x)[-1]+'»' for x in dict.fromkeys(links))
                    +'. Чтобы не затронуть проект, копия не открывалась' if links else 'Не прочитано: внутри модели есть ссылка на другой файл, копия не открывалась')

def box71(doc):
    """Sizes of the solid in the axes of the model: (x1,y1,z1),(x2,y2,z2). The ends of the edges miss a round end of a part."""
    from win32com.client import CastTo
    boxes=[]
    try:
        for obj in CastTo(CastTo(doc,'IKompasDocument3D').TopPart,'IFeature7').ModelObjects(6) or ():
            body=CastTo(obj,'IFace').Body
            if not body or not body.IsSolid or body.BodyId in [b[0] for b in boxes]:continue
            got=CastTo(body,'IBody7').GetGabarit()
            if got[0]:boxes.append((body.BodyId,got[1:7]))
    except Exception:return None   # the length by the edges is left
    if not boxes:return None
    return [tuple(f(b[1][i+k] for b in boxes) for i in range(3)) for f,k in ((min,0),(max,3))]

def length71(L,v,box):
    """The box is in the axes of the model, so it is exact only for a part turned about one of them."""
    i=max(range(3),key=lambda i:abs(v[i]))
    return max(L,box[1][i]-box[0][i]) if box and abs(v[i])>1-1e-7 else L

def read_tree71(doc):
    from win32com.client import CastTo
    top=CastTo(doc,'IKompasDocument3D').TopPart
    feature=CastTo(top,'IFeature7')
    ops=[]
    for obj in feature.SubFeatures(0,True,True) or ():
        op=CastTo(obj,'IFeature7')
        if op.Valid and not op.Excluded:ops.append(op.Name)
    threads=[]
    ts=CastTo(top,'ISymbols3DContainer').Threads
    for i in range(ts.Count):
        th=CastTo(ts.Item(i),'IThread')
        if not th.Valid or CastTo(th,'IFeature7').Excluded or th.BaseObject is None:continue
        par=CastTo(th,'IThreadsParameters')
        threads.append(dict(ref=th.BaseObject.Reference,diameter=par.Diameter,pitch=par.Pitch,internal=par.Internal))
    def xyz(value):
        if not value[0]:raise ValueError('Нет координат')
        return value[1:]
    pts=[];bodies=set();whole=odd=0.
    faces=[]
    for obj in feature.ModelObjects(6) or ():
        face=CastTo(obj,'IFace')
        body=face.Body
        if not body or not body.IsSolid:continue
        bodies.add(body.BodyId)
        found=face.LimitingEdges   # one edge comes without a list
        edges=[CastTo(e,'IEdge') for e in (() if found is None else found if isinstance(found,(tuple,list)) else (found,))]
        points=[xyz(e.GetPoint(b)) for e in edges for b in [True,False]]
        pts.extend(points)
        size=face.GetArea(1);whole+=size
        if not face.IsCylinder:
            if not face.IsPlanar:odd+=size
            continue
        s=face.MathSurface
        u=(s.ParamUMin+s.ParamUMax)/2
        v=(s.ParamVMin+s.ParamVMax)/2
        faces.append(dict(ref=face.Reference,r=face.Radius,v=xyz(s.GetTangentVectorV(u,v)),p=xyz(s.GetPoint(u,v)),n=xyz(s.GetNormal(u,v)),span=(s.ParamUMin,s.ParamUMax),normal=face.NormalOrientation,
                          salient=face.IsSalient,pts=points))
    return dict(bodies=len(bodies),ops=ops,threads=threads,faces=faces,pts=pts,box=box71(doc),cones=odd>.02*whole)

def tree_geometry71(tree):
    from collections import defaultdict
    if tree['bodies']!=1 or not tree['pts']:raise ValueError('Нужна однотельная деталь')
    def dot(a,b):return sum(x*y for x,y in zip(a,b))
    def radial(p,v):return tuple(round(x-dot(p,v)*y,5) for x,y in zip(p,v))
    cyl=defaultdict(list);refs={}
    for face in tree['faces']:
        if not face['pts'] or not face['salient']:continue
        # MathSurface.Placement can be identity. Reconstruct axis from the actual cylindrical face.
        v=face['v']
        sign=1 if max(v,key=abs)>0 else -1
        v=tuple(round(sign*x,8) for x in v)
        r=face['r']
        centre=tuple(x-r*face['salient']*y for x,y in zip(face['p'],face['n']))
        key=v,radial(centre,v)
        z=[round(dot(p,v),5) for p in face['pts']]
        out=(face['salient']>0)==face['normal']
        cyl[key].append((round(r,5),min(z),max(z),out,len(z)//2))
        refs[face['ref']]=key,out
    return dict(enumerate(tree['pts'])),cyl,radial,dot,refs

def all_embodiments71(doc,measure,view=None):
    """Only for a temporary copy. Never reuse geometry across a switch."""
    from win32com.client import CastTo
    d=CastTo(doc,'IKompasDocument3D')
    def manager():return CastTo(d.TopPart,'IEmbodimentsManager')
    def switch(index):
        current=manager()
        if current.CurrentEmbodimentIndex!=index:
            current.SetCurrentEmbodiment(index)
        if manager().CurrentEmbodimentIndex!=index:
            raise ValueError('КОМПАС не переключил исполнение')
    original=manager().CurrentEmbodimentIndex
    count=manager().EmbodimentCount
    if count<1:raise ValueError('Нет доступных исполнений')
    items=[]
    try:
        for i in range(count):
            item=dict(index=i,mark='',name='');features=None;read=False
            items.append(item)
            try:
                switch(i)
                top=d.TopPart
                item.update(mark=top.Marking or '',name=top.Name or '')
                read=True;features=measure(i)
                if manager().CurrentEmbodimentIndex!=i:
                    read=False
                    raise ValueError('Во время измерения изменилось исполнение')
                item.update(eskd_item71(features))
            except Exception as exc:
                item['error']=str(exc) if isinstance(exc,ValueError) else 'Ошибка чтения исполнения: '+str(exc)[:150]
            # A refused part is shown too: its geometry tells why sooner than words.
            if view and read:item['view']=view(features)
    finally:
        switch(original)
    return items

def arcs72(faces,v):
    """(the angle taken by the faces around the axis v, the middle of the widest gap, the gap), degrees."""
    import math
    dot=lambda a,b:sum(x*y for x,y in zip(a,b))
    e=min(((1.,0.,0.),(0.,1.,0.),(0.,0.,1.)),key=lambda e:abs(dot(e,v)))
    a=tuple(x-dot(e,v)*y for x,y in zip(e,v));k=math.hypot(*a);a=tuple(x/k for x in a)
    b=(v[1]*a[2]-v[2]*a[1],v[2]*a[0]-v[0]*a[2],v[0]*a[1]-v[1]*a[0])
    parts=[]
    for f in faces:
        n=[f['salient']*x for x in f['n']]
        half=min(360.,math.degrees(abs(f['span'][1]-f['span'][0])))/2;mid=math.degrees(math.atan2(dot(n,b),dot(n,a)))%360
        if half>179.9:return 360.,0.,0.
        parts+=[(mid-half+t,mid+half+t) for t in (-360,0,360)]
    gap=(0.,0.);end=None
    for lo,hi in sorted(parts):
        if end is not None and lo>end and 0<=(lo+end)/2<360:gap=max(gap,(lo-end,(lo+end)/2))
        end=hi if end is None else max(end,hi)
    return 360-gap[0],gap[1],gap[0]

def sector71(tree,key,R,L):
    """A part of a ring or of a disc, class 72: the outer cylinder does not go round the axis. None for a whole body with flats and grooves."""
    import math
    if not all('span' in f for f in tree['faces']):return None
    v,o=key;mine=[]
    dot=lambda a,b:sum(x*y for x,y in zip(a,b))
    for f in tree['faces']:
        if not f['pts'] or not f['salient']:continue
        k=max(f['v'],key=abs);w=tuple(round((1 if k>0 else -1)*x,8) for x in f['v'])
        c=tuple(x-f['r']*f['salient']*y for x,y in zip(f['p'],f['n']));c=tuple(round(x-dot(c,w)*y,5) for x,y in zip(c,w))
        if math.dist(w,v)<1e-6 and math.dist(c,o)<.01:mine.append((f,(f['salient']>0)==f['normal'],[dot(p,v) for p in f['pts']]))
    out=[f for f,outer,z in mine if outer];angle,middle,gap=arcs72(out,v)
    inner=[(f,z) for f,outer,z in mine if not outer]
    ring=bool(inner) and max(z for f,q in inner for z in q)-min(z for f,q in inner for z in q)>.4*L
    inside=arcs72([f for f,z in inner],v) if inner else (0.,0.,0.)
    # A keyway or a flat leaves the bore whole; an open ring has the same gap inside.
    away=abs((inside[1]-middle+180)%360-180)
    opened=ring and gap>1 and inside[2]>gap*.8 and away<max(5,gap/4)
    if not (gap>=170 and (opened or not ring)) and not opened:return None
    ops=' '.join(tree.get('ops',()))
    sheet=bool(re.search('Обечайка|Согнуть|[Лл]истов',ops))
    walls={round(f['r'],2) for f,z in inner};radii={round(f['r'],2) for f in out}
    plain=ring and len(walls)==1 and len(radii)==1
    near=min(math.dist(tuple(x-dot(p,v)*y for x,y in zip(p,v)),o) for p in tree['pts'])
    radial=inside[0]>angle*.9 if ring else near<.05*R
    return dict(kind=72,length=round(L,5),diameter=round(2*R,5),angle=round(angle,1),ring=ring,radial=radial,step=len(radii)>1,sheet=sheet,
                # Made of a sheet for sure, or it may be: a thin even wall; a boss on a bent sheet may also be milled of a whole.
                doubt=bool(sheet and re.search('Элемент (?:выдавливания|вращения)',ops) or not sheet and plain and R-min(walls)<=.12*R),
                offAxis=0,threads=[])

def eskd_item72(f):
    a=float(f['angle']);half=abs(a-180)<=2;by=lambda *t:next((i+1 for i,x in enumerate(t) if a<=x+.05),len(t)+1)
    say='угол '+comma71(a,1)+'°';what='кольца' if f['ring'] else 'диска или вала'
    why=[['72','часть '+what+': наружный цилиндр охватывает '+comma71(a,1)+'° из 360°']]
    if a>=270:turned,name='72321','разрезная: кольцо с прорезью. Последнюю цифру выберите по базовому отверстию'
    elif half:turned,name='723374' if f['ring'] else '723375',say+', половина '+what
    elif f['radial'] or a>180:
        if f['ring']:turned='72332'+('7' if a>180 else str(by(45,60,90,120)));name='кольцевой сектор, '+say
        else:turned='72333'+('6' if a>180 else '1');name='некольцевой сектор, '+say
    elif f['ring']:turned,name='72335'+('2' if f['step'] else '1'),'кольцевой сегмент, срез по хорде, '+say
    else:turned,name='723361','некольцевой сегмент, срез по хорде, '+say
    bent='72341'+('7' if f['step'] else '4' if half else str(by(45,60,90,180)))
    bentName='обечайка из листа, '+('снаружи ступенчатая' if f['step'] else say)
    if f['ring'] and f['doubt']:
        codes=[bent,turned] if f['sheet'] else [turned,bent]
        signs={bent:'если согнута из листа: '+bentName,turned:'если точёная или фрезерованная: '+name}
        why+=[[c,signs[c]] for c in codes]
    else:
        codes=[bent if f['ring'] and f['sheet'] else turned];why.append([codes[0],bentName if codes[0]==bent else name])
    same=codes[0]
    while not all(c.startswith(same) for c in codes):same=same[:-1]
    full=len(codes)==1 and len(codes[0])==6
    f=dict(f,say='L '+comma71(f['length'])+', D '+comma71(f['diameter'])+', угол '+comma71(a,1)+'°')
    return dict(features=f,code=codes[0] if full else '',mask=same.ljust(6,'_'),why=why,variants=[dict(code=c) for c in codes])

def eskd_item71(features):
    if features.get('kind')==72:return eskd_item72(features)
    if features.get('kind')==745:return eskd_item745(features)
    if features.get('kind')==73:return eskd_item73(features)
    if features.get('kind')==721:return eskd_item721(features)
    if features.get('kind')==753:return eskd_item753(features)
    if features.get('kind')==74:return eskd_item74(features)
    if features.get('surface') or features.get('tube') or features.get('bore') in (7,8):return eskd_wide71(features)
    code=number71(features)
    return dict(features=features,code=code,why=why71(features,code))

def comma71(x,k=2):return f'{float(x):.{k}f}'.rstrip('0').rstrip('.').replace('.',',')

def why71(f,code):
    """[[step, what has chosen it]] for the code of number71."""
    ratio=float(f['length'])/float(f['diameter'])
    limit=dict(zip('135246',('не больше 0,5','больше 0,5, не больше 2','больше 2')*2))[code[2]];surface=f.get('surface','cyl')
    shape=('гладкая, без резьбы','гладкая, с резьбой','ступенчатая с одной стороны, без резьбы','ступенчатая с двух сторон, без резьбы','ступенчатая, с резьбой','с закрытыми уступами, без резьбы','с закрытыми уступами, с резьбой')[int(code[3])-1]
    if surface!='cyl':shape={'cone':'коническая','curve':'криволинейная'}.get(surface) or 'комбинированная, цилиндр с конусом или кривой, '+shape
    bore=('центрального отверстия нет','центральное отверстие глухое, без резьбы','центральное отверстие глухое, с резьбой','центральное отверстие сквозное гладкое, без резьбы','центральное отверстие сквозное ступенчатое, без резьбы','центральное отверстие сквозное, с резьбой','центральное отверстие сквозное, коническое, криволинейное или комбинированное, без резьбы','центральное отверстие сквозное, коническое, криволинейное или комбинированное, с резьбой')[int(code[4])-1]
    if code[2:4] in ('61','62') and code[4]=='5':bore='центральное отверстие сквозное, без резьбы'
    last=['отверстия вне оси есть'+(': '+str(f['offAxis']) if f.get('offAxis') else '') if f['holes'] else 'отверстий вне оси нет',
          'пазы или шлицы снаружи есть' if f['slots'] else 'пазов и шлицев снаружи нет']
    if code[2] not in '56' and not (code[2] in '24' and code[3] in '12'):last.append('кольцевые пазы на торцах есть' if f['end'] else 'кольцевых пазов на торцах нет')
    return [['71','тело вращения'],[code[:3],'L/D = '+comma71(ratio,3)+' — '+limit],[code[:4],'снаружи '+shape],[code[:5],bore],[code,', '.join(last)]]

def measure_direct71(doc,mode,seen=None):
    """seen takes the read data for the picture (19-class-view.py)."""
    seen={} if seen is None else seen
    def whole():
        seen['shape']=read_shape74(doc);return seen['shape']
    tree=None;first=None
    shape=None
    try:
        tree=seen['tree']=read_tree71(doc)
        # The faces are read whole only when a cone or a curve may matter.
        if tree.get('cones'):shape=whole()
    except Exception:
        if mode=='71':raise
    ops=(tree or {}).get('ops',());box=(tree or {}).get('box')
    def special():
        # A gear and a spring have their own classes. The reason of a refusal is of no use here.
        for call in (lambda:suggest721(shape),lambda:suggest753(shape,ops,box)):
            try:return call()
            except ValueError:pass
    if mode not in ('71','74') and tree is not None and (rows721(tree['faces']) or any(str(x).startswith(('Пружина','Шестерня')) for x in ops)):
        shape=shape or whole();found=special()
        if found:return found
    if mode!='74' and tree is not None:
        try:return suggest71(tree=tree,shape=shape)
        except ValueError as e:
            if mode=='71':raise
            first=e
    shape=shape or whole()
    try:
        flat=suggest74(shape,(tree or {}).get('threads',()))
        if flat.get('kind')==74:
            # The codes of the other purposes are a help: without them the code of the flat part stays.
            try:flat['purposes']=purposes73(shape,flat)[1]
            except Exception:pass
        return flat
    except ValueError as e:
        part=(special() if mode not in ('71','74') else None) or unflat73(shape,str(e),str(first or ''),ops)
        if part:return part
        if first is None:raise
        raise ValueError(f'71: {first}. 741: {e}')

STEP71=('.step','.stp')
def import_step71(app,path):
    """A STEP file as an unsaved part of the separate КОМПАС (as step_to_part in 19-step.py)."""
    from win32com.client import CastTo
    doc=app.Documents.Add(4,False)
    if not doc:raise ValueError('КОМПАС не создал деталь для STEP')
    try:
        options=CastTo(CastTo(doc,'IKompasDocument1').GetInterface(10131),'IAdditionConvertParameters')
        options.Format=-3;options.NeedCreateComponentsFiles=False;options.SaveResultDocument=False
        if not CastTo(doc,'IKompasDocument3D1').ConvertFromAdditionFormat(str(path),options):raise ValueError('КОМПАС не прочитал STEP')
        if CastTo(doc,'IKompasDocument3D').TopPart.Parts.Count:raise ValueError('В STEP сборка. Нужна одна деталь')
        return doc
    except Exception:
        doc.Close(0);raise

def isolated_app71(direct):
    import win32process,win32com.client as wc
    before=set(win32process.EnumProcesses())
    import time
    try:own=wc.DispatchEx('Kompas.Application.7' if direct else 'Kompas.Application.5')
    except Exception:raise ValueError('КОМПАС-3D не запустился. Без него модель не измерить, код можно выбрать в дереве')
    if direct:app=wc.gencache.EnsureDispatch(own)
    for attempt in range(40):
        h=app.MainWindowHandle if direct else own.ksGetHWindow
        hwnd=h() if callable(h) else h
        pid=win32process.GetWindowThreadProcessId(hwnd)[1] if hwnd else 0
        if pid:break
        time.sleep(.1)
    if not pid or pid in before:raise ValueError('Нет отдельного процесса КОМПАСа')
    if not direct:app=wc.gencache.EnsureDispatch(own.ksGetApplication7)
    if app.Documents.Count or app.Visible:raise ValueError('Новый процесс занят')
    return app,own

def export71(path,direct=False,mode='71',only=None):
    import win32com.client as wc
    app,own=isolated_app71(direct)
    try:
        app.HideMessage=1
        if not direct:
            lib=wc.gencache.EnsureModule('{0422828C-F174-495E-AC5D-D31014DBBE87}',0,1,0)
            k=lib.KompasObject(own._oleobj_)
        doc=import_step71(app,path) if path.suffix.lower() in STEP71 else app.Documents.Open(str(path),False,True)
        if not doc:raise ValueError('КОМПАС не прочитал копию')
        try:
            if only:return only(doc)   # 19-solid.py: the same careful opening for another reading
            seen={}
            def measure(index):
                seen.clear()
                if direct:return measure_direct71(doc,mode,seen)
                step=path.with_name(f'part-{index}.step')
                obj=k.TransferInterface(doc,1,0)
                par=obj.AdditionFormatParam()
                par.Init()
                par.format=3
                obj.SaveAsToAdditionFormat(str(step),par)
                # Only the faces of the model tell a part of a ring from the whole one.
                try:part=suggest71(tree=read_tree71(doc))
                except Exception:part={}
                return part if part.get('kind')==72 else suggest71(step,box=box71(doc))
            return all_embodiments71(doc,measure,viewer200(seen,lambda:read_shape74(doc,600)) if direct else None)
        finally:doc.Close(0)
    finally:
        if not app.Documents.Count and not app.Visible:app.Quit()

def geometry71(step):
    """Analytic surfaces of one KOMPAS STEP solid. No filenames, properties or markings."""
    from collections import defaultdict
    text=step.read_text(encoding='latin1')
    if not text.startswith('ISO-10303-21;') or 'END-ISO-10303-21;' not in text or text.count('MANIFOLD_SOLID_BREP(')!=1:
        raise ValueError('Нужна однотельная деталь')
    ent={i:(kind,arg,re.findall(r'#(\d+)',arg)) for i,kind,arg in re.findall(r'#(\d+)\s*=\s*(\w+)\(([^;]*)\);',text)}
    # A record of several types, #1=(A()B(...)), is a spline surface or a unit: known, but never a cylinder.
    for i in re.findall(r'#(\d+)\s*=\s*\(',text):ent.setdefault(i,('COMPLEX','',[]))
    def xyz(i):return tuple(map(float,ent[i][1].rsplit('(',1)[1].rstrip(')').split(',')))
    pts={i:xyz(ids[0]) for i,(kind,arg,ids) in ent.items() if kind=='VERTEX_POINT'}
    def dot(a,b):return sum(x*y for x,y in zip(a,b))
    def radial(p,v):return tuple(round(x-dot(p,v)*y,5) for x,y in zip(p,v))
    def axis(i):
        p,n=ent[i][2][:2]
        v=xyz(n)
        sign=1 if max(v,key=abs)>0 else -1
        v=tuple(round(x*sign,8) for x in v)
        return v,radial(xyz(p),v)
    cyl=defaultdict(list)
    for kind,arg,ids in ent.values():
        if kind!='ADVANCED_FACE':continue
        typ,data,refs=ent[ids[-1]]
        if typ!='CYLINDRICAL_SURFACE':continue
        key=axis(refs[0])
        edges=[ent[o][2][0] for f in ids[:-1] for o in ent[ent[f][2][0]][2]]
        zs=[round(dot(pts[t],key[0]),5) for e in edges for t in ent[e][2][:2]]
        r=round(float(data.split(',')[-1]),5)
        cyl[key].append((r,min(zs),max(zs),arg.endswith('.T.'),len(edges)))
    return pts,cyl,radial,dot,ent

def turned71(shape,key):
    """Cones and curved surfaces round the axis: dict(kind,a,b,ra,rb,outer) by their circles. Chamfers and roundings are among them too."""
    import math
    dot=lambda a,b:sum(x*y for x,y in zip(a,b))
    v,o=key;off=lambda p:tuple(x-dot(p,v)*y-z for x,y,z in zip(p,v,o));res=[]
    for f in shape['faces']:
        if f['kind'] not in ('cone','torus','other') or 'p' not in f:continue
        rings=[]
        for l in f['loops']:
            for r in l['edges']:
                e=shape['edges'][r]
                if e['k']!='A' or math.hypot(*off(e['c']))>.02:continue
                z=[dot(p,v) for p in e['pts']]
                if max(z)-min(z)<.01:rings.append((sum(z)/len(z),e['r']))
        if not rings:continue
        w=off(f['p']);rings=sorted(set(rings+[(dot(f['p'],v),math.hypot(*w))]))
        res.append(dict(kind='cone' if f['kind']=='cone' else 'curve',a=rings[0][0],b=rings[-1][0],ra=rings[0][1],rb=rings[-1][1],top=max(r for z,r in rings),outer=dot(w,f['n'])>0))
    return res

def axis71(shape):
    """The axis of a part without cylinders: that of its largest whole circle."""
    import math
    dot=lambda a,b:sum(x*y for x,y in zip(a,b));best=None
    for e in shape['edges'].values():
        if e['k']!='A' or math.dist(e['pts'][0],e['pts'][-1])>.01 or best and e['r']<=best['r']:continue
        best=e
    if not best:raise ValueError('Не найден наружный цилиндр')
    q=best['pts'];a=[x-y for x,y in zip(q[0],best['c'])];b=[x-y for x,y in zip(q[len(q)//4],best['c'])]
    v=(a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]);m=math.hypot(*v)
    if m<1e-9:raise ValueError('Не найден наружный цилиндр')
    k=max(v,key=abs);v=tuple(round((1 if k>0 else -1)*x/m,8) for x in v)
    return v,tuple(round(x-dot(best['c'],v)*y,5) for x,y in zip(best['c'],v))

def counted71(t,L,R):
    """Own thresholds: what is short along the axis, or a small bevel, is a chamfer or a rounding and is not counted."""
    return t['b']-t['a']>.12*L and not (abs(t['ra']-t['rb'])<=.12*R and t['b']-t['a']<=.3*R)

def suggest71(step=None,tree=None,box=None,shape=None):
    import math
    pts,cyl,radial,dot,refs=tree_geometry71(tree) if tree is not None else geometry71(step)
    # Pick the axis by the projected area of an outer cylindrical patch.
    axes=[(r*(b-a),k) for k,patches in cyl.items() for r,a,b,out,n in patches if out and b>a]
    if axes:_,key=max(axes)
    elif shape:key=axis71(shape)
    else:raise ValueError('Не найден наружный цилиндр')
    v,o=key
    turned=turned71(shape,key) if shape else []
    z=[dot(p,v) for p in pts.values()]+[x for t in turned for x in (t['a'],t['b'])]
    L=length71(max(z)-min(z),v,box or (tree or {}).get('box'))
    outer=sorted((a,b,r,n) for r,a,b,out,n in cyl.get(key,()) if out)
    if not outer and not any(t['outer'] for t in turned):raise ValueError('Не найден наружный цилиндр')
    round_=max((t[2] for t in outer),default=0);R=max([round_]+[t['top'] for t in turned if t['outer']])
    if R<=0 or L<=0 or max(math.dist(radial(p,v),o) for p in pts.values())>R+.01:
        raise ValueError('Контур выступает за цилиндр')
    part=tree and round_>=R-.01 and sector71(tree,key,R,L)
    if part:return part
    big=[t for t in turned if counted71(t,L,R)]
    # A ring groove on an end: a surface that looks outward stands inside a larger one, with a wall between them.
    walls=[(a,b,r) for r,a,b,out,n in cyl.get(key,()) if not out]
    over=lambda s,t:min(s[1],t[1])-max(s[0],t[0])>.001
    inside=[(s,w) for s in outer for w in walls if w[2]>s[2]+.01 and over(s,w) and any(t[2]>w[2]+.01 and over(s,t) and over(w,t) for t in outer)]
    hubs=[s for s,w in inside];grooves=[w for s,w in inside]
    outer=[t for t in outer if t not in hubs]
    if any(a<prev[1]-.001 for prev,(a,b,r,n) in zip(outer,outer[1:])):
        raise ValueError('Прерывистый обод. Проверьте класс и зубья')
    cones=[t for t in big if t['outer']]
    long=sum(b-a for a,b,r,n in outer);cone,curve=(sum(t['b']-t['a'] for t in cones if t['kind']==k) for k in ('cone','curve'))
    if long+cone+curve<.55*L:
        raise ValueError('Слишком мало цилиндрической поверхности')
    share=(cone+curve)/L
    # A short cylinder beside a cone is a step too when it stands out: a flange or a journal.
    ends=[r for t in cones for r in (t['ra'],t['rb'])];step=any(min(abs(r-q) for q in ends)>.12*R for a,b,r,n in outer) if ends else False
    surface='cyl' if not cones else 'comb' if long>.1*L or step or cone and curve else 'cone' if cone else 'curve'
    line=sorted([(a,b,r,r) for a,b,r,n in outer]+[(t['a'],t['b'],t['ra'],t['rb']) for t in cones]) if cones else [(a,b,r,r) for a,b,r,n in outer]
    profile=[r for a,b,p,q in line for r in ((p,) if p==q else (p,q))]
    def form(profile):
        groove=any(r<min(max(profile[:i]),max(profile[i+1:]))-.001 for i,r in enumerate(profile) if 0<i<len(profile)-1)
        return 6 if groove else 1 if len(set(profile))==1 else 4 if R>max(profile[0],profile[-1])+.001 else 3
    shape_=form(profile) if surface in ('cyl','comb') else 1
    if surface=='comb' and shape_==1:shape_=3
    inner=[(a,b,r) for a,b,r in walls if (a,b,r) not in grooves]
    taper=[t for t in big if not t['outer']]
    bore=1
    if inner or taper:
        # Chamfers can leave short gaps at the ends. A blind bore can look similar.
        tol=min(L*.2,2.);low=min([t[0] for t in inner]+[t['a'] for t in taper]);high=max([t[1] for t in inner]+[t['b'] for t in taper])
        bore=2 if low>min(z)+tol or high<max(z)-tol else 7 if taper else 5 if len({t[2] for t in inner})>1 else 4
    used={}
    for t in (tree or {}).get('threads',()):
        if refs.get(t['ref'])!=(key,not t['internal']):continue
        if t['diameter']<=0 or t['pitch']<=0:continue
        used[t['ref']]=t
        if t['internal']:bore=3 if bore in (2,3) else 8 if bore in (7,8) else 6
        else:shape_=2 if shape_ in (1,2) else 7 if shape_ in (6,7) else 5
    count=sum(1 for k,patches in cyl.items() if k!=key and any(not out and n==2 for r,a,b,out,n in patches))
    holes=count>0
    slots=any(n>2 for a,b,r,n in outer)
    found=dict(offAxis=count,threads=list(used.values()),length=round(L,5),diameter=round(2*R,5),shape=shape_,bore=bore,slots=slots,holes=holes,end=bool(hubs))
    if surface!='cyl':found.update(surface=surface,share=round(share,3))
    # A cone or a curve that is a small part of the length may be left out: then the outside is cylindrical.
    if surface=='comb' and share<1/3 and outer:found['plain']=form([r for a,b,r,n in outer])
    r=[t[2] for t in inner]
    if surface=='cyl' and not slots and not holes and not hubs and shape_ in (1,2) and bore==4 and len(set(r))==1 and L>=6*R and R-r[0]<=.3*R:found['tube']=True
    return found

def number71(f):
    length,diameter=float(f['length']),float(f['diameter'])
    if not (0<length<1e6 and 0<diameter<1e6):raise ValueError('Проверьте L и D')
    ratio=length/diameter
    sub=1 if ratio<=.5 else 3 if ratio<=2 else 5
    shape,bore,surface=int(f['shape']),int(f['bore']),f.get('surface','cyl')
    if not 1<=shape<=7 or not 1<=bore<=8 or surface not in ('cyl','cone','curve','comb'):raise ValueError('Проверьте признаки')
    ends=sub!=5
    if surface!='cyl':
        # 712, 714, 716: the outside is a cone, a curve or a combination; only the combination asks for the steps and the grooves on the ends.
        sub+=1
        if surface!='comb':
            shape=1 if surface=='cone' else 2;ends=False
            if sub==6 and bore in (4,7):bore=5
        elif shape<3:shape=3
    if bore==8 and sub!=6 or bore==8 and surface in ('cone','curve'):bore=6
    last=1+int(bool(f['holes']))+2*int(bool(f['slots']))
    if ends and f['end']:last+=4
    return f'71{sub}{shape}{bore}{last}'

def eskd_wide71(f):
    """Cones, curves and tubes: there is no form for them in the window, so the codes come with the reasons, as for class 72."""
    code=number71(f);way=why71(f,code);codes=[code];signs={}
    if f.get('tube'):
        other='72314' if f['threads'] else '72311';codes.append(other)
        signs={code:'если это втулка или ось с отверстием',other:'если отрезана от трубы, торцы перпендикулярны'}
    elif f.get('plain'):
        clean={k:x for k,x in f.items() if k!='surface'};threaded=int(f['shape']) in (2,5,7);p=int(f['plain'])
        other=number71(dict(clean,shape={1:2,6:7}.get(p,5) if threaded else p,bore=min(int(f['bore']),7)))
        codes.append(other);signs={code:'если учитывать конус или скругление: '+comma71(100*f['share'],0)+' % длины',other:'если считать их фаской'}
    same=codes[0]
    while not all(c.startswith(same) for c in codes):same=same[:-1]
    why=way if len(codes)==1 else ([r for r in way if same.startswith(r[0])] or [['7','тело вращения, L/D = '+comma71(float(f['length'])/float(f['diameter']),3)]])+[[c,signs[c]] for c in codes]
    return dict(features=dict(f,kind=72,say='L '+comma71(f['length'])+', D '+comma71(f['diameter'])),code=code if len(codes)==1 else '',mask=same.ljust(6,'_'),
                why=why,variants=[dict(code=c) for c in codes])

def measure_copy71(src,direct,mode='71',only=None):
    import shutil,tempfile,time
    folder=Path(tempfile.mkdtemp(prefix='okbsp71-'))
    try:
        if src.suffix.lower() in STEP71:
            path=folder/'part.step';shutil.copyfile(src,path)
        else:
            path=folder/'part.m3d';copy71(src,path)
        return export71(path,direct,mode,only) if only else export71(path,direct,mode)
    finally:
        # Windows can still hold the working directory briefly after Quit.
        for attempt in range(31):
            try:
                shutil.rmtree(folder)
                break
            except FileNotFoundError:break
            except PermissionError:
                # The files are gone, only the empty folder is still held: a measured result is not thrown away for it.
                if attempt==30:
                    if any(folder.iterdir()):raise
                    break
                time.sleep(.1)

SITE74='https://classinform.ru/ok-eskd/'
guide_wait74={}
# The classes of assemblies and products: only names, no pictures. The names are in OTHER74 of 05-class-tree.js.
OTHER74='04 06 10 16 20 27 28 29 30 31 32 33 38 40 41 42 43 44 45 47 48 49 52 56 61 62 63 64 65 66 67 68 69 70'.split()
def guide_page74(text,code):
    """A page of the classifier: the names of the way to this step and of the steps below it."""
    import html
    def clean(s):return re.sub(r'\s+',' ',html.unescape(re.sub(r'<[^>]+>','',s)).replace('\xad','')).strip()
    names={}
    for n,s in re.findall(r'kod-(\d{2,6})\.html"[^>]*>(.*?)</a>',text,re.S):
        s=clean(s)
        if s and not re.fullmatch(r'[-»\s]*\d+',s) and (code.startswith(n) or n.startswith(code) and len(n)==len(code)+1):names.setdefault(n,s)
    own=re.search(r'<h3>\s*'+code+r'\s*</h3>.*?<h3>(.*?)</h3>',text,re.S)
    if own:names[code]=clean(own[1])
    # 740 and the like are for documents, not for parts.
    items=[dict(code=n,name=names[n]) for n in sorted(names) if len(n)==len(code)+1 and not (len(n)==3 and n[2]=='0')]
    return dict(code=code,way=[dict(code=code[:k],name=names.get(code[:k],'')) for k in range(2,len(code)+1)],items=items)

def site74(path,limit=2_000_000):
    """One file of the site: its bytes, None when there is no such file, OSError when the site is out of reach."""
    import urllib.request,urllib.error,time
    # Without a network every click must not wait again.
    if time.time()<guide_wait74.get('until',0):raise OSError('offline')
    for last in (False,True):
        try:
            with urllib.request.urlopen(urllib.request.Request(SITE74+path,headers={'User-Agent':'Mozilla/5.0'}),timeout=6) as r:return r.read(limit)
        except urllib.error.HTTPError as e:
            if e.code==404:return None
            guide_wait74['until']=time.time()+60;raise
        except (OSError,ValueError) as e:
            # A connection is dropped now and then: one more try, then a pause.
            if last:guide_wait74['until']=time.time()+15;raise OSError(str(e))
            time.sleep(.5)

def keep_file74(path,data):
    try:
        path.parent.mkdir(parents=True,exist_ok=True)
        part=path.with_name(uuid.uuid4().hex+'.part');part.write_bytes(data);part.replace(path)
    except OSError:pass

keep_state74=dict(run=False,done=0,total=0,error='')
def names71():
    """The names of the steps are one for the manager and the classifier alone."""
    return (main200 if globals().get('solo200') else storage)/'Классификатор ЕСКД'

def keep_all74(pause=1.5):
    """All the steps of the classes of parts down to the sixth digit: the tree itself then says which codes exist (ОК 012-93). The site asks for 1,5 s between the requests (robots.txt). What is here already is not asked again."""
    import time
    s=keep_state74
    def step(path,ask):
        if s.get('stop'):raise InterruptedError
        had=path.is_file()
        for wait in (20,60,None):
            try:
                got=ask()
                if not (isinstance(got,dict) and got.get('offline')):break
            except OSError:pass
            if wait is None or not pause:raise OSError('offline')
            for _ in range(wait):
                if s.get('stop'):raise InterruptedError
                time.sleep(1)
            guide_wait74.clear()
        if not had:time.sleep(pause)
        return got
    def page(code):
        s['read']=s.get('read',0)+1
        return [x['code'] for x in step(names71()/(code+'.json'),lambda:guide74(code))['items']]
    try:
        groups=[g for c in ('74','71','73','75','72','76') for sub in page(c) for g in page(sub)]
        fives=[f for g in groups for f in page(g)]
        s['total']=len(fives);codes=0
        for f in fives:
            codes+=len(page(f));s['done']+=1
        keep_file74(names71()/'Все коды.json',json.dumps(dict(groups=len(groups),codes=codes)).encode())
    except InterruptedError:pass
    except Exception:s['error']='Нет связи с classinform.ru. Скачанное сохранено, остальное можно докачать позже'
    finally:s['run']=False

def keep74(act):
    import threading
    s=keep_state74
    if act=='start' and not s['run']:
        guide_wait74.clear();s.update(run=True,done=0,total=0,read=0,error='',stop=False)
        threading.Thread(target=keep_all74,daemon=True).start()
    elif act=='stop':s['stop']=True
    folder=names71()
    return dict(run=s['run'] and not s.get('stop'),read=s.get('read',0),done=s['done'],total=s['total'],error=s['error'],full=(folder/'Все коды.json').is_file())

def answer74(handler):
    """GET /eskd74/741.json: a step of the classifier."""
    found=re.fullmatch(r'/eskd74/(\d{2,5})\.json',handler.path)
    try:
        if not found:raise ValueError
        return handler.reply(200,json.dumps(guide74(found[1]),ensure_ascii=False),'application/json')
    except (ValueError,OSError):return handler.reply(404,'')

def guide74(code):
    """Steps of the classifier for the tree. Only the digits go to the site; a page read once is kept on this computer, never in the project."""
    if not re.fullmatch(r'\d{2,5}',code) or not ('71'<=code[:2]<='76' or code[:2] in OTHER74):raise ValueError('Такого класса в классификаторе нет')
    kept=names71()/(code+'.json')
    try:
        got=json.loads(kept.read_text('utf8'))
        if got.get('code')==code and got.get('items'):return got
    except (OSError,ValueError,AttributeError):pass
    try:page=site74('kod-'+code+'.html')
    except OSError:return dict(code=code,way=[],items=[],offline=True)
    if page is None:return dict(code=code,way=[],items=[])
    got=guide_page74(page.decode('cp1251','replace'),code)
    if got['items']:keep_file74(kept,json.dumps(got,ensure_ascii=False).encode('utf8'))
    return got

def measured71(params,src):
    mode=params.get('mode','71')
    if mode not in ('auto','71','74'):raise ValueError('Неизвестный режим')
    items=measure_copy71(src,params.get('method')=='tree',mode)
    wanted=params.get('emb',0)
    first=next((x for x in items if x['index']==wanted),items[0])
    # The geometry goes once, with its execution.
    return dict({k:v for k,v in first.items() if k!='view'},embodiments=items)

def model_class71(params,path,name=''):
    """A model dropped on the window: from any folder, the project is not needed. same: the key of the very same file of the project."""
    name=name or path.name;picture=None;got=measured71(params,path)
    if path.suffix.lower() in STEP71:
        # The names inside a STEP file are of the program that made it: the name of the file says more.
        stem=re.sub(r'\.[^.]+$','',name);code=(re.match(r'[^\s.]+\.\d{6}\.\d{3}(?:-\d{2,3})?(?!\d)',stem) or [''])[0]
        own=dict(mark=code,name=stem[len(code):].strip(' -_'))
        got.update(own)
        for x in got['embodiments']:x.update(own)
    else:picture=model_thumb(path)
    return dict(got,same=same_file71(path,name),
                picture='data:image/jpeg;base64,'+base64.b64encode(picture).decode() if picture else '')

def same_file71(path,name):
    for key in {r.get('file') for r in snapshot.get('rows',[]) if r.get('file')}:
        own=Path(snapshot['files'].get(key,''))
        try:
            if own.name.casefold()==name.casefold() and own.stat().st_size==path.stat().st_size and read_shared200(own)==read_shared200(path):return key
        except OSError:pass
    return ''

def upload71(handler):
    """POST /classModel71: the body is the file itself, X-Model says its name and how to measure. It lives in Temp while it is measured."""
    import shutil,tempfile
    size=int(handler.headers.get('Content-Length',0));params=json.loads(unquote(handler.headers.get('X-Model','')))
    name=re.split(r'[\\/]',str(params.get('name','')))[-1]
    kind=Path(name).suffix.lower()
    if kind not in ('.m3d',*STEP71) or not 0<size<=400_000_000:raise ValueError('Нужна деталь .m3d или .step')
    folder=Path(tempfile.mkdtemp(prefix='okbsp71-in-'))
    try:
        path=folder/('model'+kind)
        with path.open('wb') as out:
            while size:
                part=handler.rfile.read(min(size,1<<20))
                if not part:raise ValueError('Модель пришла не полностью. Перетащите её ещё раз')
                out.write(part);size-=len(part)
        return model_class71(params,path,name)
    finally:shutil.rmtree(folder,ignore_errors=True)

def class_action71(params):
    if 'keep' in params:return keep74(str(params['keep']))
    if 'take' in params or 'give' in params and globals().get('solo200'):return given_action71(params)
    if 'features' in params:
        f=params['features']
        if f.get('kind')==74 and f.get('purposes'):f['purposes']['754']=gasket73(f)
        return eskd_item71(f)
    elif 'code' in params:
        code=str(params['code'])
        if not re.fullmatch(r'7[1-6][1-9][0-9]{3}',code):raise ValueError('Нужен шестизначный код детали классов 71–76')
    elif 'given' in params:
        # Only by the number in the list: the paths come from «Классификатор.exe», never from a page.
        return model_class71(params,given71[int(params['given'])])
    else:
        key=params.get('file')
        if not key or params.get('project')!=snapshot.get('project') or not any(
                r.get('file')==key for r in snapshot.get('rows',[])):
            raise ValueError('Обновите выбор детали')
        src=Path(snapshot['files'][key])
        if src.resolve()!=src or not src.is_relative_to(rootfile().parent):
            raise ValueError('Нужна деталь внутри проекта')
        return measured71(params,src)
    return dict(code=code,features=None)

