import pythoncom
from pathlib import Path
import time,subprocess,ctypes
from http.server import BaseHTTPRequestHandler, HTTPServer
from urllib.parse import unquote
import sys
frozen=bool(getattr(sys,'frozen',False))
here=Path(sys.executable if frozen else __file__).resolve().parent
assets=Path(getattr(sys,'_MEIPASS',here))
import os
storage=Path(os.environ['LOCALAPPDATA'])/'OKBSP'/'ProjectManager'
storage.mkdir(exist_ok=True,parents=True)
if frozen:
    import win32com,win32com.gen_py
    gen=str(storage/'gen_py_36')
    Path(gen).mkdir(exist_ok=True)
    win32com.__gen_path__=gen
    # Keep generated parents and on-demand children in the same private cache.
    win32com.gen_py.__path__=[gen]
from win32com.client import gencache,GetActiveObject
if frozen:
    gencache.is_readonly=False
    gencache.is_zip=False
    gencache.Rebuild(verbose=0)

base=(here/'Викинг').resolve()
host='127.0.0.1'
port=49288
url=f'http://{host}:{port}'
from pathlib import Path
from win32com.client import CastTo
import os,json,re,hashlib,math
from collections import defaultdict
def ident(s):return hashlib.sha256(str(s).encode()).hexdigest()[:24]
def prop(obj,k,default=''):
    try:return getattr(obj,k)
    except Exception:return default
def token(s):
    return re.sub(r'[\s_-]+',' ',s.strip()).casefold()
def index(stem):
    m=re.match(r'^(\S+?\.\d+\.\d+\.\d+(?:-\d{2})?)(?=[ -]|$)',stem)
    return m[1] if m else stem
def scan(active,expected=None,later=False):
    if not active or active.DocumentType!=5:raise ValueError('Откройте сборку A3D в КОМПАСе и сделайте её активной.')
    path=Path(active.PathName)
    if not path.is_file():raise ValueError('Для чтения нужна сохранённая сборка.')
    if expected and path!=expected:raise ValueError('Сборка не совпадает с тестовой копией.')
    folder=path.parent
    files={}
    warnings=[]
    catalogs={}
    finishes={}
    aliases=readaliases()
    def register(f):
        if not f:return ''
        key=ident(str(f).casefold())
        files[key]=str(f)
        return key
    def catalog(directory):
        if directory not in catalogs:
            byname=defaultdict(list)
            if directory.is_dir():
                for f in directory.iterdir():
                    ext=f.suffix.lower()
                    if ext=='.pdf' and re.search(r' — Спецификация(?:_\d+)?$',f.stem,re.I):continue
                    if ext=='.pdf' and ' — с водяным знаком' in f.stem:continue
                    if ext in ('.pdf','.cdw') and f.is_file():
                        for k in {token(f.stem),token(index(f.stem))}:
                            byname[ext,k].append(f)
            catalogs[directory]=byname
        return catalogs[directory]
    def related(p,mark,ext):
        if not p or p.stem.lower().startswith('plib_'):return []
        dirs=list(dict.fromkeys([p.parent,folder]))
        folders=([d/'PDF' for d in dirs] if ext=='.pdf' else [])+dirs
        former=aliases.get(str(p),'')
        for key in dict.fromkeys([token(p.stem),token(index(p.stem)),token(mark),token(former),token(index(former))]):
            if key:
                found=list(dict.fromkeys(f for d in folders for f in catalog(d)[ext,key]))
                if found:return [register(f) for f in found]
        return []
    resolved_paths={}
    versions={}
    def walk(x,owner,depth):
        raw=prop(x,'FileName') or ''
        local=depth and raw.startswith('>')
        p=path if not depth else (Path(raw) if raw and not local else None)
        if p and not p.is_absolute():p=owner/p
        if p:
            if p not in resolved_paths:
                candidate=p.resolve() if not p.stem.lower().startswith('plib_') and p.suffix.lower() in ('.a3d','.m3d') and p.is_file() else None
                if not candidate and folder==base and not p.resolve().is_relative_to(base) and not p.resolve().is_relative_to(Path(r'C:\Program Files\ASCON\KOMPAS-3D v23\Libs')):
                    candidate=folder/p.name if (folder/p.name).is_file() else None
                resolved_paths[p]=candidate
                if candidate:versions[candidate]=pathstat(candidate)
            p=resolved_paths[p]
        a=not x.Detail
        name=prop(x,'Name') or (p.stem if p else 'Без имени')
        mark=prop(x,'Marking') or ''
        mass=prop(x,'Mass',None)
        if mass is not None and (not math.isfinite(mass) or mass<0):mass=None
        mat=prop(x,'Material') or ''
        try:excluded=bool(CastTo(x,'IFeature7').Excluded)
        except Exception:excluded=False
        try:emb=CastTo(x,'IEmbodimentsManager').CurrentEmbodimentIndex
        except Exception:emb=None
        kind='Сборка' if a else 'Крепёж' if re.match(r'^(винт|гайка|шайба|болт|шпилька|шуруп)\b',name,re.I) else 'ПКИ' if prop(x,'Standard',False) or '[ПРОЧИЕ]' in raw else 'Деталь'
        file=register(p)
        layer=layerno(x) if depth else ''
        color=colorhex(x)
        key=ident((file or raw,mark,name,emb,a,mat,excluded,layer,color))
        if (file,emb) not in finishes:finishes[file,emb]=optical(x) if file and not a else ''
        row=dict(finish=finishes[file,emb],purchaseAssembly=bool(depth and a and prop(x,'Standard',False)),idx=p.stem if p else '',file=file,filename=str(p or raw or 'Локальный компонент'),name=name,mark=mark,a=a,qty=1,mat=mat,mass=mass,type=kind,excluded=excluded,emb=emb,docs=related(p,mark,'.cdw'),pdf=related(p,mark,'.pdf'),color=color,layer=layer,comment='',version=versions.get(p,''),rho=prop(x,'Density',0) or 0)
        children={}
        if a and not file and Path(raw).stem.lower().startswith('plib_'):row['plib47']=True
        if not file and not a and not excluded:
            try:
                if local and x.IsLocal and not CastTo(x,'IFeature7').ResultBodies:row['virtual46']=True
            except Exception:pass
        if a:
            parts=x.Parts
            for i in range(parts.Count):
                sub=CastTo(parts.Item(i),'IPart7')
                sig,child,desc=walk(sub,p.parent if p else owner,depth+1)
                if sig in children:children[sig][0]['qty']+=1
                else:children[sig]=(child,desc)
            if depth and not children:warnings.append(name)
        return ident((key,round(mass,5) if mass!=None else None,[(k,c[0]['qty']) for k,c in children.items()])),row,children
    rows=[]
    def flatten(r,children,parent,total,branch):
        i=len(rows)
        uid=ident((branch,r['file'] or r['filename'],r['emb'],r['excluded'],r['mark'],r['name']))
        if uid in used:uid=ident((uid,i))
        used.add(uid)
        r.update(id=i,parent=parent,total=total*r['qty'],uid=uid)
        rows.append(r)
        for child,desc in children.values():flatten(child,desc,i,r['total'],uid)
    used=set()
    _,r,children=walk(CastTo(active,'IKompasDocument3D').TopPart,folder,0)
    flatten(r,children,None,1,'')
    return find_specs(dict(rows=rows,files=files,warnings=warnings,materials=materials(),stamp=time.strftime('%d.%m.%Y %H:%M:%S')),later=later)



import time
def materials():
    path=Path(r'C:\Program Files\ASCON\KOMPAS-3D v23\Sys\GRAPHIC.DNS')
    if not path.exists():return []
    return list(dict.fromkeys(l.partition('=')[0].strip() for l in path.read_text(encoding='utf-16' if path.read_bytes().startswith(b'\xff\xfe') else 'cp1251',errors='replace').splitlines() if re.search(r'=\s*\d',l)))


snapshot={}
app=None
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
    with document(p,opened()) as d:result=scan(d,p,later)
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


def pin_window(params):
    if native is not None:
        if params.get('toggle'):native.on_top=not native.on_top
        return dict(pinned=native.on_top)
    import win32gui,win32con
    token=params['token']
    require(re.fullmatch('[a-f0-9]{16}',token),'Неизвестный идентификатор окна')
    marker='ОКБСП-'+token
    for _ in range(25):
        matches=[]
        def collect(h,_):
            if win32gui.IsWindowVisible(h) and win32gui.GetClassName(h).startswith('Chrome_WidgetWin') and marker in win32gui.GetWindowText(h):matches.append(h)
            return True
        win32gui.EnumWindows(collect,None)
        if len(matches)==1:
            hwnd=matches[0]
            break
        hwnd=win32gui.GetForegroundWindow()
        if hwnd and win32gui.GetClassName(hwnd).startswith('Chrome_WidgetWin') and marker in win32gui.GetWindowText(hwnd):break
        time.sleep(.04)
    else:raise ValueError('Откройте менеджер в отдельном окне через «Менеджер проекта.pyw» и нажмите кнопку ещё раз.')
    is_pinned=lambda:bool(win32gui.GetWindowLong(hwnd,win32con.GWL_EXSTYLE)&win32con.WS_EX_TOPMOST)
    if params.get('toggle'):
        after=win32con.HWND_NOTOPMOST if is_pinned() else win32con.HWND_TOPMOST
        win32gui.SetWindowPos(hwnd,after,0,0,0,0,win32con.SWP_NOSIZE|win32con.SWP_NOMOVE|win32con.SWP_NOACTIVATE)
    return dict(pinned=is_pinned())
shared=here/'Комментарии'

def note_key(r):
    # File paths contain different user names on different computers.
    p=Path(r['filename'])
    if r['file'] and p.suffix.lower() in ('.a3d','.m3d') and not p.stem.lower().startswith('plib_'):
        parts=[p.suffix,r['idx'] or p.stem,r.get('emb') or 0]
    else:
        parts=[r['type'],r['mark'],r['name'],r['mat'],r.get('emb') or 0]
    return ident(json.dumps([str(v).strip().casefold() for v in parts],ensure_ascii=False))
def note_catalog():
    if not shared.exists():return {}
    require(shared.resolve()==shared,'Папка комментариев перенаправлена')
    return {f.stem:f for f in shared.glob('*.json') if re.fullmatch('[a-f0-9]{24}',f.stem)}
def note_read(key,catalog):
    if key not in catalog:return dict(text='',rev='')
    p=catalog[key]
    require(p.resolve()==p,'Недопустимый путь комментария')
    record=json.loads(p.read_text(encoding='utf-8-sig'))
    require(isinstance(record.get('text'),str) and isinstance(record.get('rev'),str),'Проверьте '+p.name)
    return dict(text=record['text'],rev=record['rev'])
def note_save(row,text,rev,catalog):
    require(isinstance(text,str) and len(text)<=8000,'Комментарий должен содержать не более 8000 символов')
    key=row['noteKey']
    old=note_read(key,catalog)
    if old['text']==text:return old
    if old['rev']!=rev:return dict(**old,conflict=True)
    shared.mkdir(exist_ok=True)
    require(shared.resolve()==shared,'Неверный путь комментариев')
    target=shared/(key+'.json')
    item=dict(index=row['idx'],model=Path(row['filename']).name if row['file'] else row['name'],emb=row.get('emb') or 0,text=text,rev=uuid.uuid4().hex)
    tmp=shared/(key+'.'+uuid.uuid4().hex+'.tmp')
    tmp.write_text(json.dumps(item,ensure_ascii=False,indent=2),encoding='utf8')
    try:
        if old['rev']:tmp.replace(target)
        else:tmp.rename(target)
    finally:
        if tmp.exists():tmp.unlink()
    catalog[key]=target
    return dict(text=text,rev=item['rev'])
def note_action(params):
    sid=params['project']
    require(sid in projects,'Вкладка закрыта')
    rows={r['noteKey']:r for r in projects[sid]['rows']}
    catalog=note_catalog()
    if 'key' in params:
        return note_save(rows[params['key']],params['text'],params['rev'],catalog)
    result={k:note_read(k,catalog) for k in rows.keys() & catalog.keys()}
    return dict(items=result)
def copy_notes(rows,fresh,mapping):
    try:
        byuid={r['uid']:r for r in fresh['rows']}
        catalog=note_catalog()
        for r in rows:
            n=byuid.get(mapping.get(r['uid']))
            key=r['noteKey']
            if n and key in catalog and key!=n['noteKey']:
                old=note_read(key,catalog)
                if old['text']:
                    result=note_save(n,old['text'],'',catalog)
                    if result.get('conflict'):return 'Для нового индекса уже есть другой комментарий. Исходный сохранён отдельно.'
    except Exception as e:return 'Проверьте перенос комментариев. '+str(e)
    return ''
def client_file():
    path=ctypes.create_unicode_buffer(32768)
    try:
        if ctypes.windll.shell32.SHGetFolderPathW(None,5,None,0,path)==0 and path.value:
            return Path(path.value)/'ОКБСП'/'Менеджер проекта'/'settings.json'
    except Exception:pass
    return Path.home()/'Documents'/'ОКБСП'/'Менеджер проекта'/'settings.json'
prefsFile=storage/'settings45.json'
prefsBackup=storage/'settings.json'
prefsCopies=storage/'Копии настроек'
def prefs_load():
    # Damaged files are skipped. The last source holds the defaults built into the EXE.
    try:copies=sorted(prefsCopies.glob('*.json'),reverse=True)
    except OSError:copies=[]
    for path in (prefsFile,prefsBackup,*copies,assets/'Настройки.json'):
        try:
            result=json.loads(path.read_text(encoding='utf-8-sig'))
            if isinstance(result,dict) and result:
                if path!=prefsFile:
                    try:prefs_save(result)
                    except OSError:pass
                return result
        except (OSError,ValueError):pass
    return {}
def prefs_save(params):
    names=('okbsp3','okbspThemes','okbspLook','okbsp.tree.order')
    result={k:params[k] for k in names if k in params and isinstance(params[k],dict)}
    require(result.get('okbspLook'),'Получены неполные настройки')
    # One copy a day, taken before the first change. The last ten are kept.
    try:
        copy=prefsCopies/(time.strftime('%Y-%m-%d')+'.json')
        if not copy.is_file() and isinstance(json.loads(prefsFile.read_text(encoding='utf-8-sig')).get('okbspLook'),dict):
            prefsCopies.mkdir(exist_ok=True)
            copy.write_bytes(prefsFile.read_bytes())
            for old in sorted(prefsCopies.glob('*.json'),reverse=True)[10:]:old.unlink()
    except (OSError,ValueError,AttributeError):pass
    save_json(prefsBackup,result)
    prefsFile.parent.mkdir(parents=True,exist_ok=True)
    save_json(prefsFile,result)
    return {}


formatCache={}
def pdf_formats(path):
    try:
        version=pathstat(path)
        if path in formatCache and formatCache[path][0]==version:return formatCache[path][1]
        with pdfLock:
            import fitz
            with fitz.open(str(path)) as doc:
                values=[]
                for page in doc:
                    w,h=sorted(round(n*25.4/72) for n in (page.rect.width,page.rect.height))
                    values.append(next(('А'+str(i) for i,(a,b) in enumerate([(841,1189),(594,841),(420,594),(297,420),(210,297),(148,210),(105,148)]) if abs(w-a)<=3 and abs(h-b)<=3),str(w)+'×'+str(h)))
                text=' '.join(values)
        formatCache[path]=(version,text)
        return text
    except Exception:return ''
def duplicate_paths(paths):
    sets=defaultdict(set)
    for p in paths:
        if p.suffix.lower() in ('.a3d','.m3d'):
            sets[(p.parent,re.sub(r'\s*\(\d+\)$','',p.stem).casefold(),p.suffix.lower())].add(p)
    return {str(p):' / '.join(sorted(q.name for q in group)) for group in sets.values() if len(group)>1 for p in group}
def export_dirs43(root,options):
    dirs={}
    for k in ('PDF','STEP','PDF_archive','STEP_archive'):
        name=options.get(k,k).strip()
        sub=Path(name)
        require(name and not sub.anchor and sub.parts and not any(x=='..' or x.lower()=='old' or x.endswith((' ','.')) or Path(x).is_reserved() or re.search(r'[<>:"|?*\x00-\x1f]',x) for x in sub.parts),'Нужен относительный путь внутри РКД без .., Old и недопустимых символов')
        q=root/sub
        require(q.resolve()==q and q.is_relative_to(root) and not q.is_file(),'Недоступная папка '+name)
        require(q not in dirs.values(),'Папки экспорта должны различаться')
        dirs[k]=q
    return dirs

failed43=set()
def match43(state,read=False,deadline=None):
    """Links of the drawings. New and changed files are read in KOMPAS until the deadline, the rest is counted in pending43."""
    root=Path(state['rows'][0]['filename']).parent
    if not root.is_dir():return
    try:pdfdir=export_dirs43(root,prefs_load().get('okbspLook',{}).get('export43',{}))['PDF']
    except Exception:pdfdir=root/'PDF'
    bypath=defaultdict(list)
    byname=defaultdict(set)
    for r in state['rows']:
        if not r['file']:continue
        model=Path(r['filename'])
        bypath[model].append(r)
        byname[model.name.casefold()].add(model)
    cacheFile=storage/('cdw43-'+ident(str(root))+'.json')
    try:cache=json.loads(cacheFile.read_text('utf8'))
    except Exception:cache={}
    active=None
    missing=[];pending=0;done=0
    for d in {root,root/'CDW',root/'Чертежи'}|{p.parent for p in bypath if p.is_relative_to(root)}:
        if not d.is_dir() or d.resolve()!=d:continue
        for f in d.glob('*.cdw'):
            try:
                if not f.is_file() or f.resolve()!=f:continue
                k=ident(str(f).casefold())
                st=f.stat()
                version=[st.st_size,st.st_mtime_ns]
                saved=cache.get(str(f),{})
                if saved.get('version')!=version:
                    mark=(str(f),tuple(version),state.get('stamp'))
                    if mark in failed43:
                        missing.append(f.name);continue
                    if not read or deadline is not None and time.monotonic()>=deadline and (done or not deadline):
                        pending+=1;continue
                    done+=1;failed43.add(mark)
                    if active is None:
                        connect()
                        active=opened()
                    with document(f,active) as doc:
                        refs=[str(x) for x in links(doc) if x.suffix.lower() in ('.a3d','.m3d')]
                    saved={'version':version,'refs':refs}
                    failed43.discard(mark)
                    if f not in active or not active[f].Changed:cache[str(f)]=saved
                refs=[Path(x) for x in saved['refs']]
                if len({x.name.casefold() for x in refs})!=1:continue
                targets=set(refs)&bypath.keys()
                if not targets:targets=byname.get(refs[0].name.casefold(),set())
                if len(targets)!=1:continue
                target=next(iter(targets))
                state['files'][k]=str(f)
                for r in state['rows']:
                    if k in r['docs'] and Path(r['filename'])!=target:r['docs'].remove(k)
                for r in bypath[target]:
                    if k not in r['docs']:r['docs'].append(k)
            except Exception:missing.append(f.name)
    if read:
        try:save_json(cacheFile,cache)
        except OSError:pass
        state['unchecked43']=missing
    state['pending43']=pending
    for r in state['rows']:
        for k in r.get('spw',[])+r.get('docs',[]):
            if k not in state['files']:continue
            f=Path(state['files'][k])
            spec=f.suffix.lower()=='.spw'
            for folder in dict.fromkeys([pdfdir,root/'PDF',f.parent] if k not in state['external44'] else [f.parent/'PDF',f.parent]):
                path=folder/(f.stem+(' — Спецификация' if spec else '')+'.pdf')
                if not path.is_file() or path.resolve()!=path:continue
                pk=ident(str(path).casefold())
                state['files'][pk]=str(path)
                if spec:state['specPdf'][k]=pk
                elif pk not in r['pdf']:r['pdf'].insert(0,pk)
                break

def extras43(folder,rows,tree,state):
    linked={Path(p) for p in state['files'].values()}
    known=tree|{folder/r['file'] for r in rows}
    for base,dirs,files in os.walk(folder):
        d=Path(base)
        dirs[:]=[x for x in dirs if x.casefold() not in ('trash','.git') and (d/x).resolve()==d/x]
        for name in sorted(files):
            p=d/name
            if p in known or p in linked:continue
            try:
                if p.resolve()!=p or not p.is_file():continue
                rows.append(dict(id=ident(str(p)),file=str(p.relative_to(folder)),status='Для обзора · связь не подтверждена',size=p.stat().st_size,extra43=True))
            except OSError:pass


