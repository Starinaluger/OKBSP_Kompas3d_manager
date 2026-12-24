// The few movements of the sheets (the rest is in css/24-motion200.css): «PDF» ↔ «CDW» as a crossfade, and the remarks after a check.
// Only a press on the switch arms the crossfade. The wheel, the keys and the choice of a row show their sheet at once.
var fade200=null
const fadeTime200={duration:150,easing:'cubic-bezier(.23,1,.32,1)'}
function fadeStop200(){fade200?.seen.disconnect();clearTimeout(fade200?.wait);fade200=null}
// Called before the switch turns. The new sheet may come seconds later (КОМПАС prints it): the former one stands until then.
function fadeArm200(){
 fadeStop200()
 const s=strip190,at=s.current,page=s.scroll?.querySelector('[data-page190="'+at+'"]')
 if(!page||s.model)return
 for(const x of s.scroll.querySelectorAll('.ghost200'))x.remove()
 const picture=()=>page.querySelector('.sheet190 img,.leaf190 img'),img=picture()
 let old=null
 if(img?.complete&&img.offsetWidth){
  const a=img.getBoundingClientRect(),b=page.getBoundingClientRect(),c=getComputedStyle(img)
  old=img.cloneNode();old.className='ghost200';old.decoding='sync';old.alt='';old.removeAttribute('data-pdf39')
  Object.assign(old.style,{left:a.left-b.left+'px',top:a.top-b.top+'px',width:a.width+'px',height:a.height+'px',objectFit:c.objectFit,filter:c.filter,background:c.backgroundColor})
 }
 const live=list=>[...list].find(x=>x.classList?.contains('specLive200'))
 const out=el=>{const go=el.animate([{opacity:1},{opacity:0}],{...fadeTime200,fill:'forwards'});go.onfinish=go.oncancel=()=>el.remove()}
 const seen=new MutationObserver(list=>{
  if(s.current!==at||!page.isConnected)return fadeStop200()
  const came=list.map(x=>live(x.addedNodes)).find(Boolean),went=list.map(x=>live(x.removedNodes)).find(Boolean)
  if(came){fadeStop200();came.animate([{opacity:0},{opacity:1}],fadeTime200);return}
  if(went&&!went.isConnected){fadeStop200();went.id='';went.inert=true;went.classList.add('leaving200');s.scroll.append(went);out(went);return}
  // The live sheet of a specification is still to come over this picture.
  if(liveWant200(s.pages[at]))return
  const now=picture()
  if(!now||now===img)return
  fadeStop200()
  if(old){page.append(old);out(old)}
 })
 fade200={seen,wait:setTimeout(fadeStop200,8000)}
 seen.observe(s.scroll,{childList:true,subtree:true})
}
// The remarks of a check that has just ended come together, without a queue.
function sayFresh200(draw){
 const text=()=>strip190.box?.querySelector('.zoneSay200'),was=text()?.innerHTML
 draw()
 const say=text()
 if(say&&say.innerHTML!==was)for(const x of say.children)x.animate([{opacity:0},{opacity:1}],fadeTime200)
}
