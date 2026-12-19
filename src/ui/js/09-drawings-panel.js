// session: a tab with unsaved edits. The view comes from drawingViews77, so it outlives every reading.
async function showDrawings(items,session){
 const kept=drawingViews77.get(snapshot.project),view=kept,base77=initial
 const byUid77=new Map(initial.map(r=>[r.uid,r])),ids77=set=>new Set([...set||[]].map(uid=>uid==='-'?-1:byUid77.get(uid)?.id).filter(id=>id!==undefined))
 let pinned77=new Set(kept?.focus?[kept.focus]:[])
 let box=$('drawingPanel'), rows=session?.rows||drawingRows(items),sid=snapshot.project
 if(session){
  let fresh=drawingRows(rows)
  rows.forEach((r,i)=>{r.previewModel=fresh[i].previewModel;r.model=fresh[i].model;r.reason=fresh[i].reason;r.canFill=fresh[i].canFill})
 }
 let controls=()=>[...box.querySelectorAll('textarea')]
 let drawUndo=[]
 box.onkeydown=e=>{
  if(e.ctrlKey&&!e.shiftKey&&e.code==='KeyZ'&&!e.target.matches('input:not([type=checkbox]),textarea')&&drawUndo.length&&!saving){
   e.preventDefault()
   for(let [i,k,v] of drawUndo.pop())rows[i].draft[k]=v
   status.textContent='Перенос отменён';redraw()
  }
 }
 let pending=()=>rows.filter(r=>Object.keys(drawPatch(r)).length)
 let info=$('dwInfo'),status=$('dwStatus')
  let checked=new Set(rows.flatMap((r,i)=>kept?.checked.has(r.key)?[i]:[])),lastLine34=null
 rebuild33=build
 $('dwFill33').onclick=()=>drawFill33(rows,checked,paintChecks)
 function eligibleDrawings(g=null){
  let ids=new Set()
  placements.forEach(({i,g:parent},j)=>{
   if(!lines[j].hidden&&(!g||parent===g||parent?.anc42?.includes(g))&&!rows[i].error&&(!rows[i].lock||rows[i].opened))ids.add(i)
  })
  return ids
 }
 function paintChecks(){
 $('dwBody').item45=i=>rows[i]
 $('dwBody').scope42=all=>[...(all?eligibleDrawings():checked)].map(i=>rows[i].key)
 $('dwBody').refresh42=links=>{for(let r of rows){
 if(links?.[r.key]){r.pdf33=links[r.key];continue}
 let pdf=data.flatMap(x=>x.docs?.includes(r.key)?x.pdf||[]:[]).find(k=>snapshot.files[k]?.split(/[\\/]/).pop().slice(0,-4)===r.file.split(/[\\/]/).pop().slice(0,-4))
 if(pdf)r.pdf33=pdf
 }build();refresh36()}
 lines.forEach((tr,j)=>{let color=look.check42?.[rows[placements[j].i].key];tr.cells[0].style.setProperty('background',color||'','important')})
  let valid=eligibleDrawings()
  for(let i of checked)if(!valid.has(i))checked.delete(i)
  function mark(box,ids){
   let n=[...ids].filter(i=>checked.has(i)).length
   box.disabled=ids.size===0
   box.checked=n>0&&n===ids.size
   box.indeterminate=n>0&&n<ids.size
  }
  mark($('dwAll'),valid)
  groups.forEach(g=>mark(g.el.querySelector('input'),eligibleDrawings(g)))
  lines.forEach((tr,j)=>{
   let on=checked.has(placements[j].i)
   tr.querySelector('input').checked=on
   tr.classList.toggle('dwMarked',on)
   let fill=look.drawingPaint?.[rows[placements[j].i].key]
   tr.classList.toggle('filled33',!!fill)
   tr.style.setProperty('--fill33',fill||'transparent')
  })
  let editable=[...checked].filter(i=>!rows[i].lock).length
  $('dwFill33').disabled=!checked.size
  $('dwCloseDocs').textContent='Закрыть чертежи'+(checked.size?' · '+checked.size:'')
  $('dwBatch').textContent='Перв. примен. · '+editable
  $('dwTTBatch').disabled=$('dwBatch').disabled=!editable
 }
 function toggleDraw(ids,on){
  for(let i of ids)on?checked.add(i):checked.delete(i)
  paintChecks()
 }
 $('dwHead').onchange=e=>{if(e.target.id==='dwAll')toggleDraw(eligibleDrawings(),e.target.checked)}
 $('dwBody').onchange=e=>{
  let t=e.target
  if(t.matches('[data-pick]'))toggleDraw([+t.dataset.pick],t.checked)
  if(t.matches('[data-pickgroup]'))toggleDraw(eligibleDrawings(groups.find(g=>g.id===+t.dataset.pickgroup)),t.checked)
 }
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
  modal('Добавить пункт ТТ','<p>Выбрано чертежей · '+ids.length+'</p><label>Один пункт без номера<textarea id="dwTTInput" class="edit" rows="4" placeholder="Введите или вставьте текст пункта"></textarea></label><p class="muted">Пункт добавится в конец ТТ. Переносы строк станут пробелами. При сравнении не учитываются номер пункта, регистр, лишние пробелы и точка в конце.</p><div id="dwTTStats"></div><details id="dwTTDetails"><summary>Уже есть в чертежах</summary><div id="dwTTSkipped"></div></details><p class="muted">Для записи на диск нажмите «Применить и обновить».</p>',()=>{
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
   let value=clean($('dwTTInput').value),token=key(value),targets=[],skipped=[]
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
  modal('Перв. примен. · '+ids.length+' черт.', '<p>Выбрано уникальных файлов · '+ids.length+'<br>Уже заполнено · '+filled+'</p><label>Новое значение<input class="edit" id="dwFirstValue" list="dwFirstValues" autocomplete="off" placeholder="Введите обозначение"></label><datalist id="dwFirstValues">'+options.map(v=>'<option value="'+esc(v)+'" label="'+esc(data.find(x=>x.a&&x.mark===v)?.name||v)+'"></option>').join('')+'</datalist><select id="firstPick34" class="edit"><option value="">Выбрать сборку по наименованию</option>'+options.map(v=>'<option value="'+esc(v)+'">'+esc([v,data.find(x=>x.a&&x.mark===v)?.name].filter(Boolean).join(' · '))+'</option>').join('')+'</select><label class="option"><input type="checkbox" id="dwEmptyOnly" > Заполнить только пустые</label><p class="muted">Общие чертежи обновятся во всех группах. Для записи на диск нажмите «Применить и обновить».</p>',()=>{
   let value=$('dwFirstValue').value.trim(),undo=[]
   if(!value){$('error').textContent='Введите значение';return false}
   for(let i of ids){
    let before=rows[i].draft.first
    if(before===value||($('dwEmptyOnly').checked&&drawCompare(before)))continue
    undo.push([i,'first',before])
    rows[i].draft.first=value;updateLine(rows[i],i)
   }
   if(!undo.length){$('error').textContent='Нет полей для изменения';return false}
   drawUndo.push(undo);checked.clear();refresh()
   status.textContent='Перв. примен. · изменено '+undo.length+' · Ctrl+Z для отмены'
   setTimeout(()=>$('dwGrouping').focus({preventScroll:true}),0)
  },'Внести в таблицу')
  $('firstPick34').onchange=e=>{if(e.target.value)$('dwFirstValue').value=e.target.value}
 }


 let filters=view?.filters||{}, folded=ids77(view?.folded), grouped=look.dwGrouped!==false
 let structure42=ids77(view?.structure),placements=[],groups=[],lines=[],copies=[],fieldMap=[]
 let paths=new Map()
 function label(x){return [shortIndex(x),x.name].filter(Boolean).join(' · ')}
 function group(parent){
  if(!paths.has(parent)){
   let chain=[]
   for(let p=initial[parent];p;p=p.parent==null?null:initial[p.parent])chain.unshift(label(p))
   paths.set(parent,{id:parent,label:chain.at(-1)||'Без сборки',path:chain.join('  ›  '),ids:new Set()})
  }
  return paths.get(parent)
 }
 let indexByKey=new Map(rows.map((r,i)=>[r.key,i]))
 let owners=rows.map(()=>new Set()),indices=rows.map(()=>new Set())
 for(let x of initial)for(let key of x.docs){
  let i=indexByKey.get(key);if(i===undefined)continue
  let g=group(x.parent??x.id)
  g.ids.add(i);owners[i].add(g)
  if(shortIndex(x))indices[i].add(shortIndex(x))
 }
 rows.forEach((r,i)=>{if(!owners[i].size){let g=group(-1);owners[i].add(g);g.ids.add(i)}})
 const assemblies=new Map(),savedKey=r=>JSON.stringify([sid,r.key])
 // A drawing opens squeezed. What was opened by hand stays open.
 if(look.dwOpen111!==true)for(const r of rows)if(!seen111.has(savedKey(r)))compact71.add(savedKey(r))
 for(const r of rows)seen111.add(savedKey(r))
 function identity(x){return x?.file||'node-'+(x?.id??-1)}
 function assembly(x){
  let key=identity(x)
  if(!assemblies.has(key))assemblies.set(key,{key,x,direct:new Set(),branch:new Set()})
  return assemblies.get(key)
 }
 function numbers(idx,mark){
  return '<span class="dwNums"><span class="dwNum" title="Внутренний индекс">'+esc(idx||'—')+'</span><span class="dwNum dwDecimal" title="Децимальный номер">'+esc(mark||'—')+'</span></span>'
 }
 for(let g of paths.values()){
  g.chain=[]
  for(let p=initial[g.id];p;p=p.parent==null?null:initial[p.parent])g.chain.unshift(p)
  if(!g.chain.length)g.chain.push(null)
  g.chain.forEach((x,n)=>{
   let a=assembly(x)
   for(let i of g.ids){
    a.branch.add(i)
    if(n===g.chain.length-1)a.direct.add(i)
   }
  })
 }
 let choices=[...assemblies.values()].sort((a,b)=>(a.x?.id??-1)-(b.x?.id??-1))
 let chosen=new Set([...ids77(view?.chosen)].map(id=>identity(initial[id]))),nested=!!view?.nested
 $('dwBody').items77=()=>rows.map(({draft,original,owners71,previewModel,model,reason,canFill,pdf33,failed,...item})=>({...item,fields:{...original}}))
 $('dwBody').keepView77=()=>{
  if(initial!==base77||snapshot.project!==sid)return
  const uids=set=>new Set([...set].map(id=>id<0?'-':initial[id]?.uid).filter(Boolean))
  drawingViews77.set(sid,{checked:new Set([...checked].map(i=>rows[i].key)),query:$('dwQuery').value,only:$('dwOnly').checked,editedOnly:$('dwEditedOnly').checked,
   filters,folded:uids(folded),structure:uids(structure42),chosen:new Set(initial.filter(x=>chosen.has(identity(x))).map(x=>x.uid)),nested,sort,
   top:dwGrid.scrollTop,left:dwGrid.scrollLeft,stamp:snapshot.stamp,items:$('dwBody').items77()})
 }
 function relevant(g){
  return !chosen.size||(nested?g.chain:[g.chain.at(-1)]).some(p=>chosen.has(identity(p)))
 }
 let modeOwner=['name','idx','mark'].includes(look.dwOwnerMode)?look.dwOwnerMode:'name'
 function ownerText(x){return (modeOwner==='idx'?shortIndex(x):x?.[modeOwner])||x?.name||'Без сборки'}
 function setOwnerMode(mode){
  look.dwOwnerMode=modeOwner=mode
  delete filters.parent
  savePrefs();ownerList();tallyOwners();build()
 }
 $('dwModeBar').onclick=e=>{let m=e.target.dataset.mode;if(m)setOwnerMode(m)}
 function drawOwnerButton(){
  let selected=choices.filter(a=>chosen.has(a.key))
  let button=$('dwOwners')
  button.classList.toggle('active',!!selected.length)
  button.textContent=(selected.length===1?ownerText(selected[0].x):'Вхождение'+(selected.length?' · '+selected.length:''))+' ▾'
  button.title=(selected.length?selected.map(a=>a.x?.name||'Без сборки').join(', '):'Выберите сборки')+' · Колёсико листает сборки'
 }
 let pop=$('dwOwnerMenu'),search=$('dwOwnerSearch')
 function tallyOwners(){
  let ids=new Set()
  choices.forEach((a,i)=>{
   let li=$('dwOpt'+i),set=nested?a.branch:a.direct
   li.hidden=!set.size||!drawCompare([a.x?.name,shortIndex(a.x),a.x?.mark].join(' ')).includes(drawCompare(search.value))
   li.querySelector('input').checked=chosen.has(a.key)
   li.querySelector('b').textContent=set.size
   if(chosen.has(a.key))for(let id of set)ids.add(id)
  })
  $('dwOwnerCount').textContent='Чертежей · '+(chosen.size?ids.size:rows.length)
  drawOwnerButton()
 }
 function applyOwners(){
  pinned77.clear();folded.clear();delete filters.parent;delete filters.path
  tallyOwners();build();dwGrid.scrollTop=0
 }
 function activeGroups(){
  let all=[...paths.values()].sort((a,b)=>a.id-b.id)
  if(!chosen.size){
   let map=new Map(all.map(g=>[g.id,g]))
   for(let g of all)for(let [n,x] of g.chain.entries())if(x&&!map.has(x.id))map.set(x.id,{id:x.id,chain:g.chain.slice(0,n+1),path:g.chain.slice(0,n+1).map(label).join(' › '),ids:new Set()})
   return [...map.values()].sort((a,b)=>a.id-b.id)
  }
  let byAssembly=new Map()
  for(let g of all){
   if(!relevant(g))continue
   let x=g.chain.at(-1),key=identity(x)
   if(!byAssembly.has(key))byAssembly.set(key,{...g,ids:new Set(),sources:[]})
   let bucket=byAssembly.get(key)
   bucket.sources.push(g)
   for(let id of g.ids)bucket.ids.add(id)
  }
  return [...byAssembly.values()]
 }
 function ownerList(){
  for(let btn of $('dwModeBar').children)btn.setAttribute('aria-pressed',String(btn.dataset.mode===modeOwner))
  $('dwOwnerList').innerHTML=choices.map(({x},i)=>{
   let sub=modeOwner==='name'?[shortIndex(x),x?.mark]:[x?.name,modeOwner==='mark'?shortIndex(x):x?.mark]
   return '<div id="dwOpt'+i+'" class="dwOpt"><input type="checkbox" id="dwOwner'+i+'" data-owner="'+i+'"><div><label for="dwOwner'+i+'">'+esc(ownerText(x))+'</label><div class="dwOwnerSub">'+sub.filter(Boolean).map(v=>'<span class="dwNum">'+esc(v)+'</span>').join(' · ')+'</div></div><b></b></div>'
  }).join('')
 }
 ownerList()
 $('dwOwnerList').onclick=e=>{
  let label=e.target.closest('label')
  if(!label)return
  e.preventDefault()
  let a=choices[$(label.htmlFor).dataset.owner]
  chosen.clear();chosen.add(a.key)
  nested=$('dwNested').checked=false
  if(!a.direct.size)nested=$('dwNested').checked=true
  filters={};$('dwQuery').value='';$('dwEditedOnly').checked=$('dwOnly').checked=false
  applyOwners();pop.hidePopover()
 }
 $('dwOwnerList').onchange=e=>{
  let a=choices[e.target.dataset.owner]
  if(e.target.checked)chosen.add(a.key);else chosen.delete(a.key)
  applyOwners()
 }
 $('dwNested').checked=nested
 $('dwNested').onchange=()=>{
  nested=$('dwNested').checked
  if(!nested)for(let a of choices)if(!a.direct.size)chosen.delete(a.key)
  applyOwners()
 }
 $('dwOwnerReset').onclick=()=>{chosen.clear();search.value='';applyOwners()}
 search.oninput=tallyOwners
 $('dwOwners').onclick=()=>{
  if(pop.matches(':popover-open')){pop.hidePopover();return}
  search.value='';tallyOwners()
  let rect=$('dwOwners').getBoundingClientRect()
  pop.style.top=rect.bottom+5+'px';pop.style.left=Math.max(6,Math.min(rect.left,innerWidth-486))+'px'
  pop.style.maxHeight=Math.max(145,innerHeight-rect.bottom-16)+'px'
  pop.showPopover();search.focus()
 }
 $('dwOwnerDone').onclick=()=>pop.hidePopover()
 $('dwOwners').step111=dir=>{
  const list=[null,...choices.filter(a=>(nested?a.branch:a.direct).size)],at=chosen.size===1?list.findIndex(a=>a&&chosen.has(a.key)):0
  const next=list[(Math.max(0,at)+dir+list.length)%list.length]
  chosen.clear();if(next)chosen.add(next.key)
  applyOwners()
 }
 drawOwnerButton()
 function groupTitle(g){
  if(!chosen.size){
   let x=g.chain.at(-1),d=g.chain.length-1
   return '<div class="dwPath tree42" style="background-size:'+(d*20)+'px 100%;padding-left:'+(d*20+5)+'px" title="'+esc(g.path)+'"><button class="plain" data-group="'+g.id+'"></button>'+icon('tree')+'<span class="dwNum">'+esc(x?shortIndex(x):'')+'</span><strong>'+esc(x?.name||'Без сборки')+'</strong><b class="dwGroupTotal"></b></div>'
  }
  if(g.sources?.length>1){
   let x=g.chain.at(-1)
   return '<div class="dwPath"><button class="plain" data-group="'+g.id+'" title="Свернуть или раскрыть"></button>'+'<span class="dwNum">'+esc(shortIndex(x))+'</span>'+'<button class="plain" data-group="'+g.id+'">'+esc(x?.name||'Без сборки')+'</button><b class="dwGroupTotal"></b><details class="dwRoutes"><summary>Пути вхождения · '+g.sources.length+'</summary>'+g.sources.map(a=>'<div class="dwCopy">'+esc(a.path)+'</div>').join('')+'</details></div>'
  }
  return '<div class="dwPath"><button class="plain" data-group="'+g.id+'" title="Свернуть или раскрыть"></button>'+g.chain.map(x=>'<div class="dwNode">'+'<span class="dwNum">'+esc(shortIndex(x))+'</span>'+'<button class="plain" data-group="'+g.id+'">'+esc(x?.name||'Без сборки')+'</button></div>').join('<span>›</span>')+'<b class="dwGroupTotal"></b></div>'
 }


 function badFields85(r){return r.error?[]:Object.keys(drawFields).filter(k=>drawFlag(r,k))}
 // The number of fields to check is shown as a red badge, so the text can go without it.
 function roughIssue87(r){return r.error||ignored33(r,'ra')?'':rough33(r).tip}
 // Corrected fields stay in the list of problems until the drawing is saved.
 function before95(r){return {...r,draft:r.original}}
 function listed95(r){return r.error?[]:Object.keys(drawFields).filter(k=>drawFlag(r,k)||r.draft[k]!==r.original[k]&&drawFlag(before95(r),k))}
 function listedRough95(r){return roughIssue87(r)||(r.draft.ra!==r.original.ra?roughIssue87(before95(r)):'')}
 function lostLink88(r){return !r.error&&r.reason===lostText88}
 function flags(r,counted=true){
  if(r.error)return r.error
  let n=counted?badFields85(r).length:0
  let why=counted?roughIssue87(r):''
  return [r.failed,r.lock,r.reason,why?'Ra · '+why:'',n?'Проверить полей · '+n:''].filter(Boolean).join(' · ')
 }
 function valueAt({i,g},k){
  let r=rows[i]
  if(k==='sheetFormat')return r.sheetFormat||'—'
  if(k==='ra')return rough33(r).text
  if(k==='pdf')return r.pdf33?pdf33Title(r.pdf33):'—'
  if(k==='stampMass')return r.stampMass||''
  if(k==='preview')return r.previewModel?.name||'—'
  if(k==='file')return r.file
  if(k==='idx')return [...indices[i]].join(' | ')
  if(k==='modified')return r.version?modifiedLabel(r):''
  if(k==='state')return [flags(r),skipped71(r)].filter(Boolean).join(' · ')
  if(k==='parent'||k==='path'){
   let route=g?.sources|| (g?[g]:[...owners[i]])
   return [...new Set(route.filter(x=>x.ids.has(i)&&relevant(x)).map(x=>k==='parent'?ownerText(x.chain.at(-1)):x.path))].join(' | ')
  }
  return r.draft[k]||''
 }
 function passes(p,k,f){
  if(k==='ra'){
   if(excluded71(rows[p.i],'ra')&&['need35','noSign','otherRa'].includes(f.mode))return false
   let a=currentRa35(rows[p.i])
   if(f.mode==='need35')return !!rough33(rows[p.i]).missing
   if(f.mode==='local35')return !!rows[p.i].locals35?.count
   if(f.values&&!f.values.has(valueAt(p,k)))return false
   if(f.mode==='noSign')return a?.created===false
   if(f.mode==='otherRa')return !!rough33(rows[p.i]).diff
   if(f.mode==='mixedRa')return !!a?.extra
   if(f.mode==='singleRa')return a?.created&&!a.extra
  }
  let r=rows[p.i],v=valueAt(p,k),target=drawCompare(drawTarget(r,k))
  if(f.values&&!f.values.has(v))return false
  switch(f.mode){
   case 'empty':return !excluded71(r,k)&&!r.error&&!drawCompare(v)
   case 'filled':return !!drawCompare(v)
   case 'warn':return !!flags(r)
   case 'diff':return !r.error&&drawFlag(r,k)==='Расхождение'
   case 'same':return !excluded71(r,k)&&!!target&&target===drawCompare(v)
   case 'changed':return r.draft[k]!==r.original[k]
   default:return true
  }
 }
 function updateLine(r,i){
  let message=flags(r),dirty=Object.keys(drawPatch(r)).length>0
  let saved=!dirty&&!!r.version&&savedDrawings.get(savedKey(r))===r.version
  for(let field of fieldMap[i]){
   let k=field.dataset.k,flag=drawFlag(r,k)
   if(field.value!==r.draft[k])field.value=r.draft[k]
   field.classList.toggle('warnField',!!flag);field.classList.toggle('dirtyField',propertyChanged(r.draft,r.original,k))
   if(field.nextElementSibling?.matches('.dwSource'))field.nextElementSibling.hidden=!flag&&r.draft[k]===r.original[k]
   const pair=flag==='Расхождение'?pairText80(drawTarget(r,k),r.draft[k]):null,source=field.nextElementSibling
   field.delta77=pair?pair[1]:''
   if(source?.matches('.dwSource')&&drawTarget(r,k)){source.innerHTML='<span>'+(pair?pair[0]:esc(drawTarget(r,k)))+'</span><b>'+(drawCompare(drawTarget(r,k))===drawCompare(r.draft[k])?'✓':'↑')+'</b>'}
   field.title=excluded71(r,k)?'Не проверялось · слой исключён':[r.lock,flag,drawTarget(r,k)?'В модели '+drawTarget(r,k):''].filter(Boolean).join(' · ')
   if(k==='mat'){
    field.title=[r.draft.mat,field.title].filter(Boolean).join(' · ')
   }
  }
  for(let tr of copies[i]){
   tr.classList.toggle('dwEdited',dirty);tr.classList.toggle('dwSaved',saved)
   tr.querySelector('.dwCheck').title=dirty?'Есть несохранённые правки':saved?'Сохранено в этом сеансе':''
   const title69=tr.querySelector('.name69')
   if(title69){
    if(!title69.querySelector('.edit86'))title69.innerHTML=nameLines86(r)
    title69.title=(r.draft.name||r.model?.name||'—')+(drawFlag(r,'name')==='Расхождение'?' · В модели '+drawTarget(r,'name'):'')
    title69.closest('td').classList.toggle('pending69',propertyChanged(r.draft,r.original,'name'))
   }
   let badge=tr.querySelector('.dwChange');if(badge)badge.textContent=dirty?'Изменено':saved?'Сохранено':''
   tr.querySelectorAll('.dwDecimal').forEach(el=>el.textContent=r.draft.mark||'—')
   let roughButton=tr.querySelector('.ra35')
   if(roughButton)roughButton.outerHTML=raCell35(r)
   let mass=tr.querySelector('.dwMass');if(mass)mass.textContent=r.stampMass||'—'
   compactLine71(tr,r,savedKey(r))
   tr.title=skipped71(r)
   tr.dataset.warn=message?'1':'0'
   const bad=badFields85(r),list=bad.map(k=>drawFields[k]+' · '+drawFlag(r,k)+(drawTarget(r,k)?' · В модели '+drawTarget(r,k):'')).join('\n'),rough=roughIssue87(r),lost=lostLink88(r),count=bad.length+Number(!!rough)+Number(lost)
   const mark85=tr.querySelector('.document69>.count85')
   const fixed=!count&&!!(listed95(r).length||listedRough95(r)),shown85=count||'✓'
   if(mark85){mark85.hidden=!count&&!fixed;mark85.textContent=shown85;mark85.title=[fixed?'Исправлено, ещё не записано в чертёж':'',lost?r.reason:'',list,rough?'Шероховатость · '+rough:'','Щелчок — посмотреть и исправить'].filter(Boolean).join('\n')}
   tr.querySelectorAll('.dwProblem').forEach(el=>{
    el.textContent=flags(r,false)
    if((count||fixed)&&!el.closest('.file42'))el.insertAdjacentHTML('afterbegin','<button type="button" class="plain count85" data-problems87>'+shown85+'</button>')
    el.title=[message,skipped71(r),list].filter(Boolean).join('\n')
   })
  }
 }
 let sort=view?.sort||{key:'',dir:1}
 if(['tt','parent','path','sheetFormat'].includes(sort.key))sort={key:'',dir:1}
 const collator=new Intl.Collator('ru',{numeric:true,sensitivity:'base'})
 function sortValue(i,g,k){
  let r=rows[i]
  if(k==='stampMass'){
   let m=drawCompare(r.stampMass).replace(/\s/g,'').match(/^(\d+(?:[.,]\d+)?)(мг|mg|г|g|кг|kg|т|t)?\.?$/u)
   if(!m)return null
   return Number(m[1].replace(',','.'))*({мг:0.001,mg:0.001,г:1,g:1,кг:1000,kg:1000,т:1000000,t:1000000}[m[2]]??1000)
  }
  if(k==='modified')return modifiedTime(r)
  return drawCompare(valueAt({i,g},k))
 }
 function sortedIds(ids,g){
  let list=[...ids]
  if(!sort.key)return list
  let values=new Map(list.map(i=>[i,sortValue(i,g,sort.key)]))
  return list.sort((a,b)=>{
   let x=values.get(a),y=values.get(b),blank=v=>v==null||v===''||v==='—'
   if(blank(x)||blank(y))return Number(blank(x))-Number(blank(y))
   let d=typeof x==='number'?x-y:collator.compare(x,y)
   return d*sort.dir||collator.compare(rows[a].file,rows[b].file)
  })
 }
 function drawHeader(k){
  let active=sort.key===k,canSort=!['preview','tt','parent','path','file'].includes(k),mass=k==='stampMass'
  let title=canSort?'Нажмите для сортировки · Повторно для смены порядка · Третий клик сбрасывает сортировку':''
  if(mass)title+=' · В штампе без единицы — кг'
  if(k==='file')title='Сменить индекс · Сейчас '+(look.drawFull70?'полное имя файла':look.drawDecimal69?'децимальный номер':'внутренний индекс')
  let filter=mass?'':'<button class="plain" data-filter="'+k+'" title="Фильтр · '+drawTitles[k]+'">⌄</button>'
  let mode=k==='parent'?modes80(ownerModes80,modeOwner):k==='file'?modes80(fileModes70.map(([id,tip])=>[id,{internal:'Внутр.',decimal:'Децим.',full:'Полное'}[id],tip]),look.drawFull70?'full':look.drawDecimal69?'decimal':'internal'):''
  return '<th draggable="true" data-col="'+k+'" aria-sort="'+(active?(sort.dir===1?'ascending':'descending'):'none')+'"><div class="dwTitle"><span '+(k==='file'?'data-code69 role="button" tabindex="0" ':'' )+(canSort?'data-sort="'+k+'" role="button" tabindex="0"':'')+' title="'+title+' · Перетащите для изменения порядка">'+drawTitles[k]+(active&&canSort?(sort.dir===1?' ↑':' ↓'):'')+'</span>'+(k==='file'?'<button class="plain" data-file-sort title="Сортировать по имени файла">'+(active?(sort.dir===1?'↑':'↓'):'↕')+'</button>':'')+filter+mode+'</div><span class="dwGrip"></span></th>'
 }
 function changeSort(k){
  sort=sort.key!==k?{key:k,dir:1}:sort.dir===1?{key:k,dir:-1}:{key:'',dir:1}
  build();dwGrid.scrollTop=0
 }
 const searchWords=text=>drawCompare(text).replace(/[^\p{L}\p{N}]+/gu,' ').trim()
 function matchesText(p,r,q,words){
  if(!q)return true
  if(words&&searchWords(r.draft.tt).includes(words))return true
  return [r.file,r.stampMass,...Object.values(r.draft),materialShort60(r.draft.mat),valueAt(p,'path'),valueAt(p,'idx'),valueAt(p,'parent')].some(v=>drawCompare(v).includes(q))
 }


 function refresh(){
  let q=drawCompare($('dwQuery').value),words=searchWords(q),visible=new Set(),active=Object.keys(filters).length
  let focused=document.activeElement?.closest('#dwBody tr')
  let filtering=chosen.size||!!q||!!active||$('dwOnly').checked||$('dwEditedOnly').checked
  groups.forEach(g=>{g.count=0;g.last=null;g.total42=new Set();g.anc42=chosen.size?[]:g.chain.slice(0,-1).map(x=>groups.find(a=>a.id===x?.id)).filter(Boolean);g.block42=g.anc42.some(a=>folded.has(a.id)&&!structure42.has(a.id))})
  placements.forEach((p,j)=>{
   let r=rows[p.i],tr=lines[j]
   let hit=tr===focused||(p.g?relevant(p.g):[...owners[p.i]].some(relevant))&&(pinned77.has(r.key)||(!$('dwOnly').checked||tr.dataset.warn==='1')&&(!$('dwEditedOnly').checked||tr.classList.contains('dwEdited'))&&matchesText(p,r,q,words)&&Object.entries(filters).every(([k,f])=>passes(p,k,f)))
   tr.dataset.viewerMatch=hit?'1':'0'
   tr.viewerOwners=(p.g?(p.g.sources||[p.g]):[...owners[p.i]].filter(relevant)).map(g=>g.chain.at(-1)?.id)
   if(hit){visible.add(p.i);if(p.g){p.g.count++;for(let a of [...p.g.anc42,p.g])a.total42.add(p.i)}}
   tr.hidden=!hit||!!(p.g&&(p.g.block42||folded.has(p.g.id)))
   tr.classList.remove('branchEnd')
   if(!tr.hidden&&p.g)p.g.last=tr
  })
  for(let g of groups){
   g.el.hidden=!g.total42.size||g.block42;g.el.classList.toggle('collapsed',!g.last)
   if(g.last)g.last.classList.add('branchEnd')
   g.el.querySelector('button').setAttribute('aria-expanded',String(!folded.has(g.id)))
   g.el.querySelector('button').textContent=folded.has(g.id)?'▸':'▾'
   g.el.querySelector('.dwGroupTotal').textContent=g.total42.size
  }
  const endings=new Map()
  for(let j=placements.length-1;j>=0;j--){
   const tr=lines[j],group=placements[j].g
   if(tr.hidden||!group||chosen.size){tr.style.removeProperty('--branches55');continue}
   const rails=group.chain.map((owner,depth)=>{
    const end=!endings.has(owner.id)
    endings.set(owner.id,true)
    return 'linear-gradient(var(--ui-accent),var(--ui-accent)) '+(6+depth*8)+'px top/1px '+(end?'55%':'100%')
   })
   tr.style.setProperty('--branches55',rails.join(','))
  }
  let toggle=$('dwFoldAll')
  toggle.hidden=false
  toggle.disabled=!visible.size
  toggle.title=grouped?'ЛКМ — сборки · СКМ — карточки чертежей':'Свернуть или развернуть карточки чертежей'
  toggle.textContent=groups.some(g=>g.total42.size&&!folded.has(g.id))?'Свернуть все':'Развернуть все'
  if(!grouped)toggle.textContent=lines.some(t=>!t.hidden&&!t.classList.contains('compact71'))?'Свернуть все':'Развернуть все'
  const cards=lines.filter(t=>t.dataset.viewerMatch==='1')
  showSqueeze104('dwFoldAll',cards.length>0&&cards.every(t=>compact71.has(savedKey(rows[+t.dataset.copy]))),cards.length>0)
  $('dwClear').hidden=!filtering
  $('dwNone').hidden=!!visible.size
  $('dwHead').querySelectorAll('[data-filter]').forEach(b=>b.classList.toggle('active',!!filters[b.dataset.filter]||b.dataset.filter==='file'&&!!filters.mark))
  paintChecks()
  let n=pending().length
  if(n)drawingDrafts.set(sid,{rows,dirty:n})
  else drawingDrafts.delete(sid)
  drawBadge()
  info.textContent='Чертежей '+visible.size+' из '+rows.length+' · Проверить '+[...visible].filter(i=>flags(rows[i])).length+' · Изменено '+n
  $('dwRevert72').disabled=!n
  $('dwSave').disabled=!n
  $('dwSave').textContent='Применить и обновить · '+n
  scheduleTT()
 }
 $('dwQuery').value=view?.query||'';$('dwOnly').checked=!!view?.only;$('dwEditedOnly').checked=!!view?.editedOnly;status.textContent=session?'Возвращены несохранённые правки':''
 // The names that the drawing can take. The chosen one is marked, the others stay until the changes are applied.
 function names86(r){
  const now=r.draft.name,old=r.original.name,model=drawTarget(r,'name'),same=(a,b)=>drawCompare(a)===drawCompare(b)
  if(r.error||!model||ignored33(r,'name')||same(now,model)&&same(old,model))return null
  const own=old&&!same(now,old)&&same(now,model)?old:now
  return {own,model,chosen:same(now,own)?'own':'model'}
 }
 function nameLines86(r){
  const n=names86(r)
  if(!n)return esc(r.draft.name||r.model?.name||'—')
  const line=(id,text,sign,tip,html)=>'<span class="pair80" data-name86="'+id+'">'+label86(text,r.lock?'':id,sign,tip,n.chosen===id)+'<span>'+(html||'—')+'</span></span>'
  const pair=pairText80(n.model,n.own)
  return line('own','Чертёж','↑','Оставить наименование чертежа',pair[1])+line('model','Модель','↑','Взять наименование из модели',pair[0])
 }
 // Everything that is wrong with one drawing, with the values of the drawing and of the model one under another.
 function problems87(i){
  const r=rows[i],keys=listed95(r),rough=listedRough95(r),start=r.original,same=(a,b)=>drawCompare(a)===drawCompare(b)
  const section=(title,state,html,data='')=>'<section class="fix87" '+data+'><h4>'+title+'<small class="bad">'+state+'</small></h4>'+html+'</section>'
  const row=(text,button)=>'<div class="line"><span class="grow">'+text+'</span>'+(r.lock?'':button)+'</div>'
  // Every field can be typed by hand; the model is the only ready variant.
  const block=k=>section(drawFields[k],'','<div class="pair80">'+label86('Чертёж',r.lock?'':'own','↺','Вернуть значение чертежа')+
   '<div class="field97"><div class="back97 new97" aria-hidden="true"></div><div class="back97" aria-hidden="true"></div><textarea rows="1" aria-label="'+drawFields[k]+'" placeholder="Написать…" '+(r.lock?'readonly':'')+'>'+esc(r.draft[k])+'</textarea></div></div><div class="was96" hidden></div>'+
   (drawTarget(r,k)?'<div class="pair80">'+label86('Модель',r.lock?'':'model','↑','Взять из модели')+'<span data-text87></span></div>':''),'data-fix87="'+k+'"')
  const link=lostLink88(r)?section('Связь с моделью','Нарушена',row(r.links?.length?'Чертёж ссылается на '+r.links.map(x=>esc(x)).join('<br>'):'В чертеже нет ссылки на модель','<button type="button" id="relink88">Исправить связь…</button>')):''
  const raEdit=!!rough&&!r.lock&&!!r.draft.ra,ra=raEdit?roughBlock93():rough?section('Шероховатость','Проверить',esc(rough)):''
  const store=()=>{
   const next=Object.fromEntries(keys.map(k=>[k,$('problems87').querySelector('[data-fix87="'+k+'"] textarea').value]))
   if(raEdit){
    next.ra=roughPick.value()
    if(next.ra===null){$('error').textContent='Шероховатость: укажите положительное число';return false}
   }
   const undo=Object.keys(next).filter(k=>next[k]!==r.draft[k]).map(k=>[i,k,r.draft[k]])
   if(!undo.length)return
   drawUndo.push(undo)
   for(const [,k] of undo)r.draft[k]=next[k]
   updateLine(r,i);refresh()
   status.textContent='Исправлено полей · '+undo.length+' · нажмите «Применить и обновить»'
  }
  modal('Замечания к чертежу','<div id="problems87"><p class="muted">'+esc(r.file)+(r.lock?'<br>'+esc(r.lock):'')+'</p>'+(link+keys.map(block).join('')+ra||'<p>Замечаний нет.</p>')+'</div>',r.lock||!keys.length&&!raEdit?null:store,'Внести в таблицу')
  const roughPick=raEdit?bindRough93($('rough93'),r):null
  const draw=box=>{
   const k=box.dataset.fix87,v=box.querySelector('textarea').value,target=drawTarget(r,k),note=box.querySelector('small')
   const left=!drawCompare(v)?'Пусто':target&&!same(v,target)?'Расхождение':''
   note.textContent=left||'Исправлено';note.classList.toggle('bad',!!left)
   backText97(box.querySelector('textarea'),target&&v.trim()&&!same(v,target)?pairText80(v,target)[0]:'')
   showEdit103(box.querySelector('textarea'),box.querySelector('.was96'),start[k]||'')
   if(target)box.querySelector('[data-text87]').innerHTML=v.trim()?pairText80(v,target)[1]:esc(target)
   const model=box.querySelector('[data-take83=model]'),own=box.querySelector('[data-take83=own]')
   if(model){model.setAttribute('aria-pressed',String(same(v,target)));model.querySelector('b').textContent=same(v,target)?'✓':'↑'}
   if(own)own.disabled=v===start[k]
  }
  const panel=$('problems87')
  panel.querySelectorAll('[data-fix87]').forEach(draw)
  panel.oninput=e=>{const box=e.target.closest('[data-fix87]');if(box)draw(box)}
  panel.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&e.target.matches('textarea')&&e.target.closest('[data-fix87]').dataset.fix87!=='tt'){e.preventDefault();$('form').requestSubmit()}}
  panel.onclick=e=>{
   if(e.target.closest('#relink88')){$('dlg').close();relink88(r.key);return}
   const button=e.target.closest('[data-take83]'),box=button?.closest('[data-fix87]')
   if(!box)return
   const k=box.dataset.fix87
   box.querySelector('textarea').value=button.dataset.take83==='own'?start[k]:drawTarget(r,k)
   draw(box)
  }
 }
 function takeName86(i,value,source){
  const r=rows[i]
  if(r.lock||value===r.draft.name)return
  drawUndo.push([[i,'name',r.draft.name]]);set({dataset:{row:i,k:'name'}},value);refresh()
  status.textContent=source+' · «'+value+'»'
 }
 function editName86(i,line){
  const r=rows[i],n=names86(r),span=line.querySelector(':scope>span'),box=line.closest('.name69')
  if(r.lock||!n||!span)return
  const input=document.createElement('input')
  input.type='text';input.className='edit86';input.value=line.dataset.name86==='own'?r.draft.name===n.own?r.draft.name:n.own:n[line.dataset.name86]
  input.setAttribute('aria-label','Наименование чертежа')
  let done=false
  const finish=save=>{
   if(done)return
   done=true
   const value=input.value.trim()
   input.remove();box.innerHTML=nameLines86(r)
   if(save&&value)takeName86(i,value,'Наименование чертежа')
  }
  input.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter'||e.key==='Escape'){e.preventDefault();finish(e.key==='Enter')}}
  input.onblur=()=>finish(false)
  span.replaceChildren(input);input.focus({preventScroll:true});input.select()
 }
 // The drawing is named after its model; assembly drawings may end with «СБ».
 function fileDelta77(r,stem){
  const own=r.model?.file&&r.links?.length&&!ignored33(r,'name')&&!fileExcluded72(r.model)?r.model.idx:''
  const norm77=s=>drawCompare(s).replace(/[\s_–—-]*сб$/u,'')
  return own&&norm77(own)!==norm77(stem)?pairText80(own,stem)[1]:esc(stem)
 }
 function cell(p,k){
  let i=p.i,r=rows[i]
  if(k==='file'){
   const formats=(r.sheetFormat?.trim()||snapshot.pdfFormats?.[r.pdf33]||'').split(/\s+/).filter(v=>v&&v!=='—')
   const format=formats.length?formats[0]+(formats.length>1?' ('+formats.length+')':''):'PDF'
   const stem=r.file.split(/[\\/]/).pop().replace(/\.cdw$/i,'')
   const code=look.drawFull70?r.file:shortIndex({idx:stem})||stem
   const title=esc([formats.join(' '),baseName77(snapshot.files[r.pdf33])].filter(Boolean).join(' · '))
   const pdf=r.pdf33?'<button type="button" class="plain pdf pdfFormat66" data-pdf33="'+esc(r.pdf33)+'" title="Открыть PDF · '+title+'">'+esc(format)+'</button>':'<span class="missing69" title="Нет PDF · '+title+'">'+esc(formats.length?format:'—')+'</span>'
   const cdw='<button class="plain dwFile" data-open="'+i+'" title="Открыть CDW · '+esc(r.file)+'" aria-label="Открыть CDW">'+icon('doc')+'</button>'
   return '<div class="document69"><button type="button" class="plain count85" data-problems87 hidden></button><div class="description69'+(look.drawDecimal69?' decimal69':'')+'"><span class="code69" title="'+esc(r.file)+' · Двойной щелчок — перейти к модели · Alt + двойной щелчок — правка обозначения">'+esc(code)+'</span>'+cell(p,'mark')+'<span class="name69"></span></div><div class="links69">'+cdw+pdf+'</div></div>'+(look.drawFull70?'':'<div class="fullName76" title="'+esc(r.file)+'">'+fileDelta77(r,stem)+'.cdw</div>')+'<div class="dwChange"></div><div class="dwProblem"></div>'
  }
  if(k==='idx')return '<span class="dwNum">'+esc(valueAt(p,k))+'</span>'
   if(k==='ra')return raCell35(r)
  if(k==='stampMass')return '<span class="dwCopy dwMass" title="Масса в штампе первого листа">'+esc(r.stampMass||'—')+'</span>'
  if(k==='preview')return thumbCell(r.previewModel,true,r.pdf33)
  if(k==='state')return '<div class="dwProblem"></div>'
  if(k==='parent')return '<input class="ownerCopy70" aria-label="Вхождение" type="text" readonly value="'+esc(valueAt(p,k))+'" title="'+esc(valueAt(p,k))+'" placeholder="—">'
  if(!Object.hasOwn(drawFields,k))return esc(valueAt(p,k)||'—')
  if(r.error)return '<span title="'+esc(r.error)+'">Ошибка чтения</span>'
  let v=drawTarget(r,k)
  const editable='<textarea aria-label="'+drawFields[k]+'" data-row="'+i+'" data-k="'+k+'" rows="'+(k==='mark'?1:2)+'" '+(r.lock?'readonly':'')+'>'+esc(r.draft[k])+'</textarea>'+(v?'<button class="plain dwSource" '+(drawCompare(v)===drawCompare(r.draft[k])&&r.draft[k]===r.original[k]?'hidden ':'')+'data-row="'+i+'" data-src="'+k+'" title="Взять из модели" '+(r.lock?'disabled':'')+'><span>'+esc(v)+'</span><b>↑</b></button>':'')
  return editable
 }

 let sorted110=false
 function build(){
  // Sorting always shows the list, without sorting the former view comes back.
  if(sort.key)grouped=false
  else if(sorted110)grouped=look.dwGrouped!==false
  sorted110=!!sort.key
  placements=[];groups=[];copies=rows.map(()=>[]);fieldMap=rows.map(()=>[])
  const view=$('dwGrouping')
  view.value=grouped?'group':'list'
  view.innerHTML=icon(grouped?'tree':'list')+(grouped?'Дерево':'Список')
  view.title=grouped?'Переключить на список':'Группировать по подсборкам'
  syncView74()
  dwTable.querySelector('colgroup').innerHTML='<col>'.repeat(drawKeys.length+1)
  $('dwHead').innerHTML='<th class="dwCheck"><input id="dwAll" type="checkbox" title="Все видимые доступные чертежи"></th>'+drawKeys.map(drawHeader).join('')
  let line=(i,g)=>{
   let p={i,g};placements.push(p)
   return '<tr style="--level42:'+(!chosen.size&&g?g.chain.length:0)+'" data-copy="'+i+'" data-side36="'+esc(rows[i].previewModel?.file||'')+'" data-preview-pdf="'+esc(rows[i].pdf33||'')+'" data-emb35="'+(rows[i].previewModel?.emb||0)+'" data-name36="'+esc(rows[i].previewModel?.name||rows[i].file)+'"><td class="dwCheck"><input type="checkbox" data-pick="'+i+'" title="Выбрать чертёж" '+(rows[i].error||(rows[i].lock&&!rows[i].opened)?'disabled':'')+'></td>'+drawKeys.map(k=>'<td '+(k==='file'?'class="file42" data-emb35="'+(rows[i].previewModel?.emb||0)+'" data-model33="'+esc(rows[i].previewModel?.file||'')+'"':'')+'>'+cell(p,k)+'</td>').join('')+'</tr>'
  }
  let html=''
  if(grouped){
   groups=activeGroups()
   for(let g of groups){
    html+='<tr class="dwGroup"><td class="dwCheck"><input type="checkbox" data-pickgroup="'+g.id+'" title="Выбрать видимые чертежи группы"></td><td colspan="'+drawKeys.length+'">'+groupTitle(g)+'</td></tr>'
    for(let i of sortedIds(g.ids,g))html+=line(i,g)
   }
  }else html=sortedIds(rows.map((_,i)=>i).filter(i=>[...owners[i]].some(relevant)),null).map(i=>line(i,null)).join('')
  $('dwBody').innerHTML=html+'<tr id="dwNone" hidden><td colspan="'+(drawKeys.length+1)+'">Нет чертежей по выбранным условиям.</td></tr>'
  lines=[...$('dwBody').querySelectorAll('tr[data-copy]')]
  for(let tr of lines)copies[tr.dataset.copy].push(tr)
  for(let t of controls())fieldMap[t.dataset.row].push(t)
  $('dwBody').querySelectorAll('.dwGroup').forEach((el,i)=>groups[i].el=el)
  dwTable.classList.toggle('bracketed',grouped);fitDrawings(rows,placements,valueAt);drawWidths();redraw();observeThumbs($('dwBody'))
 }
 function commit(keys){
  drawKeys=look.dwKeys=keys
  if(!keys.includes(sort.key))sort={key:'',dir:1}
  for(let k in filters)if(!keys.includes(k==='mark'?'file':k))delete filters[k]
  savePrefs();build();drawQuick111()
 }
 $('dwBody').hidePreview42=()=>commit(drawKeys.filter(k=>k!=='preview'))
 function replaceDrawingText(){
  const selected=[...eligibleDrawings()].filter(i=>checked.has(i)).map(i=>rows[i])
  const dirty=new Set(selected.filter(row=>Object.keys(drawPatch(row)).length).map(row=>row.key))
  const areas={stamp:'Основная надпись',tt:'Технические требования',text:'Свободные надписи'}
  let found=[],find='',replacement=''
  modal('Поиск и замена',
   '<div class="replaceFields"><label>Найти<input class="edit" id="find49" required></label><label>Заменить на<input class="edit" id="replace49"></label></div>'+
   '<fieldset id="replaceAreas56"><legend>Области поиска</legend>'+Object.entries(areas).map(([key,title])=>'<label><input type="checkbox" value="'+key+'" checked> '+title+'</label>').join('')+
   '<label><input id="replaceSpecs56" type="checkbox"> Штампы спецификаций проекта</label></fieldset>'+
   '<p class="muted">Выбрано чертежей · '+selected.length+' · Поиск с учётом регистра</p><button id="findRun56" type="button">Найти совпадения</button>'+
   '<div id="replaceResults56" aria-live="polite"></div>',()=>{
    const chosen=[...$('replaceResults56').querySelectorAll('input:checked')].map(box=>found[+box.value])
    if(!chosen.length){$('error').textContent='Выберите совпадения для замены.';return false}
    const edits=new Map()
    for(const match of chosen){
     if(!edits.has(match.key))edits.set(match.key,{file:match.file,key:match.key,version:match.version,patch:{},replacePlan:{},original:{}})
     const edit=edits.get(match.key)
     edit.original[match.field]=match.before
     ;(edit.replacePlan[match.field]??=[]).push([match.start,match.end,replacement,find])
    }
    for(const edit of edits.values())for(const [field,changes] of Object.entries(edit.replacePlan)){
     let chars=[...edit.original[field]]
     for(const [a,b,value] of changes.sort((x,y)=>y[0]-x[0]))chars.splice(a,b-a,...value)
     edit.patch[field]=chars.join('')
    }
    setTimeout(async()=>{
     saving=true
     let done=0
     const results=[]
     try{
      for(const edit of edits.values()){
       busy('Замена текста · '+(done+1)+' / '+edits.size)
       try{
        const result=await request('/cdw',{edits:[edit]})
        const item=result.items?.[0]
        if(!item||item.error)throw Error(item?.error||'Запись не подтверждена')
        results.push([edit.file,'Записано и проверено'+(result.warning?' · '+result.warning:'')])
        const row=rows.find(row=>row.key===item.key)
        if(row){
         track71(savedKey(row),row,item.version,edit.patch)
         row.version=item.version;row.opened=false;row.stampMass=item.stampMass;row.continued=item.continued
         row.original={...item.fields};row.draft={...item.fields};row.failed=''
         savedDrawings.set(savedKey(row),item.version)
        }
       }catch(error){results.push([edit.file,'Ошибка · '+error.message])}
       done++
      }
      drawUndo=[]
      redraw()
      modal('Отчёт о замене','<div class="replaceResults56">'+results.map(([file,result])=>'<p><b>'+esc(file)+'</b><br>'+esc(result)+'</p>').join('')+'</div>')
     }finally{saving=false;busy('')}
    },0)
   },'Записать выбранное')
  const listing=$('replaceResults56')
  const search=$('findRun56')
  const invalidate=()=>{
   found=[]
   listing.textContent=''
   $('ok').disabled=true
  }
  for(const field of [$('find49'),$('replace49'),$('replaceAreas56')])field.oninput=invalidate
  invalidate()
  search.onclick=async()=>{
   invalidate()
   find=$('find49').value
   replacement=$('replace49').value
   const scopes=[...$('replaceAreas56').querySelectorAll('input[value]:checked')].map(item=>item.value)
   if(!find||!scopes.length||find===replacement){
    $('error').textContent='Введите искомый текст, отличающийся от замены, и выберите области.'
    return
   }
   $('error').textContent=''
   listing.textContent='Ищу совпадения…'
   search.disabled=true
   const inputs=[...$('body').querySelectorAll('input')]
   inputs.forEach(input=>input.disabled=true)
   try{
    const result=await request('/cdw',{searchReplace:{keys:selected.map(row=>row.key),specs:$('replaceSpecs56').checked,areas:scopes,find}})
    if(!search.isConnected||!$('dlg').open)return
    found=result.matches
    listing.innerHTML='<p>Совпадений · '+found.length+'</p><div class="replaceResults56">'+found.map((match,i)=>{
     const text=[...match.before]
     const prefix=esc(text.slice(0,match.start).join('')),suffix=esc(text.slice(match.end).join(''))
     const lock=match.lock||(dirty.has(match.key)?'Есть правки в таблице. Сохраните или отмените их.':'')
     const left=text.slice(0,match.start).join('').split('\n').at(-1)
     const right=text.slice(match.end).join('').split('\n')[0]
     const proposal=match.area==='tt'&&!(left+replacement+right).trim()?'Строка ТТ будет удалена':''
     return '<label class="replaceHit56"><input type="checkbox" value="'+i+'" '+(lock?'disabled':'checked')+'><span><b>'+esc(match.file)+'</b><small>'+esc([match.mark,match.name,areas[match.area],match.sheets>1?'Связанные листы · '+match.sheets:'',proposal,lock].filter(Boolean).join(' · '))+'</small>'+
      '<span class="replaceDiff56">'+prefix+'<del>'+esc(find)+'</del>'+suffix+'</span><span class="replaceDiff56">'+prefix+'<ins>'+esc(replacement||'∅')+'</ins>'+suffix+'</span></span></label>'
    }).join('')+result.errors.map(item=>'<p>'+esc(item.file+' · '+item.error)+'</p>').join('')+'</div>'
    const enable=()=>{$('ok').disabled=!listing.querySelector('input:checked')}
    listing.onchange=enable
    enable()
   }catch(error){listing.textContent=error.message}
   finally{inputs.forEach(input=>input.disabled=false);search.disabled=false}
  }
 }


 let replaceButton=$('dwReplace49')
 if(!replaceButton){
  replaceButton=document.createElement('button')
  replaceButton.id='dwReplace49';replaceButton.textContent='Заменить'
  $('dwTTBatch').after(replaceButton)
 }
 replaceButton.onclick=replaceDrawingText
 function fileMode70(mode){
  look.drawFull70=mode==='full'
  look.drawDecimal69=mode==='decimal'
  savePrefs();build()
 }
 $('dwHead').refreshFile70=build
 $('dwBody').prints112=()=>[...eligibleDrawings()].filter(i=>checked.has(i)).map(i=>({name:rows[i].file,key:rows[i].pdf33}))
 // Used by the menu of a column.
 $('dwHead').column106={
  sort:()=>sort,
  setSort(key,dir){sort={key,dir};build();dwGrid.scrollTop=0},
  hide:k=>commit(drawKeys.filter(x=>x!==k)),
  set:commit
 }
 function rename70(r,mode){
  if(pending().length||diffs().length)return modal('Есть изменения','Сначала примените или отмените правки текущего проекта.')
  const models=[...new Set(r.links||[])]
  const manual=mode==='manual',reverse=mode==='toModel'
  const stem=path=>path.split(/[\\/]/).pop().slice(0,-4)
  const selector=manual?'<input type="text" style="width:100%" id="stem70" required value="'+esc(stem(r.file))+'">':
   '<select id="model70" required style="width:100%">'+(models.length>1?'<option value="">Выберите связанную модель</option>':'')+models.map(path=>'<option value="'+esc(path)+'">'+esc(path)+'</option>').join('')+'</select>'
  modal(reverse?'Переименовать модель':'Переименовать чертёж','<div style="overflow-wrap:anywhere">'+esc(snapshot.files[r.key])+'</div><p>'+selector+'</p><p id="target70" style="overflow-wrap:anywhere"></p>Ссылки проверяются в пределах проекта. PDF останется под старым именем.',()=>{
   const args={mode,key:r.key,version:r.version,model:$('model70')?.value,stem:$('stem70')?.value}
   const payload={stamp:snapshot.stamp,root:root.filename,changes:[],drawingRename:args}
   setTimeout(()=>task('Переименовываю файл и проверяю ссылки…',async()=>{
    $('dwBody').keepView77()
    const kept=drawingViews77.get(sid),known=new Set(rows.map(x=>x.key))
    const result=await request('/apply',payload)
    loadMappedSnapshot(result)
    drawingMode(false)
    const items=await readDrawings77()
    // A renamed drawing gets a new key. Its mark, colours and folding move to that key.
    const added=items.filter(x=>!known.has(x.key)),key=items.some(x=>x.key===r.key)?r.key:added.length===1?added[0].key:''
    if(key&&key!==r.key){
     for(const map of [look.check42,look.drawingPaint])if(map?.[r.key]){map[key]=map[r.key];delete map[r.key]}
     if(compact71.has(savedKey(r)))compact71.add(savedKey({key}));seen111.add(savedKey({key}))
     savePrefs()
    }
    if(key)kept.checked.add(key)
    const fresh=items.find(x=>x.key===key)
    for(const f of Object.values(kept.filters))if(fresh&&f.values?.has(r.file))f.values.add(fresh.file)
    kept.focus=key
    await showDrawings(items)
    if(result.noteWarning)modal('Переименование выполнено',esc(result.noteWarning))
    else noteStatus('Файл переименован · резервная копия '+result.backup)
   }),0)
  },'Переименовать')
  const field=$(manual?'stem70':'model70')
  field.oninput=()=>{
   const path=field.value.trim()
   $('target70').textContent=path?'Новое имя · '+(manual?path+'.cdw':reverse?stem(r.file)+path.slice(-4):stem(path)+r.file.slice(-4)):''
  }
  field.oninput()
 }
 function locate70(line){
  const r=rows[+line.dataset.copy]
  const links=new Set((r.links||[]).map(x=>x.toLowerCase()))
  let matches=data.filter(x=>x.file&&(links.size?links.has(x.filename.toLowerCase()):x.docs.includes(r.key)))
  if(!matches.length)return modal('Структура','Модель не найдена в текущей структуре.')
  const local=matches.filter(x=>line.viewerOwners?.includes(x.parent))
  if(local.length)matches=local
  const exact=matches.filter(x=>x.file===r.previewModel?.file&&x.emb===r.previewModel?.emb)
  if(exact.length)matches=exact
  if(matches.length===1)return reveal70(matches[0])
  modal('Выберите вхождение','<select id="entry70" style="max-width:100%">'+matches.map(x=>{
   const route=[]
   for(let p=x;p;p=data[p.parent])route.unshift(p.idx||p.name)
   return '<option value="'+x.id+'">'+esc(route.join(' › '))+'</option>'
  }).join('')+'</select>',()=>reveal70(data[+$('entry70').value]),'К модели')
 }

 $('dwColumns').onclick=()=>dwChoose(commit)
 function toggle71(i){
  const key=savedKey(rows[i])
  if(compact71.has(key))compact71.delete(key);else compact71.add(key)
  updateLine(rows[i],i);refresh()
 }
 $('dwBody').fold107=toggle71
 dwGrid.oncontextmenu=e=>{
  let tr=e.target.closest('tr[data-copy]'),td=e.target.closest('td')
  if(tr&&td?.cellIndex===0){
 e.preventDefault();let k=rows[+tr.dataset.copy].key,map=look.check42??={}
 const keys=checked.size?[...checked].map(i=>rows[i].key):[k]
 function fill(c){for(const key of keys){if(c)map[key]=c;else delete map[key]}savePrefs();paintChecks()}
 modal('Цвет ячеек с галочками · '+keys.length,'<input type="color" id="color42" value="'+(map[k]||'#e3b448')+'"> <button type="button" id="clearColor42">Снять цвет</button>',()=>fill($('color42').value))
 $('clearColor42').onclick=()=>{fill();$('dlg').close()};return}
 if(tr&&td&&drawKeys[td.cellIndex-1]==='ra'){e.preventDefault();editRa35(+tr.dataset.copy);return}
  if(tr){
   e.preventDefault()
   const i=+tr.dataset.copy
   const invoke=id=>{if(!checked.has(i)){checked.clear();checked.add(i);refresh()};$(id).onclick()}
   openMenu(e,'Чертёж',[
    [compact71.has(savedKey(rows[i]))?'Развернуть строку':'Свернуть строку',()=>toggle71(i)],
    ['Перейти к модели',()=>locate70(tr)],
    ['Переименовать чертёж…',()=>rename70(rows[i],'manual'),!!(rows[i].lock||rows[i].error)],
    ['Дать чертежу имя модели…',()=>rename70(rows[i],'fromModel'),!!rows[i].lock||!rows[i].links?.length],
    ['Дать модели имя чертежа…',()=>rename70(rows[i],'toModel'),!!rows[i].lock||!rows[i].links?.length],null,
    ['Заливка…',()=>invoke('dwFill33')],
    ['Копировать путь чертежа',()=>copyPaths90([snapshot.files[rows[i].key]])],
    ['Копировать путь модели',()=>copyPaths90([rows[i].previewModel?.filename||rows[i].links[0]]),!rows[i].previewModel?.filename&&!rows[i].links?.length],
    ['Показать связи',()=>task('Читаю связи чертежа…',async()=>{
     const result=await request('/cdw',{inspectLinks:rows[i].key})
     const list=paths=>paths.length?'<ul>'+paths.map(path=>'<li style="overflow-wrap:anywhere">'+esc(path)+'</li>').join('')+'</ul>':'<p>Связей не найдено</p>'
     modal('Связи · '+rows[i].file,'<h4>Модели</h4>'+list(result.models)+'<h4>Спецификации</h4>'+list(result.specs)+(result.unread.length?'<p>Не удалось прочитать · '+esc(result.unread.join(', '))+'</p>':'')+'<p class="muted">Проверены прямые ссылки чертежа и ссылки из локальных спецификаций проекта.</p>')
    })],
    ['Добавить пункт ТТ…',()=>invoke('dwTTBatch')],
    ['Перв. примен.…',()=>invoke('dwBatch')],
    ['Заменить текст…',()=>{if(!checked.has(i)){checked.clear();checked.add(i);refresh()};replaceDrawingText()}]
   ])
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
 $('dwClear').onclick=()=>{pinned77.clear();chosen.clear();drawOwnerButton();filters={};$('dwQuery').value='';$('dwEditedOnly').checked=$('dwOnly').checked=false;folded.clear();build()}
 function set(field,v){
  let i=+field.dataset.row,k=field.dataset.k
  rows[i].draft[k]=v;updateLine(rows[i],i)
 }
 let redraw=()=>{rows.forEach(updateLine);refresh()}
 $('dwRevert72').onclick=()=>{
  if(saving||!pending().length)return
  modal('Вернуть всё?','Отменить неприменённые правки всех чертежей этой вкладки, включая скрытые строки?',()=>{
   const undo=[]
   rows.forEach((r,i)=>{
    for(const k of Object.keys(drawPatch(r)))undo.push([i,k,r.draft[k]])
    r.draft={...r.original}
   })
   drawUndo.push(undo);redraw()
  },'Вернуть всё')
 }
 $('dwBody').oninput=e=>{if(e.target.matches('textarea')){set(e.target,e.target.value);refresh()}}
 $('dwBody').onfocusout=e=>{if(e.target.matches('textarea'))requestAnimationFrame(()=>{if($('dwBody').oninput===inputHandler)refresh()})}
 const inputHandler=$('dwBody').oninput
 $('dwBody').mark40=row=>{
  const input=row.querySelector('[data-pick]')
  if(!input||input.disabled)return
  lastLine34=row;toggleDraw([+row.dataset.copy],!checked.has(+row.dataset.copy))
 }
 $('dwBody').navigate40=(row,extend)=>{
  // Plain arrows keep the marks, so that Space can collect several drawings.
  if(!extend){lastLine34=row;return}
  const first=extend&&lastLine34&&!lastLine34.hidden?lines.indexOf(lastLine34):-1
  const end=lines.indexOf(row)
  checked.clear()
  if(first<0)lastLine34=row
  const start=first<0?end:first
  for(const item of lines.slice(Math.min(start,end),Math.max(start,end)+1)){
   if(!item.hidden&&!item.querySelector('[data-pick]').disabled)checked.add(+item.dataset.copy)
  }
  paintChecks()
 }
 $('dwBody').ondblclick=e=>{
  const name86=e.target.closest('[data-name86]')
  if(name86&&!e.altKey){if(!e.target.closest('button,input'))editName86(+e.target.closest('tr').dataset.copy,name86);return}
  const file=e.target.closest('td.file42')
  if((file||e.target.closest('.summary71'))&&!e.altKey&&!e.target.closest('button,input,textarea:not([data-k=mark])')){locate70(e.target.closest('tr'));return}
  const code=e.target.closest('.code69')
  if(code){
   const block=code.parentNode,editor=block.querySelector('textarea')
   if(!editor)return
   block.classList.add('editing69')
   editor.onblur=()=>block.classList.remove('editing69')
   editor.focus();editor.select();return
  }
  const field=e.target.closest('textarea[data-k=mat]:not([readonly])')
  if(field){field.focus({preventScroll:true});field.select()}
 }
 $('dwBody').onclick=e=>{
  let line=e.target.closest('tr[data-copy]')
  if(line&&e.target.closest('.ra35')){quickRa94(+line.dataset.copy);return}
  if(line&&e.target.closest('[data-problems87]')){problems87(+line.dataset.copy);return}
  const take=line&&e.target.closest('[data-take83]')
  if(take){
   const i=+line.dataset.copy,n=names86(rows[i]),id=take.dataset.take83
   if(n&&!saving&&e.detail<2)takeName86(i,n[id],{own:'Наименование чертежа',model:'Наименование из модели'}[id])
   return
  }
  if(line&&!e.target.closest('button,input:not([data-pick]),textarea,a')&&!window.getSelection().toString()){
   let input=line.querySelector('[data-pick]'),index=+line.dataset.copy
   if(input.disabled)return
   if(e.target===input){
    if(e.shiftKey&&lastLine34&&lines.includes(lastLine34)&&!lastLine34.hidden){
     const a=lines.indexOf(lastLine34),b=lines.indexOf(line)
     const range=lines.slice(Math.min(a,b),Math.max(a,b)+1).filter(tr=>!tr.hidden&&!tr.querySelector('[data-pick]').disabled)
     toggleDraw(range.map(tr=>+tr.dataset.copy),true)
    }else lastLine34=line
    return
   }
   if(e.shiftKey&&lastLine34&&lines.includes(lastLine34)&&!lastLine34.hidden){
    if(!e.ctrlKey&&!e.metaKey)checked.clear()
    let a=lines.indexOf(lastLine34),b=lines.indexOf(line)
    for(let tr of lines.slice(Math.min(a,b),Math.max(a,b)+1))
     if(!tr.hidden&&!tr.querySelector('[data-pick]').disabled)checked.add(+tr.dataset.copy)
   }else{
    if(e.ctrlKey||e.metaKey){
     if(checked.has(index))checked.delete(index);else checked.add(index)
    }else{
     checked.clear();checked.add(index)
    }
    lastLine34=line
   }
   paintChecks();return
  }
  let group=e.target.closest('tr.dwGroup')
  if(group&&!e.target.closest('input,summary,details,label')){let id=+group.querySelector('[data-pickgroup]').dataset.pickgroup;if(folded.has(id))folded.delete(id)
 else folded.add(id)
 structure42.delete(id)
 refresh();return}
  let b=e.target.closest('button');if(!b)return
  if(b.dataset.open!==undefined){openFile(rows[b.dataset.open].key);return}
  if(!b.dataset.src)return
  let k=b.dataset.src,r=rows[b.dataset.row]
  drawUndo.push([[+b.dataset.row,k,r.draft[k]]]);set(b.previousElementSibling,drawTarget(r,k));refresh()
 }
 function foldCards73(){
  const ids=new Set(lines.filter(t=>t.dataset.viewerMatch==='1').map(t=>+t.dataset.copy))
  const fold=[...ids].some(i=>!compact71.has(savedKey(rows[i])))
  for(const i of ids){
   const key=savedKey(rows[i])
   if(fold)compact71.add(key);else compact71.delete(key)
   updateLine(rows[i],i)
  }
  refresh()
 }
 $('dwFoldAll').onmousedown=e=>{if(e.button===1)e.preventDefault()}
 $('dwFoldAll').onauxclick=e=>{if(e.button===1){e.preventDefault();foldCards73()}}
 $('dwFoldAll').onclick=()=>{
  if(!grouped)return foldCards73()
  let collapse=groups.some(g=>g.total42.size&&!folded.has(g.id))
  for(let g of groups)if(g.total42.size)collapse?folded.add(g.id):folded.delete(g.id)
  structure42=collapse?new Set(folded):new Set()
  refresh()
 }
 $('dwEditedOnly').onchange=$('dwOnly').onchange=$('dwQuery').oninput=()=>{pinned77.clear();folded.clear();refresh()}


 $('dwFill').onclick=()=>{
  let n=0,undo=[]
  for(let field of controls()){
   let r=rows[field.dataset.row],k=field.dataset.k,v=drawTarget(r,k)
   if(field.readOnly||field.closest('tr').hidden||!r.canFill||!v||!['name','mat'].includes(k)||r.draft[k]!==r.original[k]||!drawFlag(r,k))continue
   undo.push([+field.dataset.row,k,field.value]);set(field,v);n++
  }
  if(n)drawUndo.push(undo)
  status.textContent='Подготовлено полей из моделей · '+n+'. Проверьте перед записью.'
  refresh()
 }

 let saving=false
 $('dwCloseDocs').onclick=async()=>{
  let ids=checked.size?[...checked]:rows.map((r,i)=>i)
  let scope=checked.size?'отмеченные чертежи ('+ids.length+')':'все открытые чертежи этого проекта, включая скрытые фильтрами'
  if(!confirm('Закрыть в КОМПАСе '+scope+'? Чертежи с несохранёнными правками останутся открытыми.'))return
  busy('Закрываю чертежи…')
  try{
   let result=await request('/cdw',{closeKeys:ids.map(i=>rows[i].key)})
   let skipped=[],closed=0
   for(let v of result.items){
    let r=rows.find(x=>x.key===v.key)
    if(v.error){skipped.push(v.file+' · '+v.error);continue}
    if(v.closed)closed++
    if(r.opened||v.closed){
     r.opened=false
     if(r.version!==v.version){r.lock='Файл изменился · перечитайте';skipped.push(v.file+' · перечитайте данные')}
     else r.lock=v.lock||''
    }
   }
   build()
   status.textContent='Закрыто · '+closed+' · Требуют внимания · '+skipped.length
   if(skipped.length)modal('Проверьте чертежи','<div class="review">'+skipped.map(v=>'<p>'+esc(v)+'</p>').join('')+'</div>')
  }catch(e){status.textContent=e.message}
  finally{busy('')}
 }


 $('dwRead').onclick=()=>{
  if(pending().length&&!confirm('Перечитать чертежи и заменить несохранённые правки?'))return
  openDrawings(true)
 }
 $('dwSave').onclick=async()=>{
  let closeClean=pending().some(r=>r.opened&&!r.lock)
  let edits=pending().map(r=>({key:r.key,version:r.version,patch:drawPatch(r),closeClean:!!r.opened&&!r.lock}))
  if(!edits.length||!confirm((closeClean?'Открытые изменяемые чертежи без несохранённых правок в КОМПАСе будут закрыты. ':'')+'Записать чертежей · '+edits.length+'? Будут сохранены правки всех строк, включая скрытые фильтром. При изменении числа пунктов ТТ может измениться форматирование текста.'))return
  saving=true;busy('Сохраняю чертежи…');status.textContent='Сохраняю и проверяю файлы…'
  try{
   let result=await request('/cdw',{edits})
   let errors=0
   drawUndo=[]
   for(let x of result.items){
    let r=rows.find(y=>y.key===x.key)
    r.failed=x.error||''
    if(x.error){errors++;continue}
    track71(savedKey(r),r,x.version,drawPatch(r))
    r.opened=false;savedDrawings.set(savedKey(r),x.version);r.stampMass=x.stampMass;r.continued=x.continued;r.version=x.version;r.original={...x.fields};r.draft={...x.fields}
   }
   status.textContent='Записано и проверено · '+(edits.length-errors)+' · Пропущено · '+errors+' '+(result.warning||'')
   redraw()
  }catch(e){status.textContent=e.message}
  finally{saving=false;busy('')}
 }
 drawingMode(true);build();zoomDraw(look.drawZoom||100);dwGrid.scrollTo(view?.left??(look.align38==='right'?dwGrid.scrollWidth-dwGrid.clientWidth:0),view?.top||0)
 if(kept?.focus){
  // A renamed drawing stays visible even if the new name no longer passes the filters.
  const own=tr=>rows[+tr.dataset.copy].key===kept.focus,find=()=>lines.find(tr=>!tr.hidden&&own(tr))
  if(!find()){
   const g=placements[lines.findIndex(own)]?.g
   if(g){for(const a of [g,...g.anc42||[]]){folded.delete(a.id);structure42.delete(a.id)}refresh()}
   rows.forEach((r,i)=>{if(r.key===kept.focus)checked.add(i)});paintChecks()
  }
  const line=find()
  kept.focus=''
  if(line){lastLine34=line;indicateRow40(line);followRow42(line)}
 }
}
