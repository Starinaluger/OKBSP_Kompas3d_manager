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
 $('dwSave').onclick=()=>dwAsk200()
 // only: the keys of the drawings to write, null — all that are changed.
 const dwAsk200=(only=null)=>{
  if(saving)return
  const asked=pending().filter(r=>!only||only.has(r.key)),own=new Map(asked.map(r=>[r.key,stampOwn200(r)]).filter(([,x])=>Object.keys(x).length))
  if(!own.size)return dwWrite200(own,false,'',only)
  modal('В штампах новые имена','<div class="review">'+asked.filter(r=>own.has(r.key)).map(r=>'<p><b>'+esc(r.file)+'</b>'+stampOwnHtml200(r,own.get(r.key))+'</p>').join('')+'</div><p>Изменить и сами модели? Сборки, СП и штампы других их документов обновятся вместе с ними. Если записать только штампы, их связь с моделью порвётся.</p><button type="button" id="only200">Только эти штампы</button>',()=>{setTimeout(()=>dwWrite200(own,false,'',only),0)},'Изменить и модели')
  $('only200').onclick=()=>{$('dlg').close();setTimeout(()=>dwWrite200(new Map(),false,'',only),0)}
 }
 const dwWrite200=async(own,partial=false,form='',only=null)=>{
  const mine=r=>own.get(r.key)||{},other=r=>Object.fromEntries(Object.entries(drawPatch(r)).filter(([k])=>!(k in mine(r))))
  const mine200=()=>pending().filter(r=>!only||only.has(r.key)),spare=look.templates200?.drawForm
  let closeClean=mine200().some(r=>r.opened&&!r.lock)
  let edits=mine200().map(r=>({key:r.key,version:r.version,patch:other(r),closeClean:!!r.opened&&!r.lock,...form?{form}:spare?{spare}:{}})).filter(x=>Object.keys(x.patch).length)
  if(!edits.length&&!own.size||edits.length&&!form&&!confirm((closeClean?'Открытые изменяемые чертежи без несохранённых правок в КОМПАСе будут закрыты. ':'')+'Записать чертежей · '+edits.length+'? '+(only?'Остальные правки останутся отложенными.':'Будут сохранены правки всех строк, включая скрытые фильтром.')+' При изменении числа пунктов ТТ может измениться форматирование текста.'))return
  saving=true;busy('Сохраняю чертежи…');status.textContent='Сохраняю и проверяю файлы…'
  try{
   let result=edits.length?await request('/cdw',{edits}):{items:[]}
   let errors=0,fresh=[]
   // «Код проекта» needs a form with this cell; the server has found one that suits.
   const noCell=result.items.filter(x=>x.error&&x.form&&x.form!==form)
   if(result.step)zones200.step=result.step
   drawUndo=[]
   for(let x of result.items){
    let r=rows.find(y=>y.key===x.key)
    r.failed=x.error||''
    if(x.error){errors++;continue}
    track71(savedKey(r),r,x.version,other(r))
    fresh.push(r.key);r.opened=false;savedDrawings.set(savedKey(r),x.version);r.stampMass=x.stampMass;r.continued=x.continued;r.dimensions200=x.dimensions200;r.version=x.version;r.original={[drawCode200]:'',...x.fields};r.draft={[drawCode200]:'',...x.fields,...Object.fromEntries(Object.keys(mine(r)).map(k=>[k,r.draft[k]]))}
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
   if(form&&fresh.length&&look.templates200?.drawForm!==form){look.templates200={...look.templates200,drawForm:form};savePrefs()}
   if(noCell.length&&!own.size){
    const to=noCell[0].form,keys=new Set(noCell.map(x=>x.key))
    modal('Сменить бланк и записать','<div class="review">'+rows.filter(r=>keys.has(r.key)).map(r=>'<p>'+esc(r.file)+'</p>').join('')+'</div><p>В бланке этих чертежей нет графы «Код проекта». Будет поставлен бланк '+esc(to)+', тексты штампа сохранятся. На копии чертежа проверено: код встаёт на лист.</p>',()=>{setTimeout(()=>dwWrite200(new Map(),false,to,keys),0)},'Сменить бланк и записать')
   }
   if(own.size){
    // The table of the drawings is read again: the models and the stamps of their other documents are new.
    busy('Записываю модели и их документы…')
    // The rows are made anew: the edits that were not chosen go over to them.
    const left=only?pending().filter(r=>!only.has(r.key)).map(r=>[r.key,drawPatch(r)]):[]
    $('dwBody').keepView77()
    // The other half selects its object anew and would take the table to it: the table stays where it was.
    const at=[dwGrid.scrollLeft,dwGrid.scrollTop],stay=()=>setTimeout(()=>dwGrid.scrollTo(...at),60)
    try{
     const models=await stampModels200(rows.filter(r=>own.has(r.key)),own,partial)
     drawingDrafts.delete(snapshot.project);drawingMode(false)
     await showDrawings(await readDrawings77())
     if(left.length){
      const now=remarkRows181.get(snapshot)||[]
      for(const [key,patch] of left){const r=now.find(y=>y.key===key);if(r&&!r.error)Object.assign(r.draft,patch)}
      $('dwBody').dimsChanged200?.()
     }
     stay()
     if(models.step)zones200.step=models.step
     const notes=models.noteWarning?models.noteWarning.split(' · '):[]
     busy('Делаю PDF…')
     try{
      const pdf=await zoneExport200([...new Set([...own.keys(),...models.followed||[]])],models.step||'')
      noteStatus('Модели и их документы записаны · PDF обновлены · '+pdf.made);notes.push(...pdf.bad.map(x=>'PDF · '+x))
     }catch(e){noteStatus('Модели и их документы записаны · PDF прежние');notes.push('PDF · '+e.message)}
     stay()
     if(notes.length)modal('Записано, проверьте документы','<ul>'+notes.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>')
    }catch(e){
     redraw()
     if(!paperStop200(e,again=>dwWrite200(own,again,'',only)))modal('Модели не изменены','<p class="bad">'+esc(e.message)+'</p>')
    }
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
