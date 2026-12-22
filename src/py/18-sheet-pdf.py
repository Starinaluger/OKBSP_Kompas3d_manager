# «PDF без связи»: the sheet «СП» as it stands in the program, with the edits that are not written anywhere. КОМПАС, the SPW and
# the assembly are not touched. The page (56-sheet-pdf200.js) sends lines and texts in millimetres, here they only become a PDF.
SHEET_PDF200=storage/'PDF без связи'

def sheet_fonts200():
    """The font of the sheets of КОМПАС first, then the ones that have the signs it lacks."""
    import fitz
    folder=Path(os.environ['WINDIR'])/'Fonts';out=[]
    for name in ('GOST_AU.ttf','GOST_A.TTF','GOST Common.ttf','arial.ttf'):
        if (folder/name).is_file():out.append((fitz.Font(fontfile=str(folder/name)),str(folder/name),'F'+str(len(out))))
    require(out,'Не найдены шрифты ГОСТ')
    return out

def sheet_pages200(pages):
    number=lambda v:isinstance(v,(int,float)) and not isinstance(v,bool) and -1000<v<1000
    require(isinstance(pages,list) and 0<len(pages)<=100,'Нет листов для PDF')
    for page in pages:
        lines,texts=page.get('lines'),page.get('texts')
        require(isinstance(lines,list) and isinstance(texts,list) and len(lines)<=5000 and len(texts)<=5000,'Слишком большой лист')
        require(all(len(l)==5 and all(number(v) for v in l) for l in lines),'Неверная линия листа')
        require(all(len(t)==6 and all(number(v) for v in t[:5]) and t[3]>0 and t[4]>0 and isinstance(t[5],str) and len(t[5])<=500 for t in texts),'Неверный текст листа')
    return pages

def sheet_draw200(pages,target):
    """lines: [width, x1, y1, x2, y2]; texts: [read from below, x, y of the base line, width, height, text], all in mm."""
    import fitz
    mm=72/25.4;fonts=sheet_fonts200()
    with fitz.open() as doc:
        for page in sheet_pages200(pages):
            p=doc.new_page(width=210*mm,height=297*mm);shape=p.new_shape()
            for w,x1,y1,x2,y2 in page['lines']:
                shape.draw_line((x1*mm,y1*mm),(x2*mm,y2*mm));shape.finish(width=w*mm,color=(0,0,0),lineCap=1 if w>.3 else 0)
            shape.commit()
            for up,x,y,way,h,text in page['texts']:
                if not text.strip():continue
                font,file,name=next((f for f in fonts if all(f[0].has_glyph(ord(c)) for c in text)),fonts[-1])
                size=h*mm;own=font.text_length(text,size)
                if not own:continue
                # Narrowed as on the sheet, slanted as КОМПАС prints it, then turned for a cell read from below.
                m=fitz.Matrix(way*mm/own,0,SLANT200,1,0,0)
                if up:m=m*fitz.Matrix(0,1,-1,0,0,0)
                at=fitz.Point(x*mm,y*mm)
                p.insert_text(at,text,fontsize=size,fontname=name,fontfile=file,morph=(at,m))
        doc.save(str(target),garbage=3,deflate=True)

SLANT200=.25
def sheet_pdf200(params):
    name=re.sub(r'[<>:"/\\|?*\x00-\x1f]+',' ',str(params.get('name') or 'Спецификация')).strip(' .')[:120] or 'Спецификация'
    pages=sheet_pages200(params.get('pages'))
    SHEET_PDF200.mkdir(parents=True,exist_ok=True)
    # A new name each time: the last one may still be open in the viewer.
    target=SHEET_PDF200/(name+' · без связи · '+time.strftime('%Y-%m-%d %H-%M-%S')+'.pdf')
    sheet_draw200(pages,target)
    os.startfile(str(target))
    return dict(path=str(target),pages=len(pages))
