import shutil
aliasFile=storage/'project-aliases.json'
def readaliases():
    return json.loads(aliasFile.read_text(encoding='utf8')) if aliasFile.exists() else {}
def require(test,reason):
    if not test:raise ValueError(reason)
optKeys=('Ambient','Diffuse','Specularity','Shininess','Emission','Transparency')
def optical(x):
    try:
        c=CastTo(x,'IColorParam7')
        vals=[round(getattr(c,k)*100) for k in optKeys]
        vals[-1]=100-vals[-1]
        return ','.join(map(str,vals))
    except Exception:return ''
def sheet_formats(d):
    result=[]
    for i in range(d.LayoutSheets.Count):
        try:
            a=d.LayoutSheets.Item(i).Format
            n=a.Format;count=a.FormatMultiplicity
            result.append(('А'+str(n)+('×'+str(count) if count>1 else '')) if 0<=n<=5 else f'{a.FormatWidth:g}×{a.FormatHeight:g}')
        except Exception:result.append('?')
    return ' '.join(result)
def local_marks35(d):
    count=0
    views_found=[]
    complete=True
    try:
        views=CastTo(d,'IKompasDocument2D').ViewsAndLayersManager.Views
        for i in range(views.Count):
            try:
                view=views.View(i)
                n=CastTo(view,'ISymbols2DContainer').Roughs.Count
                if n:
                    count+=n
                    views_found.append(str(prop(view,'Name') or ('Вид '+str(i)))+' · '+str(n))
            except Exception:complete=False
    except Exception:complete=False
    return dict(count=count,views=views_found,complete=complete)
def leaders130(d):
    """The numbers on the position leaders of a drawing.
    A leader linked to an object of the specification keeps a reference «^(#2~18)…» (18 is the number shown),
    a number typed by hand is plain text: those are «free». A virtual position has no geometry to point at,
    so its leader is always free (docs/VIRTUAL.md)."""
    free=[];linked=[];complete=True
    try:
        views=CastTo(d,'IKompasDocument2D').ViewsAndLayersManager.Views
        for i in range(views.Count):
            try:
                ls=CastTo(views.View(i),'ISymbols2DContainer').Leaders
                for j in range(ls.Count):
                    l=ls.Item(j)
                    if l.DrawingObjectType!=21:continue
                    lines=CastTo(l,'IPositionLeader').Positions
                    for k in range(lines.Count):
                        text=str(lines.TextLine(k).Str or '').strip()
                        ref=re.match(r'\^\(#\d+~([^)]*)\)',text)
                        if ref:linked.append(ref[1].strip())
                        elif text:free+=[x for x in re.split(r'[\s,;]+',text) if x]
            except Exception:complete=False
    except Exception:complete=False
    return dict(free=free,linked=linked,complete=complete)
def rough(d):
    try:
        a=CastTo(d,'IDrawingDocument').SpecRough
        return dict(created=bool(a.IsCreated),sign=int(a.SignType) if a.IsCreated else 0,text=str(a.Text or '').strip() if a.IsCreated else '',extra=bool(a.AddSign) if a.IsCreated else False)
    except Exception:return dict(error=True)
def colorhex(x):
    try:return '#'+(CastTo(x,'IColorParam7').Color&0xffffff).to_bytes(3,'little').hex()
    except Exception:return ''
def layerno(x):
    try:return str(CastTo(x,'IModelObject1').LayerNumber)
    except Exception:return ''
def densities():
    result={}
    path=Path(r'C:\Program Files\ASCON\KOMPAS-3D v23\Sys\GRAPHIC.DNS')
    if path.exists():
        for line in path.read_text(encoding='utf-16' if path.read_bytes().startswith(b'\xff\xfe') else 'cp1251').splitlines():
            match=re.match(r'^\s*(.+?)\s*=\s*(\d+(?:[.,]\d+)?)',line)
            if match:result[match[1].strip()]=float(match[2].replace(',','.'))
    return result
# Material libraries of the fastener manager, «Материалы.json». They are only read here.
material_cache={}
optDefaults=dict(Ambient=.5,Diffuse=.6,Specularity=.8,Shininess=.8,Emission=.5,Transparency=1.)
lookalikes=str.maketrans('abcehkmoptxyё','авсенкмортхуе')
def plain(text):return ' '.join(str(text).casefold().translate(lookalikes).split())
def library_title(path):
    return path.parent.parent.name if path.parent.name.casefold()=='база данных' else path.stem