def find_specs(state,read=True,later=False):
    state['specPdf']={};state['external44']={}
    rootDir=Path(state['rows'][0]['filename']).parent
    dirs={Path(row['filename']).parent for row in state['rows'] if row.get('file') and Path(row['filename']).is_relative_to(rootDir)}
    state['duplicates']={}
    for d in dirs:
        try:state['duplicates'].update(duplicate_paths(p for p in d.iterdir() if p.suffix.lower() in ('.a3d','.m3d') and p.is_file()))
        except OSError:pass
    for r in state['rows']:
        if r['file']:r['idx']=Path(r['filename']).stem
        r['noteKey']=note_key(r)
    folder=Path(state['rows'][0]['filename']).parent
    aliases=readaliases()
    lookup={}
    def library(d):
        if d not in lookup:
            items=defaultdict(list)
            if d.is_dir():
                for p in d.glob('*.spw'):
                    if p.is_file() and p.resolve()==p:
                        for k in {token(p.stem),token(index(p.stem))}:items[k].append(p)
            lookup[d]=items
        return lookup[d]
    for r in state['rows']:
        if not r['a']:continue
        r['spw']=[]
        p=Path(r['filename'])
        if not r['file']:continue
        external=not p.is_relative_to(folder)
        if external and (p.stem.casefold().startswith('plib_') or 'polynomlib' in str(p).casefold()):continue
        base44=p.parent if external else folder
        former=aliases.get(str(p),'')
        stem=re.sub(r'\.(m3d|a3d)$','',p.stem,flags=re.I)
        dirs=dict.fromkeys([p.parent,base44,base44/'SPW',base44/'Спецификации'])
        for name in (p.stem,stem,r['mark'],index(stem),former,index(former),r['name'] if r['parent'] is None else ''):
            if not name:continue
            files=list(dict.fromkeys(f for d in dirs for f in library(d)[token(name)]))
            if external and len(files)>1:
                files=[f for f in files if token(f.stem)==token(name)]
                if len(files)!=1:continue
            if files:
                for f in files:
                    k=ident(str(f).casefold())
                    state['files'][k]=str(f)
                    r['spw'].append(k)
                    if external:state['external44'][k]=base44.parent.name
                    for sub in dict.fromkeys((base44/'PDF',f.parent/'PDF',f.parent,base44)):
                        if not sub.is_dir():continue
                        candidates=[a for a in sub.glob('*.pdf') if re.fullmatch(re.escape(f.stem)+r' — Спецификация(?:_\d+)?',a.stem,re.I) or (a.stem.casefold()==f.stem.casefold() and not any(Path(state['files'][dk]).stem.casefold()==a.stem.casefold() for dk in r['docs'] if dk in state['files']))]
                        if candidates:
                            a=max(candidates,key=lambda x:x.stat().st_mtime_ns)
                            pk=ident(str(a).casefold())
                            state['files'][pk]=str(a)
                            state['specPdf'][k]=pk
                            break
                break
    match43(state,read,0 if later else None)
    state['pdfFormats']={k:pdf_formats(Path(v)) for k,v in state['files'].items() if v.lower().endswith('.pdf')}
    return state


def audit():
    connect()
    root=rootfile()
    folder=root.parent
    if not root.is_file() or folder==folder.parent:raise ValueError('Укажите сохранённую сборку проекта.')
    docs=opened()
    graph,errors,_=dependency_index(folder,docs,False)
    allfiles=list(graph)
    refs=defaultdict(set)
    used={Path(r['filename']) for r in snapshot['rows'] if r['file']}
    for p,targets in graph.items():
        for target in targets:
            if target!=p:refs[target].add(p)
    def closure(seeds):
        result=set(seeds)
        outgoing=defaultdict(set)
        for t,parents in refs.items():
            for parent in parents:outgoing[parent].add(t)
        stack=list(seeds)
        while stack:
            for t in outgoing[stack.pop()]:
                if t not in result:result.add(t);stack.append(t)
        return result
    duplicates=duplicate_paths(allfiles)
    tree=set(used)
    used=closure(used)
    rows=[]
    for p in sorted(allfiles):
        if p in tree or p.suffix.lower() not in ('.m3d','.a3d'):continue
        rel=str(p.relative_to(folder))
        who=sorted(refs[p])
        status='Используется в '+', '.join(str(x.relative_to(folder)) for x in who) if who else 'Связан со сборкой' if p in used else 'Открыт в КОМПАСе' if p in docs else 'Неполная проверка' if errors else ''
        stat=p.stat()
        rows.append(dict(id=ident((str(p),stat.st_size,stat.st_mtime_ns)),file=rel,status=status,size=stat.st_size,duplicate=duplicates.get(str(p))))
    snapshot['outside42']={r['id']:str(folder/r['file']) for r in rows}
    extras43(folder,rows,tree,snapshot)
    return dict(rows=rows,errors=errors,checked=len(allfiles),folder=str(folder))
def newfolder(root,sub):
    basepath=root/sub
    if basepath.resolve()!=basepath:raise ValueError('Папка назначения является ссылкой')
    dest=basepath/(time.strftime('%Y-%m-%d_%H-%M-%S')+'_'+uuid.uuid4().hex[:5])
    dest.mkdir(parents=True)
    return dest
def relocate(pairs):
    moved=[]
    try:
        for src,target in pairs:
            if target.exists() or src.resolve()!=src or target.resolve()!=target:raise ValueError('Конфликт пути '+target.name)
            target.parent.mkdir(parents=True,exist_ok=True)
            src.rename(target)
            moved.append((src,target))
    except Exception:
        for src,target in reversed(moved):
            if not src.exists():target.rename(src)
        raise
def remove_component(params):
    from collections import Counter
    global snapshot
    connect()
    root=rootfile()
    folder=root.parent
    rows=snapshot['rows']
    require(params.get('stamp')==snapshot['stamp'] and params.get('root')==str(root),'Сборка изменилась. Обновите проект.')
    row=next((x for x in rows if x['uid']==params.get('uid')),None)
    require(row and row['parent'] is not None and row['file'],'Выберите строку с файлом внутри сборки.')
    parent=rows[row['parent']]
    owner=Path(parent['filename'])
    model=Path(row['filename'])
    require(model!=root and model!=owner and model.is_file() and model.resolve()==model,'Модель недоступна.')
    require(parent['file'] and owner.suffix.lower()=='.a3d' and owner.is_relative_to(folder) and owner.resolve()==owner,'Родительская сборка вне папки проекта.')
    require(row['qty']==params.get('qty'),'Количество изменилось. Обновите проект.')
    chain=[]
    a=parent
    while True:
        p=Path(a['filename'])
        require(p.is_file() and p.resolve()==p and a.get('version')==pathstat(p),'Изменился файл '+p.name+'. Обновите проект.')
        chain.append(p)
        if a['parent'] is None:break
        a=rows[a['parent']]
    require(pathstat(model)==row.get('version'),'Изменился файл модели. Обновите проект.')
    active=opened()
    reopen=[(p,bool(active[p].ReadOnly)) for p in reversed(chain) if p in active]
    for p,ro in reopen:
        require(not active[p].Changed,'Сохраните изменения в КОМПАСе и обновите проект: '+p.name)
    require(owner not in active or not active[owner].ReadOnly,'Родительская сборка открыта только для чтения.')
    backup=newfolder(storage,'Резервные копии')
    original=backup/owner.name
    shutil.copy2(owner,original)
    save_json(backup/'changes.json',dict(root=str(root),owner=str(owner),removed=str(model),qty=row['qty']))
    def signature(r):
        return (Path(r['filename']),r['name'],r['mark'],r['emb'],r['excluded'],r['layer'],r['color'],r['mat'])
    def direct(state):
        return Counter(signature(r) for r in state['rows'] if r['parent']==0 for _ in range(r['qty']))
    def expected_root(state):
        result=Counter()
        for r in state['rows']:
            if r['parent'] is None:continue
            a=state['rows'][r['parent']]
            if Path(a['filename'])==owner and a['emb']==parent['emb']:
                result[signature(r)]+=r['qty']
        return result
    expected=expected_root(snapshot)
    require(expected[signature(row)]>0,'Строка не найдена.')
    expected.pop(signature(row))
    previous=snapshot
    touched=False
    try:
        for p,ro in reopen:
            require(not active[p].Changed,'Документ изменён: '+p.name)
            active[p].Close(0)
        require(not set(chain).intersection(opened()),'Закройте сборки в КОМПАСе и повторите.')
        require(pathstat(owner)==parent['version'],'Файл изменился после чтения.')
        with writing(owner) as d:
            top=CastTo(d,'IKompasDocument3D').TopPart
            require(CastTo(top,'IEmbodimentsManager').CurrentEmbodimentIndex==(parent['emb'] or 0),'Активно другое исполнение родительской сборки.')
            before=direct(scan(d,owner))
            require(before[signature(row)]==row['qty'],'Нельзя однозначно определить вхождения. Обновите сборку.')
            before.pop(signature(row))
            def candidates():
                parts=top.Parts
                result=[]
                for i in range(parts.Count):
                    x=CastTo(parts.Item(i),'IPart7')
                    if (owner.parent/(prop(x,'FileName') or ''))!=model:continue
                    try:emb=CastTo(x,'IEmbodimentsManager').CurrentEmbodimentIndex
                    except Exception:emb=None
                    sig=(model,prop(x,'Name') or model.stem,prop(x,'Marking') or '',emb,bool(CastTo(x,'IFeature7').Excluded),layerno(x),colorhex(x),prop(x,'Material') or '')
                    if sig==signature(row):result.append(x)
                return result
            for n in range(row['qty'],0,-1):
                matches=candidates()
                require(len(matches)==n,'Изменилось количество или свойства вхождений.')
                require(CastTo(d,'IKompasDocument1').Delete(matches[-1]),'КОМПАС не разрешил удалить вхождение.')
            require(CastTo(d,'IKompasDocument3D').RebuildDocument(),'Не удалось перестроить родительскую сборку.')
            require(direct(scan(d,owner))==before,'Затронуты другие позиции. Операция отменена.')
            touched=True
        with document(owner,{}) as d:
            require(direct(scan(d,owner))==before,'Ошибка проверки сохранённой сборки.')
        with document(root,{}) as d:fresh=scan(d,root)
        require(expected_root(fresh)==expected,'Состав сборки после удаления не прошёл проверку.')
        snapshot=fresh
        snapshot['project']=current
        keepstate()
    except Exception as e:
        snapshot=previous
        projects[current]=previous
        if touched:
            try:shutil.copy2(original,owner)
            except Exception as rollback:raise ValueError('Не удалось вернуть сборку. Резерв: '+str(original)+' · '+str(rollback)) from e
        raise ValueError(str(e)+' Резерв: '+str(original)) from e
    finally:
        for p,ro in reopen:
            if p not in opened():app.Documents.Open(str(p),True,ro)
    reason=''
    dest=''
    try:
        if not model.is_relative_to(folder):reason='Файл за пределами проекта.'
        elif any(Path(x['filename'])==model for x in fresh['rows']):reason='Модель ещё входит в изделие.'
        elif any(Path(x['filename'])==model for sid,s in projects.items() if sid!=current for x in s['rows']):reason='Модель есть в другой вкладке.'
        elif model in opened():reason='Файл открыт в КОМПАСе.'
        else:
            report=audit()
            rel=str(model.relative_to(folder))
            candidate=next((r for r in report['rows'] if r['file']==rel),None)
            if report['errors'] or not candidate:reason='Не удалось подтвердить отсутствие ссылок.'
            elif candidate['status']:reason=candidate['status']
            elif pathstat(model)!=row['version'] or model in opened():reason='Файл изменён или открыт.'
            else:
                target=newfolder(folder,'Trash')
                save_json(target/'manager.json',[rel])
                relocate([(model,target/rel)])
                dest=str(target/rel)
    except Exception as e:reason='Проверка или перенос не завершены. '+str(e)
    return dict(snapshot=snapshot,backup=str(original),reason=reason,dest=dest)


def trash(ids):
    if not ids:raise ValueError('Не выбраны файлы')
    update()
    test=audit()
    allowed={r['id']:r['file'] for r in test['rows'] if not r['status']}
    if set(ids)-allowed.keys():raise ValueError('Состав или зависимости изменились. Обновите список.')
    folder=rootfile().parent
    dest=newfolder(folder,'Trash')
    items=[allowed[i] for i in set(ids)]
    journal=dest/'manager.json'
    journal.write_text(json.dumps(items,ensure_ascii=False),encoding='utf8')
    relocate([(folder/x,dest/x) for x in items])
    return dict(folder=str(dest),count=len(items))
def restore():
    folder=rootfile().parent
    root=folder/'Trash'
    if root.resolve()!=root:raise ValueError('Путь Trash изменён')
    for file in sorted(root.glob('*/manager.json'),key=lambda f:f.stat().st_mtime_ns,reverse=True):
        if file.resolve()!=file:continue
        rels=json.loads(file.read_text(encoding='utf8'))
        pairs=[]
        for rel in rels:
            src=file.parent/rel
            target=folder/rel
            if not src.is_relative_to(file.parent) or not target.is_relative_to(folder) or src.suffix.lower() not in ('.m3d','.a3d') or src.resolve()!=src or target.resolve()!=target:raise ValueError('Проверьте журнал перемещения')
            pairs.append((src,target))
        if not pairs or not any(a.is_file() for a,b in pairs):continue
        if not all(a.is_file() and not b.exists() for a,b in pairs):raise ValueError('Невозможно восстановить без перезаписи. Проверьте '+str(file.parent))
        relocate(pairs)
        return dict(count=len(pairs),folder=str(folder))
    raise ValueError('Нет перемещений для восстановления')
def watermark42(path,settings):
    import fitz
    text=str(settings.get('text','')).strip()
    require(0<len(text)<=120,'Введите текст водяного знака')
    opacity=min(.6,max(.03,float(settings.get('opacity',12))/100))
    fontpath=str(Path(os.environ['WINDIR'])/'Fonts'/'arialbd.ttf')
    font=fitz.Font(fontfile=fontpath)
    tmp=path.with_name(uuid.uuid4().hex+'.pdf')
    try:
        with pdfLock,fitz.open(str(path)) as doc:
            for page in doc:
                box=page.cropbox
                center=fitz.Point(box.width/2,box.height/2)
                size=min(min(box.width,box.height)*.14,min(box.width,box.height)*1.08/font.text_length(text,fontsize=1))
                point=center+fitz.Point(-font.text_length(text,fontsize=size)/2,size*.33)
                page.insert_text(point,text,fontname='wmBold',fontfile=fontpath,fontsize=size,fill_opacity=opacity,morph=(center,fitz.Matrix(45+page.rotation)))
            doc.subset_fonts()
            doc.save(str(tmp),garbage=4,deflate=True)
        os.replace(tmp,path)
    finally:
        if tmp.exists():tmp.unlink()

def publish42(temp,target):
    old=None
    if target.exists():
        require(target.is_file() and target.resolve()==target,'Занято или перенаправлено: '+target.name)
        folder=target.parent/'Old'
        require(folder.resolve()==folder,'Папка Old перенаправлена')
        folder.mkdir(exist_ok=True)
        old=folder/target.name
        i=2
        while old.exists():
            old=folder/(target.stem+'_'+str(i)+target.suffix)
            i+=1
        target.rename(old)
    try:temp.rename(target)
    except Exception:
        if old is not None and not target.exists():old.rename(target)
        raise
    return target

def archive42(parent,out,fmt,row,spec,marked,occupied,destinations):
    mark=(row.get('mark') or '').strip()
    require(mark and mark!='—','Нет обозначения для архива')
    name=mark+' - '+row['name']+(' — Спецификация' if spec else '')+(' — с водяным знаком' if marked else '')
    name=re.sub(r'[\\/:*?"<>|\x00-\x1f]','_',name).strip(' .')
    folder=destinations[fmt.upper()+'_archive']
    require(folder.resolve()==folder,'Путь архива перенаправлен')
    folder.mkdir(exist_ok=True,parents=True)
    file=folder/(name+out.suffix)
    require(file not in occupied,'Одинаковое архивное имя: '+file.name)
    occupied.add(file)
    temp=folder/(uuid.uuid4().hex+'.tmp')
    try:
        shutil.copyfile(out,temp)
        publish42(temp,file)
    finally:
        if temp.exists():temp.unlink()
    return str(file.relative_to(parent))

def links_next(params):
    """The table is already shown. Read the next drawings for about a second and return the links found so far."""
    require(snapshot['project']==params['project'] and snapshot['stamp']==params['stamp'],'Проект обновлён')
    if snapshot.get('pending43'):
        try:connect()
        except ValueError:return dict(off=True)
        links_finish(time.monotonic()+.8)
        if not snapshot['pending43']:keepstate()
    return dict(left=snapshot.get('pending43',0),rows=[[r.get('docs',[]),r.get('pdf',[])] for r in snapshot['rows']],**{k:snapshot.get(k) for k in ('files','specPdf','pdfFormats','unchecked43')})
def links_finish(deadline=None):
    match43(snapshot,True,deadline)
    snapshot['pdfFormats']={k:pdf_formats(Path(v)) for k,v in snapshot['files'].items() if v.lower().endswith('.pdf')}
failed71=set()
def check_layers71(params):
    require(snapshot['project']==params['project'] and snapshot['stamp']==params['stamp'],'Проект обновлён')
    groups=defaultdict(list)
    for r in snapshot['rows']:
        if r['parent'] is None or r.get('layer','')=='':continue
        parent=snapshot['rows'][r['parent']]
        if parent['file']:groups[Path(parent['filename'])].append(r)
    # The names of the layers are kept, so KOMPAS opens only new and changed assemblies, about a second per request.
    file=storage/'layers112.json'
    try:cache=json.loads(file.read_text('utf8'))
    except (OSError,ValueError):cache={}
    names={};unread=left=done=0;docs=None;changed=False
    deadline=time.monotonic()+.8
    for path,children in groups.items():
        version=pathstat(path);mark=(str(path),version,snapshot['stamp'])
        saved=cache.get(str(path),{})
        if not version or saved.get('version')!=version:
            if not version or mark in failed71:
                unread+=1;continue
            if done and time.monotonic()>=deadline:
                left+=1;continue
            done+=1
            try:
                if docs is None:
                    connect();docs=opened()
                with document(path,docs) as doc:
                    layers=getlayers(doc);lookup={}
                    for i in range(layers.Count):
                        item=layers.Layer3D(i)
                        lookup[str(item.Number)]=item.Name or ''
                    saved=dict(version=version,names=lookup)
                    if path not in docs or not docs[path].Changed:
                        cache[str(path)]=saved;changed=True
            except Exception:
                failed71.add(mark);unread+=1;continue
        for child in children:names[child['uid']]=saved['names'].get(str(child['layer']),'')
    if changed:
        try:save_json(file,{k:v for k,v in cache.items() if Path(k).is_file()})
        except OSError:pass
    return dict(names=names,unread=unread,left=left)

def layer_list42(params):
    if params.get('checks71'):return check_layers71(params)
    connect()
    names=set()
    for r in snapshot['rows']:
        if r['a'] and r['uid'] in params['parents'] and r['file']:
            with document(Path(r['filename']),opened()) as d:
                layers=getlayers(d)
                for i in range(layers.Count):
                    item=layers.Layer3D(i)
                    names.add(item.Name or str(item.Number))
    return sorted(names)


