

def standard_view(views,path,name):
    existing={views.View(i).Reference for i in range(views.Count)}
    require(views.AddStandartViews(str(path),name,[1],50.,50.,1.,0.,0.),
              'КОМПАС не построил вид '+name.lower()+'.')
    view=next(views.View(i) for i in range(views.Count) if views.View(i).Reference not in existing)
    projection=CastTo(view,'IAssociationView')
    projection.HiddenLinesVisible=False
    projection.CenterLinesVisible=False
    elements=CastTo(view,'IAssociationViewElements')
    elements.CreateAxis=False
    elements.CreateCentresMarkers=False
    elements.ProjectHiddenComponents=False
    elements.ProjectPoints=False
    require(projection.Update(),'КОМПАС не смог обновить проекцию.')
    return view


def spline_points(curve):
    ok,coords,weights,knots=curve.GetNurbsParams()
    if not ok:return []
    count=len(coords)//2
    degree=len(knots)-count-1
    if not 1<=degree<count:return []
    weights=weights or (1.,)*count
    points=[(x*w,y*w,w) for x,y,w in zip(coords[::2],coords[1::2],weights)]
    start,end=knots[degree],knots[count]
    samples=max(24,min(300,count*4))
    result=[]
    for step in range(samples+1):
        t=start+(end-start)*step/samples
        span=min(count-1,bisect_right(knots,t)-1)
        work=list(points[span-degree:span+1])
        for level in range(1,degree+1):
            for j in range(degree,level-1,-1):
                i=span-degree+j
                interval=knots[i+degree+1-level]-knots[i]
                weight=(t-knots[i])/interval if interval else 0
                work[j]=tuple(a+(b-a)*weight for a,b in zip(work[j-1],work[j]))
        x,y,w=work[-1]
        if w:result.append((x/w,y/w))
    return result


def read_projection35(view):
    drawing=CastTo(view,"IDrawingContainer")
    def orient(x,y):return x,y
    curves=[]
    lines=drawing.LineSegments
    for i in range(lines.Count):
        line=lines.LineSegment(i)
        if line.Style in (1,2,3,4):
            curves.append((line.Style,[orient(line.X1,line.Y1),orient(line.X2,line.Y2)]))
    for collection,access,closed,elliptic in (
            (drawing.Circles,'Circle',True,False),(drawing.Arcs,'Arc',False,False),
            (drawing.Ellipses,'Ellipse',True,True),(drawing.EllipseArcs,'EllipseArc',False,True)):
        for i in range(collection.Count):
            curve=getattr(collection,access)(i)
            if curve.Style not in (1,2,3,4):continue
            start,end=(0,360) if closed else ((math.degrees(curve.T1),math.degrees(curve.T2)) if elliptic else (curve.Angle1,curve.Angle2))
            span=360 if closed else (end-start)%360
            if not closed:
                # IArc.Direction is clockwise. IEllipseArc uses increasing T for True.
                clockwise=not curve.Direction if elliptic else curve.Direction
                if clockwise:span-=360
            a,b=(curve.SemiAxisA,curve.SemiAxisB) if elliptic else (curve.Radius,curve.Radius)
            rotation=math.radians(curve.Angle) if elliptic else 0
            c,s=math.cos(rotation),math.sin(rotation)
            parts=max(8,math.ceil(abs(span)/2))
            xc,yc=curve.Xc,curve.Yc
            points=[]
            for j in range(parts+1):
                angle=math.radians(start+span*j/parts)
                x,y=a*math.cos(angle),b*math.sin(angle)
                points.append(orient(xc+x*c-y*s,yc+x*s+y*c))
            curves.append((curve.Style,points))
    splines=drawing.Nurbses
    for i in range(splines.Count):
        spline=CastTo(splines.Item(i),'INurbs')
        if spline.Style in (1,2,3,4):
            points=spline_points(spline)
            if len(points)>1:curves.append((spline.Style,[orient(x,y) for x,y in points]))
    return curves
from bisect import bisect_right
import base64
VIEWS35=('Сверху','Спереди','Справа','Снизу','Сзади','Слева','Изометрия','Диметрия')
def geometry35(file,side,application=None):
    application=application or connect()
    doc=application.Documents.Add(1,False)
    require(doc,'Не удалось создать временный чертёж.')
    try:
        views=CastTo(doc,'IKompasDocument2D').ViewsAndLayersManager.Views
        view=standard_view(views,file,side)
        drawing=CastTo(view,'IDrawingContainer')
        count=sum(c.Count for c in (drawing.LineSegments,drawing.Circles,drawing.Arcs,drawing.Ellipses,drawing.EllipseArcs,drawing.Nurbses))
        require(count<=3200,'Вид слишком сложный. Выберите другую проекцию.')
        return read_projection35(view)
    finally:doc.Close(0)

