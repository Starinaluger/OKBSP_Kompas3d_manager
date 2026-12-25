
# Диагностика «СП ↔ СБ» по ключам, только чтение (docs/SPEC-API.md, «Выноска → строка СП по ключу»).
# Таблица соответствий одной спецификации: строки SPW, СП на листе сборочного чертежа (описание в CDW) и позиционные
# выноски. Связь выноски со строкой берётся у КОМПАСа (BaseObjects.GetSpecificationObjectsForGeom), а не по номеру:
# так видна и перестановка двух позиций, при которой набор цифр тот же.
# match190 — чистое сопоставление без КОМПАСа (его проверяют tests/test_sb_check.py), sb_check190 — чтение файлов.

LEVELS190={'error':0,'warn':1,'unchecked':2,'info':3}
LINK190=re.compile(r'\^\(#\d+~([^)]*)\)')

def spw_pairs190(view,base):
    """Ties the visible rows (Objects) of a SPW to its base objects (BaseObjects). One visible row gathers several base
    objects, one for each source in the assembly (4 for «Винт-барашек» поз. 5 of «Скоба с шильдиком»), so a row gets
    all base objects with its section, position and name. Two visible rows alike in all three stay without keys."""
    sig=lambda x:(x.get('section'),x['pos'],x.get('full') or ' '.join(x['name'].split()))
    group={}
    for b in base:group.setdefault(sig(b),[]).append(b['bkey'])
    count={}
    for a in view:count[sig(a)]=count.get(sig(a),0)+1
    return [dict(a,bkeys=group.get(sig(a),[]) if count[sig(a)]==1 else []) for a in view]
def line200(r):return {k:r.get(k) or '' for k in ('section','pos','mark','name')}

