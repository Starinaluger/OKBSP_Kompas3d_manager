



from xml.sax.saxutils import escape
from zipfile import ZipFile,ZipInfo,ZIP_DEFLATED
reports={}
def excel_export(params):
    headers=params['headers'];rows=params['rows']
    require(rows and 1<=len(headers)<=24 and len(rows)<100000,'Проверьте выбор строк и столбцов.')
    def txt(v):return escape(re.sub(r'[\x00-\x08\x0b\x0c\x0e-\x1f]','',str(v))[:32767])
    ns='http://schemas.openxmlformats.org/spreadsheetml/2006/main'
    rel='http://schemas.openxmlformats.org/officeDocument/2006/relationships'
    pack='http://schemas.openxmlformats.org/package/2006/relationships'
    def cell(i,n,v,style):
        ref=chr(65+i)+str(n)
        if isinstance(v,(float,int)) and not isinstance(v,bool) and math.isfinite(v):return f'<c r="{ref}" s="{style}"><v>{v}</v></c>'
        return f'<c r="{ref}" t="inlineStr" s="{style}"><is><t xml:space="preserve">{txt(v)}</t></is></c>'
    def xf(font,fill,level=0,head=False):
        align='horizontal="center" vertical="center" wrapText="1"' if head else f'vertical="center" indent="{level}"'
        return f'<xf numFmtId="0" fontId="{font}" fillId="{fill}" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment {align}/></xf>'
    # As the tables of the bureau (ОЭС АРГУС децимальные номера.xlsm): GOST Type BU italic, the head peach, the assemblies light blue.
    # The user may change it in «Оформление Excel» (look.excel122, 11-purchases.js); every value is checked here.
    style=params.get('style') or {}
    color=lambda k,d:(lambda v:v if re.fullmatch(r'[0-9A-F]{6}',v) else d)(str(style.get(k,'')).lstrip('#').upper())
    face=str(style.get('font') or 'GOST Type BU')
    if not re.fullmatch(r'[\w .-]{1,40}',face):face='GOST Type BU'
    size=int(style.get('size') or 12) if str(style.get('size') or 12).isdigit() else 12
    size=min(max(size,8),20);italic='<i/>' if style.get('italic',True) else ''
    zoom=min(max(int(style.get('zoom') or 115),50),200) if str(style.get('zoom') or 115).isdigit() else 115
    fonts=''.join('<font>'+('<b/>' if b else '')+f'{italic}<sz val="{sz}"/><color rgb="FF000000"/><name val="{escape(face)}"/><charset val="204"/></font>' for b,sz in [(0,size),(1,size),(1,size+2),(1,size)])
    fills='<fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>'+''.join(f'<fill><patternFill patternType="solid"><fgColor rgb="FF{c}"/><bgColor indexed="64"/></patternFill></fill>' for c in ('FFFFFF',color('head','F6C6AD'),color('asm','D0DFE6'),'FFFFFF',color('zebra','F4F4F4') if style.get('stripes',True) else 'FFFFFF'))
    xfs=[xf(0,0),xf(2,2),xf(1,3,head=True)]+[xf(3 if g==0 else 0,4+g,lev) for g in range(3) for lev in range(8)]
    styles=f'<styleSheet xmlns="{ns}"><fonts count="4">{fonts}</fonts><fills count="7">{fills}</fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="{len(xfs)}">{"".join(xfs)}</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>'
    end=chr(64+len(headers))
    widths=[min(72,max(15,len(h)+5,max((len(str(r['cells'][i]))+4 for r in rows),default=0))) for i,h in enumerate(headers)]
    if len(widths)==1:widths[0]=70
    cols=''.join(f'<col min="{i}" max="{i}" width="{width}" customWidth="1"/>' for i,width in enumerate(widths,1))
    title=snapshot['rows'][0]['name']+'   /   '+params['title']
    body=['<row r="1" ht="30" customHeight="1">'+cell(0,1,title,1)+'</row>','<row r="2" ht="36" customHeight="1">'+''.join(cell(i,2,v,2) for i,v in enumerate(headers))+'</row>']
    for n,r in enumerate(rows,3):
        level=min(max(int(r.get('level',0)),0),7)
        base=3 if r.get('asm') else 11+8*(n%2)
        vals=r['cells']
        require(len(vals)==len(headers),'Не совпадают столбцы')
        text=''.join(cell(i,n,v,base+(level if i==params['indent'] else 0)) for i,v in enumerate(vals))
        body.append(f'<row r="{n}" ht="{round(size*1.6+1)}" customHeight="1" outlineLevel="{level}">{text}</row>')
    merge=f'<mergeCells count="1"><mergeCell ref="A1:{end}1"/></mergeCells>' if end!='A' else ''
    sheet=f'<worksheet xmlns="{ns}"><sheetPr><outlinePr summaryBelow="0"/></sheetPr><dimension ref="A1:{end}{len(body)}"/><sheetViews><sheetView workbookViewId="0" showGridLines="0" zoomScale="{zoom}" zoomScaleNormal="{zoom}"><pane ySplit="2" topLeftCell="A3" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><sheetFormatPr defaultRowHeight="{round(size*1.6+1)}" outlineLevelRow="7"/><cols>{cols}</cols><sheetData>{"".join(body)}</sheetData><autoFilter ref="A2:{end}{len(body)}"/>{merge}</worksheet>'
    content='<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>'+''.join(f'<Override PartName="/xl/{f}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.{k}+xml"/>' for f,k in [('workbook','sheet.main'),('worksheets/sheet1','worksheet'),('styles','styles')])+'</Types>'
    names={'[Content_Types].xml':content,'_rels/.rels':f'<Relationships xmlns="{pack}"><Relationship Id="rId1" Type="{rel}/officeDocument" Target="xl/workbook.xml"/></Relationships>','xl/workbook.xml':f'<workbook xmlns="{ns}" xmlns:r="{rel}"><sheets><sheet name="Ведомость" sheetId="1" r:id="rId1"/></sheets></workbook>','xl/_rels/workbook.xml.rels':f'<Relationships xmlns="{pack}"><Relationship Id="rId1" Type="{rel}/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="{rel}/styles" Target="styles.xml"/></Relationships>','xl/styles.xml':styles,'xl/worksheets/sheet1.xml':sheet}
    dest=rootfile().parent/'Excel'
    require(dest.resolve()==dest and rootfile().parent.exists(),'Путь к проекту недоступен')
    dest.mkdir(exist_ok=True)
    file=dest/(rootfile().stem[:75]+' — '+('Дерево' if params.get('tree') else 'Список')+' '+time.strftime('%Y%m%d-%H%M%S')+'.xlsx')
    if file.exists():file=file.with_name(file.stem+'-'+uuid.uuid4().hex[:6]+'.xlsx')
    with ZipFile(file,'x',ZIP_DEFLATED) as z:
        for path,xml in names.items():z.writestr(path,'<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'+xml)
    key=ident(file)
    reports[key]=file
    return dict(file=str(file),key=key,count=len(rows))

