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
   config.w=Math.max(30,Math.min(Math.max(max,own.width),edge==='right'?at-own.left:own.right-at))+lost200(config)
   fit75(bar,groups)
   // The text sets the shortest length.
   config.w=Math.round(g.getBoundingClientRect().width*10)/10+lost200(config)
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