def match190(spw,sheets):
    """spw: {name, rows:[{vkey,bkeys,section,pos,mark,name}], attached:bool}; sheets: [{file, attached, complete,
    rows:[{vkey,pos,name}], leaders:[{view, lines:[{text}], bkeys:[...]}]}]. Returns rows of the table and issues."""
    issues=[]
    def issue(kind,level,text,pos='',doc='',view='',**evidence):
        issues.append(dict(kind=kind,level=level,text=text,pos=str(pos or ''),doc=doc,view=view,evidence=evidence))
    # The place of an issue, for the jump to it (58-place200.js): lines of the SPW and leaders of the drawing.
    at=lambda *rs:[line200(r) for r in rs]
    rows=[dict(r,leaders=[],sheet=None) for r in spw['rows']]
    bybase={k:r for r in rows for k in r.get('bkeys') or []}
    numbered=[r for r in rows if r['pos']]
    bypos={}
    for r in numbered:bypos.setdefault(r['pos'],[]).append(r)
    for pos,same in bypos.items():
        if len(same)>1:issue('dup','error','Позиция '+pos+' у нескольких строк СП: '+', '.join(x['name'] for x in same),pos,spw['name'],lines=at(*same))
    unpaired=[r for r in numbered if not r.get('bkeys')]
    if unpaired:issue('nokey','unchecked','У '+str(len(unpaired))+' строк SPW не найден ключ базового объекта: их выноски проверены только по номеру',doc=spw['name'],rows=[r['pos'] for r in unpaired],lines=at(*unpaired))
    if not sheets:issue('nodraw','error','К спецификации не подключён сборочный чертёж, и в проекте не найден CDW с «СБ» этой сборки',doc=spw['name'])
    elif not any(s['attached'] for s in sheets):
        issue('nodraw','error','К спецификации не подключён сборочный чертёж. Ниже сверка с '+', '.join(s['file'] for s in sheets)+' — он найден по имени, связь не доказана',doc=spw['name'])
    for s in sheets:
        dep='warn' if not s['attached'] else None
        lv=lambda level:dep if dep and level=='error' else level
        doc=s['file']
        if not s['complete']:issue('partial','unchecked',doc+': часть видов не прочиталась, выноски могут быть не все',doc=doc)
        # СП на листе: те же строки по ключу видимой строки.
        mine={r['vkey']:r for r in rows if r['vkey']};theirs={r['vkey']:r for r in s['rows'] if r['vkey']}
        if s['rows']:
            for k,t in theirs.items():
                m=mine.get(k)
                if not m:issue('sheet_extra',lv('error'),doc+': на листе строка, которой нет в SPW · поз. '+(t['pos'] or '—')+' · '+t['name'],t['pos'],doc)
                else:
                    m['sheet']=t['pos']
                    if m['pos']!=t['pos']:issue('sheet_pos',lv('error'),doc+': '+m['name']+' · в SPW поз. '+(m['pos'] or '—')+', на листе '+(t['pos'] or '—'),m['pos'],doc,spw=m['pos'],sheet=t['pos'],lines=at(m))
            for k,m in mine.items():
                if k not in theirs and m['pos']:issue('sheet_missing',lv('error'),doc+': строки нет на листе · поз. '+m['pos']+' · '+m['name'],m['pos'],doc,lines=at(m))
        # Выноски: каждая строка полки — к строке СП через ключ, который вернул КОМПАС.
        for l in s['leaders']:
            here=[l['lead']] if l.get('lead') else []
            tied=[bybase[k] for k in l['bkeys'] if k in bybase]
            stray=[k for k in l['bkeys'] if k not in bybase]
            if stray and unpaired:issue('lead_unknown','unchecked',doc+': выноска ('+l['view']+') ссылается на строку, ключ которой не удалось сопоставить',doc=doc,view=l['view'],keys=stray,leads=here)
            elif stray:
                names={x['bkey']:x for x in l.get('brows') or []}
                what=', '.join('«'+names[k]['name']+'» (поз. '+(names[k]['pos'] or '—')+')' if k in names else 'строку' for k in stray)
                issue('lead_orphan',lv('error'),doc+': выноска ('+l['view']+') связана с '+what+', а в этой SPW такой строки нет: деталь удалена, заменена или выноска скопирована',names[stray[0]]['pos'] if stray[0] in names else '',doc,l['view'],keys=stray,leads=here)
            for line in l['lines']:
                text=line['text'].strip()
                ref=LINK190.findall(text)
                shown=[x.strip() for x in ref] if ref else [x for x in re.split(r'[\s,;]+',text) if x]
                for num in shown:
                    hit=[r for r in tied if r['pos']==num]
                    if hit:
                        hit[0]['leaders'].append(dict(doc=doc,view=l['view'],shown=num,linked=bool(ref),lead=l.get('lead') or ''))
                        if not ref:issue('lead_mixed','warn',doc+': на полке ('+l['view']+') номер '+num+' вписан вручную рядом со связанными',num,doc,l['view'],shown=num,leads=here,lines=at(hit[0]))
                    elif ref and len(tied)==1:
                        r=tied[0];r['leaders'].append(dict(doc=doc,view=l['view'],shown=num,linked=True,lead=l.get('lead') or ''))
                        issue('lead_pos',lv('error'),doc+': выноска ('+l['view']+') показывает '+num+', а связанная с ней строка «'+r['name']+'» в SPW — поз. '+(r['pos'] or '—'),r['pos'],doc,l['view'],shown=num,spw=r['pos'],leads=here,lines=at(r))
                    elif ref and tied:
                        issue('lead_pos',lv('error'),doc+': выноска ('+l['view']+') показывает '+num+', такой позиции нет среди её строк: '+', '.join((r['pos'] or '—')+' '+r['name'] for r in tied),num,doc,l['view'],shown=num,spw=[r['pos'] for r in tied],leads=here,lines=at(*tied))
                    elif not ref:
                        same=bypos.get(num)
                        issue('lead_manual',lv('warn'),doc+': номер '+num+' на выноске ('+l['view']+') вписан вручную, связи со строкой нет'+(' · совпадает с поз. '+num+' «'+same[0]['name']+'»' if same else ' · такой позиции в СП нет'),num,doc,l['view'],shown=num,leads=here,lines=at(*(same or [])[:1]))
    if sheets:
        proven=any(s['attached'] for s in sheets)
        for r in numbered:
            if r['section']==5 or any(x['linked'] for x in r['leaders']):continue
            level='info' if r['section'] in (35,40) or r.get('own') else 'error' if proven else 'warn'
            manual=any(i['kind']=='lead_manual' and i['pos']==r['pos'] for i in issues)
            issue('lead_none',level,'Нет связанной выноски · поз. '+r['pos']+' · '+r['name']+(' · есть ручная с тем же номером' if manual else '')+(' · строка только в СП, это нормально' if r.get('own') else ' · материалы и комплекты часто без выноски' if level=='info' else ''),r['pos'],spw['name'],lines=at(r))
    for r in rows:
        if len({(x['doc'],x['view']) for x in r['leaders']})>1:issue('lead_twice','info','Поз. '+r['pos']+' на нескольких выносках: '+', '.join(sorted({x['view'] for x in r['leaders']})),r['pos'],leads=list(dict.fromkeys(x['lead'] for x in r['leaders'] if x['lead'])),lines=at(r))
    num=lambda p:int(p) if str(p).isdigit() else 10**6
    issues.sort(key=lambda x:(LEVELS190.get(x['level'],9),num(x['pos'])))
    return dict(rows=rows,issues=issues)

