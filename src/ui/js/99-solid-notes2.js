// Keep full text in the editor and tooltip. Avoid measuring it anew on every rotation frame.
const solidNoteWrap2=new WeakMap()
function solidNoteLines2(p,ctx,width){
 const key=[ctx.font,width,p.text].join('|'),old=solidNoteWrap2.get(p)
 if(old?.key===key)return old.lines
 const lines=[]
 for(let line of p.text.split(/\r?\n/)){
  while(ctx.measureText(line).width>width){
   let n=1
   while(n<line.length&&ctx.measureText(line.slice(0,n+1)).width<=width)n++
   n=line.lastIndexOf(' ',n)>0?line.lastIndexOf(' ',n):n
   lines.push(line.slice(0,n));line=line.slice(n).trimStart()
  }
  lines.push(line)
 }
 if(lines.length>4){lines.length=4;lines[3]+='…'}
 solidNoteWrap2.set(p,{key,lines})
 return lines
}
// Shared review layer. Its lifetime is the displayed model, not the step editor or the local preferences.
function solidNotes2(host,view,row,project){
 const stage=host.querySelector('.stage200'),svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
 svg.setAttribute('class','guidePins2');svg.dataset.shared='1';stage.append(svg)
 const button=document.createElement('button'),hint=document.createElement('button')
 button.type=hint.type='button';button.dataset.notes2='';button.setAttribute('aria-haspopup','menu')
 hint.className='pinCancel2';hint.hidden=true;hint.onclick=cancel;host.append(hint)
 let session=null,visible=true,editor=null,timer=0,placing=false
 function valid(p){
  const v=session?.model
  return !!v&&v.mmPerUnit===p.scale&&v.origin?.every((x,i)=>x===p.origin[i])&&view.pinValid(p)
 }
 function paint(){
  const items=visible&&session?.items
  if(!items?.length){if(svg.firstChild)svg.replaceChildren();return}
  const w=stage.clientWidth,h=stage.clientHeight
  guidePins2(svg,items,p=>valid(p)&&view.noteSpot(p,w,h),w,h,Math.min(h*.3,host.querySelector('.left200').offsetHeight+18),52)
 }
 view.framed(paint)
 function status(){
  const n=session?.items.length||0,warn=session&&(session.error||session.bad||session.items.some(p=>!valid(p)))
  button.textContent='Пометки'+(n?' · '+n:'')+(warn?' !':'')
  button.title=session?.error||'Общие выноски проекта'+(visible?'':' · слой скрыт у вас')
  button.setAttribute('aria-pressed',String(visible&&n>0))
  paint()
 }
 async function read(s){
  if(!s||s!==session||s.busy||s.loading)return
  const rev=s.turn;s.loading=true
  try{
   const res=await request('/solidNotes2',s.keys)
   if(s!==session||s.turn!==rev)return
   if(!Array.isArray(res.items))throw Error('Обновите менеджер для работы с пометками')
   s.error='';s.bad=res.bad
   if(!editor&&!placing&&!svg.classList.contains('dragPin2')&&JSON.stringify(res.items)!==JSON.stringify(s.items))s.items=res.items
  }catch(e){if(s===session&&s.turn===rev)s.error=e.message}
  finally{s.loading=false;if(s===session&&s.turn===rev)status()}
 }
 function poll(){
  if(!session)return
  if(host.offsetParent&&!document.hidden&&!editor&&!placing)read(session)
  if(!host.isConnected&&session.mounted)return
  session.mounted=host.isConnected
  timer=setTimeout(poll,15000)
 }
 async function save(s,p,remove=false){
  if(!s||s!==session||s.busy)throw Error('Дождитесь сохранения пометки')
  s.busy=true;s.turn++;svg.classList.add('savingNote2')
  try{
   const result=await request('/solidNotes2',{...p,...s.keys,action:remove?'delete':'save'})
   if(s!==session)return
   if(result.conflict)throw Error('Пометка уже изменена или удалена. Скопируйте свой текст и откройте список заново.')
   if(!remove&&!result.item)throw Error('Не удалось подтвердить запись пометки')
   s.items=s.items.filter(x=>x.id!==p.id)
   if(!remove)s.items.push(result.item)
   s.error='';status()
  }finally{s.busy=false;if(session===s)svg.classList.remove('savingNote2')}
 }
 function cancel(){
  if(!placing)return
  placing=false;view.pinMode(null);hint.hidden=true
  host.classList.remove('placingNote2');window.removeEventListener('keydown',escKey,true)
 }
 function escKey(e){if(e.key==='Escape'){e.stopImmediatePropagation();e.preventDefault();cancel()}}
 function place(previous){
  if(!session||session.busy)return
  if(stage.classList.contains('pinPick2'))return noteStatus('Завершите выбор точки или нажмите Esc')
  visible=true;status();placing=true
  host.classList.add('placingNote2');hint.hidden=false;hint.textContent='Укажите точку на поверхности · Отмена (Esc)'
  window.addEventListener('keydown',escKey,true)
  view.pinMode(hit=>{
   if(!hit?.at){hint.textContent='Нажмите на видимую грань модели · Отмена (Esc)';return}
   const {group,at,tri}=hit,{origin,mmPerUnit}=session.model
   cancel();edit({...previous,group,at,tri,origin:Array.from(origin),scale:mmPerUnit})
  })
 }
 function edit(pin){
  const s=session
  if(!s||editor||s.busy)return
  const dlg=editor=document.createElement('dialog')
  dlg.className='stepBatch2 noteEdit2'
  const rect=host.getBoundingClientRect()
  dlg.classList.toggle('atLeft2',rect.left>innerWidth-rect.right+1)
  dlg.innerHTML='<header><strong>Общая пометка</strong><button aria-label="Отмена">×</button></header><p></p><textarea maxlength="300" rows="3" aria-label="Текст выноски" placeholder="Например, нанести клей по контуру"></textarea><div><input type="color" aria-label="Цвет выноски"><button data-point>Указать точку</button><button data-auto>Авто</button></div><small>Видна всем, у кого есть доступ к папке проекта. Подпись можно перетащить мышью.</small><small role="alert"></small><footer><button data-delete>Удалить</button><button data-join>Сохранить</button></footer>'
  const q=sel=>dlg.querySelector(sel),text=q('textarea'),color=q('input'),warn=q('[role=alert]'),del=q('[data-delete]'),ok=q('[data-join]')
  q('p').textContent=solidName200(row());text.value=pin.text||'';color.value=guideColor2(pin);del.hidden=!pin.id
  const draft=()=>({...pin,text:text.value.trim(),color:color.value})
  if(!valid(pin))warn.textContent='Геометрия изменилась. Укажите точку заново.'
  q('[data-auto]').disabled=!pin.label
  q('[data-auto]').title='Автоматическое положение подписи'
  q('[data-auto]').onclick=()=>{pin={...pin,label:null};q('[data-auto]').disabled=true}
  q('header button').onclick=()=>dlg.close()
  q('[data-point]').onclick=()=>{dlg.close('place')}
  dlg.onclose=()=>{
   dlg.remove();if(editor===dlg)editor=null
   if(s!==session)return
   if(dlg.returnValue==='place')place(draft())
   else if(!s.busy)read(s)
  }
  async function submit(remove){
   if(s.busy)return
   if(!remove&&!text.value.trim()){warn.textContent='Введите текст пометки';text.focus();return}
   if(!remove&&!valid(pin)){warn.textContent='Укажите точку на модели';return}
   ok.disabled=del.disabled=q('[data-point]').disabled=true;warn.textContent='Сохранение…'
   try{await save(s,draft(),remove);dlg.close('saved')}
   catch(e){warn.textContent=e.message;ok.disabled=del.disabled=q('[data-point]').disabled=false}
  }
  ok.onclick=()=>submit(false)
  del.onclick=()=>{if(del.dataset.sure)submit(true);else{del.dataset.sure='1';del.textContent='Удалить для всех?'}}
  dlg.onkeydown=e=>{e.stopPropagation();if(e.ctrlKey&&e.key==='Enter'){e.preventDefault();ok.click()}}
  document.body.append(dlg);dlg.showModal();text.focus()
 }
 guideDrag2(svg,paint,(p,before)=>{
  const s=session
  if(!s?.items.includes(p))return
  save(s,p).catch(e=>{
   if(s!==session)return
   p.label=before;paint();noteStatus(e.message);read(s)
  })
 },()=>{},edit)
 button.onclick=e=>{
  e.stopPropagation()
  const s=session
  if(!s||s.busy)return
  if(placing)return cancel()
  const menu=[['＋ Добавить выноску',()=>{if(session===s)place()}],
   [visible?'Скрыть слой у меня':'Показать слой',()=>{visible=!visible;status()}],['Обновить пометки',()=>read(s)]]
  if(s.error||s.bad)menu.push([s.error||'Не прочитано файлов · '+s.bad,()=>{},true])
  if(s.items.length)menu.push(null)
  for(const p of s.items)menu.push([(valid(p)?'':'⚠ Уточнить точку · ')+p.text,()=>{if(session===s)edit(p)}])
  openMenu(e,'Пометки проекта',menu,null)
 }
 host.addEventListener('pointerdown',e=>{if(placing&&!stage.contains(e.target)&&e.target!==hint)cancel()},true)
 return {button,set(v){
  clearTimeout(timer);cancel();session=null;editor?.close();svg.dragTag=null
  svg.classList.remove('savingNote2')
  const r=row()
  button.hidden=!(local&&v?.mmPerUnit&&v.origin&&r?.file&&project())
  if(!button.hidden){
   session={keys:{project:project(),file:r.file,uid:r.uid},model:v,items:[],turn:0}
   poll()
  }
  status()
 }}
}
