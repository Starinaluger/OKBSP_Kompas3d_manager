# The part in «Просмотр» as a solid that can be turned: /solid200. A copy is read in a separate КОМПАС once, the picture is kept
# in «Детали 3D» until the file changes. Only the mesh is read, so it is far quicker than the classifier (19-class74.py).
solid_wait200=threading.Lock()
def solid_progress200(params,stage,part=None,face=None):
    """What is being done now, for the line under the wheel in «Объём». part and face: (number, of how many)."""
    token=params.get('progress')
    win=globals().get('native')
    if not token or not win:return
    try:
        label=' · '.join(filter(None,(stage,params.get('counter'),Path(solid_state200(params)['files'][params['file']]).name)))
        more='' if part is None and face is None else ','+json.dumps(dict(stage=stage,part=part,face=face))
        win.run_js('window.solidProgress200?.('+json.dumps(token)+','+json.dumps(label)+more+')')
    except Exception:pass

def solid_state200(params):
    """The project the picture is asked for. It is read beside the other requests (28-run.py), so the open project may be another one by now."""
    return globals().get('projects',{}).get(params.get('project')) or snapshot

def solid_teller200(params,every=.2):
    """report(stage, part, face) that never tells the window more often than five times a second about faces."""
    import time
    last=[0.]
    def report(stage,part=None,face=None):
        now=time.monotonic()
        if face and face[0]<face[1] and now-last[0]<every:return
        last[0]=now
        solid_progress200(params,stage,part,face)
    return report

def picture_save200(params):
    """A PNG from the page, {name, image: base64}, goes where the user says. An existing file is replaced only by the answer of the window of Windows."""
    blob=base64.b64decode(str(params.get('image') or ''),validate=True)
    require(blob[:8]==b'\x89PNG\r\n\x1a\n','Картинка не получилась')
    require(native is not None,'Сохранить картинку можно в окне программы')
    import webview
    name=re.sub(r'[\\/:*?"<>|\s\x00-\x1f]+',' ',str(params.get('name') or 'Взрыв-схема')).strip(' .')[:120] or 'Взрыв-схема'
    picked=native.create_file_dialog(webview.SAVE_DIALOG,save_filename=name+'.png',file_types=('Картинка (*.png)',))
    if not picked:return dict(cancel=True)
    path=Path(picked if isinstance(picked,str) else picked[0])
    if path.suffix.lower()!='.png':
        path=path.with_name(path.name+'.png')
        require(not path.exists(),'Такой файл уже есть. Выберите новое имя.')
    path.write_bytes(blob)
    return dict(file=str(path))

SMALL200=4*1024**2   # «small» of /solid200: a larger kept picture is not sent for a thumbnail, the page would stand still over it
def solid_big200(params,kept):return bool(params.get('small')) and kept.exists() and kept.stat().st_size>SMALL200

def solid_folder200():return storage/'Детали 3D'

def solid_kept200(src,index):return solid_folder200()/(ident(str(src).casefold()+'|'+str(index))+'.json.gz')
def solid_stamp200(src):
    st=src.stat()
    return '4:'+str(st.st_size)+':'+str(st.st_mtime_ns)

def solid_trim200(limit=600*1024**2):
    """The oldest pictures go away, so the folder does not grow for ever."""
    total=0
    try:
        for size,_,p in ((s.st_size,s.st_mtime,p) for s,p in sorted(((p.stat(),p) for p in solid_folder200().glob('*.json.gz')),key=lambda x:-x[0].st_mtime)):
            total+=size
            if total>limit:p.unlink()
    except OSError:pass

def border_place200(border,cast):
    """Where a thread begins: a point of the edge or the reference of the face, None: there is no such or КОМПАС does not tell."""
    if border is None:return None
    try:
        if border.ModelObjectType==7:
            good,x,y,z=cast(border,'IEdge').GetPoint(True)
            return (x,y,z) if good else None
        return border.Reference
    except Exception:return None

def thread_run200(surface,length,place):
    """[from, to] of a thread along the axis of its cylinder from the middle of it. None: the whole cylinder or nobody knows which end is threaded."""
    if not surface or 'axis' not in surface or not place or not 0<length<surface['length']-.02:return None
    half=surface['length']/2
    side=sum((p-c)*a for p,c,a in zip(place,surface['center'],surface['axis']))
    return [-half,length-half] if side<0 else [half-length,half]

def thread_labels200(top,cast,counts=None,runs=None):
    # References are local to this document and the active embodiment.
    # runs: {reference of the face: (length, where it begins, left-handed)}.
    labels={}
    try:
        ts=cast(top,'ISymbols3DContainer').Threads
        count=ts.Count
    except Exception:return labels
    for i in range(count):
        try:
            t=cast(ts.Item(i),'IThread')
            if not t.Valid or cast(t,'IFeature7').Excluded or t.BaseObject is None:continue
            p=cast(t,'IThreadsParameters')
            kind='Внутренняя' if p.Internal else 'Наружная'
            size=f'Ø{p.Diameter:g} мм · шаг {p.Pitch:g} мм'.replace('.',',')
            label=f'{kind} резьба · {size}'
            if counts is not None:counts[label]=counts.get(label,0)+1
            ref=t.BaseObject.Reference
            labels.setdefault(ref,[]).append(label)
            if runs is not None:
                try:runs[ref]=(0 if t.AutoLenght else t.Lenght,border_place200(None if t.AutoLenght else t.InitialBorder,cast),bool(t.LeftThread))
                except Exception:pass
        except Exception:continue
    return {ref:' / '.join(dict.fromkeys(items)) for ref,items in labels.items()}

