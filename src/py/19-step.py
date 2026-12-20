def step_to_part(source,target):
    """Import a STEP file into a new part. The STEP file stays as it is, nothing is overwritten."""
    d=app.Documents.Add(4,False)
    require(d,'КОМПАС не создал деталь')
    try:
        options=CastTo(CastTo(d,'IKompasDocument1').GetInterface(10131),'IAdditionConvertParameters')
        options.Format=-3
        options.NeedCreateComponentsFiles=False
        options.SaveResultDocument=False
        require(CastTo(d,'IKompasDocument3D1').ConvertFromAdditionFormat(str(source),options),'КОМПАС не прочитал STEP')
        doc=CastTo(d,'IKompasDocument3D');part=doc.TopPart
        bodies=len(sequence46(CastTo(part,'IFeature7').ResultBodies));inner=part.Parts.Count
        require(bodies or inner,'В STEP нет тел')
        code=index(target.stem)
        if code!=target.stem:part.Marking=code
        part.Name=target.stem[len(code):].strip(' -_') if code!=target.stem else target.stem
        part.Update();doc.RebuildDocument()
        require(not target.exists(),'Уже существует: '+target.name)
        d.SaveAs(str(target))
        require(target.is_file() and target.stat().st_size,'Не удалось сохранить деталь')
        return bodies,inner
    finally:d.Close(0)
def step_action(params,folder):
    target=project_item(params.get('target',''),folder)
    require(target.is_dir(),'Выберите папку')
    plan=[]
    for item in params.get('items') or []:
        source=project_item(item.get('path'),folder)
        require(source.is_file() and source.suffix.lower() in ('.step','.stp'),'Выберите файлы STEP')
        name=file_name(item.get('name'))
        if not name.lower().endswith('.m3d'):name+='.m3d'
        dest=target/file_name(name)
        require(not dest.exists(),'Уже существует: '+dest.name)
        require(dest.name.casefold() not in {d.name.casefold() for _,d in plan},'Имена деталей совпадают: '+dest.name)
        plan.append((source,dest))
    require(plan,'Выберите файлы STEP')
    try:connect()
    except ValueError:raise ValueError('Запустите КОМПАС-3D: он преобразует STEP в деталь.')
    done=[];errors=[]
    for source,dest in plan:
        try:
            bodies,inner=step_to_part(source,dest)
            done.append(dict(path=str(dest.relative_to(folder)),name=dest.name,bodies=bodies,inner=inner))
        except Exception as e:errors.append(source.name+' · '+str(e))
    return dict(done=done,errors=errors)
