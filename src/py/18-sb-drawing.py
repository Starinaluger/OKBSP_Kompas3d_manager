
# Интерактивный чертёж: лист сборочного чертежа (СБ) сборки картинкой и номера её позиционных выносок
# с местом на листе. Только чтение: чертёж открывается невидимо, PDF пишется в кэш программы.
# Опыт и формулы: docs/SPEC-API.md, раздел «Интерактивный чертёж».
SB_SHEETS180=storage/'Листы СБ'
sb_cache180={}

def sb_files180(r):
    files=snapshot.get('files') or {}
    found=[Path(files[k]) for k in r.get('docs') or [] if k in files and Path(files[k]).suffix.lower()=='.cdw' and SB170.search(Path(files[k]).stem)]
    # The docs of a component also hold the drawings of the assemblies above it: its own СБ goes first.
    own=(Path(str(r.get('filename') or '')).stem.split() or [''])[0].casefold()
    return sorted(found,key=lambda f:not(own and f.stem.casefold().startswith(own)))

def sb_leaders180(d):
    """Position leaders of every view: numbers and the start of the shelf in millimetres of the sheet (origin bottom left)."""
    out=[];complete=True
    views=CastTo(d,'IKompasDocument2D').ViewsAndLayersManager.Views
    for i in range(views.Count):
        try:
            v=views.View(i);ls=CastTo(v,'ISymbols2DContainer').Leaders
            a=math.radians(v.Angle or 0);s=v.Scale or 1
            for j in range(ls.Count):
                l=ls.Item(j)
                if l.DrawingObjectType!=21:continue
                b=CastTo(l,'IBranchs')
                x=v.X+s*(b.X0*math.cos(a)-b.Y0*math.sin(a))
                y=v.Y+s*(b.X0*math.sin(a)+b.Y0*math.cos(a))
                lines=CastTo(l,'IPositionLeader').Positions
                for n in range(lines.Count):
                    text=str(lines.TextLine(n).Str or '').strip()
                    refs=re.findall(r'\^\(#\d+~([^)]*)\)',text)
                    numbers=[(p.strip(),True) for p in refs] if refs else [(p,False) for p in re.split(r'[\s,;]+',text) if p]
                    for k,(pos,linked) in enumerate(numbers):
                        out.append(dict(pos=pos,linked=linked,view=str(v.Name),lead=str(i)+':'+str(j),x=round(x,2),y=round(y,2),line=n,order=k))
        except Exception:complete=False
    return out,complete

def sb_place180(leaders,page):
    """The number of each leader on the PDF page: the word with the same number nearest to the shelf (within 25 mm)."""
    k=72/25.4;H=page.rect.height/k
    words=[w for w in page.get_text('words') if re.fullmatch(r'\d{1,3}[a-zа-я]?',w[4],re.I)]
    used=set()
    for l in sorted(leaders,key=lambda l:(l['pos'],l['view'])):
        top=H-l['y']
        best=None
        for i,w in enumerate(words):
            if i in used or w[4]!=l['pos']:continue
            cx=(w[0]+w[2])/2/k;cy=(w[1]+w[3])/2/k
            dist=math.hypot(cx-l['x'],cy-top)
            if dist<=25 and (best is None or dist<best[0]):best=(dist,i,w)
        if best:
            used.add(best[1]);w=best[2]
            l['box']=[round(w[0]/k,2),round(w[1]/k,2),round(w[2]/k,2),round(w[3]/k,2)]
        l['top']=round(top,2)

def sb_pages200(leaders,doc):
    """Spreads the leaders over the sheets: КОМПАС lays the sheets of a drawing side by side from left to right, each one
    from the same bottom line (docs/SPEC-API.md, «Листы чертежа»). x becomes the place on its own sheet."""
    k=72/25.4;left=0
    for n,page in enumerate(doc):
        right=left+page.rect.width/k;last=n==doc.page_count-1
        mine=[l for l in leaders if 'page' not in l and (l['x']<right or last)]
        for l in mine:l['page']=n;l['x']=round(l['x']-left,2)
        sb_place180(mine,page);left=right

