// Three tabs of «Объём» (the user's requests of 2026-12-30): «Зазоры» — the parts that stand close to each other and do not touch, «Виды» — the look with its
// sections and hidden parts under a name, «Масса» — the mass and its centre of the chosen parts. All of it works on the mesh that is in the page.
/** Runs in the worker: only its argument. q: {pos, order, faces, groups, unit, gap: mm, touch: nearer than this they are in contact}. The pairs whose
 * smallest distance is between touch and gap: [{a, b, gap: mm, at, to: the two nearest places in the units of the mesh}], the closest first. */
function solidGapWork200(q,say){
 const {pos,order,faces,groups,unit,gap,touch}=q,P=Float64Array.from(pos,v=>v*unit),parts=[];let face=0,index=0,vertex=0
 for(const [size] of groups){
  const p={from:index,to:0,lo:[1e9,1e9,1e9],hi:[-1e9,-1e9,-1e9]}
  for(let i=vertex*3;i<(vertex+size)*3;i++){const j=i%3;if(P[i]<p.lo[j])p.lo[j]=P[i];if(P[i]>p.hi[j])p.hi[j]=P[i]}
  vertex+=size
  for(let left=size;left>0;face++){left-=faces[face][1];index+=faces[face][2]}
  p.to=index;parts.push(p)
 }
 // A tree of boxes over the triangles of a part: node = {b: lo and hi, l, r} or {b, ids}.
 function tree(p){
  if(p.tree)return p.tree
  const ids=[];for(let k=p.from;k<p.to;k+=3)ids.push(k)
  const mid=(k,j)=>P[order[k]*3+j]+P[order[k+1]*3+j]+P[order[k+2]*3+j]
  const make=ids=>{
   const b=[1e9,1e9,1e9,-1e9,-1e9,-1e9],m=[1e9,1e9,1e9,-1e9,-1e9,-1e9]
   for(const k of ids)for(let j=0;j<3;j++){
    for(let v=0;v<3;v++){const x=P[order[k+v]*3+j];if(x<b[j])b[j]=x;if(x>b[j+3])b[j+3]=x}
    const c=mid(k,j);if(c<m[j])m[j]=c;if(c>m[j+3])m[j+3]=c
   }
   if(ids.length<=4)return {b,ids}
   const j=[0,1,2].reduce((s,x)=>m[x+3]-m[x]>m[s+3]-m[s]?x:s,0),cut=(m[j]+m[j+3])/2
   let l=ids.filter(k=>mid(k,j)<cut),r=ids.filter(k=>!(mid(k,j)<cut))
   if(!l.length||!r.length){const h=ids.length>>1;l=ids.slice(0,h);r=ids.slice(h)}
   return {b,l:make(l),r:make(r)}
  }
  return p.tree=make(ids)
 }
 const apart=(a,b)=>{let s=0;for(let j=0;j<3;j++){const d=Math.max(a[j]-b[j+3],b[j]-a[j+3],0);s+=d*d}return s}
 const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],minus=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],plus=(a,b,t)=>[a[0]+b[0]*t,a[1]+b[1]*t,a[2]+b[2]*t],clamp=t=>Math.max(0,Math.min(1,t))
 const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
 let best,at,to
 const take=(x,y,turned)=>{const v=minus(x,y),d=dot(v,v);if(d<best){best=d;at=turned?y:x;to=turned?x:y}}
 // Two segments (Ericson, Real-Time Collision Detection, 5.1.9).
 function lines(p,d,r,e){
  const w=minus(p,r),a=dot(d,d),c=dot(e,e),f=dot(e,w);let s=0,t=0
  if(a<1e-18)t=c<1e-18?0:clamp(f/c)
  else{
   const g=dot(d,w)
   if(c<1e-18)s=clamp(-g/a)
   else{const b=dot(d,e),n=a*c-b*b;s=n>1e-14*a*c?clamp((b*f-g*c)/n):0;t=(b*s+f)/c;if(t<0){t=0;s=clamp(-g/a)}else if(t>1){t=1;s=clamp((b-g)/a)}}
  }
  take(plus(p,d,s),plus(r,e,t),false)
 }
 // The corners and the edges of A against the face B: over the face the corner is the nearest, through it the distance is none.
 function facing(A,B,n,turned){
  const nn=dot(n,n);if(nn<1e-24)return
  const inside=x=>{for(let i=0;i<3;i++)if(dot(cross(minus(B[(i+1)%3],B[i]),minus(x,B[i])),n)<0)return false;return true}
  const h=A.map(x=>dot(minus(x,B[0]),n))
  for(let i=0;i<3;i++){
   const foot=plus(A[i],n,-h[i]/nn);if(h[i]*h[i]/nn<best&&inside(foot))take(A[i],foot,turned)
   const j=(i+1)%3
   if(h[i]*h[j]<0){const x=plus(A[i],minus(A[j],A[i]),h[i]/(h[i]-h[j]));if(inside(x))take(x,x,turned)}
  }
 }
 const corner=k=>[0,1,2].map(v=>{const i=order[k+v]*3;return [P[i],P[i+1],P[i+2]]})
 function faceOf(k){
  const c=corner(k),e=[0,1,2].map(i=>minus(c[(i+1)%3],c[i])),b=[0,1,2].map(j=>Math.min(c[0][j],c[1][j],c[2][j])).concat([0,1,2].map(j=>Math.max(c[0][j],c[1][j],c[2][j])))
  return {c,e,b,n:cross(e[0],e[1])}
 }
 function near(a,b){
  best=gap*gap;at=to=null
  const stack=[[tree(a),tree(b)]],stop=touch*touch
  while(stack.length){
   const [x,y]=stack.pop()
   // Two long walls at one distance: a hundredth nearer is not looked for.
   if(apart(x.b,y.b)>=best*.98)continue
   if(x.ids&&y.ids){
    x.faces??=x.ids.map(faceOf);y.faces??=y.ids.map(faceOf)
    for(const f of x.faces)for(const g of y.faces){
     if(apart(f.b,g.b)>=best*.98)continue
     facing(f.c,g.c,g.n,false);facing(g.c,f.c,f.n,true)
     for(let i=0;i<3;i++)for(let j=0;j<3;j++)lines(f.c[i],f.e[i],g.c[j],g.e[j])
     if(best<stop)return null
    }
    continue
   }
   const wide=n=>Math.max(n.b[3]-n.b[0],n.b[4]-n.b[1],n.b[5]-n.b[2]),two=y.ids||!x.ids&&wide(x)>=wide(y)?[[x.l,y],[x.r,y]]:[[x,y.l],[x,y.r]]
   // The nearer half is looked at first.
   if(apart(two[0][0].b,two[0][1].b)<apart(two[1][0].b,two[1][1].b))two.reverse()
   stack.push(...two)
  }
  return at&&{gap:Math.sqrt(best),at,to}
 }
 const line=parts.map((p,i)=>i).filter(i=>parts[i].to>parts[i].from).sort((i,j)=>parts[i].lo[0]-parts[j].lo[0]),pairs=[],found=[];let told=0
 for(let i=0;i<line.length;i++)for(let j=i+1;j<line.length;j++){
  const a=parts[line[i]],b=parts[line[j]];if(b.lo[0]>a.hi[0]+gap)break
  if([1,2].every(c=>Math.max(a.lo[c],b.lo[c])-Math.min(a.hi[c],b.hi[c])<gap))pairs.push([line[i],line[j]])
 }
 pairs.forEach(([i,j],n)=>{
  const got=near(parts[i],parts[j])
  if(got)found.push({a:i,b:j,gap:got.gap,at:got.at.map(v=>v/unit),to:got.to.map(v=>v/unit)})
  if(say&&Date.now()-told>300){told=Date.now();say(n+1,pairs.length)}
 })
 return found.sort((x,y)=>x.gap-y.gap)
}
/** The name in one line: the sign of a new line of a specification is taken out. */
const plainName200=r=>solidName200(r).replace(/\s*@\/\s*/g,' ').trim()
const GAP_TOUCH200=.02,gapMost200=()=>{const n=Number(look.gap200);return n>GAP_TOUCH200&&n<=10?n:.5}
/** view: {mesh(), row(), hidden(), focus(places), inspect(place or null), start(): puts together} of the preview. */
function solidGaps200(tabs,view){
 const panel=document.createElement('section');panel.className='clash200 gaps200'
 panel.innerHTML='<label>Ближе <input type="number" min="0.03" max="10" step="0.1" aria-label="Зазор меньше, мм"> мм</label><output></output><nav hidden><button type="button" data-step="-1" title="Предыдущее место" aria-label="Предыдущее место">‹</button><span></span><button type="button" data-step="1" title="Следующее место" aria-label="Следующее место">›</button></nav><div></div><p hidden><button type="button" data-off aria-pressed="false"></button><button type="button" data-back>Вернуть все</button></p>'
 const tab=tabs.add('Зазоры','Где детали не касаются, но стоят ближе заданного',panel,on=>{if(on){input.value=gapMost200();if(!state)run()}else unchoose()})
 const input=panel.querySelector('input'),out=panel.querySelector('output'),nav=panel.querySelector('nav'),list=panel.querySelector('div'),foot=panel.querySelector('p'),offs=foot.firstChild
 let model=null,worker=null,state='',found=[],lines=[],chosen=null,outs=false,turn=0
 const row=i=>data[model.groups[i][1].at(-1)],mm=n=>n.toLocaleString('ru',{minimumFractionDigits:2,maximumFractionDigits:2})+' мм'
 const stop=()=>{worker?.terminate();worker=null}
 function paint(){
  for(const x of list.querySelectorAll('[data-key]'))x.setAttribute('aria-pressed',String(+x.dataset.key===chosen?.k))
  const n=chosen?.line.all.length||0;nav.hidden=n<2;if(n>1)nav.children[1].textContent='Место '+(chosen.at+1)+' из '+n
 }
 function unchoose(){if(!chosen)return;chosen=null;view.inspect(null);view.focus(null);paint()}
 function go(k,at=0){
  const line=lines[k],f=line.all[at],way=f.to.map((v,j)=>Math.abs(v-f.at[j])),room=Math.max(1,3*f.gap)/model.mmPerUnit
  chosen={k,line,at};paint();view.focus([f.a,f.b])
  // The plane goes along the gap, so that it is seen in its true size.
  view.inspect({title:'Зазор',a:f.a,b:f.b,depth:f.gap,axis:way.indexOf(Math.min(...way)),points:[f.at,f.to].flatMap(p=>[...p.map(v=>v-room),...p.map(v=>v+room)]),most:{at:f.at,to:f.to}})
 }
 function show(){
  const gone=new Set(view.hidden()),mine=look.gapOff200?.[snapshot.project]||{},by=new Map()
  for(const f of found){
   if(gone.has(f.a)||gone.has(f.b))continue
   const ends=[row(f.a),row(f.b)],key=ends.map(r=>r?.uid).sort().join('|'),one=by.get(key)
   if(one)one.all.push(f);else by.set(key,{key,ends,all:[f],off:!!mine[key]})
  }
  const all=[...by.values()],dark=all.filter(l=>l.off),lit=all.filter(l=>!l.off);if(!dark.length)outs=false
  lines=[...lit,...(outs?dark:[])];chosen=null;tab.count(lit.length)
  out.textContent=(lit.length?'Найдено: '+lit.length:dark.length?'Остальное скрыто':'Не найдено')+'. Касание (ближе '+String(GAP_TOUCH200).replace('.',',')+' мм) и пересечения сюда не входят'
  foot.hidden=!dark.length;offs.textContent='Скрытые · '+dark.length;offs.setAttribute('aria-pressed',String(outs));foot.lastChild.hidden=!outs
  list.innerHTML=lines.map((l,k)=>{const t=(l.off?'Вернуть':'Скрыть')+' зазор',n=l.all.length;return '<div'+(l.off?' class="off200"':'')+'><button type="button" data-key="'+k+'" aria-pressed="false" title="Приблизить и разрезать в самом узком месте"><span>'+esc(plainName200(l.ends[0]))+(n>1?' · мест '+n:'')+'</span><b>'+mm(l.all[0].gap)+'</b><small>'+esc(plainName200(l.ends[1]))+'</small></button><button type="button" class="plain" data-eye="'+k+'" title="'+t+'" aria-label="'+t+'">'+icon(l.off?'mHide200':'mEye200')+'</button></div>'}).join('')
  paint()
 }
 function put(line){
  const all=look.gapOff200??={},mine=all[snapshot.project]??={}
  if(!line)delete all[snapshot.project];else if(line.off)delete mine[line.key];else mine[line.key]=1
  if(!Object.keys(mine).length)delete all[snapshot.project]
  savePrefs();unchoose();const at=list.scrollTop;show();list.scrollTop=at
 }
 function forget(){turn++;stop();unchoose();state='';found=[];lines=[];list.innerHTML='';out.textContent='';nav.hidden=foot.hidden=true;tab.count(0)}
 async function run(){
  forget();const at=++turn
  const mesh=view.mesh();if(!mesh||!model)return
  state='busy';out.textContent='Считаю…'
  const fail=text=>{state='failed';out.textContent='Не посчитано: '+text}
  const q={pos:mesh.vertices,order:mesh.indices,faces:model.faces,groups:model.groups.map(g=>[g[0]]),unit:model.mmPerUnit,gap:gapMost200(),touch:GAP_TOUCH200};let key='',kept
  try{key=await clashKey200({...q,work:solidGapWork200.toString()});kept=await clashKept200(key)}catch{}
  if(at!==turn)return
  if(kept){state='done';found=kept.found;return show()}
  const url=URL.createObjectURL(new Blob([solidGapWork200.toString()+';onmessage=e=>{try{postMessage({found:solidGapWork200(e.data,(n,all)=>postMessage({n,all}))})}catch(x){postMessage({error:String(x.message||x)})}}'],{type:'text/javascript'}))
  const own=worker=new Worker(url);URL.revokeObjectURL(url)
  own.onmessage=e=>{
   if(own!==worker)return
   if(e.data.n){out.textContent='Считаю… '+e.data.n+' из '+e.data.all;return}
   stop();if(e.data.error)return fail(e.data.error)
   state='done';found=e.data.found;show();if(key)clashKeep200(key,{found})
  }
  own.onerror=e=>{if(own===worker){stop();fail(e.message||'ошибка расчёта')}}
  own.postMessage(q)
 }
 input.onchange=()=>{const n=Math.max(.03,Math.min(10,Number(input.value)||.5));input.value=n;look.gap200=n;savePrefs();if(model)run()}
 panel.addEventListener('click',e=>{
  e.stopPropagation()
  if(e.target===offs){outs=!outs;unchoose();return show()}
  if(e.target===foot.lastChild)return put(null)
  const eye=e.target.closest('[data-eye]'),step=+e.target.closest('[data-step]')?.dataset.step,key=e.target.closest('[data-key]')?.dataset.key
  if(eye)return put(lines[+eye.dataset.eye])
  if(step&&chosen){const n=chosen.line.all.length;return go(chosen.k,(chosen.at+step+n)%n)}
  if(key!=null)+key===chosen?.k?unchoose():go(+key)
 })
 window.addEventListener('keydown',e=>{
  if(e.key!=='Escape'||!chosen||!panel.offsetParent||document.querySelector('dialog[open]')||e.target.closest?.('input:not([type=range]),textarea,select'))return
  e.preventDefault();e.stopImmediatePropagation();unchoose()
 },true)
 return {leave:unchoose,eye(){if(state==='done'){unchoose();show()}},
  set(next){const on=tab.on;forget();model=next?.groups?.length>1?next:null;tab.show(!!model);if(on&&model)run()}}
}

