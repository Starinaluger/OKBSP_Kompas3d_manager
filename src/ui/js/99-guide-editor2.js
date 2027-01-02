// Filmstrip under the live model. Use one small, separate WebGL canvas so rendering
// frames never seeks the live view, changes its selection or moves the user's camera.
function guideFilm2(host,view,select,move){
 const bar=document.createElement('section')
 bar.className='film2';bar.hidden=true
 bar.innerHTML='<button type="button" data-fold title="Свернуть или развернуть ленту" aria-label="Лента шагов" aria-expanded="true">⌄</button><div role="group" aria-label="Кадры сборки"></div>'
 host.firstChild.append(bar)
 const row=bar.querySelector('div'),fold=bar.firstChild
 fold.onclick=()=>{
  row.hidden=!row.hidden;fold.textContent=row.hidden?'Кадры  ⌃':'⌄'
  fold.setAttribute('aria-expanded',!row.hidden)
  row.querySelector('[aria-current=true]')?.scrollIntoView({block:'nearest',inline:'nearest'})
 }
 row.onwheel=e=>{
  if(e.deltaY&&!e.shiftKey&&row.scrollWidth>row.clientWidth){e.preventDefault();row.scrollLeft+=e.deltaY}
 }
 let renderer,source,queue=new Set(),job=0,frames=[],drag=-1,selected=-1
 const canvas=document.createElement('canvas');canvas.width=224;canvas.height=136
 function release(){
  cancelAnimationFrame(job);job=0;queue.clear();watch.disconnect()
  if(source)scratch.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext()
  source=renderer=null
 }
 // Recreate the scratch canvas on a new model. A deliberately lost context cannot be reused.
 let scratch=canvas
 function render(i){
  const mesh=view.mesh()
  if(!mesh)return
  if(source!==mesh){
   scratch=canvas.cloneNode()
   const gl=scratch.getContext('webgl2',{antialias:true,stencil:true})
   if(!gl)return
   source=mesh
   renderer=guideScene2(gl,mesh.vertices,mesh.normals,mesh.indices,mesh.indices.BYTES_PER_ELEMENT,view.stage.groups.map(g=>g.n))
  }
  const f=frames[i]
  renderer(frames,i,guideFrame2(f.camera),guidePlane2(f.cut),0,scratch.width,scratch.height)
  const c=row.children[i].querySelector('canvas')
  c.getContext('2d').drawImage(scratch,0,0)
  c.dataset.done='1'
 }
 function run(){
  job=0
  if(!queue.size||bar.hidden||row.hidden)return
  if(!view.stepMoving){
   const i=queue.values().next().value;queue.delete(i)
   try{render(i)}catch(e){console.warn('Кадр сборки',e.message)}
  }
  if(queue.size)job=requestAnimationFrame(run)
 }
 const watch=new IntersectionObserver(entries=>{
  for(const e of entries){
   const i=+e.target.dataset.frame
   if(row.children[i]!==e.target)continue
   if(!e.isIntersecting)queue.delete(i)
   else if(!e.target.querySelector('canvas').dataset.done)queue.add(i)
  }
  if(!job&&queue.size)job=requestAnimationFrame(run)
 },{root:row,rootMargin:'0px 120px'})
 const card=e=>e.target.closest('[data-frame]')
 row.onclick=e=>{const b=card(e);if(b)select(+b.dataset.frame)}
 function clear(){row.querySelectorAll('.before2,.after2').forEach(b=>b.classList.remove('before2','after2'))}
 row.ondragstart=e=>{
  const b=card(e);if(!b)return
  drag=+b.dataset.frame;e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',b.title)
 }
 row.ondragover=e=>{
  if(drag<0)return
  e.preventDefault();clear()
  const b=card(e),r=row.getBoundingClientRect()
  if(e.clientX<r.left+30)row.scrollLeft-=14
  if(e.clientX>r.right-30)row.scrollLeft+=14
  if(b)b.classList.add(e.clientX<b.getBoundingClientRect().left+b.offsetWidth/2?'before2':'after2')
 }
 row.ondrop=e=>{
  if(drag<0)return
  e.preventDefault();const b=card(e),at=b?+b.dataset.frame+Number(b.classList.contains('after2')):frames.length,from=drag
  clear();drag=-1;move(from,at-(at>from?1:0))
 }
 row.ondragend=()=>{clear();drag=-1}
 function show(next,i){
  bar.hidden=!next.length;host.classList.toggle('hasFilm2',!!next.length)
  let dirty=false
  for(const [k,f] of next.entries()){
   let b=row.children[k]
   if(!b){
    b=document.createElement('button');b.type='button';b.dataset.frame=k;b.draggable=true
    b.innerHTML='<canvas width="224" height="136"></canvas><i></i><small></small><span></span>'
    row.append(b)
   }
   const c=b.firstChild
   dirty=dirty||frames[k]?.key!==f.key
   const sig=JSON.stringify([f.camera,f.cut,f.pins])
   if(dirty||frames[k]?.sig!==sig){
    watch.unobserve(b);c.getContext('2d').clearRect(0,0,c.width,c.height)
    delete c.dataset.done;watch.observe(b)
   }
   b.toggleAttribute('data-own-view',!!f.ownView);f.sig=sig;b.title=(k+1)+'. '+f.title+' · Перетащите для перестановки'
   b.children[1].textContent=k+1;b.children[2].textContent=(f.route?'↝  ':'')+f.seconds+' с'
   b.lastChild.textContent=f.title;b.setAttribute('aria-current',k===i)
  }
  while(row.children.length>next.length){watch.unobserve(row.lastChild);queue.delete(row.children.length-1);row.lastChild.remove()}
  frames=next
  if(i!==selected&&!row.hidden)row.children[i]?.scrollIntoView({block:'nearest',inline:'nearest'})
  selected=i
 }
 return {show,close(){
  bar.hidden=true;host.classList.remove('hasFilm2');release();row.replaceChildren();frames=[];selected=-1
 }}
}

