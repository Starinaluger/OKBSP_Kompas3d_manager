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
  return {text:(gap.parallel?'Между осями':'Кратчайшее между осями')+' · '+mm(gap.distance)+(gap.parallel?'':' · угол '+fmt(degrees(dot(a.axis,b.axis)))+'°'),ends:[gap.start,gap.end]}
 }
 const drop=p=>along(p,b.n,-dot(minus(p,b.at),b.n))
 if(a.kind==='point')return {text:mm(dot(minus(a.at,b.at),b.n))+' · по перпендикуляру',ends:[a.at,drop(a.at)]}
 // An axis goes along a plane when it is square to its normal, two planes when their normals agree. .01 of a degree is the noise of the numbers.
 const c=dot(a.kind==='axis'?a.axis:a.n,b.n),off=a.kind==='axis'?Math.asin(Math.min(1,Math.abs(c)))*180/Math.PI:degrees(c)
 if(off>.01)return {text:'Угол '+fmt(off)+'°',ends:null}
 return {text:mm(dot(minus(a.at,b.at),b.n))+(a.kind==='axis'?' · от оси до плоскости':' · между плоскостями'),ends:[a.at,drop(a.at)]}
}
// Project in model millimetres. The direction is frozen when a dimension is placed.
function solidProjection2(a,b,dir,fmt){
 const len=Math.hypot(...dir),n=dir.map(x=>x/len)
 const signed=n.reduce((s,v,i)=>s+v*(b.at[i]-a.at[i]),0)
 const mid=a.at.map((v,i)=>(v+b.at[i])/2)
 return {text:(a.rough||b.rough?'≈ ':'')+fmt(Math.abs(signed))+' мм',
  ends:[-1,1].map(k=>mid.map((v,i)=>v+k*n[i]*signed/2)),refs:[a.at,b.at]}
}
// The support point of the circular section on the side nearest the pointer.
function solidRim2(center,axis,r,p,dir){
 const radial=p.map((v,i)=>v-center[i]),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0)
 for(const d of [dir,radial]){
  if(!d)continue
  const t=dot(d,axis),v=d.map((x,i)=>x-t*axis[i]),l=Math.hypot(...v)
  if(l>1e-7)return center.map((x,i)=>x+v[i]*r*(dot(v,radial)<0?-1:1)/l)
 }
 return p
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
/** The circle through places of a plane, by the least squares: {a, b: the centre, r, worst: how far from it a place lies, noise: how much the rounding of
 * the mesh can change r}, null: a line. */
function solidCircle200(flat){
 const n=flat.length,mx=flat.reduce((s,p)=>s+p[0],0)/n,my=flat.reduce((s,p)=>s+p[1],0)/n
 let xx=0,xy=0,yy=0,xz=0,yz=0,z=0
 for(const p of flat){const x=p[0]-mx,y=p[1]-my,q=x*x+y*y;xx+=x*x;xy+=x*y;yy+=y*y;xz+=x*q;yz+=y*q;z+=q}
 const D=xx*yy-xy*xy
 if(D<1e-6*xx*yy||!D)return null
 const a=(xz*yy-yz*xy)/(2*D),b=(yz*xx-xz*xy)/(2*D),r=Math.sqrt(z/n+a*a+b*b)
 const far=p=>flat.reduce((m,q)=>{const d=Math.hypot(q[0]-p[0],q[1]-p[1]);return d>m.d?{d,q}:m},{d:0,q:p}),chord=far(far(flat[0]).q).d
 return {a:a+mx,b:b+my,r,worst:flat.reduce((m,p)=>Math.max(m,Math.abs(Math.hypot(p[0]-mx-a,p[1]-my-b)-r)),0),noise:.5/(1-Math.sqrt(Math.max(0,1-Math.min(1,chord/2/r)**2)))}
}
/** A fillet along a round edge, a ball or a cone by the corners of its face: {kind: 'torus', 'ball' or 'cone', axis, at, r, noise} in the units of the mesh,
 * of a cone {half: degrees, low, high: the radii, height}. null: another surface. N: the normals, rings: its round edges (solidRound200), one of
 * them goes about the axis. The places are seen in the half-plane of the axis: how far from it and how high. */
