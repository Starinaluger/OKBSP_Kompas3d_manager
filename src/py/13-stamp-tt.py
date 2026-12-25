

stamp_fields={'name':1,'mark':2,'mat':3,'first':25}
def stamp_slots(d,include_primary=False):
    for sheet_index in range(d.LayoutSheets.Count):
        stamp=d.LayoutSheets.Item(sheet_index).Stamp
        column=stamp.GetNextColumnId(-1)
        seen=set()
        while column>0 and column not in seen:
            seen.add(column)
            if include_primary or sheet_index or column not in stamp_fields.values():
                yield f'stamp:{sheet_index}:{column}',stamp.Text(column),stamp
            column=stamp.GetNextColumnId(column)

def spw_read(d):
    return {key:text.Str or '' for key,text,_ in stamp_slots(d,True)}

def replacement_scope(key):
    if key=='tt':return 'tt'
    if key.startswith('text:'):return 'text'
    if key in stamp_fields or key.startswith('stamp:'):return 'stamp'
    return ''

def search_replacements(params,known,specifications,docs,folder):
    needle=params.get('find','')
    areas=params.get('areas',[])
    require(isinstance(needle,str) and needle and len(needle)<=500,'Введите текст для поиска')
    require(set(areas)<= {'stamp','tt','text'} and areas,'Выберите область поиска')
    sources={key:known[key] for key in params.get('keys',[]) if key in known}
    if params.get('specs') and 'stamp' in areas:sources.update(specifications)
    results=[];errors=[]
    for key,p in sources.items():
        try:
            require(p.is_file(),'Файл недоступен')
            with document(p,docs) as d:
                if p in docs:
                    lock='Закройте документ в КОМПАСе перед заменой.'
                    if d.Changed:lock='Есть несохранённые изменения в КОМПАСе.'
                elif not p.is_relative_to(folder) or p.resolve()!=p:lock='Внешний файл защищён.'
                elif not os.access(p,os.W_OK):lock='Только чтение.'
                else:lock=''
                spec=p.suffix.lower()=='.spw'
                fields=spw_read(d) if spec else cdw_read(d)
            for field,before in fields.items():
                if spec and field.startswith('stamp:'):
                    column=field.rsplit(':',1)[1]
                    same=[k for k,value in fields.items() if k.endswith(':'+column) and value==before]
                    if field!=same[0]:continue
                    sheet_count=len(same)
                else:sheet_count=1
                area=replacement_scope(field)
                if area not in areas:continue
                for match in re.finditer(re.escape(needle),before):
                    results.append(dict(key=key,file=p.name,field=field,area=area,version=pathstat(p),
                        before=before,sheets=sheet_count,start=match.start(),end=match.end(),lock=lock,
                        mark=fields.get('stamp:0:2' if spec else 'mark',''),
                        name=fields.get('stamp:0:1' if spec else 'name','')))
                    require(len(results)<=1200,'Слишком много совпадений. Уточните запрос.')
        except Exception as e:
            if len(results)>1200:raise
            errors.append(dict(file=p.name,error=str(e)))
    return dict(matches=results,errors=errors)

def delete_tt_lines(tt,lines,removed):
    # A continuation of a removed heading starts its own point if it survives.
    numbering=None
    for index,line in enumerate(lines):
        if line.Numbering>=0:
            numbering=line.Numbering if index in removed else None
        elif index not in removed and numbering is not None:
            line.Numbering=numbering
            numbering=None
    if len(removed)==len(lines):
        require(tt.Delete() and not tt.IsCreated,'КОМПАС не удалил блок ТТ')
        return
    for index in sorted(removed,reverse=True):
        require(lines[index].Delete(),'КОМПАС не удалил строку ТТ')
    require(tt.Update(),'КОМПАС не обновил ТТ')

