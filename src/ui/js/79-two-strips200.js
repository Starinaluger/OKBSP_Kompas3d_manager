// Two «Просмотр» side by side (the user's request of 2026-12-23): each half has its own sheet, assembly, search, zoom and chips.
// There is one code for the strip (42-strip190.js and the files that work with its sheets); it works with strip190. Here are the
// two states, strips200, and the rule which of them strip190 is now:
// - An event in a half works in the strip of that half (stripEvent200, the first listener of the window, 01-core.js). A press, a
//   turn of the wheel or a key makes this strip the active one; the rest of the window works with the active one.
// - Timers, frames and answers of the server remember the strip they were ordered in.
// - Common: the data, the edits, the marks. Own: also find200.*.strip and the four chips of look (stripLook200).
// - The second view is 'strip2', it exists only next to 'strip'. Left alone it becomes 'strip' (aloneStrip200).
// - The live sheet of a specification is one for the window (session150): liveStrip200 tells whose it is, a click on a text of
//   the other one takes it over (liveTake200).
// - «СБ» is a strip too: the state 2 narrowed to the assembly drawings (s.sb, sbMode200), with everything a sheet of «Просмотр»
//   has: the title block, the marks, PDF | CDW, the wheel. dock.sbDrawing180 is its sheet in place, for the views that ask what
//   «СБ» shows (the search, 🔗, the walk over the remarks).
// Included right after 42-strip190.js: the halves are laid out while the script is still being loaded.
var strips200={1:strip190,2:newStrip200(2)},activeStrip200=1,liveStrip200=1,bothNow200=false,stripEventNow200=null
const stripLook200=['stripCdw200','stripOne200','stripModel200','halfRow200']
const stripOf200=view=>view==='strip2'?2:view==='strip'?1:0
const baseView200=view=>view==='tree2'?'tree':view==='strip2'?'strip':view
// «СБ» is «Просмотр» with the filter on (sbFilter200): in the lists and in the headers it is not a view of its own.
const homeView200=view=>view==='sb'?'strip':baseView200(view)
function twoStrips200(){const v=look.halfViews190;return !!look.dock36&&!!v&&(v.main==='strip2'||v.other==='strip2')}
// The state a view works with; two of them on the screen need the events told apart.
const stripNo200=view=>view==='sb'?document.body.dataset.view190?0:2:stripOf200(view)
function sbShown200(){const v=look.halfViews190;return !!look.dock36&&!!v&&!document.body.dataset.view190&&(v.main==='sb'||v.other==='sb')}
function secondStrip200(){return twoStrips200()||sbShown200()}
const keepLook200=s=>s.sb?'sbLook200':'strip2200'
// The state 2 becomes «СБ» or «Просмотр» again; what the other one showed is kept aside.
function sbMode200(on){
 const s=strips200[2]
 if(!!s.sb===on)return
 const was=strip190.n
 setStrip200(1)
 const keep=['look','find','root','rootUid','all200','one','pages','current','lastStrip'],now=Object.fromEntries(keep.map(k=>[k,s[k]])),old=s.kept200
 s.kept200=now;s.sb=on
 if(old)Object.assign(s,old)
 else Object.assign(s,{look:look[keepLook200(s)]||(on?[true,false,false]:null),find:null,root:null,rootUid:null,all200:true,one:null,pages:[],current:-1,lastStrip:null})
 s.sign='';s.leaves=new Map();sbChips200(s)
 if(s.zoom!==1&&s.box){s.zoom=1;s.scroll.style.setProperty('--z190',1);s.scroll.classList.remove('zoomed200','far200')}
 setStrip200(was)
}
// The chips that choose the rows wait while the filter is on; they keep their places, so nothing jumps.
function sbChips200(s){
 if(!s.box)return
 s.box.classList.toggle('sb200',!!s.sb)
 for(const k of ['all','model'])s.box.querySelector('[data-look200='+k+']').disabled=!!s.sb
}
// The button «СБ» of «Просмотр»: only the assembly drawings, a second press brings all the sheets back. PDF | CDW stays as it was.
function sbFilter200(which,opening=null){
 rowWalk200=false
 const on=halfView200(which)!=='sb',cdw=!!look.stripCdw200,rest=halfView200(which==='main'?'other':'main')
 const volume=inStrip200(stripNo200(halfView200(which))||1,()=>strip190.volume200),row=opening||data[anchor]
 if(on&&look.dock36&&rest==='sb')return noteStatus('«СБ» уже включён в соседнем «Просмотре»')
 if(on){strips200[2].volume200=volume;strips200[2].volumeRoot=null}
 chooseView190(which,on?'sb':'strip')
 inStrip200(stripNo200(halfView200(which))||1,()=>{
  // «Объём» stays on: with «СБ» the whole assembly with the chosen row lit, without it the parts one by one (solidRoot200).
  const s=strip190
  if(!!s.volume200!==!!volume||volume){
   s.volume200=volume;s.volumeRoot=opening?.uid??null
   if(s.box&&row&&data[row.id]===row){s.force200=null;s.model200=null;stripView200(row)}
  }
  if(!!look.stripCdw200===cdw)return
  if(cdw)look.stripCdw200=true;else delete look.stripCdw200
  if(strip190.box){fileSwitch200();swapSheets200()}
 })
 savePrefs()
}
function setStrip200(n){
 const a=strip190,b=strips200[n]
 if(a===b)return
 if(window.find200){
  a.find={text:find200.text.strip,chips:find200.chips.strip}
  find200.text.strip=b.find?.text||'';find200.chips.strip=b.find?.chips||new Set()
 }
 a.look=stripLook200.map(k=>!!look[k])
 if(a.n===2)look[keepLook200(a)]=a.look
 const own=b.look||b.n===2&&look[keepLook200(b)]||a.look
 stripLook200.forEach((k,i)=>{if(own[i])look[k]=true;else delete look[k]})
 strip190=b
}
function inStrip200(n,fn){
 const was=strip190.n
 setStrip200(n)
 try{return fn()}finally{setStrip200(was)}
}
const stripFind200=n=>n===strip190.n?{text:find200.text.strip,chips:find200.chips.strip}:strips200[n].find||{text:'',chips:new Set()}
// What follows an await goes on in the same strip; the next task finds the active one.
const leaveStrip200=new MessageChannel()
leaveStrip200.port1.onmessage=()=>{stripEventNow200=null;setStrip200(activeStrip200)}
function enterStrip200(n){setStrip200(n);if(n!==activeStrip200)leaveStrip200.port2.postMessage(0)}
function stripEvent200(e){
 if(!secondStrip200())return
 // A blur or a change that comes while another event is at work belongs to it.
 if(stripEventNow200&&(!e.isTrusted||/^(focus|blur)/.test(e.type)))return
 const el=e.target?.nodeType===1?e.target:document.body,h=halves190
 const half=el.closest('[data-half190]')?.dataset.half190||(h.main.contains(el)?'main':h.dock2.contains(el)?'other':''),n=half&&stripNo200(halfView200(half))
 if(n&&/^(pointerdown|wheel|keydown|contextmenu|drop)$/.test(e.type))activeStrip200=n
 stripEventNow200=e
 setStrip200(n||activeStrip200)
 leaveStrip200.port2.postMessage(0)
}
{
 const timer=window.setTimeout.bind(window),frame=window.requestAnimationFrame.bind(window)
 // By the state, not by its number: aloneStrip200 may have changed the numbers meanwhile.
 const keep=fn=>{const s=strip190;return typeof fn==='function'?(...a)=>{enterStrip200(s.n);return fn(...a)}:fn}
 window.setTimeout=(fn,ms,...a)=>timer(keep(fn),ms,...a)
 window.requestAnimationFrame=fn=>frame(keep(fn))
 const ask=request
 request=function(path,obj){
  const s=strip190
  return ask(path,obj).then(v=>{enterStrip200(s.n);return v},e=>{enterStrip200(s.n);throw e})
 }
 // The marks are the same data for both; the live sheet works in its own strip whatever the active one is.
 const both=fn=>(...a)=>{
  if(bothNow200||!secondStrip200())return fn(...a)
  bothNow200=true
  try{
   inStrip200(3-strip190.n,()=>{if(strip190.box&&!strip190.box.hidden)fn(...a)})
   return fn(...a)
  }finally{bothNow200=false}
 },live=fn=>(...a)=>strip190.n===liveStrip200?fn(...a):inStrip200(liveStrip200,()=>fn(...a))
 zonesPaint200=both(zonesPaint200)
 liveCount200=live(liveCount200);liveRebuild200=live(liveRebuild200);livePlace200=live(livePlace200);liveClose200=live(liveClose200)
 liveBack200=live(liveBack200);liveFocus200=live(liveFocus200);sheetSee200=live(sheetSee200)
}
function sheetLeaves200(){return Object.values(strips200).flatMap(s=>[...s.leaves?.values()||[]])}
// Called when the halves are laid out: without the second view the first one is the active one.
function settleStrips200(){
 if(twoStrips200())return sbMode200(false)
 if(sbShown200()){
  sbMode200(true)
  if(!Object.values(halfViews190()).includes('strip'))activeStrip200=2
  return setStrip200(activeStrip200)
 }
 activeStrip200=1
 if(strips200[2].box&&!strips200[2].box.hidden)hideStrip190(strips200[2].dock,strips200[1])
 if(liveStrip200!==1){liveClose200();liveStrip200=1}
 sbMode200(false);setStrip200(1)
}
// The first one goes away: the second one takes its name with everything it shows. The one that went away keeps its sheet and
// comes back with it.
function aloneStrip200(){
 const one=strips200[1],two=strips200[2]
 if(one.box)hideStrip190(one.dock,two)
 setStrip200(2)
 strips200={1:two,2:one};two.n=1;one.n=2
 look.strip2200=one.look
 liveStrip200=liveStrip200===2?1:liveStrip200
 activeStrip200=1
 const d=look.decimal200
 if(d&&Object.hasOwn(d,'strip2'))[d.strip,d.strip2]=[d.strip2,d.strip??!!look.decimal60]
}
// The half that was not asked keeps its sheet when a row is chosen in the other one. After a new reading of the project its
// pages are built anew for the same assembly. False: it has nothing to keep yet.
function stripKeep200(dock){
 const s=strip190,root=data.find(r=>r.uid===s.rootUid),r=data.find(x=>x.uid===s.one)
 if(!s.box||!root||!s.pages.length)return false
 stripMount190(dock)
 const back=s.box.hidden,p=s.pages[s.current]
 s.box.hidden=false
 stripBuild190(root)
 if(s.current<0||back)stripGo190(Math.max(0,p?s.pages.findIndex(x=>x.key===p.key&&x.page===p.page):0))
 if(r)dock.row45=$('rows').querySelector('tr[data-id="'+r.id+'"]')||{dataset:{id:String(r.id)}}
 if(s.model&&r)stripView200(r)
 else dock.querySelector('.picture36').hidden=true
 dock.querySelector('small').hidden=true;dock.current36='strip190'
 return true
}
// The editing of a specification goes over to this strip; the other one shows the printed sheet again.
function liveTake200(){
 const n=strip190.n
 if(n===liveStrip200)return
 liveClose200()
 const was=liveStrip200
 liveStrip200=n
 inStrip200(was,()=>{if(strip190.box&&!strip190.box.hidden)stripFresh200(strip190.current)})
 specLive200()
}
