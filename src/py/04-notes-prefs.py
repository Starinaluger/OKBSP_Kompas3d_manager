

def pin_window(params):
    window=class_window200.get('window') if params.get('window')=='class' else mini_window200 if params.get('small') else native
    if window is not None:
        if params.get('toggle'):window.on_top=not window.on_top
        return dict(pinned=window.on_top)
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
# One file per leader in the project, independent of the viewer's settings and of CAD.
def solid_note_data2(p):
    import math
    def vector(key,n,lo,hi,integer=False):
        a=p.get(key)
        require(isinstance(a,list) and len(a)==n and all(
            type(x) in (float,int) and (not integer or type(x) is int) and lo<=x<=hi and math.isfinite(x)
            for x in a),'Проверьте координаты пометки')
        return a
    text=p.get('text')
    require(isinstance(text,str) and 0<len(text.strip())<=300,'Введите текст пометки до 300 знаков')
    color=p.get('color','#e12d3b')
    require(isinstance(color,str) and re.fullmatch('#[0-9a-fA-F]{6}',color),'Неверный цвет пометки')
    group=p.get('group')
    require(type(group) is int and 0<=group<10000000,'Неверное вхождение')
    scale=p.get('scale')
    require(type(scale) in (int,float) and 0<scale<1e12,'Неверный масштаб')
    item=dict(group=group,at=vector('at',3,-32769,32769),tri=vector('tri',12,-32768,2**32,True),
              origin=vector('origin',3,-1e15,1e15),scale=scale,text=text.strip(),color=color)
    if p.get('label') is not None:item['label']=vector('label',2,0,1)
    return item

def solid_notes2(params):
    sid=params['project']
    folder=project_folder(sid).resolve()
    state=projects[sid]
    key=params.get('file')
    row=next((r for r in state['rows'] if r.get('uid')==params.get('uid') and r.get('file')==key),None)
    require(row and key and key in state['files'],'Заново выберите модель в проекте')
    model=Path(state['files'][key])
    require(model.suffix.lower() in ('.m3d','.a3d'),'Ожидается модель КОМПАСа')
    # Independent of the local drive letter / sync root. External library parts stay scoped to this project.
    try:name=model.relative_to(folder).as_posix()
    except ValueError:name='@external/'+model.parent.name+'/'+model.name
    prefix=ident([name.casefold(),row.get('emb') or 0])+'-'
    root=folder/'Пометки 3D'
    require(root.resolve()==root,'Папка пометок перенаправлена')
    def read(path):
        require(path.resolve()==path and path.stat().st_size<=16384,'Проверьте файл пометки '+path.name)
        p=json.loads(path.read_text(encoding='utf-8-sig'))
        require(isinstance(p,dict) and isinstance(p.get('rev'),str),'Неверный формат пометки')
        return dict(solid_note_data2(p),id=path.stem[len(prefix):],rev=p['rev'])
    action=params.get('action','list')
    if action=='list':
        items=[];bad=0
        for path in sorted(root.glob(prefix+'*.json')):
            try:
                require(re.fullmatch('[a-f0-9]{32}',path.stem[len(prefix):]),'Проверьте имя файла')
                items.append(read(path))
            except FileNotFoundError:continue
            except (OSError,ValueError,TypeError):bad+=1
        return dict(items=items,bad=bad)
    require(action in ('save','delete'),'Неизвестное действие с пометкой')
    uid=params.get('id')
    require(uid is None and action=='save' or isinstance(uid,str) and re.fullmatch('[a-f0-9]{32}',uid),'Неверный ключ пометки')
    item=solid_note_data2(params) if action=='save' else None
    target=root/(prefix+(uid or uuid.uuid4().hex)+'.json')
    root.mkdir(exist_ok=True)
    require(root.resolve()==root and target.resolve()==target,'Недопустимый путь пометки')
    # Windows deletes the short-lived exclusive lock even after a process crash.
    try:lock=os.open(str(target.with_suffix('.lock')),os.O_CREAT|os.O_EXCL|os.O_WRONLY|os.O_TEMPORARY)
    except FileExistsError:raise ValueError('Пометку сейчас меняют. Повторите через секунду.')
    try:
        if uid and (not target.exists() or read(target)['rev']!=params.get('rev')):
            return dict(conflict=True)
        if action=='delete':
            target.unlink()
            return dict(deleted=True)
        item['rev']=uuid.uuid4().hex
        tmp=root/(item['rev']+'.tmp')
        try:
            with tmp.open('x',encoding='utf8') as f:json.dump(item,f,ensure_ascii=False)
            if uid:tmp.replace(target)
            else:tmp.rename(target)
        finally:
            if tmp.exists():tmp.unlink()
        return dict(item=dict(item,id=target.stem[len(prefix):]))
    finally:os.close(lock)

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
# The classifier alone looks as the manager does; it only reads the settings.
if solo200:prefsFile=main200/'settings45.json';prefsBackup=main200/'settings.json';prefsCopies=main200/'Копии настроек'
def factory_prefs132():
    try:
        result=json.loads((assets/'Настройки.json').read_text(encoding='utf-8-sig'))
        return result if isinstance(result,dict) else {}
    except (OSError,ValueError):return {}

# Switches the page turns by taking the key away: for a user with settings of his own a missing key is his choice.
switches200=('split200','spacesOff200','stripDark200','stripCdw200','stripOne200','halfRow200')
def prefs_load():
    # Damaged user settings are skipped. Factory settings fill in fields added in new versions.
    factory=factory_prefs132()
    try:copies=sorted(prefsCopies.glob('*.json'),reverse=True)
    except OSError:copies=[]
    for path in (prefsFile,prefsBackup,*copies):
        try:
            result=json.loads(path.read_text(encoding='utf-8-sig'))
            if isinstance(result,dict) and result:
                if path!=prefsFile:
                    try:prefs_save(result)
                    except OSError:pass
                merged=dict(factory)
                for key,value in result.items():
                    if isinstance(value,dict):merged[key]={**{k:v for k,v in factory.get(key,{}).items() if key!='okbspLook' or k not in switches200},**value}
                return merged
        except (OSError,ValueError):pass
    return factory
def prefs_save(params):
    if solo200:return {}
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
    update_index_examples122(result['okbspLook'].get('indexExamples122'))
    return {}