def solid_axis200(points,normals):
    """The axis of a full cylinder by the normals of its mesh, None for a part of a cylinder."""
    import math
    n0=normals[:3];dot=lambda k,v:normals[k]*v[0]+normals[k+1]*v[1]+normals[k+2]*v[2]
    far=min(range(0,len(points),3),key=lambda k:abs(dot(k,n0)));n1=normals[far:far+3]
    axis=[n0[1]*n1[2]-n0[2]*n1[1],n0[2]*n1[0]-n0[0]*n1[2],n0[0]*n1[1]-n0[1]*n1[0]];h=math.hypot(*axis)
    if h<.05:return None
    axis=[x/h for x in axis];side=[axis[1]*n0[2]-axis[2]*n0[1],axis[2]*n0[0]-axis[0]*n0[2],axis[0]*n0[1]-axis[1]*n0[0]]
    turn=sorted({round(math.atan2(dot(k,side),dot(k,n0)),3) for k in range(0,len(points),3)})
    # The mesh steps by 0.1 rad: a wider gap is an opening.
    return None if max(b-a for a,b in zip(turn,turn[1:]+[turn[0]+2*math.pi]))>.3 else axis

def solid_surface200(points,normals,radius):
    """The plane or the full cylinder of a face by its mesh. radius(): of a cylindrical face, None of another one.
    Face normals point into the bore. On a shaft the same offset moves away from the axis, so the projected centres will disagree."""
    import math
    try:
        if max(max(normals[j::3])-min(normals[j::3]) for j in range(3))<1e-7:
            n=normals[:3]
            return dict(plane=[x/math.hypot(*n) for x in n],point=list(points[:3]))
        r=radius()
        if not r or not math.isfinite(r) or r<0:return None
        axis=solid_axis200(points,normals)
        if not axis:return None
        # The normals on the tessellation are oriented out of the solid.
        k=max(range(0,len(points),3),key=lambda k:sum((normals[k+j]-normals[j])**2 for j in range(3)))
        sign=1 if sum((normals[k+j]-normals[j])*(points[k+j]-points[j]) for j in range(3))<0 else -1
        center=[points[j]+sign*r*normals[j] for j in range(3)]
        lo=hi=0.
        for k in range(0,len(points),3):
            delta=[points[k+j]+sign*r*normals[k+j]-center[j] for j in range(3)]
            z=sum(a*b for a,b in zip(delta,axis))
            if math.hypot(*(d-z*a for d,a in zip(delta,axis)))>max(.0001,r*.0001):return None
            lo=min(lo,z);hi=max(hi,z)
        return dict(center=[c+a*(lo+hi)/2 for c,a in zip(center,axis)],axis=axis,d=r*2,length=hi-lo,external=sign<0)
    except Exception:return None

def flat_end200(hole,side,flat):
    """Is this plane square to the cylinder and at its end? side: -1 or 1 along the axis."""
    n=flat['plane'];dot=lambda a,b:sum(x*y for x,y in zip(a,b))
    if abs(abs(dot(n,hole['axis']))-1)>1e-6:return False
    return abs(dot([c+a*side*hole['length']/2-p for c,a,p in zip(hole['center'],hole['axis'],flat['point'])],n))<.02

def lost_threads200(out,counts):
    """Threads whose own hole КОМПАС does not name: every copy of an array names the face of the first one, and some name a face that is no longer in
    the body. Their holes are the cylinders with the inner diameter КОМПАС gives a thread of this diameter and pitch (a shaft: the nominal one). When
    there are more such cylinders than threads nobody knows which are meant, and they stay plain."""
    for text,count in counts.items():
        m=re.fullmatch(r'(Внутренняя|Наружная) резьба · Ø([\d,]+) мм · шаг ([\d,]+) мм',text)
        if not m:continue
        inside=m[1]=='Внутренняя';d,p=(float(x.replace(',','.')) for x in m.groups()[1:])
        size=d-1.082532*p if inside else d
        known=[x for x in out if text in x[3]];left=count-len(known)
        if left<=0:continue
        fit=[i for i,x in enumerate(out) if not x[3] and x[4] and 'axis' in x[4] and x[4]['external']!=inside and abs(x[4]['d']-size)<.004]
        if len(fit)>left:fit=[i for i in fit if any(x[4] and abs(x[4].get('length',-1)-out[i][4]['length'])<.02 for x in known)]
        if len(fit)<=left:
            for i in fit:
                like=next((x[4] for x in known if x[4] and abs(x[4].get('length',-1)-out[i][4]['length'])<.02),{});own=dict(out[i][4])
                if like.get('left'):own['left']=True
                if 'run' in like:
                    # The axis of a copy may look the other way along the hole: its thread begins at the end where a flat face of the part is.
                    ends=[side for side in (-1,1) if any(x[4] and 'plane' in x[4] and flat_end200(own,side,x[4]) for x in out)]
                    if len(ends)==1:own['run']=thread_run200(own,like['run'][1]-like['run'][0],[c+ends[0]*a for c,a in zip(own['center'],own['axis'])])
                out[i]=out[i][:3]+(text,own)+out[i][5:]
    return out

