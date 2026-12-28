 $('dwTTBatch').onclick=()=>{
  let ids=[...eligibleDrawings()].filter(i=>checked.has(i)&&!rows[i].lock)
  if(!ids.length)return
  let clean=v=>v.replace(/\s+/gu,' ').trim().replace(/^\d+[.)]\s+/u,'').trim()
  let key=v=>clean(v).normalize('NFC').toLowerCase().replace(/\s*\.$/u,'')
  function existing(r){
   let lines=r.draft.tt.split(/\r?\n/),parts=[]
   let old=r.original.tt.split(/\r?\n/)
   lines.forEach((v,i)=>{
    if(i&&r.continued?.includes(i)&&old[i]===v&&old[i-1]===lines[i-1])parts[parts.length-1]+=' '+v
    else parts.push(v)
   })
   return new Set(parts.map(key))
  }
  let points=new Map(ids.map(i=>[i,existing(rows[i])]))
  modal('Добавить пункт ТТ','<p>Выбрано чертежей · '+ids.length+'</p><label>Один пункт без номера. Дробь: {верх / низ}<textarea id="dwTTInput" class="edit" rows="4" placeholder="Введите или вставьте текст пункта"></textarea></label><p class="muted">Пункт добавится в конец ТТ. Переносы строк станут пробелами. При сравнении не учитываются номер пункта, регистр, лишние пробелы и точка в конце.</p><div id="dwTTStats"></div><details id="dwTTDetails"><summary>Уже есть в чертежах</summary><div id="dwTTSkipped"></div></details><p class="muted">Для записи на диск нажмите «Применить и обновить».</p>',()=>{
   let {value,targets,skipped}=preview()
   if(!key(value)||!targets.length)return false
   let undo=[]
   for(let i of targets){
    let before=rows[i].draft.tt
    undo.push([i,'tt',before])
    rows[i].draft.tt=before+(before&&!before.endsWith('\n')?'\n':'')+value
    updateLine(rows[i],i)
   }
   drawUndo.push(undo);checked.clear();refresh()
   status.textContent='Пункт ТТ добавлен · '+undo.length+' · Уже был · '+skipped.length+' · Ctrl+Z для отмены'
   setTimeout(()=>$('dwGrouping').focus({preventScroll:true}),0)
  },'Внести в таблицу')
  function preview(){
   let value=clean(fracRead200($('dwTTInput').value)),token=key(value),targets=[],skipped=[]
   if(token)for(let i of ids)(points.get(i).has(token)?skipped:targets).push(i)
   $('dwTTStats').textContent=token?'Добавить · '+targets.length+'　Уже есть · '+skipped.length:''
   $('dwTTDetails').hidden=!skipped.length
   $('dwTTSkipped').textContent=skipped.map(i=>rows[i].file).join('\n')
   $('ok').disabled=!targets.length
   $('ok').textContent=token&&!targets.length?'Уже есть во всех':'Внести в таблицу · '+targets.length
   return {value,targets,skipped}
  }
  $('dwTTInput').oninput=preview
  preview();$('dwTTInput').focus()
 }


 $('dwBatch').onclick=()=>{
  let ids=[...eligibleDrawings()].filter(i=>checked.has(i)&&!rows[i].lock)
  if(!ids.length)return
  let filled=ids.filter(i=>drawCompare(rows[i].draft.first)).length
  let options=[...new Set([...rows.map(r=>r.draft.first),...data.filter(r=>r.a).map(r=>r.mark)].filter(Boolean))].sort()
  // The assembly each part stands in, by the structure.
  let hosts200=new Map(ids.map(i=>[i,rows[i].model?.uid?firstHosts200(data.find(x=>x.uid===rows[i].model.uid)||rows[i].model):[]]).filter(([,m])=>m.length)),many200=[...hosts200.values()].filter(m=>m.length>1).length
  modal('Перв. примен. · '+ids.length+' черт.', '<p>Выбрано уникальных файлов · '+ids.length+'<br>Уже заполнено · '+filled+'</p><label class="option"><input type="checkbox" id="dwFirstOwn200"'+(hosts200.size?' checked':' disabled')+'> Из структуры, каждому своя сборка · '+hosts200.size+(many200?'<small class="muted">В нескольких сборках · '+many200+', берётся первая</small>':'')+'</label><label>Новое значение<input class="edit" id="dwFirstValue" list="dwFirstValues" autocomplete="off" placeholder="Введите обозначение"></label><datalist id="dwFirstValues">'+options.map(v=>'<option value="'+esc(v)+'" label="'+esc(data.find(x=>x.a&&x.mark===v)?.name||v)+'"></option>').join('')+'</datalist><select id="firstPick34" class="edit"><option value="">Выбрать сборку по наименованию</option>'+options.map(v=>'<option value="'+esc(v)+'">'+esc([v,data.find(x=>x.a&&x.mark===v)?.name].filter(Boolean).join(' · '))+'</option>').join('')+'</select><label class="option"><input type="checkbox" id="dwEmptyOnly"'+(hosts200.size&&filled?' checked':'')+'> Заполнить только пустые</label><p class="muted">Общие чертежи обновятся во всех группах. Для записи на диск нажмите «Применить и обновить».</p>',()=>{
   let value=$('dwFirstValue').value.trim(),undo=[]
   const auto200=$('dwFirstOwn200').checked
   if(!value&&!auto200){$('error').textContent='Введите значение';return false}
   const typed200=value
   for(let i of ids){
    let before=rows[i].draft.first
    value=auto200?hosts200.get(i)?.[0]||typed200:typed200
    if(!value||before===value||($('dwEmptyOnly').checked&&drawCompare(before)))continue
    undo.push([i,'first',before])
    rows[i].draft.first=value;updateLine(rows[i],i)
   }
   if(!undo.length){$('error').textContent='Нет полей для изменения';return false}
   drawUndo.push(undo);checked.clear();refresh()
   status.textContent='Перв. примен. · изменено '+undo.length+' · Ctrl+Z для отмены'
   setTimeout(()=>$('dwGrouping').focus({preventScroll:true}),0)
  },'Внести в таблицу')
  // A value typed by hand is for all of them.
  $('dwFirstValue').oninput=e=>{if(e.target.value.trim())$('dwFirstOwn200').checked=false}
  $('firstPick34').onchange=e=>{if(e.target.value){$('dwFirstValue').value=e.target.value;$('dwFirstOwn200').checked=false}}
 }

 // One code for the drawings with a tick: in a project it is the same nearly everywhere.
 function codeBatch200(){
  const ids=[...eligibleDrawings()].filter(i=>checked.has(i)&&!rows[i].lock&&!rows[i].error)
  if(!ids.length)return
  const known=[...new Set([...zoneCodes200().map(x=>x[0]),...rows.map(r=>(r.draft[drawCode200]||'').trim())])].filter(Boolean)
  modal('Код проекта · '+ids.length+' черт.','<label>Код проекта<input class="edit" id="dwCode200" list="dwCodes200" autocomplete="off" maxlength="250" value="'+esc(known[0]||'')+'"></label><datalist id="dwCodes200">'+known.map(v=>'<option value="'+esc(v)+'"></option>').join('')+'</datalist><label class="option"><input type="checkbox" id="dwCodeEmpty200"> Заполнить только пустые</label><p class="muted">В файлы попадёт после «Применить и обновить».</p>',()=>{
   const value=$('dwCode200').value.trim(),undo=[]
   if(!value){$('error').textContent='Введите код';return false}
   for(const i of ids){
    const before=rows[i].draft[drawCode200]||''
    if(before===value||$('dwCodeEmpty200').checked&&before.trim())continue
    undo.push([i,drawCode200,before]);rows[i].draft[drawCode200]=value;updateLine(rows[i],i)
   }
   if(!undo.length){$('error').textContent='Нет полей для изменения';return false}
   drawUndo.push(undo);checked.clear();refresh()
   status.textContent='Код проекта · изменено '+undo.length+' · Ctrl+Z для отмены'
  },'Внести в таблицу')
  $('dwCode200').select()
 }
