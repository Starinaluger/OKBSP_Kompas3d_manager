
# Isolated issue of a draft specification. Never write the selected template or connected documents.
EDITOR_SECTIONS150={5:'Документация',10:'Комплексы',15:'Сборочные единицы',20:'Детали',
                    25:'Стандартные изделия',30:'Прочие изделия',35:'Материалы',40:'Комплекты'}
EDITOR_FIELDS150=('format','zone','position','mark','name','quantity','note')
EDITOR_STAMP150={'name':1,'mark':2}

def standalone_template150(template):
    # Allow a standalone SPW only. Opening a linked copy can open its model or wait for a rebuild prompt.
    from zipfile import ZipFile
    with ZipFile(template) as archive:
        entry=archive.getinfo('Sources')
        require(entry.file_size<=65536,'Выберите отдельный шаблон SPW без соединённых документов')
        sources=archive.read(entry).decode('utf-16')
    require(not re.sub(r'^<\?xml[^?]*\?>','',sources.strip()).strip(),
            'Выберите отдельный шаблон SPW без соединённых документов')

def spec_editor150(params):
    action=params.get('action')
    if action=='pick':
        require(native is not None,'Выберите шаблон в настольном менеджере')
        import webview
        paths=native.create_file_dialog(webview.OPEN_DIALOG,allow_multiple=False,file_types=('Спецификация КОМПАС (*.spw)',))
        return {'template':paths[0] if paths else ''}
    require(action=='save','Неизвестная команда редактора СП')
    template=Path(params.get('template',''))
    require(template.is_absolute() and template.suffix.lower()=='.spw' and template.is_file(),'Выберите существующий шаблон SPW')
    standalone_template150(template)
    rows=params.get('rows')
    require(isinstance(rows,list) and 0<len(rows)<=300,'Добавьте от 1 до 300 строк')
    def field(value,limit):
        require(isinstance(value,str) and len(value)<=limit and not any(ch in value for ch in '\0\r\n'),
                'Проверьте длину и символы в полях спецификации')
        return value.strip()
    by_section=defaultdict(list)
    for row in rows:
        require(isinstance(row,dict) and row.get('section') in EDITOR_SECTIONS150,'Неизвестный раздел спецификации')
        record=tuple(field(row.get(k,''),250) for k in EDITOR_FIELDS150)
        require(record[4],'У строки отсутствует наименование')
        require(not record[2] or re.fullmatch(r'[1-9][0-9]{0,5}',record[2]),'Позиция должна быть целым положительным числом')
        by_section[row['section']].append(record)
    stamp=params.get('stamp') or {}
    require(isinstance(stamp,dict),'Проверьте основную надпись')
    stamp={k:field(stamp.get(k,''),150) for k in EDITOR_STAMP150}
    output=newfolder(storage,'Черновики СП')/'Редактор СП — тест.spw'
    connect()
    # Stage and verify before publishing the output path.
    staged=output.with_name('Черновик.spw')
    active=app.ActiveDocument
    def spec(d):return CastTo(d,'ISpecificationDocument').SpecificationDescriptions.Item(0)
    def records(sd,number):
        return [(o,tuple(next((c.Text.Str or '' for c in o.Columns if c.ColumnType==idx),'')
                         for idx in range(1,8)))
                for o in sd.Objects or () if o.ObjectType==1 and o.Section==number]
    shutil.copy2(template,staged)
    try:
        standalone_template150(staged)
        d=app.Documents.Open(str(staged),True,False)
        require(d and Path(d.PathName)==staged,'Не удалось открыть копию шаблона')
        try:
            spw=CastTo(d,'ISpecificationDocument')
            attached=spw.AttachedDocuments
            require(attached.Count==0,'Выберите отдельный шаблон SPW без соединённых документов')
            sd=spec(d)
            for o in list(sd.Objects or ()):
                if o.ObjectType in (1,2):o.Delete()
            require(not any(o.ObjectType==1 for o in sd.Objects or ()),'Не удалось очистить строки копии шаблона')
            tuning=sd.SpecificationTuning
            sections={sec.Number:sec for sec in tuning.Sections}
            require(set(by_section).issubset(sections),'В шаблоне отсутствует нужный раздел')
            tuning.CalculatePosition=True
            for number,expected in by_section.items():
                sections[number].SortObjects=False
                for values in expected:
                    o=sd.BaseObjects.Add(number,0)
                    require(o,'Не удалось добавить строку')
                    o.IncrementPosition=False
                    o.DrawPosition=bool(values[2])
                    for col in o.Columns:
                        if 1<=col.ColumnType<=len(values):col.Text.Str=values[col.ColumnType-1]
                    require(o.Update(),'КОМПАС не принял строку «'+values[4]+'»')
                for index,expected_row in enumerate(expected):
                    current=records(sd,number)
                    match=next((i for i,(_,row) in enumerate(current) if i>=index and row==expected_row),None)
                    require(match is not None,'КОМПАС изменил графы строки «'+expected_row[4]+'»')
                    while match>index:
                        require(app.ActiveDocument and Path(app.ActiveDocument.PathName)==staged,
                                'Верните фокус тестовой спецификации и повторите выпуск')
                        sd.CurrentObject=current[match][0]
                        require(app.IsKompasCommandEnable(33903),'КОМПАС заблокировал перемещение строки')
                        before=[row for _,row in current]
                        app.ExecuteKompasCommand(33903,False)
                        current=records(sd,number)
                        moved=before.pop(match)
                        before.insert(match-1,moved)
                        require([row for _,row in current]==before,'КОМПАС не подтвердил перемещение строки')
                        match-=1
            first=d.LayoutSheets.Item(0).Stamp
            for key,number in EDITOR_STAMP150.items():first.Text(number).Str=stamp[key]
            first.Update()
            d.Save()
        finally:d.Close(0)
        with document(staged,{}) as check:
            sd=spec(check)
            require(CastTo(check,'ISpecificationDocument').AttachedDocuments.Count==0,'Остались подключённые документы')
            for number,expected in by_section.items():
                require([row for _,row in records(sd,number)]==expected,
                        'Графы или порядок изменились после повторного открытия')
            first=check.LayoutSheets.Item(0).Stamp
            require(all((first.Text(number).Str or '')==stamp[key] for key,number in EDITOR_STAMP150.items()),
                    'Основная надпись не прошла повторную проверку')
        staged.rename(output)
    finally:
        staged.unlink(missing_ok=True)
        if active:
            try:active.Active=True
            except Exception:pass
    return {'path':str(output),'rows':len(rows)}