def faces_mesh200(top,limit=None,tell=lambda done,total:None):
    """(points, order, normals, thread, surface) of every face, mm, axes of the model or of the component.
    A big assembly has tens of thousands of faces, so КОМПАС is asked by plain numbers of its members: the wrappers of pywin32 ask every
    face for its interface anew, and that was two thirds of the time."""
    import pythoncom
    from win32com.client import CastTo
    IFACE=pythoncom.MakeIID('{299A549E-3F82-4F60-98A3-258D632AA635}');MESH=pythoncom.MakeIID('{CA597AE6-2ECE-4483-A997-1AFD5ABF9D3A}')
    MISS=pythoncom.Missing
    counts={};runs={};labels=thread_labels200(top,CastTo,counts,runs)
    objs=CastTo(top,'IFeature7')._oleobj_.InvokeTypes(2006,0,2,(12,0),((12,1),),6)   # ModelObjects(6): faces
    objs=() if objs is None else objs if isinstance(objs,(tuple,list)) else (objs,)
    if limit and len(objs)>limit:raise ValueError('Деталь слишком сложная для показа')
    def native_is(x,iid):
        try:return x.GetTypeInfo().GetTypeAttr().iid==iid
        except Exception:return False
    out=[];face_ok=mesh_ok=None;places={};threaded=[]
    for number,face in enumerate(objs):
        tell(number,len(objs))
        if face_ok is None:face_ok=native_is(face,IFACE)
        if not face_ok:face=face.QueryInterface(IFACE,pythoncom.IID_IDispatch)
        mesh=face.InvokeTypes(12,0,2,(9,0),())                                      # Tessellation
        if mesh_ok is None:mesh_ok=native_is(mesh,MESH)
        if not mesh_ok:mesh=mesh.QueryInterface(MESH,pythoncom.IID_IDispatch)
        mesh.Invoke(2003,0,4,0,.1)                                                   # FacetAngle
        mesh.InvokeTypes(2005,0,1,(11,0),())                                         # RebuildTessellation
        good,points,order,normals=mesh.InvokeTypes(2006,0,1,(11,0),((16396,2),(16396,2),(16396,2)),MISS,MISS,MISS)   # GetFacetPoints
        if not(good and points and len(points)==len(normals)):continue
        radius=lambda:face.InvokeTypes(9,0,2,(5,0),()) if face.InvokeTypes(17,0,2,(11,0),()) else None   # Radius, IsCylinder
        ref=face.InvokeTypes(1003,0,2,(3,0),()) if labels else None                  # Reference
        thread=labels.get(ref,'');surface=solid_surface200(points,normals,radius)
        if labels:places[ref]=points[:3]
        if thread and ref in runs and surface and 'axis' in surface:threaded.append((surface,runs[ref]))
        out.append((points,order,normals,thread,surface))
    tell(len(objs),len(objs))
    for surface,(length,place,left) in threaded:
        run=thread_run200(surface,length,places.get(place) if isinstance(place,int) else place)
        if run:surface['run']=run
        if left:surface['left']=True
    return lost_threads200(out,counts)

def read_mesh200(doc,limit=6000,tell=lambda done,total:None):
    from win32com.client import CastTo
    return faces_mesh200(CastTo(doc,'IKompasDocument3D').TopPart,limit,tell)

def borders200(points,order,seen):
    """The borders of one face as chains of points: the sides that only one triangle has. A seam of a closed face and what another face has given are left out."""
    at=lambda i:points[3*i:3*i+3]
    place=lambda i:tuple(round(c*100+.123) for c in at(i))
    sides={}
    for i in range(0,len(order),3):
        v=order[i:i+3]
        for a,b in ((v[0],v[1]),(v[1],v[2]),(v[2],v[0])):
            k=(a,b) if a<b else (b,a)
            sides[k]=None if k in sides else (a,b)
    own={}
    for s in sides.values():
        if s:own.setdefault(tuple(sorted(map(place,s))),[]).append(s)
    follow={};count=0
    for k,s in own.items():
        if len(s)>1 or k[0]==k[1] or k in seen:continue
        seen.add(k);follow.setdefault(s[0][0],[]).append(s[0][1]);count+=1
    ends={b for v in follow.values() for b in v};chains=[]
    # From the open ends first, the closed rings are left.
    for first in [a for a in follow if a not in ends]+list(follow):
        while follow.get(first):
            chain=[first]
            while follow.get(chain[-1]):chain.append(follow[chain[-1]].pop())
            chains.append([at(i) for i in chain])
    return chains

