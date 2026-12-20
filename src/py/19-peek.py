
# «Папка проекта»: what is inside text, Word and Excel files for the preview, and ZIP archives.
# Only the new formats of Office are read (DOCX, XLSX): they are ZIP with XML inside, no Office is needed.
PEEK_TEXT=('.txt','.log','.ini','.cfg','.md','.json','.xml','.bat','.cmd','.ps1','.py','.js','.css','.html','.htm')
PEEK_LIMIT=60_000_000  # bytes of one part of an archive that is read
def peek_text(raw):
    if raw[:2] in (b'\xff\xfe',b'\xfe\xff'):return raw.decode('utf-16','replace')
    for enc in ('utf-8-sig','cp1251'):
        try:return raw.decode(enc)
        except UnicodeDecodeError:pass
    return raw.decode('utf-8','replace')
def peek_part(z,name):
    info=z.getinfo(name)
    require(info.file_size<PEEK_LIMIT,'Файл слишком большой для предпросмотра')
    return z.read(info)
def peek_docx(p):
    import zipfile,xml.etree.ElementTree as ET
    W='{http://schemas.openxmlformats.org/wordprocessingml/2006/main}'
    with zipfile.ZipFile(p) as z:root=ET.fromstring(peek_part(z,'word/document.xml'))
    def text(node):
        out=[]
        for el in node.iter():
            if el.tag==W+'t':out.append(el.text or '')
            elif el.tag==W+'tab':out.append('\t')
            elif el.tag in (W+'br',W+'cr'):out.append('\n')
        return ''.join(out)
    blocks=[];size=0
    body=root.find(W+'body')
    for el in (body if body is not None else []):
        if el.tag==W+'p':
            style=el.find(W+'pPr/'+W+'pStyle')
            name=(style.get(W+'val') if style is not None else '') or ''
            kind='h' if re.match(r'(heading|заголовок|title|название)',name,re.I) else 'p'
            blocks.append([kind,text(el)])
        elif el.tag==W+'tbl':
            rows=[[text(c).strip() for c in r.findall(W+'tc')] for r in el.findall(W+'tr')]
            blocks.append(['t',rows[:200]])
        size+=len(str(blocks[-1][1])) if blocks else 0
        if len(blocks)>=3000 or size>300_000:break
    return dict(kind='doc',blocks=blocks,more=len(blocks)>=3000 or size>300_000)
def peek_column(ref):
    n=0
    for ch in ref:
        if not ch.isalpha():break
        n=n*26+ord(ch.upper())-64
    return n-1
def peek_xlsx(p,sheet=0,rows_max=300,cols_max=40):
    import zipfile,xml.etree.ElementTree as ET
    S='{http://schemas.openxmlformats.org/spreadsheetml/2006/main}'
    R='{http://schemas.openxmlformats.org/officeDocument/2006/relationships}'
    with zipfile.ZipFile(p) as z:
        book=ET.fromstring(peek_part(z,'xl/workbook.xml'))
        rels={r.get('Id'):r.get('Target') for r in ET.fromstring(peek_part(z,'xl/_rels/workbook.xml.rels'))}
        sheets=[(s.get('name'),rels.get(s.get(R+'id'),'')) for s in book.iter(S+'sheet')]
        require(sheets,'В книге нет листов')
        sheet=max(0,min(sheet,len(sheets)-1))
        shared=[]
        if 'xl/sharedStrings.xml' in z.namelist():
            for si in ET.fromstring(peek_part(z,'xl/sharedStrings.xml')).iter(S+'si'):
                shared.append(''.join(t.text or '' for t in si.iter(S+'t')))
        target=sheets[sheet][1].lstrip('/')
        target=target if target.startswith('xl/') else 'xl/'+target
        rows=[];more=False
        with z.open(z.getinfo(target)) as f:
            for _,el in ET.iterparse(f):
                if el.tag!=S+'row':continue
                if len(rows)>=rows_max:more=True;break
                line=[]
                for c in el.iter(S+'c'):
                    col=peek_column(c.get('r','A'))
                    if col>=cols_max:more=True;continue
                    kind=c.get('t');v=c.find(S+'v')
                    if kind=='s' and v is not None:value=shared[int(v.text)] if v.text and v.text.isdigit() and int(v.text)<len(shared) else ''
                    elif kind=='inlineStr':value=''.join(t.text or '' for t in c.iter(S+'t'))
                    elif kind=='b':value='ИСТИНА' if v is not None and v.text=='1' else 'ЛОЖЬ'
                    else:
                        value=v.text if v is not None and v.text else ''
                        if re.fullmatch(r'-?\d+\.\d{6,}',value):value=str(round(float(value),6))
                        if value.endswith('.0'):value=value[:-2]
                    while len(line)<col:line.append('')
                    line.append(value)
                rows.append(line)
                el.clear()
    return dict(kind='table',sheets=[n for n,_ in sheets],sheet=sheet,rows=rows,more=more)
