// Two tables of the structure (51-two200.js): side200 tells which one $('rows'), $('heads')… stand for.
var side200=1,mute200=false,dumb200=false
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
const chipKinds182=[['Сборки','Сборки и подсборки'],['Спецификации','Сборки со спецификацией'],['Детали','Детали'],['Крепёж','Стандартные изделия и крепёж'],['ПКИ','Покупные изделия'],['Виртуальные','Виртуальные позиции'],['Исключённые','Исключённые (погашенные) компоненты'],['С комментарием','Есть комментарий'],['С замечаниями','Есть замечания программы'],['Вне сборки','Файлы в папке сборки, которых нет в дереве · группой в конце дерева']]
// The ready chips and the user's own ones (look.ownChips200: a name and words, 49-find200.js). look.chips182 keeps the
// chosen ones in their order; the chips that came later are added to an older choice once.
function chipAll200(){return [...chipKinds182,...(look.ownChips200||[]).map(x=>[x.name,'Свой чипс: '+x.text])]}
function chipShown182(){
 if(!Array.isArray(look.chips182))return chipKinds182
 if(!look.chipsNew200){look.chipsNew200=true;look.chips182=[...new Set([...look.chips182,'С комментарием','С замечаниями','Вне сборки'])]}
 const all=new Map(chipAll200().map(x=>[x[0],x]))
 return look.chips182.map(c=>all.get(c)).filter(Boolean)
}
function chipHit182(r,c){
 switch(c){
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
function chipMatch182(r,set){
 // The product itself is a frame of the tree, but its specification is one of the specifications.
 if(r.parent==null)return set.has('Спецификации')&&chipHit182(r,'Спецификации')
 for(const c of set)if(chipHit182(r,c))return true
 return false
}
let initial=snapshot.rows,root=initial[0]
let data=structuredClone(initial),selected=new Set,closed=new Set,flat=false,shown=[],historyList=[],anchor=null
const diffs=()=>data.flatMap(r=>Object.keys(labels).filter(k=>r[k]!==initial[r.id][k]).map(k=>({r,k,old:initial[r.id][k]})))
const cols={idx:['Обозначение',222],fname:['Имя файла',240],preview:['Предпросмотр',159],mark:['Обозначение',156],name:['Наименование',205],parentName:['Вхождение',247],type:['Тип',114],qty:['Шт.',68],total:['Всего',81],note200:['Прим.',96],first200:['Перв. примен.',140],izm200:['Изм.',58],mat:['Материал',172],mass:['Масса, г',96],docs:['Документы',144],pdf:['PDF',72],modified:['Дата изменения',174],comment:['Комментарий',180],color:['Цвет',76],layer:['Слой',98],section:['Раздел спецификации',170]}
const modelKeys60=()=>Object.keys(cols).filter(k=>!['mark','pdf'].includes(k))
const factoryPrefs132=/*FACTORY_PREFS*/{}
const factoryGrid132=factoryPrefs132.okbsp3||{},factoryLook132=factoryPrefs132.okbspLook||{}
// «Прим.» came later than the saved orders: it takes the place it has in a specification, after the quantity.
const noteOrder200=(list,had)=>{list=noteFirst200(list,had);if(had?.includes('izm200'))return list;list=list.filter(k=>k!=='izm200');const at=list.indexOf('docs');list.splice(at<0?list.length:at,0,'izm200');return list}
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
function savePrefs(){
if(side200!==1)return inSide200(1,savePrefs)
if(strip190.n!==1)return inStrip200(1,savePrefs)
if(!local)return
let prefs={okbsp3:{autoWidth:true,order,width,hidden:[...hidden],dark,parentMode,fullFile},okbspThemes:schemes,okbspLook:look,'okbsp.tree.order':{order:groupOrder,native:nativeOrder,nameTypes:[...nameTypes]}}
let key=JSON.stringify(prefs)
if(key===lastPrefs)return
lastPrefs=key
try{for(let [k,v] of Object.entries(prefs))localStorage.setItem(k,JSON.stringify(v))}catch{}
request('/prefs',prefs).catch(e=>{lastPrefs='';noteStatus('Настройки не сохранены. '+e.message)})
}
let hidden=new Set(hiddenDefault),notes={},dark=true,parentMode='mark',fullFile=false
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
if(typeof p.dark==='boolean')dark=p.dark;fullFile=p.fullFile===true;parentMode=["idx","name"].includes(p.parentMode)?p.parentMode:"mark"}}catch{}
function persist(){
savePrefs()
try{localStorage.okbsp3=JSON.stringify({autoWidth:true,order,width,hidden:[...hidden],dark,parentMode,fullFile})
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
mint:['Мята',0,'#e5f2eb','#fbfffc','#edf8ef','#bfd9cd','#16372d','#46695a','#147349','#195d42','#caead7','#e0f2db','#b6e4cc'],
lilac:['Сирень',0,'#efebf7','#fffdff','#f5effb','#d9cce9','#312443','#66537b','#7341a7','#60368c','#e4d6fa','#f1e3f6','#d9c3f6'],
peach:['Персик',0,'#f9eee9','#fffcfa','#fff2eb','#e9cfc5','#402927','#77574d','#a5402d','#883e35','#f8dbd0','#f6e8d7','#facdbd'],
pine:['Хвоя',1,'#0e1c19','#162722','#20372e','#345047','#e2f5ea','#aacabd','#7ae7a5','#196141','#214938','#283f39','#325943'],
copper:['Медь',1,'#211b18','#2a2320','#392f29','#554337','#f7ece4','#d4b8a8','#ffa772','#804528','#553929','#483631','#634331'],
ocean:['Океан',1,'#081921','#10252e','#183440','#2c4b5a','#def6fa','#a2c6d3','#59dbef','#106379','#174559','#1c394b','#21576a'],
graphite:['Графит',1,'#191919','#222222','#2d2d2d','#3b3b3b','#ececec','#bababa','#79cbbd','#195e55','#2b4946','#303f49','#2e4541'],
midnight:['Полночь',1,'#0e1625','#152237','#1f314a','#31455e','#e3edf8','#a7bbd0','#86c4ff','#185481','#213f62','#243d4c','#274867'],
plum:['Слива',1,'#1d1924','#27212f','#342c41','#493c59','#eee8fa','#c8b9d6','#ccadff','#674090','#45345f','#38344f','#513b65'],
paper:['Бумага',0,'#edf1f4','#ffffff','#f1f5f7','#d7e0e6','#172733','#4c6270','#087b70','#126358','#d6ede9','#e2f2ef','#caebe5'],
sky:['Небо',0,'#eaf0f9','#ffffff','#eff5fd','#cad9eb','#1b334d','#526985','#1369bd','#154b78','#d3e8fc','#d8f1ef','#c6dffc'],
sand:['Песок',0,'#f3efe5','#fffdf8','#f7f2e7','#e2d9c6','#342e27','#6b6052','#936029','#76502b','#ebdfc6','#eae7d7','#f0dfc0'],
fog:['Туман',0,'#eceef1','#fcfcfd','#f1f2f5','#d5d8df','#23272f','#59606d','#4b569f','#3d4674','#dde0ee','#e8e9ef','#d0d5ec'],
olive:['Олива',0,'#f0f1e6','#fdfdf8','#f3f4e9','#d8dbc4','#2a2e1c','#5e6448','#5d6b1f','#4c5724','#e0e5c6','#ebeddb','#d5dfae'],
rose:['Роза',0,'#f7edef','#fffcfd','#fbf1f3','#e8cfd5','#3b2229','#75545d','#a0395a','#7c3048','#f4d9df','#f5e6e4','#f3c9d4'],
contrast:['Контраст',0,'#f2f2f2','#ffffff','#e9e9e9','#b4b4b4','#000000','#404040','#0049b0','#0b2f66','#d6e4fa','#e9eef6','#b9d3fb'],
blueprint:['Синька',1,'#0b2140','#102c54','#193a69','#2f5488','#eaf3ff','#b2c8e6','#9ad4ff','#1f5fa3','#234b80','#1f4170','#2d5c99'],
moss:['Мох',1,'#171a12','#1f2319','#2b3022','#424935','#eef0e2','#bcc2a6','#bccf7c','#4d5c24','#3a4428','#343a2c','#46522d'],
cherry:['Вишня',1,'#201519','#2a1c21','#39272e','#563c45','#f8e9ed','#d5b4be','#f5a0b5','#7c2c45','#532f3b','#443038','#633646'],
coal:['Уголь',1,'#0f0f10','#161718','#222426','#35383b','#e6e7e8','#a9adb1','#a6c3dc','#34495c','#28323b','#23282d','#31404d']}
let schemes={light:'paper',dark:'graphite'}
try{let p=JSON.parse(localStorage.okbspThemes);if(p&&paletteDefs[p.light]?.[1]===0&&paletteDefs[p.dark]?.[1]===1)schemes=p}catch{}
const faces=['Segoe UI','Arial','Calibri','Verdana','Tahoma','Consolas','Times New Roman','GOST type A','GOST type B']
const tones={bg:'Фон окна',surface:'Фон таблицы',shade:'Шапка и кнопки',edge:'Сетка',text:'Текст',muted:'Подписи',accent:'Акцент и ветви',root:'Главная сборка',sub:'Подсборка',deep:'Вложенная сборка',sel:'Выделение'}
const defaultLook55={"colors": {"graphite": {"bg": "#191919", "surface": "#222222", "shade": "#2d2d2d", "edge": "#3b3b3b", "text": "#ececec", "muted": "#bababa", "accent": "#79cbbd", "root": "#195e55", "sub": "#2b4946", "deep": "#303f49", "sel": "#2e4541"}}, "dwKeys": ["file", "pdf", "preview", "name", "mat", "stampMass", "ra", "first", "tt"], "dwWidths": {}, "hoverPdf": true, "bold": false, "italic": false, "font": "", "size": 0, "fontColumns38": null, "rows": {}, "rowSpeed43": 6, "pan": {"right": {"mode": "auto", "invert": true, "speed": 100}, "middle": {"mode": "drag", "invert": false, "speed": 100}}, "format46": {}, "pdfSheets": true, "diffRa": false, "hover3": false, "hidePki38": false, "hideOther38": false, "pair41": true, "thumbStyle": "normal", "ra": "3,2", "rowH": 38, "islands48": ["tree", "otherTab", "specTab", "quick42", "query", "owner44", "allRows43", "fold", "clear", "layout", "open", "fill", "batch", "paintModels", "more"], "dwRow38": 116, "panelSide42": "left", "align38": "left", "dock36": true}
let look=structuredClone(defaultLook55)
try{
 const stored=JSON.parse(localStorage.okbspLook)
 if(stored&&typeof stored==='object'){
  if(!('panelSide42' in stored)&&'align38' in stored)look.panelSide42=stored.align38==='right'?'left':'right'
  Object.assign(look,stored)
 }
}catch{}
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
'font-weight:'+(f.bold?700:400)+'!important;font-style:'+(f.italic?'italic':'normal')+'!important}'+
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
function rowFontPanel(){
let sizes=Array.from({length:19},(_,i)=>'<option value="'+(10+i)+'">'+(10+i)+' px</option>').join('')
return '<section id="rowFonts" hidden><div class="card74"><h4>Размер и начертание по типам</h4><p class="muted">«Общий» берёт размер из раздела «Оформление». Настройки действуют во всех проектах на этом компьютере.</p><div class="typeGrid"><strong>Тип и образец</strong><strong>Размер</strong>'+[['bold','Жирный'],['italic','Курсив']].map(([f,t])=>'<label class="all74"><input type="checkbox" data-all74="'+f+'" aria-label="'+t+' — все типы">'+t+'</label>').join('')+
Object.entries(fontTypes).map(([k,[label]])=>'<div class="typeExample" id="example_'+k+'">'+label+'</div><select aria-label="Размер — '+label+'" id="size_'+k+'"><option value="" data-common74>Как в «Оформлении»</option>'+sizes+'</select>'+
['bold','italic'].map((f,i)=>'<input type="checkbox" id="'+f+'_'+k+'" aria-label="'+(i?'Курсив':'Жирный')+' — '+label+'">').join('')).join('')+
'</div><div class="actions74"><button type="button" id="resetRowFonts">По умолчанию</button></div></div></section>'
}
function readRowFonts(){
let rows={}
for(let [k,[,base]] of Object.entries(fontTypes)){
let size=Number($('size_'+k).value),bold=$('bold_'+k).checked,italic=$('italic_'+k).checked
if(size||bold!==base||italic)rows[k]={size,bold,italic}
}
return rows
}
function rowExamples(){
// «Общий» shows the size it stands for, so it is clear what the row will get.
for(const o of $('rowFonts').querySelectorAll('[data-common74]'))o.textContent='Общий · '+($('size').value||13)+' px'
for(const all of $('rowFonts').querySelectorAll('[data-all74]'))syncAll74(all,Object.keys(fontTypes).map(k=>$(all.dataset.all74+'_'+k)))
for(let [k,[,,bg]] of Object.entries(fontTypes)){
let back=$('tone_'+bg).value
Object.assign($('example_'+k).style,{fontFamily:$('face').value||'Segoe UI',fontSize:($('size_'+k).value||$('size').value||13)+'px',fontWeight:$('bold_'+k).checked?'700':'400',fontStyle:$('italic_'+k).checked?'italic':'normal',background:back,color:k==='main'?ink(back):$('tone_text').value})
}
}
// A new common size is seen at once on the tab «Шрифты строк».
document.addEventListener('change',e=>{if(e.target.id==='size'&&$('rowFonts'))rowExamples()})
function fillRowFonts(rows={}){
for(let [k,[,base]] of Object.entries(fontTypes)){
let f=rows[k]
$('size_'+k).value=f?.size||''
$('bold_'+k).checked=f?.bold??base
$('italic_'+k).checked=!!f?.italic
}
rowExamples()
}

function theme(){
applyRowFonts();appearance38()
document.body.classList.toggle('allBold',!!look.bold);document.body.classList.toggle('allItalic',!!look.italic)
let key=schemes[dark?'dark':'light'],def=paletteDefs[key]
document.body.classList.toggle('dark',dark);document.body.dataset.palette=key
const body=document.body
Object.keys(tones).forEach((v,i)=>body.style.setProperty('--ui-'+v,look.colors[key]?.[v]||def[i+2]))
try{
 const colors=Object.fromEntries(Object.keys(tones).map(v=>[v,body.style.getPropertyValue('--ui-'+v)]))
 const clipboardTheme=JSON.stringify({dark,colors})
 if(localStorage.okbspClipboardTheme!==clipboardTheme)localStorage.okbspClipboardTheme=clipboardTheme
}catch{}
 for(const level of ['root','sub','deep'])body.style.setProperty('--assembly-'+level+'-ink64',ink(body.style.getPropertyValue('--ui-'+level)))
 for(const type of Object.keys(types64)){
  const fallback=defaultTypeColor64(type)
  const colors=look.typeColors64?.[dark?'dark':'light']?.[type]||fallback
  for(const field of ['fg','bg'])body.style.setProperty('--type-'+type+'-'+field+'64',safeColor64(colors[field],fallback[field]))
 }
body.classList.toggle('userfont',faces.includes(look.font))
body.classList.toggle('usersize',!!look.size)
body.style.setProperty('--face','"'+(look.font||'Segoe UI')+'"')
body.style.setProperty('--size',(look.size||13)+'px')
for(let [name,v] of [['rootInk','root'],['actionInk','accent']])body.style.setProperty('--'+name,ink(body.style.getPropertyValue('--ui-'+v)))
tintCells76()
$('theme').textContent=dark?'☀':'☾'
$('theme').title=def[0]+' · Левый клик — сменить яркость, правый — выбрать тему'
$('theme').setAttribute('aria-label',$('theme').title)
$('paletteMenu').innerHTML=[0,1].map(n=>'<section><b>'+(n?'Тёмные':'Светлые')+'</b>'+Object.entries(paletteDefs).filter(([,v])=>v[1]===n).map(([k,v])=>'<button data-palette="'+k+'"><i style="background:linear-gradient(115deg,'+v[2]+' 49%,'+v[8]+' 50%)"></i>'+v[0]+'<span class="grow"></span>'+(k===key?'✓':'')+'</button>').join('')+'</section>').join('')
}
$('theme').onclick=()=>{dark=!dark;theme();persist();$('paletteMenu').hidden=true}
$('theme').oncontextmenu=e=>{e.preventDefault();$('paletteMenu').hidden=!$('paletteMenu').hidden}
$('paletteMenu').onclick=e=>{
let btn=e.target.closest('button');if(!btn)return
let key=btn.dataset.palette;dark=!!paletteDefs[key][1];schemes[dark?'dark':'light']=key
theme();persist();$('paletteMenu').hidden=true
try{localStorage.okbspThemes=JSON.stringify(schemes)}catch{}
}
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#theme,#paletteMenu'))$('paletteMenu').hidden=true})
async function changePin(toggle){
if(!local){if(toggle)modal('Поверх окон','<p>Запустите «Менеджер проекта.exe».</p>');return}
let old=document.title,token=Array.from(crypto.getRandomValues(new Uint8Array(8)),v=>v.toString(16).padStart(2,'0')).join('')
$('pin').disabled=true
try{
document.title='ОКБСП-'+token+' · '+old
let res=await request('/pin',{token,toggle})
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
$('choose').onclick=()=>{
modal('Видимые столбцы','<div class="ownerMode"><b>Вхождение</b><label><input type="radio" name="ownerMode" value="mark" '+(parentMode==='mark'?'checked':'')+'> Децимальный номер</label><label><input type="radio" name="ownerMode" value="idx" '+(parentMode==='idx'?'checked':'')+'> Внутренний индекс</label><label><input type="radio" name="ownerMode" value="name" '+(parentMode==='name'?'checked':'')+'> Наименование</label></div><div class="line"><button type="button" id="showAll" >Показать все</button><button type="button" id="common">Основные</button><button type="button" id="restoreWidth">Сброс вида</button></div><div class="choices">'+order.map(k=>'<label class="option"><input type="checkbox" value="'+k+'" '+(hidden.has(k)?'':'checked')+'>'+cols[k][0]+'</label>').join('')+'</div><p class="muted">'+(foldButtons107[foldButton107()][1]?foldButtons107[foldButton107()][1]+' на заголовке сворачивает столбец, щелчок':'Щелчок')+' по узкой полоске раскрывает его. Меню столбца открывается правой кнопкой.</p>',()=>{
let off=boxes.filter(b=>!b.checked).map(b=>b.value)
if(off.length===order.length){$('error').textContent='Оставьте хотя бы один столбец';return false}
changeParentMode(document.querySelector('input[name=ownerMode]:checked').value)
hidden=new Set(off);off.forEach(k=>delete filters[k]);clearSelection();persist();render()
})
let boxes=[...document.querySelectorAll('.choices input')]
$('restoreWidth').onclick=()=>{order=modelKeys60();width=defaults();persist();render();$('dlg').close()};$('showAll').onclick=()=>boxes.forEach(b=>b.checked=true)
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

