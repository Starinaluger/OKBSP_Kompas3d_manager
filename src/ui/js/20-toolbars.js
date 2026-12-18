function sharedSide59(){
 const previous=look.barCenter46?'center':look.barRight42?'right':look.toolSides55?.tree
 return ['left','center','right'].includes(look.sharedToolSide59)?look.sharedToolSide59:previous||'left'
}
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
 label.append($('dwQuery'),$('buySearch'),outsideInput,clear)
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
 const side=sharedSide59()
 $('toolbar').dataset.toolSide=side
 document.querySelector('#buyPanel .purchaseHeader')?.setAttribute('data-tool-side',side)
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
 
 const drawing='dwGrouping dwReplace49 dwOnly dwEditedOnly dwCloseDocs dwRead dwFill dwSave dwRevert72 dwFill33 dwColumns dwOwners dwFoldAll dwClear'.split(' ')
 const modes='tree flat otherTab specTab drawingTab fast pki other33 preview55 place72 search73'.split(' ')
 const exports=['quick42','water42','formats42']
 const initialGroups=[
  ['otherTab'],['tree','flat'],['specTab','drawingTab','fast','pki','other33'],exports,['preview55','place72']
 ]
 const presets=()=>[
  initialGroups.map(ids=>({ids:[...ids]})),
  [['read','update'],['nameCheck','excel','repair45'],['dwGrouping','dwReplace49'],['dwOnly','dwEditedOnly'],['reset','historyBtn','undo','review'],['dwRevert72','dwFill33'],['dwCloseDocs','dwRead','dwFill','dwSave']].map((ids,i)=>({ids,...(i>=4?{x:1}:{})})),
  [['choose','specChoose','dwColumns','owner44','dwOwners'],['fold','dwFoldAll','clear','dwClear'],['status','fill','more'],['search73']].map(ids=>({ids})),[],[],[]
 ]
 bar46.id='place72'
 for(const [id,title] of [['dwReplace49','Заменить'],['dwRevert72','Вернуть всё']]){
  const b=document.createElement('button');b.id=id;b.textContent=title;heading.append(b)
 }
 const defaults=presets(),ids=defaults.flat().flatMap(g=>g.ids),nodes=new Map()
 const sizes=[56,40,40]
 const prefs=look.bars72??={heights:sizes.slice(),hidden:[],rows:presets()}
 if(!prefs.migrated){
  const old=look.islands48||look.islands46||[]
  const rank=g=>old.includes(g.ids[0])?old.indexOf(g.ids[0]):99
  prefs.rows[0].sort((a,b)=>rank(a)-rank(b));prefs.migrated=true
 }
 prefs.extra??=[false,false,false]
 prefs.left73??=[];prefs.right73??=[]
 while(prefs.rows.length<6)prefs.rows.push([])
 const counterparts=[['choose','specChoose','dwColumns'],['owner44','dwOwners'],['fold','dwFoldAll'],['clear','dwClear'],['fill','dwFill33']]
 const related=id=>counterparts.find(a=>a.includes(id))||[id]
 const used=new Set()
 prefs.rows=prefs.rows.map(row=>row.map(g=>({...g,ids:g.ids.filter(id=>ids.includes(id)&&!used.has(id)&&used.add(id))})).filter(g=>g.ids.length))
 defaults.forEach((row,i)=>row.forEach(g=>{const missing=g.ids.filter(id=>!used.has(id));if(missing.length)prefs.rows[i].push({...g,ids:missing})}))
 const labels={search73:'Поиск',place72:'Положение панели',dwGrouping:'Дерево / список',flat:'Дерево / список',fold:'Свернуть всё',dwFoldAll:'Свернуть всё',status:'Счётчик выделения'}
 for(const id of ids){
  const b=$(id),el=b.closest('label')||b
  labels[id]??=el.textContent.trim().split(' · ')[0]||el.title||id
  const holder=document.createElement('span')
  holder.className='item72 '+(drawing.includes(id)?'draw72':modes.includes(id)?'mode72':exports.includes(id)?'export72':'model72')
  holder.dataset.tool=id;holder.draggable=true;holder.append(el);nodes.set(id,holder)
 }
 const storage=document.createElement('div')
 storage.hidden=true;main.append(storage)
 for(const el of [heading,...bars[0].children,...bars[2].children])storage.append(el)
 // The popover must remain outside the hidden legacy wrappers.
 document.body.append($('dwOwnerMenu'))
 let moving=null,frame
 const observer=new ResizeObserver(schedule)
 function schedule(){cancelAnimationFrame(frame);frame=requestAnimationFrame(position)}
 function position(){
  if(!bars[0].clientWidth)return
  // Commands unavailable in the current mode keep their place, so the bars do not shift.
  const shop=$('toolbar').classList.contains('shop')
  for(const [id,n] of nodes){
   if(id==='specChoose'||n.matches('.mode72'))continue
   const hidden=n.firstElementChild.hidden&&!(id==='choose'&&!$('specChoose').hidden)
   const idle=hidden||outside&&id==='fold'||shop&&(n.matches('.export72')||['fold','clear','more','status','fill'].includes(id))
   n.classList.toggle('idle74',idle);n.inert=idle
  }
  for(const bar of bars)for(const g of bar.children){
   if(!g.config)continue
   g.classList.remove('empty72')
   const shown=[...g.querySelectorAll('.item72')].filter(el=>el.offsetWidth)
   if(!shown.length)g.classList.add('empty72')
   for(const el of g.querySelectorAll('.item72'))el.classList.toggle('first74',el===shown[0])
  }
  bars.forEach((bar,i)=>{
   const groups=[...bar.querySelectorAll('.group72')].filter(el=>el.offsetWidth)
   const sizeOf=g=>g.getBoundingClientRect().width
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
   const side=sharedSide59()
   const fallback=i%3===0?({left:0,center:.5,right:1}[side]||0):0
   let left=0,free=0
   const offsets=groups.map(g=>{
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
    const want=x==null?space*fallback:x*(room-sizeOf(g))-left
    left+=sizeOf(g)+gap
    return Math.max(0,Math.min(space,want))
   })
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
  })
 }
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
   n.classList.toggle('sepLeft73',prefs.left73.includes(id))
   n.classList.toggle('sepRight73',prefs.right73.includes(id))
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
    g.className='group72';g.config=config
    const grip=document.createElement('span')
    grip.className='grip72';grip.textContent='⠿';grip.draggable=true;grip.title='Перетащите блок · Кнопки можно перемещать отдельно'
    g.append(grip,...config.ids.map(id=>nodes.get(id)))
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
 function end(){
  moving=null
  main.querySelectorAll('.moving72,.before72,.after72,.target72').forEach(el=>el.classList.remove('moving72','before72','after72','target72'))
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
  bar.ondragover=e=>{
   if(!moving)return
   e.preventDefault();e.dataTransfer.dropEffect='move'
   const rect=bar.getBoundingClientRect()
   if(e.clientX<rect.left+22)bar.scrollLeft-=24
   if(e.clientX>rect.right-22)bar.scrollLeft+=24
   main.querySelectorAll('.before72,.after72,.target72').forEach(el=>el.classList.remove('before72','after72','target72'))
   const target=(moving.item&&e.target.closest('.item72'))||e.target.closest('.group72')
   if(target){
    const r=target.getBoundingClientRect()
    target.classList.add(e.clientX<r.left+r.width/2?'before72':'after72')
   }else bar.classList.add('target72')
  }
  bar.ondrop=e=>{
   if(!moving)return
   e.preventDefault();e.stopPropagation()
   const {g,item,offset}=moving,hit=e.target.closest('.group72'),button=e.target.closest('.item72')
   end()
   if(item&&button===item||!item&&g===hit)return
   const id=item?.dataset.tool
   const movingIds=item?related(id):g.config.ids
   if(item&&button&&movingIds.includes(button.dataset.tool))return
   if(item){
    for(const row of prefs.rows)for(const config of row){
     if(movingIds.includes(config.pin73?.id))delete config.pin73
     config.ids=config.ids.filter(k=>!movingIds.includes(k))
    }
   }
   else prefs.rows[+g.parentNode.dataset.level]=prefs.rows[+g.parentNode.dataset.level].filter(x=>x!==g.config)
   if(item&&hit){
    const dest=hit.config.ids
    const r=button?.getBoundingClientRect()
    const after=button&&e.clientX>=r.left+r.width/2
    const adjacent=button?related(button.dataset.tool):[]
    const slots=dest.map((k,j)=>adjacent.includes(k)?j:-1).filter(j=>j>=0)
    const index=slots.length?(after?slots.at(-1)+1:slots[0]):0
    dest.splice(index,0,...movingIds)
    const edge=(r?(after?r.right:r.left):hit.getBoundingClientRect().left)
    const x=(edge-bar.getBoundingClientRect().left-6+bar.scrollLeft)/Math.max(1,bar.clientWidth-12-item.offsetWidth)
    hit.config.pin73={id,x:Math.min(1,Math.max(0,x))}
   }else{
    const row=prefs.rows[i]
    const before=[...bar.querySelectorAll('.group72')].find(el=>{
     const r=el.getBoundingClientRect()
     return el!==g&&r.width&&r.left+r.width/2>e.clientX
    })
    const x=Math.min(1,Math.max(0,(e.clientX-bar.getBoundingClientRect().left-6-offset+bar.scrollLeft)/Math.max(1,bar.clientWidth-12-(item||g).offsetWidth)))
    row.splice(before?row.indexOf(before.config):row.length,0,{ids:movingIds,x})
   }
   prefs.rows=prefs.rows.map(row=>row.filter(config=>config.ids.length))
   rebuild()
  }
  bar.addEventListener('contextmenu',e=>{
   e.preventDefault();e.stopImmediatePropagation()
   const id=e.target.closest('.item72')?.dataset.tool
   const title=k=>labels[k]+(drawing.includes(k)?' · Чертежи':k==='specChoose'?' · СП':'')
   const actions=[]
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
    for(const k of prefs.hidden)actions.push(['Показать · '+title(k),()=>{prefs.hidden=prefs.hidden.filter(t=>t!==k);rebuild()}])
    if(prefs.hidden.length)actions.push(null)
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
 const changes=new MutationObserver(schedule)
 changes.observe(main,{attributes:true,attributeFilter:['class']})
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

