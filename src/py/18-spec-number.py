# «Записать в СП…»: the order of the rows of a sheet goes into the SPW, the numbers are set by КОМПАС itself
# (docs/SPEC-API.md, «Расстановка позиций»). A number cannot be written, only the order can: a row is moved by the command
# «Объект вверх», an empty line is added by «Добавить вспомогательный объект», then «Расставить позиции» numbers the rows. In a
# section that КОМПАС sorts the sorting is switched off first. The leaders of the assembly drawing take the numbers when it is
# opened in a window and saved.
MOVE_UP200=33903;MOVE_DOWN200=33904;MAKE_POSITIONS200=33891;SORT_SECTION200=33796;EMPTY_LINE200=33898
SECTION_NAMES200={5:'Документация',10:'Комплексы',15:'Сборочные единицы',20:'Детали',25:'Стандартные изделия',30:'Прочие изделия',35:'Материалы',40:'Комплекты'}

# Columns of КОМПАС for the fields of a row; the position is left to «Расставить позиции».
ADDED_FIELDS200={1:'format',2:'zone',4:'mark',5:'name',6:'quantity',7:'note'}

def bare_text200(s):return re.sub(r'[^0-9a-zа-яё]','',re.sub(r'@\d+~','',str(s or '')).casefold())

def number_target200(objects,rows,order,matched=False):
    """The wanted order of the objects of one section. objects: [(id, mark, name)] of the SPW; rows: [{mark, name}] as printed;
    order: the indexes of rows in the new order. A printed name may hold the lines below it, and a printed designation is
    given whole where КОМПАС has only «-01». Objects without a printed row keep their places."""
    free=list(objects);ids={}
    for exact in (True,False):
        for i,r in enumerate(rows):
            if i in ids:continue
            mark,name=bare_text200(r.get('mark')),bare_text200(r.get('name'))
            for x in free:
                m,n=bare_text200(x[1]),bare_text200(x[2])
                if not (m or n) or bool(m)!=bool(mark) or not mark.endswith(m):continue
                if n==name if exact else bool(n) and name.startswith(n):ids[i]=x[0];free.remove(x);break
    wanted=[ids[i] for i in order if i in ids];known=set(wanted);queue=iter(wanted)
    target=[next(queue) if x[0] in known else x[0] for x in objects]
    return (target,ids) if matched else target

def number_objects200(sd,section):
    """[(reference, type, object)] of a section in the order of the sheet."""
    return [(o.Reference,o.ObjectType,o) for o in sd.Objects or () if int(o.Section or 0)==section and o.ObjectType in (1,2)]

def number_texts200(items):
    out=[]
    for ref,kind,o in items:
        if kind!=1:continue
        cols=o.Columns
        def cell(n):
            x=cols.Column(n,1,0) if cols else None
            return str(x.Text.Str or '') if x else ''
        out.append((ref,cell(4),cell(5)))
    return out

def number_blank200(o):return not any(str(c.Text.Str or '').strip() for c in o.Columns or ())

def number_gaps200(items):
    """{reference of a row: the references of the empty lines right above it}. The lines above the first row are not counted."""
    out={};empty=[];started=False
    for ref,kind,o in items:
        if kind==1:
            if started:out[ref]=empty
            started=True;empty=[]
        elif number_blank200(o):empty=empty+[ref]
        else:empty=[]
    return out

def settled200(read,right,text):
    """КОМПАС finishes a command a little after it returns: the rows are read until they are as expected."""
    until=time.monotonic()+5
    while True:
        now=read()
        if right(now):return now
        require(time.monotonic()<until,text)
        time.sleep(.1)

def number_choose200(sd,o):
    """The commands work on the current row, so КОМПАС has to confirm it."""
    sd.CurrentObject=o;ref=o.Reference
    settled200(lambda:getattr(sd.CurrentObject,'Reference',None),lambda now:now==ref,'КОМПАС не выбрал строку')

