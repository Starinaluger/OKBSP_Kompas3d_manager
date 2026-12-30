// «Пространства»: named pairs of views with their own look (docs/MAP-SPACES.md, stage 3). A row of buttons over the workspace.
// look.spaces200 = {items:[{id,name,left,right,pin,kept}],active}. left and right are the views as they stand on the screen,
// two «Структуры» are tree and tree. kept is the look the space had when it was left: columns, buttons, layers, the width of
// the halves, their link. Only settings are kept, never a file, a row or a project, so a space works in any project.
// The pair of a space is changed by «Запомнить эти окна» alone: a view opened for a moment does not spoil it, the button of the
// space then shows a dot and gives the pair back. Everything else is remembered on leaving.
// The user may ask to take the stage away: look.spacesOff200 (Настройки → Кнопки) hides the row and nothing else asks for it.
const factorySpaces200=[
 {id:'build',name:'Состав изделия',left:'strip',right:'tree',tip:'сборка и её чертежи'},
 {id:'draw',name:'Документация',left:'strip',right:'dw',tip:'чертежи, СП и извещения'},
 {id:'spec',name:'Спецификация',left:'sp',right:'tree',tip:'лист СП рядом с составом'},
 {id:'pos',name:'Позиции',left:'sb',right:'sp',tip:'номера на СБ и в СП'},
 {id:'compare',name:'Сверка',left:'strip',right:'sp',tip:'лист чертежа и спецификация'},
 {id:'control',name:'Контроль',left:'strip',right:'tree',tip:'листы с контролем ошибок. Список — красная кнопка «Замечания»',look:{zones200:true}},
 {id:'files',name:'Файлы',left:'strip',right:'files',tip:'файлы проекта и предпросмотр'}]
// The settings of the views that belong to a space. A new switch of a view is added here.
const spaceLook200=['tools200','layers200','marks98','showSpecs42','block200','bracket200','sections200','decimal200','rowsOpen80','drawDecimal69','drawFull70','dwWidths','dwOrder111','dwAfter111','dwQuick111','dwQuickOff111','foldedCols38','pinCols190']
function spacesOn200(){return !look.spacesOff200}
const spaceView200=v=>baseView200(v)
// The views on the screen from left to right.
function spacePair200(){const v=halfViews190(),pair=[v.main,v.other].map(spaceView200);return panelSide42()==='left'?pair:pair.reverse()}
const samePair200=(item,[a,b])=>item.left===a&&item.right===b||item.left===b&&item.right===a
function spaces200(){
 if(!look.spaces200?.items?.length){
  const items=factorySpaces200.map(({id,name,left,right})=>({id,name,left,right,pin:true})),pair=spacePair200()
  // The halves the user had before the spaces are not lost: they become a space of their own.
  if(!items.some(x=>samePair200(x,pair)))items.unshift({id:'mine',name:'Моё',left:pair[0],right:pair[1],pin:true})
  look.spaces200={items,active:items.find(x=>samePair200(x,pair)).id}
 }
 return look.spaces200
}
const activeSpace200=()=>spaces200().items.find(x=>x.id===look.spaces200.active)
const spaceMoved200=item=>!look.dock36||!samePair200(item,spacePair200())
const copy200=v=>v===undefined?undefined:JSON.parse(JSON.stringify(v))
const equal200=(a,b)=>JSON.stringify(a)===JSON.stringify(b)

