# Style 72, landscape A4, as in the CDWs of «Шторка». Work only on a disposable copy.
NOTICE_CELLS200={'org':9,'dept':201,'number':2,'name':203,'date':204,'due':205,'basis':206,'valid':207,
 'reason':210,'code':211,'stock':212,'intro':213,'usage':214,'send':215,'annex':216,'izm':17,
 'author':3200,'check':3202,'tech':3201,'norm':3203,'approve':3205,'client':3206}

def notice_isolated200(work):
    import win32process,win32com.client as wc
    before=set(win32process.EnumProcesses());refs=[]
    for _ in range(4):
        own=wc.DispatchEx('Kompas.Application.5')
        pid=win32process.GetWindowThreadProcessId(main_window200(own))[1]
        if pid and pid not in before:break
        refs.append(own)
    else:raise ValueError('Не удалось запустить отдельный процесс КОМПАС')
    app=wc.gencache.EnsureDispatch(own.ksGetApplication7)
    require(app.Documents.Count==0,'В новом окне уже открыты документы')
    try:
        app.HideMessage=1
        return work(app)
    finally:app.Quit()

def notice_prepare200(template,target):
    import zipfile,shutil
    require(template.suffix.lower()=='.cdw' and template.is_file(),'Выберите бланк извещения CDW в настройках шаблонов')
    require(not target.exists(),'Копия уже существует')
    shutil.copyfile(template,target)
    require(zipfile.is_zipfile(target),'Нужен CDW КОМПАС v23')
    with zipfile.ZipFile(target) as z:
        meta=z.read('MetaInfo').decode('utf16')
        require(meta.count('<sheet ')==1 and '<style number="72"' in meta and 'orientation="1"' in meta and 'format="4"' in meta,
                'Нужен однолистовой бланк извещения А4 с оформлением 72')
        require(not z.read('Sources').decode('utf16').split('?>')[-1].strip(),'В шаблоне есть внешние источники')
    for stream in journal_streams200(target):
        for enc in ('utf-16-le','utf-16-be','cp1251'):
            if re.search(r'\.(a3d|m3d|cdw|spw|frw|xlsx?)\b',stream.decode(enc,'ignore'),re.I):
                raise ValueError('Шаблон содержит ссылку на внешний документ')

# flags 1/2/4: bold, italic, underline. 8 and 16 select the KOMPAS height in mm, 32 marks a fraction written as a/b.
NOTICE_HEIGHT200=(5,2.5,3.5,7)
def notice_code200(text):
    """The letters КОМПАС reads as commands are doubled."""
    return re.sub(r'[$@#^&~]',lambda m:m[0]*2,text)

def notice_number_code200(text):
    """2026-3/15 at the end of a designation is a number in a set of notices: КОМПАС prints it as a fraction."""
    m=re.fullmatch(r'(.*\S)[\s-](\d{1,3})/(\d{1,3})',text)
    return notice_code200(m[1])+'$dm'+m[2]+';'+m[3]+'$' if m else notice_code200(text)

def notice_rows200(plan,hard=()):
    """Lines of the plan by the native paragraphs of КОМПАС. The paragraphs named in hard are broken by the plan itself."""
    rows=[]
    for l in plan['lines']:
        if rows and not l['first'] and l['p'] not in hard:rows[-1].append(l)
        else:rows.append([l])
    return rows

def notice_fonts200(line):
    """[text, flags without the fraction bit, height] of every letter that КОМПАС keeps in the line."""
    out=[]
    for raw in line.TextItems:
        it=CastTo(raw,'ITextItem');font=CastTo(raw,'ITextFont')
        for c in re.sub(r'([$@#^&~])\1',r'\1',it.Str or ''):
            out.append((c,int(bool(font.Bold))+2*bool(font.Italic)+4*bool(font.Underline),round(font.Height,1)))
    return out

def notice_write200(obj,plan,hard=()):
    """Fill the drawing text with native paragraphs. Nothing is imitated by spaces or empty lines."""
    rows=notice_rows200(plan,hard);tx=CastTo(obj,'IText')
    tx.Str='\n'.join('x' for _ in rows)
    lines=[CastTo(x,'ITextLine') for x in tx.TextLines]
    require(len(lines)==len(rows),'КОМПАС изменил разбиение на абзацы')
    for i,(line,row) in enumerate(zip(lines,rows)):
        p=plan['paras'][row[0]['p']];get=lambda k:p.get(k,NOTICE_PARA200[k][0])
        opens=row[0]['first'] and not row[0]['part'];closes=i+1==len(rows) or rows[i+1][0]['p']!=row[0]['p']
        line.Align=row[0]['align'];line.Step=get('s');line.LeftEdge=get('l');line.RightEdge=get('r')-(1.5 if row[0]['p'] in hard else 0)   # a line broken by the plan must not be broken again
        line.IndentedLine=get('i') if opens else 0
        line.StepBeforeParagraph=get('b') if opens else 0;line.StepAfterParagraph=get('e') if closes else 0
        runs=[]
        for l in row:
            for s,f in l['runs']:
                if runs and runs[-1][1]==f and not f&32:runs[-1][0]+=s
                else:runs.append([s,f])
        label=row[0]['label'];parts=[]
        if label:parts.append((0,notice_code200(label[0]),label[1],1))
        for n,(s,f) in enumerate(runs or [['',label[1]]] if label else runs):
            if f&32:
                up,down=s.split('/')
                if label and not n:parts.append((22,'',f,1))
                parts+=[(1,notice_code200(up),f,2/3),(2,notice_code200(down),f,2/3),(3,'',f,1)]
            else:parts.append((22 if label and not n else 0,notice_code200(s),f,1))
        # КОМПАС resets the height of the first fragment when another one is added after it: an empty one takes its place.
        CastTo(line.TextItems[0],'ITextItem').Str='';items=[]
        for kind,s,f,k in parts:
            it=CastTo(line.Add(),'ITextItem')
            if kind:it.ItemType=kind
            if kind==1:it.SizeFactor=2
            it.Str=s;items.append((it,f,k))
        if not parts:items=[(CastTo(line.TextItems[0],'ITextItem'),row[0]['spare'],1)]
        for it,f,k in items:
            font=CastTo(it,'ITextFont')
            font.Height=NOTICE_HEIGHT200[f>>3&3]*k
            font.Bold=bool(f&1);font.Italic=bool(f&2);font.Underline=bool(f&4)
            it.Update()