def export(ids,formats,output=None,specs=None,options=None):
    options=options or {}
    archive=[];links42={}
    connect()
    docs=opened()
    targets={}
    skipped=[]
    if specs:
        allowed={k for r in snapshot['rows'] if r['a'] for k in r.get('spw',[])}
        require(isinstance(specs,list) and specs and set(specs)<=allowed,'Обновите список спецификаций.')
        for key in specs:
            p=Path(snapshot['files'][key])
            require(p.suffix.lower()=='.spw' and p.resolve()==p and (p.is_relative_to(rootfile().parent) or key in snapshot.get('external44',{})),'Неверный путь спецификации')
            if p.is_file():targets[p,'pdf',0]=next(r for r in snapshot['rows'] if key in r.get('spw',[]))
            else:skipped.append(p.name+' · файл не найден')
    for r in snapshot['rows']:
        if r['uid'] not in ids:continue
        for fmt in formats:
            if fmt=='step' and ('assembly' if r['a'] else 'part') not in options.get('stepTypes',['assembly','part']):continue
            if fmt not in ['pdf','step']:raise ValueError('Неверный формат')
            keys=r['docs'] if fmt=='pdf' else [r['file']] if r['file'] else []
            if not keys:skipped.append(r['name']+' · нет источника '+fmt.upper())
            for key in keys:
                if fmt=='pdf' and 'drawKeys' in options and key not in options['drawKeys']:continue
                p=Path(snapshot['files'][key])
                if fmt=='step' and not p.is_relative_to(rootfile().parent):
                    skipped.append(r['name']+' · внешняя модель');continue
                targets[p,fmt,(r['emb'] or 0) if fmt=='step' else 0]=r
    for key in options.get('outsideIds',[]):
        try:
            p=Path(snapshot['outside42'][key])
            root=rootfile().parent
            require(p.is_file() and p.resolve()==p and p.is_relative_to(root) and p.suffix.lower() in ('.a3d','.m3d'),'Обновите список вне сборки')
            stat=p.stat()
            require(key==ident((str(p),stat.st_size,stat.st_mtime_ns)),'Файл изменился. Обновите список.')
            with document(p,docs) as d:
                top=CastTo(d,'IKompasDocument3D').TopPart
                info={'mark':prop(top,'Marking'),'name':prop(top,'Name') or p.stem}
                num=CastTo(top,'IEmbodimentsManager').CurrentEmbodimentIndex
            if 'step' in formats and ('assembly' if p.suffix.lower()=='.a3d' else 'part') in options.get('stepTypes',[]):
                targets[p,'step',num]=info
            for ext,ok in [('.cdw','pdf' in formats),('.spw',options.get('outsideSpec'))]:
                if not ok:continue
                q=p.with_suffix(ext)
                if q.is_file() and q.resolve()==q:targets[q,'pdf',0]=info
        except Exception as err:skipped.append(str(err))
    allocated=set()
    if not targets:return dict(done=[],folder='',skipped=skipped)
    parent=output or rootfile().parent
    destinations=export_dirs43(parent,options.get('export43',{}))
    done=[]
    for p,fmt,num in targets:
        stage=None
        try:
            dest=destinations[fmt.upper()]
            require(dest.resolve()==dest,'Путь экспорта перенаправлен')
            dest.mkdir(parents=True,exist_ok=True)
            stem=p.stem+(' — Спецификация' if p.suffix.lower()=='.spw' else '')+(('-'+str(num).zfill(2)) if num else '')
            marked=fmt=='pdf' and bool(options.get('watermark'))
            if marked:stem+=' — с водяным знаком'
            target=dest/(stem+'.'+fmt)
            require(target not in allocated,'Совпадают имена в этом экспорте: '+target.name)
            allocated.add(target)
            out=stage=dest/(uuid.uuid4().hex+'.'+fmt)
            if fmt=='pdf':
                conv=app.Converter(r'C:\Program Files\ASCON\KOMPAS-3D v23\Bin\Pdf2d.dll')
                conv.Convert(str(p),str(out),0,False)
            else:
                gencache.EnsureModule('{0422828C-F174-495E-AC5D-D31014DBBE87}',0,1,0)
                lib=gencache.GetModuleForTypelib('{0422828C-F174-495E-AC5D-D31014DBBE87}',0,1,0)
                b=lib.KompasObject(GetActiveObject('Kompas.Application.5')._oleobj_)
                with document(p,docs) as d:
                    top=CastTo(d,'IKompasDocument3D').TopPart
                    if CastTo(top,'IEmbodimentsManager').CurrentEmbodimentIndex!=num:
                        require(p not in docs,'Открыто другое исполнение. Закройте файл для экспорта.')
                        useemb(d,num)
                    obj=b.TransferInterface(d,1,0)
                    params=obj.AdditionFormatParam()
                    params.Init()
                    params.format=3
                    obj.SaveAsToAdditionFormat(str(out),params)
            with out.open('rb') as f:
                start=f.read(32)
                f.seek(max(0,out.stat().st_size-1024))
                end=f.read()
            if not (start.startswith(b'%PDF-') and b'%%EOF' in end if fmt=='pdf' else start.startswith(b'ISO-10303-21;') and b'END-ISO-10303-21;' in end):
                out.rename(out.with_suffix('.'+fmt+'.invalid'))
                raise ValueError('Ошибка проверки формата')
            if marked:
                try:watermark42(out,options['watermark'])
                except Exception:
                    out.unlink()
                    raise
            out=publish42(out,target)
            done.append(str(out.relative_to(parent)))
            try:archive.append(archive42(parent,out,fmt,targets[p,fmt,num],p.suffix.lower()=='.spw',marked,allocated,destinations))
            except Exception as err:skipped.append('Архив · '+p.name+' · '+str(err))
            if marked or 'uid' not in targets[p,fmt,num]:continue
            if fmt=='pdf':snapshot.setdefault('pdfFormats',{})[ident(str(out).casefold())]=pdf_formats(out)
            if fmt=='pdf' and p.suffix.lower()=='.spw':
                k=ident(str(out).casefold());snapshot['files'][k]=str(out)
                snapshot.setdefault('specPdf',{})[ident(str(p).casefold())]=k
            if fmt=='pdf' and p.suffix.lower()=='.cdw':
                k=ident(str(out).casefold());snapshot['files'][k]=str(out)
                links42[ident(str(p).casefold())]=k
                for row in snapshot['rows']:
                    if any(Path(snapshot['files'][i])==p for i in row['docs']) and k not in row['pdf']:row['pdf'].insert(0,k)
        except Exception as e:
            skipped.append(p.name+' · '+str(e))
            if stage and stage.is_file():
                try:stage.unlink()
                except OSError:pass
    if done and output is None:
        try:os.startfile(str(parent/done[0] if options.get('watermark') and len(done)==1 else parent))
        except OSError as err:skipped.append('Проводник · '+str(err))
    return dict(done=done,links42=links42,archive=archive,folder=str(parent),skipped=skipped,pdfFormats=snapshot.get('pdfFormats',{}),specPdf=snapshot.get('specPdf',{}),pdfPaths={k:snapshot['files'][k] for k in snapshot.get('specPdf',{}).values()})
import shutil
aliasFile=storage/'project-aliases.json'
def readaliases():
    return json.loads(aliasFile.read_text(encoding='utf8')) if aliasFile.exists() else {}
def require(test,reason):
    if not test:raise ValueError(reason)
optKeys=('Ambient','Diffuse','Specularity','Shininess','Emission','Transparency')
def optical(x):
    try:
        c=CastTo(x,'IColorParam7')
        vals=[round(getattr(c,k)*100) for k in optKeys]
        vals[-1]=100-vals[-1]
        return ','.join(map(str,vals))
    except Exception:return ''
def sheet_formats(d):
    result=[]
    for i in range(d.LayoutSheets.Count):
        try:
            a=d.LayoutSheets.Item(i).Format
            n=a.Format;count=a.FormatMultiplicity
            result.append(('А'+str(n)+('×'+str(count) if count>1 else '')) if 0<=n<=5 else f'{a.FormatWidth:g}×{a.FormatHeight:g}')
        except Exception:result.append('?')
    return ' '.join(result)
def local_marks35(d):
    count=0
    views_found=[]
    complete=True
    try:
        views=CastTo(d,'IKompasDocument2D').ViewsAndLayersManager.Views
        for i in range(views.Count):
            try:
                view=views.View(i)
                n=CastTo(view,'ISymbols2DContainer').Roughs.Count
                if n:
                    count+=n
                    views_found.append(str(prop(view,'Name') or ('Вид '+str(i)))+' · '+str(n))
            except Exception:complete=False
    except Exception:complete=False
    return dict(count=count,views=views_found,complete=complete)
def rough(d):
    try:
        a=CastTo(d,'IDrawingDocument').SpecRough
        return dict(created=bool(a.IsCreated),sign=int(a.SignType) if a.IsCreated else 0,text=str(a.Text or '').strip() if a.IsCreated else '',extra=bool(a.AddSign) if a.IsCreated else False)
    except Exception:return dict(error=True)
def colorhex(x):
    try:return '#'+(CastTo(x,'IColorParam7').Color&0xffffff).to_bytes(3,'little').hex()
    except Exception:return ''
def layerno(x):
    try:return str(CastTo(x,'IModelObject1').LayerNumber)
    except Exception:return ''
def densities():
    result={}
    path=Path(r'C:\Program Files\ASCON\KOMPAS-3D v23\Sys\GRAPHIC.DNS')
    if path.exists():
        for line in path.read_text(encoding='utf-16' if path.read_bytes().startswith(b'\xff\xfe') else 'cp1251').splitlines():
            match=re.match(r'^\s*(.+?)\s*=\s*(\d+(?:[.,]\d+)?)',line)
            if match:result[match[1].strip()]=float(match[2].replace(',','.'))
    return result
# Material libraries of the fastener manager, «Материалы.json». They are only read here.
material_cache={}
optDefaults=dict(Ambient=.5,Diffuse=.6,Specularity=.8,Shininess=.8,Emission=.5,Transparency=1.)
lookalikes=str.maketrans('abcehkmoptxyё','авсенкмортхуе')
def plain(text):return ' '.join(str(text).casefold().translate(lookalikes).split())
def library_title(path):
    return path.parent.parent.name if path.parent.name.casefold()=='база данных' else path.stem
def material_library(path):
    path=Path(path)
    try:stat=path.stat()
    except OSError:raise ValueError('Файл библиотеки недоступен')
    stamp=(stat.st_mtime_ns,stat.st_size)
    saved=material_cache.get(path)
    if saved and saved['stamp']==stamp:return saved
    require(stat.st_size<300000000,'Файл слишком большой для библиотеки материалов')
    try:
        source=json.loads(path.read_text(encoding='utf-8-sig'))['items']
        nodes={r['id']:r for r in source if isinstance(r['name'],str) and isinstance(r['id'],str) and r['name'].strip()}
    except OSError:raise ValueError('Файл библиотеки недоступен')
    except (ValueError,KeyError,TypeError):raise ValueError('Это не библиотека материалов. Выберите файл «Материалы.json» менеджера крепежа')
    trails={'':()}
    def trail(key):
        chain=[]
        while key not in trails:
            if key not in nodes or key in chain:
                trails[key]=();break
            chain.append(key);key=nodes[key].get('parent') or ''
        for k in reversed(chain):
            trails[k]=trails[nodes[k].get('parent') or '']+(k,)
        return trails[chain[0]] if chain else trails[key]
    folders={};rows=[];density={}
    for key,r in nodes.items():
        if 'density' not in r:
            folders[key]=dict(id=key,name=' '.join(r['name'].split()),parent=r.get('parent') or '',count=0)
    for key,r in nodes.items():
        if key in folders:continue
        name=' '.join(r['name'].split())
        try:rho=float(r['density'] or 0)
        except (TypeError,ValueError):rho=0
        if not math.isfinite(rho) or rho<=0:rho=0
        path_ids=trail(r.get('parent') or '')
        try:
            optics=[max(0,min(1,float((r.get('optics') or {}).get(k,v)))) for k,v in optDefaults.items()]
            finish=[round(v*100) for v in optics];finish[-1]=100-finish[-1]
        except (TypeError,ValueError,AttributeError):finish=[]
        color=str(r.get('color') or '').lower()
        where=' / '.join(folders[k]['name'] for k in path_ids if k in folders)
        steel=re.match(r'сталь (\d[\w-]*)',plain(name))
        rows.append(dict(id=key,name=name,parent=r.get('parent') or '',where=where,rho=rho,
            color=color if re.fullmatch('#[a-f0-9]{6}',color) else '',finish=','.join(map(str,finish)),
            plain=plain(name)+(' ст'+steel[1] if steel else ''),
            full=plain(' '.join((name,str(r.get('grade') or ''),str(r.get('standard') or ''),where)))+(' ст'+steel[1] if steel else '')))
        if rho:
            density.setdefault(name,rho)
            for k in path_ids:
                if k in folders:folders[k]['count']+=1
    require(rows,'В библиотеке нет материалов')
    result=dict(stamp=stamp,rows=rows,folders=folders,density=density,trail=trail)
    material_cache[path]=result
    return result
def material_libs():
    paths=prefs_load().get('okbspLook',{}).get('matLibs78',[])
    return [p for p in paths if isinstance(p,str) and p] if isinstance(paths,list) else []
def fastener_library():
    # The fastener manager keeps the folder of its shared library in its own settings.
    try:
        root=json.loads((storage.parent/'Крепёж'/'Настройки.json').read_text(encoding='utf-8-sig'))['library']
        path=Path(root)/'База данных'/'Материалы.json'
        return str(path) if root and path.is_file() else ''
    except (OSError,ValueError,KeyError,TypeError):return ''
def library_info(path):
    info=dict(path=path,title=library_title(Path(path)))
    try:
        lib=material_library(path)
        info.update(count=len(lib['rows']),ready=sum(bool(r['rho']) for r in lib['rows']))
    except ValueError as e:info['error']=str(e)
    return info
def library_search(lib,query,folder=''):
    words=plain(query).split()
    def test(text):
        # «латунь» also finds the folder «Латуни».
        return all(re.search(r'(?<!\w)'+w+r'(?!\d)',text) if re.fullmatch(r'ст\d+',w) else w in text or len(w)>4 and w.isalpha() and w[:-1] in text for w in words)
    found=[r for r in lib['rows'] if test(r['full']) and (not folder or folder in lib['trail'](r['parent']))]
    start=' '.join(words)
    edge=[re.compile(r'(?<!\w)'+re.escape(w)) for w in words]
    whole=[re.compile(r'(?<![\w-])'+re.escape(w)+r'(?![\w-])') for w in words]
    found.sort(key=lambda r:(not r['rho'],not test(r['plain']),not all(e.search(r['plain']) for e in edge),not all(e.search(r['plain']) for e in whole),not r['plain'].startswith(start),len(r['name']),r['name']))
    return found
def material_action(params):
    show=lambda r:{k:r[k] for k in ('id','name','where','rho','color','finish')}
    if params.get('pick'):
        import webview
        require(native is not None,'Выбор файла доступен в окне программы.')
        suggestion=fastener_library()
        chosen=native.create_file_dialog(webview.OPEN_DIALOG,directory=str(Path(suggestion).parent) if suggestion else '',allow_multiple=False,file_types=('Библиотека материалов (*.json)',))
        if not chosen:return {}
        path=str(Path(chosen if isinstance(chosen,str) else chosen[0]))
        material_library(path)
        return library_info(path)
    if 'paths' in params:
        found=fastener_library()
        return dict(items=[library_info(p) for p in params['paths'][:20]],found=library_info(found) if found else None)
    query=str(params.get('q') or '')[:200]
    libs=material_libs()
    if 'lib' not in params:
        items=[]
        for path in libs if query.strip() else ():
            try:items+=[show(r) for r in library_search(material_library(path),query)[:20] if r['rho']]
            except ValueError:pass
        return dict(items=items[:30])
    require(params['lib'] in libs,'Подключите библиотеку в настройках')
    lib=material_library(params['lib'])
    folder=params.get('folder') or ''
    require(not folder or folder in lib['folders'],'Папка не найдена. Откройте окно выбора заново')
    if query.strip():found=library_search(lib,query,folder);folders=[]
    else:
        found=[r for r in lib['rows'] if r['parent']==folder]
        folders=[dict(id=f['id'],name=f['name'],count=f['count']) for f in lib['folders'].values() if f['parent']==folder]
    return dict(folders=folders,items=[show(r) for r in found[:200]],total=len(found),
        trail=[dict(id=k,name=lib['folders'][k]['name']) for k in lib['trail'](folder) if k in lib['folders']])
def known_densities():
    # A connected library comes before the KOMPAS reference file. Materials already used in the models come last.
    result=densities()
    for path in reversed(material_libs()):
        try:result.update(material_library(path)['density'])
        except ValueError:pass
    for r in snapshot['rows']:
        if r['mat'] and r.get('rho',0)>0:result.setdefault(r['mat'],r['rho'])
    return result
def pathstat(p):
    try:return str(p.stat().st_mtime_ns)+':'+str(p.stat().st_size)
    except OSError:return ''
def links(d):
    ok,items,_=CastTo(d,'IKompasDocument1').GetExternalFilesNamesEx(False)
    require(ok,'Не прочитаны связи '+d.Name)
    folder=Path(d.PathName).parent
    return {(folder/Path(f)).resolve() for f in set(items or ()) if f and '>' not in f}
def getlayers(d):return CastTo(d,'IKompasDocument3D1').Document3DManager.Layers3D
def layerid(d,text):
    layers=getlayers(d)
    for i in range(layers.Count):
        item=layers.Layer3D(i)
        if str(item.Number)==text or item.Name.casefold()==text.casefold():return item.Number
    item=layers.Add()
    if text.isdecimal():item.Number=int(text)
    else:item.Name=text
    require(item.Update() and (not text.isdecimal() or item.Number==int(text)),'Не удалось создать слой '+text)
    return item.Number
@contextmanager
def writing(p):
    require(p not in opened(),'Файл уже открыт в КОМПАСе: '+p.name)
    d=app.Documents.Open(str(p),False,False)
    require(d and Path(d.PathName)==p,'Ошибка открытия '+p.name)
    try:
        require(not d.ReadOnly,'Только чтение: '+p.name)
        yield d
        d.Save()
        require(not d.Changed,'Не удалось сохранить '+p.name)
    finally:d.Close(0)
def useemb(d,num):
    top=CastTo(d,'IKompasDocument3D').TopPart
    mgr=CastTo(top,'IEmbodimentsManager')
    if mgr.CurrentEmbodimentIndex!=num:
        require(mgr.SetCurrentEmbodiment(num) and mgr.CurrentEmbodimentIndex==num,'Исполнение недоступно: '+d.Name)
    return CastTo(d,'IKompasDocument3D').TopPart
def drawing_rename(request, folder, rows, files):
    key=request.get('key')
    require(key in files and any(key in r['docs'] for r in rows),'Чертёж отсутствует в проекте.')
    drawing=Path(files[key])
    require(drawing.is_relative_to(folder) and drawing.resolve()==drawing and drawing.suffix.lower()=='.cdw','Чертёж вне проекта.')
    require(drawing.is_file() and request.get('version')==pathstat(drawing),'Чертёж изменён. Перечитайте чертежи.')
    active=opened()
    require(drawing not in active or not active[drawing].Changed,'Сохраните изменения чертежа в КОМПАСе.')
    with document(drawing,active) as doc:
        models={p for p in links(doc) if p.suffix.lower() in ('.m3d','.a3d')}
    mode=request.get('mode')
    require(mode in ('manual','fromModel','toModel'),'Неизвестный способ переименования.')
    source=drawing
    stem=request.get('stem','').strip()
    if mode!='manual':
        model=Path(request['model'])
        require(model in models and model.is_file(),'Связь с моделью изменилась. Перечитайте чертежи.')
        if mode=='fromModel':
            stem=model.stem
        else:
            require(model.is_relative_to(folder) and model.resolve()==model,'Внешняя модель защищена.')
            require(any(r['file'] and Path(r['filename'])==model for r in rows),'Модель отсутствует в сборке.')
            source=model
            stem=drawing.stem
    require(stem and len(stem)<=250 and not re.search(r'[<>:"/\\|?*\x00-\x1f]',stem)
            and not stem.endswith('.') and not stem.startswith('.') and not stem.lower().endswith(('.a3d','.m3d','.cdw')),
            'Проверьте имя файла без расширения.')
    target=source.with_name(stem+source.suffix)
    require(source!=target,'Имена уже совпадают.')
    require(not target.exists() and not target.is_reserved(),'Имя занято или недопустимо: '+target.name)
    return drawing,models,source,target



