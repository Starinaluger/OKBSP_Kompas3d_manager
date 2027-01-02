const tabs=new Map(),views=new Map()
let nativeClient=false,buy='',buySearch='',buySort='name',buyDir=1,visiblePurchases=[],projectReady=false
// «Проводник» without a project (26-files-free.js): free111 — it is shown, freeTab111 — its tab is open.
let free111=false,freeTab111=false
function paintTabs(){
 if(remarksHere200()&&$('remarks181').dataset.project===snapshot.project)scheduleCount181();else count181()
$('homeTab56').setAttribute('aria-pressed',String(homeVisible56))
const items=[...tabs].map(([sid,s])=>'<div data-key111="'+esc(sid)+'" title="'+esc(s.rows[0].filename)+'" class="project '+(!homeVisible56&&!blankTab&&!free111&&snapshot.project===sid?'current':'')+'"><button data-proj="'+sid+'" title="'+esc(s.rows[0].filename)+'">'+icon('tree')+'<span class="tabText200">'+(views.get(sid)?.dirty?'• ':'')+esc(s.rows[0].name)+'</span></button>'+(tabs.size>1?'<button title="Закрыть вкладку" data-drop="'+sid+'">×</button>':'')+'</div>')
// «Проводник» keeps its place among the projects: look.freeAt111 projects stand before it.
if(freeTab111)items.splice(Math.min(look.freeAt111??items.length,items.length),0,'<div data-key111="*free" class="project free111'+(free111?' current':'')+'"><button data-free111 title="Проводник без проекта · от домашней папки">'+folderIcon76+'<span class="tabText200">Проводник</span></button><button data-freeclose111 title="Закрыть вкладку">×</button></div>')
$('projects').innerHTML=items.join('')
if(blankTab)$('projects').insertAdjacentHTML('beforeend','<div class="project current"><button id="emptyLabel"><span class="tabText200">Новая вкладка</span></button>'+(tabs.size?'<button id="closeEmpty" title="Закрыть вкладку">×</button>':'')+'</div>')
}
function stash(){
if(!snapshot.project)return
draftLeave2()
 rememberView180()
tabs.set(snapshot.project,snapshot)
views.set(snapshot.project,{data,selected,closed,flat,historyList,filters,picked,query:$('query').value,sortKey,direction,buy,buySearch,buySort,buyDir,specMode,specClosed,previousView,scroll:table.parentNode.scrollTop,dirty:!!diffs().length})
}
function activate(s){
unpinCard2()
leaveFree111()
closeHome56()
if(inFolder111())folderMode111(false)
if(drawingsOpen)drawingMode(false)
blankTab=false
$('buySearch').value=''
buy='';specMode=false;outside=false;previousView=null;flat=false;filters={};closed=new Set();picked=new Set();selected=new Set();historyList=[];specClosed=new Set();sortKey='';direction=1
tabs.set(s.project,s)
$('welcome').hidden=true
$('workspace').hidden=false
setOutside(false);loadSnapshot(s)
// The border of the two halves is kept per project (41-halves190.js).
panelWidth39()
let v=views.get(s.project)
if(v){
({data,selected,closed,flat,historyList,filters,picked,sortKey,direction,buy,buySearch,buySort,buyDir,specMode,specClosed,previousView}=v)
$('query').value=v.query
$('buySearch').value=buySearch
}
// What the eye has put out comes folded every time the project is opened.
eyeDone200=null
setOutside(false);render()
drawBadge();if(v)table.parentNode.scrollTop=v.scroll
$('msg').textContent=''
paintTabs()
}
function switchTab(sid){
if(free111&&sid===snapshot.project&&tabs.has(sid)){activate(tabs.get(sid));return}
if(sid===snapshot.project){closeHome56();leaveBlank();return}
task('Открываю проект…',async()=>{
stash()
let next=await request('/select',{sid})
if(views.get(sid)&&next.stamp!==tabs.get(sid).stamp&&!views.get(sid).dirty)views.delete(sid)
activate(views.get(sid)?.dirty?tabs.get(sid):next)
})
}
async function addProject(pick,drop='',homePath=''){
await task('Считываю сборку…',async()=>{
stash()
let s=await request('/add',{pick,drop,homePath,dirty:[...views].filter(([,v])=>v.dirty).map(([id])=>id)})
if(!s)return
let v=views.get(s.project)
if(v?.dirty){
let old=tabs.get(s.project)
activate(old)
modal('Есть неприменённые изменения','<p>Сборка уже открыта. Сохранены ваши правки на вкладке. Для повторного чтения нажмите «Обновить».</p>')
return}
views.delete(s.project);activate(s)
if(s.warnings?.length&&!off130('subasm'))modal('Подсборки без компонентов','<p>'+esc(s.warnings.join(', '))+'</p>')
})
}
$('projects').onclick=e=>{
let btn=e.target.closest('button');if(!btn)return
if(btn.id==='closeEmpty')return leaveBlank()
if(btn.hasAttribute('data-free111'))return openFree111()
if(btn.hasAttribute('data-freeclose111'))return closeFree111()
if(btn.dataset.proj)return switchTab(btn.dataset.proj)
let sid=btn.dataset.drop
if(!sid)return
stash()
let close=()=>task('Закрываю вкладку…',async()=>{
const order=[...tabs.keys()],at=order.indexOf(sid)
let result=await request('/close',{sid,next:order[at+1]||order[at-1]});tabs.delete(sid);draftClosed2(sid);views.delete(sid);drawingDrafts.delete(sid);drawingViews77.delete(sid)
if(snapshot.project===sid){let empty=blankTab;activate(tabs.get(result.active));if(empty)newTab()}
else paintTabs()
})
if(views.get(sid)?.dirty||drawingDrafts.has(sid))modal('Закрыть вкладку?','<p>Проверьте, что черновик сохранён. После закрытия вкладки для возврата правок потребуется проверка файлов.</p>',()=>{setTimeout(close,0)},'Закрыть')
else close()
}
// The tabs move with the mouse, as in a browser: press a tab and drag it left or right.
function bindTabMove111(){
 const box=$('projects')
 box.addEventListener('pointerdown',e=>{
  const tab=e.target.closest('.project[data-key111]')
  if(e.button||!tab||e.target.closest('[data-drop],[data-freeclose111]'))return
  const start=e.clientX,all=[...box.querySelectorAll('.project[data-key111]')],was=all.indexOf(tab),others=all.filter(t=>t!==tab),wide=tab.offsetWidth
  const mids=others.map(t=>{const r=t.getBoundingClientRect();return r.left+r.width/2})
  let moving=false
  const place=x=>{
   // The others make room at once, as in Chrome. Their places are those before the move.
   const at=mids.filter(m=>m<x).length
   others.forEach((t,i)=>{t.style.transform=i>=was&&i<at?'translateX('+-wide+'px)':i<was&&i>=at?'translateX('+wide+'px)':''})
   return {others,at}
  }
  const move=ev=>{
   const dx=ev.clientX-start
   if(!moving){
    if(Math.abs(dx)<6)return
    moving=true;tab.classList.add('moving111');box.classList.add('moving111')
    try{box.setPointerCapture(e.pointerId)}catch{}
   }
   tab.style.transform='translateX('+dx+'px)';place(ev.clientX)
  }
  const up=ev=>{
   box.removeEventListener('pointermove',move);box.removeEventListener('pointerup',up);box.removeEventListener('pointercancel',up)
   if(!moving)return
   box.moved111=performance.now()
   const {others,at}=place(ev.clientX)
   tab.style.transform='';tab.classList.remove('moving111');box.classList.remove('moving111')
   others.forEach(t=>{t.style.transform=''})
   if(ev.type==='pointercancel')return
   const keys=others.map(t=>t.dataset.key111);keys.splice(at,0,tab.dataset.key111)
   orderTabs111(keys)
  }
  box.addEventListener('pointermove',move);box.addEventListener('pointerup',up);box.addEventListener('pointercancel',up)
 })
 // A tab let go after moving is not a click.
 box.addEventListener('click',e=>{if(performance.now()-(box.moved111||0)<300){e.stopImmediatePropagation();e.preventDefault()}},true)
}
function orderTabs111(keys){
 const ids=keys.filter(k=>k!=='*free')
 for(const k of ids){const s=tabs.get(k);if(s){tabs.delete(k);tabs.set(k,s)}}
 look.tabOrder=ids
 const free=keys.indexOf('*free')
 if(free>=0)look.freeAt111=free
 savePrefs();paintTabs()
}
bindTabMove111()
// The rest of the habits of a browser: the wheel button closes a tab, Ctrl+Tab goes round them, Ctrl+W closes, Ctrl+T opens the
// home page, Ctrl+1…8 is a tab by its number and Ctrl+9 the last one.
function closeTab200(tab){
 if(!tab||document.body.classList.contains('busy'))return
 const b=tab.querySelector('[data-drop],[data-freeclose111],#closeEmpty')
 if(b)b.click();else noteStatus('Последний открытый проект не закрывается')
}
$('projects').addEventListener('mousedown',e=>{if(e.button===1)e.preventDefault()})
$('projects').addEventListener('auxclick',e=>{
 const tab=e.button===1&&e.target.closest('.project')
 if(tab){e.preventDefault();closeTab200(tab)}
})
$('projects').addEventListener('wheel',e=>{const b=$('projects');if(!e.ctrlKey&&b.scrollWidth>b.clientWidth){e.preventDefault();b.scrollLeft+=e.deltaY||e.deltaX}},{passive:false})
$('tabs').parentNode.addEventListener('dblclick',e=>{if(e.target===$('tabs')||e.target.matches('body>header,body>header>.grow'))openHome56()})
window.addEventListener('keydown',e=>{
 if(!e.ctrlKey||e.altKey||e.metaKey||e.isComposing||document.querySelector('dialog[open]')||document.body.classList.contains('busy')||document.body.dataset.view190||!$('tabs').offsetHeight)return
 const list=[...$('projects').querySelectorAll('.project')],now=list.findIndex(t=>t.classList.contains('current')),n=/^Digit([1-9])$/.exec(e.code)?.[1]
 let to
 if(e.code==='Tab'&&list.length)to=list[now<0?0:(now+(e.shiftKey?-1:1)+list.length)%list.length]
 else if(e.shiftKey)return
 else if(n)to=n==='9'?list.at(-1):list[n-1]
 else if(e.code==='KeyW'){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat&&now>=0)closeTab200(list[now]);return}
 else if(e.code==='KeyT'){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)openHome56();return}
 else return
 e.preventDefault();e.stopImmediatePropagation()
 if(to&&!to.classList.contains('current'))to.querySelector('button').click()
},true)
$('projects').oncontextmenu=e=>{
 const sid=e.target.closest('.project')?.querySelector('[data-proj]')?.dataset.proj
 if(!sid)return
 const own=e.target.closest('.project')
 const send=action=>request('/project79',{sid,action}).catch(err=>modal('Не удалось выполнить','<p>'+esc(err.message)+'</p>'))
 openMenu(e,tabs.get(sid).rows[0].name,[
  ['Открыть папку проекта',()=>send('folder')],
  ['Комплектовщик документов',()=>send('pack')],null,
  archiving79?['Остановить архивирование',()=>send('stop')]:['Архивировать проект…',()=>archive79(sid)],null,['Закрыть вкладку',()=>closeTab200(own),tabs.size<2]])
}
let archiving79=false
const bytes79=n=>n<1048576?Math.ceil(n/1024).toLocaleString('ru')+' КБ':n<1073741824?(n/1048576).toLocaleString('ru',{maximumFractionDigits:1})+' МБ':(n/1073741824).toLocaleString('ru',{maximumFractionDigits:2})+' ГБ'
function archive79(sid){
 task('Считаю размер проекта…',async()=>{
  const p=await request('/project79',{sid,action:'plan'})
  modal('Архивировать проект','<p>Папка проекта<br><span class="muted">'+esc(p.folder)+'</span></p><p>Файлов — '+p.count.toLocaleString('ru')+' · '+bytes79(p.size)+'</p><p>Архив<br><span class="muted">'+esc(p.path)+'</span></p>'+
   (p.free<p.size?'<p class="err">Свободно '+bytes79(p.free)+'. Места может не хватить.</p>':'')+
   '<p class="muted">В архив попадут сохранённые файлы. Если документы открыты в КОМПАСе с правками, сначала сохраните их. Исходная папка не меняется, во время архивирования можно работать.</p>',()=>{
    setTimeout(async()=>{
     try{await request('/project79',{sid,action:'archive'});watchArchive79()}
     catch(e){modal('Не удалось создать архив','<p>'+esc(e.message)+'</p>')}
    },0)
   },'Создать архив')
 })
}
async function watchArchive79(){
 archiving79=true
 const free=()=>!document.body.classList.contains('busy')
 let job
 while(true){
  await new Promise(r=>setTimeout(r,700))
  try{job=await request('/project79',{action:'state'})}catch{continue}
  if(job.state!=='running')break
  if(free())$('progress').textContent='Архив · '+(job.total?Math.floor(job.done/job.total*100):0)+' %'
 }
 archiving79=false
 if(free())$('progress').textContent=''
 if(job.state==='stopped'){noteStatus('Архивирование остановлено');return}
 // The result must not replace a dialog the user is working in.
 while($('dlg').open||!free())await new Promise(r=>setTimeout(r,400))
 if(job.state!=='ready'){modal('Архив не создан','<p>'+esc(job.error||'Неизвестная ошибка')+'</p>');return}
 modal(job.errors.length?'Архив создан не полностью':'Архив готов','<p style="overflow-wrap:anywhere">'+esc(job.path)+'</p><p>Файлов — '+job.count.toLocaleString('ru')+' · '+bytes79(job.size)+'</p>'+
  (job.errors.length?'<p class="err">Не удалось прочитать — '+job.errors.length+'</p><div class="review">'+job.errors.map(x=>'<p>'+esc(x)+'</p>').join('')+'</div>':''),
  ()=>{setTimeout(()=>request('/project79',{action:'show'}).catch(e=>modal('Не удалось открыть папку','<p>'+esc(e.message)+'</p>')),0)},'Показать в папке')
}
$('addProject').onclick=()=>addProject(false)
let blankTab=false
function newTab(){
unpinCard2()
if(document.body.classList.contains('busy')||blankTab)return
if(snapshot.project&&!free111)stash()
leaveFree111()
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
// «＋» opens the home page: there a project or «Проводник» is opened in a new tab.
$('pickFile').onclick=()=>openHome56()
$('pickFile').title='Новая вкладка · домашняя страница с проектами и проводником'
// The built-in explorer replaces the Windows dialog; that one stays as a button inside it.
$('browseFile').onclick=async()=>{const path=await pickAssembly113();if(path)addProject(false,'',path)}
const hasFiles=e=>Array.from(e.dataTransfer?.types||[]).includes('Files')
function dragOff(){pdfLight200(null);classOver71(false);document.body.classList.remove('dragFile')}
window.addEventListener('dragover',e=>{
if(!hasFiles(e)||e.target.closest?.('#tileDrop121'))return
e.preventDefault()
// Our own files dragged out of «Папка проекта» (dragOut130) are not taken back by the window.
if(window.dragOut130){e.dataTransfer.dropEffect='none';return}
if(classOver71()){e.dataTransfer.dropEffect='copy';return}
if($('dlg').open||document.body.classList.contains('busy')){e.dataTransfer.dropEffect='none';return}
// A PDF goes to a bought part (93-datasheet200.js).
if(pdfOnly200(e)){const at=pdfTarget200(e);pdfLight200(at?.el||null);e.dataTransfer.dropEffect=at?'copy':'none';return}
e.dataTransfer.dropEffect='copy'
document.body.classList.add('dragFile')
},true)
window.addEventListener('dragleave',e=>{if(!e.relatedTarget)dragOff()},true)
window.addEventListener('dragend',dragOff)
window.addEventListener('drop',e=>{
dragOff()
if(window.dragOut130){e.preventDefault();e.stopPropagation();return}
if(e.target.closest?.('#tileDrop121'))return
if(!hasFiles(e)&&!e.dataTransfer?.files?.length)return
e.preventDefault();e.stopPropagation()
const files=e.dataTransfer.files
if((classOver71(false)||!document.body.classList.contains('busy'))&&classDrop71(files))return
if($('dlg').open||document.body.classList.contains('busy'))return
if(files.length&&[...files].every(f=>/[.]pdf$/i.test(f.name)))return dropDatasheet200(pdfTarget200(e),files)
if(files.length!==1||!/[.]a3d$/i.test(files[0].name))return modal('Выберите сборку','<p>Перетащите один файл сборки КОМПАС с расширением .a3d. Деталь .m3d или .step откроется в классификаторе.</p>')
try{
window.chrome.webview.postMessageWithAdditionalObjects('FilesDropped',files)
addProject(false,files[0].name)
}catch{modal('Перенос недоступен','<p>Откройте вкладку «＋» и выберите «Из Проводника».</p>')}
},true)

$('read').onclick=()=>addProject(false)
async function initTabs(){
let state
try{state=await request('/tabs');if(!Array.isArray(state?.items))throw Error('Ответ программы пришёл не полностью.')}
catch(e){
 // Half of the program must not be shut by a window because the list of the open projects was not read.
 state={items:[],native:!!state?.native}
 setTimeout(()=>noteStatus('Открытые проекты не прочитаны. '+fault200(e).text+' Откройте проект на домашней странице.'),0)
}
nativeClient=state.native
if(detachedF200){
 const s=state.items.find(x=>x.project===detachedF200)
 projectReady=true
 if(!s)return noteStatus('Проект закрыт')
 activate(s)
 document.body.classList.add('detachedF200')
 view190Toggle(true)
 // The window is kept when it is closed: it can come back with another project or with a table read anew.
 window.seekViewer200=async(sid,id,stamp)=>{
  lookTake200()
  if(sid!==snapshot.project||stamp&&stamp!==snapshot.stamp){
   const s=(await request('/tabs')).items.find(x=>x.project===sid)
   if(!s)return
   tabs.clear();views.clear();activate(s);view190Toggle(true)
  }
  if(!data[id])return
  const row=$('rows').querySelector('tr[data-id="'+Number(id)+'"]')
  if(row)indicateRow40(row)
  showDock36($('rows'),row||{dataset:{id:String(id)}},true)
 }
 window.seekViewer200(detachedF200,+new URLSearchParams(location.search).get('row'))
 return
 }
if(class200==='solo'){projectReady=true;classWindow200(-1);return takeGiven71()}
if(class200){
 const s=state.items.find(x=>x.project===class200)
 projectReady=true
 if(s){activate(s);classWindow200(+new URLSearchParams(location.search).get('row'))}else classWindow200(-1)
 // Models given to «Классификатор.exe» while the manager is open.
 return takeGiven71()
}
if(small200){
 const s=state.items.find(x=>x.project===small200)||state.items.find(x=>x.project===state.active)
 projectReady=true
 return s?activate(s):noteStatus('Проект закрыт. Откройте его в главном окне')
}
freeTab111=!!look.freeTab111
let ord=look.tabOrder||[]
state.items.slice().sort((a,b)=>(ord.indexOf(a.project)+1||1e6)-(ord.indexOf(b.project)+1||1e6)).forEach(s=>tabs.set(s.project,s))
warmViewer200()
if(tabs.size)activate(tabs.get(state.active)||state.items[0])
else{blankTab=true;paintTabs();$('workspace').hidden=true;$('welcome').hidden=false}
projectReady=true;savePrefs()
await openHome56(false)
}
let homeVisible56=false
let homeTiles56=[]
let homeLoad56=0

async function openHome56(stashCurrent=true){
unpinCard2()
 if(stashCurrent&&!homeVisible56&&!blankTab&&!free111&&snapshot.project)stash()
 leaveFree111()
 blankTab=false
 homeVisible56=true
 $('workspace').hidden=true
 $('welcome').hidden=true
 $('projectHome56').hidden=false
 paintTabs()
 homeTip200(1)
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
 $('homeTiles56').innerHTML=items.map(tile=>'<article data-tile="'+tile.id+'"><button class="homeOpen56" '+(tile.available?'':'disabled')+'><span class="homePreview56">'+icon('tree')+'</span><strong>'+esc(tile.name)+'</strong><span>'+esc(tile.mark||'')+'</span><small title="'+esc(tile.path)+'">'+esc(tile.path)+'</small></button><div class="homeActions56">'+(tile.available?'':'<span>Сборка недоступна</span>')+'<button data-edit aria-label="Настройки плитки" title="Настройки плитки">⚙</button><button data-remove title="Убрать плитку">×</button></div></article>').join('')
 $('homeTiles56').insertAdjacentHTML('beforeend','<button class="addTile69" data-add69><span>'+folderIcon76+'<i>+</i></span><strong>Добавить проект</strong><small>Сборка КОМПАС, .a3d</small></button><button class="addTile69 freeTile111" data-free111 title="Открыть проводник на отдельной вкладке"><span>'+folderIcon76+'</span><strong>Проводник</strong><small>Файлы без проекта · домашняя папка</small></button>')
 const available=items.filter(tile=>tile.available||tile.picture).sort((a,b)=>Number(!!b.picture)-Number(!!a.picture))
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
     img.draggable=false
     img.alt=''
     img.src=response.image
     node.replaceChildren(img)
    }
   }catch{}
  }
 }
 loadNext();loadNext()
}
const folderIcon76='<svg class="folder76" viewBox="0 0 48 40" aria-hidden="true"><path d="M3 7a4 4 0 0 1 4-4h10.5a4 4 0 0 1 2.9 1.2L24 8h17a4 4 0 0 1 4 4v20a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5z" fill="#e0a02f"/><path d="M8 12h32v12H8z" fill="#fff" fill-opacity=".85"/><path d="M3 19a4 4 0 0 1 4-4h34a4 4 0 0 1 4 4v13a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5z" fill="#ffd266"/><path d="M15 37v-5a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v5h-5v-4h-8v4z" fill="#4aa3e0"/></svg>'
function pathField76(path){
 return '<div class="path76"><input class="edit" id="homePath56" required spellcheck="false" autocomplete="off" aria-label="Путь к сборке A3D" placeholder="Путь к сборке .a3d" value="'+esc(path||'')+'">'+
  '<button type="button" id="homePick76" title="Выбрать сборку" aria-label="Выбрать сборку">'+folderIcon76+'</button></div>'
}
// Explorer's "Copy as path" adds quotes.
function homePath76(){return $('homePath56').value.trim().replace(/^"+|"+$/g,'').trim()}
function bindPick76(picked){
 const button=$('homePick76')
 if(!button)return
 button.onclick=async()=>{
  button.disabled=true;$('error').textContent=''
  try{
   const path=await pickAssembly113(homePath76())
   if(path&&button.isConnected){$('homePath56').value=path;picked?.()}
  }catch(error){if(button.isConnected)$('error').textContent=error.message}
  finally{button.disabled=false}
 }
}
function saveHome76(payload){
 $('ok').disabled=true
 request('/home56',{action:'save',...payload}).then(response=>{$('dlg').close();drawHome56(response.items)})
  .catch(error=>{$('error').textContent=error.message;$('ok').disabled=false})
 return false
}
// A new project needs only the path, the server names it after the file.
function addHome76(){
 modal('Добавить проект','<div class="add76">'+folderIcon76+'<p class="muted">Вставьте путь к сборке или выберите её кнопкой с папкой</p>'+pathField76()+'<p class="name76" id="homeHint76"></p></div>',()=>saveHome76({path:homePath76()}),'Добавить')
 const hint=()=>{
  const file=homePath76().split(/[\\/]/).pop(),ready=/.[.]a3d$/i.test(file)
  $('homeHint76').innerHTML=ready?'Название: <strong>'+esc(file.slice(0,-4))+'</strong>':'Название возьмётся из имени файла'
  $('ok').disabled=!ready
 }
 $('homePath56').oninput=hint;hint()
 bindPick76(()=>{hint();$('ok').focus()})
}
function editHome56(tile){
 if(!tile)return addHome76()
 const options=['saved','Сверху','Спереди','Справа','Снизу','Сзади','Слева','Изометрия','Диметрия']
 if(tile?.view?.startsWith('user:'))options.push(tile.view)
 modal('Настройки плитки',
  '<div class="replaceFields"><label>Название<input class="edit" id="homeName56" value="'+esc(tile.name||'')+'"></label><div class="pathLabel76">Путь к сборке A3D'+pathField76(tile.path)+'</div></div>'+
  '<label>Вид <select id="homeView56">'+options.map(v=>'<option value="'+esc(v)+'" '+(v===tile?.view?'selected':'')+'>'+esc(v==='saved'?'Авто · пользовательский вид':v.replace(/^user:/,''))+'</option>').join('')+'</select></label>'+
  (tile?.available?'<button type="button" id="homeViews56">Виды модели…</button>':''),()=>saveHome76({id:tile.id,path:homePath76(),name:$('homeName56').value.trim(),view:$('homeView56').value}),'Сохранить')
 bindPick76()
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
function editTilePicture121(tile){
 const dialog=$('dlg')
 let file=null,previewUrl='',saving=false
 const reset=tile.picture?'<button type="button" id="tileReset121">Вернуть автоизображение</button>':''
 modal('Заменить картинку','<button type="button" id="tileDrop121"><span>Перетащите картинку или нажмите Ctrl+V</span><small>Можно также выбрать файл</small></button><input id="tileFile121" type="file" accept="image/*" hidden>'+reset,
  ()=>{if(file&&!saving)save('image');return false},'Сохранить')
 const zone=$('tileDrop121'),picker=$('tileFile121')
 $('ok').disabled=true
 function setFile(next){
  if(!next||saving)return
  if(next.size>10*1024*1024){$('error').textContent='Выберите изображение до 10 МБ.';return}
  if(previewUrl)URL.revokeObjectURL(previewUrl)
  file=next
  previewUrl=URL.createObjectURL(file)
  const img=new Image()
  img.alt='Предпросмотр картинки';img.src=previewUrl;img.draggable=false
  zone.replaceChildren(img)
  zone.setAttribute('aria-label','Выбрать другую картинку')
  $('ok').disabled=false
  $('error').textContent=''
 }
 async function save(action){
  saving=true
  $('ok').disabled=$('cancel').disabled=true
  const resetButton=$('tileReset121')
  if(resetButton)resetButton.disabled=true
  try{
   let image
   if(action==='image'){
    const reader=new FileReader()
    image=await new Promise((resolve,reject)=>{
     reader.onload=()=>resolve(reader.result.split(',')[1])
     reader.onerror=()=>reject(new Error('Не удалось прочитать файл.'))
     reader.readAsDataURL(file)
    })
   }
   const result=await request('/home56',{action,id:tile.id,image})
   if(zone.isConnected&&dialog.open)dialog.close()
   if(homeVisible56)drawHome56(result.items)
  }catch(error){
   if(zone.isConnected&&dialog.open)$('error').textContent=error.message
  }finally{
   saving=false
   if(zone.isConnected){
    $('ok').disabled=!file;$('cancel').disabled=false
    if(resetButton)resetButton.disabled=false
   }
  }
 }
 function paste(e){
  if(!dialog.open||!zone.isConnected)return
  e.preventDefault()
  const image=[...e.clipboardData.files].find(item=>item.type.startsWith('image/'))
  if(image)setFile(image)
  else $('error').textContent='В буфере обмена нет изображения.'
 }
 zone.onclick=()=>{if(!saving)picker.click()}
 picker.onchange=()=>setFile(picker.files[0])
 zone.ondragover=e=>{e.preventDefault();e.dataTransfer.dropEffect='copy';zone.classList.add('over')}
 zone.ondragleave=()=>zone.classList.remove('over')
 zone.ondrop=e=>{
  e.preventDefault();e.stopPropagation()
  zone.classList.remove('over')
  if(e.dataTransfer.files.length===1)setFile(e.dataTransfer.files[0])
  else $('error').textContent='Перетащите один файл изображения.'
 }
 if($('tileReset121'))$('tileReset121').onclick=()=>save('resetImage')
 dialog.addEventListener('paste',paste)
 dialog.addEventListener('close',()=>{
  dialog.removeEventListener('paste',paste)
  if(previewUrl)URL.revokeObjectURL(previewUrl)
 },{once:true})
 zone.focus()
}
$('homeTiles56').oncontextmenu=e=>{
 const tile=homeTiles56.find(x=>x.id===e.target.closest('[data-tile]')?.dataset.tile)
 if(tile)openMenu(e,tile.name,[['Заменить картинку…',()=>editTilePicture121(tile)]])
}
$('homeTiles56').onclick=async e=>{
 if(e.target.closest('[data-add69]'))return editHome56()
 if(e.target.closest('[data-free111]'))return openFree111()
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
// Tiles are dragged with the mouse, as the tabs (bindTabMove111): the HTML drag of the window was unreliable.
// The tile under the mouse shows where the dragged one goes: before it or after it.
function bindTileMove56(){
 const box=$('homeTiles56')
 // The picture and the text of a tile would start the drag of the browser, which cancels this one.
 box.addEventListener('dragstart',e=>e.preventDefault())
 box.addEventListener('pointerdown',e=>{
  const tile=e.target.closest('article[data-tile]')
  if(e.button||!tile||e.target.closest('[data-edit],[data-remove]'))return
  e.preventDefault()
  const x0=e.clientX,y0=e.clientY
  let moving=false,drop=null
  const clear=()=>box.querySelectorAll('.before56,.after56').forEach(t=>t.classList.remove('before56','after56'))
  const move=ev=>{
   const dx=ev.clientX-x0,dy=ev.clientY-y0
   if(!moving){
    if(Math.hypot(dx,dy)<8)return
    moving=true;tile.classList.add('moving56');box.classList.add('moving56')
    try{box.setPointerCapture(e.pointerId)}catch{}
   }
   tile.style.transform='translate('+dx+'px,'+dy+'px)'
   const over=document.elementsFromPoint(ev.clientX,ev.clientY).map(el=>el.closest?.('article[data-tile]')).find(t=>t&&t!==tile)
   clear();drop=null
   if(over){
    const r=over.getBoundingClientRect(),after=ev.clientX>r.left+r.width/2
    over.classList.add(after?'after56':'before56');drop={id:over.dataset.tile,after}
   }
  }
  const up=async ev=>{
   box.removeEventListener('pointermove',move);box.removeEventListener('pointerup',up);box.removeEventListener('pointercancel',up)
   if(!moving)return
   box.moved56=performance.now()
   tile.style.transform='';tile.classList.remove('moving56');box.classList.remove('moving56');clear()
   if(ev.type==='pointercancel'||!drop)return
   const ids=homeTiles56.map(t=>t.id).filter(i=>i!==tile.dataset.tile)
   ids.splice(ids.indexOf(drop.id)+(drop.after?1:0),0,tile.dataset.tile)
   if(ids.join()===homeTiles56.map(t=>t.id).join())return
   // The tile moves at once, the server keeps the order.
   const byid=new Map(homeTiles56.map(t=>[t.id,t]))
   for(const i of ids)box.querySelector('.addTile69')?.before(box.querySelector('[data-tile="'+CSS.escape(i)+'"]'))
   homeTiles56=ids.map(i=>byid.get(i))
   try{await request('/home56',{action:'order',ids})}
   catch(error){$('homeStatus56').textContent=error.message;drawHome56((await request('/home56')).items)}
  }
  box.addEventListener('pointermove',move);box.addEventListener('pointerup',up);box.addEventListener('pointercancel',up)
 })
 // A tile let go after moving is not a click: the project does not open.
 box.addEventListener('click',e=>{if(performance.now()-(box.moved56||0)<300){e.stopImmediatePropagation();e.preventDefault()}},true)
}
bindTileMove56()


