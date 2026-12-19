function mountSearch65(){
 const bar=$('toolbar'),shell=document.createElement('div'),label=$('query').closest('label')
 shell.id='tools65'
 bar.before(shell)
 shell.append(bar,label)
 label.classList.remove('modelTool59')
 const outsideInput=document.createElement('input')
 outsideInput.id='outQuery65'
 outsideInput.placeholder='Поиск по файлам'
 outsideInput.oninput=filterOutside65
 const clear=document.createElement('button')
 clear.type='button'
 clear.className='plain'
 clear.title='Очистить поиск'
 clear.textContent='×'
 const folderInput=document.createElement('input')
 folderInput.id='query111'
 folderInput.placeholder='Поиск в папке проекта'
 label.append($('dwQuery'),$('buySearch'),outsideInput,folderInput,clear)
 const inputs=[...label.querySelectorAll('input')]
 for(const input of inputs){
  input.type='search'
  input.classList.remove('edit','drawingTool59')
  input.setAttribute('aria-label',input.placeholder)
 }
 const active=()=>inputs.find(input=>input.getClientRects().length)
 label.onclick=e=>{if(!e.target.closest('button,input')){e.preventDefault();active()?.focus()}}
 clear.onclick=e=>{
  e.preventDefault()
  const input=active()
  if(!input)return
  input.value=''
  input.dispatchEvent(new Event('input',{bubbles:true}))
  input.focus()
 }
 document.addEventListener('keydown',e=>{
  if(!e.ctrlKey||e.altKey||e.shiftKey||e.code!=='KeyF'||e.defaultPrevented||document.querySelector('dialog[open]'))return
  const input=active()
  if(input){e.preventDefault();input.focus();input.select()}
 })
 syncSearch65()
}
function syncSearch65(){
 $('tools65')?.classList.toggle('center65',!!look.centerSearch65)
 $('modeBar55')?.reorder46?.()
}
function filterOutside65(){
 const q=norm($('outQuery65').value.trim())
 for(const row of $('candidates').rows){
  row.hidden=!!q&&!norm(row.textContent).includes(q)
  if(row.hidden){const box=row.querySelector('input');if(box)box.checked=false}
 }
 outCount()
}

