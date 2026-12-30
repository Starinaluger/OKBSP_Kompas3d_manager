// home: asked from the list of notices, and the list comes back after the writing.
async function issueNotice200(id,home=false){
 const project=snapshot.project,s=izv200
 await s.job
 if(snapshot.project!==project||s.project!==project||s.bad)return noteStatus(s.bad||'Обновите проект')
 const item=s.groups.flatMap(g=>g.items).find(x=>x.id===id),rev=s.rev
 if(!item?.number||!item.details?.content?.trim()){
  await izvEdit200(id)
  if($('noticeDraft200'))$('error').textContent='Заполните номер и содержание, сохраните черновик и повторите выпуск.'
  return
 }
 modal('Выпуск извещения · '+item.number,'<p>Однолистовой CDW и PDF с тем же именем. Исходный бланк и изменяемые документы останутся без изменений.</p><label>Шаблон извещения · А4, оформление 72<input class="edit" id="issuePath200" value="'+esc(look.templates200?.notice||'')+'"></label><button type="button" id="issuePick200">Выбрать CDW…</button><p class="muted">Для выпуска выберите новое имя. Файлы не перезаписываются.</p>',()=>{publish();return false},'Выпустить CDW и PDF…')
 const path=$('issuePath200')
 $('issuePick200').onclick=async()=>{
  try{
   const got=await request('/templates200',{action:'pick',kind:'notice',near:dir200(path.value)})
   if(got.path)path.value=got.path
  }catch(e){if(path.isConnected)$('error').textContent=e.message}
 }
 async function publish(){
  if($('ok').disabled||project!==snapshot.project)return
  $('error').textContent='Подготавливаю копию в отдельном КОМПАСе…'
  $('ok').disabled=$('cancel').disabled=true
  try{
   const result=await request('/notices200',{action:'issue',id,rev,template:path.value.trim()})
   if(result.cancel){$('error').textContent='';return}
   if(path.isConnected)$('dlg').close()
   noteStatus('Выпущены CDW и PDF · '+result.pdf)
   if(project===snapshot.project){if(home){s.bad='';s.said='Выпущены CDW и PDF · '+result.pdf;izvOpen200('all',id)}else noticeDraftView200(id,document.body,true)}
  }catch(e){if(path.isConnected)$('error').textContent=e.message;else noteStatus(e.message)}
  finally{$('ok').disabled=$('cancel').disabled=false}
 }
}
async function noticeDraftView200(id,el,force=false){
 const project=snapshot.project,own=noticeOwn200(el)
 await izv200.job
 if(snapshot.project!==project||izv200.project!==project)return
 const item=izv200.groups.flatMap(g=>g.items).find(x=>x.id===id)
 if(!item)return
 const rev=izv200.rev,sign='draft:'+id+':'+rev
 if(!force&&noticeShown200(sign))return repeatNotice200(el)
 ++noticeLookTask200
 return specDocPreview200({key:id,edit:{id},name:'ИЗВ · '+(item.number||item.name),note:item.name,
  ask:(page=0)=>request('/notices200',{action:'sheet',id,rev,page})},
  {el,half:noticeHalf200(own),sign},snapshot)
}
// Keep the plain text and link positions independent of the visible formatting.
function noticeLinks200(box,files,saved,content,error,details,M,fresh){
 const input=box.querySelector('[data-draft=content]')
 const menu=box.querySelector('.noticeSuggest200'),prefix=box.querySelector('[data-prefix]')
 input.value=content
 const docs=new Map(files.map(d=>[d.path,d]))
 const norm=s=>s.toUpperCase().replaceAll('Ё','Е')
 const catalog=files.flatMap(d=>d.variants.map(v=>({...v,path:d.path,kind:/\.spw$/i.test(d.path)?'СП':'CDW',
  code:norm(v.mark),name:norm(v.title)}))).sort((a,b)=>a.code.localeCompare(b.code,'ru',{numeric:true}))
 let last=input.value,links=saved.map(x=>({...x})),options=[],at=0,start=0
 prefix.onchange=()=>{
  prefix.value=norm(prefix.value.trim().replace(/\.+$/,'')||'АШСД')
  look.noticePrefix200=prefix.value;savePrefs()
 }
 const rich=noticeRich200(box,input,details,()=>input.dispatchEvent(new Event('change',{bubbles:true})),M,fresh)
 function paint(focus=true){
  rich.render(links,docs,restored=>{links=restored;last=input.value;close()},focus)
 }
 function close(){menu.hidden=true;options=[]}
 function choose(i){
  const d=options[i]
  if(!d)return
  const end=input.selectionStart
  if(last!==input.value||input.selectionStart!==input.selectionEnd||end<start)return close()
  if(last.length-end+start+d.mark.length>input.maxLength)return noteStatus('Недостаточно места в содержании')
  input.setSelectionRange(start,end)
  rich.replace(d.mark,'insertReplacementText')
  links.push({start,mark:d.mark,path:d.path});links.sort((x,y)=>x.start-y.start)
  last=input.value;close();paint()
  input.dispatchEvent(new Event('change',{bubbles:true}))
  if(box.id)$('dlg').dataset.dirty181='true'
 }
 function highlight(){
  menu.querySelector('[aria-selected=true]')?.setAttribute('aria-selected','false')
  const b=menu.children[at];b.setAttribute('aria-selected','true')
  if(b.offsetTop<menu.scrollTop)menu.scrollTop=b.offsetTop
  else if(b.offsetTop+b.offsetHeight>menu.scrollTop+menu.clientHeight)menu.scrollTop=b.offsetTop+b.offsetHeight-menu.clientHeight
 }
 function suggest(){
  close()
  const end=input.selectionStart
  if(end!==input.selectionEnd||links.some(x=>x.start<end&&end<=x.start+x.mark.length))return
  const before=last.slice(0,end),code=norm(prefix.value.trim()),head=norm(before)
  const pos=code?head.lastIndexOf(code):-1
  const explicit=pos>=0&&(!pos||!/[А-ЯA-Z0-9]/.test(head[pos-1]))&&/^[. \-А-ЯA-Z0-9]{0,64}$/.test(head.slice(pos+code.length))&&!links.some(x=>x.start>=pos&&x.start<end)
  const tail=head.match(/[А-ЯA-Z0-9_]+(?:-[А-ЯA-Z0-9_]+)*$/)?.[0]||''
  if(!explicit&&tail.length<2)return
  start=explicit?pos:end-tail.length
  const q=explicit?head.slice(pos+code.length).trim().replace(/^\./,''):tail
  options=catalog.filter(d=>(!explicit||d.code.startsWith(code+'.')||d.code===code)&&
   (!q||d.name.includes(q)||(explicit?d.code.slice(code.length+1):d.code).startsWith(q)))
  if(!options.length)return
  at=0
  menu.innerHTML=options.map((d,i)=>'<button type="button" data-opt="'+i+'" title="'+esc(d.path)+'"><small>'+d.kind+'</small><b>'+esc(d.mark)+'</b><span>'+esc(d.title)+'</span></button>').join('')
  const caret=getSelection().getRangeAt(0).getBoundingClientRect(),rect=box.getBoundingClientRect()
  menu.hidden=false;menu.scrollTop=0
  menu.style.left=Math.max(0,Math.min(caret.left-rect.left,rect.width-menu.offsetWidth))+'px'
  menu.style.top=Math.max(0,(caret.bottom+menu.offsetHeight>rect.bottom?caret.top-menu.offsetHeight:caret.bottom)-rect.top)+'px'
  highlight()
 }
 menu.onmousedown=e=>e.preventDefault()
 menu.onclick=e=>{const b=e.target.closest('[data-opt]');if(b)choose(+b.dataset.opt)}
 input.onkeydown=e=>{
  if(menu.hidden)return
  if(!['ArrowDown','ArrowUp','Enter','Tab','Escape'].includes(e.key)){if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key))close();return}
  e.preventDefault();e.stopPropagation()
  if(e.key==='Escape')return close()
  if(e.key==='Enter'||e.key==='Tab')return choose(at)
  at=(at+(e.key==='ArrowDown'?1:-1)+options.length)%options.length;highlight()
 }
 input.onclick=e=>{
  close()
  if(!e.ctrlKey)return
  const ref=links.find(x=>x.start<=input.selectionStart&&input.selectionStart<x.start+x.mark.length)
  if(!ref)return
  const d=docs.get(ref.path)
  if(!d){error.textContent='Файл не найден в проекте · '+ref.path;return}
  // Keep this draft open if the document cannot be opened.
  post('/open/'+encodeURIComponent(d.key)).then(async r=>{
   const text=await r.text()
   if(box.isConnected)error.textContent=r.ok&&!text.startsWith('Только чтение')?'':text
  }).catch(e=>{if(box.isConnected)error.textContent=e.message})
 }
 input.onblur=close
 box.querySelector('.paperScroll200').onscroll=close
 input.oninput=e=>{
  const next=input.value,delta=next.length-last.length
  let a=0,b=last.length
  while(a<Math.min(last.length,next.length,input.selectionStart)&&last[a]===next[a])a++
  while(b>a&&b+delta>a&&last[b-1]===next[b+delta-1])b--
  links=links.filter(x=>x.start+x.mark.length<=a||x.start>=b)
  for(const x of links)if(x.start>=b)x.start+=delta
  last=next;paint()
  if(!e.isComposing&&e.inputType==='insertText')suggest();else close()
 }
 paint(false)
 return ()=>({links,...rich.serialize()})
}