/** A name for every component that outlives a new reading: the uids of its path and its number among the same ones. */
function solidKeys200(groups){
 const seen={}
 return (groups||[]).map(([,path])=>{const key=path.map(id=>data[id]?.uid).join('/');return key+'#'+(seen[key]=(seen[key]??-1)+1)})
}
/** The saved views: look.solidViews200 = {project:{uid of the row on the screen:[{name, camera, cuts, hide: [keys], burst: %}]}}.
 * view: {groups(), row(), camera(to), sections(), resection(state), hidden(), hide(places), burst(n)} of the preview. */
function solidViews200(tabs,view){
 const panel=document.createElement('section');panel.className='clash200 views200'
 panel.innerHTML='<form><input maxlength="60" placeholder="Название вида" aria-label="Название вида"><button type="submit">Сохранить</button></form><output></output><div></div><p hidden><button type="button" data-back title="Как было до первого открытого вида">Вернуть прежний вид</button></p>'
 const tab=tabs.add('Виды','Сохранить поворот, сечения и скрытые детали под своим именем',panel,on=>{if(on)draw()})
 const form=panel.firstChild,input=form.firstChild,out=panel.querySelector('output'),list=panel.querySelector('div'),foot=panel.querySelector('p')
 let before=null,now=null,gone=null
 const mine=()=>look.solidViews200?.[snapshot.project]?.[view.row()?.uid]||[]
 function put(all){
  const project=(look.solidViews200??={})[snapshot.project]??={},uid=view.row().uid
  if(all.length)project[uid]=all;else delete project[uid]
  if(!Object.keys(project).length)delete look.solidViews200[snapshot.project]
  savePrefs()
 }
 function take(name){
  const keys=solidKeys200(view.groups()),cuts=view.sections(),{pose,eye}=view.camera()
  return {name,camera:{pose:[...pose],eye:[...eye]},cuts:cuts&&{on:cuts.on,list:cuts.list.map(o=>({...o,omit:o.omit?.map(i=>keys[i]),parts:o.parts&&o.parts.map(i=>keys[i])}))},hide:view.hidden().map(i=>keys[i]),burst:view.burst()}
 }
 function open(v){
  const at=new Map(solidKeys200(view.groups()).map((k,i)=>[k,i])),places=l=>l.map(k=>at.get(k)).filter(i=>i!=null)
  view.resection(v.cuts&&{on:v.cuts.on,list:v.cuts.list.map(o=>({...o,omit:o.omit&&places(o.omit),parts:o.parts&&places(o.parts)}))})
  view.hide(places(v.hide));view.burst(v.burst);view.camera({pose:[...v.camera.pose],eye:[...v.camera.eye]})
 }
 function draw(){
  const all=mine(),about=v=>[v.cuts?.list.length&&'сечений: '+v.cuts.list.reduce((n,o)=>n+o.cuts.length,0),v.hide.length&&'скрыто: '+v.hide.length,v.burst&&'взрыв '+v.burst+' %'].filter(Boolean).join(' · ')
  form.lastChild.textContent=all.some(v=>v.name===input.value.trim())?'Заменить':'Сохранить';foot.hidden=!before
  if(!all.length&&!gone)out.textContent='Поверните модель как нужно, назовите вид и сохраните'
  else if(!gone)out.textContent=''
  list.innerHTML=all.map((v,i)=>'<div><button type="button" data-key="'+i+'" aria-pressed="'+(v.name===now)+'"><span>'+esc(v.name)+'</span>'+(about(v)?'<small>'+about(v)+'</small>':'')+'</button><button type="button" class="plain" data-eye="drop" data-n="'+i+'" title="Удалить вид" aria-label="Удалить вид">×</button></div>').join('')
 }
 form.addEventListener('submit',e=>{
  e.preventDefault();e.stopPropagation()
  const all=[...mine()];let name=input.value.trim()
  if(!name){let n=all.length+1;while(all.some(v=>v.name==='Вид '+n))n++;name='Вид '+n}
  const at=all.findIndex(v=>v.name===name),v=take(name);if(at<0)all.push(v);else all[at]=v
  put(all);now=name;gone=null;input.value='';draw()
 })
 input.addEventListener('input',draw)
 // The keys of the table and of the picture are not for this field.
 input.addEventListener('keydown',e=>e.stopPropagation())
 panel.addEventListener('click',e=>{
  e.stopPropagation()
  if(e.target.closest('[data-undo]')){const all=[...mine()];all.splice(gone.at,0,gone.v);put(all);gone=null;return draw()}
  if(e.target.closest('[data-back]')){open(before);before=now=null;return draw()}
  const drop=e.target.closest('[data-eye=drop]'),key=e.target.closest('[data-key]')?.dataset.key
  if(drop){
   const all=[...mine()],at=+drop.dataset.n,[v]=all.splice(at,1);put(all);gone={v,at};draw()
   out.innerHTML='Вид «'+esc(v.name)+'» удалён <button type="button" data-undo>Вернуть</button>';return
  }
  if(key!=null){const v=mine()[+key];before??=take('');gone=null;open(v);now=v.name;draw()}
 })
 return {set(v){before=now=gone=null;tab.show(v?.groups?.length>1);draw()}}
}

