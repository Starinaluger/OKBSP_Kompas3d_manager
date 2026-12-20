# Menu of a project tab. The archive is written in a background thread next to the project folder.
archive_lock=threading.Lock()
archive_job={}
def packager():
    found=sorted(Path(r'C:\Program Files\ASCON').glob('KOMPAS-3D v*/Utils/KDPackageBuilder/KDPackageBuilder.exe'))
    return found[-1] if found else None
def project_folder(sid):
    require(sid in projects,'Откройте проект заново')
    folder=Path(projects[sid]['rows'][0]['filename']).parent
    require(folder.is_dir(),'Папка проекта недоступна · '+str(folder))
    return folder
def archive_list(folder):
    files=[];errors=[]
    for top,dirs,names in os.walk(folder,onerror=lambda e:errors.append(str(e.filename))):
        for name in names:
            p=Path(top)/name
            try:files.append((p,p.stat().st_size))
            except OSError:errors.append(str(p))
        if not names and not dirs:files.append((Path(top),-1))
    return files,errors
def archive_target(folder):
    require(folder.parent!=folder,'Проект лежит в корне диска. Перенесите его в отдельную папку.')
    base=folder.name+' '+time.strftime('%Y-%m-%d')
    for tail in ('',' '+time.strftime('%H-%M'),' '+time.strftime('%H-%M-%S')):
        target=folder.parent/(base+tail+'.zip')
        if not target.exists():return target
    raise ValueError('Архив с таким именем уже есть. Повторите через секунду.')
def archive_run(job,folder):
    part=Path(job['path']+'.part');created=False
    try:
        files,errors=archive_list(folder)
        job.update(total=sum(max(0,n) for _,n in files),count=len([1 for _,n in files if n>=0]))
        with ZipFile(part,'x',ZIP_DEFLATED,compresslevel=6,strict_timestamps=False) as z:
            created=True
            for p,size in files:
                name=str(Path(folder.name)/p.relative_to(folder))
                if size<0:
                    z.write(p,name);continue
                try:
                    info=ZipInfo.from_file(p,name,strict_timestamps=False)
                    info.compress_type=ZIP_DEFLATED
                    source=p.open('rb')
                except OSError:
                    errors.append(str(p));continue
                with source,z.open(info,'w') as out:
                    while True:
                        if job['stop']:raise InterruptedError
                        try:block=source.read(1<<20)
                        except OSError:
                            errors.append(str(p)+' · прочитан не полностью');break
                        if not block:break
                        out.write(block);job['done']+=len(block)
        part.rename(job['path'])
        job.update(size=Path(job['path']).stat().st_size,errors=errors[:200],state='ready')
    except InterruptedError:job['state']='stopped'
    except Exception as e:job.update(state='failed',error='Недостаточно места на диске' if getattr(e,'errno',0)==28 else str(e))
    finally:
        if created and part.exists():
            try:part.unlink()
            except OSError:pass
def project_action(params):
    action=params.get('action')
    if action=='state':return {k:v for k,v in archive_job.items() if k!='stop'}
    if action=='stop':
        if archive_job:archive_job['stop']=True
        return {}
    if action=='show':
        path=Path(archive_job.get('path',''))
        require(archive_job.get('state')=='ready' and path.is_file(),'Архив не найден')
        subprocess.Popen('explorer.exe /select,"'+str(path)+'"');return {}
    if action=='pack':
        exe=packager()
        require(exe,'Комплектовщик документов не найден. Он устанавливается вместе с КОМПАС-3D.')
        subprocess.Popen([str(exe)],cwd=str(exe.parent));return {}
    folder=project_folder(params.get('sid'))
    if action=='folder':
        os.startfile(str(folder));return {}
    if action=='plan':
        files,errors=archive_list(folder)
        return dict(folder=str(folder),path=str(archive_target(folder)),count=sum(n>=0 for _,n in files),size=sum(max(0,n) for _,n in files),free=shutil.disk_usage(folder.parent).free,errors=len(errors))
    require(action=='archive','Неизвестная команда')
    with archive_lock:
        require(archive_job.get('state')!='running','Дождитесь окончания текущего архива')
        job=dict(state='running',path=str(archive_target(folder)),done=0,total=0,count=0,stop=False)
        archive_job.clear();archive_job.update(job)
        threading.Thread(target=archive_run,args=(archive_job,folder),daemon=True).start()
    return {}