// The panel owns its editing state. No dialog, no switch of the neighbouring half. The form opens by itself (the user's request 2026-12-28),
// the button goes between it and the sheet as it is saved.
const noticeBuffers200=new Map()
function noticeInline200(p,doc,res){
 const host=p.box,header=host.querySelector('header'),button=document.createElement('button')
 const key=JSON.stringify([p.project,doc.edit.id||doc.key])
 let pane=null
 const label=()=>{
  const on=host.classList.contains('editingNotice200')
  button.textContent=on?'Лист':noticeBuffers200.has(key)?'Продолжить':'Править'
  button.title=on?'Показать лист, как он сохранён. Несохранённые правки останутся':doc.edit.id?'Править извещение здесь':'Создать черновик с показанного листа'
 }
 button.type='button';label()
 header.lastElementChild.before(button)
 if(doc.edit.id){
  const issue=document.createElement('button')
  issue.type='button';issue.textContent='CDW + PDF';issue.title='Выпустить извещение'
  issue.onclick=()=>issueNotice200(doc.edit.id)
  header.lastElementChild.before(issue)
 }
 const edit=async auto=>{
  if(button.disabled)return
  if(pane?.form?.isConnected){host.classList.toggle('editingNotice200');return label()}
  button.disabled=true
  const hint=header.querySelector('small'),old=hint.textContent
  const cached=noticeBuffers200.get(key)
  try{
   const seed=cached?.item||(!doc.edit.id&&await request('/notices200',{action:'sheet-fields',doc:res.doc,version:res.version}))
   if(specDocPane200!==p)return
   pane={host,p,seed,rev:cached?.rev,original:cached?.original,keep:(item,rev,original)=>noticeBuffers200.set(key,{item,rev,original}),
    dismiss:()=>{noticeBuffers200.delete(key);pane.form.remove();host.classList.remove('editingNotice200');label()},
    saved:got=>{
     noticeBuffers200.delete(key)
     if(specDocPane200!==p)return
     const item=got.groups.flatMap(g=>g.items).find(x=>x.id===got.edited)
     const next={key:item.id,name:'ИЗВ · '+(item.number||item.name),note:item.name,edit:{id:item.id},
      ask:(page=0)=>request('/notices200',{action:'sheet',id:item.id,rev:got.rev,page})}
     if(doc.edit.refresh&&!pane.copy)return doc.edit.refresh(item,got.rev)
     return specDocPreview200(next,{half:p.half,el:p.host,sign:'draft:'+item.id+':'+got.rev},snapshot)
    }}
   await izvEdit200(doc.edit.id||'','','',pane)
   if(pane.form)hint.textContent=old
  }catch(e){if(auto)button.title=e.message;else hint.textContent=e.message}
  finally{button.disabled=false;if(pane?.form?.isConnected)label()}
 }
 button.onclick=()=>edit(false)
 edit(true)
}
function inlineNoticeMount200(pane,panel,save){
 const form=document.createElement('form')
 pane.form=form
 form.className='noticeInline200'
 form.innerHTML='<div class="inlineTools200"><button type="button" data-docs>Документы</button><button type="button" data-cancel>Отмена</button><button type="submit" class="primary">Сохранить черновик</button></div>'+
  panel.replace('id="noticeDraft200"','class="inlineDraft200"')+'<small role="status"></small>'
 const toggle=form.querySelector('[data-docs]')
 toggle.onclick=()=>toggle.setAttribute('aria-pressed',String(form.classList.toggle('showDocs200')))
 form.querySelector('[data-cancel]').onclick=pane.dismiss
 form.onsubmit=e=>{e.preventDefault();save()}
 form.onkeydown=e=>{if(e.ctrlKey&&e.code==='KeyS'){e.preventDefault();form.requestSubmit()}}
 pane.host.classList.add('editingNotice200');pane.host.append(form)
 form.querySelector('small[role=status]').textContent=pane.copy?'Запись изменилась. При сохранении будет создан новый черновик.':pane.rev!==undefined?'Восстановлены несохранённые правки':pane.seed?'Копия с листа. Проверьте распознанный текст и отметьте документы. Исходник не изменится.':''
 return form.querySelector('.inlineDraft200')
}