// Store offsets in millimetres relative to the installed position, never as screen pixels.
function guideRouteEditor2(stage,controls,view,{get,save,unit,preview,finish,replay}){
 const box=document.createElement('details')
 box.className='wayEdit2'
 box.innerHTML='<summary>Траектория установки</summary><small>Смещения от места установки, мм. Перетащите точку на модели или задайте X, Y, Z. Конец всегда в нуле.</small><div></div><nav><button data-point>+ Точка</button><button data-route-play>Пуск</button><button data-default>Авто</button></nav>'
 controls.querySelector('.cameraScope2').after(box)
 const rows=box.querySelector('div'),add=box.querySelector('[data-point]'),svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
 svg.classList.add('wayLine2');stage.append(svg)
 let item=null,index=0,points=[],center,drag=null,scene=null
 const round=x=>+x.toFixed(2)
 const limit=()=>Math.floor(unit()*150000*100)/100
 const clamp=x=>round(Math.max(-limit(),Math.min(limit(),x)))
 function paint(){
  if(!box.open||!item||!points.length||!scene.now){if(svg.childNodes.length)svg.replaceChildren();return}
  const scale=scene.now.scale,w=stage.clientWidth,h=stage.clientHeight
  const spots=points.concat([[0,0,0]]).map(p=>view.spot(center.map((x,j)=>(x+p[j]/unit())*scale),w,h))
  svg.innerHTML='<polyline points="'+spots.map(p=>p.x+','+p.y).join(' ')+'"/>'+spots.map(({x,y},i)=>
   '<g transform="translate('+x+' '+y+')" '+(i===points.length?'class="end"':'data-knot="'+i+'"')+'><circle r="'+(i===index?12:10)+'"/><text y="4">'+(i===points.length?'✓':i+1)+'</text></g>').join('')
 }
 function choose(i){
  index=i
  for(const b of rows.querySelectorAll("[data-at]"))b.classList.toggle('chosen',+b.dataset.at===i)
  preview(points[i]?.map(x=>x/unit())||[0,0,0])
 }
 function commit(){
  save(item,points.length?points.map(p=>p.slice()):null)
  rebuild();choose(Math.max(0,Math.min(index,points.length-1)))
 }
 function rebuild(){
  rows.replaceChildren()
  if(points.length){
   const labels=document.createElement('section');labels.className='axisTitles2'
   labels.innerHTML='<span></span><span>X</span><span>Y</span><span>Z</span><span></span>'
   rows.append(labels)
  }
  points.forEach((p,i)=>{
   const r=document.createElement('section');r.dataset.at=i
   const b=document.createElement('button');b.textContent=i+1;b.title=i?'Промежуточная точка':'Начало';b.onclick=()=>choose(i);r.append(b)
   p.forEach((x,j)=>{
    const input=document.createElement('input');input.type='number';input.step='0.1';input.value=x
    input.title='XYZ'[j]+' · мм';input.setAttribute('aria-label','Точка '+(i+1)+' · '+input.title)
    input.onfocus=()=>choose(i)
    input.onchange=()=>{
     if(!Number.isFinite(input.valueAsNumber)){input.value=p[j];return}
     p[j]=clamp(input.valueAsNumber);input.value=p[j];save(item,points.map(a=>a.slice()));choose(i)
    }
    r.append(input)
   })
   const del=document.createElement('button');del.textContent='×';del.title='Удалить точку'
   del.onclick=()=>{points.splice(i,1);commit()};r.append(del);rows.append(r)
  })
  box.querySelector('summary').textContent='Траектория · '+(points.length?'точек '+points.length:'авто')
  add.disabled=points.length>=24
  box.querySelector('[data-default]').disabled=!points.length
 }
 svg.onpointerdown=e=>{
  const knot=e.target.closest('[data-knot]');if(!knot||e.button!==0)return
  e.stopPropagation();e.preventDefault();choose(+knot.dataset.knot)
  const {pose,eye}=view.camera()
  drag={x:e.clientX,y:e.clientY,start:points[index].slice(),pose,k:60000*eye[2]*unit()/Math.min(stage.clientWidth,stage.clientHeight)/view.stage.now.scale}
  svg.setPointerCapture(e.pointerId)
 }
 svg.onpointermove=e=>{
  if(!drag)return
  e.stopPropagation()
  const {start,pose,k,x,y}=drag
  points[index]=start.map((v,j)=>clamp(v+k*((e.clientX-x)*pose[3*j]+(y-e.clientY)*pose[3*j+1])))
  rows.querySelector('[data-at="'+index+'"]').querySelectorAll('input').forEach((el,j)=>el.value=points[index][j])
  choose(index)
 }
 svg.onpointerup=()=>{if(drag){drag=null;commit()}}
 svg.onlostpointercapture=()=>{if(drag){points[index]=drag.start;drag=null;rebuild();choose(index)}}
 svg.onclick=e=>e.stopPropagation()
 add.onclick=()=>{
  const p=points.at(-1)
  points.push(p?p.map(x=>round(x/2)):[0,0,Math.min(20,round(15000*unit()))])
  index=points.length-1;commit()
 }
 box.querySelector('[data-default]').onclick=()=>{points=[];commit()}
 box.querySelector('[data-route-play]').onclick=replay
 box.ontoggle=()=>{if(!item)return;if(box.open&&points.length)choose(index);else if(!box.open)finish();paint()}
 view.framed(paint)
 return t=>{
  drag=null;item=t?.parts.length?t:null;box.hidden=!item;svg.replaceChildren()
  if(!item)return
  index=0;points=(get(item).route||[]).map(p=>p.slice())
  scene=view.stage;center=scene.box(item.parts[0]).c
  rebuild()
 }
}
