# One rule for every writing that renames: all the files or none (the user's request of 2026-12-24, docs/RIPPLE.md).
# apply_changes (11-apply-changes.py) writes the models, then the specifications and the stamps that carry the same text. When one of
# them fails, every file comes back from the copies. A note of the writing stands on the disk until its end: when the program was
# closed or the power went off in between, the page offers to bring the files back (09-unfinished200.js).
PAPERS200='Документы не обновлены: '

def papers200(rows,files,names,noted,typed=()):
    """The drawings and the specifications the writing will open: {path: key}.
    names: {model: {embodiment: {name, mark}}}, noted: the assemblies whose rows change, typed: the keys of the stamps typed by hand."""
    found={}
    for key in [*typed,*paper_keys200(rows,names,noted)]:
        p=Path(files.get(key,''))
        if p.suffix.lower() in ('.cdw','.spw') and p.is_file():found.setdefault(p,key)
    return found

def papers_busy200(papers,folder,active):
    """Why a document cannot be written now: {path: reason}. One outside of the project is never written, that is no obstacle."""
    busy={}
    for p in papers:
        if not p.is_relative_to(folder):continue
        if p in active:
            if active[p].Changed:busy[p]='в нём несохранённые правки в КОМПАСе'
        elif held200(p):busy[p]='он занят другой программой'
        if p not in busy and not os.access(p,os.W_OK):busy[p]='он только для чтения'
    return busy

def unfinished_folder200():return storage/'Незаконченные записи'
def writing_note200(backup,folder,renames):
    """Stands on the disk while the files are being written."""
    unfinished_folder200().mkdir(parents=True,exist_ok=True)
    save_json(unfinished_folder200()/(backup.name+'.json'),dict(pid=os.getpid(),folder=str(folder),date=time.strftime('%d.%m.%Y %H:%M:%S'),renamed={str(p):str(q) for p,q in renames.items()}))
def writing_done200(backup):
    try:(unfinished_folder200()/(backup.name+'.json')).unlink()
    except OSError:pass

def copy_back200(src,p):
    """A file that has just been closed may be held for a moment more."""
    for wait in (0,.3,1,2):
        time.sleep(wait)
        try:
            p.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(src,p)
            if filehash(p)==filehash(src):return True
        except OSError:pass
    return False

def back200(backup,folder,created):
    """Every file of the backup goes back to its place, the files made under new names leave it. Returns the names that failed."""
    bad=[]
    for src in sorted(backup.rglob('*')):
        part=src.relative_to(backup)
        if not src.is_file() or len(part.parts)==1 and (part.name=='changes.json' or re.match(r'[0-9a-f]{32}_',part.name)) or part.parts[0]=='До переименования':continue
        p=folder/part
        if pathstat(p)==pathstat(src):continue
        lap200('возврат файла',p)
        if not copy_back200(src,p):bad.append(p.name)
    for p in created:
        try:
            if p.exists():p.rename(backup/(uuid.uuid4().hex+'_'+p.name))
        except OSError:bad.append(p.name)
    return bad

def process_alive200(pid):
    k=ctypes.WinDLL('kernel32');k.OpenProcess.restype=ctypes.c_void_p
    h=k.OpenProcess(0x1000,False,int(pid or 0))
    if not h:return False
    code=ctypes.c_uint32();k.GetExitCodeProcess(ctypes.c_void_p(h),ctypes.byref(code));k.CloseHandle(ctypes.c_void_p(h))
    return code.value==259

def unfinished200(folder):
    """The writings of this project that were cut off: [{id, date, files}]."""
    found=[]
    if not unfinished_folder200().is_dir():return found
    for note in sorted(unfinished_folder200().glob('*.json')):
        try:x=json.loads(note.read_text('utf8'))
        except (OSError,ValueError):continue
        backup=storage/'Резервные копии'/note.stem
        if x.get('folder')!=str(folder) or not backup.is_dir():continue
        if x.get('pid')!=os.getpid() and process_alive200(x.get('pid')):continue
        changed=[p.name for src in backup.rglob('*') if src.is_file() and src.name!='changes.json' and src.relative_to(backup).parts[0]!='До переименования' for p in [folder/src.relative_to(backup)] if pathstat(p)!=pathstat(src)]
        if not changed:writing_done200(backup);continue
        found.append(dict(id=note.stem,date=x.get('date',''),files=changed))
    return found

def unfinished_back200(name,folder):
    """The files as they were before the writing that was cut off. What stands there now is kept in «Перед восстановлением»."""
    require(any(x['id']==name for x in unfinished200(folder)),'Этой записи уже нет. Обновите проект.')
    backup=storage/'Резервные копии'/name
    x=json.loads((unfinished_folder200()/(name+'.json')).read_text('utf8'))
    made=[Path(q) for q in x.get('renamed',{}).values()]
    places=[folder/src.relative_to(backup) for src in backup.rglob('*') if src.is_file() and src.name!='changes.json' and src.relative_to(backup).parts[0]!='До переименования']+made
    require(all(p.is_relative_to(folder) for p in places),'Недопустимый путь')
    try:busy=[p.name for p in places if p in opened()]
    except Exception:busy=[]
    require(not busy,'Закройте в КОМПАСе: '+', '.join(sorted(set(busy))))
    safety=newfolder(storage,'Перед восстановлением')
    for p in places:
        if p.is_file():
            save=safety/p.relative_to(folder);save.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(p,save)
    bad=back200(backup,folder,made)
    require(not bad,'Не возвращены: '+', '.join(bad)+'. Закройте их и повторите. Резервная копия: '+str(backup))
    writing_done200(backup)
    log200('  прерванная запись '+name+': файлы возвращены')
    return dict(count=len(places))
