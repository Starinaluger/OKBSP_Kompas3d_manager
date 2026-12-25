// The feed of a writing: what КОМПАС is asked to do this very moment, line by line with seconds (do200, lap200 in 03-debug-log.py).
// It stands at the bottom over the window, in the middle, so nothing moves. The step at the top (#progress) shows and hides it.
const feed200={list:[],since:0,clock:0,last:0}
{
 const box=document.createElement('section')
 box.id='feedBox200';box.hidden=true;box.setAttribute('aria-label','Что делается')
 box.innerHTML='<header><b>Что делается</b><small></small><button type="button" title="Скрыть. Показать снова: щелчок по строке хода вверху" aria-label="Скрыть список"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></header><ol></ol>'
 document.body.append(box)
 box.querySelector('button').onclick=feedTurn200
 $('progress').addEventListener('click',()=>{if(watchOn200)feedTurn200()})
}
const feedTime200=ms=>ms<950?'':ms<9950?(ms/1000).toFixed(1).replace('.',',')+' с':Math.round(ms/1000)+' с'
function feedTurn200(){
 if(look.feedOff200)delete look.feedOff200;else look.feedOff200=true
 savePrefs();feedPaint200()
}
function feedPaint200(){
 const box=$('feedBox200'),on=watchOn200&&!look.feedOff200&&feed200.list.length>0
 box.hidden=!on
 if(!on)return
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
 if(!busyClock122||!watchOn200)return
 const now=performance.now(),list=feed200.list,was=list.at(-1)
 if(was){
  was.end=now
  // An opening or a closing that took no time says nothing, and a passing line gives its place to the next one.
  if(was.kind==='live'&&kind==='live'){was.text=text;was.end=0;feedPaint200();return}
  if(was.kind==='live'||was.kind==='lap'&&now-was.at<120)list.pop()
 }
 list.push({kind,text,at:now,end:0})
 if(list.length>200)list.shift()
 feedPaint200()
}
{
 const rest=busy
 busy=text=>{
  const was=!!busyClock122
  rest(text)
  if(text&&was)return
  clearInterval(feed200.clock);feed200.clock=0;feed200.list=[];feed200.since=performance.now()
  if(text)feed200.clock=setInterval(feedPaint200,500)
  feedPaint200()
 }
}
