// Closest points of two infinite axes in model coordinates (mm).
function axisGap200(first,second){
 const a=first.axis,b=second.axis,p=first.center,q=second.center
 const dot=(x,y)=>x.reduce((s,n,i)=>s+n*y[i],0),add=(x,y,t)=>x.map((n,i)=>n+t*y[i])
 const d=add(q,p,-1),c=dot(a,b),det=1-c*c
 const t=det<1e-10?0:(c*dot(a,d)-dot(b,d))/det
 const end=add(q,b,t),start=add(p,a,dot(a,d)+t*c)
 return {distance:Math.hypot(...add(end,start,-1)),start,end,parallel:det<1e-10}
}
/** What «Измерить» counts between two places (the user's request of 2026-12-30), all in millimetres of the model. A place: {kind: 'point', at},
 * {kind: 'axis', at, axis, d} or {kind: 'plane', at, n}; rough: a free point or a curved edge of the mesh. Returns {text, ends: two points or null}. */
function solidGap200(a,b,fmt){
 const dot=(x,y)=>x[0]*y[0]+x[1]*y[1]+x[2]*y[2],minus=(x,y)=>x.map((n,i)=>n-y[i]),along=(x,y,t)=>x.map((n,i)=>n+t*y[i])
 const about=a.rough||b.rough?'≈ ':'',mm=n=>about+fmt(Math.abs(n))+' мм',degrees=c=>Math.acos(Math.min(1,Math.abs(c)))*180/Math.PI
 const order={point:0,axis:1,plane:2};if(order[a.kind]>order[b.kind])[a,b]=[b,a]
 if(b.kind==='point'){
  const d=minus(b.at,a.at)
  return {text:mm(Math.hypot(...d))+' · '+['X','Y','Z'].map((n,i)=>n+' '+fmt(Math.abs(d[i]))).join('  '),ends:[a.at,b.at]}
 }
 if(b.kind==='axis'){
  if(a.kind==='point'){
   const foot=along(b.at,b.axis,dot(minus(a.at,b.at),b.axis))
   return {text:mm(Math.hypot(...minus(a.at,foot)))+' · до оси',ends:[a.at,foot]}
  }
  const gap=axisGap200({axis:a.axis,center:a.at},{axis:b.axis,center:b.at})
  return {text:(gap.parallel?'Между осями':'Кратчайшее между осями')+' · '+fmt(gap.distance)+' мм'+(gap.parallel?'':' · угол '+fmt(degrees(dot(a.axis,b.axis)))+'°'),ends:[gap.start,gap.end]}
 }
 const drop=p=>along(p,b.n,-dot(minus(p,b.at),b.n))
 if(a.kind==='point')return {text:mm(dot(minus(a.at,b.at),b.n))+' · по перпендикуляру',ends:[a.at,drop(a.at)]}
 // An axis goes along a plane when it is square to its normal, two planes when their normals agree. .01 of a degree is the noise of the numbers.
 const c=dot(a.kind==='axis'?a.axis:a.n,b.n),off=a.kind==='axis'?Math.asin(Math.min(1,Math.abs(c)))*180/Math.PI:degrees(c)
 if(off>.01)return {text:'Угол '+fmt(off)+'°',ends:null}
 return {text:mm(dot(minus(a.at,b.at),b.n))+(a.kind==='axis'?' · от оси до плоскости':' · между плоскостями'),ends:[a.at,drop(a.at)]}
}
/** A round edge: {c: the centre, n: the normal, r, whole} in the units of the mesh, null: it is not round. p: the points one after another. */
function solidRound200(p){
 const n=p.length/3,at=i=>[p[i*3],p[i*3+1],p[i*3+2]],minus=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
 if(n<5)return null
 const whole=Math.hypot(...minus(at(0),at(n-1)))<3,last=whole?n-1:n,A=at(0),B=at(Math.floor(last/3)),C=at(Math.floor(last*2/3)),u=minus(B,A),v=minus(C,A),w=cross(u,v),ww=dot(w,w)
 // Nearly a straight line has no centre worth showing.
 if(ww<1e-6*dot(u,u)*dot(v,v))return null
 const k=[cross(w,u),cross(v,w)],c=[0,1,2].map(i=>A[i]+(k[0][i]*dot(v,v)+k[1][i]*dot(u,u))/(2*ww)),r=Math.hypot(...minus(A,c)),l=Math.sqrt(ww),normal=w.map(x=>x/l),near=Math.max(3,r*.004)
 for(let i=0;i<n;i++){const d=minus(at(i),c);if(Math.abs(Math.hypot(...d)-r)>near||Math.abs(dot(d,normal))>near)return null}
 return {c,n:normal,r,whole}
}
// Orthographic projection shared with the vertex shader. Pick the frontmost triangle, including unmarked faces which can hide a thread behind them.
function ruler200(host,box,repaint){
 const tools=document.createElement('aside'),tip=document.createElement('span'),marks=document.createElementNS('http://www.w3.org/2000/svg','svg')
 tools.className='measure200';tip.className='thread200';marks.classList.add('points200')
 tools.innerHTML='<button type="button" aria-pressed="false" title="Расстояния и углы. Цепляется к центрам отверстий, вершинам, краям и плоскостям, с Alt — к любой точке">Измерить</button><button type="button" data-section aria-pressed="false" title="Добавить сечение всей модели">Сечение</button><output></output>'
 const left=document.createElement('div'),side=document.createElement('div'),low=document.createElement('div')
 left.className='left200';left.append(tools);side.className='side200';low.className='low200';side.append(low);host.append(left,side);box.append(tip,marks)
 const button=tools.firstChild,out=tools.lastChild,section=tools.querySelector('[data-section]')
 const fmt=n=>n.toLocaleString('ru',{maximumFractionDigits:2})
 let mesh,model,projected,room,points=[],enabled=false,down=null,timer,first=null,aim=null,edges=null
 let selected=[],visible=null,gone=null,ranges=[],pose=null,over=null,aimed=0,picks=[],project,flatten
 const select=(...faces)=>{const next=faces.filter(f=>f!=null);if(String(next)===String(selected))return;selected=next;repaint()}
 const local=p=>p.map((v,i)=>(v-model.origin[i])/model.mmPerUnit),world=p=>p.map((v,i)=>model.origin[i]+v*model.mmPerUnit)
 const sections=solidCuts200(low,{
  bounds:()=>model.bounds.map(v=>[-v/(2*model.mmPerUnit),v/(2*model.mmPerUnit)]),
  size:list=>[0,1,2].map(j=>{const p=mesh.vertices;let a=Infinity,b=-Infinity;for(const i of list)for(let k=ranges[i].v*3+j;k<ranges[i].v1*3;k+=3){if(p[k]<a)a=p[k];if(p[k]>b)b=p[k]}return [a,b]}),
  look:()=>{const m=pose?.m||[0,0,0,0,0,0,0,0,1];return [m[2],m[5],m[8]]},
  outline,
  changed(){clear();section.setAttribute('aria-pressed',String(!!sections.whole&&!sections.note));repaint();if(model)api.sliced?.(sections.open)}
 })
 section.onclick=e=>{e.stopPropagation();sections.add()}
 low.addEventListener('click',e=>e.stopPropagation());tools.addEventListener('click',e=>e.stopPropagation())
 function reset(on){
  first=aim=null;select();out.hidden=!on
  enabled=on;points=[];marks.replaceChildren();tip.hidden=true
  button.setAttribute('aria-pressed',String(on));box.classList.toggle('ruler200',on)
  out.textContent=on?'Укажите первое место · Alt — без привязки':''
 }
 button.onclick=e=>{e.stopPropagation();reset(!enabled);repaint()}
 const shut=i=>!!gone?.[i]||!!visible&&!visible[i],cutOf=i=>sections.cuts.get(i)||sections.whole
 /** loose: the cut face hides nothing, for the turning only the place matters. */
 function pick(e,loose=false){
  if(!project||!model)return
  if(!projected)flatten()
  const {m,x0,y0,k:scale}=pose
  const b=box.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top,P=projected,I=mesh.indices
  let best=-Infinity,hit
  ranges.forEach((r,group)=>{
   if(shut(group)||x<r.box[0]||x>r.box[1]||y<r.box[2]||y>r.box[3])return
   const cut=cutOf(group),depths=cut&&[]
   let near=best,mine=null,k=r.k
   for(let face=r.f;face<r.f1;face++)for(const end=k+model.faces[face][2];k<end;k+=3){
    const a=3*I[k],b=3*I[k+1],c=3*I[k+2],u=P[b]-P[a],v=P[b+1]-P[a+1],w=P[c]-P[a],h=P[c+1]-P[a+1],d=u*h-v*w
    if(Math.abs(d)<1e-9)continue
    const X=x-P[a],Y=y-P[a+1],s=(X*h-Y*w)/d,t=(Y*u-X*v)/d
    if(s<0||t<0||s+t>1)continue
    const z=P[a+2]*(1-s-t)+P[b+2]*s+P[c+2]*t
    if(cut)depths.push(z)
    if(z<=near)continue
    const p=mesh.vertices,xyz=[0,1,2].map(j=>p[a+j]*(1-s-t)+p[b+j]*s+p[c+j]*t)
    if(cut&&cutGone200(cut,...xyz))continue
    near=z;mine={face,xyz,group}
   }
   // A cut face: the ray meets its plane inside the material when an odd number of the faces lies behind it.
   if(cut?.length)cut.forEach((c,number)=>{
    const n=[0,1,2].map(j=>m[j]*c[0]+m[3+j]*c[1]+m[6+j]*c[2]),X=(x-x0)/scale,Y=(y0-y)/scale
    if(n[2]<=1e-6)return
    const z=(c[3]-n[0]*X-n[1]*Y)/n[2]
    if(z<=near||!(depths.reduce((s,d)=>s+(d<z),0)&1))return
    const xyz=[0,1,2].map(j=>m[j*3]*X+m[j*3+1]*Y+m[j*3+2]*z)
    if(cutGone200(cut,...xyz,number)!==!!cut.notch)return
    near=z;mine={cap:true,group,xyz}
   })
   if(mine){best=near;hit=mine}
  })
  return hit?.cap&&!loose?null:hit
 }
 function clear(){clearTimeout(timer);tip.hidden=true}
 function outline(list){
  if(String(list||'')===String(over||''))return
  over=list?.length?list:null;repaint()
 }
 // The lit component first, then any.
 function find(e){
  const kept=visible
  try{
   let hit=pick(e,true)
   if(!hit&&visible){visible=null;hit=pick(e,true)}
   return hit
  }finally{visible=kept}
 }
 const component=e=>model?.groups?.length>1?find(e)?.group:undefined
 // ---- the snapping of «Измерить»
 /** The edges with their places on the screen. One edge: {p: its points, group, s: the points on the screen, box}. */
 function lines(){
  if(!edges){
   const ends=mesh.ends?.()||[Infinity];let at=0,done=0,g=0
   edges={at:null,list:(mesh.line?model.edges:[]).map(([,,n])=>{
    while(g<ends.length-1&&done>=ends[g])g++
    const one={p:mesh.line.subarray(at,at+n*3),group:g,s:new Float32Array(n*3),box:null};at+=n*3;done+=n-1;return one
   })}
  }
  if(edges.at!==pose){
   edges.at=pose
   const {m,x0,y0,k}=pose
   for(const {p,s,...e} of edges.list)for(let i=0;i<p.length;i+=3){const x=p[i],y=p[i+1],z=p[i+2];s[i]=x0+k*(m[0]*x+m[3]*y+m[6]*z);s[i+1]=y0-k*(m[1]*x+m[4]*y+m[7]*z);s[i+2]=m[2]*x+m[5]*y+m[8]*z}
   for(const e of edges.list){const b=e.box=[Infinity,-Infinity,Infinity,-Infinity];for(let i=0;i<e.s.length;i+=3){b[0]=Math.min(b[0],e.s[i]);b[1]=Math.max(b[1],e.s[i]);b[2]=Math.min(b[2],e.s[i+1]);b[3]=Math.max(b[3],e.s[i+1])}}
  }
  return edges.list
 }
 const NEAR=9,point=(local,label,rough)=>({kind:'point',at:world(local),label,rough})
 /** What an edge under the pointer gives: the centre of a round one, a corner, the middle or the nearest place of another. */
 function onEdge(e,x,y,at){
  const n=e.p.length/3,take=i=>[e.p[i*3],e.p[i*3+1],e.p[i*3+2]],far=i=>Math.hypot(e.s[i*3]-x,e.s[i*3+1]-y),round=e.round===undefined?e.round=solidRound200(e.p):e.round
  if(!round?.whole)for(const i of [0,n-1])if(far(i)<=(round?5:NEAR))return point(take(i),'вершина')
  if(round){
   // The cylinder on this axis knows its size exactly, the mesh only nearly.
   const d=2*round.r*model.mmPerUnit,c=world(round.c),hole=Object.values(model.holes||{}).find(h=>{
    if(Math.abs(h.d-d)>Math.max(.02,d*.01)||Math.abs(h.axis.reduce((s,v,i)=>s+v*round.n[i],0))<.9995)return false
    const v=c.map((q,i)=>q-h.center[i]),t=v.reduce((s,q,i)=>s+q*h.axis[i],0);return Math.hypot(...v.map((q,i)=>q-t*h.axis[i]))<.03
   })
   if(hole){const t=c.reduce((s,q,i)=>s+(q-hole.center[i])*hole.axis[i],0);return {kind:'point',at:hole.center.map((q,i)=>q+t*hole.axis[i]),label:'центр Ø'+fmt(hole.d),ring:e}}
   return {...point(round.c,round.whole?'центр Ø'+fmt(d):'центр R'+fmt(d/2)),ring:e}
  }
  const A=take(0),B=take(n-1),l=Math.hypot(...B.map((v,i)=>v-A[i]))
  let straight=l>0
  for(let i=1;i<n-1&&straight;i++){const p=take(i),t=p.reduce((s,v,j)=>s+(v-A[j])*(B[j]-A[j]),0)/(l*l);if(Math.hypot(...p.map((v,j)=>v-A[j]-t*(B[j]-A[j])))>3)straight=false}
  if(straight){
   const mid=A.map((v,i)=>(v+B[i])/2),s=project(mid)
   if(Math.hypot(s[0]-x,s[1]-y)<=NEAR)return {...point(mid,'середина края'),ring:e}
  }
  return {...point(at,'край',!straight),ring:e}
 }
 /** The place under the pointer that «Измерить» would take. */
 function snap(e){
  const hit=find(e),b=box.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top
  if(!e.altKey){
   const near=[]
   for(const one of lines()){
    if(shut(one.group)||x<one.box[0]-NEAR||x>one.box[1]+NEAR||y<one.box[2]-NEAR||y>one.box[3]+NEAR)continue
    let best=NEAR+1,at=null
    for(let i=0;i+5<one.s.length;i+=3){
     const s=one.s,u=s[i+3]-s[i],v=s[i+4]-s[i+1],l=u*u+v*v,t=l?Math.max(0,Math.min(1,((x-s[i])*u+(y-s[i+1])*v)/l)):0,d=Math.hypot(s[i]+u*t-x,s[i+1]+v*t-y)
     if(d<best){best=d;at={xyz:[0,1,2].map(j=>one.p[i+j]+(one.p[i+3+j]-one.p[i+j])*t),z:s[i+2]+(s[i+5]-s[i+2])*t,x:s[i]+u*t,y:s[i+1]+v*t}}
    }
    if(at)near.push({one,at,best})
   }
   near.sort((p,q)=>p.best-q.best)
   // Only what is seen: nothing of the model stands before it and no section has taken it away.
   for(const {one,at} of near.slice(0,6)){
    if(cutGone200(cutOf(one.group),...at.xyz))continue
    const front=pick({clientX:at.x+b.left,clientY:at.y+b.top},true),{m,k}=pose
    if(front&&front.xyz.reduce((s,v,j)=>s+v*m[j*3+2],0)>at.z+6/k)continue
    return onEdge(one,x,y,at.xyz)
   }
   if(hit&&!hit.cap){
    const h=model.holes?.[hit.face],flat=model.planes?.[hit.face]
    if(h){const p=world(hit.xyz),t=p.reduce((s,v,i)=>s+(v-h.center[i])*h.axis[i],0);return {kind:'axis',at:h.center.map((v,i)=>v+t*h.axis[i]),axis:h.axis,d:h.d,label:'ось Ø'+fmt(h.d),face:hit.face}}
    // The place itself is put exactly on the plane.
    if(flat){const p=world(hit.xyz),t=p.reduce((s,v,i)=>s+(v-flat.point[i])*flat.plane[i],0);return {kind:'plane',at:p.map((v,i)=>v-t*flat.plane[i]),n:flat.plane,label:'плоскость',face:hit.face}}
   }
  }
  return hit?point(hit.xyz,hit.cap?'точка на разрезе':'точка',true):null
 }
 function show(e){
  aim=snap(e);tip.hidden=!aim
  select(first?.face,aim?.face);drawMarks()
  if(aim)place(e,aim.label)
 }
 function place(e,text){
  tip.textContent=text;tip.hidden=false
  const b=box.getBoundingClientRect()
  tip.style.left=Math.max(0,Math.min(b.width-tip.offsetWidth,e.clientX-b.left+12))+'px'
  tip.style.top=Math.max(0,Math.min(b.height-tip.offsetHeight,e.clientY-b.top+16))+'px'
 }
 /** Takes the place as the first or the second one. */
 function take(t){
  out.hidden=false
  if(!first){first=t;points=[local(t.at)];select(t.face);out.textContent=t.label+' · '+(enabled?'укажите второе место':'выберите второй цилиндр');drawMarks();return}
  const got=solidGap200(first,t,fmt)
  points=got.ends?got.ends.map(local):[first.at,t.at].map(local);points.apart=!got.ends
  select(first.face,t.face);out.textContent=got.text;out.title=first.label+' — '+t.label;first=null;drawMarks()
 }
 let spot=null
 const leave=()=>{spot=null;outline(null)}
 box.addEventListener('pointerleave',()=>{clear();leave();if(aim){aim=null;select(first?.face);drawMarks()}})
 box.addEventListener('pointerdown',leave)
 box.addEventListener('pointermove',e=>{
  if(e.buttons||!model||!enabled&&!(model.groups?.length>1))return leave()
  spot={clientX:e.clientX,clientY:e.clientY,altKey:e.altKey}
  aimed||=requestAnimationFrame(()=>{aimed=0;if(!spot||!model)return;if(enabled)return show(spot);const i=component(spot);outline(i==null?null:[i])})
 })
 box.addEventListener('pointermove',e=>{
  if(enabled)return
  clear()
  if(e.buttons||!model)return
  timer=setTimeout(()=>{
   const face=pick(e)?.face,h=model?.holes?.[face],thread=model?.threads?.[face]
   const label=[h?(h.external?'Наружный Ø':'Отверстие Ø')+fmt(h.d)+' мм':'',thread].filter(Boolean).join(' · ')
   if(label)place(e,label)
  },90)
 })
 box.addEventListener('pointerdown',e=>{clear();down=e})
 box.addEventListener('pointerup',e=>{
  if(!model||e.button||!down||Math.hypot(e.clientX-down.clientX,e.clientY-down.clientY)>4)return
  if(enabled){const t=snap(e);if(t)take(t);return}
  // A click chooses the part under the mouse and lets the others go, with Ctrl it adds or takes away one; beside the model it lets all of them go.
  if(model.groups?.length>1){
   const i=component(e),was=String(picks)
   if(e.ctrlKey){if(i!=null)picks=picks.includes(i)?picks.filter(x=>x!==i):[...picks,i]}
   else picks=i==null?[]:[i]
   if(String(picks)!==was){repaint();api.picked?.(picks)}
   if(e.ctrlKey)return
  }
  const hit=pick(e),h=hit&&model.holes?.[hit.face]
  if(!hit)return
  if(!h||first?.face===hit.face)return reset(false)
  take({kind:'axis',at:h.center,axis:h.axis,d:h.d,label:'Ø'+fmt(h.d)+' мм',face:hit.face})
 })
 // Where the faces, the corners and the numbers of every component lie. A part is one component.
 function spread(){
  let f=0,v=0,k=0
  return (model.groups?.length?model.groups:[[Infinity]]).map(([n])=>{
   const r={f,v,k,box:[0,0,0,0]}
   while(n>0&&f<model.faces.length){const [,points,numbers]=model.faces[f++];n-=points;v+=points;k+=numbers}
   r.f1=f;r.v1=v;return r
  })
 }
 function drawMarks(){
  if(!project)return
  const p=points.map(project),line=(a,b,kind='')=>'<line'+kind+' x1="'+a[0]+'" y1="'+a[1]+'" x2="'+b[0]+'" y2="'+b[1]+'"/>',dot=([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="4"/>'
  let s=(p.length===2&&!points.apart?line(...p):'')+p.map(dot).join('')
  if(aim){
   if(aim.ring){const q=aim.ring.s;let d='';for(let i=0;i<q.length;i+=3)d+=(i?'L':'M')+q[i].toFixed(1)+' '+q[i+1].toFixed(1);s+='<path class="ring200" d="'+d+'"/>'}
   const at=project(local(aim.at));s+='<circle class="aim200" cx="'+at[0]+'" cy="'+at[1]+'" r="6"/>'
  }
  const note=sections.note
  if(note){
   const [a,b]=note.ends.map(project),x=(a[0]+b[0])/2,y=(a[1]+b[1])/2
   s+='<g class="note200">'+line(a,b)+dot(a)+dot(b)+line([x,y],[x+34,y-34],' class="lead200"')+'<text x="'+(x+38)+'" y="'+(y-36)+'">'+esc(note.text)+'</text></g>'
  }
  marks.innerHTML=s
 }
 const api={
  sliced:null,picked:null,sections,left,side,
  /** The place of the model under the pointer: of the lit component first, then of any. */
  point:e=>find(e)?.xyz,
  component,outline,
  trial(q){if(enabled||first)reset(false);sections.trial(q);if(!q&&!points.length)marks.replaceChildren()},
  get picks(){return picks},
  unpick(){if(picks.length){picks=[];repaint();api.picked?.(picks)}},
  get over(){return over},
  get cuts(){return sections.cuts},
  focus(ids,places){
   visible=model?.groups&&(places||ids.length)?model.groups.map(([,path],i)=>places?places.includes(i):path.some(x=>ids.includes(x))):null
  },
  hide(list){gone=list.length&&model?.groups?model.groups.map((g,i)=>list.includes(i)):null;picks=picks.filter(i=>!list.includes(i));outline(null)},
  get selected(){
   const ranges=[0,0,0,0]
   selected.slice(0,2).forEach((id,k)=>{
    let start=0
    for(let i=0;i<id;i++)start+=model.faces[i][1]
    ranges[2*k]=start;ranges[2*k+1]=start+model.faces[id][1]
   })
   return ranges
  },
  get cut(){return sections.whole},
  set(view,geometry){clear();model=null;visible=gone=over=spot=null;picks=[];selected=[];sections.clear();section.setAttribute('aria-pressed','false');reset(false);model=view;mesh=geometry;edges=projected=project=pose=null;ranges=view&&geometry?spread():[];left.hidden=!view?.mmPerUnit},
  paint(m,eye){
   if(!model||!mesh)return
   const w=box.clientWidth,h=box.clientHeight,f=Math.min(w,h)/2/eye[2],x0=w/2-eye[0]*f,y0=h/2+eye[1]*f,k=f/30000
   // A new colour or light of the same view leaves the places on the screen as they were.
   if(!pose||pose.x0!==x0||pose.y0!==y0||pose.k!==k||pose.m.some((v,i)=>v!==m[i])){
    project=([x,y,z])=>[x0+k*(m[0]*x+m[3]*y+m[6]*z),y0-k*(m[1]*x+m[4]*y+m[7]*z)]
    // Every corner on the screen is needed only by a click: in a big assembly this work held back every frame of a turn.
    projected=null;pose={m,x0,y0,k}
    flatten=()=>{
     const p=mesh.vertices,q=projected=room?.length===p.length?room:room=new Float32Array(p.length)
     for(let i=0;i<p.length;i+=3){
      const x=p[i],y=p[i+1],z=p[i+2]
      q[i]=x0+k*(m[0]*x+m[3]*y+m[6]*z);q[i+1]=y0-k*(m[1]*x+m[4]*y+m[7]*z);q[i+2]=m[2]*x+m[5]*y+m[8]*z
     }
     for(const r of ranges){
      const b=r.box=[Infinity,-Infinity,Infinity,-Infinity]
      for(let i=r.v*3;i<r.v1*3;i+=3){if(q[i]<b[0])b[0]=q[i];if(q[i]>b[1])b[1]=q[i];if(q[i+1]<b[2])b[2]=q[i+1];if(q[i+1]>b[3])b[3]=q[i+1]}
     }
    }
    if(aim){aim=null;tip.hidden=true}
   }
   if(points.length||sections.note||aim)drawMarks();else if(marks.firstChild)marks.replaceChildren()
  }
 }
 return api
}
