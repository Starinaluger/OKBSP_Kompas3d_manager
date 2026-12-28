# «Проверка размеров»: размеры чертежа, у которых ни к чему не привязан весь размер или один конец, с местом на листе. Только чтение.
# Опыт: docs/SPEC-API.md, раздел «Размеры без привязки».
DIMS200=storage/'Размеры чертежей'
DIM_KINDS200=('LineDimensions','BreakLineDimensions','AngleDimensions','DiametralDimensions','RadialDimensions','BreakRadialDimensions','ArcDimensions','HeightDimensions')
# These constraints say nothing of a link to the drawing: unknown, a fixed point, horizontal, vertical, the size with a variable, a fixed size, angle, length.
DIM_OWN200={0,1,3,4,13,14,18,19}
def dim_links200(x,kind):
    """What the two ends of a size hold on to: a list of two, for each end True, or the ends of other linear sizes [(reference, end)] it only follows.
    A size that is not linear is held by its objects as a whole."""
    found=CastTo(x,'IDrawingObject1').Constraints;ends=[[],[]]
    for c in found if isinstance(found,(list,tuple)) else [found] if found is not None else []:
        c=CastTo(c,'IParametriticConstraint')
        if c.ConstraintType in DIM_OWN200:continue
        if kind!='LineDimensions':return [True,True]
        # The points of a linear size: 0 the first end, 1 the second one, 2 the other end of the line the first one stands on.
        i=c.Index if c.ConstraintType!=12 else -1;i=0 if i==2 else i
        if i in (0,1) and ends[i] is True:continue
        held=c.Partner;held=[o for o in (held if isinstance(held,(list,tuple)) else [held]) if o is not None]
        if i in (0,1):
            other=CastTo(held[0],'IDrawingObject') if len(held)==1 else None
            if other is not None and other.DrawingObjectType==9:ends[i].append((other.Reference,1 if c.PartnerIndex==1 else 0))
            else:ends[i]=True
            continue
        # An associative link to one line holds the end that stands on it. To two objects, or to something else, it holds both.
        on=[]
        if len(held)==1 and CastTo(held[0],'IDrawingObject').DrawingObjectType==1:
            g=CastTo(held[0],'ILineSegment');d=CastTo(x,'ILineDimension');vx,vy=g.X2-g.X1,g.Y2-g.Y1;size=math.hypot(vx,vy) or 1
            on=[k for k,(px,py) in enumerate(((d.X1,d.Y1),(d.X2,d.Y2))) if abs((px-g.X1)*vy-(py-g.Y1)*vx)/size<.05]
        for k in on or (0,1):ends[k]=True
    return ends
def dim_loose200(links):
    """{reference: the ends that hold on to nothing}. An end put on the end of another size is as firm as that one."""
    firm={(r,k) for r,ends in links.items() for k in (0,1) if ends[k] is True};wait=[(r,k,ends[k]) for r,ends in links.items() for k in (0,1) if ends[k] is not True]
    while True:
        more={(r,k) for r,k,to in wait if (r,k) not in firm and any(tuple(t) in firm for t in to)}
        if not more:break
        firm|=more
    return {r:[k for k in (0,1) if (r,k) not in firm] for r in links}
def dim_line200(p1,p2,p3,way,value=None,turn=0):
    """A linear size: out of the first point, along the line of the size, back to the second point. way: 0 along the points, 1 horizontal, 2 vertical.
    In a turned view КОМПАС says 0 for a size that is horizontal on the sheet: the direction is the one that gives the value. turn: the angle of the view."""
    vx,vy=p2[0]-p1[0],p2[1]-p1[1];size=math.hypot(vx,vy) or 1;co,si=math.cos(turn),math.sin(turn)
    ways=[(vx/size,vy/size),(1,0),(0,1),(co,-si),(si,co)];ways.insert(0,ways[way if way in (1,2) else 0])
    off=lambda w:0 if value is None else round(abs(abs(vx*w[0]+vy*w[1])-value),2)
    dx,dy=min(ways,key=off)
    on=lambda p:(p3[0]+((p[0]-p3[0])*dx+(p[1]-p3[1])*dy)*dx,p3[1]+((p[0]-p3[0])*dx+(p[1]-p3[1])*dy)*dy)
    return [p1,on(p1),on(p2),p2]
def dim_shape200(x,kind,value=None,turn=0):
    """The size as a broken line in millimetres of its view."""
    if kind=='LineDimensions':
        d=CastTo(x,'ILineDimension');return dim_line200((d.X1,d.Y1),(d.X2,d.Y2),(d.X3,d.Y3),d.Orientation,value,turn)
    if kind=='BreakLineDimensions':
        d=CastTo(x,'IBreakLineDimension');return dim_line200((d.X1,d.Y1),(d.X2,d.Y2),(d.X3,d.Y3),0,value,turn)
    if kind=='AngleDimensions':
        d=CastTo(x,'IAngleDimension');r=math.hypot(d.X3-d.Xc,d.Y3-d.Yc) or d.Radius;a,b=math.radians(d.Angle1),math.radians(d.Angle2)
        turn=(a-b)%(2*math.pi) if d.Direction else (b-a)%(2*math.pi);turn=-turn if d.Direction else turn
        return [(d.Xc+r*math.cos(a+turn*i/12),d.Yc+r*math.sin(a+turn*i/12)) for i in range(13)]
    if kind in ('DiametralDimensions','RadialDimensions','BreakRadialDimensions'):
        d=CastTo(x,'I'+kind[:-1]);a=math.radians(d.Angle) if kind!='BreakRadialDimensions' else 0;r=d.Radius;ux,uy=r*math.cos(a),r*math.sin(a)
        return [(d.Xc-ux,d.Yc-uy) if kind=='DiametralDimensions' else (d.Xc,d.Yc),(d.Xc+ux,d.Yc+uy)]
    if kind=='ArcDimensions':
        d=CastTo(x,'IArcDimension');return [(d.X1,d.Y1),(d.X3,d.Y3),(d.X2,d.Y2)]
    d=CastTo(x,'IHeightDimension');return [(d.X,d.Y),(d.X1,d.Y1),(d.X2,d.Y2)]
