# A new name or designation of a model goes on to the stamps of its own documents: the drawings and the specification.
# Checked on copies in КОМПАС-3D v23: a drawing with views of the model renews its stamp when it is opened, but keeps it only
# after a save; a scheme (Э4) and the specification keep the former text for good (docs/RIPPLE.md).
def flat200(text):return re.sub(r'\s+','',str(text or ''))
KIND_NAME200=r'(?:сборочный|схема|габаритн|монтажн|электромонтажн|упаковочн|теоретическ|таблица|ведомость|спецификация|перечень|чертеж|чертёж|плата)'
def follow_text200(now,old,new,mark=False):
    """The cell of a stamp with the new text, or None when it stays: another text, or the new one is there already.
    What stands after the name is the kind of the document («Сборочный чертеж»), after the designation its code (СБ, Э4)."""
    now,old,new=(str(x or '').replace('\r\n','\n').strip() for x in (now,old,new))
    if not old or not new:return None
    def rest(text):
        # The name may be broken into lines in the stamp: the spaces do not count.
        m=re.match(r'\s*'.join(re.escape(c) for c in re.sub(r'\s+','',text)),now,re.I)
        if not m:return None
        tail=now[m.end():]
        if not tail.strip():return ''
        good=re.fullmatch(r'\s*[А-ЯA-Z]{1,3}\d{0,2}',tail) if mark else tail[0].isspace() and re.match(r'\s*'+KIND_NAME200,tail,re.I)
        return tail if good else None
    if rest(new) is not None:return None
    tail=rest(old)
    return None if tail is None else new+tail

def follow_stale200(now,new,cell,marks):
    """The stamp was behind already: its name is neither the former nor the new one. The designation in it tells whose document
    it is; then the name is the new one, the kind of the document stays. None: not surely ours, or it cannot be told apart."""
    now=str(now or '').replace('\r\n','\n').strip();cell=re.sub(r'\s+','',str(cell or ''))
    codes=[m[1] for x in marks if x for m in [re.fullmatch(re.escape(re.sub(r'\s+','',x))+r'([А-ЯA-Z]{1,3}\d{0,2})?',cell,re.I)] if m]
    if not now or not codes:return None
    kind=re.search(r'\n\s*'+KIND_NAME200+r'[\s\S]*$',now,re.I)
    if codes[0] and not kind:return None
    return new+(kind[0] if kind else '')

def torn_after200(rows,changed):
    """What stayed without a link to its model after a renaming, by names, so nobody has to look for it. changed: {(file, embodiment): [keys]}."""
    out=[]
    for r in rows:
        if not r['file'] or r['parent'] is None:continue
        keys=[k for k in changed.get((Path(r['filename']),r['emb'] or 0),()) if (r.get('src200') or {}).get(k) is False]
        if keys:out.append('Связь с моделью не вернулась: '+' и '.join(dict(name='наименование',mark='обозначение')[k] for k in keys)+' · '+Path(r['filename']).name+' в сборке '+Path(rows[r['parent']]['filename']).name)
    return list(dict.fromkeys(out))

def follow_ticks200(p,keys):
    """(ticks, texts of the stamp, values of the properties) of a saved drawing; no ticks when it shows no model."""
    with document(p,opened()) as d:
        if not any(q.suffix.lower() in ('.m3d','.a3d') for q in links(d)):return {},{},{}
        props=props_by_id200(d);fields=cdw_read(d);keeper=CastTo(d,'IPropertyKeeper')
        return ticks200(d,props,keys),fields,{k:get_prop200(keeper,props[TICKS200[k]])[1] for k in keys if TICKS200[k] in props}
def follow_tie200(p,keys,was,ticks):
    """A text written in a stamp takes the tick «Источник» off, and a drawing without it does not hear of the next name. It is put back
    where the model gives the very text of the stamp; otherwise the file stays as it was. was, ticks: before the writing and after it.
    Returns (changed, [properties that had the link before and have lost it])."""
    changed=False;lost=[]
    for k in [k for k in keys if ticks.get(k) is False]:
        raw=p.read_bytes()
        try:
            do200('возвращаю связь штампа с моделью: '+DO_NAMES200.get(k,k))
            require(tie_file200(p,[k]),'')
            now,fields,values=follow_ticks200(p,keys)
            wrong=tie_wrong200(values,now,fields,[],[k]);require(not wrong,wrong)
            changed=True
        except Exception as error:
            log200('  связь '+p.name+': '+str(error))
            if p.read_bytes()!=raw:p.write_bytes(raw)
            if was.get(k):lost.append(k)
    return changed,lost

