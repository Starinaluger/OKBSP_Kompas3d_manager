// A component under the mouse in «Объём» (the user's request of 2026-12-30): the right button hides it or cuts it alone, the hidden ones stand
// in a list. A whole row is put out by its eye (99-eye200.js), one of several equal places is kept in
// look.eyeOne200 = {project:{uid of the assembly on the screen:{uid of the row:[numbers of the places]}}}.
const solidName200=r=>r?.name||r?.mark||'Компонент'
// With «СБ» pressed the kinds chosen by the chips stay in «Объём» and those taken out by the right button go away (the user's request of
// 2026-12-30). The chips of the open structures count, of «СБ» itself and the counters «Сборки» and «Детали» between the halves.
const solidTypes200=['Сборки','Детали','Крепёж','ПКИ']
// The filters of the columns count too (04-filters.js). The remarks («Расхождения») are not a filter of a column.
function solidColumns200(){
 return Object.entries(filters).filter(([k])=>!['chips182','quick','nameCheck'].includes(k))
}
function columnPass200(r,k,s){
 return k==='mass'?massPass34(r,s):k==='owner44'?ownerMatch44(r,s):k==='parentName'?matchOwner33(r,s):s.has(filterValue(r,k))||k==='type'&&s.has('ИЗВ')&&chipHit182(r,'ИЗВ')
}
function solidKinds200(views){
 const list=[],add=(set,quick,columns=[],side=1)=>{
  const on=solidTypes200.filter((c,i)=>set?.has(c)||i<2&&quick?.has(i)),off=solidTypes200.filter(c=>set?.has('не:'+c))
  if(on.length||off.length||columns.length)list.push({on,off,columns:columns.map(([k,s])=>[k,[...s]]),
   /** For the rows of every component: does it stay? */
   test:paths=>inSide200(side,()=>columns.map(([k,s])=>{
    // What lies in a bought assembly is bought. A filter that keeps assemblies only keeps what is inside of them.
    const own=paths.map(rows=>columnPass200(k==='type'?solidOwn200(rows):rows.at(-1),k,s))
    return own.includes(true)?own:paths.map(rows=>rows.some(r=>columnPass200(r,k,s)))
   }))})
 }
 for(const v of views){
  if(v==='sb'||stripOf200(v))add(findChips200(v))
  else if(v==='tree'||v==='tree2'){
   const n=v==='tree2'?2:1
   inSide200(n,()=>{
    // In the free volume a positive tree chip highlights matches. In СБ it isolates them as before.
    const chips=views.includes('sb')?filters.chips182:new Set([...(filters.chips182||[])].filter(c=>c.startsWith('не:')))
    add(chips,filters.quick,solidColumns200(),n)
   })
  }
 }
 return list
}
/** The row that says what a component is: the bought assembly it lies in, else its own. */
const solidOwn200=rows=>rows.find(r=>purchaseKinds.includes(kind(r))||typeKey64(r)==='other')||rows.at(-1)
const solidKindNames200={fastener:'Крепёж',bought:'ПКИ',other:'Прочие',virtual:'Виртуальные',sub:'Сборки',root:'Сборки',part:'Детали'}
/** For every component: null or what has put it out, {k: the depth in the path, row, n: the number of the place when only it is out, kind: its type when the chips or the filters put it out}. */
function solidOut200(groups,root,kinds=[]){
 const out=solidEyes200(groups,root)
 if(!kinds.length||!groups?.length)return out
 const paths=groups.map(([,path])=>{const rows=path.filter(id=>id!==root?.id).map(id=>data[id]).filter(Boolean);return rows.length?rows:[data[path.at(-1)]||root]})
 for(const x of kinds){
  const stays=x.test(paths)
  paths.forEach((rows,i)=>{
   if(out[i])return
   const hit=c=>rows.some(r=>chipHit182(r,c)),off=x.off.find(hit)
   if(off||x.on.length&&!x.on.some(hit)||stays.some(s=>!s[i]))out[i]={k:groups[i][1].length-1,row:rows.at(-1),kind:off||solidKindNames200[typeKey64(solidOwn200(rows))]||'Детали'}
  })
 }
 return out
}
// The types put out by the chips and the filters stand in a list on the picture, a slider by each lets them be seen through (the user's
// request of 2026-12-30). look.solidFade200 = {type: transparency in per cent}; 100, not seen at all, is not kept.
const solidFade200=kind=>look.solidFade200?.[kind]??100
// What the eye or the menu has put out has a slider of its own: by the row, a single place also by its number.
const solidFadeKey200=x=>x.kind||'uid:'+x.row.uid+(x.n!=null?'-'+x.n:'')
/** The slider of a row {key}: the number beside it, the picture. */
function solidFadeTo200(input,row,key,draw){
 const n=+input.value
 ;(look.solidFade200??={})[key]=n
 if(n===100)delete look.solidFade200[key]
 row.querySelector('i').textContent=n+' %';row.classList.toggle('seen200',n<100);draw()
}
/** view: {fade()} draws anew. paint(out) returns how many types are put out. */
function solidFades200(place,view){
 const panel=document.createElement('aside')
 panel.className='fades200';panel.hidden=true
 place.append(panel)
 let was=''
 panel.addEventListener('input',e=>{
  const label=e.target.closest('label')
  solidFadeTo200(e.target,label,label.dataset.kind,view.fade)
 })
 panel.addEventListener('change',()=>savePrefs())
 return {
  paint(out){
   const by=new Map()
   for(const x of out)if(x?.kind)by.set(x.kind,(by.get(x.kind)||0)+1)
   const now=JSON.stringify([...by].map(([k,n])=>[k,n,solidFade200(k)]))
   if(now===was)return by.size
   was=now;panel.hidden=!by.size
   panel.innerHTML='<b title="Чипсами и фильтрами «Структуры»">Погашено</b>'+[...by].map(([k,n])=>'<label data-kind="'+k+'" class="'+(solidFade200(k)<100?'seen200':'')+'" title="Прозрачность: 100 % — не видно, 0 % — видно целиком"><span>'+k+' · '+n+'</span><input type="range" min="0" max="100" step="5" value="'+solidFade200(k)+'" aria-label="Прозрачность · '+k+'"><i>'+solidFade200(k)+' %</i></label>').join('')
   return by.size
  }
 }
}
/** «Линии на скрытых»: how strong the lines are, 0: none. look.solidPaleFade200 is their transparency in per cent. */
const solidPale200=()=>look.solidPaleEdges200?1-(look.solidPaleFade200??10)/100:0
/** Both switches of lines, in every open preview and in its menu «Вид». */
function solidLines200(){
 for(const strip of Object.values(strips200)){
  for(const [k,on] of [['edges',look.solidEdges200!==false],['pale',!!look.solidPaleEdges200]])strip.box?.querySelector('[data-look200='+k+']')?.setAttribute('aria-pressed',String(on))
  strip.dock?.solid200?.edges(look.solidEdges200!==false,solidPale200())
 }
 for(const row of document.querySelectorAll('.pale200'))solidPalePaint200(row)
}
function solidPalePaint200(row){
 const [tick,range]=row.querySelectorAll('input'),n=look.solidPaleFade200??10
 tick.checked=!!look.solidPaleEdges200;range.value=n;row.classList.toggle('off200',!tick.checked)
 row.querySelector('i').textContent=n+' %'
}
/** The row under the hidden ones. Returns (seen) => shows it. */
function solidPaleRow200(place){
 const row=document.createElement('div')
 row.className='pale200';row.hidden=true
 row.innerHTML='<label title="Рёбра у скрытых деталей, пока они видны сквозь прозрачность"><input type="checkbox"><span>Линии на скрытых</span></label><input type="range" min="0" max="95" step="5" aria-label="Прозрачность линий" title="Прозрачность линий: 0 % — самые заметные"><i></i>'
 place.append(row);solidPalePaint200(row)
 row.addEventListener('input',e=>{
  if(e.target.type==='checkbox')look.solidPaleEdges200=e.target.checked
  else{look.solidPaleFade200=+e.target.value;look.solidPaleEdges200=true}
  solidLines200()
 })
 row.addEventListener('change',()=>savePrefs())
 return seen=>{row.hidden=!seen}
}
function solidEyes200(groups,root){
 const ones=look.eyeOne200?.[snapshot?.project]?.[root?.uid],seen={}
 return (groups||[]).map(([,path])=>{
  const id=path.at(-1),r=data[id],n=seen[id]=(seen[id]??-1)+1,k=path.findIndex(x=>eyeOff200(data[x])||eyeLone200(data[x]))
  return k>=0?{k,row:data[path[k]]}:ones?.[r?.uid]?.includes(n)?{k:path.length-1,row:r,n}:null
 })
}
/** place: the tab «Скрыто». view: {fade(), groups(), root(), out(), outline(list), picks(), unpick(), section(list, name), uncut(list), cut(i), isolate(list), reread(row)} of the preview. */
function solidParts200(host,place,view){
 const panel=document.createElement('section')
 panel.className='outs200';panel.hidden=true
 panel.innerHTML='<b><span>Скрыто</span><button type="button" data-all>Вернуть все</button></b><div></div>'
 place.append(panel)
 const list=panel.lastChild
 let items=[]
 const ones=()=>((look.eyeOne200??={})[snapshot.project]??={})[view.root().uid]??={}
 function keep(mine){
  const all=look.eyeOne200,project=all[snapshot.project],uid=view.root().uid
  for(const k in mine)if(!mine[k].length)delete mine[k]
  if(!Object.keys(mine).length)delete project[uid]
  if(!Object.keys(project).length)delete all[snapshot.project]
 }
 function one(r,n,off){
  const mine=ones(),was=mine[r.uid]||[]
  mine[r.uid]=off?[...was,n]:was.filter(x=>x!==n)
  keep(mine);savePrefs();window.dispatchEvent(new Event('eye200'))
 }
 // Several at once: a row goes out whole when all its places are chosen, else only the chosen ones.
 function these(list){
  const by=new Map(),groups=view.groups(),rows=[],mine=ones()
  groups.forEach(([,path],i)=>{const id=path.at(-1);if(!by.has(id))by.set(id,[]);by.get(id).push(i)})
  for(const [id,places] of by){
   const got=places.flatMap((i,n)=>list.includes(i)?[n]:[]),r=data[id]
   if(!got.length||!r)continue
   if(got.length===places.length)rows.push(r);else mine[r.uid]=[...new Set([...(mine[r.uid]||[]),...got])]
  }
  keep(mine);view.unpick()
  if(rows.length)eyeTurn200(rows,true)
  else{savePrefs();window.dispatchEvent(new Event('eye200'))}
 }
 function all(){
  const rows=items.filter(x=>x.n==null).map(x=>x.row),single=items.filter(x=>x.n!=null)
  if(single.length){const mine=ones();for(const x of single)delete mine[x.row.uid];keep(mine)}
  if(rows.length)eyeTurn200(rows,false)
  else{savePrefs();window.dispatchEvent(new Event('eye200'))}
 }
 function paint(){
  const by=new Map()
  view.out().forEach((x,i)=>{
   if(!x||x.kind)return
   const key=x.row.id+(x.n!=null?'-'+x.n:''),kept=by.get(key)
   if(kept)kept.places.push(i);else by.set(key,{...x,places:[i]})
  })
  items=[...by.values()]
  panel.hidden=!items.length
  if(!items.length){view.outline(null);return 0}
  list.innerHTML=items.map(x=>{const n=solidFade200(solidFadeKey200(x)),name=esc(solidName200(x.row));return '<div class="'+(n<100?'seen200':'')+'"><span title="'+name+'">'+name+(x.row.a?' · сборка':x.places.length>1?' · '+x.places.length+' шт.':'')+'</span><input type="range" min="0" max="100" step="5" value="'+n+'" title="Прозрачность: 100 % — не видно, 0 % — видно целиком" aria-label="Прозрачность · '+name+'"><i>'+n+' %</i><button type="button" data-back title="Вернуть" aria-label="Вернуть">'+icon('mHide200')+'</button></div>'}).join('')
  return items.length
 }
 const at=e=>items[[...list.children].indexOf(e.target.closest('.outs200>div>div'))]
 panel.addEventListener('input',e=>{const x=at(e);if(x)solidFadeTo200(e.target,e.target.parentNode,solidFadeKey200(x),view.fade)})
 panel.addEventListener('change',()=>savePrefs())
 panel.addEventListener('click',e=>{
  e.stopPropagation()
  if(e.target.closest('[data-all]')){view.outline(null);return all()}
  const x=e.target.closest('[data-back]')&&at(e)
  if(!x)return
  view.outline(null)
  if(x.n!=null)one(x.row,x.n,false);else eyeTurn200([x.row],false)
 })
 panel.addEventListener('pointerover',e=>view.outline(at(e)?.places||null))
 panel.addEventListener('pointerleave',()=>view.outline(null))
 panel.addEventListener('contextmenu',e=>{
  e.preventDefault();e.stopPropagation();const x=at(e)
  if(x)openMenu(e,solidName200(x.row),[['Карточка объекта (граф)…',()=>showGraph200(x.row)],['Показать в дереве',()=>row(x.row)]],null)
 })
 // The row of the part in «Структура»: opened in the other half when it is in none.
 function row(r){
  if(!['main','other'].some(w=>halfView200(w)==='tree'))chooseView190(halves190.main.contains(host)?'other':'main','tree')
  selectInTree180(r)
 }
 return {
  paint,
  /** i: the component under the mouse, more: the menu of the picture itself. */
  menu(e,i,more,except=null){
   const groups=view.groups(),id=groups[i][1].at(-1),r=data[id],same=groups.flatMap(([,path],k)=>path.at(-1)===id?[k]:[]),name=solidName200(r)
   if(!r)return more()
   const picks=view.picks()
   if(picks.length>1&&picks.includes(i)){
    const list=[...picks],cut=list.some(view.cut)
    return openMenu(e,'Выбрано деталей · '+list.length,[
     ...(except?[except,null]:[]),
     ['Скрыть выбранные',()=>these(list)],
     ['Изолировать выбранные',()=>view.isolate(list)],
     ['Сечение выбранных вместе',()=>{view.unpick();view.section(list,name+' и ещё '+(list.length-1))}],
     ...(cut?[['Убрать сечения выбранных',()=>view.uncut(list)]]:[]),
     ['Снять выбор',view.unpick]],null)
   }
   openMenu(e,name,[
    ...(except?[except,null]:[]),
    ...(same.length>1?[['Скрыть только этот',()=>one(r,same.indexOf(i),true)],['Скрыть все такие · '+same.length,()=>eyeTurn200([r],true)]]:[['Скрыть',()=>eyeTurn200([r],true)]]),
    ['Изолировать',()=>view.isolate([i])],
    [view.cut(i)?'Ещё одно сечение детали':'Сечение детали',()=>view.section([i],name)],
    ...(view.cut(i)?[['Убрать сечения детали',()=>view.uncut([i])]]:[]),
    ...(items.length?[['Вернуть все скрытые · '+items.length,all]]:[]),
    null,['Карточка объекта (граф)…',()=>showGraph200(r)],['Показать в дереве',()=>row(r)],['Перечитать деталь',()=>view.reread(r),!r.file||watchOn200,'',r.file?'':'лежит внутри сборки'],['Открыть в КОМПАСе',()=>openFile(r.file),!r.file||watchOn200],
    null,['Меню картинки…',more]],null)
  }
 }
}
/** The tabs of the panel at the right (the user's request of 2026-12-30): one is open or none, a press on the open one folds it. */
function solidTabs200(side){
 const bar=document.createElement('nav');bar.className='tabs200';bar.setAttribute('role','tablist');bar.hidden=true;side.append(bar)
 let now=null
 function open(t){
  if(now===t)return
  const was=now;now=t;side.classList.toggle('open200',!!t)
  for(const x of [was,t])if(x){x.panel.hidden=x!==t;x.button.setAttribute('aria-selected',String(x===t))}
  was?.turn?.(false);t?.turn?.(true)
 }
 return {
  /** turn(on): the tab has been opened or folded. */
  add(title,tip,panel,turn){
   const button=document.createElement('button'),t={button,panel,turn}
   button.type='button';button.title=tip;button.setAttribute('role','tab');button.setAttribute('aria-selected','false');button.innerHTML='<span>'+title+'</span><i></i>'
   panel.hidden=true;panel.dataset.title200=title;panel.setAttribute('role','tabpanel');bar.append(button);side.append(panel)
   button.onclick=e=>{e.stopPropagation();open(now===t?null:t)}
   return {get on(){return now===t},count(n){button.lastChild.textContent=n||''},show(on){button.hidden=!on;if(!on&&now===t)open(null)},close(){if(now===t)open(null)}}
  },
  show(on){bar.hidden=!on;if(!on)open(null)}
 }
}
/** What the search of «Структура» (and of «Просмотр» with «СБ») finds, by the numbers of the components; null: no query, []: no visible matches.
 * What lies in a found assembly is found too. */
