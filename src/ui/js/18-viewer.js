let wide45=null
function viewerEntries(body){
 const drawings=body===$('dwBody'), specs=body===$('specRows')
 const live=[...body.rows]
 const keyOf=d=>JSON.stringify([d.id??null,d.owner42??null,d.spec??d.spw42??null].map(v=>v==null?null:String(v)))
 const nodeByKey=new Map(live.map(tr=>[keyOf(tr.dataset),tr]))
 const fromRow=attrs=>nodeByKey.get(keyOf(attrs))||{dataset:attrs}
 if(specs)return (body.viewerSpecs||[]).map(({r,key})=>({
  model:r, id:'s:'+r.id+':'+key, tr:fromRow({owner42:r.id,spec:key}),
  name:(snapshot.files[key]||'').split(/[\\/]/).pop()
 }))
 if(drawings){
  const entries=new Map()
  for(const tr of live.filter(tr=>tr.dataset.viewerMatch==='1')){
   const item=body.item45(+tr.dataset.copy)
   for(const owner of tr.viewerOwners||[undefined]){
    const model=data[owner]||(!tr.viewerOwners?.length?item.previewModel:null)
    const id='d:'+tr.dataset.copy+':'+(owner??model?.id??'')
    if(!entries.has(id)||entries.get(id).tr.hidden)entries.set(id,{id,tr,model,owner,item,name:item.draft.name||item.file})
   }
  }
  return [...entries.values()]
 }
 if(filters.quick?.has(7)){
  return (body.viewerModels||[]).flatMap(r=>(r.spw||[]).map(key=>({
   id:'extra:'+r.id+':'+key,model:r,tr:fromRow({spw42:key,owner42:r.id}),
   name:snapshot.files[key]?.split(/[\\/]/).pop()||'СП'
  })))
 }
 return (body.viewerModels||[]).map(r=>({
  model:r,tr:fromRow({id:r.id}),id:'m:'+r.id,name:r.name
 })).concat(live.filter(tr=>tr.dataset.spw42).map(tr=>({
  tr,id:'extra:'+tr.dataset.spw42+':'+tr.rowIndex, model:data[tr.dataset.owner42],name:model36(tr).name
 })))
}

