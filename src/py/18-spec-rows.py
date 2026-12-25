
# Rows of a SPW that come from the assembly and rows typed by hand (docs/SPEC-API.md, «Удаление и правка строк»).
# A row typed by hand lives in the SPW: its texts and its section are changed in its base object, it is deleted there. A row
# of the assembly comes back at the next opening, so it is taken out at its source: «Создавать объекты спецификации» of the
# component is switched off in the assembly. Switched on again, the row returns with the same key.
ROW_FIELDS200={v:k for k,v in ADDED_FIELDS200.items()}

def row_title200(r):return ' '.join(re.sub(r'@/|\n',' ',str(r.get('name') or r.get('mark') or 'без названия')).split())

def bases200(sd):
    """The base objects of a description with their texts: they are what is edited, the rows of the sheet only show them."""
    out=[]
    for o in CastTo(sd,'ISpecificationDescription').BaseObjects or ():
        if o.ObjectType!=1:continue
        x=spec_columns190(o)
        out.append(dict(o=o,key=str(o.UniqueMetaObjectKey or ''),section=int(o.Section or 0),pos=x['pos'],mark=x['mark'],name=x['full']))
    return out

def row_bases200(bases,section,pos,mark,name):
    """The base objects shown as one row: a fastener used four times has four."""
    named=[b for b in bases if b['section']==section and bare_text200(b['name'])==bare_text200(name)];mine=bare_text200(mark)
    same=[b for b in named if bare_text200(b['mark'])==mine]
    # «-01» on the sheet may be the whole designation in the base object; then only the position tells the row.
    return [b for b in same if b['pos']==pos] or same or [b for b in named if mine and pos and b['pos']==pos and bare_text200(b['mark']).endswith(mine)]

def row_find200(sd,job):
    """{index of a printed row: (its object on the sheet, position, mark, name)}."""
    section=int(job['section']);items=number_objects200(sd,section);objects=number_texts200(items)
    _,ids=number_target200(objects,job['rows'],[],True);byref={ref:o for ref,_,o in items};text={x[0]:x[1:] for x in objects};out={}
    for i,ref in ids.items():
        cell=byref[ref].Columns.Column(3,1,0)
        out[i]=(byref[ref],str(cell.Text.Str or '').strip() if cell else '',*text[ref])
    return out

def rows_plan200(sd,jobs,tied):
    """What becomes of the deleted, edited and moved rows. tied: the keys of the rows that the assembly gives.
    hide: {key: title}; gone: [(object, title)]; edits: [(bases, patch, title, job, index)]; moved: {(section, index): bases};
    skipped: why an edit is not written."""
    bases=bases200(sd);found={id(job):row_find200(sd,job) for job in jobs};by_section={int(job['section']):job for job in jobs}
    out=dict(hide={},gone=[],edits=[],moved={},skipped=[],missed=[])
    def look(job,i):
        hit=found[id(job)].get(i)
        if not hit:return None,[]
        return hit[0],row_bases200(bases,int(job['section']),*hit[1:])
    for job in jobs:
        for i in job.get('gone') or []:
            title=row_title200(job['rows'][i]);o,own=look(job,i)
            if not o:out['missed'].append(title);continue
            keys=[b['key'] for b in own if b['key'] in tied]
            if keys:out['hide'].update({k:title for k in keys})
            else:out['gone'].append((o,title))
        for e in job.get('edits') or []:
            title=row_title200(job['rows'][e['i']]);o,own=look(job,e['i'])
            require(o and own,'Строка не найдена в СП КОМПАСа: '+title+'. Обновите СП и повторите.')
            if any(b['key'] in tied for b in own):out['skipped'].append(title+' · строка приходит из сборки, эти графы меняются в модели')
            else:out['edits'].append((own,e['patch'],title,job,e['i']))
        for m in job.get('moved') or []:
            old=by_section.get(int(m['section']));title=row_title200(job['rows'][m['i']])
            o,own=look(old,m['from']) if old else (None,[])
            require(o and own,'Строка не найдена в СП КОМПАСа: '+title+'. Обновите СП и повторите.')
            if any(b['key'] in tied for b in own):out['skipped'].append(title+' · раздел этой строки задаётся в сборке: кнопка «Записать» над таблицами')
            else:out['moved'][int(job['section']),m['i']]=own
    return out

