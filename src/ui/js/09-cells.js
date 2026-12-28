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
   return '<div class="document69"><button type="button" class="plain count85" data-problems87 hidden></button><div class="description69'+(look.drawDecimal69?' decimal69':'')+'"><span class="code69" title="'+esc(r.file)+' · Двойной щелчок — перейти к модели · Alt + двойной щелчок — правка обозначения">'+esc(code)+'</span>'+cell(p,'mark')+'<span class="name69"></span></div><div class="links69"><button type="button" class="plain dwGraph200" data-type200="draw" data-drawgraph200="'+esc(r.key)+'" title="Чертёж · граф рядом · правая кнопка — в окне" aria-label="Граф чертежа">'+typeIcon200('draw')+'</button>'+cdw+pdf+'</div></div>'+(look.drawFull70?'':'<div class="fullName76" title="'+esc(r.file)+'">'+fileDelta77(r,stem)+'.cdw</div>')+'<div class="dwChange"></div><div class="dwProblem"></div>'
  }
  if(k==='idx')return '<span class="dwNum">'+esc(valueAt(p,k))+'</span>'
   if(k==='ra')return raCell35(r)
  if(k==='stampMass')return '<span class="dwCopy dwMass" title="Масса в штампе первого листа">'+esc(r.stampMass||'—')+'</span>'
  if(k==='preview')return thumbCell(r.previewModel,true,r.pdf33)
  if(k==='state')return '<div class="dwProblem"></div>'+drawNote200(r)
  if(k==='parent')return '<input class="ownerCopy70" aria-label="Вхождение" type="text" readonly value="'+esc(valueAt(p,k))+'" title="'+esc(valueAt(p,k))+'" placeholder="—">'
  if(!Object.hasOwn(drawFields,k)&&k!==drawCode200)return esc(valueAt(p,k)||'—')
  if(r.error)return '<span title="'+esc(r.error)+'">Ошибка чтения</span>'
  if(k==='mat'&&asmDraw33(r))return '<span class="muted" title="Сборочный чертёж · материал не указывается">—</span>'
  let v=drawTarget(r,k)
  const editable='<textarea aria-label="'+drawTitles[k]+'"'+(k===drawCode200?' placeholder="вписать…"':'')+' data-row="'+i+'" data-k="'+k+'" rows="'+(k==='mark'||k===drawCode200?1:2)+'" '+(r.lock?'readonly':'')+'>'+esc(fracShow200(r.draft[k]))+'</textarea>'+(v?'<button class="plain dwSource" '+(drawCompare(v)===drawCompare(r.draft[k])&&r.draft[k]===r.original[k]?'hidden ':'')+'data-row="'+i+'" data-src="'+k+'" title="Взять из модели" '+(r.lock?'disabled':'')+'><span>'+esc(fracShow200(v))+'</span><b>↑</b></button>':'')
  return editable
 }

 let sorted110=false
 function build(){
  if(snapshot.project===sid&&initial===base77)remarkRows181.set(snapshot,rows)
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
   return '<tr '+(rows[i].pending130?'class="pending130" ':'')+'style="--level42:'+(!chosen.size&&g?g.chain.length:0)+'" data-copy="'+i+'" data-drawkey200="'+esc(rows[i].key)+'" data-side36="'+esc(rows[i].previewModel?.file||'')+'" data-preview-pdf="'+esc(rows[i].pdf33||'')+'" data-emb35="'+(rows[i].previewModel?.emb||0)+'" data-name36="'+esc(rows[i].previewModel?.name||rows[i].file)+'"><td class="dwCheck"><input type="checkbox" data-pick="'+i+'" title="Выбрать чертёж" '+(rows[i].error||(rows[i].lock&&!rows[i].opened)?'disabled':'')+'></td>'+drawKeys.map(k=>'<td '+(k==='file'?'class="file42" data-emb35="'+(rows[i].previewModel?.emb||0)+'" data-model33="'+esc(rows[i].previewModel?.file||'')+'"':'')+'>'+cell(p,k)+'</td>').join('')+'</tr>'
  }
  let html=''
  papers200=[]
  if(grouped){
   groups=activeGroups()
   for(let g of groups){
    const title=groupTitle(g)
    html+='<tr class="dwGroup'+(title.includes('tree42')?' dwTree200':'')+'" data-asm200="'+(['','root','sub'][g.chain.length]??'deep')+'"><td class="dwCheck"><input type="checkbox" data-pickgroup="'+g.id+'" title="Выбрать видимые чертежи группы"></td><td colspan="'+drawKeys.length+'">'+title+'</td></tr>'
    html+=paperSpecRows200(g.chain.at(-1),g)
    for(let i of sortedIds(g.ids,g))html+=line(i,g)+paperNoteRows200(rows[i].key,g,placements.length-1)
   }
  }else html=paperList200()+sortedIds(rows.map((_,i)=>i).filter(i=>[...owners[i]].some(relevant)),null).map(i=>line(i,null)+paperNoteRows200(rows[i].key,null,placements.length-1)).join('')
  $('dwBody').innerHTML=html+'<tr id="dwNone" hidden><td colspan="'+(drawKeys.length+1)+'">Нет документов по выбранным условиям.</td></tr>'
  lines=[...$('dwBody').querySelectorAll('tr[data-copy]')]
  for(let tr of lines)copies[tr.dataset.copy].push(tr)
  for(let t of controls())fieldMap[t.dataset.row].push(t)
  $('dwBody').querySelectorAll('.dwGroup').forEach((el,i)=>groups[i].el=el)
  bindPapers200()
  dwTable.classList.toggle('bracketed',grouped);fitDrawings(rows,placements,valueAt);drawWidths();redraw();observeThumbs($('dwBody'))
 }
 function commit(keys){
  drawKeys=look.dwKeys=keys
  if(!keys.includes(sort.key))sort={key:'',dir:1}
  for(let k in filters)if(!keys.includes(k==='mark'?'file':k))delete filters[k]
  savePrefs();build();drawQuick111()
 }
 $('dwBody').hidePreview42=()=>commit(drawKeys.filter(k=>k!=='preview'))
