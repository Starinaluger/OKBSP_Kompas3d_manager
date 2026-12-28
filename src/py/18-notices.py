# Notices of change («извещения»): the file is found by the number written in «№ докум.» (the user's request of 2026-12-23).
# The future module (a journal, issuing) starts from here: notices_action200 is the only way in, notices_read200 / notices_write200
# the only place of the data: %LOCALAPPDATA%\OKBSP\ProjectManager\notices-<project>.json, {key: {number, path, date, docs}}.
# path is only what the user attached by hand; date is the date of the file found last; docs are the documents that name the notice.
NOTICE_EXT200={'.cdw':0,'.docx':1,'.doc':1,'.pdf':2}
notice_files200={}   # the files the page has been told of: only these are opened
NOTICE_LATIN200=str.maketrans('abcehkmoptxy','авсенкмортху')

def notice_key200(number):
    """«АШСД34-2026-1/11» and «АШСД.34-2026-1» are one notice: no dots, spaces, case and «/11» at the end.
    «1/11» is «notice 1 of 11» (confirmed by the user, 2026-12-23)."""
    # «АШСД.34-2026 7/11» is written for «АШСД.34-2026-7/11»: without the hyphen 7 would join the year.
    s=re.sub(r'(20\d\d)\s+(?=\d)',r'\1-',str(number or ''))
    s=re.sub(r'[\s.]+','',s).casefold().translate(NOTICE_LATIN200)
    s=re.sub(r'[‐-―−_]','-',s)
    return re.sub(r'(?<=\d)[/\\]\d+$','',s)

def notice_match200(number):
    """A test of a file name. The number is compared whole: 1 is neither 10 nor 11."""
    key=notice_key200(number);total=re.search(r'[/\\](\d+)\s*$',str(number or ''))
    body=r'[\s.]*'.join('[-_]' if c in '-/\\' else re.escape(c) for c in key)
    test=re.compile(r'^(?:извещение\s*|ии\s+)?(?:№\s*)?'+body+(r'(?:[-_]'+total[1]+')?' if total else '')+r'(?=$|[\s(,])')
    def match(stem):
        name=re.sub(r'[‐-―−]','-',stem.casefold().translate(NOTICE_LATIN200))
        return bool(test.match(re.sub(r'[_ -]\d{8}[_-]\d{6}$','',name).strip()))
    return match

def notice_old200(parts,stem):
    """Copies that were sent somewhere or put aside: never the notice itself."""
    return any(re.fullmatch(r'old|backup|trash|history|резервные копии',p,re.I) or re.search(r'(^|[^a-z])in[\s_-]*out($|[^a-z])',p,re.I) for p in parts) \
        or bool(re.search(r'[_ -]\d{8}[_-]\d{6}$',stem))

def notice_place200(parts,home):
    """0: the folder of the notices, 1: the folder of the assembly, 2: PDF, 3: anywhere else in the project."""
    if any(re.search(r'извещени|^(\d+\s*)?ии$|notices',p,re.I) for p in parts):return 0
    return 1 if home else 2 if any(p.casefold()=='pdf' for p in parts) else 3

def notice_file200(p,base):
    p=Path(p);key=ident(str(p).casefold());info=p.stat()
    notice_files200[key]=p
    old=re.search(r'[_ -](\d{4})(\d\d)(\d\d)[_-](\d\d)(\d\d)\d\d$',p.stem)
    folder=p.parent
    # A folder of a sent parcel says its day («2026.03.20 От …»): the time of the file is often the time of the download.
    sent=next((m for x in reversed(folder.parts) for m in [re.match(r'(20\d\d)[.-](0[1-9]|1[0-2])[.-](0[1-9]|[12]\d|3[01])(?!\d)',x)] if m),None)
    when='%s-%s-%s %s:%s'%old.groups() if old else '%s-%s-%s'%sent.groups() if sent else time.strftime('%Y-%m-%d %H:%M',time.localtime(info.st_mtime))
    return dict(key=key,name=p.name,ext=p.suffix.lower(),folder=str(folder.relative_to(base)) if folder!=base and folder.is_relative_to(base) else '' if folder==base else str(folder),date=when)

