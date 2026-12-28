 // «Документация»: beside the drawings the table shows the specifications of the assemblies and the notices of change (the user,
 // 2026-12-27). A specification stands first under its assembly, a notice under the document it changes. A notice that is being
 // prepared is edited here: the number of the change, the name, the number of the bureau (88-notice-groups200.js saves it). The change that
 // stands in the title block opens its notice. A specification is edited on its sheet in the other half (paperSheet200, 76-spec-live200.js).
 // The rows are not lines of the table (no data-copy): the ticks, the fields and «Применить и обновить» do not know them.
 let papers200=[],paperSign200='',paperWait200=false
 const paperKeys200=x=>layer200('dwSpecs200','dw')?(x?.spw||[]).filter(k=>snapshot.files[k]):[]
 const paperSignNow200=()=>JSON.stringify([izv200.project,izv200.groups,[...izv200.izm]])
 function paperNotes200(key){
  if((!layer200('dwIzv200','dw')&&!find200.chips.dw.has('ИЗВ'))||find200.chips.dw.has('не:ИЗВ')||izv200.project!==snapshot.project)return []
  const done=izmDone200({docs:[key]}),plan=izvOf200({docs:[key]})
  return [...(done?[{done,text:'Изм.'+done.n+' '+(done.number||'')}]:[]),...plan.map(x=>({x,text:'Изм.'+x.izm+' '+x.name+' '+x.number}))]
 }
 const paperText200=key=>drawCompare(paperNotes200(key).map(n=>n.text).join(' '))
 function paperRow200(p,attrs,cls,html){
  papers200.push(p)
  return '<tr class="paperRow200 '+cls+'" '+attrs+'><td class="dwCheck"></td><td colspan="'+drawKeys.length+'"><div class="paperLine200">'+html+'</div></td></tr>'
 }
 const izvSign200='<span class="typeIcon200" data-type200="izv" aria-hidden="true">'+typeIcon200('izv')+'</span>'+badge64('izv')
 function paperNoteRows200(key,g,j){
  return paperNotes200(key).map(({x,done})=>{
   if(done)return paperRow200({g,j,key},'data-paperdone200="'+esc(done.id||'')+'" data-paperdoc200="'+esc(key)+'" data-number200="'+esc(done.number||'')+'"','paperIzv200',izvSign200+'<span class="izvTag200 done200">Изм.'+done.n+'</span><span>Внесено</span><button type="button" class="plain" data-paper200="notice" title="Просмотр извещения в соседней половине">'+(done.number?'№ '+esc(done.number):'Номер не указан')+'</button>')
   const top=Math.min(99,Math.max(3,x.izm,...izv200.groups.flatMap(g=>g.items.map(y=>y.izm)))+1)
   return paperRow200({g,j,key},'data-izvitem200="'+esc(x.id)+'"','paperIzv200',izvSign200+'<select data-izvset200="izm" aria-label="Номер изменения" title="Номер изменения">'+Array.from({length:top},(_,n)=>'<option value="'+(n+1)+'"'+(n+1===x.izm?' selected':'')+'>Изм.'+(n+1)+'</option>').join('')+'</select><input class="name200" data-izvset200="name" maxlength="200" value="'+esc(x.name)+'" aria-label="Название извещения" title="Название извещения · готовится"><input class="number200" data-izvset200="number" maxlength="100" value="'+esc(x.number)+'" placeholder="№ из бюро" aria-label="Номер извещения" title="Номер извещения"><button type="button" data-paper200="look" title="Файл извещения в соседней половине">Просмотр</button>')
  }).join('')
 }
 function paperSpecRows200(x,g){
  return paperKeys200(x).map(key=>{
   const file=baseName77(snapshot.files[key]),pdf=snapshot.specPdf?.[key],formats=(snapshot.pdfFormats?.[pdf]||'').split(/\s+/).filter(Boolean),code=look.drawFull70?file:look.drawDecimal69?x.mark||'—':shortIndex(x)||x.mark||file
   const spec={g,key,spec:true,text:drawCompare([file,shortIndex(x),x.mark,x.name,'СП спецификация'].join(' '))}
   return paperRow200(spec,'data-paperspec200="'+esc(key)+'" data-paperowner200="'+x.id+'" title="'+esc(file)+'"','paperSpec200','<button type="button" class="plain" data-paper200="graph" title="Граф спецификации" aria-label="Граф спецификации">'+typeIcon200('spec')+'</button>'+badge64('spec')+'<span class="dwNum'+(look.drawFull70?' name200':'')+'">'+esc(code)+'</span>'+(look.drawFull70?'':'<span class="name200">'+esc(x.name)+'</span>')+
    '<button type="button" class="plain" data-paper200="open" title="Открыть SPW · '+esc(file)+'" aria-label="Открыть SPW">'+icon('doc')+'</button>'+(pdf?'<button type="button" class="plain" data-paper200="pdf" title="Открыть PDF · '+esc(baseName77(snapshot.files[pdf]))+'">'+esc(formats.length?formats[0]+(formats.length>1?' ('+formats.length+')':''):'PDF')+'</button>':'<span class="missing69" title="Нет PDF">—</span>')+
    '<button type="button" data-paper200="edit" title="Лист СП в соседней половине: строки и штамп правятся на нём">Править</button>')+paperNoteRows200(key,g,spec)
  }).join('')
 }
 // Every specification once: the list without the tree.
 function paperList200(){
  const seen=new Set()
  return initial.filter(x=>x.a&&relevant(paths.get(x.id)||{chain:[x]})).map(x=>{
   const own=paperKeys200(x).filter(k=>!seen.has(k));own.forEach(k=>seen.add(k))
   return own.length?paperSpecRows200({...x,spw:own},null):''
  }).join('')
 }
 function bindPapers200(){
  $('dwBody').querySelectorAll('.paperRow200').forEach((el,i)=>papers200[i].el=el)
  paperSign200=paperSignNow200()
 }
 // Called by refresh() before the assemblies are counted; narrow: a column filter, a chip or one of the ticks is on, they know only drawings.
 function showPapers200(q,narrow){
  const seen=new Set(),off=find200.chips.dw.has('не:Спецификации')
  let notes=0
  for(const p of papers200){
   const parent=p.spec?null:typeof p.j==='number'?lines[p.j]:p.j.el
   p.hit=p.spec?(!narrow||find200.chips.dw.has('ИЗВ')&&paperNotes200(p.key).length>0)&&!off&&(!p.g||relevant(p.g))&&(!q||p.text.includes(q)||paperText200(p.key).includes(q)):typeof p.j==='number'?parent.dataset.viewerMatch==='1':p.j.hit
   if(!p.spec&&(!layer200('dwIzv200','dw')&&!find200.chips.dw.has('ИЗВ')||find200.chips.dw.has('не:ИЗВ')))p.hit=false
   p.el.hidden=!p.hit||(p.spec?!!p.g&&(p.g.block42||folded.has(p.g.id)):parent.hidden)
   p.el.classList.remove('branchEnd')
   if(!p.hit)continue
   if(p.spec){
    seen.add(p.key)
    if(p.g)for(const a of [...p.g.anc42,p.g])a.total42.add('s:'+p.key)
   }else notes++
   if(p.g&&!p.g.last&&!p.el.hidden)p.g.last=p.el
  }
  return {specs:seen.size,notes}
 }
 // The notices came from the server or were changed in their window. A field being typed in is left alone until it is finished.
 $('dwBody').papersNew200=()=>{
  if(initial!==base77||paperSignNow200()===paperSign200)return
  if(document.activeElement?.closest('#drawingPanel textarea,#drawingPanel input:not([type=checkbox]),.paperRow200')){
   if(!paperWait200){paperWait200=true;document.activeElement.addEventListener('blur',()=>setTimeout(()=>{paperWait200=false;$('dwBody').papersNew200?.()},0),{once:true})}
   return
  }
  build()
 }
 $('dwBody').papersAgain200=()=>{if(initial===base77){build();izvNeed200()}}
 function changePaper200(el){
  const at=izvFind200(el),k=el.dataset.izvset200,v=el.value.trim()
  if(!at||!k)return
  if(k==='name'&&!v){el.value=at.x.name;return}
  at.x[k]=k==='izm'?+v:v
  // One notice may stand in several places of the tree.
  for(const same of $('dwBody').querySelectorAll('[data-izvitem200="'+at.x.id+'"] [data-izvset200="'+k+'"]'))if(same!==el)same.value=v
  paperSign200=paperSignNow200();izvSave200()
 }
 function clickPaper200(e,tr){
  const act=e.target.closest('[data-paper200]')?.dataset.paper200,key=tr.dataset.paperspec200,r=data[+tr.dataset.paperowner200]
  if(act==='notice'){
   const number=tr.dataset.number200
   return number?(markDraw200(tr),noticeLook200(number,{el:tr,x:e.clientX,y:e.clientY,doc:tr.dataset.paperdoc200})):journal200(tr.dataset.paperdone200)
  }
  if(tr.dataset.izvitem200&&!e.target.closest('input,select')){markDraw200(tr);return noticeDraftView200(tr.dataset.izvitem200,tr)}
  if(!key||e.target.closest('input,select'))return
  if(act==='graph')return showSpecGraph200(key)
  if(act==='open')return openFile(key)
  if(act==='pdf')return openFile(snapshot.specPdf[key])
  markDraw200(tr);paperSheet200(r,key,act==='edit')
 }
 function menuPaper200(e,tr){
  const key=tr.dataset.paperspec200,id=tr.dataset.izvitem200,r=data[+tr.dataset.paperowner200]
  if(e.target.closest('input'))return
  if(key)return openMenu(e,'Спецификация',[['Править на листе',()=>paperSheet200(r,key,true)],null,...paperMenu200(r,key)],'spw',{r,key})
  if(id)return openMenu(e,'Извещение',[['Просмотр',()=>noticeDraftView200(id,tr)],['Выпустить CDW и PDF…',()=>issueNotice200(id)],['Править извещение…',()=>izvEdit200(id)],['Проверочный PDF…',()=>izvProof200(id)],['Все извещения…',()=>izvOpen200('all',id)]])
  return openMenu(e,'Извещение',[['Просмотр',()=>noticeLook200(tr.dataset.number200,{el:tr,x:e.clientX,y:e.clientY,doc:tr.dataset.paperdoc200}),!tr.dataset.number200],['Файл извещения…',()=>openNotice200(tr.dataset.number200,{x:e.clientX,y:e.clientY,open:false,doc:tr.dataset.paperdoc200}),!tr.dataset.number200],['Сверка извещений…',()=>journal200(tr.dataset.paperdone200)]])
 }
 // The lines are as wide as the part of the table that is seen.
 dwGrid.paperSize200??=new ResizeObserver(()=>dwGrid.style.setProperty('--paperW200',Math.max(240,dwGrid.clientWidth-($('dwHead').cells[0]?.offsetWidth||36)-8)+'px'))
 dwGrid.paperSize200.observe(dwGrid)
 setTimeout(()=>izvNeed200(),0)