def follow_write200(p,texts,marks,typed,folder,backup,seen=None,mat=()):
    """Writes the stamp of one document and reads it back from the file. Returns the written files and the warnings.
    seen gets the ticks «Источник» of a drawing: before the writing and after it. mat: (former, new) material of the model."""
    seen={} if seen is None else seen;drawn=p.suffix.lower()=='.cdw'
    ticks=lambda d:ticks200(d,props_by_id200(d),('mark','name')) if drawn else {}
    done=set();notices=[];wanted={}
    log_file200(p,'штамп')
    d=open_sure200(p,True,False)
    try:
        require(not d.ReadOnly,'он только для чтения')
        if p.suffix.lower()=='.spw':
            form=form_lost200(d,p)
            if form:
                chosen=form_file200('')
                require(chosen,'не найден его бланк '+form.name+', укажите бланк СП: «Настройки» → «Шаблоны»')
                form_apply200(d,chosen)
        seen['before']=ticks(d);tied=False
        if mat and drawn:
            # The material of a stamp comes from the model. A text of its own there (the assortment, for example) is not touched:
            # the link comes back only where the former material stood or where the user has typed the new one in this very stamp.
            cell=stamp_fields['mat'];now=d.LayoutSheets.Item(0).Stamp.Text(cell).Str
            if ticks200(d,props_by_id200(d),('mat',)).get('mat') is not True and (cell in typed or flat200(now)==flat200(mat[0])):
                tied=tie_mat200(d);stamp=d.LayoutSheets.Item(0).Stamp
                if flat200(stamp.Text(cell).Str).casefold()!=flat200(mat[1]).casefold():stamp.Text(cell).Str=mat[1];stamp.Update();wanted[0,cell]=mat[1]
            now=d.LayoutSheets.Item(0).Stamp.Text(cell).Str
            if flat200(now).casefold()!=flat200(mat[1]).casefold():notices.append('Материал в штампе не как в модели, он не тронут: '+p.name+' — '+(' '.join(str(now or '').split()) or 'пусто'))
        for n in range(d.LayoutSheets.Count):
            stamp=d.LayoutSheets.Item(n).Stamp;own=False
            whose=stamp.Text(2).Str
            for cell,old,new,mark in texts:
                if n==0 and cell in typed:continue
                text=stamp.Text(cell);was=str(text.Str or '').strip();to=follow_text200(was,old,new,mark)
                if to is None and was and follow_text200(was,new,'\x01',mark) is None:
                    to=None if mark else follow_stale200(was,new,whose,marks)
                    if n==0 or to is not None:notices.append(('В штампе стояло другое имя, оно заменено: ' if to else 'В штампе другой текст, он не тронут: ')+p.name+' — '+' '.join(was.split()))
                if to is not None:do200('штамп, лист '+str(n+1)+': '+do_text200({1:'name',2:'mark'}.get(cell,cell),to));text.Str=to;own=True;wanted[n,cell]=to
            for cell,to in typed.items() if n==0 else ():
                text=stamp.Text(cell)
                if flat200(text.Str)!=flat200(to):do200('штамп: '+do_text200({1:'name',2:'mark',3:'mat'}.get(cell,cell),to));text.Str=to;own=True;wanted[n,cell]=to
            if own:stamp.Update()
        if wanted or tied or d.Changed:
            kept=linked_keep200(d,folder,backup) if p.suffix.lower()=='.spw' else {}
            lap200('сохранение',p);d.Save();require(not d.Changed,'КОМПАС его не сохранил');lap200('правка',p)
            done.add(p);done.update(q for q,v in kept.items() if pathstat(q)!=v)
    finally:lap200('закрытие',p);d.Close(0);lap200('программа')
    seen['after']=seen['before']
    if wanted:
        with document(p,opened()) as d:
            seen['after']=ticks(d)
            do200('проверяю штамп в сохранённом файле')
            for (n,cell),to in wanted.items():
                now=d.LayoutSheets.Item(n).Stamp.Text(cell).Str
                require(flat200(now)==flat200(to),'в файле осталось «'+' '.join(str(now or '').split())+'»')
    return done,notices

def auto_mass200(part):
    """Refresh the persisted mass as well as the live value read by the assembly."""
    mp=CastTo(part,'IMassInertiaParam7')
    if mp.MassSettingMode!=0 or mp.MassUnits!=0:return None
    mp.Calculate()
    grams=part.Mass
    return grams if isinstance(grams,(int,float)) and math.isfinite(grams) and grams>0 else None

