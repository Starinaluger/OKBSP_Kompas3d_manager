 function schedule(){cancelAnimationFrame(frame);frame=requestAnimationFrame(position)}
 // A snapped block keeps its relation to another one; the last place is reused while that one is hidden.
 const snapCache=new WeakMap()
 const blockLeft=el=>el.getBoundingClientRect().left-el.parentNode.getBoundingClientRect().left-6+el.parentNode.scrollLeft
 // Screen edges of the main table. Modes without the preview keep the edges of the last table shown beside it.
 let tableCache75=null
 function tableEdges75(){
  const r=(bars.find(b=>b.clientWidth)||bars[0]).getBoundingClientRect(),whole={left:r.left+6,right:r.right-6}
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
 // The saved width of a block counts the buttons taken off the bars; in «Чертежи» the block has its own ones.
 function lost200(config){
  if(main.classList.contains('drawMode'))return 0
  const gone={owner44:140,more:110,...(window.halves190?.split.offsetWidth?{preview55:34,clear:110}:{}),...(specMode?{}:{fold:90})}
  return config.ids.reduce((sum,id)=>sum+(gone[id]||0),0)
 }
 function position(){
  if(!bars.some(b=>b.clientWidth||b.classList.contains('void200')))return
  // Over the halves the common commands stand in one bar, on the pages over the whole window (Крепёж, ПКИ, Вне сборки) in the
  // three bars of always.
  const top=top200now(),want=split200now()?look.bars200??=common200(look.bars72):top?look.topBar200??=topBar200(look.bars72):look.bars72
  if(document.body.classList.contains('topBar200')!==headOnce200()){document.body.classList.toggle('topBar200',headOnce200());syncHalves190()}
  // «Применить» is the main command of the bar: it lights up with the first edit, so «Считать из КОМПАСа» beside it stays quiet.
  flag200($('read'),'primary',!top)
  if(want!==prefs){prefs=want;normalize75();return rebuild(false)}
  // Commands unavailable in the current mode keep their place, so the bars do not shift.
  const shop=$('toolbar').classList.contains('shop')
  // Taken off the bars at the request of the user; their commands are in the menu of a row (12-row-menu.js).
  // «Спецификация» has no such menu and keeps «Свернуть всё».
  // The modes are chosen in the headers of the halves (user's decision 2026-12-22). The buttons stay in the page: other code
  // presses #tree and reads their state. To bring the block back, take their names out of this list.
  for(const id of ['owner44','more','folder111','tree','specTab','specEditorTab150','drawingTab','fast','pki','otherTab','other33'])nodes.get(id)?.classList.add('retired200')
  $('fold').classList.toggle('retired200',!specMode)
  // The window with «Структура» alone does without the issue of files and the counters (the user's request of 2026-12-24).
  if(small200)for(const id of [...exports,'status','nameCheck','excel','designationsButton121'])nodes.get(id)?.classList.add('retired200')
  // Over the halves these stand in the halves themselves (46-equal190.js, 49-find200.js).
  const over200=!!window.halves190?.split.offsetWidth&&!document.body.dataset.view190
  // The issue of files stands in the header of each half as signs (99-half-export200.js; the user's request of 2026-12-25).
  for(const id of ['preview55','search73','clear','dwClear',...exports])nodes.get(id)?.classList.toggle('retired200',over200)
  // «Дерево | ⇕ | Слои» stand in the header of each half (drawHalfTools200, 72-tools200.js).
  for(const id of ['flat','fold','layers98','dwGrouping'])nodes.get(id)?.classList.toggle('retired200',over200&&look.split200===false)
  for(const [id,n] of nodes){
   if(n.matches('.mode72'))continue
   const idle=n.firstElementChild.hidden||outside&&id==='fold'||shop&&(n.matches('.export72')||['fold','clear','more','status','fill'].includes(id))
   n.classList.toggle('idle74',idle);n.inert=idle
  }
  fitCommon200()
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
 function split200now(){return look.split200!==false&&!!window.halves190?.split.offsetWidth&&!document.body.dataset.view190}
 // One bar over the halves instead of three (the user's word of 2026-12-25; look.topOff200 brings the three back). The rare
 // commands are in «Ещё», «Расхождения» is a group of «Замечания» (37-remarks.js), Excel is a sign of each half.
 function headOnce200(){return !look.topOff200&&!!window.halves190?.split.offsetWidth&&!document.body.dataset.view190}
 function top200now(){return look.split200===false&&headOnce200()}
 const topIds200=['undo','dwRevert72','review','dwSave','update','dwRead','read','dwFill','status','dwOwners','dwOnly','dwEditedOnly','dwStamp130','dwReplace49','dwFill33','dwFoldAll','dwCloseDocs','fill','fold','reset','repair45','historyBtn','designationsButton121']
 // In «Чертежи» these stay in «Ещё» as well: they are about the whole project.
 const always200=['repair45','historyBtn','designationsButton121'],topSpill200=['status','dwStamp130','dwEditedOnly','dwOnly','dwOwners','read','dwFill','update','dwRead']
 function topMore200(){
  const draw=main.classList.contains('drawMode'),placed=new Set(prefs.rows.flat().flatMap(g=>g.ids))
  return topIds200.filter(id=>{
   const n=nodes.get(id)
   return id!=='status'&&(drawing.includes(id)===draw||always200.includes(id))&&!n.matches('.retired200')&&!n.firstElementChild.hidden&&(!placed.has(id)||n.matches('.spill200')||draw&&!drawing.includes(id))
  })
 }
 // The bar over the halves never scrolls: first the captions get shorter, then the rare commands go to «Ещё».
 const spill200=['designationsButton121','repair45','historyBtn','print112','formats42','step130','water42','quick42','read','reset']
 const short200={read:'Считать',repair45:'Связи',designationsButton121:'Децим. №',water42:'PDF©',formats42:'Эксп.',historyBtn:'Истор.'}
 for(const [id,text] of Object.entries(short200))nodes.get(id).firstElementChild.dataset.short200=text
 const more200=document.createElement('button')
 more200.type='button';more200.className='more72';more200.textContent='Ещё ▾';more200.title='Команды, которым не хватило места'
 more200.onclick=()=>{
  const r=more200.getBoundingClientRect(),list=prefs.top200?topMore200():spill200.filter(id=>nodes.get(id).classList.contains('spill200')).reverse()
  openMenu({preventDefault(){},target:more200,clientX:r.left,clientY:r.bottom+3},'Ещё',list.map(id=>[($(id).checked?'✓ ':'')+($(id).textContent.trim()||labels[id]),()=>$(id).click(),$(id).disabled]))
 }
 function flag200(el,name,on){if(el.classList.contains(name)!==on)el.classList.toggle(name,on)}
 const seen200=id=>{const n=nodes.get(id);return !n.hidden&&!n.matches('.retired200,.spill200')&&!n.firstElementChild.hidden}
 // Over the halves a bar without a button to show takes no room: «Структура» and «Чертежи» fill different bars of one height,
 // so the tables do not move when the half is changed. Were all of them empty, the first stays for its menu.
 const full200=i=>{const other=main.classList.contains('drawMode')?'.model72':'.draw72';return prefs.rows[i].some(g=>g.ids.some(id=>seen200(id)&&!nodes.get(id).matches(other)))}
 function fitCommon200(){
  const on=!!prefs.split200,bar=bars[0]
  const over200=!!window.halves190?.split.offsetWidth&&!document.body.dataset.view190,any=bars.some((b,i)=>full200(i))
  bars.forEach((b,i)=>{flag200(b,'common200',on);flag200(b,'void200',on?(i===1||i===2)&&!prefs.rows[i].some(g=>g.ids.some(seen200)):over200&&!full200(i)&&(any||i>0))})
  for(const n of nodes.values())flag200(n,'spill200',false)
  flag200(bar,'tight200',false);more200.remove()
  bars.forEach(b=>flag200(b,'top200',!!prefs.top200))
  if(prefs.top200){
   const groups=[...bar.querySelectorAll('.group72')]
   for(const g of groups)flag200(g,'empty72',false)
   // «Ещё» keeps the end of the bar in every view.
   bar.append(more200)
   const over=()=>groups.reduce((n,g)=>n+(g.getBoundingClientRect().width&&g.getBoundingClientRect().width+6),0)+more200.offsetWidth+14>bar.clientWidth-12
   for(const id of topSpill200){
    if(!over())break
    if(nodes.get(id).offsetWidth)flag200(nodes.get(id),'spill200',true)
    for(const g of groups)if(![...g.querySelectorAll('.item72')].some(n=>n.offsetWidth))flag200(g,'empty72',true)
   }
   return
  }
  if(!on)return
  const groups=()=>[...bar.querySelectorAll('.group72')].filter(g=>g.config.ids.some(seen200))
  const over=()=>{const list=groups();return list.reduce((n,g)=>n+g.getBoundingClientRect().width+6,-6)>bar.clientWidth-13}
  // The width of a block that lost all its buttons is not asked for, it is hidden a moment later.
  for(const g of bar.querySelectorAll('.group72'))flag200(g,'empty72',!g.config.ids.some(seen200))
  if(!over())return
  flag200(bar,'tight200',true)
  for(const id of spill200){
   if(!over())break
   if(nodes.get(id).parentNode?.parentNode!==bar||!seen200(id))continue
   flag200(nodes.get(id),'spill200',true)
   groups().at(-1)?.append(more200)
  }
 }
 function place75(bar,i){
   const flip=arrange75(bar),groups=groups75(bar)
   const sizeOf=g=>g.getBoundingClientRect().width
   fit75(bar,groups)
   const gap=6,total=groups.reduce((n,g)=>n+sizeOf(g),0)+gap*Math.max(0,groups.length-1)
   const room=bar.clientWidth-12-(prefs.top200&&more200.parentNode===bar?more200.offsetWidth+14:0),space=Math.max(0,room-total-.1)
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
   g.style.width=g.config.w?Math.max(30,g.config.w-lost200(g.config))+'px':''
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
