# Карточка спецификации: подключённые документы SPW и привязка сборочного чертежа (СБ) её сборки.
# Проверено на копии в КОМПАС-3D v23: AttachedDocuments.Add(cdw,True) и IAttachedDocument.Delete()
# сохраняются в SPW и видны после повторного открытия, видимого и невидимого.
SB170=re.compile(r'СБ(\s|$)',re.I)

def same_path170(a,b):return os.path.normcase(str(a))==os.path.normcase(str(b))

def spec_owner170(key):
    files=snapshot.get('files') or {}
    require(key in files,'Спецификация не найдена в таблице. Перечитайте проект.')
    spw=Path(files[key])
    require(spw.suffix.lower()=='.spw' and spw.is_file(),'Нет файла '+spw.name)
    owner=next((r for r in snapshot.get('rows') or [] if key in (r.get('spw') or [])),None)
    require(owner and owner.get('a'),'Не найдена сборка этой спецификации. Перечитайте проект.')
    sb=[Path(files[k]) for k in owner.get('docs') or [] if k in files and SB170.search(Path(files[k]).stem)]
    return spw,owner,sb

def sb_other200(p,owner,rows):
    """The assembly a drawing is of when it is not this one: the drawing of an assembly refers to the models of its parts too.
    Read from the name before «СБ»; '' when it is this assembly or the name does not tell."""
    stem=Path(p).stem;at=SB170.search(stem);head=stem[:at.start()].strip(' -_.').casefold() if at else ''
    def of(r):
        names=(Path(r.get('filename') or '').stem.casefold(),str(r.get('mark') or '').strip().casefold())
        return any(n==head or n.startswith(head) and n[len(head)] in ' -_' for n in names)
    if not head or of(owner):return ''
    r=next((r for r in rows if r.get('a') and r.get('filename') and of(r)),None)
    return Path(r['filename']).stem if r else ''

def attached170(d):
    a=CastTo(d,'ISpecificationDocument').AttachedDocuments
    return a,[Path(str(a.Item(i).Name or '')) for i in range(a.Count)]

CARD_SECTIONS200=(5,10,15,20,25,30,35,40)
def card_read200(d):
    """What the card shows of an open SPW: the rows with the files attached to them, one for equal ones, and the sheets."""
    rows={}
    for r in format_rows200(d,CARD_SECTIONS200):
        # A model kept inside of its assembly has a name like «assembly>part.m3d»: there is no such file.
        docs=[p for p in r['docs'] if p]
        x=rows.setdefault((r['section'],r['pos'],r['mark'],r['name']),dict(section=r['section'],pos=r['pos'],mark=r['mark'],name=r['name'],docs=[]))
        x['docs']+=[p for p in docs if p not in x['docs']]
    sheets=[]
    for i in range(d.LayoutSheets.Count):
        s=d.LayoutSheets.Item(i);f=s.Format
        sheets.append(dict(format='A'+str(int(f.Format))+('x'+str(int(f.FormatMultiplicity)) if int(f.FormatMultiplicity or 1)>1 else ''),form=str(s.LayoutLibraryFileName or '')))
    return dict(rows=list(rows.values()),sheets=sheets)

def card_facts200(spw,docs,live):
    """card_read200 and the attached documents, kept by the version of the file. A file not changed since is not opened at all:
    a large SPW takes КОМПАС ten seconds, and the graph waited for them at every double click."""
    version=pathstat(spw);saved=SB_SHEETS180/(ident(('card201',str(spw).casefold(),version))+'.json')
    if not live:
        try:return json.loads(saved.read_text('utf8'))
        except (OSError,ValueError):pass
    hide=app.HideMessage;app.HideMessage=1
    try:
        with document(spw,docs) as d:out=dict(card_read200(d),attached=[str(p) for p in attached170(d)[1]])
    finally:app.HideMessage=hide
    if not live and pathstat(spw)==version:
        try:SB_SHEETS180.mkdir(parents=True,exist_ok=True);saved.write_text(json.dumps(out,ensure_ascii=False),'utf8')
        except OSError:pass
    return out

def card_pages200(pdf):
    """The kind of every sheet as it is printed: КОМПАС gives the sheet of registration for an ordinary one."""
    import fitz
    with pdfLock,fitz.open(str(pdf)) as doc:texts=[''.join(p.get_text().split()).casefold() for p in doc]
    return ['reg' if 'листрегистрацииизменений' in t else 'spec' if 'обозначение' in t and 'наименование' in t else 'other' for t in texts]

def card_file200(p,spw):
    """A file attached to a row: its place and whether it is there."""
    if '>' in Path(p).name:return dict(name=Path(p).name.split('>',1)[1],path='',exists=True,inner=True)
    q=spw.parent/p
    return dict(name=q.name,path=str(q),exists=q.is_file())