def notice_breaks200(obj,plan):
    """Paragraphs that КОМПАС has broken into lines in another way than the editor shows."""
    bare=lambda s:re.sub(r'([$@#^&~])\1',r'\1',''.join(s.split()))
    want=[bare((l['label'][0] if l['label'] else '')+l['text']) for l in plan['lines']]
    got=[bare(''.join(CastTo(i,'ITextItem').Str or '' for i in CastTo(x,'ITextLine').TextItems)) for x in CastTo(obj,'IText').TextLines]
    want=[w.replace('/','') for w in want];got=[g.replace('/','') for g in got]
    if len(got)!=len(want):
        k=next((i for i,(a,b) in enumerate(zip(got,want)) if a!=b),min(len(got),len(want))-1)
        return {l['p'] for l in plan['lines'][k:] if not l['first']} or {plan['lines'][k]['p']}
    return {l['p'] for l,a,b in zip(plan['lines'],got,want) if a!=b}

def notice_want200(l):
    """[letter, flags, height] of a line of the plan, blanks left out."""
    want=[]
    if l['label']:want+=[(c,l['label'][1]&7,NOTICE_HEIGHT200[l['label'][1]>>3&3]) for c in l['label'][0]]
    for s,f in l['runs']:
        h=NOTICE_HEIGHT200[f>>3&3]*(2/3 if f&32 else 1)
        want+=[(c,f&7,h) for c in s if not (f&32 and c=='/')]
    return [x for x in want if not x[0].isspace()]

def notice_faded200(obj,plan):
    """Lines whose letters differ from the plan. КОМПАС resets the first fragment of a line it has wrapped itself."""
    out=[]
    for i,(raw,l) in enumerate(zip(CastTo(obj,'IText').TextLines,plan['lines'])):
        got=[x for x in notice_fonts200(CastTo(raw,'ITextLine')) if not x[0].isspace()];want=notice_want200(l)
        if len(got)!=len(want) or any(a[:2]!=b[:2] or abs(a[2]-b[2])>.11 for a,b in zip(got,want)):out.append(i)
    return out

def notice_check200(obj,plan):
    """The reopened document keeps the text, the letters and the paragraphs."""
    require(not notice_breaks200(obj,plan),'После открытия текст разбит на строки иначе')
    lines=[CastTo(x,'ITextLine') for x in CastTo(obj,'IText').TextLines];near=lambda a,b:abs(a-b)<.06
    for i,(line,l) in enumerate(zip(lines,plan['lines'])):
        p=plan['paras'][l['p']];get=lambda k:p.get(k,NOTICE_PARA200[k][0])
        require(line.Align==l['align'] and near(line.Step,get('s')) and near(line.LeftEdge,get('l')) and
                (near(line.RightEdge,get('r')) or near(line.RightEdge,get('r')-1.5)),
                'Не сохранились отступы или шаг строки '+str(i+1))
    faded=notice_faded200(obj,plan)
    require(not faded,'Не сохранилось оформление строки '+str((faded or [0])[0]+1))

def notice_print200(page,plan):
    """Every line of the PDF stands where the editor shows it. Returns the largest shift, mm."""
    k=25.4/72;left,top=NOTICE_BOX200[:2];marks=[]
    for b in page.get_text('rawdict')['blocks']:
        for l in b.get('lines',[]):
            for s in l['spans']:marks+=[(c['origin'][0]*k-left,c['origin'][1]*k-top,c['c']) for c in s['chars'] if not c['c'].isspace()]
    worst=0
    for i,l in enumerate(plan['lines']):
        if not l['text'].strip():continue
        x=plan['block']['x']+l['label'][2] if l['label'] else l['x']
        if l['runs'][0][1]&32 and not l['label']:continue
        row=[m for m in marks if abs(m[1]-l['y'])<.6 and x-1.5<m[0]<l['x']+l['w']+1.5]
        require(row,'В PDF нет строки '+str(i+1)+' содержания')
        shift=max(abs(min(m[0] for m in row)-x),max(abs(m[1]-l['y']) for m in row))
        require(shift<.8,'Строка '+str(i+1)+' в PDF сдвинута на {:.1f} мм'.format(shift))
        plain=''.join(s for s,f in l['runs'] if not f&32)
        need=sum(not c.isspace() for c in (l['label'][0] if l['label'] else '')+plain)
        require(len(row)>=need,'В PDF не хватает букв в строке '+str(i+1))
        worst=max(worst,shift)
    return round(worst,2)

def notice_cad200(app,path,pdf,item):
    """Fill the form, print it and compare the paper with the editor. Text of many styles may get a second try, line by line."""
    try:return notice_fill200(app,path,pdf,item)
    except NoticeShift200:
        Path(pdf).unlink(missing_ok=True)
        return notice_fill200(app,path,pdf,item,True)

