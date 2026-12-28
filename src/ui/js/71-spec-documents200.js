// Read-only actions for «Документация», shared by the editable sheet and the printed pages.
let specDocTask200=0,specDocPane200=null
function specDocRef200(spw,row,el){
 return {spw,row,el,sign:JSON.stringify([spw,bare200(row.mark),bare200(row.name)])}
}
function sheetDocRef200(s,row,el){
 const printed=s.layout?.printed.find(x=>x.id===row.id)
 return specDocRef200(s.assembly.spw?.[0],printed||row,el)
}
function specDocStatus200(res){
 if(res.why==='off')return 'Связи не прочитаны: КОМПАС закрыт или не отвечает'
 if(res.why==='aux'&&!res.files.length)return 'Строка вспомогательная, файл к ней не подключён'
 if(res.why==='new'&&!res.files.length)return 'Этой строки ещё нет в файле СП'
 if(res.missing.length)return 'Файл не найден · '+res.missing.join(' · ')
 return res.files.length?'':'Файл не подключён'
}
// Why the links of the row cannot be changed now and what to do about it.
const specDocWhy200={
 off:'КОМПАС закрыт или не отвечает, а связь хранится в файле СП. Запустите КОМПАС и нажмите «Проверить ещё раз».',
 dirty:'СП открыта в КОМПАСе с несохранёнными правками. Сохраните её там и нажмите «Проверить ещё раз».',
 new:'Этой строки ещё нет в файле СП. Сначала запишите правки листа кнопкой «Записать», потом подключайте документ.',
 aux:'Эта строка в СП вспомогательная: просто текст, к ней нельзя подключить файл. Можно превратить её в объект спецификации. Обозначение, наименование, формат и место на листе останутся прежними.',
 many:'В СП несколько строк с таким обозначением и наименованием, программа не может выбрать одну. Сделайте строки разными.'
}
// The drawing and its PDF are one document: the preview takes the PDF, the opening takes the drawing.
function specDocOne200(files,mode){
 const stems=new Set(files.map(f=>f.name.replace(/\.[^.]+$/,'').toLowerCase()))
 if(files.length<2||stems.size>1||new Set(files.map(f=>f.ext)).size<files.length)return files
 const best=files.find(f=>mode==='open'?f.ext!=='PDF':f.ext==='PDF')
 return best?[best]:files
}
function closeSpecDoc200(){
 specDocTask200++
 specDocPane200?.observer?.disconnect()
 specDocPane200?.box.remove()
 specDocPane200=null
}
// By hand (× or a second click on the row): the view the document has taken the place of comes back too.
function backSpecDoc200(){
 const p=specDocPane200
 closeSpecDoc200()
 if(p?.back&&look.dock36&&stripOf200(halfViews190()[p.half]))chooseView190(p.half,p.back)
}
function specDocHost200(el){
 if(editor150.contains(el))return {host:editor150.querySelector('#spSources150')?.parentElement}
 const h=halves190
 if(!h.split.contains(el)||!look.dock36)return {}
 const source=h.dock2.contains(el)?'other':'main',other=source==='main'?'other':'main'
 return {host:shownViews200().get(halfView200(other))?.el,parent:h.split}
}
function specDocHover200(ref){
 const p=specDocPane200
 if(p)p.box.classList.toggle('docHover200',p.project===snapshot?.project&&p.sign===ref?.sign&&!apart200())
}
async function specDocPreview200(doc,ref,view){
 // The half says «Просмотр» while it shows a document, not «Структура».
 const had=specDocPane200,paired=!!ref.half||halves190.split.contains(ref.el)&&look.dock36&&!editor150.contains(ref.el)
 let half=ref.half||(halves190.main.contains(ref.el)?'other':'main')
 let back=had?.half===half?had.back:null
 if(paired&&!stripOf200(halfViews190()[half])){back=halfViews190()[half]==='tree2'?'tree':halfViews190()[half];chooseView190(half,'strip');if(ref.half&&!stripOf200(halfViews190()[half]))half=half==='main'?'other':'main'}
 // half: the half is named by the one who asks (83-notice-look200.js), else it is the one beside the element.
 const {host,parent}=ref.half?{host:shownViews200().get(halfView200(half))?.el,parent:halves190.split}:specDocHost200(ref.el)
 if(!host?.offsetWidth)return noteStatus('Откройте соседнюю половину для просмотра · '+doc.name)
 closeSpecDoc200()
 const box=document.createElement('section')
 box.className='specDocPreview200'
 box.innerHTML='<header><span><b></b><small class="muted"></small></span>'+(doc.open?'<button type="button" class="docOpen200">Открыть</button>':'')+'<button type="button" aria-label="Закрыть просмотр документа">×</button></header>'+
  '<div class="specDocPaper200"><img alt="" hidden><small class="muted" role="status"></small></div>'+
  '<footer hidden><button type="button" aria-label="Предыдущий лист">‹</button><span></span><button type="button" aria-label="Следующий лист">›</button></footer>'
 box.querySelector('b').textContent=doc.name
 box.querySelector('b').title=doc.path
 box.querySelector('header small').textContent=doc.note??(doc.attached?'Подключён к строке':'Найден по имени, не подключён')
 box.querySelector('header button:last-child').onclick=backSpecDoc200
 if(doc.open)box.querySelector('.docOpen200').onclick=doc.open
 const p=specDocPane200={box,host,half,back,sign:ref.sign,project:view.project,noticeRow:ref.el?.closest?.('.izvRow200')}
 if(parent){
  const resize=()=>{
   if(snapshot.project!==p.project||!host.offsetWidth){if(specDocPane200===p)closeSpecDoc200();return}
   const outer=parent.getBoundingClientRect(),r=host.getBoundingClientRect()
   Object.assign(box.style,{left:r.left-outer.left+'px',top:r.top-outer.top+'px',width:r.width+'px',height:r.height+'px'})
  }
  p.observer=new ResizeObserver(resize)
  p.observer.observe(parent);p.observer.observe(host)
  parent.append(box);resize()
  // A half that has just opened slides into its place (moveViews200).
  for(const a of host.getAnimations())a.finished.then(()=>{if(specDocPane200===p)resize()},()=>{})
 }else{
  box.classList.add('spDocInline200');host.append(box)
 }
 const status=box.querySelector('[role=status]'),img=box.querySelector('img'),foot=box.querySelector('footer')
 const current=()=>specDocPane200===p&&snapshot.project===view.project
 status.textContent='Готовлю предпросмотр…'
 try{
  const res=await (doc.ask?doc.ask():request('/specDocuments200',{action:'preview',key:doc.key}))
  if(!current())return
  if(res.note)box.querySelector('header small').textContent=res.note
  if(res.blocks)return docText200(img.parentElement,res)
  if(doc.edit&&!res.thumbnail)noticeInline200(p,doc,res)
  if(res.draft)res.pages=res.count
  if(!res.pages){status.textContent='Не удалось прочитать листы';return}
  let page=0,turn=0
  const paint=async()=>{
   const id=++turn
   foot.querySelector('span').textContent=(page+1)+' / '+res.pages
   try{
    const src=res.draft?'data:image/png;base64,'+(page===res.page?res:await doc.ask(page)).image:await loadThumb('/preview/'+view.project+'/spdoc-'+(res.doc||doc.key)+'?page='+page+
     (res.thumbnail?'&thumb=1':'')+'&v='+encodeURIComponent(res.version||''))
    if(!current()||turn!==id)return
    img.hidden=!src
    if(src)img.src=src
    status.textContent=src?(res.thumbnail?res.state==='off'?'КОМПАС закрыт, показана миниатюра из файла':res.state==='dirty'?'В КОМПАСе есть несохранённые правки, показана миниатюра':'Встроенная миниатюра':''):'Предпросмотр недоступен'
   }catch{if(current()&&turn===id)status.textContent='Предпросмотр недоступен'}
  }
  const step=delta=>{page=(page+delta+res.pages)%res.pages;paint()}
  foot.hidden=res.pages<2
  foot.firstElementChild.onclick=()=>step(-1)
  foot.lastElementChild.onclick=()=>step(1)
  const paper=img.parentElement
  paper.classList.toggle('docPages200',res.pages>1)
  const zoom=docZoom200(paper,img)
  paper.onclick=e=>{if(res.pages>1)step(e.shiftKey?-1:1);else zoom(zoom()>1?0:2,e)}
  paint()
 }catch(error){if(current())status.textContent=error.message}
}
function specDocActions200(event,ref,mode,extra=[]){
 if(mode==='preview'){
  if(docSb200(ref))return
  // A second click on the same row closes its preview.
  if(specDocPane200?.sign===ref.sign&&specDocPane200.project===snapshot.project)return backSpecDoc200()
 }
 const view=snapshot,id=++specDocTask200
 const e={target:event.target,clientX:event.clientX,clientY:event.clientY,preventDefault(){}}
 const active=()=>specDocTask200===id&&snapshot===view&&ref.el.isConnected
 const title=plain150(ref.row.name||ref.row.mark)||'Документация'
 const open=doc=>request('/specDocuments200',{action:'open',key:doc.key}).catch(error=>noteStatus(error.message))
 const reveal=doc=>(doc.inProject?revealFile111(doc.path):request('/specDocuments200',{action:'reveal',key:doc.key})).catch(error=>noteStatus(error.message))
 const show=doc=>specDocPreview200(doc,ref,view)
 const choose=(files,action,label)=>openMenu(e,label,[...files].sort((a,b)=>byArchive200(a.path,b.path)).map(doc=>fileItem200(doc.path,()=>action(doc))))
 const task=ref.spw?request('/specDocuments200',{spw:ref.spw,mark:plain150(ref.row.mark),name:plain150(ref.row.name)}):
  Promise.resolve({files:[],missing:[],why:'new'})
 task.then(res=>{
  if(!active())return
  const {files}=res,status=specDocStatus200(res),source=files[0]&&!files[0].attached?'Найден по имени, не подключён':''
  if(ref.el.matches('[data-sprow150]'))ref.el.title=[source,status].filter(Boolean).join(' · ')
  if(mode!=='menu'){
   const verb=mode==='open'?open:show,one=specDocOne200(files,mode)
   if(one.length===1){if(status)noteStatus(status);verb(one[0]);return}
   if(one.length>1){choose(one,verb,source||title);return}
   if(mode==='preview')closeSpecDoc200()
   noteStatus(status)
   return
  }
  const item=(name,action,candidates)=>{
   if(!candidates.length)return [name,()=>{},true]
   return [name+(candidates.length>1?'…':''),()=>candidates.length===1?action(candidates[0]):choose(candidates,action,name)]
  }
  openMenu(e,title,[
   ...[source,status].filter(Boolean).map(t=>[t,()=>{},true]),
   ...(ref.spw?[...specDocEditMenu200(e,ref,res.edit||{links:[]},view,res.edit&&res.why!=='dirty'?'':res.why,res.version),null]:[]),
   item('Открыть CDW',open,files.filter(f=>f.ext==='CDW')),
   item('Открыть PDF',open,files.filter(f=>f.ext==='PDF')),
   ...(files.some(f=>f.ext==='SPW')?[item('Открыть SPW',open,files.filter(f=>f.ext==='SPW'))]:[]),
   item('Показать в папке проекта',reveal,files),
   item('Копировать путь',f=>copyPaths90([f.path]),files),
   ...(extra.length?[null,...extra]:[])
  ])
 }).catch(error=>{if(active())noteStatus(error.message)})
}