def set_tt_line200(line,before,value):
    """Changes only the part of the line that differs. Setting the whole line of a drawing loses the settings of its parts,
    and КОМПАС may then wrap a long point."""
    signs={0:'',1:'$d',2:';',3:'$'}
    items=[CastTo(x,'ITextItem') for x in (line.TextItems or ())]
    texts=[x.Str or '' for x in items]
    if all(x.ItemType in signs for x in items) and ''.join(signs[x.ItemType]+t for x,t in zip(items,texts))==before:
        a=0;limit=min(len(before),len(value))
        while a<limit and before[a]==value[a]:a+=1
        z=0
        while z<limit-a and before[-1-z]==value[-1-z]:z+=1
        end=len(before)-z;put=value[a:len(value)-z];at=0
        for x,t in zip(items,texts):
            at+=len(signs[x.ItemType])
            if t and at<=a and end<=at+len(t) and not re.search(r'[$;@^~]',put):
                x.Str=t[:a-at]+put+t[end-at:]
                if x.Update() and line.Str==value:return
                break
            at+=len(t)
    line.Str=value

def like_line200(line,near):
    """A new line comes without the edges and the step of the others."""
    for k in ('Style','Align','LeftEdge','RightEdge','IndentedLine','Step','StepBeforeParagraph','StepAfterParagraph'):
        value=getattr(near,k,None)
        if value is not None and getattr(line,k,None)!=value:setattr(line,k,value)

def write_tt_lines200(tt,text,old_lines,lines):
    """The lines that stay are not touched, so that a continuation does not become a point of its own."""
    import difflib
    rows=list(text.TextLines);added=[];removed=set()
    for kind,a,b,c,d in difflib.SequenceMatcher(None,old_lines,lines,autojunk=False).get_opcodes():
        if kind=='equal':continue
        same=min(b-a,d-c)
        for i in range(same):set_tt_line200(rows[a+i],old_lines[a+i],lines[c+i])
        removed.update(range(a+same,b))
        added+=[(a+same,x) for x in lines[c+same:d]]
    numbers=[x.Numbering for x in rows]
    for at,x in reversed(added):
        line=text.AddBefore(at) if at<len(rows) else text.Add()
        line.Str=x
        if rows:like_line200(line,rows[min(at,len(rows)-1)])
        line.Numbering=next((n for n in reversed(numbers[:at]) if n>=0),next((n for n in numbers if n>=0),1))
    if removed:delete_tt_lines(tt,list(text.TextLines),{i+sum(at<=i for at,_ in added) for i in removed})
    else:require(tt.Update(),'КОМПАС не обновил ТТ')

def write_tt(tt,patch):
    value=patch['tt'].replace('\r\n','\n')
    previous=(tt.Text.Str or '').replace('\r\n','\n') if tt.IsCreated else ''
    if not value.strip():
        if tt.IsCreated:require(tt.Delete() and not tt.IsCreated,'КОМПАС не удалил блок ТТ')
        patch['tt']=''
        return
    text=tt.Text
    lines=value.split('\n')
    old_lines=previous.split('\n')
    if tt.IsCreated and len(lines)==len(old_lines):
        # Clearing a populated row removes that point instead of keeping a numbered blank.
        lines=[line for before,line in zip(old_lines,lines) if not before.strip() or line.strip()]
        value='\n'.join(lines)
    patch['tt']=value
    if tt.IsCreated and text.Count==len(old_lines) and len(lines)<len(old_lines):
        retained=0
        removed=set()
        for index,before in enumerate(old_lines):
            if retained<len(lines) and lines[retained]==before:retained+=1
            else:removed.add(index)
        if retained==len(lines):
            delete_tt_lines(tt,list(text.TextLines),removed)
            return
    prefix=previous if previous.endswith('\n') else previous+'\n'
    if previous and value.startswith(prefix) and value[len(prefix):].strip():
        existing=list(text.TextLines)
        numbering=next((x.Numbering for x in reversed(existing) if x.Str and x.Numbering>=0),1)
        for i,line_value in enumerate(value[len(prefix):].split('\n')):
            if not i and previous.endswith('\n') and existing and not existing[-1].Str:
                line=existing[-1]
            else:line=text.Add()
            line.Str=line_value
            if existing and line is not existing[-1]:like_line200(line,existing[-1])
            line.Numbering=numbering
    elif tt.IsCreated and text.Count==len(old_lines):
        write_tt_lines200(tt,text,old_lines,lines)
        return
    else:text.Str=patch['tt']
    require(tt.Update(),'КОМПАС не обновил ТТ')