def rows_check200(jobs):
    """The lists of the page: the indexes stand for its own rows, the texts are short and have no control characters."""
    sections={int(job['section']):job for job in jobs}
    def text(patch):
        require(isinstance(patch,dict) and patch and set(patch)<=set(ROW_FIELDS200),'Неизвестная графа')
        for v in patch.values():require(isinstance(v,str) and len(v)<=2000 and not re.search(r'[\x00-\x09\x0b-\x1f]',v),'Проверьте длину и символы в правке строки')
    def one_line(mark,r):
        # КОМПАС keeps the line breaks of a designation but prints it as one line (docs/SPEC-API.md).
        require('\n' not in str(mark or ''),'КОМПАС печатает обозначение одной строкой. Уберите перенос строки: '+row_title200(r))
    for job in jobs:
        n=len(job['rows']);index=lambda i:type(i) is int and 0<=i<n
        for k in ('gone','away'):require(isinstance(job.get(k) or [],list) and all(map(index,job.get(k) or [])),'Неверный список строк')
        for e in job.get('edits') or []:require(isinstance(e,dict) and index(e.get('i')),'Неверный список правок');text(e.get('patch'));one_line(e['patch'].get('mark'),job['rows'][e['i']])
        for m in job.get('moved') or []:
            old=sections.get(m.get('section')) if isinstance(m,dict) else None
            require(old and index(m.get('i')) and m['i'] in (job.get('added') or []) and type(m.get('from')) is int and 0<=m['from']<len(old['rows']),'Неверный список перенесённых строк')
        moved={m['i'] for m in job.get('moved') or []}
        for i in job.get('added') or []:
            if index(i) and i not in moved:one_line(job['rows'][i].get('mark'),job['rows'][i])

def rows_touch200(jobs):return any(job.get(k) for job in jobs for k in ('gone','edits','moved'))

def rows_drop200(jobs,plan):
    """The rows that leave their section are not looked for any more, a moved row that stays is no new row."""
    for job in jobs:
        section=int(job['section']);stay=[m for m in job.get('moved') or [] if (section,m['i']) not in plan['moved']]
        for i in (job.get('gone') or [])+(job.get('away') or [])+[m['i'] for m in stay]:job['rows'][i]=dict(mark='',name='')
        lost={m['i'] for m in stay};job['added']=[i for i in job.get('added') or [] if i not in lost]
        job['spaced']=[i for i in job.get('spaced') or [] if job['rows'][i].get('mark') or job['rows'][i].get('name')]

def rows_write200(plan):
    """The rows typed by hand: deleted and edited in the open SPW. The moved ones are written by number_added200."""
    for o,title in plan['gone']:require(CastTo(o,'ISpecificationObject').Delete(),'КОМПАС не удалил строку: '+title)
    for own,patch,title,job,i in plan['edits']:
        row_fill200(own,patch,title)
        job['rows'][i]={**job['rows'][i],**{k:v for k,v in patch.items() if k in ('mark','name')}}

def row_fill200(own,patch,title):
    for b in own:
        for k,v in patch.items():
            column=b['o'].Columns.Column(ROW_FIELDS200[k],1,0)
            require(column or not v,'В этом разделе СП нет такой графы: '+title)
            if column:column.Text.Str=v
        require(b['o'].Update(),'КОМПАС не изменил строку: '+title)

def asm_keys200(asm,docs):
    with document(asm,docs) as d:
        descs=CastTo(d,'IKompasDocument').SpecificationDescriptions
        return {b['key'] for k in range(descs.Count or 0) for b in bases200(descs.Item(k)) if b['key']}

