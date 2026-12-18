function openDrawings(rescan=false){
 if(diffs().length){modal('Есть правки в таблице','<p>Для сравнения используются сохранённые значения моделей. Сначала примените или отмените правки.</p>');return}
 if(!rescan&&drawingDrafts.has(snapshot.project)){showDrawings([],drawingDrafts.get(snapshot.project));return}
 task('Считываю штампы и технические требования…',async()=>{
  if(rescan)loadSnapshot(await request('/update'))
  await showDrawings((await request('/cdw')).items)
 })
}
$('drawingTab').onclick=()=>drawingsOpen?drawingMode(false):openDrawings()
$('historyBtn').onclick=()=>task('Открываю историю проекта…',async()=>{
 let h=await request('/history')
 let list=h.items.map(x=>'<details><summary>'+esc(x.date+' · '+x.title+' · '+x.files.length+(x.undone?' · отменено':''))+'</summary>'+x.files.map(f=>'<div>'+esc(f.before+(f.before!==f.after?' → '+f.after:''))+'</div>').join('')+'<pre>'+esc(JSON.stringify(x.changes,null,2))+'</pre></details>').join('')
 let can=!!h.latest&&!diffs().length&&!drawingDrafts.has(snapshot.project)
 modal('История проекта','<div id="historyList">'+(list||'Пока нет записанных изменений.')+'</div><p class="muted" style="overflow-wrap:anywhere">'+esc(h.path)+'</p>'+(h.latest?'<p>Можно вернуть предыдущую версию последовательно, начиная с последней операции. Для этого закройте затронутые документы в КОМПАСе и завершите правки таблицы.</p>':''),can?()=>{
  setTimeout(()=>modal('Вернуть предыдущую версию?','<p>Будут восстановлены все файлы последней операции от '+esc(h.items.find(x=>x.id===h.latest).date)+'. Если файлы изменились на диске, восстановление будет остановлено.</p>',()=>{
   setTimeout(()=>task('Восстанавливаю резервные копии…',async()=>{
    let result=await request('/history',{restore:h.latest})
    loadSnapshot(result.snapshot);noteStatus('Предыдущая версия восстановлена')
   }),0)
  },'Восстановить'),0)
 }:null,'Вернуть предыдущую версию…')
})