class NoticeShift200(ValueError):pass

def notice_fill200(app,path,pdf,item,split=False):
    import fitz
    fields=notice_details200(item.get('details',{}))
    fields.update(number=item['number'],izm=str(item['izm']),name=item['name'])
    if fields['date']:fields['date']=time.strftime('%d.%m.%Y',time.strptime(fields['date'],'%Y-%m-%d'))
    values={n:fields[k] for k,n in NOTICE_CELLS200.items()}
    values[2]=notice_number_code200(values[2])
    values={n:v if n==2 else notice_code200(v) for n,v in values.items()}
    plan=notice_layout200(fields)
    require(not notice_fits200(plan),notice_fits200(plan))
    def read():
        doc=app.Documents.Open(str(path),False,False)
        require(doc and Path(doc.PathName)==path and not doc.ReadOnly and app.Documents.Count==1,'Не удалось открыть автономную копию бланка')
        require(doc.LayoutSheets.Count==1 and doc.LayoutSheets.Item(0).LayoutStyleNumber==72,'Оформление извещения не найдено')
        return doc
    def texts(doc):
        views=CastTo(doc,'IKompasDocument2D').ViewsAndLayersManager.Views
        return CastTo(views.Item(0),'IDrawingContainer').DrawingTexts
    d=read()
    try:
        st=d.LayoutSheets.Item(0).Stamp
        for key,text,_ in list(stamp_slots(d,True)):
            n=int(key.split(':')[-1])
            if n not in (8,7):text.Str=''
        for n,v in values.items():
            if v:st.Text(n).Str=v
        st.Update()
        for key,_,o in reversed(list(drawing_text_slots(d))):
            if key.startswith('text:'):o.Delete()
        obj=CastTo(texts(d).Add(),'IDrawingText')
        left,top,_,tall=NOTICE_BOX200;block=plan['block']
        obj.X=left+block['x'];obj.Y=210-top-plan['lines'][0]['y'];obj.HFormat=2;obj.Width=block['w']
        # A paragraph stays whole. If КОМПАС breaks or paints it in another way, its lines are fixed one by one, still as editable text.
        for hard in (set(range(len(plan['paras']))) if split else set(),None):
            hard=wrong if hard is None else hard
            notice_write200(obj,plan,hard);obj.Update()
            wrong=notice_breaks200(obj,plan)
            if not wrong:
                wrong={plan['lines'][i]['p'] for i in notice_faded200(obj,plan)}
            if not wrong:break
        require(not wrong,'КОМПАС располагает строки иначе, чем редактор. Увеличьте ширину блока на 1 мм или упростите оформление.')
        d.Save()
        require(not d.Changed,'КОМПАС не сохранил извещение')
    finally:d.Close(0)
    d=read()
    try:
        st=d.LayoutSheets.Item(0).Stamp
        norm=lambda v:''.join(str(v or '').split())
        for n,value in values.items():
            actual=st.Text(n).Str
            require(norm(actual)==norm(value) or norm(notice_code200(actual))==norm(value),'Не совпала графа '+str(n))
        data=[o for key,_,o in drawing_text_slots(d) if key.startswith('text:')]
        require(len(data)==1,'Проверка содержания после открытия не прошла')
        notice_check200(data[0],plan)
        require(abs(data[0].X-NOTICE_BOX200[0]-plan['block']['x'])<.05 and abs(210-data[0].Y-NOTICE_BOX200[1]-plan['lines'][0]['y'])<.05,
                'Не сохранилось положение текста')
    finally:d.Close(0)
    app.Converter(r'C:\Program Files\ASCON\KOMPAS-3D v23\Bin\Pdf2d.dll').Convert(str(path),str(pdf),0,False)
    with fitz.open(pdf) as check:
        require(len(check)==1 and check[0].rect.width>check[0].rect.height,'Не выпущен горизонтальный лист')
        printed=norm(check[0].get_text())
        for n,value in values.items():
            plain=norm(re.sub(r'\$dm.*$','',value) if n==2 else value)
            plain=re.sub(r'([$@#^&~])\1',r'\1',plain)
            require(plain in printed,'В PDF не прочитана графа '+str(n)+'. Проверьте длину текста.')
        try:return notice_print200(check[0],plan)
        except ValueError as error:raise NoticeShift200(str(error))

def notice_sheet_fields200(params):
    """Read the displayed form 72, without writing to the document or launching CAD."""
    import fitz
    key=params.get('doc')
    path=spec_doc_keys200.get((snapshot['project'],key))
    require(path and path.is_file() and notice_files200.get(key)==path,'Откройте извещение повторно')
    p=path if path.suffix.lower()=='.pdf' else drawing_sheet132(path)
    require(p.is_file() and pathstat(p)==params.get('version'),'Лист изменился или ещё не готов. Откройте его повторно.')
    with fitz.open(p) as pdf:
        require(len(pdf)==1,'Для правки поддерживается однолистовое извещение')
        page=pdf[0]
        require(abs(page.rect.width/842-1)<.02 and abs(page.rect.height/595-1)<.02,'Нужен бланк А4 с оформлением 72')
        letters=notice_letters200(page)
    def cell(left,top,right,bottom,corner=False):
        inside=[c for c in letters if left<=c['x']+c['w']/2<right and top<=c['y']-c['h']/2<bottom and not (corner and c['x']<37 and c['y']<66)]
        return notice_fractions200(inside)
    plain=lambda rows,glue='-':'\n'.join(notice_line200(row,glue)[0].strip() for row in rows)
    require('Извещение' in plain(cell(47,5,85,10)) and 'Содержание' in plain(cell(37,54,222,60)),
            'Не распознан текст бланка 72. Для скана правка недоступна.')
    fields={}
    for k,_,x,y,right,bottom,limit in notice_form200:
        if limit and k!='content':fields[k]=plain(cell(x+20,y+5,right+20,bottom+5))
    if fields['date']:
        try:fields['date']=time.strftime('%Y-%m-%d',time.strptime(fields['date'],'%d.%m.%Y'))
        except ValueError:raise ValueError('Проверьте дату на исходном листе')
    left,top,wide,tall=NOTICE_BOX200
    fields.update(notice_content200(cell(left,top,left+wide,top+tall,True)))
    return dict(id='',number=fields.pop('number'),name=fields.pop('name'),izm=fields.pop('izm') or '1',docs=[],details=fields)

