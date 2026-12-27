 $('dwColumns').onclick=()=>dwChoose(commit)
 function toggle71(i){
  const key=savedKey(rows[i])
  if(compact71.has(key))compact71.delete(key);else compact71.add(key)
  updateLine(rows[i],i);refresh()
 }
 $('dwBody').fold107=toggle71
 function drawingCheckActions133(i,key,label,after){
  const scope=key==='ra'&&checked.has(i)?[...checked]:[i]
  const documents=[...new Map(scope.filter(n=>rows[n]).map(n=>[rows[n].key,rows[n]])).values()]
  const disabled=documents.filter(row=>drawingCheckOff133(row,key))
  const enabled=documents.filter(row=>!drawingCheckOff133(row,key))
  const action=(off,targets)=>[
   (off?'Отключить проверку · ':'Вернуть проверку · ')+label+(documents.length>1?' · '+targets.length+' из '+documents.length:''),
   ()=>{
    setDrawingChecks133(targets,key,off)
    if(key==='file')build();else redraw()
    const message=(off?'Проверка отключена · ':'Проверка возвращена · ')+label+
     (documents.length>1?' · изменено '+targets.length+' из '+documents.length:' · '+documents[0].file)
    status.textContent=message
    after?.(message)
   },off&&off130('dw:'+key)
  ]
  return [...(enabled.length?[action(true,enabled)]:[]),...(disabled.length?[action(false,disabled)]:[])]
 }
 dwGrid.oncontextmenu=e=>{
  const paper=e.target.closest('tr.paperRow200')
  if(paper)return menuPaper200(e,paper)
  let tr=e.target.closest('tr[data-copy]'),td=e.target.closest('td')
  if(tr&&td?.cellIndex===0){
 e.preventDefault();let k=rows[+tr.dataset.copy].key,map=look.check42??={}
 const keys=checked.size?[...checked].map(i=>rows[i].key):[k]
 function fill(c){for(const key of keys){if(c)map[key]=c;else delete map[key]}savePrefs();paintChecks()}
 modal('Цвет ячеек с галочками · '+keys.length,'<input type="color" id="color42" value="'+(map[k]||'#e3b448')+'"> <button type="button" id="clearColor42">Снять цвет</button>',()=>fill($('color42').value))
 $('clearColor42').onclick=()=>{fill();$('dlg').close()};return}
 const column=td&&drawKeys[td.cellIndex-1]
 if(tr&&column==='ra'){
  const i=+tr.dataset.copy
  openMenu(e,'Шероховатость',[
   ['Изменить шероховатость…',()=>editRa35(i)],
   ...drawingCheckActions133(i,'ra','шероховатость')
  ])
  return
 }
  if(tr){
   e.preventDefault()
   const i=+tr.dataset.copy
   const invoke=id=>{if(!checked.has(i)){checked.clear();checked.add(i);refresh()};$(id).onclick()}
   if(e.target.closest('[data-open]')&&fileMenu200(e,[rows[i].key],tr))return
   const problem=e.target.closest('[data-problems87],.dwProblem')
   if(problem&&(problem.hasAttribute('data-problems87')||problem.textContent.trim())){
    openMenu(e,'Замечания к чертежу',[
     ['Открыть замечания…',()=>problems87(i)],null,
     ...drawingCheckActions133(i,'ra','шероховатость')
    ])
    return
   }
   const actions=Object.hasOwn(drawFields,column)?drawingCheckActions133(i,column,drawFields[column]):
    column==='file'?drawingCheckActions133(i,'file','имя файла'):[]
   const owner200=data.find(r=>r.docs?.includes(rows[i].key))
   openMenu(e,'Чертёж',[
    ...(owner200?[...fixMenu200(owner200),null]:[]),
    ...(actions.length?[...actions,null]:[]),
    ['Перейти к модели',()=>locate70(tr)],
    ...graphAct200(owner200,rows[i].key),
    ['Создать извещение…',()=>izvCreate200([owner200]),!local||!owner200],
    ['Прочитать ссылки чертежа…',()=>task('Читаю связи чертежа…',async()=>{
     const result=await request('/cdw',{inspectLinks:rows[i].key})
     const list=paths=>paths.length?'<ul>'+paths.map(path=>'<li style="overflow-wrap:anywhere">'+esc(path)+'</li>').join('')+'</ul>':'<p>Связей не найдено</p>'
     modal('Связи · '+rows[i].file,'<h4>Модели</h4>'+list(result.models)+'<h4>Спецификации</h4>'+list(result.specs)+(result.unread.length?'<p>Не удалось прочитать · '+esc(result.unread.join(', '))+'</p>':'')+'<p class="muted">Проверены прямые ссылки чертежа и ссылки из локальных спецификаций проекта.</p>')
    })],
    [compact71.has(savedKey(rows[i]))?'Развернуть строку':'Свернуть строку',()=>toggle71(i)],
    null,
    ['Штамп и ТТ…',()=>invoke('dwStamp130')],
    ['Добавить пункт ТТ…',()=>invoke('dwTTBatch')],
    ['Перв. примен.…',()=>invoke('dwBatch')],
    ['Код проекта…',()=>{if(!checked.has(i)){checked.clear();checked.add(i);refresh()};codeBatch200()}],
    ['Заменить текст…',()=>{if(!checked.has(i)){checked.clear();checked.add(i);refresh()};replaceDrawingText()}],
    null,
    ['Переименовать чертёж…',()=>rename70(rows[i],'manual'),!!(rows[i].lock||rows[i].error)],
    ['Дать чертежу имя модели…',()=>rename70(rows[i],'fromModel'),!!rows[i].lock||!rows[i].links?.length],
    ['Дать модели имя чертежа…',()=>rename70(rows[i],'toModel'),!!rows[i].lock||!rows[i].links?.length],
    null,
    ['Копировать путь чертежа',()=>copyPaths90([snapshot.files[rows[i].key]])],
    ['Копировать путь модели',()=>copyPaths90([rows[i].previewModel?.filename||rows[i].links[0]]),!rows[i].previewModel?.filename&&!rows[i].links?.length],
    null,
    ['Заливка…',()=>invoke('dwFill33')]
   ],'drawing',{r:owner200,key:rows[i].key})
   return
  }
  if(e.target.closest('textarea,input,button:not(#dwHead button),a,summary,[contenteditable=true]'))return
  if(e.target.closest('#dwHead')||e.target.matches('td,.dwGrid,table,tbody,#dwNone *, .dwProblem:empty, .dwChange:empty')){
   e.preventDefault();dwChoose(commit)
  }
 }
 $('dwHead').onkeydown=e=>{
  if(e.target.dataset.sort&&['Enter',' '].includes(e.key)){e.preventDefault();changeSort(e.target.dataset.sort)}
 }
 $('dwHead').onclick=e=>{
  if(e.target.closest('[data-file-sort]')){changeSort('file');return}
  if(e.target.closest('[data-code69]')){
   look.drawDecimal69=look.drawFull70?false:!look.drawDecimal69;look.drawFull70=false
   savePrefs();build();return
  }
  const mode=e.target.closest('[data-mode80]')
  if(mode){const next=pickMode80(mode);if(next)mode.closest('th').dataset.col==='file'?fileMode70(next):setOwnerMode(next);return}
  if(!e.target.closest('button,input,.dwGrip')){
   let key=e.target.closest('th')?.querySelector('[data-sort]')?.dataset.sort
   if(key){changeSort(key);return}
  }
  let k=e.target.closest('button')?.dataset.filter
  let openFilter=key=>dwFilter(key,placements.map(p=>valueAt(p,key)),filters,()=>{pinned77.clear();folded.clear();refresh()},commit,openFilter)
  if(k)openFilter(k==='file'&&filters.mark&&!filters.file?'mark':k)
 }
 let dragKey
 $('dwHead').ondragstart=e=>{
  dragKey=e.target.closest('th')?.dataset.col
  if(!dragKey){e.preventDefault();return}
  e.dataTransfer.effectAllowed='move'
  e.dataTransfer.setData('text/plain',dragKey)
 }
 const clearDrop=()=>$('dwHead').querySelector('.drop69')?.classList.remove('drop69')
 $('dwHead').ondragover=e=>{
  if(!dragKey)return
  e.preventDefault();e.dataTransfer.dropEffect='move'
  clearDrop();e.target.closest('th[data-col]')?.classList.add('drop69')
  const bounds=dwGrid.getBoundingClientRect()
  if(e.clientX<bounds.left+48)dwGrid.scrollLeft-=22
  if(e.clientX>bounds.right-48)dwGrid.scrollLeft+=22
 }
 $('dwHead').ondragend=()=>{clearDrop();dragKey=null}
 $('dwHead').ondrop=e=>{
  clearDrop()
  let k=e.target.closest('th')?.dataset.col
  if(!dragKey||!k){dragKey=null;return}
  e.preventDefault()
  let next=drawKeys.filter(x=>x!==dragKey)
  next.splice(drawKeys.indexOf(k),0,dragKey);dragKey=null;commit(next)
 }
 $('dwGrouping').onclick=()=>{
  $('dwGrouping').value=grouped?'list':'group'
  $('dwGrouping').onchange()
 }
 $('dwGrouping').onchange=()=>{
  grouped=look.dwGrouped=$('dwGrouping').value==='group'
  if(grouped)sort={key:'',dir:1}
  delete filters.path;delete filters.parent;savePrefs();build()
 }
 $('dwClear').onclick=()=>{find200.chips.dw.clear();pinned77.clear();chosen.clear();drawOwnerButton();filters={};$('dwQuery').value='';$('dwEditedOnly').checked=$('dwOnly').checked=false;folded.clear();build()}
