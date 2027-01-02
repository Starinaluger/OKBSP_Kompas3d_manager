# The drawings written in a model: the list of «Управление связанными чертежами» of КОМПАС (request of 2026-12-31). A drawing whose views are
# built from a model is not in that list by itself: КОМПАС adds it only when the drawing is made by «Создать чертёж». The list is read from the
# file without КОМПАС, it lies in MetaProductInfo of the archive: <document id=…> with the name of the drawing, and formatSourceDocument of the
# embodiments, the source of «Формат» in a specification. It is written through IProductDataManager.MetaProductInfo; checked on copies in v23.
import html as html200
doc_entry200=re.compile(r'<document\b(?=[^>]*\bid=)[^>]*>(?:(?!</document>).)*?</document>',re.S)
doc_name200=re.compile(r'(<property id="fullFileName" value=")([^"]*)(")')
doc_emb200=re.compile(r'<infObject\b(?=[^>]*\btype="embodiment")[^>]*>')
doc_format200=re.compile(r'\sformatSourceDocument="([^"]*)"')
model_docs_cache200={}

def model_meta200(path):
    import zipfile
    with zipfile.ZipFile(path) as z:raw=z.read('MetaProductInfo')
    return raw.decode('utf-16' if raw[:2] in (b'\xff\xfe',b'\xfe\xff') else 'utf-8')

def model_docs_in200(text,folder):
    """The drawings of the text of MetaProductInfo, full paths. The components of an assembly have <document> without an id: not these."""
    found=[]
    for entry in doc_entry200.findall(text):
        m=doc_name200.search(entry)
        name=html200.unescape(m[2]) if m else ''
        if name.lower().endswith('.cdw'):found.append(Path(os.path.normpath(str(folder/name))))
    return list(dict.fromkeys(found))

def model_docs200(path):
    """The drawings written in a model, or None when the file does not tell: another version of КОМПАС or not a file of it."""
    version=pathstat(path);was=model_docs_cache200.get(str(path))
    if was and was[0]==version:return was[1]
    try:found=model_docs_in200(model_meta200(path),path.parent)
    except OSError:return None  # A busy model can be read on the next check without changing its timestamp.
    except Exception:found=None
    model_docs_cache200[str(path)]=(version,found)
    return found

def model_docs_put200(text,folder,drawing):
    """The same text with the drawing in it. The name of a file that is no more gives its place; a living other drawing stays."""
    try:name=os.path.relpath(drawing,folder)
    except ValueError:name=str(drawing)
    name=html200.escape(name)
    dead=lambda value:not value or not Path(os.path.normpath(str(folder/html200.unescape(value)))).is_file()
    if drawing not in model_docs_in200(text,folder):
        done=False
        def entry(m):
            nonlocal done
            x=doc_name200.search(m[0])
            if done or not x or not x[2].lower().endswith('.cdw') or not dead(x[2]):return m[0]
            done=True
            return m[0][:x.start(2)]+name+m[0][x.end(2):]
        text=doc_entry200.sub(entry,text)
        if not done:
            at=text.rfind('</product>')
            require(at>=0,'Состав сведений модели не распознан, файл не менялся')
            text=text[:at]+'\t<document id="'+str(uuid.uuid4())+'" curEmbKey="" prodCopy="false" setMaterialName="false">\n\t\t\t<property id="fullFileName" value="'+name+'" type="string" />\n\t\t</document>\n\t'+text[at:]
    def head(m):
        was=doc_format200.search(m[0])
        if was and not dead(was[1]):return m[0]
        clean=doc_format200.sub('',m[0])
        return re.sub(r'(\btype="embodiment")',lambda x:x[1]+' formatSourceDocument="'+name+'"',clean,count=1)
    return doc_emb200.sub(head,text)

def model_links200(params):
    """What is written in the models of the table. list: also all the drawings of the folder, to choose from by hand."""
    folder=project_base(rootfile());models={};names={};seen=set()
    for r in snapshot['rows']:
        if not r.get('file') or r['file'] in seen:continue
        seen.add(r['file'])
        p=Path(r['filename'])
        if p.suffix.lower() not in ('.m3d','.a3d') or not p.is_relative_to(folder) or not p.is_file():continue
        found=model_docs200(p)
        if found is not None:models[r['file']]=[dict(key=ident(str(x).casefold()),name=x.name,gone=not x.is_file()) for x in found]
    out=dict(stamp=snapshot.get('stamp'),models=models)
    if params.get('list'):
        for f in projectfiles(folder):
            if f.suffix.lower()=='.cdw' and not set(x.casefold() for x in f.relative_to(folder).parts[:-1])&{'old','backup','резервные копии'}:names[ident(str(f).casefold())]=str(f.relative_to(folder))
        out['drawings']=names
    return out

def model_bind200(params):
    """jobs: [{model, drawing}], both are keys. Every model is on its own: what one refuses does not stop the others."""
    require(params.get('stamp')==snapshot.get('stamp'),'Проект изменился. Перечитайте проект.')
    folder=project_base(rootfile());jobs={}
    require(folder.resolve()==folder,'Путь проекта перенаправлен')
    drawings={ident(str(f).casefold()):f for f in projectfiles(folder) if f.suffix.lower()=='.cdw'}
    owners={r['file']:r for r in snapshot['rows'] if r.get('file')}
    for job in params.get('jobs') or []:
        r=owners.get(job.get('model'));f=drawings.get(job.get('drawing'))
        require(r and f,'Модель или чертёж не из этого проекта. Откройте окно заново.')
        p=Path(r['filename'])
        require(p.suffix.lower() in ('.m3d','.a3d') and p.is_relative_to(folder) and p.resolve()==p and p.is_file(),'Модель вне папки проекта защищена: '+p.name)
        jobs.setdefault(p,[]).append(f)
    require(jobs,'Ничего не выбрано')
    connect()
    backup=newfolder(storage,'Резервные копии');done=[];issues=[];changes=[];hide=app.HideMessage
    try:
        app.HideMessage=1
        for p,files in jobs.items():
            touched=[]
            try:
                active=opened();own=p not in active;d=None
                require(own or not active[p].Changed,'в КОМПАСе есть несохранённые изменения, сохраните их')
                saved=backup/p.relative_to(folder);saved.parent.mkdir(parents=True,exist_ok=True)
                shutil.copy2(p,saved);require(filehash(saved)==filehash(p),'Не проверена копия')
                before=model_docs200(p)
                d=open_sure200(p,False,False) if own else active[p]
                try:
                    require(not d.ReadOnly,'открыт только для чтения')
                    data=CastTo(d,'IProductDataManager');text=data.MetaProductInfo
                    for f in files:text=model_docs_put200(text,p.parent,f)
                    touched.append(p);data.MetaProductInfo=text
                    d.Save();require(not d.Changed,'КОМПАС не сохранил файл')
                finally:
                    if own:d.Close(0)
                now=model_docs200(p) or []
                require(all(f in now for f in files),'КОМПАС не принял чертёж')
                done.append(p)
                changes.append(dict(file=p.name,field='связанные чертежи',before=', '.join(x.name for x in before or []),after=', '.join(x.name for x in now)))
            except Exception as error:
                if touched:error=put_back200(touched,backup,folder,error)
                issues.append(p.name+' · '+str(error))
    finally:app.HideMessage=hide
    if done:
        new_versions200(done)
        try:record_step('Чертёж записан в модель',folder,backup,done,{},changes,readaliases())
        except Exception as e:issues.append('История не записана. '+str(e))
    return dict(done=[p.name for p in done],issues=issues,**model_links200({}))