def material_library(path):
    path=Path(path)
    try:stat=path.stat()
    except OSError:raise ValueError('Файл библиотеки недоступен')
    stamp=(stat.st_mtime_ns,stat.st_size)
    saved=material_cache.get(path)
    if saved and saved['stamp']==stamp:return saved
    require(stat.st_size<300000000,'Файл слишком большой для библиотеки материалов')
    try:
        source=json.loads(path.read_text(encoding='utf-8-sig'))['items']
        nodes={r['id']:r for r in source if isinstance(r['name'],str) and isinstance(r['id'],str) and r['name'].strip()}
    except OSError:raise ValueError('Файл библиотеки недоступен')
    except (ValueError,KeyError,TypeError):raise ValueError('Это не библиотека материалов. Выберите файл «Материалы.json» менеджера крепежа')
    trails={'':()}
    def trail(key):
        chain=[]
        while key not in trails:
            if key not in nodes or key in chain:
                trails[key]=();break
            chain.append(key);key=nodes[key].get('parent') or ''
        for k in reversed(chain):
            trails[k]=trails[nodes[k].get('parent') or '']+(k,)
        return trails[chain[0]] if chain else trails[key]
    folders={};rows=[];density={}
    for key,r in nodes.items():
        if 'density' not in r:
            folders[key]=dict(id=key,name=' '.join(r['name'].split()),parent=r.get('parent') or '',count=0)
    for key,r in nodes.items():
        if key in folders:continue
        name=' '.join(r['name'].split())
        try:rho=float(r['density'] or 0)
        except (TypeError,ValueError):rho=0
        if not math.isfinite(rho) or rho<=0:rho=0
        path_ids=trail(r.get('parent') or '')
        try:
            optics=[max(0,min(1,float((r.get('optics') or {}).get(k,v)))) for k,v in optDefaults.items()]
            finish=[round(v*100) for v in optics];finish[-1]=100-finish[-1]
        except (TypeError,ValueError,AttributeError):finish=[]
        color=str(r.get('color') or '').lower()
        where=' / '.join(folders[k]['name'] for k in path_ids if k in folders)
        steel=re.match(r'сталь (\d[\w-]*)',plain(name))
        rows.append(dict(id=key,name=name,parent=r.get('parent') or '',where=where,rho=rho,
            color=color if re.fullmatch('#[a-f0-9]{6}',color) else '',finish=','.join(map(str,finish)),
            plain=plain(name)+(' ст'+steel[1] if steel else ''),
            full=plain(' '.join((name,str(r.get('grade') or ''),str(r.get('standard') or ''),where)))+(' ст'+steel[1] if steel else '')))
        if rho:
            density.setdefault(name,rho)
            for k in path_ids:
                if k in folders:folders[k]['count']+=1
    require(rows,'В библиотеке нет материалов')
    result=dict(stamp=stamp,rows=rows,folders=folders,density=density,trail=trail)
    material_cache[path]=result
    return result
def material_libs():
    paths=prefs_load().get('okbspLook',{}).get('matLibs78',[])
    return [p for p in paths if isinstance(p,str) and p] if isinstance(paths,list) else []
def fastener_library():
    # The fastener manager keeps the folder of its shared library in its own settings.
    try:
        root=json.loads((storage.parent/'Крепёж'/'Настройки.json').read_text(encoding='utf-8-sig'))['library']
        path=Path(root)/'База данных'/'Материалы.json'
        return str(path) if root and path.is_file() else ''
    except (OSError,ValueError,KeyError,TypeError):return ''
def library_info(path):
    info=dict(path=path,title=library_title(Path(path)))
    try:
        lib=material_library(path)
        info.update(count=len(lib['rows']),ready=sum(bool(r['rho']) for r in lib['rows']))
    except ValueError as e:info['error']=str(e)
    return info
def library_search(lib,query,folder=''):
    words=plain(query).split()
    def test(text):
        # «латунь» also finds the folder «Латуни».
        return all(re.search(r'(?<!\w)'+w+r'(?!\d)',text) if re.fullmatch(r'ст\d+',w) else w in text or len(w)>4 and w.isalpha() and w[:-1] in text for w in words)
    found=[r for r in lib['rows'] if test(r['full']) and (not folder or folder in lib['trail'](r['parent']))]
    start=' '.join(words)
    edge=[re.compile(r'(?<!\w)'+re.escape(w)) for w in words]
    whole=[re.compile(r'(?<![\w-])'+re.escape(w)+r'(?![\w-])') for w in words]
    found.sort(key=lambda r:(not r['rho'],not test(r['plain']),not all(e.search(r['plain']) for e in edge),not all(e.search(r['plain']) for e in whole),not r['plain'].startswith(start),len(r['name']),r['name']))
    return found
def material_action(params):
    show=lambda r:{k:r[k] for k in ('id','name','where','rho','color','finish')}
    if params.get('pick'):
        import webview
        require(native is not None,'Выбор файла доступен в окне программы.')
        suggestion=fastener_library()
        chosen=native.create_file_dialog(webview.OPEN_DIALOG,directory=str(Path(suggestion).parent) if suggestion else '',allow_multiple=False,file_types=('Библиотека материалов (*.json)',))
        if not chosen:return {}
        path=str(Path(chosen if isinstance(chosen,str) else chosen[0]))
        material_library(path)
        return library_info(path)
    if 'paths' in params:
        found=fastener_library()
        return dict(items=[library_info(p) for p in params['paths'][:20]],found=library_info(found) if found else None)
    query=str(params.get('q') or '')[:200]
    libs=material_libs()
    if 'lib' not in params:
        items=[]
        for path in libs if query.strip() else ():
            try:items+=[show(r) for r in library_search(material_library(path),query)[:20] if r['rho']]
            except ValueError:pass
        return dict(items=items[:30])
    require(params['lib'] in libs,'Подключите библиотеку в настройках')
    lib=material_library(params['lib'])
    folder=params.get('folder') or ''
    require(not folder or folder in lib['folders'],'Папка не найдена. Откройте окно выбора заново')
    if query.strip():found=library_search(lib,query,folder);folders=[]
    else:
        found=[r for r in lib['rows'] if r['parent']==folder]
        folders=[dict(id=f['id'],name=f['name'],count=f['count']) for f in lib['folders'].values() if f['parent']==folder]
    return dict(folders=folders,items=[show(r) for r in found[:200]],total=len(found),
        trail=[dict(id=k,name=lib['folders'][k]['name']) for k in lib['trail'](folder) if k in lib['folders']])
def known_densities():
    # A connected library comes before the KOMPAS reference file. Materials already used in the models come last.
    result=densities()
    for path in reversed(material_libs()):
        try:result.update(material_library(path)['density'])
        except ValueError:pass
    for r in snapshot['rows']:
        if r['mat'] and r.get('rho',0)>0:result.setdefault(r['mat'],r['rho'])
    return result
