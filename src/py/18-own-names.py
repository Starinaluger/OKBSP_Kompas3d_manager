# The name and the designation that a model gives itself, read without КОМПАС from MetaProductInfo, a part of the archive of the file.
# A component whose tick «Источник» is off (row['src200'], 02-scan.py) keeps a text of its own in the assembly: row['own200'] is what
# its model says, so the difference is seen at once. The embodiments stand in the file in the order of row['emb'].
OWN_NAMES200={}
def own_texts200(p):
    """[(name, designation)] of the embodiments of a model; [] when the file cannot be read."""
    import html,zipfile
    p=Path(p);sign=pathstat(p);kept=OWN_NAMES200.get(str(p).casefold())
    if kept and kept[0]==sign:return kept[1]
    out=[]
    try:
        with zipfile.ZipFile(p) as z:text=z.read('MetaProductInfo').decode('utf-16')
    except Exception:return out
    for body in re.findall(r'<infObject\b[^>]*\btype="embodiment"[^>]*>(.*?)</infObject>',text,re.S):
        # The name of the material has the same id, it stands inside of the property «material».
        head=body.split('<property id="material"')[0]
        def get(k,where):
            m=re.search(r'<property id="'+k+r'" value="([^"]*)"',where);return html.unescape(m[1]) if m else ''
        mark=get('base',body)
        for sep,number in (('embodimentDelimiter','embodimentNumber'),('additionalDelimiter','additionalNumber'),('documentDelimiter','documentNumber')):
            if get(number,body):mark+=get(sep,body)+get(number,body)
        out.append((get('name',head),mark))
    OWN_NAMES200[str(p).casefold()]=(sign,out)
    return out
def own_names200(state):
    """Puts own200 {name, mark} into the rows with a text typed in the assembly. An unknown embodiment is taken only when all are the same."""
    for r in state['rows']:
        r.pop('own200',None)
        if r.get('excluded'):r.pop('src200',None);r.pop('own200',None);continue
        if not r.get('file') or r.get('parent') is None or False not in [(r.get('src200') or {}).get(k) for k in ('name','mark')]:continue
        texts=own_texts200(r['filename']);n=r.get('emb')
        found=texts[n] if isinstance(n,int) and 0<=n<len(texts) else texts[0] if texts and len(set(texts))==1 else None
        if found:r['own200']=dict(name=found[0],mark=found[1])