function mountToolbars59(){
 const toolbar=$('toolbar')
 const drawingTools=$('dwGrouping').parentElement
 const house=(name,ids)=>{
  const box=document.createElement('div')
  box.className='toolbarGroup59'
  box.id=name
  toolbar.append(box)
  for(const id of ids)box.append($(id))
  return box
 }
 const search=$('query').closest('label')
 search.classList.add('modelTool59')
 const slots=house('filters59',['choose','specChoose','dwColumns','owner44','dwOwners','dwOwnerMenu'])
 slots.before(search)
 search.after($('dwQuery'))
 $('dwQuery').classList.add('drawingTool59')
 house('rowsTool59',['fold','dwFoldAll','fill','dwFill33','clear','dwClear'])
 const commands=$('dwCloseDocs').parentElement
 commands.id='drawingWrite59'
 commands.classList.add('toolbarGroup59','drawingTool59')
 drawingTools.classList.add('toolbarGroup59','drawingTool59')
 drawingTools.querySelector('.grow')?.remove()
 toolbar.append(drawingTools,commands)
 for(const id of ['dwColumns','dwOwners','dwFoldAll','dwFill33','dwClear'])$(id).classList.add('drawingTool59')
 for(const id of ['fold','fill','clear','owner44','choose','specChoose'])$(id).classList.add('modelTool59')
 for(const id of ['batch','open','allRows43','paintModels','dwTTBatch','dwBatch'])$(id).classList.add('retired59')
}
function syncToolbars55(){
 const button=$('preview55')
 if(!button)return
 button.setAttribute('aria-pressed',String(!!look.dock36))
}
islands46()
mountToolbars59()
mountSearch65()
mountBars72()
syncToolbars55()
function mountBars72(){
 const main=$('workspace').querySelector('main'),heading=main.querySelector('.projectHeading59')
 const bars=[$('modeBar55'),document.createElement('div'),$('toolbar')]
 heading.before(bars[1])
 for(let i=0;i<3;i++){
  const extra=document.createElement('div')
  extra.className='extra73'
  ;(i===2?$('tools65'):bars[i]).after(extra)
  bars.push(extra)
 }
 $('tree').innerHTML=icon('tree')+'Структура'
 $('tree').title='Структура проекта'
 const label=$('query').closest('label')
 label.id='search73'
 label.querySelector('span').title='Перетащите поиск за значок лупы'
 
 const drawing='dwGrouping dwReplace49 dwOnly dwEditedOnly dwCloseDocs dwRead dwFill dwSave dwRevert72 dwFill33 dwOwners dwFoldAll dwClear'.split(' ')
 const modes='folder111 tree flat layers98 otherTab specTab drawingTab fast pki other33 preview55 search73'.split(' ')
 const exports=['quick42','water42','formats42','print112']
 const initialGroups=[
  ['folder111','tree','flat'],['specTab','drawingTab','fast','pki','otherTab','other33'],exports,['preview55']
 ]
 const presets=()=>[
  initialGroups.map(ids=>({ids:[...ids]})),
  [['read','update'],['nameCheck','excel','repair45'],['dwGrouping','dwReplace49'],['dwOnly','dwEditedOnly'],['reset','historyBtn','undo','review'],['dwRevert72','dwFill33'],['dwCloseDocs','dwRead','dwFill','dwSave']].map((ids,i)=>({ids,...(i>=4?{x:1}:{})})),
  [['owner44','dwOwners'],['fold','dwFoldAll','layers98','clear','dwClear'],['status','fill','more'],['search73']].map(ids=>({ids})),[],[],[]
 ]
 $('otherTab').insertAdjacentHTML('afterbegin',icon('other'))
 for(const [id,title] of [['dwReplace49','Заменить'],['dwRevert72','Вернуть всё'],['layers98','Слои'],['print112','Печать']]){
  const b=document.createElement('button');b.id=id;b.textContent=title;heading.append(b)
 }
 const defaults=presets(),ids=defaults.flat().flatMap(g=>g.ids),nodes=new Map()
 const sizes=[56,40,40],small75=['preview55',...exports]
 const prefs=look.bars72??={heights:sizes.slice(),hidden:[],rows:presets()}
 if(!prefs.migrated){
  const old=look.islands48||look.islands46||[]
  const rank=g=>old.includes(g.ids[0])?old.indexOf(g.ids[0]):99
  prefs.rows[0].sort((a,b)=>rank(a)-rank(b));prefs.migrated=true
 }
 // Layouts saved before: "Вне сборки" goes to the place of "Прочие".
 function outside75(bars){
  if(bars.outside75)return bars
  bars.outside75=true
  const target=bars.rows.flat().find(g=>g.ids.includes('other33'))
  if(target){
   for(const g of bars.rows.flat())g.ids=g.ids.filter(id=>id!=='otherTab')
   target.ids.splice(target.ids.indexOf('other33'),0,'otherTab')
  }
  return bars
 }
 // «Слои» joins the block with «Свернуть всё» in the layouts saved before.
 function layers98(bars){
  const groups=bars.rows.flat()
  if(groups.some(g=>g.ids.includes('layers98')))return bars
  const g=groups.find(g=>g.ids.includes('fold'))
  if(g){
   g.ids.splice(Math.max(g.ids.indexOf('fold'),g.ids.indexOf('dwFoldAll'))+1,0,'layers98')
   if(g.w)g.w+=84
  }
  return bars
 }
 // «Папка проекта» stands before «Структура».
 function folder111(bars){
  if(bars.rows.flat().some(g=>g.ids.includes('folder111')))return bars
  const g=bars.rows.flat().find(g=>g.ids.includes('tree'))
  if(g){g.ids.splice(g.ids.indexOf('tree'),0,'folder111');if(g.w)g.w+=44}
  return bars
 }
 // «Печать» joins the block with «Экспорт».
 function print112(bars){
  const groups=bars.rows.flat(),g=groups.find(g=>g.ids.includes('formats42'))
  if(g&&!groups.some(g=>g.ids.includes('print112'))){g.ids.splice(g.ids.indexOf('formats42')+1,0,'print112');if(g.w)g.w+=76}
  return bars
 }
 $('print112').title='Напечатать выбранные документы · Ctrl+P'
 $('folder111').innerHTML=icon('folder')
 print112(folder111(layers98(outside75(prefs))))
 mountLayers98()
 prefs.extra??=[false,false,false]
 prefs.left73??=[];prefs.right73??=[]
 while(prefs.rows.length<6)prefs.rows.push([])
 const counterparts=[['owner44','dwOwners'],['fold','dwFoldAll'],['clear','dwClear'],['fill','dwFill33']]
 const related=id=>counterparts.find(a=>a.includes(id))||[id]
 function normalize75(){
  const used=new Set()
  prefs.rows=prefs.rows.map(row=>row.map(g=>({...g,ids:g.ids.filter(id=>ids.includes(id)&&!used.has(id)&&used.add(id))})).filter(g=>g.ids.length))
  while(prefs.rows.length<6)prefs.rows.push([])
  prefs.hidden=prefs.hidden.filter(id=>ids.includes(id))
  defaults.forEach((row,i)=>row.forEach(g=>{const missing=g.ids.filter(id=>!used.has(id));if(missing.length)prefs.rows[i].push({...g,ids:missing})}))
 }
 normalize75()
 const labels={search73:'Поиск',folder111:'Папка проекта',preview55:'Предпросмотр',water42:'PDF с водяным знаком',dwGrouping:'Дерево / список',flat:'Дерево / список',fold:'Свернуть всё',dwFoldAll:'Свернуть всё',status:'Счётчик выделения'}
 for(const id of ids){
  const b=$(id),el=b.closest('label')||b
  labels[id]??=el.textContent.trim().split(' · ')[0]||el.title||id
  const holder=document.createElement('span')
  holder.className='item72 '+(drawing.includes(id)?'draw72':modes.includes(id)?'mode72':exports.includes(id)?'export72':'model72')
  holder.dataset.tool=id;holder.draggable=true;holder.append(el);nodes.set(id,holder)
  if(id==='fold'||id==='dwFoldAll'){
   const mark=document.createElement('span'),press=()=>id==='fold'?squeezeRows104():$(id).dispatchEvent(new MouseEvent('auxclick',{button:1}))
   mark.className='squeeze104';mark.dataset.for=id;mark.tabIndex=0;mark.setAttribute('role','button');mark.setAttribute('aria-label','Компактный режим');mark.innerHTML=icon('squeeze')
   mark.onclick=press
   mark.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();press()}}
   holder.append(mark)
  }
 }
 const storage=document.createElement('div')
 storage.hidden=true;main.append(storage)
 for(const el of [heading,...bars[0].children,...bars[2].children])storage.append(el)
 // The popover must remain outside the hidden legacy wrappers.
 document.body.append($('dwOwnerMenu'))
 let moving=null,frame
 const observer=new ResizeObserver(schedule),dockObserver75=new ResizeObserver(schedule)
 for(const dock of docks36.values())dockObserver75.observe(dock)
 function schedule(){cancelAnimationFrame(frame);frame=requestAnimationFrame(position)}
 // A snapped block keeps its relation to another one; the last place is reused while that one is hidden.
 const snapCache=new WeakMap()
 const blockLeft=el=>el.getBoundingClientRect().left-el.parentNode.getBoundingClientRect().left-6+el.parentNode.scrollLeft
 // Screen edges of the main table. Modes without the preview keep the edges of the last table shown beside it.
 let tableCache75=null
 function tableEdges75(){
  const r=bars[0].getBoundingClientRect(),whole={left:r.left+6,right:r.right-6}
  if(!look.dock36)return whole
  for(const dock of docks36.values()){
   const pane=dock.offsetWidth&&[...dock.parentNode.children].find(el=>el!==dock&&el.offsetWidth)
   if(!pane)continue
   const p=pane.getBoundingClientRect()
   tableCache75={key:r.width+panelSide42(),left:Math.max(whole.left,p.left),right:Math.min(whole.right,p.right)}
   break
  }
  return tableCache75?.key===r.width+panelSide42()?tableCache75:whole
 }
 // Blocks of one bar from left to right.
 const groups75=bar=>[...bar.querySelectorAll('.group72')].filter(el=>el.offsetWidth).sort((a,b)=>(+a.style.order||0)-(+b.style.order||0))
 // With the preview on the right, the blocks that stand before the table go over the preview.
 function arrange75(bar){
  const all=[...bar.querySelectorAll('.group72')],edges=tableEdges75(),r=bar.getBoundingClientRect()
  const first=all.findIndex(g=>g.offsetWidth&&g.config.snap74?.id==='@table'&&g.config.snap74.side==='left')
  const flip=look.dock36&&panelSide42()==='right'&&first>0&&edges.right<r.right-40
  all.forEach((g,j)=>g.style.order=flip&&j<first?1:0)
  return flip?{head:new Set(all.slice(0,first)),left:edges.right+7-r.left-6,right:edges.right-r.left-6}:null
 }
 function snapLeft(g,groups,lefts){
  const {id,alt,side}=g.config.snap74
  if(id==='@table'){
   const edges=tableEdges75(),own=g.getBoundingClientRect().width,origin=g.parentNode.getBoundingClientRect().left+6-g.parentNode.scrollLeft
   return (side==='right'?edges.right-own:side==='before'?edges.left-6-own:edges.left)-origin
  }
  // alt names the block that takes the same place in the other mode.
  const target=[id,alt].map(k=>nodes.get(k)?.parentNode).find(n=>n?.offsetWidth)
  let left=snapCache.get(g.config)
  if(target?.offsetWidth&&target!==g){
   const size=target.getBoundingClientRect().width,own=g.getBoundingClientRect().width,k=groups.indexOf(target)
   if(side==='after'||side==='before'){
    if(k>=0&&Math.abs(k-groups.indexOf(g))===1)left=side==='after'?lefts[k]+size+6:lefts[k]-own-6
   }else{
    const at=target.getBoundingClientRect().left-g.parentNode.getBoundingClientRect().left-6+g.parentNode.scrollLeft
    left=side==='left'?at:at+size-own
   }
  }
  if(left!=null)snapCache.set(g.config,left)
  return left
 }
 function position(){
  if(!bars[0].clientWidth)return
  // Commands unavailable in the current mode keep their place, so the bars do not shift.
  const shop=$('toolbar').classList.contains('shop')
  for(const [id,n] of nodes){
   if(n.matches('.mode72'))continue
   const idle=n.firstElementChild.hidden||outside&&id==='fold'||shop&&(n.matches('.export72')||['fold','clear','more','status','fill'].includes(id))
   n.classList.toggle('idle74',idle);n.inert=idle
  }
  for(const bar of bars)for(const g of bar.children){
   if(!g.config)continue
   g.classList.remove('empty72')
   const shown=[...g.querySelectorAll('.item72')].filter(el=>el.offsetWidth)
   if(!shown.length)g.classList.add('empty72')
   for(const el of g.querySelectorAll('.item72'))el.classList.toggle('first74',el===shown[0])
   // A divider is shown together with its button and replaces the neutral one in that gap.
   let split=false
   for(const el of g.children){
    if(el.matches('.sep75')){el.hidden=split||!nodes.get(el.tool75).offsetWidth;split||=!el.hidden}
    else if(el.matches('.item72')&&el.offsetWidth){el.classList.toggle('split75',split);split=false}
   }
  }
  // Blocks may be aligned to a bar that is placed later, so repeat until nothing moves.
  for(let pass=0,last='';pass<4;pass++){
   bars.forEach(place75)
   const now=bars.map(b=>[...b.querySelectorAll('.group72')].map(g=>g.style.marginLeft)).join()
   if(now===last)break
   last=now
  }
 }
 function place75(bar,i){
   const flip=arrange75(bar),groups=groups75(bar)
   const sizeOf=g=>g.getBoundingClientRect().width
   fit75(bar,groups)
   const gap=6,total=groups.reduce((n,g)=>n+sizeOf(g),0)+gap*Math.max(0,groups.length-1)
   const room=bar.clientWidth-12,space=Math.max(0,room-total-.1)
   // If the drawing or the model commands need a scrollbar, keep its height in both modes.
   const needs=bar.needs74??={}
   needs[main.classList.contains('drawMode')?'draw':'model']=total
   bar.style.minHeight=bar.style.paddingBottom=''
   if(total>room)bar.scroll74={bar:bar.offsetHeight-bar.clientHeight-parseFloat(getComputedStyle(bar).borderBottomWidth),extra:bar.offsetHeight-prefs.heights[i%3]}
   else if(bar.scroll74&&Object.values(needs).some(n=>n>room)){
    bar.style.minHeight='calc(var(--level72) + '+bar.scroll74.extra+'px)'
    bar.style.paddingBottom=5+bar.scroll74.bar+'px'
   }
   let left=0,free=0
   const offsets=groups.map(g=>{
    // Over the preview the blocks keep their order and stand side by side.
    if(flip?.head.has(g)){
     const want=Math.max(flip.left,(g.config.x||0)*(room-sizeOf(g)))-left
     left+=sizeOf(g)+gap
     return Math.max(0,Math.min(space,want))
    }
    const autoSearch=g.config.ids.length===1&&g.config.ids[0]==='search73'&&g.config.x==null
    const pin=g.config.pin73
    const pinned=pin&&related(pin.id).map(id=>nodes.get(id)).find(n=>n?.parentNode===g&&n.offsetWidth)
    if(pinned){
     const delta=pinned.getBoundingClientRect().left-g.getBoundingClientRect().left
     const start=pin.x*(bar.clientWidth-12-pinned.offsetWidth)-delta-left
     left+=sizeOf(g)+gap
     return Math.max(0,Math.min(space,start))
    }
    const x=autoSearch?(look.centerSearch65 ? .5 : 1):g.config.x
    const want=x==null?0:Math.min(x*(room-sizeOf(g)),flip?flip.right-sizeOf(g):Infinity)-left
    left+=sizeOf(g)+gap
    return Math.max(0,Math.min(space,want))
   })
   if(groups.some(g=>g.config.snap74)){
    const base=[];groups.reduce((n,g,j)=>(base[j]=n)+sizeOf(g)+gap,0)
    for(let pass=0;pass<2;pass++)groups.forEach((g,j)=>{
     if(!g.config.snap74||flip?.head.has(g)&&g.config.snap74.side!=='after')return
     const at=snapLeft(g,groups,offsets.map((v,k)=>v+base[k]))
     if(at!=null)offsets[j]=Math.max(0,Math.min(space,at-base[j]))
    })
   }
   // Reserve room on both sides of a manually placed group.
   let limit=space
   for(let j=groups.length-1;j>=0;j--){
    if(groups[j].config.x!=null||groups[j].config.pin73)limit=Math.min(limit,offsets[j])
    offsets[j]=Math.min(offsets[j],limit)
   }
   groups.forEach((g,j)=>{
    const next=Math.max(free,offsets[j])
    g.style.marginLeft=(next-free)+'px'
    free=next
   })
 }
 // Blocks with a chosen length; when the window is too narrow they give the extra length back.
 function fit75(bar,groups){
  const sized=groups.filter(g=>g.config.w)
  for(const g of groups){
   g.classList.toggle('sized75',!!g.config.w)
   g.style.width=g.config.w?g.config.w+'px':''
  }
  const widthOf=g=>g.getBoundingClientRect().width
  let over=groups.reduce((n,g)=>n+widthOf(g),0)+6*Math.max(0,groups.length-1)-(bar.clientWidth-12)
  for(const g of sized.sort((a,b)=>widthOf(b)-widthOf(a))){
   if(over<=0)break
   const before=widthOf(g)
   g.style.width=Math.max(0,before-over)+'px'
   over-=before-widthOf(g)
  }
 }
 // Drag an edge of a block: the opposite edge stays, the buttons share the length.
 function resize75(g,edge,e){
  if(e.button!==0)return
  e.preventDefault();e.stopPropagation()
  const bar=g.parentNode,config=g.config,handle=e.currentTarget,saved={...config}
  const groups=groups75(bar),k=groups.indexOf(g)
  const origin=bar.getBoundingClientRect().left+6-bar.scrollLeft,room=bar.clientWidth-12
  const box=el=>{const r=el.getBoundingClientRect();return {left:r.left-origin,right:r.right-origin,width:r.width}}
  const own=box(g),start=e.clientX
  // Neighbours glued to the block move along; any other one is the limit.
  const glued=(el,to)=>el.config.snap74?.side===(edge==='right'?'after':'before')&&[el.config.snap74.id,el.config.snap74.alt].some(id=>to.config.ids.includes(id))
  const step=edge==='right'?1:-1
  let carried=0,j=k+step
  while(groups[j]&&glued(groups[j],groups[j-step])){carried+=box(groups[j]).width+6;j+=step}
  const bound=groups[j]?(edge==='right'?box(groups[j]).left-6:box(groups[j]).right+6):edge==='right'?room:0
  const max=edge==='right'?bound-carried-own.left:own.right-bound-carried
  const edges=tableEdges75(),marks=[0,room,edges.left-origin,edges.right-origin]
  for(const row of bars)if(row!==bar&&row.clientWidth)for(const el of row.querySelectorAll('.group72'))if(el.offsetWidth){const b=box(el);marks.push(b.left,b.right)}
  handle.setPointerCapture(e.pointerId)
  let changed=false
  const put=()=>{
   const width=g.getBoundingClientRect().width,left=edge==='right'?own.left:own.right-width
   delete config.pin73;delete config.snap74
   config.x=room>width?Math.max(0,Math.min(1,left/(room-width))):0
  }
  handle.onpointermove=ev=>{
   if(!changed&&Math.abs(ev.clientX-start)<3)return
   changed=true
   let at=(edge==='right'?own.right:own.left)+ev.clientX-start,line=null
   if(!ev.altKey){
    const near=marks.filter(m=>Math.abs(m-at)<=10).sort((a,b)=>Math.abs(a-at)-Math.abs(b-at))[0]
    if(near!=null)line=at=near
   }
   config.w=Math.max(30,Math.min(Math.max(max,own.width),edge==='right'?at-own.left:own.right-at))
   fit75(bar,groups)
   // The text sets the shortest length.
   config.w=Math.round(g.getBoundingClientRect().width*10)/10
   put();position()
   guide74.hidden=line==null
   if(line!=null){
    const rows=bars.filter(b=>b.clientWidth).map(b=>b.getBoundingClientRect()),top=Math.min(...rows.map(b=>b.top))
    Object.assign(guide74.style,{left:origin+line-1+'px',top:top+'px',height:Math.max(...rows.map(b=>b.bottom))-top+'px'})
   }
  }
  handle.onlostpointercapture=()=>{
   handle.onpointermove=handle.onlostpointercapture=null
   guide74.hidden=true
   if(!changed)return
   // Keep the former alignment if it still gives the same place.
   const left=blockLeft(g),x=config.x
   delete config.x
   for(const key of ['x','pin73','snap74'])if(key in saved)config[key]=saved[key]
   position()
   if(Math.abs(blockLeft(g)-left)>1){delete config.pin73;delete config.snap74;config.x=x;position()}
   savePrefs()
  }
 }
 function divider75(key,id){
  const el=document.createElement('i')
  el.className='sep75';el.key75=key;el.tool75=id
  el.title='Перетащите разделитель между другими кнопками · ПКМ — убрать'
  el.onpointerdown=e=>{
   if(e.button!==0)return
   e.preventDefault();e.stopPropagation()
   const g=el.parentNode,items=[...g.querySelectorAll('.item72')].filter(n=>n.offsetWidth),rects=items.map(n=>n.getBoundingClientRect())
   // Every gap between the buttons, including both ends of the block.
   const gaps=[rects[0].left,...rects.slice(1).map((r,j)=>(rects[j].right+r.left)/2),rects.at(-1).right],start=e.clientX
   let to=-1
   el.setPointerCapture(e.pointerId);el.classList.add('moving72')
   el.onpointermove=ev=>{
    if(to<0&&Math.abs(ev.clientX-start)<3)return
    to=gaps.reduce((best,x,j)=>Math.abs(x-ev.clientX)<Math.abs(gaps[best]-ev.clientX)?j:best,0)
    const r=g.getBoundingClientRect()
    guide74.hidden=false
    Object.assign(guide74.style,{left:gaps[to]-1+'px',top:r.top+'px',height:r.height+'px'})
   }
   el.onlostpointercapture=ev=>{
    el.onpointermove=el.onlostpointercapture=null
    guide74.hidden=true;el.classList.remove('moving72')
    if(to<0||ev.type!=='lostpointercapture')return
    dropDivider75(el)
    const before=items[to-1]?.dataset.tool,after=items[to]?.dataset.tool
    if(after){
     if(before)prefs.right73=prefs.right73.filter(k=>!related(before).includes(k))
     prefs.left73=[...new Set([...prefs.left73,...related(after)])]
    }else prefs.right73=[...new Set([...prefs.right73,...related(before)])]
    rebuild()
   }
  }
  return el
 }
 function dropDivider75(el){prefs[el.key75]=prefs[el.key75].filter(k=>!related(el.tool75).includes(k))}
 function natural75(config){delete config.w;rebuild()}
 function height(bar,i,h){
  if(i<3)height(bars[i+3],i+3,h)
  i%=3
  prefs.heights[i]=Math.max(34,Math.min(76,Math.round(h)))
  if(i===2)$('tools65').style.setProperty('--searchHeight72',prefs.heights[i]+'px')
  bar.style.setProperty('--level72',prefs.heights[i]+'px')
  bar.style.setProperty('--font72',Math.round(13+(prefs.heights[i]-40)*.145)+'px')
  bar.style.setProperty('--pad72',Math.max(5,Math.round((prefs.heights[i]-24)*.4))+'px')
 }
 function rebuild(save=true){
  observer.disconnect()
  for(const [id,n] of nodes){
   n.hidden=prefs.hidden.includes(id)
  }
  bars.forEach((bar,i)=>{
   bar.dataset.level=i
   bar.classList.add('rail72')
   bar.replaceChildren()
   if(i>=3)bar.hidden=!prefs.extra[i-3]
   height(bar,i,prefs.heights[i%3])
   observer.observe(bar)
   for(const config of prefs.rows[i]){
    const g=document.createElement('div')
    g.className='group72'+(config.ids.every(id=>small75.includes(id))?' small75':'');g.config=config
    const grip=document.createElement('span')
    grip.className='grip72';grip.textContent='⠿';grip.draggable=true;grip.title='Перетащите блок · Кнопки можно перемещать отдельно'
    g.append(grip,...config.ids.flatMap(id=>[
     ...(prefs.left73.includes(id)?[divider75('left73',id)]:[]),nodes.get(id),
     ...(prefs.right73.includes(id)?[divider75('right73',id)]:[])
    ]))
    for(const edge of ['left','right']){
     const side=document.createElement('i')
     side.className='edge75 '+edge;side.title='Длина блока · Двойной щелчок — обычная'
     side.onpointerdown=e=>resize75(g,edge,e)
     side.ondblclick=()=>natural75(config)
     g.append(side)
    }
    bar.append(g);observer.observe(g)
   }
   const handle=document.createElement('div')
   handle.className='size72';handle.title='Высота полосы · Двойной щелчок — стандартная'
   handle.onpointerdown=e=>{
    if(e.button!==0)return
    e.preventDefault();handle.setPointerCapture(e.pointerId)
    const y=e.clientY,h=prefs.heights[i%3]
    handle.onpointermove=ev=>height(bars[i%3],i%3,h+ev.clientY-y)
    handle.onlostpointercapture=()=>{handle.onpointermove=null;savePrefs()}
   }
   handle.ondblclick=()=>{height(bars[i%3],i%3,sizes[i%3]);savePrefs()}
   bar.append(handle)
  })
  position();if(save)savePrefs()
 }
 const guide74=document.createElement('div'),ghost74=document.createElement('div')
 guide74.id='guide74';ghost74.id='ghost74';guide74.hidden=ghost74.hidden=true;document.body.append(guide74,ghost74)
 function end(){
  moving=null;guide74.hidden=ghost74.hidden=true
  main.querySelectorAll('.moving72,.before72,.after72,.target72').forEach(el=>el.classList.remove('moving72','before72','after72','target72'))
 }
 // Where a dragged block would land: neighbours, bar edges and centre, blocks of the other bars. Alt places it freely.
 function plan74(bar,e){
  const {g,item,offset}=moving,room=bar.clientWidth-12,origin=bar.getBoundingClientRect().left+6-bar.scrollLeft
  const grip=item?g.querySelector('.grip72').offsetWidth:0
  const width=item?item.getBoundingClientRect().width+grip:g.getBoundingClientRect().width
  const limit=Math.max(0,room-width),clamp=v=>Math.max(0,Math.min(limit,v))
  const alone=!item||[...g.querySelectorAll('.item72')].filter(el=>el.offsetWidth).length===1
  const others=groups75(bar).filter(el=>!(alone&&el===g))
  const box=el=>{const r=el.getBoundingClientRect();return {el,id:el.config.ids[0],left:r.left-origin,right:r.right-origin}}
  const list=others.map(box),raw=clamp(e.clientX-origin-offset-grip)
  const at=list.findIndex(b=>(b.left+b.right)/2>raw+width/2)
  const next=at<0?null:list[at],prev=at<0?list.at(-1):list[at-1]
  const low=prev?prev.right+6:0,high=next?next.left-6-width:limit
  let left=raw
  if(high>=low)left=Math.max(low,Math.min(high,raw))
  else if(prev)left=low
  const marks=[]
  if(prev)marks.push({left:low,snap:{id:prev.id,side:'after'},line:low-3})
  if(next)marks.push({left:high,snap:{id:next.id,side:'before'},line:next.left-3})
  const edges=tableEdges75(),from=edges.left-origin,to=edges.right-origin
  if(from>1)marks.push({left:from,snap:{id:'@table',side:'left'},line:from,tall:true},{left:from-6-width,snap:{id:'@table',side:'before'},line:from-3,tall:true})
  if(to<room-1)marks.push({left:to-width,snap:{id:'@table',side:'right'},line:to,tall:true})
  marks.push({left:0,x:0,line:0},{left:limit,x:1,line:room},{left:limit/2,x:.5,line:room/2})
  for(const row of bars)if(row!==bar&&row.clientWidth)for(const el of row.querySelectorAll('.group72')){
   if(!el.offsetWidth||el===g)continue
   const b=box(el)
   marks.push({left:b.left,snap:{id:b.id,side:'left'},line:b.left,tall:true},{left:b.right-width,snap:{id:b.id,side:'right'},line:b.right,tall:true})
  }
  let hit=null
  const fits=m=>high<low?m===marks[0]&&!!prev:m.left>=low-.5&&m.left<=high+.5&&m.left>=0&&m.left<=limit+.5
  if(!e.altKey)for(const m of marks)if(fits(m)&&Math.abs(m.left-left)<=14&&(!hit||Math.abs(m.left-left)<Math.abs(hit.left-left)-.5))hit=m
  if(hit)left=hit.left
  return {left,width,origin,before:next?.el,after:prev?.el,x:hit?.x??(limit?clamp(left)/limit:0),snap:hit?.snap,line:hit?.line,tall:hit?.tall}
 }
 function preview74(bar,p){
  const r=bar.getBoundingClientRect(),h=prefs.heights[+bar.dataset.level%3]
  ghost74.hidden=false
  Object.assign(ghost74.style,{left:p.origin+p.left+'px',top:r.top+3+'px',width:p.width+'px',height:h-10+'px'})
  guide74.hidden=p.line==null
  if(p.line!=null){
   const rows=bars.filter(b=>b.clientWidth).map(b=>b.getBoundingClientRect())
   const top=p.tall?Math.min(...rows.map(b=>b.top)):r.top,bottom=p.tall?Math.max(...rows.map(b=>b.bottom)):r.bottom
   Object.assign(guide74.style,{left:p.origin+p.line-1+'px',top:top+'px',height:bottom-top+'px'})
  }
 }
 // Turn a relation into a plain position before its target goes away.
 function freeze74(el){
  if(!el?.offsetWidth)return
  const limit=el.parentNode.clientWidth-12-el.getBoundingClientRect().width
  delete el.config.pin73;delete el.config.snap74
  el.config.x=limit>0?Math.max(0,Math.min(1,blockLeft(el)/limit)):0
 }
 for(const [i,bar] of bars.entries()){
  bar.ondragstart=e=>{
   const g=e.target.closest('.group72')
   if(!g)return
   const item=e.target.closest('.item72')
   if(e.target.closest('#search73 input')){e.preventDefault();return}
   moving={g,item,offset:e.clientX-(item||g).getBoundingClientRect().left}
   e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',item?.dataset.tool||'Блок')
   ;(item||g).classList.add('moving72')
  }
  bar.ondragend=end
  bar.ondragleave=e=>{if(!bar.contains(e.relatedTarget))guide74.hidden=ghost74.hidden=true}
  bar.ondragover=e=>{
   if(!moving)return
   e.preventDefault();e.dataTransfer.dropEffect='move'
   const rect=bar.getBoundingClientRect()
   if(e.clientX<rect.left+22)bar.scrollLeft-=24
   if(e.clientX>rect.right-22)bar.scrollLeft+=24
   main.querySelectorAll('.before72,.after72,.target72').forEach(el=>el.classList.remove('before72','after72','target72'))
   const target=moving.item&&(e.target.closest('.item72')||e.target.closest('.group72'))
   if(target){
    const r=target.getBoundingClientRect()
    guide74.hidden=ghost74.hidden=true
    target.classList.add(target.matches('.item72')&&e.clientX>=r.left+r.width/2?'after72':'before72')
   }else preview74(bar,plan74(bar,e))
  }
  bar.ondrop=e=>{
   if(!moving)return
   e.preventDefault();e.stopPropagation()
   const {g,item}=moving,hit=item&&e.target.closest('.group72'),button=item&&e.target.closest('.item72')
   const plan=hit?null:plan74(bar,e)
   end()
   if(item&&button===item)return
   const movingIds=item?related(item.dataset.tool):g.config.ids
   if(item&&button&&movingIds.includes(button.dataset.tool))return
   const groups=bars.flatMap(b=>[...b.querySelectorAll('.group72')])
   for(const el of groups){
    if(movingIds.includes(el.config.pin73?.id))freeze74(el)
    if(el!==g&&[el.config.snap74?.id,el.config.snap74?.alt].some(k=>movingIds.includes(k)))freeze74(el)
   }
   // A block with a chosen length gets shorter or longer by the moved button.
   const part=item?item.getBoundingClientRect().width+1:0
   if(item&&hit!==g){
    if(g.config.w)g.config.w=Math.max(30,g.config.w-part)
    if(hit?.config.w)hit.config.w+=part
   }
   if(item)for(const row of prefs.rows)for(const config of row)config.ids=config.ids.filter(k=>!movingIds.includes(k))
   else prefs.rows=prefs.rows.map(row=>row.filter(x=>x!==g.config))
   if(hit){
    const dest=hit.config.ids
    const r=button?.getBoundingClientRect()
    const after=button&&e.clientX>=r.left+r.width/2
    const adjacent=button?related(button.dataset.tool):[]
    const slots=dest.map((k,j)=>adjacent.includes(k)?j:-1).filter(j=>j>=0)
    dest.splice(slots.length?(after?slots.at(-1)+1:slots[0]):0,0,...movingIds)
   }else{
    const row=prefs.rows[i],index=plan.before?row.indexOf(plan.before.config):plan.after?row.indexOf(plan.after.config)+1:-1
    row.splice(index<0?row.length:index,0,{ids:movingIds,x:plan.x,...(plan.snap?{snap74:plan.snap}:{}),...(!item&&g.config.w?{w:g.config.w}:{})})
   }
   prefs.rows=prefs.rows.map(row=>row.filter(config=>config.ids.length))
   rebuild()
  }
  bar.addEventListener('contextmenu',e=>{
   e.preventDefault();e.stopImmediatePropagation()
   const id=e.target.closest('.item72')?.dataset.tool
   const title=k=>labels[k]+(drawing.includes(k)?' · Чертежи':'')
   const actions=[],config=e.target.closest('.group72')?.config
   const split=e.target.closest('.sep75')
   if(split)actions.push(['Убрать разделитель',()=>{dropDivider75(split);rebuild()}],null)
   if(config?.w)actions.push(['Обычная длина блока',()=>natural75(config)],null)
   if(id){
    if(id==='water42')actions.push(['Водяной знак…',()=>watermark43(e)])
    if(exports.includes(id))actions.push(['Папки экспорта…',exportSettings43],null)
    actions.push(['Скрыть кнопку',()=>{prefs.hidden.push(id);rebuild()}])
    for(const [key,side] of [['left73','слева'],['right73','справа']]){
     const has=prefs[key].includes(id)
     actions.push([(has?'Убрать':'Добавить')+' разделитель '+side,()=>{
      prefs[key]=prefs[key].filter(k=>!related(id).includes(k))
      if(!has)prefs[key].push(...related(id))
      rebuild()
     }])
    }
   }else{
    const columns=drawingsOpen?'dwColumns':specMode?'specChoose':buy||outside?null:'choose'
    if(columns)actions.push(['Столбцы…',()=>$(columns).click()],null)
    for(const k of prefs.hidden)actions.push(['Показать · '+title(k),()=>{prefs.hidden=prefs.hidden.filter(t=>t!==k);rebuild()}])
    if(prefs.hidden.length)actions.push(null)
    actions.push(['Снимки расстановки…',()=>{$('settings').click();$('barsTab').click()}])
    const base=i%3
    actions.push([prefs.extra[base]?'Собрать в один ряд':'Добавить второй ряд',()=>{
     if(prefs.extra[base])prefs.rows[base].push(...prefs.rows[base+3].splice(0))
     prefs.extra[base]=!prefs.extra[base]
     rebuild()
    }])
    actions.push(['Высота полосы…',()=>modal('Высота полосы','<input id="level72" type="number" min="34" max="76" value="'+prefs.heights[base]+'"> пикс.',()=>{height(bars[base],base,+$('level72').value);savePrefs()})],
     ['Восстановить панели…',()=>modal('Восстановить панели?','Вернуть стандартное расположение кнопок и высоту трёх полос?',()=>{Object.assign(prefs,{heights:sizes.slice(),hidden:[],rows:presets(),extra:[false,false,false],left73:[],right73:[]});rebuild()})])
   }
   openMenu(e,id?title(id):'Полоса '+(i%3+1),actions)
  },true)
 }
 const copy75=o=>JSON.parse(JSON.stringify(o))
 const fields75=['heights','hidden','rows','extra','left73','right73','outside75']
 const standard75=()=>({heights:sizes.slice(),hidden:[],rows:presets(),extra:[false,false,false],left73:[],right73:[],outside75:true})
 $('toolbar').layouts75={
  builtin:()=>[...builtinBars75(),{name:'Стандартная',hint:'Исходное расположение кнопок',bars:standard75()}],
  take:()=>copy75(Object.fromEntries(fields75.map(k=>[k,prefs[k]]))),
  apply:bars=>{
   Object.assign(prefs,standard75(),print112(folder111(layers98(outside75(copy75(bars))))))
   normalize75();rebuild()
  }
 }
 const changes=new MutationObserver(schedule)
 changes.observe(main,{attributes:true,attributeFilter:['class']})
 changes.observe(document.body,{attributes:true,attributeFilter:['data-side42']})
 for(const bar of bars)changes.observe(bar,{attributes:true,attributeFilter:['hidden'],subtree:true})
 new MutationObserver(schedule).observe(bars[2],{attributes:true,attributeFilter:['class']})
 bars[0].reorder46=schedule
 rebuild(false)
}




function scopePreview46(tr){
 if(!tr)return
 const d=tr.dataset,r=data[d.id??d.owner42],item=d.copy!=null?$('dwBody').item45?.(+d.copy):null
 let sp=d.spw42||d.spec||(specMode?r?.spw?.[0]:null)
 let key=item?.key||r?.docs?.[0]
 if(!sp&&!key)return
 return {ids:sp?[]:data.filter(x=>x.docs?.includes(key)).map(x=>x.uid),drawKeys:sp?[]:[key],specs:sp?[sp]:[]}
}

if(local)task('Загружаю проекты…',initTabs)
else{$('welcome').hidden=false;$('welcome').textContent='Для запуска откройте «Менеджер проекта.exe».'}

