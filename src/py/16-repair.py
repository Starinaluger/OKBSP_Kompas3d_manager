



def repair45(params):
    connect()
    folder=rootfile().parent
    require(folder.resolve()==folder,'Путь проекта перенаправлен')
    models=defaultdict(set)
    for r in snapshot['rows']:
        p=Path(r['filename'])
        if r['file'] and p.is_relative_to(folder) and p.is_file() and p.resolve()==p and p.suffix.lower() in ('.m3d','.a3d'):
            models[token(p.stem)].add(p)
    files=[f for f in projectfiles(folder) if f.suffix.lower()=='.cdw' and not set(x.casefold() for x in f.relative_to(folder).parts[:-1])&{'old','backup','резервные копии'}]
    # One drawing with the model at the path given by the user, or all the drawings with the models of the same names.
    only=params.get('key');picked=None
    if only:
        require(any(only in r['docs'] for r in snapshot['rows']) and only in snapshot['files'],'Чертёж отсутствует в проекте.')
        files=[f for f in files if f==Path(snapshot['files'][only])]
        require(files,'Чертёж вне папки проекта защищён.')
        picked=Path(os.path.normpath(str(params.get('model') or '').strip().strip('"')))
        require(picked.is_absolute() and picked.suffix.lower() in ('.m3d','.a3d'),'Нужен полный путь к файлу .m3d или .a3d')
        require(picked.is_file(),'Файл модели не найден · '+str(picked))
    owners={Path(r['filename']) for r in snapshot['rows'] if r['file']}
    chosen=set(params.get('apply',[]))
    candidates=[];done=[];issues=[];verified=0;seen=set()
    active=opened()
    def modelrefs(d):return {f for f in links(d) if f.suffix.lower() in ('.a3d','.m3d')}
    for f in files:
        choices={picked} if only else models.get(token(f.stem),set())
        if not choices:continue
        try:
            require(len(choices)==1,'Несколько одноимённых моделей')
            target=next(iter(choices))
            require(f not in active,'Закройте чертёж в КОМПАСе')
            with document(f,active) as d:refs=modelrefs(d)
            if target in refs:
                verified+=1
                continue
            require(refs,'Нет ассоциативной ссылки. Нужна ручная привязка вида')
            require(len(refs)==1,'Несколько исходных моделей')
            old=next(iter(refs))
            require(old.suffix.lower()==target.suffix.lower(),'Разные типы моделей')
            require(only or not old.is_file(),'Чертёж ссылается на существующий файл '+old.name)
            code=ident((str(f),filehash(f),str(old),str(target),filehash(target)))
            seen.add(code)
            candidates.append(dict(id=code,file=str(f.relative_to(folder)),old=str(old),exists=old.is_file(),model=str(target.relative_to(folder) if target.is_relative_to(folder) else target),outside=target not in owners))
            if code not in chosen:continue
            require(target not in active or not active[target].Changed,'Есть несохранённые изменения модели')
            backup=newfolder(storage,'Резервные копии')
            saved=backup/f.relative_to(folder)
            saved.parent.mkdir(parents=True,exist_ok=True)
            shutil.copy2(f,saved)
            require(filehash(saved)==filehash(f),'Не проверена копия')
            try:
                with writing(f) as d:
                    require(modelrefs(d)==refs,'Связи изменились')
                    CastTo(d,'IKompasDocument1').ReplaceExternalFilesNames(False,str(old),str(target))
                    require(modelrefs(d)=={target},'КОМПАС не принял замену')
                with document(f,opened()) as d:require(modelrefs(d)=={target},'Ссылка не сохранилась')
                record_step('Восстановление связи',folder,backup,[f],{},{f.name:str(old)+' → '+str(target)})
            except Exception:
                if filehash(saved)!=filehash(f):
                    temp=f.with_name(uuid.uuid4().hex+'.tmp')
                    shutil.copy2(saved,temp)
                    temp.replace(f)
                raise
            done.append(f.name)
            key=ident(str(f).casefold())
            snapshot['files'][key]=str(f)
            # A drawing of a model outside the project stays with its former row.
            for row in snapshot['rows'] if target in owners else []:
                if key in row['docs']:row['docs'].remove(key)
                if Path(row['filename'])==target:row['docs'].append(key)
        except Exception as err:issues.append(f.name+' · '+str(err))
    if chosen-seen:issues.append('Часть файлов изменилась. Выполните проверку повторно.')
    if done:keepstate()
    return dict(candidates=candidates,issues=issues,done=done,verified=verified,count=len(files))