function solidFound200(groups,root,views,hidden){
 // Match each row once per query, even when a screw occurs hundreds of times.
 let matches=null,drawn
 for(const v of views){
  const q=findText200(v).trim().toLowerCase(),position=!v.startsWith('tree')&&/^[0-9]{1,3}$/.test(q)
  const chips=!views.includes('sb')&&v.startsWith('tree')?solidTypes200.filter(c=>findChips200(v).has(c)):[]
  const text=position||q.length>=2
  if(!text&&!chips.length)continue
  const hits=new Map()
  matches??=new Set()
  inSide200(v==='tree2'?2:1,()=>{
   const test=id=>{
    if(id===root?.id||!data[id])return false
    if(!hits.has(id))hits.set(id,position?data[id].parent===root?.id&&String(data[id].pos130)===q:!!findIn200(data[id],q,drawn??=drawings88()))
    return hits.get(id)
   }
   groups.forEach(([,path],i)=>{
    if(hidden.has(i)||text&&!path.some(test))return
    if(chips.length&&!path.some(id=>id!==root?.id&&data[id]&&chips.some(c=>chipHit182(data[id],c))))return
    matches.add(i)
   })
  })
 }
 return matches&&[...matches].sort((a,b)=>a-b)
}
/** The rows of the components chosen in the picture are chosen in «Структура» too: its branches open, the filters stay. The row the picture
 * itself follows (anchor) is left alone, so the picture does not change. */