def apply_changes(params):
    global snapshot
    project_id=snapshot['project']
    require(project_id==current and projects.get(project_id) is snapshot,'Выберите вкладку проекта заново.')
    started_at=time.perf_counter()
    connect()
    root=rootfile()
    folder=root.parent
    require(params.get('stamp')==snapshot['stamp'] and params.get('root')==str(root),'Сборка изменилась. Обновите таблицу.')
    byid={r['uid']:r for r in snapshot['rows']}
    edits=defaultdict(dict)
    layerplans=defaultdict(list)
    renames={}
    density=known_densities() if any(ch['k']=='mat' for ch in params['changes']) else {}
    def protected(p):
        return not p.is_file() or p.resolve()!=p or not p.is_relative_to(folder) or p.suffix.lower() not in ('.m3d','.a3d')
    for ch in params['changes']:
        r=byid[ch['uid']]
        k=ch['k'];v=ch['value'].strip()
        label={'mat':'Материал','name':'Наименование','mark':'Обозначение','idx':'Имя файла','layer':'Слой','color':'Цвет','finish':'Оптика'}.get(k)
        require(label,'Неизвестное свойство: '+k)
        # Only the designation may be cleared.
        require(v or k=='mark',label+' · '+r['name']+'. Значение не может быть пустым.')
        require(len(v)<=250 and '\0' not in v,label+' · '+r['name']+'. Слишком длинное значение или недопустимый символ.')
        p=Path(r['filename'])
        require(r['file'] and p.is_file(),'Нет файла: '+r['name'])
        if k=='layer':
            require(r['parent']!=None,'Для главной сборки нет родительского слоя')
            parent=snapshot['rows'][r['parent']]
            container=Path(parent['filename'])
            require(parent['file'] and not protected(container),'Недоступна родительская сборка')
            layerplans[container].append((parent['emb'] or 0,r,v))
            continue
        require(not protected(p),'Внешний файл защищён: '+p.name)
        if k=='idx':
            require(not re.search(r'[<>:"/\\|?*\x00-\x1f]',v) and not v.endswith('.') and not v.startswith('.') and not v.lower().endswith(('.m3d','.a3d')),'Введите имя без расширения и недопустимых символов.')
            to=p.with_name(v+p.suffix)
            require(to!=p,'Этот файл уже имеет указанное имя. Обновите таблицу.')
            require(not to.is_reserved() and not to.exists() and (to not in renames.values() or renames.get(p)==to),'Файл уже существует: '+to.name)
            require(p not in renames or renames[p]==to,'Заданы разные имена одного файла.')
            renames[p]=to
            continue
        if k=='mat':require(not r['a'] and density.get(v,0)>0,'Нет плотности материала: '+v+'. Выберите материал из библиотеки или справочника.')
        if k=='finish':require(not r['a'] and re.fullmatch(r'(?:100|[0-9]{1,2})(?:,(?:100|[0-9]{1,2})){5}',v),'Проверьте оптические параметры')
        if k=='color':require(re.fullmatch(r'#[a-fA-F0-9]{6}',v),'Неверный цвет')
        dest=edits[p].setdefault(r['emb'] or 0,{})
        require(k not in dest or dest[k]==v,'Конфликт изменений: '+p.name)
        dest[k]=v
    rename_request=params.get('drawingRename')
    if rename_request:
        require(not params['changes'],'Примените изменения отдельно.')
        drawing,models,source,target=drawing_rename(rename_request,folder,snapshot['rows'],snapshot['files'])
        renames[source]=target
    affected=set(edits)|set(layerplans)|set(renames)
    require(affected,'Нет изменений')
    active=opened()
    refs={};hits=0
    if renames:
        refs,_,hits=dependency_index(folder,active)
        if rename_request and source!=drawing:
            require(source in refs.get(drawing,set()),'Индекс не подтвердил ссылку чертежа.')
        affected.update(f for f,targets in refs.items() if targets.intersection(renames))
    rows=snapshot['rows']
    for r in reversed(rows):
        if r['file'] and Path(r['filename']) in affected and r['parent']!=None:
            parent=Path(rows[r['parent']]['filename'])
            require(not protected(parent),'Сборка вне проекта: '+parent.name)
            affected.add(parent)
    oldpaths=set(affected)
    for p in affected:
        require(p.is_relative_to(folder) and p.resolve()==p and p.is_file(),'Недоступен '+p.name)
        require(not any(x.get('version') and x['version']!=pathstat(p) for x in rows if x['filename']==str(p)),'Файл изменён после считывания: '+p.name+'. Обновите таблицу.')
        if p in active:require(not active[p].Changed,'Сохраните открытый документ с несохранёнными правками: '+p.name)
    backup=newfolder(storage,'Резервные копии')
    for p in affected:
        dest=backup/p.relative_to(folder)
        dest.parent.mkdir(parents=True,exist_ok=True)
        shutil.copy2(p,dest)
    (backup/'changes.json').write_text(json.dumps(dict(root=str(root),renamed={str(k):str(v) for k,v in renames.items()},changes=params['changes']),ensure_ascii=False),encoding='utf8')
    reopen=[(p,bool(d.ReadOnly)) for p,d in active.items() if p in affected]
    oldaliases=readaliases()
    created=[]
    started=False
    def after(p):return renames.get(p,p)
    def reopen_docs(success):
        for p,ro in reopen:
            target=after(p) if success else p
            if target not in opened():app.Documents.Open(str(target),True,ro if not success else False)
    try:
        for p,ro in reopen:
            require(not active[p].Changed,'Документ изменился: '+p.name)
            active[p].Close(0)
        require(not set(opened()).intersection(affected),'Закройте изменяемые файлы в КОМПАСе и повторите')
        started=True
        for p,q in renames.items():
            with q.open('xb') as out:
                created.append(q)
                with p.open('rb') as src:shutil.copyfileobj(src,out)
        actual_layers={};replaced=set()
        order=list(dict.fromkeys([Path(r['filename']) for r in reversed(rows) if r['file'] and Path(r['filename']) in affected]+sorted(affected)))
        for p in order:
            target=after(p)
            relevant=refs.get(p,set()).intersection(renames)
            if p in renames and not relevant and p not in edits and p not in layerplans and p.suffix.lower() in ('.m3d','.cdw'):
                continue
            with writing(target) as d:
                for old in relevant:
                    # Ancestors can already see the updated link through a rebuilt child.
                    # Always verify the saved link after reopening every affected document.
                    if old in links(d):
                        replaced.add(p)
                        CastTo(d,'IKompasDocument1').ReplaceExternalFilesNames(False,str(old),str(after(old)))
                if p.suffix.lower() not in ('.m3d','.a3d'):continue
                doc=CastTo(d,'IKompasDocument3D')
                start=CastTo(doc.TopPart,'IEmbodimentsManager').CurrentEmbodimentIndex
                for num,changes in edits.get(p,{}).items():
                    t=useemb(d,num)
                    if 'name' in changes:t.Name=changes['name']
                    if 'mark' in changes:t.Marking=changes['mark']
                    if 'mat' in changes:
                        m=changes['mat']
                        e=CastTo(t,'IEmbodimentsManager').CurrentEmbodiment
                        require(e.SetMaterial(m,density[m]) and e.Update(),'Материал не принят: '+p.name)
                    if 'color' in changes:
                        color=CastTo(t,'IColorParam7')
                        color.UseColor=0
                        color.Color=int.from_bytes(bytes.fromhex(changes['color'][1:]),'little')
                    if 'finish' in changes:
                        c=CastTo(t,'IColorParam7')
                        vals=[int(v) for v in changes['finish'].split(',')]
                        vals[-1]=100-vals[-1]
                        for k,v in zip(optKeys,vals):setattr(c,k,v/100)
                    if set(changes)-{'mat'}:t.Update()
                    checked_part=useemb(d,num)
                    actual=dict(finish=optical(checked_part) if "finish" in changes else "",name=checked_part.Name,mark=checked_part.Marking,mat=checked_part.Material,color=colorhex(checked_part))
                    require(all(str(actual[k] or '').casefold()==v.casefold() for k,v in changes.items()),'Свойство не принято: '+p.name)
                for num,r,v in layerplans.get(p,[]):
                    t=useemb(d,num)
                    n=layerid(d,v)
                    layer_hits=0
                    for i in range(t.Parts.Count):
                        c=CastTo(t.Parts.Item(i),'IPart7')
                        if Path(c.FileName or '') not in (Path(r['filename']),after(Path(r['filename']))):continue
                        if CastTo(c,'IEmbodimentsManager').CurrentEmbodimentIndex!=r['emb'] or bool(CastTo(c,'IFeature7').Excluded)!=r['excluded']:continue
                        if layerno(c)!=r['layer'] and layerno(c)!=str(n):continue
                        CastTo(c,'IModelObject1').LayerNumber=n
                        require(c.Update() and layerno(c)==str(n),'Ошибка смены слоя')
                        layer_hits+=1
                    require(layer_hits==r['qty'],'Состав изменился: '+r['name']+'. Проверьте вхождения.')
                    actual_layers[r['uid']]=str(n)
                useemb(d,start)
                require(doc.RebuildDocument(),'Не удалось перестроить '+p.name)
        for p in order:
            if any('finish' in patch for patch in edits.get(p,{}).values()):
                with document(after(p),{}) as probe:
                    for num,patch in edits[p].items():
                        if 'finish' in patch:require(optical(useemb(probe,num))==patch['finish'],'Проверка оптических свойств: '+p.name)
            if p.suffix.lower()=='.a3d' and p in replaced:
                with writing(after(p)) as d:
                    require(CastTo(d,'IKompasDocument3D').RebuildDocument(),'Ошибка перестроения '+p.name)
        for p in refs:
            if p==root or p not in affected or not refs[p].intersection(renames):continue
            with document(after(p),{}) as d:
                check=links(d)
                for old in refs[p].intersection(renames):
                    require(old not in check and after(old) in check,'Не подтверждена ссылка: '+p.name)
        for p in renames:
            dest=backup/'До переименования'/p.relative_to(folder)
            dest.parent.mkdir(parents=True,exist_ok=True)
            shutil.move(str(p),str(dest))
        if renames:
            aliases=oldaliases.copy()
            for p,q in renames.items():aliases[str(q)]=aliases.pop(str(p),p.stem)
            aliasFile.write_text(json.dumps(aliases,ensure_ascii=False),encoding='utf8')
        with document(after(root),{}) as d:
            if refs.get(root,set()).intersection(renames):
                check=links(d)
                for old in refs[root].intersection(renames):
                    require(old not in check and after(old) in check,'Не подтверждена ссылка: '+root.name)
            fresh=scan(d,after(root))
        if rename_request:
            with document(after(drawing),{}) as probe:
                require({p for p in links(probe) if p.suffix.lower() in ('.m3d','.a3d')}=={after(p) for p in models},'Изменились связи чертежа.')
            key=ident(str(after(drawing)).casefold())
            fresh['files'][key]=str(after(drawing))
            owners={after(Path(r['filename'])) for r in rows if rename_request['key'] in r['docs'] and r['file']}
            for r in fresh['rows']:
                if Path(r['filename']) in owners and key not in r['docs']:r['docs'].append(key)
            match43(fresh,True)
        newrows=fresh['rows']
        require(sum(x['total'] for x in newrows)==sum(x['total'] for x in rows),'Изменилось число вхождений')
        mapping={}
        for r in rows:
            if not r['file']:continue
            p=Path(r['filename'])
            check=edits.get(p,{}).get(r['emb'] or 0,{}).copy()
            if r['uid'] in actual_layers:check['layer']=actual_layers[r['uid']]
            check.pop('finish',None)
            if not check and p not in renames:continue
            matches=[x for x in newrows if Path(x['filename'])==after(p) and x['emb']==r['emb'] and x['excluded']==r['excluded'] and (r['parent']==None or (x['parent']!=None and Path(newrows[x['parent']]['filename'])==after(Path(rows[r['parent']]['filename']))))]
            require(any(all(str(x[k]).casefold()==v.casefold() for k,v in check.items()) for x in matches),'Проверка после записи не прошла: '+p.name+' · '+', '.join(k for k in check if not any(str(x[k]).casefold()==check[k].casefold() for x in matches)))
        for r,n in zip(rows,newrows):
            if after(Path(r['filename']))==Path(n['filename']) and r['emb']==n['emb']:mapping[r['uid']]=n['uid']
    except Exception as error:
        problems=[]
        if renames:aliasFile.write_text(json.dumps(oldaliases,ensure_ascii=False),encoding='utf8')
        for p in oldpaths if started else ():
            try:shutil.copy2(backup/p.relative_to(folder),p)
            except Exception:problems.append(p.name)
        for p in created:
            try:
                if p.exists():p.rename(backup/(uuid.uuid4().hex+'_'+p.name))
            except Exception:problems.append(p.name)
        reopen_docs(False)
        raise ValueError(str(error)+(' · Ошибка восстановления: '+', '.join(problems) if problems else ' · Операция отменена.')+' Резервная копия: '+str(backup))
    fresh['project']=project_id
    snapshot=fresh
    projects[project_id]=fresh
    warnings=[]
    try:keepstate()
    except Exception as e:warnings.append('Документы записаны. Не удалось сохранить снимок вкладки. '+str(e))
    try:reopen_docs(True)
    except Exception as e:warnings.append('Документы записаны. Не удалось повторно открыть документ в КОМПАСе. '+str(e))
    try:
        log=[dict(file=Path(byid[ch['uid']]['filename']).name,field=ch['k'],before=byid[ch['uid']].get(ch['k'],''),after=ch['value']) for ch in params['changes']]
        if rename_request:log.append(dict(file=source.name,field='idx',before=source.name,after=target.name))
        record_step('Переименование' if rename_request else 'Модели',folder,backup,oldpaths,renames,log,oldaliases)
    except Exception as e:warnings.append('История не записана. '+str(e))
    message=copy_notes(rows,fresh,mapping)
    if message:warnings.append(message)
    return dict(noteWarning=' · '.join(warnings),snapshot=fresh,backup=str(backup),count=len(affected),mapping=mapping,seconds=round(time.perf_counter()-started_at,1),hits=hits)




from xml.sax.saxutils import escape
from zipfile import ZipFile,ZipInfo,ZIP_DEFLATED
reports={}
def excel_export(params):
    headers=params['headers'];rows=params['rows']
    require(rows and 1<=len(headers)<=24 and len(rows)<100000,'Проверьте выбор строк и столбцов.')
    def txt(v):return escape(re.sub(r'[\x00-\x08\x0b\x0c\x0e-\x1f]','',str(v))[:32767])
    ns='http://schemas.openxmlformats.org/spreadsheetml/2006/main'
    rel='http://schemas.openxmlformats.org/officeDocument/2006/relationships'
    pack='http://schemas.openxmlformats.org/package/2006/relationships'
    def cell(i,n,v,style):
        ref=chr(65+i)+str(n)
        if isinstance(v,(float,int)) and not isinstance(v,bool) and math.isfinite(v):return f'<c r="{ref}" s="{style}"><v>{v}</v></c>'
        return f'<c r="{ref}" t="inlineStr" s="{style}"><is><t xml:space="preserve">{txt(v)}</t></is></c>'
    def xf(font,fill,level=0):
        return f'<xf numFmtId="0" fontId="{font}" fillId="{fill}" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment vertical="center" indent="{level}"/></xf>'
    fonts=''.join('<font>'+('<b/>' if b else '')+f'<sz val="{size}"/><color rgb="FF{color}"/><name val="Calibri"/></font>' for b,size,color in [(0,11,'233342'),(1,11,'FFFFFF'),(1,14,'FFFFFF'),(1,11,'155750')])
    fills='<fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>'+''.join(f'<fill><patternFill patternType="solid"><fgColor rgb="FF{c}"/><bgColor indexed="64"/></patternFill></fill>' for c in ('173A42','24776E','D5EDE8','FFFFFF','F0F5F7'))
    xfs=[xf(0,0),xf(2,2),xf(1,3)]+[xf(3 if g==0 else 0,4+g,lev) for g in range(3) for lev in range(8)]
    styles=f'<styleSheet xmlns="{ns}"><fonts count="4">{fonts}</fonts><fills count="7">{fills}</fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="{len(xfs)}">{"".join(xfs)}</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>'
    end=chr(64+len(headers))
    widths=[min(72,max(15,len(h)+5,max((len(str(r['cells'][i]))+4 for r in rows),default=0))) for i,h in enumerate(headers)]
    if len(widths)==1:widths[0]=70
    cols=''.join(f'<col min="{i}" max="{i}" width="{width}" customWidth="1"/>' for i,width in enumerate(widths,1))
    title=snapshot['rows'][0]['name']+'   /   '+params['title']
    body=['<row r="1" ht="30" customHeight="1">'+cell(0,1,title,1)+'</row>','<row r="2" ht="23" customHeight="1">'+''.join(cell(i,2,v,2) for i,v in enumerate(headers))+'</row>']
    for n,r in enumerate(rows,3):
        level=min(max(int(r.get('level',0)),0),7)
        base=3 if r.get('asm') else 11+8*(n%2)
        vals=r['cells']
        require(len(vals)==len(headers),'Не совпадают столбцы')
        text=''.join(cell(i,n,v,base+(level if i==params['indent'] else 0)) for i,v in enumerate(vals))
        body.append(f'<row r="{n}" ht="18" customHeight="1" outlineLevel="{level}">{text}</row>')
    merge=f'<mergeCells count="1"><mergeCell ref="A1:{end}1"/></mergeCells>' if end!='A' else ''
    sheet=f'<worksheet xmlns="{ns}"><sheetPr><outlinePr summaryBelow="0"/></sheetPr><dimension ref="A1:{end}{len(body)}"/><sheetViews><sheetView workbookViewId="0" showGridLines="0"><pane ySplit="2" topLeftCell="A3" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><sheetFormatPr defaultRowHeight="18" outlineLevelRow="7"/><cols>{cols}</cols><sheetData>{"".join(body)}</sheetData><autoFilter ref="A2:{end}{len(body)}"/>{merge}</worksheet>'
    content='<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>'+''.join(f'<Override PartName="/xl/{f}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.{k}+xml"/>' for f,k in [('workbook','sheet.main'),('worksheets/sheet1','worksheet'),('styles','styles')])+'</Types>'
    names={'[Content_Types].xml':content,'_rels/.rels':f'<Relationships xmlns="{pack}"><Relationship Id="rId1" Type="{rel}/officeDocument" Target="xl/workbook.xml"/></Relationships>','xl/workbook.xml':f'<workbook xmlns="{ns}" xmlns:r="{rel}"><sheets><sheet name="Ведомость" sheetId="1" r:id="rId1"/></sheets></workbook>','xl/_rels/workbook.xml.rels':f'<Relationships xmlns="{pack}"><Relationship Id="rId1" Type="{rel}/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="{rel}/styles" Target="styles.xml"/></Relationships>','xl/styles.xml':styles,'xl/worksheets/sheet1.xml':sheet}
    dest=rootfile().parent/'Excel'
    require(dest.resolve()==dest and rootfile().parent.exists(),'Путь к проекту недоступен')
    dest.mkdir(exist_ok=True)
    file=dest/(rootfile().stem[:75]+' — '+('Дерево' if params.get('tree') else 'Список')+' '+time.strftime('%Y%m%d-%H%M%S')+'.xlsx')
    if file.exists():file=file.with_name(file.stem+'-'+uuid.uuid4().hex[:6]+'.xlsx')
    with ZipFile(file,'x',ZIP_DEFLATED) as z:
        for path,xml in names.items():z.writestr(path,'<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'+xml)
    key=ident(file)
    reports[key]=file
    return dict(file=str(file),key=key,count=len(rows))

def history_path():
    return storage/('history-'+ident(current)+'.json')
def history_read():
    f=history_path()
    return json.loads(f.read_text(encoding='utf8')) if f.exists() else []
def record_step(title,folder,backup,paths,renames,changes,oldaliases=None):
    records=history_read()
    files=[]
    for p in sorted(paths):
        q=renames.get(p,p)
        files.append(dict(before=str(p.relative_to(folder)),after=str(q.relative_to(folder)),original=filehash(backup/p.relative_to(folder)),saved=filehash(q)))
    records.append(dict(id=backup.name,title=title,date=time.strftime('%d.%m.%Y %H:%M:%S'),folder=str(folder),files=files,changes=changes,aliases={str(x):(oldaliases or {}).get(str(x)) for x in set(renames)|set(renames.values())}))
    save_json(history_path(),records)
def history_action(params):
    global snapshot
    steps=history_read()
    active=[x for x in steps if not x.get('undone')]
    if not params.get('restore'):
        return dict(path=str(history_path()),items=steps[::-1],latest=active[-1]['id'] if active else '')
    require(active and active[-1]['id']==params['restore'],'Обновите историю.')
    step=active[-1]
    folder=rootfile().parent
    require(str(folder)==step['folder'] and re.fullmatch(r'[\d_-]+[a-f0-9]{5}',step['id']),'Другой проект')
    backup=storage/'Резервные копии'/step['id']
    connect()
    docs=opened()
    pairs=[]
    for f in step['files']:
        p,q,src=folder/f['before'],folder/f['after'],backup/f['before']
        for target in [p,q]:
            require(target.resolve()==target and target.is_relative_to(folder) and target.suffix.lower() in ('.a3d','.m3d','.cdw','.spw'),'Недопустимый путь')
            require(target not in docs,'Закройте в КОМПАСе документ '+target.name)
        require(src.resolve()==src and src.is_relative_to(backup) and filehash(src)==f['original'],'Повреждена копия '+p.name)
        require(q.is_file() and filehash(q)==f['saved'],'После операции файл изменён. Восстановление остановлено · '+q.name)
        require(p==q or not p.exists(),'Исходное имя занято · '+p.name)
        pairs.append((p,q,src))
    safety=newfolder(storage,'Перед восстановлением')
    for p,q,src in pairs:
        save=safety/q.relative_to(folder)
        save.parent.mkdir(exist_ok=True,parents=True)
        shutil.copy2(q,save)
    old=snapshot
    aliases=readaliases()
    try:
        for p,q,src in pairs:
            shutil.copy2(src,p)
            if p!=q:q.rename(safety/(uuid.uuid4().hex+q.suffix))
        if step['aliases']:
            updated=aliases.copy()
            for k,v in step['aliases'].items():
                require(k in {str(x) for a,b,_ in pairs for x in (a,b)},'Путь вне операции')
                if v is None:updated.pop(k,None)
                else:updated[k]=v
            save_json(aliasFile,updated)
        if any(p.suffix.lower() in ('.m3d','.a3d') for p,q,src in pairs):
            root=next((p for p,q,_ in pairs if q==rootfile()),rootfile())
            with document(root,{}) as d:fresh=scan(d,root)
            fresh['project']=current
            snapshot=fresh
            keepstate()
        step['undone']=time.strftime('%d.%m.%Y %H:%M:%S')
        save_json(history_path(),steps)
    except Exception:
        for p,q,src in pairs:
            if p!=q and p.exists():p.rename(safety/(uuid.uuid4().hex+p.suffix))
            shutil.copy2(safety/q.relative_to(folder),q)
        if step['aliases']:save_json(aliasFile,aliases)
        snapshot=old
        keepstate()
        raise
    return dict(snapshot=snapshot)
def preflight(params):
    byid={r['uid']:r for r in snapshot['rows']}
    folder=rootfile().parent
    errors={}
    connect()
    docs=opened()
    density=known_densities() if any(ch['k']=='mat' for ch in params['changes']) else {}
    for ch in params['changes']:
        r=byid[ch['uid']]
        if ch['k']=='layer' and r['parent']!=None:r=snapshot['rows'][r['parent']]
        p=Path(r['filename'])
        reason=''
        if not r['file'] or not p.is_file():reason='Нет отдельного файла'
        elif not p.is_relative_to(folder) or p.resolve()!=p:reason='Внешний файл защищён'
        elif not os.access(p,os.W_OK):reason='Только чтение'
        elif r.get('version') and r['version']!=pathstat(p):reason='Изменён после считывания'
        elif p in docs and docs[p].Changed:reason='Есть несохранённые изменения'
        elif ch['k']=='idx' and p.with_name(ch['value']+p.suffix).exists():reason='Имя уже занято'
        elif ch['k']=='mat' and not density.get(ch['value'].strip(),0)>0:reason='Нет плотности материала'
        if reason:errors[ch['uid']+':'+ch['k']]=reason+' · '+p.name
    return errors


stamp_fields={'name':1,'mark':2,'mat':3,'first':25}
def stamp_slots(d,include_primary=False):
    for sheet_index in range(d.LayoutSheets.Count):
        stamp=d.LayoutSheets.Item(sheet_index).Stamp
        column=stamp.GetNextColumnId(-1)
        seen=set()
        while column>0 and column not in seen:
            seen.add(column)
            if include_primary or sheet_index or column not in stamp_fields.values():
                yield f'stamp:{sheet_index}:{column}',stamp.Text(column),stamp
            column=stamp.GetNextColumnId(column)

def spw_read(d):
    return {key:text.Str or '' for key,text,_ in stamp_slots(d,True)}