// The file for the row: those that fit its designation first, then every drawing and specification of the project.
function specDocPick200(verb,title,files,go,disk){
 const near=files.filter(f=>f.near)
 let pick=near.length===1?near[0].key:''
 modal(verb==='replace'?'Новая ссылка':'Подключить файл','<p><b>'+esc(title)+'</b></p><input type="search" class="edit" id="docFind200" placeholder="Найти файл в папке проекта" aria-label="Найти файл в папке проекта"><div class="linkFiles200" id="docFiles200" role="radiogroup" aria-label="Какой файл подключить"></div><p><button type="button" id="docDisk200">Выбрать на диске…</button></p>',()=>{
  if(!pick){$('error').textContent='Выберите файл';return false}
  setTimeout(()=>go(pick),0)
 },'Дальше')
 const paint=()=>{
  const q=$('docFind200').value.trim().toLowerCase(),list=files.filter(f=>!q||f.name.toLowerCase().includes(q))
  $('docFiles200').innerHTML=list.slice(0,60).map(f=>'<label title="'+esc(f.path)+'"><input type="radio" name="docFile200" value="'+esc(f.key)+'"'+(f.key===pick?' checked':'')+'><span>'+esc(f.name)+'<small>'+esc(f.near?'подходит по обозначению':f.folder||'')+'</small></span></label>').join('')+
   (list.length>60?'<p class="muted">Ещё '+(list.length-60)+'. Уточните поиск.</p>':list.length?'':'<p class="muted">Ничего не найдено.</p>')
 }
 $('docFind200').oninput=paint
 $('docFind200').onkeydown=e=>{if(e.key==='Enter')e.preventDefault()}
 $('docFiles200').onchange=e=>{pick=e.target.value;$('error').textContent=''}
 $('docDisk200').onclick=()=>{$('dlg').close();disk()}
 paint()
}
function specDocEditMenu200(e,ref,edit,view,why='',version=edit.version){
 const spw=ref.spw,mark=plain150(ref.row.mark),base={spw,mark,name:plain150(ref.row.name),row:edit.row,version},links=edit.links||[]
 const stillHere=()=>snapshot.project===view.project
 const send=(action,extra)=>request('/specDocuments200',{...base,action,...extra})
 const failed=error=>modal('Связь не изменена','<p class="bad">'+esc(error.message)+'</p>')
 const confirm=async(verb,old='',key='')=>{
  if(!stillHere())return
  try{
   const p=await send('plan',{verb,old,key})
   if(!stillHere())return
   const title={add:'Подключить файл',replace:'Заменить ссылку',remove:'Отключить файл'}[verb]
   modal(title,'<p><b>'+esc(p.row)+'</b></p>'+
    '<table class="stampDiff200"><tr><th>Было</th><th>Станет</th></tr><tr><td>'+esc(p.before||'—')+
    '</td><td>'+esc(p.after||'—')+'</td></tr></table>'+
    (p.differs?'<p class="warn">Имя файла не совпадает с обозначением строки.</p>':'')+
    (p.outside?'<p class="warn">Файл находится вне папки проекта.</p>':'')+
    '<p class="muted">Перед записью будет создана резервная копия. Отмена доступна в «Истории».</p>',()=>{
    if(!stillHere())return
    send('apply',{token:p.token}).then(result=>{
     if(!stillHere())return
     redraw()
     noteStatus(title+' · записано. Резервная копия: '+result.backup+(result.note?' · '+result.note:''))
    }).catch(failed)
   },'Записать')
  }catch(error){failed(error)}
 }
 const chooseFile=async(verb,old='')=>{
  try{
   const answer=await send('options')
   if(!stillHere())return
   const existing=new Set(links.map(p=>p.toLocaleLowerCase('ru')))
   specDocPick200(verb,plain150([ref.row.mark,ref.row.name].filter(Boolean).join(' · ')),answer.files.filter(f=>!existing.has(f.path.toLocaleLowerCase('ru'))),
    key=>confirm(verb,old,key),()=>send('pick').then(r=>r.file&&confirm(verb,old,r.file.key)).catch(failed))
  }catch(error){failed(error)}
 }
 const existing=(label,action)=>[label,()=>{
  if(links.length===1)action(links[0])
  else openMenu(e,label,links.map(path=>fileItem200(path,()=>action(path))))
 },!links.length]
 // The sheets of this specification are drawn anew after a write.
 const redraw=()=>{
  closeSpecDoc200()
  for(const id of [...prints200.keys()])if(id.startsWith((session150?.key||'|')+'|')&&session150?.assembly.spw?.[0]===spw)prints200.delete(id)
  for(const [id,entry] of zones200.specs||[])if(entry.spw===spw)zones200.specs.delete(id)
  if(session150?.assembly.spw?.[0]===spw)print200(session150).catch(error=>noteStatus(error.message))
 }
 // The command is always in the menu: when the links cannot be written, it says why and tries again.
 const again=async()=>{
  const res=await request('/specDocuments200',{spw,mark,name:plain150(ref.row.name)})
  if(!stillHere())return
  const now=res.edit&&res.why!=='dirty'?'':res.why
  specDocEditMenu200(e,ref,res.edit||{links:[]},view,now,res.version)[0][1]()
 }
 const convert=()=>modal('Строка без подключений','<p><b>'+esc(plain150([ref.row.mark,ref.row.name].filter(Boolean).join(' · ')))+'</b></p><p>'+esc(specDocWhy200.aux)+'</p><p class="muted">Перед записью будет создана резервная копия. Отмена доступна в «Истории».</p>',()=>{
  setTimeout(()=>task('Превращаю строку в объект спецификации…',async()=>{
   try{
    const p=await send('plan',{verb:'object'})
    const result=await send('apply',{token:p.token})
    if(!stillHere())return
    redraw()
    noteStatus('Строка превращена · резервная копия: '+result.backup+(result.note?' · '+result.note:''))
    await again()
   }catch(error){modal('Строка не изменена','<p class="bad">'+esc(error.message)+'</p>')}
  }),0)
 },'Превратить и подключить файл…')
 const blocked=()=>why==='aux'?convert():modal('Подключить файл','<p>'+esc(specDocWhy200[why]||'Связи этой строки не прочитаны.')+'</p>',why==='new'||why==='many'?null:()=>{setTimeout(async()=>{
  try{await again()}catch(error){failed(error)}
 },0)},'Проверить ещё раз')
 if(why)return [['Подключить файл…',blocked]]
 return [
  ['Подключить файл…',()=>chooseFile('add')],
  existing('Заменить ссылку…',old=>chooseFile('replace',old)),
  existing('Отключить файл…',old=>confirm('remove',old))
 ]
}
