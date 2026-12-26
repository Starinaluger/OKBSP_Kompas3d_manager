def watermark42(path,settings):
    import fitz
    text=str(settings.get('text','')).strip()
    require(0<len(text)<=120,'Введите текст водяного знака')
    opacity=min(.6,max(.03,float(settings.get('opacity',12))/100))
    fontpath=str(Path(os.environ['WINDIR'])/'Fonts'/'arialbd.ttf')
    font=fitz.Font(fontfile=fontpath)
    tmp=path.with_name(uuid.uuid4().hex+'.pdf')
    try:
        with pdfLock,fitz.open(str(path)) as doc:
            for page in doc:
                box=page.cropbox
                center=fitz.Point(box.width/2,box.height/2)
                size=min(min(box.width,box.height)*.14,min(box.width,box.height)*1.08/font.text_length(text,fontsize=1))
                point=center+fitz.Point(-font.text_length(text,fontsize=size)/2,size*.33)
                page.insert_text(point,text,fontname='wmBold',fontfile=fontpath,fontsize=size,fill_opacity=opacity,morph=(center,fitz.Matrix(45+page.rotation)))
            doc.subset_fonts()
            doc.save(str(tmp),garbage=4,deflate=True)
        os.replace(tmp,path)
    finally:
        if tmp.exists():tmp.unlink()

def publish42(temp,target,kept=None):
    """The former file goes to «Old» beside. kept: a list that gets (the file, where the former one is now, or None)."""
    old=None
    if target.exists():
        require(target.is_file() and target.resolve()==target,'Занято или перенаправлено: '+target.name)
        folder=target.parent/'Old'
        require(folder.resolve()==folder,'Папка Old перенаправлена')
        folder.mkdir(exist_ok=True)
        old=folder/target.name
        i=2
        while old.exists():
            old=folder/(target.stem+'_'+str(i)+target.suffix)
            i+=1
        target.rename(old)
    try:temp.rename(target)
    except Exception:
        if old is not None and not target.exists():old.rename(target)
        raise
    if kept is not None:kept.append((target,old))
    return target

def archive42(parent,out,fmt,row,spec,marked,occupied,destinations,how=None,kept=None):
    mark=(row.get('mark') or '').strip()
    require(mark and mark!='—','Нет обозначения для архива')
    # «Настройки → Обозначения и имена → Выдача»: the separator and whether the name follows the mark.
    how=how if isinstance(how,dict) else {}
    sep=how.get('sep') if how.get('sep') in (' - ',' ','_','-',' – ') else ' - '
    name=mark+(sep+row['name'] if how.get('name',True) and row.get('name') else '')+(' — Спецификация' if spec else '')+(' — с водяным знаком' if marked else '')
    # The formats of the sheets, each once: «… (А3)», «… (А1+А4)». A size that is not a standard one is left out.
    if fmt=='pdf' and how.get('format'):
        sizes=[x for x in dict.fromkeys(str(pdf_formats(out) or '').split()) if re.fullmatch(r'[АA]\d(?:[×x]\d+)?',x)]
        if sizes:name+=' ('+'+'.join(sizes)+')'
    name=re.sub(r'[\\/:*?"<>|\x00-\x1f]','_',name).strip(' .')
    folder=destinations[fmt.upper()+'_archive']
    require(folder.resolve()==folder,'Путь архива перенаправлен')
    folder.mkdir(exist_ok=True,parents=True)
    file=folder/(name+out.suffix)
    require(file not in occupied,'Одинаковое архивное имя: '+file.name)
    occupied.add(file)
    temp=folder/(uuid.uuid4().hex+'.tmp')
    try:
        shutil.copyfile(out,temp)
        publish42(temp,file,kept)
    finally:
        if temp.exists():temp.unlink()
    return str(file.relative_to(parent))

def links_next(params):
    """The table is already shown. Read the next drawings for about a second and return the links found so far."""
    require(snapshot['project']==params['project'] and snapshot['stamp']==params['stamp'],'Проект обновлён')
    if snapshot.get('pending43'):
        try:connect()
        except ValueError:return dict(off=True)
        links_finish(time.monotonic()+.8)
        if not snapshot['pending43']:keepstate()
    return dict(left=snapshot.get('pending43',0),rows=[[r.get('docs',[]),r.get('pdf',[])] for r in snapshot['rows']],**{k:snapshot.get(k) for k in ('files','specPdf','pdfFormats','unchecked43','archive200','linked200')})
def links_finish(deadline=None):
    match43(snapshot,True,deadline)
    snapshot['pdfFormats']={k:pdf_formats(Path(v)) for k,v in snapshot['files'].items() if v.lower().endswith('.pdf')}
    order43(snapshot)