def spec_columns190(o):
    # Only the columns in use, asked by their type: a walk over all of them takes several times longer.
    cols=o.Columns;c={}
    for kind in (3,4,5):
        x=cols.Column(kind,1,0) if cols else None
        c[kind]=str(x.Text.Str or '').strip() if x else ''
    # full: the name without its line breaks: a visible row and its base objects break the same name differently.
    return dict(pos=c.get(3,''),mark=c.get(4,''),name=(c.get(5,'').splitlines() or [''])[0],full=' '.join(c.get(5,'').split()))

def spw_base200(d):
    """The base objects of a SPW alone: they hold the keys, the position and the text a click needs."""
    out=[]
    descs=CastTo(d,'IKompasDocument').SpecificationDescriptions
    for k in range(descs.Count or 0):
        for o in CastTo(descs.Item(k),'ISpecificationDescription').BaseObjects or ():
            if o.ObjectType==1:out.append(dict(spec_columns190(o),bkeys=[str(o.UniqueMetaObjectKey or '')]))
    return out

def spw_read190(d):
    view=[];base=[]
    descs=CastTo(d,'IKompasDocument').SpecificationDescriptions
    for k in range(descs.Count or 0):
        desc=descs.Item(k)
        for o in desc.Objects or ():
            if o.ObjectType==1:view.append(dict(spec_columns190(o),vkey=str(o.UniqueMetaObjectKey or ''),section=int(o.Section or 0)))
        for o in CastTo(desc,'ISpecificationDescription').BaseObjects or ():
            if o.ObjectType==1:base.append(dict(spec_columns190(o),bkey=str(o.UniqueMetaObjectKey or ''),section=int(o.Section or 0)))
    return spw_pairs190(view,base)

