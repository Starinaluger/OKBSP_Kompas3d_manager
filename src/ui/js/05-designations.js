function designationList121(text){
 const entries=[],rejected=[],used=new Set()
 for(const raw of text.split(/\r?\n/)){
  const line=raw.trim().replace(/\\$/,'').trim()
  if(!line)continue
  const match=line.match(/^([\p{L}\p{N}]+\.\d{6}\.\d{3}(?:-\d{2})?)(?:\s*[-–—]\s*|\s+)(.+)$/u)
  const code=match?.[1].toUpperCase(),name=match?.[2].trim()
  if(!code||!name||used.has(code)){rejected.push(line);continue}
  used.add(code);entries.push({code,name})
 }
 return {entries,rejected}
}

function designationName121(name){
 return String(name||'').normalize('NFKC').toLowerCase().replace(/ё/g,'е')
  .replace(/[–—]/g,'-').replace(/\s+/g,' ').trim()
}

function designationPlan121(rows,entries){
 const key=row=>JSON.stringify([row.file,row.emb||0])
 const models=new Map()
 for(const row of rows){
  if(!inProject83(row)||row.excluded||!/\.(a3d|m3d)$/i.test(row.filename))continue
  if(!models.has(key(row)))models.set(key(row),{row,items:[]})
 }
 for(const row of rows)models.get(key(row))?.items.push(row)
 const groups=[...models.values()]
 const byName=new Map(),counts=new Map(),assigned=new Map(),candidates=new Set()
 groups.forEach(({row},index)=>{
  const name=designationName121(row.name)
  if(!byName.has(name))byName.set(name,[])
  byName.get(name).push(index)
 })
 for(const entry of entries){
  const name=designationName121(entry.name)
  counts.set(name,(counts.get(name)||0)+1)
 }
 entries.forEach((entry,index)=>{
  const name=designationName121(entry.name),matches=byName.get(name)||[]
  for(const id of matches)candidates.add(id)
  if(matches.length===1&&counts.get(name)===1)assigned.set(matches[0],index)
 })
 return {groups,assigned,candidates}
}

