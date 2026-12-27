// «Чертежи» (#drawingPanel) and «Проводник» (#folderView111) in a half of the window (46-equal190.js, views dw and files).
// The panel itself is moved into the half and goes back to its own place when the half takes another view, so both work
// there as they do over the whole window. Their old modes (drawingsOpen, main.folderMode111) now mean «the keys and the
// toolbars belong to this panel»: they follow the active half (focus200).
function hosted200(el){return el.classList.contains('half200')}
// The view that stands in a window of its own (97-view-window200.js).
function viewWinView200(){return look.viewWin200?.view||''}
// The preview for «Просмотр» in that window: one of the two that stands in no half now. While a half shows «Просмотр» there is none.
function winDock200(){
 if(viewWinView200()!=='strip'||!halves190||small200)return null
 const v=halfViews190(),h=halves190
 if(!look.dock36)return h.dock2
 if([v.main,v.other].some(x=>homeView200(x)==='strip'))return null
 return !halfModes190[v.other]?h.dock2:!halfModes190[v.main]?h.main:null
}
function hostOf200(view){
 if(halves190&&!free111&&view!=='tree'&&view!=='strip'&&viewWinView200()===view)return 'win'
 if(!halves190||!look.dock36||free111)return ''
 const v=halfViews190()
 return v.main===view?'main':v.other===view?'other':''
}
// The table of the drawings is on the screen, whether or not it has the keys.
function drawShown200(){return drawingsOpen||hosted200(dwPanel)}
// var: layoutHalves190 comes here while the script is still being loaded.
var homes200,loaded200
function hostPanels200(){
 if(!halves190)return
 homes200??=[['dw',dwPanel],['files',$('folderView111')],['tree2',twoPanel200()],['graph',$('graphPanel200')]].map(([view,el])=>{
  const mark=document.createComment(view);el.before(mark);return {view,el,mark}
 })
 let any=false
 for(const {view,el,mark} of homes200){
  const half=hostOf200(view)
  if(half){
   any=true
   const next=half==='main'?halves190.bar:halves190.mid
   if(el.parentElement!==halves190.split||el.dataset.half200!==half)next.before(el)
   el.classList.add('half200');el.dataset.half200=half;el.hidden=false
  }else if(hosted200(el)){
   if(view==='dw'&&drawingsOpen)$('dwBody').keepView77?.()
   el.classList.remove('half200','stale200');delete el.dataset.half200
   mark.after(el);el.hidden=true
   if(view==='dw'){lightDraw200(false);loaded200=null}
   else if(view==='files'&&!free111)lightFolder200(false)
  }
 }
 halves190.split.classList.toggle('hosted200',any)
 // The status line stays too, or the halves would change their height with every click.
 document.querySelector('main>footer').classList.toggle('hosted200',any)
 focus200();loadPanels200();window.webPanel200?.()
 if(window.two200?.ready&&twoOn200()){repaint200(2);treeTools200()}
}
function lightDraw200(on){
 drawingsOpen=on
 document.querySelector('main').classList.toggle('drawMode',on)
 $('drawingTab').classList.toggle('active',on);$('drawingTab').setAttribute('aria-pressed',String(on))
}
function lightFolder200(on){
 document.querySelector('main').classList.toggle('folderMode111',on)
 $('folder111').classList.toggle('active',on);$('folder111').setAttribute('aria-pressed',String(on))
}
// The active half has the keys and its own buttons on the toolbars. The halves stay where they are while the toolbars
// change under the mouse: the higher set of toolbars keeps its height until the size of the window changes.
function focus200(){
 const h=halves190
 if(!h||!homes200||free111)return
 const dw=homes200[0].el,files=homes200[1].el
 if(!hosted200(dw)&&!hosted200(files)){h.split.style.marginTop='';h.top200=0;return}
 if(specMode||outside||buy||!editor150.hidden||!h.split.offsetWidth)return
 const view=h.winOn200&&viewWinView200()||halfView200(h.active),draw=hosted200(dw)&&view==='dw',folder=hosted200(files)&&view==='files'
 if(drawingsOpen===draw&&inFolder111()===folder)return
 const top=()=>h.split.getBoundingClientRect().top-(parseFloat(h.split.style.marginTop)||0)
 h.top200=Math.max(h.top200||0,top())
 if(hosted200(dw))lightDraw200(draw)
 if(hosted200(files))lightFolder200(folder)
 state130();syncView74()
 const now=top()
 h.top200=Math.max(h.top200,now)
 h.split.style.marginTop=h.top200>now?h.top200-now+'px':''
 if(draw)scheduleTT()
}
addEventListener('resize',()=>{if(halves190){halves190.top200=0;halves190.split.style.marginTop=''}})
// The drawings are read when they are first seen in the half and after each new reading of the project.
function loadPanels200(){
 if(!homes200||!snapshot?.project||!root||free111)return
 const dw=homes200[0].el,files=homes200[1].el,key=snapshot.project+'|'+snapshot.stamp
 if(hosted200(files)&&files111.project!==snapshot.project)startFolder111()
 else if(hosted200(files)&&!files.childElementCount)startFolder111()
 if(!hosted200(dw)||loaded200===key)return
 if(loaded200?.split('|')[0]!==snapshot.project)dw.classList.add('stale200')
 clearTimeout(halves190.read200)
 // A pause: the wheel may only be passing over this view.
 halves190.read200=setTimeout(()=>{
  if(!hosted200(dw)||loaded200===key||key!==snapshot.project+'|'+snapshot.stamp)return
  const edits=!!diffs().length
  if(edits||document.body.classList.contains('busy')||$('dlg').open){
   dw.dataset.wait200=edits?'Сначала примените или отмените правки в «Структуре»: чертежи сравниваются с сохранёнными моделями.':'Читаю чертежи…'
   return loadPanels200()
  }
  dw.dataset.wait200='Читаю чертежи…'
  loaded200=key
  openDrawings()
 },600)
}
// The buttons «Чертежи» and «Папка проекта» of the toolbar: the half with the panel over the whole window and back.
function wholePanel200(view){
 const half=hostOf200(view)
 activeHalf190(half)
 if(half==='win')return
 maximize190(half==='main'?'left':'right')
}
// The folder in the header of a half: the explorer there and, pressed again, what the half showed before.
function toggleFiles200(which){
 const view=halfView200(which)
 if(view!=='files'){look.beforeFiles200=view;return chooseView190(which,'files')}
 const other=look.dock36?halfView200(which==='main'?'other':'main'):''
 const back=look.beforeFiles200
 chooseView190(which,back&&back!=='files'&&(back!==other||stripOf200(back))&&halfNames190[back]?back:other==='tree'?'strip':'tree')
}
// Внутр. / Децим. of each view by itself. «Структура» and «Чертежи» keep the switch of their own column.
function decimal200(view){
 if(view==='tree2')return inSide200(2,()=>!!look.decimal60)
 if(view==='tree')return !!look.decimal60
 if(view==='dw')return !look.drawFull70&&!!look.drawDecimal69
 return !!(look.decimal200?.[view]??look.decimal60)
}
function toggleDecimal200(view){
 if(view==='tree2'){
  inSide200(2,()=>{toggleIndex60();(look.decimal200??={}).tree2=!!look.decimal60})
  savePrefs();return syncHalves190()
 }
 const on=!decimal200(view)
 if(view==='tree'){
  // The views that followed the table until now keep what they show.
  const own=(look.decimal200??={})
  for(const k of Object.keys(halfModes190))own[k]??=!!look.decimal60
  toggleIndex60()
 }else if(view==='dw'){
  look.drawFull70=false;look.drawDecimal69=on;savePrefs();$('dwHead').refreshFile70?.()
 }else{
  (look.decimal200??={})[view]=on;savePrefs()
  const n=stripNo200(view)
  if(n)inStrip200(n,()=>{
   for(const el of strip190.scroll?.querySelectorAll('[data-page190]')||[]){
    const p=strip190.pages[+el.dataset.page190]
    if(p)el.querySelector('.label190').textContent=stripTitle200(p)
   }
  })
 }
 syncHalves190()
}
// One selection: a row of the drawings chooses its model in the table and in the other half, and the other way round.
var quiet200=false
function followDraw200(tr){
 const file=tr?.dataset.side36,emb=+tr?.dataset.emb35||0
 if(!file)return
 const same=data.filter(r=>r.file===file&&(r.emb||0)===emb)
 const r=same.find(x=>x.id===anchor)||same.find(x=>!x.excluded)||same[0]
 if(!r)return
 // Unlinked: the table beside keeps its row.
 if(window.apart200?.()&&halfViews190().other==='tree')return markDraw200(tr)
 if(anchor!==r.id){
  quiet200=true
  marks190=false
  try{selectInTree180(r)}finally{quiet200=false}
  indicateRow40(tr)
 }
 markDraw200(tr)
 if(halfModes190[halfViews190().main])showDock36($('rows'),$('rows').querySelector('tr[data-id="'+r.id+'"]')||{dataset:{id:String(r.id)}})
}
// The sheet of a specification chosen in «Документация» (09-papers200.js). edit: «Просмотр» takes the other half and the live sheet opens;
// without it only the views that stand there follow: the row of the assembly in «Структура», the sheet in «Просмотр».
async function paperSheet200(r,key,edit=false){
 if(!r)return
 if(!hosted200(dwPanel))return edit?specCard170(key):undefined
 const half=()=>halfViews190().main==='dw'?'other':'main'
 if(edit&&!stripOf200(halfView200(half())))chooseView190(half(),'strip')
 if(!window.apart200?.()||edit){
  quiet200=true
  marks190=false
  try{if(anchor!==r.id)selectInTree180(r)}finally{quiet200=false}
 }
 const n=stripOf200(halfView200(half()))
 if(!n)return
 // The strip of a half that has just opened is built a moment later.
 for(let i=0;i<30&&!inStrip200(n,()=>strip190.pages.some(p=>p.spw===key));i++)await new Promise(done=>setTimeout(done,50))
 if(!inStrip200(n,()=>{const i=strip190.pages.findIndex(p=>p.spw===key);if(i>=0&&strip190.pages[strip190.current]?.spw!==key)stripGo190(i);return i>=0}))return noteStatus('Лист СП не найден в «Просмотре»')
 if(edit)inStrip200(n,()=>liveOpen200())
}
function markDraw200(tr){
 for(const el of $('dwBody').querySelectorAll('.at200'))if(el!==tr)el.classList.remove('at200')
 tr?.classList.add('at200')
}
onSelect180((hook,row)=>{
 loadPanels200()
 if(quiet200||hook!=='tree'||!row||!hosted200(dwPanel)||window.apart200?.())return
 aimDraw200(row)
 const tr=[...$('dwBody').querySelectorAll('tr[data-side36]')].find(x=>!x.hidden&&x.dataset.side36===row.file&&(+x.dataset.emb35||0)===(row.emb||0))
 if(tr?.classList.contains('at200'))return
 markDraw200(tr);$('dwBody').follow200?.(tr)
 if(tr&&dwGrid.offsetWidth)centerRow200(tr)
})
// The column between the halves is a border too: «Чертежи» and «Структура» side by side have no preview to drag.
halves190.mid.title='Потяните, чтобы изменить ширину половин'
halves190.mid.addEventListener('pointerdown',e=>{
 if(e.button||e.target.closest('button')||!look.dock36)return
 e.preventDefault()
 dragBorder200(halves190.mid,e,halves190.bar.querySelector('[data-half190=main]').offsetWidth,halves190.split.clientWidth)
})
halves190.mid.addEventListener('dblclick',e=>{if(!e.target.closest('button')&&look.dock36)halves190.main.querySelector('.panelGrip39').ondblclick()})
// The list of the views in the header. A click on a name shows the view in this half; the tick says whether the wheel and
// Ctrl+← → stop at it (look.viewsOff200, one set for both halves).
function viewOff200(view){return !!look.viewsOff200?.includes(view)}
const views200=document.createElement('div')
views200.id='views200';views200.popover='auto'
document.body.append(views200)
// The lists over the whole window. Their buttons left the toolbar with the block of the modes (20-position.js), so this is
// the way to them; «← К структуре» comes back to the same halves.
const pages200=[['fast','Крепёж','винты, гайки и шайбы на всё изделие'],['pki','ПКИ','покупные изделия на всё изделие'],['other33','Прочие','прочие изделия на всё изделие'],['otherTab','Вне сборки','модели, которых нет в дереве: проверить связи и убрать']]
function pagesShown200(){return pages200.filter(([id])=>!(id==='pki'&&look.hidePki38||id==='other33'&&look.hideOther38))}
function openPage200(id){
 if(document.body.dataset.max190)maximize190(document.body.dataset.max190)
 $(id).click()
}
{
 const back=document.createElement('button')
 back.type='button';back.id='buyBack200';back.textContent='← К структуре';back.title='Закрыть список и вернуться к половинам'
 back.onclick=()=>$('tree').click()
 $('buyTitle').before(back)
}
function openViews200(which,button){
 if(views200.which===which&&performance.now()-(views200.closed||0)<250)return
 views200.which=which
 const now=homeView200(halfView200(which)),other=look.dock36?halfView200(which==='main'?'other':'main'):''
 views200.innerHTML=Object.entries(halfNames190).filter(([k])=>homeView200(k)===k).map(([k,name])=>'<div class="row200'+(k===now?' now200':'')+'"><input type="checkbox" data-tick200="'+k+'"'+(viewOff200(k)?'':' checked')+' title="Чипс этого вида: показывать и листать колесом" aria-label="Показывать чипс: '+name+'"><button type="button" class="plain" data-view200="'+k+'" title="'+halfTips190[k]+'">'+name+(k==='tree'&&/^tree/.test(other)?'<small>'+(k===now?'в обеих половинах':'вторая таблица')+'</small>':k==='dw'&&drawingDrafts.get(snapshot.project)?.dirty?'<small>● не сохранено · '+drawingDrafts.get(snapshot.project).dirty+'</small>':k===other?'<small>в другой половине</small>':'')+'</button></div>').join('')+'<p class="muted">Галочка — вид листается колесом</p><p class="muted pages200">На всё окно</p>'+pagesShown200().map(([id,name,tip])=>'<div class="row200"><button type="button" class="plain" data-page200="'+id+'" title="'+tip+'">'+name+'</button></div>').join('')
 const at=button.getBoundingClientRect()
 views200.showPopover()
 views200.style.left=Math.max(4,Math.min(at.left,innerWidth-views200.offsetWidth-4))+'px'
 views200.style.top=at.bottom+3+'px'
 views200.querySelector('.now200 button')?.focus({preventScroll:true})
}
views200.addEventListener('toggle',e=>{if(e.newState==='closed')views200.closed=performance.now()})
views200.addEventListener('click',e=>{
 const page=e.target.closest('[data-page200]')
 if(page){views200.hidePopover();return openPage200(page.dataset.page200)}
 const b=e.target.closest('[data-view200]')
 if(!b)return
 views200.hidePopover();pickView200(views200.which,b.dataset.view200)
})
views200.addEventListener('change',e=>{
 const k=e.target.dataset.tick200
 if(!k)return
 const off=new Set(look.viewsOff200||[])
 if(e.target.checked)off.delete(k);else off.add(k)
 look.viewsOff200=[...off];savePrefs();syncFinds200()
})
views200.addEventListener('keydown',e=>{
 e.stopPropagation()
 if(!['ArrowDown','ArrowUp'].includes(e.key))return
 e.preventDefault()
 const list=[...views200.querySelectorAll('.row200 button')],at=list.indexOf(e.target.closest('.row200')?.querySelector('button'))
 list[(at+(e.key==='ArrowDown'?1:-1)+list.length)%list.length].focus()
})
// The badges of «Документы» in «Структура»: a click shows the drawing, the PDF or the sheet of the specification in the other
// half, a double click opens the file (05-view.js). Several drawings: the list is asked first.
function showDoc200(r,k){
 if(k==='spw'&&!structureSpw200())return
 if(!r||!halves190)return showLinked(r,k)
 if(document.body.dataset.view190&&k==='pdf')r={...r,pdf:structurePdfs200(r)}
 if(document.body.dataset.view190)return showLinked(r,k)
 const stem=key=>baseName77(snapshot.files[key]).replace(/\.[^.]+$/,'').toLowerCase()
 const show=key=>{
  const which=look.dock36&&halfViews190().main==='tree2'&&side200===2?'other':'main',view=k==='spw'?'sp':'strip'
  const pdf=k==='pdf'?key:structurePdfs200(r).find(p=>stem(p)===stem(key)),draw=k==='docs'?key:(r.docs||[]).find(d=>stem(d)===stem(key))
  setSide200(1)
  if(anchor!==r.id)selectInTree180(r)
  const tr=$('rows').querySelector('tr[data-id="'+r.id+'"]')
  // The halves follow the current row: it is this one, not the row chosen before.
  if(tr)indicateRow40(tr)
  if(!look.dock36||!Object.values(halfViews190()).includes(view))chooseView190(which,view)
  // The view may stand in either half: the dock is asked for after it.
  const dock=view==='strip'&&twoStrips200()&&strip190.dock?strip190.dock:halfViews190().main===view?halves190.main:pairOther190()
  if(!dock)return
  // A drawing is asked for: the chip «Модель» gives way.
  if(view==='strip'&&look.stripModel200){delete look.stripModel200;savePrefs()}
  halves190.turn200=dock
  try{showDock36($('rows'),tr||{dataset:{id:String(r.id)}},true,dock)}finally{halves190.turn200=null}
  if(view!=='strip')return
  const at=[pdf,draw].map(x=>x?strip190.pages.findIndex(p=>p.key===x):-1).find(i=>i>=0)
  if(at!=null)stripGo190(at);else if(k==='docs')drawingWindow200(key);else openFile(key)
 }
 const list=k==='pdf'?structurePdfs200(r):r[k]||[]
 if(list.length<2||k==='spw')return list.length&&show(list[0])
 modal(k==='pdf'?'Какой PDF показать':'Какой чертёж показать',list.map(id=>'<p><button type="button" class="plain" data-linked="'+id+'">'+esc(baseName77(snapshot.files[id]))+'</button></p>').join(''))
 for(const b of $('body').querySelectorAll('[data-linked]'))b.onclick=()=>{$('dlg').close();show(b.dataset.linked)}
}