def replacement_scope(key):
    if key=='tt':return 'tt'
    if key.startswith('text:'):return 'text'
    if key in stamp_fields or key.startswith('stamp:'):return 'stamp'
    return ''

def search_replacements(params,known,specifications,docs,folder):
    needle=params.get('find','')
    areas=params.get('areas',[])
    require(isinstance(needle,str) and needle and len(needle)<=500,'Введите текст для поиска')
    require(set(areas)<= {'stamp','tt','text'} and areas,'Выберите область поиска')
    sources={key:known[key] for key in params.get('keys',[]) if key in known}
    if params.get('specs') and 'stamp' in areas:sources.update(specifications)
    results=[];errors=[]
    for key,p in sources.items():
        try:
            require(p.is_file(),'Файл недоступен')
            with document(p,docs) as d:
                if p in docs:
                    lock='Закройте документ в КОМПАСе перед заменой.'
                    if d.Changed:lock='Есть несохранённые изменения в КОМПАСе.'
                elif not p.is_relative_to(folder) or p.resolve()!=p:lock='Внешний файл защищён.'
                elif not os.access(p,os.W_OK):lock='Только чтение.'
                else:lock=''
                spec=p.suffix.lower()=='.spw'
                fields=spw_read(d) if spec else cdw_read(d)
            for field,before in fields.items():
                if spec and field.startswith('stamp:'):
                    column=field.rsplit(':',1)[1]
                    same=[k for k,value in fields.items() if k.endswith(':'+column) and value==before]
                    if field!=same[0]:continue
                    sheet_count=len(same)
                else:sheet_count=1
                area=replacement_scope(field)
                if area not in areas:continue
                for match in re.finditer(re.escape(needle),before):
                    results.append(dict(key=key,file=p.name,field=field,area=area,version=pathstat(p),
                        before=before,sheets=sheet_count,start=match.start(),end=match.end(),lock=lock,
                        mark=fields.get('stamp:0:2' if spec else 'mark',''),
                        name=fields.get('stamp:0:1' if spec else 'name','')))
                    require(len(results)<=1200,'Слишком много совпадений. Уточните запрос.')
        except Exception as e:
            if len(results)>1200:raise
            errors.append(dict(file=p.name,error=str(e)))
    return dict(matches=results,errors=errors)

def delete_tt_lines(tt,lines,removed):
    # A continuation of a removed heading starts its own point if it survives.
    numbering=None
    for index,line in enumerate(lines):
        if line.Numbering>=0:
            numbering=line.Numbering if index in removed else None
        elif index not in removed and numbering is not None:
            line.Numbering=numbering
            numbering=None
    if len(removed)==len(lines):
        require(tt.Delete() and not tt.IsCreated,'КОМПАС не удалил блок ТТ')
        return
    for index in sorted(removed,reverse=True):
        require(lines[index].Delete(),'КОМПАС не удалил строку ТТ')
    require(tt.Update(),'КОМПАС не обновил ТТ')

def write_tt(tt,patch):
    value=patch['tt'].replace('\r\n','\n')
    previous=(tt.Text.Str or '').replace('\r\n','\n') if tt.IsCreated else ''
    if not value.strip():
        if tt.IsCreated:require(tt.Delete() and not tt.IsCreated,'КОМПАС не удалил блок ТТ')
        patch['tt']=''
        return
    text=tt.Text
    lines=value.split('\n')
    old_lines=previous.split('\n')
    if tt.IsCreated and len(lines)==len(old_lines):
        # Clearing a populated row removes that point instead of keeping a numbered blank.
        lines=[line for before,line in zip(old_lines,lines) if not before.strip() or line.strip()]
        value='\n'.join(lines)
    patch['tt']=value
    if tt.IsCreated and text.Count==len(old_lines) and len(lines)<len(old_lines):
        retained=0
        removed=set()
        for index,before in enumerate(old_lines):
            if retained<len(lines) and lines[retained]==before:retained+=1
            else:removed.add(index)
        if retained==len(lines):
            delete_tt_lines(tt,list(text.TextLines),removed)
            return
    prefix=previous if previous.endswith('\n') else previous+'\n'
    if previous and value.startswith(prefix) and value[len(prefix):].strip():
        existing=list(text.TextLines)
        numbering=next((x.Numbering for x in reversed(existing) if x.Str and x.Numbering>=0),1)
        for i,line_value in enumerate(value[len(prefix):].split('\n')):
            if not i and previous.endswith('\n') and existing and not existing[-1].Str:
                line=existing[-1]
            else:line=text.Add()
            line.Str=line_value
            line.Numbering=numbering
    elif tt.IsCreated and text.Count==len(lines):
        for line,value in zip(text.TextLines,lines):
            if line.Str!=value:line.Str=value
    else:text.Str=patch['tt']
    require(tt.Update(),'КОМПАС не обновил ТТ')

def apply_formatted_replacements(d,old,patch,plans,spec):
    slots={key:(text,owner) for key,text,owner in (stamp_slots(d,True) if spec else drawing_text_slots(d))}
    if not spec:
        stamp=d.LayoutSheets.Item(0).Stamp
        slots.update((key,(stamp.Text(col),stamp)) for key,col in stamp_fields.items())
        tt=CastTo(d,'IDrawingDocument').TechnicalDemand
        if tt.IsCreated:slots['tt']=(tt.Text,tt)
    if spec:
        plans=dict(plans)
        for key in list(plans):
            column=key.rsplit(':',1)[1]
            for alias,before in old.items():
                if alias!=key and alias.endswith(':'+column) and before==old[key]:
                    require(alias not in patch or patch[alias]==patch[key],'Связанные поля листов получили разные значения')
                    plans[alias]=plans[key]
                    patch[alias]=patch[key]
    for key,changes in plans.items():
        require(key in slots and key in old and replacement_scope(key),'Поле текста недоступно')
        text,owner=slots[key]
        original=old[key]
        expected=original
        last=len(original)
        for start,end,value,needle in sorted(changes,reverse=True):
            require(isinstance(start,int) and isinstance(end,int) and 0<=start<end<=last and
                    original[start:end]==needle and isinstance(value,str) and not re.search(r'[\r\n\0]',value),
                    'Совпадение изменилось или замена содержит перенос строки')
            expected=expected[:start]+value+expected[end:]
            last=start
        require(expected==patch[key],'Не удалось подтвердить план замены')
        live=spw_read(d).get(key) if spec else None
        if spec and live==expected:continue
        require(not spec or live==original,'КОМПАС изменил связанное поле штампа')
        lines=list(text.TextLines or ())
        plain=original.replace('\r\n','\n')
        line_origins=plain.split('\n')
        require(len(lines)==len(line_origins),'Структура текста не позволяет сохранить форматирование')
        offsets=[]
        cursor=0
        for line in line_origins:
            offsets.append(cursor)
            cursor+=len(line)+1
        next_lines=expected.replace('\r\n','\n').split('\n')
        removed={i for i,(before,after) in enumerate(zip(line_origins,next_lines)) if key=='tt' and before.strip() and not after.strip()}
        for start,end,value,needle in sorted(changes,reverse=True):
            offset_start=len(original[:start].replace('\r\n','\n'))
            offset_end=len(original[:end].replace('\r\n','\n'))
            index=max(i for i,offset in enumerate(offsets) if offset<=offset_start)
            a,b=offset_start-offsets[index],offset_end-offsets[index]
            require(b<=len(line_origins[index]),'Замена пересекает границу строк')
            if index in removed:continue
            line=lines[index]
            items=[CastTo(item,'ITextItem') for item in (line.TextItems or ())]
            original_items=[item.Str or '' for item in items]
            if ''.join(original_items)!=line.Str or b>len(line.Str):
                start_utf16=len(line_origins[index][:a].encode('utf-16-le'))//2
                require(line.ReplaceStr(start_utf16,needle,value,True,False,False),'КОМПАС не смог изменить составной текст')
                continue
            boundaries=[0]
            for part in original_items:boundaries.append(boundaries[-1]+len(part))
            for j,item in enumerate(items):
                left,right=boundaries[j:j+2]
                if a<right and b>left:
                    head=original_items[j][:max(0,a-left)]
                    tail=original_items[j][max(0,b-left):]
                    item.Str=head+(value if left<=a<right else '')+tail
                    item.Update()
        if removed:
            if not any(value.strip() for i,value in enumerate(next_lines) if i not in removed):
                removed=set(range(len(lines)))
            patch[key]='\n'.join(value for i,value in enumerate(next_lines) if i not in removed)
            delete_tt_lines(owner,lines,removed)
        else:owner.Update()


def drawing_text_slots(d):
    yield from stamp_slots(d)
    views=CastTo(d,'IKompasDocument2D').ViewsAndLayersManager.Views
    for view_index in range(views.Count):
        texts=CastTo(views.Item(view_index),'IDrawingContainer').DrawingTexts
        for index in range(texts.Count):
            drawing_text=CastTo(texts.Item(index),'IDrawingText')
            yield f'text:{view_index}:{index}',CastTo(drawing_text,'IText'),drawing_text

def apply_text_slots(d,patch):
    remaining={key:value for key,value in patch.items() if key.startswith(('stamp:','text:'))}
    if not remaining:return
    for key,text,owner in drawing_text_slots(d):
        if key in remaining:
            text.Str=remaining.pop(key)
            owner.Update()
    require(not remaining,'Текстовое поле изменилось. Перечитайте чертёж.')


def cdw_read(d):
    s=d.LayoutSheets.Item(0).Stamp
    tt=CastTo(d,'IDrawingDocument').TechnicalDemand
    fields={k:(s.Text(i).Str or '') for k,i in stamp_fields.items()}
    fields['ra']=ra35(d)
    fields['tt']=(tt.Text.Str or '').replace('\r\n','\n') if tt.IsCreated else ''
    fields.update((key,text.Str or '') for key,text,_ in drawing_text_slots(d))
    return fields
def cdw_continued(d):
    tt=CastTo(d,'IDrawingDocument').TechnicalDemand
    return [i for i,line in enumerate(tt.Text.TextLines or ()) if line.Numbering==-1] if tt.IsCreated else []
def cdw_apply(d,patch):
    apply_text_slots(d,patch)
    s=d.LayoutSheets.Item(0).Stamp
    for k,i in stamp_fields.items():
        if k in patch:s.Text(i).Str=patch[k]
    if set(patch).intersection(stamp_fields):s.Update()
    if 'ra' in patch:set_ra35(d,patch['ra'])
    if 'tt' in patch:
        write_tt(CastTo(d,'IDrawingDocument').TechnicalDemand,patch)
def stamp_mass(d):
    try:return d.LayoutSheets.Item(0).Stamp.Text(5).Str or ''
    except Exception:return ''
def close_drawings(known,docs,keys,folder):
    result=[]
    for key in dict.fromkeys(keys):
        if key not in known:continue
        p=known[key]
        item={'key':key,'file':p.name}
        result.append(item)
        try:
            require(p.suffix.lower()=='.cdw' and p.resolve()==p and p.is_relative_to(folder),'Внешний файл')
            d=docs.get(p)
            if d is not None:
                require(Path(d.PathName)==p and d.Visible,'Не является открытым окном чертежа')
                require(not d.Changed,'Есть несохранённые правки в КОМПАСе')
                d.Close(0)
                require(p not in opened(),'Окно осталось открытым')
                item['closed']=True
            if not os.access(p,os.W_OK):item['lock']='Только чтение'
            item['version']=pathstat(p)
        except Exception as e:item['error']=str(e)
    return dict(items=result)


# Data read from the drawings. A file with the same date and size is not opened in KOMPAS again.
def drawing_cache77(folder):
    file=storage/('drawings77-'+ident(str(folder).casefold())+'.json')
    try:
        saved=json.loads(file.read_text('utf8'))
        items=saved['items'] if saved.get('format')==1 else {}
    except (OSError,ValueError,KeyError,AttributeError):items={}
    return file,items if isinstance(items,dict) else {}
def read_drawing77(p,docs,item):
    """Fill item from KOMPAS. Returns the part that may be cached, or None after an incomplete reading."""
    with document(p,docs) as d:
        data=dict(fields=cdw_read(d),rough=rough(d),locals35=local_marks35(d),sheetFormat=sheet_formats(d),stampMass=stamp_mass(d),continued=cdw_continued(d))
        whole=not data['rough'].get('error') and data['locals35']['complete'] and '?' not in data['sheetFormat']
        try:data['links']=[str(x) for x in links(d) if x.suffix.lower() in ('.m3d','.a3d')]
        except Exception:data['links']=[];whole=False
        if p in docs and d.Changed:whole=False
    item.update(data)
    return data if whole and item['version'] and pathstat(p)==item['version'] else None
def list_drawings77(known,docs,folder,params,offline):
    """With "budget" the answer comes after about a second, "rest" holds the keys that are still to be read."""
    file,cache=drawing_cache77(folder)
    keys=[k for k in params.get('keys') or known if k in known]
    deadline=time.monotonic()+1 if params.get('budget') else None
    out=[];rest=[];changed=False;done=0
    for key in keys:
        p=known[key]
        item=dict(key=key,file=p.name,version=pathstat(p))
        try:
            require(p.is_file() and p.suffix.lower()=='.cdw','Файл не найден')
            saved=cache.get(str(p),{})
            if p not in docs and not params.get('fresh') and saved.get('version')==item['version']:item.update(saved['data'])
            else:
                if done and deadline and time.monotonic()>deadline:
                    rest.append(key);continue
                if offline:raise offline
                done+=1
                data=read_drawing77(p,docs,item)
                if data:cache[str(p)]=dict(version=item['version'],data=data);changed=True
                elif cache.pop(str(p),None):changed=True
            item['opened']=p in docs
            if p in docs and docs[p].Changed:item['lock']='Есть несохранённые правки в КОМПАСе. Сохраните и перечитайте.'
            elif not p.is_relative_to(folder) or p.resolve()!=p:item['lock']='Внешний файл защищён'
            elif not os.access(p,os.W_OK):item['lock']='Только чтение'
        except Exception as e:
            if e is offline:raise
            item['error']=str(e)
        out.append(item)
    if changed:
        for path in [x for x in cache if not Path(x).is_file()]:del cache[path]
        try:save_json(file,dict(format=1,items=cache))
        except OSError:pass
    return dict(items=out,rest=rest,order=list(known))

def cdw_action(params):
    offline=None
    try:connect()
    except ValueError as e:
        # Saved data of unchanged drawings can be shown without KOMPAS.
        if params.get('fresh') or any(k in params for k in ('searchReplace','inspectLinks','closeKeys','edits')):raise
        offline=e
    docs={} if offline else opened()
    folder=rootfile().parent
    known={key:Path(snapshot['files'][key]) for r in snapshot['rows'] for key in r['docs']}
    specifications={key:Path(snapshot['files'][key]) for r in snapshot['rows'] for key in r.get('spw',[]) if key in snapshot['files']}
    if 'searchReplace' in params:return search_replacements(params['searchReplace'],known,specifications,docs,folder)
    if 'inspectLinks' in params:
        p=known[params['inspectLinks']]
        require(p.is_relative_to(folder) and p.resolve()==p,'Внешний чертёж защищён')
        with document(p,docs) as d:
            refs=links(d)
        models={x for x in refs if x.suffix.lower() in ('.a3d','.m3d')}
        specs={x for x in refs if x.suffix.lower()=='.spw'}
        errors=[]
        candidates={Path(snapshot['files'][key]) for row in snapshot['rows'] for key in row.get('spw',[]) if key in snapshot['files']}
        for spec in sorted(candidates-specs):
            if not spec.is_relative_to(folder) or spec.resolve()!=spec:continue
            try:
                with document(spec,docs) as d:
                    if p in links(d):specs.add(spec)
            except Exception:
                errors.append(spec.name)
        return dict(models=sorted(map(str,models)),specs=sorted(map(str,specs)),unread=errors)
    if 'closeKeys' in params:return close_drawings(known,docs,params['closeKeys'],folder)
    if not params.get('edits'):return list_drawings77(known,docs,folder,params,offline)
    result=[]
    backup=newfolder(storage,'Резервные копии')
    saved={}
    for edit in params['edits']:
        key=edit['key']
        plans=edit.get('replacePlan')
        spec=plans is not None and key in specifications and key not in known
        p=(specifications if spec else known).get(key)
        started=False
        try:
            require(p and p.is_relative_to(folder) and p.resolve()==p and p.suffix.lower()==('.spw' if spec else '.cdw'),'Внешний или недоступный файл')
            if plans is not None:require(key not in docs,'Закройте документ в КОМПАСе')
            if p in docs:
                require(not docs[p].Changed,'Есть несохранённые изменения в КОМПАСе. Сохраните и перечитайте.')
                require(edit.get('closeClean') and pathstat(p)==edit['version'],'Закройте чертёж в КОМПАСе')
                docs[p].Close(0)
                require(p not in opened(),'Окно чертежа осталось открытым')
            require(p.is_file() and os.access(p,os.W_OK) and pathstat(p)==edit['version'],'Файл изменён или защищён. Перечитайте чертежи.')
            patch=edit['patch']
            if plans is not None:
                require(isinstance(plans,dict) and set(plans)==set(patch) and all(changes for changes in plans.values()),'Неверный план замены')
            require(p not in saved and patch and all((k in (*stamp_fields,'tt','ra') or re.fullmatch(r'(stamp|text):\d+:\d+',k)) and isinstance(v,str) and len(v)<=50000 and '\0' not in v for k,v in patch.items()),'Некорректная правка')
            dest=backup/p.relative_to(folder)
            dest.parent.mkdir(parents=True,exist_ok=True)
            shutil.copy2(p,dest)
            with writing(p) as d:
                old=spw_read(d) if spec else cdw_read(d)
                if 'ra' in patch:old_marks35=local_marks35(d)
                started=True
                if plans is None:cdw_apply(d,patch)
                else:apply_formatted_replacements(d,old,patch,plans,spec)
            with document(p,{}) as d:
                actual=spw_read(d) if spec else cdw_read(d)
                if 'ra' in patch:require(local_marks35(d)==old_marks35,'Набор местных обозначений изменился')
                continued=[] if spec else cdw_continued(d)
                stampMass='' if spec else stamp_mass(d)
            require(actual=={**old,**patch},'КОМПАС не подтвердил запись штампа, шероховатости или ТТ')
            saved[p]={k:[old[k],v] for k,v in patch.items()}
            result.append(dict(key=key,version=pathstat(p),fields=actual,continued=continued,stampMass=stampMass))
        except Exception as e:
            reason=str(e)
            if started:
                try:
                    require(p not in opened(),'Файл открыт')
                    shutil.copy2(dest,p)
                except Exception as er:reason+=' · Проверьте восстановление: '+str(er)+' · '+str(backup)
            result.append(dict(key=key,error=reason))
    if saved:
        try:record_step('Чертежи',folder,backup,saved,{}, {p.name:v for p,v in saved.items()})
        except Exception as e:return dict(items=result,warning='Не записана история: '+str(e)+' · '+str(backup))
    return dict(items=result)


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




def repair45(params):
    connect()
    folder=rootfile().parent
    require(folder.resolve()==folder,'Путь проекта перенаправлен')
    models=defaultdict(set)
    for r in snapshot['rows']:
        p=Path(r['filename'])
        if r['file'] and p.is_relative_to(folder) and p.is_file() and p.resolve()==p and p.suffix.lower() in ('.m3d','.a3d'):
            models[token(p.stem)].add(p)
    files=[f for f in projectfiles(folder) if f.suffix.lower()=='.cdw' and not set(x.casefold() for x in f.relative_to(folder).parts[:-1])&{'old','backup','резервные копии'}]
    # One drawing with the model at the path given by the user, or all the drawings with the models of the same names.
    only=params.get('key');picked=None
    if only:
        require(any(only in r['docs'] for r in snapshot['rows']) and only in snapshot['files'],'Чертёж отсутствует в проекте.')
        files=[f for f in files if f==Path(snapshot['files'][only])]
        require(files,'Чертёж вне папки проекта защищён.')
        picked=Path(os.path.normpath(str(params.get('model') or '').strip().strip('"')))
        require(picked.is_absolute() and picked.suffix.lower() in ('.m3d','.a3d'),'Нужен полный путь к файлу .m3d или .a3d')
        require(picked.is_file(),'Файл модели не найден · '+str(picked))
    owners={Path(r['filename']) for r in snapshot['rows'] if r['file']}
    chosen=set(params.get('apply',[]))
    candidates=[];done=[];issues=[];verified=0;seen=set()
    active=opened()
    def modelrefs(d):return {f for f in links(d) if f.suffix.lower() in ('.a3d','.m3d')}
    for f in files:
        choices={picked} if only else models.get(token(f.stem),set())
        if not choices:continue
        try:
            require(len(choices)==1,'Несколько одноимённых моделей')
            target=next(iter(choices))
            require(f not in active,'Закройте чертёж в КОМПАСе')
            with document(f,active) as d:refs=modelrefs(d)
            if target in refs:
                verified+=1
                continue
            require(refs,'Нет ассоциативной ссылки. Нужна ручная привязка вида')
            require(len(refs)==1,'Несколько исходных моделей')
            old=next(iter(refs))
            require(old.suffix.lower()==target.suffix.lower(),'Разные типы моделей')
            require(only or not old.is_file(),'Чертёж ссылается на существующий файл '+old.name)
            code=ident((str(f),filehash(f),str(old),str(target),filehash(target)))
            seen.add(code)
            candidates.append(dict(id=code,file=str(f.relative_to(folder)),old=str(old),exists=old.is_file(),model=str(target.relative_to(folder) if target.is_relative_to(folder) else target),outside=target not in owners))
            if code not in chosen:continue
            require(target not in active or not active[target].Changed,'Есть несохранённые изменения модели')
            backup=newfolder(storage,'Резервные копии')
            saved=backup/f.relative_to(folder)
            saved.parent.mkdir(parents=True,exist_ok=True)
            shutil.copy2(f,saved)
            require(filehash(saved)==filehash(f),'Не проверена копия')
            try:
                with writing(f) as d:
                    require(modelrefs(d)==refs,'Связи изменились')
                    CastTo(d,'IKompasDocument1').ReplaceExternalFilesNames(False,str(old),str(target))
                    require(modelrefs(d)=={target},'КОМПАС не принял замену')
                with document(f,opened()) as d:require(modelrefs(d)=={target},'Ссылка не сохранилась')
                record_step('Восстановление связи',folder,backup,[f],{},{f.name:str(old)+' → '+str(target)})
            except Exception:
                if filehash(saved)!=filehash(f):
                    temp=f.with_name(uuid.uuid4().hex+'.tmp')
                    shutil.copy2(saved,temp)
                    temp.replace(f)
                raise
            done.append(f.name)
            key=ident(str(f).casefold())
            snapshot['files'][key]=str(f)
            # A drawing of a model outside the project stays with its former row.
            for row in snapshot['rows'] if target in owners else []:
                if key in row['docs']:row['docs'].remove(key)
                if Path(row['filename'])==target:row['docs'].append(key)
        except Exception as err:issues.append(f.name+' · '+str(err))
    if chosen-seen:issues.append('Часть файлов изменилась. Выполните проверку повторно.')
    if done:keepstate()
    return dict(candidates=candidates,issues=issues,done=done,verified=verified,count=len(files))