def number_added200(sd,jobs,write=False,moved=None):
    """The rows typed on the sheet become rows of the SPW itself: КОМПАС keeps them, they do not come from the models.
    moved: {(section, index): base objects} of the rows that only change their section."""
    for job in jobs:
        section=int(job['section']);have={(bare_text200(m),bare_text200(n)) for _,m,n in number_texts200(number_objects200(sd,section))}
        for i in job.get('added') or []:
            r=job['rows'][i];key=(bare_text200(r.get('mark')),bare_text200(r.get('name')))
            require(any(key),'У добавленной строки нет ни обозначения, ни наименования · '+SECTION_NAMES200.get(section,str(section)))
            require(key not in have,'Такая строка уже есть в разделе «'+SECTION_NAMES200.get(section,str(section))+'»: '+' '.join(str(r.get('name') or r.get('mark')).split()))
            have.add(key)
            if not write:continue
            own=(moved or {}).get((section,i))
            if own:
                for b in own:require(b['o'].SetSection(section) and b['o'].Update() and int(b['o'].Section)==section,'КОМПАС не перенёс строку «'+row_title200(r)+'»')
                row_fill200(own,{k:str(r[k]) for k in ROW_FIELDS200 if r.get(k)},row_title200(r));continue
            o=CastTo(sd.BaseObjects.Add(section,0),'ISpecificationObject')
            for c in o.Columns or ():
                field=ADDED_FIELDS200.get(int(c.ColumnType))
                if field and r.get(field):c.Text.Str=r[field]
            require(o.Update(),'КОМПАС не принял строку «'+' '.join(str(r.get('name') or r.get('mark')).split())+'»')

def number_plan200(sd,jobs,added=False):
    """{section: wanted references} for the sections whose order changes, the names of those КОМПАС sorts itself, and
    {section: {reference: empty lines wanted above it}} for the sections whose order or empty lines change."""
    sort={int(x.Number):bool(x.SortObjects) for x in sd.SpecificationTuning.Sections};plan={};locked=[];spaces={}
    for job in jobs:
        section=int(job['section']);objects=number_texts200(number_objects200(sd,section))
        wanted,ids=number_target200(objects,job['rows'],job['order'],True)
        # Before the writing the added rows are not in the SPW yet.
        fresh=job.get('added') or []
        lost=[job['rows'][i] for i in dict.fromkeys((job.get('spaced') or [])+fresh) if i not in ids and (added or i not in fresh)]
        require(not lost,'Строка не найдена в СП КОМПАСа: '+'; '.join(' '.join(str(r.get('mark') or r.get('name') or 'без названия').split()) for r in lost[:3])+'. Обновите СП и повторите.')
        moves=wanted!=[x[0] for x in objects]
        # КОМПАС has nothing to sort in a section that gets its first row.
        if fresh and not added and sort.get(section) and (objects or len(fresh)>1):locked.append(SECTION_NAMES200.get(section,'раздел '+str(section)))
        if moves or fresh or job.get('spaced'):
            spaces[section]={ids[i]:n for i,n in zip(job['order'],job.get('blanks') or []) if i in ids and n is not None and ids[i]!=wanted[0]}
        if not moves:continue
        plan[section]=wanted
        if sort.get(section) and SECTION_NAMES200.get(section,'раздел '+str(section)) not in locked:locked.append(SECTION_NAMES200.get(section,'раздел '+str(section)))
    return plan,locked,spaces

def number_jobs200(params):
    jobs=params.get('jobs') or []
    require(isinstance(jobs,list) and len(jobs)<=20,'Неверный порядок строк')
    for job in jobs:
        rows,order=job.get('rows'),job.get('order')
        require(isinstance(rows,list) and isinstance(order,list) and len(rows)<=2000 and sorted(order)==list(range(len(rows))),'Неверный порядок строк')
        added=job.get('added') or []
        require(int(job.get('section') or 0) in SECTION_NAMES200,'Неизвестный раздел спецификации')
        require(isinstance(added,list) and len(added)<=200 and all(i in order for i in added),'Неверный список добавленных строк')
        for i in added:
            for k in ADDED_FIELDS200.values():
                v=rows[i].get(k) or ''
                require(isinstance(v,str) and len(v)<=2000 and not re.search(r'[\x00-\x09\x0b-\x1f]',v),'Проверьте длину и символы в добавленной строке')
        blanks=job.get('blanks') or [];spaced=job.get('spaced') or []
        require(isinstance(spaced,list) and all(i in order for i in spaced),'Неверное число пустых строк')
        job['section']=int(job['section'])
        require(isinstance(blanks,list) and len(blanks) in (0,len(rows)) and all(n is None or isinstance(n,int) and 0<=n<=60 for n in blanks),'Неверное число пустых строк')
    require(len({job['section'] for job in jobs})==len(jobs),'Неверный порядок строк')
    rows_check200(jobs)
    return jobs

