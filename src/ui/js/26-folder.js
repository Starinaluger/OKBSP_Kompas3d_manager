// «Папка проекта»: the folders on the left, the files on the right, as in Explorer.
const files111={project:'',path:'',items:[],dirs:[],stars:[],name:'',open:new Set(['']),sel:new Set(),anchor:'',clip:null,turn:0,more:false}
const fileViews111={details:['Таблица','M4 5h16M4 10h16M4 15h16M4 20h16'],list:['Список','M4 5h3v3H4zM10 6.5h10M4 10.5h3v3H4zM10 12h10M4 16h3v3H4zM10 17.5h10'],tiles:['Плитка','M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z'],big:['Крупная плитка','M4 4h16v16H4zM4 16l5-5 4 4 2-2 5 4']}
const fileKinds111={'.pdf':['PDF','#d64545','PDF'],'.cdw':['CDW','#7a5bd0','Чертёж КОМПАС'],'.m3d':['M3D','#1f8f83','Деталь КОМПАС'],'.a3d':['A3D','#2b74c4','Сборка КОМПАС'],'.spw':['SPW','#0b8a7c','Спецификация КОМПАС'],'.frw':['FRW','#8b6fd6','Фрагмент КОМПАС'],'.kdw':['KDW','#8b6fd6','Документ КОМПАС'],
 '.doc':['DOC','#2f64b5','Документ Word'],'.docx':['DOC','#2f64b5','Документ Word'],'.xls':['XLS','#22824a','Таблица Excel'],'.xlsx':['XLS','#22824a','Таблица Excel'],'.csv':['CSV','#22824a','Таблица CSV'],'.ppt':['PPT','#c2562d','Презентация'],'.pptx':['PPT','#c2562d','Презентация'],
 '.png':['PNG','#b6519c','Изображение'],'.jpg':['JPG','#b6519c','Изображение'],'.jpeg':['JPG','#b6519c','Изображение'],'.bmp':['BMP','#b6519c','Изображение'],'.gif':['GIF','#b6519c','Изображение'],'.webp':['IMG','#b6519c','Изображение'],'.tif':['TIF','#b6519c','Изображение'],'.tiff':['TIF','#b6519c','Изображение'],
 '.step':['STEP','#b7791f','Модель STEP'],'.stp':['STEP','#b7791f','Модель STEP'],'.stl':['STL','#b7791f','Модель STL'],'.dxf':['DXF','#b7791f','Чертёж DXF'],'.dwg':['DWG','#b7791f','Чертёж DWG'],'.zip':['ZIP','#7d7466','Архив'],'.rar':['RAR','#7d7466','Архив'],'.7z':['7Z','#7d7466','Архив'],'.txt':['TXT','#66727d','Текст']}