def notice_zip200(path,match):
    import zipfile
    try:
        with zipfile.ZipFile(path) as z:names=z.infolist()
    except (OSError,zipfile.BadZipFile,ValueError,NotImplementedError):return False
    for i in names:
        name=i.filename
        # Windows packs Russian names in cp866 without saying so.
        if not i.flag_bits&0x800:
            try:name=name.encode('cp437').decode('cp866')
            except UnicodeError:pass
        p=Path(name)
        if p.suffix.lower() in NOTICE_EXT200 and match(p.stem):return True
    return False

def notice_find200(number,attached=''):
    root=rootfile();base=project_base(root);match=notice_match200(number)
    now=[];history=[];zips=[]
    for entry in files_scan(base):
        p=Path(entry.path);ext=p.suffix.lower()
        try:
            if entry.is_dir():continue
            if ext=='.zip':
                if notice_zip200(p,match):zips.append(p)
                continue
            if ext not in NOTICE_EXT200 or not match(p.stem):continue
            parts=p.relative_to(base).parts[:-1]
            if notice_old200(parts,p.stem):history.append(p)
            else:
                # The folder of the notices holds the right file, whatever the dates say (the user's answer of 2026-12-23).
                place=notice_place200(parts,p.parent==root.parent)
                now.append((place>0,NOTICE_EXT200[ext],place,-entry.stat().st_mtime,str(p)))
        except OSError:continue
    now=[Path(x[4]) for x in sorted(now)]
    lost=''
    if attached:
        own=Path(attached)
        if own.is_file():now=[own]+[p for p in now if p!=own]
        else:lost=attached
    main=now[0] if now else None
    pdf=next((p for p in now[1:] if p.suffix.lower()=='.pdf'),None) if main and main.suffix.lower()!='.pdf' else None
    look=lambda p:notice_file200(p,base)
    def copy(p):
        # The date alone does not tell which of two files is right: the page says when they are not the same.
        try:same=p.stat().st_size==main.stat().st_size and filehash(p)==filehash(main)
        except OSError:same=False
        return dict(look(p),same=same)
    return dict(main=main and look(main),pdf=pdf and look(pdf),copies=[copy(p) for p in now[1:] if p!=pdf],
        history=sorted((look(p) for p in history),key=lambda x:x['date'],reverse=True),
        zips=[str(p.relative_to(base)) for p in zips],lost=lost,attached=bool(attached and not lost),base=str(base))

def notice_preview200(params):
    """The sheets of a notice for the other half («Просмотр»). They are shown as the documents of «Документация» are: the answer names the
    key of /preview/…/spdoc-<key>. A PDF not older than the CDW is taken as it is, КОМПАС is needed only without one. Nothing is written."""
    p=notice_files200.get(params.get('key'));pdf=notice_files200.get(params.get('pdf'))
    require(p is not None and p.is_file(),'Файл извещения не найден. Щёлкните номер ещё раз.')
    ext=p.suffix.lower()
    if not (pdf and pdf.suffix.lower()=='.pdf' and pdf.is_file()):pdf=None
    def sheets(f,**more):
        key=ident(str(f).casefold());spec_doc_keys200[snapshot['project'],key]=f
        return dict(spec_documents200(dict(action='preview',key=key)),doc=key,**more)
    if ext=='.pdf':return sheets(p)
    if pdf and pdf.stat().st_mtime_ns>=p.stat().st_mtime_ns:return sheets(pdf,note='Показан PDF · '+pdf.name)
    if ext=='.docx':return peek_docx(p)
    old='PDF старее извещения · '
    if ext!='.doc':
        try:got=sheets(p)
        except Exception as e:
            if not pdf:raise
            old+=str(e)+' · '
        else:
            if not got.get('thumbnail') or not pdf:return got
    require(pdf,'Старый формат DOC здесь не показать. Откройте файл в Word.')
    return sheets(pdf,note=old+pdf.name)

