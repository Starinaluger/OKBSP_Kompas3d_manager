// «Не прокручивать»: the columns of «Структура» with this tick stay at the left edge while the table scrolls sideways.
// The tick is in the header of a column and in its menu (columnMenu106, 15-fonts-headers.js). It belongs to the column,
// not to its place: a pinned column may stand anywhere, it scrolls up to the edge and stops after the pinned ones before it.
// look.pinCols190 = keys of the columns; until the first choice these are the first two of the table.
const pinStyle190=document.head.appendChild(document.createElement('style'))
function pinCols190(){
 // The order of the columns of the user is known only with a project.
 if(!Array.isArray(look.pinCols190)){
  const first=visibleCols().slice(0,2)
  if(!snapshot)return first
  look.pinCols190=first
 }
 return look.pinCols190
}
function togglePin190(key){
 const keys=pinCols190()
 look.pinCols190=keys.includes(key)?keys.filter(k=>k!==key):[...keys,key]
 savePrefs();placePins190()
}
function placePins190(){
 const css=(window.two200?.ready?sides200():[1]).map(n=>window.two200?.ready?inSide200(n,sidePins200):sidePins200()).join('')
 if(pinStyle190.textContent!==css)pinStyle190.textContent=css
}
function sidePins200(){
 const keys=pinCols190(),cells=[...heads.cells],room=table.parentNode.clientWidth
 let left=cells[0]?.offsetWidth||0,css='',last=0
 // In a narrow half the pinned columns must leave a place for the rest, or it could not be scrolled into view.
 // The first ones are let go first: the user needs «Обозначение» at the edge, and it stands second.
 const pinned=cells.filter(th=>th.dataset.col&&keys.includes(th.dataset.col))
 let sum=left+pinned.reduce((a,th)=>a+th.offsetWidth,0)
 while(room&&pinned.length&&sum>room-48)sum-=pinned.shift().offsetWidth
 for(const [i,th] of cells.entries()){
  if(!th.dataset.col)continue
  const on=keys.includes(th.dataset.col)
  let tick=th.querySelector('.pin190')
  if(!tick){
   tick=document.createElement('input');tick.type='checkbox';tick.className='pin190'
   tick.onchange=()=>togglePin190(th.dataset.col)
   th.append(tick)
  }
  tick.checked=on
  const fits=pinned.includes(th)
  tick.title='Не прокручивать: столбец остаётся слева при прокрутке вбок'+(on&&!fits?'. Сейчас прокручивается: в узкой таблице не хватает места':'')
  tick.setAttribute('aria-label','Не прокручивать')
  if(!on||!fits)continue
  const n=i+1
  css+='body #'+$('rows').id+' tr>td:nth-child('+n+'){position:sticky;z-index:2;background-color:inherit;left:'+left+'px}body #'+$('rows').id+'#'+$('rows').id+'#'+$('rows').id+' tr:is(.sel,.cursor40,body.tc200 *):not(.edited99)>td:nth-child('+n+'):not(.changed,.painted){background-color:inherit!important}body #'+heads.id+' th:nth-child('+n+'){position:sticky;z-index:4;left:'+left+'px}'
  left+=th.offsetWidth;last=n
 }
 if(last)css+='body #'+$('rows').id+' tr>td:nth-child('+last+'){box-shadow:inset -1px 0 var(--ui-edge)}'
 return css
}
// The widths change by hand, with the fonts and with the half; the headers are drawn anew by render().
const pinSizes190=new ResizeObserver(()=>wait200(placePins190)||placePins190())
function watchPins190(){
 pinSizes190.disconnect()
 for(const id of ['heads','heads2']){
  const row=document.getElementById(id)
  pinSizes190.observe(row.closest('.panel'))
  for(const th of row.cells)pinSizes190.observe(th)
 }
 placePins190()
}
for(const id of ['heads','heads2'])new MutationObserver(watchPins190).observe(document.getElementById(id),{childList:true})
watchPins190()
// In a narrow column the pin would lie on the title: there it is only in the menu of the right button («Не прокручивать»).
document.addEventListener('pointerover',e=>{
 const th=e.target.closest?.('#heads>th[data-col],#heads2>th[data-col]')
 if(th)th.classList.toggle('slim200',th.offsetWidth<130)
})
