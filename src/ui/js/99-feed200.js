// The feed of a writing: what КОМПАС is asked to do this very moment, line by line with seconds (do200, lap200 in 03-debug-log.py).
// It stands at the bottom over the window, in the middle, so nothing moves; dragged by its head it stays where it was put
// (look.feedAt200), a double click on the head brings it back. The step at the top (#progress) shows and hides it.
const feed200={list:[],since:0,clock:0,last:0}
{
 const box=document.createElement('section')
 box.id='feedBox200';box.hidden=true;box.setAttribute('aria-label','Что делается')
 box.innerHTML='<header title="Перетащите за заголовок · двойной щелчок — вернуть на место"><b>Что делается</b><small></small><button type="button" title="Свернуть" aria-label="Свернуть"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></header><ol></ol>'
 document.body.append(box)
 box.querySelector('button').onclick=feedTurn200
 const head=box.querySelector('header')
 head.addEventListener('pointerdown',e=>{
  if(e.button||e.target.closest('button'))return
  e.preventDefault()
  const r=box.getBoundingClientRect(),x=e.clientX,y=e.clientY
  let moved=false
  head.setPointerCapture(e.pointerId)
  head.onpointermove=v=>{
   if(!moved&&Math.hypot(v.clientX-x,v.clientY-y)<4)return
   moved=true;look.feedAt200={x:Math.round(r.left+v.clientX-x),y:Math.round(r.top+v.clientY-y)};feedPlace200()
  }
  head.onlostpointercapture=()=>{
   head.onpointermove=head.onlostpointercapture=null
   if(!moved)return
   const now=box.getBoundingClientRect();look.feedAt200={x:Math.round(now.left),y:Math.round(now.top)};savePrefs()
  }
 })
 head.addEventListener('dblclick',e=>{if(!e.target.closest('button')&&look.feedAt200){delete look.feedAt200;savePrefs();feedPlace200()}})
 addEventListener('resize',()=>{if(!box.hidden)feedPlace200()})
 $('progress').addEventListener('click',()=>{if(watchOn200)feedTurn200()})
}
// The whole of it stays in the window, whatever the window has become.
function feedPlace200(){
 const box=$('feedBox200'),at=look.feedAt200,put=(k,v)=>box.style[k]=at?v:''
 put('transform','none');put('bottom','auto')
 if(!at){box.style.left=box.style.top='';return}
 put('left',Math.max(4,Math.min(at.x,innerWidth-box.offsetWidth-4))+'px');put('top',Math.max(4,Math.min(at.y,innerHeight-box.offsetHeight-4))+'px')
}
const feedTime200=ms=>ms<950?'':ms<9950?(ms/1000).toFixed(1).replace('.',',')+' с':Math.round(ms/1000)+' с'
function feedTurn200(){
 if(look.feedOff200)delete look.feedOff200;else look.feedOff200=true
 savePrefs();feedPaint200();feedPlace200()
}
function feedPaint200(){
 const box=$('feedBox200'),on=!!busyClock122&&feed200.list.length>0
 if(!on){box.hidden=true;return}
 const small=!!look.feedOff200
 box.classList.toggle('feedSmall2',small)
 box.querySelector('header b').textContent=small?feed200.list.at(-1)?.text||'':'Ход операции'
 const btn=box.querySelector('header button')
 btn.title=small?'Показать все этапы':'Свернуть до текущего действия'
 btn.setAttribute('aria-label',btn.title)
 if(small)box.title=box.querySelector('header b').textContent
 else box.removeAttribute('title')
 const was=box.hidden
 box.hidden=false
 if(was)feedPlace200()
 const now=performance.now(),list=box.querySelector('ol'),end=list.scrollHeight-list.scrollTop-list.clientHeight<24
 while(list.children.length>feed200.list.length)list.lastChild.remove()
 feed200.list.forEach((x,i)=>{
  let li=list.children[i]
  if(!li){li=document.createElement('li');li.innerHTML='<span></span><small></small>';list.append(li)}
  const last=i===feed200.list.length-1,time=feedTime200((x.end||now)-x.at),kind=x.kind==='lap'?'lap':'do'
  if(li.className!==kind+(last?' now':''))li.className=kind+(last?' now':'')
  if(li.firstChild.textContent!==x.text){li.firstChild.textContent=x.text;li.title=x.text}
  if(li.lastChild.textContent!==time)li.lastChild.textContent=time
 })
 box.querySelector('header small').textContent=feedTime200(now-feed200.since)
 if(end)list.scrollTop=list.scrollHeight
}
window.doing200=([kind,text])=>{
 if(!busyClock122||(!watchOn200&&!feed200.clock))return
 const now=performance.now(),list=feed200.list,was=list.at(-1)
 if(was){
  if(kind==='do'&&was.kind===kind&&was.original===text){
   was.text=text+' × '+(++was.count)
   feedPaint200();return
  }
  was.end=now
  // An opening or a closing that took no time says nothing, and a passing line gives its place to the next one.
  if(was.kind==='live'&&kind==='live'){was.text=text;was.end=0;feedPaint200();return}
  if(was.kind==='live'||was.kind==='lap'&&kind==='lap'&&now-was.at<120)list.pop()
 }
 list.push({kind,text,original:text,count:1,at:now,end:0})
 if(list.length>200)list.shift()
 feedPaint200()
}
{
 const rest=busy
 busy=text=>{
  const was=!!busyClock122
  rest(text)
  if(text&&was&&feed200.clock){window.doing200(['lap',text]);return}
  clearInterval(feed200.clock);feed200.clock=0;feed200.list=[];feed200.since=performance.now()
  if(text&&(watchOn200||text.startsWith('Проверяю доступ к файлам'))){
   feed200.clock=setInterval(feedPaint200,500)
   window.doing200(['lap',text])
  }
  feedPaint200()
 }
}
