# The journal of notices («извещения», stage 1, the user's request of 2026-12-23): which notices the project has, what documents each
# one changes and where the two disagree. It only reads. КОМПАС is not needed: the cells of a title block are taken from the file.
# A CDW and a SPW are zip files; «Contents» is a row of zlib streams. A cell is its number (u16, the two top bits are flags) and a text
# (u32 length, UTF-16). In a CDW the text stands after the number, in a SPW before it. \x01a\x01b\x01 is the fraction a/b.
JOURNAL_CDW200=re.compile(rb'(.{2})\x00\x00\x01.\x00{7}',re.S)
JOURNAL_SPW200=re.compile(rb'(.{2}).{4}\x00\x01.\x01\x00{7}\x01',re.S)
JOURNAL_MARK200=re.compile(r'[А-ЯЁA-Z]{2,5}\.\d{6}\.\d{3}(?:-\d{2,3}(?!\d))?(?:\s?(?:[А-ЯЁ]{2}\d?|Э\d)(?![а-яёА-ЯЁ]))?')
journal_cache200={}   # path: (version, what was read)

def journal_streams200(p):
    import zipfile,zlib
    with zipfile.ZipFile(p) as z:raw=z.read('Contents')
    out=[];i=0
    while (k:=raw.find(b'\x78\x9c',i))>=0:
        one=zlib.decompressobj()
        try:out.append(one.decompress(raw[k:]));i=len(raw)-len(one.unused_data) if one.eof else k+2
        except zlib.error:i=k+2
    return out

def journal_text200(b,i,mark=False):
    """The text at this very place: (text, end), or None. mark: a designation, marks of КОМПАС itself may stand after it."""
    if i+4>len(b):return None
    n=int.from_bytes(b[i:i+4],'little')
    if not 0<n<3000 or i+4+2*n>len(b):return None
    s=b[i+4:i+4+2*n].decode('utf-16-le','replace')
    if mark:
        bare=re.sub(r'[^ -~Ѐ-ԯ]','',s)
        if JOURNAL_MARK200.match(bare):return bare,i+4+2*n
    return (s,i+4+2*n) if all(' '<=c<'\u0100' or '\u0370'<=c<'\u0530' or '\u2000'<=c<'\u2300' or '\x01'<=c<='\x0d' for c in s) else None
def journal_texts200(b):
    out=[];i=0
    while i<len(b)-4:
        got=journal_text200(b,i)
        if got:out.append(got[0]);i=got[1]
        else:i+=1
    return out
def journal_plain200(s):
    return ' '.join(re.sub(r'[\x01-\x08]','',re.sub(r'\x01(\d+)\x01(\d+)\x01',r'-\1/\2',s)).split())

def journal_cells200(p,streams=None):
    """{number of the cell: [texts, sheet by sheet]}."""
    cells={};spw=Path(p).suffix.lower()=='.spw'
    for b in streams if streams is not None else journal_streams200(p):
        last=None;hits=[]
        for m in (JOURNAL_SPW200 if spw else JOURNAL_CDW200).finditer(b):
            raw=int.from_bytes(m[1],'little');cell=raw&0x3fff;after=journal_text200(b,m.end(),not spw and cell==2)
            got,last=(last if spw else after),after
            if got:hits.append((raw,cell,journal_plain200(got[0])))
        # A cell filled from the model has no flags: it counts only in the stream of the title block, the one with the signatures.
        stamp=any(raw&0xC000 and 110<=cell<190 for raw,cell,_ in hits)
        for raw,cell,text in hits:
            if raw&0xC000 or cell>10000 or stamp and (cell==2 or 140<=cell<190):cells.setdefault(cell,[]).append(text)
    return cells