def components46(t):
    return [CastTo(t.Parts.Item(i),'IPart7') for i in range(t.Parts.Count)]
def sequence46(x):
    return [] if x is None else list(x) if isinstance(x,(list,tuple)) else [x]
def same46(a,b):
    return len(a)==len(b) and all(math.isclose(x,y,abs_tol=1e-5,rel_tol=1e-7) for x,y in zip(a,b))
def geometry46(t):
    box=t.GetGabarit(False,False)
    require(box and box[0],'Не удалось определить габариты')
    return list(box[1:])+[t.Mass]
def build46(source,target,mode,tmp):
    def options(d,n):
        p=CastTo(CastTo(d,'IKompasDocument1').GetInterface(10131),'IAdditionConvertParameters')
        p.Format=n
        p.NeedCreateComponentsFiles=False
        p.SaveResultDocument=False
        return p
    def verify(d):
        t=CastTo(d,'IKompasDocument3D').TopPart
        require(t.Detail and d.DocumentType==4,'Полученный документ не является деталью')
        require(same46(geometry46(t),before),'Изменились масса или габариты. Замена отменена')
        if mode!='local':
            bodies=sequence46(CastTo(t,'IFeature7').ResultBodies)
            require(not t.Parts.Count and bodies and all(CastTo(x,'IBody7').IsSolid for x in bodies),'Не получены твёрдые тела')
            require(mode!='one' or len(bodies)==1,'В одно тело преобразовать не удалось')
        require(not any(f.suffix.lower() in ('.a3d','.m3d','.c3d') for f in links(d)),'У детали остались внешние зависимости')
    with document(source,{}) as d:
        t=CastTo(d,'IKompasDocument3D').TopPart
        before=geometry46(t)
        name,mark=t.Name,t.Marking
        require(CastTo(d,'IKompasDocument3D1').ConvertToAdditionFormat(str(tmp),options(d,7)) and tmp.is_file(),'Ошибка экспорта C3D')
    d=app.Documents.Add(4,False)
    try:
        require(CastTo(d,'IKompasDocument3D1').ConvertFromAdditionFormat(str(tmp),options(d,-7)),'Ошибка импорта C3D')
        doc=CastTo(d,'IKompasDocument3D')
        if mode!='local':require(doc.DeleteHistory(),'Не удалось удалить историю')
        t=doc.TopPart
        t.Name=name;t.Marking=mark
        t.Update();doc.RebuildDocument()
        verify(d)
        require(not target.exists(),'Файл уже существует')
        d.SaveAs(str(target))
        require(target.is_file() and Path(d.PathName)==target,'Не удалось сохранить M3D')
    finally:d.Close(0)
    with document(target,{}) as d:verify(d)

def change46(params):
    global snapshot
    connect()
    prev=snapshot
    root=rootfile()
    folder=root.parent
    require(root.resolve()==root,'Путь к сборке должен быть разрешён')
    require(params.get('stamp')==prev['stamp'] and params.get('root')==str(root),'Сборка изменилась. Обновите проект')
    row=next((x for x in prev['rows'] if x['uid']==params.get('uid')),None)
    lib=bool(row and not row['file'] and Path(row['filename']).stem.lower().startswith('plib_') and params.get('action')=='convert')
    require(row and row['a'] and (row['file'] or lib),'Выберите сборку')
    convert=params.get('action')=='convert'
    require(convert or params.get('action')=='virtual','Неизвестная команда')
    if convert:require(row['parent']!=None and not row['excluded'] and row['emb'] in (None,0),'Нужна активная подсборка основного исполнения')
    parent=prev['rows'][row['parent']] if convert else row
    owner=Path(parent['filename'])
    active=opened()
    def check(r):
        p=Path(r['filename'])
        require(p.is_relative_to(folder) and p.resolve()==p and p.suffix.lower()=='.a3d' and p.is_file(),'Недоступная или внешняя сборка')
        require(r.get('version')==pathstat(p),'Изменился файл '+p.name+'. Обновите проект')
        require(p not in active,'Закройте в КОМПАСе '+p.name)
    if not lib:check(row)
    check(parent);check(prev['rows'][0])
    require(parent['emb'] in (0,None),'Выберите основное исполнение')
    dest=None;reason='';saved=None;target=None;source=None
    if convert:
        source=Path(row['filename'])
        if lib:
            source=owner.parent/source.name
            require(not source.exists(),'Есть одноимённая локальная сборка')
        require(source not in (owner,root),'Неверная вложенность')
        target=source.with_suffix('.m3d')
        require(not target.exists(),'Файл уже существует · '+target.name)
        mode=params.get('mode')
        require(mode in ('local','flat','one'),'Выберите вариант преобразования')
        count=row['qty']
    else:
        name=str(params.get('name','')).strip()
        mark=str(params.get('mark','')).strip()
        count=int(params['qty']);mass=float(params['mass']);length=float(params.get('length',0))
        require(0<count<=100 and 0<=mass<1e8 and 0<=length<1e9 and name and len(name)<160 and len(mark)<100,'Проверьте название, длину, массу и количество')
        if length:name+=' · L='+format(length,'.10g').replace('.',',')+' мм'
    backup=newfolder(storage,'Резервные копии')
    saved=backup/owner.relative_to(folder)
    saved.parent.mkdir(parents=True,exist_ok=True)
    shutil.copy2(owner,saved)
    generated=False;touched=False;poses=[];mates=0
    def model(d):return CastTo(d,'IKompasDocument3D')
    def fields(x):return (x.Name,x.Marking)
    def matches(t):
        return [x for x in components46(t) if (Path(x.FileName or '').name.casefold()==source.name.casefold() if lib else Path(x.FileName or '')==source) and fields(x)==(row['name'],row['mark']) and layerno(x)==row['layer'] and not CastTo(x,'IFeature7').Excluded]
    def verify(d):
        t=model(d).TopPart
        parts=components46(t)
        require(len(parts)==prior+(0 if convert else count),'Количество позиций не прошло проверку')
        if convert:
            placed=[x for x in parts if Path(x.FileName or '')==target]
            require(len(placed)==count and not matches(t),'Ошибка замены вхождений')
            remaining=poses.copy()
            for x in placed:
                ix=next((i for i,p in enumerate(remaining) if same46(p,x.Placement.GetMatrix3D())),None)
                require(ix!=None,'Положение детали изменилось');remaining.pop(ix)
            require(same46([t.Mass],[weight]),'Масса сборки изменилась')
            require(CastTo(d,'IKompasDocument3D1').MateConstraints.Count==originalMates-mates,'Проверьте сопряжения. Замена отменена')
        else:
            require(sum(1 for x in parts if fields(x)==(name,mark) and x.IsLocal and same46([x.Mass],[mass]))==count,'Проверка виртуальных позиций не пройдена')
            require(same46([t.Mass],[weight+count*mass]),'Масса сборки не соответствует сумме')
    try:
        if convert:
            staged=backup/'result.m3d'
            unit=source
            if lib:
                unit=backup/source.name
                with document(owner,{}) as original:
                    group=matches(model(original).TopPart)
                    require(len(group)==count and len({x.FileName.casefold() for x in group})==1,'Обновите сборку · разные источники PLib')
                    x=group[0]
                    require(all(same46([v.Mass],[x.Mass]) and v.Parts.Count==x.Parts.Count for v in group),'Разные исполнения PLib')
                    tmp=app.Documents.Add(5,False)
                    try:
                        t=model(tmp).TopPart
                        require(t.Parts.CopyPart(x,t.Placement),'Не удалось скопировать компонент')
                        t.Name=x.Name;t.Marking=x.Marking;t.Update()
                        model(tmp).RebuildDocument()
                        require(t.Parts.Count==1 and same46([t.Mass],[x.Mass]),'Ошибка копирования PLib')
                        tmp.SaveAs(str(unit))
                    finally:tmp.Close(0)
            build46(unit,staged,mode,backup/'model.c3d')
            staged.rename(target);generated=True
        require(filehash(saved)==filehash(owner),'Сборка изменилась за время операции')
        with writing(owner) as d:
            t=model(d).TopPart
            prior=t.Parts.Count;weight=t.Mass
            if convert:
                items=matches(t)
                require(len(items)==count,'Состав подсборки изменился')
                mc=CastTo(d,'IKompasDocument3D1').MateConstraints
                originalMates=mc.Count
                refs={mc.Item(j).Reference for j in range(originalMates)}
                for x in items:
                    poses.append(x.Placement.GetMatrix3D())
                    x.FileName=str(target)
                    require(x.Update() and x.Detail,'КОМПАС не подставил деталь')
                require({mc.Item(j).Reference for j in range(mc.Count)}==refs,'КОМПАС изменил набор сопряжений')
            else:
                require(not any(fields(x)==(name,mark) and x.IsLocal for x in components46(t)),'Такая локальная позиция уже есть')
                x=CastTo(t.Parts.CreateDocument(4,True,False),'IPart7')
                x.Name=name;x.Marking=mark;x.Fixed=True;x.CreateSpcObjects=True
                mp=CastTo(x,'IMassInertiaParam7')
                require(mp.MassUnits==0,'Проверьте единицы массы в документе')
                mp.MassSettingMode=1;mp.ManualMass=mass
                require(x.Update(),'Ошибка записи свойств')
                for i in range(1,count):require(t.Parts.CopyPart(x,x.Placement),'Ошибка создания экземпляра')
            require(model(d).RebuildDocument(),'Ошибка перестроения')
            verify(d)
            if convert:require({mc.Item(j).Reference for j in range(mc.Count)}==refs,'КОМПАС изменил сопряжения при перестроении')
            touched=True
        with document(owner,{}) as d:verify(d)
        with document(root,{}) as d:fresh=scan(d,root)
        if convert:
            require(any(Path(x['filename'])==target for x in fresh['rows']),'Деталь не появилась в дереве')
            if lib:
                dest=newfolder(folder,'Trash')/unit.name
                shutil.copy2(unit,dest)
                reason='В Trash сохранена копия узла. Библиотека PLib не изменена.'
            elif any(Path(x['filename'])==source for x in fresh['rows']):reason='Остались другие вхождения'
            else:
                graph,errors,_=dependency_index(folder,opened(),False)
                used=[p.name for p,refs in graph.items() if p!=source and source in refs]
                if used:reason='Остались ссылки · '+', '.join(used)
                elif errors:reason='Не удалось проверить все ссылки'
                else:
                    dest=newfolder(folder,'Trash')/source.name
                    source.rename(dest)
        else:
            require(any(x['name']==name and x['qty']==count for x in fresh['rows']),'Не подтверждена позиция в дереве')
        snapshot=fresh;keepstate()
        save_json(backup/'operation.json',dict(action=params['action'],owner=str(owner),target=str(target or ''),trash=str(dest or '')))
        return dict(snapshot=fresh,backup=str(backup),trash=str(dest or ''),reason=reason,mates=mates)
    except Exception:
        if not lib and dest and dest.exists() and not source.exists():dest.rename(source)
        if touched or filehash(saved)!=filehash(owner):shutil.copy2(saved,owner)
        if generated and target.exists():target.rename(backup/target.name)
        snapshot=prev
        raise





# Sharp sheets of the specifications. KOMPAS writes a PDF into the cache of the program, the project is not touched.
def spec_sheet(p):return storage/'Листы спецификаций'/(ident((str(p).casefold(),pathstat(p)))+'.pdf')
def spec_preview(params):
    key=params.get('key')
    require(any(key in r.get('spw',[]) for r in snapshot['rows']),'Обновите список спецификаций.')
    p=Path(snapshot['files'].get(key,''))
    require(p.suffix.lower()=='.spw' and p.is_file(),'Спецификация не найдена')
    sheet=spec_sheet(p)
    if not sheet.is_file():
        # A preview never starts KOMPAS by itself.
        try:connect()
        except ValueError:return dict(state='off')
        sheet.parent.mkdir(exist_ok=True)
        temp=sheet.with_name(uuid.uuid4().hex+'.pdf')
        try:
            app.Converter(r'C:\Program Files\ASCON\KOMPAS-3D v23\Bin\Pdf2d.dll').Convert(str(p),str(temp),0,False)
            require(temp.is_file() and temp.read_bytes()[:5]==b'%PDF-','КОМПАС не подготовил лист')
            temp.replace(sheet)
        finally:
            if temp.exists():temp.unlink()
        for old in sorted(sheet.parent.glob('*.pdf'),key=lambda f:f.stat().st_mtime_ns,reverse=True)[300:]:
            try:old.unlink()
            except OSError:pass
    return dict(state='ready',formats=pdf_formats(sheet) or 'А4',version=pathstat(sheet))

# «Папка проекта»: the files of the project as in Explorer. Nothing outside the folder of the main assembly is reachable.
KOMPAS111=('.m3d','.a3d','.cdw','.spw','.frw','.kdw','.t3d')
PROGRAMS111={'.exe','.bat','.cmd','.com','.ps1','.vbs','.vbe','.js','.jse','.wsf','.msi','.scr','.lnk','.url','.reg','.hta','.pif','.cpl','.jar'}
def folder_levels(root):
    """The folders above the assembly that may be chosen as the folder of the project."""
    wide={Path.home(),*Path.home().parents}
    found=[]
    for d in (root.parent,*root.parent.parents):
        if d==d.parent or d in wide:break
        found.append(d)
        if len(found)>=4:break
    return found or [root.parent]
def project_base(root):
    levels=folder_levels(root)
    try:saved=json.loads((storage/'project-folders.json').read_text('utf8')).get(ident(str(root).casefold()))
    except (OSError,ValueError,AttributeError):saved=None
    chosen=next((d for d in levels if str(d)==saved),None)
    if chosen:return chosen
    # «01 РКД» is usually one of the folders of the project.
    common={Path.home()/n for n in ('Desktop','Documents','Downloads','OneDrive','YandexDisk')}
    if len(levels)>1 and re.search(r'(^|[^а-яё])р?кд([^а-яё]|$)',root.parent.name,re.I) and levels[1] not in common:return levels[1]
    return root.parent
def project_item(rel,folder=None):
    folder=folder or project_base(rootfile())
    require(isinstance(rel,str) and len(rel)<2000,'Неверный путь')
    part=Path(rel)
    require(not part.anchor and '..' not in part.parts and ':' not in rel,'Путь вне папки проекта')
    p=folder/part
    require((folder.resolve()/part)==p.resolve(),'Путь вне папки проекта')
    require(p.exists(),'Не найдено: '+(p.name or str(p))+'. Обновите список.')
    return p
def hidden_item(entry):
    try:return entry.name.startswith('~$') or entry.name=='.git' or bool(entry.stat(follow_symlinks=False).st_file_attributes&6)
    except OSError:return True
def files_usage():
    """Files known to the project: path -> (what it is, uid of the model)."""
    known={}
    for r in snapshot['rows']:
        if r['file']:known.setdefault(r['filename'].casefold(),('Сборка' if r['a'] else 'Модель в составе',r['uid']))
        for field,title in (('docs','Чертёж'),('spw','Спецификация'),('pdf','PDF чертежа')):
            for k in r.get(field,()):
                if k in snapshot['files']:known.setdefault(snapshot['files'][k].casefold(),(title+' · '+r['name'],''))
    return known
def file_item(entry,folder,known):
    info=entry.stat();path=str(entry.path);is_dir=entry.is_dir()
    used=known.get(path.casefold(),('',''))
    return dict(name=entry.name,path=str(Path(path).relative_to(folder)),dir=is_dir,size=0 if is_dir else info.st_size,time=int(info.st_mtime*1000),ext='' if is_dir else Path(path).suffix.lower(),used=used[0],uid=used[1],key=ident(path.casefold()),version=str(info.st_mtime_ns)+':'+str(info.st_size))
def files_scan(top,depth=40):
    stack=[(top,0)]
    while stack:
        directory,level=stack.pop()
        try:entries=sorted(os.scandir(directory),key=lambda e:e.name.casefold())
        except OSError:continue
        for entry in entries:
            if hidden_item(entry) or entry.is_symlink():continue
            yield entry
            if entry.is_dir() and level<depth:stack.append((entry.path,level+1))
def files_inside(p,known):
    paths=[p] if p.is_file() else [Path(x) for top,_,names in os.walk(p) for x in (os.path.join(top,n) for n in names)]
    return len(paths),[dict(name=x.name,used=known[str(x).casefold()][0],kompas=x.suffix.lower() in KOMPAS111) for x in paths if str(x).casefold() in known]
def file_name(name):
    name=(name or '').strip()
    require(name and len(name)<=250 and not re.search(r'[<>:"/\\|?*\x00-\x1f]',name) and not name.endswith('.') and not Path(name).is_reserved(),'Недопустимое имя. Нельзя использовать \\ / : * ? " < > |')
    return name
def recycle(paths):
    """Only the Windows recycle bin: a disk without it is refused, nothing is erased for good."""
    from win32com.shell import shell,shellcon
    for p in paths:require(ctypes.windll.kernel32.GetDriveTypeW(p.anchor)==3,'На диске '+p.anchor+' нет корзины Windows. Удалите файл через Проводник.')
    flags=shellcon.FOF_ALLOWUNDO|shellcon.FOF_NOCONFIRMATION|shellcon.FOF_WANTNUKEWARNING
    code,aborted=shell.SHFileOperation((0,shellcon.FO_DELETE,'\0'.join(map(str,paths))+'\0',None,flags,None,None))
    require(not code and not aborted,'Windows не переместила файлы в корзину. Возможно, файл открыт в другой программе.')
