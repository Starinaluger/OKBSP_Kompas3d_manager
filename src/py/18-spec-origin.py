
# A specification against its assembly: only the rows that come from the assembly are compared (the user's rule of 2026-12-22).
# A row comes from the assembly when the key of its base object is in the description of the assembly too. The attached
# documents do not tell it: a fastener of the library has none, and the row of the assembly drawing typed by hand has one.
# Rows typed by hand (documents, materials, sets, other items) are «только в СП»: shown apart, never a remark.
MUST_LINK200=(15,20,25)

def origin_lines200(d):
    """The base rows of a SPW or an assembly: {key, section, pos, mark, name, qty, model}."""
    out=[]
    descs=CastTo(d,'IKompasDocument').SpecificationDescriptions
    for k in range(descs.Count or 0):
        for o in CastTo(descs.Item(k),'ISpecificationDescription').BaseObjects or ():
            if o.ObjectType!=1:continue
            x=spec_columns190(o);q=o.Columns.Column(6,1,0) if o.Columns else None;a=o.AttachedDocuments
            out.append(dict(key=str(o.UniqueMetaObjectKey or ''),section=int(o.Section or 0),pos=x['pos'],mark=x['mark'],name=x['full'],
                qty=str(q.Text.Str or '').strip() if q else '',model=any(str(a.Item(i).Name or '').lower().endswith(('.m3d','.a3d')) for i in range(a.Count if a else 0))))
    return out

def origin_match200(spw,asm):
    """Both are origin_lines200. Returns rows: [{section,pos,mark,name,state,kind,text}] with the state linked, own or issue,
    and missing: the rows of the assembly that the SPW does not have. The positions are not compared: the description of the
    assembly keeps the old ones after a renumbering (docs/SPEC-API.md)."""
    fold=lambda t:re.sub(r'[\s&]+','',str(t or '')).casefold()
    text=lambda x:(x['section'],fold(x['mark']),fold(x['name']))
    title=lambda x:' '.join(t for t in (x['mark'],x['name']) if t)
    def total(lines):
        n=0
        for x in lines:
            try:n+=float((x['qty'] or '1').replace(',','.'))
            except ValueError:return None
        return n
    show=lambda n:('%g'%n).replace('.',',')
    there={x['key']:x for x in asm if x['key']};rows={}
    for x in spw:rows.setdefault(text(x)+(x['pos'],),[]).append(x)
    known={x['key'] for x in spw};extra={}
    for k,x in there.items():
        if k not in known:extra.setdefault(text(x),[]).append(x)
    out=[]
    for lines in rows.values():
        x=lines[0];tied=[there[l['key']] for l in lines if l['key'] in there]
        r=dict(section=x['section'],pos=x['pos'],mark=x['mark'],name=x['name'],state='linked',kind='',text='')
        def issue(kind,t):r.update(state='issue',kind=kind,text=t)
        if tied:
            t=tied[0];more=extra.pop(text(t),[]);mine,theirs=total(lines),total(tied+more)
            if text(t)!=text(x):issue('asm_data','Данные не совпадают. В СП: '+title(x)+' ('+SECTION_NAMES200.get(x['section'],'')+'). В сборке: '+title(t)+' ('+SECTION_NAMES200.get(t['section'],'')+').')
            elif mine is not None and theirs is not None and mine!=theirs:issue('asm_qty','Количество не совпадает. В СП: '+show(mine)+'. В сборке: '+show(theirs)+'.')
        elif x['section']!=5 and any(l['model'] for l in lines):issue('asm_gone','Строка ссылается на модель, но в сборке такого компонента уже нет.')
        elif x['section'] in MUST_LINK200:issue('asm_manual','Строка вписана вручную, связи с моделью нет. Обычно это след старой правки или потерянная связь.')
        else:r['state']='own'
        out.append(r)
    missing=[dict(section=l[0]['section'],pos='',mark=l[0]['mark'],name=l[0]['name'],kind='asm_missing',text='Есть в сборке, количество '+show(total(l) or len(l))+', а в СП такой строки нет.') for l in extra.values()]
    return dict(rows=out,missing=missing)

def origin_issues200(found,doc):
    """The same as the issues of «СП ↔ СБ» (18-sb-check.py)."""
    level=dict(asm_manual='warn',asm_gone='warn')
    return [dict(kind=x['kind'],level=level.get(x['kind'],'error'),text=('Поз. '+x['pos']+' · ' if x['pos'] else '')+' '.join(t for t in (x['mark'],x['name']) if t)+' · '+x['text'],
        pos=x['pos'],doc=doc,view='',evidence=dict(lines=[line200(x)])) for x in [r for r in found['rows'] if r['kind']]+found['missing']]

def origin_read200(spw,asm,docs,quick=False):
    """Reads both files, or takes the answer kept for these versions. quick: a closed assembly is not opened, None is returned."""
    version=(str(spw).casefold(),pathstat(spw),str(asm).casefold(),pathstat(asm));saved=SB_SHEETS180/(ident(('origin200',)+version)+'.json')
    live=[p for p in (spw,asm) if p in docs and docs[p].Changed]
    if not live:
        try:return json.loads(saved.read_text('utf8'))
        except (OSError,ValueError):pass
    if quick and asm not in docs:return None
    with document(spw,docs) as d:
        lines=origin_lines200(d);att=CastTo(d,'ISpecificationDocument').AttachedDocuments
        tied=any(same_path170(Path(att.Item(i).Name or ''),asm) for i in range(att.Count))
    if tied:
        with document(asm,docs) as d:result=origin_match200(lines,origin_lines200(d))
    else:result=dict(rows=[],missing=[],apart=True)
    if not live and (pathstat(spw),pathstat(asm))==(version[1],version[3]):
        try:SB_SHEETS180.mkdir(parents=True,exist_ok=True);saved.write_text(json.dumps(result,ensure_ascii=False),'utf8')
        except OSError:pass
    return result

def spec_origin200(params):
    _,owner,spw,_=format_owner200(params);asm=Path(owner['filename'])
    require(asm.is_file(),'Нет файла '+asm.name)
    connect();docs=opened();hide=app.HideMessage;app.HideMessage=1
    try:result=origin_read200(spw,asm,docs,bool(params.get('quick')))
    finally:app.HideMessage=hide
    return result or dict(wait=True)
