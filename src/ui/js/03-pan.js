let table=$('rows').closest('table'),heads=$('heads')
const panDefaults={right:{mode:'auto',invert:true,speed:100},middle:{mode:'drag',invert:false,speed:100}}
function panOptions(key){
 let o=look.pan?.[key],d=panDefaults[key]
 return {mode:['auto','classic','drag','off'].includes(o?.mode)?o.mode:d.mode,invert:o?.invert??d.invert,speed:Math.max(10,Math.min(300,Number(o?.speed)||100))}
}
// What folds a row, a column or a card of a drawing into the small view.
const foldButtons107={middle:['Щелчок колёсиком','СКМ'],right:['Правая кнопка','ПКМ'],alt:['Alt + левая кнопка','Alt + ЛКМ'],off:['Отключено','']}
function foldButton107(){return Object.hasOwn(foldButtons107,look.fold107||'')?look.fold107:'middle'}
function foldTarget107(target){
 const col=headerColumn38(target)
 if(col)return ()=>toggleColumn38(col[0],col[1])
 const row=target.closest(':is(#rows,#rows2) tr[data-id]'),card=target.closest('#dwBody tr[data-copy]')
 return row?()=>toggleRow77(data[+row.dataset.id]):card?()=>$('dwBody').fold107(+card.dataset.copy):null
}
const panHints107={classic:'Как было раньше: нажмите и ведите мышь в сторону прокрутки. Без метки и без смены указателя, колёсиком — только по свободному месту.',auto:'Нажмите и отведите мышь: таблица едет в ту сторону, чем дальше, тем быстрее.',drag:'Таблица движется вместе с мышью, как лист под рукой.',off:'Эта кнопка таблицу не двигает.'}
function panPanel(){
 const speed=(id,min,max,step)=>'<span class="range74"><input type="range" min="'+min+'" max="'+max+'" step="'+step+'" id="'+id+'Speed"><output id="'+id+'Value"></output></span>'
 return '<section id="panPanel" hidden>'+mouseCard200()+
 card74('Мини-режим',setting74('Чем сворачивать','<select id="fold107">'+Object.entries(foldButtons107).map(([k,[name]])=>'<option value="'+k+'">'+name+'</option>').join('')+'</select>','Строку, столбец или карточку чертежа')+'<p class="muted" id="foldHint107"></p>')+
 Object.keys(panDefaults).map(key=>card74(key==='right'?'Перемещение правой кнопкой':'Перемещение колёсиком',
 setting74('Режим','<select id="'+key+'Mode"><option value="auto">Браузерный стиль</option><option value="classic">Прежний стиль</option><option value="drag">Рука — схватить и двигать</option><option value="off">Отключено</option></select>')+
 '<p class="muted" id="'+key+'Hint"></p>'+
 setting74('Скорость',speed(key,10,300,5))+switch74(key+'Invert','Обратное направление'))).join('')+
 card74('Вращение колеса',setting74('Скорость прокрутки',speed('wheel',30,300,10))+
 setting74('Листание строк','<span class="range74"><input id="rowSpeed43" type="range" min="1" max="25"><output id="rowRate43"></output></span>','Shift + правая кнопка и движение вверх или вниз'))+
 '<div class="actions74"><button type="button" id="resetPan">По умолчанию</button></div></section>'
}
function fillPan(reset=false){
 fillMouse200(reset)
 for(let key in panDefaults){
  let o=reset?panDefaults[key]:panOptions(key),mode=$(key+'Mode'),inv=$(key+'Invert'),speed=$(key+'Speed')
  // The natural direction differs: the page follows the hand, but scrolls towards the cursor.
  mode.value=o.mode;inv.checked=o.invert!==(o.mode==='auto'||o.mode==='classic');speed.value=o.speed
  mode.onchange=speed.oninput=sync
 }
 let wheel=$('wheelSpeed'),rate=$('rowSpeed43'),fold=$('fold107')
 wheel.value=reset?100:look.wheel107||100;wheel.oninput=sync
 rate.value=reset?6:look.rowSpeed43||6;rate.oninput=sync
 fold.value=reset?'middle':foldButton107();fold.onchange=sync
 function sync(){
  for(const key in panDefaults){
   const mode=$(key+'Mode').value
   $(key+'Speed').disabled=$(key+'Invert').disabled=mode==='off'
   $(key+'Value').textContent=$(key+'Speed').value+' %'
   $(key+'Hint').textContent=panHints107[mode]+(key==='middle'&&mode==='auto'&&fold.value!=='middle'?' Короткий щелчок включает прокрутку без удержания, следующий выключает.':'')
  }
  $('wheelValue').textContent=wheel.value+' %'
  $('rowRate43').value=Math.round(132/rate.value)+' пикс/строку'
  $('foldHint107').textContent={middle:'Короткий щелчок сворачивает. Нажатие с движением двигает таблицу.',right:'Короткий щелчок сворачивает. Меню строки и столбца откроется с Ctrl.',alt:'Нажмите с зажатой клавишей Alt.',off:'Сворачивание останется в меню по правой кнопке.'}[fold.value]
 }
 sync()
 $('resetPan').onclick=()=>fillPan(true)
}
function readPan(){
 readMouse200()
 look.rowSpeed43=+$('rowSpeed43').value;look.wheel107=+$('wheelSpeed').value;look.fold107=$('fold107').value
 return Object.fromEntries(Object.keys(panDefaults).map(k=>{
  const mode=$(k+'Mode').value
  return [k,{mode,invert:$(k+'Invert').checked!==(mode==='auto'||mode==='classic'),speed:+$(k+'Speed').value}]
 }))
}
function installRightPan(){
 let pan=null,blockMenu=false,frame=0,press=null,swallow=false
 const origin=document.createElement('i')
 origin.className='origin107';origin.hidden=true;document.body.append(origin)
 function end(){
  if(!pan)return
  let {box,id,active}=pan
  pan=null;cancelAnimationFrame(frame);frame=0
  if(origin.matches(':popover-open'))origin.hidePopover()
  origin.popover=null;origin.hidden=true
  if(active){
   box.classList.remove('rightPan','auto107')
   if(box.hasPointerCapture(id))box.releasePointerCapture(id)
  }
 }
 function start(){
  const auto=pan.mode==='auto'
  pan.active=true
  pan.box.classList.add('rightPan');pan.box.classList.toggle('auto107',auto)
  if(auto&&!pan.rows43){origin.style.left=pan.x+'px';origin.style.top=pan.y+'px';origin.hidden=false
   // The window of the graph lies over the page: the mark goes above it.
   if(pan.graph){origin.popover='manual';origin.showPopover()}}
 }
 function step43(d){
  if(!d)return
  document.body.dispatchEvent(new KeyboardEvent('keydown',{key:d>0?'ArrowDown':'ArrowUp',bubbles:true,cancelable:true}))
 }
 window.addEventListener('wheel',e=>{
  if(pan?.latched)end()
  const rate=(look.wheel107||100)/100,box=grid(e)
  if(rate===1||!box||e.ctrlKey||e.shiftKey||e.buttons||e.target.closest('textarea,select'))return
  const unit=e.deltaMode===1?40:e.deltaMode===2?box.clientHeight:1
  e.preventDefault();box.scrollBy(e.deltaX*unit*rate,e.deltaY*unit*rate)
 },{capture:true,passive:false})
 window.addEventListener('wheel',e=>{
  if(!e.shiftKey||!(e.buttons&2||pan?.mask===2)||!grid(e))return
  blockMenu=true;e.preventDefault();e.stopImmediatePropagation()
  if(pan){pan.dy=0;pan.y43=e.clientY;pan.rows43=true}
  step43(e.deltaY||e.deltaX)
 },{capture:true,passive:false})
 window.addEventListener('keyup',e=>{if(e.key==='Shift'&&pan?.rows43)end()},true)
 function tick(now){
  frame=0
  if(!pan||!pan.active)return
  // The window has been closed while its graph was moving.
  if(!pan.box.offsetWidth)return end()
  let p=pan,b=p.box,dt=Math.min(50,Math.max(0,now-p.last))/1000
  p.last=now
  if(p.rows43)return
  let velocity=d=>Math.sign(d)*Math.min(2600,Math.max(0,Math.abs(d)-5)*9)*p.gain
  let vx=velocity(p.dx),vy=velocity(p.dy)
  if(!vx&&!vy)return
  p.fx+=vx*dt;p.fy+=vy*dt
  let x=Math.trunc(p.fx),y=Math.trunc(p.fy)
  p.fx-=x;p.fy-=y
  if(x||y)b.scrollBy(x,y)
  frame=requestAnimationFrame(tick)
 }
 function grid(e){
  if(e.target.closest('dialog,[popover]'))return null
  // #list45 — the list on the right of the full-screen view: the wheel and the right button scroll it as the tables.
  return e.target.closest('.peekBox111 .peek111:not(.zip111),.panel,.dwGrid,.scroll111,#list45')
 }
 // The graph (90-graph200.js): the left button takes it by hand, the wheel button scrolls it as a browser does.
 const web=e=>e.target.closest?.('.webBox200')
 for(let event of ['mousedown','auxclick'])window.addEventListener(event,e=>{
  if(e.button===1&&(grid(e)||web(e)))e.preventDefault()
 },true)
 // One press does one thing. After any movement or scrolling its release does not fold.
 const spot=t=>headerColumn38(t)?.join()||t.closest?.(':is(#rows,#rows2) tr[data-id],#dwBody tr[data-copy]')||null
 window.addEventListener('mousedown',e=>{
  const chord=(e.buttons&(e.buttons-1))!==0
  press={button:e.button,x:e.clientX,y:e.clientY,spot:spot(e.target),time:performance.now(),used:chord}
 },true)
 window.addEventListener('mousemove',e=>{
  if(press&&e.buttons&&Math.hypot(e.clientX-press.x,e.clientY-press.y)>4)press.used=true
 },true)
 window.addEventListener('wheel',e=>{
  if(!e.buttons||!press)return
  press.used=true
  if(e.buttons&2&&grid(e))blockMenu=true
 },{capture:true,passive:true})
 document.addEventListener('scroll',()=>{if(press)press.used=true},true)
 const short=e=>press&&!press.used&&press.button===e.button&&performance.now()-press.time<700&&press.spot&&press.spot===spot(e.target)
 // The press that stops the scrolling does nothing else.
 for(let event of ['mousedown','mouseup','click','auxclick','contextmenu'])window.addEventListener(event,e=>{
  if(swallow){e.preventDefault();e.stopImmediatePropagation()}
 },true)
 window.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&pan?.latched){e.preventDefault();e.stopImmediatePropagation();end()}
 },true)
 window.addEventListener('pointerdown',e=>{
  swallow=!!pan?.latched
  end();blockMenu=false
  if(swallow){e.preventDefault();e.stopImmediatePropagation();return}
  const graph=e.button<2&&e.pointerType==='mouse'&&web(e)
  if(graph&&!e.button&&(e.ctrlKey||e.shiftKey||e.altKey||e.target.closest('input,textarea,select')))return
  if(!graph&&(![1,2].includes(e.button)||e.pointerType!=='mouse'))return
  let box=graph||grid(e)
  if(!box)return
  const preview=box.matches('.peek111')
  if(preview&&e.button!==2)return
  let o=panOptions(e.button===2?'right':'middle')
  if(graph)o={mode:e.button?'auto':'drag',invert:!!e.button,speed:100}
  if(o.mode==='off'||o.mode==='classic'&&e.button===1&&e.target.closest(':is(#rows,#rows2) tr[data-id],#dwBody tr[data-copy]'))return
  let rect=box.getBoundingClientRect(),scale=rect.width/box.offsetWidth||1
  if(e.clientX-rect.left>=(box.clientWidth+box.clientLeft)*scale||e.clientY-rect.top>=(box.clientHeight+box.clientTop)*scale)return
  pan={box,id:e.pointerId,x:e.clientX,y:e.clientY,left:box.scrollLeft,top:box.scrollTop,active:false,mask:[1,4,2][e.button],graph:!!graph,mode:preview?'drag':o.mode,preview,gain:(o.invert?1:-1)*o.speed/100/scale,fx:0,fy:0}
  if(!preview&&e.button===2&&e.shiftKey){pan.rows43=true;blockMenu=true;e.preventDefault();e.stopImmediatePropagation()}
 },true)
 window.addEventListener('pointermove',e=>{
  if(!pan||pan.id!==e.pointerId)return
  if(!pan.latched&&!(e.buttons&pan.mask)){end();return}
  let {box,x,y,left,top,gain}=pan,dx=e.clientX-x,dy=e.clientY-y
  if(!pan.active){
   if(dx*dx+dy*dy<36)return
   blockMenu=pan.mask===2;start()
   if(e.isTrusted)box.setPointerCapture(e.pointerId)
  }
  e.preventDefault()
  pan.rows43=!pan.preview&&e.shiftKey&&pan.mask===2
  if(pan.rows43){
   cancelAnimationFrame(frame);frame=0
   let size=Math.round(132/(look.rowSpeed43||6)),base=pan.y43??pan.y,n=Math.trunc((e.clientY-base)/size)
   if(n){pan.y43=base+n*size;for(let j=0;j<Math.min(Math.abs(n),30);j++)step43(n*Math.sign(gain))}
   return
  }
  if(pan.mode!=='drag'){
   pan.dx=dx;pan.dy=dy
   if(!frame){pan.last=performance.now();frame=requestAnimationFrame(tick)}
  }else{
   box.scrollLeft=left+dx*gain
   box.scrollTop=top+dy*gain
  }
 },true)
 for(let type of ['pointerup','pointercancel','lostpointercapture']){
  window.addEventListener(type,e=>{
   if(swallow)setTimeout(()=>{swallow=false},50)
   if(pan?.id!==e.pointerId||pan.latched)return
   // As in a browser, a click of the wheel button starts the scrolling, unless the click folds.
   if(type==='pointerup'&&pan.mask===4&&pan.mode==='auto'&&!pan.active&&(pan.graph||foldButton107()!=='middle')){pan.latched=true;start()}
   else end()
  },true)
 }
 window.addEventListener('blur',end)
 document.addEventListener('visibilitychange',end)
 window.addEventListener('contextmenu',e=>{
  if(!blockMenu||e.button!==2)return
  blockMenu=false;e.preventDefault();e.stopImmediatePropagation()
 },true)
 // A short click folds, a press with a movement has moved the table.
 function fold(e){
  const run=foldTarget107(e.target)
  if(!run)return
  e.preventDefault();e.stopImmediatePropagation();run()
 }
 window.addEventListener('auxclick',e=>{if(e.button===1&&foldButton107()==='middle'&&short(e))fold(e)},true)
 window.addEventListener('contextmenu',e=>{
  if(foldButton107()!=='right'||e.ctrlKey||e.button!==2||!foldTarget107(e.target))return
  if(short(e))return fold(e)
  // A press that has scrolled the table or lasted long does nothing here.
  e.preventDefault();e.stopImmediatePropagation()
 },true)
 for(let event of ['mousedown','click','dblclick'])window.addEventListener(event,e=>{
  if(!e.altKey||e.button||foldButton107()!=='alt'||!foldTarget107(e.target))return
  if(event==='click')return fold(e)
  e.preventDefault();e.stopImmediatePropagation()
 },true)
}
installRightPan()

