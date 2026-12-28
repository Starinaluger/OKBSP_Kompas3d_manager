




# Sharp sheets of the specifications. KOMPAS writes a PDF into the cache of the program, the project is not touched.
def spec_sheet(p):return storage/'Листы спецификаций'/(ident((str(p).casefold(),pathstat(p)))+'.pdf')
def drawing_sheet132(p,state=None):
    """The sheet of a drawing in the cache. With models newer than the drawing it is the rebuilt one, once it has been made."""
    folder=storage/'Листы чертежей';late=late_models200(p,state)
    fresh=folder/(ident((str(p).casefold(),pathstat(p),late))+'.pdf') if late else None
    return fresh if fresh and fresh.is_file() else folder/(ident((str(p).casefold(),pathstat(p)))+'.pdf')

# A CDW keeps the views as they were at its last saving: a model changed after that is not seen in it, however often the file is read.
# So the drawing is opened hidden and for reading only, rebuilt and saved under its own name into the cache; the original stays as it is.
# A stamp written by the program makes the file newer than its model though the views stay old: the time of the views is kept apart.
def views_file200():return storage/'views200.json'
def views_read200():
    try:
        got=json.loads(views_file200().read_text('utf8'));return got if isinstance(got,dict) else {}
    except (OSError,ValueError):return {}
def views_keep200(p,time_):
    """After a writing that has not rebuilt the drawing: its views are still of this time. Good only for this version of the file."""
    all_={k:v for k,v in views_read200().items() if Path(k).is_file()};all_[str(p)]=[pathstat(p),time_]
    try:save_json(views_file200(),all_)
    except OSError:pass
def views_time200(p):
    kept=views_read200().get(str(p));own=p.stat().st_mtime_ns
    return kept[1] if isinstance(kept,list) and len(kept)==2 and kept[0]==pathstat(p) else own

def late_models200(p,state=None):
    """The mark of the models of this drawing that are newer than it, '' when there are none. An assembly drawing has all the parts below."""
    state=state or snapshot;files=state.get('files') or {};rows=state.get('rows') or []
    key=next((k for k,f in files.items() if str(f).casefold()==str(p).casefold()),None)
    if not key:return ''
    ids=set();paths=set()
    for i,r in enumerate(rows):
        if r.get('parent') in ids or key in (r.get('docs') or ()):
            if r.get('a'):ids.add(r.get('id',i))
            if r.get('file') in files:paths.add(files[r['file']])
    try:own=views_time200(p)
    except OSError:return ''
    late=[]
    for f in sorted(paths):
        try:t=Path(f).stat().st_mtime_ns
        except OSError:continue
        if t>own:late.append((f.casefold(),t))
    return ident(tuple(late)) if late else ''

def rebuilt_sheet200(p,sheet,read=None):
    """Makes the sheet of the drawing with its models as they are now. read(document) is asked before the closing; its answer is returned."""
    connect();version=pathstat(p)
    require(opened().get(p) is None,'чертёж открыт в КОМПАСе, перестройте его там и сохраните')
    # КОМПАС lets go of the copy a little later than it closes it, so what is left of the former times goes now.
    base=storage/'Временные копии'/'Чертежи для просмотра';shutil.rmtree(base,ignore_errors=True)
    folder=base/uuid.uuid4().hex;folder.mkdir(parents=True)
    # The name of the file is printed on the sheet, so the copy has the same one.
    copy=folder/p.name;temp=folder/'sheet.pdf';hide=app.HideMessage;d=None
    try:
        app.HideMessage=1;before=count200()
        log_file200(p,'перестраиваю для просмотра');lap200('перестроение для просмотра',p)
        d=app.Documents.Open(str(p),False,True)
        if not d:raise ValueError(not_open200(p))
        if not alive200(d,p):other=d;d=None;raise ValueError(drop200(other,p,before))
        require(CastTo(d,'IKompasDocument2D1').RebuildDocument(),'КОМПАС не перестроил чертёж')
        found=read(d) if read else None
        d.SaveAs(str(copy));require(copy.is_file(),'КОМПАС не сохранил копию чертежа')
        d.Close(0);d=None
        app.Converter(r'C:\Program Files\ASCON\KOMPAS-3D v23\Bin\Pdf2d.dll').Convert(str(copy),str(temp),0,False)
        require(temp.is_file() and temp.read_bytes()[:5]==b'%PDF-','КОМПАС не подготовил лист')
        require(pathstat(p)==version,'Чертёж изменился во время перестроения')
        sheet.parent.mkdir(parents=True,exist_ok=True);temp.replace(sheet)
        return found
    finally:
        try:
            if d:d.Close(0)
        finally:
            app.HideMessage=hide;shutil.rmtree(folder,ignore_errors=True)

