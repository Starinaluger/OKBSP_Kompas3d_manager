# «Лист СП» as КОМПАС prints it (52-sheet200.js): the form, the stamp and the rows are read from the PDF of the SPW that
# 18-spec-preview.py keeps in the cache of the program. The SPW and its models are never opened for writing here.
SHEET_SECTIONS200={'документация':5,'комплексы':10,'сборочные единицы':15,'детали':20,'стандартные изделия':25,
                   'прочие изделия':30,'материалы':35,'комплекты':40}
SHEET_COLS200=((183,'note'),(173,'quantity'),(110,'name'),(40,'mark'),(32,'position'),(26,'zone'),(20,'format'))
# Heights of the text in the PDF for the letters of 2.5, 3.5, 5, 7 and 10 mm. КОМПАС narrows a long text, and the size
# the PDF library gives falls with the width, so the height is the nearest one above.
SHEET_TEXT200=(3.65,5.08,7.31,10.29,14.6)

# Cells of the stamp and of the margin that are edited on the sheet, by the numbers of КОМПАС (18-spw-stamp.py writes them):
# read from below or not, x and y of the cell in mm. 25 — «Перв. примен.», 1500 — the code of the project.
SHEET_CELLS200={'25':(1,13,5,20,65),'1500':(1,5,125,20,147),
    '110':(0,37,267,60,272),'111':(0,37,272,60,277),'114':(0,37,282,60,287),'115':(0,37,287,60,292),
    '130':(0,75,267,85,272),'131':(0,75,272,85,277),'134':(0,75,282,85,287),'135':(0,75,287,85,292),
    '140':(0,20,257,27,262),'150':(0,27,257,37,262),'160':(0,37,257,60,262),'180':(0,75,257,85,262)}

def sheet_cell200(up,x,y):
    return next((k for k,(turn,x1,y1,x2,y2) in SHEET_CELLS200.items() if bool(turn)==bool(up) and x1-.3<=x<x2-.3 and y1<y<=y2),'')

# On the next sheets only the last line of the changes is a cell: the same numbers of КОМПАС, in the stamp of that sheet.
# Its key carries the number of the sheet: '160_2'.
def sheet_next200(up,x,y,sheet):
    key=next((k for k in ('140','150','160','180') if not up and SHEET_CELLS200[k][1]-.3<=x<SHEET_CELLS200[k][3]-.3 and 282<y<=287),'')
    return key and key+'_'+str(sheet)

