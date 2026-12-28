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
    pts=[];bodies=set()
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
        if not face.IsCylinder:continue
        s=face.MathSurface
        u=(s.ParamUMin+s.ParamUMax)/2
        v=(s.ParamVMin+s.ParamVMax)/2
        faces.append(dict(ref=face.Reference,r=face.Radius,v=xyz(s.GetTangentVectorV(u,v)),p=xyz(s.GetPoint(u,v)),n=xyz(s.GetNormal(u,v)),normal=face.NormalOrientation,
                          salient=face.IsSalient,pts=points))
    return dict(bodies=len(bodies),ops=ops,threads=threads,faces=faces,pts=pts,box=box71(doc))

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

def all_embodiments71(doc,measure):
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
            item=dict(index=i,mark='',name='')
            items.append(item)
            try:
                switch(i)
                top=d.TopPart
                item.update(mark=top.Marking or '',name=top.Name or '')
                features=measure(i)
                if manager().CurrentEmbodimentIndex!=i:
                    raise ValueError('Во время измерения изменилось исполнение')
                item.update(eskd_item71(features))
            except Exception as exc:
                item['error']=str(exc) if isinstance(exc,ValueError) else 'Ошибка чтения исполнения: '+str(exc)[:150]
    finally:
        switch(original)
    return items

def eskd_item71(features):
    if features.get('kind')==74:return eskd_item74(features)
    code=number71(features);codes=local_codes71()
    return dict(features=features,code=code,why=why71(features,code),known=code in codes if codes else None)

def comma71(x,k=2):return f'{float(x):.{k}f}'.rstrip('0').rstrip('.').replace('.',',')

def why71(f,code):
    """[[step, what has chosen it]] for the code of number71."""
    ratio=float(f['length'])/float(f['diameter'])
    limit=dict(zip('135',('не больше 0,5','больше 0,5, не больше 2','больше 2')))[code[2]]
    shape=('гладкая, без резьбы','гладкая, с резьбой','ступенчатая с одной стороны, без резьбы','ступенчатая с двух сторон, без резьбы','ступенчатая, с резьбой','с закрытыми уступами, без резьбы','с закрытыми уступами, с резьбой')[int(code[3])-1]
    bore=('центрального отверстия нет','центральное отверстие глухое, без резьбы','центральное отверстие глухое, с резьбой','центральное отверстие сквозное гладкое, без резьбы','центральное отверстие сквозное ступенчатое, без резьбы','центральное отверстие сквозное, с резьбой')[int(code[4])-1]
    last=['отверстия вне оси есть'+(': '+str(f['offAxis']) if f.get('offAxis') else '') if f['holes'] else 'отверстий вне оси нет',
          'пазы или шлицы снаружи есть' if f['slots'] else 'пазов и шлицев снаружи нет']
    if code[2]!='5':last.append('кольцевые пазы на торцах есть' if f['end'] else 'кольцевых пазов на торцах нет')
    return [['71','тело вращения'],[code[:3],'L/D = '+comma71(ratio,3)+' — '+limit],[code[:4],'снаружи '+shape],[code[:5],bore],[code,', '.join(last)]]

def measure_direct71(doc,mode):
    tree=None;first=None
    try:tree=read_tree71(doc)
    except Exception:
        if mode=='71':raise
    if mode!='74' and tree is not None:
        try:return suggest71(tree=tree)
        except ValueError as e:
            if mode=='71':raise
            first=e
    try:return suggest74(read_shape74(doc),(tree or {}).get('threads',()))
    except ValueError as e:
        if first is None:raise
        raise ValueError(f'71: {first}. 741: {e}')

