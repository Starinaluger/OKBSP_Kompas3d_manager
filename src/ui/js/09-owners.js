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
  // The drawing of an assembly opens its own group, the drawings of parts are in the group of their assembly.
  let g=group(x.a?x.id:x.parent??x.id)
  g.ids.add(i);owners[i].add(g)
  if(shortIndex(x))indices[i].add(shortIndex(x))
 }
 // An assembly without a drawing still has its specification to show (09-papers200.js).
 for(const x of initial)if(x.a&&x.spw?.some(k=>snapshot.files[k]))group(x.id)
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
 // A grey row from the cache gets the data read now and becomes normal. Rows that are not grey stay as they are.
 // While a field is being edited the table waits: build() would take the cursor away.
 let merge130=[]
 $('dwBody').merge130=items=>{
  merge130.push(...items)
  if(document.activeElement?.closest('#drawingPanel textarea,#drawingPanel input:not([type=checkbox])')){
   document.activeElement.addEventListener('blur',()=>setTimeout(()=>$('dwBody').merge130([]),0),{once:true});return false
  }
  let n=0
  for(const item of merge130.splice(0)){
   const i=rows.findIndex(r=>r.key===item.key)
   if(i<0||!rows[i].pending130)continue
   rows[i]=drawingRows([item])[0];n++
  }
  if(n)build()
  return rows.some(r=>r.pending130)
 }
 $('dwBody').pending130=()=>rows.filter(r=>r.pending130).length
 // The rows closed for editing, and their new data: the edits of the other rows stay (dwUnlock200, 10-tabs-home.js).
 $('dwBody').locked200=()=>initial===base77?rows.filter(r=>r.lock&&!r.pending130&&!Object.keys(drawPatch(r)).length).map(r=>({key:r.key,file:r.file,lock:r.lock})):[]
 $('dwBody').reread200=items=>{
  let n=0
  for(const item of items){
   const i=rows.findIndex(r=>r.key===item.key)
   if(i<0||!rows[i].lock||rows[i].pending130||Object.keys(drawPatch(rows[i])).length||rows[i].lock===item.lock&&rows[i].version===item.version)continue
   rows[i]=drawingRows([item])[0];n++
  }
  if(n)build()
  return n
 }
 $('dwBody').keepView77=()=>{
  if(initial!==base77||snapshot.project!==sid)return
  const uids=set=>new Set([...set].map(id=>id<0?'-':initial[id]?.uid).filter(Boolean))
  drawingViews77.set(sid,{checked:new Set([...checked].map(i=>rows[i].key)),query:$('dwQuery').value,only:$('dwOnly').checked,editedOnly:$('dwEditedOnly').checked,
   filters,folded:uids(folded),structure:uids(structure42),chosen:new Set(initial.filter(x=>chosen.has(identity(x))).map(x=>x.uid)),nested,sort,
   top:dwGrid.scrollTop,left:dwGrid.scrollLeft,stamp:snapshot.stamp,items:$('dwBody').items77()})
 }
 function relevant(g){
  return (!narrow200()||identity(g.chain.at(-1))===narrow200())&&(!chosen.size||(nested?g.chain:[g.chain.at(-1)]).some(p=>chosen.has(identity(p))))
 }
 // The assembly chosen in the other half: only its block (48-spec-notes200.js).
 function narrow200(){const a=drawArea200();return a&&identity(a)}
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
  let rect=(!$('dwOwners').offsetWidth&&toolAt200('dwOwners')||$('dwOwners')).getBoundingClientRect()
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
   return '<div class="dwPath tree42" style="background-size:'+(d*20)+'px 100%;padding-left:'+(d*20+5)+'px" title="'+esc(g.path)+'"><button class="plain fold42" data-group="'+g.id+'" title="Свернуть или раскрыть · или двойной щелчок по строке"></button>'+icon('tree')+'<span class="dwNum">'+esc(x?shortIndex(x):'')+'</span><strong>'+esc(x?.name||'Без сборки')+'</strong><b class="dwGroupTotal"></b></div>'
  }
  if(g.sources?.length>1){
   let x=g.chain.at(-1)
   return '<div class="dwPath"><button class="plain fold42" data-group="'+g.id+'" title="Свернуть или раскрыть · или двойной щелчок по строке"></button>'+'<span class="dwNum">'+esc(shortIndex(x))+'</span>'+'<button class="plain" data-group="'+g.id+'">'+esc(x?.name||'Без сборки')+'</button><b class="dwGroupTotal"></b><details class="dwRoutes"><summary>Пути вхождения · '+g.sources.length+'</summary>'+g.sources.map(a=>'<div class="dwCopy">'+esc(a.path)+'</div>').join('')+'</details></div>'
  }
  return '<div class="dwPath"><button class="plain fold42" data-group="'+g.id+'" title="Свернуть или раскрыть · или двойной щелчок по строке"></button>'+g.chain.map(x=>'<div class="dwNode">'+'<span class="dwNum">'+esc(shortIndex(x))+'</span>'+'<button class="plain" data-group="'+g.id+'">'+esc(x?.name||'Без сборки')+'</button></div>').join('<span>›</span>')+'<b class="dwGroupTotal"></b></div>'
 }