def sb_drawing180(params):
    uid=str(params.get('uid') or '')
    r=next((x for x in snapshot.get('rows') or [] if str(x.get('uid'))==uid),None)
    require(r and r.get('a'),'Сборка не найдена в таблице. Перечитайте проект.')
    found=sb_files180(r)
    require(found,'У сборки нет сборочного чертежа: CDW с «СБ» в имени.')
    want=str(params.get('cdw') or '')
    p=next((f for f in found if want and same_path170(f,want)),found[0])
    require(p.is_file(),'Нет файла '+p.name)
    version=pathstat(p)
    # Models newer than the drawing: the rebuilt sheet, once the user has asked for it (rebuilt_sheet200).
    late=late_models200(p);fresh=SB_SHEETS180/(ident((str(p).casefold(),version,late))+'.pdf') if late else None
    renewed=bool(late) and fresh.is_file() and fresh.with_suffix('.json').is_file()
    if late and not renewed and params.get('fresh') is True:
        leaders,complete=rebuilt_sheet200(p,fresh,sb_leaders180)
        fresh.with_suffix('.json').write_text(json.dumps([leaders,complete],ensure_ascii=False),'utf8');renewed=True
    old='' if not late else 'fresh' if renewed else 'late'
    key=(str(p).casefold(),version,late if renewed else '')
    if key in sb_cache180:return dict(sb_cache180[key],late=old,choices=[str(f) for f in found])
    try:connect()
    except ValueError:raise ValueError('Запустите КОМПАС-3D: чертёж читается через него.')
    docs=opened()
    active=docs.get(p)
    require(not(active and active.Changed),'Чертёж открыт в КОМПАСе с несохранёнными правками. Сохраните его.')
    SB_SHEETS180.mkdir(parents=True,exist_ok=True)
    pdf=fresh if renewed else SB_SHEETS180/(ident(key[:2])+'.pdf')
    if not pdf.is_file():
        temp=pdf.with_name(uuid.uuid4().hex+'.pdf')
        try:
            app.Converter(r'C:\Program Files\ASCON\KOMPAS-3D v23\Bin\Pdf2d.dll').Convert(str(p),str(temp),0,False)
            require(temp.is_file(),'КОМПАС не подготовил лист чертежа')
            require(pathstat(p)==version,'Чертёж изменился во время чтения')
            temp.replace(pdf)
        finally:temp.unlink(missing_ok=True)
        for past in sorted(SB_SHEETS180.glob('*.pdf'),key=lambda f:f.stat().st_mtime_ns,reverse=True)[60:]:
            try:past.unlink();past.with_suffix('.json').unlink(missing_ok=True)
            except OSError:pass
    if renewed:leaders,complete=json.loads(fresh.with_suffix('.json').read_text('utf8'))
    else:
        hide=app.HideMessage;app.HideMessage=1
        try:
            with document(p,docs) as d:leaders,complete=sb_leaders180(d)
        finally:app.HideMessage=hide
    import fitz,base64
    with pdfLock,fitz.open(str(pdf)) as doc:
        k=72/25.4;sheets=[]
        sb_pages200(leaders,doc)
        for page in doc:
            pic=page.get_pixmap(matrix=fitz.Matrix(2.4,2.4),alpha=False)
            sheets.append(dict(width=round(page.rect.width/k,2),height=round(page.rect.height/k,2),
                image='data:image/png;base64,'+base64.b64encode(pic.tobytes('png')).decode()))
        result=dict(file=str(p),name=p.name,version=version,sheets=sheets,leaders=leaders,complete=complete)
    sb_cache180.clear();sb_cache180[key]=result
    return dict(result,late=old,choices=[str(f) for f in found])