def pdf_older200(pdf,spw):
    """The PDF was written before the last saving of the SPW; a few seconds apart are one and the same release."""
    try:return Path(pdf).stat().st_mtime+5<Path(spw).stat().st_mtime
    except OSError:return False

def card_more200(spw,owner,facts):
    files=snapshot.get('files') or {};key=next((k for k in owner.get('spw') or [] if same_path170(files.get(k,''),spw)),'')
    form=stamp_form200(spw);used=next((s['form'] for s in facts['sheets'] if s['form']),'')
    pdf=files.get((snapshot.get('specPdf') or {}).get(key),'')
    pages=[]
    for p in (pdf,spec_sheet(spw)):
        if p and Path(p).is_file():
            try:pages=card_pages200(p)
            except Exception:pages=[]
            if len(pages)==len(facts['sheets']):break
            pages=[]
    return dict(rows=[dict(r,docs=[card_file200(p,spw) for p in r['docs']]) for r in facts['rows']],
        sheets=[dict(format=s['format'],kind=pages[i] if pages else '') for i,s in enumerate(facts['sheets'])],
        # The user's own form the file was saved with, and the one КОМПАС has really taken.
        form=dict(path=form or used,own=bool(form),found=Path(form or used).is_file() if form or used else False,used=used),
        pdf=dict(path=pdf,exists=Path(pdf).is_file(),old=pdf_older200(pdf,spw)) if pdf else None,path=str(spw))

def spec_card170(params):
    spw,owner,sb=spec_owner170(str(params.get('spw') or ''))
    action=params.get('action') or 'info'
    require(action in ('info','attach','detach'),'Неизвестное действие')
    connect()
    backup=''
    if action!='info':
        require(params.get('stamp')==snapshot.get('stamp'),'Проект изменился. Перечитайте проект.')
        cdw=Path(str(params.get('cdw') or ''))
        require(cdw.suffix.lower()=='.cdw','Укажите чертёж')
        if action=='attach':
            require(any(same_path170(cdw,p) for p in sb),'Привязать можно только сборочный чертёж этой сборки')
            require(cdw.is_file(),'Нет файла '+cdw.name)
        folder=project_base(rootfile())
        require(spw.is_relative_to(folder),'Спецификация вне папки проекта')
        docs=opened()
        require(spw not in docs or not docs[spw].Changed,'Сохраните в КОМПАСе '+spw.name+' · в ней есть несохранённые правки')
        saved=newfolder(storage,'Резервные копии')/spw.relative_to(folder)
        saved.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(spw,saved);backup=str(saved)
        own=spw not in docs
        d=app.Documents.Open(str(spw),False,False) if own else docs[spw]
        if not d or not same_path170(d.PathName,spw):raise ValueError(not_open200(spw))
        try:
            form=form_lost200(d,spw)
            if form:
                chosen=form_file200('')
                require(chosen,'Шаблон СП не найден: при сохранении она потеряла бы ваш бланк. Файл не изменён. Укажите бланк СП: «Настройки» → «Шаблоны»')
                was,d=d,None
                d=form_put200(was,spw,own,chosen)
            a,names=attached170(d)
            found=[i for i,p in enumerate(names) if same_path170(p,cdw)]
            if action=='attach':
                require(not found,'Чертёж уже привязан')
                require(a.Add(str(cdw),True),'КОМПАС не привязал чертёж')
            else:
                require(found,'Чертёж не привязан')
                require(a.Item(found[0]).Delete(),'КОМПАС не отвязал чертёж')
            d.Save()
            require(not d.Changed,'Не удалось сохранить '+spw.name)
        finally:
            if own and d is not None:d.Close(0)
    docs=opened();live=spw in docs and bool(docs[spw].Changed)
    facts=card_facts200(spw,docs,live);names=[Path(p) for p in facts['attached']]
    if action!='info':
        linked=any(same_path170(p,cdw) for p in names)
        require(linked==(action=='attach'),'После сохранения связь не подтвердилась. Резервная копия · '+backup)
    links=[dict(path=str(p),name=p.name,kind=p.suffix.lower().lstrip('.'),exists=p.is_file(),sb=any(same_path170(p,x) for x in sb),other=sb_other200(p,owner,snapshot.get('rows') or []) if p.suffix.lower()=='.cdw' else '') for p in names]
    candidates=[dict(path=str(p),name=p.name,linked=any(same_path170(p,x) for x in names),other=sb_other200(p,owner,snapshot.get('rows') or [])) for p in sb]
    return dict(spw=str(spw),name=spw.name,assembly=dict(mark=owner.get('mark') or '',name=owner.get('name') or '',file=owner.get('filename') or ''),
        cells=spw_stamp200(dict(spw=str(params.get('spw') or '')))['cells'],parent=next((r.get('mark') or '' for r in snapshot.get('rows') or [] if r.get('id')==owner.get('parent')),''),
        links=links,candidates=candidates,backup=backup,live=live,**card_more200(spw,owner,facts))
