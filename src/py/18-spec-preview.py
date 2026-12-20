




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