def journal_read200(p):
    """What the journal needs of one file: the designation, the changes named in it and, for a notice, its own words."""
    version=pathstat(p);saved=journal_cache200.get(str(p))
    if saved and saved[0]==version:return saved[1]
    streams=journal_streams200(p);cells=journal_cells200(p,streams);spw=p.suffix.lower()=='.spw'
    first=lambda k:next((x for x in cells.get(k,[]) if x),'')
    looks=lambda x:bool(x) and len(x)<=60 and bool(re.search(r'\d',x))
    changes=[dict(number=x,izm=first(140+n),sheets=first(150+n),date=first(180+n)) for n in range(5) for x in dict.fromkeys(cells.get(160+n,[])) if looks(x)]
    register=[dict(number=x,izm=first(k-6),row=(k-10000)//10) for k in sorted(cells) if 10010<=k<10300 and k%10==6 for x in cells[k][:1] if looks(x)]
    notice=None
    if not spw and any('Извещен'.encode('utf-16-le') in b for b in streams):
        # The words of the notice lie between the layer and the view of the system.
        texts=next((x for x in map(journal_texts200,streams) if 'Системный слой' in x),[])
        end=texts.index('Системный вид') if 'Системный вид' in texts else len(texts)
        # Every paragraph is followed by its font; what stands after the last font is the name of the view.
        lines=texts[texts.index('Системный слой')+1 if texts else 0:end];font=lambda x:re.match(r'GOST|ГОСТ тип|Arial|Times',x)
        while lines and not font(lines[-1]):lines.pop()
        lines=[journal_plain200(x) for x in lines if not font(x)]
        notice=dict(number=first(2),date=first(204),reason=first(210),code=first(211),stock=first(213),**journal_body200([x for x in lines if x]))
    data=dict(mark=first(2),changes=changes,register=register,notice=notice)
    journal_cache200[str(p)]=(version,data)
    return data

def journal_body200(lines):
    """The lines of «Содержание изменения» → the documents that are changed, cancelled and brought in."""
    items=[]
    for x in lines:
        # A new point begins with its number, with «Примечание» or names a document to be replaced; any other line goes on.
        if not items or re.match(r'\d+\s+\D|П\s?р\s?и\s?м\s?е\s?ч',x) or re.search(r'заменить',x,re.I):items.append(x)
        else:items[-1]+=' '+x
    found=dict(change=[],cancel=[],add=[])
    for x in items:
        kind='cancel' if re.search(r'аннулир',x,re.I) else 'add' if re.search(r'введ[её]н|ввести|выпустить',x,re.I) else 'change' if re.search(r'заменить|изменить',x,re.I) else ''
        if kind:found[kind]+=[m for m in dict.fromkeys(JOURNAL_MARK200.findall(x)) if m not in found[kind]]
    return dict(text=items,**found)

def journal_bare200(mark):return re.sub(r'[^0-9a-zа-яё]','',str(mark or '').casefold()).translate(NOTICE_LATIN200)
def journal_split200(number):
    """«АШСД.34-2026-7/11» → the set «АШСД.34-2026», 7, 11. A notice without a set stands alone."""
    s=re.sub(r'(20\d\d)\s+(?=\d)',r'\1-',str(number)).strip();m=re.match(r'(.+?-\d{4})-(\d+)(?:\s*[/\\]\s*(\d+))?$',s)
    return (m[1],int(m[2]),int(m[3] or 0)) if m else (s,0,0)

def notice_journal200():
    from collections import Counter
    root=rootfile();base=project_base(root);notices={};papers=[];files=[];failed=[]
    parts=lambda p:p.relative_to(base).parts[:-1]
    folder=lambda p:'«'+(str(p.parent.relative_to(base)) if p.parent!=base else 'папка проекта')+'»'
    for entry in files_scan(base):
        p=Path(entry.path);ext=p.suffix.lower()
        if ext not in NOTICE_EXT200 and ext!='.spw' or entry.is_dir() or notice_old200(parts(p),p.stem):continue
        if ext not in ('.cdw','.spw'):files.append(p);continue
        try:data=journal_read200(p)
        except Exception as e:failed.append(dict(name=p.name,why=str(e) or type(e).__name__));continue
        if data['notice']:notices.setdefault(notice_key200(p.stem),[]).append((p,data['notice']))
        elif data['mark']:papers.append((p,data))
    cited={};by={}   # the key of the notice: {file: (data, the number as it is written)}; the designation: [(file, data)]
    for p,data in papers:
        by.setdefault(journal_bare200(data['mark']),[]).append((p,data))
        for x in data['changes']+data['register']:cited.setdefault(notice_key200(x['number']),{}).setdefault(p,(data,x['number']))
    totals={}
    for rows in cited.values():
        for _,number in rows.values():
            name,_,total=journal_split200(number)
            if total:totals.setdefault(notice_key200(name),Counter())[total]+=1
    totals={k:c.most_common(1)[0][0] for k,c in totals.items()}
    used={}
    for r in snapshot['rows']:
        if not r.get('excluded') and r.get('mark'):used.setdefault(journal_bare200(r['mark']),r)
    sets={}
    for key in dict.fromkeys([*notices,*cited]):
        shown=next((x[1] for x in cited.get(key,{}).values()),None) or notices[key][0][0].stem
        name,n,_=journal_split200(shown);group=notice_key200(name);want=totals.get(group,0);issues=[];docs=[]
        say=lambda level,text:issues.append(dict(level=level,text=text))
        def doc(p,data,state,text):docs.append(dict(notice_file200(p,base),mark=data['mark'],state=state,text=text))
        # «Извещения» first (the user's rule), but the set that the documents name goes before it: a former set may lie there.
        have=sorted(notices.get(key,[]),key=lambda x:(bool(want) and journal_split200(x[1]['number'])[2]!=want,notice_place200(parts(x[0]),x[0].parent==root.parent)))
        main=have[0] if have else None;match=notice_match200(shown);others=[p for p in files if match(p.stem)]
        pdf=next((p for p in others if p.suffix.lower()=='.pdf'),None);word=next((p for p in others if p.suffix.lower()!='.pdf'),None)
        body=main[1] if main else dict(number='',date='',reason='',text=[],change=[],cancel=[],add=[])
        if main:
            inner=journal_split200(body['number'])
            if n and (notice_key200(inner[0]),inner[1])!=(group,n):say('warn','В рамке извещения номер «'+body['number']+'», а файл называется «'+main[0].stem+'»')
            elif want and inner[2] and inner[2]!=want:say('warn','В рамке «из '+str(inner[2])+'», а в документах «из '+str(want)+'»')
            if not body['change']+body['cancel']+body['add']:say('warn','В тексте извещения не нашлось обозначений документов')
            if not pdf:say('warn','PDF извещения нет')
        elif not word:say('warn' if pdf else 'bad','Есть только PDF, файла CDW нет' if pdf else 'Файла извещения в проекте нет')
        for mark in body['change']:
            same=by.get(journal_bare200(mark),[]);hit=any(p in cited.get(key,{}) for p,_ in same)
            if not same:say('warn','Документа '+mark+' нет среди чертежей и СП проекта')
            for p,data in same:
                here=lambda rows:any(notice_key200(x['number'])==key for x in rows)
                stamp,reg=here(data['changes']),here(data['register'])
                later=next((x['number'] for x in data['changes'] if notice_key200(x['number'])!=key and str(x['izm']).isdigit() and int(x['izm'])>1),'')
                if stamp and data['register'] and not reg:doc(p,data,'warn','В штампе есть, в листе регистрации нет')
                elif stamp:doc(p,data,'ok','Внесено')
                elif later:doc(p,data,'ok','Позже документ меняли ещё: '+later)
                elif reg:doc(p,data,'warn','В листе регистрации есть, в штампе нет')
                elif hit:doc(p,data,'warn','Ещё один файл с тем же обозначением, извещение в него не внесено')
                else:doc(p,data,'bad','В штампе нет этого извещения')
        seen={d['key'] for d in docs}
        for p,(data,_) in cited.get(key,{}).items():
            if ident(str(p).casefold()) not in seen:doc(p,data,'warn' if main else 'ok','Извещение внесено, но в его тексте этого документа нет' if main else 'Ссылается на это извещение')
        for mark in body['cancel']:
            r=used.get(journal_bare200(mark))
            if r and mark not in body['add']:say('warn',(mark+' '+str(r.get('name') or '')).strip()+': документ аннулирован, а деталь есть в составе сборки')
        for number in sorted({x[1] for x in cited.get(key,{}).values() if re.search(r'20\d\d\s+\d',x[1])}):say('warn','Номер записан без дефиса: «'+number+'»')
        for p,x in have[1:]:
            # A former set is told of once, above the list.
            if want and journal_split200(x['number'])[2] not in (0,want):continue
            if (x['number'],x['change'])!=(body['number'],body['change']):say('warn','В '+folder(p)+' лежит другое: «'+x['number']+'», '+(', '.join(x['change']) or 'без обозначений'))
        file=main[0] if main else word or pdf
        sets.setdefault(group,dict(name=name,total=want,items=[]))['items'].append(dict(key=key,n=n,number=name+('-'+str(n) if n else ''),issues=issues,docs=docs,
            file=notice_file200(file,base) if file else None,
            izm=max((int(x['izm']) for data,_ in cited.get(key,{}).values() for x in data['changes'] if notice_key200(x['number'])==key and str(x['izm']).isdigit()),default=0),pdf=notice_file200(pdf,base) if pdf and pdf!=file else None,**{k:body[k] for k in ('date','reason','text','change','cancel','add')}))
    out=sorted(sets.items(),key=lambda x:x[1]['name'],reverse=True)
    for group,s in out:
        s['items'].sort(key=lambda x:x['n']);s['issues']=[];want=s['total'];numbers={x['n'] for x in s['items'] if x['n']}
        frames=[(p,journal_split200(x['number'])[2]) for k in notices for p,x in notices[k] if notice_key200(journal_split200(p.stem)[0])==group]
        s['total']=total=want or max((t for _,t in frames),default=0)
        lack=[str(n) for n in range(1,total+1) if numbers and n not in numbers]
        if lack:s['issues'].append('Комплект из '+str(total)+', нет извещений: '+', '.join(lack))
        former=[(p,t) for p,t in frames if want and t and t!=want]
        if former:s['issues'].append('В '+', '.join(dict.fromkeys(folder(p) for p,_ in former))+' лежит прежний комплект: в рамках «из '+'», «из '.join(str(t) for t in sorted({t for _,t in former}))+'». Документы ссылаются на комплект из '+str(want)+', поэтому сверено с ним')
    return dict(sets=[s for _,s in out],base=str(base),papers=len(papers),failed=failed)
