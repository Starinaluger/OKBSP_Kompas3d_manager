// A view in a window of its own over the halves: the middle button on its chip (the user's request of 2026-12-24). The view itself is
// not copied. «Структура» is always on the page, unseen while both halves show something else; «Чертежи» and «Проводник» are moved as
// into a half (hostPanels200, 47-panels200.js: the half 'win'). They are laid over the frame below by .win200 (22-halves.css).
// «Просмотр» is the preview that no half needs at the moment (winDock200, 47-panels200.js), with the same strip in it: its sheets,
// its edits and its bar are those of the half, there is no second copy. «Граф» has its own window (90-graph200.js).
// In the program «Структура» opens the window over КОМПАС instead (98-small200.js), in a browser it stays on the page.
// look.viewWin200={view,x,y,w,h,pin,fold}. Without the pin a click past the window closes it. A half that takes the view closes it too.
const viewFrame200=document.createElement('section')
viewFrame200.id='viewFrame200';viewFrame200.hidden=true;viewFrame200.setAttribute('role','dialog')
viewFrame200.innerHTML='<header title="Перетащите за заголовок · двойной щелчок — свернуть"><b></b><input type="search" autocomplete="off" spellcheck="false" placeholder="Поиск" aria-label="Поиск в этом окне"><button type="button" data-vw200="pin">'+icon('mPin200')+'</button><button type="button" data-vw200="fold"></button><button type="button" data-vw200="close" title="Закрыть" aria-label="Закрыть">'+icon('winClose200')+'</button></header>'
document.body.append(viewFrame200)
const viewAt200=()=>look.viewWin200??={pin:true}
const viewBody200=view=>view==='strip'?winDock200():view==='tree'?halves190.panel:homes200?.find(h=>h.view===view)?.el
function placeViewWin200(){
 const view=viewWinView200(),el=viewFrame200,body=view?viewBody200(view):null,at=viewAt200()
 for(const x of document.querySelectorAll('.win200'))if(x!==body)x.classList.remove('win200','fold200')
 // «Структура» in a half, or alone in the window of the program: there is nothing to lift out.
 const there=!!body&&(view==='strip'?!document.body.dataset.view190:view==='tree'?halves190.split.classList.contains('two190'):body.dataset.half200==='win')
 body?.classList.toggle('win200',there)
 el.hidden=!there||!halves190.split.offsetWidth||!!document.body.dataset.view190
 if(el.hidden)return
 // The strip may still stand where it was last: in a half or in «Просмотр» (F).
 if(view==='strip'&&root&&(strip190.dock!==body||strip190.box.hidden))showWinStrip200(body)
 const fold=!!at.fold,w=Math.max(420,Math.min(at.w||(view==='files'?900:760),innerWidth-12)),h=Math.max(220,Math.min(at.h||Math.round(innerHeight*.6),innerHeight-12)),wide=fold?Math.min(w,420):w
 const x=Math.max(4,Math.min(at.x??Math.round((innerWidth-w)/2),innerWidth-wide-4)),y=Math.max(4,Math.min(at.y??Math.round(innerHeight*.2),innerHeight-(fold?42:h)-4))
 Object.assign(el.style,{left:x+'px',top:y+'px',width:wide+'px',height:fold?'':h+'px'})
 el.classList.toggle('fold200',fold);body.classList.toggle('fold200',fold)
 for(const [k,v] of [['--winX',x+1],['--winY',y+41],['--winW',w-2],['--winH',h-54]])body.style.setProperty(k,v+'px')
 el.querySelector('b').textContent=halfNames190[view];el.setAttribute('aria-label',halfNames190[view])
 const field=el.querySelector('input');if(document.activeElement!==field)field.value=findText200(view)||''
 const say=(k,title,on)=>{const b=el.querySelector('[data-vw200='+k+']');b.title=title;b.setAttribute('aria-label',title);if(on!==undefined)b.setAttribute('aria-pressed',String(on));return b}
 say('pin',at.pin?'Закреплено: окно остаётся, пока не закроете':'Не закреплено: окно закроется щелчком мимо него',!!at.pin)
 say('fold',fold?'Развернуть':'Свернуть до заголовка').innerHTML=icon(fold?'winOpen200':'winFold200')
}
function showWinStrip200(dock){
 const r=anchor!=null&&data[anchor]||data[root.id]
 if(r)showDock36($('rows'),$('rows').querySelector('tr[data-id="'+r.id+'"]')||{dataset:{id:String(r.id)}},true,dock)
}
// «Просмотр» that stands in a half comes out of it: next to «Структура» the table takes the whole width, otherwise the half gets
// «Структура». The cross of the window puts it back, if the halves are still as they were left (at.from).
function liftStrip200(){
 if(!look.dock36)return true
 const of=w=>homeView200(halfView200(w))==='strip',which=of('main')?'main':of('other')?'other':''
 if(!which)return true
 const rest=which==='main'?'other':'main'
 if(of(rest)){noteStatus('«Просмотр» открыт в обеих половинах · выберите в одной другой вид, тогда второй можно открыть окном');return false}
 if(halfView200(rest)==='tree'){$('preview55').click();viewAt200().from='side'}
 else{chooseView190(which,'tree');viewAt200().from=which}
 return true
}
function backStrip200(from){
 if(from==='side'){if(!look.dock36)$('preview55').click()}
 else if(from&&look.dock36&&/^tree/.test(halfView200(from)))chooseView190(from,'strip')
}
// back: closed by the user, not by a half that takes the view.
function closeViewWin200(back=false){
 const view=viewWinView200(),dock=winDock200(),from=look.viewWin200?.from
 if(!view)return
 delete look.viewWin200.from
 delete look.viewWin200.view;halves190.winOn200=false;savePrefs()
 if(dock){hideStrip190(dock);layoutHalves190()}
 else if(view!=='tree')hostPanels200()
 placeViewWin200();focus200()
 if(back===true&&view==='strip')backStrip200(from)
}
function openViewWin200(view){
 view=homeView200(view)
 if(view==='tree'&&nativeClient)return openSmall200()
 if(view==='graph'){const r=graphPick200()||root;return r&&showGraph200(r)}
 if(view===viewWinView200()){viewAt200().fold=false;savePrefs();return placeViewWin200()}
 if(view==='strip'){if(viewWinView200())closeViewWin200(true);if(!liftStrip200())return}
 else if(!look.dock36&&view==='tree'||[halfView200('main'),halfView200('other')].map(homeView200).slice(look.dock36?0:1).includes(view))return noteStatus('Вид «'+halfNames190[view]+'» уже открыт в половине · выберите там другой вид, тогда этот можно открыть окном')
 if(view!=='strip')closeViewWin200(true)
 Object.assign(viewAt200(),{view,fold:false});savePrefs()
 if(view==='strip')layoutHalves190();else hostPanels200()
 activeHalf190('win');placeViewWin200()
 if(view==='tree'&&anchor!=null)centerRow200($('rows').querySelector('tr[data-id="'+anchor+'"]'))
}
{
 const el=viewFrame200,head=el.querySelector('header')
 head.addEventListener('pointerdown',e=>{
  if(e.button||e.target.closest('button,input'))return
  const r=el.getBoundingClientRect(),x=e.clientX,y=e.clientY
  let moved=false
  head.setPointerCapture(e.pointerId)
  head.onpointermove=v=>{
   if(!moved&&Math.hypot(v.clientX-x,v.clientY-y)<4)return
   moved=true;Object.assign(viewAt200(),{x:Math.round(r.left+v.clientX-x),y:Math.round(r.top+v.clientY-y)});placeViewWin200()
  }
  head.onlostpointercapture=()=>{head.onpointermove=head.onlostpointercapture=null;if(moved)savePrefs()}
 })
 const fold=()=>{viewAt200().fold=!viewAt200().fold;savePrefs();placeViewWin200()}
 head.addEventListener('dblclick',e=>{if(!e.target.closest('button,input'))fold()})
 head.addEventListener('click',e=>{
  const k=e.target.closest('[data-vw200]')?.dataset.vw200
  if(k==='close')closeViewWin200(true)
  else if(k==='fold')fold()
  else if(k==='pin'){viewAt200().pin=!viewAt200().pin;savePrefs();placeViewWin200()}
 })
 head.querySelector('input').addEventListener('input',e=>setFind200(viewWinView200(),e.target.value))
 // The corner of the frame changes the size, the view follows it.
 new ResizeObserver(()=>{
  if(el.hidden||viewAt200().fold)return
  const w=el.offsetWidth,h=el.offsetHeight,at=viewAt200()
  if(at.w===w&&at.h===h)return
  Object.assign(at,{w,h});placeViewWin200();clearTimeout(el.save200);el.save200=setTimeout(savePrefs,400)
 }).observe(el)
 new ResizeObserver(()=>placeViewWin200()).observe(halves190.split)
 new MutationObserver(()=>placeViewWin200()).observe(document.body,{attributes:true,attributeFilter:['data-view190']})
 new MutationObserver(()=>placeViewWin200()).observe(halves190.split,{attributes:true,attributeFilter:['class']})
 addEventListener('resize',()=>placeViewWin200())
 document.addEventListener('pointerdown',e=>{
  if(e.button||!viewWinView200()||viewFrame200.hidden||viewAt200().pin||e.target.closest?.('#viewFrame200,.win200,#rowMenu,#dlg,:popover-open'))return
  closeViewWin200(true)
 },true)
 halves190.find.addEventListener('mousedown',e=>{if(e.button===1&&e.target.closest('[data-viewchip200]'))e.preventDefault()})
 halves190.find.addEventListener('auxclick',e=>{
  const chip=e.button===1&&e.target.closest('[data-viewchip200]')
  if(chip){e.preventDefault();dropAim200();openViewWin200(chip.dataset.viewchip200)}
 })
}
// «СБ» and «СП» in the window lead to the sheet of the assembly in place: the halves stay as they are. The arrows are not needed.
// Functions, not constants: the bar asks for them while the script is still being loaded.
function winBar200(){const d=winDock200();return d?.classList.contains('win200')&&strip190.dock===d?strip190.box.querySelector('.docSide200'):null}
function winSheet200(p,k){return !!p&&(k==='sp'?!!p.spec:stripSb190(p))}
function winAssembly200(){let r=strip190.pages[strip190.current]?.r||data[anchor];while(r&&!r.a)r=data[r.parent];return r||data[root.id]}
function winDocs200(){
 const bar=winBar200(),p=strip190.pages[strip190.current]
 if(bar)for(const b of bar.querySelectorAll('[data-doc200]')){
  const k=b.dataset.doc200
  b.setAttribute('aria-pressed',String(winSheet200(p,k)));b.title=k==='sb'?'Сборочный чертёж этой сборки':'Лист СП этой сборки'
 }
}
function winDoc200(k){
 const s=strip190,a=winAssembly200(),find=()=>s.pages.findIndex(p=>p.r===a&&winSheet200(p,k)),what=k==='sp'?'спецификации':'сборочного чертежа'
 let at=find()
 if(at<0){
  // The sheet is not in the list now («Листы подряд» is off, or the specifications are not listed): it is asked for by its key.
  const key=k==='sp'?a.spw?.[0]:(a.docs||[]).find(x=>assemblyDrawing150(snapshot.files[x]||''))
  if(!key)return noteStatus('У сборки «'+(a.name||'')+'» нет '+what)
  s.one=a.uid;s.force200={uid:a.uid,key,model:false}
  stripBuild190(stripRoot190(a));at=find()
 }
 if(at<0)return noteStatus('У сборки «'+(a.name||'')+'» нет '+what)
 if(s.model)stripView200(a)
 stripGo190(at)
}
function winTurn200(e){
 if(e.timeStamp-(viewFrame200.turn200||0)<250)return
 viewFrame200.turn200=e.timeStamp
 winDoc200(winSheet200(strip190.pages[strip190.current],'sb')?'sp':'sb')
}
document.addEventListener('click',e=>{
 const b=e.target.closest('.win200 .docSide200 [data-doc200]')
 if(b){e.preventDefault();e.stopImmediatePropagation();winDoc200(b.dataset.doc200)}
},true)
onSelect180(()=>{if(viewWinView200()==='strip')placeViewWin200()})
if(viewWinView200()==='strip')layoutHalves190()
hostPanels200();placeViewWin200()