def apply_formatted_replacements(d,old,patch,plans,spec):
    slots={key:(text,owner) for key,text,owner in (stamp_slots(d,True) if spec else drawing_text_slots(d))}
    if not spec:
        stamp=d.LayoutSheets.Item(0).Stamp
        slots.update((key,(stamp.Text(col),stamp)) for key,col in stamp_fields.items())
        tt=CastTo(d,'IDrawingDocument').TechnicalDemand
        if tt.IsCreated:slots['tt']=(tt.Text,tt)
    if spec:
        plans=dict(plans)
        for key in list(plans):
            column=key.rsplit(':',1)[1]
            for alias,before in old.items():
                if alias!=key and alias.endswith(':'+column) and before==old[key]:
                    require(alias not in patch or patch[alias]==patch[key],'Связанные поля листов получили разные значения')
                    plans[alias]=plans[key]
                    patch[alias]=patch[key]
    for key,changes in plans.items():
        require(key in slots and key in old and replacement_scope(key),'Поле текста недоступно')
        text,owner=slots[key]
        original=old[key]
        expected=original
        last=len(original)
        for start,end,value,needle in sorted(changes,reverse=True):
            require(isinstance(start,int) and isinstance(end,int) and 0<=start<end<=last and
                    original[start:end]==needle and isinstance(value,str) and not re.search(r'[\r\n\0]',value),
                    'Совпадение изменилось или замена содержит перенос строки')
            expected=expected[:start]+value+expected[end:]
            last=start
        require(expected==patch[key],'Не удалось подтвердить план замены')
        live=spw_read(d).get(key) if spec else None
        if spec and live==expected:continue
        require(not spec or live==original,'КОМПАС изменил связанное поле штампа')
        lines=list(text.TextLines or ())
        plain=original.replace('\r\n','\n')
        line_origins=plain.split('\n')
        require(len(lines)==len(line_origins),'Структура текста не позволяет сохранить форматирование')
        offsets=[]
        cursor=0
        for line in line_origins:
            offsets.append(cursor)
            cursor+=len(line)+1
        next_lines=expected.replace('\r\n','\n').split('\n')
        removed={i for i,(before,after) in enumerate(zip(line_origins,next_lines)) if key=='tt' and before.strip() and not after.strip()}
        for start,end,value,needle in sorted(changes,reverse=True):
            offset_start=len(original[:start].replace('\r\n','\n'))
            offset_end=len(original[:end].replace('\r\n','\n'))
            index=max(i for i,offset in enumerate(offsets) if offset<=offset_start)
            a,b=offset_start-offsets[index],offset_end-offsets[index]
            require(b<=len(line_origins[index]),'Замена пересекает границу строк')
            if index in removed:continue
            line=lines[index]
            items=[CastTo(item,'ITextItem') for item in (line.TextItems or ())]
            original_items=[item.Str or '' for item in items]
            if ''.join(original_items)!=line.Str or b>len(line.Str):
                start_utf16=len(line_origins[index][:a].encode('utf-16-le'))//2
                require(line.ReplaceStr(start_utf16,needle,value,True,False,False),'КОМПАС не смог изменить составной текст')
                continue
            boundaries=[0]
            for part in original_items:boundaries.append(boundaries[-1]+len(part))
            for j,item in enumerate(items):
                left,right=boundaries[j:j+2]
                if a<right and b>left:
                    head=original_items[j][:max(0,a-left)]
                    tail=original_items[j][max(0,b-left):]
                    item.Str=head+(value if left<=a<right else '')+tail
                    item.Update()
        if removed:
            if not any(value.strip() for i,value in enumerate(next_lines) if i not in removed):
                removed=set(range(len(lines)))
            patch[key]='\n'.join(value for i,value in enumerate(next_lines) if i not in removed)
            delete_tt_lines(owner,lines,removed)
        else:owner.Update()


def drawing_text_slots(d):
    yield from stamp_slots(d)
    views=CastTo(d,'IKompasDocument2D').ViewsAndLayersManager.Views
    for view_index in range(views.Count):
        texts=CastTo(views.Item(view_index),'IDrawingContainer').DrawingTexts
        for index in range(texts.Count):
            drawing_text=CastTo(texts.Item(index),'IDrawingText')
            yield f'text:{view_index}:{index}',CastTo(drawing_text,'IText'),drawing_text

