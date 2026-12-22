
# Проверка «СП ↔ СБ», только чтение (docs/SPEC-API.md).
# Сравниваются три копии одной спецификации: SPW, «СП на листе» сборочного чертежа и позиционные выноски на нём.
# Документы открываются невидимо и только для чтения, поэтому проверяется сохранённое состояние файлов:
# КОМПАС сверяет копию со сборкой, только когда её документ открыт видимо.

def spec_rows160(d):
    out=[]
    descs=CastTo(d,'IKompasDocument').SpecificationDescriptions
    for k in range(descs.Count or 0):
        for o in descs.Item(k).Objects or ():
            if o.ObjectType!=1:continue
            c={x.ColumnType:str(x.Text.Str or '').strip() for x in (o.Columns or ()) if 1<=x.ColumnType<=7}
            out.append(dict(key=str(o.UniqueMetaObjectKey or ''),section=int(o.Section or 0),pos=c.get(3,''),
                mark=c.get(4,''),name=(c.get(5,'').splitlines() or [''])[0]))
    return out

def leaders160(d):
    """Positions on the leaders, view by view: linked ones keep «^(#1~5)…», typed numbers are free."""
    found=[];complete=True
    views=CastTo(d,'IKompasDocument2D').ViewsAndLayersManager.Views
    for i in range(views.Count):
        try:
            v=views.View(i);ls=CastTo(v,'ISymbols2DContainer').Leaders
            for j in range(ls.Count):
                l=ls.Item(j)
                if l.DrawingObjectType!=21:continue
                lines=CastTo(l,'IPositionLeader').Positions
                for n in range(lines.Count):
                    text=str(lines.TextLine(n).Str or '').strip()
                    refs=re.findall(r'\^\(#\d+~([^)]*)\)',text)
                    if refs:found+=[dict(pos=x.strip(),linked=True,view=str(v.Name)) for x in refs]
                    elif text:found+=[dict(pos=x,linked=False,view=str(v.Name)) for x in re.split(r'[\s,;]+',text) if x]
        except Exception:complete=False
    return found,complete

def spec_check160(params):
    files=snapshot.get('files') or {}
    key=str(params.get('spw') or '')
    require(key in files,'Спецификация не найдена в таблице. Перечитайте проект.')
    spw=Path(files[key])
    require(spw.suffix.lower()=='.spw' and spw.is_file(),'Нет файла '+spw.name)
    connect();docs=opened();hide=app.HideMessage;app.HideMessage=1
    issues=[];drawings=[]
    def issue(kind,text,pos=''):issues.append(dict(kind=kind,pos=pos,text=text))
    try:
        with document(spw,docs) as d:
            main=spec_rows160(d)
            att=CastTo(d,'ISpecificationDocument').AttachedDocuments
            cdws=[Path(att.Item(i).Name) for i in range(att.Count)]
        # The rows of the assembly are compared, the ones typed in the SPW are told apart (18-spec-origin.py).
        own=[];ownpos=set()
        try:
            owner=next((r for r in snapshot.get('rows') or [] if key in (r.get('spw') or [])),None)
            origin=origin_read200(spw,Path(owner['filename']),docs)
            if origin.get('apart'):issue('apart','Со сборкой не сравнено: СП к ней не подключена')
            for x in origin_issues200(origin,spw.name):issue('asm',x['text'],x['pos']);issues[-1]['evidence']=x['evidence']
            mine=[x for x in origin['rows'] if x['state']=='own'];own=[' '.join(t for t in (x['mark'],x['name']) if t) for x in mine];ownpos={x['pos'] for x in mine if x['pos']}
        except Exception as e:issue('apart','Со сборкой не сравнено: '+str(e))
        cdws=[p for p in cdws if p.suffix.lower()=='.cdw']
        if not cdws:issue('nodraw','К спецификации не подключён сборочный чертёж')
        numbered=[r for r in main if r['pos']]
        bypos={}
        for r in numbered:bypos.setdefault(r['pos'],[]).append(r)
        for pos,same in bypos.items():
            if len(same)>1:issue('dup','Позиция '+pos+' у нескольких строк СП: '+', '.join(x['name'] for x in same),pos)
        for p in cdws:
            if not p.is_file():issue('nodraw','Нет файла чертежа '+p.name);continue
            with document(p,docs) as c:
                sheet=spec_rows160(c);leaders,complete=leaders160(c)
            drawings.append(dict(file=p.name,leaders=len(leaders),sheet=len(sheet),complete=complete))
            if not complete:issue('partial',p.name+': часть видов не прочиталась, список ниже может быть неполным')
            shown={}
            for l in leaders:shown.setdefault(l['pos'],[]).append(l)
            for r in numbered:
                if r['pos'] not in shown and r['pos'] not in ownpos:issue('nolead',p.name+': нет выноски · поз. '+r['pos']+' · '+r['name'],r['pos'])
            for pos,ls in shown.items():
                free=[l for l in ls if not l['linked']]
                if free:issue('free',p.name+': номер '+pos+' вписан на выноске вручную, связи со строкой нет ('+', '.join(sorted({l['view'] for l in free}))+')',pos)
                if pos not in bypos:issue('ghost',p.name+': выноска с номером '+pos+', а в СП такой позиции нет',pos)
                if len(ls)>1:issue('twice',p.name+': поз. '+pos+' на '+str(len(ls))+' выносках ('+', '.join(sorted({l['view'] for l in ls}))+')',pos)
            if sheet:
                mine={r['key']:r for r in main if r['key']}
                theirs={r['key']:r for r in sheet if r['key']}
                for k,r in theirs.items():
                    m=mine.get(k)
                    if not m:issue('sheet',p.name+': на листе есть строка, которой нет в SPW · поз. '+(r['pos'] or '—')+' · '+r['name'],r['pos'])
                    elif m['pos']!=r['pos']:issue('sheet',p.name+': '+m['name']+' · в SPW поз. '+(m['pos'] or '—')+', на листе '+(r['pos'] or '—'),m['pos'])
                for k,m in mine.items():
                    if k not in theirs and m['pos']:issue('sheet',p.name+': строки нет на листе · поз. '+m['pos']+' · '+m['name'],m['pos'])
    finally:
        app.HideMessage=hide
    order={'asm':-1,'nodraw':0,'apart':1,'partial':1,'nolead':2,'ghost':3,'free':4,'sheet':5,'dup':6,'twice':7}
    issues.sort(key=lambda x:(order.get(x['kind'],9),int(x['pos']) if x['pos'].isdigit() else 10**6))
    return dict(spw=spw.name,rows=len(main),numbered=len(numbered),drawings=drawings,issues=issues,own=own)