def notice_letters200(page):
    """Letters of a PDF sheet: x, baseline y, width, all in mm, and the size of the font."""
    k=25.4/72;out=[]
    for b in page.get_text('rawdict')['blocks']:
        for l in b.get('lines',[]):
            for s in l['spans']:
                for c in s['chars']:
                    out.append(dict(c=c['c'].replace('\xad','-').replace('\xa0',' '),x=c['origin'][0]*k,y=c['origin'][1]*k,w=(c['bbox'][2]-c['bbox'][0])*k,h=s['size']*k/1.4524,
                                    f=int(bool(s['flags']&16))))
    return out

def notice_fractions200(letters):
    """Lines of letters. Small figures one above the other are one fraction a/b in the line between them."""
    small=[c for c in letters if c['c'].isalnum() and any(0<abs(o['y']-c['y'])<3*o['h'] and o['h']>c['h']*1.3 for o in letters)]
    groups=[]
    for c in sorted(small,key=lambda c:(round(c['y'],1),c['x'])):
        if groups and abs(groups[-1][-1]['y']-c['y'])<.2 and c['x']-groups[-1][-1]['x']<c['h']*1.3:groups[-1].append(c)
        else:groups.append([c])
    whole=[c for c in letters if not any(c is s for s in small)];used=set()
    for i,up in enumerate(groups):
        for j,low in enumerate(groups):
            gap=low[0]['y']-up[0]['y']
            if i in used or j in used or not up[0]['h']*1.1<gap<up[0]['h']*2.6 or abs(up[0]['x']-low[0]['x'])>up[0]['h']*2.5:continue
            near=min((c['y'] for c in whole if up[0]['y']<c['y']<low[0]['y']),key=lambda y:abs(y-low[0]['y']),default=low[0]['y']-gap*.3)
            used|={i,j};h=up[0]['h']*1.5
            whole.append(dict(c='{}/{}'.format(*(''.join(c['c'] for c in g) for g in (up,low))),x=min(up[0]['x'],low[0]['x']),y=near,w=0,h=h,f=0,part=True))
    whole+=[c for i,g in enumerate(groups) if i not in used for c in g]
    rows=[]
    for c in sorted(whole,key=lambda c:c['y']):
        if rows and c['y']-rows[-1][-1]['y']<max(.6,c['h']*.25):rows[-1].append(c)
        else:rows.append([c])
    rows=[sorted(row,key=lambda c:c['x']) for row in rows]
    return [row for row in rows if any(not c['c'].isspace() for c in row)]

def notice_line200(row,glue=''):
    """Text of a line and flags of its letters. Before a fraction the designation gets a dash, as the journal of notices writes it."""
    while row and row[0]['c'].isspace():row=row[1:]
    while row and row[-1]['c'].isspace():row=row[:-1]
    text='';flags=[]
    for c in row:
        size=min(range(4),key=lambda i:abs(NOTICE_HEIGHT200[i]-c['h']))
        f=(size<<3)+2+c['f']
        if c.get('part'):
            if glue and text and not text.endswith(('-',' ')):text+=glue;flags.append(f)
            f|=32
        text+=c['c'];flags+=[f]*len(c['c'])
    return text,flags

def notice_content200(rows):
    """The content of a sheet as editable paragraphs that stand where they stood. Every line is a paragraph of its own."""
    rows=[row for row in ([c for c in row] for row in rows)];lines=[]
    for row in rows:
        while row[0]['c'].isspace():row.pop(0)
        text,flags=notice_line200(row);lines.append([text,flags,row])
    if not lines:return dict(content='')
    x=min(row[0]['x'] for _,_,row in lines);first=lines[0][2];left,top,wide,_=NOTICE_BOX200
    # A line that starts under the text of the previous one and did not fit into it belongs to the same paragraph.
    ends=[row[-1]['x']+row[-1]['w'] for _,_,row in lines];edge=max(ends);paras=[];count=0;item=None;joined=set()
    for i,(text,flags,row) in enumerate(lines):
        p=dict(l=round(row[0]['x']-x,1))
        if i:
            gap=row[0]['y']-lines[i-1][2][0]['y'];p['b']=round(max(0,gap-7),1)
            if gap<6.9:paras[-1]['s']=round(max(2,gap),1)
        word=0
        for c in row:
            if c['c'].isspace():break
            word=c['x']+c['w']-row[0]['x']
        under=item[1] if item else lines[i-1][2][0]['x'] if i else None
        if i and abs(row[0]['x']-under)<.3 and p['b']==0 and edge-left>wide*.6 and ends[i-1]+1.5*row[0]['h']/3.5+word>edge+.3:
            joined.add(i);continue
        m=re.match(r'(\d+)([.)]?) +(?=\D)',text)
        if m and int(m[1])==(count+1 if count and item and abs(item[0]-row[0]['x'])<.3 else 1):
            count=int(m[1]);cut=m.end();item=(row[0]['x'],row[cut]['x'])
            p.update(n='1'+m[2],i=-round(max(1.5,row[cut]['x']-row[0]['x']),1));p['l']=round(p['l']-p['i'],1)
            if count==1:p['z']=1
            elif not paras[-1].get('n'):p['z']=2
            lines[i][0]=text[cut:];lines[i][1]=flags[cut:]
        else:
            # A line set by hand under the text of the item does not end the list.
            if not (item and abs(row[0]['x']-item[1])<.3):count=0;item=None
        paras.append(p)
    whole=[]
    for i,(text,flags,_) in enumerate(lines):
        if i in joined:whole[-1][0]+=' '+text;whole[-1][1]+=[flags[0]]+flags
        else:whole.append([text,list(flags)])
    lines=whole;runs=[];at=0
    for text,flags in lines:
        for c,f in zip(text,flags):
            n=1+(ord(c)>65535)
            if runs and runs[-1][1]==at and runs[-1][2]==f and not (f&32 and runs[-1][1]==at and c=='\n'):runs[-1][1]=at+n
            else:runs.append([at,at+n,f])
            at+=n
        at+=1
    block=dict(x=round(max(0,x-left),1),t=round(max(0,first[0]['y']-top-first[0]['h']),1));block['w']=round(min(180,wide-block['x']),1)
    return dict(content='\n'.join(l[0] for l in lines),runs=[r for r in runs if r[2]!=2],paras=paras,block=block)