document.addEventListener('keydown',e=>{
 if(!e.ctrlKey||e.shiftKey||e.altKey||e.code!=='KeyZ'||e.target.closest('input,textarea,select,[contenteditable]')||document.querySelector('dialog[open]')||document.body.classList.contains('busy')||drawingsOpen||outside||specMode||buy||!historyList.length)return
 e.preventDefault();$('undo').click()
})
function submitReview(){
let seenFiles=new Set()
let changes=diffs().filter(({r,k})=>{
if(r.file&&['color','finish'].includes(k)){
 let id=r.file+'-'+r.emb+'-'+k
 if(seenFiles.has(id))return false
 seenFiles.add(id)
}
if(!r.file||k!=='idx')return true
if(seenFiles.has(r.file))return false
seenFiles.add(r.file);return true
}).map(({r,k,old})=>({uid:r.uid,k,old,value:r[k],r}))
if(!changes.length)return
let pack=({uid,k,value})=>({uid,k,value})
task('Проверяю доступ к файлам…',async()=>{
let errors=await request('/preflight',{changes:changes.map(pack)})
let html='<p>Снимите отметки с правок, которые нужно пропустить. После записи пропущенные правки будут сброшены.</p><div class="review plan22">'+changes.map(({r,k,old,value,uid},i)=>{
 let error=errors[uid+':'+k]
 return '<label><input type="checkbox" value="'+i+'" '+(error?'disabled':'checked')+'> <b>'+esc(initial[r.id].idx||r.name)+'</b> · '+labels[k]+'<br><del>'+esc(old||'—')+'</del> → <ins>'+esc(value||'—')+'</ins>'+(error?'<small>Пропуск · '+esc(error)+'</small>':'<button type="button" class="plain" data-skipfile="'+i+'">Пропустить файл</button>')+'</label>'
}).join('')+'</div><p>Свойства изменятся во всех вхождениях. Слой задаётся в родительской сборке. Изменяемые документы будут переоткрыты.</p>'
for(let {r,k,value} of changes)if(k==='idx'){
let old=initial[r.id],file=old.filename.split('\\').pop()
let planned=value+file.slice(-4)
html+='<p class="muted">'+esc(file)+' → <b>'+esc(planned)+'</b></p>'
}
if(changes.some(x=>x.k==='idx'))html+='<p class="err">Проверка ссылок ограничена папкой проекта и её подпапками. Связи из других проектов могут потеряться.</p>'
html+='<p class="muted">Перед записью создаётся резервная копия. Комментарии общие, заливка сохраняется на этом компьютере.</p>'
modal('Применить изменения · '+changes.length,html,()=>{
let chosen=[...document.querySelectorAll('.plan22 input:checked')].map(e=>pack(changes[e.value]))
if(!chosen.length){$('error').textContent='Нет доступных правок для записи';return false}
let payload={stamp:snapshot.stamp,root:root.filename,changes:chosen}
setTimeout(()=>task('Проверяю связи и записываю изменения…',async()=>{
let result
try{result=await request('/apply',payload)}
catch(e){
 modal('Не удалось записать изменения','<p>'+esc(e.message)+'</p><p>Можно исключить проблемный файл в списке правок. При ошибке восстановления сначала проверьте резервную копию.</p>',()=>{setTimeout(submitReview,0)},'Выбрать файлы…')
 return
}
loadMappedSnapshot(result)
modal('Изменения применены','<p>Пропущено правок · '+(changes.length-chosen.length)+'</p>'+esc(result.noteWarning||'')+'<p>Проверено документов · '+result.count+' · '+result.seconds+' с</p><p>Связи из индекса · '+result.hits+'</p><p>Резервная копия</p><p class="muted">'+esc(result.backup)+'</p>')
}),0)
},'Записать в КОМПАС')
let tally=()=>{let n=document.querySelectorAll('.plan22 input:checked').length;$('ok').textContent='Записать · '+n+' / '+changes.length}
document.querySelector('.plan22').onclick=e=>{
 let b=e.target.closest('button[data-skipfile]');if(!b)return
 e.preventDefault()
 let target=changes[b.dataset.skipfile].r
 for(let box of document.querySelectorAll('.plan22 input'))if(changes[box.value].r.filename===target.filename)box.checked=false
 tally()
}
document.querySelector('.plan22').onchange=e=>{
 let a=changes[e.target.value]
 if(a.r.file&&a.k!=='layer')for(let box of document.querySelectorAll('.plan22 input:not(:disabled)')){
 let b=changes[box.value];if(a.k===b.k&&a.r.file===b.r.file&&a.r.emb===b.r.emb)box.checked=e.target.checked
 }
 tally()
};tally()
})
}
$('review').onclick=submitReview
$('update').onclick=()=>{
let act=async()=>{let on=outside,sc=table.parentNode,top=sc.scrollTop,left=sc.scrollLeft,structure35=closed.structure,folded=new Set([...closed].map(i=>data[i].uid)),saved=filters,q=$('query').value
await task('Обновляю данные сборки…',async()=>{
let s=await request('/update');tabs.set(s.project,s);loadSnapshot(s);filters=saved;$('query').value=q;closed=new Set(data.filter(r=>folded.has(r.uid)).map(r=>r.id));closed.structure=structure35;render()
sc.scrollTop=top;sc.scrollLeft=left
if(on){busy('Проверяю зависимости проекта…');await auditNow()}else $('msg').textContent='Обновлено · '+s.stamp.split(' ')[1]
})}
if(diffs().length)modal('Обновить данные?','<p>Правки свойств заменятся данными КОМПАСа. Заливка и комментарии сохранятся.</p>',()=>{setTimeout(act,0)},'Обновить');else act()
}