const pictured111=new Set(['.pdf','.cdw','.m3d','.a3d','.spw','.frw','.png','.jpg','.jpeg','.bmp','.gif','.webp','.tif','.tiff'])
function inFolder111(){return document.querySelector('main').classList.contains('folderMode111')}
function files111Look(){return look.folder111??={view:'details',sort:'name',dir:1}}
function fileKind111(x){return x.dir?['','','Папка с файлами']:fileKinds111[x.ext]||[x.ext.slice(1,5).toUpperCase()||'—','#66727d',x.ext?'Файл '+x.ext.slice(1).toUpperCase():'Файл']}
function fileIcon111(x){
 if(x.dir)return '<span class="fIcon111">'+folderIcon76+'</span>'
 const [text,color]=fileKind111(x)
 return '<span class="fIcon111 sheet111" style="--kind111:'+color+'"><svg viewBox="0 0 32 40" aria-hidden="true"><path class="page111" d="M5 1.5h15L29.5 11v25a2.5 2.5 0 0 1-2.5 2.5H5A2.5 2.5 0 0 1 2.5 36V4A2.5 2.5 0 0 1 5 1.5z"/><path class="corner111" d="M20 1.5V11h9.5"/><rect x="0" y="20" width="32" height="13" rx="2.5"/><text x="16" y="29.6" text-anchor="middle">'+esc(text)+'</text></svg></span>'
}
function fileSize111(n){for(const [unit,size] of [['ГБ',1073741824],['МБ',1048576]])if(n>=size)return (n/size).toFixed(n/size<10?1:0).replace('.',',')+' '+unit;return Math.max(n?1:0,Math.round(n/1024))+' КБ'}
function fileTime111(t){return new Date(t).toLocaleString('ru',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'}).replace(',','')}
function ask111(action,args={}){return request('/files111',{action,...args})}
function starred111(path){return files111.stars.some(x=>x.path===path)}
function upper111(path){return path.includes('\\')?path.slice(0,path.lastIndexOf('\\')):''}
function fileUrl111(x,large){return '/file111/'+encodeURIComponent(snapshot.project)+'/'+encodeURIComponent(x.path)+'?v='+encodeURIComponent(x.version)+(large?'&hq=1':'')}
function chosen111(){return files111.items.filter(x=>files111.sel.has(x.path))}

function folderMode111(on){
 const main=document.querySelector('main')
 if(on===inFolder111())return
 if(on){
  if(drawingsOpen)drawingMode(false)
  buy='';specSwitch(false);setOutside(false);cancel33()
 }
 main.classList.toggle('folderMode111',on)
 $('folderView111').hidden=!on
 $('folder111').classList.toggle('active',on);$('folder111').setAttribute('aria-pressed',String(on))
 render()
 if(!on)return
 if(files111.project!==snapshot.project){
  Object.assign(files111,{project:snapshot.project,path:'',items:[],dirs:[],stars:[],name:'',open:new Set(['']),sel:new Set(),anchor:'',more:false})
  $('query111').value=''
 }
 drawFolder111();refreshFolder111(true)
}
$('folder111').onclick=()=>folderMode111(!inFolder111())
document.addEventListener('click',e=>{
 if(inFolder111()&&e.target.closest('#tree,#otherTab,#specTab,#drawingTab,#fast,#pki,#other33'))folderMode111(false)
},true)

async function refreshFolder111(keep=false){
 const turn=++files111.turn,project=snapshot.project
 try{
  const tree=await ask111('tree'),list=await ask111('list',{path:files111.path,query:$('query111').value})
  if(turn!==files111.turn||project!==snapshot.project)return
  Object.assign(files111,{dirs:tree.dirs,stars:tree.stars,name:tree.name,folder:tree.folder,levels:tree.levels,work:tree.work,items:list.items,more:list.more})
  const here=new Set(list.items.map(x=>x.path))
  files111.sel=new Set(keep?[...files111.sel].filter(p=>here.has(p)):[])
  drawFolder111()
 }catch(error){
  if(turn!==files111.turn)return
  if(files111.path){files111.path='';return refreshFolder111()}
  files111.items=[];drawFolder111();folderNote111(error.message,true)
 }
}
async function goFolder111(path,select=''){
 files111.path=path;files111.sel=new Set(select?[select]:[]);files111.anchor=files111.cursor=select;$('query111').value=''
 for(let p=path;p;p=upper111(p))files111.open.add(upper111(p))
 folderNote111('')
 await refreshFolder111(!!select)
 if(select)$('fileList111').querySelector('[data-file="'+CSS.escape(select)+'"]')?.scrollIntoView({block:'nearest'})
 else $('fileList111').scrollTop=0
}
function folderNote111(text,bad=false){const el=$('fileNote111');if(el){el.textContent=text;el.classList.toggle('err',bad)}}
async function doFolder111(text,fun){
 folderNote111(text)
 try{await fun()}catch(error){folderNote111('');modal('Не удалось выполнить','<p>'+esc(error.message)+'</p>')}
}

// The skeleton is drawn once, its parts are redrawn separately.
function drawFolder111(){
 const box=$('folderView111')
 if(!box.firstChild){
  box.innerHTML='<div class="fBar111"><button id="fUp111" title="На уровень выше · Backspace" aria-label="На уровень выше">'+icon('undo')+'</button><button id="fBase111" title="Выбрать папку проекта" aria-label="Выбрать папку проекта">'+icon('sliders')+'</button><div id="fCrumbs111"></div><span class="grow"></span><select id="fSort111" title="Порядок файлов" aria-label="Порядок файлов"><option value="name">По имени</option><option value="time">По дате</option><option value="ext">По типу</option><option value="size">По размеру</option></select><div class="segments111" role="group" aria-label="Вид">'+Object.entries(fileViews111).map(([k,[name,d]])=>'<button data-view111="'+k+'" title="'+name+'" aria-label="'+name+'"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg></button>').join('')+'</div><button id="fPrint111" title="Напечатать выбранные PDF · Ctrl+P">Печать</button><button id="fNew111">+ Папка</button><button id="fShow111" title="Открыть эту папку в Проводнике">Проводник</button><button id="fFresh111" title="Обновить · F5" aria-label="Обновить">'+icon('refresh')+'</button></div>'+
   '<div class="fBody111"><nav id="fTree111" class="scroll111" aria-label="Папки"></nav><div id="fileList111" class="scroll111" tabindex="0" aria-label="Файлы"></div><aside id="fInfo111"></aside></div><div class="fFoot111"><b id="fCount111"></b><span id="fileNote111"></span></div>'
  bindFolder111(box)
 }
 const prefs=files111Look()
 box.querySelectorAll('[data-view111]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view111===prefs.view)))
 $('fSort111').value=prefs.sort
 $('fUp111').disabled=!files111.path;$('fBase111').disabled=(files111.levels||[]).length<2
 $('query111').placeholder=files111.path?'Поиск в «'+files111.path.split('\\').pop()+'»':'Поиск в папке проекта'
 const parts=files111.path?files111.path.split('\\'):[]
 $('fCrumbs111').innerHTML=[['',files111.name||'Папка проекта'],...parts.map((name,i)=>[parts.slice(0,i+1).join('\\'),name])].map(([path,name])=>'<button class="plain" data-go111="'+esc(path)+'">'+esc(name)+'</button>').join('<i>›</i>')
 drawTree111();drawFiles111()
}
function drawTree111(){
 const kids=new Map()
 for(const d of files111.dirs){const up=upper111(d);if(!kids.has(up))kids.set(up,[]);kids.get(up).push(d)}
 const row=(path,name,level,more)=>'<div class="fDir111'+(path===files111.path?' active':'')+'" style="--depth111:'+level+'" data-go111="'+esc(path)+'" title="'+esc(path||files111.folder||'')+'">'+(more?'<button class="plain tw111" data-open111="'+esc(path)+'" aria-label="Раскрыть">'+icon(files111.open.has(path)?'down':'right')+'</button>':'<i class="tw111"></i>')+folderIcon76+'<span>'+esc(name)+'</span></div>'
 const walk=(up,level)=>(kids.get(up)||[]).sort((a,b)=>a.localeCompare(b,'ru',{numeric:true})).map(d=>row(d,d.slice(up?up.length+1:0),level,kids.has(d))+(files111.open.has(d)?walk(d,level+1):'')).join('')
 const top=$('fTree111').scrollTop
 $('fTree111').innerHTML='<h4>'+icon('star')+'Избранное</h4>'+(files111.stars.map(x=>'<div class="fDir111 star111" data-star111="'+esc(x.path)+'" title="'+esc(x.path)+'">'+fileIcon111({dir:x.dir,ext:(x.path.match(/\.[^.\\]+$/)||[''])[0].toLowerCase()})+'<span>'+esc(x.path.split('\\').pop())+'</span><button class="plain" data-unstar111 title="Убрать из избранного" aria-label="Убрать из избранного">×</button></div>').join('')||'<p class="muted">Отметьте звёздочкой частые документы</p>')+
  '<h4>'+icon('folder')+'Папки проекта</h4>'+row('',files111.name||'Проект',0,false)+walk('',1)
 $('fTree111').scrollTop=top
}
function sorted111(){
 const {sort,dir}=files111Look(),compare=new Intl.Collator('ru',{numeric:true,sensitivity:'base'}).compare
 return files111.items.slice().sort((a,b)=>b.dir-a.dir||dir*(sort==='name'?0:sort==='ext'?compare(a.ext,b.ext):a[sort]-b[sort])||(sort==='name'?dir:1)*compare(a.name,b.name))
}
let seenFiles111=null
function drawFiles111(){
 const prefs=files111Look(),list=sorted111(),box=$('fileList111'),query=$('query111').value.trim(),top=box.scrollTop
 const cut=new Set(files111.clip?.move?files111.clip.paths:[])
 const star=x=>'<button class="plain starBtn111'+(starred111(x.path)?' on':'')+'" data-mark111 title="'+(starred111(x.path)?'Убрать из избранного':'В избранное')+'" aria-label="Избранное">'+icon('star')+'</button>'
 const attrs=x=>' data-file="'+esc(x.path)+'" class="fItem111'+(cut.has(x.path)?' cut111':'')+'" title="'+esc(x.name+(query?'\n'+(upper111(x.path)||files111.name):''))+'"'
 box.className='scroll111 view-'+prefs.view
 if(prefs.view==='details'){
  const head=[['name','Имя'],['time','Изменён'],['ext','Тип'],['size','Размер']]
  box.innerHTML='<table><thead><tr>'+head.map(([k,t])=>'<th data-sort111="'+k+'">'+t+(prefs.sort===k?prefs.dir>0?' ↑':' ↓':'')+'</th>').join('')+'<th>В проекте</th></tr></thead><tbody>'+list.map(x=>'<tr'+attrs(x)+'><td><div>'+fileIcon111(x)+'<span class="fName111">'+esc(x.name)+(query&&upper111(x.path)?'<small>'+esc(upper111(x.path))+'</small>':'')+'</span>'+star(x)+'</div></td><td>'+fileTime111(x.time)+'</td><td>'+esc(fileKind111(x)[2])+'</td><td class="num">'+(x.dir?'':fileSize111(x.size))+'</td><td class="muted">'+esc(x.used)+'</td></tr>').join('')+'</tbody></table>'
 }else box.innerHTML=list.map(x=>'<div'+attrs(x)+'>'+(prefs.view==='list'?fileIcon111(x):'<div class="pic111"'+(!x.dir&&pictured111.has(x.ext)?' data-pic111':'')+'>'+fileIcon111(x)+'</div>')+'<span class="fName111">'+esc(x.name)+'</span>'+star(x)+'</div>').join('')
 if(!list.length)box.innerHTML='<div class="fEmpty111">'+folderIcon76+'<p>'+(query?'Ничего не найдено по запросу «'+esc(query)+'»':'Здесь пусто')+'</p></div>'
 box.scrollTop=top
 seenFiles111?.disconnect()
 seenFiles111=new IntersectionObserver(entries=>{
  for(const {isIntersecting,target} of entries)if(isIntersecting){
   seenFiles111.unobserve(target)
   const x=files111.items.find(x=>x.path===target.parentNode?.dataset.file)
   if(x)showPicture111(target,fileUrl111(x))
  }
 },{root:box,rootMargin:'200px'})
 box.querySelectorAll('[data-pic111]').forEach(el=>seenFiles111.observe(el))
 markFiles111()
}
function showPicture111(box,url){
 embedded36(url,()=>box.isConnected,src=>{
  if(!src)return
  const img=new Image();img.alt='';img.draggable=false;img.src=src;box.replaceChildren(img)
 })
}
function markFiles111(){
 for(const el of $('fileList111').querySelectorAll('[data-file]'))el.classList.toggle('sel',files111.sel.has(el.dataset.file))
 const chosen=chosen111(),files=files111.items.filter(x=>!x.dir).length
 $('fCount111').textContent=chosen.length?'Выбрано · '+chosen.length+' · '+fileSize111(chosen.reduce((n,x)=>n+x.size,0)):'Папок · '+(files111.items.length-files)+' · Файлов · '+files+(files111.more?' · показаны не все':'')
 drawInfo111(chosen)
}
let infoKey111=''
function drawInfo111(chosen){
 const pane=$('fInfo111')
 pane.hidden=!look.dock36
 const x=chosen.length===1?chosen[0]:null,key=x?[x.path,x.version,starred111(x.path)].join('|'):String(chosen.length)
 if(pane.hidden||key===infoKey111&&pane.firstChild)return
 infoKey111=key
 if(!x){pane.innerHTML='<p class="muted">'+(chosen.length?'Выбрано файлов и папок · '+chosen.length:'Выберите файл, чтобы увидеть его')+'</p>';return}
 const facts=[['Тип',fileKind111(x)[2]],['Изменён',fileTime111(x.time)],...(x.dir?[]:[['Размер',fileSize111(x.size)]]),['Папка',upper111(x.path)||files111.name],...(x.used?[['В проекте',x.used]]:[])]
 pane.innerHTML='<div class="pic111">'+fileIcon111(x)+'</div><strong>'+esc(x.name)+'</strong><dl>'+facts.map(([k,v])=>'<dt>'+k+'</dt><dd>'+esc(v)+'</dd>').join('')+'</dl><div class="line"><button class="primary" data-do111="open">Открыть</button><button data-do111="star">'+(starred111(x.path)?'Убрать из избранного':'В избранное')+'</button>'+(['.pdf','.cdw','.spw'].includes(x.ext)?'<button data-do111="print">Печать</button>':'')+'</div>'
 pane.querySelector('[data-do111=print]')?.addEventListener('click',print112)
 pane.querySelector('[data-do111=open]').onclick=()=>openFile111(x)
 pane.querySelector('[data-do111=star]').onclick=()=>star111(x.path)
 if(!x.dir&&pictured111.has(x.ext))showPicture111(pane.querySelector('.pic111'),fileUrl111(x,true))
}

function openFile111(x){
 if(x.dir)return goFolder111(x.path)
 doFolder111('Открываю '+x.name+'…',async()=>folderNote111((await ask111('open',{paths:[x.path]})).message))
}
function star111(path){doFolder111('',async()=>{await ask111('star',{path});await refreshFolder111(true)})}
function chooseBase111(){
 const levels=files111.levels||[]
 modal('Папка проекта','<p class="muted">Сборка лежит в папке «'+esc((files111.work||'').split('\\').pop())+'». Выберите папку, где лежит весь проект.</p><div id="bases111">'+baseList111(levels)+'</div>',()=>{
  const folder=document.querySelector('#bases111 input:checked')?.value
  if(!folder||folder===files111.folder)return
  setTimeout(()=>doFolder111('Открываю папку…',async()=>{await ask111('base',{folder});files111.clip=null;files111.open=new Set(['']);await goFolder111('')}),0)
 },'Выбрать')
}
function baseList111(levels){return levels.map(d=>'<label class="option" title="'+esc(d)+'"><input type="radio" name="base111" value="'+esc(d)+'" '+(d===files111.folder?'checked':'')+'> <b>'+esc(d.split('\\').pop())+'</b><small class="muted">'+esc(d)+'</small></label>').join('')}
function makeFolder111(){
 modal('Новая папка','<input class="edit" type="text" id="name111" maxlength="250" value="Новая папка"><p class="muted">'+esc(files111.path||files111.name)+'</p>',()=>{
  const name=$('name111').value.trim()
  if(!name){$('error').textContent='Введите имя';return false}
  setTimeout(()=>doFolder111('Создаю папку…',async()=>{const made=await ask111('make',{path:files111.path,name});await goFolder111(files111.path,made.path);folderNote111('Папка создана')}),0)
 },'Создать')
}
// Models and drawings are renamed together with the links to them, other files at once.
function renameFile111(x){
 const model=x.uid&&['.m3d','.a3d'].includes(x.ext),drawing=x.ext==='.cdw'&&x.used,linked=model||drawing
 if(linked&&diffs().length)return modal('Есть изменения','<p>Сначала примените или отмените правки текущего проекта.</p>')
 const note=linked?'<p class="muted">Файл связан с проектом. КОМПАС обновит ссылки на него, перед записью создаётся резервная копия.</p>':['.m3d','.a3d','.cdw','.spw'].includes(x.ext)?'<p class="err">Ссылки других документов на этот файл не обновятся.</p>':''
 modal('Переименовать','<input class="edit" type="text" id="name111" maxlength="250" value="'+esc(x.name)+'">'+note,()=>{
  let name=$('name111').value.trim()
  if(!name||name===x.name){$('error').textContent=name?'Введите новое имя':'Введите имя';return false}
  if(x.ext&&!name.toLowerCase().endsWith(x.ext)&&(linked||!/\.[^.]+$/.test(name)))name+=x.name.slice(-x.ext.length)
  const stem=x.ext?name.slice(0,-x.ext.length):name
  setTimeout(()=>linked?task('Переименовываю файл и проверяю ссылки…',async()=>{
   const change=model?{changes:[{uid:x.uid,k:'idx',value:stem}]}:{changes:[],drawingRename:{mode:'manual',key:x.key,version:x.version,stem}}
   const result=await request('/apply',{stamp:snapshot.stamp,root:root.filename,...change})
   loadMappedSnapshot(result)
   await goFolder111(files111.path,(upper111(x.path)?upper111(x.path)+'\\':'')+name)
   folderNote111('Файл переименован, ссылки обновлены')
   if(result.noteWarning)modal('Переименование выполнено','<p>'+esc(result.noteWarning)+'</p>')
  }):doFolder111('Переименовываю…',async()=>{const done=await ask111('rename',{paths:[x.path],name});await goFolder111(files111.path,done.path);folderNote111('Переименовано')}),0)
 },'Переименовать')
 $('name111').setSelectionRange(0,x.name.length-x.ext.length)
}
function clip111(move){
 const list=chosen111()
 if(!list.length)return
 files111.clip={move,paths:list.map(x=>x.path),project:snapshot.project}
 drawFiles111();folderNote111((move?'Вырезано · ':'Скопировано · ')+list.length)
}
function paste111(target=files111.path){
 const clip=files111.clip
 if(!clip||clip.project!==snapshot.project)return
 doFolder111(clip.move?'Перемещаю…':'Копирую…',async()=>{
  const done=await ask111('paste',{paths:clip.paths,target,move:clip.move})
  if(clip.move)files111.clip=null
  files111.sel=new Set(done.paths);await refreshFolder111(true)
  folderNote111((clip.move?'Перемещено · ':'Вставлено · ')+done.count)
 })
}
function deleteFiles111(){
 const list=chosen111()
 if(!list.length)return
 doFolder111('Проверяю связи…',async()=>{
  const paths=list.map(x=>x.path),info=await ask111('check',{paths})
  folderNote111('')
  if(info.root)return modal('Удаление невозможно','<p>Здесь главная сборка проекта.</p>')
  const used=info.more?'<p class="err"><b>Используется в проекте · '+info.more+'</b></p><div class="review">'+info.used.map(u=>'<p>'+esc(u.name)+' <small class="muted">'+esc(u.used)+'</small></p>').join('')+'</div><p class="err">Удаление моделей и чертежей нарушит связи проекта.</p>':''
  modal('Удалить в корзину · '+list.length,'<div class="review">'+list.slice(0,50).map(x=>'<p>'+esc(x.name)+'</p>').join('')+(list.length>50?'<p class="muted">и ещё '+(list.length-50)+'</p>':'')+'</div>'+(list.some(x=>x.dir)?'<p>Всего файлов · '+info.count+'</p>':'')+used+'<p class="muted">Вернуть можно из корзины Windows.</p>',()=>{
   setTimeout(()=>doFolder111('Удаляю…',async()=>{const done=await ask111('delete',{paths,used:info.more});await refreshFolder111();folderNote111('В корзине · '+done.count)}),0)
  },'Удалить в корзину')
 })
}
function fileMenu111(e,x){
 const list=chosen111(),one=list.length===1?x:null,clip=files111.clip?.project===snapshot.project
 if(!x)return openMenu(e,files111.path||files111.name,[['Вставить',()=>paste111(),!clip],['Новая папка…',makeFolder111],null,...Object.entries(fileViews111).map(([k,[name]])=>[(files111Look().view===k?'✓  ':'')+name,()=>view111(k)]),null,['Папка проекта…',chooseBase111],['Обновить',()=>refreshFolder111(true)]])
 openMenu(e,one?x.name:'Выбрано · '+list.length,[
  ...(one?[['Открыть',()=>openFile111(x)],['Показать в Проводнике',()=>doFolder111('',()=>ask111('show',{paths:[x.path]}))],[starred111(x.path)?'Убрать из избранного':'В избранное',()=>star111(x.path)],null]:[]),
  ...(list.some(v=>['.pdf','.cdw','.spw'].includes(v.ext))?[['Печать…',print112],null]:[]),['Вырезать',()=>clip111(true)],['Копировать',()=>clip111(false)],...(one?.dir?[['Вставить в папку',()=>paste111(x.path),!clip]]:[]),
  [one?'Копировать путь':'Копировать пути',()=>copyPaths90(list.map(v=>files111.folder+'\\'+v.path))],null,
  ...(one?[['Переименовать…',()=>renameFile111(x)]]:[]),['Удалить в корзину…',deleteFiles111,false,'danger']])
}
function view111(k){files111Look().view=k;savePrefs();drawFolder111()}
function bindFolder111(box){
 const list=$('fileList111'),item=e=>files111.items.find(x=>x.path===e.target.closest('[data-file]')?.dataset.file)
 box.querySelector('.segments111').onclick=e=>{const k=e.target.closest('[data-view111]')?.dataset.view111;if(k)view111(k)}
 const sortBy=k=>{const p=files111Look();p.dir=p.sort===k?-p.dir:k==='time'||k==='size'?-1:1;p.sort=k;savePrefs();drawFolder111()}
 $('fSort111').onchange=e=>sortBy(e.target.value)
 $('fUp111').onclick=()=>goFolder111(upper111(files111.path))
 $('fNew111').onclick=makeFolder111
 $('fBase111').onclick=chooseBase111
 $('fPrint111').onclick=print112
 $('fFresh111').onclick=()=>refreshFolder111(true)
 $('fShow111').onclick=()=>files111.path?doFolder111('',()=>ask111('open',{paths:[files111.path]})):doFolder111('',()=>ask111('folder'))
 $('fCrumbs111').onclick=e=>{const b=e.target.closest('[data-go111]');if(b)goFolder111(b.dataset.go111)}
 $('fTree111').onclick=e=>{
  const fold=e.target.closest('[data-open111]')?.dataset.open111
  if(fold!=null){files111.open.has(fold)?files111.open.delete(fold):files111.open.add(fold);drawTree111();return}
  const star=e.target.closest('[data-star111]')
  if(star){
   const path=star.dataset.star111,x=files111.stars.find(x=>x.path===path)
   if(e.target.closest('[data-unstar111]'))star111(path)
   else if(x.dir)goFolder111(path)
   else openFile111({path,name:path.split('\\').pop()})
   return
  }
  const dir=e.target.closest('[data-go111]')
  if(dir){files111.open.add(dir.dataset.go111);goFolder111(dir.dataset.go111)}
 }
 $('fTree111').oncontextmenu=e=>{
  const star=e.target.closest('[data-star111]')?.dataset.star111,dir=e.target.closest('[data-go111]')?.dataset.go111
  if(star!=null)openMenu(e,star.split('\\').pop(),[['Показать в папке',()=>goFolder111(upper111(star),star)],['Убрать из избранного',()=>star111(star)]])
  else if(dir!=null)openMenu(e,dir||files111.name,[['Вставить в папку',()=>paste111(dir),files111.clip?.project!==snapshot.project],...(dir?[[starred111(dir)?'Убрать из избранного':'В избранное',()=>star111(dir)]]:[])])
 }
 list.onclick=e=>{
  const sort=e.target.closest('[data-sort111]')
  if(sort)return sortBy(sort.dataset.sort111)
  const x=item(e)
  if(x&&e.target.closest('[data-mark111]'))return star111(x.path)
  if(x)pick111(x.path,e);else if(!e.target.closest('thead'))files111.sel.clear()
  markFiles111()
 }
 list.ondblclick=e=>{const x=item(e);if(x&&!e.target.closest('button'))openFile111(x)}
 list.oncontextmenu=e=>{
  const x=item(e)
  if(x&&!files111.sel.has(x.path)){files111.sel=new Set([x.path]);files111.anchor=files111.cursor=x.path}
  if(!x)files111.sel.clear()
  markFiles111();fileMenu111(e,x)
 }
 let wait
 $('query111').oninput=()=>{clearTimeout(wait);wait=setTimeout(()=>refreshFolder111(),250)}
}
function pick111(path,e){
 const order=sorted111().map(x=>x.path),from=order.indexOf(files111.anchor),to=order.indexOf(path)
 if(e.shiftKey&&from>=0)files111.sel=new Set(order.slice(Math.min(from,to),Math.max(from,to)+1))
 else if(e.ctrlKey)files111.sel.has(path)?files111.sel.delete(path):files111.sel.add(path)
 else files111.sel=new Set([path])
 if(!e.shiftKey||from<0)files111.anchor=path
 files111.cursor=path
}
$('preview55').addEventListener('click',()=>setTimeout(()=>{if(inFolder111()){infoKey111='';markFiles111()}},0))
document.addEventListener('keydown',e=>{
 if(!inFolder111()||homeVisible56||$('workspace').hidden||e.defaultPrevented||document.querySelector('dialog[open]')||!pop.hidden||e.target.closest('input,textarea,select')||document.body.classList.contains('busy'))return
 const list=sorted111(),chosen=chosen111(),ctrl=e.ctrlKey&&!e.altKey
 const act={F5:()=>refreshFolder111(true),Backspace:()=>files111.path&&goFolder111(upper111(files111.path)),Delete:deleteFiles111,F2:()=>chosen.length===1&&renameFile111(chosen[0]),Enter:()=>chosen.length===1&&openFile111(chosen[0])}[e.key]||
  (ctrl&&{KeyA:()=>{files111.sel=new Set(list.map(x=>x.path));markFiles111()},KeyC:()=>clip111(false),KeyX:()=>clip111(true),KeyV:()=>paste111()}[e.code])
 if(act&&!(e.key==='Enter'&&e.target.closest('button'))){e.preventDefault();if(!e.repeat)act();return}
 if(!e.key.startsWith('Arrow')||!list.length)return
 e.preventDefault()
 const nodes=[...$('fileList111').querySelectorAll('[data-file]')],wide=files111Look().view!=='details'
 const across=wide?Math.max(1,nodes.filter(n=>n.offsetTop===nodes[0].offsetTop).length):1
 const at=list.findIndex(x=>x.path===(files111.cursor||files111.anchor)),step={ArrowDown:across,ArrowUp:-across,ArrowRight:wide?1:0,ArrowLeft:wide?-1:0}[e.key]
 const next=at<0?0:at+step
 if(next<0||next>=list.length)return
 pick111(list[next].path,{shiftKey:e.shiftKey});markFiles111()
 nodes[next].scrollIntoView({block:'nearest'})
})
