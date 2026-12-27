// The mouse over the sheets of «Просмотр»: what the wheel, Shift+wheel, and Ctrl+wheel do, chosen for
// drawings, specifications and the model in Настройки → «Мышь» (look.mouse200; without it the defaults below work).
// - rows: the next document, so a specification of four sheets is passed at one notch and never shown twice;
// - sheets: round inside the document in place; all: every sheet one after another; zoom; none.
// Ticks of their own: the arrows at the edges of a sheet (on), the magnifier, a click that enlarges a drawing (off), and the
// buttons beside every row of the sheet «СП» (on; off: only at the row under the mouse and at the chosen one).
const mouseModes200={draw:'Чертёж',spec:'Лист СП',model:'Модель'}
const mouseKeys200={wheel:'Колесо',shift:'Shift + колесо',ctrl:'Ctrl + колесо'}
const mouseActs200={rows:'Следующая строка',sheets:'Листы документа',all:'Все листы подряд',zoom:'Масштаб',none:'Ничего'}
const mouseDefaults200={draw:{wheel:'rows',shift:'sheets',ctrl:'zoom'},spec:{wheel:'rows',shift:'sheets',ctrl:'zoom'},model:{wheel:'rows',shift:'zoom',ctrl:'none'}}
function mouseList200(mode,key){return mode==='model'?['rows','zoom','none']:['rows','sheets','all','zoom','none']}
function mouseAct200(mode,key){
 const v=look.mouse200?.[mode]?.[key]
 return mouseList200(mode,key).includes(v)?v:mouseDefaults200[mode][key]
}
// Only what differs from these is saved. rowActs was true before 1.15.32: a saved true is therefore always a later choice of the user.
const mouseTicks200={wasd:true,arrows:true,lens:false,rowActs:false}
const mouseOn200=k=>look.mouse200?.[k]??mouseTicks200[k]
const mouseKey200=e=>e.ctrlKey?'ctrl':e.shiftKey?'shift':'wheel'
const mouseMode200=p=>livePage200(p)?'spec':'draw'
function mouseCard200(){
 const modes=Object.keys(mouseModes200)
 return card74('Просмотр чертежей и СП','<table class="mouse200"><tr><th></th>'+modes.map(m=>'<th scope="col">'+mouseModes200[m]+'</th>').join('')+'</tr>'+
  Object.entries(mouseKeys200).map(([k,name])=>'<tr><th scope="row">'+name+'</th>'+modes.map(m=>'<td>'+(mouseDefaults200[m][k]?'<select data-mouse200="'+m+':'+k+'" aria-label="'+mouseModes200[m]+' · '+name+'">'+mouseList200(m,k).map(a=>'<option value="'+a+'">'+mouseActs200[a]+'</option>').join('')+'</select>':'<span class="muted">—</span>')+'</td>').join('')+'</tr>').join('')+'</table>'+
  '<label class="set74"><span>Стрелки у краёв листа<small>Щелчок слева и справа листает листы документа, сверху и снизу ведёт к предыдущему и следующему документу</small></span><input type="checkbox" data-mousetick200="arrows"></label>'+
  '<label class="set74"><span>Лупа по щелчку<small>Щелчок по пустому месту чертежа увеличивает его, второй возвращает</small></span><input type="checkbox" data-mousetick200="lens"></label>'+
  '<label class="set74"><span>Значки у всех строк листа СП<small>«Карточка», «Связи», «Подключённые файлы». Без галочки — только у строки под мышью и у выбранной</small></span><input type="checkbox" data-mousetick200="rowActs"></label>')+
  card74('Клавиши','<label class="set74"><span>W A S D как стрелки<small>Строки и листы, в обычном виде и в режиме F. Сами стрелки тоже работают. В полях ввода буквы печатаются как обычно</small></span><input type="checkbox" data-mousetick200="wasd"></label>')
}
function lensCursor200(){document.body.classList.toggle('lens200',mouseOn200('lens'));document.body.classList.toggle('actsNear200',!mouseOn200('rowActs'))}
function fillMouse200(reset){
 for(const el of document.querySelectorAll('[data-mouse200]')){
  const [m,k]=el.dataset.mouse200.split(':')
  el.value=reset?mouseDefaults200[m][k]:mouseAct200(m,k)
 }
 for(const el of document.querySelectorAll('[data-mousetick200]')){const k=el.dataset.mousetick200;el.checked=reset?mouseTicks200[k]:mouseOn200(k)}
}
function readMouse200(){
 const out={}
 for(const el of document.querySelectorAll('[data-mouse200]')){
  const [m,k]=el.dataset.mouse200.split(':')
  if(el.value!==mouseDefaults200[m][k])(out[m]??={})[k]=el.value
 }
 for(const el of document.querySelectorAll('[data-mousetick200]')){const k=el.dataset.mousetick200;if(el.checked!==mouseTicks200[k])out[k]=el.checked}
 if(Object.keys(out).length)look.mouse200=out;else delete look.mouse200
 setTimeout(()=>{lensCursor200();if(strip190.box)specHint200()},0)
}
// ---- the sheets of the strip
const firstOf200=i=>i-strip190.pages[i].page
// The first sheet of the document that lies steps documents away; -1 or the number of the sheets when there is none.
function stripDoc200(at,steps){
 const p=strip190.pages
 for(;steps>0;steps--){at=firstOf200(at)+p[at].count;if(at>=p.length)return p.length}
 for(;steps<0;steps++){at=firstOf200(at)-1;if(at<0)return -1;at=firstOf200(at)}
 return at
}
// One drawing at a time and the rows of the specifications are in the table: such a row has the sheets of its specification,
// the row of the assembly only its drawing.
function stripLeaves200(at,next){
 const p=strip190.pages
 return stripOne200()&&(next<0||next>=p.length||!!p[at].spec!==!!p[next].spec&&!!specRow200(p[at].spec?p[at]:p[next]))
}
function stripSheets200(at,step){
 const st=strip190,p=st.pages[at]
 if(!(p?.count>1))return false
 liveCommit200()
 const next=firstOf200(at)+(p.page+step+p.count)%p.count
 stripGo190(next);stripTree190(st.pages[next])
 return true
}
// Shift+wheel comes from Windows as a sideways notch, a touchpad sends small steps: one step for every 50 px.
function mouseNotch200(e,w){
 const d=(e.deltaY||e.deltaX)*(e.deltaMode===1?33:e.deltaMode===2?800:1)
 if(e.timeStamp-w.time>400||Math.sign(d)!==Math.sign(w.sum))w.sum=0
 w.time=e.timeStamp
 if(Math.abs(d)>=50){w.sum=0;return Math.sign(d)}
 w.sum+=d
 if(Math.abs(w.sum)<100)return 0
 const n=Math.sign(w.sum);w.sum=0
 return n
}
// The sheet under the mouse: the live sheets of a specification lie over the pages of the strip.
function pageUnder200(e){
 const live=e.target.closest('.specLive200'),paper=e.target.closest('.spPaper150'),page=e.target.closest('[data-page190]')
 return page?+page.dataset.page190:live&&paper?live200.first+[...live.children].indexOf(paper):strip190.current
}
// A place of the sheet that holds nothing to choose or to edit.
function freePlace200(e){
 const t=e.target
 if(t.closest('.specLive200'))return !t.closest('input,button,[data-sprow150]')
 const page=t.closest('[data-page190]')
 if(!page)return !!t.closest('.scroll190')
 if(t.closest('[data-zone200]:not([data-zone200=tt]),[data-open190],.sbLead180')||stripNear190(e,page)||placeAt200(t,e.clientX,e.clientY)||liveAim200(e))return false
 const p=strip190.pages[+page.dataset.page190],q=specEntry200(p)
 if(!q)return true
 const sheet=q.sheet&&q.s?.links&&normSheet200(page)
 if(!sheet){const r=paperRect200(+page.dataset.page190);return e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom}
 return !printedAt200(q,p.page,fitSheet200(page.querySelector('.sheet190').getBoundingClientRect(),sheet.w,sheet.h),e.clientX,e.clientY)
}
// The paper of page «at» on the screen: the live sheet of a specification, the leaf with the numbers or the picture. The button
// around a picture is as large as the whole page, so it stands in only while there is nothing else.
function paperRect200(at){
 const st=strip190,page=st.scroll.querySelector('[data-page190="'+at+'"]')
 const el=st.scroll.querySelector('.specLive200')?.children[at-live200.first]||page?.querySelector('.leaf190')||page?.querySelector('.sheet190 img')||page||st.scroll,r=el.getBoundingClientRect()
 if(!el.matches('img')||!el.naturalWidth)return r
 const k=Math.min(r.width/el.naturalWidth,r.height/el.naturalHeight),w=el.naturalWidth*k,h=el.naturalHeight*k
 return new DOMRect(r.left+(r.width-w)/2,r.top+(r.height-h)/2,w,h)
}
// The edge of the sheet the mouse is at: left and right turn its sheets, up and down go to the document before and after.
// The arrows begin at the edge of the paper and go outwards. Where the paper leaves less than 32 px beside it, a strip of the
// paper makes up for the rest. An edge out of sight (an enlarged sheet) has no arrow.
function edge200(e,at){
 const st=strip190,s=st.scroll.getBoundingClientRect(),r=paperRect200(at),right=s.left+st.scroll.clientWidth,bottom=s.top+st.scroll.clientHeight
 const past=(gap,inside)=>gap<-3?-1:Math.max(0,32-Math.max(0,gap))-inside
 const list=[['up',past(r.top-s.top,e.clientY-r.top)],['down',past(bottom-r.bottom,r.bottom-e.clientY)]]
 if(st.pages[at].count>1)list.push(['left',past(r.left-s.left,e.clientX-r.left)],['right',past(right-r.right,r.right-e.clientX)])
 return list.filter(([,d])=>d>0).sort((a,b)=>b[1]-a[1])[0]?.[0]||''
}
// The next row that has a sheet: a screw without a drawing is not a document. Without the table on the screen the tree is walked.
function rowSheet200(step){
 const body=cursorBody76(),none=()=>noteStatus(step>0?'Это последний документ':'Это первый документ')
 if(!body.offsetWidth){
  const list=[data[root.id],...treeInside200(data[root.id])].filter(r=>!r.excluded),at=list.findIndex(r=>r.id===anchor),next=(step>0?list.slice(at+1):list.slice(0,Math.max(0,at)).reverse()).find(hasSheet200)
  return next?selectInTree180(next):none()
 }
 const rows=arrowRows200(body),at=arrowAt200(body,rows)
 let i=at+step
 if(body===$('rows'))while(rows[i]&&(eyePass200(rows[i])||!rows[i].dataset.spw42&&!hasSheet200(data[+rows[i].dataset.id]||{})))i+=step
 return rows[i]?wheelRows200(i-at):leaveArea200(step,r=>hasSheet200(r))||none()
}
// The document before or after.
function stripNext200(at,step){
 const st=strip190
 liveCommit200()
 let next=stripDoc200(at,step)
 if(stripLeaves200(at,next)){if(!window.ownWheel200?.(st.dock,step,hasSheet200))rowSheet200(step);return}
 if(!st.all200&&(next<0||next>=st.pages.length))next=stripDoc200(stripWiden200(at),step)
 const n=st.pages.length
 if(next<0)next=firstOf200(n-1);else if(next>=n)next=0
 stripRowFirst200(st.pages[next]);stripMove200(next,stripTop200(next))
}
// A click on a free place. The one that ended the typing or moved the sheet does nothing more.
function freeClick200(e){
 const at=pageUnder200(e),p=strip190.pages[at]
 if(!p||strip190.typing200)return
 const edge=mouseOn200('arrows')&&edge200(e,at)
 if(edge==='left'||edge==='right')return stripSheets200(at,edge==='left'?-1:1)
 if(edge)return stripNext200(at,edge==='up'?-1:1)
 if(mouseOn200('lens')&&mouseMode200(p)==='draw')stripLens200(e)
}
function mouseMount200(scroll){
 lensCursor200()
 let drag=null
 scroll.addEventListener('pointerdown',e=>{
  const st=strip190
  st.dragged200=false;st.typing200=!!live200.box?.contains(document.activeElement)
  if(e.button||e.target.closest('input,.spGrip150,[draggable=true],.specLive200 button'))return
  const r=scroll.getBoundingClientRect()
  if(e.clientX>r.left+scroll.clientWidth||e.clientY>r.top+scroll.clientHeight)return
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,left:scroll.scrollLeft,top:scroll.scrollTop,row:e.target.closest('.docRow200'),rowLeft:e.target.closest('.docRow200')?.scrollLeft}
 })
 scroll.addEventListener('pointermove',e=>{
  if(!drag){mouseCursor200(e);return}
  if(!(e.buttons&1)){drag=null;return}
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y
  if(!strip190.dragged200){
   if(Math.hypot(dx,dy)<=4)return
   strip190.dragged200=true
   if(e.isTrusted)scroll.setPointerCapture(drag.id)
   scroll.classList.add('drag200')
  }
  // A whole sheet has nowhere to go; an enlarged one and the small ones follow the hand.
  if(strip190.zoom!==1){if(!drag.row)scroll.scrollLeft=drag.left-dx;scroll.scrollTop=drag.top-dy}
  // The sheets of one document side by side (99-view-row200.js) follow the hand sideways at any scale.
  if(drag.row)drag.row.scrollLeft=drag.rowLeft-dx
 })
 for(const type of ['pointerup','pointercancel','lostpointercapture'])scroll.addEventListener(type,()=>{drag=null;scroll.classList.remove('drag200')})
 scroll.addEventListener('dragstart',e=>{if(e.target.closest('.sheet190'))e.preventDefault()})
 scroll.addEventListener('pointerleave',()=>{delete scroll.dataset.turn200})
 // The click at the end of a movement is not a click.
 scroll.addEventListener('click',e=>{if(strip190.dragged200){strip190.dragged200=false;e.preventDefault();e.stopImmediatePropagation()}},true)
}
let cursorFrame200=0
function mouseCursor200(e){
 if(cursorFrame200)return
 cursorFrame200=requestAnimationFrame(()=>{
  cursorFrame200=0
  const scroll=strip190.scroll,at=pageUnder200(e),p=strip190.pages[at]
  if(!e.target.isConnected||!p)return
  const side=mouseOn200('arrows')&&edge200(e,at)||'',free=side&&freePlace200(e)
  if(free)scroll.dataset.turn200=side;else delete scroll.dataset.turn200
 })
}
function hintLines200(p){
 const m=mouseMode200(p),many=p.count>1,out=[]
 const say={rows:'следующая строка',sheets:many&&'листы',all:'все листы подряд',zoom:'масштаб'}
 for(const [k,name] of [['shift','Shift + колесо'],['ctrl','Ctrl + колесо']]){const t=say[mouseAct200(m,k)];if(t)out.push([name,t])}
 if(mouseOn200('arrows'))out.push(['Щелчок у края',(many?'‹ › листы, ':'')+'↑ ↓ документы'])
 return out
}
// The model picture (16-dock.js): the wheel chosen for it.
function modelZoom200(e,target){
 const img=target.matches('img')?target:target.querySelector('img')
 if(!img)return
 const now=+img.dataset.zoom39||1,scale=Math.max(1,Math.min(8,(e.deltaY||e.deltaX)>0?now/1.15:now*1.15)),box=target.getBoundingClientRect()
 img.dataset.zoom39=scale
 img.style.transformOrigin=((e.clientX-box.left)/box.width*100)+'% '+((e.clientY-box.top)/box.height*100)+'%'
 img.style.transform='scale('+scale+')'
}