function solidLathe200(P,N,I,from,to,rings){
 const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],corners=[...new Set(I.subarray(from,to))]
 for(const {c,n:axis} of rings){
  const places=[]
  for(const i of corners){
   const v=[0,1,2].map(j=>P[i*3+j]-c[j]),z=dot(v,axis),side=v.map((x,j)=>x-z*axis[j]),r=Math.hypot(...side),m=[N[i*3],N[i*3+1],N[i*3+2]],u=r>2?dot(m,side)/r:0,w=dot(m,axis)
   places.push({r,z,tilt:Math.atan2(w,u),l:Math.hypot(u,w)/(Math.hypot(...m)||1),pole:r<=2})
  }
  // On a surface turned about the axis every normal lies in the half-plane.
  if(places.some(p=>!p.pole&&p.l<.98))continue
  const own=places.filter(p=>!p.pole),rows=[]
  for(const p of places)if(!rows.some(q=>Math.hypot(q.r-p.r,q.z-p.z)<2.5))rows.push(p)
  if(rows.length<2||!own.length)continue
  const apart=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b))),bend=Math.max(...own.map(p=>apart(p.tilt,own[0].tilt)))
  if(bend<.045){
   const low=rows.reduce((m,p)=>p.z<m.z?p:m),high=rows.reduce((m,p)=>p.z>m.z?p:m),dr=high.r-low.r,dz=high.z-low.z,l=Math.hypot(dr,dz)
   if(dz<3||Math.abs(dr)<3||rows.some(p=>Math.abs((p.r-low.r)*dz-(p.z-low.z)*dr)/l>3))continue
   const [a,b]=[low.r,high.r].sort((x,y)=>x-y),half=Math.atan(Math.abs(dr)/dz)*180/Math.PI,slack=Math.atan(1.5/l)*180/Math.PI,round=Math.round(half)
   return {kind:'cone',axis,at:c,low:a,high:b,height:dz,half:Math.abs(half-round)<slack?round:half,noise:.5}
  }
  if(rows.length<3){
   // One strip of triangles: the normals tell how far it bends.
   if(bend>.17)return {kind:'torus',axis,at:c,r:Math.hypot(rows[0].r-rows[1].r,rows[0].z-rows[1].z)/2/Math.sin(bend/2),noise:Infinity}
   continue
  }
  const o=solidCircle200(rows.map(p=>[p.r,p.z]))
  if(!o||o.worst>Math.max(3,o.r*.006))continue
  if(own.some(p=>{const a=Math.atan2(p.z-o.b,p.r-o.a);return Math.min(apart(a,p.tilt),apart(a+Math.PI,p.tilt))>.12}))continue
  return {kind:Math.abs(o.a)<Math.max(3,o.r*.004)?'ball':'torus',axis,at:o.a<Math.max(3,o.r*.004)?c.map((v,j)=>v+o.b*axis[j]):c,r:o.r,noise:o.noise}
 }
 return null
}
/** The axis of a part of a cylinder (a fillet, a side with a cut in it) by the triangles of its face: {axis, at, r} in the units of the mesh, null:
 * another surface. The server knows only the full ones (19-solid.py). P: the corners, I: the numbers from…to of the face. */