def notice_issue200(params):
    import tempfile,shutil
    saved=notice_groups_read200()
    require(params.get('rev')==saved['rev'],'Обновите список извещений')
    item=next((x for g in saved['groups'] for x in g['items'] if x['id']==params.get('id')),None)
    require(item is not None,'Извещение удалено')
    sid=snapshot['project']
    token=ident((sid,item['id'],item['number'],item['name'],item['izm'],item['docs'],notice_details200(item.get('details',{}))))
    index=storage/('notice-print-'+token+'.json')
    if params['action']=='sheet':
        if index.is_file():
            saved_pdf=json.loads(index.read_text('utf8'))
            p=Path(saved_pdf['path'])
            if p.is_file() and p.suffix.lower()=='.pdf' and pathstat(p)==saved_pdf['version']:
                key=ident(str(p).casefold());spec_doc_keys200[sid,key]=p
                return dict(spec_documents200(dict(action='preview',key=key)),doc=key,note='Выпущено · '+p.name)
        return dict(notice_proof200(params=dict(params,action='draft-preview')),draft=True,note='Черновик · для проверки')
    import webview
    require(item['number'].strip() and item.get('details',{}).get('content','').strip(),'Заполните номер и содержание извещения')
    template=Path(params.get('template') or '')
    require(template.is_file(),'Укажите шаблон извещения CDW')
    name=re.sub(r'[<>:"/\\|?*]','-',item['number']).strip('. ')
    require(native is not None,'Выпуск доступен в программе')
    picked=native.create_file_dialog(webview.SAVE_DIALOG,save_filename=name+'.cdw',file_types=('КОМПАС (*.cdw)',))
    if not picked:return dict(cancel=True)
    path=Path(picked if isinstance(picked,str) else picked[0])
    if not path.name.lower().endswith('.cdw'):path=path.with_name(path.name+'.cdw')
    out=path.with_suffix('.pdf')
    require(not path.exists() and not out.exists(),'CDW или PDF уже существует. Выберите новое имя.')
    folder=tempfile.mkdtemp(prefix='notice-')
    try:
        cad=Path(folder)/path.name;pdf=cad.with_suffix('.pdf')
        notice_prepare200(template,cad)
        notice_isolated200(lambda app:notice_cad200(app,cad,pdf,item))
        require(snapshot['project']==sid and saved['rev']==notice_groups_read200()['rev'],'Проект изменился, повторите выпуск')
        created=[]
        try:
            for src,dst in ((cad,path),(pdf,out)):
                with src.open('rb') as a,dst.open('xb') as b:
                    created.append(dst);shutil.copyfileobj(a,b)
            save_json(index,dict(path=str(out),version=pathstat(out)))
        except Exception:
            for dst in created:dst.unlink(missing_ok=True)
            raise
    finally:
        # The converter can keep its current directory open briefly after Quit.
        for delay in (0,.15,.4,.8,1.5):
            if delay:time.sleep(delay)
            shutil.rmtree(folder,ignore_errors=True)
            if not Path(folder).exists():break
    return dict(cdw=str(path),pdf=str(out))

# Review and editing never modify source documents.
# The frame of the sheet, 272 x 200 mm, by the lines of the form 72 of «Шторка». The editor and the review PDF use the same grid.
# key, caption, left, top, right, bottom in mm from the frame, character limit (0 for automatic fields)
NOTICE_FRAME200=(20,5,272,200)
notice_form200=[
    ('org','Организация',0,0,27,15,100),('number','Извещение',27,5,65,15,100),
    ('name','Обозначение',65,5,131,15,200),('reason','Причина',131,5,224,15,1000),
    ('code','Код',224,5,239,15,10),('page','Лист',239,5,254,15,0),('pages','Листов',254,5,272,15,0),
    ('dept','Отдел',0,15,27,25,60),('date','Дата выпуска',45,15,65,25,10),
    ('due','Срок изменения',99,15,119,25,80),('basis','Обозначение ПИ (ДПИ, ПР)',167,15,202,25,500),
    ('valid','Срок действия ПИ',239,15,272,25,80),
    ('stock','Указание о заделе',27,25,202,37,1000),
    ('intro','Указание о внедрении',202,30,272,44,1000),
    ('usage','Применяемость',202,63,272,114,2000),
    ('send','Разослать',202,119,272,159,1000),
    ('annex','Приложение',202,164,272,200,1000),
    ('content','Содержание изменения',0,55,202,180,12000),('izm','Изм.',0,55,17,61,2),
    ('author','Составил',0,185,24,190,120),('check','Проверил',34,185,58,190,120),
    ('tech','Т. контроль',68,185,91,190,120),('norm','Н. контроль',101,185,124,190,120),
    ('approve','Утвердил',134,185,158,190,120),('client','Предст. заказ.',168,185,192,190,120)]