def dims_read200(d):
    """All the sizes of the drawing: how many there are and those with a loose end, in millimetres of the sheet (origin top left)."""
    sizes=[]
    for i in range(d.LayoutSheets.Count):
        f=d.LayoutSheets.Item(i).Format;w,h=f.FormatWidth,f.FormatHeight;sizes.append((w,h))
    views=CastTo(d,'IKompasDocument2D').ViewsAndLayersManager.Views;total=0;free=[];missed=0;all=[];links={}
    for i in range(views.Count):
        v=views.View(i)
        if not v.Visible:continue
        box=CastTo(v,'ISymbols2DContainer');a=math.radians(v.Angle or 0);s=v.Scale or 1;co,si=s*math.cos(a),s*math.sin(a)
        for kind in DIM_KINDS200:
            found=getattr(box,kind)
            for j in range(found.Count):
                total+=1
                try:
                    x=found.Item(j)
                    links[x.Reference]=dim_links200(x,kind);all.append((v,kind,x,a,co,si))
                except Exception:missed+=1
    loose=dim_loose200(links)
    for v,kind,x,a,co,si in all:
        ends=loose[x.Reference]
        if not ends:continue
        try:
            text=CastTo(x,'IDimensionText');value=text.NominalValue;auto=bool(text.AutoNominalValue)
            line=[(v.X+co*px-si*py,v.Y+si*px+co*py) for px,py in dim_shape200(x,kind,value if auto else None,a)]
            free.append(dict(view=str(v.Name),kind=kind[:-10],value=round(value,3),own=not auto,line=line,ends=ends if kind=='LineDimensions' else []))
        except Exception:missed+=1
    out=[]
    for x in free:
        # The sheets lie side by side from left to right on one bottom line (docs/SPEC-API.md, «Листы чертежа»).
        mid=(min(p[0] for p in x['line'])+max(p[0] for p in x['line']))/2;left=0;page=0
        while page<len(sizes)-1 and mid>=left+sizes[page][0]:left+=sizes[page][0];page+=1
        x['page']=page;x['line']=[[round(px-left,2),round(sizes[page][1]-py,2)] for px,py in x['line']]
        x['sign']='dim|%s|%s|%s'%(x['view'],x['kind'],'%g'%x['value']);out.append(x)
    # Equal sizes of one view are told apart by their order from left to right, so a shift of the view does not make them others.
    seen=defaultdict(int)
    for x in sorted(out,key=lambda x:(x['sign'],len(x['ends'])==1,x['line'][0])):
        seen[x['sign']]+=1
        if seen[x['sign']]>1:x['sign']+='|%d'%seen[x['sign']]
    return dict(total=total,free=out,missed=missed,sheets=[[round(w,1),round(h,1)] for w,h in sizes])
def dims_known200():
    """What was read before for the drawings of the project as they are saved now, {key: result}. КОМПАС is not asked."""
    out={}
    for key in {k for r in snapshot['rows'] for k in r.get('docs',[])}:
        p=Path(snapshot['files'].get(key,''))
        if p.suffix.lower()!='.cdw':continue
        version=pathstat(p)
        try:out[key]=dict(json.loads((DIMS200/(ident((2,str(p).casefold(),version))+'.json')).read_text('utf8')),version=version)
        except (OSError,ValueError):pass
    return out
def dims200(params):
    if params.get('known') is True:return dict(known=dims_known200())
    key=params.get('key')
    require(any(key in r.get('docs',[]) for r in snapshot['rows']),'Обновите список документов.')
    p=Path(snapshot['files'].get(key,''));require(p.suffix.lower()=='.cdw' and p.is_file(),'Чертёж не найден')
    pdf=Path(snapshot['files'].get(params.get('pdf'),''));version=pathstat(p);kept=DIMS200/(ident((2,str(p).casefold(),version))+'.json')
    old=pdf.suffix.lower()=='.pdf' and pdf.is_file() and pdf.stat().st_mtime_ns<p.stat().st_mtime_ns
    result=None
    if kept.is_file():
        try:result=json.loads(kept.read_text('utf8'))
        except (OSError,ValueError):pass
    if result is None:
        # Asked while the sheets are turned: only what is known already.
        if params.get('ready') is True:return dict(state='ask')
        connect();docs=opened();active=docs.get(p)
        require(not(active and active.Changed),'в КОМПАСе несохранённые правки')
        hide=app.HideMessage;app.HideMessage=1
        try:
            with document(p,docs) as d:result=dims_read200(d)
        finally:app.HideMessage=hide
        require(pathstat(p)==version,'чертёж изменился во время чтения')
        DIMS200.mkdir(parents=True,exist_ok=True);save_json(kept,result)
        for past in sorted(DIMS200.glob('*.json'),key=lambda f:f.stat().st_mtime_ns,reverse=True)[600:]:
            try:past.unlink()
            except OSError:pass
    return dict(result,state='ready',oldPdf=old,version=version)