def files_action(params):
    root=rootfile();folder=project_base(root)
    require(folder.is_dir() and folder!=folder.parent,'Папка проекта недоступна · '+str(folder))
    action=params.get('action')
    favourites=storage/'favourites.json'
    if action=='base':
        chosen=next((d for d in folder_levels(root) if str(d)==params.get('folder')),None)
        require(chosen and chosen.is_dir(),'Папка недоступна')
        file=storage/'project-folders.json'
        try:saved=json.loads(file.read_text('utf8'))
        except (OSError,ValueError):saved={}
        saved[ident(str(root).casefold())]=str(chosen);save_json(file,saved)
        return {}
    if action=='folder':
        os.startfile(str(folder));return {}
    if action in ('tree','star'):
        try:saved=json.loads(favourites.read_text('utf8'))
        except (OSError,ValueError):saved={}
        # Full paths, so the marks survive a change of the project folder.
        mark=ident(str(root).casefold())
        if mark not in saved:saved[mark]=[str(root.parent/rel) for rel in saved.get(ident(str(root.parent).casefold()),[])]
        own=saved[mark]
        if action=='star':
            item=str(folder/str(params.get('path')))
            if item in own:own.remove(item)
            else:
                project_item(params.get('path'));own.append(item)
            save_json(favourites,saved)
            return {}
        dirs=[]
        for entry in files_scan(folder):
            if entry.is_dir():dirs.append(str(Path(entry.path).relative_to(folder)))
            if len(dirs)>=3000:break
        stars=[dict(path=str(Path(x).relative_to(folder)),dir=Path(x).is_dir()) for x in own if Path(x).is_relative_to(folder) and Path(x).exists()]
        return dict(levels=[str(d) for d in folder_levels(root)],work=str(root.parent),folder=str(folder),name=folder.name,dirs=sorted(dirs,key=str.casefold),stars=stars)
    known=files_usage()
    if action=='list':
        top=project_item(params.get('path',''));query=str(params.get('query') or '').strip().casefold();items=[];more=False
        require(top.is_dir(),'Это не папка')
        for entry in (files_scan(top) if query else (e for e in os.scandir(top) if not hidden_item(e))):
            if query and query not in entry.name.casefold():continue
            if len(items)>=(600 if query else 5000):
                more=True;break
            try:items.append(file_item(entry,folder,known))
            except OSError:pass
        return dict(items=items,more=more)
    if action=='make':
        target=project_item(params.get('path',''))/file_name(params.get('name'))
        require(not target.exists(),'Уже существует: '+target.name)
        target.mkdir();return dict(path=str(target.relative_to(folder)))
    paths=[project_item(rel) for rel in params.get('paths',[])]
    require(paths and folder not in paths,'Выберите файлы или папки')
    if action=='open':
        p=paths[0]
        require(p.suffix.lower() not in PROGRAMS111,'Программы и ярлыки запускайте через Проводник.')
        if p.suffix.lower() in ('.m3d','.a3d','.cdw','.spw') and p.is_file():
            doc=open_for_edit(p);return dict(message=('КОМПАС открыл файл только для чтения · ' if doc.ReadOnly else 'Открыто в КОМПАСе · ')+p.name)
        os.startfile(str(p));return dict(message='Открыто · '+p.name)
    if action=='show':
        subprocess.Popen('explorer.exe /select,"'+str(paths[0])+'"');return {}
    info=[(p,*files_inside(p,known)) for p in paths]
    used=[u for _,_,inside in info for u in inside]
    if action=='check':return dict(count=sum(n for _,n,_ in info),used=used[:200],more=len(used),root=any(root==p or p in root.parents for p in paths))
    linked=[u['name'] for u in used if u['kompas']]
    if action=='delete':
        require(not any(root==p or p in root.parents for p in paths),'Главная сборка проекта не удаляется.')
        require(len(used)<=int(params.get('used',0)),'Состав папки изменился. Повторите удаление.')
        recycle(paths);return dict(count=len(paths))
    if action=='rename':
        p=paths[0];name=file_name(params.get('name'));target=p.with_name(name)
        require(name!=p.name,'Имя не изменилось')
        require(not target.exists() or name.casefold()==p.name.casefold(),'Уже существует: '+name)
        require(not linked,'Файл связан с проектом. Его переименование должно обновить ссылки.' if p.is_file() else 'В папке есть файлы сборки: '+', '.join(linked[:3])+'. Переименование порвёт ссылки.')
        require(p.is_dir() or p.suffix.lower() not in KOMPAS111 or target.suffix.lower()==p.suffix.lower(),'Расширение файла КОМПАСа менять нельзя.')
        p.rename(target);return dict(path=str(target.relative_to(folder)))
    if action=='paste':
        target=project_item(params.get('target',''));move=params.get('move') is True
        require(target.is_dir(),'Выберите папку')
        if move:require(not linked,'Перемещение порвёт ссылки сборки: '+', '.join(linked[:3])+'. Такие файлы можно только копировать.')
        for p in paths:require(target!=p and p not in target.parents,'Папку нельзя поместить в саму себя: '+p.name)
        plan=[]
        for p in paths:
            dest=target/p.name
            if move:
                if p.parent==target:continue
                require(not dest.exists(),'Уже существует: '+p.name)
            else:
                n=1
                while dest.exists() or dest in [d for _,d in plan]:
                    dest=target/(p.stem+' — копия'+(f' ({n})' if n>1 else '')+p.suffix if p.is_file() else p.name+' — копия'+(f' ({n})' if n>1 else ''));n+=1
            plan.append((p,dest))
        for p,dest in plan:
            if move:shutil.move(str(p),str(dest))
            elif p.is_dir():shutil.copytree(p,dest)
            else:shutil.copy2(p,dest)
        return dict(count=len(plan),paths=[str(d.relative_to(folder)) for _,d in plan])
    raise ValueError('Неизвестная команда')
def picture_thumb(path,large):
    try:
        from PIL import Image,ImageOps
        from io import BytesIO
        with Image.open(str(path)) as im:
            if im.width*im.height>120000000:return None
            im.draft('RGB',(1600,1600))
            im=ImageOps.exif_transpose(im);im.thumbnail((1600,1600) if large else (420,420))
            if im.mode in ('RGBA','LA','P'):
                im=im.convert('RGBA');back=Image.new('RGBA',im.size,'white');back.alpha_composite(im);im=back
            dest=BytesIO();im.convert('RGB').save(dest,'JPEG',quality=88);return dest.getvalue()
    except Exception:return None
def file_thumb(handler):
    where,_,query=handler.path.partition('?')
    sid,_,rel=where[len('/file111/'):].partition('/')
    if sid not in projects:return handler.reply(404,'')
    try:p=project_item(unquote(rel),project_base(Path(projects[sid]['rows'][0]['filename'])))
    except ValueError:return handler.reply(404,'')
    ext=p.suffix.lower();large='hq=1' in query.split('&')
    if ext=='.pdf':make=lambda:pdf_thumb(p,large)
    elif ext in ('.m3d','.a3d','.cdw','.spw','.frw'):make=lambda:model_thumb(p)
    elif ext in ('.png','.jpg','.jpeg','.bmp','.gif','.webp','.tif','.tiff'):make=lambda:picture_thumb(p,large)
    else:return handler.reply(204,'')
    send_thumb(handler,('file111',p,pathstat(p),large),make,large and ext=='.pdf')

def clipboard_text():
    """Text for the «Вставить» command. WebView does not give the clipboard to the page without a question."""
    import win32clipboard
    for attempt in range(5):
        try:win32clipboard.OpenClipboard();break
        except Exception:
            if attempt==4:raise ValueError('Буфер обмена занят другой программой')
            time.sleep(.05)
    try:return win32clipboard.GetClipboardData(win32clipboard.CF_UNICODETEXT) if win32clipboard.IsClipboardFormatAvailable(win32clipboard.CF_UNICODETEXT) else ''
    finally:win32clipboard.CloseClipboard()
# These requests do not need the links of all drawings. Any other one waits until they are read.
QUICK112={'/home56','/clipboard','/files111','/specPreview','/project79','/links112','/views','/projection','/savePalette','/palette','/materials','/notes','/prefs','/tabs','/add','/select','/close','/pin','/folder43','/layers','/print','/showExcel','/update'}
def operation(path,params):
    if path not in QUICK112 and snapshot.get('pending43'):links_finish()
    if path=='/links112':return links_next(params)
    if path=='/home56':return home_action(params)
    if path=='/clipboard':return dict(text=clipboard_text())
    if path=='/files111':return files_action(params)
    if path=='/specPreview':return spec_preview(params)
    if path=='/project79':return project_action(params)
    if path=='/change46':return change46(params)
    if path=='/repair45':return repair45(params)
    if path=='/views':return dict(names=custom_views(preview_model(params.get('key'))[0],True))
    if path=='/projection':return projection35(params)
    if path=='/savePalette':return save_palette35(params)
    if path=='/palette':
        file=here/'Палитра.json'
        return json.loads((file if file.is_file() else assets/'Палитра.json').read_text(encoding='utf-8-sig'))
    if path=='/preflight':return preflight(params)
    if path=='/materials':return material_action(params)
    if path=='/history':return history_action(params)
    if path=='/cdw':return cdw_action(params)
    if path=='/prefs':return prefs_save(params)
    if path=='/notes':return note_action(params)
    if path in ('/tabs','/add','/select','/close'):return tabs_action(path,params)
    if path=='/excel':return excel_export(params)
    if path=='/showExcel':
        file=reports[params['key']]
        require(file.is_file() and file.resolve()==file,'Файл недоступен')
        os.startfile(str(file));return {}
    if path=='/pin':return pin_window(params)
    if path=='/apply':return apply_changes(params)
    if path=='/update':return update(True)
    if path=='/audit':return audit()
    if path=='/remove':return remove_component(params)
    if path=='/trash':return trash(params['ids'])
    if path=='/restore':return restore()
    if path=='/folder43':
        key=params.get('key')
        require(key in snapshot['files'],'Сначала обновите проект')
        folder=Path(snapshot['files'][key]).parent
        require(folder.is_dir(),'Папка недоступна')
        os.startfile(str(folder))
        return {}
    if path=='/layers':return layer_list42(params)
    if path=='/print':return print_action(params)
    if path=='/export':return export(set(params.get('ids',[])),params.get('formats',[]),specs=params.get('specs') or None,options=params)
    raise ValueError('Неизвестная операция')



from concurrent.futures import ThreadPoolExecutor
from collections import OrderedDict
thumb_pool=ThreadPoolExecutor(max_workers=2,thread_name_prefix='preview')
thumb_cache=OrderedDict()
def model_thumb(path):
    try:
        from PIL import Image
        from io import BytesIO
        with ZipFile(path) as archive:
            part=archive.getinfo('Preview')
            if part.file_size>4000000 or part.compress_size>4000000:return None
            raw=archive.read(part)
        if raw.startswith(b'KF'):raw=raw[18:]
        with Image.open(BytesIO(raw),formats=('TIFF','JPEG','PNG','BMP')) as im:
            if im.width*im.height>4000000:return None
            limit=740 if path.suffix.lower()=='.spw' else 330
            im.thumbnail((limit,limit))
            dest=BytesIO()
            im.convert('RGB').save(dest,'JPEG',quality=87)
            return dest.getvalue()
    except Exception:return None
import threading
pdfLock=threading.Lock()
def pdf_thumb(path,large=False,index=0):
    try:
        with pdfLock:
            import fitz
            with fitz.open(str(path)) as doc:
                page=doc[index]
                z=(2400 if large else 740)/max(page.rect.width,page.rect.height)
                pic=page.get_pixmap(matrix=fitz.Matrix(z,z),alpha=False)
                if large:return pic.tobytes('png')
                from PIL import Image
                from io import BytesIO
                buf=BytesIO()
                Image.frombytes('RGB',(pic.width,pic.height),pic.samples).save(buf,'JPEG',quality=90)
                return buf.getvalue()
    except Exception:return None
def preview_request(handler):
    sid,_,key=handler.path.split('?',1)[0][len('/preview/'):].partition('/')
    state=projects.get(sid,{})
    row=next((x for x in state.get('rows',()) if key and x.get('file')==key),None)
    p=Path(state.get('files',{}).get(key,''))
    if key in state.get('outside42',{}):
        p=Path(state['outside42'][key])
        if not p.resolve().is_relative_to(Path(state['rows'][0]['filename']).parent):return handler.reply(404,'')
        row={'version':pathstat(p)}
    pdf=p.suffix.lower()=='.pdf'
    spec=p.suffix.lower()=='.spw' and any(key in r.get('spw',[]) for r in state.get('rows',()))
    if not p.is_file() or not (pdf or spec or row and p.suffix.lower() in ('.a3d','.m3d')):return handler.reply(404,'')
    hq='hq=1' in handler.path.partition('?')[2].split('&')
    if spec and hq:
        p=spec_sheet(p);pdf=True
        if not p.is_file():return handler.reply(404,'')
    large=pdf and hq
    index=next((int(v[5:]) for v in handler.path.partition('?')[2].split('&') if v.startswith('page=') and v[5:].isdigit() and len(v)<12),0) if large else 0
    token=(p,pathstat(p) if pdf or spec else row.get('version'),large,index)
    send_thumb(handler,token,lambda:pdf_thumb(p,large,index) if pdf else model_thumb(p),large)
def send_thumb(handler,token,make,large=False):
    if token not in thumb_cache:
        if sum(not f.done() for f in thumb_cache.values())>=6:return handler.reply(202,'')
        thumb_cache[token]=thumb_pool.submit(make)
        while len(thumb_cache)>256:thumb_cache.popitem(last=False)
    thumb_cache.move_to_end(token)
    job=thumb_cache[token]
    if not job.done():return handler.reply(202,'')
    content=job.result()
    if not content:return handler.reply(204,'')
    handler.send_response(200)
    handler.send_header('Content-Type','image/png' if large else 'image/jpeg')
    handler.send_header('Content-Length',str(len(content)))
    handler.send_header('Cache-Control','private, max-age=3600')
    handler.end_headers()
    handler.wfile.write(content)


PAPERS74={'A5':(148,210),'A4':(210,297),'A3':(297,420),'A2':(420,594),'A1':(594,841),'A0':(841,1189)}
def printer_papers(printer,port):
    """Supported A-series sheets: name -> driver paper id."""
    import win32print
    ids=win32print.DeviceCapabilities(printer,port,2)
    sizes=win32print.DeviceCapabilities(printer,port,3)
    found={}
    for paper,size in zip(ids,sizes):
        for name,(w,h) in PAPERS74.items():
            if name not in found and abs(size['x']/10-w)<=2 and abs(size['y']/10-h)<=2:found[name]=paper
    return found
def page_format(width,height):
    """Drawing format of a page in mm; 'other' covers elongated and oversized sheets."""
    short,long=sorted((width,height))
    if short<=212 and long<=299:return 'A4'
    return next((n for n in ('A3','A2','A1','A0') if abs(short-PAPERS74[n][0])<=3 and abs(long-PAPERS74[n][1])<=3),'other')
def choose_paper(kind,papers,sizes):
    """Paper for a drawing format. It is never larger than the format itself."""
    order=list(PAPERS74)
    allowed=['A4'] if kind=='A4' else [n for n in order[1:] if kind=='other' or order.index(n)<=order.index(kind)]
    allowed=[n for n in allowed if n in papers]
    title='нестандартного листа' if kind=='other' else kind
    require(allowed,'У принтера нет подходящей бумаги для '+title)
    wanted=sizes.get(kind) or allowed[-1]
    require(wanted in allowed,'Бумага '+str(wanted)+' не подходит для '+title)
    return wanted
def print_pdf(path,printer,copies=1,sizes=None,output=None):
    """Send one PDF to a printer through GDI and return the number of sheets."""
    import fitz,win32print,win32ui,win32gui
    from itertools import groupby
    from PIL import Image,ImageWin
    handle=win32print.OpenPrinter(printer)
    try:
        port=win32print.GetPrinter(handle,2)['pPortName']
        papers=printer_papers(printer,port)
        colour=win32print.DeviceCapabilities(printer,port,32)==1
        mode=win32print.GetPrinter(handle,2)['pDevMode']
        require(mode,'Драйвер принтера не вернул настройки')
        win32print.DocumentProperties(0,handle,printer,mode,None,2)
        with pdfLock,fitz.open(str(path)) as doc:
            require(not doc.needs_pass,'PDF защищён паролем')
            pages=[(i,choose_paper(page_format(p.rect.width*25.4/72,p.rect.height*25.4/72),papers,sizes or {})) for i,p in enumerate(doc)]
            require(pages,'В PDF нет страниц')
            # Paper size is fixed within a print job, so each run of equal sheets is a separate job.
            runs=[(paper,[i for i,_ in group]) for paper,group in groupby(pages,key=lambda x:x[1])]
            for _ in range(copies):
                for paper,indexes in runs:
                    mode.PaperSize=papers[paper];mode.Orientation=1;mode.Copies=1
                    mode.Fields|=0x1|0x2|0x100
                    win32print.DocumentProperties(0,handle,printer,mode,mode,2|8)
                    dc=win32ui.CreateDCFromHandle(win32gui.CreateDC('WINSPOOL',printer,mode))
                    try:
                        # Some drivers silently replace the sheet. Check it before the job starts.
                        real=sorted(dc.GetDeviceCaps(k)/dc.GetDeviceCaps(d)*25.4 for k,d in ((110,88),(111,90)))
                        require(all(abs(a-b)<=5 for a,b in zip(real,PAPERS74[paper])),'Принтер не принял формат '+paper)
                        if output:dc.StartDoc(path.name,str(output))
                        else:dc.StartDoc(path.name)
                        try:
                            for i in indexes:
                                dc.StartPage()
                                print_page(dc,doc[i],colour,fitz,Image,ImageWin)
                                dc.EndPage()
                            dc.EndDoc()
                        except Exception:
                            dc.AbortDoc()
                            raise
                    finally:dc.DeleteDC()
        return len(pages)*copies
    finally:win32print.ClosePrinter(handle)
def print_page(dc,page,colour,fitz,Image,ImageWin):
    caps=dc.GetDeviceCaps
    dpi=(caps(88),caps(90));paper=(caps(110),caps(111));offset=(caps(112),caps(113));area=(caps(8),caps(10))
    turn=(page.rect.width>page.rect.height)!=(paper[0]/dpi[0]>paper[1]/dpi[1])
    size=(page.rect.height,page.rect.width) if turn else (page.rect.width,page.rect.height)
    want=[size[k]/72*dpi[k] for k in (0,1)]
    if all(want[k]<=paper[k]+2/25.4*dpi[k] for k in (0,1)):
        scale=1;origin=[(paper[k]-want[k])/2-offset[k] for k in (0,1)]
    else:
        scale=min(area[k]/want[k] for k in (0,1));origin=[(area[k]-want[k]*scale)/2 for k in (0,1)]
    # Sharp grey lines for a monochrome device, moderate spool size for colour.
    render=min(*dpi,300 if colour else 600)
    matrix=fitz.Matrix(render/72*scale,render/72*scale)
    if turn:matrix=matrix*fitz.Matrix(90)
    full=(page.rect*matrix).irect
    ratio=[dpi[k]/render for k in (0,1)]
    for top in range(full.y0,full.y1,1000):
        band=fitz.Rect(full.x0,top,full.x1,min(top+1000,full.y1))
        pic=page.get_pixmap(matrix=matrix,clip=band*~matrix,colorspace=fitz.csRGB if colour else fitz.csGRAY,alpha=False)
        image=Image.frombytes('RGB' if colour else 'L',(pic.width,pic.height),pic.samples)
        x,y=pic.x-full.x0,pic.y-full.y0
        box=[round(origin[0]+x*ratio[0]),round(origin[1]+y*ratio[1]),round(origin[0]+(x+pic.width)*ratio[0]),round(origin[1]+(y+pic.height)*ratio[1])]
        ImageWin.Dib(image).draw(dc.GetSafeHdc(),box)
def print_action(params):
    import win32print
    printers=[p[2] for p in win32print.EnumPrinters(6)]
    if params.get('list'):
        try:default=win32print.GetDefaultPrinter()
        except Exception:default=''
        return dict(printers=printers,default=default)
    if params.get('papers'):
        printer=params.get('printer');require(printer in printers,'Принтер недоступен')
        handle=win32print.OpenPrinter(printer)
        try:port=win32print.GetPrinter(handle,2)['pPortName']
        finally:win32print.ClosePrinter(handle)
        found=printer_papers(printer,port)
        return dict(papers=[n for n in PAPERS74 if n in found])
    printer=params.get('printer');copies=params.get('copies');sizes=params.get('sizes');keys=params.get('keys')
    require(printer in printers,'Принтер недоступен')
    require(type(copies)==int and 1<=copies<=20,'Укажите от 1 до 20 копий')
    require(isinstance(sizes,dict),'Неверные настройки бумаги')
    jobs=[(Path(snapshot['files'].get(key,'')),None) for key in dict.fromkeys(keys or [])]+[(Path(rel),rel) for rel in dict.fromkeys(params.get('paths') or [])]
    require(jobs,'Выберите PDF')
    done=[];errors=[];sheets=0
    for path,rel in jobs:
        try:
            if rel is not None:path=project_item(rel)
            require(path.suffix.lower()=='.pdf' and path.is_file(),'PDF не найден. Обновите проект.')
            sheets+=print_pdf(path,printer,copies,sizes)
            done.append(path.name)
        except Exception as e:errors.append((path.name or 'PDF')+' · '+str(e))
    return dict(done=done,errors=errors,sheets=sheets)

# The page is assembled from src/ui on every load. Include order is significant: all scripts share one scope.
def ui_page():
    ui=assets/'ui'
    page=(ui/'page.html').read_text(encoding='utf-8-sig')
    page=re.sub(r'/\*@include (\S+)\*/\n',lambda m:(ui/m[1]).read_text(encoding='utf-8-sig'),page)
    return page.replace('{{Cat.png}}',base64.b64encode((assets/'Cat.png').read_bytes()).decode())