def cdw_read190(d,sheet=True):
    rows=[];leaders=[];complete=True
    descs=CastTo(d,'IKompasDocument').SpecificationDescriptions
    bases=[]
    for k in range(descs.Count or 0):
        desc=descs.Item(k)
        for o in (desc.Objects or ()) if sheet else ():
            if o.ObjectType==1:rows.append(dict(spec_columns190(o),vkey=str(o.UniqueMetaObjectKey or '')))
        bases.append(CastTo(desc,'ISpecificationDescription').BaseObjects)
    views=CastTo(d,'IKompasDocument2D').ViewsAndLayersManager.Views
    for i in range(views.Count):
        try:
            v=views.View(i);ls=CastTo(v,'ISymbols2DContainer').Leaders
            for j in range(ls.Count):
                l=ls.Item(j)
                if l.DrawingObjectType!=21:continue
                lines=CastTo(l,'IPositionLeader').Positions
                keys=[]
                for b in bases:
                    got=b.GetSpecificationObjectsForGeom(l,False,0,0)
                    if got is None:continue
                    for o in (got if isinstance(got,(list,tuple)) else [got]):keys.append(dict(spec_columns190(o),bkey=str(o.UniqueMetaObjectKey or '')))
                leaders.append(dict(view=str(v.Name),lead=str(i)+':'+str(j),lines=[dict(text=str(lines.TextLine(n).Str or '')) for n in range(lines.Count)],bkeys=[k['bkey'] for k in keys if k['bkey']],brows=[k for k in keys if k['bkey']]))
        except Exception:complete=False
    return rows,leaders,complete

def sb_check190(params):
    files=snapshot.get('files') or {}
    key=str(params.get('spw') or '')
    require(key in files,'Спецификация не найдена в таблице. Перечитайте проект.')
    spw=Path(files[key])
    require(spw.suffix.lower()=='.spw' and spw.is_file(),'Нет файла '+spw.name)
    try:connect()
    except ValueError:raise ValueError('Запустите КОМПАС-3D: спецификация и чертёж читаются через него.')
    docs=opened();hide=app.HideMessage;app.HideMessage=1
    def clean(p):
        active=docs.get(p)
        require(not(active and active.Changed),p.name+' открыт в КОМПАСе с несохранёнными правками. Сохраните его.')
    try:
        clean(spw)
        with document(spw,docs) as d:
            rows=spw_read190(d)
            att=CastTo(d,'ISpecificationDocument').AttachedDocuments
            attached=[Path(att.Item(i).Name) for i in range(att.Count)]
        attached=[p for p in attached if p.suffix.lower()=='.cdw']
        owner=next((r for r in snapshot.get('rows') or [] if key in (r.get('spw') or [])),None)
        found=attached or (sb_files180(owner)[:1] if owner else [])
        origin=None;lost=''
        asm=Path(owner['filename']) if owner else None
        if asm and asm.is_file():
            try:origin=origin_read200(spw,asm,docs)
            except Exception as e:lost=str(e)
        own={(x['section'],x['pos'],x['name']) for x in (origin or {}).get('rows',[]) if x['state']=='own'}
        for r in rows:r['own']=(r['section'],r['pos'],r['full']) in own
        sheets=[];missing=[]
        for p in found:
            if not p.is_file():missing.append(p.name);continue
            clean(p);version=pathstat(p)
            with document(p,docs) as c:sheet,leaders,complete=cdw_read190(c)
            sheets.append(dict(file=p.name,version=version,path=str(p),attached=p in attached,complete=complete,rows=sheet,leaders=leaders))
    finally:
        app.HideMessage=hide
    result=match190(dict(name=spw.name,rows=rows),sheets)
    for name in missing:result['issues'].insert(0,dict(kind='nodraw',level='error',text='Подключённого чертежа нет на диске: '+name,pos='',doc=spw.name,view='',evidence={}))
    if origin and not origin.get('apart'):
        result['issues']=origin_issues200(origin,spw.name)+result['issues']
        result['issues'].sort(key=lambda x:LEVELS190.get(x['level'],9))
    else:result['issues'].append(dict(kind='asm_apart',level='unchecked',text='Со сборкой не сравнено: '+(lost or ('СП не подключена к сборке' if origin else 'сборка не найдена')),pos='',doc=spw.name,view='',evidence={}))
    result['own']=[' '.join(t for t in (x['mark'],x['name']) if t) for x in (origin or {}).get('rows',[]) if x['state']=='own']
    return dict(spw=spw.name,version=pathstat(spw),drawings=[dict(file=s['file'],version=s['version'],attached=s['attached'],complete=s['complete'],leaders=len(s['leaders']),sheet=len(s['rows'])) for s in sheets],**result)