def fresh_drawing200(p,force=False):
    """('', '') — no model is newer; ('fresh', '') — the sheet is the rebuilt one; ('late', why) — its views are old. A part takes
    3 to 8 s, so it is rebuilt at once; the drawing of an assembly takes minutes and waits for the button (force)."""
    late=late_models200(p)
    if not late:return '',''
    fresh=storage/'Листы чертежей'/(ident((str(p).casefold(),pathstat(p),late))+'.pdf')
    if fresh.is_file():return 'fresh',''
    if not force and (SB170.search(p.stem) or any(r.get('a') and any(same_path170(snapshot['files'].get(k,''),str(p)) for k in r.get('docs') or ()) for r in snapshot['rows'])):return 'late',''
    try:rebuilt_sheet200(p,fresh)
    except Exception as e:
        log200('  вид не перестроен: '+p.name+' · '+str(e));return 'late',str(e)
    return 'fresh',''

def renew_drawings200(keys,known,folder,skips=None):
    """«Обновить» beside the CDW: the views are built from the models as they are saved, and the drawing is saved. Asked by the user, so it is
    done whether the file looks old or not. One open in КОМПАС is rebuilt in its window and stays open; it is saved only when it had no
    unsaved changes (КОМПАС marks a drawing changed by itself when it is opened after its model)."""
    backup=newfolder(storage,'Резервные копии');result=[];saved={};skips=skips or {}
    for key in dict.fromkeys(keys):
        p=known.get(key);started=False;dest=None;active=None
        try:
            require(p and p.is_file() and p.suffix.lower()=='.cdw','Чертёж не найден')
            require(p.is_relative_to(folder) and p.resolve()==p,'Внешний файл защищён')
            require(os.access(p,os.W_OK),'Только чтение')
            docs=opened();active=docs.get(p)
            require(not active or not active.ReadOnly,'Чертёж открыт в КОМПАСе только для чтения. Закройте его и повторите')
            rows=[r for r in snapshot['rows'] if key in r['docs']];asm=any(r['a'] for r in rows)
            with document(p,docs) as d:old=cdw_read(d);used=links(d);was_mass=stamp_mass(d)
            dirty=sorted(q.name for q in used if q in docs and docs[q].Changed)
            require(not dirty,'Модель открыта в КОМПАСе и не сохранена: '+', '.join(dirty[:3])+'. Сохраните её и повторите')
            if active and active.Changed:
                hide=app.HideMessage;app.HideMessage=1
                try:
                    log_file200(p,'перестраиваю в открытом окне без сохранения')
                    require(CastTo(active,'IKompasDocument2D1').RebuildDocument(),'КОМПАС не перестроил чертёж')
                    dims=dims_after200(active,p,True,skips.get(key) or (),False)
                finally:app.HideMessage=hide
                result.append(dict(key=key,dims=dims,note='Виды перестроены в открытом окне КОМПАСа. Там есть несохранённые изменения, поэтому файл не записан: проверьте чертёж и сохраните его в КОМПАСе'));continue
            dest=backup/p.relative_to(folder);dest.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(p,dest)
            hide=app.HideMessage;app.HideMessage=1
            try:
                started=True
                if active:
                    log_file200(p,'перестраиваю в открытом окне');lap200('перестроение',p)
                    require(CastTo(active,'IKompasDocument2D1').RebuildDocument(),'КОМПАС не перестроил чертёж')
                    lap200('сохранение',p);active.Save();require(not active.Changed,'КОМПАС не сохранил чертёж')
                else:
                    with writing(p) as d:
                        lap200('перестроение',p);require(CastTo(d,'IKompasDocument2D1').RebuildDocument(),'КОМПАС не перестроил чертёж')
            finally:app.HideMessage=hide
            masses=sorted({r['mass'] for r in rows if r['file'] and r.get('mass')})
            with document(p,opened()) as d:ticks=ticks200(d,props_by_id200(d))
            if masses and not asm and not active and ticks.get('mass'):mass_again200(p,masses,True)
            with document(p,opened()) as d:
                actual=cdw_read(d);continued=cdw_continued(d);mass=stamp_mass(d);ticks=ticks200(d,props_by_id200(d))
                dims=dims_after200(d,p,bool(active),skips.get(key) or ())
            require(actual.get('tt')==old.get('tt'),'После перестроения изменились технические требования')
            saved[p]={'mass':[was_mass,mass]}
            result.append(dict(key=key,version=pathstat(p),fields=actual,continued=continued,stampMass=mass,src200=ticks,dims=dims))
        except Exception as e:
            reason=str(e)
            if started:
                try:
                    require(p not in opened(),'файл открыт')
                    shutil.copy2(dest,p)
                except Exception as er:reason+=' · Прежний файл лежит в копии: '+str(backup)+' ('+str(er)+')'
            result.append(dict(key=key,error=reason))
    if saved:
        try:record_step('Обновление чертежей',folder,backup,saved,{},{p.name:v for p,v in saved.items()})
        except Exception as e:return dict(items=result,warning='Не записана история: '+str(e)+' · '+str(backup))
        return dict(items=result,step=backup.name)
    return dict(items=result)