function solidTree200(ids){
 if(window.apart200?.()||twoStrips200())return
 const quiet=Object.values(strips200).map(s=>[s,s.quiet])
 for(const [s] of quiet)s.quiet=true
 try{
  const was=anchor;clearSelection();anchor=was
  for(const id of ids)selected.add(id)
  const views=['main','other'].map(halfView200).filter(v=>/^tree/.test(v)),last=data[ids.at(-1)];let away=0
  const graph=last&&graphVolume200()
  if(graph){
   anchor=last.id
   graph.force200=null
   $('graphPanel200').hold200=null
   webPanel200()
  }
  for(const v of new Set(views))inSide200(v==='tree2'?2:1,()=>{
   if(flat)return
   let open=false
   for(const id of ids)for(let p=data[data[id]?.parent];p;p=data[p.parent])if(foldSet.delete(p.id))open=true
   if(open)renderOwn200()
  })
  sync()
  for(const v of new Set(views))inSide200(v==='tree2'?2:1,()=>{
   const line=id=>$('rows').querySelector('tr[data-id="'+id+'"]'),tr=last&&line(last.id)
   away=Math.max(away,ids.filter(id=>!line(id)).length)
   if(tr)centerRow200(tr)
  })
  if(views.length)noteStatus(away?'Не видно из-за фильтра или поиска: '+away:'')
 }finally{for(const [s,q] of quiet)s.quiet=q}
}
// «Материалы»: the colours of the palette (Палитра.json, Настройки → «Покраска») by the same rule as «Покрасить по материалу» (paletteMatch,
// 13-paint-settings.js), the optics is seen through. Only on the screen: the models are not changed.
let solidPaintOn200=true
try{solidPaintOn200=localStorage.okbspSolidPaint!=='0'}catch{}
function solidTint200(rows,p){
 const spare=p.rules.find(x=>x.id==='unknown'),made=new Map()
 return rows.map(r=>{
  const rule=r&&paletteMatch(r,p)||spare
  if(!rule||!/^#[a-f0-9]{6}$/i.test(rule.hex))return null
  // One object for one rule: the drawing joins the neighbours by it.
  if(!made.has(rule))made.set(rule,{rgb:[1,3,5].map(i=>parseInt(rule.hex.slice(i,i+2),16)/255),glass:Math.min(.9,Math.max(0,(p.profiles[rule.profile]?.[5]||0)/100))})
  return made.get(rule)
 })
}
/** view: {groups(), row(), tint(list)} of the preview. */
function solidPaint200(tools,view){
 const button=document.createElement('button')
 button.type='button';button.dataset.paint200='';button.textContent='Материалы';button.title='Красить по палитре материалов, оптика прозрачная. Файлы не меняются'
 tools.insertBefore(button,tools.querySelector('output'))
 let turn=0
 async function set(){
  const at=++turn,row=view.row()
  button.setAttribute('aria-pressed',String(solidPaintOn200))
  if(!row||!solidPaintOn200)return view.tint(null)
  try{
   const p=await request('/palette')
   if(at===turn&&row===view.row())view.tint(solidTint200(view.groups()?.length?view.groups().map(([,path])=>data[path.at(-1)]):[row],p))
  }catch{if(at===turn)view.tint(null)}
 }
 button.onclick=()=>{
  solidPaintOn200=!solidPaintOn200
  try{localStorage.okbspSolidPaint=solidPaintOn200?'1':'0'}catch{}
  set()
 }
 return {set}
}

// Keep every tool mounted when folded. Coordinates are local to this 3D viewport.
function solidFloats200(host,side,tools,slider,bar){
 const boxes=[]
 function fit(box,dx=0,dy=0){
  if(!box.offsetWidth||!host.offsetWidth)return
  const a=host.getBoundingClientRect(),b=box.getBoundingClientRect()
  const clamp=(v,min,max)=>Math.max(min,Math.min(v,Math.max(min,max)))
  const x=clamp(b.left+dx,a.left+4,a.right-b.width-4)
  const y=clamp(b.top+dy,a.top+4,a.bottom-b.height-4)
  box.dx+=(x-b.left)*host.offsetWidth/a.width
  box.dy+=(y-b.top)*host.offsetHeight/a.height
  box.style.translate=box.dx+'px '+box.dy+'px'
 }
 const resize=new ResizeObserver(()=>{for(const box of boxes)if(box.moved)fit(box)})
 resize.observe(host);resize.observe(bar)
 function wrap(body,title,kind){
  const box=document.createElement('aside'),head=document.createElement('div'),button=document.createElement('button')
  box.className='float3d200 '+kind
  head.className='grip3d200'
  head.title='Перетащите панель · двойной щелчок вернёт на место'
  const label=document.createElement('span')
  label.textContent=title;button.type='button'
  head.append(label,button);body.before(box);box.append(head,body)
  boxes.push(box);resize.observe(box)
  const reset=()=>{box.dx=box.dy=0;box.moved=false;box.style.translate=''}
  reset()
  function fold(on){
   const at=box.moved&&box.getBoundingClientRect()
   box.classList.toggle('fold3d200',on)
   button.setAttribute('aria-expanded',String(!on))
   button.title=(on?'Развернуть · ':'Свернуть · ')+title
   button.setAttribute('aria-label',button.title)
   button.textContent=on?'▸':'−'
   if(at){const b=box.getBoundingClientRect();fit(box,at.left-b.left,at.top-b.top)}
  }
  fold(false)
  button.onclick=e=>{e.stopPropagation();fold(!box.classList.contains('fold3d200'))}
  head.ondblclick=e=>{e.stopPropagation();if(!button.contains(e.target))reset()}
  head.onclick=e=>e.stopPropagation()
  box.addEventListener('pointerdown',()=>{
   for(const other of boxes)other.classList.toggle('front3d200',other===box)
  },true)
  let drag
  head.onpointerdown=e=>{
   if(e.button||button.contains(e.target)||drag)return
   e.stopPropagation();e.preventDefault()
   const b=box.getBoundingClientRect()
   drag={id:e.pointerId,x:e.clientX-b.left,y:e.clientY-b.top}
   head.setPointerCapture(e.pointerId)
  }
  head.onpointermove=e=>{
   if(drag?.id!==e.pointerId)return
   const b=box.getBoundingClientRect()
   box.moved=true
   fit(box,e.clientX-drag.x-b.left,e.clientY-drag.y-b.top)
  }
  head.onlostpointercapture=()=>{drag=null}
 }
 wrap(side.querySelector('.low200'),'Сечения','cutBox200')
 for(const panel of side.querySelectorAll('[role=tabpanel]'))wrap(panel,panel.dataset.title200,'tabBox200')
 wrap(tools.querySelector('output'),'Измерение','readBox200')
 wrap(slider,'Взрыв-схема','readBox200')
 wrap(host.querySelector('.about200'),'Справка по объёму','helpBox200')
}
