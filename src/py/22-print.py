

PAPERS74={'A5':(148,210),'A4':(210,297),'A3':(297,420),'A2':(420,594),'A1':(594,841),'A0':(841,1189)}
def printer_papers(printer,port):
    """Supported A-series sheets: name -> driver paper id."""
    import win32print
    ids=win32print.DeviceCapabilities(printer,port,2)
    sizes=win32print.DeviceCapabilities(printer,port,3)
    found={}
    for paper,size in zip(ids,sizes):
        for name,(w,h) in PAPERS74.items():
            if name not in found and abs(size['x']/10-w)<=2 and abs(size['y']/10-h)<=2:found[name]=paper
    return found
def page_format(width,height):
    """Drawing format of a page in mm; 'other' covers elongated and oversized sheets."""
    short,long=sorted((width,height))
    if short<=212 and long<=299:return 'A4'
    return next((n for n in ('A3','A2','A1','A0') if abs(short-PAPERS74[n][0])<=3 and abs(long-PAPERS74[n][1])<=3),'other')
def choose_paper(kind,papers,sizes):
    """Paper for a drawing format. It is never larger than the format itself."""
    order=list(PAPERS74)
    allowed=['A4'] if kind=='A4' else [n for n in order[1:] if kind=='other' or order.index(n)<=order.index(kind)]
    allowed=[n for n in allowed if n in papers]
    title='нестандартного листа' if kind=='other' else kind
    require(allowed,'У принтера нет подходящей бумаги для '+title)
    wanted=sizes.get(kind) or allowed[-1]
    require(wanted in allowed,'Бумага '+str(wanted)+' не подходит для '+title)
    return wanted
def print_pdf(path,printer,copies=1,sizes=None,output=None):
    """Send one PDF to a printer through GDI and return the number of sheets."""
    import fitz,win32print,win32ui,win32gui
    from itertools import groupby
    from PIL import Image,ImageWin
    handle=win32print.OpenPrinter(printer)
    try:
        port=win32print.GetPrinter(handle,2)['pPortName']
        papers=printer_papers(printer,port)
        colour=win32print.DeviceCapabilities(printer,port,32)==1
        mode=win32print.GetPrinter(handle,2)['pDevMode']
        require(mode,'Драйвер принтера не вернул настройки')
        win32print.DocumentProperties(0,handle,printer,mode,None,2)
        with pdfLock,fitz.open(str(path)) as doc:
            require(not doc.needs_pass,'PDF защищён паролем')
            pages=[(i,choose_paper(page_format(p.rect.width*25.4/72,p.rect.height*25.4/72),papers,sizes or {})) for i,p in enumerate(doc)]
            require(pages,'В PDF нет страниц')
            # Paper size is fixed within a print job, so each run of equal sheets is a separate job.
            runs=[(paper,[i for i,_ in group]) for paper,group in groupby(pages,key=lambda x:x[1])]
            for _ in range(copies):
                for paper,indexes in runs:
                    mode.PaperSize=papers[paper];mode.Orientation=1;mode.Copies=1
                    mode.Fields|=0x1|0x2|0x100
                    win32print.DocumentProperties(0,handle,printer,mode,mode,2|8)
                    dc=win32ui.CreateDCFromHandle(win32gui.CreateDC('WINSPOOL',printer,mode))
                    try:
                        # Some drivers silently replace the sheet. Check it before the job starts.
                        real=sorted(dc.GetDeviceCaps(k)/dc.GetDeviceCaps(d)*25.4 for k,d in ((110,88),(111,90)))
                        require(all(abs(a-b)<=5 for a,b in zip(real,PAPERS74[paper])),'Принтер не принял формат '+paper)
                        if output:dc.StartDoc(path.name,str(output))
                        else:dc.StartDoc(path.name)
                        try:
                            for i in indexes:
                                dc.StartPage()
                                print_page(dc,doc[i],colour,fitz,Image,ImageWin)
                                dc.EndPage()
                            dc.EndDoc()
                        except Exception:
                            dc.AbortDoc()
                            raise
                    finally:dc.DeleteDC()
        return len(pages)*copies
    finally:win32print.ClosePrinter(handle)
