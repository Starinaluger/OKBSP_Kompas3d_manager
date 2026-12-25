// The commands of a table in its own half (docs/MAP-SPACES.md, stage 2). «Структура» and «Чертежи» have a line of buttons under
// their search; the other views have none and get that height back. The common commands stay in one bar over the halves
// (common200, 20-layout.js; fitCommon200, 20-position.js).
// A button here is not a second command: it presses the button of always ($('nameCheck'), $('dwSave')…) in the side of its
// half, so the code of the commands, their checks and dialogs are the same. Each half says its own state («Дерево» here,
// «Список» there). The order, the hidden buttons and the dividers are look.tools200[tree|dw]; until something is changed they
// are read from the three bars of the user (look.bars72), which are never written from here.
const localTools200=new Set(['flat','owner44','fold','layers98','nameCheck','excel','fill','more','status','dwGrouping','dwOwners','dwFoldAll','dwOnly','dwEditedOnly','dwReplace49','dwStamp130','dwFill33','dwCloseDocs','dwRead','dwFill','dwRevert72','dwSave'])
// Without the line of buttons in the halves (look.split200=false) «Дерево | ⇕ | Слои» stand in the header of each half, mirrored
// about the border (the user's request 2026-12-24), and leave the bar above (20-position.js). A half without a table keeps their
// place, so the header does not jump when its view is changed.
const press200=id=>()=>$(id).click()
// id, the full and the short caption, the sign, whether it is on, what it does; spill is the turn to go to «Ещё» (0 never).
const toolSet200={
 tree:[
  {id:'flat',text:()=>flat?'Список':'Дерево',icon:()=>flat?'list':'tree',tip:()=>flat?'Показать деревом · только в этой половине':'Показать списком · только в этой половине',run:toggleFlat200,spill:0},
  {id:'fold',text:()=>foldSet.structure&&foldSet.size?'Развернуть всё':'Свернуть всё',short:()=>foldSet.structure&&foldSet.size?'Разверн.':'Свернуть',off:()=>flat,run:press200('fold'),spill:4,rare:true},
  {id:'squeeze',text:()=>'',icon:()=>'squeeze',name:'Компактный режим',tip:()=>'Компактный режим: строки в одну линию',on:()=>!look.rowsOpen80,run:()=>squeezeRows104(),spill:5},
  {id:'layers98',text:()=>'Слои',icon:()=>'layers',tip:()=>'Что показывать в строках этой половины',run:(view,button)=>openLayers200(view,button),spill:0},
  {id:'nameCheck',text:()=>filters.nameCheck?'Все строки ×':!nameTypes.size?'Проверка выкл.':'Расхождения · '+issues80.size,short:()=>filters.nameCheck?'Все ×':!nameTypes.size?'Выкл.':'Расх. · '+issues80.size,on:()=>!!filters.nameCheck,run:press200('nameCheck'),spill:2},
  {id:'izvNew200',text:()=>'Создать извещения',short:()=>'Извещ.',icon:()=>'mPlus200',tip:()=>selected.size?'Группа извещений по выделенным строкам':'Выделите строки с чертежами',off:()=>!selected.size,run:()=>izvCreate200(),spill:7},
  {id:'excel',text:()=>'Excel',icon:()=>'list',run:press200('excel'),menu:e=>$('excel').dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true,clientX:e.clientX,clientY:e.clientY})),spill:3},
  {id:'fill',text:()=>'Заливка',icon:()=>'fill',run:press200('fill'),spill:6},
  {id:'status',text:()=>$('status').textContent,label:true,name:'Счётчик выделения',spill:1}],
 dw:[
  {id:'dwGrouping',text:()=>$('dwGrouping').value==='list'?'Список':'Дерево',icon:()=>$('dwGrouping').value==='list'?'list':'tree',run:press200('dwGrouping'),spill:0},
  {id:'dwOwners',text:()=>$('dwOwners').textContent,short:()=>$('dwOwners').classList.contains('active')?$('dwOwners').textContent:'Вхожд. ▾',on:()=>$('dwOwners').classList.contains('active'),run:press200('dwOwners'),wheel:dir=>$('dwOwners').step111?.(dir),spill:7},
  {id:'dwFoldAll',text:()=>$('dwFoldAll').textContent,short:()=>$('dwFoldAll').textContent.replace(' все',''),run:press200('dwFoldAll'),spill:6},
  {id:'dwSqueeze',text:()=>'',icon:()=>'squeeze',name:'Компактные карточки',tip:()=>'Сжать или развернуть карточки чертежей',on:()=>document.querySelector('.squeeze104[data-for=dwFoldAll]')?.getAttribute('aria-pressed')==='true',run:()=>$('dwFoldAll').dispatchEvent(new MouseEvent('auxclick',{button:1})),spill:8},
  {id:'layers98',text:()=>'Слои',icon:()=>'layers',tip:()=>'Что показывать в строках чертежей',run:(view,button)=>openLayers200(view,button),spill:0},
  {id:'dwOnly',text:()=>'Замечания',short:()=>'Замеч.',name:'Только замечания',tip:()=>'Только чертежи с замечаниями',on:()=>$('dwOnly').checked,run:press200('dwOnly'),spill:9},
  {id:'dwEditedOnly',text:()=>'Изменённые',short:()=>'Измен.',name:'Только изменённые',tip:()=>'Только чертежи с неприменёнными правками',on:()=>$('dwEditedOnly').checked,run:press200('dwEditedOnly'),spill:10},
  {id:'dwStamp130',text:()=>'Штамп и ТТ…',short:()=>'Штамп',run:press200('dwStamp130'),spill:11},
  {id:'dwReplace49',text:()=>'Заменить',short:()=>'Замена',run:press200('dwReplace49'),spill:4},
  {id:'dwFill33',text:()=>'Заливка',run:press200('dwFill33'),spill:2},
  {id:'dwRead',text:()=>'Перечитать',short:()=>'Перечит.',run:press200('dwRead'),spill:5},
  {id:'dwFill',text:()=>'Обновить из моделей',short:()=>'Из моделей',run:press200('dwFill'),spill:3},
  {id:'dwCloseDocs',text:()=>$('dwCloseDocs').textContent,short:()=>$('dwCloseDocs').textContent.replace(' чертежи',''),run:press200('dwCloseDocs'),spill:1},
  {id:'dwRevert72',text:()=>'Вернуть всё',short:()=>'Вернуть',run:press200('dwRevert72'),spill:12},
  {id:'dwSave',text:()=>$('dwSave').textContent,short:()=>$('dwSave').textContent.replace('Применить и обновить','Применить'),run:press200('dwSave'),primary:true,spill:0}]
}
const toolKind200=view=>view==='tree'||view==='tree2'?'tree':view==='dw'?'dw':''
function toolPrefs200(kind){
 const all=toolSet200[kind].map(t=>t.id),own=look.tools200?.[kind]
 if(own)return {ids:[...own.ids.filter(id=>all.includes(id)),...all.filter(id=>!own.ids.includes(id))],hidden:own.hidden||[],seps:own.seps||[]}
 // «Дерево» and «Слои» first, as everybody looks for them; the rest as it stood on the bars, writing at the end.
 const old=look.bars72||{rows:[],hidden:[]},was=old.rows.flat().flatMap(g=>g.ids).filter(id=>all.includes(id)),head=all.filter(id=>['flat','dwGrouping','layers98'].includes(id))
 const tail=['dwRevert72','dwSave'].filter(id=>all.includes(id)),ids=[...head,...was.filter(id=>!head.includes(id)&&!tail.includes(id))]
 for(const [i,id] of all.entries())if(!ids.includes(id)&&!tail.includes(id))ids.splice(Math.max(0,ids.indexOf(all[i-1])+1),0,id)
 ids.push(...tail)
 return {ids,hidden:[...old.hidden.filter(id=>all.includes(id)),...toolSet200[kind].filter(t=>t.rare).map(t=>t.id)],seps:(old.left73||[]).filter(id=>all.includes(id))}
}
function keepTools200(kind,change){
 const now=toolPrefs200(kind)
 change(now);(look.tools200??={})[kind]=now
 savePrefs();syncTools200()
}
function splitBars200(on){
 if(on)delete look.split200;else look.split200=false
 savePrefs();$('modeBar55').place200?.();syncTools200()
}
function topBars200(on){
 if(on)delete look.topOff200;else look.topOff200=true
 savePrefs();$('modeBar55').place200?.();syncHalves190()
}
{
 const h=halves190
 h.tools=document.createElement('div')
 h.tools.className='halfBar190 tools200'
 h.tools.innerHTML=['other','main'].map(w=>'<div class="toolCell200" role="toolbar" aria-label="Команды этой половины" data-half190="'+w+'"></div>').join('<i></i>')
 h.rows.before(h.tools)
 panelWidth39()
 const cellOf=e=>e.target.closest('.toolCell200'),itemOf=e=>e.target.closest('[data-tool200]')
 const viewOf=cell=>halfView200(cell.dataset.half190)
 h.tools.addEventListener('click',e=>{
  const cell=cellOf(e),b=e.target.closest('button')
  if(!cell||!b)return
  if(b.matches('.moreTools200'))return moreTools200(cell,b)
  runTool200(cell,itemOf(e).dataset.tool200)
 })
 h.tools.addEventListener('contextmenu',e=>{
  const cell=cellOf(e),kind=cell&&toolKind200(viewOf(cell))
  if(!kind)return
  e.stopPropagation()
  toolMenu200(e,kind,itemOf(e)?.dataset.tool200)
 })
 let last=0
 h.tools.addEventListener('wheel',e=>{
  const cell=cellOf(e),id=itemOf(e)?.dataset.tool200,tool=id&&toolSet200[toolKind200(viewOf(cell))].find(t=>t.id===id)
  if(!tool?.wheel||e.ctrlKey||!e.deltaY)return
  e.preventDefault()
  if(e.timeStamp-last<90)return
  last=e.timeStamp;tool.wheel(Math.sign(e.deltaY))
 },{passive:false})
 // A button is dragged to its place in the line of its table.
 let moving=null
 const marks=()=>h.tools.querySelectorAll('.before72,.after72,.moving72').forEach(x=>x.classList.remove('before72','after72','moving72'))
 h.tools.addEventListener('dragstart',e=>{
  const item=itemOf(e)
  if(!item)return
  moving={id:item.dataset.tool200,kind:toolKind200(viewOf(cellOf(e)))}
  e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',moving.id);item.classList.add('moving72')
 })
 const target=e=>{const item=itemOf(e);return moving&&item&&item.dataset.tool200!==moving.id&&toolKind200(viewOf(cellOf(e)))===moving.kind?item:null}
 h.tools.addEventListener('dragover',e=>{
  const item=target(e)
  h.tools.querySelectorAll('.before72,.after72').forEach(x=>x.classList.remove('before72','after72'))
  if(!item)return
  e.preventDefault()
  const r=item.getBoundingClientRect();item.classList.add(e.clientX>r.left+r.width/2?'after72':'before72')
 })
 h.tools.addEventListener('drop',e=>{
  const item=target(e)
  if(!item)return
  e.preventDefault()
  const {id,kind}=moving,after=item.classList.contains('after72'),to=item.dataset.tool200
  moving=null;marks()
  keepTools200(kind,p=>{p.ids=p.ids.filter(x=>x!==id);p.ids.splice(p.ids.indexOf(to)+(after?1:0),0,id)})
 })
 h.tools.addEventListener('dragend',()=>{moving=null;marks()})
 const wide=new ResizeObserver(()=>{if(!wait200(syncTools200))syncTools200()})
 for(const cell of h.tools.querySelectorAll('.toolCell200'))wide.observe(cell)
 // The state of the buttons of always: captions with counts, unavailable commands.
 const seen=new MutationObserver(()=>syncTools200())
 for(const id of localTools200)if($(id))seen.observe($(id),{attributes:true,attributeFilter:['disabled','class','aria-pressed'],childList:true,characterData:true,subtree:true})
}
function runTool200(cell,id){
 const w=cell.dataset.half190,view=halfView200(w),tool=toolSet200[toolKind200(view)].find(t=>t.id===id)
 activeHalf190(w)
 inSide200(view==='tree2'?2:1,()=>tool.run(view,toolAt200(id,cell)))
 syncTools200()
}
// Where a list opened by a command stands: at its button, or at «Ещё» when the button did not fit.
function toolAt200(id,cell){
 for(const c of cell?[cell]:halves190.tools.querySelectorAll('.toolCell200')){
  const b=c.querySelector('[data-tool200="'+id+'"]:not([hidden])')
  if(b?.offsetWidth)return b
  if(b||c.querySelector('[data-tool200="'+id+'"]')){const more=c.querySelector('.moreTools200');if(more?.offsetWidth)return more}
 }
 return null
}
const toolName200=t=>t.name||t.text().replace(/ [▾…]$/,'')
function moreTools200(cell,button){
 const view=halfView200(cell.dataset.half190),set=toolSet200[toolKind200(view)],r=button.getBoundingClientRect()
 const list=[...cell.querySelectorAll('[data-tool200][hidden]')].map(x=>set.find(t=>t.id===x.dataset.tool200))
 inSide200(view==='tree2'?2:1,()=>openMenu({preventDefault(){},target:button,clientX:r.left,clientY:r.bottom+3},'Ещё',list.map(t=>[(t.on?.()?'✓ ':'')+(t.name||t.text()),()=>runTool200(cell,t.id),t.label||offTool200(t)])))
}
const offTool200=t=>t.off?t.off():!!$(t.id)?.disabled
function toolMenu200(e,kind,id){
 const p=toolPrefs200(kind),set=toolSet200[kind],name=x=>toolName200(set.find(t=>t.id===x)),tool=set.find(t=>t.id===id),actions=[]
 if(tool){
  if(tool.menu)actions.push(['Настройки Excel…',()=>tool.menu(e)],null)
  actions.push(['Скрыть кнопку',()=>keepTools200(kind,q=>{q.hidden=[...q.hidden,id]})])
  const has=p.seps.includes(id)
  actions.push([(has?'Убрать':'Добавить')+' разделитель слева',()=>keepTools200(kind,q=>{q.seps=has?q.seps.filter(x=>x!==id):[...q.seps,id]})],null)
 }
 actions.push(['Столбцы…',()=>$(kind==='dw'?'dwColumns':'choose').click()],null)
 for(const x of p.ids.filter(x=>p.hidden.includes(x)))actions.push(['Показать · '+name(x),()=>keepTools200(kind,q=>{q.hidden=q.hidden.filter(y=>y!==x)})])
 actions.push(null,['Вернуть обычный порядок кнопок',()=>{if(look.tools200)delete look.tools200[kind];savePrefs();syncTools200()},!look.tools200?.[kind]],['✓ Кнопки таблиц у каждой половины',()=>splitBars200(false)])
 openMenu(e,tool?name(id):kind==='dw'?'Кнопки «Чертежей»':'Кнопки «Структуры»',actions)
}
// Many calls in a row make one drawing; the timer is for a hidden window.
var toolsWait200=false
function syncTools200(){
 if(toolsWait200)return
 toolsWait200=true
 const go=()=>{if(!toolsWait200)return;toolsWait200=false;inSide200(1,drawTools200)}
 requestAnimationFrame(go);setTimeout(go,90)
}
function drawHalfTools200(){
 const on=look.split200===false&&!!snapshot?.project
 document.body.classList.toggle('ownTools200',on)
 for(const box of halves190.bar.querySelectorAll('.halfTools200')){
  box.hidden=!on
  if(!on)continue
  const view=halfView200(box.parentNode.dataset.half190),kind=toolKind200(view),set=toolSet200[kind||'tree']
  const html=inSide200(view==='tree2'?2:1,()=>(kind==='dw'?['dwGrouping','dwSqueeze','layers98']:['flat','squeeze','layers98']).map(id=>{
   const t=set.find(t=>t.id===id),ready=!!kind||id==='layers98'&&!!stripOf200(view),text=kind||id==='layers98'?t.text():'Дерево',pressed=kind&&t.on?.()
   const tip=ready?kind?t.tip?.()||tips129[id]||t.name||text:'Контроль ошибок на листах':'У этого вида нет таблицы'
   return '<button type="button" data-tool200="'+id+'"'+(ready?'':' disabled')+(kind&&t.on?' aria-pressed="'+!!pressed+'"':'')+' title="'+esc(tip)+'" aria-label="'+esc(t.name||text)+'">'+icon(kind||id!=='flat'?t.icon():'tree')+(id.toLowerCase().includes('squeeze')?'':'<span>'+esc(text)+'</span>')+'</button>'
  }).join(''))
  if(box.html200===html)continue
  const focus=box.contains(document.activeElement)&&document.activeElement.dataset.tool200
  box.html200=html;box.innerHTML=html
  if(focus)box.querySelector('[data-tool200="'+focus+'"]')?.focus({preventScroll:true})
 }
}
function pressHalfTool200(button){
 const head=button.closest('.halfHead190'),view=halfView200(head.dataset.half190)
 if(toolKind200(view))runTool200(head,button.dataset.tool200)
 else openLayers200(view,button)
}
function drawTools200(){
 drawHalfTools200()
 const h=halves190,on=look.split200!==false&&!!snapshot?.project
 for(const cell of h.tools.querySelectorAll('.toolCell200')){
  const w=cell.dataset.half190,view=w==='main'&&!look.dock36?'':halfView200(w),kind=on?toolKind200(view):''
  // The path above the table stands under the buttons.
  h.rows.querySelector('[data-half190='+w+']').classList.toggle('low200',!!kind)
  if(!kind){if(cell.html200!==''){cell.html200='';cell.innerHTML=''}continue}
  const p=toolPrefs200(kind),set=new Map(toolSet200[kind].map(t=>[t.id,t]))
  const html=inSide200(view==='tree2'?2:1,()=>p.ids.filter(id=>!p.hidden.includes(id)).map(id=>{
   const t=set.get(id),text=t.text(),short=t.short?.()||text,on=t.on?.(),sign=t.icon?icon(t.icon()):'',sep=p.seps.includes(id)?' class="sep200"':''
   if(t.label)return text?'<span data-tool200="'+id+'" draggable="true"'+sep+'><small>'+esc(text)+'</small></span>':''
   const tip=t.tip?.()||(tips129[id]||t.name||text)
   return '<span data-tool200="'+id+'" draggable="true"'+sep+'><button type="button"'+(t.primary?' class="primary"':'')+(on==null?'':' aria-pressed="'+on+'"')+(offTool200(t)?' disabled':'')+' title="'+esc(tip)+'" aria-label="'+esc(t.name||text)+'">'+sign+(text?'<span>'+esc(text)+'</span><i>'+esc(short)+'</i>':'')+'</button></span>'
  }).join('')+'<button type="button" class="moreTools200" hidden title="Команды, которым не хватило места">Ещё ▾</button>')
  if(cell.html200!==html){
   // A button pressed by the keyboard keeps the focus.
   const focus=cell.contains(document.activeElement)&&document.activeElement.closest('[data-tool200]')?.dataset.tool200
   cell.html200=html;cell.innerHTML=html;cell.fit200=''
   if(focus)cell.querySelector('[data-tool200="'+focus+'"] button')?.focus({preventScroll:true})
  }
  fitTools200(cell,set)
 }
 h.panel.classList.toggle('tooled200',on&&halfView200('other')==='tree')
 dwPanel.classList.toggle('tooled200',on)
 twoPanel200().classList.toggle('tooled200',on)
}
// The full captions, then the short ones, then the commands of the lowest turn go to «Ещё».
function fitTools200(cell,set){
 const width=cell.clientWidth
 if(!width||cell.fit200===width)return
 cell.fit200=width
 const more=cell.querySelector('.moreTools200'),items=[...cell.querySelectorAll('[data-tool200]')],over=()=>cell.scrollWidth>cell.clientWidth
 cell.classList.remove('short200');more.hidden=true
 for(const x of items)x.hidden=false
 if(!over())return
 cell.classList.add('short200')
 for(const x of items.filter(x=>set.get(x.dataset.tool200).spill).sort((a,b)=>set.get(a.dataset.tool200).spill-set.get(b.dataset.tool200).spill)){
  if(!over())break
  x.hidden=true;more.hidden=false
 }
}
syncTools200()