# The row of each number of the drawing by the key of КОМПАС, for the click on a leader (36-sb-drawing.js).
sb_keys_cache200={}
def lead_rows200(leaders,spw):
    """{leader: {number shown: {pos,mark,name,known}}}. A shelf of several lines gives its rows in no order, so inside one
    leader a row goes to its own number; the only row left goes to the only number left (the number is out of date).
    pos, mark, name are those of the SPW when the row is there (known), otherwise those of the drawing."""
    now={k:r for r in spw for k in r.get('bkeys') or []}
    out={}
    for l in leaders:
        shown=[x.strip() for line in l['lines'] for x in LINK190.findall(line['text'])]
        left=list(l.get('brows') or []);ties={};free=[]
        for num in shown:
            hit=next((b for b in left if b['pos']==num),None)
            if hit is None:free.append(num)
            else:left.remove(hit);ties[num]=hit
        if len(free)==1 and len(left)==1:ties[free[0]]=left[0]
        out[l['lead']]={num:dict(known=b['bkey'] in now,**{k:(now.get(b['bkey']) or b).get(k) or '' for k in ('pos','mark','full')}) for num,b in ties.items()}
    return out

def sb_keys200(params):
    uid=str(params.get('uid') or '')
    r=next((x for x in snapshot.get('rows') or [] if str(x.get('uid'))==uid),None)
    require(r and r.get('a'),'Сборка не найдена в таблице. Перечитайте проект.')
    files=snapshot.get('files') or {}
    want=str(params.get('cdw') or '')
    p=next((f for f in sb_files180(r) if same_path170(f,want)),None)
    require(p and p.is_file(),'Чертёж не найден у этой сборки')
    version=pathstat(p)
    require(version==params.get('version'),'Чертёж изменился. Прочитайте его заново.')
    spw=next((Path(files[k]) for k in r.get('spw') or [] if k in files and Path(files[k]).is_file()),None)
    spwkey=(str(spw or '').casefold(),pathstat(spw) if spw else '')
    key=(str(p).casefold(),version)+spwkey
    if key in sb_keys_cache200:return sb_keys_cache200[key]
    # Kept on the disk: the keys of the same two files are read once.
    saved=SB_SHEETS180/(ident(('keys200',)+key)+'.json')
    try:
        result=json.loads(saved.read_text('utf8'));sb_keys_cache200[key]=result
        return result
    except (OSError,ValueError):pass
    try:connect()
    except ValueError:raise ValueError('Запустите КОМПАС-3D: ключи выносок читаются через него.')
    docs=opened();hide=app.HideMessage;app.HideMessage=1
    note='' if spw else 'У сборки нет SPW: сверено с описанием в чертеже'
    rows=[]
    try:
        # The program answers one request at a time, so the reading goes in two: the SPW first, then the drawing.
        if spw:
            active=docs.get(spw)
            if active and active.Changed:note='SPW открыта с несохранёнными правками: сверено с описанием в чертеже'
            elif spwkey not in sb_keys_cache200:
                with document(spw,docs) as d:sb_keys_cache200[spwkey]=spw_base200(d)
                return dict(wait=True)
            else:rows=sb_keys_cache200[spwkey]
        active=docs.get(p)
        require(not(active and active.Changed),'Чертёж открыт в КОМПАСе с несохранёнными правками. Сохраните его.')
        with document(p,docs) as d:_,leaders,complete=cdw_read190(d,False)
    finally:app.HideMessage=hide
    require(pathstat(p)==version,'Чертёж изменился во время чтения')
    result=dict(leads=lead_rows200(leaders,rows),spw=bool(rows),note=note,complete=complete)
    if len(sb_keys_cache200)>30:sb_keys_cache200.clear()
    sb_keys_cache200[key]=result
    # A partial reading and a SPW with unsaved changes are not kept.
    if complete and (rows or not spw):
        try:
            SB_SHEETS180.mkdir(parents=True,exist_ok=True)
            saved.write_text(json.dumps(result,ensure_ascii=False),'utf8')
            for old in sorted(SB_SHEETS180.glob('*.json'),key=lambda f:f.stat().st_mtime_ns,reverse=True)[60:]:old.unlink()
        except OSError:pass
    else:sb_keys_cache200.pop(key,None)
    return result