const tabs=new Map(),views=new Map()
let nativeClient=false,buy='',buySearch='',buySort='name',buyDir=1,visiblePurchases=[],projectReady=false
function paintTabs(){
$('homeTab56').setAttribute('aria-pressed',String(homeVisible56))
$('projects').innerHTML=[...tabs].map(([sid,s])=>'<div draggable="true" class="project '+(!homeVisible56&&!blankTab&&snapshot.project===sid?'current':'')+'"><button data-proj="'+sid+'" title="'+esc(s.rows[0].filename)+'">'+icon('tree')+esc(s.rows[0].name)+(views.get(sid)?.dirty?' •':'')+'</button>'+(tabs.size>1?'<button title="Закрыть вкладку" data-drop="'+sid+'">×</button>':'')+'</div>').join('')
if(blankTab)$('projects').insertAdjacentHTML('beforeend','<div class="project current"><button id="emptyLabel">Новая вкладка</button>'+(tabs.size?'<button id="closeEmpty" title="Закрыть вкладку">×</button>':'')+'</div>')
$('pickFile').hidden=!nativeClient
}
function stash(){
if(!snapshot.project)return
tabs.set(snapshot.project,snapshot)
views.set(snapshot.project,{data,selected,closed,flat,historyList,filters,picked,query:$('query').value,sortKey,direction,buy,buySearch,buySort,buyDir,specMode,specClosed,previousView,scroll:table.parentNode.scrollTop,dirty:!!diffs().length})
}
function activate(s){
closeHome56()
if(drawingsOpen)drawingMode(false)
blankTab=false
$('buySearch').value=''
buy='';specMode=false;outside=false;previousView=null;flat=false;filters={};closed=new Set();picked=new Set();selected=new Set();historyList=[];specClosed=new Set();sortKey='';direction=1
tabs.set(s.project,s)
$('welcome').hidden=true
$('workspace').hidden=false
setOutside(false);loadSnapshot(s)
let v=views.get(s.project)
if(v){
({data,selected,closed,flat,historyList,filters,picked,sortKey,direction,buy,buySearch,buySort,buyDir,specMode,specClosed,previousView}=v)
$('query').value=v.query
$('buySearch').value=buySearch
}
setOutside(false);render()
drawBadge();if(v)table.parentNode.scrollTop=v.scroll
$('msg').textContent=''
paintTabs()
}
function switchTab(sid){
if(sid===snapshot.project){closeHome56();leaveBlank();return}
task('Открываю проект…',async()=>{
stash()
let next=await request('/select',{sid})
if(views.get(sid)&&next.stamp!==tabs.get(sid).stamp&&!views.get(sid).dirty)views.delete(sid)
activate(views.get(sid)?.dirty?tabs.get(sid):next)
})
}
async function addProject(pick,drop=''){
await task('Считываю сборку…',async()=>{
stash()
let s=await request('/add',{pick,drop,dirty:[...views].filter(([,v])=>v.dirty).map(([id])=>id)})
if(!s)return
let v=views.get(s.project)
if(v?.dirty){
let old=tabs.get(s.project)
activate(old)
modal('Есть неприменённые изменения','<p>Сборка уже открыта. Сохранены ваши правки на вкладке. Для повторного чтения нажмите «Обновить».</p>')
return}
views.delete(s.project);activate(s)
if(s.warnings?.length)modal('Подсборки без компонентов','<p>'+esc(s.warnings.join(', '))+'</p>')
})
}
$('projects').onclick=e=>{
let btn=e.target.closest('button');if(!btn)return
if(btn.id==='closeEmpty')return leaveBlank()
if(btn.dataset.proj)return switchTab(btn.dataset.proj)
let sid=btn.dataset.drop
if(!sid)return
stash()
let close=()=>task('Закрываю вкладку…',async()=>{
let result=await request('/close',{sid});tabs.delete(sid);views.delete(sid);drawingDrafts.delete(sid)
if(snapshot.project===sid){let empty=blankTab;activate(tabs.get(result.active));if(empty)newTab()}
else paintTabs()
})
if(views.get(sid)?.dirty||drawingDrafts.has(sid))modal('Закрыть вкладку?','<p>Неприменённые правки этой вкладки будут потеряны.</p>',()=>{setTimeout(close,0)},'Закрыть')
else close()
}
$('addProject').onclick=()=>addProject(false)
let blankTab=false
function newTab(){
if(document.body.classList.contains('busy')||blankTab)return
if(snapshot.project)stash()
closeHome56()
blankTab=true
$('welcome').hidden=false;$('workspace').hidden=true
paintTabs()
$('projects').scrollLeft=$('projects').scrollWidth
$('addProject').focus()
}
function leaveBlank(){
if(!snapshot.project)return
blankTab=false;$('welcome').hidden=true;$('workspace').hidden=false;paintTabs()
}
$('pickFile').onclick=newTab
$('browseFile').onclick=()=>addProject(true)
const hasFiles=e=>Array.from(e.dataTransfer?.types||[]).includes('Files')
function dragOff(){document.body.classList.remove('dragFile')}
window.addEventListener('dragover',e=>{
if(!hasFiles(e))return
e.preventDefault()
if($('dlg').open||document.body.classList.contains('busy')){e.dataTransfer.dropEffect='none';return}
e.dataTransfer.dropEffect='copy'
document.body.classList.add('dragFile')
},true)
window.addEventListener('dragleave',e=>{if(!e.relatedTarget)dragOff()},true)
window.addEventListener('dragend',dragOff)
window.addEventListener('drop',e=>{
dragOff()
if(!hasFiles(e)&&!e.dataTransfer?.files?.length)return
e.preventDefault();e.stopPropagation()
if($('dlg').open||document.body.classList.contains('busy'))return
const files=e.dataTransfer.files
if(files.length!==1||!/[.]a3d$/i.test(files[0].name))return modal('Выберите сборку','<p>Перетащите один файл сборки КОМПАС с расширением .a3d.</p>')
try{
window.chrome.webview.postMessageWithAdditionalObjects('FilesDropped',files)
addProject(false,files[0].name)
}catch{modal('Перенос недоступен','<p>Откройте вкладку «＋» и выберите «Из Проводника».</p>')}
},true)