def spec_preview(params):
    key=params.get('key')
    field='docs' if params.get('drawing') is True else 'spw'
    suffix='.cdw' if field=='docs' else '.spw'
    require(any(key in r.get(field,[]) for r in snapshot['rows']),'Обновите список документов.')
    p=Path(snapshot['files'].get(key,''))
    require(p.suffix.lower()==suffix and p.is_file(),'Документ не найден')
    pdf=Path(snapshot['files'].get(params.get('pdf'),''))
    if params.get('ready') is True:
        # While the sheets are turned: is the PDF as new as the drawing and its models, or is the sheet of now made already? Without КОМПАС.
        late=late_models200(p) if field=='docs' else ''
        if not late and pdf.is_file() and pdf.stat().st_mtime_ns>=p.stat().st_mtime_ns:return dict(state='current')
        sheet=drawing_sheet132(p) if field=='docs' else spec_sheet(p)
        if not sheet.is_file() or late and sheet==drawing_sheet132(p,dict(files={})):return dict(state='stale')
        return dict(state='ready',formats=pdf_formats(sheet) or 'А4',version=pathstat(sheet),**(dict(late='fresh',why='') if late else {}))
    if pdf.suffix.lower()=='.pdf' and pdf.is_file() and pdf.stat().st_mtime_ns>=p.stat().st_mtime_ns:
        return dict(state='current',**(dict(late='late') if field=='docs' and late_models200(p) else {}))
    # «PDF» in «Просмотр» only asks whether the PDF is older than its file; KOMPAS is not needed for it.
    if params.get('check') is True:return dict(state='stale',**(dict(late='late') if field=='docs' and late_models200(p) else {}))
    late,why='',''
    if field=='docs' and params.get('live') is True:
        try:connect();late,why=fresh_drawing200(p,params.get('fresh') is True)
        except ValueError:late='' if not late_models200(p) else 'late' if drawing_sheet132(p)==drawing_sheet132(p,dict(files={})) else 'fresh'
    sheet=drawing_sheet132(p) if field=='docs' else spec_sheet(p)
    state=prepare_spec_sheet200(p,sheet)
    if state!='ready':return dict(state=state)
    formats=pdf_formats(sheet)
    require(formats or field=='spw','Не удалось прочитать листы предпросмотра')
    result=dict(state='ready',formats=formats or 'А4',version=pathstat(sheet))
    if late:result.update(late=late,why=why)
    if params.get('beyond') is True:
        # The window of the drawing says what lies beyond the sheets: how many things on each page.
        import fitz
        with pdfLock,fitz.open(str(sheet)) as doc:result['beyond']=[len(off_page200(page)) for page in doc]
    return result

def prepare_spec_sheet200(p,sheet):
    version=pathstat(p)
    if not sheet.is_file():
        # A preview never starts KOMPAS or saves edits to the source document.
        try:connect()
        except ValueError:return 'off'
        active=opened().get(p)
        if active and active.Changed:return 'dirty'
        sheet.parent.mkdir(exist_ok=True)
        temp=sheet.with_name(uuid.uuid4().hex+'.pdf')
        try:
            app.Converter(r'C:\Program Files\ASCON\KOMPAS-3D v23\Bin\Pdf2d.dll').Convert(str(p),str(temp),0,False)
            require(temp.is_file(),'КОМПАС не подготовил лист')
            with temp.open('rb') as f:require(f.read(5)==b'%PDF-','КОМПАС не подготовил лист')
            require(pathstat(p)==version,'Документ изменился во время построения предпросмотра')
            temp.replace(sheet)
        finally:
            temp.unlink(missing_ok=True)
        for old in sorted(sheet.parent.glob('*.pdf'),key=lambda f:f.stat().st_mtime_ns,reverse=True)[300:]:
            try:old.unlink()
            except OSError:pass
    return 'ready'