# «Лист регистрации изменений»: the columns and the 29 lines of its table. A key is the number of КОМПАС, 10000 + line×10 + column.
SHEET_CHANGE200=(20,30,42,54,66,78,93,133,173,189,205)
def sheet_change200(page,lines):
    """{key: cell} of the registration sheet, None for any other one. A cell of a space alone is there with an empty text:
    КОМПАС has it, so it can be filled."""
    across={l[1] for l in lines if l[1]==l[3] and l[2]<60<l[4]}
    if not all(any(abs(x-v)<.6 for v in across) for x in SHEET_CHANGE200):return None
    k=25.4/72;out={}
    for block in page.get_text('rawdict')['blocks']:
        for line in block.get('lines',[]):
            if line['dir'][0]<=.99:continue
            for q in line['spans']:
                for c in q['chars']:
                    x,y=c['origin'][0]*k,c['origin'][1]*k
                    if not (44<y<277 and 20<=x<205):continue
                    key=str(10000+(int((y-44)//8)+1)*10+max(i for i,v in enumerate(SHEET_CHANGE200) if v<=x+.3))
                    f=out.setdefault(key,dict(text='',x=round(x,2),y=round(y,2),way=0,h=sheet_height200(q['size']*k)))
                    f['text']+=c['c'];f['way']=round(x-f['x'],2)
    for f in out.values():f['text']=' '.join(f['text'].split())
    return out

def sheet_height200(size):return next((h for h in SHEET_TEXT200 if h>=size-.06),round(size,2))

def sheet_lines200(page):
    """Straight lines of a page in mm, pieces of one line joined: [bold, x1, y1, x2, y2]."""
    k=25.4/72;found={}
    for g in page.get_drawings():
        bold=int((g['width'] or 0)*k>.4)
        for i in g['items']:
            if i[0]!='l':continue
            x1,y1,x2,y2=(v*k for v in (i[1].x,i[1].y,i[2].x,i[2].y))
            if abs(x1-x2)<.05:key,a,b=('v',round(x1*2)/2),min(y1,y2),max(y1,y2)
            elif abs(y1-y2)<.05:key,a,b=('h',round(y1*2)/2),min(x1,x2),max(x1,x2)
            else:continue
            found.setdefault((bold,)+key,[]).append((round(a*2)/2,round(b*2)/2))
    out=[]
    for (bold,kind,at),parts in sorted(found.items()):
        # The border of the paper is not a line of the form.
        if at<=0 or at>=(210 if kind=='v' else 297):continue
        joined=[]
        for a,b in sorted(parts):
            if joined and a<=joined[-1][1]+.6:joined[-1][1]=max(b,joined[-1][1])
            else:joined.append([a,b])
        out+=[[bold,at,a,at,b] if kind=='v' else [bold,a,at,b,at] for a,b in joined]
    return out

def sheet_spans200(page):
    """Texts of a page in mm by letters: up (read from below), x and y of the start, the way
    from the first letter to the last one (0 for one letter), height, letters."""
    k=25.4/72;out=[]
    for block in page.get_text('rawdict')['blocks']:
        for line in block.get('lines',[]):
            dx,dy=line['dir']
            # A watermark is slanted.
            if not (dx>.99 or dy<-.99):continue
            for q in line['spans']:
                chars=[(c['c'],c['origin'][0]*k,c['origin'][1]*k,c['bbox']) for c in q['chars']]
                while chars and chars[0][0].isspace():chars.pop(0)
                while chars and chars[-1][0].isspace():chars.pop()
                if not chars:continue
                up=dx<.5;first,last=chars[0],chars[-1]
                length=first[2]-last[2] if up else last[1]-first[1]
                out.append((up,round(first[1],2),round(first[2],2),round(length,2),sheet_height200(q['size']*k),chars))
    return out

def sheet_read200(doc):
    pages=[];rows=[];fields={};stamp={'mark':'','name':''};names=[];heights={};section=None;previous=None;slot0=0
    for number,page in enumerate(doc):
        lines=sheet_lines200(page);spans=sheet_spans200(page)
        words=''.join(c[0] for q in spans for c in q[5])
        plain=lambda q:''.join(c[0] for c in q[5]).strip()
        # Another form among the sheets («Лист регистрации изменений») is shown as it is.
        spec='Обозначение' in words and 'Наименование' in words
        first=number==0;end=252 if first else 277
        change=None if spec or 'регистрации' not in words else sheet_change200(page,lines)
        texts=[];cells={};own={'lines':lines,'texts':texts,'spec':spec}
        if change is not None:own['change']=True;fields.update(change)
        for q in spans:
            up,x,y,w,h,chars=q
            if change is not None and not up and 44<y<277 and x>=20:continue
            inside=spec and not up and x>=20 and 20<y<end
            if inside:
                slot=int((y-20)//8)
                for c,cx,cy,box in chars:
                    column=next(name for left,name in SHEET_COLS200 if cx>=left-.3)
                    cells.setdefault(slot,{}).setdefault(column,[]).append(c)
                if x>=173 and x<183:heights[h]=heights.get(h,0)+1
                continue
            if spec and not up:
                # The numbers of the sheets, the designation and the name are drawn by the page: they change with the draft.
                if first and 170<x<205 and 272<y<277 or not first and 195<x<205 and 284<y<292:continue
                if 85<x<205 and (252<y<267 if first else x<195 and 277<y<292):
                    if first:stamp['mark']+=plain(q);own['mark']=[y,h]
                    else:own['mark']=[y,h]
                    continue
                if first and 85<x<155 and 267<y<292:names.append([y,x,w,h,plain(q)]);continue
            if spec:
                # One text can hold a label and the cell after it («Н.контр. Лазарева»).
                parts=[]
                for c in chars:
                    cell=sheet_cell200(up,c[1],c[2]) if first else sheet_next200(up,c[1],c[2],number+1)
                    if not parts or parts[-1][0]!=cell:parts.append((cell,[]))
                    parts[-1][1].append(c)
                for cell,own_chars in parts:
                    while own_chars and own_chars[0][0].isspace():own_chars.pop(0)
                    while own_chars and own_chars[-1][0].isspace():own_chars.pop()
                    if not own_chars:continue
                    a,b=own_chars[0],own_chars[-1];way=round(a[2]-b[2] if up else b[1]-a[1],2);text=''.join(c[0] for c in own_chars)
                    if not cell:texts.append([int(up),round(a[1],2),round(a[2],2),way,h,text])
                    elif cell in fields:
                        f=fields[cell];f['text']+=' '+text;f['way']=round(f['y']-b[2] if up else b[1]-f['x'],2)
                    else:fields[cell]=dict(text=text,x=round(a[1],2),y=round(a[2],2),way=way,h=h)
                continue
            texts.append([int(up),x,y,w,h,plain(q)])
        if spec:
            under={int((l[2]-20)//8) for l in lines if not l[0] and l[2]==l[4] and 110<=l[1] and l[3]<=173 and l[3]-l[1]<62.5 and 20<l[2]<end}
            own['lines']=[l for l in lines if not (not l[0] and l[2]==l[4] and 110<=l[1] and l[3]<=173 and 20<l[2]<end and l[3]-l[1]<62.5)]
            for slot in sorted(cells):
                row={k:' '.join(''.join(v).split()) for k,v in cells[slot].items()};row={k:v for k,v in row.items() if v}
                if not row:continue
                title=row.get('name','')
                if len(row)==1 and title and (slot in under or title.casefold() in SHEET_SECTIONS200):
                    section=SHEET_SECTIONS200.get(title.casefold(),section);previous=None
                    rows.append({'slot':slot0+slot,'title':title,'section':section})
                    continue
                follows=previous is not None and previous['slot']+previous['lines']==slot0+slot and not any(row.get(k) for k in ('position','quantity','format','zone')) and not (section==5 and row.get('mark'))
                if follows:
                    # A text stays on its own line: a column may be empty above it («Примечания» with nothing in the name beside).
                    for k in ('mark','name','note'):
                        if row.get(k):
                            above=previous.get(k,'').split('\n')
                            previous[k]='\n'.join(above+['']*(previous['lines']-len(above))+[row[k]])
                    previous['lines']+=1
                    continue
                previous=dict(row,slot=slot0+slot,lines=1,section=section or 20);rows.append(previous)
            slot0+=29 if first else 32
            previous=None
        pages.append(own)
    names.sort()
    # Pieces of one line («Элемент» and «активный») stand on the same base line.
    joined=[]
    for y,x,w,h,text in names:
        if joined and abs(joined[-1][0]-y)<.5:
            j=joined[-1];j[4]+=' '+text;j[2]=round(x+w-j[1],2)
        else:joined.append([y,x,w,h,text])
    stamp['lines']=joined;stamp['name']=' '.join(j[4] for j in joined);stamp['fields']=fields
    return dict(pages=pages,rows=rows,stamp=stamp,height=max(heights,key=heights.get) if heights else 5.08)

def spw_sheet200(params):
    files=snapshot.get('files') or {};key=params.get('key')
    owner=next((r for r in snapshot['rows'] if key in (r.get('spw') or [])),None)
    require(owner,'Обновите список документов.')
    p=Path(files.get(key,''));require(p.suffix.lower()=='.spw' and p.is_file(),'Документ не найден')
    pdf=spec_sheet(p)
    if params.get('pdf'):
        # The print shown in the strip, as old as it may be: the marks must lie on what it says.
        pdf=Path(files.get(params['pdf'],''));require(pdf.suffix.lower()=='.pdf' and pdf.is_file(),'PDF не найден')
    elif not pdf.is_file():
        exported=next((k for k in owner.get('pdf') or [] if Path(files.get(k,'')).stem.casefold()==p.stem.casefold()),'')
        state=spec_preview(dict(key=key,pdf=exported))
        if state['state']=='current':pdf=Path(files[exported])
        elif state['state']!='ready':return state
    import fitz
    with pdfLock,fitz.open(str(pdf)) as doc:result=sheet_read200(doc)
    require(any(x['spec'] for x in result['pages']),'В печати КОМПАСа нет таблицы спецификации')
    return dict(result,state='ready',version=str(pathstat(pdf)),sourceVersion2=pathstat(p))