def render35(curves,dark):
    from PIL import Image,ImageDraw
    from io import BytesIO
    edges=[pts for style,pts in curves if style==1]
    require(edges,'КОМПАС не вернул видимый контур.')
    xs,ys=zip(*(pt for line in edges for pt in line))
    x0,x1,y0,y1=min(xs),max(xs),min(ys),max(ys)
    factor=1880/max(x1-x0,y1-y0,1e-8)
    width,height=round((x1-x0)*factor)+120,round((y1-y0)*factor)+120
    def place(x,y):return (60+(x-x0)*factor,60+(y1-y)*factor)
    colors=dict(drawing='#292929',edge='#cbd2d7',axis='#a2aab0',rim='#6d7981',face='#4e5960',shaft='#4a555d') if dark else dict(drawing='#edf3f7',edge='#243b4b',axis='#6a8597',rim='#bacbd6',face='#dce7ee',shaft='#d7e5ed')
    img=Image.new('RGB',(width,height),colors['drawing'])
    draw=ImageDraw.Draw(img)
    for style,pts in sorted(curves,key=lambda v:v[0],reverse=True):
        if style in (1,2):
            draw.line([place(*pt) for pt in pts],fill=colors['edge'],width=4 if style==1 else 2,joint='curve')
        elif style==3:
            for a,b in zip(pts,pts[1:]):
                x,y=place(*a);u,v=place(*b)
                length=max(1,math.hypot(u-x,v-y))
                for start in range(0,int(length),60):
                    t=start/length;end=min(1,(start+39)/length)
                    draw.line((x+t*(u-x),y+t*(v-y),x+end*(u-x),y+end*(v-y)),fill=colors['axis'],width=3)
    img.thumbnail((960,960),Image.Resampling.LANCZOS)
    buf=BytesIO();img.save(buf,'PNG')
    return buf.getvalue()

def preview_model(key):
    row=next((x for x in snapshot['rows'] if key and x['file']==key and not x.get('emb')),None)
    require(row,'Не найдено основное исполнение')
    p=Path(row['filename'])
    require(p.is_file() and p.suffix.lower() in ('.m3d','.a3d'),'Файл недоступен')
    return p,row

projection_names={}
def custom_views(p,refresh=False):
    stamp=pathstat(p)
    if not refresh and projection_names.get(p,(None,))[0]==stamp:
        return projection_names[p][1]
    connect()
    with document(p,opened()) as doc:
        manager=CastTo(doc,'IKompasDocument3D1').ViewProjectionManager
        names=[]
        for i in range(manager.Count):
            item=manager.ViewProjection(i)
            if item.UserProjectionIndex>=0 and item.Name:
                names.append(item.Name)
        if not doc.Changed:projection_names[p]=(stamp,names)
    return names

def projection35(params):
    p,row=preview_model(params.get('key'))
    view=params.get('view')
    require(isinstance(view,str),'Неизвестный вид')
    stamp=pathstat(p)
    if view=='auto' or view.startswith('user:'):
        names=custom_views(p)
        preferred=view[5:] if view.startswith('user:') else ''
        fallback=params.get('fallback')
        if fallback not in VIEWS35:fallback='Сверху'
        view=preferred if preferred in names else names[0] if names else '#'+fallback
    else:
        require(view in VIEWS35,'Неизвестный вид')
        view='#'+view
    night=params.get('dark') is True
    raw=projection_image(p,row,stamp,view,night)
    second=None
    if params.get('pair') is True:
        choice=params.get('secondView') or 'auto'
        candidates=names if params['view']=='auto' or params['view'].startswith('user:') else []
        other=None
        if choice in VIEWS35:
            other='#'+choice
        elif isinstance(choice,str) and choice.startswith('user:'):
            candidates=custom_views(p)
            if choice[5:] in candidates:other=choice[5:]
        if not other or other==view:
            other=next((name for name in candidates if name!=view),None)
        if not other:
            other='#Справа' if view in ('#Спереди','#Сзади') else '#Спереди'
        try:
            image=projection_image(p,row,stamp,other,night)
        except (ValueError,RuntimeError,pythoncom.com_error):
            pass
        else:
            raw=combine_views(raw,image,night)
            second=other.lstrip('#')
    return dict(src='data:image/png;base64,'+base64.b64encode(raw).decode('ascii'),view=view.lstrip('#'),second=second)