def apply_text_slots(d,patch):
    remaining={key:value for key,value in patch.items() if key.startswith(('stamp:','text:'))}
    if not remaining:return
    # The whole list first: a cleared cell leaves the stamp at once, and the walk from it to the next one breaks off.
    for key,text,owner in list(drawing_text_slots(d)):
        if key in remaining:
            text.Str=remaining.pop(key)
            owner.Update()
    # An empty graph of the stamp (a date, a signature) is not listed by KOMPAS: it is filled by its number.
    for key in [k for k in remaining if re.fullmatch(r'stamp:\d+:\d+',k) and remaining[k]]:
        _,sheet,column=key.split(':')
        require(int(sheet)<d.LayoutSheets.Count,'Лист чертежа не найден')
        stamp=d.LayoutSheets.Item(int(sheet)).Stamp
        stamp.Text(int(column)).Str=remaining.pop(key)
        stamp.Update()
    # A cell to be cleared that is not listed is empty already.
    remaining={k:v for k,v in remaining.items() if v or not k.startswith('stamp:')}
    require(not remaining,'Текстовое поле изменилось. Перечитайте чертёж.')


def cdw_read(d):
    s=d.LayoutSheets.Item(0).Stamp
    tt=CastTo(d,'IDrawingDocument').TechnicalDemand
    fields={k:(s.Text(i).Str or '') for k,i in stamp_fields.items()}
    fields['ra']=ra35(d)
    fields['tt']=(tt.Text.Str or '').replace('\r\n','\n') if tt.IsCreated else ''
    fields.update((key,text.Str or '') for key,text,_ in drawing_text_slots(d))
    return fields
def cdw_continued(d):
    tt=CastTo(d,'IDrawingDocument').TechnicalDemand
    return [i for i,line in enumerate(tt.Text.TextLines or ()) if line.Numbering==-1] if tt.IsCreated else []
def cdw_apply(d,patch):
    apply_text_slots(d,patch)
    s=d.LayoutSheets.Item(0).Stamp
    for k,i in stamp_fields.items():
        if k in patch:s.Text(i).Str=patch[k]
    if set(patch).intersection(stamp_fields):s.Update()
    if 'ra' in patch:set_ra35(d,patch['ra'])
    if 'tt' in patch:
        write_tt(CastTo(d,'IDrawingDocument').TechnicalDemand,patch)
CODE_CELL200=1500  # «Код проекта» on the left, between the frames: only the user's own form has it
def cdw_code200(d,patch,form,spare=None):
    """cdw_apply for a patch that may hold the project code. КОМПАС takes the text of a cell the form does not have and
    forgets it in the file, so the list of the cells is asked (docs/SPEC-API.md). With `form` the drawing gets this form,
    every sheet keeps its style; `spare` is taken only where there is no cell. True when the form was changed."""
    wanted=[k for k,v in patch.items() if re.fullmatch(r'stamp:\d+:'+str(CODE_CELL200),k) and v]
    there=lambda:{key for key,_,_ in stamp_slots(d)}
    cdw_apply(d,patch)
    if not wanted or not form and set(wanted)<=there():return False
    if not form and spare:
        try:form=str(form_file200(spare))
        except ValueError:pass
    require(form,'В бланке чертежа нет графы «Код проекта»')
    form=form_file200(form);sheets=d.LayoutSheets
    for n in range(sheets.Count):
        sheet=sheets.Item(n);style=sheet.LayoutStyleNumber
        sheet.LayoutLibraryFileName=str(form);sheet.LayoutStyleNumber=style;sheet.Update()
    apply_text_slots(d,{k:patch[k] for k in wanted})
    require(set(wanted)<=there(),'В бланке '+form.name+' тоже нет графы «Код проекта»')
    return True