/** The middle of the volume of every component in the units of the mesh. rough: its surface is not closed, the middle of its box is taken. */
function solidMiddles200(mesh,model){
 const {vertices:P,indices:I}=mesh;let face=0,index=0,vertex=0
 return model.groups.map(([size])=>{
  const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity],from=index
  for(let i=vertex*3;i<(vertex+size)*3;i++){const j=i%3;if(P[i]<lo[j])lo[j]=P[i];if(P[i]>hi[j])hi[j]=P[i]}
  vertex+=size
  for(let left=size;left>0;face++){left-=model.faces[face][1];index+=model.faces[face][2]}
  const c=lo.map((v,j)=>(v+hi[j])/2),sum=[0,0,0],lean=[0,0,0];let all=0,area=0
  for(let k=from;k<index;k+=3){
   const [a,b,d]=[0,1,2].map(v=>[0,1,2].map(j=>P[I[k+v]*3+j]-c[j])),v=a[0]*(b[1]*d[2]-b[2]*d[1])+a[1]*(b[2]*d[0]-b[0]*d[2])+a[2]*(b[0]*d[1]-b[1]*d[0])
   all+=v;for(let j=0;j<3;j++)sum[j]+=v*(a[j]+b[j]+d[j])/4
   // The faces of a closed surface pull to all sides alike.
   const e=b.map((x,j)=>x-a[j]),f=d.map((x,j)=>x-a[j]),n=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]];area+=Math.hypot(...n);n.forEach((x,j)=>{lean[j]+=x})
  }
  const at=sum.map((v,j)=>c[j]+v/all),box=(hi[0]-lo[0])*(hi[1]-lo[1])*(hi[2]-lo[2])
  return Math.hypot(...lean)<=area*.01&&Math.abs(all)/6>box*1e-4&&at.every((v,j)=>v>=lo[j]&&v<=hi[j])?{at}:{at:c,rough:true}
 })
}
/** The common centre: masses — of the components of list, no number: unknown. {mass, at, none: how many have no mass, rough}. */
function solidMass200(middles,masses,list){
 let mass=0,none=0,rough=0;const at=[0,0,0]
 for(const i of list){
  const m=masses[i];if(!(m>0)){none++;continue}
  mass+=m;rough+=+!!middles[i].rough;middles[i].at.forEach((v,j)=>{at[j]+=v*m})
 }
 return {mass,at:mass?at.map(v=>v/mass):null,none,rough}
}
/** view: {view: the picture, groups(), row(), chosen(): the numbers of the chosen, start(): puts together, missing()} of the preview. */
function solidMassTab200(host,tabs,view){
 const panel=document.createElement('section'),stage=host.querySelector('.stage200'),sign=document.createElement('i');panel.className='clash200 mass200'
 sign.className='massSign200';sign.hidden=true;sign.title='Центр масс';sign.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 9 9h-9zM12 21a9 9 0 0 1-9-9h9z"/></svg>';stage.append(sign)
 panel.innerHTML='<output></output><dl></dl><small></small>'
 const tab=tabs.add('Масса','Масса и центр масс выделенных деталей или всей сборки',panel,on=>{if(on)view.start();paint()})
 const out=panel.querySelector('output'),rows=panel.querySelector('dl'),note=panel.querySelector('small');let model=null,middles=null,at=null
 function place(){
  sign.hidden=!tab.on||!at;if(sign.hidden)return
  const p=view.view.spot(at,stage.clientWidth,stage.clientHeight);sign.style.left=p.x+'px';sign.style.top=p.y+'px'
 }
 function paint(){
  at=null
  if(tab.on&&model&&view.view.mesh()){
   middles??=solidMiddles200(view.view.mesh(),model)
   const all=model.groups.map((g,i)=>i),chosen=view.chosen(),list=chosen.length?chosen:all,whole=list.length===all.length
   const got=solidMass200(middles,model.groups.map(([,path])=>data[path.at(-1)]?.mass),list),num=n=>n.toLocaleString('ru',{minimumFractionDigits:2,maximumFractionDigits:2}),line=(a,b)=>'<dt>'+a+'</dt><dd>'+b+'</dd>'
   at=got.at
   const own=view.row()?.mass,far=whole&&got.mass&&own>0&&Math.abs(own-got.mass)>Math.max(.1,own*.005)
   out.textContent=whole?'Вся сборка, деталей: '+all.length:list.length===1?plainName200(data[model.groups[list[0]][1].at(-1)]):'Выбрано деталей: '+list.length
   rows.innerHTML=line('Масса',got.mass?massText200(got.mass)+' г':'—')+(far?line('В модели сборки',massText200(own)+' г'):'')+(at?['X','Y','Z'].map((n,j)=>line('Центр '+n,num(at[j]*model.mmPerUnit+model.origin[j])+' мм')).join(''):'')
   note.textContent=[got.none&&'Без массы: '+got.none+', в расчёт не вошли',whole&&view.missing()&&'Нет на картинке: '+view.missing()+', в расчёт не вошли',got.rough&&'У деталей с незамкнутой поверхностью взята середина габарита: '+got.rough,'Координаты от начала координат этой сборки. Деталь считается однородной'+(whole?'. Чтобы посчитать часть, выберите детали на модели с Ctrl':'')].filter(Boolean).join('. ')
  }
  place()
 }
 view.view.framed(place)
 return {paint,set(v){model=v?.groups?.length>1?v:null;middles=null;tab.show(!!model);paint()}}
}