// The editor stages a copy. Only Save writes the manager's project journal.
async function izvEdit200(id='',number='',doc='',pane=null,proposal=null){
 const project=snapshot.project,s=izv200
 if(!project)return
 await s.job
 if(snapshot.project!==project)return
 if(pane||s.project!==project||!s.key.startsWith(project+'|')){
  try{
   const got=await request('/notices200',{action:'groups'})
   if(snapshot.project!==project)return
   izvTake200(got)
  }catch(e){return noteStatus(e.message)}
 }
 const items=s.groups.flatMap(g=>g.items)
 if(!id&&number&&items.filter(x=>x.number===number).length>1){
  s.said='Несколько извещений с номером '+number+'. Выберите нужное.'
  return izvOpen200('all')
 }
 const found=id?items.find(x=>x.id===id):number&&items.find(x=>x.number===number)
 if(id&&!found)return noteStatus('Извещение не найдено. Обновите список.')
 const x=structuredClone(pane?.seed||found||{id:'',name:'',number,izm:1,docs:[],details:{}})
 if(pane?.rev!==undefined&&pane.rev!==s.rev){
  const other=found&&JSON.stringify(found)===pane.original
  if(!other){x.id='';pane.copy=true}
 }
 if(proposal&&!found&&!pane)x.details.content=proposal.text
 const revision=s.rev,details=x.details||{},selectedDocs=new Set(x.docs.map(d=>d.path))
 let result
 try{result=await request('/notices200',{action:'draft-files'})}
 catch(e){return noteStatus(e.message)}
 if(snapshot.project!==project)return
 // The old field «Листы и зоны» is not on the form: its text becomes the first line of the content.
 if(details.sheets){
  const head='Листы и зоны: '+details.sheets+'\n',n=head.length,rows=head.split('\n').length-1,count=(details.content||'').split('\n').length
  for(const r of details.runs||[]){r[0]+=n;r[1]+=n}
  for(const r of details.links||[])r.start+=n
  details.align=[...Array(rows).fill(0),...Array.from({length:count},(_,i)=>details.align?.[i]||0)]
  if(details.paras)details.paras=[...Array.from({length:rows},()=>({})),...details.paras]
  details.content=head+(details.content||'');details.sheets=''
 }
 const fresh=!x.id&&!details.content&&!details.runs
 const cellAt=(l,t,r,b)=>'left:calc('+l+'*var(--mm));top:calc('+t+'*var(--mm));width:calc('+(r-l)+'*var(--mm));height:calc('+(b-t)+'*var(--mm))'
 const sheet=result.words.map(([text,l,t,r,b])=>'<div class="noticeWord200" style="'+cellAt(l,t,r,b)+'">'+esc(text)+'</div>').join('')+result.form.map(([k,title,l,t,r,b,max])=>{
  const at=cellAt(l,t,r,b)
  const attr=' data-draft="'+k+'" aria-label="'+esc(title)+'" maxlength="'+max+'"'
  const v=k==='content'?'':esc(String(x[k]??details[k]??''))
  const kind={date:'date',izm:'number',number:'text',name:'text',code:'text'}[k]
  const control=!max?'<span>'+(k==='pages'?'1':'')+'</span>':kind?'<input type="'+kind+'"'+attr+' value="'+v+'" '+(k==='izm'?'min="1" max="99" required':k==='name'?'required':'')+'>':
   '<textarea spellcheck="false"'+attr+'>'+v+'</textarea>'
  return '<div class="noticeCell200" style="'+at+'" title="'+esc(title)+'" data-cell="'+k+'">'+
   (k==='content'?'<div class="noticeInk200"><div class="ink200" aria-hidden="true"></div>'+control+'</div>':control+(k==='number'?'<div class="noticeNum200" aria-hidden="true"></div>':''))+'</div>'
 }).join('')
 const panel='<div id="noticeDraft200"><div class="paperScroll200"><div class="noticePaper200" style="width:calc('+result.frame[2]+'*var(--mm));height:calc('+result.frame[3]+'*var(--mm))">'+sheet+'</div></div>'+
  '<div class="docs200"><b>Документы <span class="muted"></span></b><input type="search" placeholder="Поиск по имени или пути" aria-label="Поиск документов"><div class="choices200"></div>'+
  '<label>Буквенный код<input data-prefix maxlength="16" value="'+esc(look.noticePrefix200||'АШСД')+'"></label>'+
  '<small class="muted">В содержании наберите код или название. Ctrl + щелчок по синему обозначению открывает документ.</small>'+
  '<small class="muted">Изменяемые документы отметьте отдельно. Черновик не меняет штампы.</small></div><div class="noticeSuggest200" hidden></div></div>'
 const byPath=new Map(x.docs.map(d=>[d.path,d]))
 for(const d of result.files){
  byPath.set(d.path,d)
  if(!found&&((doc&&d.key===doc)||proposal?.keys.has(d.key)))selectedDocs.add(d.path)
 }
 let saving=false
 const files=[...byPath.values()].sort((a,b)=>Number(selectedDocs.has(b.path))-Number(selectedDocs.has(a.path))||a.name.localeCompare(b.name,'ru',{numeric:true}))
 if(pane&&pane.p!==specDocPane200)return
 if(!pane)modal('Извещение об изменении',panel,()=>{save();return false},'Сохранить черновик')
 const box=pane?inlineNoticeMount200(pane,panel,save):$('noticeDraft200'),list=box.querySelector('.choices200'),query=box.querySelector('[type=search]')
 const alive=()=>box.isConnected&&(pane?specDocPane200===pane.p:$('dlg').open)&&snapshot.project===project
 const error=pane?pane.form.querySelector('small[role=status]'):$('error')
 const ok=pane?pane.form.querySelector('[type=submit]'):$('ok')
 const value=k=>box.querySelector('[data-draft="'+k+'"]').value
 const refs=noticeLinks200(box,result.files,details.links||[],details.content||'',error,details,{...result.text,frame:result.frame},fresh)
 noticeFields200(box,result.text)
 function paint(){
  const q=query.value.trim().toLowerCase()
  list.innerHTML=files.map((d,i)=>!(d.path+' '+(d.variants||[]).map(v=>v.mark+' '+v.title).join(' ')).toLowerCase().includes(q)?'':'<label title="'+esc(d.path)+'"><input type="checkbox" data-choice="'+i+'" '+(selectedDocs.has(d.path)?'checked':'')+'><span>'+esc(d.name)+(d.key&&d.path===d.name?'':'<small class="muted">'+esc(d.key?d.path:'Нет в проекте · '+d.path)+'</small>')+'</span></label>').join('')||'<small class="muted">Документов нет</small>'
  total()
 }
 function total(){box.querySelector('b span').textContent='· '+selectedDocs.size}
 list.onchange=e=>{
  const path=files[+e.target.dataset.choice].path
  if(e.target.checked)selectedDocs.add(path);else selectedDocs.delete(path)
  total()
 }
 query.oninput=paint
 query.onkeydown=e=>{if(e.key==='Enter')e.preventDefault()}
 paint()
 const collect=()=>({action:'draft-save',id:x.id,name:value('name'),number:value('number'),izm:+value('izm'),rev:revision,
   docs:[...selectedDocs],details:{...Object.fromEntries(result.form.filter(([k,,,,,,max])=>max&&!['name','number','izm'].includes(k)).map(([k])=>[k,value(k)])),...refs()}})
 if(pane){
  const keep=e=>{if(e.target===query||e.target===box.querySelector('[data-prefix]'))return;const item=collect();item.docs=files.filter(f=>selectedDocs.has(f.path));pane.keep(item,revision,JSON.stringify(found))}
  box.addEventListener('input',keep);box.addEventListener('change',keep)
 }
 async function save(){
  if(saving||!alive())return
  if(!selectedDocs.size){error.textContent='Отметьте хотя бы один документ';if(pane)pane.form.classList.add('showDocs200');return}
  const next=collect()
  saving=true;ok.disabled=true;box.inert=true
  if(pane)pane.form.inert=true
  try{
   const got=await request('/notices200',next)
   if(project!==snapshot.project)return
   izvTake200(got);s.bad='';s.said='Черновик сохранён';s.undo=null;izvRepaint200()
   if(pane)await pane.saved(got);else if(alive())izvOpen200('all',got.edited)
  }catch(e){if(alive())error.textContent=e.message;else noteStatus(e.message)}
  finally{saving=false;if(alive()){ok.disabled=false;box.inert=false;if(pane)pane.form.inert=false}}
 }
}
async function izvProof200(id){
 const s=izv200,project=snapshot.project,tab=s.tab
 await s.job
 if(snapshot.project!==project)return
 if(s.bad)return noteStatus(s.bad)
 const rev=s.rev
 modal('Извещение · проверочная копия','<div id="noticeProof200"><div><button type="button" data-act="back">К списку</button><button type="button" data-act="edit">Править</button><button type="button" data-act="prev">←</button><span></span><button type="button" data-act="next">→</button><button type="button" data-act="pdf">Сохранить PDF…</button><button type="button" data-act="issue" class="primary">Выпустить CDW + PDF…</button></div><small role="status"></small><section><img alt="Лист извещения" title="Щелчок — изменить масштаб" hidden></section></div>')
 const box=$('noticeProof200'),say=box.querySelector('small'),img=box.querySelector('img')
 img.onclick=()=>img.classList.toggle('zoom')
 let page=0,count=0,ticket=0
 const button=a=>box.querySelector('[data-act="'+a+'"]')
 async function show(n,exporting=false){
  const turn=++ticket
  say.textContent=exporting?'Выберите новое имя файла…':'Готовлю лист…'
  for(const a of ['prev','next','pdf'])button(a).disabled=true
  try{
   const got=await request('/notices200',{action:exporting?'draft-pdf':'draft-preview',id,rev,page:n})
   if(!box.isConnected||turn!==ticket||snapshot.project!==project)return
   if(exporting){say.textContent=got.cancel?'Сохранение отменено':got.file;return}
   count=got.count;page=got.page
   img.parentElement.scrollTo(0,0);img.src='data:image/png;base64,'+got.image;img.hidden=false
   box.querySelector('span').textContent=(page+1)+' / '+count
   say.textContent=''
  }catch(e){say.textContent=e.message}
  finally{
   button('prev').disabled=!page;button('next').disabled=page+1>=count;button('pdf').disabled=!count
  }
 }
 button('back').onclick=()=>izvOpen200(tab,id)
 button('edit').onclick=()=>izvEdit200(id)
 button('prev').onclick=()=>show(page-1)
 button('next').onclick=()=>show(page+1)
 button('pdf').onclick=()=>show(page,true)
 button('issue').onclick=()=>issueNotice200(id,true)
 show(0)
}
// Fields of the form are printed as КОМПАС does: 3,5 mm letters, smaller when the text needs more lines than the cell has.
function noticeFields200(box,M){
 const wide=s=>[...s].reduce((n,c)=>n+(M.letters[c]??M.other),0)
 const rows=(text,room)=>text.split('\n').reduce((n,line)=>{
  let row=0,count=1
  for(const word of line.split(/(?<= )/)){const w=wide(word);if(row&&row+wide(word.trimEnd())>room){count++;row=0}row+=w}
  return n+count
 },0)
 const fit=el=>{
  const cell=el.closest('.noticeCell200'),mm=k=>+/calc\(([\d.]+)/.exec(cell.style[k])[1],w=mm('width'),h=mm('height')
  let size=3.5,n=1
  for(size of [3.5,3,2.5,2]){n=el.tagName==='INPUT'?1:rows(el.value,(w-1.6)/size);if(n*size*1.43<=h+.3&&(n>1||el.tagName!=='INPUT'||wide(el.value)*size<=w-1))break}
  if(el.type==='date')size=2.4
  el.style.setProperty('--h',size);el.style.paddingTop=el.tagName==='INPUT'?0:'calc('+Math.max(0,(h-n*size*1.43)/2).toFixed(2)+'*var(--mm))'
  el.classList.toggle('over200',n*size*1.43>h+.3)
  if(el.dataset.draft!=='number')return
  // 8 notices of one set: 2/8 is printed as a fraction (ГОСТ Р 2.503-2023, 6.5).
  const m=/^(.*\S)[\s-](\d{1,3})\/(\d{1,3})$/.exec(el.value),show=el.nextElementSibling
  show.innerHTML=m?'<span>'+esc(m[1])+'</span><span class="frac200"><span class="fUp200">'+m[2]+'</span><span class="fLow200">'+m[3]+'</span></span>':''
  cell.classList.toggle('fraction200',!!m);show.style.setProperty('--h',m?Math.min(3.5,(w-1)/(wide(m[1])+wide(m[2].length>m[3].length?m[2]:m[3])*.67+.2)):3.5)
 }
 for(const el of box.querySelectorAll('.noticeCell200>:is(input,textarea)')){fit(el);el.addEventListener('input',()=>fit(el))}
}
