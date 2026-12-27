 function rebuild(save=true){
  observer.disconnect()
  for(const [id,n] of nodes){
   n.hidden=prefs.hidden.includes(id)
  }
  // The buttons that have no place in this layout wait out of sight.
  const placed=new Set(prefs.rows.flat().flatMap(g=>g.ids))
  for(const [id,n] of nodes)if(!placed.has(id))storage.append(n)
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
   const title=k=>labels[k]+(drawing.includes(k)?' · Документация':'')
   const actions=[],config=e.target.closest('.group72')?.config
   const split=e.target.closest('.sep75')
   if(split)actions.push(['Убрать разделитель',()=>{dropDivider75(split);rebuild()}],null)
   if(config?.w)actions.push(['Обычная длина блока',()=>natural75(config)],null)
   if(id){
    if(id==='water42')actions.push(['Водяной знак…',()=>watermark43(e)])
    if(exports.includes(id))actions.push(['Папки экспорта…',exportSettings43],null)
    actions.push(prefs.top200?['Убрать в «Ещё»',()=>{for(const row of prefs.rows)for(const g of row)g.ids=g.ids.filter(k=>k!==id);prefs.rows=prefs.rows.map(row=>row.filter(g=>g.ids.length));rebuild()}]:['Скрыть кнопку',()=>{prefs.hidden.push(id);rebuild()}])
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
    if(prefs.top200)for(const k of topMore200().filter(k=>!prefs.rows.flat().some(g=>g.ids.includes(k))))actions.push(['Вынести на полосу · '+title(k),()=>{prefs.rows[0].push({ids:[k]});rebuild()}])
    if(prefs.hidden.length||prefs.top200)actions.push(null)
    if(look.split200===false&&halves190?.split.offsetWidth)actions.push([(prefs.top200?'✓ ':'')+'Одна полоса с «Ещё»',()=>topBars200(!!look.topOff200)])
    if(halves190?.split.offsetWidth)actions.push(['Кнопки таблиц у каждой половины',()=>splitBars200(look.split200===false)].map((x,j)=>j||look.split200===false?x:'✓ '+x))
    actions.push(['Снимки расстановки…',()=>{$('settings').click();$('barsTab').click()}])
    const base=i%3
    if(!prefs.top200)actions.push([prefs.extra[base]?'Собрать в один ряд':'Добавить второй ряд',()=>{
     if(prefs.extra[base])prefs.rows[base].push(...prefs.rows[base+3].splice(0))
     prefs.extra[base]=!prefs.extra[base]
     rebuild()
    }])
    actions.push(['Высота полосы…',()=>modal('Высота полосы','<input id="level72" type="number" min="34" max="76" value="'+prefs.heights[base]+'"> пикс.',()=>{height(bars[base],base,+$('level72').value);savePrefs()})],
     ['Восстановить панели…',()=>modal('Восстановить панели?','Вернуть стандартное расположение кнопок и высоту трёх полос?',()=>{const base={heights:sizes.slice(),hidden:[],rows:presets(),extra:[false,false,false],left73:[],right73:[]};Object.assign(prefs,prefs.split200?common200(base):prefs.top200?topBar200():base);rebuild()})])
   }
   openMenu(e,id?title(id):'Полоса '+(i%3+1),actions)
  },true)
 }
 const copy75=o=>JSON.parse(JSON.stringify(o))
 const fields75=['heights','hidden','rows','extra','left73','right73','outside75']
 if(look.bars200)look.bars200.split200=true
 const standard75=()=>({heights:sizes.slice(),hidden:[],rows:presets(),extra:[false,false,false],left73:[],right73:[],outside75:true,...copy75(factoryLook132.bars72||{})})
 $('toolbar').layouts75={
  builtin:()=>[...builtinBars75(),{name:'Стандартная',hint:'Исходное расположение кнопок',bars:standard75()}],
  take:()=>copy75({...Object.fromEntries(fields75.map(k=>[k,prefs[k]])),...(prefs.top200?{top200:true}:{}),...(prefs.split200?{split200:true,tools200:look.tools200||null}:{})}),
  apply:bars=>{
   if(bars.top200){
    look.split200=false;delete look.topOff200
    look.topBar200=Object.assign(topBar200(),copy75(bars))
    if(top200now())prefs=look.topBar200
   }else if(bars.split200){
    // Saved with the commands in the halves: the three bars of the former look are not touched.
    const {tools200,...own}=copy75(bars)
    look.bars200=prefs=Object.assign(common200(standard75()),own)
    if(tools200)look.tools200=tools200;else delete look.tools200
    look.split200=true
   }else{
    prefs=Object.assign(look.bars72,standard75(),stepBar130(print112(folder111(layers98(outside75(copy75(bars)))))))
    normalize75()
    if(look.split200===false)look.topOff200=true
    look.bars200=common200(prefs);delete look.tools200
    if(split200now())prefs=look.bars200
   }
   normalize75();rebuild();window.syncTools200?.()
  }
 }
 const changes=new MutationObserver(schedule)
 changes.observe(main,{attributes:true,attributeFilter:['class']})
 changes.observe(document.body,{attributes:true,attributeFilter:['data-side42']})
 for(const bar of bars)changes.observe(bar,{attributes:true,attributeFilter:['hidden'],subtree:true})
 new MutationObserver(schedule).observe(bars[2],{attributes:true,attributeFilter:['class']})
 bars[0].reorder46=schedule;bars[0].place200=position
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