def export71(path,direct=False,mode='71'):
    import win32process,win32com.client as wc
    before=set(win32process.EnumProcesses())
    own=wc.DispatchEx('Kompas.Application.5')
    h=own.ksGetHWindow
    pid=win32process.GetWindowThreadProcessId(h() if callable(h) else h)[1]
    if not pid or pid in before:raise ValueError('Нет отдельного процесса КОМПАСа')
    app=wc.gencache.EnsureDispatch(own.ksGetApplication7)
    if app.Documents.Count or app.Visible:raise ValueError('Новый процесс занят')
    try:
        app.HideMessage=1
        if not direct:
            lib=wc.gencache.EnsureModule('{0422828C-F174-495E-AC5D-D31014DBBE87}',0,1,0)
            k=lib.KompasObject(own._oleobj_)
        doc=app.Documents.Open(str(path),False,True)
        if not doc:raise ValueError('КОМПАС не прочитал копию')
        try:
            def measure(index):
                if direct:return measure_direct71(doc,mode)
                step=path.with_name(f'part-{index}.step')
                obj=k.TransferInterface(doc,1,0)
                par=obj.AdditionFormatParam()
                par.Init()
                par.format=3
                obj.SaveAsToAdditionFormat(str(step),par)
                return suggest71(step,box=box71(doc))
            return all_embodiments71(doc,measure)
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

def suggest71(step=None,tree=None,box=None):
    import math
    pts,cyl,radial,dot,refs=tree_geometry71(tree) if tree is not None else geometry71(step)
    # Pick the axis by the projected area of an outer cylindrical patch.
    axes=[(r*(b-a),k) for k,patches in cyl.items() for r,a,b,out,n in patches if out and b>a]
    if not axes:raise ValueError('Не найден наружный цилиндр')
    _,key=max(axes)
    v,o=key
    z=[dot(p,v) for p in pts.values()]
    L=length71(max(z)-min(z),v,box or (tree or {}).get('box'))
    outer=sorted((a,b,r,n) for r,a,b,out,n in cyl[key] if out)
    R=max(t[2] for t in outer)
    if R<=0 or L<=0 or max(math.dist(radial(p,v),o) for p in pts.values())>R+.01:
        raise ValueError('Контур выступает за цилиндр')
    if any(a<prev[1]-.001 for prev,(a,b,r,n) in zip(outer,outer[1:])):
        raise ValueError('Прерывистый обод. Проверьте класс и зубья')
    if sum(b-a for a,b,r,n in outer)<.55*L:
        raise ValueError('Слишком мало цилиндрической поверхности')
    profile=[r for a,b,r,n in outer]
    groove=any(r<min(max(profile[:i]),max(profile[i+1:])) for i,r in enumerate(profile) if 0<i<len(profile)-1)
    shape=6 if groove else 1 if len(set(profile))==1 else 4 if R>max(profile[0],profile[-1]) else 3
    inner=[(a,b,r) for r,a,b,out,n in cyl[key] if not out]
    bore=1
    if inner:
        # Chamfers can leave short gaps at the ends. A blind bore can look similar.
        tol=min(L*.2,2.)
        bore=2 if min(t[0] for t in inner)>min(z)+tol or max(t[1] for t in inner)<max(z)-tol else 5 if len({t[2] for t in inner})>1 else 4
    used={}
    for t in (tree or {}).get('threads',()):
        if refs.get(t['ref'])!=(key,not t['internal']):continue
        if t['diameter']<=0 or t['pitch']<=0:continue
        used[t['ref']]=t
        if t['internal']:bore=3 if bore in (2,3) else 6
        else:shape=2 if shape in (1,2) else 7 if shape in (6,7) else 5
    count=sum(1 for k,patches in cyl.items() if k!=key and any(not out and n==2 for r,a,b,out,n in patches))
    holes=count>0
    slots=any(n>2 for a,b,r,n in outer)
    return dict(offAxis=count,threads=list(used.values()),length=round(L,5),diameter=round(2*R,5),shape=shape,bore=bore,slots=slots,holes=holes,end=False)