function takeSpace200(){
 return inStrip200(1,()=>inSide200(1,()=>{
  const own={}
  for(const k of spaceLook200)if(look[k]!==undefined)own[k]=copy200(look[k])
  return {look:own,strip:{one:!!look.stripOne200,model:!!look.stripModel200,cdw:!!look.stripCdw200},zones:zonesOn200(),all:!!look.openAll200,
   cols:{order:[...order],width:{...width},hidden:[...hidden]},draw:{keys:[...drawKeys],group:look.dwGrouped!==false},
   decimal:!!look.decimal60,flat:[flat,kept200[2].flat],off:linkOff200,share:ownShare200()||null}
 }))
}
// What a space had when it was left. The two halves exchanged are the same pair: their places are remembered.
function leaveSpace200(){
 const item=activeSpace200()
 if(!item)return
 item.kept=takeSpace200()
 if(look.dock36&&samePair200(item,spacePair200()))[item.left,item.right]=spacePair200()
}
function factoryKept200(item){
 const own={},from=factoryLook132||{}
 for(const k of spaceLook200)if(from[k]!==undefined)own[k]=copy200(from[k])
 return {look:own,strip:{one:!!from.stripOne200,model:!!from.stripModel200,cdw:!!from.stripCdw200},zones:from.zones200!==false,all:!!from.openAll200,
  cols:{order:defaultOrder132(),width:defaults(),hidden:[...hiddenDefault]},draw:{keys:(from.dwKeys||drawDefault).filter(k=>k!=='pdf'&&Object.hasOwn(drawTitles,k)),group:from.dwGrouped!==false},
  decimal:!!from.decimal60,flat:[false,false],off:false,share:null}
}
// The settings go first, so the views are drawn once, already with them.
function putSpace200(kept){
 const drawHere=hosted200(dwPanel)&&!!$('dwHead').column106,redo=[]
 // A column that came with a new version is added to an older set.
 const all=modelKeys60(),cols=kept.cols,known=cols.order.filter(k=>all.includes(k))
 const next={order:[...known,...order.filter(k=>!known.includes(k))],width:{...cols.width},hidden:[...cols.hidden.filter(k=>all.includes(k)),...order.filter(k=>!known.includes(k)&&hidden.has(k))]}
 if(!equal200(next,{order,width,hidden:[...hidden]})){
  order=next.order;width=next.width;hidden=new Set(next.hidden)
  // A filter of a column out of sight would hide rows for no visible reason.
  for(const n of [1,2])inSide200(n,()=>{for(const k of hidden)delete filters[k]})
  // The marked cells stand in columns; the ticked rows and the current one stay.
  picked.clear();originCell=null
 }
 for(const k of spaceLook200)if(kept.look[k]===undefined)delete look[k];else look[k]=copy200(kept.look[k])
 look.dwWidths??={}
 look.decimal60=kept.decimal;kept200[2].decimal=!!look.decimal200?.tree2
 const [one,two]=kept.flat
 if(flat!==one){flat=one;if(!flat){sortKey='';direction=1}}
 if(kept200[2].flat!==two){kept200[2].flat=two;if(!two){kept200[2].sortKey='';kept200[2].direction=1}}
 const keys=kept.draw.keys.filter(k=>Object.hasOwn(drawTitles,k)),newKeys=keys.length&&!equal200(keys,drawKeys),newGroup=(look.dwGrouped!==false)!==kept.draw.group
 if(newKeys&&!drawHere)drawKeys=look.dwKeys=keys
 if(newGroup)look.dwGrouped=kept.draw.group
 look.share200=kept.share
 redo.push(()=>{
  // «Чертежи» that come on the screen are built with the new settings; those that stay are built again.
  if(!drawHere)return
  if(!hosted200(dwPanel)){if(newKeys)drawKeys=look.dwKeys=keys;return}
  if(newKeys)$('dwHead').column106.set(keys);else drawWidths()
  if(newGroup){$('dwGrouping').value=kept.draw.group?'group':'list';$('dwGrouping').onchange()}
  $('dwHead').refreshFile70?.()
 },()=>{
  if(kept.zones!==zonesOn200())zoneSwitch200(kept.zones)
  if(kept.all!==!!look.openAll200)switchOnly200()
  if(kept.off!==linkOff200)setLink200(kept.off)
  const seen=!!strip190.box&&look.dock36&&Object.values(halfViews190()).includes('strip')
  for(const [chip,key,on] of [['cdw','stripCdw200',kept.strip.cdw],['all','stripOne200',kept.strip.one],['model','stripModel200',kept.strip.model]]){
   if(!!look[key]===on)continue
   if(strip190.box&&(seen||chip==='cdw'))lookChip200(chip==='cdw'&&!on?'pdf':chip)
   else if(on)look[key]=true;else delete look[key]
  }
 })
 return redo
}
// The pair goes to main and other so that each view stands on its side (pairFits190, 46-equal190.js).
function putPair200(left,right){
 let now={main:left,other:right},side='left'
 if(left==='tree'&&right==='tree')now.main='tree2'
 else if(left==='strip'&&right==='strip')now.other='strip2'
 else if(!pairFits190(now)){now={main:right,other:left};side='right'}
 look.halfViews190=now;look.dock36=true
 if(side==='right')look.swap190=true;else delete look.swap190
}
function goSpace200(id,{keep=true,kept}={}){
 const s=spaces200(),item=s.items.find(x=>x.id===id)
 if(!item||!snapshot?.project)return
 if(document.activeElement?.matches('input,textarea,select'))document.activeElement.blur()
 // From a list over the whole window: the halves first.
 if(buy||outside||specMode)$('tree').click()
 if(document.body.dataset.max190)maximize190(document.body.dataset.max190)
 inSide200(1,()=>{
  if(keep)leaveSpace200()
  const old=shownViews200(),was=halfViews190()
  s.active=id
  const set=kept||item.kept,first=factorySpaces200.find(x=>x.id===id)?.look
  const redo=set?putSpace200(set):[]
  putPair200(item.left,item.right)
  panelWidth39();gridSide38();syncToolbars55?.()
  halves190.main.hidden=false
  layoutHalves190();syncLayers98();drawQuick111()
  activeHalf190(['tree','dw','files','graph'].includes(look.halfViews190.other)?'other':'main')
  syncFinds200();render()
  for(const fn of redo)fn()
  if(!set&&first?.zones200&&!zonesOn200())zoneSwitch200(true)
  if(!set&&linkOff200)setLink200(false)
  for(const b of document.querySelectorAll('.swap190'))b.setAttribute('aria-pressed',String(!!look.swap190))
  if(!equal200(was,look.halfViews190))moveViews200(old)
  savePrefs();syncTools200();syncSpaces200()
  requestAnimationFrame(()=>{refresh36();pairShow190();scheduleTT?.()})
 })
}