def mesh_view200(meshes):
    if not meshes:raise ValueError('В модели нет поверхностей для показа')
    if sum(len(m[0]) for m in meshes)>900000:raise ValueError('Деталь слишком сложная для показа')
    three=lambda q:[q[i:i+3] for i in range(0,len(q),3)]
    seen=set()
    view=pack200(['','tin'],[(int(bool(t)),three(p),three(n),o) for p,o,n,t,h in meshes],
                 [(0,0,c) for p,o,n,t,h in meshes for c in borders200(p,o,seen)])
    view['runs']=1   # The lengths of the threads were asked for: pictures kept before have none.
    view['threads']={str(i):m[3] for i,m in enumerate(meshes) if m[3]}
    view['holes']={str(i):m[4] for i,m in enumerate(meshes) if m[4] and 'axis' in m[4]}
    view['planes']={str(i):m[4] for i,m in enumerate(meshes) if m[4] and 'plane' in m[4]}
    return view

# A single STA owns the isolated process. Never pass COM handles between requests.
solid_worker200=None
solid_guard200=threading.Lock()

def solid_leash200(own):
    """The hidden КОМПАС goes away together with the manager, even when the manager is killed in the middle of a reading: before that
    several gigabytes stayed in memory. Returns loose(), for the case when the user has taken the window over."""
    try:
        import win32job,win32process,win32api
        pid=win32process.GetWindowThreadProcessId(own.MainWindowHandle)[1]
        job=win32job.CreateJobObject(None,'')
        def closing(flag):
            info=win32job.QueryInformationJobObject(job,win32job.JobObjectExtendedLimitInformation)
            info['BasicLimitInformation']['LimitFlags']=flag
            win32job.SetInformationJobObject(job,win32job.JobObjectExtendedLimitInformation,info)
        closing(win32job.JOB_OBJECT_LIMIT_KILL_ON_JOB_CLOSE)
        process=win32api.OpenProcess(0x0101,False,pid)   # terminate, set quota
        win32job.AssignProcessToJobObject(job,process)
        return lambda job=job:closing(0)
    except Exception:return lambda:None

def solid_loop200(tasks):
    global solid_worker200
    import pythoncom,queue,tempfile,shutil,time
    pythoncom.CoInitialize()
    app=None;folder=None;sequence=0;loose=lambda:None
    try:
        while True:
            try:job=tasks.get(timeout=120)
            except queue.Empty:
                with solid_guard200:
                    if not tasks.empty():continue
                    if solid_worker200 is tasks:solid_worker200=None
                return
            if job is None:return
            src,work,answer,direct=job
            try:
                if app is not None:
                    try:
                        # Shown or with a document of somebody else: it is the user's now, never closed by us.
                        if app.Visible or app.Documents.Count:loose();app=None
                    except Exception:app=None
                if app is None:
                    work.report('Запускаю КОМПАС')
                    app,own=isolated_app71(True)
                    loose=solid_leash200(app)
                    app.HideMessage=1
                if direct:
                    work.report('КОМПАС открывает сборку, '+str(max(1,round(src.stat().st_size/1048576)))+' МБ')
                    doc=app.Documents.Open(str(src),False,True)
                    if not doc:raise ValueError('Не удалось открыть сборку')
                else:
                    if folder is None:folder=Path(tempfile.mkdtemp(prefix='okbsp-solid-'))
                    sequence+=1
                    path=folder/f'part{sequence}.m3d'
                    copy71(src,path)
                    work.report('КОМПАС открывает деталь')
                    doc=app.Documents.Open(str(path),False,True)
                    if not doc:raise ValueError('Не удалось открыть копию детали')
                try:result=work(doc)
                finally:doc.Close(0);doc=None
                answer.put((True,result))
                result=None
            except Exception as exc:answer.put((False,str(exc)))
    finally:
        try:
            if app is not None:
                if app.Visible or app.Documents.Count:loose()
                else:app.Quit()
        finally:
            pythoncom.CoUninitialize()
            if folder:
                for attempt in range(31):
                    try:shutil.rmtree(folder);break
                    except FileNotFoundError:break
                    except PermissionError:time.sleep(.1)

def stop_solid200(*args):
    global solid_worker200
    with solid_guard200:
        if solid_worker200 is not None:solid_worker200.put(None);solid_worker200=None

def solid_copy200(src,work):
    global solid_worker200
    import queue
    answer=queue.Queue()
    with solid_guard200:
        if solid_worker200 is None:
            solid_worker200=queue.Queue()
            threading.Thread(target=solid_loop200,args=(solid_worker200,),daemon=False).start()
        solid_worker200.put((src,work,answer,False))
    ok,value=answer.get()
    if not ok:raise ValueError(value)
    return value

def solid_open200(src,work):
    """Open src (A3D) directly in the single isolated worker, no copy, and run work(doc)."""
    global solid_worker200
    import queue
    answer=queue.Queue()
    with solid_guard200:
        if solid_worker200 is None:
            solid_worker200=queue.Queue()
            threading.Thread(target=solid_loop200,args=(solid_worker200,),daemon=False).start()
        solid_worker200.put((src,work,answer,True))
    ok,value=answer.get()
    if not ok:raise ValueError(value)
    return value

def read_solid200(src,index,report=lambda stage,part=None,face=None:None):
    def work(doc):
        from win32com.client import CastTo
        d=CastTo(doc,'IKompasDocument3D')
        m=lambda:CastTo(d.TopPart,'IEmbodimentsManager')
        if m().CurrentEmbodimentIndex!=index:m().SetCurrentEmbodiment(index)
        if m().CurrentEmbodimentIndex!=index:raise ValueError('КОМПАС не переключил исполнение')
        return read_mesh200(doc,tell=lambda done,total:report('Читаю грани',None,(done,total)))
    work.report=report
    return mesh_view200(solid_copy200(src,work))