def notices_path200():return storage/('notices-'+snapshot['project']+'.json')
def notices_read200():
    try:saved=json.loads(notices_path200().read_text('utf8'))
    except (OSError,ValueError):return {}
    return saved if isinstance(saved,dict) else {}
def notices_write200(items):save_json(notices_path200(),items)

def notice_gallery200():
    base=project_base(rootfile());pairs={}
    for entry in files_scan(base):
        p=Path(entry.path);ext=p.suffix.lower()
        if ext not in ('.pdf','.cdw'):continue
        parts=p.relative_to(base).parts[:-1]
        if notice_old200(parts,p.stem):continue
        if not (notice_place200(parts,False)==0 or re.search(r'извещени|^[А-ЯЁA-Z]{2,8}[. ]?\d+-20\d\d-\d+',p.stem,re.I)):continue
        try:pairs.setdefault(str(p.with_suffix('')).casefold(),{})[ext]=notice_file200(p,base)
        except OSError:continue
    return dict(items=[dict(main=v.get('.cdw') or v.get('.pdf'),pdf=v.get('.pdf')) for v in pairs.values() if v],
                groups=notice_groups_view200(notice_groups_read200()))

def notices_action200(params):
    action=params.get('action')
    if action=='sheet-fields':return notice_sheet_fields200(params)
    if action=='gallery':return notice_gallery200()
    if action in ('issue','sheet'):return notice_issue200(params)
    if action=='draft-save':return notice_draft200(params)
    if action in ('draft-preview','draft-pdf'):return notice_proof200(params)
    if action=='draft-files':return notice_catalog200()
    if action=='journal':return notice_journal200()
    if action=='archive':return archive_view200()
    if action=='archive-save':return archive_save200(params)
    if action in ('groups','group-new','group-save','izm'):return notice_groups_action200(params)
    if action=='preview':return notice_preview200(params)
    if action=='open':
        p=notice_files200.get(params.get('key'))
        require(p is not None and p.is_file() and p.suffix.lower() in (*NOTICE_EXT200,'.spw'),'Файл извещения не найден. Щёлкните номер ещё раз.')
        if p.suffix.lower() in ('.cdw','.spw'):
            doc=open_for_edit(p);return dict(message=('КОМПАС открыл файл только для чтения · ' if doc.ReadOnly else 'Открыто в КОМПАСе · ')+p.name)
        os.startfile(str(p));return dict(message='Открыто · '+p.name)
    number=' '.join(str(params.get('number') or '').split());key=notice_key200(number)
    require(1<len(key)<=150 and re.search(r'\d',key),'В графе нет номера извещения')
    items=notices_read200();item=items.get(key) or dict(number=number,path='',date='',docs=[]);before=json.dumps(item)
    if action=='attach':
        require(native is not None,'Выбор файла доступен в окне менеджера')
        import webview
        base=project_base(rootfile())
        near=next((d for d in (rootfile().parent/'Извещения',base/'Извещения') if d.is_dir()),rootfile().parent)
        chosen=native.create_file_dialog(webview.OPEN_DIALOG,directory=str(near),allow_multiple=False,file_types=('Извещение (*.cdw;*.docx;*.doc;*.pdf)',))
        if not chosen:return dict(cancel=True)
        p=Path(chosen[0]).resolve()
        require(p.is_file() and p.suffix.lower() in NOTICE_EXT200,'Выберите CDW, DOCX или PDF')
        item['path']=str(p)
    elif action=='detach':item['path']=''
    else:require(action=='find','Неизвестная команда')
    result=notice_find200(number,item['path'])
    if result['main']:item['date']=result['main']['date'][:10]
    doc=snapshot['files'].get(params.get('doc'))
    if doc and doc not in item['docs']:item['docs'].append(doc)
    if json.dumps(item)!=before:items[key]=item;notices_write200(items)
    return dict(result,number=number,id=key)