def number_move200(sd,section,wanted,command):
    """One row, one step at a time, and the order is read after each."""
    read=lambda:number_objects200(sd,section)
    rows=lambda items:[x[0] for x in items if x[1]==1]
    now=read();require(sorted(rows(now))==sorted(wanted),'Состав раздела изменился')
    for index,ref in enumerate(wanted):
        while rows(now).index(ref)>index:
            before=[x[0] for x in now];place=before.index(ref)
            number_choose200(sd,now[place][2])
            command(MOVE_UP200)
            before[place-1],before[place]=before[place],before[place-1]
            now=settled200(read,lambda n:[x[0] for x in n]==before,'КОМПАС не подтвердил перемещение строки')

def number_unsort200(sd,section,command):
    """КОМПАС gives its own order to a sorted section. The switch works on the section of the current row."""
    sort=lambda:next(bool(x.SortObjects) for x in sd.SpecificationTuning.Sections if int(x.Number)==section)
    if not sort():return
    number_choose200(sd,next(o for _,kind,o in number_objects200(sd,section) if kind==1))
    command(SORT_SECTION200)
    settled200(sort,lambda on:not on,'КОМПАС не выключил сортировку в разделе «'+SECTION_NAMES200.get(section,str(section))+'»')

def number_space200(sd,section,wanted,command):
    """The empty lines above the rows: the extra ones are deleted, the missing ones are added after the line above."""
    read=lambda:number_objects200(sd,section)
    for ref,count in wanted.items():
        while True:
            now=read();have=number_gaps200(now).get(ref)
            if have is None or len(have)==count:break
            total=len(now);step=1 if len(have)<count else -1
            place=[x[0] for x in now].index(ref)
            if step>0:number_choose200(sd,now[place-1][2]);command(EMPTY_LINE200)
            else:require(CastTo(now[place-1][2],'ISpecificationObject').Delete(),'КОМПАС не удалил пустую строку')
            settled200(read,lambda n:len(n)==total+step and len(number_gaps200(n).get(ref) or [])==len(have)+step,'КОМПАС не '+('добавил' if step>0 else 'удалил')+' пустую строку')

def number_leads200(p):
    with document(p,opened()) as d:return leaders160(d)[0]

def lost_leads200(name,before,after,numbers):
    """A leader that has lost its row keeps the old number, which now belongs to another row. numbers: {old: new}."""
    if len(before)!=len(after):return []
    return [name+': выноска «'+b['pos']+'» ('+b['view']+') не связана со строкой СП. Номер остался прежним, а строка теперь под номером '+numbers[b['pos']]
            for b,a in zip(before,after) if a['pos']==b['pos'] and numbers.get(b['pos'],b['pos'])!=b['pos']]

