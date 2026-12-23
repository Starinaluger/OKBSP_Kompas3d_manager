




# Sharp sheets of the specifications. KOMPAS writes a PDF into the cache of the program, the project is not touched.
def spec_sheet(p):return storage/'Листы спецификаций'/(ident((str(p).casefold(),pathstat(p)))+'.pdf')
def drawing_sheet132(p):
    return storage/'Листы чертежей'/(ident((str(p).casefold(),pathstat(p)))+'.pdf')

def spec_preview(params):
    key=params.get('key')
    field='docs' if params.get('drawing') is True else 'spw'
    suffix='.cdw' if field=='docs' else '.spw'
    require(any(key in r.get(field,[]) for r in snapshot['rows']),'Обновите список документов.')
    p=Path(snapshot['files'].get(key,''))
    require(p.suffix.lower()==suffix and p.is_file(),'Документ не найден')
    pdf=Path(snapshot['files'].get(params.get('pdf'),''))
    if pdf.suffix.lower()=='.pdf' and pdf.is_file() and pdf.stat().st_mtime_ns>=p.stat().st_mtime_ns:
        return dict(state='current')
    # «PDF» in «Просмотр» only asks whether the PDF is older than its file; KOMPAS is not needed for it.
    if params.get('check') is True:return dict(state='stale')
    sheet=drawing_sheet132(p) if field=='docs' else spec_sheet(p)
    state=prepare_spec_sheet200(p,sheet)
    if state!='ready':return dict(state=state)
    formats=pdf_formats(sheet)
    require(formats or field=='spw','Не удалось прочитать листы предпросмотра')
    result=dict(state='ready',formats=formats or 'А4',version=pathstat(sheet))
    if params.get('beyond') is True:
        # The window of the drawing says what lies beyond the sheets: how many things on each page.
        import fitz
        with pdfLock,fitz.open(str(sheet)) as doc:result['beyond']=[len(off_page200(page)) for page in doc]
    return result

def prepare_spec_sheet200(p,sheet):
    version=pathstat(p)
    if not sheet.is_file():
        # A preview never starts KOMPAS or saves edits to the source document.
        try:connect()
        except ValueError:return 'off'
        active=opened().get(p)
        if active and active.Changed:return 'dirty'
        sheet.parent.mkdir(exist_ok=True)
        temp=sheet.with_name(uuid.uuid4().hex+'.pdf')
        try:
            app.Converter(r'C:\Program Files\ASCON\KOMPAS-3D v23\Bin\Pdf2d.dll').Convert(str(p),str(temp),0,False)
            require(temp.is_file(),'КОМПАС не подготовил лист')
            with temp.open('rb') as f:require(f.read(5)==b'%PDF-','КОМПАС не подготовил лист')
            require(pathstat(p)==version,'Документ изменился во время построения предпросмотра')
            temp.replace(sheet)
        finally:
            temp.unlink(missing_ok=True)
        for old in sorted(sheet.parent.glob('*.pdf'),key=lambda f:f.stat().st_mtime_ns,reverse=True)[300:]:
            try:old.unlink()
            except OSError:pass
    return 'ready'