NOTICE_LEFT200=('stock','author','check','tech','norm','approve','client')   # the form 72 sets these to the left
# Printed words of the form and its empty cells.
notice_words200=[('Извещение',27,0,65,5),('Обозначение',65,0,131,5),('Причина',131,0,224,5),('Код',224,0,239,5),('Лист',239,0,254,5),('Листов',254,0,272,5),
    ('Дата\nвыпуска',27,15,45,25),('',65,15,85,25),('Срок\nизм.',85,15,99,25),('',119,15,139,25),('Обозначение\nПИ (ДПИ, ПР)',139,15,167,25),('Срок действия ПИ',202,15,239,25),
    ('Указание\nо заделе',0,25,27,49),('',27,37,202,49),('Указание о внедрении',202,25,272,30),('',202,44,272,58),('Применяемость',202,58,272,63),
    ('Разослать',202,114,272,119),('Приложение',202,159,272,164),('Изм.',0,49,17,55),('Содержание изменения',17,49,202,55),
    ('Составил',0,180,34,185),('Проверил',34,180,68,185),('Т. контроль',68,180,101,185),('Н. контроль',101,180,134,185),('Утвердил',134,180,168,185),('Предст. заказ.',168,180,202,185),
    *[('',x,185,x+w,195) for x,w in ((24,10),(58,10),(91,10),(124,10),(158,10),(192,10))],*[('',x,190,x+w,195) for x,w in ((0,24),(34,24),(68,23),(101,23),(134,24),(168,24))],
    ('Изменения внес',0,195,43,200),('',43,195,68,200),('',68,195,91,200),('Контрольную копию исправил',91,195,158,200),('',158,195,179,200),('',179,195,202,200)]

def notice_catalog200():
    base=project_base(rootfile());files=snapshot['files'];catalog={}
    for r in snapshot['rows']:
        for key in notice_docs200(r):
            path=Path(files[key])
            doc=catalog.setdefault(key,dict(key=key,path=notice_rel200(path,base),name=path.name,variants=[]))
            mark=str(r.get('mark') or '').strip()
            if not mark or mark in ('—','-'):continue
            # Use the document suffix only when it is part of the actual designation.
            if path.suffix.lower()=='.cdw' and not mark.upper().endswith('СБ') and re.match(re.escape(mark)+r'\s*СБ(?=$|[\s\-_.])',path.stem,re.I):
                mark+='СБ'
            variant=dict(mark=mark,title=str(r.get('name') or '').strip())
            if variant not in doc['variants']:doc['variants'].append(variant)
    return dict(files=list(catalog.values()),form=notice_form200,words=notice_words200,frame=NOTICE_FRAME200,
        text=dict(box=NOTICE_BOX200,corner=NOTICE_CORNER200,letters=NOTICE_LETTER200,thick=NOTICE_THICK200,other=NOTICE_UNKNOWN200,slant=NOTICE_SLANT200,
                  up=NOTICE_UP200,down=NOTICE_DOWN200,fraction=NOTICE_FRACTION200,tab=NOTICE_TAB200,para=NOTICE_PARA200,place=NOTICE_PLACE200,font=NOTICE_FONT200))

