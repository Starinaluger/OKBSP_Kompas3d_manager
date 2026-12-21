def files_action(params):
    # free: «Проводник» without a project, from the home folder; nothing of a project is checked or changed.
    free=params.get('free') is True
    root=None if free else rootfile();base=browse_home() if free else project_base(root);folder=files_folder(params,root)
    require(folder.is_dir() and (free or folder!=folder.parent),'Папка проекта недоступна · '+str(folder))
    action=params.get('action')
    if params.get('expectedFolder'):
        require(Path(params['expectedFolder'])==folder,'Папка изменилась. Обновите список и повторите действие.')
    favourites=storage/'favourites.json'
    if action=='base':
        require(not free,'Без проекта папка проекта не выбирается')
        # An empty folder returns to the folder chosen by itself (project_auto).
        chosen=next((d for d in folder_levels(root) if str(d)==params.get('folder')),None)
        require(params.get('folder')=='' or chosen and chosen.is_dir(),'Папка недоступна')
        file=storage/'project-folders.json'
        try:saved=json.loads(file.read_text('utf8'))
        except (OSError,ValueError):saved={}
        if chosen:saved[ident(str(root).casefold())]=str(chosen)
        else:saved.pop(ident(str(root).casefold()),None)
        save_json(file,saved)
        mobile_save(snapshot)  # the file for the phone moves to the new home folder
        return {}
    if action=='folder':
        os.startfile(str(folder));return {}
    if action in ('tree','star'):
        try:saved=json.loads(favourites.read_text('utf8'))
        except (OSError,ValueError):saved={}
        # Full paths, so the marks survive a change of the project folder.
        mark='free111' if free else ident(str(root).casefold())
        if mark not in saved:saved[mark]=[] if free else [str(root.parent/rel) for rel in saved.get(ident(str(root.parent).casefold()),[])]
        own=saved[mark]
        if action=='star':
            item=str(folder/str(params.get('path')))
            if item in own:own.remove(item)
            else:
                project_item(params.get('path'),folder);own.append(item)
            save_json(favourites,saved)
            return {}
        dirs=[]
        # Above the project the tree is shallow: a disk of all projects is not read whole.
        # The home folder holds all projects: without a project the tree is read four levels deep.
        for entry in files_scan(folder,(4 if free else 40) if folder==base else 2):
            if entry.is_dir():dirs.append(str(Path(entry.path).relative_to(folder)))
            if len(dirs)>=3000:break
        stars=[dict(path=str(Path(x).relative_to(folder)),dir=Path(x).is_dir()) for x in own if Path(x).is_relative_to(folder) and Path(x).exists()]
        if free:return dict(levels=[],views=[str(d) for d in free_levels()],work='',base=str(base),folder=str(folder),name=folder.name or str(folder),dirs=sorted(dirs,key=str.casefold),stars=stars)
        return dict(levels=[str(d) for d in folder_levels(root)],auto=str(project_auto(root)),views=[str(d) for d in view_levels(root)],work=str(root.parent),base=str(base),folder=str(folder),name=folder.name,dirs=sorted(dirs,key=str.casefold),stars=stars)
    if action=='pages':
        p=project_item(params.get('path',''),folder)
        require(p.suffix.lower()=='.pdf' and p.is_file(),'Это не PDF')
        import fitz
        with pdfLock,fitz.open(str(p)) as doc:return dict(count=doc.page_count)
    if action=='watermark':
        # A copy with the mark lies next to the PDF; the previous copy goes to Old.
        made=[]
        for rel in params.get('paths',[]):
            p=project_item(rel,folder)
            require(p.suffix.lower()=='.pdf' and p.is_file(),'Водяной знак ставится только на PDF · '+p.name)
            mark=' — с водяным знаком'
            target=p.with_name((p.stem if p.stem.endswith(mark) else p.stem+mark)+'.pdf')
            temp=p.with_name(uuid.uuid4().hex+'.pdf')
            try:
                shutil.copyfile(p,temp)
                watermark42(temp,params.get('watermark') or {})
                publish42(temp,target)
            finally:
                if temp.exists():temp.unlink()
            made.append(str(target.relative_to(folder)))
        require(made,'Выберите PDF')
        return dict(paths=made)
    if action=='step':return step_action(params,folder)
    if action=='peek':
        s=params.get('sheet');return file_peek(project_item(params.get('path',''),folder),s if isinstance(s,int) else 0)
    known={} if free else files_usage()
    if action=='list':
        top=project_item(params.get('path',''),folder);query=str(params.get('query') or '').strip().casefold();items=[];more=False
        require(top.is_dir(),'Это не папка')
        skip=frozenset(s.casefold() for s in params.get('skip') or [] if isinstance(s,str)) if query else frozenset()
        for entry in (files_scan(top,40,skip) if query else (e for e in os.scandir(top) if not hidden_item(e))):
            if query and query not in entry.name.casefold():continue
            if len(items)>=(600 if query else 5000):
                more=True;break
            try:items.append(file_item(entry,folder,known))
            except OSError:pass
        return dict(items=items,more=more)
    if action=='make':
        target=project_item(params.get('path',''),folder)/file_name(params.get('name'))
        require(not target.exists(),'Уже существует: '+target.name)
        target.mkdir();return dict(path=str(target.relative_to(folder)))
    paths=[project_item(rel,folder) for rel in params.get('paths',[])]
    require(paths and folder not in paths,'Выберите файлы или папки')
    if action=='open':
        p=paths[0]
        require(p.suffix.lower() not in PROGRAMS111,'Программы и ярлыки запускайте через Проводник.')
        if p.suffix.lower() in ('.m3d','.a3d','.cdw','.spw') and p.is_file():
            doc=open_for_edit(p);return dict(message=('КОМПАС открыл файл только для чтения · ' if doc.ReadOnly else 'Открыто в КОМПАСе · ')+p.name)
        os.startfile(str(p));return dict(message='Открыто · '+p.name)
    if action=='show':
        subprocess.Popen('explorer.exe /select,"'+str(paths[0])+'"');return {}
    if action=='pack':
        require(len({p.parent for p in paths})==1,'Упаковываются файлы одной папки')
        return dict(path=str(zip_pack(paths,None).relative_to(folder)))
    if action=='unpack':return dict(path=str(zip_unpack(paths[0]).relative_to(folder)))
    # Include other open tabs when checking operations that can break model links.
    roots=set() if free else {root}
    if action in ('check','delete','rename') or (action=='paste' and params.get('move') is True):
        for state in projects.values():
            if not state.get('rows'):continue
            roots.add(Path(state['rows'][0]['filename']))
            known.update(files_usage(state))
    info=[(p,*files_inside(p,known)) for p in paths]
    used=[u for _,_,inside in info for u in inside]
    main=lambda p:any(r==p or p in r.parents for r in roots)
    if action=='check':return dict(count=sum(n for _,n,_ in info),used=used[:200],more=len(used),root=any(main(p) for p in paths))
    linked=[u['name'] for u in used if u['kompas']]
    if action=='delete':
        require(not any(main(p) for p in paths),'Главная сборка проекта не удаляется.')
        require(len(used)<=int(params.get('used',0)),'Состав папки изменился. Повторите удаление.')
        recycle(paths);return dict(count=len(paths))
    if action=='rename':
        p=paths[0];name=file_name(params.get('name'));target=p.with_name(name)
        require(name!=p.name,'Имя не изменилось')
        require(not target.exists() or name.casefold()==p.name.casefold(),'Уже существует: '+name)
        require(not linked,'Файл связан с проектом. Его переименование должно обновить ссылки.' if p.is_file() else 'В папке есть файлы сборки: '+', '.join(linked[:3])+'. Переименование порвёт ссылки.')
        require(p.is_dir() or p.suffix.lower() not in KOMPAS111 or target.suffix.lower()==p.suffix.lower(),'Расширение файла КОМПАСа менять нельзя.')
        p.rename(target);return dict(path=str(target.relative_to(folder)))
    if action=='paste':
        target=project_item(params.get('target',''),folder);move=params.get('move') is True
        require(target.is_dir(),'Выберите папку')
        if move:require(not linked,'Перемещение порвёт ссылки сборки: '+', '.join(linked[:3])+'. Такие файлы можно только копировать.')
        for p in paths:require(target!=p and p not in target.parents,'Папку нельзя поместить в саму себя: '+p.name)
        plan=[]
        reserved=set()
        for p in paths:
            dest=target/p.name
            if move:
                if p.parent==target:continue
                require(dest not in reserved,'В выбранных папках есть одноимённые объекты: '+p.name+'. Переместите их по отдельности.')
                require(not dest.exists(),'Уже существует: '+p.name)
                reserved.add(dest)
            else:
                n=1
                while dest.exists() or dest in [d for _,d in plan]:
                    dest=target/(p.stem+' — копия'+(f' ({n})' if n>1 else '')+p.suffix if p.is_file() else p.name+' — копия'+(f' ({n})' if n>1 else ''));n+=1
            plan.append((p,dest))
        for p,dest in plan:
            if move:p.rename(dest)  # Windows откажет, если после проверки уже появился другой файл.
            elif p.is_dir():shutil.copytree(p,dest)
            else:shutil.copy2(p,dest)
        return dict(count=len(plan),paths=[str(d.relative_to(folder)) for _,d in plan])
    raise ValueError('Неизвестная команда')