def history_path():
    return storage/('history-'+ident(snapshot.get('project') or '')+'.json')
def history_read():
    f=history_path()
    return json.loads(f.read_text(encoding='utf8')) if f.exists() else []
def record_step(title,folder,backup,paths,renames,changes,oldaliases=None):
    records=history_read()
    files=[]
    for p in sorted(paths):
        q=renames.get(p,p)
        files.append(dict(before=str(p.relative_to(folder)),after=str(q.relative_to(folder)),original=filehash(backup/p.relative_to(folder)),saved=filehash(q)))
    records.append(dict(id=backup.name,title=title,date=time.strftime('%d.%m.%Y %H:%M:%S'),folder=str(folder),files=files,changes=changes,aliases={str(x):(oldaliases or {}).get(str(x)) for x in set(renames)|set(renames.values())}))
    save_json(history_path(),records)
# The PDFs made right after a write belong to its step: the undo brings the former ones back from «Old».
def pdf_step200(step,kept):
    steps=history_read();own=next((x for x in steps if x['id']==step and not x.get('undone')),None)
    require(own,'Запись не найдена в истории')
    backup=storage/'Резервные копии'/step/'PDF';backup.mkdir(parents=True,exist_ok=True)
    for target,old in kept:
        spare=''
        if old:
            # «Old» may be cleaned by the user before the undo.
            spare=uuid.uuid4().hex+'.pdf';shutil.copy2(old,backup/spare)
        own.setdefault('pdfs',[]).append(dict(file=str(target),old=str(old) if old else '',spare=spare,saved=filehash(target)))
    save_json(history_path(),steps)