class Handler(BaseHTTPRequestHandler):
    timeout=3
    def log_message(self,*a): pass
    def reply(self,status,msg,kind='text/plain'):
        self.send_response(status)
        self.send_header('Content-Type',kind+'; charset=utf-8')
        self.send_header('Cache-Control','no-store')
        self.send_header('X-Frame-Options','DENY')
        self.end_headers()
        self.wfile.write(msg.encode('utf8'))
    def do_GET(self):
        if self.headers.get('Host')!=url[7:]:return self.reply(404,'')
        if self.path.startswith('/preview/'):return preview_request(self)
        if self.path.startswith('/file111/'):return file_thumb(self)
        if self.path.startswith('/pdf/'):
            key=self.path.split('/')[2]
            p=Path(next((s['files'][key] for s in projects.values() if key in s['files']),''))
            if p.suffix.lower()!='.pdf' or not p.is_file():return self.reply(404,'PDF не найден. Обновите таблицу.')
            from urllib.parse import quote
            import shutil
            with p.open('rb') as f:
                if not f.read(5)==b'%PDF-':return self.reply(422,'Некорректный PDF')
                f.seek(0)
                self.send_response(200)
                self.send_header('Content-Type','application/pdf')
                self.send_header('Content-Length',str(p.stat().st_size))
                self.send_header('Content-Disposition',"inline; filename*=UTF-8''"+quote(p.name))
                self.send_header('Cache-Control','no-store')
                self.end_headers()
                shutil.copyfileobj(f,self.wfile)
            return
        if self.path!='/':return self.reply(404,'')

        prefs=json.dumps(prefs_load(),ensure_ascii=True).replace('<','\\u003c')
        page=ui_page()
        self.reply(200,page.replace('/*USER_PREFS*/{}',prefs,1),'text/html')
    def do_POST(self):
        if self.headers.get('Host')!=url[7:] or self.headers.get('Origin')!=url or self.headers.get('X-Manager')!='1':
            return self.reply(403,'')
        self.server.last=time.monotonic()
        if self.path=='/ping':return self.reply(200,'')
        sid=self.headers.get('X-Project')
        if sid and self.path not in ('/clipboard','/materials','/project79','/notes','/prefs','/tabs','/add','/select','/close','/home56'):
            if sid not in projects:return self.reply(409,'Откройте проект заново')
            select_tab(sid)
        if self.path in ('/clipboard','/links112','/files111','/specPreview','/materials','/project79','/home56','/change46','/repair45','/folder43','/layers','/views','/projection','/savePalette','/palette','/cdw','/preflight','/history','/notes','/prefs','/tabs','/add','/select','/close','/excel','/showExcel','/pin','/apply','/update','/audit','/export','/print','/remove','/trash','/restore'):
            try:
                size=int(self.headers.get('Content-Length',0))
                if size>32000000:raise ValueError('Слишком много объектов')
                params=json.loads(self.rfile.read(size) or '{}')
                self.server.writing=self.path in ('/files111','/specPreview','/change46','/repair45','/savePalette','/projection','/cdw','/history','/notes','/prefs','/apply','/remove','/trash','/restore','/excel','/export','/print')
                try:result=operation(self.path,params)
                finally:self.server.writing=False
                self.reply(200,json.dumps(result,ensure_ascii=False),'application/json')
            except Exception as e:self.reply(400,str(e))
            return

        if self.path=='/state':return self.reply(200,json.dumps(snapshot,ensure_ascii=False),'application/json')
        key=self.path[6:] if self.path.startswith('/open/') else ''
        p=Path(snapshot['files'].get(key,''))
        if not p.is_file() or p.suffix.lower() not in ('.pdf','.cdw','.m3d','.a3d','.spw'):
            return self.reply(404,'Файл недоступен. Считайте сборку повторно.')
        try:
            if p.suffix.lower()=='.pdf':
                os.startfile(str(p))
                return self.reply(200,'Открыт PDF · '+p.name)
            doc=open_for_edit(p)
            self.reply(200,('КОМПАС оставил только чтение. Проверьте права и блокировку файла · ' if doc.ReadOnly else 'Редактирование · ')+p.name)
        except Exception as e:self.reply(500,'КОМПАС не открыл файл. '+str(e))
import threading,sys
native=None
projects={}
def save_json(path,val):
    tmp=path.with_suffix('.tmp')
    tmp.write_text(json.dumps(val,ensure_ascii=False),encoding='utf8')
    tmp.replace(path)
def keepstate():
    global current
    sid=snapshot.get('project') or ident(str(rootfile()).casefold())
    snapshot['project']=current=sid
    projects[sid]=snapshot
    save_json(storage/(sid+'.json'),snapshot)
    save_tabs()
def save_tabs():
    save_json(storage/'tabs.json',dict(ids=list(projects),active=current))
def attach(s):
    global current,snapshot
    p=Path(s['rows'][0]['filename'])
    sid=next((k for k,v in projects.items() if Path(v['rows'][0]['filename'])==p),ident(str(p).casefold()))
    current=sid
    s['project']=sid
    snapshot=s
    keepstate()
    remember_home(s['rows'][0])
    return s
def setup_tabs():
    global current,snapshot
    current=''
    source=storage/'tabs.json'
    if source.is_file():
        cfg=json.loads(source.read_text(encoding='utf8'))
        for sid in cfg['ids']:
            if not re.fullmatch('[a-f0-9]{24}',sid):continue
            f=storage/(sid+'.json')
            if f.is_file():projects[sid]=find_specs(json.loads(f.read_text(encoding='utf8')),False);projects[sid].pop('_ready43',None)
        current=cfg.get('active')
    if projects:
        if current not in projects:current=next(iter(projects))
        snapshot=projects[current]
def receive_drop(name):
    from webview.dom import _dnd_state
    require(isinstance(name,str) and Path(name).name==name and Path(name).suffix.lower()=='.a3d','Перетащите файл A3D.')
    queue=_dnd_state['paths']
    for _ in range(120):
        if queue:
            filename,path=queue.pop(0)
            require(filename.casefold()==name.casefold(),'Повторите перенос файла или выберите его через Проводник.')
            return Path(path)
        time.sleep(.025)
    raise ValueError('Не получен путь к сборке. Выберите A3D через Проводник.')
# Menu of a project tab. The archive is written in a background thread next to the project folder.
archive_lock=threading.Lock()
archive_job={}
def packager():
    found=sorted(Path(r'C:\Program Files\ASCON').glob('KOMPAS-3D v*/Utils/KDPackageBuilder/KDPackageBuilder.exe'))
    return found[-1] if found else None
def project_folder(sid):
    require(sid in projects,'Откройте проект заново')
    folder=Path(projects[sid]['rows'][0]['filename']).parent
    require(folder.is_dir(),'Папка проекта недоступна · '+str(folder))
    return folder
def archive_list(folder):
    files=[];errors=[]
    for top,dirs,names in os.walk(folder,onerror=lambda e:errors.append(str(e.filename))):
        for name in names:
            p=Path(top)/name
            try:files.append((p,p.stat().st_size))
            except OSError:errors.append(str(p))
        if not names and not dirs:files.append((Path(top),-1))
    return files,errors
def archive_target(folder):
    require(folder.parent!=folder,'Проект лежит в корне диска. Перенесите его в отдельную папку.')
    base=folder.name+' '+time.strftime('%Y-%m-%d')
    for tail in ('',' '+time.strftime('%H-%M'),' '+time.strftime('%H-%M-%S')):
        target=folder.parent/(base+tail+'.zip')
        if not target.exists():return target
    raise ValueError('Архив с таким именем уже есть. Повторите через секунду.')
def archive_run(job,folder):
    part=Path(job['path']+'.part');created=False
    try:
        files,errors=archive_list(folder)
        job.update(total=sum(max(0,n) for _,n in files),count=len([1 for _,n in files if n>=0]))
        with ZipFile(part,'x',ZIP_DEFLATED,compresslevel=6,strict_timestamps=False) as z:
            created=True
            for p,size in files:
                name=str(Path(folder.name)/p.relative_to(folder))
                if size<0:
                    z.write(p,name);continue
                try:
                    info=ZipInfo.from_file(p,name,strict_timestamps=False)
                    info.compress_type=ZIP_DEFLATED
                    source=p.open('rb')
                except OSError:
                    errors.append(str(p));continue
                with source,z.open(info,'w') as out:
                    while True:
                        if job['stop']:raise InterruptedError
                        try:block=source.read(1<<20)
                        except OSError:
                            errors.append(str(p)+' · прочитан не полностью');break
                        if not block:break
                        out.write(block);job['done']+=len(block)
        part.rename(job['path'])
        job.update(size=Path(job['path']).stat().st_size,errors=errors[:200],state='ready')
    except InterruptedError:job['state']='stopped'
    except Exception as e:job.update(state='failed',error='Недостаточно места на диске' if getattr(e,'errno',0)==28 else str(e))
    finally:
        if created and part.exists():
            try:part.unlink()
            except OSError:pass
def project_action(params):
    action=params.get('action')
    if action=='state':return {k:v for k,v in archive_job.items() if k!='stop'}
    if action=='stop':
        if archive_job:archive_job['stop']=True
        return {}
    if action=='show':
        path=Path(archive_job.get('path',''))
        require(archive_job.get('state')=='ready' and path.is_file(),'Архив не найден')
        subprocess.Popen('explorer.exe /select,"'+str(path)+'"');return {}
    if action=='pack':
        exe=packager()
        require(exe,'Комплектовщик документов не найден. Он устанавливается вместе с КОМПАС-3D.')
        subprocess.Popen([str(exe)],cwd=str(exe.parent));return {}
    folder=project_folder(params.get('sid'))
    if action=='folder':
        os.startfile(str(folder));return {}
    if action=='plan':
        files,errors=archive_list(folder)
        return dict(folder=str(folder),path=str(archive_target(folder)),count=sum(n>=0 for _,n in files),size=sum(max(0,n) for _,n in files),free=shutil.disk_usage(folder.parent).free,errors=len(errors))
    require(action=='archive','Неизвестная команда')
    with archive_lock:
        require(archive_job.get('state')!='running','Дождитесь окончания текущего архива')
        job=dict(state='running',path=str(archive_target(folder)),done=0,total=0,count=0,stop=False)
        archive_job.clear();archive_job.update(job)
        threading.Thread(target=archive_run,args=(archive_job,folder),daemon=True).start()
    return {}
def home_path(value):
    require(isinstance(value,str) and 0<len(value)<=4096,'Укажите путь к сборке')
    path=Path(value)
    require(path.is_absolute() and path.suffix.lower()=='.a3d','Укажите полный путь к сборке A3D')
    return path.resolve()

def home_catalog():
    file=storage/'home-projects.json'
    if file.is_file():
        return json.loads(file.read_text('utf8'))
    tiles=[]
    for state in projects.values():
        root=state['rows'][0]
        path=home_path(root['filename'])
        if all(tile['id']!=ident(str(path).casefold()) for tile in tiles):
            tiles.append(dict(id=ident(str(path).casefold()),path=str(path),name=root['name'],mark=root['mark'],view='saved'))
    save_json(file,tiles)
    return tiles

def remember_home(root):
    path=home_path(root['filename'])
    key=ident(str(path).casefold())
    tiles=home_catalog()
    for tile in tiles:
        if tile['id']==key:
            tile['mark']=root['mark']
            break
    else:
        tiles.append(dict(id=key,path=str(path),name=root['name'],mark=root['mark'],view='saved'))
    save_json(storage/'home-projects.json',tiles)

def home_action(params):
    if params.get('action')=='pick':return dict(path=str(pick_assembly() or ''))
    tiles=home_catalog()
    action=params.get('action')
    key=params.get('id')
    tile=next((item for item in tiles if item['id']==key),None)
    if action in ('open','views','thumb'):
        require(tile,'Плитка удалена')
        path=home_path(tile['path'])
        require(path.is_file(),'Сборка недоступна. Исправьте путь в настройках плитки.')
        if action=='open':
            sid=next((sid for sid,s in projects.items() if Path(s['rows'][0]['filename'])==path),None)
            if sid:return dict(existing=sid)
            return dict(project=choose_assembly({'homePath':str(path)}))
        if action=='views':return dict(names=custom_views(path))
        view=tile['view']
        token=(str(path),pathstat(path),view)
        cache=storage/'Home thumbnails'
        cache.mkdir(exist_ok=True)
        thumb=cache/(ident(token)+'.img')
        if thumb.is_file():
            raw=thumb.read_bytes()
        else:
            if token not in home_thumbs:
                if len(home_thumbs)>=64:
                    for done in [k for k,job in home_thumbs.items() if job.done()][:16]:
                        del home_thumbs[done]
                if len(home_thumbs)>=64:return dict(pending=True)
                def extract():
                    raw=home_thumbnail(path,view)
                    if raw and token[1]==pathstat(path):
                        temporary=thumb.with_suffix('.tmp')
                        temporary.write_bytes(raw)
                        temporary.replace(thumb)
                    return raw
                home_thumbs[token]=home_pool.submit(extract)
            job=home_thumbs[token]
            if not job.done():return dict(pending=True)
            raw=job.result()
        mime='image/png' if raw and raw.startswith(b'\\x89PNG') else 'image/jpeg'
        return dict(image=f'data:{mime};base64,'+base64.b64encode(raw).decode() if raw else '')
    selected_id=None
    if action=='save':
        path=home_path(params.get('path'))
        new_key=ident(str(path).casefold())
        require(not key or tile,'Плитка удалена')
        duplicate=next((x for x in tiles if x['id']==new_key),None)
        require(not duplicate or duplicate is tile,'Эта сборка уже есть на домашней странице')
        view=params.get('view','saved')
        require(isinstance(view,str) and len(view)<=240 and (view=='saved' or view in VIEWS35 or view.startswith('user:')),'Неизвестный вид')
        name=params.get('name','').strip()[:250] or path.stem
        updated=dict(id=new_key,path=str(path),name=name,mark=tile['mark'] if tile and key==new_key else '',view=view)
        selected_id=new_key
        if tile:tiles[tiles.index(tile)]=updated
        else:tiles.append(updated)
    elif action=='remove':
        require(tile,'Плитка удалена')
        tiles.remove(tile)
    elif action=='move':
        target=next((item for item in tiles if item['id']==params.get('target')),None)
        require(tile and target,'Плитка удалена')
        index=tiles.index(target)
        tiles.remove(tile)
        tiles.insert(index,tile)
    elif action not in (None,'list'):raise ValueError('Неизвестная команда домашней страницы')
    if action in ('save','remove','move'):save_json(storage/'home-projects.json',tiles)
    return dict(selected=selected_id,items=[{**entry,'available':Path(entry['path']).is_file()} for entry in tiles])

def home_thumbnail(path,view):
    pythoncom.CoInitialize()
    try:
        try:
            application=gencache.EnsureDispatch(GetActiveObject('Kompas.Application.7'))
            side='#'+view
            if view=='saved' or view.startswith('user:'):
                # Only read the orientation list. Geometry is built in a separate temporary drawing.
                documents=application.Documents
                opened_doc=next((doc for doc in (documents.Item(i) for i in range(documents.Count))
                                 if doc and Path(doc.PathName or '.')==path),None)
                doc=opened_doc or documents.Open(str(path),False,True)
                require(doc,'Сборка недоступна')
                try:
                    manager=CastTo(doc,'IKompasDocument3D1').ViewProjectionManager
                    names=[item.Name for item in (manager.ViewProjection(i) for i in range(manager.Count))
                           if item.UserProjectionIndex>=0 and item.Name]
                finally:
                    if opened_doc is None:doc.Close(0)
                side=(names[0] if names else '') if view=='saved' else view[5:]
                if not side:return model_thumb(path)
                require(side in names,'Пользовательский вид недоступен')
            curves=geometry35(path,side,application)
            return render35(curves,False) if curves else model_thumb(path)
        except Exception:
            return model_thumb(path)
    finally:
        pythoncom.CoUninitialize()

home_thumbs={}
home_pool=ThreadPoolExecutor(max_workers=1)


def pick_assembly():
    import webview
    require(native is not None,'Открытие файла доступно в EXE.')
    paths=native.create_file_dialog(webview.OPEN_DIALOG,allow_multiple=False,file_types=('Сборка КОМПАС (*.a3d)',))
    return Path(paths if isinstance(paths,str) else paths[0]) if paths else None

def choose_assembly(params):
    if params.get('pick') or params.get('drop') or params.get('homePath'):
        if params.get('homePath'):
            p=home_path(params['homePath'])
        elif params.get('drop'):
            p=receive_drop(params['drop'])
        else:
            p=pick_assembly()
            if not p:return None
        require(p.is_file() and p.suffix.lower()=='.a3d','Выберите файл сборки.')
        p=p.resolve()
        try:connect()
        except ValueError:
            global app
            app=gencache.EnsureDispatch('Kompas.Application.7')
            app.Visible=True
        with document(p,opened()) as d:result=scan(d,p,True)
    else:
        connect()
        result=scan(app.ActiveDocument,later=True)
    sid=next((k for k,v in projects.items() if Path(v['rows'][0]['filename'])==Path(result['rows'][0]['filename'])),None)
    if sid and sid in params.get('dirty',[]):
        select_tab(sid)
        return projects[sid]
    return attach(result)
def select_tab(sid):
    global snapshot,current
    require(sid in projects,'Вкладка закрыта. Перезагрузите менеджер.')
    current=sid
    snapshot=projects[sid]
def tabs_action(path,params):
    if path=='/tabs' and projects and current in projects and not snapshot.get('_ready43'):
        find_specs(snapshot,False)
        snapshot['_ready43']=True
    if path=='/tabs':return dict(items=list(projects.values()),active=current,native=bool(native))
    if path=='/add':return choose_assembly(params)
    if path=='/select':
        select_tab(params['sid']);save_tabs()
        if not snapshot.get('_ready43'):
            find_specs(snapshot,later=True)
            snapshot['_ready43']=True
        return snapshot
    if path=='/close':
        sid=params['sid']
        require(len(projects)>1 and sid in projects,'Оставьте хотя бы одну вкладку.')
        del projects[sid]
        if current==sid:select_tab(next(iter(projects)))
        save_tabs()
        return dict(active=current)
class Server(HTTPServer):
    # HTTPServer lets a second program listen on the same port in Windows. The window then gets answers from both.
    allow_reuse_address=False
    def server_bind(self):
        import socket
        self.socket.setsockopt(socket.SOL_SOCKET,socket.SO_EXCLUSIVEADDRUSE,1)
        super().server_bind()
def page_version(page):
    found=re.search(r'Версия ([\d.]+)',page)
    return found[1] if found else '?'
def port_owners():
    out=subprocess.run(['netstat','-ano','-p','tcp'],stdout=subprocess.PIPE,creationflags=0x08000000).stdout.decode('ascii','ignore')
    return sorted({int(x.split()[-1]) for x in out.splitlines() if f'{host}:{port} ' in x and '0.0.0.0:0' in x})
def other_copy():
    """Shows the window of the running copy. Returns a message if that copy is not the same program."""
    import urllib.request,win32gui,win32con,win32process
    owners=port_owners();mine=page_version(ui_page())
    try:
        page=urllib.request.urlopen(url,timeout=4).read().decode()
        theirs=page_version(page) if 'Менеджер проекта ОКБСП' in page else ''
    except (OSError,ValueError):theirs=None
    if theirs=='':return f'Порт {port} занят другой программой. Номер процесса · {", ".join(map(str,owners))}'
    windows=[]
    def focus(hwnd,_):
        if win32gui.GetClassName(hwnd).startswith('WindowsForms') and win32gui.IsWindowVisible(hwnd) and win32process.GetWindowThreadProcessId(hwnd)[1] in owners:windows.append(hwnd)
    win32gui.EnumWindows(focus,None)
    for hwnd in windows[:1]:
        win32gui.ShowWindow(hwnd,win32con.SW_RESTORE if win32gui.IsIconic(hwnd) else win32con.SW_SHOW)
        try:win32gui.SetForegroundWindow(hwnd)
        except Exception:pass
    if len(owners)==1 and windows and theirs==mine:return ''
    return f'Уже работает другая копия программы{", версия "+theirs if theirs else ""}.\n\n'+(
        'Закройте её окно' if len(windows)==len(owners) else 'Она работает в фоне без окна. Завершите её в диспетчере задач')+\
        f' и снова запустите версию {mine}.\n\nНомер процесса · {", ".join(map(str,owners))}'
def run():
    global native
    setup_tabs()
    try:server=Server((host,port),Handler)
    except OSError:
        text=other_copy()
        if text:ctypes.windll.user32.MessageBoxW(0,text,'Менеджер проекта',48)
        return
    server.last=time.monotonic()
    def worker():
        import pythoncom
        pythoncom.CoInitialize()
        try:server.serve_forever(poll_interval=.3)
        finally:pythoncom.CoUninitialize()
    th=threading.Thread(target=worker,daemon=True)
    th.start()
    try:
        if frozen or '--desktop' in sys.argv:
            # Follow the scale of the current monitor. Otherwise Windows stretches the window after a monitor change
            # and the mouse no longer matches the picture. pywebview would fix the scale at the start.
            try:ctypes.windll.user32.SetProcessDpiAwarenessContext(ctypes.c_void_p(-4))
            except AttributeError:pass
            import webview
            native=webview.create_window('Менеджер проекта ОКБСП',url,width=1380,height=830,min_size=(1040,620),background_color='#1B1B1B')
            from webview.dom import _dnd_state
            _dnd_state['num_listeners']+=1
            def tint_window():
                hwnd=ctypes.c_void_p(native.native.Handle.ToInt64())
                for attr,color in ((20,1),(34,0x353535),(35,0x202020),(36,0xF5F5F5)):
                    value=ctypes.c_uint(color)
                    ctypes.windll.dwmapi.DwmSetWindowAttribute(hwnd,attr,ctypes.byref(value),4)
            native.events.shown+=tint_window
            def closing():
                if getattr(server,'writing',False):
                    ctypes.windll.user32.MessageBoxW(0,'Дождитесь окончания записи документов.','Менеджер проекта',48)
                    return False
                if archive_job.get('state')=='running':
                    ctypes.windll.user32.MessageBoxW(0,'Создаётся архив проекта. Дождитесь окончания или остановите его через меню вкладки.','Менеджер проекта',48)
                    return False
            native.events.closing+=closing
            webview.start(gui='edgechromium',private_mode=False,storage_path=str(storage/'WebView'))
        else:
            subprocess.Popen([r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe','--app='+url])
            while time.monotonic()-server.last<300:time.sleep(5)
    finally:
        server.shutdown()
        server.server_close()
        th.join()
if __name__=='__main__':
    try:run()
    except Exception as e:
        import traceback
        (storage/'client-error.log').write_text(traceback.format_exc(),encoding='utf8')
        ctypes.windll.user32.MessageBoxW(0,str(e),'Менеджер проекта',16)
