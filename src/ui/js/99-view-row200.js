// «Листы документа слева направо»: a tick in mode F (43-view190.js), on until it is taken off (look.viewRow200===false), and a line of the
// menu «Вид» in the halves, off until it is set (look.halfRow200, each «Просмотр» its own). The documents stay one under another as they were
// (42-strip190.js), the sheets of a document that has several stand side by side in a row of their own (.docRow200) that moves sideways.
// strip190.lines200: the number of the line of every sheet, null without the tick; then everything is as before.
const rowBar200=14 // the room of the bar under a row, kept for a short one too
function rowOn200(){return document.body.dataset.view190?look.viewRow200!==false:!!look.halfRow200}
// The tick of mode F and the line of «Вид» in it change one and the same; in a half the line belongs to its «Просмотр».
function rowSet200(on){
 if(document.body.dataset.view190)look.viewRow200=on
 else if(on)look.halfRow200=true
 else delete look.halfRow200
 savePrefs();rowSync200()
}
function rowTick200(){
 strip190.box.querySelector('[data-look200=row]').setAttribute('aria-pressed',String(rowOn200()))
}
function rowOf200(i){return strip190.lines200&&strip190.scroll.querySelector('[data-page190="'+i+'"]')?.closest('.docRow200')||null}
function stripTop200(i){return (strip190.lines200?.[i]??i)*stripPageHeight190()}
// Puts the sheets in rows or takes them out again. The sheets themselves stay, with their pictures.
function rowWrap200(){
 const s=strip190,on=rowOn200()
 for(const row of s.scroll.querySelectorAll('.docRow200'))row.replaceWith(...row.querySelectorAll('[data-page190]'))
 rowTick200()
 s.lines200=on?[]:null
 if(!on)return
 let line=-1,row=null
 for(const el of [...s.scroll.querySelectorAll('[data-page190]')]){
  const i=+el.dataset.page190,p=s.pages[i]
  if(!p.page){line++;row=null}
  s.lines200[i]=line
  if(p.count<2)continue
  if(!row){row=document.createElement('div');row.className='docRow200';el.before(row)}
  row.append(el)
  const img=el.querySelector('.sheet190 img')
  if(img)rowPicture200(img)
 }
}
// The sheet in place of a line: the one that was, while at least half of it is seen, else the nearest to the middle.
function rowHere200(line){
 const s=strip190,list=s.pages.flatMap((p,i)=>s.lines200[i]===line?[i]:[])
 if(!list.length)return s.pages.length-1
 const row=rowOf200(list[0])
 if(!row)return list[0]
 const at=i=>s.scroll.querySelector('[data-page190="'+i+'"]'),mid=row.scrollLeft+row.clientWidth/2
 if(list.includes(s.current)){
  const el=at(s.current),seen=Math.min(el.offsetLeft+el.offsetWidth,row.scrollLeft+row.clientWidth)-Math.max(el.offsetLeft,row.scrollLeft)
  if(seen>=Math.min(el.offsetWidth,row.clientWidth)/2)return s.current
 }
 const far=i=>{const el=at(i);return Math.abs(el.offsetLeft+el.offsetWidth/2-mid)}
 return list.reduce((a,b)=>far(b)<far(a)?b:a)
}
// A sheet that is seen whole stays where it is, another one comes to the middle.
function rowShow200(i){
 const row=rowOf200(i),el=row?.querySelector('[data-page190="'+i+'"]')
 if(!el||el.offsetLeft>=row.scrollLeft-1&&el.offsetLeft+el.offsetWidth<=row.scrollLeft+row.clientWidth+1)return
 row.scrollLeft=el.offsetWidth>row.clientWidth?el.offsetLeft:el.offsetLeft-(row.clientWidth-el.offsetWidth)/2
}
// The neighbours in a row are cut off by it, so they are not known to be near: they are drawn together with the seen one.
function rowNear200(el){return el.closest('.docRow200')?[el,el.nextElementSibling,el.previousElementSibling].filter(x=>x?.matches('[data-page190]')):[el]}
// The shape of a sheet is known when its picture is there. The sheet in place stays where it was on the screen.
function rowSize200(page,k){
 const row=page?.closest('.docRow200')
 if(!row||!(k>0)||!isFinite(k)||Math.abs((+page.dataset.k200||0)-k)<.002)return
 const now=row.querySelector('.current190'),was=now&&now.offsetLeft
 page.dataset.k200=k.toFixed(4);page.style.setProperty('--k200',k.toFixed(4))
 if(now&&row.scrollLeft)row.scrollLeft+=now.offsetLeft-was
 const live=live200.box
 if(live?.parentNode===row){const el=row.querySelector('[data-page190="'+live200.first+'"]');if(el)live.style.left=el.offsetLeft+'px'}
}
function rowPicture200(img){
 const page=img.closest('[data-page190]'),p=page&&strip190.pages[+page.dataset.page190]
 if(p&&img.naturalWidth)rowSize200(page,livePage200(p)?210/297:img.naturalWidth/img.naturalHeight)
}
document.addEventListener('load',e=>{if(strip190.lines200&&e.target.matches?.('.docRow200 .sheet190 img')&&strip190.scroll.contains(e.target))rowPicture200(e.target)},true)
// A sheet beside the one in place takes its place by a click. A text on a sheet that is seen whole gets the click at once: one click
// edits it, as on the sheet in place. A free place or a sheet cut off by the edge only comes, the next click works on it.
// A double click there is no double click on what has come under the mouse.
const rowJust200=e=>(!!strip190.lines200||strip190.zoom<1)&&e.timeStamp-(strip190.rowTime200??-1e4)<450
// With several documents seen at once (zoom<1) the texts are too small to aim at: the first click only chooses the sheet.
function rowClick200(e){
 const far=strip190.zoom<1
 if(!strip190.lines200&&!far)return false
 if(e.detail>1&&rowJust200(e))return true
 const page=e.target.closest(far?'[data-page190]':'.docRow200 [data-page190]'),i=page?+page.dataset.page190:strip190.current
 if(i===strip190.current)return false
 const row=page.parentElement
 if(!far&&page.offsetLeft>=row.scrollLeft-1&&page.offsetLeft+page.offsetWidth<=row.scrollLeft+row.clientWidth+1&&!freePlace200(e)){stripCurrent190(i);return false}
 strip190.rowTime200=e.timeStamp
 stripGo190(i);stripTree190(strip190.pages[i])
 return true
}
// ← → turn the sheets of the document and stop at its ends, ↑ ↓ go to the document above and below.
function rowKey200(key){
 const s=strip190,at=s.current,p=s.pages[at]
 if(!p)return
 let i
 if(key==='ArrowLeft'||key==='ArrowRight')i=Math.max(0,Math.min(p.count-1,p.page+(key==='ArrowRight'?1:-1)))+at-p.page
 else{i=stripDoc200(at,key==='ArrowDown'?1:-1);if(i<0||i>=s.pages.length)return}
 if(i===at)return
 stripGo190(i);stripTree190(s.pages[i])
}
// The sheet the wheel aims at: the one under the mouse, between the sheets the nearest one. The point of its paper is kept for the whole
// turn (aim200): at the ends of the strip and on its way over the scale 1 the sheet cannot stand under the mouse, and a point measured
// anew at every notch would slide to a neighbour.
function zoomAim200(e,dir){
 const st=strip190,was=st.aim200
 if(was&&was.dir===dir&&e.timeStamp-was.time<700&&Math.hypot(e.clientX-was.x,e.clientY-was.y)<6){was.time=e.timeStamp;return was}
 let i=pageUnder200(e)
 if(!e.target.closest?.('[data-page190],.specLive200')){
  let best=Infinity
  for(const el of st.scroll.querySelectorAll('[data-page190]')){
   const r=el.getBoundingClientRect(),d=Math.hypot(Math.max(r.left-e.clientX,0,e.clientX-r.right),Math.max(r.top-e.clientY,0,e.clientY-r.bottom))
   if(d<best){best=d;i=+el.dataset.page190}
  }
 }
 const r=paperRect200(i),part=(v,from,size)=>Math.max(0,Math.min(1,(v-from)/Math.max(1,size)))
 return st.aim200={dir,i,x:e.clientX,y:e.clientY,time:e.timeStamp,fx:part(e.clientX,r.left,r.width),fy:part(e.clientY,r.top,r.height)}
}
// Coming nearer makes the aimed sheet the one in place at once, so its frame shows where the wheel leads.
function rowAim200(zoom,e){
 const st=strip190,s=st.scroll,a=zoomAim200(e,zoom>st.zoom?1:-1)
 rowScale200(zoom)
 stripPlaceAll190();livePlace200()
 const r=paperRect200(a.i)
 ;(rowOf200(a.i)||s).scrollLeft+=r.left+a.fx*r.width-a.x;s.scrollTop+=r.top+a.fy*r.height-a.y
 livePlace200();actsPlace200()
 if(a.dir>0&&a.i!==st.current){stripCurrent190(a.i);stripTreeLater200(st.pages[a.i])}
 // The whole sheet stands even in the view when the wheel rests there, not on its way through.
 clearTimeout(st.even200);st.even200=0
 if(zoom===1)st.even200=setTimeout(()=>{st.even200=0;if(st.zoom===1&&!st.box.hidden&&st.pages[a.i]){stripGo190(a.i);stripTreeLater200(st.pages[a.i])}},260)
}
function rowScale200(zoom){
 const st=strip190,s=st.scroll
 st.zoom=zoom;s.style.setProperty('--z190',zoom);s.classList.toggle('zoomed200',zoom>1);s.classList.toggle('far200',zoom<1)
}
// The place under the mouse (the middle of the sheet in place without it) stays where it is.
function rowZoom200(zoom,e){
 if(e)return rowAim200(zoom,e)
 const st=strip190,s=st.scroll,b=s.getBoundingClientRect(),x=b.left+s.clientWidth/2,y=b.top+s.clientHeight/2
 const el=s.querySelector('[data-page190="'+st.current+'"]'),r=el?.getBoundingClientRect()
 const fx=r?(x-r.left)/r.width:0,fy=r?(y-r.top)/r.height:0
 rowScale200(zoom)
 if(el){const n=el.getBoundingClientRect();(el.closest('.docRow200')||s).scrollLeft+=n.left+fx*n.width-x;s.scrollTop+=n.top+fy*n.height-y}
 stripPlaceAll190();livePlace200();actsPlace200()
}
// The tick or the mode has changed: the sheet in place stays.
function rowSync200(){
 // The column of mode F is made when the mode is first entered.
 if($('lookRow200'))$('lookRow200').checked=look.viewRow200!==false
 for(const st of Object.values(strips200))if(st.scroll)inStrip200(st.n,()=>{
  rowTick200()
  if(!!st.lines200===rowOn200())return
  rowWrap200()
  if(!st.scroll.clientHeight)return
  stripPlaceAll190()
  if(st.current>=0)stripGo190(st.current)
  livePlace200();specHint200();actsPlace200()
 })
}