def number71(f):
    length,diameter=float(f['length']),float(f['diameter'])
    if not (0<length<1e6 and 0<diameter<1e6):raise ValueError('Проверьте L и D')
    ratio=length/diameter
    sub=1 if ratio<=.5 else 3 if ratio<=2 else 5
    shape,bore=int(f['shape']),int(f['bore'])
    if not 1<=shape<=7 or bore not in (1,2,3,4,5,6):raise ValueError('Проверьте признаки')
    last=1+int(bool(f['holes']))+2*int(bool(f['slots']))
    if sub!=5 and f['end']:last+=4
    return f'71{sub}{shape}{bore}{last}'

def local_codes71(cls='71'):
    """Read only the 4-character key field of ASCON 2.06 Paradox blocks. The tables of classes 71-76 have the same layout."""
    import struct,os
    path=Path(os.environ.get('ProgramFiles',r'C:\Program Files'))/('Classifier/Tables/clt'+cls+'.db')
    try:
        if path.stat().st_size>8_000_000:return None
        data=path.read_bytes()
        width,header=struct.unpack_from('<HH',data)
        if width!=265 or header!=2048 or data[5]!=2 or b'CODE\0' not in data[:header]:return None
        keys=set()
        for base in range(header,len(data),2048):
            end=struct.unpack_from('<h',data,base+4)[0]
            if end>2048-width-6:return None
            for i in range(base+6,base+7+end,width):
                code=data[i+8:i+12]
                if code.isdigit():keys.add(cls+code.decode('ascii'))
        return keys or None
    except (OSError,IndexError,struct.error):return None

def measure_copy71(src,direct,mode='71'):
    import shutil,tempfile,time
    folder=Path(tempfile.mkdtemp(prefix='okbsp71-'))
    try:
        path=folder/'part.m3d'
        copy71(src,path)
        return export71(path,direct,mode)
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
def keep_all74(pause=1.5):
    """All the names down to five digits. The site asks for 1,5 s between the requests (robots.txt). What is here already is not asked again."""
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
        return [x['code'] for x in step(storage/'Классификатор ЕСКД'/(code+'.json'),lambda:guide74(code))['items']]
    try:
        groups=[g for c in ('74','71','73','75','72','76') for sub in page(c) for g in page(sub)]
        s['total']=len(groups)
        for g in groups:
            page(g);s['done']+=1
        keep_file74(storage/'Классификатор ЕСКД'/'Полностью.json',json.dumps(dict(groups=len(groups))).encode())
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
    folder=storage/'Классификатор ЕСКД'
    return dict(run=s['run'] and not s.get('stop'),read=s.get('read',0),done=s['done'],total=s['total'],error=s['error'],full=(folder/'Полностью.json').is_file())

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
    kept=storage/'Классификатор ЕСКД'/(code+'.json')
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

def class_action71(params):
    if 'keep' in params:return keep74(str(params['keep']))
    if 'features' in params:
        return eskd_item71(params['features'])
    elif 'code' in params:
        code=str(params['code'])
        if not re.fullmatch(r'7[1-6][1-9][0-9]{3}',code):raise ValueError('Нужен шестизначный код детали классов 71–76')
    else:
        key=params.get('file')
        if not key or params.get('project')!=snapshot.get('project') or not any(
                r.get('file')==key for r in snapshot.get('rows',[])):
            raise ValueError('Обновите выбор детали')
        src=Path(snapshot['files'][key])
        if src.resolve()!=src or not src.is_relative_to(rootfile().parent):
            raise ValueError('Нужна деталь внутри проекта')
        mode=params.get('mode','71')
        if mode not in ('auto','71','74'):raise ValueError('Неизвестный режим')
        items=measure_copy71(src,params.get('method')=='tree',mode)
        wanted=params.get('emb',0)
        first=next((x for x in items if x['index']==wanted),items[0])
        return dict(first,embodiments=items)
    codes=local_codes71(code[:2])
    return dict(code=code,features=None,known=code in codes if codes else None)

