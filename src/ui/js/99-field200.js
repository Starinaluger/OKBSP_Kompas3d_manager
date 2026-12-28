// «Поле чертежей»: every drawing of the project on one large field, as in AutoCAD, in groups by assemblies (a trial of 2026-12-25).
// It is a layer over the sheets of «Просмотр» (42-strip190.js), its own in each of the two: the tick in the menu «Вид», or the wheel turned
// past the smallest sheets. The strip below goes on living, so the row, the bars and the edits are those of the sheet chosen here.
// The sheets stand in millimetres of paper: an A1 is as much larger than an A4 as on a table. s.field200 is the open field:
// {el,world,tiles,w,h,k,x,y,sign}; one millimetre is k points, x and y are the place of its corner. s.fieldAt200 keeps the place of a closed one.
// Far off a sheet has its light picture (740 points), near by the sharp one, asked only for what is seen.
const FIELD_GAP200={sheet:6,doc:34,row:34,pad:40,head:74,group:70}
const paperMm200={0:[841,1189],1:[594,841],2:[420,594],3:[297,420],4:[210,297],5:[148,210]}
// [width, height]: А4 stands, the others lie; «А4х3» is three of them side by side.
function sheetMm200(format){
 const m=/^[АA](\d)(?:[xх×*](\d+))?/i.exec(format||''),[short,long]=paperMm200[m?.[1]]||paperMm200[4]
 return m?.[2]?[short*+m[2],long]:!m||+m[1]>3?[short,long]:[long,short]
}
// All the sheets whatever the strip is narrowed to; its own search and the filter «СБ» work here too.
function fieldPages200(s){
 const one=look.stripOne200,specs=look.showSpecs42,all=s.all200,force=s.force200
 try{
  delete look.stripOne200;look.showSpecs42=true;s.all200=true;s.force200=null
  return stripPages190(data[root.id]).filter(p=>!p.extra&&(p.pdf||!p.page))
 }finally{
  if(one)look.stripOne200=one
  if(specs===undefined)delete look.showSpecs42;else look.showSpecs42=specs
  s.all200=all;s.force200=force
 }
}
// Rows from the left to the right, a new one where the width ends.
function fieldShelves200(items,width,gapX,gapY){
 let x=0,y=0,high=0,w=0
 for(const it of items){
  if(x&&x+it.w>width){x=0;y+=high+gapY;high=0}
  it.x=x;it.y=y;x+=it.w+gapX;high=Math.max(high,it.h);w=Math.max(w,x-gapX)
 }
 return [w,y+high]
}
function fieldGroups200(pages){
 const g=FIELD_GAP200,groups=new Map()
 for(const p of pages){
  const a=p.r.a?p.r:data[p.r.parent]||data[root.id]
  if(!groups.has(a))groups.set(a,{a,docs:[],items:[]})
  const own=groups.get(a),formats=(snapshot.pdfFormats?.[p.key]||'').trim().split(/\s+/),[w,h]=sheetMm200(formats[p.page]||(p.pdf?'':p.r.format))
  let doc=own.docs.at(-1)
  if(!doc||doc.key!==p.key)own.docs.push(doc={key:p.key,w:-g.sheet,h:0,sheets:[]})
  doc.sheets.push({p,dx:doc.w+g.sheet,w,h});doc.w+=g.sheet+w;doc.h=Math.max(doc.h,h)
 }
 return [...groups.values()]
}
// long: how many times a group is wider than it is high.
function fieldGroupSize200(x,long){
 const g=FIELD_GAP200,area=x.docs.reduce((n,d)=>n+(d.w+g.doc)*(d.h+g.row),0)
 const [w,h]=fieldShelves200(x.docs,Math.max(Math.sqrt(area*long),...x.docs.map(d=>d.w)),g.doc,g.row)
 x.w=w+2*g.pad;x.h=h+g.head+g.row+g.pad
}
// The shape of the groups and the width of the field that show it largest in this view. The order is that of the tree.
function fieldPlace200(groups,vw,vh){
 const g=FIELD_GAP200.group
 let best=null
 const place=(long,width)=>{for(const x of groups)fieldGroupSize200(x,long);return fieldShelves200(groups,width,g,g)}
 for(const long of [1,1.4,2,2.8,4,6,9]){
  for(const x of groups)fieldGroupSize200(x,long)
  const least=Math.max(...groups.map(x=>x.w)),sum=groups.reduce((n,x)=>n+x.w+g,0)
  for(let n=0;n<=24;n++){
   const width=least+(sum-least)*n/24,[w,h]=fieldShelves200(groups,width,g,g),k=Math.min(vw/w,vh/h)
   if(!best||k>best.k*1.01)best={k,width,long}
  }
 }
 return place(best.long,best.width)
}
function fieldBuild200(s){
 const f=s.field200,pages=fieldPages200(s),sign=snapshot.stamp+'|'+pages.map(p=>p.key+'#'+p.page).join('|')
 if(sign===f.sign)return
 const first=!f.sign
 f.sign=sign;f.project=snapshot.project;f.tiles=[]
 const g=FIELD_GAP200,groups=fieldGroups200(pages),drawn=drawings88(),view=f.view
 const [w,h]=groups.length?fieldPlace200(groups,view.clientWidth||900,view.clientHeight||600):[1,1]
 const bad=new Map(),text=r=>{if(!bad.has(r))bad.set(r,remarkText200(r,drawn));return bad.get(r)},box=(x,y,w,h)=>'left:'+x+'px;top:'+y+'px;width:'+w+'px;height:'+h+'px'
 f.w=w;f.h=h
 f.world.innerHTML=groups.map(x=>'<section class="fieldGroup200" style="'+box(x.x,x.y,x.w,x.h)+'"><h3 title="'+esc(fieldName200(x.a))+'">'+esc(fieldName200(x.a))+'</h3>'+
  x.docs.map(d=>d.sheets.map(t=>{
   const i=f.tiles.push({p:t.p,dimKey:dimKey200(t.p),w:t.w,h:t.h,x:x.x+g.pad+d.x+t.dx,y:x.y+g.head+g.row+d.y,bad:text(t.p.r)})-1,name=fieldTitle200(t.p)
   return '<button type="button" class="fieldSheet200'+(f.tiles[i].bad?' bad200':'')+'" data-field-sheet200="'+i+'" style="'+box(g.pad+d.x+t.dx,g.head+g.row+d.y,t.w,t.h)+'" aria-label="'+esc(name)+'">'+
    (t.p.page?'':'<span class="fieldCap200"><i>'+esc(fieldCode200(t.p.r))+(t.p.r.name?' · ':'')+'</i>'+esc((t.p.r.name||'')+(t.p.spec?' · Спецификация':''))+'</span>')+(t.p.pdf||t.p.spec?'':'<span class="fieldNone200">Нет PDF</span>')+'</button>'
  }).join('')).join('')+'</section>').join('')||'<p class="muted fieldEmpty200">'+(find200.text.strip||find200.chips.strip.size?'По поиску этой половины':'В проекте')+' нет чертежей</p>'
 for(const el of f.world.querySelectorAll('.fieldSheet200'))f.tiles[+el.dataset.fieldSheet200].el=el
 const marked=new Set(f.tiles.filter(t=>t.bad).map(t=>t.p.r)).size
 f.el.querySelector('.fieldSum200').textContent='Листов '+f.tiles.length+' · сборок '+groups.length
 const legend=f.el.querySelector('.fieldBad200');legend.hidden=!marked;legend.lastChild.textContent='С замечаниями · '+marked
 for(const t of f.tiles)if(t.p.pdf||t.p.spec)fieldPicture200(f,t,'')
 fieldMark200(s,data[anchor])
 if(first&&s.fieldAt200?.w===w&&s.fieldAt200.h===h)Object.assign(f,{k:s.fieldAt200.k,x:s.fieldAt200.x,y:s.fieldAt200.y}),fieldDraw200(f)
 else fieldFit200(s)
}
const fieldCode200=r=>code190(r,decimal200(strip190.n===2?'strip2':'strip'))||''
const fieldName200=r=>[fieldCode200(r),r.name].filter(Boolean).join(' · ')
const fieldTitle200=p=>fieldName200(p.r)+(p.spec?' · Спецификация':'')+(p.count>1?' · листов '+p.count:'')
// size: '' the light picture, 'hq' and 'big' the sharp ones. The former picture stays until the next one is ready.
function fieldPicture200(f,t,size){
 t.want=size
 const have=t.pics??={},show=src=>{
  if(!src||t.want!==size||!t.el.isConnected)return
  have[size]=src
  const img=t.img??=Object.assign(new Image(),{alt:'',draggable:false})
  img.src=src
  img.decode().catch(()=>{}).then(()=>{
   if(img.isConnected||!img.naturalWidth)return
   t.el.prepend(img)
   // The real shape of the sheet: it stays in the middle of the place kept for it.
   const k=Math.min(t.w/img.naturalWidth,t.h/img.naturalHeight),w=img.naturalWidth*k,h=img.naturalHeight*k
   t.el.style.width=w+'px';t.el.style.height=h+'px'
   t.el.style.marginLeft=(t.w-w)/2+'px';t.el.style.marginTop=(t.h-h)/2+'px'
  })
 }
 if(have[size])return show(have[size])
 const q=(size?'&hq=1':'')+(size==='big'?'&big=1':'')+(t.p.page?'&page='+t.p.page:'')
 embedded36(previewUrl37(t.p.key)+q,()=>t.want===size&&t.el.isConnected,show)
}
function fieldSeen200(f,t,more=0,w=f.view.clientWidth,h=f.view.clientHeight){
 const x=f.x+t.x*f.k,y=f.y+t.y*f.k
 return x+t.w*f.k>-more&&y+t.h*f.k>-more&&x<w+more&&y<h+more
}
// Sharp pictures for the sheets that are seen large; those that went out of sight give theirs back.
// The overview has its own sheets, outside strip190.scroll. Read visible CDWs once,
// in sequence, sharing the preview cache. Never project fresh geometry onto an old PDF.
function fieldDims200(f){
 clearTimeout(f.dimTimer)
 const enabled=dimsOn200(),hint=f.el.querySelector('.fieldDims200')
 const files=new Map(),marked=new Set(),w=f.view.clientWidth,h=f.view.clientHeight
 let loose=0,missing=0,failed=0
 for(const t of f.tiles){
  const key=enabled&&t.dimKey
  const got=key&&dimsGot200(key)
  const free=key?dimFree200(key,got).filter(x=>x.page===t.p.page):[]
  const stale=got?.oldPdf&&t.p.pdf
  const sign=free.map(x=>x.sign).join('|')
  if(t.dimData!==got||t.dimSign!==sign){
   t.dimData=got;t.dimSign=sign
   t.el.querySelector('.dims200')?.remove()
   if(free.length&&t.p.pdf&&!stale)dimOverlay200(t.el,t.p,key,got,true)
   t.el.classList.toggle('bad200',!!t.bad||!!free.length)
   t.dimTip=free.length?'Отвязаны размеры · '+free.length+(stale?' · PDF старше чертежа':''):got?.error?'Размеры не проверены · '+got.error:''
   t.el.title=[t.bad,t.dimTip].filter(Boolean).join('\n')
  }
  if(t.bad||free.length)marked.add(t.p.r)
  loose+=free.length
  if(key&&!files.has(key)&&fieldSeen200(f,t,0,w,h))files.set(key,t)
 }
 const legend=f.el.querySelector('.fieldBad200')
 legend.hidden=!marked.size;legend.lastChild.textContent='С замечаниями · '+marked.size
 let next
 for(const [key,t] of files){
  const got=dimsGot200(key)
  if(!got){missing++;next??=t}
  else if(got.error||got.missed)failed++
 }
 hint.hidden=!enabled||!files.size&&!loose
 hint.textContent=[loose||(!missing&&!failed)?'Отвязаны · '+loose:'',missing?'Проверяю · '+missing:'',failed?'Не проверено полностью · '+failed:''].filter(Boolean).join('  ')
 hint.classList.toggle('bad',loose>0)
 if(!next||f.dimRunning||!f.el.isConnected||f.project!==snapshot.project)return
 const stamp=snapshot.stamp,sign=f.sign,key=next.dimKey
 f.dimTimer=setTimeout(async()=>{
  const live=()=>f.el.isConnected&&f.project===snapshot.project&&stamp===snapshot.stamp&&f.sign===sign&&dimsOn200()
  if(!live()||!f.view.offsetWidth||!remarksHere200())return
  if(dims200.busy||document.body.classList.contains('busy')){
   f.dimTimer=setTimeout(()=>fieldDims200(f),450);return
  }
  if(dimsGot200(key)||!fieldSeen200(f,next))return fieldDims200(f)
  f.dimRunning=true;dims200.busy=key
  const turn=dims200.turn.get(key)
  let result
  try{result=await request('/dims200',{key,pdf:next.p.pdf?next.p.key:'',quiet:true})}
  catch(e){result={error:e.message}}
  finally{dims200.busy='';f.dimRunning=false}
  if(!live()||dims200.turn.get(key)!==turn){if(f.el.isConnected)fieldDims200(f);return}
  dimsGot200(key);dims200.got.set(key,result);scheduleCount181()
  fieldDims200(f)
  if(drawShown200())$('dwBody').dimsChanged200?.(key)
  for(const x of Object.values(strips200))if(x.box&&!x.box.hidden&&x.field200!==f)inStrip200(x.n,dimsPaint200)
 },f.dimStarted?50:360)
 f.dimStarted=true
}
function fieldSharp200(f){
 fieldDims200(f)
 const dpr=devicePixelRatio||1
 for(const t of f.tiles){
  if(!t.p.pdf)continue
  const px=Math.max(t.w,t.h)*f.k*dpr,size=!fieldSeen200(f,t)||px<=800?'':px>2900?'big':'hq'
  if(size!==t.want)fieldPicture200(f,t,size)
  if(!size&&t.pics){delete t.pics.hq;delete t.pics.big}
 }
}
function fieldDraw200(f){
 // The field does not leave the view: at least a part of it stays in sight.
 const vw=f.view.clientWidth,vh=f.view.clientHeight,keep=80
 f.x=Math.min(vw-keep,Math.max(keep-f.w*f.k,f.x));f.y=Math.min(vh-keep,Math.max(keep-f.h*f.k,f.y))
 f.world.style.transform='translate('+f.x+'px,'+f.y+'px) scale('+f.k+')'
 if(f.drawn!==f.k){
  f.drawn=f.k
  f.world.style.setProperty('--inv',1/f.k)
  f.world.classList.toggle('near200',f.k>=.42)
  for(const t of f.tiles){const wide=t.w*f.k>=84;if(wide!==t.wide)t.el.classList.toggle('wide200',t.wide=wide)}
 }
 clearTimeout(f.rest);f.rest=setTimeout(()=>{if(f.el.isConnected)fieldSharp200(f)},140)
}
const fieldLeast200=f=>Math.min((f.view.clientWidth-24)/f.w,(f.view.clientHeight-24)/f.h)
function fieldFit200(s){
 const f=s.field200
 if(!f.view.clientWidth)return
 f.k=Math.min(2,fieldLeast200(f));f.x=(f.view.clientWidth-f.w*f.k)/2;f.y=(f.view.clientHeight-f.h*f.k)/2
 fieldDraw200(f)
}
// The point under the mouse stays under it, without a mouse the middle of the view.
function fieldZoom200(s,factor,e){
 const f=s.field200,b=f.view.getBoundingClientRect(),x=e?e.clientX-b.left:b.width/2,y=e?e.clientY-b.top:b.height/2,least=fieldLeast200(f)
 const k=Math.max(Math.min(f.k,least),Math.min(12,f.k*factor))
 if(factor<1&&k<=least*1.02)return fieldFit200(s)
 f.x=x-(x-f.x)*k/f.k;f.y=y-(y-f.y)*k/f.k;f.k=k
 fieldDraw200(f)
}
// The sheets of a row have the frame; when none of them is seen the field moves to the first one.
function fieldMark200(s,row,page,move=false){
 const f=s.field200,own=f.tiles.filter(t=>t.p.r===row)
 for(const t of f.tiles)t.el.classList.toggle('now200',t.p.r===row&&(!page||t.p.key===page.key))
 if(!move||!own.length||own.some(t=>fieldSeen200(f,t,-20)))return
 const t=own[0]
 f.x=f.view.clientWidth/2-(t.x+t.w/2)*f.k;f.y=f.view.clientHeight/2-(t.y+t.h/2)*f.k
 fieldDraw200(f)
}
function fieldPick200(s,t){
 s.mine200=true
 try{
  const p=t.p,at=()=>s.pages.findIndex(x=>x.key===p.key&&x.page===p.page)
  stripTree190(p)
  if(at()<0){s.one=p.r.uid;s.force200={uid:p.r.uid,key:p.key,model:false};stripBuild190(stripRoot190(p.r))}
  if(at()>=0&&at()!==s.current)stripGo190(at())
  fieldMark200(s,p.r,p)
 }finally{s.mine200=false}
}
function fieldOpen200(s){
 if(s.field200||!s.box||!root)return
 // The sheets below take their place: a model shown instead of them goes away while the field is open.
 const el=document.createElement('div')
 el.className='field200'
 el.innerHTML='<div class="fieldHead200"><b>Поле чертежей</b><span class="muted fieldSum200"></span><span class="fieldBad200" hidden><i></i><span></span></span><span class="fieldDims200" hidden></span><span class="muted fieldSay200"></span>'+
  '<button type="button" data-field200="fit">Всё поле</button><button type="button" data-field200="close">К листам</button></div><div class="fieldView200"><div class="fieldWorld200"></div></div>'
 s.scroll.after(el)
 const f=s.field200={el,view:el.querySelector('.fieldView200'),world:el.querySelector('.fieldWorld200'),tiles:[],sign:'',k:1,x:0,y:0,w:1,h:1}
 s.box.querySelector('[data-look200=field]').setAttribute('aria-pressed','true')
 if(s.model)stripView200(data[anchor]||data[root.id])
 const place=()=>{
  Object.assign(el.style,{left:s.scroll.offsetLeft+'px',top:s.scroll.offsetTop+'px',width:s.scroll.offsetWidth+'px',height:s.scroll.offsetHeight+'px'})
  el.querySelector('.fieldHead200').style.flexDirection=getComputedStyle(s.box.querySelector('.sbBar180')).flexDirection
 }
 place()
 f.size=new ResizeObserver(()=>{
  if(!s.scroll.offsetWidth)return
  const whole=Math.abs(f.k-Math.min(2,f.least||0))<1e-6
  place()
  if(!f.sign||f.view.clientWidth<=0)return
  whole?inStrip200(s.n,()=>fieldFit200(s)):fieldDraw200(f)
  f.least=fieldLeast200(f)
 })
 fieldMouse200(s,f)
 fieldBuild200(s)
 f.least=fieldLeast200(f)
 f.size.observe(s.scroll)
 fieldSay200(f)
}
function fieldClose200(s){
 const f=s.field200
 if(!f)return
 s.fieldAt200={k:f.k,x:f.x,y:f.y,w:f.w,h:f.h}
 s.field200=null
 f.size.disconnect();clearTimeout(f.dimTimer);clearTimeout(f.rest);f.el.remove()
 s.box.querySelector('[data-look200=field]').setAttribute('aria-pressed','false')
 if(s.zoom!==1)stripZoom190(1/s.zoom)
 if(s.current>=0)stripGo190(s.current)
 const r=data[anchor]
 if(r)stripView200(r)
}
// The line says how to move here; over a sheet it says which one it is.
function fieldSay200(f,t){
 const say=f.el.querySelector('.fieldSay200')
 text130(say,t?[fieldTitle200(t.p),t.bad,t.dimTip].filter(Boolean).join(' · '):'Колесо — масштаб · тащить — двигать · двойной щелчок — открыть лист')
 say.title=t?.el.title||''
}
function fieldMouse200(s,f){
 const tile=e=>f.tiles[e.target.closest?.('[data-field-sheet200]')?.dataset.fieldSheet200],view=f.view
 let drag=null,moved=false
 view.addEventListener('wheel',e=>{
  e.preventDefault();e.stopPropagation()
  const d=e.deltaY||e.deltaX
  if(d)fieldZoom200(s,Math.exp(-Math.sign(d)*Math.min(100,Math.abs(d)*(e.deltaMode===1?33:1))*.0016),e)
 },{passive:false})
 view.addEventListener('pointerdown',e=>{
  if(e.button>1)return
  e.preventDefault();moved=false
  drag={x:e.clientX-f.x,y:e.clientY-f.y,ax:e.clientX,ay:e.clientY,id:e.pointerId}
 })
 view.addEventListener('mousedown',e=>{if(e.button===1){e.preventDefault();e.stopPropagation()}})
 view.addEventListener('pointermove',e=>{
  if(!drag)return
  if(!(e.buttons&5)){drag=null;return}
  if(!moved){
   if(Math.hypot(e.clientX-drag.ax,e.clientY-drag.ay)<=4)return
   moved=true;view.classList.add('drag200')
   if(e.isTrusted)view.setPointerCapture(drag.id)
  }
  f.x=e.clientX-drag.x;f.y=e.clientY-drag.y
  fieldDraw200(f)
 })
 for(const type of ['pointerup','pointercancel','lostpointercapture'])view.addEventListener(type,()=>{drag=null;view.classList.remove('drag200')})
 view.addEventListener('click',e=>{
  e.stopPropagation()
  if(moved){moved=false;return}
  const t=tile(e)
  // The second click of two opens the sheet, the row is chosen already.
  if(t&&e.detail<2)fieldPick200(s,t)
 })
 view.addEventListener('dblclick',e=>{
  e.stopPropagation()
  const t=tile(e)
  if(!t)return
  fieldPick200(s,t);fieldClose200(s)
 })
 view.addEventListener('pointerover',e=>{if(!drag)fieldSay200(f,tile(e))})
 view.addEventListener('pointerleave',()=>fieldSay200(f))
 f.el.querySelector('.fieldHead200').addEventListener('click',e=>{
  const act=e.target.closest('[data-field200]')?.dataset.field200
  if(act==='fit')fieldFit200(s);else if(act==='close')fieldClose200(s)
 })
}
// Before the menu of the preview (14-preview.js), which opens that of the row chosen earlier. A sheet has the menu of its row.
window.addEventListener('contextmenu',e=>{
 const view=e.target.closest?.('.fieldView200')
 if(!view)return
 e.preventDefault();e.stopImmediatePropagation()
 const s=Object.values(strips200).find(s=>s.field200?.view===view),t=s?.field200.tiles[e.target.closest('[data-field-sheet200]')?.dataset.fieldSheet200]
 if(!t)return
 fieldPick200(s,t)
 // The table comes to the chosen row, and a scroll closes a menu: it opens after that.
 const {clientX,clientY}=e
 setTimeout(()=>{
  const row=$('rows').querySelector('tr[data-id="'+t.p.r.id+'"]')
  if(row&&s.field200)(row.querySelector('.document69,.indexText63')||row.cells[1]).dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true,clientX,clientY}))
 },80)
},true)
onSelect180((hook,row)=>{
 if(!row||window.apart200?.())return
 for(const s of Object.values(strips200))if(s.field200&&!s.mine200)fieldMark200(s,row,null,true)
})
