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
  // Without sorting the drawing of the assembly itself comes first in its group.
  if(!sort.key){
   const own=i=>!!g&&g.id>=0&&!!initial[g.id]?.a&&initial[g.id].docs.includes(rows[i].key)
   return [...list.filter(own),...list.filter(i=>!own(i))]
  }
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
  const key200=narrow200(),more200=new Set(),find=q&&$('dwQuery').value.trim().toLowerCase(),models=find||find200.chips.dw.size?drawModels200():null
  let focused=document.activeElement?.closest('#dwBody tr')
  let filtering=chosen.size||chipsOn200(find200.chips.dw).length||!!q||!!active||$('dwOnly').checked||$('dwEditedOnly').checked
  if(!filtering)eyeFold200(folded,true)
  groups.forEach(g=>{g.el.classList.toggle('eyeOff200',!!eyeBranch200(data[g.id]));g.count=0;g.last=null;g.total42=new Set();g.anc42=chosen.size||narrow200()?[]:g.chain.slice(0,-1).map(x=>groups.find(a=>a.id===x?.id)).filter(Boolean);g.block42=g.anc42.some(a=>folded.has(a.id)&&!structure42.has(a.id))})
  placements.forEach((p,j)=>{
   let r=rows[p.i],tr=lines[j]
   const own200=p.g?relevant(p.g):[...owners[p.i]].some(relevant)
   const own=matchesText(p,r,q,words)||!!q&&paperText200(r.key).includes(q),place=find&&!own?drawWhere200(r,tr,models,find):''
   if(place)tr.dataset.where200=place;else delete tr.dataset.where200
   let hit=tr===focused||(own200||key200&&filtering)&&(pinned77.has(r.key)||(!$('dwOnly').checked||tr.dataset.warn==='1')&&(!$('dwEditedOnly').checked||tr.classList.contains('dwEdited'))&&(own||!!place)&&drawChip200(r,tr,models)&&Object.entries(filters).every(([k,f])=>passes(p,k,f)))
   if(hit&&!own200&&tr!==focused){more200.add(p.i);hit=false}
   tr.style.setProperty('--level42',!chosen.size&&!key200&&p.g?p.g.chain.length:0)
   tr.dataset.viewerMatch=hit?'1':'0'
   tr.viewerOwners=(p.g?(p.g.sources||[p.g]):[...owners[p.i]].filter(relevant)).map(g=>g.chain.at(-1)?.id)
   if(hit){visible.add(p.i);if(p.g){p.g.count++;for(let a of [...p.g.anc42,p.g])a.total42.add(p.i)}}
   tr.hidden=!hit||!!(p.g&&(p.g.block42||folded.has(p.g.id)))
   tr.classList.remove('branchEnd')
   if(!tr.hidden&&p.g)p.g.last=tr
  })
  const docs200=showPapers200(q,!!active||!!chipsOn200(find200.chips.dw).length||$('dwOnly').checked||$('dwEditedOnly').checked)
  for(let g of groups){
   g.el.hidden=!g.total42.size||g.block42;g.el.classList.toggle('collapsed',!g.last)
   if(g.last)g.last.classList.add('branchEnd')
   g.el.querySelector('button').setAttribute('aria-expanded',String(!folded.has(g.id)))
   g.el.querySelector('button').textContent=folded.has(g.id)?'▸':'▾'
   g.el.querySelector('.dwGroupTotal').textContent=g.total42.size
  }
  const endings=new Map(),order200=papers200.length?[...$('dwBody').rows].filter(tr=>!tr.matches('.dwGroup')&&tr.id!=='dwNone'):lines
  const group200=new Map([...placements.map((p,j)=>[lines[j],p.g]),...papers200.map(p=>[p.el,p.g])])
  for(const p of papers200){p.el.style.setProperty('--level42',!chosen.size&&!key200&&p.g?p.g.chain.length:0);p.el.classList.toggle('after200',!p.spec&&!!p.g?.last&&p.g.last!==p.el&&!!(p.g.last.compareDocumentPosition(p.el)&4))}
  for(let j=order200.length-1;j>=0;j--){
   const tr=order200[j],group=group200.get(tr)
   if(tr.hidden||!group||chosen.size||key200){tr.style.removeProperty('--branches55');continue}
   const rails=group.chain.map((owner,depth)=>{
    const end=!endings.has(owner.id)
    endings.set(owner.id,true)
    return 'linear-gradient(var(--ui-accent),var(--ui-accent)) '+(6+depth*8)+'px top/1px '+(end?'55%':'100%')
   })
   tr.style.setProperty('--branches55',rails.join(','))
  }
  for(const i of visible)more200.delete(i)
  scope200.moreDraw=more200.size;syncHalves190()
  let toggle=$('dwFoldAll')
  toggle.hidden=false
  toggle.disabled=!visible.size&&!docs200.specs
  toggle.title=grouped?'ЛКМ — сборки · СКМ — карточки чертежей':'Свернуть или развернуть карточки чертежей'
  toggle.textContent=groups.some(g=>g.total42.size&&!folded.has(g.id))?'Свернуть все':'Развернуть все'
  if(!grouped)toggle.textContent=lines.some(t=>!t.hidden&&!t.classList.contains('compact71'))?'Свернуть все':'Развернуть все'
  const cards=lines.filter(t=>t.dataset.viewerMatch==='1')
  showSqueeze104('dwFoldAll',cards.length>0&&cards.every(t=>compact71.has(savedKey(rows[+t.dataset.copy]))),cards.length>0)
  $('dwClear').hidden=!filtering&&!find200.chips.dw.size
  $('dwNone').hidden=!!visible.size||!!docs200.specs
  $('dwHead').querySelectorAll('[data-filter]').forEach(b=>b.classList.toggle('active',!!filters[b.dataset.filter]||b.dataset.filter==='file'&&!!filters.mark))
  paintChecks()
  let n=pending().length
  // For «Изменения» (99-project-center.js): one field back, or the writing of the chosen drawings only.
  if(n)drawingDrafts.set(sid,{rows,dirty:n,save:keys=>dwAsk200(keys),restoreField(r,k,value=r.original[k]){
   const i=rows.indexOf(r)
   if(i<0)return
   drawUndo.push([[i,k,r.draft[k]]])
   r.draft[k]=value
   if(!drawingDrafts.has(sid)&&pending().length)drawingDrafts.set(sid,this)
   if(drawShown200()&&remarkRows181.get(snapshot)===rows){updateLine(r,i);refresh()}
   else if(!pending().length)drawingDrafts.delete(sid)
   else drawingDrafts.get(sid).dirty=pending().length
  }})
  else drawingDrafts.delete(sid)
  drawBadge();centerBadge200()
  info.textContent='Чертежей '+visible.size+' из '+rows.length+' · Проверить '+[...visible].filter(i=>flags(rows[i])).length+' · Изменено '+n+(docs200.specs?' · СП '+docs200.specs:'')+(docs200.notes?' · Извещений '+docs200.notes:'')
  $('dwRevert72').disabled=!n
  $('dwSave').disabled=!n
  $('dwSave').textContent='Применить и обновить · '+n
  scheduleTT()
 }
 $('dwQuery').value=view?.query||'';$('dwOnly').checked=!!view?.only;$('dwEditedOnly').checked=!!view?.editedOnly;status.textContent=session?'Возвращены несохранённые правки':''