def notice_details200(values):
    require(isinstance(values,dict),'Не удалось прочитать поля извещения')
    out={}
    for field,_,*bounds,limit in notice_form200:
        if not limit or field in ('number','name','izm'):continue
        text=str(values.get(field) or '').replace('\r\n','\n').replace('\t','    ')
        if field!='content':text=text.strip()
        require(len(text)<=limit and all(ch=='\n' or ord(ch)>=32 for ch in text),'Проверьте текст извещения')
        out[field]=text
    # Older drafts have the field «Листы и зоны». It is not on the form, the editor moves it into the content.
    old=str(values.get('sheets') or '').strip()
    require(len(old)<=300 and all(ch=='\n' or ord(ch)>=32 for ch in old),'Проверьте текст извещения')
    out['sheets']=old
    if out['date']:time.strptime(out['date'],'%Y-%m-%d')
    links=values.get('links',[])
    require(isinstance(links,list) and len(links)<=1200,'Проверьте ссылки в тексте')
    encoded=out['content'].encode('utf-16-le')
    runs=values.get('runs',[]);align=values.get('align',[])
    require(isinstance(runs,list) and isinstance(align,list) and len(align)<=out['content'].count('\n')+1 and
            all(a in (0,1,2) for a in align),'Неверное выравнивание')
    end=0
    for a,b,f in runs:
        require(all(type(x) is int for x in (a,b,f)) and end<=a<b<=len(encoded)//2 and 0<=f<64,'Проверьте форматирование текста')
        end=b
    if runs:out['runs']=runs
    if any(align):out['align']=align
    paras,block=notice_paras200(values,out['content'].count('\n')+1)
    if any(paras):out['paras']=paras
    if block:out['block']=block
    out['links']=[];end=0
    for ref in links:
        start=ref['start'];mark=ref['mark'];path=ref['path']
        require(isinstance(start,int) and start>=end and 0<len(mark)<=200 and 0<len(path)<=1000 and
                encoded.startswith(mark.encode('utf-16-le'),start*2),'Обозначение в тексте изменилось')
        end=start+len(mark.encode('utf-16-le'))//2
        out['links'].append(dict(start=start,mark=mark,path=path))
    return out

def notice_draft200(params):
    import uuid
    saved=notice_groups_read200()
    require(params.get('rev')==saved['rev'],'Список изменён в другом окне. Обновите извещения.')
    uid=params.get('id')
    item=next((x for g in saved['groups'] for x in g['items'] if x['id']==uid),None)
    require(not uid or item is not None,'Извещение уже удалено')
    title=str(params.get('name') or '').strip()
    number=str(params.get('number') or '').strip()
    require(0<len(title)<=200 and len(number)<=100,'Проверьте название и номер')
    izm=int(params.get('izm',0))
    require(1<=izm<=99,'Номер изменения от 1 до 99')
    base=project_base(rootfile())
    paths={notice_rel200(snapshot['files'][k],base) for row in snapshot['rows'] for k in notice_docs200(row)}
    if item:paths.update(item['docs'])
    docs=list(dict.fromkeys(params.get('docs') or []))
    require(0<len(docs)<=100 and all(d in paths for d in docs),'Выберите документы текущего проекта')
    if not item:
        item=dict(id=uuid.uuid4().hex[:12],mark='')
        saved['groups'].insert(0,dict(id=uuid.uuid4().hex[:12],name=title,created=time.strftime('%Y-%m-%d'),items=[item]))
    item.update(name=title,number=number,izm=izm,docs=docs,details=notice_details200(params.get('details',{})))
    return dict(notice_groups_write200(saved),edited=item['id'])

def notice_proof_bytes200(item):
    """The review PDF repeats the sheet КОМПАС would print. Only the words in the upper margin and the list of documents below are its own."""
    import fitz
    fields=notice_details200(item.get('details',{}))
    folder=Path(os.environ.get('WINDIR','C:/Windows'))/'Fonts'
    path=next((p for p in (folder/n for n in ('GOST_A.TTF','GOST Common.ttf','arial.ttf')) if p.is_file()),folder/'arial.ttf')
    face=fitz.Font(fontfile=str(path));spare=folder/'arial.ttf'
    fields.update(name=item['name'],number=item['number'],izm=str(item['izm']))
    if fields['date']:fields['date']=time.strftime('%d.%m.%Y',time.strptime(fields['date'],'%Y-%m-%d'))
    mm=72/25.4;ox,oy,wide,tall=NOTICE_FRAME200
    def width(text,h):return sum(NOTICE_LETTER200.get(c,NOTICE_UNKNOWN200) for c in text)*h
    def lines(text,room,h):
        for paragraph in text.split('\n'):
            row=''
            for word in re.findall(r'\S+\s*|\s+',paragraph):
                while row and width((row+word).rstrip(),h)>room:
                    yield row
                    row=''
                while width(word.rstrip(),h)>room and len(word)>1:
                    n=max(1,int(len(word)*room/width(word,h)));yield word[:n]
                    word=word[n:]
                row+=word
            yield row
    cells={};overflow=[]
    for key,title,x,y,right,bottom,limit in notice_form200:
        if key=='content' or not limit:continue
        text=fields[key];tail=re.fullmatch(r'(.*\S)[\s-](\d{1,3}/\d{1,3})',text) if key=='number' else None
        for h in (3.5,3,2.5):
            step=h*1.43;rows=[text] if tail or key=='date' else list(lines(text,right-x-2,h))
            if len(rows)*step<=bottom-y+.3:break
        else:
            overflow.append(title+' — '+text);rows=['*']
        cells[key]=(h,step,rows,tail)
    plan=notice_layout200(fields);pages=[[]];shift=0
    def split(plan):
        nonlocal shift
        for l in plan['lines']:
            if pages[-1] and l['y']+l['below']-shift>NOTICE_BOX200[3]+.05:
                shift=l['y']-plan['lines'][0]['y'];pages.append([])
            pages[-1].append((l,shift,plan['block']['x']))
    split(plan)
    if overflow:
        # A field that does not fit is printed whole after the content, on a sheet of its own.
        pages.append([]);shift=0
        split(notice_layout200(dict(content='\n'.join('* '+x for x in overflow),block=dict(x=19,t=8,w=175))))
    with fitz.open() as pdf:
        for i,rows in enumerate(pages):
            page=pdf.new_page(width=297*mm,height=210*mm)
            page.insert_font(fontname='NG',fontfile=str(path))
            if spare.is_file():page.insert_font(fontname='NS',fontfile=str(spare))
            def put(x,y,text,h,flags=2):
                """x and the baseline in mm of the sheet. Letters are as wide as in КОМПАС."""
                table=NOTICE_THICK200 if flags&1 else NOTICE_LETTER200;begin=x;size=h*1.4524*mm
                for own,part in itertools_groups200(text,lambda c:c==' ' or bool(face.has_glyph(ord(c)))):
                    need=sum(table.get(c,NOTICE_UNKNOWN200) for c in part)*h
                    font=face if own else fitz.Font(fontfile=str(spare)) if spare.is_file() else face
                    have=font.text_length(part,fontsize=size)/mm or 1;at=fitz.Point(x*mm,y*mm)
                    page.insert_text(at,part,fontname='NG' if own or not spare.is_file() else 'NS',fontsize=size,morph=(at,fitz.Matrix(need/have,0,.268 if flags&2 else 0,1,0,0)),
                                     render_mode=2 if flags&1 else 0,border_width=.03)
                    x+=need
                if flags&4:page.draw_line((begin*mm,(y+.5)*mm),(x*mm,(y+.5)*mm),width=.55)
                return x
            def fraction(x,y,text,h,flags):
                up,low=text.split('/');small=h*NOTICE_FRACTION200[3];table=NOTICE_THICK200 if flags&1 else NOTICE_LETTER200
                size=lambda s:sum(table.get(c,NOTICE_UNKNOWN200) for c in s)*small
                room=max(size(up),size(low));more=NOTICE_FRACTION200[2]*h;lean=.268 if flags&2 else 0
                put(x+more/2+(room-size(up))/2+.803*h*lean,y-.803*h,up,small,flags&3)
                put(x+more/2+(room-size(low))/2-.348*h*lean,y+.348*h,low,small,flags&3)
                page.draw_line(((x+more/2+.5*h*lean)*mm,(y-.5*h)*mm),((x+more/2+room+.5*h*lean)*mm,(y-.5*h)*mm),width=.6)
                return x+room+more
            def centre(x,y,right,bottom,text,h,step,left=False):
                rows=text if isinstance(text,list) else text.split('\n')
                for j,row in enumerate(rows):
                    row=row.strip();size=min(h,h*(right-x-.6)/max(.1,width(row,h)))
                    put(ox+(x+.7 if left else (x+right-width(row,size))/2),oy+(y+bottom)/2+(j-(len(rows)-1)/2)*step+size/2,row,size)
            put(ox+wide-width('ДЛЯ ПРОВЕРКИ',3.5)-1,oy-.8,'ДЛЯ ПРОВЕРКИ',3.5)
            names=' · '.join(Path(p).name for p in item['docs'])
            names='Документы: '+(names if width(names,2.5)<wide-22 else names[:int(len(names)*(wide-24)/width(names,2.5))]+'…')
            put(ox,oy+tall+3.7,names,2.5)
            page.draw_rect(((ox)*mm,oy*mm,(ox+wide)*mm,(oy+tall)*mm),width=1.4)
            for title,x,y,right,bottom in notice_words200:
                page.draw_rect(((x+ox)*mm,(y+oy)*mm,(right+ox)*mm,(bottom+oy)*mm),width=.9)
                if title:centre(x,y,right,bottom,title,3.5 if bottom-y>5.5 or '\n' not in title else 3,5)
            for key,title,x,y,right,bottom,_ in notice_form200:
                page.draw_rect(((x+ox)*mm,(y+oy)*mm,(right+ox)*mm,(bottom+oy)*mm),width=.9)
                if key in ('page','pages'):
                    if key=='pages' or len(pages)>1:centre(x,y,right,bottom,str(i+1 if key=='page' else len(pages)),3.5,5)
                elif key!='content':
                    h,step,parts,tail=cells[key]
                    if tail:
                        small=max(width(s,h*2/3) for s in tail[2].split('/'))+NOTICE_FRACTION200[2]*h
                        ratio=min(1,(right-x-1)/(width(tail[1],h)+small));h*=ratio
                        begin=ox+(x+right-(width(tail[1],h)+small*ratio))/2;base=oy+(y+bottom)/2+h/2
                        fraction(put(begin,base,tail[1],h),base,tail[2],h,2)
                    else:centre(x,y,right,bottom,parts,h,step,key in NOTICE_LEFT200)
            left,top=NOTICE_BOX200[:2]
            for l,down,bx in rows:
                x=left+l['x'];y=top+l['y']-down
                if l['label']:put(left+bx+l['label'][2],y,l['label'][0],NOTICE_HEIGHT200[l['label'][1]>>3&3],l['label'][1])
                for s,f in l['runs']:
                    h=NOTICE_HEIGHT200[f>>3&3]
                    x=fraction(x,y,s,h,f) if f&32 else put(x,y,s,h,f)
        pdf.subset_fonts()
        return pdf.tobytes(garbage=4,deflate=True)

def itertools_groups200(text,key):
    from itertools import groupby
    return [(k,''.join(g)) for k,g in groupby(text,key)]

def notice_proof200(params):
    import fitz
    saved=notice_groups_read200()
    require(saved['rev']==params.get('rev'),'Извещение изменилось. Откройте его заново.')
    item=next((x for g in saved['groups'] for x in g['items'] if x['id']==params.get('id')),None)
    require(item,'Извещение не найдено')
    blob=notice_proof_bytes200(item)
    if params['action']=='draft-preview':
        with fitz.open(stream=blob,filetype='pdf') as pdf:
            index=max(0,min(len(pdf)-1,int(params.get('page',0))))
            image=pdf[index].get_pixmap(matrix=fitz.Matrix(1.5,1.5)).tobytes('png')
            return dict(page=index,count=len(pdf),image=base64.b64encode(image).decode('ascii'))
    require(native is not None,'Сохранение PDF доступно в программе')
    import webview
    picked=native.create_file_dialog(webview.SAVE_DIALOG,save_filename='Проверка извещения.pdf',file_types=('PDF (*.pdf)',))
    if not picked:return dict(cancel=True)
    path=Path(picked if isinstance(picked,str) else picked[0])
    if not path.suffix:path=path.with_suffix('.pdf')
    require(path.suffix.lower()=='.pdf','Выберите файл PDF')
    try:
        with path.open('xb') as stream:stream.write(blob)
    except FileExistsError:raise ValueError('Такой файл уже есть. Выберите новое имя.')
    return dict(file=str(path))
