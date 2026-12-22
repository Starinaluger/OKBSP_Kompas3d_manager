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
 // The saved width of a block counts the buttons taken off the bars; in «Чертежи» the block has its own ones.
 function lost200(config){
  if(main.classList.contains('drawMode'))return 0
  const gone={owner44:140,more:110,...(window.halves190?.split.offsetWidth?{preview55:34,clear:110}:{}),...(specMode?{}:{fold:90})}
  return config.ids.reduce((sum,id)=>sum+(gone[id]||0),0)
 }
 function position(){
  if(!bars[0].clientWidth)return
  // Commands unavailable in the current mode keep their place, so the bars do not shift.
  const shop=$('toolbar').classList.contains('shop')
  // Taken off the bars at the request of the user; their commands are in the menu of a row (12-row-menu.js).
  // «Спецификация» has no such menu and keeps «Свернуть всё».
  // The modes are chosen in the headers of the halves (user's decision 2026-12-22). The buttons stay in the page: other code
  // presses #tree and reads their state. To bring the block back, take their names out of this list.
  for(const id of ['owner44','more','folder111','tree','specTab','specEditorTab150','drawingTab','fast','pki','otherTab','other33'])nodes.get(id)?.classList.add('retired200')
  $('fold').classList.toggle('retired200',!specMode)
  // Over the halves these stand in the halves themselves (46-equal190.js, 49-find200.js).
  const over200=!!window.halves190?.split.offsetWidth&&!document.body.dataset.view190
  for(const id of ['preview55','search73','clear','dwClear'])nodes.get(id)?.classList.toggle('retired200',over200)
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