def spec_number200(params):
    files,owner,spw,_=format_owner200(params);jobs=number_jobs200(params);back=off_rows200(owner,params.get('show'));asm=Path(owner['filename'])
    connect();docs=opened();hide=app.HideMessage
    def tied200(linked):
        # The rows are told apart by the assembly; a SPW that is not tied to it has only rows of its own.
        return asm_keys200(asm,opened()) if rows_touch200(jobs) and any(same_path170(p,asm) for p in linked) else set()
    if params.get('action')!='write':
        app.HideMessage=1
        try:
            with document(spw,docs) as d:
                sd=CastTo(d,'IKompasDocument').SpecificationDescriptions.Item(0)
                rows=rows_plan200(sd,jobs,tied200(linked200(d)));rows_drop200(jobs,rows);number_added200(sd,jobs)
                plan,locked,spaces=number_plan200(sd,jobs)
                cdws=[p for p in linked200(d) if p.suffix.lower()=='.cdw']
        finally:app.HideMessage=hide
        return dict(moved=[SECTION_NAMES200.get(n,str(n)) for n in plan],sorted=locked,spaced=[SECTION_NAMES200.get(int(j['section']),str(j['section'])) for j in jobs if j.get('spaced')],
            drawings=[p.name for p in cdws],hidden=sorted(set(rows['hide'].values())),gone=[t for _,t in rows['gone']],edited=[x[2] for x in rows['edits']],
            sections=[row_title200(j['rows'][i])+' → '+SECTION_NAMES200[j['section']] for j in jobs for i in range(len(j['rows'])) if (j['section'],i) in rows['moved']],
            back=[r['name'] for r in back],skipped=rows['skipped'],missed=rows['missed'])
    require(params.get('stamp')==snapshot.get('stamp'),'Проект изменился. Перечитайте проект.')
    folder=project_base(rootfile())
    app.HideMessage=1;front=app.ActiveDocument;touched=[];backup=None;notices=[];positions={};offs={}
    try:
        with document(spw,docs) as d:
            linked=linked200(d);before=spec_rows160(d);tied=tied200(linked)
            first=rows_plan200(CastTo(d,'IKompasDocument').SpecificationDescriptions.Item(0),jobs,tied);hidden=dict(first['hide']);notices+=first['skipped']
            # The numbers of the rows that go away: their leaders stay on the drawing.
            gone={cell[1]:row_title200(j['rows'][i]) for j in jobs for i,cell in row_find200(CastTo(d,'IKompasDocument').SpecificationDescriptions.Item(0),j).items() if i in (j.get('gone') or []) and cell[1]}
        require(not (hidden or back) or any(same_path170(p,asm) for p in linked),'СП не подключена к сборке '+asm.name)
        cdws=[p for p in linked if p.suffix.lower()=='.cdw'];own_files=list(dict.fromkeys([spw,asm]+linked))
        for p in own_files:require(p.resolve()==p and p.is_relative_to(folder) and os.access(p,os.W_OK),'Файл вне папки проекта или только для чтения: '+p.name)
        # The SPW and the drawing take the rows from the assembly, the open one with its unsaved edits too.
        for p in own_files:require(p not in docs or not docs[p].Changed,'Сохраните в КОМПАСе '+p.name+': в нём есть несохранённые правки')
        for p in own_files:require(p not in docs or not docs[p].ReadOnly,'Открыт только для чтения: '+p.name)
        backup=newfolder(storage,'Резервные копии')
        for p in own_files:
            saved=backup/p.relative_to(folder);saved.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(p,saved)
        def shown(p,work):
            """Opens a document in a window, where КОМПАС brings it up to date, and saves it."""
            was=p in docs
            if was:docs[p].Close(0)
            touched.extend(x for x in own_files if x not in touched)
            d=app.Documents.Open(str(p),True,False)
            if not d or Path(d.PathName)!=p:raise ValueError(not_open200(p))
            try:
                require(not d.ReadOnly,'Только чтение: '+p.name)
                d.Active=True;work(d);d.Save();require(not d.Changed,'Не удалось сохранить '+p.name)
            finally:
                if not was:d.Close(0)
        def number(d):
            form=form_lost200(d,spw)
            if form:
                chosen=form_file200('')
                require(chosen,'Бланк СП не найден, при сохранении она потеряла бы его. Укажите бланк: «Настройки» → «Шаблоны»')
                form_apply200(d,chosen);d.Active=True
            sd=CastTo(d,'IKompasDocument').SpecificationDescriptions.Item(0)
            def command(n):
                # The commands work on the window in front: a click of the user in another one must not send them there.
                require(app.ActiveDocument and Path(app.ActiveDocument.PathName or '.')==spw,'Во время записи в КОМПАСе открыли другое окно')
                require(app.IsKompasCommandEnable(n),'КОМПАС не дал выполнить команду')
                app.ExecuteKompasCommand(n,False)
                # A new line stays open for typing: the next command would only close it and do nothing.
                if n==EMPTY_LINE200:app.StopCurrentProcess(True,d)
            # The SPW has taken the assembly over by now: the rows switched off there are gone from it.
            rows=rows_plan200(sd,jobs,tied);require(not rows['hide'],'СП не убрала строки сборки: '+', '.join(sorted(set(rows['hide'].values()))))
            rows_write200(rows);rows_drop200(jobs,rows);number_added200(sd,jobs,True,rows['moved'])
            plan,_,spaces=number_plan200(sd,jobs,True)
            for section,wanted in plan.items():
                number_unsort200(sd,section,command)
                number_move200(sd,section,wanted,command)
            for section,wanted in spaces.items():number_space200(sd,section,wanted,command)
            command(MAKE_POSITIONS200)
            for section,wanted in plan.items():
                settled200(lambda:[x[0] for x in number_objects200(sd,section) if x[1]==1],lambda now:now==wanted,'Порядок строк не удержался')
            for section,wanted in spaces.items():
                settled200(lambda:number_gaps200(number_objects200(sd,section)),lambda now:all(len(now[r])==n for r,n in wanted.items() if r in now),'Пустые строки не удержались')
            positions['now']=spec_rows160(d)
        try:
            leads={p:number_leads200(p) for p in cdws}
            if hidden or back:touched.append(asm);offs=asm_rows200(asm,owner,hidden,back,opened())
            shown(spw,number)
            for p in cdws:shown(p,lambda d:None)
            with document(spw,opened()) as d:after=spec_rows160(d)
            line=lambda rows:[(x['section'],x['pos'],x['mark'],x['name']) for x in rows]
            numbers={x['pos']:y for x in before if x['pos'] for y in [next((z['pos'] for z in after if z['key']==x['key']),'')] if y}
            for p in cdws:
                now=number_leads200(p);lost=lead_left200(p.name,leads[p],now,gone)
                notices+=lost or lost_leads200(p.name,leads[p],now,numbers)
            require(line(after)==line(positions['now']),'После сохранения номера в СП другие')
        except Exception as error:raise put_back200(touched,backup,folder,error)
    finally:to_front200(front);app.HideMessage=hide
    marks=off_marks200(owner,offs or [])
    try:new_versions200(own_files)
    except Exception as e:notices.append('Снимок вкладки не сохранён. '+str(e))
    if not cdws:notices.append('К СП не подключён сборочный чертёж, выноски не обновлялись')
    was={x['key']:x['pos'] for x in before if x['key']}
    changed=[dict(name=x['name'],before=was[x['key']],after=x['pos']) for x in after if x['key'] in was and was[x['key']]!=x['pos']]
    try:record_step('Позиции в СП',folder,backup,own_files,{},[dict(file=spw.name,field='position',before=x['before'],after=x['after']+' · '+x['name']) for x in changed]+[dict(file=spw.name,field='position',before='',after='Добавлена строка · '+' '.join(str(j['rows'][i].get('name') or j['rows'][i].get('mark')).split())) for j in jobs for i in j.get('added') or []]+[dict(file=spw.name,field='position',before=t,after='Строка удалена') for t in dict.fromkeys(gone.values())]+[dict(file=asm.name,field='position',before='',after='Возвращена в СП · '+r['name']) for r in back] or [dict(file=spw.name,field='position',before='',after='Расставлены заново')],readaliases())
    except Exception as e:notices.append('История не записана. '+str(e))
    issues=[]
    if cdws:
        try:issues=spec_check160(dict(spw=params['spw']))['issues']
        except Exception as e:notices.append('Проверка СП ↔ СБ не выполнена. '+str(e))
    return dict(changed=changed,drawings=[p.name for p in cdws],issues=[x['text'] for x in issues],notices=notices,backup=str(backup),off=marks)
