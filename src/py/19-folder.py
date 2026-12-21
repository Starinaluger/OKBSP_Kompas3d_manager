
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
    return chosen or project_auto(root,levels)
def project_auto(root,levels=None):
    """The folder of the project when none is chosen: the folder above «РКД», else the folder of the assembly."""
    levels=levels or folder_levels(root)
    # «01 РКД» is usually one of the folders of the project.
    common={Path.home()/n for n in ('Desktop','Documents','Downloads','OneDrive','YandexDisk')}
    if len(levels)>1 and re.search(r'(^|[^а-яё])р?кд([^а-яё]|$)',root.parent.name,re.I) and levels[1] not in common:return levels[1]
    # A sibling folder of the project, for example «01 РКД», widens the project to their common folder.
    if len(levels)>1 and levels[1] not in common:
        try:siblings=[e.name for e in levels[1].iterdir() if e.is_dir()]
        except OSError:siblings=[]
        if any(re.search(r'(^|[^а-яё])р?кд([^а-яё]|$)',name,re.I) for name in siblings):return levels[1]
    return root.parent
def view_levels(root):
    """The folders above the assembly that «Папка проекта» may show: up to the folder of the user, not including it."""
    wide={Path.home(),*Path.home().parents}
    found=[]
    for d in (root.parent,*root.parent.parents):
        if d==d.parent or d in wide or len(found)>=8:break
        found.append(d)
    return found or [root.parent]
def free_levels():
    """«Проводник» without a project: the home folder (browse_home, 26-browse.py) and the folders above it up to the disk."""
    home=browse_home()
    return [home,*home.parents]
def files_folder(params,root=None):
    """The folder shown in «Папка проекта»: the folder of the project or, after «Вверх», one of the folders above it.
    With free the home folder takes the place of the folder of the project."""
    view=params.get('view') if isinstance(params,dict) else None
    if isinstance(params,dict) and params.get('free'):
        if not view:return browse_home()
        chosen=next((d for d in free_levels() if str(d)==view),None)
        require(chosen and chosen.is_dir(),'Папка недоступна · '+str(view))
        return chosen
    root=root or rootfile()
    if not view:return project_base(root)
    chosen=next((d for d in view_levels(root) if str(d)==view),None)
    require(chosen and chosen.is_dir(),'Папка недоступна · '+str(view))
    return chosen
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
def files_usage(state=None):
    """Files known to the project: path -> (what it is, uid of the model)."""
    known={}
    if state is None:state=snapshot
    for r in state['rows']:
        if r['file']:known.setdefault(r['filename'].casefold(),('Сборка' if r['a'] else 'Модель в составе',r['uid']))
        for field,title in (('docs','Чертёж'),('spw','Спецификация'),('pdf','PDF чертежа')):
            for k in r.get(field,()):
                if k in state['files']:known.setdefault(state['files'][k].casefold(),(title+' · '+r['name'],''))
    return known
def file_item(entry,folder,known):
    info=entry.stat();path=str(entry.path);is_dir=entry.is_dir()
    used=known.get(path.casefold(),('',''))
    return dict(name=entry.name,path=str(Path(path).relative_to(folder)),dir=is_dir,size=0 if is_dir else info.st_size,time=int(info.st_mtime*1000),ext='' if is_dir else Path(path).suffix.lower(),used=used[0],uid=used[1],key=ident(path.casefold()),version=str(info.st_mtime_ns)+':'+str(info.st_size))
def files_scan(top,depth=40,skip=frozenset()):
    """skip: full paths of folders, casefolded, whose own files the search leaves out.
    A folder inside a skipped one is searched unless it is ticked too: the dialog ticks them together."""
    stack=[(top,0)]
    while stack:
        directory,level=stack.pop()
        try:entries=sorted(os.scandir(directory),key=lambda e:e.name.casefold())
        except OSError:continue
        quiet=bool(skip) and str(directory).casefold() in skip
        for entry in entries:
            if hidden_item(entry) or entry.is_symlink():continue
            if not quiet and not (skip and entry.path.casefold() in skip):yield entry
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
