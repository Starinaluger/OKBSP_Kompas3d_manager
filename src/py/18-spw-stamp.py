# The stamp of a specification: read and written in the SPW itself (docs/SPEC-API.md, «Штамп SPW»).
# Checked on copies in КОМПАС-3D v23: the cells stay after the file is opened again, also next to its assembly.
# The rows of the specification are not written here: КОМПАС takes them back from the models.
SPW_STAMP200={'1':'Наименование','2':'Обозначение','25':'Перв. примен.','1500':'Код проекта',
    '110':'Разраб.','111':'Пров.','114':'Н.контр.','115':'Утв.',
    '130':'Дата · Разраб.','131':'Дата · Пров.','134':'Дата · Н.контр.','135':'Дата · Утв.',
    '140':'Изм.','150':'Изм. · Лист','160':'Изм. · № докум.','180':'Изм. · Дата'}

CHANGE_COLS200=('Изм.','изменённые','заменённые','новые','аннулированные','Всего листов','№ докум.','Входящий №','Подпись','Дата')

def stamp_plain200(s):return re.sub(r'\s+','',re.sub(r'@\d+~','*',str(s or '')))

# '160_2': the cell 160 in the stamp of the second sheet. Every sheet has its own line of the changes.
def stamp_key200(k):
    # The registration sheet is the last one, whatever its number is: 0.
    if re.fullmatch(r'10[0-2]\d\d',str(k)) and 10<=int(k)-10000<300:return (str(k),0)
    m=re.fullmatch(r'(140|150|160|180)_([2-9]|[1-9]\d)',str(k))
    return (m[1],int(m[2])) if m else (k,1) if k in SPW_STAMP200 else None
