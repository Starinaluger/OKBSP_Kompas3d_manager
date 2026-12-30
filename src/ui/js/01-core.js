// Two tables of the structure (51-two200.js): side200 tells which one $('rows'), $('heads')… stand for.
var side200=1,mute200=false,dumb200=false
// The project of the small window with «Структура» alone (98-small200.js), '' in the main window.
const detachedF200=new URLSearchParams(location.search).get('viewer')||''
const small200=new URLSearchParams(location.search).get('small')||''
// The window with the classifier alone (99-class-window200.js).
const class200=new URLSearchParams(location.search).get('class')||''
const own200={rows:'rows2',heads:'heads2',columns:'columns2',empty:'empty2',query:'query2',all:'all2'}
const $=id=>dumb200&&toolIds200.has(id)?standIn200(id):side200===2&&own200[id]?document.getElementById(own200[id])||document.querySelector('#heads2 #'+id):document.getElementById(id)
// Before everything else: while КОМПАС writes, only looking goes on (95-watch200.js).
for(const type of ['pointerdown','mousedown','click','dblclick','auxclick','contextmenu','keydown','beforeinput','dragstart','dragover','drop','paste'])window.addEventListener(type,e=>{if(window.watchStop200?.(e)){e.preventDefault();e.stopImmediatePropagation()}},{capture:true,passive:false})
for(const type of ['pointerdown','pointerup','pointermove','pointercancel','pointerover','lostpointercapture','mousedown','mouseup','mousemove','mouseover','mouseout','mouseleave','click','dblclick','auxclick','contextmenu','wheel','keydown','keyup','input','change','focusin','focusout','focus','blur','dragstart','dragover','dragend','drop'])window.addEventListener(type,e=>{if(window.two200?.ready)enter200(e);window.stripEvent200?.(e)},{capture:true,passive:true})
// The listeners of the table, kept for its twin.
const bound200=[]
for(const el of [$('rows'),$('heads'),$('rows').closest('table'),$('rows').closest('.panel'),$('empty')])el.addEventListener=function(type,fn,opt){bound200.push([el,type,fn,opt]);EventTarget.prototype.addEventListener.call(el,type,fn,opt)}
{
 const twin=document.createElement('section')
 twin.id='tree2Panel200';twin.hidden=true
 twin.innerHTML='<div class="panel"><table><colgroup id="columns2"></colgroup><thead><tr id="heads2"></tr></thead><tbody id="rows2"></tbody></table><div id="empty2" hidden></div></div><input id="query2" type="hidden">'
 document.querySelector('main').append(twin)
}
const paths={fill:"M3 12 12 3l9 9-9 9zM3 12h18M5 2l8 8M20 17l-2 4h4z",
graph200:'M3 9h6v6H3zM15 3h6v6h-6zM15 15h6v6h-6zM9 12h3M12 6v12M12 6h3M12 18h3',
 box:'M12 2 2 7.5 12 13 22 7.5Z M2 7.5V17L12 22 22 17V7.5 M12 13V22 M7 5 17 10',card105:'M3 5h18v14H3zM6 9h6M6 12.5h5M6 16h4M14.5 9h3.5v4h-3.5z',
// An assembly: three cubes, the part has one (box).
asm113:'M12 1.5L17 4L12 6.5L7 4ZM7 4V9M17 4V9M12 6.5V11.5M7 9L12 11.5L7 14L2 11.5ZM2 11.5V17L7 19.5L12 17M7 14V19.5M17 9L22 11.5L17 14L12 11.5ZM22 11.5V17L17 19.5L12 17M17 14V19.5M12 11.5V17',back105:'M10 6 4 12l6 6M4 12h16',
list:'M4 5h1m4 0h12M4 12h1m4 0h12M4 19h1m4 0h12',tree:'M4 3h6v5H4zM7 8v11h6M7 12h6m0-2h7v4h-7zM13 17h7v4h-7z',
refresh:'M4 11a8 8 0 1 1 2 6M4 4v7h7',undo:'M9 5 3 11l6 6M3 11h11q7 0 7 8',search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',fold:'M6 3l6 6 6-6M6 21l6-6 6 6',edit:'M4 16 16 4l4 4L8 20H4zM13 7l4 4',sliders:'M3 7h6m4 0h8M3 17h11m4 0h3M9 4h4v6H9zM14 14h4v6h-4z',doc:'M5 2h10l4 4v16H5zM14 2v6h5M9 12h6m-6 4h4',down:'M5 9l7 7 7-7',right:'M9 5l7 7-7 7'}
const icon=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'
Object.assign(paths,{
 folder:'M3 5.5h6.5l2 2.5H21v11.5H3zM3 11h18',
 star:'M12 3l2.8 5.8 6.2.8-4.6 4.4 1.2 6.3L12 17.2 6.4 20.3l1.2-6.3L3 9.6l6.2-.8z',
 squeeze:'M4 12h16M12 2.5v6M9 6l3 3 3-3M12 21.5v-6M9 18l3-3 3 3',
 layers:'M12 3 3 8l9 5 9-5zM3 12.5l9 5 9-5M3 17l9 5 9-5',
 link:'M9 15l6-6M11 7l2-2a4.5 4.5 0 0 1 6.4 6.4l-2.4 2.4M13 17l-2 2a4.5 4.5 0 0 1-6.4-6.4l2.4-2.4',
 bolt:'M5 3h14v5H5zM9 8v10l3 3 3-3V8M9 12l6-2M9 16l6-2',
 chip:'M7 7h10v10H7zM10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4',
 other:'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM17 14v6M14 17h6'
})
document.querySelectorAll('[data-i]').forEach(x=>x.insertAdjacentHTML('afterbegin',icon(x.dataset.i)))
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
let mats=[],snapshot={rows:[],files:{},materials:[]},labels={idx:'Полное имя файла',mark:'Обозначение',name:'Наименование',mat:'Материал',color:'Цвет',layer:'Слой',finish:'Оптика (%)',section130:'Раздел спецификации',virtualMass46:'Масса, г',note200:'Примечание'}
const SECTIONS130=['Сборочные единицы','Детали','Стандартные изделия','Прочие изделия','Материалы','Комплекты']
// The filter chips of the tree (38-tree-search.js): the kinds of rows. The set shown is chosen in «Настройки» (look.chips182).
const chipKinds182=[['Сборки','Сборки и подсборки'],['Спецификации','Сборки со спецификацией'],['ИЗВ','Извещения по документам проекта'],['Детали','Детали'],['Крепёж','Стандартные изделия и крепёж'],['ПКИ','Покупные изделия'],['Виртуальные','Виртуальные позиции'],['Исключённые','Исключённые (погашенные) компоненты'],['С комментарием','Есть комментарий'],['С замечаниями','Есть замечания программы'],['Вне сборки','Файлы в папке сборки, которых нет в дереве · группой в конце дерева']]
// The ready chips and the user's own ones (look.ownChips200: a name and words, 49-find200.js). look.chips182 keeps the
// chosen ones in their order; the chips that came later are added to an older choice once.
function chipAll200(){return [...chipKinds182,...(look.ownChips200||[]).map(x=>[x.name,'Свой чипс: '+x.text])]}
function chipShown182(){
 if(!Array.isArray(look.chips182))return chipKinds182
 if(!look.chipsNew200){look.chipsNew200=true;look.chips182=[...new Set([...look.chips182,'С комментарием','С замечаниями','Вне сборки'])]}
 if(!look.noticeChip200){look.noticeChip200=true;if(!look.chips182.includes('ИЗВ'))look.chips182.push('ИЗВ')}
 const all=new Map(chipAll200().map(x=>[x[0],x]))
 return look.chips182.map(c=>all.get(c)).filter(Boolean)
}
function chipHit182(r,c){
 switch(c){
 case 'ИЗВ':return !!izmState200(r)
 case 'Сборки':return !!r.a
 case 'Спецификации':return !!(r.spw||[]).length
 case 'Детали':return r.type==='Деталь'&&!r.virtual46
 case 'Крепёж':return kind(r)==='Крепёж'
 case 'ПКИ':return kind(r)==='ПКИ'
 case 'Виртуальные':return !!r.virtual46||(!r.file&&/^>/i.test(String(r.filename||'')))
 case 'Исключённые':return !!r.excluded
 case 'С комментарием':return !!notes[r.uid]
 case 'С замечаниями':return !!remarkText200(r)
 }
 const own=(look.ownChips200||[]).find(x=>x.name===c)
 if(own){const text=ownText200(r)+' '+String(notes[r.uid]||'').toLowerCase();return own.text.toLowerCase().split(',').some(w=>w.trim()&&text.includes(w.trim()))}
 return false
}
// The right button on a chip takes its kind out of the view (the user, 2026-12-27): the set holds «не:ПКИ» beside the chosen ones.
const chipNot200=c=>c.startsWith('не:')?c.slice(3):''
const chipKnown200=c=>chipAll200().some(([k])=>k===(chipNot200(c)||c))
const chipsOn200=set=>[...(set||[])].filter(c=>!chipNot200(c))
// A bought assembly goes away with everything inside it, so does what is switched off.
const chipDeep200=new Set(['Крепёж','ПКИ','Виртуальные','Исключённые'])
function chipOut200(r,set){
 for(const c of set){
  const not=chipNot200(c)
  // «Спецификации»: only their own rows and sheets go away (mainSpecs42, stripPages190, showPapers200), the assemblies stay.
  if(!not||not==='Спецификации')continue
  for(let x=r;x&&x.parent!=null;x=chipDeep200.has(not)?data[x.parent]:null)if(chipHit182(x,not))return true
 }
 return false
}
function chipMatch182(r,set){
 if(chipOut200(r,set))return false
 if(!chipsOn200(set).length)return true
 // The product itself is a frame of the tree, but its specification is one of the specifications.
 if(r.parent==null)return set.has('ИЗВ')&&chipHit182(r,'ИЗВ')||set.has('Спецификации')&&chipHit182(r,'Спецификации')
 for(const c of set)if(chipHit182(r,c))return true
 return false
}
let initial=snapshot.rows,root=initial[0]
let data=structuredClone(initial),selected=new Set,closed=new Set,flat=false,shown=[],historyList=[],anchor=null
const diffs=()=>data.flatMap(r=>Object.keys(labels).filter(k=>r[k]!==initial[r.id][k]).map(k=>({r,k,old:initial[r.id][k]})))
const cols={idx:['Обозначение',222],fname:['Имя файла',240],preview:['Предпросмотр',159],mark:['Обозначение',156],name:['Наименование',205],parentName:['Вхождение',247],type:['Тип',114],qty:['Шт.',68],total:['Всего',81],note200:['Прим.',96],first200:['Перв. примен.',140],izm200:['Изм.',58],arch200:['Архив',104],mat:['Материал',172],mass:['Масса, г',96],docs:['Документы',144],pdf:['PDF',72],modified:['Дата изменения',174],comment:['Комментарий',180],color:['Цвет',76],layer:['Слой',98],section:['Раздел спецификации',170]}
const modelKeys60=()=>Object.keys(cols).filter(k=>!['mark','pdf'].includes(k))
const factoryPrefs132=/*FACTORY_PREFS*/{}
const factoryGrid132=factoryPrefs132.okbsp3||{},factoryLook132=factoryPrefs132.okbspLook||{}
// «Прим.» came later than the saved orders: it takes the place it has in a specification, after the quantity.
const noteOrder200=(list,had)=>{list=noteIzm200(list,had);if(had?.includes('arch200'))return list;list=list.filter(k=>k!=='arch200');list.splice(list.indexOf('izm200')+1,0,'arch200');return list}
const noteIzm200=(list,had)=>{list=noteFirst200(list,had);if(had?.includes('izm200'))return list;list=list.filter(k=>k!=='izm200');const at=list.indexOf('docs');list.splice(at<0?list.length:at,0,'izm200');return list}
const noteFirst200=(list,had)=>{list=noteOnly200(list,had);if(had?.includes('first200'))return list;list=list.filter(k=>k!=='first200');list.splice(list.indexOf('note200')+1,0,'first200');return list}
const noteOnly200=(list,had)=>{if(had?.includes('note200'))return list;list=list.filter(k=>k!=='note200');list.splice(Math.max(list.indexOf('qty'),list.indexOf('total'))+1,0,'note200');return list}
const defaultOrder132=()=>noteOrder200([...new Set([...(factoryGrid132.order||[]),...modelKeys60()])].filter(k=>modelKeys60().includes(k)),factoryGrid132.order)
const defaults=()=>({...factoryGrid132.width})
let order=defaultOrder132(),width=defaults(),filters={},picked=new Set,originCell=null,drag=null,paint={},trail=null
const hiddenDefault=factoryGrid132.hidden||["total", "color", "preview"]

let mergedLegacy60=false
const privatePrefs=/*USER_PREFS*/{}
for(let k of ['okbsp3','okbspThemes','okbspLook','okbsp.tree.order'])if(privatePrefs[k])localStorage.setItem(k,JSON.stringify(privatePrefs[k]))
let lastPrefs=''
// «Внешний вид» is open: look is its working copy (99-quick-look200.js).
let lookOpen200=false
function savePrefs(){
if(detachedF200||class200)return
if(lookOpen200)return
if(side200!==1)return inSide200(1,savePrefs)
if(strip190.n!==1)return inStrip200(1,savePrefs)
if(!local)return
if(small200){try{localStorage.okbspSmall200=JSON.stringify({order,width,hidden:[...hidden],folded:look.foldedCols38?.main,snaps:smallSnaps200||undefined})}catch{}return}
let prefs={okbsp3:{autoWidth:true,order,width,hidden:[...hidden],...(darkOwn200?{dark}:{}),parentMode,fullFile},okbspThemes:schemes,okbspLook:look,'okbsp.tree.order':{order:groupOrder,native:nativeOrder,nameTypes:[...nameTypes]}}
let key=JSON.stringify(prefs)
if(key===lastPrefs)return
lastPrefs=key
try{for(let [k,v] of Object.entries(prefs))localStorage.setItem(k,JSON.stringify(v))}catch{}
request('/prefs',prefs).catch(e=>{lastPrefs='';noteStatus('Настройки не сохранены. '+e.message)})
}
// Light or dark goes after Windows until the user chooses it by hand (request 2026-12-25); only an own choice is saved.
const system200=matchMedia('(prefers-color-scheme:dark)')
let darkOwn200=false
let hidden=new Set(hiddenDefault),notes={},dark=system200.matches,parentMode='mark',fullFile=false
function indexShowsName63(){return !!(look.decimal60?look.decimalName63:look.internalName63)}
function visibleCols(){return order.filter(k=>!hidden.has(k))}
function propertyChanged(row,original,key){return !!(row&&original&&row[key]!==original[key])}
try{const p=JSON.parse(localStorage.okbsp3);if(Array.isArray(p?.order)&&p.order.some(k=>modelKeys60().includes(k))){
mergedLegacy60=p.order.includes('mark')||p.order.includes('pdf')
const aliases={mark:'idx',pdf:'docs'}
order=[...new Set([...p.order.map(k=>aliases[k]||k),...modelKeys60()])].filter(k=>modelKeys60().includes(k))
// A new column takes its place next to the designation.
if(!p.order.includes('fname')){order=order.filter(k=>k!=='fname');order.splice(order.indexOf('idx')+1,0,'fname')}
order=noteOrder200(order,p.order)
width={...p.width};hidden=new Set(p.hidden||hiddenDefault)
for(const [legacy,key] of Object.entries(aliases)){
 if(!p.order.includes(legacy))continue
 if(!hidden.has(legacy)||!hidden.has(key))hidden.delete(key)
 if(width[key]==null&&width[legacy]!=null)width[key]=width[legacy]
 hidden.delete(legacy)
}
if(typeof p.dark==='boolean'){dark=p.dark;darkOwn200=true}fullFile=p.fullFile===true;parentMode=["idx","name"].includes(p.parentMode)?p.parentMode:"mark"}}catch{}
// smallSnaps200: the views the user has kept in the small window, {items:[{id,name,kept}],active}.
let smallCols200=null,smallSnaps200=null
if(small200)try{
 const p=JSON.parse(localStorage.okbspSmall200)
 if(Array.isArray(p.snaps?.items))smallSnaps200=p.snaps
 if(Array.isArray(p.order)&&Array.isArray(p.hidden)){smallCols200=p;order=[...new Set([...p.order,...order])].filter(k=>order.includes(k));width={...width,...p.width};hidden=new Set(p.hidden)}
}catch{}
function persist(){
savePrefs()
try{localStorage.okbsp3=JSON.stringify({autoWidth:true,order,width,hidden:[...hidden],...(darkOwn200?{dark}:{}),parentMode,fullFile})
localStorage['paint3'+root.uid]=JSON.stringify(Object.fromEntries(Object.entries(paint).map(([k,v])=>{let [i,c]=k.split('-');return [data[i].uid+'-'+c,v]})))
}catch{}}
function restore(){
paint={};notes={}
try{notes=JSON.parse(localStorage['notes3'+root.uid]||'{}')
let saved=JSON.parse(localStorage['paint3'+root.uid]||'{}')
for(let r of data)for(let k in cols)if(saved[r.uid+'-'+k])paint[r.id+'-'+k]=saved[r.uid+'-'+k]
}catch{}
}
const paletteDefs={
excelLight:['Эксель светлый',0,'#eef4f1','#ffffff','#e5efeb','#cddbd6','#142e2a','#42665c','#14704a','#78c1d9','#bfe6f5','#d7eff8','#bfe4d2'],
excelDark:['Эксель тёмный',1,'#141b19','#1d2525','#293636','#3a4948','#e5f2ee','#abc7be','#75cf9f','#185641','#224457','#263d49','#305446'],
mint:['Мята',0,'#edf3f0','#fdfefd','#f2f7f5','#d4dcd8','#16241e','#4f6159','#077649','#1b4730','#d9efe1','#e8f4ec','#c6ebd4'],
lilac:['Сирень',0,'#f2f0f5','#fefdff','#f6f5f9','#dbd9e0','#221e2a','#5e5969','#6f41c1','#422f6d','#e9e5fb','#f1effb','#e2dbfe'],
peach:['Персик',0,'#f6f0ed','#fffdfd','#faf4f2','#e1d8d4','#2b1d16','#6a584f','#ab3918','#622a1b','#fce2db','#fcede9','#ffd6cb'],
pine:['Хвоя',1,'#0d1511','#141d19','#1d2824','#2d3a35','#e8efec','#abbab3','#6adfa6','#175439','#1c3a2b','#1e3026','#214b36'],
copper:['Медь',1,'#16110f','#1f1916','#2a2420','#3d3530','#f0ece9','#bdb4af','#f8a568','#673b19','#452c1b','#37281d','#593820'],
ocean:['Океан',1,'#081519','#0f1d22','#17282e','#263a41','#e5eff3','#a5bac2','#56d9e7','#015259','#0f3a3e','#183032','#0a4a50'],
graphite:['Графит',1,'#191919','#222222','#2d2d2d','#3b3b3b','#ececec','#bababa','#79cbbd','#195e55','#2b4946','#303f49','#2e4541'],
midnight:['Полночь',1,'#0e121e','#151a28','#1e2535','#2e364a','#e9edf7','#adb6ca','#87b1fe','#304772','#26334a','#232b3a','#2f4161'],
plum:['Слива',1,'#141119','#1d1822','#28232e','#3a3441','#eeebf3','#b9b2c2','#d2a3fb','#533b68','#392c45','#2f2737','#4a385a'],
paper:['Бумага',0,'#eff2f2','#fdfefe','#f4f6f7','#d7dbdc','#192225','#535e62','#067067','#1c4540','#d3f0eb','#e5f5f2','#bcece5'],
sky:['Небо',0,'#edf2f6','#fdfeff','#f3f6fa','#d4dbe2','#17212d','#515e6c','#0060c8','#143c71','#dceafd','#eaf1fd','#cfe2fe'],
sand:['Песок',0,'#f5f0ea','#fffefc','#f9f5f0','#dfd9cf','#281f0f','#665a47','#895618','#51371c','#f7e5d4','#f9efe5','#f8dbbe'],
fog:['Туман',0,'#eff1f5','#fdfeff','#f4f6f8','#d8dadf','#1c2029','#575c68','#4556bf','#2d386c','#e2e8fa','#edf0fb','#d6e0fe'],
olive:['Олива',0,'#f1f2eb','#fefefc','#f6f6f1','#dadbd1','#212212','#5c5e4a','#576315','#3a411e','#e6ecd5','#eff3e6','#dde6c1'],
rose:['Роза',0,'#f5eff0','#fffdfe','#f9f4f5','#e0d8d9','#291c1f','#68575a','#b22251','#662233','#fce1e5','#fcecee','#fed4da'],
contrast:['Контраст',0,'#f4f4f5','#ffffff','#ebebed','#a9a9ae','#000000','#3a3a3f','#0047c2','#0a1b3d','#dde8fc','#edf3fd','#c6d9fc'],
blueprint:['Синька',1,'#082041','#0e284e','#143360','#22467a','#e7edf6','#aab7c9','#a3d8ff','#2c5c9b','#1d3c65','#183459','#224777'],
moss:['Мох',1,'#12130d','#1a1b15','#24261e','#36382e','#ecede8','#b5b7ac','#b9d571','#414e19','#2f371b','#292e1d','#3c4620'],
cherry:['Вишня',1,'#1a0f11','#231719','#2f2123','#433134','#f4eaeb','#c4b0b3','#fa8b9a','#6b343c','#47292d','#392527','#5c3338'],
coal:['Уголь',1,'#0b0b0c','#121314','#1c1d1e','#2d2e2f','#eceded','#b5b6b7','#b4d6ef','#2d404d','#222c33','#1d2428','#2c3a44'],
// The colours of the styles of OKBSP_Badge_Palettes.html. The last mark keeps them out of the menu of the palettes: they come with a profile (99-quick-look200.js).
skinClassic:['Классика',0,'#d8d8d5','#ffffff','#dededb','#c4c4bf','#171717','#5b5b59','#344b79','#ffffff','#ffffff','#ffffff','#dbe5f8','skin'],
skinDense:['Сверхкомпактная',0,'#d9dbdf','#ffffff','#e4e6e9','#c5c8cd','#12151a','#59616b','#31476a','#ffffff','#ffffff','#ffffff','#e1e8f5','skin'],
skinSteel:['Инженерная',0,'#d8dfe4','#ffffff','#dbe3e9','#c3ced6','#18232b','#5c6b76','#315a71','#eaf0f4','#eaf0f4','#eaf0f4','#d2e5f1','skin'],
skinPaper:['Тёплый ретро',0,'#d7d2c6','#fffcf4','#e2dbcb','#c8bea9','#302920','#6e634f','#715448','#fffcf4','#fffcf4','#fffcf4','#e7d8c6','skin'],
skinLight:['Белая строгая',0,'#f0f1f2','#ffffff','#f4f6f8','#d8dde4','#242b32','#5f6a76','#315e8b','#ffffff','#ffffff','#ffffff','#dfeaf8','skin'],
skinGraphite:['Графит строгий',1,'#23252a','#1d2025','#303640','#3f4651','#e0e5ec','#a0a9b6','#9eb9d9','#1d2025','#1d2025','#1d2025','#34465e','skin']}
// The font of a theme; «Графит» and both «Эксель» are not here: they keep the look the user has approved. The font chosen in the settings
// comes first. «Small» of Segoe UI Variable is cut for small text: wider and more open, so light letters on a dark ground stay clear.
const themeFonts200={text:'"Segoe UI Variable Text","Segoe UI"',small:'"Segoe UI Variable Small","Segoe UI"',din:'Bahnschrift,"Segoe UI"'}
const themeFont200={paper:'text',fog:'text',sky:'text',mint:'text',olive:'text',sand:'text',peach:'text',rose:'text',lilac:'text',contrast:'small',pine:'small',ocean:'small',midnight:'small',plum:'small',cherry:'small',copper:'din',moss:'din',coal:'din',blueprint:'din'}
let schemes={light:'paper',dark:'graphite'}
try{let p=JSON.parse(localStorage.okbspThemes);if(p&&paletteDefs[p.light]?.[1]===0&&paletteDefs[p.dark]?.[1]===1)schemes=p}catch{}
const faces=['Segoe UI','Arial','Calibri','Verdana','Tahoma','Consolas','Times New Roman','GOST type A','GOST type B']
const tones={bg:'Фон окна',surface:'Фон таблицы',shade:'Шапка и кнопки',edge:'Сетка',text:'Текст',muted:'Подписи',accent:'Акцент и ветви',root:'Главная сборка',sub:'Подсборка',deep:'Вложенная сборка',sel:'Выделение'}
const defaultLook55={"colors": {"graphite": {"bg": "#191919", "surface": "#222222", "shade": "#2d2d2d", "edge": "#3b3b3b", "text": "#ececec", "muted": "#bababa", "accent": "#79cbbd", "root": "#195e55", "sub": "#2b4946", "deep": "#303f49", "sel": "#2e4541"}}, "dwKeys": ["file", "pdf", "preview", "name", "mat", "stampMass", "ra", "first", "tt"], "dwWidths": {}, "hoverPdf": true, "bold": false, "italic": false, "font": "", "size": 0, "fontColumns38": null, "rows": {}, "rowSpeed43": 6, "pan": {"right": {"mode": "auto", "invert": true, "speed": 100}, "middle": {"mode": "drag", "invert": false, "speed": 100}}, "format46": {}, "pdfSheets": true, "diffRa": false, "hover3": false, "hidePki38": false, "hideOther38": false, "pair41": true, "thumbStyle": "wire", "ra": "3,2", "rowH": 38, "islands48": ["tree", "otherTab", "specTab", "quick42", "query", "owner44", "allRows43", "fold", "clear", "layout", "open", "fill", "batch", "paintModels", "more"], "dwRow38": 116, "panelSide42": "left", "align38": "left", "dock36": true}
let look=structuredClone(defaultLook55)
try{
 const stored=JSON.parse(localStorage.okbspLook)
 if(stored&&typeof stored==='object'){
  if(!('panelSide42' in stored)&&'align38' in stored)look.panelSide42=stored.align38==='right'?'left':'right'
  Object.assign(look,stored)
 }
}catch{}
// Upgrade the old default once. A later explicit choice of the embedded thumbnail stays.
if(!look.isoDefault200){
 if(!look.thumbStyle||look.thumbStyle==='normal')look.thumbStyle='wire'
 look.isoDefault200=true
}
if(small200){look.dock36=false;look.halfViews190={main:'strip',other:'tree'};delete look.viewWin200;if(smallCols200?.folded)look.foldedCols38={...look.foldedCols38,main:smallCols200.folded}}
// "Вне сборки" took the place of "Прочие"; the setting brings the latter back.
if(!look.outside75){look.hideOther38=true;look.outside75=true}
// Swapping the preview and the table used to push a narrow table away from the preview.
if(!look.tableSide75){if(look.panelSide42!=='right')look.align38='left';look.tableSide75=true}
if(mergedLegacy60){
 const mergeKeys=keys=>[...new Set([...keys,...(keys.includes('mark')?['idx']:[]),...(keys.includes('pdf')?['docs','file']:[])])]
 if(Array.isArray(look.fontColumns38))look.fontColumns38=mergeKeys(look.fontColumns38)
 if(look.foldedCols38?.main)look.foldedCols38.main=mergeKeys(look.foldedCols38.main)
 if(look.format46){
  const formats=look.format46
  if(!formats.idx&&formats.mark)formats.idx={...formats.mark}
  if(!formats.docs&&formats.pdf)formats.docs={...formats.pdf}
  if(!formats.file&&formats.pdf)formats.file={...formats.pdf}
 }
 if(look.dwWidths?.pdf&&!look.dwWidths.file)look.dwWidths.file=look.dwWidths.pdf
}
function ink(c){return [1,3,5].reduce((sum,i,j)=>{let x=parseInt(c.slice(i,i+2),16)/255;return sum+[.2126,.7152,.0722][j]*(x<=.04045?x/12.92:((x+.055)/1.055)**2.4)},0)>.179?'#101316':'#ffffff'}
const fontTypes={
 main:['Главная сборка',true,'root'],
 sub:['Подсборки',true,'sub'],
 part:['Детали',false,'surface'],
 fastener:['Крепёж',false,'surface'],
 bought:['ПКИ',false,'surface'],
 spec:['Спецификации',false,'surface'],
 outside:['Вне сборки',false,'surface']
}
function rowType(r){
if(r.parent===null&&r.a)return 'main'
return {'Сборка':'sub','ПКИ':'bought','Крепёж':'fastener','Деталь':'part'}[kind(r)]||(r.a?'sub':'part')
}
function applyRowFonts(){
let style=$('rowStyle')
if(!style){style=document.createElement('style');style.id='rowStyle';document.head.append(style)}
style.textContent=Object.entries(fontTypes).map(([k])=>{
let f=look.rows?.[k];if(!f)return ''
let size=Number.isInteger(f.size)&&f.size>=10&&f.size<=28?f.size:0
let row='body[data-palette] main table tbody tr[data-font="'+k+'"]'
let cell=row+' td'+fontScope38()
return cell+','+cell+' :is(.txt,.tag,b,button,.note,span,a,textarea){'+
(size?'font-size:'+size+'px!important;':'')+
'font-weight:'+(f.bold?'var(--bold200,700)':400)+'!important;font-style:'+(f.italic?'italic':'normal')+'!important}'+
(size?cell+'{height:max('+(k==='main'?43:k==='sub'?38:33)+'px,'+(size+16)+'px)!important}':'')
}).join('')
}
// Shared building blocks of the settings dialog.
function setting74(title,control,hint=''){return '<label class="set74"><span>'+title+(hint?'<small>'+hint+'</small>':'')+'</span>'+control+'</label>'}
function switch74(id,title,on,hint){return setting74(title,'<input type="checkbox" id="'+id+'" '+(on?'checked':'')+'>',hint)}
function card74(title,html){return '<div class="card74"><h4>'+title+'</h4>'+html+'</div>'}
function syncAll74(all,boxes){
 const n=boxes.filter(b=>b.checked).length
 all.checked=n===boxes.length;all.indeterminate=n>0&&n<boxes.length
}

// The look of the buttons of a half, 27-buttons200.css.
const buttons200={'':'Обычный',blocks:'Блоки',quiet:'Тихий'}
// The shape of the panels, the table and the tree (38-skins200.css): the style of a profile, or the one that suits a light or a dark theme.
// Round until the user chooses the strict ones.
const round200=()=>look.round200!==false||look.skin200==='plain'
function skin200(){
 const s=look.skin200||''
 if(s==='plain')return dark?'graphite':'classic' // of the settings saved before look.round200
 return dark?(s&&s!=='graphite'?'classic':'graphite'):!s||s==='graphite'?'classic':s
}
let badgeDark200=null
function theme(previewOnly=false){
 document.body.classList.toggle('structureNameFirst200',look.structureRow200==='name')
 const shell=document.body
 shell.dataset.skin200=skin200()
 shell.classList.toggle('round200',round200())
 shell.classList.toggle('noRails200',!!look.noRails200)
 shell.classList.toggle('noTicks200',!!look.noTicks200)
 shell.classList.toggle('tc200',!!look.tc200)
 shell.style.setProperty('--tcSize200',(look.rows?.part?.size||look.size||16)+'px')
 shell.classList.toggle('noGrid200',!!look.noGrid200)
 shell.classList.toggle('quickStep200',!!look.step200&&look.step200!==18)
 shell.classList.toggle('quickGlyph200',!!look.glyph200&&look.glyph200!==16)
 shell.style.setProperty('--step200',(look.step200||18)+'px')
 shell.style.setProperty('--glyph200',(look.glyph200||16)+'px')
applyRowFonts();appearance38()
document.body.classList.toggle('allBold',!!look.bold);document.body.classList.toggle('allItalic',!!look.italic)
let key=schemes[dark?'dark':'light'],def=paletteDefs[key]
document.body.classList.toggle('dark',dark);document.body.dataset.palette=key
if(look.buttons200&&buttons200[look.buttons200])document.body.dataset.buttons200=look.buttons200;else delete document.body.dataset.buttons200
const body=document.body
Object.keys(tones).forEach((v,i)=>body.style.setProperty('--ui-'+v,look.colors[key]?.[v]||def[i+2]))
try{
 const colors=Object.fromEntries(Object.keys(tones).map(v=>[v,body.style.getPropertyValue('--ui-'+v)]))
 const clipboardTheme=JSON.stringify({dark,colors})
 if(!previewOnly&&localStorage.okbspClipboardTheme!==clipboardTheme)localStorage.okbspClipboardTheme=clipboardTheme
}catch{}
 for(const level of ['root','sub','deep'])body.style.setProperty('--assembly-'+level+'-ink64',ink(body.style.getPropertyValue('--ui-'+level)))
 // The grounds of the rows of assemblies («Внешний вид» → «Ярлычки»). Without one the row looks as the style wants.
 for(const [level,name] of [['root','asmRoot'],['sub','asmSub'],['deep','asmDeep']]){
  const c=asmRow200(level),[text,fresh]=c?asmTone200(c):[]
  body.classList.toggle(name+'200',!!c)
  for(const [end,v] of [['200',c],['Ink200',text],['Fresh200',fresh]])v?body.style.setProperty('--'+name+end,v):body.style.removeProperty('--'+name+end)
 }
 for(const type of Object.keys(types64)){
  const fallback=defaultTypeColor64(type)
  const colors=look.typeColors64?.[dark?'dark':'light']?.[type]||fallback
  for(const field of ['fg','bg'])body.style.setProperty('--type-'+type+'-'+field+'64',safeColor64(colors[field],fallback[field]))
 }
body.classList.toggle('modern200',key in themeFont200)
if(key in themeFont200&&!look.font)body.style.setProperty('--font200',themeFonts200[themeFont200[key]]);else body.style.removeProperty('--font200')
body.classList.toggle('userfont',faces.includes(look.font))
body.classList.toggle('usersize',!!look.size)
body.style.setProperty('--face','"'+(look.font||'Segoe UI')+'"')
body.style.setProperty('--size',(look.size||13)+'px')
for(let [name,v] of [['rootInk','root'],['actionInk','accent']])body.style.setProperty('--'+name,ink(body.style.getPropertyValue('--ui-'+v)))
tintCells76()
// The colours of a set of badges are counted for a light or a dark ground when the rows are drawn.
const turned200=badgeDark200!==null&&badgeDark200!==dark&&look.badges200&&snapshot.project
badgeDark200=dark
if(turned200)render()
$('theme').textContent=dark?'☀':'☾'
$('theme').title=def[0]+' · Щелчок — светлая или тёмная, ПКМ — внешний вид'
$('theme').setAttribute('aria-label',$('theme').title)
}
system200.addEventListener('change',()=>{if(!darkOwn200){dark=system200.matches;theme()}})
$('theme').onclick=()=>{dark=!dark;darkOwn200=true;theme();persist()}
$('theme').oncontextmenu=e=>{e.preventDefault();quickLook200()}
async function changePin(toggle){
if(!local){if(toggle)modal('Поверх окон','<p>Запустите «Менеджер проекта.exe».</p>');return}
let old=document.title,token=Array.from(crypto.getRandomValues(new Uint8Array(8)),v=>v.toString(16).padStart(2,'0')).join('')
$('pin').disabled=true
try{
document.title='ОКБСП-'+token+' · '+old
let res=await request('/pin',{token,toggle,small:!!small200})
$('pin').setAttribute('aria-pressed',String(res.pinned));$('pin').title=res.pinned?'Снять закрепление':'Поверх окон'
}catch(e){if(toggle)modal('Поверх окон','<p>'+esc(e.message)+'</p>')}
finally{if(document.title.includes(token))document.title=old;$('pin').disabled=false}
}
$('pin').onclick=()=>changePin(true)
let specMode=false,specClosed=new Set(),specSort=0,specDirection=1,previousView=null
function specSwitch(on){
if(on===specMode)return
if(on){
previousView={query:$('query').value,filters,flat};filters={};$('query').value='';flat=true
}else if(previousView){$('query').value=previousView.query;filters=previousView.filters;flat=!!previousView.flat}
specMode=on;clearSelection()
}
function adjustView(){
syncView74()
buyView()
let specs=specMode&&!outside
$('specChoose').hidden=!specs
if(specs)$('owner44').hidden=false
document.querySelector("footer .hint").hidden=specs
$('specTab').classList.toggle('active',specs)
$('specPanel').hidden=!specs;$('specPdf').hidden=!specs
table.parentNode.hidden=outside||specs
for(let id of ['choose','review','undo','reset','export','layout','open','fill','batch','more','paintModels','status'])$(id).hidden=outside||specs
if(specs){
$('clear').hidden=!$('query').value;$('fold').disabled=flat
$('fold').title=specClosed.structure&&specClosed.size?'Развернуть всё':'Свернуть всё'
$('fold').textContent=$('fold').title;syncSqueeze104()
renderSpecs()
}
buyView()
if(specs)$('owner44').hidden=false
}
let pdfChoices=[]
$('specPdf').onclick=()=>{
let options=pdfChoices.map(([key,file])=>'<label class="option" title="'+esc(file)+'"><input type="checkbox" checked name="spdf" value="'+esc(key)+'">'+esc(file.split('\\').pop())+'</label>').join('')
modal('Спецификации в PDF','<label class="option"><input id="everySpec" type="checkbox" checked>Все найденные · '+pdfChoices.length+'</label><hr><div class="review">'+options+'</div><p>Папка PDF рядом с главной сборкой. Используются сохранённые версии SPW. Существующие файлы сохранятся.</p>',()=>{
let specs=[...document.querySelectorAll('[name=spdf]:checked')].map(e=>e.value)
if(!specs.length){$('error').textContent='Выберите спецификации';return false}
setTimeout(()=>task('Экспортирую спецификации…',async()=>{
let res=await request('/export',{specs,stay130:true})
if(res.done.length)await showNew130(res.folder,res.done)
if(res.specPdf){snapshot.pdfFormats=res.pdfFormats;snapshot.specPdf=res.specPdf;Object.assign(snapshot.files,res.pdfPaths);renderSpecs();freshPdf200(res.done)}
modal('Создано PDF · '+res.done.length,'<p>'+esc(res.folder)+'</p><div class="review">'+res.done.map(x=>'<p>'+esc(x)+'</p>').join('')+res.skipped.map(x=>'<p class="err">'+esc(x)+'</p>').join('')+'</div>')
}),0)
},'Экспортировать')
let all=$('everySpec'),items=[...document.querySelectorAll('[name=spdf]')]
all.onchange=()=>items.forEach(e=>e.checked=all.checked)
items.forEach(e=>e.onchange=()=>{all.checked=items.every(x=>x.checked);all.indeterminate=!all.checked&&items.some(x=>x.checked)})
}
// The owner column works like the one of the drawings: the button switches name, decimal number and index.
function specOwnerMode77(){return ['name','mark','idx'].includes(look.specOwnerMode77)?look.specOwnerMode77:look.dwOwnerMode||'name'}
function specOwner77(r){const mode=specOwnerMode77();return (mode==='idx'?shortIndex(r):r[mode])||r.name||'—'}
function specHead77(i){
const text=esc(specTitles33[i])+(flat&&i===specSort?(specDirection===1?' ↑':' ↓'):'')
if(i!==3)return text
return '<div class="head"><span>'+text+'</span><button type="button" class="plain filter '+(filters.owner44?.size?'active':'')+'" data-spec-filter77 title="Отобрать по сборке">'+icon('down')+'</button>'+modes80(ownerModes80,specOwnerMode77())+'</div>'
}
function renderSpecs(){
$('specChoose').onclick=specChoose33
const assemblyFilter=filters.owner44
function selectedAssembly(row){
 if(!assemblyFilter?.size)return true
 for(let node=row;node;node=data[node.parent]){
  if(assemblyFilter.has(node.uid))return true
  if(!assemblyFilter.has('+'))break
 }
 return false
}
updateOwnerCaption59()
let q=$('query').value.trim().toLowerCase(),list=[],all=new Map(),num=0
let children=new Map()
for(let r of data){
if(!r.a||/\\PolynomLib\\|\\PLib_/i.test(r.filename))continue
if(!children.has(r.parent))children.set(r.parent,[])
children.get(r.parent).push(r)
for(let key of selectedAssembly(r)?r.spw||[]:[]){
let file=snapshot.files[key]
if(!file)continue
let entry=all.get(key)||{key,file,name:file.split('\\').pop(),owners:[],r}
entry.owners.push(r)
all.set(key,entry)
}}
function label(r){return [shortIndex(r)||r.mark,r.name].filter(Boolean).join(' · ')}
function has(s){return s.toLowerCase().includes(q)}
function entry(r,key,depth){
let doc=all.get(key)
return {key,depth,r,cols:[doc.name,'SPW',r.mark||'—',specOwner77(r)],find:label(r),title:baseName77(doc.file)}
}
const viewerSpecs=[]
if(flat){
for(let [key,doc] of all){
let item=entry(doc.r,key,0)
item.cols[3]=[...new Set(doc.owners.map(specOwner77))].join(', ');item.find=doc.owners.map(label).join(' ')
item.cols[2]=[...new Set(doc.owners.map(x=>x.mark).filter(Boolean))].join(', ')||'—'
if(has(item.cols.join(' ')+' '+item.find)){list.push(item);for(const r of doc.owners)viewerSpecs.push({r,key})}
}
list.sort((a,b)=>specDirection*String(specSort===4?!!snapshot.specPdf?.[a.key]:a.cols[specSort]).localeCompare(String(specSort===4?!!snapshot.specPdf?.[b.key]:b.cols[specSort]),'ru',{numeric:true}))
}else{
function visit(r,depth,force=false){
let docs=(r.spw||[]).filter(k=>all.has(k)),kids=children.get(r.id)||[],self=selectedAssembly(r)&&(force||has([label(r),r.mark].join(' ')))
let nested=docs.map(k=>entry(r,k,depth+1)).filter(item=>self||has(item.cols.join(' ')+' '+item.find))
viewerSpecs.push(...nested)
for(let c of kids)nested.push(...visit(c,depth+1,self))
if(!self&&!nested.length)return []
num++
let closed=(!q||specClosed.structure)&&specClosed.has(r.id)
return [{depth,r,cols:[label(r),r.parent===null?'Главная сборка':'Подсборка',r.mark||'—',r.parent===null?'—':specOwner77(data[r.parent])],title:baseName77(r.filename),closed,expand:!!(docs.length+(specClosed.structure?0:kids.length))},...(closed?specClosed.structure?nested.filter(x=>!x.key||x.r.id!==r.id):[]:nested)]
}
list=visit(data[0],0)
}
$('specRows').viewerSpecs=viewerSpecs
pdfChoices=[...new Map(list.filter(x=>x.key).map(x=>[x.key,x.title]))]
if(!q)pdfChoices=[...all].map(([key,d])=>[key,d.file])
$('specPdf').disabled=!pdfChoices.length
let activeCols=specCols33()
$('specPanel').querySelector('colgroup').innerHTML='<col>'.repeat(activeCols.length+1)
$('specHeaders').innerHTML='<th class="center"><input type="checkbox" id="all42"></th>'+activeCols.map(i=>'<th draggable="true" data-spec-col="'+i+'">'+specHead77(i)+'<i class="resize" title="Потяните для изменения ширины · Двойной щелчок для сброса"></i></th>').join('')
$('specRows').innerHTML=list.map(item=>{
let {key,depth,r,cols,title,closed,expand}=item
let btn=expand&&(!q||specClosed.structure)?'<button class="plain tw" data-sfold="'+r.id+'">'+icon(closed?'right':'down')+'</button>':'<span class="tw"></span>'
let spec44=key||r.spw?.[0],source44=snapshot.external44?.[spec44],pdf44=spec44?snapshot.specPdf?.[spec44]:r.pdf?.[0]
if(source44)title+=' · Спец. в другом проекте · '+baseName77(snapshot.files[spec44])
let ownerNameChanged=!key&&['idx','name'].some(field=>propertyChanged(r,initial[r.id],field))
let ownerMarkChanged=propertyChanged(r,initial[r.id],'mark')
let cells=['<td'+(ownerNameChanged?' class="changed"':'')+'><div class="branch">'+('<i class="rail lineage"></i>'.repeat(Math.max(0,depth-1)))+(depth?'<i class="rail joint"></i>':'')+btn+(key?'<button class="plain" data-sopen>'+icon('doc')+'</button>':icon('tree'))+'<span class="txt">'+esc(cols[0])+'</span></div>'+external44(spec44)+'</td>','<td>'+badge64(key?'spec':typeKey64(r))+'</td>','<td'+(ownerMarkChanged?' class="changed"':'')+'>'+esc(cols[2])+'</td>','<td><input class="ownerCopy70" aria-label="Вхождение" type="text" readonly value="'+esc(cols[3]==='—'?'':cols[3])+'" title="'+esc(cols[3])+'" placeholder="—"></td>','<td>'+specPdf43(pdf44)+'</td>']
if(activeCols.includes(6))cells[6]='<td class="center">'+(key&&!flat?'':modelLinks(r))+'</td>'
if(activeCols.includes(5))cells[5]=('<td>'+thumbCell(spec44?{name:cols[0],file:spec44,emb:1,pdf:[pdf44]}:r)+'</td>')
return '<tr data-owner42="'+r.id+'" data-font="'+(key?'spec':rowType(r))+'" class="'+(key?'specFile':r.parent===null?'asm root':'asm')+'" data-depth="'+depth+'"'+(key?'':assemblyAppearance64(r,depth))+' '+(key?'data-spec="'+key+'"':'')+' title="'+esc(!key&&!r.spw?.length&&!excluded71(r,'spw')?'Нет спецификации · '+title:[title,skipped71(r)].filter(Boolean).join(' · '))+'" '+(!key&&!r.spw?.length&&!excluded71(r,'spw')?'data-missing42':'')+'><td class="center">'+(key?'<input type="checkbox" data-sp42 value="'+key+'">':'')+'</td>'+activeCols.map(i=>cells[i]).join('')+'</tr>'
}).join('')||'<tr><td class="center" colspan="'+activeCols.length+'">Спецификации не найдены</td></tr>'
specWidths36();specs42();$('count').textContent='Спецификаций '+(flat?list.length:q?new Set(list.map(x=>x.key).filter(Boolean)).size:all.size)+' из '+all.size
$('count').title='Файлы SPW по имени, индексу или обозначению сборки'
$('summary').textContent='Двойной клик по SPW — открыть'
observeThumbs($('specRows'))
}
$('specHeaders').onclick=e=>{
const mode=e.target.closest('[data-mode80]');if(mode){const next=pickMode80(mode);if(next){look.specOwnerMode77=next;savePrefs();renderSpecs()}return}
if(e.target.closest('[data-spec-filter77]')){$('owner44').click();return}
if(!e.target.closest('button,.resize')&&e.target.closest('th[data-spec-col]')){let i=+e.target.closest('th').dataset.specCol;if(i>=5)return;sortSpecs110(i,!flat||i!==specSort?1:specDirection===1?-1:0)}}
function sortSpecs110(i,dir){specSort=dir?i:0;specDirection=dir||1;flat=!!dir;render()}
$('specRows').onclick=e=>{
let b=e.target.closest('[data-sfold]');if(b){let i=+b.dataset.sfold;specClosed.has(i)?specClosed.delete(i):specClosed.add(i);if(!specClosed.size)specClosed.structure=false;adjustView();return}
let tr=e.target.closest('tr'),r=data[+tr?.dataset.owner42]
if(r&&e.target.closest('[data-open]'))return openFile(r.file)
if(r&&e.target.closest('[data-doc]'))return showLinked(r,'docs')
if(r&&e.target.closest('[data-pdf]'))return showLinked(r,'pdf')
let row=e.target.closest('[data-spec]');if(row&&e.target.closest('[data-sopen]'))openFile(row.dataset.spec)
}
$('specRows').ondblclick=e=>{let row=e.target.closest('[data-spec]');if(row&&!e.target.closest('button,input'))specCard170(row.dataset.spec)}
$('specTab').onclick=()=>{buy='';specSwitch(!specMode||outside);setOutside(false);render()}


function hideCol(k){
if(visibleCols().length<=1)return
hidden.add(k);delete filters[k];clearSelection();persist();render()
}
// The column of the ticks of «Структура». Without it the rows are chosen by a click, with Ctrl, Shift and Space.
function showTicks200(on){
 look.noTicks200=!on
 document.body.classList.toggle('noTicks200',!on)
 savePrefs();size();window.paintBlocks200?.()
}
$('choose').onclick=()=>{
modal('Видимые столбцы','<div class="ownerMode"><b>Вхождение</b><label><input type="radio" name="ownerMode" value="mark" '+(parentMode==='mark'?'checked':'')+'> Децимальный номер</label><label><input type="radio" name="ownerMode" value="idx" '+(parentMode==='idx'?'checked':'')+'> Внутренний индекс</label><label><input type="radio" name="ownerMode" value="name" '+(parentMode==='name'?'checked':'')+'> Наименование</label></div><div class="line"><button type="button" id="showAll" >Показать все</button><button type="button" id="common">Основные</button><button type="button" id="restoreWidth">Сброс вида</button></div><div class="choices"><label class="option"><input type="checkbox" id="ticks200" '+(look.noTicks200?'':'checked')+'>Столбец с галочками</label>'+order.map(k=>'<label class="option"><input type="checkbox" value="'+k+'" '+(hidden.has(k)?'':'checked')+'>'+cols[k][0]+'</label>').join('')+'</div><p class="muted">'+(foldButtons107[foldButton107()][1]?foldButtons107[foldButton107()][1]+' на заголовке сворачивает столбец, щелчок':'Щелчок')+' по узкой полоске раскрывает его. Меню столбца открывается правой кнопкой.</p>',()=>{
let off=boxes.filter(b=>!b.checked).map(b=>b.value)
if(off.length===order.length){$('error').textContent='Оставьте хотя бы один столбец';return false}
changeParentMode(document.querySelector('input[name=ownerMode]:checked').value)
hidden=new Set(off);off.forEach(k=>delete filters[k]);clearSelection();persist();render()
if($('ticks200').checked===!!look.noTicks200)showTicks200($('ticks200').checked)
})
let boxes=[...document.querySelectorAll('.choices input:not(#ticks200)')]
$('restoreWidth').onclick=()=>{order=modelKeys60();width=defaults();delete look.tcSlack200;showTicks200(true);persist();render();$('dlg').close()};$('showAll').onclick=()=>[...boxes,$('ticks200')].forEach(b=>b.checked=true)
$('common').onclick=()=>boxes.forEach(b=>b.checked=!hiddenDefault.includes(b.value))
}
let noteSession=null
function noteStatus(text){$('msg').textContent=text;$('msg').title=text}
function setNote(session,key,text){
if(noteSession!==session)return
for(let r of session.groups.get(key))notes[r.uid]=text
for(let field of $('rows').querySelectorAll('input.note')){
let r=data[+field.closest('tr').dataset.id]
if(r?.noteKey===key&&field!==document.activeElement)field.value=text
}
paintDrawNotes200()
}
function saveDraft(session,key,item){
localStorage.setItem('pending10.'+key,JSON.stringify({text:item.text,rev:item.rev}))
setNote(session,key,item.text)
}
async function sendNote(session,key){
let item=session.items.get(key)
clearTimeout(item.timer)
if(item.sending)return item.sending
if(!item.dirty||item.conflict)return
item.sending=(async()=>{
try{
while(item.dirty){
let text=item.text
let result=await request('/notes',{project:session.project,key,rev:item.rev,text})
if(result.conflict){
item.conflict=true
noteStatus('Есть другая версия комментария. Нажмите на поле для сравнения.')
if(noteSession===session&&!$('dlg').open)compareNotes(session,key,result)
return
}
item.rev=result.rev
if(item.text===text){
item.dirty=false
localStorage.removeItem('pending10.'+key)
noteStatus('Комментарий записан в общую папку')
}else saveDraft(session,key,item)
}
}catch(e){noteStatus('Комментарий остался локально. '+e.message)}
finally{item.sending=null}
})()
return item.sending
}
function compareNotes(session,key,other){
let item=session.items.get(key)
modal('Две версии комментария','<b>Общая версия</b><p>'+esc(other.text||'—')+'</p><b>Ваша версия</b><p>'+esc(item.text||'—')+'</p><button type="button" id="takeCommon">Оставить общую</button>',()=>{
item.rev=other.rev;item.conflict=false;saveDraft(session,key,item);sendNote(session,key)
},'Записать свою')
$('takeCommon').onclick=()=>{Object.assign(item,other,{conflict:false,dirty:false});localStorage.removeItem('pending10.'+key);setNote(session,key,other.text);$('dlg').close()}
}
async function pullNotes(session){
if(!session||session.syncing||session!==noteSession||[...session.items.values()].some(i=>i.sending))return
session.syncing=true
try{
let version=session.version
let response=await request('/notes',{project:session.project})
if(session!==noteSession||version!==session.version||document.activeElement.closest('input.note'))return
if(!response?.items)throw Error('Их файл сейчас недоступен, таблица работает без них.')
let changed=false
for(let [key,rows] of session.groups){
let incoming=response.items[key]||{rev:'',text:''},item=session.items.get(key)
if(!item){
item={...incoming}
session.items.set(key,item)
let draft=JSON.parse(localStorage.getItem('pending10.'+key)||'null')
let old=[...new Set(rows.map(r=>session.legacy[r.uid]).filter(Boolean))]
if(!draft&&!incoming.rev&&old.length)draft={text:old.join(' / '),rev:''}
if(draft){
Object.assign(item,draft,{dirty:true})
saveDraft(session,key,item);sendNote(session,key)
}
}else if(item.dirty){
if(!item.conflict&&!item.sending)sendNote(session,key)
continue
}else if(item.rev!==incoming.rev)Object.assign(item,incoming)
else continue
for(let r of rows)if((notes[r.uid]||'')!==item.text){notes[r.uid]=item.text;changed=true}
}
session.ready=true
if(!session.imported){
session.imported=true
if(Object.keys(session.legacy).length)try{localStorage.setItem('legacyNotes3'+root.uid,JSON.stringify(session.legacy));localStorage.removeItem('notes3'+root.uid)}catch{}
}
if(changed&&!outside&&!specMode&&!$('dlg').open&&!document.activeElement.closest('td'))render()
else for(let field of $('rows').querySelectorAll('input.note')){
let r=data[+field.closest('tr').dataset.id]
if(r&&field!==document.activeElement)field.value=notes[r.uid]||''
}
}catch(e){const x=fault200(e,'Таблица работает без них. Нажмите «Обновить», чтобы прочитать ещё раз.');noteStatus('Не удалось прочитать общие комментарии. '+x.text);if(x.detail)$('msg').title+='\n'+x.detail}
finally{session.syncing=false}
}
function startNotes(){
if(!local||!snapshot.project)return
let groups=new Map()
for(let r of initial){if(!groups.has(r.noteKey))groups.set(r.noteKey,[]);groups.get(r.noteKey).push(r)}
noteSession={groups,items:new Map(),project:snapshot.project,legacy:{...notes},version:0}
pullNotes(noteSession)
}
async function flushNotes(){
let s=noteSession
if(!s)return
await Promise.all([...s.items.keys()].map(k=>sendNote(s,k)))
}
$('rows').addEventListener('focusin',async e=>{
if(!e.target.matches('.note'))return
let s=noteSession,key=data[+e.target.closest('tr').dataset.id].noteKey
if(!s?.ready){e.target.blur();noteStatus('Загружаю общие комментарии…');return}
if(s.items.get(key)?.conflict){
e.target.blur()
try{let v=await request('/notes',{project:s.project});if(noteSession===s)compareNotes(s,key,v.items[key]||{rev:'',text:''})}catch(err){noteStatus(err.message)}
}
})
$('rows').addEventListener('focusout',e=>{
if(e.target.matches('.note')&&noteSession?.ready){
let key=data[+e.target.closest('tr').dataset.id]?.noteKey
if(noteSession.items.has(key))sendNote(noteSession,key)
}
})
setInterval(()=>{if(!document.hidden&&!document.body.classList.contains('busy')&&!document.activeElement.closest('td')&&!$('dlg').open)pullNotes(noteSession)},10000)
window.addEventListener('focus',()=>{if(!document.activeElement.closest('td'))pullNotes(noteSession)})