def assembly_mesh200(items,load):
    # Combine the cached local meshes using row-vector placements from IPart7.
    import base64
    from array import array
    def unpack(code,b):
        a=array(code);a.frombytes(base64.b64decode(b));return a
    # Keep contiguous buffers rather than a Python list and three floats per vertex.
    import math
    faces=[];edges=[];holes={};threads={};planes={};groups=[];missing=0;runs=1
    xyz=array('d');wire=array('d');normals=array('b');indices=array('I')
    def transform(points,out,m,origin,unit):
        a,b,c,_,d,e,f,_,g,h,i,_,tx,ty,tz,_=m
        ox,oy,oz=origin
        add=out.append
        for k in range(0,len(points),3):
            x=ox+points[k]*unit;y=oy+points[k+1]*unit;z=oz+points[k+2]*unit
            add(a*x+d*y+g*z+tx);add(b*x+e*y+h*z+ty);add(c*x+f*y+i*z+tz)
    def orient(values,m):
        a,b,c,_,d,e,f,_,g,h,i=m[:11]
        add=normals.append
        for k in range(0,len(values),3):
            x=values[k];y=values[k+1];z=values[k+2]
            add(max(-127,min(127,round(a*x+d*y+g*z))))
            add(max(-127,min(127,round(b*x+e*y+h*z))))
            add(max(-127,min(127,round(c*x+f*y+i*z))))

    for row,m,owners in items:
        v=load(row)
        if not v:
            missing+=1;continue
        if v['threads'] and not v.get('runs'):runs=0
        def rotate(p):return [sum(p[i]*m[4*i+j] for i in range(3)) for j in range(3)]
        def move(p):return [x+t for x,t in zip(rotate(p),m[12:15])]
        pos=unpack('h',v['pos']);nor=unpack('b',v['nor']);line=unpack('h',v['line'])
        order=unpack('H' if len(pos)//3<65536 else 'I',v['order'])
        base=len(xyz)//3
        # Bound the expanded model, including repeated placements, by actual buffer cost.
        size=(len(xyz)+len(pos))*9+(len(wire)+len(line))*8+(len(indices)+len(order))*4
        if size>160*1024**2:
            raise ValueError('Для 3D требуется более 160 МБ геометрии. Выберите подсборку.')
        groups.append([len(pos)//3,owners])
        transform(pos,xyz,m,v['origin'],v['mmPerUnit'])
        transform(line,wire,m,v['origin'],v['mmPerUnit'])
        orient(nor,m)
        indices.extend(base+x for x in order)
        edges.extend(v['edges'])
        for i,face in enumerate(v['faces']):
            fid=str(len(faces));i=str(i)
            faces.append(face)
            if i in v['threads']:threads[fid]=v['threads'][i]
            if i in v['holes']:
                h=v['holes'][i];holes[fid]=dict(h,axis=rotate(h['axis']),center=move(h['center']))
            if i in v['planes']:
                h=v['planes'][i];planes[fid]=dict(plane=rotate(h['plane']),point=move(h['point']))
    if not faces:raise ValueError('Нет доступных деталей. Перечитайте сборку из КОМПАСа.')
    bounds=[];mid=[]
    for j in range(3):
        axis=xyz[j::3];lo=min(axis);hi=max(axis)
        bounds.append(hi-lo);mid.append((lo+hi)/2)
    scale=60000/(math.hypot(*bounds) or 2)
    def pack(values):return base64.b64encode(values).decode('ascii')
    def coords(values):
        return pack(array('h',(round((x-mid[i%3])*scale) for i,x in enumerate(values))))
    if len(xyz)//3<65536:indices=array('H',indices)
    return dict(tags=['','tin'],used=['tin'] if threads else [],runs=runs,origin=mid,mmPerUnit=1/scale,
                pos=coords(xyz),nor=pack(normals),order=pack(indices),line=coords(wire),
                faces=faces,edges=edges,bounds=bounds,groups=groups,missing=missing,
                holes=holes,threads=threads,planes=planes)

def assembly_part200(path,emb,name,own):
    """The key of a mesh inside an assembly. A screw of the library is one file for all lengths, its size stands only in the name."""
    path=str(path).casefold()
    return ident(path),emb or 0,'' if path in own else ' '.join(str(name or '').split())

def read_assembly_meshes200(src,own,skip,keep,report=lambda stage,part=None,face=None:None):
    """Open src (A3D) once and read the raw mesh of every unique part that is not in skip; keep(key, meshes) takes each as soon as it is read."""
    from win32com.client import CastTo
    folder=Path(src).parent
    def work(doc):
        top=CastTo(doc,'IKompasDocument3D').TopPart
        report('Разбираю состав')
        found={};resolved={}
        def visit(x,owner,depth):
            raw=x.FileName or ''
            local=depth and raw.startswith('>')
            p=Path(src) if not depth else (Path(raw) if raw and not local else None)
            if p and not p.is_absolute():p=owner/p
            if p:
                if p not in resolved:
                    cand=p.resolve() if p.suffix.lower() in ('.a3d','.m3d') and p.is_file() else None
                    if not cand and (folder/p.name).is_file():cand=folder/p.name
                    resolved[p]=cand
                p=resolved[p]
            if x.Detail:
                if p and p.suffix.lower()=='.m3d':
                    # As in the rows (02-scan.py): one file may stand here in several embodiments.
                    try:emb=CastTo(x,'IEmbodimentsManager').CurrentEmbodimentIndex
                    except Exception:emb=None
                    key=assembly_part200(p,emb,x.Name,own)
                    if key not in skip:found.setdefault(key,x)
            else:
                parts=x.Parts
                for i in range(parts.Count):
                    visit(CastTo(parts.Item(i),'IPart7'),p.parent if p else owner,depth+1)
        visit(top,folder,0)
        for number,(key,x) in enumerate(found.items(),1):
            stage='Читаю грани: '+str(x.Name or 'деталь')
            tell=lambda done,total:report(stage,(number,len(found)),(done,total))
            try:meshes=faces_mesh200(x,tell=tell)
            except Exception:meshes=None
            keep(key,meshes)
        return len(found)
    work.report=report
    return solid_open200(src,work)

def assembly_items200(root,rows,state=None):
    """Every part of the assembly in its place: (row, matrix, ids of the owners and of the row)."""
    children={};items=[];files=(state or snapshot)['files']
    for row in rows:
        if not row.get('excluded'):children.setdefault(row.get('parent'),[]).append(row)
    def walk(r,m,owners):
        if len(items)>1500:raise ValueError('Выберите меньшую подсборку')
        if not r.get('a'):
            items.append((r,m,owners));return
        for child in children.get(r['id'],()):
            if not child.get('a') and not files.get(child.get('file')):
                # A standard part (PolynomLib) keeps a real .m3d and is readable from the A3D;
                # an embedded one has no file at all and stays unrendered.
                if (child.get('filename') or '').lower().endswith('.m3d'):
                    poses=child.get('poses200') or []
                    if len(poses)!=child.get('qty',len(poses)) or not poses:raise ValueError('Нет координат вхождений для «'+str(child.get('name') or child['id'])+'». Обновите проект.')
                    for p in poses:
                        tr=[sum(p[4*i+k]*m[4*k+j] for k in range(4)) for i in range(4) for j in range(4)]
                        items.append((child,tr,owners+[child['id']]))
                else:
                    items.extend([(child,m,owners+[child['id']])]*int(child.get('qty',1)))
                continue
            poses=child.get('poses200') or []
            if len(poses)!=child.get('qty',len(poses)) or not poses:raise ValueError('Нет координат вхождений для «'+str(child.get('name') or child['id'])+'». Обновите проект.')
            for p in poses:
                tr=[sum(p[4*i+k]*m[4*k+j] for k in range(4)) for i in range(4) for j in range(4)]
                walk(child,tr,owners+[child['id']])
    walk(root,[int(i%5==0) for i in range(16)],[])
    return items

def show_parts200(params):
    """{project, file, uid, parts:[[ids, n]]}: selects these parts in КОМПАС, n is the number among the places with the same ids.
    Nothing in the file changes. A part is found by its file and its place, as the names repeat."""
    key=params.get('file');rows=snapshot.get('rows',[])
    root=next((r for r in rows if r.get('a') and r.get('file')==key and r.get('uid')==params.get('uid')),None)
    if params.get('project')!=snapshot.get('project') or not root:raise ValueError('Выберите сборку заново')
    src=Path(snapshot['files'][key]);items=assembly_items200(root,rows);want=[]
    for ids,n in params['parts'][:200]:
        same=[(r,m) for r,m,owners in items if owners==ids]
        if not 0<=n<len(same):raise ValueError('Состав изменился. Обновите проект.')
        r,m=same[n];want.append((Path(snapshot['files'].get(r.get('file')) or r.get('filename') or '').name.casefold(),m))
    if not want:raise ValueError('Выберите пару')
    try:connect();doc=opened().get(src)
    except ValueError:doc=None
    if doc is None:doc=open_for_edit(src)
    app.Visible=True
    if not doc.Visible:doc.Visible=True
    doc.Active=True
    best=[(1e9,None)]*len(want);names={n for n,_ in want}
    def visit(x,m):
        parts=x.Parts
        for i in range(parts.Count):
            if all(d<1e-3 for d,_ in best):return
            p=CastTo(parts.Item(i),'IPart7');leaf=p.Detail
            name=Path(p.FileName or '').name.casefold()
            if leaf and name not in names:continue
            try:own=list(p.Placement.GetMatrix3D())
            except Exception:continue
            if len(own)!=16:continue
            here=[sum(own[4*r+k]*m[4*k+j] for k in range(4)) for r in range(4) for j in range(4)]
            if not leaf:visit(p,here);continue
            for w,(n,place) in enumerate(want):
                # A turn by a degree counts as much as a shift by a millimetre.
                d=max(max(abs(here[k]-place[k]) for k in (12,13,14)),57*max(abs(here[k]-place[k]) for k in (0,1,2,4,5,6,8,9,10)))
                if n==name and d<best[w][0]:best[w]=(d,p)
    d3=CastTo(doc,'IKompasDocument3D')
    visit(d3.TopPart,[int(i%5==0) for i in range(16)])
    if any(d>.05 for d,_ in best):raise ValueError('В КОМПАСе детали стоят иначе, чем в проекте. Сохраните сборку и обновите проект.')
    chosen=d3.SelectionManager;chosen.UnselectAll()
    if not chosen.Select([p for _,p in best]):raise ValueError('КОМПАС не выделил детали. Завершите в нём текущую команду и повторите.')
    kompas_front200()
    return dict(selected=len(best))

def assembly_solid200(params,root,rows):
    import gzip
    state=solid_state200(params);files=state['files'];items=assembly_items200(root,rows,state)
    one=params.get('part') if params.get('read') else None   # only this row is read again, the rest stays as it is
    aged={}
    src=Path(files[root['file']])
    included={root["id"]}|{owner for _,_,owners in items for owner in owners}
    paths={Path(files[r["file"]]) for r in rows if r["id"] in included and files.get(r.get("file"))}
    def files_now():return {str(p):pathstat(p) for p in sorted(paths)}
    # The placements come from the project: with other placements the kept picture would light the wrong rows.
    layout=ident(('assembly2',[(r['file'],r.get('filename'),r.get('emb'),m,g) for r,m,g in items]))
    stamp=files_now()
    kept=solid_folder200()/(ident(('assembly',str(src),root.get('emb')))+'.json.gz')
    if solid_big200(params,kept):return dict(wait=True,big=True)
    def result(v,cached,newer=(),old=False):
        info=dict(cached=cached,saved=kept.stat().st_mtime if kept.exists() else None,modified=src.stat().st_mtime)
        if newer:info.update(stale=True,newer=[Path(p).name for p in newer],project=any(p.lower().endswith('.a3d') for p in newer))
        if old:info['old']=True
        return dict(v,cacheInfo=info)
    whole=bool(params.get('fresh'))
    try:
        got=json.loads(gzip.decompress(kept.read_bytes()))
        view={} if params.get('check') else got['view']
        if got.get('layout')==layout:
            old=got['files'];newer=[p for p in stamp if old.get(p)!=stamp[p]]
            # Shown at once with a warning; it is read again only by «Обновить», and then only what has changed.
            if not params.get('read'):return result(view,True,newer)
            if one:whole=False;aged={p:old.get(p) for p in newer}
            elif newer:whole=False
            elif not whole:return result(view,True)
        elif 'layout' not in got and got.get('stamp')==ident(('assembly1',[(str(p),pathstat(p)) for p in sorted(paths)],[(r['file'],r.get('emb'),m,g) for r,m,g in items])):
            # Kept before 1.15.49: the picture is right, only the threads were not read then.
            if not params.get('fresh') or not params.get('read'):return result(view,True,old=True)
            whole=False
        elif one:whole=False
    except (OSError,ValueError,KeyError,EOFError):pass
    if not params.get('read'):return dict(wait=True)
    report=solid_teller200(params)
    own={str(files[f]).casefold() for f in files}
    a3d=ident(('library1',[(p,s) for p,s in stamp.items() if p.lower().endswith('.a3d')]))
    # Every part has its own picture, the same one as for leafing through. A screw of the library is taken only while the assemblies are the same.
    parts={}
    for r,_,_ in items:
        file=files.get(r.get('file'),'');path=Path(file or r.get('filename') or '.')
        if path.suffix.lower()!='.m3d':continue
        key=assembly_part200(path,r.get('emb'),r.get('name'),own)
        if key in parts:continue
        if file:
            try:parts[key]=(path,solid_kept200(path,r.get('emb') or 0),solid_stamp200(path),r)
            except OSError:continue
        else:parts[key]=(path,solid_folder200()/(ident(('library1',str(src),key))+'.json.gz'),a3d,r)
    views={}
    def take(key,late=False):
        path,place,mark,_=parts[key]
        try:
            got=json.loads(gzip.decompress(place.read_bytes()))
            if got['stamp']==mark or late:views[key]=got['view'];return True
        except (OSError,ValueError,KeyError,EOFError):pass
        return False
    def keep(key,meshes):
        """Written at once: a reading that is interrupted goes on from here the next time."""
        try:view=meshes if isinstance(meshes,dict) else mesh_view200(meshes) if meshes else None
        except (OSError,ValueError):view=None
        views[key]=view
        if not view or key not in parts:return
        path,place,mark,r=parts[key]
        try:
            if not r.get('file') or solid_stamp200(path)==mark:keep_file74(place,gzip.compress(json.dumps(dict(stamp=mark,view=view)).encode(),3))
        except OSError:pass
    if one:
        need=[key for key in parts if parts[key][3].get('uid')==one or any(r.get('uid')==one and Path(files.get(r.get('file'),'.'))==parts[key][0] and (r.get('emb') or 0)==(parts[key][3].get('emb') or 0) for r,_,_ in items)]
        if not need or not parts[need[0]][3].get('file'):raise ValueError('У этой детали нет своего файла. Нажмите «Обновить» под картинкой.')
        aged.pop(str(parts[need[0]][0]),None)
        # The other changed parts keep their former look and the warning.
        for key in parts:
            if key not in need:take(key,True)
    else:need=[key for key in parts if whole or not take(key)]
    # A few changed parts are read one by one from their own files, without opening the whole assembly.
    if need and len(need)<=max(5,len(parts)//3) and all(parts[key][3].get('file') for key in need):
        for number,key in enumerate(need,1):
            path,_,_,r=parts[key]
            tell=lambda stage,part=None,face=None:report(stage+': '+str(r.get('name') or path.stem),(number,len(need)),face)
            try:keep(key,read_solid200(path,r.get('emb') or 0,tell))
            except ValueError:
                if one:raise
                views[key]=None
    elif need:
        read_assembly_meshes200(src,own,set(parts)-set(need),keep,report)
        # The name in the project may be corrected by hand: a single size of this file is it all the same.
        for key in need:
            if key not in views:
                same=[k for k in views if k[:2]==key[:2] and k not in parts]
                if len(same)==1:keep(key,views[same[0]])
    def load(r):
        file=files.get(r.get('file'),'')
        return views.get(assembly_part200(Path(file or r.get('filename') or '.'),r.get('emb'),r.get('name'),own))
    report('Собираю изображение')
    v=assembly_mesh200(items,load)
    if stamp!=files_now():raise ValueError('Состав изменился. Перечитайте сборку.')
    # Cache even a partial view: a missing mesh must not force a full re-read on every switch.
    # The missing components stay in v['missing'] and are retried only on «Обновить».
    keep_file74(kept,gzip.compress(json.dumps(dict(layout=layout,files={**stamp,**{p:t for p,t in aged.items() if p in stamp}},view=v)).encode(),3))
    solid_trim200()
    return result(v,False,list(aged))

def solid200(params):
    """{file, emb, project, read, fresh, check}: the picture. Without read only what is kept: {wait:true} when there is nothing, cacheInfo.stale when
    the file is newer. fresh: read again. check: only cacheInfo, no geometry.
    small: nothing when the kept picture is larger than SMALL200."""
    import gzip
    if params.get('thumbVersions'):
        # A stored project may be opened again without rescanning the assembly.
        state=solid_state200(params)
        if params.get('project')!=state.get('project'):raise ValueError('Проект закрыт')
        files=state['files']
        keys={r.get('file') for r in state['rows']}
        return dict(versions={k:pathstat(Path(files[k])) for k in keys if files.get(k) and Path(files[k]).suffix.lower() in ('.m3d','.a3d')})
    key=params.get('file');index=int(params.get('emb') or 0)
    if not key or params.get('project')!=solid_state200(params).get('project') or not any(r.get('file')==key for r in solid_state200(params).get('rows',[])):raise ValueError('Обновите выбор детали')
    state=solid_state200(params);src=Path(state['files'][key])
    report=solid_teller200(params)
    if params.get('read'):report('Перечитываю' if params.get('fresh') else 'Проверяю кэш')
    if src.suffix.lower()=='.a3d' and src.is_file():
        rows=state['rows']
        root=next((r for r in rows if r.get('a') and r.get('file')==key and r.get('uid')==params.get('uid')),None)
        if not root:raise ValueError('Выберите сборку заново')
        if not params.get('read'):return assembly_solid200(params,root,rows)
        if not params.get('fresh'):
            got=assembly_solid200({**params,'read':False},root,rows)
            if not got.get('wait') and not got['cacheInfo'].get('stale'):return got
        # One reading at a time; what the former one has read is taken from the disk.
        with solid_wait200:return assembly_solid200(params,root,rows)
    if src.suffix.lower()!='.m3d' or not src.is_file():raise ValueError('Объёмной показывается только деталь .m3d')
    def version():return solid_stamp200(src),src.stat().st_mtime
    stamp,modified=version()
    kept=solid_kept200(src,index)
    if solid_big200(params,kept):return dict(wait=True,big=True)
    def result(v,cached):
        if not params.get('meta') or not kept.exists():return v
        return dict(v,cacheInfo=dict(saved=kept.stat().st_mtime,modified=modified,cached=cached))
    def had():
        try:
            got=json.loads(gzip.decompress(kept.read_bytes()))
            view={} if params.get('check') else got['view']
            if got['stamp']==stamp==version()[0]:return result(view,True)
            # The file is newer: the kept picture with a warning, «Обновить» reads it again.
            if params.get('read') or not params.get('meta'):return None
            v=result(view,True);v['cacheInfo'].update(stale=True,newer=[src.name]);return v
        except (OSError,ValueError,KeyError,EOFError):return None
    fresh=bool(params.get('read') and params.get('fresh'))
    view=None if fresh else had()
    if view or not params.get('read'):return view or dict(wait=True)
    # One hidden КОМПАС at a time: a second click waits and takes what the first has read.
    with solid_wait200:
        view=None if fresh else had()
        if view:return view
        view=read_solid200(src,index,report) if params.get('progress') else read_solid200(src,index)
        if version()[0]!=stamp:raise ValueError('Файл изменился во время чтения. Выберите деталь заново.')
        if view:
            keep_file74(kept,gzip.compress(json.dumps(dict(stamp=stamp,view=view)).encode(),5))
            solid_trim200()
            return result(view,False)
    return view
