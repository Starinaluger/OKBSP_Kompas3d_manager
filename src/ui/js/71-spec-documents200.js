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
 if(res.unread)return 'Не удалось прочитать подключения СП'
 if(res.missing.length)return 'Файл не найден · '+res.missing.join(' · ')
 return res.files.length?'':'Файл не подключён'
}
function closeSpecDoc200(){
 specDocTask200++
 specDocPane200?.observer?.disconnect()
 specDocPane200?.box.remove()
 specDocPane200=null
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
 const {host,parent}=specDocHost200(ref.el)
 if(!host?.offsetWidth)return noteStatus('Откройте соседнюю половину для просмотра · '+doc.name)
 closeSpecDoc200()
 const box=document.createElement('section')
 box.className='specDocPreview200'
 box.innerHTML='<header><span><b></b><small class="muted"></small></span><button type="button" aria-label="Закрыть просмотр документа">×</button></header>'+
  '<div class="specDocPaper200"><img alt="" hidden><small class="muted" role="status"></small></div>'+
  '<footer hidden><button type="button" aria-label="Предыдущий лист">‹</button><span></span><button type="button" aria-label="Следующий лист">›</button></footer>'
 box.querySelector('b').textContent=doc.name
 box.querySelector('b').title=doc.path
 box.querySelector('header small').textContent=doc.attached?'Подключён к строке':'Найден по имени, не подключён'
 box.querySelector('header button').onclick=closeSpecDoc200
 const p=specDocPane200={box,host,sign:ref.sign,project:view.project}
 if(parent){
  const resize=()=>{
   if(snapshot.project!==p.project||!host.offsetWidth){if(specDocPane200===p)closeSpecDoc200();return}
   const outer=parent.getBoundingClientRect(),r=host.getBoundingClientRect()
   Object.assign(box.style,{left:r.left-outer.left+'px',top:r.top-outer.top+'px',width:r.width+'px',height:r.height+'px'})
  }
  p.observer=new ResizeObserver(resize)
  p.observer.observe(parent);p.observer.observe(host)
  parent.append(box);resize()
 }else{
  box.classList.add('spDocInline200');host.append(box)
 }
 const status=box.querySelector('[role=status]'),img=box.querySelector('img'),foot=box.querySelector('footer')
 const current=()=>specDocPane200===p&&snapshot.project===view.project
 status.textContent='Готовлю предпросмотр…'
 try{
  const res=await request('/specDocuments200',{action:'preview',key:doc.key})
  if(!current())return
  if(!res.pages){status.textContent='Не удалось прочитать листы';return}
  let page=0,turn=0
  const paint=async()=>{
   const id=++turn
   foot.querySelector('span').textContent=(page+1)+' / '+res.pages
   try{
    const src=await loadThumb('/preview/'+view.project+'/spdoc-'+doc.key+'?page='+page+
     (res.thumbnail?'&thumb=1':'')+'&v='+encodeURIComponent(res.version||''))
    if(!current()||turn!==id)return
    img.hidden=!src
    if(src)img.src=src
    status.textContent=src?(res.thumbnail?'Встроенная миниатюра':''):'Предпросмотр недоступен'
   }catch{if(current()&&turn===id)status.textContent='Предпросмотр недоступен'}
  }
  const step=delta=>{page=(page+delta+res.pages)%res.pages;paint()}
  foot.hidden=res.pages<2
  foot.firstElementChild.onclick=()=>step(-1)
  foot.lastElementChild.onclick=()=>step(1)
  const paper=img.parentElement
  paper.classList.toggle('docPages200',res.pages>1)
  paper.onclick=e=>{if(res.pages>1)step(e.shiftKey?-1:1)}
  paint()
 }catch(error){if(current())status.textContent=error.message}
}
function specDocActions200(event,ref,mode,extra=[]){
 const view=snapshot,id=++specDocTask200
 const e={target:event.target,clientX:event.clientX,clientY:event.clientY,preventDefault(){}}
 const active=()=>specDocTask200===id&&snapshot===view&&ref.el.isConnected
 const title=plain150(ref.row.name||ref.row.mark)||'Документация'
 const open=doc=>request('/specDocuments200',{action:'open',key:doc.key}).catch(error=>noteStatus(error.message))
 const reveal=doc=>(doc.inProject?revealFile111(doc.path):request('/specDocuments200',{action:'reveal',key:doc.key})).catch(error=>noteStatus(error.message))
 const show=doc=>specDocPreview200(doc,ref,view)
 const choose=(files,action,label)=>openMenu(e,label,files.map(doc=>[doc.name+' · '+doc.path,()=>action(doc)]))
 const task=ref.spw?request('/specDocuments200',{spw:ref.spw,mark:plain150(ref.row.mark),name:plain150(ref.row.name)}):
  Promise.resolve({files:[],missing:[]})
 task.then(res=>{
  if(!active())return
  const {files}=res,status=specDocStatus200(res),source=files[0]&&!files[0].attached?'Найден по имени, не подключён':''
  if(ref.el.matches('[data-sprow150]'))ref.el.title=[source,status].filter(Boolean).join(' · ')
  if(mode!=='menu'){
   const verb=mode==='open'?open:show
   if(files.length===1){if(status)noteStatus(status);verb(files[0]);return}
   if(files.length>1){choose(files,verb,source||title);return}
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
   item('Открыть CDW',open,files.filter(f=>f.ext==='CDW')),
   item('Открыть PDF',open,files.filter(f=>f.ext==='PDF')),
   ...(files.some(f=>f.ext==='SPW')?[item('Открыть SPW',open,files.filter(f=>f.ext==='SPW'))]:[]),
   item('Показать в папке проекта',reveal,files),
   item('Копировать путь',f=>copyPaths90([f.path]),files),
   ...(res.edit?[null,...specDocEditMenu200(e,ref,res.edit,view)]:[]),
   ...(extra.length?[null,...extra]:[])
  ])
 }).catch(error=>{if(active())noteStatus(error.message)})
}

function specDocEditMenu200(e,ref,edit,view){
 const spw=ref.spw,mark=plain150(ref.row.mark),base={spw,mark,row:edit.row,version:edit.version},links=edit.links||[]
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
     closeSpecDoc200()
     for(const id of [...prints200.keys()])if(id.startsWith((session150?.key||'|')+'|')&&session150?.assembly.spw?.[0]===spw)prints200.delete(id)
     for(const [id,entry] of zones200.specs||[])if(entry.spw===spw)zones200.specs.delete(id)
     if(session150?.assembly.spw?.[0]===spw)print200(session150).catch(error=>noteStatus(error.message))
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
   const picks=answer.files.filter(f=>!existing.has(f.path.toLocaleLowerCase('ru')))
   openMenu(e,verb==='replace'?'Новая ссылка':'Подключить файл',[
    ...picks.map(file=>[file.name+' · '+file.path,()=>confirm(verb,old,file.key)]),
    ['Выбрать на диске…',()=>send('pick').then(r=>r.file&&confirm(verb,old,r.file.key)).catch(failed)]
   ])
  }catch(error){failed(error)}
 }
 const existing=(label,action)=>[label,()=>{
  if(links.length===1)action(links[0])
  else openMenu(e,label,links.map(path=>[path,()=>action(path)]))
 },!links.length]
 return [
  ['Подключить файл…',()=>chooseFile('add')],
  existing('Заменить ссылку…',old=>chooseFile('replace',old)),
  existing('Отключить файл…',old=>confirm('remove',old))
 ]
}