async function printPdfs74(entries){
 if(document.body.classList.contains('busy')||$('dlg').open)return
 return printFiles112(entries.map(e=>({name:e.name,key:e.item?.pdf33||model36(e.tr)?.pdf?.[0]})))
}
// list: {name, key of a project file or path inside the project folder}
async function printFiles112(list){
 if(document.body.classList.contains('busy')||$('dlg').open)return
 releasePdfs200(list,()=>printNow200(list))
}
async function printNow200(list){
 if(document.body.classList.contains('busy')||$('dlg').open)return
 const ready=x=>x.path||snapshot.files[x.key],files=[...new Map(list.filter(ready).map(x=>[x.path||x.key,x])).values()],missing=list.filter(x=>!ready(x))
 const keys=files.filter(x=>!x.path).map(x=>x.key),paths=files.filter(x=>x.path).map(x=>x.path)
 const absent=missing.length?'<p class="muted" title="'+esc(missing.map(e=>e.name).join('\n'))+'">Без PDF, будут пропущены · '+missing.length+'</p>':''
 if(!files.length)return modal('Печать',list.length?'<p>У выбранных документов нет PDF.</p>':'<p>Выберите документы для печати.</p>')
 let info
 try{info=await request('/print',{list:true})}catch(e){return modal('Печать','<p>'+esc(e.message)+'</p>')}
 if(!info.printers.length)return modal('Печать','<p>В Windows не найдены принтеры.</p>')
 const saved=look.print74||{},current=info.printers.includes(saved.printer)?saved.printer:info.default
 const formats=key=>(snapshot.pdfFormats?.[key]||'').trim().split(/\s+/).filter(Boolean)
 const option=(value,title,on)=>'<option value="'+esc(value)+'" '+(on?'selected':'')+'>'+esc(title)+'</option>'
 const order=['A4','A3','A2','A1','A0'],kinds=[...order,'other']
 const maps={...saved.maps}
 let papers=null,turn=0
 const allowed=kind=>(papers||[]).filter(p=>kind==='A4'?p==='A4':p!=='A5'&&(kind==='other'||order.indexOf(p)<=order.indexOf(kind)))
 async function loadPapers(){
  const printer=$('printer74').value,mine=++turn
  papers=null;$('ok').disabled=true;$('error').textContent=''
  $('sizes74').innerHTML='<small class="muted">Читаю форматы принтера…</small>'
  try{
   const result=await request('/print',{papers:true,printer})
   if(mine!==turn||!$('sizes74'))return
   papers=result.papers
   $('sizes74').innerHTML=kinds.map(kind=>{
    const list=allowed(kind),wanted=maps[printer]?.[kind],on=list.includes(wanted)?wanted:list.at(-1)
    return '<label>'+(kind==='other'?'Другие (A4×3…)':kind)+'<select data-size74="'+kind+'" '+(list.length?'':'disabled')+'>'+(list.length?list.map(p=>option(p,'на '+p,p===on)).join(''):'<option value="">нет бумаги</option>')+'</select></label>'
   }).join('')
   $('ok').disabled=false
  }catch(e){if(mine===turn&&$('sizes74')){$('sizes74').innerHTML='';$('error').textContent='Принтер не отвечает. '+e.message}}
 }
 modal('Печать · '+files.length+' PDF','<div id="print74"><label>Принтер<select id="printer74">'+info.printers.map(p=>option(p,p+(p===info.default?' · по умолчанию':''),p===current)).join('')+'</select></label><label>Копий<input class="edit" id="copies74" type="number" min="1" max="20" value="1"></label><b>Формат листа → бумага</b><div id="sizes74"></div></div>'+absent+'<div class="review">'+files.map(x=>'<p>'+esc((x.path||snapshot.files[x.key]).split(/[\\/]/).pop())+' <small class="muted">'+esc(x.path?'':formats(x.key).join(' '))+'</small></p>').join('')+'</div>',()=>{
  const printer=$('printer74').value,copies=Number($('copies74').value)
  if(!Number.isInteger(copies)||copies<1||copies>20){$('error').textContent='Укажите от 1 до 20 копий';return false}
  if(!papers)return false
  const sizes=Object.fromEntries([...document.querySelectorAll('[data-size74]')].filter(x=>x.value).map(x=>[x.dataset.size74,x.value]))
  maps[printer]=sizes;look.print74={printer,maps};savePrefs()
  setTimeout(()=>task('Отправляю на печать…',async()=>{
   const result=await request('/print',{keys,paths,printer,sizes,copies,view:paths.length&&inFolder111()?files111.view:'',free:!!paths.length&&free111})
   modal(result.errors.length?'Печать · есть ошибки':'Отправлено на печать','<p>Документов · '+result.done.length+' · Листов · '+result.sheets+'</p><p class="muted">'+esc(printer)+'</p>'+(result.errors.length?'<div class="review">'+result.errors.map(x=>'<p class="err">'+esc(x)+'</p>').join('')+'</div>':''))
  }),0)
 },'Печатать')
 $('printer74').onchange=loadPapers
 loadPapers()
}
function viewerNavigation(body,start,wrap,display,onMarks=()=>{}){
 const rail=wrap.querySelector('.rail45'), list=$('list45')
 const kind=body.id
 const saved=(look.viewerNav??={})[kind]??={}
 let flatView=saved.flat===true, decimal=saved.decimal??!!look.decimal60
 let sort='',direction=-1, branch=null, active=null
 const foldedBranches=new Set()
 const counts=document.createElement('div')
 counts.className='viewerCounts'
 rail.append(counts)
 let quick=null
 const originals=viewerEntries(body)
 // Marks start from a multiple selection in the table and stay independent of it afterwards.
 const marked=new Set(),batch74=scope42(false)
 for(const e of originals){
  const on=e.item?batch74.drawKeys.includes(e.item.key):kind==='specRows'?batch74.specs.includes(e.tr.dataset.spec):e.tr.dataset.spw42?!!e.tr.querySelector?.('[data-sp42]')?.checked:selected.has(e.model?.id)
  if(on)marked.add(e.id)
 }
 if(marked.size<2)marked.clear()
 let lastMark=null
 const viewerModels71=new Map([...$('rows').rows].filter(t=>t.dataset.id!=null).map(t=>[+t.dataset.id,t]))
 const candidates=[]
 const ownersInView=new Set()
 const drawnKeys=new Set(originals.map(e=>e.item?.key).filter(Boolean))
 if(drawnKeys.size)for(const r of data)if(r.docs?.some(key=>drawnKeys.has(key)))ownersInView.add(r.id)
 if(kind==='specRows')for(const e of originals)if(e.model)ownersInView.add(e.model.id)
 if(kind==='specRows')for(const r of data)if(ownersInView.has(r.parent))ownersInView.add(r.id)
 for(const entry of originals){
  if(entry.model)ownersInView.add(entry.model.id)
 }
 for(const r of data){
  if(!ownersInView.has(r.id))continue
  if(r.a||r.type==='Деталь'){
   const tr=viewerModels71.get(r.id)||{dataset:{id:r.id}}
   candidates.push({model:r,tr,id:'m:'+r.id,name:r.name,modelEntry:true})
  }
  for(const key of r.spw||[]){
   if(!snapshot.files[key])continue
   const tr={dataset:{owner42:r.id,spec:key,spw42:key}}
   candidates.push({model:r,tr,id:'s:'+r.id+':'+key,name:model36(tr).name,specKey:key})
  }
 }
 const categories=[['Сборок',e=>e.modelEntry&&quickMatch(e.model,0)],['Деталей',e=>e.modelEntry&&quickMatch(e.model,1)],['СП',e=>!!e.specKey]]
 const buttons=categories.map(([label],index)=>{
  const button=document.createElement('button')
  button.className='quick plain'
  button.onclick=()=>{
   quick=quick===index?null:index
   arrange(true)
  }
  counts.append(button)
  return button
 })
 function filteredEntries(){
  const allowed=branch===null?null:branchIds60(branch)
  const inBranch=e=>!allowed||allowed.has(e.model?.id)
  const subsets=categories.map(([,match])=>candidates.filter(e=>match(e)&&inBranch(e)))
  buttons.forEach((button,j)=>{
   const count=new Set(subsets[j].map(e=>e.specKey||e.model.file)).size
   button.disabled=!count&&quick!==j
   button.innerHTML=categories[j][0]+' <strong>'+count+'</strong>'
   button.setAttribute('aria-pressed',String(quick===j))
  })
  return quick===null?originals:subsets[quick]
 }

 let all=originals
 const byParent=new Map(), headers=new Map()
 const code=entry=>{
  const r=entry.model
  const idx=entry.item?(shortIndex({idx:entry.item.file.split(/[\\/]/).pop().replace(/\.cdw$/i,'')})||shortIndex(r||{})):r?shortIndex(r)||r.idx:''
  return {idx,mark:entry.item?.draft.mark??r?.mark}
 }
 const persist=()=>{
  Object.assign(saved,{decimal,flat:flatView&&!sort})
  savePrefs()
 }
 const nav=document.createElement('div')
 nav.className='viewerControls'
 nav.innerHTML='<button type="button" aria-label="Переключить дерево и список"></button><select aria-label="Вхождение" title="Вхождение"><option value="">Все сборки</option></select><label class="ownAsm130" title="При открытии просмотра в списке сразу сборка, в которую входит выбранная строка"><input type="checkbox"'+(saved.ownAsm130?' checked':'')+'> Смотреть сборку</label>'
 rail.prepend(nav)
 const [toggle,owner]=nav.children
 list.innerHTML='<table class="viewerTable"><colgroup><col><col></colgroup><thead><tr><th><input type="checkbox" data-mark-all title="Отметить все видимые"><button type="button" data-code>Обозначение</button><button type="button" data-sort="idx" aria-label="Сортировать по внутреннему индексу">↕</button><i class="resize"></i></th><th><button type="button" data-sort="name">Наименование</button><i class="resize"></i></th></tr></thead><tbody></tbody></table>'
 const table=list.firstElementChild, rows=table.tBodies[0], cols=[...table.querySelectorAll('col')]
 const widths=saved.widths??={}
 function size(){
  const available=list.clientWidth||rail.clientWidth
  const first=widths[0]??Math.max(92,available*.50)
  const second=widths[1]??Math.max(92,available-first-1)
  cols[0].style.width=first+'px';cols[1].style.width=second+'px'
  table.style.width=first+second+'px'
 }
 table.querySelectorAll('.resize').forEach((grip,j)=>{
  grip.title='Изменить ширину · Двойной щелчок — авто'
  grip.onpointerdown=e=>{
   if(e.button!==0)return
   e.preventDefault()
   const x=e.clientX, width=grip.parentNode.getBoundingClientRect().width
   grip.setPointerCapture(e.pointerId)
   grip.onpointermove=event=>{widths[j]=Math.max(92,width+event.clientX-x);size()}
   const finish=()=>{grip.onpointermove=null;saved.widths=widths;persist()}
   grip.onlostpointercapture=finish
  }
  grip.ondblclick=()=>{delete widths[j];size();persist()}
 })
 const observer=new ResizeObserver(size);observer.observe(list)
 size()
 function add(parent,entry){
  if(!byParent.has(parent))byParent.set(parent,[])
  byParent.get(parent).push(entry)
 }
 function rebuild70(){
 byParent.clear();headers.clear()
 for(const entry of all){
  const r=entry.model
  const isAssembly=r?.a&&entry.id.startsWith('m:')
  if(isAssembly){entry.assembly=true;headers.set(r.id,entry)}
  const parent=entry.owner??(isAssembly||entry.id.startsWith('m:')?r?.parent:r?.a?r.id:r?.parent)
  add(parent??null,entry)
  for(let node=data[parent];node;node=data[node.parent]){
   if(!headers.has(node.id)){
    const header={id:'a:'+node.id,model:node,name:node.name,assembly:true}
    headers.set(node.id,header)
    add(node.parent??null,header)
   }
  }
 }
 // A visible assembly can replace a contextual assembly created while reading document rows.
 for(const [parent,entries] of byParent){
  const unique=new Set()
  byParent.set(parent,entries.filter(entry=>{
   if(entry.assembly&&headers.get(entry.model.id)!==entry)return false
   if(unique.has(entry.id))return false
   unique.add(entry.id);return true
  }).sort((a,b)=>(a.model?.id??Infinity)-(b.model?.id??Infinity)))
 }
 }
 rebuild70()
 for(const [id,entry] of [...headers].sort(([a],[b])=>a-b)){
  const r=entry.model
  owner.add(new Option('　'.repeat(modelDepth64(r))+(r.name||shortIndex(r)||r.mark),id))
 }
 // The assembly chosen in «Все сборки» is kept by uid (look.viewerNav[kind].branch) and comes back at the next opening;
 // in another project, or when the assembly is gone, the list starts with all assemblies.
 const kept=[...headers].find(([,entry])=>entry.model?.uid&&entry.model.uid===saved.branch)
 if(kept){branch=kept[0];owner.value=String(kept[0])}
 // «Смотреть сборку» (saved.ownAsm130): the list starts with the assembly that holds the row the view was opened from
 // (the nearest one up the tree that is in «Все сборки»); the main assembly gives all of them.
 const ownBox=nav.querySelector('.ownAsm130 input')
 function ownAssembly130(){
  // A row of a specification belongs to its own assembly (data-owner42), a model row to its parent.
  let id=start?.dataset?.owner42!=null?Number(start.dataset.owner42):all.find(e=>e.tr===start)?.model?.parent
  while(id!=null&&!headers.has(id))id=data[id]?.parent
  return id??null
 }
 if(ownBox.checked){
  const id=ownAssembly130()
  branch=id;owner.value=id===null?'':String(id)
 }
 ownBox.onchange=()=>{saved.ownAsm130=ownBox.checked||undefined;savePrefs();if(ownBox.checked){const id=ownAssembly130();owner.value=id===null?'':String(id);owner.onchange()}}
 let visible=[],syncMarks
 function arrange(branchChanged=false){
  all=filteredEntries();rebuild70()
  const selected=branch===null?null:headers.get(branch)
  const children=id=>{
   const entries=byParent.get(id)||[]
   return branchOrder(entries.map(entry=>({type:entry.model?.type,entry}))).map(({entry})=>entry)
  }
  const lines=[]
  function visit(entry,rails,hiddenByParent=false){
   const kids=entry.assembly?children(entry.model.id):[]
   if(!hiddenByParent)lines.push({entry,rails,kids})
   if(!foldedBranches.has(entry.id))kids.forEach((child,j)=>visit(child,[...rails,j===kids.length-1],hiddenByParent))
  }
  if(flatView){
   const group=selected?new Set([selected.model.uid,'+']):null
   const filtered=all.filter(e=>!group||e.model&&(e.model.id===branch||ownerMatch44(e.model,group)))
   if(sort)filtered.sort((a,b)=>{
    const x=sort==='idx'?code(a).idx:a.name,y=sort==='idx'?code(b).idx:b.name
    return !x||!y?Number(!x)-Number(!y):direction*collator60.compare(x,y)
   })
   filtered.forEach(entry=>lines.push({entry,rails:[],kids:[]}))
  }else if(selected)visit(selected,[])
  else children(null).forEach(entry=>visit(entry,[]))
  visible=lines.map(x=>x.entry).filter(e=>e.tr)
  toggle.innerHTML=icon(flatView?'list':'tree')+(flatView?'Список':'Дерево')
  const sortButton=table.querySelector('[data-sort=idx]')
  sortButton.textContent=sort==='idx'?(direction<0?'↓':'↑'):'↕'
  table.querySelector('[data-sort=name]').textContent='Наименование'+(sort==='name'?(direction<0?' ↓':' ↑'):'')
  rows.innerHTML=lines.map(({entry,rails,kids},j)=>{
   const {idx,mark}=code(entry)
   const text=(decimal?mark:entry.item?idx:entry.model?filenameColumn(entry.model):idx)||'—'
   const draw=!!entry.item,spec=!!(entry.tr?.dataset.spec||entry.tr?.dataset.spw42)
   const badge=icon(entry.assembly?'tree':draw||spec?'doc':'box')
   const fold=kids.length?'<button class="plain treeSlot64" data-view-fold aria-expanded="'+!foldedBranches.has(entry.id)+'" aria-label="Переключить ветку">'+icon(foldedBranches.has(entry.id)?'right':'down')+'</button>':'<i class="treeSlot64"></i>'
   const changed=entry.item?[decimal?'mark':null,'name'].filter(Boolean).some(k=>propertyChanged(entry.item.draft,entry.item.original,k)):propertyChanged(entry.model,initial[entry.model?.id],decimal?'mark':'idx')
   const nameChanged=entry.item?propertyChanged(entry.item.draft,entry.item.original,'name'):propertyChanged(entry.model,initial[entry.model?.id],'name')
   return '<tr data-view-row="'+j+'"'+(entry.assembly?assemblyAppearance64(entry.model,modelDepth64(entry.model)):'')+'><td class="'+(changed?'changed':'')+'" title="'+esc([idx,mark,baseName77(entry.model?.filename)].filter(Boolean).join(' · '))+'"><div class="branch">'+(entry.tr?'<input type="checkbox" data-mark '+(marked.has(entry.id)?'checked':'')+' title="Отметить для печати · Пробел — текущий файл · Shift + щелчок или пробел — диапазон">':'<i class="markSlot74"></i>')+(!flatView?railMarkup64(rails)+fold:'')+'<span class="modelSlot64">'+badge+'</span><span class="viewerText">'+esc(text)+'</span></div></td><td class="'+(nameChanged?'changed':'')+'" title="'+esc(entry.name||'')+'">'+esc(entry.name||'—')+'</td></tr>'
  }).join('')
  rows.onclick=e=>{
   const tr=e.target.closest('tr[data-view-row]')
   if(!tr)return
   const {entry,kids}=lines[+tr.dataset.viewRow]
   if(e.target.matches('[data-mark]')){
    const at=visible.indexOf(entry),from=e.shiftKey?visible.findIndex(x=>x.id===lastMark):-1
    for(const x of from<0?[entry]:visible.slice(Math.min(at,from),Math.max(at,from)+1))e.target.checked?marked.add(x.id):marked.delete(x.id)
    lastMark=entry.id;syncMarks()
    return
   }
   if(e.target.closest('[data-view-fold]')||!entry.tr&&kids.length){
    if(foldedBranches.has(entry.id))foldedBranches.delete(entry.id)
    else foldedBranches.add(entry.id)
    arrange()
   }else if(entry.tr)select(entry)
  }
  syncMarks=()=>{
   for(const tr of rows.rows){const box=tr.querySelector('[data-mark]');if(box)box.checked=marked.has(lines[+tr.dataset.viewRow].entry.id)}
   const on=visible.filter(e=>marked.has(e.id)).length,every=table.querySelector('[data-mark-all]')
   every.checked=on>0&&on===visible.length;every.indeterminate=on>0&&on<visible.length
   onMarks(marked.size)
  }
  syncMarks()
  function select(entry){
   active=entry
   const idx=lines.findIndex(x=>x.entry===entry)
   rows.querySelector('.active')?.classList.remove('active')
   const row=rows.rows[idx]
   if(row){row.classList.add('active');row.scrollIntoView({block:'nearest',inline:'nearest'})}
   display(entry.tr,visible.indexOf(entry),visible.length)
  }
  if(visible.includes(active))select(active)
  else if(active&&visible.length===0){active=null;display(null,-1,0)}
  else if(active&&!branchChanged)display(active.tr,-1,visible.length)
  else if(visible.length)select(visible.find(e=>e.tr===start)||visible.find(e=>e.model?.id===Number(start?.dataset.owner42))||visible[0])
  else display(null,-1,0)
  step=delta=>{
   if(!visible.length)return
   select(visible[Math.max(0,Math.min(visible.length-1,visible.indexOf(active)+delta))])
  }
 }
 let step
 table.querySelector('[data-mark-all]').onclick=e=>{
  for(const x of visible)e.target.checked?marked.add(x.id):marked.delete(x.id)
  syncMarks()
 }
 toggle.onclick=()=>{flatView=!flatView;sort='';persist();arrange()}
 owner.onchange=()=>{
  branch=owner.value===''?null:Number(owner.value)
  saved.branch=branch===null?undefined:headers.get(branch)?.model?.uid;savePrefs()
  arrange(true)
 }
 // The wheel over the closed list goes to the next or the previous assembly.
 owner.addEventListener('wheel',e=>{
  if(!e.deltaY||owner.options.length<2)return
  e.preventDefault()
  const next=Math.max(0,Math.min(owner.options.length-1,owner.selectedIndex+Math.sign(e.deltaY)))
  if(next!==owner.selectedIndex){owner.selectedIndex=next;owner.onchange()}
 },{passive:false})
 table.querySelector('[data-code]').onclick=()=>{decimal=!decimal;persist();arrange()}
 table.querySelectorAll('[data-sort]').forEach(button=>button.onclick=()=>{
  const key=button.dataset.sort
  if(sort!==key){sort=key;direction=-1;flatView=true}
  else if(direction<0)direction=1
  else {sort='';flatView=false}
  arrange()
 })
 active=all.find(e=>e.tr===start)
 arrange()
 return {step:delta=>step(delta),disconnect:()=>observer.disconnect(),current:()=>active?.tr,
  mark:range=>{
   if(!active?.tr||!visible.includes(active))return
   const at=visible.indexOf(active),from=range?visible.findIndex(x=>x.id===lastMark):-1
   if(range)for(const x of from<0?[active]:visible.slice(Math.min(at,from),Math.max(at,from)+1))marked.add(x.id)
   else if(!marked.delete(active.id))marked.add(active.id)
   lastMark=active.id;syncMarks()
  },
  toPrint:()=>marked.size?[...new Map([...candidates,...originals].map(e=>[e.id,e])).values()].filter(e=>marked.has(e.id)):active?.tr?[active]:[]}
}




