
# Встроенный проводник для выбора сборки: папки и файлы A3D начиная с домашней папки, без окна Windows.
BROWSE_DEFAULT=Path.home()/'YandexDisk'/'Alexander_SPb'/'PROJECTS'
def browse_home():
    """The chosen home folder; if it is gone, the default one, then Documents."""
    try:saved=json.loads((storage/'browse-home.json').read_text('utf8')).get('home')
    except (OSError,ValueError,AttributeError):saved=None
    for p in (saved,BROWSE_DEFAULT,Path.home()/'Documents',Path.home()):
        if isinstance(p,(str,Path)) and p and Path(p).is_absolute() and Path(p).is_dir():return Path(p)
    return Path.home()
def browse_drives():
    mask=ctypes.windll.kernel32.GetLogicalDrives()
    return [chr(65+i)+':\\' for i in range(26) if mask>>i&1]
def browse_action(params):
    action=params.get('action')
    value=params.get('path') or ''
    require(isinstance(value,str) and len(value)<=4096,'Неверный путь')
    value=value.strip().strip('"').strip()
    if action=='browseHome':
        path=Path(value)
        require(path.is_absolute() and path.is_dir(),'Папка недоступна · '+value)
        path=path.resolve()
        save_json(storage/'browse-home.json',dict(home=str(path)))
        return dict(home=str(path))
    home=browse_home()
    path=Path(value) if value else home
    require(path.is_absolute(),'Укажите полный путь к папке, например D:\\Проекты')
    if params.get('near'):
        # The dialog opens next to the path already typed, even if it is wrong.
        while not path.exists() and path.parent!=path:path=path.parent
        if not path.exists():path=home
    select=''
    if path.is_file():
        require(path.suffix.lower()=='.a3d','Это не сборка A3D · '+path.name)
        select=str(path.resolve());path=path.parent
    require(path.is_dir(),'Папка недоступна · '+str(path))
    path=path.resolve()
    try:entries=list(os.scandir(path))
    except OSError:raise ValueError('Нет доступа к папке · '+str(path))
    items=[]
    for entry in entries:
        if hidden_item(entry):continue
        try:
            is_dir=entry.is_dir()
            if not is_dir and not entry.name.lower().endswith('.a3d'):continue
            info=entry.stat()
            items.append(dict(name=entry.name,path=str(Path(entry.path)),dir=is_dir,ext='' if is_dir else '.a3d',size=0 if is_dir else info.st_size,time=int(info.st_mtime*1000)))
        except OSError:pass
        if len(items)>=5000:break
    # Numbers in names are compared as numbers, as in Windows Explorer: 1_… before 10_….
    items.sort(key=lambda x:(not x['dir'],[(0,int(t),'') if t.isdecimal() else (1,0,t) for t in re.split(r'(\d+)',x['name'].casefold())]))
    return dict(path=str(path),parent='' if path.parent==path else str(path.parent),home=str(home),default=str(BROWSE_DEFAULT),drives=browse_drives(),items=items,select=select)