def pdf_back200(step):
    """After the drawings are back: (names of the PDFs that are back or gone, what could not be done)."""
    done=[];left=[]
    backup=storage/'Резервные копии'/step['id']/'PDF'
    for x in reversed(step.get('pdfs') or []):
        target=Path(x['file']);old=Path(x['old']) if x['old'] else None
        try:
            require(target.suffix.lower()=='.pdf' and target.resolve()==target,'Недопустимый путь')
            require(target.is_file() and filehash(target)==x['saved'],'PDF с тех пор менялся, оставлен как есть')
            spare=backup/x['spare'] if x['spare'] else None
            source=old if old and old.is_file() and (not spare or not spare.is_file() or filehash(old)==filehash(spare)) else spare
            require(not old or source and source.is_file(),'Прежний PDF не найден')
            # The PDF of the undone write is kept beside the former ones as well.
            aside=target.parent/'Old'/(target.stem+' — отменён'+target.suffix);n=2
            aside.parent.mkdir(exist_ok=True)
            while aside.exists():aside=aside.with_name(target.stem+' — отменён_'+str(n)+target.suffix);n+=1
            target.rename(aside)
            try:
                if source:shutil.copy2(source,target)
            except Exception:
                aside.replace(target);raise
            if source is not None and source==old:
                try:old.unlink()
                except OSError:pass
            key=ident(str(target).casefold())
            if source is None:
                snapshot['files'].pop(key,None);snapshot.get('pdfFormats',{}).pop(key,None)
                for spw,pdf in list(snapshot.get('specPdf',{}).items()):
                    if pdf==key:snapshot['specPdf'].pop(spw)
                for r in snapshot['rows']:
                    if key in (r.get('pdf') or []):r['pdf'].remove(key)
            elif key in snapshot['files']:snapshot.setdefault('pdfFormats',{})[key]=pdf_formats(target)
            done.append(target.name)
        except Exception as e:left.append(target.name+' · '+str(e))
    return done,left
def history_action(params):
    global snapshot
    if params.get('log'):
        folder=log_folder200();folder.mkdir(parents=True,exist_ok=True)
        os.startfile(str(folder));return {}
    if params.get('unfinished'):return dict(items=unfinished200(project_base(rootfile())))
    if params.get('back'):connect();return unfinished_back200(str(params['back']),project_base(rootfile()))
    if params.get('leave'):
        require(any(x['id']==params['leave'] for x in unfinished200(project_base(rootfile()))),'Этой записи уже нет')
        writing_done200(storage/'Резервные копии'/params['leave']);return {}
    steps=history_read()
    active=[x for x in steps if not x.get('undone')]
    if not params.get('restore'):
        return dict(path=str(history_path()),items=steps[::-1],latest=active[-1]['id'] if active else '')
    require(active and active[-1]['id']==params['restore'],'Обновите историю.')
    step=active[-1]
    # The steps before 1.15.21 were written with the folder of the assembly, the newer ones with the folder of the project.
    folder=next((f for f in (project_base(rootfile()),rootfile().parent) if str(f)==step['folder']),None)
    require(folder and re.fullmatch(r'[\d_-]+[a-f0-9]{5}',step['id']),'Другой проект')
    backup=storage/'Резервные копии'/step['id']
    connect()
    docs=opened()
    pairs=[]
    for f in step['files']:
        p,q,src=folder/f['before'],folder/f['after'],backup/f['before']
        for target in [p,q]:
            require(target.resolve()==target and target.is_relative_to(folder) and target.suffix.lower() in ('.a3d','.m3d','.cdw','.spw'),'Недопустимый путь')
            require(target not in docs,'Закройте в КОМПАСе документ '+target.name)
        require(src.resolve()==src and src.is_relative_to(backup) and filehash(src)==f['original'],'Повреждена копия '+p.name)
        require(q.is_file() and filehash(q)==f['saved'],'После операции файл изменён. Восстановление остановлено · '+q.name)
        require(p==q or not p.exists(),'Исходное имя занято · '+p.name)
        pairs.append((p,q,src))
    safety=newfolder(storage,'Перед восстановлением')
    for p,q,src in pairs:
        save=safety/q.relative_to(folder)
        save.parent.mkdir(exist_ok=True,parents=True)
        shutil.copy2(q,save)
    old=snapshot
    aliases=readaliases()
    try:
        for p,q,src in pairs:
            shutil.copy2(src,p)
            if p!=q:q.rename(safety/(uuid.uuid4().hex+q.suffix))
        if step['aliases']:
            updated=aliases.copy()
            for k,v in step['aliases'].items():
                require(k in {str(x) for a,b,_ in pairs for x in (a,b)},'Путь вне операции')
                if v is None:updated.pop(k,None)
                else:updated[k]=v
            save_json(aliasFile,updated)
        if any(p.suffix.lower() in ('.m3d','.a3d') for p,q,src in pairs):
            root=next((p for p,q,_ in pairs if q==rootfile()),rootfile())
            with document(root,{}) as d:fresh=scan(d,root)
            fresh['project']=old.get('project')
            snapshot=fresh
            keepstate()
        step['undone']=time.strftime('%d.%m.%Y %H:%M:%S')
        save_json(history_path(),steps)
    except Exception:
        for p,q,src in pairs:
            if p!=q and p.exists():p.rename(safety/(uuid.uuid4().hex+p.suffix))
            shutil.copy2(safety/q.relative_to(folder),q)
        if step['aliases']:save_json(aliasFile,aliases)
        snapshot=old
        keepstate()
        raise
    pdfs,left=pdf_back200(step)
    if pdfs:keepstate()
    return dict(snapshot=snapshot,pdfs=pdfs,pdfLeft=left)
