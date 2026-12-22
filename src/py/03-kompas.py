

snapshot={}
app=None
def kompas_front200():
    """The window of КОМПАС over the manager. The click in the manager gives it the right to do so."""
    import win32gui,win32con
    found=[]
    def look(h,_):
        if win32gui.IsWindowVisible(h) and win32gui.GetWindowText(h).startswith('КОМПАС-3D') and not win32gui.GetWindow(h,win32con.GW_OWNER):found.append(h)
        return True
    win32gui.EnumWindows(look,None)
    for h in found[:1]:
        if win32gui.IsIconic(h):win32gui.ShowWindow(h,win32con.SW_RESTORE)
        try:win32gui.SetForegroundWindow(h)
        except Exception:pass
def close_doc200(params):
    """Closes a file of the project in КОМПАС. КОМПАС asks itself about the unsaved edits and the user answers there:
    «Отмена» leaves the file open. In a hidden КОМПАС nobody would see the question, so its window is shown first."""
    name=str(params.get('name') or '').casefold();folder=project_base(rootfile())
    connect()
    docs=[(p,d) for p,d in opened().items() if p.name.casefold()==name and p.is_relative_to(folder)]
    require(len(docs)<2,'В КОМПАСе открыто несколько файлов с таким именем. Закройте нужный сами.')
    if not docs:return dict(closed=True)
    p,d=docs[0];hide=app.HideMessage
    try:
        app.HideMessage=0;app.Visible=True
        if not d.Visible:d.Visible=True
        d.Active=True;kompas_front200()
        d.Close(2)
    finally:app.HideMessage=hide
    return dict(closed=p not in opened())
def open_for_edit(p):
    global app
    try:app=gencache.EnsureDispatch(GetActiveObject('Kompas.Application.7'))
    except Exception:app=gencache.EnsureDispatch('Kompas.Application.7')
    app.Visible=True
    doc=opened().get(p)
    if doc is None:doc=app.Documents.Open(str(p),True,False)
    if not doc or Path(doc.PathName)!=p:raise RuntimeError('Не открылся выбранный файл.')
    if not doc.Visible:doc.Visible=True
    doc.Active=True
    if doc.ReadOnly and os.access(p,os.W_OK):
        try:doc.ReadOnly=False
        except Exception:pass
    return doc
from contextlib import contextmanager
import uuid
def connect():
    global app
    try:app=gencache.EnsureDispatch(GetActiveObject('Kompas.Application.7'))
    except Exception:raise ValueError('Запустите КОМПАС-3D и откройте сборку.')
    return app
def opened():
    found={}
    ds=app.Documents
    for i in range(ds.Count):
        d=ds.Item(i)
        name=d.PathName if d else None
        if name:found[Path(name)]=d
    return found
@contextmanager
def document(p,docs):
    own=p not in docs
    d=app.Documents.Open(str(p),False,True) if own else docs[p]
    if not d or Path(d.PathName)!=p:raise ValueError('Не открылся '+p.name)
    try:yield d
    finally:
        if own:d.Close(0)
def rootfile():return Path(snapshot['rows'][0]['filename'])
def update(later=False):
    global snapshot
    connect()
    p=rootfile()
    show_scan_progress122('Открываю сборку',p)
    with document(p,opened()) as d:result=scan(d,p,later,show_progress=True)
    snapshot=result
    snapshot['project']=current
    keepstate()
    return result
def projectfiles(folder):
    for directory,sub,names in os.walk(folder,onerror=lambda e:(_ for _ in ()).throw(e)):
        here=Path(directory)
        sub[:]=[s for s in sub if s.casefold() not in ('trash','экспорт окбсп','.git') and (here/s).resolve()==here/s]
        for name in names:
            p=here/name
            if p.suffix.lower() in ('.a3d','.m3d','.cdw','.spw') and p.resolve()==p:yield p
def refcachefile(folder):
    return storage/('dependencies-'+ident(str(folder))+'.json')
def filehash(p):
    h=hashlib.sha256()
    with p.open('rb') as f:
        for chunk in iter(lambda:f.read(1048576),b''):h.update(chunk)
    return h.hexdigest()
def dependency_index(folder,active,failfast=True):
    path=refcachefile(folder)
    try:prior=json.loads(path.read_text(encoding='utf8'))
    except (OSError,ValueError):prior={}
    cache={};refs={};errors=[];hits=0
    files=list(projectfiles(folder))
    for p in files:
        try:
            k=str(p);cached=prior.get(k,{})
            opened_now=p in active
            digest=filehash(p)
            if not opened_now and cached.get('sha')==digest and isinstance(cached.get('refs'),list):
                paths={Path(t) for t in cached['refs']};hits+=1
            else:
                with document(p,active) as d:paths=links(d)
            refs[p]=paths
            if not opened_now or not active[p].Changed:
                cache[k]=dict(sha=digest,refs=list(map(str,paths)))
        except Exception as e:
            if failfast:raise
            errors.append(p.name+' · '+str(e))
    try:
        tmp=path.with_suffix('.'+uuid.uuid4().hex+'.tmp')
        tmp.write_text(json.dumps(cache,ensure_ascii=False),encoding='utf8')
        tmp.replace(path)
    except OSError:pass
    return refs,errors,hits
