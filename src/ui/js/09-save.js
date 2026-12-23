 $('dwFill').onclick=()=>{
  let n=0,undo=[]
  for(let field of controls()){
   let r=rows[field.dataset.row],k=field.dataset.k,v=drawTarget(r,k)
   if(field.readOnly||field.closest('tr').hidden||!r.canFill||!v||!['name','mat'].includes(k)||r.draft[k]!==r.original[k]||!drawFlag(r,k))continue
   undo.push([+field.dataset.row,k,rows[+field.dataset.row].draft[k]]);set(field,v);n++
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
   let errors=0,fresh=[]
   if(result.step)zones200.step=result.step
   drawUndo=[]
   for(let x of result.items){
    let r=rows.find(y=>y.key===x.key)
    r.failed=x.error||''
    if(x.error){errors++;continue}
    track71(savedKey(r),r,x.version,drawPatch(r))
    fresh.push(r.key);r.opened=false;savedDrawings.set(savedKey(r),x.version);r.stampMass=x.stampMass;r.continued=x.continued;r.version=x.version;r.original={...x.fields};r.draft={...x.fields}
   }
   status.textContent='Записано и проверено · '+(edits.length-errors)+' · Пропущено · '+errors+' '+(result.warning||'')
   if(errors<edits.length)pdfRevision132++
   redraw();updateDock36($('dwBody'),true)
   if(fresh.length){
    const said=status.textContent
    busy('Делаю PDF…')
    try{
     const pdf=await zoneExport200(fresh)
     status.textContent=said+' · PDF обновлены · '+pdf.made
     if(pdf.bad.length)modal('PDF не сделаны','<div class="review">'+pdf.bad.map(x=>'<p>'+esc(x)+'</p>').join('')+'</div>')
    }catch(e){status.textContent=said+' · PDF не сделаны · '+e.message}
   }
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