$('read').onclick=()=>addProject(false)
async function initTabs(){
let state=await request('/tabs')
nativeClient=state.native
let ord=look.tabOrder||[]
state.items.slice().sort((a,b)=>(ord.indexOf(a.project)+1||1e6)-(ord.indexOf(b.project)+1||1e6)).forEach(s=>tabs.set(s.project,s))
if(tabs.size)activate(tabs.get(state.active)||state.items[0])
else{blankTab=true;paintTabs();$('workspace').hidden=true;$('welcome').hidden=false}
projectReady=true;savePrefs()
await openHome56(false)
}
let homeVisible56=false
let homeTiles56=[]
let homeLoad56=0
let draggedTile56=''

async function openHome56(stashCurrent=true){
 if(stashCurrent&&!homeVisible56&&!blankTab&&snapshot.project)stash()
 blankTab=false
 homeVisible56=true
 $('workspace').hidden=true
 $('welcome').hidden=true
 $('projectHome56').hidden=false
 paintTabs()
 try{drawHome56((await request('/home56')).items)}
 catch(error){$('homeStatus56').textContent=error.message}
}
function closeHome56(){
 homeVisible56=false
 $('projectHome56').hidden=true
}
function drawHome56(items){
 const generation=++homeLoad56
 homeTiles56=items
 $('homeStatus56').textContent=''
 $('homeTiles56').innerHTML=items.map(tile=>'<article draggable="true" data-tile="'+tile.id+'"><button class="homeOpen56" '+(tile.available?'':'disabled')+'><span class="homePreview56">'+icon('tree')+'</span><strong>'+esc(tile.name)+'</strong><span>'+esc(tile.mark||'')+'</span><small title="'+esc(tile.path)+'">'+esc(tile.path)+'</small></button><div class="homeActions56">'+(tile.available?'':'<span>Сборка недоступна</span>')+'<button data-edit aria-label="Настройки плитки" title="Настройки плитки">⚙</button><button data-remove title="Убрать плитку">×</button></div></article>').join('')
 $('homeTiles56').insertAdjacentHTML('beforeend','<button class="addTile69" data-add69><span>+</span>Добавить проект</button>')
 const available=items.filter(tile=>tile.available)
 async function loadNext(){
  while(generation===homeLoad56&&homeVisible56&&available.length){
   const tile=available.shift(), node=$('homeTiles56').querySelector('[data-tile="'+tile.id+'"] .homePreview56')
   try{
    let response
    for(let i=0;i<120&&generation===homeLoad56&&homeVisible56;i++){
     response=await request('/home56',{action:'thumb',id:tile.id})
     if(!response.pending)break
     await new Promise(resolve=>setTimeout(resolve,125))
    }
    if(response?.image&&node.isConnected){
     const img=new Image()
     img.alt=''
     img.src=response.image
     node.replaceChildren(img)
    }
   }catch{}
  }
 }
 loadNext();loadNext()
}
function editHome56(tile){
 const options=['saved','Сверху','Спереди','Справа','Снизу','Сзади','Слева','Изометрия','Диметрия']
 if(tile?.view?.startsWith('user:'))options.push(tile.view)
 modal(tile?'Настройки плитки':'Добавить проект',
  '<div class="replaceFields"><label>Название<input class="edit" id="homeName56" value="'+esc(tile?.name||'')+'"></label><label>Путь к сборке A3D<input class="edit" id="homePath56" required value="'+esc(tile?.path||'')+'"></label></div>'+
  '<label>Вид <select id="homeView56">'+options.map(v=>'<option value="'+esc(v)+'" '+(v===tile?.view?'selected':'')+'>'+esc(v==='saved'?'Авто · пользовательский вид':v.replace(/^user:/,''))+'</option>').join('')+'</select></label>'+
  (tile?.available?'<button type="button" id="homeViews56">Виды модели…</button>':''),()=>{
   const path=$('homePath56').value.trim(),name=$('homeName56').value.trim(),view=$('homeView56').value
   const payload={action:'save',id:tile?.id,path,name,view}
   $('ok').disabled=true
   request('/home56',payload).then(async response=>{
    $('dlg').close()
    drawHome56(response.items)

   }).catch(error=>{$('error').textContent=error.message;$('ok').disabled=false})
   return false
  },'Сохранить')
 if($('homeViews56'))$('homeViews56').onclick=async()=>{
  try{
   const {names}=await request('/home56',{action:'views',id:tile.id})
   for(const name of names)if(![...$('homeView56').options].some(opt=>opt.value==='user:'+name))$('homeView56').add(new Option(name,'user:'+name))
   if(!names.length)$('error').textContent='В сборке нет пользовательских видов.'
  }catch(error){$('error').textContent=error.message}
 }
}
$('homeTab56').onclick=()=>openHome56()
$('homeAdd56').onclick=()=>editHome56()
$('homeTiles56').onclick=async e=>{
 if(e.target.closest('[data-add69]'))return editHome56()
 const item=e.target.closest('[data-tile]')
 if(!item)return
 const tile=homeTiles56.find(x=>x.id===item.dataset.tile)
 if(!tile)return
 if(e.target.closest('[data-edit]'))return editHome56(tile)
 if(e.target.closest('[data-remove]')){
  try{drawHome56((await request('/home56',{action:'remove',id:tile.id})).items)}
  catch(error){$('homeStatus56').textContent=error.message}
 }else if(e.target.closest('.homeOpen56')){
  await task('Открываю сборку…',async()=>{
   const result=await request('/home56',{action:'open',id:tile.id})
   if(result.existing){switchTab(result.existing);return}
   activate(result.project)
  })
 }
}
$('homeTiles56').ondragstart=e=>{
 draggedTile56=e.target.closest('[data-tile]')?.dataset.tile||''
 if(draggedTile56)e.dataTransfer.setData('text/plain',draggedTile56)
}
$('homeTiles56').ondragend=()=>{draggedTile56=''}
$('homeTiles56').ondragover=e=>{if(draggedTile56&&e.target.closest('[data-tile]'))e.preventDefault()}
$('homeTiles56').ondrop=async e=>{
 const target=e.target.closest('[data-tile]')?.dataset.tile,id=draggedTile56
 if(!id||!target||id===target)return
 e.preventDefault()
 draggedTile56=''
 try{drawHome56((await request('/home56',{action:'move',id,target})).items)}
 catch(error){$('homeStatus56').textContent=error.message}
}


