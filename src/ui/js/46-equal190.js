// Two equal halves (docs/MAP-PANELS.md, stage 1; the user's sample docs/drafts/образец-двух-панелей.webp).
// Each half has the same header: ‹ [view] › [assembly] Внутр./Децим. ⛶. Any view stands in any half: Структура, СП, СБ,
// Просмотр (the sheets of the drawings or the model, 42-strip190.js), Чертежи and Проводник (the last two: 47-panels200.js). A view is in one half only: chosen where the other half
// already has it, that half becomes the active one and nothing moves. Between the halves stand ⇄ (swap190), 🔗 (stage 5, off for now) and ½.
// «main» is the preview of the table (docks36), «other» is the table itself or, without «Структура», the second preview
// (dock2). Which of them is on the left is told by look.swap190 (panelSide42, 16-dock.js), as before.
// look.halfViews190 = {main,other}. One selection leads both halves (onSelect180); the tree stays drawn under dock2, only
// unseen, so the arrows, the wheel and the search work without it on the screen.
const halfNames190={tree:'Структура',tree2:'Структура',graph:'Граф',dw:'Документация',sp:'СП',sb:'Просмотр · СБ',strip:'Просмотр',files:'Проводник',strip2:'Просмотр'}
const halfTips190={tree:'таблица состава',tree2:'таблица состава',graph:'выбранный объект и все его файлы: видно, где расходится, правится на месте',sp:'лист спецификации сборки',sb:'сборочный чертёж с номерами позиций',strip:'чертежи, СП и модель: подряд или только выбранная строка, контроль ошибок',dw:'чертежи, спецификации и извещения проекта: штампы, ТТ, Ra',files:'файлы и папки проекта'}
const halfModes190={sp:'sheet',sb:'interactive',strip:'strip',strip2:'strip'}
// var: showDock36 may ask for it while the script is still being loaded.
var halves190=null
function halfViews190(){
 let saved=look.halfViews190
 // «Просмотр» (auto) and «Лента» (strip) of the former versions are one view now.
 if(saved&&(saved.main==='auto'||saved.other==='auto')){
  saved={main:saved.main.replace('auto','strip'),other:saved.other.replace('auto','strip')}
  if(saved.main===saved.other)saved.other='tree'
  look.halfViews190=saved
  if(look.viewsOff200)look.viewsOff200=look.viewsOff200.filter(k=>k!=='auto'&&(k!=='strip'||look.viewsOff200.includes('auto')))
 }
 if(saved&&halfNames190[saved.main]&&halfNames190[saved.other]&&pairFits190(saved))return saved
 // The choice made before the headers: one list for the whole window.
 return look.halfViews190={main:look.stripDock190?'strip':look.sheetDock150?'sp':look.interactiveDock190?'sb':'strip',other:'tree'}
}
// The table is always «other». Чертежи and Проводник take the place of the table next to a visual view, so the border
// and the preview work as they do for the table; next to the table or to each other they stand in «main».
function pairFits190(v){return v.main!==v.other&&(v.main!=='strip2'||v.other==='strip')&&(v.other!=='strip2'||v.main==='strip')&&v.other!=='tree2'&&(v.main!=='tree2'||v.other==='tree')&&v.main!=='tree'&&(!!halfModes190[v.main]||!halfModes190[v.other])}
function pairOther190(){return halves190&&!halves190.dock2.hidden?halves190.dock2:null}
function halfDock190(which){return which==='main'?halves190.main:pairOther190()}
{
 const main=docks36.get($('rows')),split=main.parentElement,panel=split.querySelector(':scope>.panel')
 split.classList.add('halves190')
 const dock2=document.createElement('aside')
 dock2.className='dock36 dock2190';dock2.hidden=true;dock2.pair190=true
 dock2.innerHTML='<div class="dockHeader134" title="Двойной щелчок — на весь экран и обратно"><b>Предпросмотр</b><select class="dockSource134" title="Источник предпросмотра. Выбор запоминается для этой позиции" aria-label="Что показывать для этой позиции"></select><button type="button" class="dockSettings134" title="Настройки предпросмотра">⚙</button><button type="button" title="Вернуть «Структуру» в эту половину">×</button></div><button class="plain picture36"></button><small class="muted">Строку выбирают в другой половине</small>'
 const mid=document.createElement('div')
 mid.className='mid190'
 mid.innerHTML='<button type="button" class="side200" aria-label="Вторая половина"></button><button type="button" class="swap190" title="Поменять половины местами · Ctrl+U" aria-label="Поменять половины местами">⇄</button>'+
  '<button type="button" class="link190" disabled title="Половины связаны: выбор в одной виден в другой. Разрыв связи появится позже" aria-label="Половины связаны">'+icon('link')+'</button>'+
  '<button type="button" class="half190" title="Половины поровну" aria-label="Половины поровну">½</button>'+
  '<button type="button" class="only200" title="Показывать только сборку соседней половины, остальные скрыть" aria-label="Показывать только сборку соседней половины">⊟</button>'
 const rows=document.createElement('div')
 rows.className='halfBar190 rows200'
 rows.innerHTML='<div class="cell200" data-half190="other"></div><i></i><div class="cell200" data-half190="main"></div>'
 const bar=document.createElement('div')
 bar.className='halfBar190'
 const head=which=>'<div class="halfHead190" data-half190="'+which+'" title="Двойной щелчок — на весь экран и обратно">'+
  '<span class="pair200"><button type="button" class="halfFiles200" title="Проводник в этой половине · ещё раз — вернуть прежний вид" aria-label="Проводник">'+folderIcon76+'</button>'+
  '<button type="button" class="halfCode190" title="Внутренний индекс или децимальный номер · только в этой половине"></button></span>'+
  '<span class="halfTools200" role="group" aria-label="Дерево и слои этой половины" hidden></span>'+'<span class="pathBox200"><nav class="pathCell200" aria-label="Путь этой половины"></nav><span class="rootPick200">'+icon('down')+'<select class="halfRoot190" title="Выбрать сборку · колесо переключает" aria-label="Сборка"></select></span></span>'+
  '<button type="button" class="halfMax190" title="На весь экран и обратно · Esc возвращает" aria-label="На весь экран">⛶</button></div>'
 bar.innerHTML=head('other')+'<i></i>'+head('main')
 panel.after(dock2,mid);split.append(bar,rows)
 halves190={main,dock2,split,panel,bar,rows,mid,active:'other'}

 // The source of the picture («Авто», the model, the drawing, the specification) works in the second half as in the first.
 const source=dock2.querySelector('.dockSource134')
 for(const [value,label] of Object.entries(dockSources134))source.add(new Option(label,value))
 source.onchange=()=>{
  if(!dock2.position134)return
  const map=(look.previewSource134??={})
  if(source.value==='auto')delete map[dock2.position134];else map[dock2.position134]=source.value
  savePrefs();showDock36($('rows'),dock2.row45,true,dock2)
 }
 dock2.querySelector('.dockSettings134').onclick=e=>{const b=dock2.querySelector('.picture36');previewMenu41(e,b.dataset.model35,+b.dataset.emb35,false)}
 dock2.querySelector('.dockHeader134 button:last-child').onclick=()=>chooseView190('other','tree')
 dock2.querySelector('.dockHeader134').addEventListener('dblclick',e=>{if(!e.target.closest('select,button'))maximize190('right')})
 // ⇄ stands on the border now.
 main.querySelector('.dockHeader134 .swap190')?.remove()

 mid.querySelector('.swap190').onclick=swap190
 // The second half on and off: the button of the toolbar does the work, it is off the bar over the halves.
 mid.querySelector('.side200').innerHTML=$('preview55').innerHTML
 mid.querySelector('.side200').onclick=()=>$('preview55').click()
 mid.querySelector('.only200').onclick=()=>switchOnly200()
 mid.querySelector('.half190').onclick=()=>main.querySelector('.panelGrip39').ondblclick()

 const which=e=>e.target.closest('[data-half190]')?.dataset.half190
 bar.addEventListener('click',e=>{
  const w=which(e)
  if(!w)return
  if(!small200&&e.target.closest('.rootPick200,.rootField200'))return openRootMenu200(w)
  const tool=e.target.closest('.halfTools200 button')
  if(tool)return pressHalfTool200(tool)
  if(e.target.closest('.halfCode190'))return toggleDecimal200(halfView200(w))
  if(e.target.closest('.halfFiles200'))return toggleFiles200(w)
  if(e.target.closest('.halfMax190'))maximize190(w==='main'?'left':'right')
 })
 bar.addEventListener('dblclick',e=>{if(which(e)&&!e.target.closest('button,select,.pathBox200'))maximize190(which(e)==='main'?'left':'right')})
 for(const line of [bar,rows])line.addEventListener('change',e=>{
  if(e.target.matches('.halfRoot190'))chooseHalf200(which(e),e.target.value)
 })
 // One notch is one step; the tail of a fast turn is dropped, or the views would run past.
 let last=0
 for(const line of [bar,rows])line.addEventListener('wheel',e=>{
  const w=which(e),list=e.target.closest('.pathBox200')?.querySelector('.halfRoot190')
  if(!w||e.ctrlKey||!e.deltaY||!list)return
  e.preventDefault()
  if(e.timeStamp-last<90)return
  last=e.timeStamp
  const next=list.selectedIndex+Math.sign(e.deltaY)
  if(next>=0&&next<list.options.length){list.selectedIndex=next;chooseHalf200(w,list.value)}
 },{passive:false})
 // The wide menu of the assemblies: the native list of the hidden select is too narrow for the header. It shows what that select has.
 const rootMenu200=document.createElement('div')
 rootMenu200.id='rootMenu200';rootMenu200.hidden=true
 rootMenu200.setAttribute('role','listbox');rootMenu200.setAttribute('aria-label','Сборка')
 document.body.append(rootMenu200)
 let rootMenuWhich200=''
 function closeRootMenu200(back=false){
  if(rootMenu200.hidden)return
  const list=rootList200(rootMenuWhich200)
  rootMenu200.hidden=true;rootMenuWhich200=''
  if(back)list.focus({preventScroll:true})
 }
 function openRootMenu200(w,byKey=false){
  if(rootMenuWhich200===w)return closeRootMenu200(byKey)
  const list=rootList200(w),decimal=decimal200(halfView200(w)),cur=list.value,has=new Set([...list.options].map(o=>o.value))
  const row=(id,rails,text,tip)=>'<button type="button" class="plain" role="option" tabindex="-1" data-rootmenu200="'+id+'" aria-selected="'+(id===cur)+'" title="'+esc(tip)+'">'+rails.map(k=>'<i data-rail200="'+k+'"></i>').join('')+'<span>'+text+'</span></button>'
  rootMenu200.innerHTML=(has.has('')?row('',[],'Все сборки','Все сборки'):'')+rootTree200().filter(x=>has.has(String(x.r.id))).map(({r,rails})=>{
   const code=code190(r,decimal),name=r.name||'',shown=/[\p{L}\p{N}]/u.test(code||'')&&code!==name
   return row(String(r.id),rails,(shown?'<small>'+esc(code)+'</small>':'')+esc(name||(shown?'':'Без имени')),[shown?code:'',name].filter(Boolean).join(' · '))
  }).join('')
  rootMenuWhich200=w;rootMenu200.hidden=false
  const box=list.closest('.pathBox200').getBoundingClientRect(),top=box.bottom+2
  Object.assign(rootMenu200.style,{left:box.left+'px',width:box.width+'px',top:top+'px',maxHeight:Math.max(120,Math.min(620,innerHeight-top-12))+'px'})
  const on=rootMenu200.querySelector('[aria-selected=true]')||rootMenu200.firstElementChild
  on?.scrollIntoView({block:'nearest'})
  if(byKey)on?.focus({preventScroll:true})
 }
 rootMenu200.onclick=e=>{
  const b=e.target.closest('[data-rootmenu200]'),w=rootMenuWhich200
  if(!b)return
  closeRootMenu200(rootMenu200.contains(document.activeElement))
  chooseHalf200(w,b.dataset.rootmenu200)
 }
 // The keys: Enter, Space, F4 or Alt+↓ on the arrow open the menu, the arrows go over it, Escape leaves it.
 bar.addEventListener('keydown',e=>{
  if(!e.target.matches('.halfRoot190')||small200||!(['Enter',' ','F4'].includes(e.key)||e.altKey&&e.key==='ArrowDown'))return
  e.preventDefault();e.stopPropagation();openRootMenu200(which(e),true)
 })
 rootMenu200.addEventListener('keydown',e=>{
  const all=[...rootMenu200.children],at=all.indexOf(document.activeElement),to={ArrowDown:at+1,ArrowUp:at-1,Home:0,End:all.length-1}[e.key]
  e.stopPropagation()
  if(e.key==='Tab')return closeRootMenu200(true)
  if(to==null)return
  e.preventDefault();all[Math.max(0,Math.min(all.length-1,to))]?.focus()
 })
 document.addEventListener('pointerdown',e=>{if(!e.target.closest('#rootMenu200,.rootPick200,.rootField200'))closeRootMenu200()},true)
 window.addEventListener('resize',()=>closeRootMenu200())
 window.addEventListener('keydown',e=>{if(e.key==='Escape'&&!rootMenu200.hidden){e.preventDefault();e.stopImmediatePropagation();closeRootMenu200(rootMenu200.contains(document.activeElement))}},true)
 split.addEventListener('pointerdown',e=>{
  const w=which(e)||(e.target.closest('.win200')?'win':'')||e.target.closest('.half200')?.dataset.half200||(main.contains(e.target)?'main':panel.classList.contains('win200')&&panel.contains(e.target)?'win':panel.contains(e.target)||dock2.contains(e.target)?'other':'')
  if(w)activeHalf190(w)
 },true)
 // The preview is shown and hidden from several places (its ×, the button of the toolbar, the settings).
 new MutationObserver(layoutHalves190).observe(main,{attributes:true,attributeFilter:['hidden']})
}
function activeHalf190(which){
 // The window of a view has the keys, the halves stay as they are.
 halves190.winOn200=which==='win'
 if(which==='win')return focus200()
 const old=halves190.active
 halves190.active=which
 for(const el of halves190.bar.querySelectorAll('[data-half190]'))el.classList.toggle('active190',el.dataset.half190===which)
 window.lightPath200?.();window.tcIdle200?.()
 focus200()
 const n=secondStrip200()&&stripNo200(halfView200(which))
 if(n){activeStrip200=n;setStrip200(n)}
 if(old!==which&&window.two200?.ready)treeTools200()
}
// Puts the parts of the window in their places for look.halfViews190.
function layoutHalves190(){
 if(document.querySelector('.specDocPreview200'))closeSpecDoc200()
 const h=halves190,v=halfViews190(),one=!look.dock36
 settleStrips200()
 h.main.view190=halfModes190[v.main]||'panel'
 // Without the preview the table takes the whole window, whatever the pair was.
 const two=!one&&v.other!=='tree'
 h.dock2.view190=two?halfModes190[v.other]:null
 h.dock2.hidden=!two||!halfModes190[v.other]
 h.split.classList.toggle('two190',two)
 h.split.classList.toggle('one190',one)
 const side=h.mid.querySelector('.side200')
 side.setAttribute('aria-pressed',String(!one));side.title=one?'Показать вторую половину':'Скрыть вторую половину'
 h.main.dataset.half190view=v.main;h.dock2.dataset.half190view=two?v.other:''
 // «Просмотр» in a window of its own takes the preview that no half needs (97-view-window200.js).
 const win=winDock200()
 if(win){win.view190='strip';win.dataset.half190view='strip';win.hidden=false}
 hostPanels200()
 syncHalves190()
}
// The assemblies in the order of the tree with the lines before each one: bar — a branch goes on, gap — it is over, tee and end — the turn
// to this assembly. An assembly inside an excluded one stands under the nearest one that is shown.
function rootTree200(){
 const kids=new Map(),out=[]
 for(const r of data){
  if(!r.a||r.excluded)continue
  let p=data[r.parent]
  while(p&&(!p.a||p.excluded))p=data[p.parent]
  const k=p?p.id:null
  if(!kids.has(k))kids.set(k,[])
  kids.get(k).push(r)
 }
 const walk=(id,lines,top)=>{
  const list=kids.get(id)||[]
  list.forEach((r,i)=>{
   const last=i===list.length-1
   out.push({r,rails:top?[]:[...lines,last?'end':'tee']})
   walk(r.id,top?[]:[...lines,last?'gap':'bar'],false)
  })
 }
 walk(null,[],true)
 return out
}
const rootLines200={bar:'│  ',gap:'　  ',tee:'├─ ',end:'└─ '}
// The text of the headers: the views, the assembly of each half and the number. Many calls in a row make one update.
function syncHalves190(){
 const h=halves190
 if(!h||h.wait)return
 h.wait=true
 const go=()=>{
  if(side200!==1)return inSide200(1,go)
  h.wait=false
  if(!snapshot)return
  syncPaths200();window.paintPath200?.();window.tcIdle200?.();syncFinds200();window.paintLink200?.();window.syncSpaces200?.();window.webPanel200?.();drawHalfTools200()
  const sign=[snapshot.project,snapshot.stamp,data.length].join('|')
  const fill=(list,decimal,all)=>{
   if(list.sign200===sign+decimal+all)return
   list.sign200=sign+decimal+all
   list.innerHTML=(all?'<option value="">Все сборки</option>':'')+rootTree200().map(({r,rails})=>'<option value="'+r.id+'">'+rails.map(k=>rootLines200[k]).join('')+esc([code190(r,decimal),r.name].filter(Boolean).join(' · '))+'</option>').join('')
  }
  for(const el of h.bar.querySelectorAll('[data-half190]')){
   const w=el.dataset.half190,view=halfView200(w),r=headerRoot200(w,view),decimal=decimal200(view)
   const list=rootList200(w)
   fill(list,decimal,['tree','tree2','dw','strip','strip2'].includes(view))
   list.value=r?String(r.id):''
   el.querySelector('.halfCode190').textContent=decimal?'Децим.':'Внутр.'
   el.querySelector('.halfCode190').disabled=view==='files'||view==='graph'
   // «Структура» and «Чертежи» have this choice in the heads of their columns, «Граф» and «Проводник» have no use for it.
   el.querySelector('.halfCode190').hidden=document.body.classList.contains('topBar200')&&['tree','tree2','dw','graph','files'].includes(view)
   el.querySelector('.halfFiles200').setAttribute('aria-pressed',String(view==='files'))
  }
 }
 requestAnimationFrame(go)
}
// The assembly a half shows; for the table and the picture, the assembly the current row is or belongs to.
function assemblyOf190(which,view){
 const dock=halfDock190(which)
 if(view==='sp'&&dock?.sheet150!=null)return data[dock.sheet150]
 if(view==='sb'&&dock?.sbDrawing180)return dock.sbDrawing180.assembly
 if(stripOf200(view)&&strips200[stripOf200(view)].root)return strips200[stripOf200(view)].root
 const own=window.apart200?.()&&halfModes190[view]&&dock?.own200&&data.find(x=>x.uid===dock.own200.uid)
 const r=own||anchor!=null&&data[anchor]||data[pairRow190()?.dataset.id]
 return r?.a?r:data[r?.parent]
}
// The view one half shows now.
function halfView200(which){return which==='main'?halfViews190().main:look.dock36?halfViews190().other:'tree'}
// A change of the views in 0.2 s (docs/MAP-PANELS.md, section 7: 10): a view that stood in the other half comes over from
// there, a new one comes in from the side of its place in the list. Only transform and opacity move, so nothing is laid
// out again on the way. Without the effects of Windows (prefers-reduced-motion) there is no motion.
const calm200=matchMedia('(prefers-reduced-motion:reduce)')
function shownViews200(){
 const h=halves190,out=new Map()
 for(const w of look.dock36?['main','other']:['other']){
  const el=h.split.querySelector('.half200[data-half200="'+w+'"]')||(w==='main'?h.main:h.dock2.hidden||h.dock2===winDock200()?h.panel:h.dock2)
  if(el.offsetWidth)out.set(halfView200(w),{el,left:el.getBoundingClientRect().left})
 }
 return out
}
function moveViews200(old,dir=1){
 const h=halves190
 if(calm200.matches||!old.size)return
 const jobs=[]
 for(const [view,now] of shownViews200()){
  const was=old.get(view),dx=was?was.left-now.left:dir*48
  if(Math.abs(dx)<2)continue
  for(const a of now.el.getAnimations())if(a.id==='view200')a.cancel()
  const a=now.el.animate(was?[{transform:'translateX('+dx+'px)'},{transform:'none'}]:[{transform:'translateX('+dx+'px)',opacity:0},{transform:'none',opacity:1}],{duration:200,easing:'cubic-bezier(.2,.7,.3,1)',id:'view200'})
  jobs.push(a.finished.catch(()=>{}))
 }
 if(!jobs.length)return
 h.split.classList.add('moving200')
 const mark=h.moving200=Symbol()
 Promise.all(jobs).then(()=>{if(h.moving200===mark)h.split.classList.remove('moving200')})
}
// main and other are exchanged together with their sides: the width belongs to main, so it is turned over as well and the
// border between the halves stays where the user has put it.
function mirrorShare200(){
 const own=ownShare200(),room=halves190.split.clientWidth
 if(!(own>0&&own<1)||!room)return
 const share=+Math.max(.08,1-own-42/room).toFixed(4)
 if(spacesOn200())look.share200=share;else (look.halves190??={})[snapshot.project]=share
 panelWidth39()
}
// main and other are never the same view: one that is open in the other half is only pointed at. Where the pair does not fit
// (pairFits190) main and other are exchanged together with their sides, so on the screen each half keeps its place.
function chooseView190(which,view,dir){
 const v=halfViews190(),rest=which==='main'?'other':'main'
 if(!halfNames190[view])return
 if(homeView200(view)===viewWinView200())closeViewWin200()
 // «Структура» for a half next to «Структура» is the second table (51-two200.js).
 if(view==='tree'||view==='tree2'){
  if(look.dock36&&/^tree/.test(v[which]))return
  view=look.dock36&&which==='main'&&v.other==='tree'?'tree2':'tree'
 }
 // «Просмотр» for a half next to «Просмотр» is the second one (79-two-strips200.js).
 if(stripOf200(view)){
  if(look.dock36&&stripOf200(v[which]))return
  view=look.dock36&&v[rest]==='strip'?'strip2':'strip'
 }
 const keys=Object.keys(halfNames190),old=shownViews200()
 dir=dir||(keys.indexOf(view)<keys.indexOf(halfView200(which))?-1:1)
 let now
 if(!look.dock36){
  // Only the table is on the screen: another view opens the other half next to it.
  if(view==='tree')return syncHalves190()
  look.dock36=true
  now={main:view,other:'tree'}
 }else if(v[which]===view)return
 else if(v[rest]===view){
  // A choice in one half never changes the other one (docs/MAP-SPACES.md, stage 1): ⇄ is there to exchange them.
  // The other half may be hidden behind this one spread over the window: it is spread instead.
  if(document.body.dataset.max190)maximize190(rest==='main'?'left':'right')
  activeHalf190(rest)
  return noteStatus('«'+halfNames190[view]+'» уже открыт в соседней половине · поменять местами — ⇄ между половинами')
 }
 else{
  now={[which]:view,[rest]:v[rest]}
  if(v.main==='tree2'&&view!=='tree2'){
   // One of the two tables goes away. The one that stays is «Структура», with what it shows.
   if(which==='other'){alone200();now.main='tree'}
  }
  // The first «Просмотр» goes away, the second one stays: it is «Просмотр» now.
  if(v[rest]==='strip2'&&view!=='strip'){aloneStrip200();now[rest]='strip'}
  if(!pairFits190(now)){
   now={main:now.other,other:now.main}
   if(look.swap190)delete look.swap190;else look.swap190=true
   mirrorShare200()
  }
 }
 look.halfViews190={main:now.main,other:now.other}
 savePrefs();gridSide38();syncToolbars55?.()
 halves190.main.hidden=false
 layoutHalves190()
 activeHalf190(now.main===view?'main':'other')
 // At once: the field must not keep the words of the former view while the new one is being drawn.
 syncFinds200()
 // The filter «СБ» changes the sheets of the same view: nothing slides.
 if(homeView200(view)!==homeView200(v[which]))moveViews200(old,dir)
 if(v.main==='tree2'&&now.main!=='tree2')render()
 requestAnimationFrame(()=>{pairShow190();scheduleTT?.()})
}
// A view chosen by its name: «Просмотр» that is there already keeps its filter.
function pickView200(which,view){if(view!=='strip'||homeView200(halfView200(which))!=='strip')chooseView190(which,view)}
// ‹ › and the wheel pass over the view of the other half, so a turn never throws the halves about.
function stepView190(which,dir){
 const keys=Object.keys(halfNames190).filter(k=>homeView200(k)===k),taken=look.dock36?halfView200(which==='main'?'other':'main'):'',now=homeView200(halfView200(which))
 let i=keys.indexOf(now)
 do i=(i+dir+keys.length)%keys.length;while(keys[i]!==now&&(keys[i]===taken&&taken!=='tree'&&taken!=='strip'||viewOff200(keys[i])))
 chooseView190(which,keys[i],dir)
}
// An assembly chosen in a header: its row is selected, a folded branch above it is opened. The filters stay: a row they
// hide is shown in the views without the table.
function showAssembly190(r){
 if(!r)return
 marks190=false
 if(!window.apart200?.()){strip190.lastStrip=null;strip190.all200=false}
 chooseArea200(r)
 const hold=scope200.hold;scope200.hold=true
 try{selectInTree180(r)}finally{scope200.hold=hold}
 const tr=$('rows').querySelector('tr[data-id="'+r.id+'"]')
 if(tr){indicateRow40(tr);centerRow200(tr)}
 showDock36($('rows'),tr||{dataset:{id:String(r.id)}},true)
}
// A jump to a row of the table («Замечания», «Папка проекта») and the button «Структура» need the table on the screen.
function needTree190(){
 if(!halves190||!look.dock36)return
 if(halfViews190().other!=='tree')chooseView190('other','tree')
 else activeHalf190('other')
 if(document.body.dataset.max190==='left')maximize190('left')
}
document.addEventListener('click',e=>{
 if(e.target.closest('#tree')&&!specMode&&!drawingsOpen&&!outside&&!buy&&!inFolder111())needTree190()
},true)
function pairRow190(){
 // The chosen row leads: the row a half remembers may be an older one, chosen before a sheet or a number led the way.
 if(anchor!=null&&data[anchor]&&!window.apart200?.()){
  if(cursorRow40?.isConnected&&(cursorRow40.dataset.spw42||+cursorRow40.dataset.id===anchor))return cursorRow40
  return $('rows').querySelector('tr[data-id="'+anchor+'"]')||{dataset:{id:String(anchor)}}
 }
 const row=halves190.main.row45
 return row?.isConnected?row:$('rows').querySelector('tr.cursor40:is([data-id],[data-spw42])')||$('rows').querySelector('tr.sel[data-id]')||$('rows').querySelector('tr[data-id]')
}
function pairShow190(){
 const tr=pairRow190()
 if(!look.dock36||!tr)return
 halves190.redraw200=true
 try{showDock36($('rows'),tr,true)}finally{halves190.redraw200=false}
}
// The second half follows the row of the first one (showDock36, 14-preview.js).
function pairFollow190(tr,force){
 if(!halves190||halves190.still200)return
 const dock=pairOther190()
 if(dock&&!document.body.dataset.view190)showDock36($('rows'),tr,force,dock)
 syncHalves190()
}
// «СП» and «СБ» show the assembly itself or, for a part, the assembly that holds it. True when the half is drawn.
function pairDock190(dock,tr,r,force){
 const view=document.body.dataset.view190?'':dock.view190
 if(!['interactive','sheet','strip'].includes(view))return false
 // A line of a specification in the table stands for its assembly.
 if(tr?.dataset.owner42!==undefined)r=data[+tr.dataset.owner42]
 if(!r||data[r.id]!==r)return false
 if(view==='strip')return dockStrip190(dock,tr,r,'strip')
 const near=r.a?r:data[r.parent];let a=near
 while(a&&!(a.a&&(view==='sheet'||dockDocuments134(a).interactive)))a=data[a.parent]
 // «Объём» needs no drawing; without one the bar stays, so «СБ» can be switched off again.
 if(view==='interactive'&&(!a||strips200[2].volume200))a=near
 if(!a)return false
 if(view==='sheet'){
  hideStrip190(dock);dock.row45=tr
  hideDockDrawing180(dock)
  return dockSheet150(dock,tr,a,'sheet',force)&&(highlightRow190(r),true)
 }
 return dockSb200(dock,tr,a,r)
}
function highlightRow190(r){
 const hl=componentHl150(r)
 highlight150(hl?.rows||[],hl?.uids||[],hl&&!window.apart200?.()?'sheet':'')
}
onSelect180(()=>syncHalves190())
// Tab changes the active half, Ctrl+← and Ctrl+→ change its view. Fields, dialogs and a button reached by the keyboard
// keep their own Tab.
document.addEventListener('keydown',e=>{
 const step=e.ctrlKey&&!e.shiftKey&&(e.key==='ArrowLeft'||e.key==='ArrowRight'),tab=e.key==='Tab'&&!e.ctrlKey&&!e.shiftKey
 if(!step&&!tab||e.altKey||e.metaKey||e.isComposing)return
 if(e.target.closest('textarea,select,input:not([type=checkbox]),[contenteditable]')||e.target.matches('button:focus-visible,[role=button]:focus-visible')||
  document.querySelector('dialog[open]')||!pop.hidden||e.target.closest('#views200')||document.body.dataset.view190||!halves190.bar.offsetWidth||locked200())return
 e.preventDefault();e.stopImmediatePropagation()
 if(step)return stepView190(look.dock36?halves190.active:'other',e.key==='ArrowRight'?1:-1)
 if(!look.dock36)return
 if(document.activeElement?.matches('button,input[type=checkbox]'))document.activeElement.blur()
 activeHalf190(halves190.active==='main'?'other':'main')
 if(document.body.dataset.max190)maximize190(halves190.active==='main'?'left':'right')
},true)
activeHalf190('other')
panelWidth39()
layoutHalves190()
