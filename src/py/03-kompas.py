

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
    if doc is None:
        # КОМПАС may ask «Изменена модель… Перестроить чертеж?» and the call waits for the answer: the user has to see it.
        kompas_front200()
        doc=app.Documents.Open(str(p),True,False)
    if not doc or Path(doc.PathName)!=p:raise RuntimeError(not_open200(p))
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
def held200(p):
    """Another program keeps the file: it cannot be opened for reading alone. Nothing is written."""
    import ctypes
    k=ctypes.WinDLL('kernel32',use_last_error=True);k.CreateFileW.restype=ctypes.c_void_p
    h=k.CreateFileW(ctypes.c_wchar_p(str(p)),ctypes.c_uint32(0x80000000),0,None,3,0,None)
    if h==ctypes.c_void_p(-1).value:return ctypes.get_last_error()==32
    k.CloseHandle(ctypes.c_void_p(h));return False
def not_open200(p):
    """Why КОМПАС gave no document. It can keep a file whose document is an empty place in its list: only a restart frees it."""
    text='Не открылся файл '+p.name
    try:
        ds=app.Documents
        if held200(p) and any(ds.Item(i) is None for i in range(ds.Count)):
            text+=' · КОМПАС держит его, но среди открытых документов не показывает. Сохраните свою работу в КОМПАСе, закройте его и запустите снова'
        log200('  '+text+' · открыто в КОМПАСе: '+'; '.join((ds.Item(i).PathName or '?') if ds.Item(i) else 'пустое место' for i in range(ds.Count)))
    except Exception:pass
    return text+'.'
def kompas_asks200():
    """A window of КОМПАС stands over its main one and blocks it: most likely a question. Without COM, which would wait too."""
    import win32gui,win32con
    found=[]
    def look(h,_):
        if win32gui.IsWindowVisible(h) and win32gui.GetWindowText(h).startswith('КОМПАС-3D') and not win32gui.GetWindow(h,win32con.GW_OWNER) and not win32gui.IsWindowEnabled(h):found.append(h)
        return True
    win32gui.EnumWindows(look,None)
    return bool(found)
def alive200(d,p):
    """The document is still that file. One from the list made a moment ago may have been closed since, by the preview or by the user."""
    try:return bool(d) and Path(d.PathName)==p
    except Exception:return False
def count200():
    try:return app.Documents.Count
    except Exception:return None
def drop200(d,p,before,shown=False):
    """КОМПАС gave another document instead of the asked one. It is closed only when this very call has made it: hidden, new, without edits.
    Seen with files of one name in different folders. Returns the text for the user."""
    text='Вместо файла '+p.name+' КОМПАС открыл другой документ'
    try:
        other=Path(d.PathName);log200('  вместо '+str(p)+' КОМПАС отдал '+str(other))
        text+=': '+str(other)
        if before is not None and app.Documents.Count>before and (shown or not d.Visible) and not d.Changed:d.Close(0)
    except Exception:pass
    return text+'. Помогает перезапуск КОМПАСа.'
def open_sure200(p,shown,readonly):
    """Documents.Open for writing. КОМПАС can give a file of the same name from another folder: nothing may be written there."""
    before=count200();lap200('открытие',p);d=app.Documents.Open(str(p),shown,readonly);lap200('правка',p)
    if not d:raise ValueError(not_open200(p))
    if not alive200(d,p):raise ValueError(drop200(d,p,before,shown))
    return d
def copy_names200(p):
    """The names of the files a document links to, read from a copy with a name of its own. For a file КОМПАС does not give.
    Only the names: the copy stands in another folder. Checked on 90 files: the same names of the files that exist."""
    folder=storage/'Временные копии';folder.mkdir(parents=True,exist_ok=True)
    copy=folder/(uuid.uuid4().hex+p.suffix);hide=app.HideMessage
    try:
        shutil.copy2(p,copy);app.HideMessage=1
        with document(copy,{}) as d:return {x.name.casefold() for x in links(d)}
    finally:
        app.HideMessage=hide
        try:copy.unlink()
        except OSError:pass
@contextmanager
def document(p,docs):
    own=not alive200(docs.get(p),p);was=lap_now200()
    if own:
        log_file200(p,'открываю');lap200('открытие для чтения',p)
        # The preview may be closing the same file at this moment: КОМПАС gives nothing then, a moment later it does.
        for wait in (0,.3,.7):
            time.sleep(wait);before=count200();d=app.Documents.Open(str(p),False,True)
            if alive200(d,p):break
            if d:raise ValueError(drop200(d,p,before))
    else:d=docs[p]
    if not alive200(d,p):raise ValueError(not_open200(p))
    lap200('чтение',p)
    try:yield d
    finally:
        if own:lap200('закрытие после чтения',p);d.Close(0)
        lap200(*was)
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
def dependency_index(folder,active,failfast=True,wanted=None,needed=()):
    """wanted: the names of the files to be renamed. A file КОМПАС does not give is then checked by its copy, and one outside of
    needed (the files of the table) does not stop the work even when the copy is not given: it comes back in the errors."""
    wanted={x.casefold() for x in wanted or ()}
    path=refcachefile(folder)
    try:prior=json.loads(path.read_text(encoding='utf8'))
    except (OSError,ValueError):prior={}
    cache={};refs={};errors=[];hits=0
    def save(found):
        try:
            tmp=path.with_suffix('.'+uuid.uuid4().hex+'.tmp')
            tmp.write_text(json.dumps(found,ensure_ascii=False),encoding='utf8')
            tmp.replace(path)
        except OSError:pass
    # For a write or a rename the caller gives the table of the project (needed): only its files are indexed.
    # The whole folder is walked only for an audit that must find the files outside the tree.
    files=[p for p in sorted(set(needed)) if p.is_file()] if needed else list(projectfiles(folder))
    for p in files:
        k=str(p);digest='';opened_now=False
        try:
            cached=prior.get(k,{})
            # An open file without unsaved edits is the one on the disk: what is known about it holds.
            opened_now=p in active and alive200(active[p],p) and bool(active[p].Changed)
            digest=filehash(p)
            if not opened_now and cached.get('sha')==digest and isinstance(cached.get('refs'),list):
                paths={Path(t) for t in cached['refs']};hits+=1
            elif not opened_now and wanted and cached.get('sha')==digest and isinstance(cached.get('names'),list) and not wanted.intersection(cached['names']):
                # Read from its copy before.
                refs[p]=set();cache[k]=cached;hits+=1;continue
            else:
                with document(p,active) as d:paths=links(d)
            refs[p]=paths
            if not opened_now:
                cache[k]=dict(sha=digest,refs=list(map(str,paths)),v=pathstat(p))
        except Exception as e:
            if failfast and wanted:
                try:names=copy_names200(p)
                except Exception as error:names=None;log200('  копия тоже не открылась: '+str(p)+' · '+str(error))
                if names is not None and not names&wanted:
                    refs[p]=set();log200('  ссылки проверены по копии, на переименованное их нет: '+str(p))
                    if digest and not opened_now:cache[k]=dict(sha=digest,names=sorted(names))
                    continue
                if names is None and p not in needed:
                    refs[p]=set();errors.append(str(p));continue
                save({**prior,**cache})
                raise ValueError((str(e) if names is None else 'КОМПАС не открыл файл, в котором есть ссылка на переименованное: '+p.name+'.')+' Папка: '+str(p.parent))
            if failfast:
                # What has been read stays, the next attempt goes on from here.
                save({**prior,**cache});log200('  связи не прочитаны: '+str(p));raise
            errors.append(p.name+' · '+str(e))
    save(cache)
    return refs,errors,hits