def peek_csv(raw):
    import csv,io
    text=peek_text(raw)
    first=text.split('\n',1)[0]
    sep=';' if first.count(';')>=first.count(',') else ','
    rows=[]
    for line in csv.reader(io.StringIO(text),delimiter=sep):
        rows.append(line[:40])
        if len(rows)>=300:break
    return dict(kind='table',sheets=[],sheet=0,rows=rows,more=len(rows)>=300)
def file_peek(p,sheet=0):
    """The inside of a file for the preview: text, a document of Word or a sheet of Excel."""
    ext=p.suffix.lower()
    require(p.is_file(),'Это не файл')
    try:
        if ext in PEEK_TEXT or ext=='.csv':
            with p.open('rb') as f:raw=f.read(300_000)
            if ext=='.csv':return peek_csv(raw)
            return dict(kind='text',text=peek_text(raw),more=p.stat().st_size>len(raw))
        if ext in ('.docx','.docm'):return peek_docx(p)
        if ext in ('.xlsx','.xlsm'):return peek_xlsx(p,sheet)
        if ext=='.zip':return peek_zip(p)
    except ValueError:raise
    except Exception:raise ValueError('Не удалось прочитать · '+p.name)  # a broken or locked file
    raise ValueError('Для этого типа нет предпросмотра')
def peek_zip(p):
    import zipfile
    with zipfile.ZipFile(p) as z:names=[(i.filename,i.file_size,i.is_dir()) for i in z.infolist()]
    return dict(kind='zip',items=[dict(name=n,size=s,dir=d) for n,s,d in names[:2000]],count=len(names),more=len(names)>2000)

def free_name(folder,stem,suffix=''):
    """A name that is not taken yet: «stem», «stem (2)», …"""
    dest=folder/(stem+suffix);n=2
    while dest.exists():dest=folder/(f'{stem} ({n}){suffix}');n+=1
    return dest
def zip_pack(paths,target):
    """The chosen files and folders into one ZIP next to them. Returns the archive."""
    import zipfile
    folder=paths[0].parent
    stem=paths[0].stem if len(paths)==1 and paths[0].is_file() else paths[0].name if len(paths)==1 else folder.name or 'Архив'
    dest=free_name(target or folder,stem,'.zip')
    temp=dest.with_name(uuid.uuid4().hex+'.zip')
    try:
        with zipfile.ZipFile(temp,'w',zipfile.ZIP_DEFLATED,allowZip64=True) as z:
            for p in paths:
                if p.is_file():z.write(p,p.name);continue
                z.write(p,p.name+'/')
                for top,dirs,names in os.walk(p):
                    for d in dirs:z.write(os.path.join(top,d),os.path.relpath(os.path.join(top,d),folder)+'/')
                    for n in names:
                        full=os.path.join(top,n)
                        if full==str(temp):continue
                        z.write(full,os.path.relpath(full,folder))
        temp.replace(dest)
    finally:
        if temp.exists():temp.unlink()
    return dest
def zip_unpack(p):
    """A ZIP into a new folder with its name next to it. Nothing goes outside that folder."""
    import zipfile
    require(p.suffix.lower()=='.zip' and p.is_file(),'Распаковываются архивы ZIP')
    dest=free_name(p.parent,p.stem)
    with zipfile.ZipFile(p) as z:
        infos=z.infolist()
        require(sum(i.file_size for i in infos)<20_000_000_000,'Архив слишком большой')
        top=dest.resolve();plan=[]
        # All names are checked before the first file is written: a bad archive leaves nothing behind.
        for i in infos:
            # Names inside a ZIP are not trusted: «..\» and disks are refused.
            # Russian names from Windows archives are kept in cp866 without the UTF-8 flag.
            name=i.filename
            if not i.flag_bits&0x800:
                try:name=name.encode('cp437').decode('cp866')
                except (UnicodeEncodeError,UnicodeDecodeError):pass
            part=Path(name.replace('\\','/'))
            require(not part.anchor and '..' not in part.parts and ':' not in name,'В архиве есть путь вне папки: '+name)
            out=(dest/part)
            require(out.resolve()==top or top in out.resolve().parents,'В архиве есть путь вне папки: '+name)
            plan.append((i,out))
        dest.mkdir()
        for i,out in plan:
            if i.is_dir():out.mkdir(parents=True,exist_ok=True);continue
            out.parent.mkdir(parents=True,exist_ok=True)
            with z.open(i) as src,open(out,'wb') as dst:shutil.copyfileobj(src,dst)
    return dest
