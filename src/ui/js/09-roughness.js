 // A click on the roughness opens the buttons; with marked rows the choice goes to all of them.
 function quickRa94(index){
  const ids=(checked.has(index)?[...checked]:[index]).filter(i=>!rows[i].error&&!rows[i].lock&&rows[i].draft.ra)
  if(!ids.length)return editRa35(index)
  const base=rows[ids.includes(index)?index:ids[0]],detail=rough33(base).detail
  modal('Общая шероховатость','<div id="problems87"><p class="muted">'+(ids.length>1?'Чертежей · '+ids.length+' · изменится только то, что вы нажмёте':esc(base.file))+(detail&&ids.length===1?'<br>'+esc(detail):'')+'</p>'+roughBlock93()+'</div>',()=>{
   const values=ids.map(i=>[i,pick.value(rows[i])])
   if(values[0][1]===null){$('error').textContent='Укажите положительное число';return false}
   const edits=values.filter(([i,v])=>v!==rows[i].draft.ra)
   if(!edits.length)return
   drawUndo.push(edits.map(([i])=>[i,'ra',rows[i].draft.ra]))
   for(const [i,v] of edits){rows[i].draft.ra=v;updateLine(rows[i],i)}
   refresh()
   status.textContent='Шероховатость · изменено '+edits.length+' · нажмите «Применить и обновить»'
  },'Внести в таблицу')
  const pick=bindRough93($('rough93'),base)
 }
 function editRa35(index){
  let ids=index!=null&&!checked.has(index)?[index]:[...checked]
  ids=ids.filter(i=>!rows[i].error&&!rows[i].lock&&rows[i].draft.ra)
  if(!ids.length){modal('Шероховатость','<p>Нет доступных чертежей. Проверьте блокировки или перечитайте чертежи.</p>');return}
  let missed=ids.filter(i=>rough33(rows[i]).missing)
  let choices={Ra:['0,025','0,05','0,1','0,2','0,4','0,8','1,6','3,2','6,3','12,5','25','50','100'],Rz:['0,1','0,2','0,4','0,8','1,6','3,2','6,3','10','12,5','20','25','40','50','80','100','160','320']}
  let ranges='<select id="roughPreset38" aria-label="Стандартное значение"><option value="">Стандартное значение</option>'+Object.entries(choices).map(([k,arr])=>'<optgroup label="'+k+'">'+arr.map(v=>'<option>'+k+' '+v+'</option>').join('')+'</optgroup>').join('')+'</select>'
  let initial=ids.length===1?currentRa35(rows[ids[0]]):null
  let summary=ids.length===1?esc(rows[ids[0]].file)+' · '+esc(rough33(rows[ids[0]]).text):'Чертежей · '+ids.length
  modal('Общая шероховатость','<section id="re35"><p>'+summary+'</p>'+
   (missed.length?'<div class="tools33"><span class="err">Нет знака в скобках · '+missed.length+'</span><button id="onlySign35" type="button">Добавить где отсутствует</button></div>':'')+
   '<div class="tools33"><select id="measure35"><option value="">Не менять значение</option><option>Ra</option><option>Rz</option></select><input id="number35" inputmode="decimal" placeholder="Своё значение">'+ranges+'</div>'+
   '<div class="tools33"><label>Тип знака <select id="type35"><option value="">Не менять</option><option value="0">Без указания обработки</option><option value="1">С удалением материала</option><option value="2">Без удаления материала</option></select></label>'+
   '<input type="hidden" id="extra35"><button type="button" class="roughSwitch38" id="extraSwitch38" role="switch" aria-label="Знак шероховатости в скобках">'+roughSymbol38+' <span></span></button></div>'+
   '<p id="proposed35"></p><p class="muted">Изменится общее обозначение. Местные знаки на поверхностях останутся прежними. Для записи нажмите «Применить и обновить».</p></section>',()=>{
    let edits=plan()
    if(!edits?.length)return false
    drawUndo.push(edits.map(([i])=>[i,'ra',rows[i].draft.ra]))
    for(let [i,v] of edits){rows[i].draft.ra=v;updateLine(rows[i],i)}
    status.textContent='Шероховатость · изменено '+edits.length+' · Ctrl+Z для отмены'
    refresh()
   },'Внести в таблицу')
  let unit=$('measure35'),num=$('number35'),kind=$('type35'),extra=$('extra35'),signOnly=false
  function updateSign38(){
   const current=extra.value?extra.value==='add':initial?.extra
   const button=$('extraSwitch38')
   button.setAttribute('aria-pressed',String(current===true))
   button.setAttribute('aria-checked',current===undefined?'mixed':String(current))
   button.lastElementChild.textContent=current===undefined?'Не менять':current?'Вкл':'Выкл'
  }
  $('extraSwitch38').onclick=()=>{
   signOnly=false
   extra.value=$('extraSwitch38').getAttribute('aria-pressed')==='true'?'skip':'add'
   plan()
  }
  $('roughPreset38').onchange=e=>{
   if(!e.target.value)return
   signOnly=false;[unit.value,num.value]=e.target.value.split(' ');plan()
  }
  function plan(){
   updateSign38()
   let val=num.value.trim().replace('.',','),edits=[],skipped=0
   let bad=unit.value&&(!/^\d{1,4}(,\d{1,5})?$/.test(val)||Number(val.replace(',','.'))<=0)
   for(let i of ids){
    let a=currentRa35(rows[i])
    if(signOnly&&!rough33(rows[i]).missing)continue
    if(!a.created&&!unit.value){skipped++;continue}
    let updated=JSON.stringify([unit.value?unit.value+' '+val:a.text,kind.value===''?a.sign:+kind.value,extra.value?extra.value==='add':a.extra,true])
    if(updated!==rows[i].draft.ra)edits.push([i,updated])
   }
   $('proposed35').textContent=(bad?'Укажите положительное значение.':'К изменению · '+edits.length+(unit.value?' · '+unit.value+' '+val:''))+(skipped?' · Сначала выберите Ra или Rz для создания общего знака · '+skipped:'')
   $('ok').disabled=!!bad||!edits.length
   return bad?null:edits
  }
  $('re35').oninput=e=>{
   signOnly=false
   if(e.target===num&&num.value&&!unit.value)unit.value=initial?.text?.startsWith('Rz')?'Rz':'Ra'
   if(e.target===unit&&!unit.value)num.value=''
   plan()
  }
  $('re35').onclick=e=>{
   if(e.target.id==='onlySign35'){signOnly=true;unit.value=num.value=kind.value='';extra.value='add';plan()}
  }
  plan()
 }



