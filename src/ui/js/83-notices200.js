// Notices of change («извещения», the user's request of 2026-12-23): a click on the number in «№ докум.» — the stamp or
// «Лист регистрации изменений» — opens the file of the notice. openNotice200 is the way in for the future module, the files
// are found and remembered by 18-notices.py. The cell itself is edited through «Исправить номер» or with Tab.
const noticeCell200=k=>/^160(_\d+)?$/.test(k)||regKey200(k)&&k%10===6
const noticeText200=v=>/\d/.test(v||'')?String(v).trim():''
// The field of the live sheet that holds a number and is not being typed in.
function noticeField200(e){
 const el=e.target.closest?.('.specLive200 input[data-spstamp150]')
 return el&&el!==document.activeElement&&noticeCell200(el.dataset.spstamp150)&&noticeText200(el.value)?el:null
}
// The same on the issued PDF: {number, stamp, doc}.
function noticePrint200(e){
 const page=e.target.closest?.('.strip190 [data-page190]'),p=page&&strip190.pages[+page.dataset.page190],entry=p&&specEntry200(p)
 if(!p?.pdf||!entry?.sheet)return null
 const stamp=regPrint200(e)?.key||liveAim200(e)?.stamp
 if(!stamp||!noticeCell200(stamp))return null
 const number=noticeText200(entry.sheet.stamp.fields[stamp]?.text)
 return number?{number,stamp,doc:entry.spw}:null
}
async function openNotice200(number,ctx={}){
 zoneClose200()
 const pop=zones200.pop=document.createElement('div'),y=ctx.y??innerHeight/3,at={left:ctx.x??innerWidth/2,top:y<innerHeight/2?0:y-8,bottom:y+8},key=snapshot.project
 let r=null,busy='',bad='',said=''
 pop.className='zonePop200 noticePop200';pop.setAttribute('role','dialog');pop.setAttribute('aria-label','Извещение '+number);pop.tabIndex=-1
 const where=f=>(f.folder||'папка проекта')+' · '+f.date.slice(0,10).split('-').reverse().join('.')
 const file=(f,kind)=>'<button type="button" class="noticeFile200" data-noticeopen200="'+f.key+'" title="Открыть '+esc(f.name)+'"><b>'+esc((kind?kind+' · ':'')+f.name)+'</b><small>'+esc(where(f))+'</small></button>'
 const draw=()=>{
  const act=document.activeElement?.closest?.('.noticePop200')===pop?document.activeElement.dataset.notice200:''
  let html='<b>Извещение '+esc(number)+(r&&!r.main?' не найдено':'')+'</b>'
  if(!r)html+=bad?'':'<small>Ищу файл в папке проекта…</small>'
  else{
   if(r.lost)html+='<small class="warn">Привязанного файла больше нет: '+esc(r.lost)+'</small>'
   if(r.main)html+=file(r.main,r.attached?'Привязан':'')+(r.pdf?file(r.pdf,'PDF'):'')+r.copies.map(f=>'<small'+(f.same?'>Есть такая же копия':' class="warn">Есть другая копия')+' в «'+esc(f.folder||'папка проекта')+'»'+(f.same?'':' (отличается)')+':</small>'+file(f)).join('')
   else html+='<small>Искал CDW, DOCX и PDF с этим номером в имени в папке '+esc(r.base)+(r.history.length?'. Нашлись только старые и отправленные копии, они ниже.':'')+'</small>'
   if(r.history.length)html+='<details'+(r.main?'':' open')+'><summary>История · '+r.history.length+'</summary><div class="noticeList200">'+r.history.map(f=>file(f)).join('')+'</div></details>'
   if(r.zips.length)html+='<details><summary>В архивах ZIP · '+r.zips.length+'</summary><div class="noticeList200">'+r.zips.map(z=>'<small>'+esc(z)+'</small>').join('')+'</div></details>'
  }
  if(bad)html+='<small class="bad" role="alert">'+esc(bad)+'</small>'
  else if(busy||said)html+='<small role="status">'+esc(busy||said)+'</small>'
  html+='<div class="line"><button type="button"'+(r&&!r.main?' class="primary"':'')+' data-notice200="attach">'+(r?.main?'Привязать другой…':'Привязать файл…')+'</button>'+
   (r?.main?'<button type="button" data-notice200="look">Просмотр</button>':'')+
   (r?.attached?'<button type="button" data-notice200="detach">Отвязать</button>':'')+
   (r&&!r.main?'<button type="button" data-notice200="draft">Создать черновик</button>':'')+
   (ctx.edit?'<button type="button" data-notice200="edit">Исправить номер</button>':'')+'<button type="button" data-notice200="journal">Все извещения…</button></div>'
  const open=[...pop.querySelectorAll('details')].map(d=>d.open)
  pop.innerHTML=html
  if(open.length)pop.querySelectorAll('details').forEach((d,i)=>{if(i in open)d.open=open[i]})
  for(const b of pop.querySelectorAll('button'))if(busy)b.disabled=true
  zonePlace200(pop,{getBoundingClientRect:()=>at})
  ;(act&&pop.querySelector('[data-notice200="'+act+'"]')||pop).focus({preventScroll:true})
 }
 const alive=()=>zones200.pop===pop&&snapshot.project===key
 const run=async(text,o)=>{
  busy=text;bad=said='';draw()
  try{return await request('/notices200',o)}
  catch(e){bad=e.message}
  finally{busy=''}
 }
 const open=async k=>{const x=await run('Открываю…',{action:'open',key:k});said=x?.message||'';if(alive())draw();else if(x)noteStatus(x.message);else noteStatus(bad)}
 const ask=async(action,text)=>{const x=await run(text,{action,number,doc:ctx.doc});if(x&&!x.cancel)r=x;if(alive())draw();return x}
 pop.onclick=e=>{
  const f=e.target.closest('[data-noticeopen200]')?.dataset.noticeopen200,a=e.target.closest('[data-notice200]')?.dataset.notice200
  if(f)open(f)
  else if(a==='edit'){zoneClose200();ctx.edit()}
  else if(a==='draft'){zoneClose200();izvEdit200('',number,ctx.doc)}
  else if(a==='journal'){zoneClose200();journal200(r?.id||'')}
  else if(a==='look'){zoneClose200();noticeFile200(r.main,r.pdf,{el:ctx.el,sign:'notice:'+noticeText200(number)})}
  else if(a==='attach')ask('attach','Выберите файл…')
  else if(a==='detach')ask('detach','Ищу файл в папке проекта…')
 }
 // An opened list makes the window taller: it is put anew so that the buttons stay on the screen.
 pop.addEventListener('toggle',()=>zonePlace200(pop,{getBoundingClientRect:()=>at}),true)
 pop.onkeydown=e=>{e.stopPropagation();if(e.key==='Escape'){e.preventDefault();zoneClose200()}}
 document.body.append(pop);draw()
 await ask('find','')
 if(r?.main&&ctx.open!==false&&alive())await open(r.main.key)
}
// A press on the number is not a press on a field: it gets no cursor. A field being typed in is left as it is.
window.addEventListener('mousedown',e=>{if(!e.button&&!e.shiftKey&&noticeField200(e)){e.preventDefault();document.activeElement?.closest?.('.specLive200')&&document.activeElement.blur()}},true)
// open: false shows the window without opening the file (the menu of the field).
function noticeOfField200(el,number,e,open){
 const stamp=el.dataset.spstamp150
 openNotice200(number,{x:e.clientX,y:e.clientY,open,el,doc:live200.spw,edit:()=>liveFocus200({stamp},true)})
}
window.addEventListener('click',e=>{
 if(e.shiftKey||e.ctrlKey||e.altKey)return
 const el=noticeField200(e),print=el?null:noticePrint200(e)
 if(!el&&!print||strip190.dragged200)return
 e.preventDefault();e.stopImmediatePropagation()
 if(e.detail>1)return
 if(el)noticeOfField200(el,noticeText200(el.value),e,true)
 else openNotice200(print.number,{x:e.clientX,y:e.clientY,el:e.target,doc:print.doc,edit:()=>liveOpen200(()=>liveFocus200({stamp:print.stamp},true))})
},true)
// The hand and the hint: on the live sheet before the first press, on the PDF where the number is printed.
let noticeHover200=null
window.addEventListener('mousemove',e=>{
 const field=noticeField200(e),print=field?null:e.buttons?null:noticePrint200(e),el=field||(print?e.target:null)
 if(noticeHover200&&noticeHover200.el!==el){noticeHover200.el.classList.remove('noticeHand200');noticeHover200.el.title=noticeHover200.title;noticeHover200=null}
 if(el&&!noticeHover200){
  noticeHover200={el,title:el.title};el.classList.add('noticeHand200')
  el.title='Открыть извещение '+(field?noticeText200(field.value):print.number)
 }
},{passive:true})
