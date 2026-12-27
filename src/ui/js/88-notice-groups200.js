// The manager of notices (the user's request of 2026-12-24). The rows chosen in «Структура» become a group, one notice for a row;
// here they are named, moved and given the numbers of the bureau. The tabs «Изм.1», «Изм.2»… are the numbers of the changes, «Сверка»
// is the journal (86-notice-journal200.js). The editor of a notice is the next step: izvEdit200 is its only way in.
// Kept by 18-notice-groups.py; nothing is written into the documents.
var izv200={project:'',key:'',rev:0,groups:[],izm:new Map(),index:null,indexOf:null,undo:null,tab:'all',now:'',said:'',bad:'',job:Promise.resolve()}
const izvDocs200=r=>[...(r.docs||[]),...(r.spw||[])].some(k=>/\.(cdw|spw)$/i.test(snapshot.files[k]||''))
function izvTake200(got){Object.assign(izv200,{project:snapshot.project,rev:got.rev,groups:got.groups,index:null})}
// The notices of a row: by its documents; when all the files of a notice are gone (renamed), by the designation.
function izvOf200(r){
 const s=izv200
 if(s.project!==snapshot.project||!s.groups.length)return []
 if(!s.index){
  s.index=new Map()
  const add=(k,x)=>s.index.has(k)?s.index.get(k).push(x):s.index.set(k,[x])
  for(const g of s.groups)for(const x of g.items){
   const keys=x.docs.map(d=>d.key).filter(Boolean)
   if(keys.length)for(const k of keys)add(k,x);else if(x.mark)add('mark:'+x.mark,x)
  }
 }
 return [...new Set([...(r.docs||[]),...(r.spw||[]),'mark:'+r.mark].flatMap(k=>s.index.get(k)||[]))].sort((a,b)=>a.izm-b.izm)
}
function izmDone200(r){
 let best=null
 for(const k of [...(r.docs||[]),...(r.spw||[])]){const x=izv200.project===snapshot.project&&izv200.izm.get(k);if(x&&(!best||x.n>best.n))best=x}
 return best
}
// {n, item} for a notice that is being prepared, {n, done} for a change that stands in the title block.
function izmState200(r){
 const item=izvOf200(r).at(-1),done=izmDone200(r)
 return item&&!(done?.n>=item.izm)?{n:item.izm,item}:done?{n:done.n,done}:null
}
function izmText200(r){return String(izmState200(r)?.n||'—')}
function izmCell200(r){
 const x=izmState200(r)
 if(!x)return izvDocs200(r)?'—':''
 const tip=x.item?'Изм. '+x.n+' · готовится · '+x.item.name+(x.item.number?' · № '+x.item.number:''):'Изм. '+x.n+' внесено · '+(x.done.number||'номер извещения не указан')
 return '<button type="button" class="izmPill200'+(x.item?'':' done200')+'" data-izm200="'+esc(x.item?.id||'')+'"'+(x.done?' data-done200="'+esc(x.done.id)+'"':'')+' title="'+esc(tip)+'" aria-label="'+esc(tip)+'">'+x.n+'</button>'
}
function izvPaintCells200(){
 for(const td of document.querySelectorAll(':is(#rows,#rows2) td[data-key$="-izm200"]')){
  const r=data[parseInt(td.dataset.key)],html=r?izmCell200(r):''
  if(td.innerHTML!==html){td.innerHTML=html;td.title=''}
 }
}
const izvRowsOn200=()=>['tree','tree2'].some(v=>layer200('notices200',v))
function izvRepaint200(){
 izvPaintCells200();$('dwBody').papersNew200?.()
 if(izvRowsOn200())for(const n of sides200())inSide200(n,renderOwn200)
}
// Called with every drawing of the table: the notices and the numbers of the title blocks are read once for each reading of the project.
function izvNeed200(){
 if(!local||!snapshot?.project||hidden.has('izm200')&&!izvRowsOn200()&&!(drawShown200()&&layer200('dwIzv200','dw')))return
 const s=izv200,key=snapshot.project+'|'+snapshot.stamp
 if(s.key===key)return
 s.key=key
 if(s.project!==snapshot.project)Object.assign(s,{project:snapshot.project,rev:0,groups:[],izm:new Map(),index:null,undo:null})
 const live=()=>s.key===key&&snapshot.project+'|'+snapshot.stamp===key
 ;(async()=>{
  while(live()&&document.body.classList.contains('busy'))await new Promise(done=>setTimeout(done,300))
  if(!live())return
  try{
   const got=await request('/notices200',{action:'groups'})
   if(!live())return
   izvTake200(got);izvRepaint200()
   const izm=(await request('/notices200',{action:'izm'})).izm
   if(live()){s.izm=new Map(Object.entries(izm));izvPaintCells200();$('dwBody').papersNew200?.()}
  }catch(error){if(live())noteStatus('Столбец «Изм.»: '+error.message)}
 })()
}
// The rows of the notices under the rows of the table (04-render.js); off by default, «Слои».
function noticeRows200(){
 if(!layer200('notices200')||out182||onlySpecs200())return
 for(const tr of $('rows').querySelectorAll('tr[data-id]:not(.context)')){
  const r=data[+tr.dataset.id],list=r?izvOf200(r):[]
  if(!list.length)continue
  const next=tr.nextElementSibling,inside=!flat&&next&&(next.dataset.spw42?next.dataset.owner42===String(r.id):+next.dataset.depth>+tr.dataset.depth)
  list.forEach((x,i)=>{
   const el=document.createElement('tr')
   el.className='izvRow200';el.dataset.izv200=x.id;el.title='Извещение · '+x.name
   if(!look.rowsOpen80)el.classList.add('compactSpec130')
   const vals={idx:'<div class="branch branchText200'+(flat?'':' branchSlot200')+'">'+(flat?'':railMarkup64([...rails42.get(r.id)||[],!inside&&i===list.length-1])+'<i class="treeSlot64" aria-hidden="true"></i>')+'<span class="izvTag200">Изм.'+x.izm+'</span><span class="indexText63"><span class="indexCode63">'+esc(x.number||x.name)+'</span>'+(x.number?'<span class="indexName63">'+esc(x.name)+'</span>':'')+'</span></div>',type:'Извещение',izm200:'<button type="button" class="izmPill200" data-izm200="'+x.id+'" title="Открыть извещение">'+x.izm+'</button>'}
   el.innerHTML='<td class="center"></td>'+visibleCols().map(k=>'<td'+(k==='izm200'?' class="center"':'')+'>'+(vals[k]||'')+'</td>').join('')
   el.onclick=e=>{if(e.target.closest('[data-izm200]'))return;e.stopPropagation();if(e.detail<2&&noticeText200(x.number))noticeLook200(x.number,{el,x:e.clientX,y:e.clientY})}
   el.ondblclick=e=>{e.stopPropagation();izvEdit200(x.id)}
   el.oncontextmenu=e=>{e.stopPropagation();openMenu(e,x.name,[['Просмотр',()=>noticeLook200(x.number,{el,x:e.clientX,y:e.clientY}),!noticeText200(x.number)],['Открыть извещение…',()=>izvEdit200(x.id)],['Скрыть извещения в структуре',()=>setLayer200(side200===2?'tree2':'tree','notices200',false)]])}
   $('rows').insertBefore(el,next)
  })
 }
}
window.addEventListener('click',e=>{
 const b=e.target.closest?.('[data-izm200]')
 if(!b)return
 e.preventDefault();e.stopImmediatePropagation()
 b.dataset.izm200?izvEdit200(b.dataset.izm200):journal200(b.dataset.done200)
},true)
async function izvCreate200(rows=shown.map(x=>x.r).filter(r=>selected.has(r.id))){
 const uids=rows.filter(izvDocs200).map(r=>r.uid),bare=rows.length-uids.length,project=snapshot.project
 if(!uids.length)return noteStatus(rows.length?'У выделенных строк нет чертежей и спецификаций':'Выделите строки с чертежами, по ним создадутся извещения')
 try{
  noteStatus('Создаю извещения…')
  const got=await request('/notices200',{action:'group-new',uids})
  if(snapshot.project!==project)return
  izvTake200(got);izvRepaint200()
  const group=got.groups.find(g=>g.id===got.added),izm=new Set(group.items.map(x=>x.izm)),same=uids.length-group.items.length
  izv200.undo=null;izv200.bad='';izv200.said='Создано извещений: '+group.items.length+(same?'. Повторы одной детали объединены: '+same:'')+(bare?'. Без документов пропущено строк: '+bare:'')
  noteStatus(izv200.said)
  izvOpen200(izm.size===1?String([...izm][0]):'all',group.items[0].id)
 }catch(error){noteStatus('');modal('Извещения не созданы','<p class="bad">'+esc(error.message)+'</p>')}
}
// ---- the window
function izvShell200(tab){
 izv200.tab=tab
 if(!$('dlg').open||!$('izvTabs200'))modal('Извещения','<nav id="izvTabs200" aria-label="Номера изменений"></nav><div id="izvBody200"></div>')
 izvTabs200()
}
function izvTabs200(){
 const s=izv200,all=s.groups.flatMap(g=>g.items),izm=[...new Set(all.map(x=>x.izm))].sort((a,b)=>a-b)
 const tab=(id,text,tip='')=>'<button type="button" data-izvtab200="'+id+'" aria-pressed="'+(s.tab===id)+'" title="'+esc(tip)+'">'+text+'</button>'
 $('izvTabs200').innerHTML=tab('all','Все · '+all.length)+izm.map(n=>tab(String(n),'Изм.'+n+' · '+all.filter(x=>x.izm===n).length)).join('')+'<span class="grow"></span>'+tab('check','Сверка','Внесены ли выпущенные извещения в штампы и листы регистрации')
 $('izvTabs200').onclick=e=>{const id=e.target.closest('[data-izvtab200]')?.dataset.izvtab200;if(id==='check')journal200();else if(id){s.said=s.bad='';izvOpen200(id)}}
}
const izvLive200=()=>$('dlg').open&&!!$('izv200')&&izv200.project===snapshot.project
async function izvOpen200(tab='all',now=''){
 if(!snapshot?.project)return
 const s=izv200,project=snapshot.project
 s.now=now;izvShell200(tab);$('izvBody200').innerHTML='<div id="izv200"></div>'
 if(s.project===project&&s.key.startsWith(project+'|')||now)return izvPaint200()
 $('izv200').innerHTML='<p class="muted" role="status">Читаю извещения…</p>'
 try{
  const got=await request('/notices200',{action:'groups'})
  if(snapshot.project!==project||!$('izv200'))return
  izvTake200(got);izvTabs200();izvPaint200()
 }catch(error){if($('izv200'))$('izv200').innerHTML='<p class="bad" role="alert">'+esc(error.message)+'</p>'}
}
// The editor will open here. Until then the notice is shown in the window.
function izvEdit200(id){
 const x=izv200.groups.flatMap(g=>g.items).find(x=>x.id===id)
 if(!x)return
 izv200.bad='';izv200.said='Редактор извещения будет следующим шагом. Здесь можно назвать, пронумеровать и переставить.'
 izvOpen200(['all',String(x.izm)].includes(izv200.tab)&&izvLive200()?izv200.tab:String(x.izm),id)
}
function izvPaint200(){
 const s=izv200,box=$('izv200'),grip='<svg viewBox="0 0 12 16" fill="currentColor" aria-hidden="true"><circle cx="3.500" cy="3" r="1.400"/><circle cx="8.500" cy="3" r="1.400"/><circle cx="3.500" cy="8" r="1.400"/><circle cx="8.500" cy="8" r="1.400"/><circle cx="3.500" cy="13" r="1.400"/><circle cx="8.500" cy="13" r="1.400"/></svg>'
 if(s.tab!=='all'&&!s.groups.some(g=>g.items.some(x=>String(x.izm)===s.tab)))s.tab='all'
 izvTabs200()
 const top=Math.max(3,...s.groups.flatMap(g=>g.items.map(x=>x.izm)))+1
 const doc=d=>d.key?'<button type="button" data-izvdoc200="'+esc(d.key)+'" title="Показать в «Структуре» · '+esc(d.path)+'">'+esc(d.name)+'</button>':'<span class="lost" title="'+esc(d.path)+'">'+esc(d.name)+' · файла нет</span>'
 const item=(x,i)=>'<div class="item'+(x.id===s.now?' now200':'')+'" data-izvitem200="'+x.id+'"><button type="button" class="grip" draggable="true" title="Потяните, чтобы переставить. С клавиатуры: ↑ и ↓" aria-label="Переставить: '+esc(x.name)+'">'+grip+'</button><span class="n">'+(i+1)+'</span>'+
  '<select data-izvset200="izm" aria-label="Номер изменения" title="Номер изменения">'+Array.from({length:Math.max(top,x.izm)},(_,n)=>'<option value="'+(n+1)+'"'+(n+1===x.izm?' selected':'')+'>Изм.'+(n+1)+'</option>').join('')+'</select>'+
  '<div><input data-izvset200="name" maxlength="200" value="'+esc(x.name)+'" aria-label="Название извещения"><div class="docs">'+x.docs.map(doc).join('')+(x.number?'<button type="button" class="look200" data-izvlook200="'+esc(x.number)+'" title="Показать файл извещения в половине окна">Просмотр</button>':'')+'</div></div>'+
  '<div class="num"><input data-izvset200="number" maxlength="100" value="'+esc(x.number)+'" placeholder="№ из бюро" aria-label="Номер извещения"></div>'+
  '<button type="button" class="drop" data-izvdrop200 title="Убрать извещение из группы" aria-label="Убрать извещение: '+esc(x.name)+'">'+icon('mTrash200')+'</button></div>'
 const groups=s.groups.map(g=>({g,list:g.items.map((x,i)=>({x,i})).filter(({x})=>s.tab==='all'||String(x.izm)===s.tab)})).filter(({list})=>list.length)
 box.innerHTML=(groups.length?groups.map(({g,list})=>'<section data-izvgroup200="'+g.id+'"><header><input data-izvgroupname200 maxlength="200" value="'+esc(g.name)+'" aria-label="Название группы"><small>'+(list.length<g.items.length?list.length+' из '+g.items.length:'извещений: '+g.items.length)+'</small><button type="button" data-izvgroupdrop200>Удалить группу</button></header>'+
  '<div class="list"><div class="head"><span></span><span class="n">№</span><span>Изм.</span><span>Название</span><span>Номер извещения</span><span></span></div>'+list.map(({x,i})=>item(x,i)).join('')+'</div></section>').join(''):
  '<p>Извещений пока нет.</p><p class="muted">Выделите строки в «Структуре» и нажмите «Создать извещения» над таблицей или в меню правой кнопки. На каждую строку будет одно извещение.</p>')+
  '<div class="foot">'+(s.undo?'<button type="button" data-izvundo200>Вернуть</button>':'')+'<small role="status" class="'+(s.bad?'bad':'muted')+'">'+esc(s.bad||s.said||(groups.length?'Сохраняется само. В чертежи и СП ничего не пишется.':''))+'</small></div>'
 izvBind200(box)
 if(s.now)box.querySelector('[data-izvitem200="'+s.now+'"]')?.scrollIntoView({block:'nearest'})
}
const izvFind200=el=>{const id=el.closest('[data-izvitem200]')?.dataset.izvitem200;for(const g of izv200.groups){const i=g.items.findIndex(x=>x.id===id);if(i>=0)return {g,i,x:g.items[i]}}return null}
function izvSay200(text,bad=false){
 izv200.said=bad?'':text;izv200.bad=bad?text:''
 const el=izvLive200()&&$('izv200').querySelector('.foot small')
 if(el){el.textContent=text;el.className=bad?'bad':'muted'}else if(bad)noteStatus(text)
}
// One writing after another: the server knows the state it has given by its number (rev).
function izvSave200(){
 const s=izv200,project=snapshot.project
 s.index=null;izvRepaint200()
 s.job=s.job.then(async()=>{
  if(s.project!==project||snapshot.project!==project)return
  const sent=s.groups.map(g=>({...g,items:g.items.map(x=>({...x,docs:x.docs.map(d=>d.path)}))}))
  try{const got=await request('/notices200',{action:'group-save',groups:sent,rev:s.rev});if(s.project===project)s.rev=got.rev;if(s.bad)izvSay200('Сохранено')}
  catch(error){izvSay200('Не сохранено. '+error.message,true)}
 })
}
const izvCopy200=()=>structuredClone(izv200.groups)
function izvMove200(id,to,after){
 const s=izv200
 let from,x
 for(const g of s.groups){const i=g.items.findIndex(y=>y.id===id);if(i>=0){from=g;[x]=g.items.splice(i,1)}}
 for(const g of s.groups){const i=g.items.findIndex(y=>y.id===to);if(i>=0){g.items.splice(i+(after?1:0),0,x);s.groups=s.groups.filter(g=>g.items.length);s.now=id;return true}}
 from.items.push(x);return false
}
function izvBind200(box){
 const s=izv200
 box.onchange=e=>{
  const at=izvFind200(e.target),k=e.target.dataset.izvset200
  if(at&&k){
   const v=e.target.value.trim()
   if(k==='name'&&!v){e.target.value=at.x.name;return}
   at.x[k]=k==='izm'?+v:v
   if(k==='izm'){s.now=at.x.id;if(s.tab!=='all')s.tab=v;izvPaint200()}
  }else if('izvgroupname200' in e.target.dataset){
   const g=s.groups.find(g=>g.id===e.target.closest('section').dataset.izvgroup200),v=e.target.value.trim()
   if(!v){e.target.value=g.name;return}
   g.name=v
  }else return
  izvSave200()
 }
 box.onclick=e=>{
  const b=e.target.closest('button')
  if(!b)return
  if('izvundo200' in b.dataset){s.groups=s.undo;s.undo=null;s.said='Возвращено';izvPaint200();return izvSave200()}
  if(b.dataset.izvlook200){const number=b.dataset.izvlook200;$('dlg').close();return noticeLook200(number,{x:e.clientX,y:e.clientY})}
  if(b.dataset.izvdoc200){const r=data.find(r=>r.docs?.includes(b.dataset.izvdoc200)||r.spw?.includes(b.dataset.izvdoc200));if(r){$('dlg').close();reveal70(r)}return}
  if('izvdrop200' in b.dataset){
   const at=izvFind200(b)
   s.undo=izvCopy200();at.g.items.splice(at.i,1);s.groups=s.groups.filter(g=>g.items.length);s.bad='';s.said='Убрано: '+at.x.name
   izvPaint200();return izvSave200()
  }
  if('izvgroupdrop200' in b.dataset){
   const id=b.closest('section').dataset.izvgroup200,g=s.groups.find(g=>g.id===id)
   s.undo=izvCopy200();s.groups=s.groups.filter(g=>g.id!==id);s.bad='';s.said='Удалена группа «'+g.name+'», извещений: '+g.items.length
   izvPaint200();izvSave200()
  }
 }
 box.ondblclick=e=>{const at=!e.target.closest('input,select,button')&&izvFind200(e.target);if(at)izvEdit200(at.x.id)}
 box.onkeydown=e=>{
  if(e.key==='Enter'&&e.target.matches('input')){e.preventDefault();return e.target.blur()}
  if(!e.target.matches('.grip')||!['ArrowUp','ArrowDown'].includes(e.key))return
  e.preventDefault()
  const down=e.key==='ArrowDown',row=e.target.closest('.item'),all=[...box.querySelectorAll('.item')],to=all[all.indexOf(row)+(down?1:-1)],id=row.dataset.izvitem200
  if(!to)return
  // Into another group it goes to the near end of it.
  const near=to.parentNode===row.parentNode
  izvMove200(id,to.dataset.izvitem200,near?down:!down);izvPaint200();box.querySelector('[data-izvitem200="'+id+'"] .grip').focus();izvSave200()
 }
 // ---- a row is dragged by its dots
 let moving=''
 const marks=()=>box.querySelectorAll('.before200,.after200').forEach(x=>x.classList.remove('before200','after200'))
 box.ondragstart=e=>{
  const row=e.target.closest?.('.grip')?.closest('.item')
  if(!row)return
  e.stopPropagation();moving=row.dataset.izvitem200
  e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',moving);e.dataTransfer.setDragImage(row,14,16);row.classList.add('moving200')
 }
 box.ondragover=e=>{
  if(!moving)return
  e.preventDefault();e.stopPropagation();marks()
  const row=e.target.closest('.item')
  if(!row||row.dataset.izvitem200===moving)return
  const r=row.getBoundingClientRect();row.classList.add(e.clientY>r.top+r.height/2?'after200':'before200')
 }
 box.ondrop=e=>{
  if(!moving)return
  e.preventDefault();e.stopPropagation()
  const row=box.querySelector('.before200,.after200'),id=moving
  moving=''
  if(!row)return
  izvMove200(id,row.dataset.izvitem200,row.classList.contains('after200'));izvPaint200();izvSave200()
 }
 box.ondragend=()=>{moving='';marks();box.querySelector('.moving200')?.classList.remove('moving200')}
}