def off_page200(page):
    """What a page of a PDF has beyond its sheet: (the outline or the word, its rectangle in points from the corner of the
    sheet). The page is left enlarged by OFF_FAR200 on every side: the text beyond the sheet is given only then."""
    import fitz
    far=OFF_FAR200;w,h=page.rect.width,page.rect.height;gap=2*72/25.4;found=[]
    page.set_mediabox(fitz.Rect(-far,-far,w+far,h+far));back=(-far,-far,-far,-far)
    for what,r in [(x[4],fitz.Rect(x[:4])+back) for x in page.get_text('words')]+[(str(g['items']),g['rect']+back) for g in page.get_drawings()]:
        if min(r.x0,r.y0,w-r.x1,h-r.y1)<-gap:found.append((what,r))
    return found
OFF_FAR200=3000
def off_sheet200(p):
    """What the drawing prints beyond its sheets, to compare two versions of it."""
    import fitz
    out=storage/(uuid.uuid4().hex+'.pdf')
    try:
        app.Converter(r'C:\Program Files\ASCON\KOMPAS-3D v23\Bin\Pdf2d.dll').Convert(str(p),str(out),0,False)
        short=lambda what:re.sub(r'-?\d+\.\d+',lambda m:'%.1f'%(float(m[0])*25.4/72),what)
        with pdfLock,fitz.open(str(out)) as doc:
            return {(n,short(what),round(r.x0),round(r.y0)) for n,page in enumerate(doc) for what,r in off_page200(page)}
    finally:
        if out.exists():out.unlink()
def code_place200(p,before):
    """A form may keep the cell of the project code outside of the sheet: КОМПАС says nothing about it."""
    require(not off_sheet200(p)-off_sheet200(before),'В бланке чертежа графа «Код проекта» стоит за пределами листа')
def code_form200(before,patch):
    """The first form that puts the code on the sheet of this drawing, tried on a copy: the one of the settings, then its neighbours."""
    chosen=prefs_load().get('okbspLook',{}).get('templates200',{});seen=[]
    for name in (chosen.get('drawForm'),chosen.get('specForm')):
        try:form=form_file200(name) if name else None
        except ValueError:form=None
        if form:seen+=[form,*sorted(form.parent.glob('*.lyt'))]
    for form in dict.fromkeys(seen):
        trial=storage/(uuid.uuid4().hex+'.cdw')
        try:
            shutil.copy2(before,trial)
            with writing(trial) as d:cdw_code200(d,patch,str(form))
            code_place200(trial,before)
            return str(form)
        except Exception:continue
        finally:
            for f in storage.glob(trial.stem+'*'):
                try:f.unlink()
                except OSError:pass
    return ''
def same_fields200(actual,wanted,form):
    """A cleared cell of the stamp leaves the list of КОМПАС. With another form it fills the cell of the file name (44) by itself."""
    own=lambda fields:{k:v for k,v in fields.items() if (v or not k.startswith('stamp:')) and not (form and re.fullmatch(r'stamp:\d+:44',k))}
    actual,wanted=own(actual),own(wanted)
    # КОМПАС itself carries the end of a long point over to the next line. Nothing else may differ.
    if actual.get('tt')!=wanted.get('tt') and re.fullmatch(re.sub(r'(?:\\ )+',lambda m:r'[ \n]+',re.escape(wanted.get('tt') or '')),actual.get('tt') or ''):
        wanted['tt']=actual['tt']
    return actual==wanted
def stamp_mass(d):
    try:return d.LayoutSheets.Item(0).Stamp.Text(5).Str or ''
    except Exception:return ''
def close_drawings(known,docs,keys,folder):
    result=[]
    for key in dict.fromkeys(keys):
        if key not in known:continue
        p=known[key]
        item={'key':key,'file':p.name}
        result.append(item)
        try:
            require(p.suffix.lower()=='.cdw' and p.resolve()==p and p.is_relative_to(folder),'Внешний файл')
            d=docs.get(p)
            if d is not None:
                require(Path(d.PathName)==p and d.Visible,'Не является открытым окном чертежа')
                require(not d.Changed,'Есть несохранённые правки в КОМПАСе')
                d.Close(0)
                require(p not in opened(),'Окно осталось открытым')
                item['closed']=True
            if not os.access(p,os.W_OK):item['lock']='Только чтение'
            item['version']=pathstat(p)
        except Exception as e:item['error']=str(e)
    return dict(items=result)