failed71=set()
def check_layers71(params):
    require(snapshot['project']==params['project'] and snapshot['stamp']==params['stamp'],'Проект обновлён')
    groups=defaultdict(list)
    for r in snapshot['rows']:
        if r['parent'] is None or r.get('layer','')=='':continue
        parent=snapshot['rows'][r['parent']]
        if parent['file']:groups[Path(parent['filename'])].append(r)
    # The names of the layers are kept, so KOMPAS opens only new and changed assemblies, about a second per request.
    file=storage/'layers112.json'
    try:cache=json.loads(file.read_text('utf8'))
    except (OSError,ValueError):cache={}
    names={};unread=left=done=0;docs=None;changed=False
    deadline=time.monotonic()+.8
    for path,children in groups.items():
        version=pathstat(path);mark=(str(path),version,snapshot['stamp'])
        saved=cache.get(str(path),{})
        if not version or saved.get('version')!=version:
            if not version or mark in failed71:
                unread+=1;continue
            if done and time.monotonic()>=deadline:
                left+=1;continue
            done+=1
            try:
                if docs is None:
                    connect();docs=opened()
                with document(path,docs) as doc:
                    layers=getlayers(doc);lookup={}
                    for i in range(layers.Count):
                        item=layers.Layer3D(i)
                        lookup[str(item.Number)]=item.Name or ''
                    saved=dict(version=version,names=lookup)
                    if path not in docs or not docs[path].Changed:
                        cache[str(path)]=saved;changed=True
            except Exception:
                failed71.add(mark);unread+=1;continue
        for child in children:names[child['uid']]=saved['names'].get(str(child['layer']),'')
    if changed:
        try:save_json(file,{k:v for k,v in cache.items() if Path(k).is_file()})
        except OSError:pass
    return dict(names=names,unread=unread,left=left)

layerNames200={}
def layer_list42(params):
    if params.get('checks71'):return check_layers71(params)
    connect()
    names=set()
    for r in snapshot['rows']:
        if r['a'] and r['uid'] in params['parents'] and r['file']:
            # Kept by the version of the file: to open a large assembly for its layers takes ten seconds.
            p=Path(r['filename']);docs=opened();live=p in docs and docs[p].Changed;mark=(str(p),pathstat(p))
            if live or mark not in layerNames200:
                with document(p,docs) as d:
                    layers=getlayers(d);own=[]
                    for i in range(layers.Count):
                        item=layers.Layer3D(i)
                        own.append(item.Name or str(item.Number))
                if live:names.update(own);continue
                layerNames200[mark]=own
            names.update(layerNames200[mark])
    return sorted(names)