def off_rows200(owner,show):
    """The components of the owner that the page wants back in the specification."""
    byid={r['uid']:r for r in snapshot['rows']};out=[]
    for uid in show or []:
        r=byid.get(uid);require(r and r.get('parent')==owner['id'],'Компонент не из этой сборки. Перечитайте проект.');out.append(r)
    return out

def asm_rows200(asm,owner,hide,show,docs):
    """Switches the rows of the components off (hide: {key: title}) and on (show: rows of the table) in the assembly and saves
    it. Returns [(file, name, mark, off)] of the changed components."""
    own=asm not in docs
    d=app.Documents.Open(str(asm),False,False) if own else docs[asm]
    if not d or Path(d.PathName)!=asm:raise ValueError(not_open200(asm))
    done=[]
    try:
        require(not d.ReadOnly,'Только чтение: '+asm.name)
        start=CastTo(CastTo(d,'IKompasDocument3D').TopPart,'IEmbodimentsManager').CurrentEmbodimentIndex
        t=useemb(d,owner['emb'] or 0);sd=CastTo(d,'IKompasDocument').SpecificationDescriptions.Active;left=dict(hide);parts=components46(t)
        require(sd,'В сборке нет описания спецификации')
        for x in parts:
            if not hide or not x.CreateSpcObjects:continue
            keys={str(o.UniqueMetaObjectKey or '') for o in sequence46(sd.GetSpecificationObjectsForGeom(x,0,0))}
            if not keys&set(hide):continue
            require(keys<=set(hide),'Компонент даёт и другие строки СП: '+str(x.Name))
            x.CreateSpcObjects=False
            require(x.Update() and not x.CreateSpcObjects,'КОМПАС не убрал строку: '+str(x.Name))
            for k in keys:left.pop(k,None)
            done.append((x.FileName or '',x.Name or '',x.Marking or '',True))
        require(not left,'Не найден компонент строки: '+', '.join(sorted(set(left.values())))+'. Уберите её в КОМПАСе.')
        for r in show:
            items=[x for x in parts if not x.CreateSpcObjects and (Path(x.FileName or '')==Path(r['filename']) if r['file'] else (x.FileName or '')==r['filename']) and (x.Name or '')==r['name'] and (x.Marking or '')==r['mark']]
            require(items,'Не найден компонент: '+r['name'])
            for x in items:
                x.CreateSpcObjects=True
                require(x.Update() and x.CreateSpcObjects,'КОМПАС не вернул строку: '+r['name'])
                done.append((x.FileName or '',x.Name or '',x.Marking or '',False))
        useemb(d,start)
        require(CastTo(d,'IKompasDocument3D').RebuildDocument(),'Не удалось перестроить '+asm.name)
        d.Save();require(not d.Changed,'Не удалось сохранить '+asm.name)
    finally:
        if own:d.Close(0)
    return done

def off_marks200(owner,done):
    """The table learns which components give no row (noSpec200 of 02-scan.py). Returns {uid: off}."""
    byid={r['id']:r for r in snapshot['rows']};out={}
    for r in snapshot['rows']:
        p=byid.get(r.get('parent'))
        if not p or p['filename']!=owner['filename'] or p['emb']!=owner['emb']:continue
        for file,name,mark,off in done:
            if (r['name'],r['mark'])!=(name,mark) or (Path(r['filename'])!=Path(file) if r['file'] else r['filename']!=file):continue
            if off:r['noSpec200']=True
            else:r.pop('noSpec200',None)
            out[r['uid']]=off
    return out

def lead_left200(name,before,after,gone):
    """The leaders of the rows that are no longer in the SPW. КОМПАС leaves them on the drawing with the old number."""
    return [name+': выноска «'+b['pos']+'» ('+b['view']+') осталась, а строки «'+gone[b['pos']]+'» в СП больше нет. Удалите выноску в КОМПАСе'
            for b in before if b['pos'] in gone and any(a['view']==b['view'] and a['pos']==b['pos'] for a in after)]