def print_page(dc,page,colour,fitz,Image,ImageWin):
    caps=dc.GetDeviceCaps
    dpi=(caps(88),caps(90));paper=(caps(110),caps(111));offset=(caps(112),caps(113));area=(caps(8),caps(10))
    turn=(page.rect.width>page.rect.height)!=(paper[0]/dpi[0]>paper[1]/dpi[1])
    size=(page.rect.height,page.rect.width) if turn else (page.rect.width,page.rect.height)
    want=[size[k]/72*dpi[k] for k in (0,1)]
    if all(want[k]<=paper[k]+2/25.4*dpi[k] for k in (0,1)):
        scale=1;origin=[(paper[k]-want[k])/2-offset[k] for k in (0,1)]
    else:
        scale=min(area[k]/want[k] for k in (0,1));origin=[(area[k]-want[k]*scale)/2 for k in (0,1)]
    # Sharp grey lines for a monochrome device, moderate spool size for colour.
    render=min(*dpi,300 if colour else 600)
    matrix=fitz.Matrix(render/72*scale,render/72*scale)
    if turn:matrix=matrix*fitz.Matrix(90)
    full=(page.rect*matrix).irect
    ratio=[dpi[k]/render for k in (0,1)]
    for top in range(full.y0,full.y1,1000):
        band=fitz.Rect(full.x0,top,full.x1,min(top+1000,full.y1))
        pic=page.get_pixmap(matrix=matrix,clip=band*~matrix,colorspace=fitz.csRGB if colour else fitz.csGRAY,alpha=False)
        image=Image.frombytes('RGB' if colour else 'L',(pic.width,pic.height),pic.samples)
        x,y=pic.x-full.x0,pic.y-full.y0
        box=[round(origin[0]+x*ratio[0]),round(origin[1]+y*ratio[1]),round(origin[0]+(x+pic.width)*ratio[0]),round(origin[1]+(y+pic.height)*ratio[1])]
        ImageWin.Dib(image).draw(dc.GetSafeHdc(),box)
def print_action(params):
    import win32print
    printers=[p[2] for p in win32print.EnumPrinters(6)]
    if params.get('list'):
        try:default=win32print.GetDefaultPrinter()
        except Exception:default=''
        return dict(printers=printers,default=default)
    if params.get('papers'):
        printer=params.get('printer');require(printer in printers,'Принтер недоступен')
        handle=win32print.OpenPrinter(printer)
        try:port=win32print.GetPrinter(handle,2)['pPortName']
        finally:win32print.ClosePrinter(handle)
        found=printer_papers(printer,port)
        return dict(papers=[n for n in PAPERS74 if n in found])
    printer=params.get('printer');copies=params.get('copies');sizes=params.get('sizes');keys=params.get('keys')
    require(printer in printers,'Принтер недоступен')
    require(type(copies)==int and 1<=copies<=20,'Укажите от 1 до 20 копий')
    require(isinstance(sizes,dict),'Неверные настройки бумаги')
    jobs=[(Path(snapshot['files'].get(key,'')),None) for key in dict.fromkeys(keys or [])]+[(Path(rel),rel) for rel in dict.fromkeys(params.get('paths') or [])]
    require(jobs,'Выберите PDF')
    done=[];errors=[];sheets=0
    for path,rel in jobs:
        try:
            if rel is not None:path=project_item(rel,files_folder(params))
            require(path.suffix.lower()=='.pdf' and path.is_file(),'PDF не найден. Обновите проект.')
            sheets+=print_pdf(path,printer,copies,sizes)
            done.append(path.name)
        except Exception as e:errors.append((path.name or 'PDF')+' · '+str(e))
    return dict(done=done,errors=errors,sheets=sheets)
