"""What is out of date in the project, for «Обновить» (the user's request of 2026-12-26: one button that brings everything up to date).
Only the dates of the files are looked at: КОМПАС is not needed and nothing is written."""

def stale200(params=None):
    """{items: [{key, file, kind: 'cdw'|'spw', late: the views are older than the models, pdf: the PDF is to be made anew, asm}], outside}.
    A drawing whose views are old makes its PDF old too. A document without a PDF of its own gets none: this is a refreshing, not a release.
    A PDF of the archive is a released copy and stays as it is."""
    rows=snapshot['rows'];files=snapshot.get('files') or {};folder=project_base(rootfile());archive=snapshot.get('archive200') or {}
    items=[];outside=0
    def old(p,k):
        # Two seconds: the program writes the document and its PDF one right after the other.
        try:return Path(files[k]).stat().st_mtime+2<p.stat().st_mtime
        except (OSError,KeyError):return False
    seen=set()
    for field,suffix in (('docs','.cdw'),('spw','.spw')):
        for r in rows:
            if r.get('excluded'):continue
            for key in r.get(field) or []:
                p=Path(files.get(key,''))
                if key in seen or p.suffix.lower()!=suffix:continue
                seen.add(key)
                if not p.is_file():continue
                own=[k for k in prints200(rows,snapshot,key) if k not in archive and Path(files.get(k,'')).is_file()]
                late=suffix=='.cdw' and bool(late_models200(p))
                # The newest one counts: a renamed drawing may still have the PDF of its former name beside the new one.
                print_=bool(own) and (late or all(old(p,k) for k in own))
                if not late and not print_:continue
                if not p.is_relative_to(folder) or p.resolve()!=p:outside+=1;continue
                items.append(dict(key=key,file=str(p),kind=suffix[1:],late=late,pdf=print_,asm=any(x.get('a') and key in (x.get('docs') or []) for x in rows)))
    return dict(items=items,outside=outside)
