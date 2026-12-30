// The classifier as an ordinary tree: 74 → 741 → 7412 → 74126 → 741264, one level for a digit. Every word in it is the word of the classifier
// (guide74, picture74 in 19-class71.py take it from classinform.ru once and keeps it on this computer): the program adds only the marks and what it measured.
const CLASSES74=['71','72','73','74','75','76']
// The classes of assemblies and products. Their names are here, so that the window opens without 34 pages of the site; the steps below come as for the parts.
// The site has no pictures for them. The same list of numbers is OTHER74 in 19-class71.py.
const OTHER74=new Map([
 ['04','Оборудование для обработки резанием, прессовое, литейное и сварочно-механическое'],
 ['06','Оборудование гидрохимических, тепловых, массообменных процессов'],
 ['10','Оборудование упаковочное и продовольственное'],
 ['16','Оборудование полиграфическое, средства оргтехники, оборудование учебное'],
 ['20','Средства оптико-механические, оптико-электронные наблюдения, управления движением; средства фотометрические, топографические, микрофильмирования, фото-, киноаппаратуры'],
 ['27','Оборудование сельско-, лесохозяйственное, рыбоводства и водного промысла'],
 ['28','Оснастка технологическая; инструмент режущий'],
 ['29','Оснастка технологическая, кроме инструмента режущего'],
 ['30','Сборочные единицы общемашиностроительные'],
 ['31','Подшипники качения'],
 ['32','Тара, мебель'],
 ['33','Изделия культурно-бытового назначения и хозяйственного обихода'],
 ['38','Двигатели (кроме электрических)'],
 ['40','Средства измерений линейных и угловых размеров, параметров движения, времени, силы, массы, температуры, давления, расхода, количества и уровня'],
 ['41','Средства измерений электрических и магнитных величин, ионизирующих излучений; средства интроскопии, определения состава и физико-химических свойств веществ'],
 ['42','Устройства и системы контроля и регулирования параметров технологических процессов, средства телемеханики, охранной и пожарной сигнализации'],
 ['43','Микросхемы, приборы полупроводниковые, электровакуумные, пьезоэлектрические, квантовой электроники, резисторы, соединители, преобразователи электроэнергии, средства вторичного электропитания'],
 ['44','Оборудование технологическое специфическое'],
 ['45','Средства безрельсового транспорта'],
 ['47','Комплексы, агрегаты, машины и аппараты металлургические'],
 ['48','Оборудование подъемно-транспортное и погрузочно-разгрузочное'],
 ['49','Арматура трубопроводная'],
 ['52','Машины электрические вращающиеся'],
 ['56','Источники электрической энергии, системы электроснабжения. Комплекты электрооборудования'],
 ['61','Оборудование буровое, горношахтное, нефтепромысловое, коксовое; оборудование для дробления, разделения, окускования и перемешивания твердых веществ'],
 ['62','Установки котельные и турбинные'],
 ['63','Оборудование строительное, дорожное, коммунальное, кондиционирования и вентиляции воздуха; техника пожарная'],
 ['64','Аппараты коммутационные на напряжение до 1000 В вкл.'],
 ['65','Турбогенераторы. Компенсаторы. Гидрогенераторы. Агрегаты электромашинные. Системы возбуждения, охлаждения электрических машин. Электродвигатели погружные, тяговые, линейные, дугостаторы. Электроприводы. Комплектные устройства на напряжение до 1000 В вкл.'],
 ['66','Средства рельсового транспорта'],
 ['67','Трансформаторы. Конденсаторы. Аппараты электрические высоковольтные (на напряжение свыше 1000 В). Источники света. Приборы и комплексы световые. Электромагниты'],
 ['68','Оборудование электротермическое, электросварочное и для диффузионной сварки. Устройства магнитопроводящие, токопроводящие, электроизолирующие, электромонтажные. Монтаж механический'],
 ['69','Оборудование технологическое стекольной промышленности и предприятий торговли'],
 ['70','Оборудование холодильное, криогенное, для газотермической обработки материалов, для производства изделий из полимерных материалов; бумагоделательное']
])
const part74=c=>CLASSES74.includes(c.slice(0,2)),class74=c=>part74(c)||OTHER74.has(c.slice(0,2))
// The pictures of the groups are our own drawings (class_pictures.py). They are unpacked once, when the classifier is opened, and take the places kept for them.
const ownPics74={}
let unpacking74=null
function unpackPics74(){
 return unpacking74||=(async()=>{
  const bytes=Uint8Array.from(atob(packPics74),c=>c.charCodeAt(0))
  Object.assign(ownPics74,await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate'))).json())
  for(const x of document.querySelectorAll('.pic74'))x.outerHTML=ownPics74[x.dataset.pic]
 })().catch(e=>{unpacking74=null;console.error(e)})
}
/** The picture of a step: of its group or, for a class and a subclass, of the first group in it. */
function guideImg74(code){
 const g=ownGroups74.find(x=>x.startsWith(code.slice(0,4)))
 if(!g)return ''
 if(!ownPics74[g])unpackPics74()
 return ownPics74[g]||'<i class="pic74" data-pic="'+g+'"></i>'
}
const steps74=new Map(),names74=new Map(OTHER74)
/** The classifier to walk through: the tree on the left, the pictures of the chosen step on the right. onpick(code) gets every chosen step. */
function guideNav74(host,onpick){
 host.innerHTML='<div class="tree74"><div class="treeHead74"><b>Классификатор</b><input class="edit" inputmode="numeric" maxlength="6" placeholder="Перейти к коду" aria-label="Перейти к коду"></div><ul role="tree" tabindex="0" aria-label="Ступени классификатора"></ul></div>'+
  '<div class="steps74"><div class="use74" hidden></div><div class="stepsHead74"></div><div class="cards74"></div><div class="facts74"></div><div class="keep74"><small class="muted" role="status"></small><button type="button" hidden></button></div></div>'
 const list=host.querySelector('ul'),cards=host.querySelector('.cards74'),head=host.querySelector('.stepsHead74'),jump=host.querySelector('input'),keep=host.querySelector('.keep74')
 let s={at:'',found:[],own:''},open=new Set(),lost=new Set(),turn=0,shownAt=null
 // «Назад» and «Вперёд» over the opened steps. The steps passed on the run (the arrows, the typed digits, what the program opened itself) leave one place, the last.
 let past=[],at=-1,run=false
 // The buttons stand beside the code, above the tree.
 const home=host.closest('#class71')||host,ways=home.querySelectorAll('[data-way]')
 function mark(code,quick){
  if(code&&code!==past[at]){
   if(quick&&run&&at>=0)past.length=at--
   past.length=at+1;past.push(code);at++;run=quick
   if(past[at-1]===code){past.pop();at--}
  }else if(!quick)run=false
  ways[0].disabled=at<1;ways[1].disabled=at>=past.length-1
 }
 function step(d){
  if(!past[at+d])return
  at+=d;run=false;mark(past[at]);go(past[at],true,null)
 }
 const parts=c=>Array.from({length:Math.max(0,c.length-1)},(_,i)=>c.slice(0,i+2)),named=c=>names74.get(c)||''
 // The codes by the model and in the mark have a row even when the site is out of reach.
 const forced=()=>[...new Set([s.at,s.own,...s.found].flatMap(parts))]
 const kids=p=>!p?[...CLASSES74,...OTHER74.keys()]:[...new Set([...(steps74.get(p)?.items||[]).map(x=>x.code),...forced().filter(c=>c.length===p.length+1&&c.startsWith(p))])].sort()
 const tags=c=>(s.found.some(f=>f.startsWith(c))?'<em class="model74">по модели</em>':'')+(s.own&&s.own.startsWith(c)?'<em class="own74">в обозначении</em>':'')
 function paint(){
  const rows=[]
  function walk(p,level){
   for(const c of kids(p)){
    if(!p&&(c===CLASSES74[0]||c===OTHER74.keys().next().value))rows.push('<li class="head74" role="presentation">'+(part74(c)?'Детали':'Сборки и изделия')+'</li>')
    const leaf=c.length===6,on=open.has(c),deeper=on&&kids(c).length
    // A mark stands at the last visible row of its way, not at every row above it.
    const mark=(s.found.some(f=>f.startsWith(c)&&(!deeper||f===c))?'<em class="model74">по модели</em>':'')+(s.own.startsWith(c)&&s.own&&(!deeper||s.own===c)?'<em class="own74">в обозначении</em>':'')
    rows.push('<li role="treeitem" id="t74-'+c+'" style="--at:'+level+'" aria-level="'+(level+1)+'" aria-selected="'+(c===s.at)+'"'+(c!==s.at&&s.at.startsWith(c)?' class="way74"':'')+(leaf?'':' aria-expanded="'+on+'"')+' data-go="'+c+'">'+
     '<i class="fold74"'+(leaf?'':' data-fold="'+c+'" title="'+(on?'Свернуть':'Развернуть')+'"')+'>'+(leaf?'':icon(on?'down':'right'))+'</i><b>'+c+'</b><span>'+esc(named(c))+mark+'</span></li>')
    if(on){
     walk(c,level+1)
     if(!steps74.has(c))rows.push('<li class="say74" style="--at:'+(level+1)+'">'+(lost.has(c)?'Нет связи с classinform.ru <button type="button" class="plain" data-again="'+c+'">Повторить</button>':'Загружаю…')+'</li>')
    }
   }
  }
  walk('',0)
  const top=list.scrollTop;list.innerHTML=rows.join('');list.scrollTop=top
  const now=s.at&&list.querySelector('[aria-selected=true]')
  if(now)list.setAttribute('aria-activedescendant',now.id);else list.removeAttribute('aria-activedescendant')
  pictures()
 }
 // The row and, when it is open, what is under it come into sight.
 function sight(){
  const now=s.at&&list.querySelector('[aria-selected=true]')
  if(!now)return
  let last=now
  while(last.nextElementSibling&&(last.nextElementSibling.dataset.go||' ').startsWith(s.at)&&last.nextElementSibling.offsetTop+last.nextElementSibling.offsetHeight-now.offsetTop<list.clientHeight)last=last.nextElementSibling
  last.scrollIntoView({block:'nearest'});now.scrollIntoView({block:'nearest'})
 }
 function pictures(){
  const p=s.at,many=p.length<4,html=p&&!part74(p)?'<p class="muted">Для сборок и изделий рисунков в классификаторе нет</p>':many?(p?kids(p):CLASSES74).map(c=>'<button type="button" class="step74" data-go="'+c+'">'+guideImg74(c)+'<b>'+c+'</b><span>'+esc(named(c))+'</span>'+tags(c)+'</button>').join(''):
   guideImg74(p)?'<figure class="group74">'+guideImg74(p)+'</figure>':'<p class="muted">Рисунка группы нет</p>'
  // A number may hold a code the classifier does not have.
  const up=steps74.get(p.slice(0,-1)),none=up&&!up.items.some(x=>x.code===p)
  head.innerHTML=p?'<b>'+p+'</b> <span'+(none?' class="muted"':'')+'>'+esc(named(p)||(none?'Такого кода в классификаторе нет':''))+'</span>':'<span>Выберите класс</span>'
  if(cards.html74===html)return
  const same=shownAt===p,top=cards.scrollTop
  shownAt=p;cards.html74=html;cards.className='cards74 '+(many?'pics74':'one74');cards.innerHTML=html;cards.scrollTop=same?top:0
 }
 async function load(p){
  if(!p||p.length>5||steps74.has(p))return
  const got=await fetch('/eskd74/'+p+'.json').then(r=>r.json()).catch(()=>({offline:true}))
  if(got.offline){lost.add(p);return}
  lost.delete(p);steps74.set(p,got)
  for(const x of [...got.way||[],...got.items||[]])if(x.name)names74.set(x.code,x.name)
 }
 // Every page that comes is shown at once; an answer for another part only fills the memory.
 async function fill(list,look){
  const now=++turn
  paint();if(look)sight()
  await Promise.all(list.map(async p=>{
   if(steps74.has(p))return
   await load(p)
   if(now===turn&&host.isConnected){paint();if(look)sight()}
  }))
 }
 function go(code,tell=true,quick=false){
  s.at=code
  if(quick!==null)mark(code,quick)
  for(const p of parts(code))if(p.length<6)open.add(p)
  fill(parts(code),true)
  if(tell)onpick(code)
 }
 function fold(p){if(open.has(p)){open.delete(p);turn++;paint()}else{open.add(p);fill([p])}}
 host.addEventListener('click',e=>{
  const f=e.target.closest('[data-fold]'),b=e.target.closest('[data-go]')
  const again=e.target.closest('[data-again]')?.dataset.again
  if(again){lost.delete(again);fill([again]);names()}
  else if(f)fold(f.dataset.fold)
  // A second click on the open step folds it.
  else if(b){if(b.dataset.go===s.at&&b.closest('ul')&&s.at.length<6)fold(s.at);else go(b.dataset.go)}
 })
 list.addEventListener('keydown',e=>{
  if(!['ArrowDown','ArrowUp','ArrowLeft','ArrowRight','Home','End'].includes(e.key)||e.ctrlKey||e.altKey)return
  e.preventDefault();e.stopPropagation()
  const rows=[...list.querySelectorAll('[data-go]')].map(x=>x.dataset.go),i=rows.indexOf(s.at)
  // The arrows only move along the rows, a branch is opened by «→».
  const to=c=>{if(!c||c===s.at)return;s.at=c;mark(c,true);paint();sight();onpick(c)}
  if(e.key==='ArrowRight'){if(!s.at)to(rows[0]);else if(s.at.length<6&&!open.has(s.at))fold(s.at);else to(rows[i+1]?.startsWith(s.at)?rows[i+1]:'')}
  else if(e.key==='ArrowLeft'){if(open.has(s.at)&&s.at.length<6)fold(s.at);else if(s.at.length>2)to(s.at.slice(0,-1))}
  else to(e.key==='Home'?rows[0]:e.key==='End'?rows[rows.length-1]:rows[Math.max(0,Math.min(rows.length-1,i+(e.key==='ArrowDown'?1:-1)))])
 })
 jump.oninput=()=>{const c=jump.value.replace(/\D/g,'').slice(0,6);if(jump.value!==c)jump.value=c;if(c.length>1&&class74(c))go(c,true,true)}
 for(const b of ways)b.onclick=()=>step(+b.dataset.way)
 home.addEventListener('keydown',e=>{
  if(!e.altKey||e.ctrlKey||!['ArrowLeft','ArrowRight'].includes(e.key))return
  e.preventDefault();e.stopPropagation();step(e.key==='ArrowLeft'?-1:1)
 })
 home.addEventListener('mouseup',e=>{if(e.button===3||e.button===4){e.preventDefault();e.stopPropagation();step(e.button===3?-1:1)}})
 // ---- the copy on this computer: the server walks through the site by itself, without haste, and goes on from where it stopped.
 let timer=0
 const say=keep.querySelector('small'),button=keep.querySelector('button')
 async function kept(act='state'){
  clearTimeout(timer)
  const x=await request('/class71',{keep:act,quiet:true}).catch(()=>null)
  if(!x||!host.isConnected)return
  say.textContent=x.run?'Скачиваю названия · '+(x.total?x.done+' из '+x.total:'разделов прочитано: '+x.read):x.error?x.error:x.full?'Названия сохранены на этом компьютере':'Названия: classinform.ru'
  button.hidden=!!x.full&&!x.run;button.dataset.act=x.run?'stop':'start'
  button.textContent=x.run?'Остановить':'Скачать все названия'
  button.title=x.run?'Скачанное останется, позже можно продолжить':'Все ступени классов 71–76 до шестой цифры сохранятся на этом компьютере и будут видны без интернета. Около 45 минут, можно работать дальше'
  if(x.run)timer=setTimeout(kept,2000)
 }
 button.onclick=()=>kept(button.dataset.act)
 let asked=false
 // The names of the classes stand on the pages of the classes.
 async function names(){for(const c of CLASSES74){if(!host.isConnected)return;if(!named(c)){await load(c);paint()}}}
 return {
  /** A step chosen before: the same as a click on it. quick: it takes the place of the last step in «Назад». */
  pick(code,quick=true){go(code,true,quick)},
  /** Other codes are offered for the same part: the tree keeps its step and opens the ways to them. */
  found(list){s.found=list;open=new Set([...parts(s.at),...list.flatMap(parts)].filter(p=>p.length<6&&!list.includes(p)));fill([...open],true)},
  /** Another part has its own way. */
  fresh(){past=[];at=-1;run=false;mark('')},
  /** The window is open: the names of the classes and the state of the copy are asked for. */
  wake(){if(asked)return;asked=true;kept();names()},
  /** found: codes or known digits by the model; the tree opens where they still agree. Returns that step. */
  show({found=[],own='',at}){
   let same=found[0]||''
   for(const c of found)while(!c.startsWith(same))same=same.slice(0,-1)
   s={found,own,at:''};open=new Set();jump.value=''
   const start=found.length?(same.length>1?same:''):at||''
   // Two possible codes are both in sight.
   const ways=[...new Set(found.flatMap(parts))].filter(p=>p.length<6&&!found.includes(p))
   s.at=start;mark(start,true)
   for(const p of [...parts(start),...ways])if(p.length<6)open.add(p)
   list.scrollTop=0;fill([...open],true)
   return start
  }
 }
}