def stamp_title200(k):
    number,sheet=stamp_key200(k)
    if not sheet:return 'Лист регистрации · строка '+str((int(number)-10000)//10)+' · '+CHANGE_COLS200[int(number)%10]
    return SPW_STAMP200[number]+(' · лист '+str(sheet) if sheet>1 else '')

def stamp_sheet200(d,number):return d.LayoutSheets.Item((number or d.LayoutSheets.Count)-1)
def stamp_cells200(d,more=()):
    """The cells of the first sheet and those of the next sheets that are asked for."""
    sheets=d.LayoutSheets;out={}
    for k in [*SPW_STAMP200,*(k for k in more if k not in SPW_STAMP200)]:
        number,sheet=stamp_key200(k)
        require(sheet==1 or sheet<=sheets.Count,'В СП нет листа '+str(sheet)+'. Обновите лист и повторите.')
        out[k]=' '.join(str(stamp_sheet200(d,sheet).Stamp.Text(int(number)).Str or '').split())
    return out

def stamp_patch200(patch,now):
    """The cells to write. The page sends the text it has shown («from»): what was changed in КОМПАС since then stays."""
    require(isinstance(patch,dict) and patch and all(stamp_key200(k) for k in patch),'Нет изменений штампа')
    out={}
    for k,v in patch.items():
        title=stamp_title200(k)
        require(isinstance(v,dict) and isinstance(v.get('to'),str) and isinstance(v.get('from'),str),'Проверьте графу «'+title+'»')
        lines=[' '.join(x.split()) for x in v['to'].replace('\r','').split('\n')]
        to='\n'.join(x for x in lines if x)
        require(len(to)<=250 and not re.search(r'[\x00-\x09\x0b-\x1f]',to) and (k=='1' or '\n' not in to),'Проверьте длину и символы в графе «'+title+'»')
        require(to or k not in ('1','2'),'Графа «'+title+'» не может быть пустой')
        if stamp_plain200(to)==stamp_plain200(now[k]):continue
        require(stamp_plain200(v['from'])==stamp_plain200(now[k]),
                'В SPW уже другое значение графы «'+title+'»: '+(now[k] or 'пусто')+'. Обновите лист и повторите.')
        out[k]=to
    return out

def stamp_form200(spw):
    """The user's own form (.lyt) this SPW was saved with, or ''. КОМПАС itself does not tell when it is not found:
    it takes its standard form and, once the file is saved, forgets the other one."""
    import zipfile
    try:
        with zipfile.ZipFile(spw) as z:raw=z.read('MetaInfo')
    except (OSError,KeyError,zipfile.BadZipFile):return ''
    for shift in (0,1):
        for m in re.finditer(r'[A-Za-z]:\\[^\x00-\x1f"<>|:*?]{1,240}?\.lyt',raw[shift:].decode('utf-16-le','ignore'),re.I):
            if r'\kompas-3d' not in m.group().lower():return m.group()
    return ''

def form_lost200(d,spw):
    """The user's form when the open SPW has fallen back to the standard one: saving it now would lose the link."""
    if r'\kompas-3d' not in str(d.LayoutSheets.Item(0).LayoutLibraryFileName or '').lower():return None
    form=stamp_form200(spw)
    return Path(form) if form else None
def form_place200(form,folder):return folder.parent.parent/form.parent.name/form.name

def form_file200(path):
    """The form of specifications to use: a path from the page or the one in the settings («Шаблоны»), None when not set."""
    path=str(path or prefs_load().get('okbspLook',{}).get('templates200',{}).get('specForm') or '').strip().strip('"')
    if not path:return None
    form=Path(path)
    require(form.is_absolute() and form.suffix.lower()=='.lyt','Бланк — файл .lyt: '+path)
    require(form.is_file(),'Нет файла бланка: '+path)
    return form

def form_apply200(d,form):
    """The form goes into an open SPW. The document must be visible: a hidden one lays its rows out anew (docs/SPEC-API.md).
    Update() answers False here though the form is taken, so the result is read back."""
    x=CastTo(d,'ISpecificationDocument').SpecificationDescriptions.Active
    rows=x.BaseObjects.Count;cells=stamp_cells200(d);style=x.StyleID
    x.LayoutName=str(form);x.StyleID=style;x.Update()
    require(os.path.normcase(str(d.LayoutSheets.Item(0).LayoutLibraryFileName or ''))==os.path.normcase(str(form)),'КОМПАС не принял бланк '+form.name+'. Файл не сохранён.')
    require(x.BaseObjects.Count==rows and stamp_cells200(d)==cells,'С бланком '+form.name+' изменились строки или штамп СП. Файл не сохранён.')

def form_put200(d,spw,own,form):
    """form_apply200 for a document opened hidden by us: it is opened again in a window. Returns the document to go on with."""
    if own:
        d.Close(0)
        d=open_sure200(spw,True,False)
    try:
        require(not d.ReadOnly,'Только чтение: '+spw.name)
        form_apply200(d,form)
    except Exception:
        if own:d.Close(0)
        raise
    return d

# «Шаблоны» in the settings: the paths are kept in look.templates200 on this computer.
TEMPLATES200={'specForm':('Бланк СП','lyt'),'drawForm':('Бланк чертежа','lyt'),'drawing':('Чертёж','cdt;*.cdw'),'asmDrawing':('Сборочный чертёж','cdt;*.cdw'),
    'spec':('Спецификация','spt;*.spw'),'notice':('Извещение','cdw;*.cdt'),'assembly':('Сборка','a3t;*.a3d'),'part':('Деталь','m3t;*.m3d')}
def templates_action200(params):
    action=params.get('action')
    if action in ('pick','folder'):
        import webview
        require(native is not None,'Выбор файла доступен в окне программы.')
        near=str(params.get('near') or '');near=near if near and Path(near).is_dir() else ''
        if action=='pick':
            title,ext=TEMPLATES200[params['kind']]
            chosen=native.create_file_dialog(webview.OPEN_DIALOG,directory=near,allow_multiple=False,file_types=(title+' (*.'+ext+')',))
        else:chosen=native.create_file_dialog(webview.FOLDER_DIALOG,directory=near)
        if not chosen:return {}
        path=chosen if isinstance(chosen,str) else chosen[0]
        return dict(path=str(Path(path))) if action=='pick' else dict(paths=templates_find200(Path(path)))
    paths=params.get('paths') or {}
    require(isinstance(paths,dict),'Проверьте пути')
    found=''
    for key,name in (snapshot.get('files') or {}).items():
        if not str(name).lower().endswith('.spw'):continue
        form=stamp_form200(name)
        if form and Path(form).is_file():found=form;break
    return dict(missing=[k for k,p in paths.items() if k in TEMPLATES200 and p and not Path(str(p)).is_file()],found=found)

def templates_find200(folder):
    """The templates of a folder by their names."""
    rules=(('specForm',r'^graphic\.lyt$'),('asmDrawing',r'сборочн.*\.cdt$'),('drawing',r'черт[её]ж.*\.cdt$'),('spec',r'специф.*\.spt$'),
        ('notice',r'извещ.*\.(cdw|cdt)$'),('assembly',r'сбор.*\.a3t$'),('part',r'детал.*\.m3t$'))
    out={}
    for p in sorted(folder.iterdir()):
        kind=next((k for k,rule in rules if re.search(rule,p.name,re.I)),None) if p.is_file() else None
        if kind:out.setdefault(kind,str(p))
    return out

def spw_stamp200(params):
    files=snapshot.get('files') or {}
    key=str(params.get('spw') or '')
    require(any(key in (r.get('spw') or []) for r in snapshot.get('rows') or []) and key in files,'Спецификация не найдена в таблице. Перечитайте проект.')
    spw=Path(files[key])
    require(spw.suffix.lower()=='.spw' and spw.is_file(),'Нет файла '+spw.name)
    reform=params.get('action')=='form';write=reform or params.get('action')=='write'
    chosen=form_file200(params.get('form')) if write else None
    require(chosen or not reform,'Укажите бланк СП')
    if not write:
        cells=stamp_saved200(spw)
        if cells is not None:return dict(cells=cells)
    try:connect()
    except ValueError:raise ValueError('Запустите КОМПАС-3D: штамп спецификации читается через него.')
    hide=app.HideMessage;app.HideMessage=1;front=app.ActiveDocument
    try:
        docs=opened()
        if not write:
            version=pathstat(spw);live=spw in docs and docs[spw].Changed
            with document(spw,docs) as d:cells=stamp_cells200(d)
            if not live and pathstat(spw)==version:stamp_keep200(spw,cells)
            return dict(cells=cells)
        require(params.get('stamp')==snapshot.get('stamp'),'Проект изменился. Перечитайте проект.')
        folder=project_base(rootfile())
        require(spw.is_relative_to(folder),'Спецификация вне папки проекта')
        require(spw not in docs or not docs[spw].Changed,'Сохраните в КОМПАСе '+spw.name+' · в ней есть несохранённые правки')
        # The keys are checked before КОМПАС opens the file.
        more=[] if reform else list(params.get('patch') or {})
        require(all(stamp_key200(k) for k in more),'Нет изменений штампа')
        own=spw not in docs
        d=app.Documents.Open(str(spw),False,False) if own else docs[spw]
        if not d or os.path.normcase(d.PathName)!=os.path.normcase(str(spw)):raise ValueError(not_open200(spw))
        backup='';hint=''
        try:
            require(not d.ReadOnly,'Только чтение: '+spw.name)
            before={} if reform else stamp_cells200(d,more)
            patch={} if reform else stamp_patch200(params.get('patch'),before)
            if patch or reform:
                form=None if params.get('plain') or reform else form_lost200(d,spw)
                if form and not chosen:
                    raise ValueError('Шаблон СП не найден: '+form.name+'. Если сохранить СП сейчас, она потеряет ваш бланк. Файл не изменён. Положите шаблон сюда и повторите: '+str(form_place200(form,folder)))
                # Saving an SPW can also rewrite its attached assembly and drawings.
                require(spw.resolve()==spw,'Путь СП перенаправлен')
                for p in linked200(d):
                    require(p.resolve()==p and p.is_relative_to(folder),'Связанный документ вне проекта: '+p.name)
                    require(p not in docs or not docs[p].Changed,'Сохраните изменения в связанном документе: '+p.name)
                step=newfolder(storage,'Резервные копии')
                kept=linked_keep200(d,folder,step)
                saved=step/spw.relative_to(folder)
                saved.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(spw,saved);backup=str(saved)
                if reform or form:
                    was,d=d,None
                    d=form_put200(was,spw,own,chosen)
                # Cells of the registration sheet that КОМПАС does not have yet: a КОМПАС of our own types into them (18-spw-typed.py).
                lack=change_cells200(d,[k for k,v in patch.items() if v and not stamp_key200(k)[1]]) if patch else []
                if lack:
                    require(own,'Закройте в КОМПАСе '+spw.name+' и повторите: новые графы листа регистрации пишутся в закрытый файл')
                    if d.Changed:d.Save()
                    was,d=d,None;was.Close(0);was=None
                    try:change_open200(spw,lack)
                    except Exception as error:
                        shutil.copy2(saved,spw)
                        raise ValueError('Новые графы листа регистрации не записаны: '+str(error)+'. Файл возвращён к прежнему виду. Повторите запись.')
                    d=open_sure200(spw,False,False)
                sheet=d.LayoutSheets.Item(0)
                # The form of КОМПАС itself has no place for the code: it is kept in the file but not printed.
                if patch.get('1500') and r'\kompas-3d' in str(sheet.LayoutLibraryFileName or '').lower():
                    hint='В этой СП стандартное оформление КОМПАСа: код проекта записан, но на листе его не видно. Нужен ваш шаблон GRAPHIC.LYT.'
                for number in sorted({stamp_key200(k)[1] for k in patch}):
                    stamp=stamp_sheet200(d,number).Stamp
                    for k,v in patch.items():
                        if stamp_key200(k)[1]!=number:continue
                        cell=stamp.Text(int(stamp_key200(k)[0]))
                        if not number:
                            # A cleared cell of this sheet is empty for good, КОМПАС would not draw a new text in it: a space that
                            # does not break holds the place (docs/SOLUTIONS.md).
                            require(cell.Str,'Графа «'+stamp_title200(k)+'» не подготовлена. Повторите запись.')
                            v=v or '\u00a0'
                        cell.Str=v
                    stamp.Update()
                now=stamp_cells200(d,more)
                require(all(stamp_plain200(now[k])==stamp_plain200(v) for k,v in patch.items()),'КОМПАС не принял штамп. Файл не сохранён.')
                d.Save()
                require(not d.Changed,'Не удалось сохранить '+spw.name)
        finally:
            if own and d is not None:
                d.Close(0)
                if front is not None and app.ActiveDocument is not None:front.Active=True
        with document(spw,opened()) as d:cells=stamp_cells200(d,more)
        require(not reform or os.path.normcase(stamp_form200(spw))==os.path.normcase(str(chosen)),'После сохранения бланк не подтвердился. Резервная копия · '+backup)
        require(all(stamp_plain200(cells[k])==stamp_plain200(v) for k,v in patch.items()),'После сохранения штамп не подтвердился. Резервная копия · '+backup)
        stamp_keep200(spw,{k:cells[k] for k in SPW_STAMP200})
        if backup:
            changed={p for p,v in kept.items() if pathstat(p)!=v}
            changes=[dict(file=spw.name,field=stamp_title200(k),before=before[k],after=cells[k]) for k in patch]
            try:
                record_step('Бланк СП' if reform else 'Штамп СП',folder,step,changed|{spw},{},changes)
            except Exception as error:
                raise ValueError('СП сохранена, история не записана: '+str(error)+'. Резервная копия · '+backup)
            if changed:new_versions200(changed)
        return dict(cells=cells,written=len(patch),backup=backup,hint=hint,step=step.name if backup else '')
    finally:app.HideMessage=hide

# The cells of a file by its version, so that КОМПАС opens each specification once.
def stamp_file200(spw):return SB_SHEETS180/(ident(('stamp200',str(spw).casefold(),pathstat(spw)))+'.json')
def stamp_saved200(spw):
    try:cells=json.loads(stamp_file200(spw).read_text('utf8'))
    except (OSError,ValueError):return None
    return cells if isinstance(cells,dict) and set(cells)==set(SPW_STAMP200) else None
def stamp_keep200(spw,cells):
    try:
        SB_SHEETS180.mkdir(parents=True,exist_ok=True)
        stamp_file200(spw).write_text(json.dumps(cells,ensure_ascii=False),'utf8')
    except OSError:pass