function solidRod200(P,I,from,to){
 const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=v=>{const l=Math.hypot(...v);return v.map(x=>x/l)}
 const normals=[],corners=new Set(),at=i=>[P[i*3],P[i*3+1],P[i*3+2]]
 for(let k=from;k<to;k+=3){
  const [a,b,c]=[at(I[k]),at(I[k+1]),at(I[k+2])],u=b.map((v,i)=>v-a[i]),v=c.map((x,i)=>x-a[i]),n=cross(u,v),l=Math.hypot(...n)
  for(let j=0;j<3;j++)corners.add(I[k+j])
  // How far the rounding of the corners can lean a thin triangle.
  const lean=1.5*Math.max(Math.hypot(...u),Math.hypot(...v))/(l||1)
  if(lean<.05)normals.push({n:n.map(x=>x/l),lean})
 }
 if(normals.length<2)return null
 normals.sort((a,b)=>a.lean-b.lean)
 const first=normals[0].n;let axis=[0,0,0]
 for(const {n} of normals){const c=cross(first,n),s=dot(c,axis)<0?-1:1;axis=axis.map((v,i)=>v+s*c[i])}
 if(!normals.some(({n})=>Math.hypot(...cross(first,n))>.2))return null
 axis=unit(axis)
 const main=axis.findIndex(v=>Math.abs(v)>.9998);if(main>=0)axis=[0,1,2].map(i=>+(i===main))
 if(normals.some(({n,lean})=>Math.abs(dot(n,axis))>.01+lean))return null
 // The circle through the corners seen along the axis, by the least squares about their middle.
 const e=unit(cross(axis,Math.abs(axis[0])>.5?[0,1,0]:[1,0,0])),f=cross(axis,e),all=[...corners].map(at),n=all.length,mid=[0,1,2].map(i=>all.reduce((s,p)=>s+p[i],0)/n)
 const o=solidCircle200(all.map(p=>{const d=p.map((v,i)=>v-mid[i]);return [dot(d,e),dot(d,f)]}))
 if(!o||o.worst>Math.max(4,o.r*.006))return null
 return {axis,at:mid.map((v,i)=>v+o.a*e[i]+o.b*f[i]),r:o.r,noise:o.noise}
}
// Orthographic projection shared with the vertex shader. Pick the frontmost triangle, including unmarked faces which can hide a thread behind them.
function ruler200(host,box,repaint){
 const tools=document.createElement('aside'),tip=document.createElement('span'),marks=document.createElementNS('http://www.w3.org/2000/svg','svg')
 tools.className='measure200';tip.className='thread200';marks.classList.add('points200')
 tools.innerHTML='<button type="button" aria-pressed="false" title="Расстояния, углы, радиусы и диаметры. Цепляется к центрам отверстий, вершинам, краям и плоскостям, с Alt — к любой точке">Измерить</button><button type="button" data-section aria-pressed="false" title="Добавить сечение всей модели">Сечение</button><output></output>'
 const left=document.createElement('div'),side=document.createElement('div'),low=document.createElement('div')
 left.className='left200';left.append(tools);side.className='side200';low.className='low200';side.append(low);host.append(left,side);box.append(tip,marks)
 const button=tools.firstChild,out=tools.lastChild,section=tools.querySelector('[data-section]')
 const fmt=n=>n.toLocaleString('ru',{maximumFractionDigits:2})
 let displaced=null,loosened=false,shift=(i,set)=>set
  let mesh,model,projected,room,points=[],enabled=false,facing=false,down=null,timer,first=null,aim=null,edges=null
 let faceStart=[]
 let selected=[],visible=null,gone=null,ranges=[],pose=null,over=null,aimed=0,picks=[],project,flatten
 const select=(...faces)=>{const next=faces.filter(f=>f!=null);if(String(next)===String(selected))return;selected=next;repaint()}
 const local=p=>p.map((v,i)=>(v-model.origin[i])/model.mmPerUnit),world=p=>p.map((v,i)=>model.origin[i]+v*model.mmPerUnit)
 const modes=document.createElement('span'),msg=document.createElement('span')
 modes.className='dimTools2'
 modes.innerHTML='<button type="button" data-dir="auto">Авто</button><button type="button" data-dir="normal" title="По нормали к первой плоской грани">⊥ Нормаль</button><button type="button" data-dir="x" title="По горизонтали вида">↔</button><button type="button" data-dir="y" title="По вертикали вида">↕</button><button type="button" data-rim title="Привязка к краю вместо оси">Край цилиндра</button><button type="button" data-hold title="Оставить размер и поставить следующий">Закрепить</button><button type="button" data-erase>Очистить</button>'
 const rim=modes.querySelector('[data-rim]'),hold=modes.querySelector('[data-hold]'),erase=modes.querySelector('[data-erase]')
 out.append(modes,msg);out.hidden=true
 let mode='auto',outer=false,lastPair=null,held=[]
 const prompt=()=>mode==='normal'?'Укажите плоскую грань, затем точку или другую грань':mode==='auto'?'Укажите первое место · Alt — без привязки':'Две точки · '+(mode==='x'?'по горизонтали':'по вертикали')+' текущего вида'
 function controls(){
  modes.hidden=!enabled
  for(const b of modes.querySelectorAll('[data-dir]'))b.setAttribute('aria-pressed',b.dataset.dir===mode)
  rim.setAttribute('aria-pressed',String(outer))
  hold.disabled=!points.label
  erase.disabled=!points.length&&!held.length
 }
 function clearCurrent(){
  first=aim=lastPair=null;points=[];select();msg.textContent=prompt();out.title='';controls();drawMarks()
 }
 for(const b of modes.querySelectorAll('[data-dir]'))b.onclick=()=>{
  mode=b.dataset.dir
  if(lastPair&&!lastPair.some(p=>p.rim2)&&(mode!=='normal'||lastPair[0].kind==='plane')){first=lastPair[0];take(lastPair[1])}
  else if(first&&!first.rim2&&(mode!=='normal'||first.kind==='plane')){controls();msg.textContent=first.label+' · укажите второе место'}
  else clearCurrent()
 }
 rim.onclick=()=>{outer=!outer;controls();msg.textContent=(outer?'Край цилиндра':'Центр или ось')+' · '+(first?'укажите второе место':prompt())}
 hold.onclick=()=>{if(points.label){held.push(points);clearCurrent()}}
 erase.onclick=()=>{held=[];clearCurrent()}
 function direction(){
  if(!enabled)return null
  if(mode==='normal')return first?.n
  if(mode==='x'||mode==='y')return [0,3,6].map(i=>pose.m[i+(mode==='y'?1:0)])
 }
 const sections=solidCuts200(low,{
  bounds:()=>model.bounds.map(v=>[-v/(2*model.mmPerUnit),v/(2*model.mmPerUnit)]),
  size:list=>[0,1,2].map(j=>{const p=mesh.vertices;let a=Infinity,b=-Infinity;for(const i of list)for(let k=ranges[i].v*3+j;k<ranges[i].v1*3;k+=3){if(p[k]<a)a=p[k];if(p[k]>b)b=p[k]}return [a,b]}),
  look:()=>{const m=pose?.m||[0,0,0,0,0,0,0,0,1];return [m[2],m[5],m[8]]},
  outline,
  pickMode(on){
   if(on&&(enabled||first))reset(false)
   facing=on;box.classList.toggle('facePick200',on);clear();select();outline(null)
  },
  changed(){clear();press();repaint(true);if(model)api.sliced?.(sections.open)}
 })
 function press(){section.setAttribute('aria-pressed',String(!loosened&&!!sections.whole&&!sections.note))}
 section.onclick=e=>{e.stopPropagation();sections.add()}
 low.addEventListener('click',e=>e.stopPropagation());tools.addEventListener('click',e=>e.stopPropagation())
 function reset(on){
  first=aim=null;select();out.hidden=!on
  enabled=on;points=[];marks.replaceChildren();tip.hidden=true
  button.setAttribute('aria-pressed',String(on));box.classList.toggle('ruler200',on)
  held=[];lastPair=null;msg.textContent=on?prompt():'';out.title='';controls()
 }
 button.onclick=e=>{e.stopPropagation();sections.cancel();reset(!enabled);repaint()}
 const shut=i=>!!gone?.[i]||!api.guideMode&&!!visible&&!visible[i],cutOf=i=>api.guideMode?(api.guideCuts.get(i)||api.guidePlane):loosened?shift(i,sections.cuts.get(i)||null):sections.cuts.get(i)||sections.whole
 /** loose: the cut face hides nothing, for the turning only the place matters. */
 function pick(e,loose=false,anchor=false){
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
    const p=displaced||mesh.vertices,xyz=[0,1,2].map(j=>p[a+j]*(1-s-t)+p[b+j]*s+p[c+j]*t)
    if(cut&&cutGone200(cut,...xyz))continue
    near=z;mine={face,xyz,group}
    if(anchor){
     // Use the same triangle weights on the assembled mesh, before displacement and screen scaling.
     const v=mesh.vertices
     mine.at=[0,1,2].map(j=>v[a+j]*(1-s-t)+v[b+j]*s+v[c+j]*t)
     mine.tri=[a,b,c].flatMap(i=>[i,v[i],v[i+1],v[i+2]])
    }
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
   if(outer){
    const axis=hole?.axis||round.n,center=hole?hole.center.map((q,i)=>q+axis[i]*c.reduce((s,v,j)=>s+(v-hole.center[j])*axis[j],0)):c
    const atRim=solidRim2(center,axis,(hole?.d||d)/2,world(at),round.whole?direction():null)
    return {kind:'point',rim2:true,at:atRim,label:'край Ø'+fmt(hole?.d||d),size:(hole?'':'≈ ')+'Ø'+fmt(hole?.d||d)+' мм',rough:!hole,ring:e}
   }
   if(hole){const t=c.reduce((s,q,i)=>s+(q-hole.center[i])*hole.axis[i],0);return {kind:'point',at:hole.center.map((q,i)=>q+t*hole.axis[i]),label:'центр Ø'+fmt(hole.d),ring:e}}
   return {...point(round.c,round.whole?'центр Ø'+fmt(d):'центр R'+fmt(d/2)),ring:e}
  }
  const A=take(0),B=take(n-1),l=Math.hypot(...B.map((v,i)=>v-A[i]))
  let straight=l>0,long=0
  for(let i=0;i<n-1;i++)long+=Math.hypot(...take(i).map((v,j)=>v-take(i+1)[j]))
  for(let i=1;i<n-1&&straight;i++){const p=take(i),t=p.reduce((s,v,j)=>s+(v-A[j])*(B[j]-A[j]),0)/(l*l);if(Math.hypot(...p.map((v,j)=>v-A[j]-t*(B[j]-A[j])))>3)straight=false}
  const size=(straight?'':'≈ ')+fmt(long*model.mmPerUnit)+' мм'
  if(straight){
   const mid=A.map((v,i)=>(v+B[i])/2),s=project(mid)
   if(Math.hypot(s[0]-x,s[1]-y)<=NEAR)return {...point(mid,'середина края '+size),ring:e}
  }
  return {...point(at,'край '+size,!straight),ring:e}
 }
 /** The size of a round face the server gives none for: a fillet, a cone, a ball. A place for take(), null: another surface. */
 const bends=new Map()
 function bendOf(face,group){
  if(bends.has(face))return bends.get(face)
  let got=null
  if(!model.holes?.[face]&&!model.planes?.[face]){
   let from=0;for(let i=0;i<face;i++)from+=model.faces[i][2]
   const to=from+model.faces[face][2],mm=model.mmPerUnit,rod=rodOf(face),about=n=>n*mm>=.005?'≈ ':'',size=(v,n)=>n*mm>=.005?v.toLocaleString('ru',{maximumFractionDigits:1}):fmt(v)   // no more digits than the mesh knows
   if(rod)got={kind:'axis',at:world(rod.at),axis:rod.axis,label:about(rod.noise)+'R'+size(rod.r*mm,rod.noise),size:about(rod.noise)+'R'+size(rod.r*mm,rod.noise)+' мм · Ø'+size(2*rod.r*mm,rod.noise)+' мм',rough:rod.noise*mm>=.005}
   else if(mesh.normals){
    const P=mesh.vertices,key=(a,i)=>((a[i]+32768)*65536+a[i+1]+32768)*65536+a[i+2]+32768,own=new Set()
    for(let k=from;k<to;k++)own.add(key(P,mesh.indices[k]*3))
    const rings=[]
    for(const one of lines()){
     if(one.group!==group)continue
     let all=true;for(let i=0;i<one.p.length&&all;i+=3)all=own.has(key(one.p,i))
     const round=all&&(one.round===undefined?one.round=solidRound200(one.p):one.round);if(round)rings.push(round)
    }
    const l=solidLathe200(P,mesh.normals,mesh.indices,from,to,rings)
    if(l){
     const sign=about(l.noise),place={kind:l.kind==='ball'?'point':'axis',at:world(l.at),axis:l.axis,rough:!!sign}
     if(l.kind==='cone'){const text='Конус '+fmt(2*l.half)+'° · Ø'+fmt(2*l.low*mm)+'…'+fmt(2*l.high*mm);got={...place,label:text,size:text+' · высота '+fmt(l.height*mm)+' мм'}}
     else{const text=(l.kind==='ball'?'Сфера ':'')+sign+'R'+size(l.r*mm,l.noise);got={...place,label:text,size:text+' мм'}}
    }
   }
  }
  bends.set(face,got);return got
 }
 /** The place under the pointer that «Измерить» would take. */
 function snap(e){
  const hit=find(e),b=box.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top
  if(!e.altKey||mode==='normal'&&!first){
   if(mode==='normal'&&!first){
    const flat=hit&&!hit.cap&&model.planes?.[hit.face]
    if(!flat)return null
    const p=world(hit.xyz),t=p.reduce((s,v,i)=>s+(v-flat.point[i])*flat.plane[i],0)
    return {kind:'plane',at:p.map((v,i)=>v-t*flat.plane[i]),n:flat.plane,label:'нормаль к грани',face:hit.face}
   }
   // A fillet is a narrow strip: its own edges must not hide it.
   const bend=hit&&!hit.cap?bendOf(hit.face,hit.group):null,NEAR=bend?4:9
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
    if(outer){
     const rod=h?null:!flat&&rodOf(hit.face)
     if(h||rod){
      const axis=h?.axis||rod.axis,c=h?.center||world(rod.at),d=h?.d||2*rod.r*model.mmPerUnit,p=world(hit.xyz)
      const t=p.reduce((s,v,i)=>s+(v-c[i])*axis[i],0),center=c.map((v,i)=>v+t*axis[i])
      const [u,v,w]=[pose.m[2],pose.m[5],pose.m[8]],[a,b,k]=axis
      let at=solidRim2(center,axis,d/2,p,direction()||[v*k-w*b,w*a-u*k,u*b-v*a])
      // A fillet is only part of a cylinder. Never snap to its imaginary continuation.
      const radial=at.map((v,i)=>(v-center[i])*2/d)
      let supported=false
      for(let i=faceStart[hit.face];i<faceStart[hit.face+1];i+=3){
       const q=world(Array.from(mesh.vertices.subarray(i,i+3)))
       if(radial.reduce((s,v,j)=>s+v*(q[j]-center[j]),0)>=d*.497-2*model.mmPerUnit){supported=true;break}
      }
      if(!supported)at=solidRim2(center,axis,d/2,p,null)
      return {kind:'point',rim2:true,at,label:'край Ø'+fmt(d),size:(h?'':'≈ ')+'Ø'+fmt(d)+' мм',face:hit.face,rough:!h}
     }
    }
    if(h){const p=world(hit.xyz),t=p.reduce((s,v,i)=>s+(v-h.center[i])*h.axis[i],0);return {kind:'axis',at:h.center.map((v,i)=>v+t*h.axis[i]),axis:h.axis,d:h.d,label:'ось Ø'+fmt(h.d),size:'Ø'+fmt(h.d)+' мм'+(h.length?' · длина '+fmt(h.length)+' мм':''),face:hit.face}}
    // The place itself is put exactly on the plane.
    if(flat){const p=world(hit.xyz),t=p.reduce((s,v,i)=>s+(v-flat.point[i])*flat.plane[i],0);return {kind:'plane',at:p.map((v,i)=>v-t*flat.plane[i]),n:flat.plane,label:'плоскость',face:hit.face}}
    if(bend)return {...bend,face:hit.face}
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
  if(!first){
   if(enabled&&mode==='normal'&&t.kind!=='plane'){msg.textContent=prompt();return}
   first=t;lastPair=null;points=[local(t.at)];select(t.face)
   points.label=t.size?.split(' · ')[0]||(t.d?'Ø'+fmt(t.d)+' мм':null)
   msg.textContent=(t.size||t.label)+' · '+(enabled?'укажите второе место':'выберите второй цилиндр')
   controls();drawMarks();return
  }
  const dir=direction(),got=dir?solidProjection2(first,t,dir,fmt):solidGap200(first,t,fmt)
  points=got.ends?got.ends.map(local):[first.at,t.at].map(local);points.apart=!got.ends
  points.refs=got.refs?.map(local)
  points.label=got.text.split(' · ').find(x=>x.includes('мм'))||got.text
  select(first.face,t.face);msg.textContent=got.text;out.title=first.label+' — '+t.label
  lastPair=[first,t];first=null;controls();drawMarks()
 }
 /** «По грани» of a section: what the face under the pointer gives. */
 const rods=new Map()
 function rodOf(face){
  if(!rods.has(face)){let from=0;for(let i=0;i<face;i++)from+=model.faces[i][2];rods.set(face,solidRod200(mesh.vertices,mesh.indices,from,from+model.faces[face][2]))}
  return rods.get(face)
 }
 function faceAt(e){
  const hit=pick(e),h=hit&&model.holes?.[hit.face],flat=hit&&model.planes?.[hit.face]
  if(h)return {face:hit.face,kind:'axis',way:h.axis,at:local(h.center),label:'Сечение через ось Ø'+fmt(h.d)}
  if(flat)return {face:hit.face,kind:'plane',way:flat.plane,at:local(flat.point),label:'Сечение по этой грани'}
  const rod=hit&&rodOf(hit.face)
  if(rod)return {face:hit.face,kind:'axis',way:rod.axis,at:rod.at,label:'Сечение через ось Ø'+fmt(2*rod.r*model.mmPerUnit)}
  return find(e)?{label:'Нужен цилиндр или плоская грань'}:null
 }
 function showFace(e){
  const f=faceAt(e)
  select(f?.face);if(f)place(e,f.label);else tip.hidden=true
 }
 document.addEventListener('keydown',e=>{
  if(e.key!=='Escape'||!facing||!box.offsetParent||document.querySelector('dialog[open]'))return
  e.preventDefault();e.stopImmediatePropagation();sections.cancel()
 },true)
 let spot=null
 const leave=()=>{spot=null;outline(null)}
 box.addEventListener('pointerleave',()=>{clear();leave();if(facing)select();if(aim){aim=null;select(first?.face);drawMarks()}})
 box.addEventListener('pointerdown',leave)
 box.addEventListener('pointermove',e=>{
  if(e.buttons||!model||!enabled&&!facing&&!(model.groups?.length>1))return leave()
  spot={clientX:e.clientX,clientY:e.clientY,altKey:e.altKey}
  aimed||=requestAnimationFrame(()=>{aimed=0;if(!spot||!model)return;if(facing)return showFace(spot);if(enabled)return show(spot);const i=component(spot);outline(i==null?null:[i])})
 })
 box.addEventListener('pointermove',e=>{
  if(enabled||facing)return
  clear()
  if(e.buttons||!model)return
  timer=setTimeout(()=>{
   const face=pick(e)?.face,h=model?.holes?.[face],thread=model?.threads?.[face]
   // In an assembly the name of the part goes first (the user's request of 2026-12-30), under it the size and the thread of the cylinder.
   const i=component(e),name=i==null?'':api.named?.(i)||''
   const bend=h||face==null?null:bendOf(face,pick(e)?.group||0),label=[bend?.size,h?(h.external?'Наружный Ø':'Отверстие Ø')+fmt(h.d)+' мм':'',thread&&h?.run?thread+' · длина '+fmt(h.run[1]-h.run[0])+' мм':thread].filter(Boolean).join(' · ')
   if(name||label)place(e,[name,label].filter(Boolean).join('\n'))
  },90)
 })
 box.addEventListener('pointerdown',e=>{clear();down=e})
 box.addEventListener('pointerup',e=>{
  if(!model||e.button||!down||Math.hypot(e.clientX-down.clientX,e.clientY-down.clientY)>4)return
  if(api.pin){api.pin(pick(e,false,true));return}
  if(facing){const f=faceAt(e);if(f?.kind)sections.choose(f.kind,f.way,f.at);else showFace(e);return}
  if(enabled){const t=snap(e);if(t)take(t);return}
  // A click chooses the part under the mouse and lets the others go, with Ctrl it adds or takes away one; beside the model it lets all of them go.
  if(model.groups?.length>1){
   const i=component(e),was=String(picks)
   if(e.ctrlKey){if(i!=null)picks=picks.includes(i)?picks.filter(x=>x!==i):[...picks,i]}
   else picks=i==null?[]:[i]
   if(String(picks)!==was){repaint();api.picked?.(picks)}else if(!picks.length)api.picked?.(picks)
   if(e.ctrlKey)return
  }
  if(displaced)return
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
  const line=(a,b,kind='')=>'<line'+kind+' x1="'+a[0]+'" y1="'+a[1]+'" x2="'+b[0]+'" y2="'+b[1]+'"/>',dot=([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="4"/>'
  let s=''
  const labels=[]
  for(const dim of [...held,points]){
   const p=dim.map(project)
   if(dim.refs)dim.refs.forEach((q,i)=>{s+=line(project(q),p[i],' class="witness2"')+dot(project(q))})
   if(p.length===2&&!dim.apart)s+=line(...p)
   if(!dim.refs)s+=p.map(dot).join('')
   if(!dim.label)continue
   const [a,b=a]=p,x=(a[0]+b[0])/2,y=(a[1]+b[1])/2
   if(dim.refs&&Math.hypot(a[0]-b[0],a[1]-b[1])>16){
    const angle=Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI
    p.forEach(([u,v],i)=>{s+='<path class="arrowDim2" transform="translate('+u+' '+v+') rotate('+(angle+i*180)+')" d="M0 0L10 -3V3Z"/>'})
   }
   const w=Math.min(box.clientWidth-4,dim.label.length*8.4+16),h=box.clientHeight
   const l=Math.max(2,Math.min(box.clientWidth-w-2,x+(x+w+40<box.clientWidth?32:-32-w)))
   let top=Math.max(2,Math.min(h-26,y-50))
   for(let i=0;i<=labels.length&&labels.some(r=>Math.abs(r.top-top)<26&&r.l<l+w&&r.l+r.w>l);i++)
    top=top+27<h-26?top+27:2
   labels.push({top,l,w})
   s+='<g class="dimLabel2">'+line([x,y],[l+(x>l+w/2?w:0),top+12])+'<rect x="'+l+'" y="'+top+'" width="'+w+'" height="24" rx="5"/><text x="'+(l+w/2)+'" y="'+(top+17)+'">'+esc(dim.label)+'</text></g>'
  }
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
  sliced:null,picked:null,named:null,pin:null,sections,left,side,
  /** The place of the model under the pointer: of the lit component first, then of any. */
  point:e=>find(e)?.xyz,
  noteVisible:(i,p)=>!gone?.[i]&&!cutGone200(cutOf(i),...p),
  component,outline,
  trial(q){if(enabled||first)reset(false);sections.trial(q);if(!q&&!points.length)marks.replaceChildren()},
  get picks(){return picks},
  unpick(){if(picks.length){picks=[];repaint();api.picked?.(picks)}},
  get over(){return over},
  /** The parts are moved apart or on the way: the sections of the whole model wait, those of single parts go with them. */
  loosen(on){if(on&&!loosened){sections.cancel();reset(false)}loosened=on;press()},
  /** vertices: the corners where they are now, to(i, set): the planes of the component i there. */
  explode(vertices,to){
   clear();displaced=vertices;shift=to;pose=projected=project=spot=null
  },
  guideMode:false,guidePlane:null,guideCuts:new Map(),
  get cuts(){return api.guideMode?api.guideCuts:sections.cuts},
  focus(ids,places){
   const hit=new Set(places||ids)
   visible=model?.groups&&hit.size?model.groups.map(([,path],i)=>places?hit.has(i):path.some(x=>hit.has(x))):null
  },
  hide(list){const hidden=new Set(list);gone=list.length&&model?.groups?model.groups.map((g,i)=>hidden.has(i)):null;picks=picks.filter(i=>!hidden.has(i));outline(null)},
  get selected(){
   const ranges=[0,0,0,0]
   selected.slice(0,2).forEach((id,k)=>{
    let start=0
    for(let i=0;i<id;i++)start+=model.faces[i][1]
    ranges[2*k]=start;ranges[2*k+1]=start+model.faces[id][1]
   })
   return ranges
  },
  get cut(){return api.guideMode?api.guidePlane:loosened?null:sections.whole},
  set(view,geometry){clear();displaced=null;loosened=false;model=null;visible=gone=over=spot=null;picks=[];selected=[];sections.clear();rods.clear();bends.clear();section.setAttribute('aria-pressed','false');reset(false);model=view;mesh=geometry
   faceStart=[0];if(model&&mesh)for(const [,n] of model.faces)faceStart.push(faceStart.at(-1)+3*n)
   edges=projected=project=pose=null;ranges=view&&geometry?spread():[];left.hidden=!view?.mmPerUnit},
  paint(m,eye){
   if(!model||!mesh)return
   const w=box.clientWidth,h=box.clientHeight,f=Math.min(w,h)/2/eye[2],x0=w/2-eye[0]*f,y0=h/2+eye[1]*f,k=f/30000
   // A new colour or light of the same view leaves the places on the screen as they were.
   if(!pose||pose.x0!==x0||pose.y0!==y0||pose.k!==k||pose.m.some((v,i)=>v!==m[i])){
    project=([x,y,z])=>[x0+k*(m[0]*x+m[3]*y+m[6]*z),y0-k*(m[1]*x+m[4]*y+m[7]*z)]
    // Every corner on the screen is needed only by a click: in a big assembly this work held back every frame of a turn.
    projected=null;pose={m,x0,y0,k}
    flatten=()=>{
     const p=displaced||mesh.vertices,q=projected=room?.length===p.length?room:room=new Float32Array(p.length)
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
   if(held.length||points.length||sections.note||aim)drawMarks();else if(marks.firstChild)marks.replaceChildren()
  }
 }
 return api
}