def drawing_masses200(rows,calculated):
    """A shared sheet can describe several executions. Never pick one by row order."""
    if not calculated:return {}
    owners=defaultdict(set)
    for r in rows:
        if not r.get('file'):continue
        for key in r.get('docs') or []:owners[key].add((Path(r['filename']),r.get('emb') or 0))
    return {key:calculated[pair] for key,pairs in owners.items() if len(pairs)==1 for pair in pairs if pair in calculated}

def follow_mass200(p,model,grams):
    """The caller made a backup. A manually filled mass or an unrelated drawing must stay intact."""
    with document(p,{}) as d:
        if not ticks200(d,props_by_id200(d),('mass',)).get('mass'):return False
        if not mass_late200(stamp_mass(d),grams/1000):return False
        if {f for f in links(d) if f.suffix.lower() in ('.m3d','.a3d')}!={model}:return False
    before=pathstat(p)
    mass_again200(p,[grams],False)
    with document(p,{}) as d:
        text=stamp_mass(d)
        require(ticks200(d,props_by_id200(d),('mass',)).get('mass') and not mass_late200(text,grams/1000),
                'После пересчёта в штампе «'+str(text or 'пусто')+'», в модели '+format(grams,'.3f')+' г. Проверьте источник массы.')
    return pathstat(p)!=before

def follow_names200(edits,rows,files,folder,backup,typed=None,strict=False,masses=None):
    """edits: {path of the model: {embodiment: {name, mark, …}}}, rows: as they were before the writing.
    typed: {key: {'1': name, '2': designation}}, the text the user typed in that very stamp: it is written whatever stood there.
    strict: a document that does not take the text stops the work, the caller brings all the files back.
    Returns the written files, the keys of the drawings among them and the warnings."""
    done=set();drawings=[];notices=[];hide=app.HideMessage;app.HideMessage=1
    jobs={}
    for r in rows:
        patch=edits.get(Path(r['filename']),{}).get(r['emb'] or 0,{}) if r['file'] else {}
        texts=[(cell,r[k],patch[k],k=='mark') for cell,k in ((1,'name'),(2,'mark')) if k in patch and patch[k]!=r[k]]
        mat=(r['mat'],patch['mat']) if patch.get('mat') and patch['mat']!=r['mat'] else ()
        if texts or mat:
            for key in own_papers200(r) if texts else r['docs']:jobs.setdefault(key,(texts,(r['mark'],patch.get('mark')),mat))
    typed={k:{int(cell):text for cell,text in cells.items()} for k,cells in (typed or {}).items()}
    for key in typed:jobs.setdefault(key,([],('',''),()))
    try:
        for key,(texts,marks,mat) in jobs.items():
            p=Path(files.get(key,''))
            if p.suffix.lower() not in ('.cdw','.spw') or not p.is_file():continue
            if not p.is_relative_to(folder) or p.resolve()!=p:notices.append('Штамп не обновлён: '+p.name+' — документ вне проекта');continue
            try:
                docs=opened()
                require(p not in docs,'он открыт в КОМПАСе')
                copy=backup/p.relative_to(folder)
                copy.parent.mkdir(parents=True,exist_ok=True)
                if not copy.exists():shutil.copy2(p,copy)
                was=p.read_bytes();ticks={}
                # КОМПАС may be busy for a moment: the second try starts from the same file.
                for last in (False,True):
                    try:
                        paths,said=follow_write200(p,texts,marks,typed.get(key) or {},folder,backup,ticks,mat)
                        if masses and key in masses and p.suffix.lower()=='.cdw' and follow_mass200(p,*masses[key]):paths.add(p)
                        break
                    except Exception as error:
                        log200('  штамп '+p.name+': '+str(error))
                        if p.read_bytes()!=was:p.write_bytes(was)
                        if last or 'открыл другой документ' in str(error):raise
                        time.sleep(1)
                notices+=said
                keys=[k for cell,k in ((1,'name'),(2,'mark')) if any(t[0]==cell for t in texts) or cell in (typed.get(key) or {})]
                if p.suffix.lower()=='.cdw' and keys:
                    tied,lost=follow_tie200(p,keys,ticks['before'],ticks['after'])
                    if tied:paths.add(p)
                    if lost:notices.append('Связь с моделью не вернулась: '+' и '.join(dict(name='наименование',mark='обозначение')[k] for k in lost)+' в штампе '+p.name)
                if p in paths:
                    done|=paths
                    if p.suffix.lower()=='.cdw':drawings.append(key)
            except Exception as error:
                if strict:raise ValueError(PAPERS200+p.name+' — '+str(error))
                notices.append('Штамп не обновлён: '+p.name+' — '+str(error))
    finally:app.HideMessage=hide
    return done,drawings,notices