function browse45(body,start){
 if(wide45)return
 cancel33()
 const wrap=document.createElement('section')
 wrap.id='viewer45'
 wrap.innerHTML='<aside class="dock36"><div><b></b><small></small><button title="Вернуться в таблицу · Esc">×</button></div><button class="plain picture36"></button></aside><div class="rail45"><div id="list45"></div></div>'
 document.body.append(wrap)
 const pane=wrap.firstChild,image=pane.querySelector('.picture36')
 const wm=document.createElement('button')
 wm.textContent='PDF с водяным знаком';wm.title='Только текущий документ'
 wm.onclick=()=>{
  const batch=scope42(false)
  if(batch.drawKeys.length>1||batch.specs.length>1||batch.ids.length>1)return export42(true,true)
  const scope=scopePreview46(nav.current())
  if(scope)export42(true,true,scope)
  else modal('PDF','Для строки не найден документ')
 }
 wm.oncontextmenu=watermark43
 const printer=document.createElement('button')
 printer.textContent='Печать';printer.title='Отмеченные PDF или текущий документ · Ctrl+P'
 printer.onclick=()=>printPdfs74(nav.toPrint())
 pane.firstChild.insertBefore(printer,pane.firstChild.lastChild)
 pane.firstChild.insertBefore(wm,pane.firstChild.lastChild)
 const nav=viewerNavigation(body,start,wrap,(tr,i,count)=>{
  wm.disabled=!tr
  const r=model36(tr),docs=dockDocuments134(r),position=dockPosition134(r)
  const mode=dockPreference134(position,{...dockAvailable134(docs),sheet:false,interactive:false,strip:false})
  pane.querySelector('b').textContent=image.label36=r?.name||''
  pane.querySelector('small').textContent=i<0?'':(i+1)+' / '+count
  image.token36=null;image.onclick=null;image.dataset.model35=r?.file||'';image.dataset.emb35=r?.emb||0
  paintDock134(pane,image,r,mode,docs,dockPlan134(mode,docs),tr?'Нет предпросмотра':'Нет документов')
 },count=>{printer.textContent='Печать'+(count?' · '+count:'')})
 function close(){
  const tr=nav.current()
  image.token36=null;nav.disconnect();wrap.remove();wide45=null
  if(tr?.isConnected&&!tr.hidden){indicateRow40(tr);followRow42(tr);showDock36(body,tr,true)}
 }
 wide45={close,step:nav.step,mark:nav.mark,pane,print:()=>printer.click()}
 pane.firstChild.lastElementChild.onclick=close
 image.addEventListener('click',e=>{
  e.stopImmediatePropagation()
  // A document of several sheets turns to the next sheet; a document of one sheet closes the view (the cursor shows it).
  const pages=pane.querySelector('.pages42')
  if(pages?.count>1)pages.turn(1,true);else close()
 },true)
 // As in the side preview (dockWheel130, 16-dock.js): every notch of the wheel is one row, none is dropped;
 // the small steps of a touchpad are summed up to one row for every 100 px.
 const wheel={sum:0,time:0}
 image.addEventListener('wheel',e=>{
  if(e.shiftKey||e.ctrlKey||e.metaKey||!e.deltaY)return
  e.preventDefault();e.stopImmediatePropagation()
  const dy=e.deltaMode===1?e.deltaY*33:e.deltaMode===2?e.deltaY*800:e.deltaY
  if(e.timeStamp-wheel.time>400||Math.sign(dy)!==Math.sign(wheel.sum))wheel.sum=0
  wheel.time=e.timeStamp
  let steps
  if(Math.abs(dy)>=50)steps=Math.sign(dy)
  else{wheel.sum+=dy;steps=Math.trunc(wheel.sum/100);wheel.sum-=steps*100}
  if(steps)nav.step(steps)
 },{capture:true,passive:false})
}
window.addEventListener('keydown',e=>{
 if(!wide45||$('dlg').open||e.target.matches('select')||!pop.hidden)return
 if(e.ctrlKey&&!e.altKey&&!e.shiftKey&&e.code==='KeyP'){e.preventDefault();e.stopImmediatePropagation();wide45.print();return}
 // Space marks the current file even when a button or a checkbox has focus.
 if(e.code==='Space'&&!e.ctrlKey&&!e.altKey&&!e.metaKey){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)wide45.mark(e.shiftKey);return}
 if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Escape'].includes(e.key))return
 e.preventDefault();e.stopImmediatePropagation()
 if(e.key==='Escape')wide45.close()
 else if(['ArrowLeft','ArrowRight'].includes(e.key))wide45.pane.querySelector('.pages42')?.turn(e.key==='ArrowRight'?1:-1)
 else wide45.step(e.key==='ArrowDown'?1:-1)
},true)
for(let [body,dock] of docks36){
 dock.querySelector('.picture36').addEventListener('click',e=>{e.preventDefault();e.stopImmediatePropagation();browse45(body,dock.row45)},true)
}
