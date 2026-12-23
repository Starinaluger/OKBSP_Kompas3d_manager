function openFile111(x){
 if(x.dir)return goFolder111(x.path)
 doFolder111('Открываю '+x.name+'…',async()=>folderNote111((await ask111('open',{paths:[x.path]})).message))
}
function star111(path){doFolder111('',async()=>{await ask111('star',{path});await refreshFolder111(true)})}
function chooseBase111(){
 const levels=files111.levels||[]
 modal('Папка проекта','<p class="muted">Сборка лежит в папке «'+esc((files111.work||'').split('\\').pop())+'». Выберите папку, где лежит весь проект.</p><div id="bases111">'+baseList111(levels)+'</div>',()=>{
  const folder=document.querySelector('#bases111 input:checked')?.value
  if(!folder||folder===(files111.base||files111.folder)&&!files111.view)return
  setTimeout(()=>setBase111(folder),0)
 },'Выбрать')
}
// folder '' returns to the folder found by itself: the one above «РКД».
function setBase111(folder){
 doFolder111('Открываю папку…',async()=>{await ask111('base',{folder});files111.clip=null;files111.view='';files111.open=new Set(['']);await goFolder111('')})
}
// «Сделать домашней» in the menu of the tree. In a project only the assembly folder or a folder 1–3 levels above it.
function homeItem111(dir){
 const full=[files111.folder,dir].filter(Boolean).join('\\').replace(/\\\\+/g,'\\')
 if(free111)return ['Сделать домашней',()=>doFolder111('',async()=>{
  await request('/home56',{action:'browseHome',path:full});folderNote111('Домашняя папка · '+full);files111.view='';files111.open=new Set(['']);await goFolder111('')}),full===files111.base]
 const ok=(files111.levels||[]).includes(full)
 return [ok?'Сделать домашней папкой проекта':'Сделать домашней · только папка сборки и до 3 уровней выше',()=>setBase111(full),!ok||full===files111.base&&!files111.view]
}
// Right click on «Домой»: the home folder of the project (the assembly folder or 1–3 levels above),
// without a project the home folder of «Проводник».
function homeMenu111(e){
 if(free111){
  const here=[files111.folder,files111.path].filter(Boolean).join('\\').replace(/\\\\+/g,'\\')
  return openMenu(e,'Домашняя папка · '+(files111.base||'').split('\\').pop(),[
   ['Сделать эту папку домашней · '+(here.split('\\').pop()||here),()=>doFolder111('',async()=>{
    await request('/home56',{action:'browseHome',path:here});folderNote111('Домашняя папка · '+here);await home111()}),here===files111.base]])
 }
 const levels=files111.levels||[],current=files111.base||files111.folder
 const hint=i=>i===0?'папка сборки':'выше на '+i
 openMenu(e,'Домашняя папка проекта',[
  ...levels.map((d,i)=>[(d===current?'✓  ':'')+d.split('\\').pop()+'  ·  '+hint(i)+(d===files111.auto?' · по умолчанию':''),()=>setBase111(d),d===current&&!files111.view]),
  null,['Как по умолчанию',()=>setBase111(''),current===files111.auto],['Выбрать в окне…',chooseBase111]])
}
function baseList111(levels){return levels.map(d=>'<label class="option" title="'+esc(d)+'"><input type="radio" name="base111" value="'+esc(d)+'" '+(d===(files111.base||files111.folder)?'checked':'')+'> <b>'+esc(d.split('\\').pop())+'</b><small class="muted">'+esc(d)+'</small></label>').join('')}
// «PDF + знак»: a PDF gets a marked copy next to it, a drawing or a specification of the project
// is exported as in the table (the folder of export, « — с водяным знаком» in the name).
async function water111(list){
 const pdfs=list.filter(x=>x.ext==='.pdf')
 // Drawings get the mark through the export of their project: not without a project.
 const drawKeys=free111?[]:list.filter(x=>x.ext==='.cdw'&&data.some(r=>r.docs?.includes(x.key))).map(x=>x.key)
 const specs=free111?[]:list.filter(x=>x.ext==='.spw'&&data.some(r=>r.a&&r.spw?.includes(x.key))).map(x=>x.key)
 const left=list.length-pdfs.length-drawKeys.length-specs.length
 if(!pdfs.length&&!drawKeys.length&&!specs.length)return modal('PDF с водяным знаком','<p>'+(list.length?'Водяной знак ставится на PDF, а также на чертежи и спецификации этого проекта.':'Выберите PDF, чертежи или спецификации.')+'</p>')
 if(pdfs.length)releasePdfs200(pdfs,()=>doFolder111('Ставлю водяной знак…',async()=>{
  const done=await ask111('watermark',{paths:pdfs.map(x=>x.path),watermark:look.water42||{text:'ОБРАЗЕЦ',opacity:12}})
  files111.sel=new Set(done.paths);files111.anchor=files111.cursor=done.paths[0]
  await refreshFolder111(true)
  folderNote111('С водяным знаком · '+done.paths.length+(left?' · Пропущено · '+left:''))
 }))
 if(drawKeys.length||specs.length)export42(true,true,{ids:data.filter(r=>r.docs?.some(k=>drawKeys.includes(k))).map(r=>r.uid),drawKeys,specs})
}
// The folders the search does not enter: full paths, kept for the folder of the project.
function skips111(){return (files111Look().skip111??={})[files111.base||'']||[]}
function skipMenu111(e){
 e.preventDefault()
 const n=skips111().length
 openMenu(e,'Поиск',[['Исключить папки из поиска…',skipFolders111],['Искать во всех папках'+(n?' · сейчас исключено '+n:''),()=>{setSkips111([])},!n]])
}
function setSkips111(list){
 const prefs=files111Look();(prefs.skip111??={})[files111.base||'']=list;savePrefs()
 drawSkips111()
 if($('query111').value.trim())refreshFolder111(true)
}
function drawSkips111(){
 const n=skips111().length
 $('query111').title=n?'Исключено из поиска папок · '+n+'\nПКМ — выбрать папки':'ПКМ — исключить папки из поиска'
 $('query111').classList.toggle('skip111',!!n)
}
// A ticked folder is skipped with what is inside; a nested folder can be ticked alone.
function skipFolders111(){
 const top=files111.folder,full=d=>top+'\\'+d,skipped=new Set(skips111())
 const dirs=files111.dirs.slice().sort((a,b)=>a.localeCompare(b,'ru',{numeric:true}))
 const outside=[...skipped].filter(p=>!p.startsWith(top+'\\')).length
 modal('Исключить из поиска','<p class="muted">Поиск не показывает файлы из отмеченных папок. Галочка на папке ставится сразу и на вложенные — снимите её с вложенной папки, чтобы в ней искать.</p><input class="edit" id="skipFind111" placeholder="Найти папку"><div id="skipDirs111">'+dirs.map(d=>'<label style="--depth111:'+(d.split('\\').length-1)+'" data-dir111="'+esc(d)+'" title="'+esc(full(d))+'"><input type="checkbox" value="'+esc(d)+'" '+(skipped.has(full(d))?'checked':'')+'>'+folderIcon76+'<span>'+esc(d.split('\\').pop())+'</span></label>').join('')+'</div>'+(outside?'<p class="muted">Ещё исключено вне этой папки · '+outside+'</p>':'')+'<button type="button" class="plain" id="skipNone111">Снять все</button>',()=>{
  const chosen=[...document.querySelectorAll('#skipDirs111 input:checked')].map(b=>full(b.value))
  setTimeout(()=>setSkips111([...[...skipped].filter(p=>!p.startsWith(top+'\\')),...chosen]),0)
 },'Сохранить')
 const box=$('skipDirs111')
 box.onchange=e=>{
  const d=e.target.value,on=e.target.checked
  for(const b of box.querySelectorAll('input'))if(b.value.startsWith(d+'\\'))b.checked=on
 }
 $('skipFind111').oninput=()=>{const q=$('skipFind111').value.trim().toLowerCase();for(const l of box.children)l.hidden=!!q&&!l.dataset.dir111.toLowerCase().includes(q)}
 $('skipNone111').onclick=()=>box.querySelectorAll('input').forEach(b=>b.checked=false)
}
// where: the folder to make it in, the shown one by default (the tree passes its own).
function makeFolder111(where=files111.path){
 modal('Новая папка','<input class="edit" type="text" id="name111" maxlength="250" value="Новая папка"><p class="muted">'+esc(where||files111.name)+'</p>',()=>{
  const name=$('name111').value.trim()
  if(!name){$('error').textContent='Введите имя';return false}
  setTimeout(()=>doFolder111('Создаю папку…',async()=>{const made=await ask111('make',{path:where,name});files111.open.add(where);await goFolder111(where,made.path);folderNote111('Папка создана')}),0)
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
  }):doFolder111('Переименовываю…',async()=>{
   const done=await ask111('rename',{paths:[x.path],name})
   // A renamed folder of the tree may be the shown one or above it: the shown path follows the new name.
   const was=x.path,inside=files111.path===was||files111.path.startsWith(was+'\\')
   if(inside)files111.path=done.path+files111.path.slice(was.length)
   if(files111.here.path===was||files111.here.path.startsWith(was+'\\'))files111.here.path=done.path+files111.here.path.slice(was.length)
   for(const p of [...files111.open])if(p===was||p.startsWith(was+'\\')){files111.open.delete(p);files111.open.add(done.path+p.slice(was.length))}
   await goFolder111(files111.path,upper111(done.path)===files111.path?done.path:'',true)
   folderNote111('Переименовано')
  }),0)
 },'Переименовать')
 $('name111').setSelectionRange(0,x.name.length-x.ext.length)
}
// list: the chosen files by default, a folder of the tree from its menu.
function clip111(move,list=chosen111()){
 if(!list.length)return
 files111.clip={move,paths:list.map(x=>x.path),project:ctx111(),view:files111.view,folder:files111.folder}
 drawFiles111();folderNote111((move?'Вырезано · ':'Скопировано · ')+list.length)
}
function paste111(target=files111.path){
 const clip=files111.clip
 if(!clip||clip.project!==ctx111())return
 // Paths are inside the shown folder: after «Вверх» they no longer match.
 if(clip.folder!==files111.folder||(clip.view||'')!==files111.view)return modal('Вставить не получится','<p>Скопированное лежит в другой папке верхнего уровня. Вернитесь в неё или скопируйте снова.</p>')
 doFolder111(clip.move?'Перемещаю…':'Копирую…',async()=>{
  const done=await ask111('paste',{paths:clip.paths,target,move:clip.move,expectedFolder:clip.folder})
  if(clip.move)files111.clip=null
  files111.sel=new Set(done.paths);await refreshFolder111(true)
  folderNote111((clip.move?'Перемещено · ':'Вставлено · ')+done.count)
 })
}
// Moving by dragging (bindBand111): the same «paste» of the server, with its checks (links of the assembly,
// a folder into itself, the same names). The last move is kept for Ctrl+Z: every object goes back to its own folder.
let lastMove130=null
function plural130(n){return n%10===1&&n%100!==11?'объект':n%10>=2&&n%10<=4&&(n%100<10||n%100>=20)?'объекта':'объектов'}
function moveTo130(paths,to){
 doFolder111('Перемещаю…',async()=>{
  const done=await ask111('paste',{paths,target:to,move:true})
  const back=done.paths.map(dest=>[dest,upper111(paths.find(p=>p.split('\\').pop()===dest.split('\\').pop())??'')])
  lastMove130=back.length?{back,project:ctx111(),folder:files111.folder,view:files111.view}:null
  await refreshFolder111(true)
  folderNote111(done.count?'Перемещено · '+done.count+' в «'+(to?to.split('\\').pop():files111.name||'Проект')+'» · Ctrl+Z — вернуть':'Уже в этой папке')
 })
}
function undoMove130(){
 const last=lastMove130
 if(!last||last.project!==ctx111()||last.folder!==files111.folder||(last.view||'')!==(files111.view||''))return
 lastMove130=null
 doFolder111('Возвращаю…',async()=>{
  const groups=new Map()
  for(const [dest,home] of last.back)groups.set(home,[...(groups.get(home)||[]),dest])
  let n=0
  for(const [home,list] of groups)n+=(await ask111('paste',{paths:list,target:home,move:true})).count
  await refreshFolder111(true)
  folderNote111('Возвращено на место · '+n)
 })
}
function deleteFiles111(){
 const list=chosen111()
 if(!list.length)return
 doFolder111('Проверяю связи…',async()=>{
  const paths=list.map(x=>x.path),expectedFolder=files111.folder,info=await ask111('check',{paths,expectedFolder})
  folderNote111('')
  if(info.root)return modal('Удаление невозможно','<p>Здесь главная сборка проекта.</p>')
  const used=info.more?'<p class="err"><b>Используется в проекте · '+info.more+'</b></p><div class="review">'+info.used.map(u=>'<p>'+esc(u.name)+' <small class="muted">'+esc(u.used)+'</small></p>').join('')+'</div><p class="err">Удаление моделей и чертежей нарушит связи проекта.</p>':''
  modal('Удалить в корзину · '+list.length,'<div class="review">'+list.slice(0,50).map(x=>'<p>'+esc(x.name)+'</p>').join('')+(list.length>50?'<p class="muted">и ещё '+(list.length-50)+'</p>':'')+'</div>'+(list.some(x=>x.dir)?'<p>Всего файлов · '+info.count+'</p>':'')+used+'<p class="muted">Вернуть можно из корзины Windows.</p>',()=>{
   setTimeout(()=>doFolder111('Удаляю…',async()=>{const done=await ask111('delete',{paths,used:info.more,expectedFolder});await refreshFolder111();folderNote111('В корзине · '+done.count)}),0)
  },'Удалить в корзину')
 })
}
// STEP becomes a part of KOMPAS in the chosen folder of the project.