def combine_views(first,second,night):
    from PIL import Image
    from io import BytesIO
    a,b=Image.open(BytesIO(first)),Image.open(BytesIO(second))
    gap=24
    if a.width+b.width>=a.height+b.height:
        size=max(a.width,b.width),a.height+gap+b.height
        positions=[((size[0]-a.width)//2,0),((size[0]-b.width)//2,a.height+gap)]
    else:
        size=a.width+gap+b.width,max(a.height,b.height)
        positions=[(0,(size[1]-a.height)//2),(a.width+gap,(size[1]-b.height)//2)]
    canvas=Image.new('RGB',size,'#292929' if night else '#edf3f7')
    for img,pos in zip((a,b),positions):canvas.paste(img,pos)
    out=BytesIO()
    canvas.save(out,'PNG')
    return out.getvalue()

def projection_image(p,row,stamp,view,night):
    signature=('lines40',str(p),stamp,view,tuple((r['file'],r.get('version')) for r in snapshot['rows']) if row['a'] else None)
    cache=storage/'Projections'
    cache.mkdir(exist_ok=True)
    file=cache/(ident(signature)+'.json')
    try:curves=json.loads(file.read_text('utf8'))
    except Exception:
        connect()
        active=opened().get(p)
        require(not active or not active.Changed,'Сохраните изменения модели перед построением вида.')
        curves=geometry35(p,view)
        require(stamp==pathstat(p),'Файл изменился во время построения.')
        if curves:save_json(file,curves)
    return render35(curves,night)

def save_palette35(params):
    file=here/'Палитра.json'
    require(not file.is_symlink() and file.resolve()==file,'Невозможно записать палитру по ссылке')
    src=file if file.exists() else assets/file.name
    raw=src.read_bytes()
    old=json.loads(raw.decode('utf-8-sig'))
    require(params.get('before')==old,'Общая палитра уже изменена. Откройте настройки заново.')
    result=params.get('palette',{})
    profiles=result.get('profiles',{})
    require(profiles.keys()==old['profiles'].keys(),'Проверьте группы оптических свойств')
    for values in profiles.values():
        require(isinstance(values,list) and len(values)==6 and all(type(v)==int and 0<=v<=100 for v in values),'Оптические свойства задаются целыми числами от 0 до 100')
    rules=result.get('rules',[])
    require(len(rules)==len(old['rules']),'Число категорий изменилось')
    for new,prev in zip(rules,old['rules']):
        require(new['id']==prev['id'] and new['name']==prev['name'] and new['profile'] in profiles and re.fullmatch('#[a-fA-F0-9]{6}',new['hex']),'Проверьте цвет и профиль материала')
        require(new['aliases']==prev['aliases'],'Правила распознавания изменились')
    if file.exists():
        folder=storage/'PaletteHistory'
        folder.mkdir(exist_ok=True,parents=True)
        (folder/(hashlib.sha256(raw).hexdigest()+'.json')).write_bytes(raw)
    temp=file.with_name('.palette-'+uuid.uuid4().hex+'.tmp')
    try:
        temp.write_text(json.dumps(dict(profiles=profiles,rules=rules),ensure_ascii=False,indent=2),encoding='utf8')
        require(src.read_bytes()==raw,'Палитра изменилась во время сохранения')
        temp.replace(file)
    finally:
        if temp.exists():temp.unlink()
    return dict(ok=True)

def ra35(d):
    a=rough(d)
    if a.get('error'):return ''
    return json.dumps([a['text'],a['sign'],a['extra'],a['created']],ensure_ascii=False,separators=(',',':'))
def set_ra35(d,value):
    before=rough(d)
    require(not before.get('error'),'Не удалось проверить исходную шероховатость')
    text,sign,extra,created=json.loads(value)
    require(created is True and type(sign)==int and sign in (0,1,2) and type(extra)==bool,'Проверьте тип знака')
    require(text==before['text'] and before['created'] or (isinstance(text,str) and re.fullmatch(r'R[az] \d{1,4}(?:,\d{1,5})?',text) and float(text[3:].replace(',','.'))>0),'Задайте положительное значение Ra или Rz')
    a=CastTo(d,'IDrawingDocument').SpecRough
    if not before['created'] or before['text']!=text:a.Text=text
    a.SignType=sign
    a.AddSign=extra
    if not before['created']:a.AutoPlacement=True
    a.Update()
    require(ra35(d)==value,'КОМПАС не принял знак шероховатости')

# Camera rotation only. The WebGL transform is column-major, Matrix3D stores the screen axes as rows.
def view_matrix2(pose):
    import math
    require(isinstance(pose,list) and len(pose)==9 and all(type(x) in (int,float) and math.isfinite(x) and abs(x)<=1.001 for x in pose),'Не удалось прочитать поворот.')
    x,y,z=(pose[i::3] for i in range(3))
    cross=[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]]
    require(all(abs(math.hypot(*v)-1)<.0001 for v in (x,y,z)) and
            abs(sum(a*b for a,b in zip(x,y)))<.0001 and math.dist(cross,z)<.0001,'Нужен поворот без отражения и искажений.')
    return [*x,0.,*y,0.,*z,0.,0.,0.,0.,1.]

def view_filename2(copy,target):
    """A Save on a staged M3D records its temporary name. Correct only that XML field before the read-back."""
    import zipfile
    from xml.sax.saxutils import escape
    tmp=copy.with_suffix('.repack')
    with zipfile.ZipFile(copy) as src:
        if 'MetaProductInfo' not in src.namelist():return
        xml=src.read('MetaProductInfo').decode('utf16')
        quoted=lambda p:escape(str(p),{'"':'&quot;'})
        old='id="fullFileName" value="'+quoted(copy)+'"'
        if old not in xml:
            require(copy.parent.name.casefold() not in xml.casefold(),'Не удалось проверить путь детали.')
            return
        xml=xml.replace(old,'id="fullFileName" value="'+quoted(target)+'"')
        require(copy.parent.name.casefold() not in xml.casefold(),'В модели остались временные ссылки.')
        with zipfile.ZipFile(tmp,'x') as dst:
            dst.comment=src.comment
            for item in src.infolist():
                payload=xml.encode('utf16') if item.filename=='MetaProductInfo' else src.read(item)
                dst.writestr(item,payload)
    os.replace(tmp,copy)

def write_view_file2(cad,p,opening,front,target):
    """One standalone part, already backed up. The document needs a frame even when the process is hidden."""
    from win32com.client import VARIANT
    import pythoncom
    def array(m):return VARIANT(pythoncom.VT_ARRAY|pythoncom.VT_R8,m)
    def same(a,b):return a and b and all(abs(a[i]-b[i])<1e-5 for i in (0,1,2,4,5,6,8,9,10))
    def settled(m):
        # v23 animates ZoomAll after returning from COM. A second command during
        # the transition can restore the previous direction. Wait for scale AND pan.
        previous=None
        stable=0
        for i in range(60):
            current=(tuple(m.Matrix3D or ()),m.Scale)
            stable=stable+1 if current==previous and current[0] else 0
            if stable>=4:return current[0]
            time.sleep(.05)
            previous=current
        raise ValueError('КОМПАС не завершил поворот вида.')
    def standard(m):
        for i in range(m.Count):
            item=m.ViewProjection(i)
            if item.ViewProjectonType==1:
                item.Current=True
                return settled(m)
        raise ValueError('Нет вида спереди.')
    def identity(d):
        part=CastTo(d,'IKompasDocument3D').TopPart
        return part.Name,part.Marking,tuple(sorted(str(x) for x in links(d)))
    d=cad.Documents.Open(str(p),True,False)
    require(d is not None,'Не удалось открыть деталь для записи вида.')
    try:
        require(not d.ReadOnly,'Деталь доступна только для чтения.')
        require(Path(d.PathName).resolve()==p.resolve(),'КОМПАС открыл другой файл.')
        before=identity(d)
        m=CastTo(d,'IKompasDocument3D1').ViewProjectionManager
        was=m.ViewProjectionScheme
        base=m.BaseUserOrientation
        if front:
            # For the custom scheme, KOMPAS v23 shows rows Y, Z, X of the base as the front.
            m.BaseUserOrientation=array(front[8:12]+front[:8]+front[12:])
            m.ViewProjectionScheme=0
            require(same(standard(m),front),'КОМПАС не принял главный вид.')
        frame=d.DocumentFrames.Item(0)
        origin=settled(m)[12:]
        require(m.SetMatrix3D(array(opening[:12]+list(origin)),m.Scale),'КОМПАС не принял ракурс.')
        settled(m)
        frame.ZoomPrevNextOrAll(2)
        require(same(settled(m),opening),'Не удалось выставить вид при открытии.')
        d.Save()
    finally:d.Close(0)
    view_filename2(p,target)
    d=cad.Documents.Open(str(p),True,True)
    require(d is not None,'Не удалось проверить сохранённую деталь.')
    try:
        m=CastTo(d,'IKompasDocument3D1').ViewProjectionManager
        require(same(settled(m),opening),'Ракурс не сохранился.')
        if front:require(m.ViewProjectionScheme==0 and same(standard(m),front),'Главный вид не сохранился.')
        else:require(m.ViewProjectionScheme==was and (was!=0 or same(m.BaseUserOrientation,base)),'Схема видов изменилась.')
        require(identity(d)==before,'Изменились свойства или связи детали.')
    finally:d.Close(0)

def save_view2(params):
    """Only a project row may identify a file. Never replace a busy file or a stale selection."""
    import tempfile
    require(params.get('project')==current==snapshot.get('project') and snapshot.get('stamp')==params.get('stamp'),'Обновите проект.')
    key=params.get('file')
    row=next((r for r in snapshot['rows'] if r.get('uid')==params.get('uid') and r.get('file')==key),None)
    require(row and not int(row.get('emb') or 0) and not row.get('plib47') and not row.get('a'),'Нужна отдельная деталь основного исполнения.')
    p=Path(snapshot['files'][key])
    folder=project_base(rootfile())
    require(p.suffix.lower()=='.m3d' and p.is_file() and p.resolve()==p and p.is_relative_to(folder) and p.stat().st_nlink==1,'Нужен файл M3D внутри проекта.')
    opening=view_matrix2(params.get('pose'))
    front=view_matrix2(params['front']) if params.get('front') is not None else None
    def available():
        require(p.stat().st_mtime==params.get('modified'),'Деталь изменилась. Обновите «Объём».')
        require(not held200(p) and os.access(p,os.W_OK),'Файл занят или защищён. Закройте деталь перед записью.')
        if globals().get('app') is not None:require(p not in opened(),'Закройте деталь в КОМПАСе.')
    available()
    digest=filehash(p)
    # Keep the original untouched until the copy passes both checks. Reject linked models
    # rather than rebasing relative references in a temporary directory.
    import zipfile
    with zipfile.ZipFile(p) as z:
        require('Sources' in z.namelist() and not re.search(r'<path\b[^>]*>\s*[^<\s]',z.read('Sources').decode('utf16'),re.I),
                'Для детали с внешними ссылками запись ракурса пока отключена.')
    tmp=Path(tempfile.mkdtemp(prefix='okbsp-view-')).resolve()
    try:
        copy=tmp/p.name
        shutil.copy2(p,copy)
        require(filehash(copy)==digest,'Файл изменился во время копирования.')
        cad,owner=isolated_app71(True)
        try:
            cad.HideMessage=1
            write_view_file2(cad,copy,opening,front,p)
        finally:
            if not cad.Visible and not cad.Documents.Count:cad.Quit()
        available()
        backup=newfolder(storage,'Резервные копии')
        src=backup/p.relative_to(folder)
        src.parent.mkdir(parents=True,exist_ok=True)
        shutil.copy2(p,src)
        require(filehash(src)==digest,'Файл изменился. Повторите выбор детали.')
        title='Ракурс открытия и главный вид' if front else 'Ракурс открытия'
        part=None
        try:
            with tempfile.NamedTemporaryFile(dir=p.parent,delete=False) as f:
                part=Path(f.name)
            shutil.copy2(copy,part)
            require(filehash(copy)==filehash(part),'Неполная копия детали.')
            available()
            require(filehash(p)==digest,'Файл изменился во время записи.')
            writing_note200(backup,folder,{})
            try:os.replace(part,p)
            except Exception:
                writing_done200(backup)
                raise
            try:
                record_step(title,folder,backup,[p],{},[dict(file=p.name,field='Вид',before='Прежний',after=title)])
            except Exception:
                require(copy_back200(src,p),'Проверьте резервную копию · '+str(backup))
                writing_done200(backup)
                raise
            writing_done200(backup)
        finally:
            if part:part.unlink(missing_ok=True)
    finally:
        for pause in (0,.2,.5,1):
            time.sleep(pause)
            shutil.rmtree(tmp,ignore_errors=True)
            if not tmp.exists():break
    return dict(step=backup.name,modified=p.stat().st_mtime)
