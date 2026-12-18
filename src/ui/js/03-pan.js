const table=document.querySelector('table'),heads=$('heads')
const panDefaults={right:{mode:'auto',invert:true,speed:100},middle:{mode:'drag',invert:false,speed:100}}
function panOptions(key){
 let o=look.pan?.[key],d=panDefaults[key]
 return {mode:['auto','drag','off'].includes(o?.mode)?o.mode:d.mode,invert:o?.invert??d.invert,speed:Math.max(10,Math.min(300,Number(o?.speed)||100))}
}
function panPanel(){
 return '<section id="panPanel" hidden>'+Object.keys(panDefaults).map(key=>
 '<div class="card74"><h4>'+(key==='right'?'Правая кнопка мыши':'Нажатие колеса')+'</h4>'+
 setting74('Режим прокрутки','<select id="'+key+'Mode"><option value="auto">Непрерывная прокрутка</option><option value="drag">Перетаскивание</option><option value="off">Отключено</option></select>')+
 switch74(key+'Invert','Инверсия')+
 setting74('Чувствительность','<span class="range74"><input type="range" min="10" max="300" step="5" id="'+key+'Speed"><output id="'+key+'Value"></output></span>')+'</div>').join('')+
 '<div class="card74"><h4>Листание строк</h4>'+setting74('Shift + правая кнопка','<span class="range74"><input id="rowSpeed43" type="range" min="1" max="25"><output id="rowRate43"></output></span>')+'<p class="muted">С зажатой Shift и правой кнопкой сдвиньте мышь вверх или вниз. Колесо с этими клавишами переключает по одной строке.</p><p class="muted">В непрерывном режиме удерживайте кнопку и отведите мышь от точки нажатия. Чем дальше курсор, тем быстрее прокрутка. Верните его в исходную точку для паузы или отпустите кнопку для остановки.</p><div class="actions74"><button type="button" id="resetPan">По умолчанию</button></div></div></section>'
}
function fillPan(reset=false){
 for(let key in panDefaults){
  let o=reset?panDefaults[key]:panOptions(key),mode=$(key+'Mode'),inv=$(key+'Invert'),speed=$(key+'Speed')
  mode.value=o.mode;inv.checked=o.invert;speed.value=o.speed
  function sync(){
   speed.disabled=inv.disabled=mode.value==='off'
   $(key+'Value').textContent=speed.value+' %'
   inv.parentNode.title=inv.checked?'Курсор вниз — прокрутка вниз':'Курсор вниз — прокрутка вверх'
  }
  mode.onchange=inv.onchange=speed.oninput=sync;sync()
 }
 let rate=$('rowSpeed43')
 rate.value=reset?6:look.rowSpeed43||6
 rate.oninput=()=>$('rowRate43').value=Math.round(132/rate.value)+' пикс/строку';rate.oninput()
 $('resetPan').onclick=()=>fillPan(true)
}
function readPan(){
 look.rowSpeed43=+$('rowSpeed43').value
 return Object.fromEntries(Object.keys(panDefaults).map(k=>[k,{mode:$(k+'Mode').value,invert:$(k+'Invert').checked,speed:+$(k+'Speed').value}]))
}
function installRightPan(){
 let pan=null,blockMenu=false,frame=0
 function end(){
  if(!pan)return
  let {box,id,active}=pan
  pan=null;cancelAnimationFrame(frame);frame=0
  if(active){
   box.classList.remove('rightPan')
   if(box.hasPointerCapture(id))box.releasePointerCapture(id)
  }
 }
 function step43(d){
  if(!d)return
  document.body.dispatchEvent(new KeyboardEvent('keydown',{key:d>0?'ArrowDown':'ArrowUp',bubbles:true,cancelable:true}))
 }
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
 function grid(e){return e.target.closest('.panel,.dwGrid')&&!e.target.closest('dialog,[popover]')?e.target.closest('.panel,.dwGrid'):null}
 for(let event of ['mousedown','auxclick'])window.addEventListener(event,e=>{
  if(e.button===1&&grid(e))e.preventDefault()
 },true)
 window.addEventListener('pointerdown',e=>{
  end();blockMenu=false
  if(e.button===1&&e.target.closest('#rows tr[data-id],#dwBody tr[data-copy]'))return
  if(![1,2].includes(e.button)||e.pointerType!=='mouse')return
  let box=grid(e)
  if(!box)return
  let o=panOptions(e.button===2?'right':'middle')
  if(o.mode==='off')return
  let rect=box.getBoundingClientRect(),scale=rect.width/box.offsetWidth||1
  if(e.clientX-rect.left>=(box.clientWidth+box.clientLeft)*scale||e.clientY-rect.top>=(box.clientHeight+box.clientTop)*scale)return
  pan={box,id:e.pointerId,x:e.clientX,y:e.clientY,left:box.scrollLeft,top:box.scrollTop,active:false,mask:e.button===2?2:4,mode:o.mode,gain:(o.invert?1:-1)*o.speed/100/scale,fx:0,fy:0}
  if(e.button===2&&e.shiftKey){pan.rows43=true;blockMenu=true;e.preventDefault();e.stopImmediatePropagation()}
 },true)
 window.addEventListener('pointermove',e=>{
  if(!pan||pan.id!==e.pointerId)return
  if(!(e.buttons&pan.mask)){end();return}
  let {box,x,y,left,top,gain}=pan,dx=e.clientX-x,dy=e.clientY-y
  if(!pan.active){
   if(dx*dx+dy*dy<36)return
   pan.active=true;blockMenu=pan.mask===2
   box.classList.add('rightPan')
   if(e.isTrusted)box.setPointerCapture(e.pointerId)
  }
  e.preventDefault()
  pan.rows43=e.shiftKey&&pan.mask===2
  if(pan.rows43){
   cancelAnimationFrame(frame);frame=0
   let size=Math.round(132/(look.rowSpeed43||6)),base=pan.y43??pan.y,n=Math.trunc((e.clientY-base)/size)
   if(n){pan.y43=base+n*size;for(let j=0;j<Math.min(Math.abs(n),30);j++)step43(n*Math.sign(gain))}
   return
  }
  if(pan.mode==='auto'){
   pan.dx=dx;pan.dy=dy
   if(!frame){pan.last=performance.now();frame=requestAnimationFrame(tick)}
  }else{
   box.scrollLeft=left+dx*gain
   box.scrollTop=top+dy*gain
  }
 },true)
 for(let type of ['pointerup','pointercancel','lostpointercapture']){
  window.addEventListener(type,e=>{if(pan?.id===e.pointerId)end()},true)
 }
 window.addEventListener('blur',end)
 document.addEventListener('visibilitychange',end)
 window.addEventListener('contextmenu',e=>{
  if(!blockMenu||e.button!==2)return
  blockMenu=false;e.preventDefault();e.stopImmediatePropagation()
 },true)
}
installRightPan()

