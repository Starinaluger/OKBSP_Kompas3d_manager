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
     const results=[],wrote=[]
     try{
      for(const edit of edits.values()){
       busy('Замена текста · '+(done+1)+' / '+edits.size)
       try{
        const result=await request('/cdw',{edits:[edit]})
        const item=result.items?.[0]
        if(!item||item.error)throw Error(item?.error||'Запись не подтверждена')
        const line=[edit.file,'Записано и проверено'+(result.warning?' · '+result.warning:'')]
        results.push(line);wrote.push([edit.key,result.step,line]);zones200.step=''
        const row=rows.find(row=>row.key===item.key)
        if(row){
         track71(savedKey(row),row,item.version,edit.patch)
         row.dimensions200=item.dimensions200;row.version=item.version;row.opened=false;row.stampMass=item.stampMass;row.continued=item.continued
         row.original={...item.fields};row.draft={...item.fields};row.failed=''
         savedDrawings.set(savedKey(row),item.version)
        }
       }catch(error){results.push([edit.file,'Ошибка · '+error.message])}
       done++
      }
      // Each drawing is its own step of the history, so its PDF is made with that step.
      for(const [i,[key,step,line]] of wrote.entries()){
       busy('Делаю PDF · '+(i+1)+' / '+wrote.length)
       try{const pdf=await zoneExport200([key],step||'');line[1]+=pdf.made?' · PDF обновлён':' · PDF не сделан · '+pdf.bad.join('; ')}
       catch(e){line[1]+=' · PDF не сделан · '+e.message}
      }
      drawUndo=[]
      pdfRevision132++
      redraw();updateDock36($('dwBody'),true)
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