def stale_files200(params):
    """The names of the files the writing would reach that were saved after the table was read: {changes: [{uid, k}], all}.
    The page reads the project again before it writes (99-reread200.js). КОМПАС is not asked."""
    rows=snapshot['rows'];byid={r['uid']:r for r in rows};touched=set()
    changes=params.get('changes') or []
    if params.get('all') or any(ch['k']=='idx' for ch in changes):touched={r['filename'] for r in rows if r['file']}
    else:
        for ch in changes:
            r=byid.get(ch['uid'])
            if not r:continue
            inside=ch['k'] in ('layer','section130','note200','tie200','spec200') or r.get('virtual46')
            if not inside:touched.add(r['filename'])
            elif r['parent'] is not None:touched.add(rows[r['parent']]['filename'])
        # Every assembly above is written too, as in apply_changes.
        for r in reversed(rows):
            if r['file'] and r['filename'] in touched and r['parent'] is not None:touched.add(rows[r['parent']]['filename'])
    seen={}
    for r in rows:
        p=r['filename']
        if r['file'] and p in touched and r.get('version'):
            if p not in seen:seen[p]=pathstat(Path(p))
            if seen[p] and seen[p]!=r['version']:touched.discard(p);seen[p]=None
    return dict(stale=[Path(p).name for p,v in seen.items() if v is None])
def preflight(params):
    if params.get('stale'):return stale_files200(params)
    byid={r['uid']:r for r in snapshot['rows']}
    folder=project_base(rootfile())  # the whole folder of the project, as in apply_changes
    errors={};replaceable={}
    connect()
    docs=opened()
    density=known_densities() if any(ch['k']=='mat' for ch in params['changes']) else {}
    for ch in params['changes']:
        r=byid[ch['uid']]
        k=ch['k']
        if (k in ('layer','section130','note200','tie200','spec200') or r.get('virtual46') and k in ('name','mark','virtualMass46')) and r['parent'] is not None:
            r=snapshot['rows'][r['parent']]
        p=Path(r['filename'])
        reason=''
        if not r['file'] or not p.is_file():reason='Нет отдельного файла'
        elif not p.is_relative_to(folder) or p.resolve()!=p:reason='Внешний файл защищён'
        elif not os.access(p,os.W_OK):reason='Только чтение'
        # A file saved after the reading does not stop the writing: the page reads the project again first (stale_files200).
        elif p in docs and docs[p].Changed:reason='Сохраните в КОМПАСе, есть несохранённые изменения'
        elif ch['k']=='idx' and re.search(r'[<>:"/\\|?*\x00-\x1f]',ch['value']):reason='В имени файла нельзя < > : " / \\ | ? *'
        elif ch['k']=='idx' and p.with_name(ch['value'].strip()+p.suffix).exists():
            to=p.with_name(ch['value'].strip()+p.suffix)
            if not any(Path(x['filename'])==to for x in snapshot['rows'] if x.get('file')) and all(Path(f)!=to for f in (snapshot.get('files') or {}).values()):
                replaceable[ch['uid']+':'+ch['k']]=to.name
            else:reason='Имя занято: файл используется в проекте'
        elif ch['k']=='mat' and not density.get(ch['value'].strip(),0)>0:reason='Нет плотности материала'
        if reason:errors[ch['uid']+':'+ch['k']]=reason+' · '+p.name
    return dict(errors=errors,replaceable=replaceable)