# «Примечание» of the rows of a SPW for the column «Прим.» of the table (48-spec-notes200.js).
def note_text200(s):
    """The text as the sheet shows it: @100~ is the asterisk of «*) A3, A2»."""
    return ' '.join(re.sub(r'@\d+~','*',str(s or '')).split())

def note_key200(s):return re.sub(r'[\s&]+','',str(s or '')).casefold()

def match_notes200(rows,lines):
    """{uid: note} for the components of one assembly. The designation decides; a row without one goes by the whole name.
    Several rows with the same name: the one with the position of the component, otherwise only when their notes agree.
    lines are all rows of the SPW, also those without a note, so that a neighbour does not give its own."""
    marks={};names={}
    for x in lines:
        if x['mark']:marks.setdefault(note_key200(x['mark']),[]).append(x)
        names.setdefault(note_key200(x['name']),[]).append(x)
    out={}
    for r in rows:
        mark=note_key200(r.get('mark'))
        found=marks.get(mark) if mark else None
        if not found:found=[x for x in names.get(note_key200(r.get('name')),[]) if not (mark and x['mark'])]
        same=[x for x in found if x['pos'] and x['pos']==str(r.get('pos130') or '')]
        texts={x['note'] for x in same or found}
        out[r['uid']]=texts.pop() if len(texts)==1 else ''
    return out

def spw_notes200(d):
    out=[]
    descs=CastTo(d,'IKompasDocument').SpecificationDescriptions
    for k in range(descs.Count or 0):
        for o in descs.Item(k).Objects or ():
            if o.ObjectType!=1:continue
            cols=o.Columns
            if not cols:continue
            def cell(kind):
                x=cols.Column(kind,1,0)
                return str(x.Text.Str or '') if x else ''
            out.append(dict(pos=cell(3).strip(),mark=cell(4).strip(),name=cell(5),note=note_text200(cell(7))))
    return out

def note_write200(d,items,objects,text,name):
    """«Примечание» (property 7) of the component in its assembly: the file of the part stays as it is, another assembly
    with the same part keeps its own note. An object of the specification made by hand has the text in its column."""
    p=next((q for q in (CastTo(x,'IProperty') for x in CastTo(app,'IPropertyMng').GetProperties(d) or ()) if q.Id==7),None)
    require(p,'КОМПАС не дал свойство «Примечание»')
    for x in items:
        keeper=CastTo(x,'IPropertyKeeper')
        require(keeper.SetPropertyValue(p,text,False) and str(get_prop46(keeper,p)[1] or '')==text,'Примечание не принято: '+name)
    if all(x.CreateSpcObjects for x in items):return
    for o in objects:
        column=o.Columns.Column(7,1,0)
        if column:
            column.Text.Str=text
            require(o.Update(),'Не удалось изменить строку спецификации: '+name)