const spacesBar200=document.createElement('nav')
spacesBar200.id='spaces200';spacesBar200.hidden=true
spacesBar200.setAttribute('aria-label','Пространства')
document.querySelector('#workspace>main').before(spacesBar200)
function syncSpaces200(){
 const on=spacesOn200()&&!!snapshot?.project
 if(spacesBar200.hidden===on)spacesBar200.hidden=!on
 document.querySelector('#workspace>main').classList.toggle('spaced200',on)
 if(!on)return
 const {items,active}=spaces200()
 const html=items.filter(x=>x.pin||x.id===active).map(x=>{
  const now=x.id===active,moved=now&&spaceMoved200(x),tip=factorySpaces200.find(f=>f.id===x.id)?.tip
  const pair=halfNames190[x.left]+' и '+halfNames190[x.right]
  return '<button type="button" draggable="true" data-space200="'+esc(x.id)+'" aria-pressed="'+now+'"'+(moved?' class="moved200"':'')+' title="'+esc(pair+(tip?' · '+tip:'')+(moved?'\nСейчас открыты другие окна. Щелчок вернёт эти, ПКМ — запомнить новые':'\nПКМ — имя, порядок, закрепление'))+'">'+esc(x.name)+'</button>'
 }).join('')+'<button type="button" class="all200" aria-haspopup="true" title="Все пространства">Все ▾</button><button type="button" class="new200" title="Новое пространство из открытых сейчас окон" aria-label="Новое пространство">+</button>'
 if(spacesBar200.html200!==html){spacesBar200.html200=html;spacesBar200.innerHTML=html}
 fitSpaces200()
}
// The row never scrolls: the last buttons leave it, «Все» has them. The pressed one stays.
function fitSpaces200(){
 const list=[...spacesBar200.querySelectorAll('[data-space200]')]
 for(const b of list)b.hidden=false
 for(const b of list.reverse()){
  if(spacesBar200.scrollWidth<=spacesBar200.clientWidth)break
  if(b.getAttribute('aria-pressed')!=='true')b.hidden=true
 }
}
function freeName200(name,but){return !spaces200().items.some(x=>x!==but&&x.name.toLowerCase()===name.toLowerCase())}
function nameSpace200(title,value,done){
 modal(title,'<label class="spaceName200">Название <input type="text" id="spaceName200" maxlength="30" value="'+esc(value)+'"></label>',()=>{
  const name=$('spaceName200').value.trim(),item=spaces200().items.find(x=>x.name===value)
  if(!name){$('error').textContent='Введите название';return false}
  if(!freeName200(name,item)){$('error').textContent='Такое пространство уже есть';return false}
  done(name)
 },'Сохранить')
}
function newSpace200(){
 let n=1,name='Моё'
 while(!freeName200(name))name='Моё '+ ++n
 // The proposed name is free, so no space is taken for the one being renamed.
 nameSpace200('Новое пространство',name,text=>{
  leaveSpace200()
  const s=spaces200(),[left,right]=look.dock36?spacePair200():['strip','tree'],id='own'+Date.now().toString(36)
  s.items.push({id,name:text,left,right,pin:true,kept:takeSpace200()});s.active=id
  savePrefs();syncSpaces200()
 })
}
function moveSpace200(id,to,after){
 const s=spaces200(),item=s.items.find(x=>x.id===id),rest=s.items.filter(x=>x!==item),at=rest.findIndex(x=>x.id===to)
 if(!item||at<0)return
 rest.splice(at+(after?1:0),0,item);s.items=rest
 savePrefs();syncSpaces200()
}
function spaceMenu200(e,id){
 const s=spaces200(),item=s.items.find(x=>x.id===id),now=id===s.active,actions=[],save=()=>{savePrefs();syncSpaces200()}
 if(item){
  const row=s.items.filter(x=>x.pin||x.id===s.active),at=row.indexOf(item),factory=factorySpaces200.find(x=>x.id===id)
  if(now&&look.dock36&&spaceMoved200(item))actions.push(['Запомнить эти окна',()=>{[item.left,item.right]=spacePair200();save()}],null)
  actions.push(['Переименовать…',()=>nameSpace200('Переименовать пространство',item.name,name=>{item.name=name;save()})],
   [item.pin?'Открепить из ряда':'Закрепить в ряду',()=>{item.pin=!item.pin;save()}],
   ['Сдвинуть левее',()=>moveSpace200(id,row[at-1].id,false),at<1],['Сдвинуть правее',()=>moveSpace200(id,row[at+1].id,true),at<0||at===row.length-1],null)
  if(factory)actions.push(['Вернуть заводской вид…',()=>modal('Вернуть заводской вид','<p>У «'+esc(item.name)+'» станут заводскими окна, их ширина, столбцы, кнопки и слои. Правки в проекте останутся.</p>',()=>{
   const {name,left,right}=factory
   Object.assign(item,{left,right},freeName200(name,item)?{name}:{});delete item.kept
   if(now)goSpace200(id,{keep:false,kept:factoryKept200(item)});else{item.kept=factoryKept200(item);save()}
  },'Вернуть')])
  actions.push(['Удалить…',()=>modal('Удалить пространство','<p>Удалить «'+esc(item.name)+'»? Окна на экране и проект не изменятся.</p>',()=>{
   s.items=s.items.filter(x=>x!==item)
   if(now)s.active=''
   save()
  },'Удалить'),s.items.length<2],null)
 }
 const lost=factorySpaces200.filter(f=>!s.items.some(x=>x.id===f.id))
 actions.push(['Новое пространство…',newSpace200],['Вернуть удалённые заводские',()=>{
  for(const {id,name,left,right} of lost){let text=name,n=1;while(!freeName200(text))text=name+' '+ ++n;s.items.push({id,name:text,left,right,pin:true})}
  save()
 },!lost.length],null,['Убрать ряд пространств',()=>switchSpaces200(false)])
 openMenu(e,item?item.name:'Пространства',actions)
}
function allSpaces200(button){
 const r=button.getBoundingClientRect(),{items,active}=spaces200()
 openMenu({preventDefault(){},target:button,clientX:r.left,clientY:r.bottom+3},'Все пространства',items.map(x=>[(x.id===active?'✓ ':'')+x.name,()=>goSpace200(x.id)]))
}
// Off: the halves, the columns and the buttons stay as they are on the screen, the widths belong to the projects again.
function switchSpaces200(on){
 if(on){delete look.spacesOff200;delete look.share200;spaces200()}
 else{
  const share=look.share200
  if(share!==undefined&&snapshot?.project){if(share)(look.halves190??={})[snapshot.project]=share;else if(look.halves190)delete look.halves190[snapshot.project]}
  delete look.share200;look.spacesOff200=true
 }
 savePrefs();panelWidth39();syncSpaces200()
 if($('spacesOn200'))$('spacesOn200').checked=on
 if(!on)noteStatus('Ряд пространств убран. Вернуть: Настройки → Кнопки → «Ряд пространств»')
 requestAnimationFrame(()=>{refresh36();scheduleTT?.()})
}
{
 const of=e=>e.target.closest('[data-space200]')
 spacesBar200.addEventListener('click',e=>{
  if(e.target.closest('.all200'))return allSpaces200(e.target.closest('.all200'))
  if(e.target.closest('.new200'))return newSpace200()
  if(of(e))goSpace200(of(e).dataset.space200)
 })
 spacesBar200.addEventListener('contextmenu',e=>{e.stopPropagation();spaceMenu200(e,of(e)?.dataset.space200)})
 let moving=''
 const clear=()=>spacesBar200.querySelectorAll('.before72,.after72').forEach(x=>x.classList.remove('before72','after72'))
 spacesBar200.addEventListener('dragstart',e=>{moving=of(e)?.dataset.space200||'';if(moving){e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',moving)}})
 spacesBar200.addEventListener('dragover',e=>{
  const b=of(e);clear()
  if(!moving||!b||b.dataset.space200===moving)return
  e.preventDefault()
  const r=b.getBoundingClientRect();b.classList.add(e.clientX>r.left+r.width/2?'after72':'before72')
 })
 spacesBar200.addEventListener('drop',e=>{
  const b=of(e)
  if(!moving||!b)return
  e.preventDefault()
  const id=moving,after=b.classList.contains('after72');moving='';clear();moveSpace200(id,b.dataset.space200,after)
 })
 spacesBar200.addEventListener('dragend',()=>{moving='';clear()})
 new ResizeObserver(()=>{if(!spacesBar200.hidden)fitSpaces200()}).observe(spacesBar200)
}
syncSpaces200()