function importDesignations121(){
 if(outside||specMode||buy||drawingsOpen||inFolder111())return noteStatus('Децимальные номера назначаются в «Структуре». Щёлкните по ней')
 let groups=[],entries=[],rejected=[],assigned=new Map(),candidates=new Set(),selectedEntry=null,parsed=false
 const project=snapshot.project
 modal('Децимальные номера','<div id="designations121">'+(nativeClient?'<button type="button" id="classOut200" title="Своё окно: можно свернуть и держать поверх КОМПАСа">'+icon('open')+'Классификатор ЕСКД…</button>':'')+'<details id="class71"'+(nativeClient?' hidden':'')+'><summary>Классификатор ЕСКД <small class="muted">Эксперимент</small></summary></details><label>Список номеров<textarea class="edit" id="designationText121" rows="4" placeholder="АШСД.713562.019-Оправа фильтра защитного"></textarea></label>'+
  '<div class="line"><button type="button" id="designationFind121">Найти соответствия</button><input class="edit" id="designationSearch121" type="search" placeholder="Найти деталь или сборку" aria-label="Найти деталь или сборку"><label><input type="checkbox" id="designationAll121"> Все модели</label></div>'+
  '<div id="designationResults121" hidden><p class="muted" id="designationStatus121" role="status"></p><div id="designationPool121" title="Сюда можно вернуть назначенный номер"></div><div class="designationGrid121"><table><thead><tr><th>Деталь или сборка</th><th>Новый децимальный номер</th></tr></thead><tbody id="designationRows121"></tbody></table></div><details id="designationRejected121" hidden><summary>Пропущенные строки</summary><pre></pre></details>'+
  '<p class="muted">Перетащите номер в нужную строку или нажмите на номер, затем на ячейку справа. Для записи в модели используйте «Записать» в структуре.</p></div></div>',()=>{
   if(!parsed||!assigned.size||snapshot.project!==project)return false
   const changes=[...assigned].filter(([id,index])=>groups[id].items.some(row=>row.mark!==entries[index].code))
   if(!changes.length)return false
   saveStep()
   for(const [id,index] of changes)for(const row of groups[id].items)row.mark=entries[index].code
   render()
  },'Присвоить децимальные номера')
 const box=$('designations121'),body=$('designationRows121'),pool=$('designationPool121')
 if(nativeClient)$('classOut200').onclick=openClass200
 else bindClass71(box.querySelector('#class71'),data,project)
 function chip(index,showName=false){
  const {code,name}=entries[index]
  return '<button type="button" draggable="true" class="designationChip121" data-entry="'+index+'" aria-pressed="'+(selectedEntry===index)+'" title="'+esc(name)+'">'+esc(code)+(showName?' <small>'+esc(name)+'</small>':'')+'</button>'
 }
 function refresh(){
  const search=designationName121($('designationSearch121').value),all=$('designationAll121').checked
  const occupied=new Set(assigned.values())
  pool.innerHTML='<span>Не назначено</span> '+(entries.map((_,index)=>occupied.has(index)?'':chip(index,true)).join('')||'—')
  body.innerHTML=groups.map(({row},id)=>{
   const index=assigned.get(id)
   const label=[shortIndex(row)||row.idx||row.filename.split(/[\\/]/).pop(),row.name].filter(Boolean).join(' · ')
   if(search?!designationName121(label).includes(search):!all&&!candidates.has(id)&&index===undefined)return ''
   return '<tr><td><b>'+esc(label)+'</b><small>Сейчас · '+esc(row.mark||'—')+'</small></td><td data-target="'+id+'">'+(index===undefined?
    '<button type="button" class="plain" aria-label="Назначить номер для '+esc(label)+'">—</button>':
    chip(index)+' <button type="button" class="plain" data-unassign="'+id+'" aria-label="Вернуть номер в список">×</button>')+'</td></tr>'
  }).join('')||'<tr><td colspan="2">Нет подходящих моделей. Включите «Все модели» или воспользуйтесь поиском.</td></tr>'
  $('designationStatus121').textContent='Назначено '+assigned.size+' из '+entries.length+(rejected.length?' · Пропущено строк '+rejected.length:'')
  const skipped=$('designationRejected121')
  skipped.hidden=!rejected.length;skipped.querySelector('pre').textContent=rejected.join('\n')
  $('ok').disabled=![...assigned].some(([id,index])=>groups[id].items.some(row=>row.mark!==entries[index].code))
 }
 $('ok').disabled=true
 $('designationText121').oninput=()=>{
  parsed=false;$('ok').disabled=true;$('designationResults121').hidden=true
 }
 $('designationFind121').onclick=()=>{
  ;({entries,rejected}=designationList121($('designationText121').value))
  ;({groups,assigned,candidates}=designationPlan121(data,entries))
  parsed=true;selectedEntry=null
  $('designationResults121').hidden=false;refresh()
 }
 $('designationSearch121').oninput=$('designationAll121').onchange=()=>{if(parsed)refresh()}
 $('designationSearch121').onkeydown=e=>{if(e.key==='Enter')e.preventDefault()}
 $('designationText121').focus()
 function place(index,target){
  if(!Number.isInteger(index)||!entries[index]||target!==null&&!groups[target])return
  const source=[...assigned].find(([,n])=>n===index)?.[0]
  if(source===target)return
  if(source!==undefined)assigned.delete(source)
  if(target!==null){
   const replaced=assigned.get(target)
   if(replaced!==undefined&&source!==undefined)assigned.set(source,replaced)
   assigned.set(target,index)
  }
  selectedEntry=null;refresh()
 }
 box.onclick=e=>{
  const remove=e.target.closest('[data-unassign]')
  if(remove){place(assigned.get(+remove.dataset.unassign),null);return}
  const cell=e.target.closest('[data-target]'),button=e.target.closest('[data-entry]')
  if(cell&&selectedEntry!==null&&(!button||+button.dataset.entry!==selectedEntry)){
   place(selectedEntry,+cell.dataset.target);return
  }
  if(button){const index=+button.dataset.entry;selectedEntry=selectedEntry===index?null:index;refresh()}
 }
 box.ondragstart=e=>{
  const button=e.target.closest('[data-entry]')
  if(button){e.dataTransfer.setData('application/x-okbsp-designation',button.dataset.entry);e.dataTransfer.effectAllowed='move'}
 }
 box.ondragover=e=>{
  if(e.dataTransfer.types.includes('application/x-okbsp-designation')&&e.target.closest('[data-target],#designationPool121')){
   e.preventDefault();e.dataTransfer.dropEffect='move'
  }
 }
 box.ondrop=e=>{
  const target=e.target.closest('[data-target],#designationPool121')
  const value=e.dataTransfer.getData('application/x-okbsp-designation')
  if(target&&/^\d+$/.test(value)){e.preventDefault();place(+value,target===pool?null:+target.dataset.target)}
 }
}