def sync_notes200(noted,rows,files,folder,backup,strict=False):
    """The SPW takes a note from its assembly only when it is opened in a visible window (docs/SPEC-API.md): it is opened,
    saved and closed. noted: {uid of the assembly: {uid of the component: note}}. strict: as in follow_names200.
    Returns the written files and the warnings."""
    done=set();notices=[];byid={r['uid']:r for r in rows};hide=app.HideMessage;app.HideMessage=1
    try:
        for owner,notes in noted.items():
            keys=byid[owner].get('spw') or []
            p=Path(files.get(keys[0],'')) if keys else None
            if not p or not p.is_file():
                if notes:notices.append('Примечание записано в сборку, СП у неё нет: '+byid[owner]['name'])
                continue
            if p not in done:
                docs=opened();was=p in docs
                if not p.is_relative_to(folder) or was and docs[p].Changed:
                    require(not strict or not was,PAPERS200+p.name+' — в нём несохранённые правки в КОМПАСе')
                    notices.append('СП не обновлена'+(', в ней несохранённые правки' if was else ', она вне проекта')+': '+p.name);continue
                copy=backup/p.relative_to(folder);copy.parent.mkdir(parents=True,exist_ok=True)
                # A renaming has kept the original already, the file itself holds the new link by now.
                if not copy.exists():shutil.copy2(p,copy)
                if was:docs[p].Close(0)
                log_file200(p,'обновляю СП')
                try:d=open_sure200(p,True,False)
                except Exception as error:
                    if strict:raise ValueError(PAPERS200+str(error))
                    notices.append('СП не обновлена: '+p.name+'. '+str(error));continue
                try:
                    require(d and not d.ReadOnly,'Только чтение: '+p.name)
                    do200('спецификация берёт примечания из сборки')
                    form=form_lost200(d,p)
                    chosen=form_file200('') if form else None
                    if chosen:form_apply200(d,chosen)
                    elif form:
                        require(not strict,PAPERS200+p.name+' — потерян её бланк '+form.name+', укажите бланк СП: «Настройки» → «Шаблоны»')
                        notices.append('Правки записаны в сборку, а СП не сохранена, чтобы не потерять её бланк: '+p.name+'. Укажите бланк СП: «Настройки» → «Шаблоны»');continue
                    kept=linked_keep200(d,folder,backup)
                    lap200('сохранение',p);d.Save();done.add(p);lap200('правка',p)
                    done.update(q for q,v in kept.items() if pathstat(q)!=v)
                finally:
                    lap200('закрытие',p)
                    if d and not was:d.Close(0)
                    lap200('программа')
            with document(p,opened()) as d:lines=spw_notes200(d)
            found=match_notes200([byid[u] for u in notes],lines)
            missed=[byid[u]['name'] for u,text in notes.items() if note_key200(found.get(u))!=note_key200(note_text200(text))]
            if missed:notices.append('Проверьте примечание в СП '+p.name+': '+', '.join(missed))
    finally:app.HideMessage=hide
    return done,notices

spec_notes_cache200={}
def spec_notes200(params):
    files=snapshot.get('files') or {}
    key=str(params.get('spw') or '')
    require(key in files,'Спецификация не найдена в таблице. Перечитайте проект.')
    spw=Path(files[key])
    require(spw.suffix.lower()=='.spw' and spw.is_file(),'Нет файла '+spw.name)
    table=snapshot.get('rows') or []
    owners={r.get('id') for r in table if key in (r.get('spw') or [])[:1]}
    rows=[r for r in table if r.get('parent') in owners]
    version=(str(spw).casefold(),pathstat(spw))
    saved=SB_SHEETS180/(ident(('notes200',)+version)+'.json')
    lines=spec_notes_cache200.get(version)
    if lines is None:
        try:lines=json.loads(saved.read_text('utf8'))
        except (OSError,ValueError):pass
    if lines is None:
        try:connect()
        except ValueError:raise ValueError('Запустите КОМПАС-3D: примечания читаются через него.')
        docs=opened();hide=app.HideMessage;app.HideMessage=1
        try:
            active=docs.get(spw);live=bool(active and active.Changed)
            with document(spw,docs) as d:lines=spw_notes200(d)
        finally:app.HideMessage=hide
        # Unsaved changes are shown but not kept.
        if live or pathstat(spw)!=version[1]:return dict(notes=match_notes200(rows,lines))
        try:
            SB_SHEETS180.mkdir(parents=True,exist_ok=True)
            saved.write_text(json.dumps(lines,ensure_ascii=False),'utf8')
        except OSError:pass
    if len(spec_notes_cache200)>60:spec_notes_cache200.clear()
    spec_notes_cache200[version]=lines
    return dict(notes=match_notes200(rows,lines))