def export(ids,formats,output=None,specs=None,options=None):
    options=options or {}
    archive=[];links42={};kept=[] if options.get('step') else None
    connect()
    docs=opened()
    targets={}
    skipped=[]
    if specs:
        allowed={k for r in snapshot['rows'] if r['a'] for k in r.get('spw',[])}
        require(isinstance(specs,list) and specs and set(specs)<=allowed,'Обновите список спецификаций.')
        for key in specs:
            p=Path(snapshot['files'][key])
            require(p.suffix.lower()=='.spw' and p.resolve()==p and (p.is_relative_to(rootfile().parent) or key in snapshot.get('external44',{})),'Неверный путь спецификации')
            if p.is_file():targets[p,'pdf',0]=next(r for r in snapshot['rows'] if key in r.get('spw',[]))
            else:skipped.append(p.name+' · файл не найден')
    for r in snapshot['rows']:
        if r['uid'] not in ids:continue
        for fmt in formats:
            if fmt=='step' and ('assembly' if r['a'] else 'part') not in options.get('stepTypes',['assembly','part']):continue
            if fmt not in ['pdf','step']:raise ValueError('Неверный формат')
            keys=r['docs'] if fmt=='pdf' else [r['file']] if r['file'] else []
            if not keys:skipped.append(r['name']+' · нет источника '+fmt.upper())
            for key in keys:
                if fmt=='pdf' and 'drawKeys' in options and key not in options['drawKeys']:continue
                p=Path(snapshot['files'][key])
                # A model outside the project folder is only read: its STEP goes to the export folder of the project, as the others.
                if fmt=='step' and not p.is_relative_to(rootfile().parent) and not (p.is_file() and p.resolve()==p):
                    skipped.append(r['name']+' · внешняя модель недоступна');continue
                targets[p,fmt,(r['emb'] or 0) if fmt=='step' else 0]=r
    for key in options.get('outsideIds',[]):
        try:
            p=Path(snapshot['outside42'][key])
            root=rootfile().parent
            require(p.is_file() and p.resolve()==p and p.is_relative_to(root) and p.suffix.lower() in ('.a3d','.m3d'),'Обновите список вне сборки')
            stat=p.stat()
            require(key==ident((str(p),stat.st_size,stat.st_mtime_ns)),'Файл изменился. Обновите список.')
            with document(p,docs) as d:
                top=CastTo(d,'IKompasDocument3D').TopPart
                info={'mark':prop(top,'Marking'),'name':prop(top,'Name') or p.stem}
                num=CastTo(top,'IEmbodimentsManager').CurrentEmbodimentIndex
            if 'step' in formats and ('assembly' if p.suffix.lower()=='.a3d' else 'part') in options.get('stepTypes',[]):
                targets[p,'step',num]=info
            for ext,ok in [('.cdw','pdf' in formats),('.spw',options.get('outsideSpec'))]:
                if not ok:continue
                q=p.with_suffix(ext)
                if q.is_file() and q.resolve()==q:targets[q,'pdf',0]=info
        except Exception as err:skipped.append(str(err))
    allocated=set()
    if not targets:return dict(done=[],folder='',skipped=skipped)
    parent=output or rootfile().parent
    destinations=export_dirs43(parent,options.get('export43',{}))
    done=[]
    for p,fmt,num in targets:
        stage=None
        try:
            dest=destinations[fmt.upper()]
            require(dest.resolve()==dest,'Путь экспорта перенаправлен')
            dest.mkdir(parents=True,exist_ok=True)
            stem=p.stem+(' — Спецификация' if p.suffix.lower()=='.spw' else '')+(('-'+str(num).zfill(2)) if num else '')
            marked=fmt=='pdf' and bool(options.get('watermark'))
            if marked:stem+=' — с водяным знаком'
            target=dest/(stem+'.'+fmt)
            require(target not in allocated,'Совпадают имена в этом экспорте: '+target.name)
            allocated.add(target)
            out=stage=dest/(uuid.uuid4().hex+'.'+fmt)
            if fmt=='pdf':
                conv=app.Converter(r'C:\Program Files\ASCON\KOMPAS-3D v23\Bin\Pdf2d.dll')
                conv.Convert(str(p),str(out),0,False)
            else:
                gencache.EnsureModule('{0422828C-F174-495E-AC5D-D31014DBBE87}',0,1,0)
                lib=gencache.GetModuleForTypelib('{0422828C-F174-495E-AC5D-D31014DBBE87}',0,1,0)
                b=lib.KompasObject(GetActiveObject('Kompas.Application.5')._oleobj_)
                with document(p,docs) as d:
                    top=CastTo(d,'IKompasDocument3D').TopPart
                    if CastTo(top,'IEmbodimentsManager').CurrentEmbodimentIndex!=num:
                        require(p not in docs,'Открыто другое исполнение. Закройте файл для экспорта.')
                        useemb(d,num)
                    obj=b.TransferInterface(d,1,0)
                    params=obj.AdditionFormatParam()
                    params.Init()
                    params.format=3
                    obj.SaveAsToAdditionFormat(str(out),params)
            with out.open('rb') as f:
                start=f.read(32)
                f.seek(max(0,out.stat().st_size-1024))
                end=f.read()
            if not (start.startswith(b'%PDF-') and b'%%EOF' in end if fmt=='pdf' else start.startswith(b'ISO-10303-21;') and b'END-ISO-10303-21;' in end):
                out.rename(out.with_suffix('.'+fmt+'.invalid'))
                raise ValueError('Ошибка проверки формата')
            if marked:
                try:watermark42(out,options['watermark'])
                except Exception:
                    out.unlink()
                    raise
            out=publish42(out,target,kept)
            done.append(str(out.relative_to(parent)))
            try:archive.append(archive42(parent,out,fmt,targets[p,fmt,num],p.suffix.lower()=='.spw',marked,allocated,destinations,options.get('outName77'),kept))
            except Exception as err:skipped.append('Архив · '+p.name+' · '+str(err))
            if marked or 'uid' not in targets[p,fmt,num]:continue
            if fmt=='pdf':snapshot.setdefault('pdfFormats',{})[ident(str(out).casefold())]=pdf_formats(out)
            if fmt=='pdf' and p.suffix.lower()=='.spw':
                k=ident(str(out).casefold());snapshot['files'][k]=str(out)
                archive_drop200(snapshot,ident(str(p).casefold()))
                snapshot.setdefault('specPdf',{})[ident(str(p).casefold())]=k
            if fmt=='pdf' and p.suffix.lower()=='.cdw':
                k=ident(str(out).casefold());snapshot['files'][k]=str(out)
                links42[ident(str(p).casefold())]=k
                archive_drop200(snapshot,ident(str(p).casefold()))
                for row in snapshot['rows']:
                    if any(Path(snapshot['files'][i])==p for i in row['docs']) and k not in row['pdf']:row['pdf'].insert(0,k)
        except Exception as e:
            skipped.append(p.name+' · '+str(e))
            if stage and stage.is_file():
                try:stage.unlink()
                except OSError:pass
    if kept:
        try:pdf_step200(str(options['step']),kept)
        except Exception as err:skipped.append('Прежние PDF при отмене не вернутся · '+str(err))
    # stay130: the interface shows the new files in its own explorer («Папка проекта»), the Explorer of Windows is not opened.
    stay=options.get('stay130') is True
    if done and output is None and not stay:
        try:os.startfile(str(parent/done[0] if options.get('watermark') and len(done)==1 else parent))
        except OSError as err:skipped.append('Проводник · '+str(err))
    return dict(done=done,links42=links42,archive=archive,folder=str(parent),skipped=skipped,pdfFormats=snapshot.get('pdfFormats',{}),specPdf=snapshot.get('specPdf',{}),pdfPaths={k:snapshot['files'][k] for k in snapshot.get('specPdf',{}).values()})
