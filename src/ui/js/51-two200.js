// Two structures side by side, as the panels of Total Commander (docs/MAP-PANELS.md, section 7: 11). Both halves are the same
// full «Структура»: ticks, all the columns, the lines of the specifications, editing in the cells, the menus.
// There is one code for the table. It works with the elements $('rows'), $('heads'), table… and with its state (closed, flat,
// filters, shown…); each side has its own set of both, and inSide200(n,fn) puts the set of the side n in its place for the
// time of fn. side200 is 1 (#rows, the table of always) or 2 (#rows2).
// - Events: enter200 is the first listener of the window (01-core.js). An event in a table works in its side; the arrows, the
//   menus and the buttons of the toolbar that belong to the table work in the side of the active half (toolSide200).
// - Timers and frames remember the side they were ordered in. What follows an await works in side 1.
// - Common to both: the data and the edits, the ticks (selected), the current row (anchor), the columns and their widths.
//   Own: search, chips and filters, assembly, folding, tree or list, sorting, Внутр./Децим., scrolling.
// - render() draws its side at once and the other one a frame later; sync() marks both.
// - The view of the second table is 'tree2', it exists only next to 'tree'. Left alone, it becomes 'tree' (alone200).
var two200={ready:false,data:null,project:'',wait:new Set(),last:null,event:null}
const both200={1:{rows:'rows',heads:'heads'},2:{rows:'rows2',heads:'heads2'}}
const panel200=n=>document.getElementById(both200[n].rows).closest('.panel')
function twoPanel200(){return document.getElementById('tree2Panel200')}
function twoOn200(){return !!two200?.ready&&hosted200(twoPanel200())}
function sides200(){return twoOn200()?[1,2]:[1]}
function toolSide200(){return twoOn200()&&halves190.active==='main'?2:1}
// «Показать все» of the button ⊟ is about a neighbour that leads the table; two tables do not lead each other.
function openAll200(){return !!look.openAll200&&!twoOn200()}

const kept200={2:{table:twoPanel200().querySelector('table'),heads:document.getElementById('heads2'),closed:new Set(),flat:false,shown:[],filters:{},sortKey:'',direction:1,before:false,filterClosed:new Set(),filterSig:'',cursor:null,match:()=>true,rails:new Map(),out:false,tree:null,area:null,more:0,decimal:!!look.decimal200?.tree2}}
kept200[2].fold=kept200[2].closed
function takeState200(){
 return {table,heads,closed,flat,shown,filters,sortKey,direction,before:listBefore110,filterClosed,filterSig,fold:foldSet,cursor:cursorRow40,match:matchForCount,rails:rails42,out:out182,tree:scope200.tree,mine:scope200.mine,area:scope200.area,more:scope200.more,decimal:look.decimal60}
}
function putState200(s){
 table=s.table;heads=s.heads;closed=s.closed;flat=s.flat;shown=s.shown;filters=s.filters;sortKey=s.sortKey;direction=s.direction;listBefore110=s.before
 filterClosed=s.filterClosed;filterSig=s.filterSig;foldSet=s.fold;cursorRow40=s.cursor;matchForCount=s.match;rails42=s.rails;out182=s.out
 scope200.tree=s.tree;scope200.mine=s.mine;scope200.area=s.area;scope200.more=s.more;look.decimal60=s.decimal
}
function setSide200(n){
 if(n===side200)return
 kept200[side200]=takeState200()
 putState200(kept200[n]);side200=n
}
function inSide200(n,fn){
 // The headers ask for the second side while the script is still being loaded.
 if(!two200?.ready)return fn()
 const was=side200
 setSide200(n)
 try{return fn()}finally{setSide200(was)}
}
// The second table after a new reading: the folded branches are kept by uid; another project has its own remembered view.
function adopt200(){
 const t=two200
 if(t.data===data)return
 if(t.project!==snapshot.project){
  const saved=look.views180?.[snapshot.project]?.two,find=uid=>data.find(r=>r.uid===uid)
  closed=new Set((saved?.folded||[]).map(uid=>find(uid)?.id).filter(id=>id!=null));closed.structure=!!saved?.foldAll
  flat=!!saved?.flat;filters={};sortKey='';direction=1;cursorRow40=null
  if(saved?.chips?.length)filters.chips182=new Set(saved.chips.filter(chipKnown200))
  $('query').value=saved?.query||''
  scope200.tree=saved?.root||null;scope200.area=null
 }else{
  const ids=new Map(data.map(r=>[r.uid,r.id])),next=new Set([...closed].map(id=>ids.get(t.data[id]?.uid)).filter(id=>id!=null))
  next.structure=closed.structure;closed=next
 }
 filterClosed=new Set();filterSig='';foldSet=closed
 t.data=data;t.project=snapshot.project
}
// The state of the second side for look.views180 (40-view-state180.js).
function twoState200(){
 if(two200.project!==snapshot.project||two200.data!==data)return look.views180?.[snapshot.project]?.two
 return inSide200(2,()=>({...viewState180(),root:scope200.tree}))
}

function render(foldId=null){
 const more=twoOn200()&&!specMode&&!outside&&!buy
 if(side200===2)adopt200()
 dumb200=more&&side200!==toolSide200()
 try{renderSide200(foldId)}finally{dumb200=false}
 if(more&&!own200now)laterSide200(3-side200)
 if($('dlg').classList.contains('pinnedCard2'))queueMicrotask(refreshPinned2)
}
// Folding, search, chips, sorting and the assembly change one table only: the other one keeps its rows and takes the ticks.
var own200now=false
function renderOwn200(foldId=null){
 const was=own200now
 own200now=true
 try{render(foldId)}finally{own200now=was}
 if(twoOn200())sync()
}
function repaint200(n){
 if(!twoOn200()||!snapshot?.project||!root||specMode||outside||buy)return
 inSide200(n,()=>{
  const was=[mute200,dumb200]
  if(n===2)adopt200()
  mute200=true;dumb200=n!==toolSide200()
  try{renderSide200()}finally{[mute200,dumb200]=was}
 })
}
// Many changes in a row make one drawing of the other table; the timer is for a hidden window. A field being typed in stays.
function laterSide200(n){
 const w=two200.wait
 if(w.has(n))return
 w.add(n)
 const go=()=>{
  if(!w.has(n))return
  const el=document.activeElement
  if(document.getElementById(both200[n].rows).contains(el)&&el.matches('input:not([type=checkbox]),select,textarea'))return void setTimeout(go,300)
  w.delete(n);repaint200(n)
 }
 requestAnimationFrame(go);setTimeout(go,90)
}
function sync(){
 const other=twoOn200()&&!mute200&&!two200.wait.has(3-side200)&&kept200[3-side200].heads.cells.length?3-side200:0
 if(other)inSide200(other,()=>{mute200=true;try{syncSide200()}finally{mute200=false}})
 syncSide200()
}
function size(){
 sizeSide200()
 if(twoOn200()&&!mute200)inSide200(3-side200,sizeSide200)
}
// The buttons of the toolbar tell the state of the active table.
const toolIds200=new Set(['clear','nameCheck','fold','allRows43','owner44','flat','tree'])
const standIns200={}
function standIn200(id){return standIns200[id]??=document.createElement('button')}
function treeTools200(){
 if(!twoOn200()||specMode||outside||buy)return
 inSide200(toolSide200(),()=>{
  $('clear').hidden=!($('query').value.trim()||Object.keys(filters).length)
  $('fold').disabled=flat;$('fold').textContent=foldSet.structure&&foldSet.size?'Развернуть всё':'Свернуть всё'
  $('allRows43').textContent=shown.length<data.length?'Показать всё · '+shown.length+' из '+data.length:'Все позиции · '+data.length
  $('nameCheck').setAttribute('aria-pressed',String(!!filters.nameCheck))
  $('nameCheck').textContent=filters.nameCheck?'Все строки · ×':!nameTypes.size?'Проверка выкл.':'Расхождения · '+issues80.size
  updateOwnerCaption59();syncView74()
 })
}

// The row chosen in one table is marked in the other: its branch is opened there, the row goes to the middle.
function followSide200(r){
 if(!twoOn200()||!r||data[r.id]!==r)return
 const n=3-side200,again=two200.last===r.uid
 two200.last=r.uid
 inSide200(n,()=>{
  const line=()=>$('rows').querySelector('tr[data-id="'+r.id+'"]')
  if(!again&&!line()&&!flat&&!two200.wait.has(n)){
   let open=false
   for(let p=data[r.parent];p;p=data[p.parent])if(foldSet.delete(p.id))open=true
   if(open)repaint200(n)
  }
  const tr=line()
  if(cursorRow40!==tr)indicateRow40(tr)
  if(tr&&!again)centerRow200(tr)
 })
}
// The assembly chosen in the header of a half or in the path above it.
function chooseHalf200(which,id){
 if(chooseOwn200(which,halfView200(which),id))return
 if(halfView200(which)!=='tree2')return chooseRoot200(id)
 inSide200(2,()=>chooseRoot200(id))
}
// The second table without the first one is the only «Структура»: its state goes over to the first table.
function alone200(){
 const s=inSide200(2,()=>{if(snapshot?.project&&root)adopt200();return {...takeState200(),query:$('query').value}})
 setSide200(1)
 Object.assign(s,{table,heads,cursor:null,out:false,shown,match:matchForCount,rails:rails42})
 putState200(s);$('query').value=s.query
 swapLayers200()
}

// Where an event works.
function enter200(e){
 if(!twoOn200())return
 const t=two200
 // A blur or a focus that comes while another event is at work belongs to it.
 if(t.event&&(!e.isTrusted||/^(focus|blur)/.test(e.type)))return
 const el=e.target?.nodeType===1?e.target:document.body,first=twoPanel200(),key=/^key/.test(e.type)
 let n=1
 // A click made by the program (clearFind200) works where the program is.
 if(!e.isTrusted&&!key&&!first.contains(el)&&!panel200(1).contains(el))return
 if(first.contains(el))n=2
 else if(halves190.split.contains(el)&&!(key&&!el.matches('input:not([type=checkbox]),select,textarea')))n=1
 else if(key||pop.contains(el)||el.closest('dialog,#ownerPopup73,#clear,#nameCheck,#fold,#allRows43,#owner44,#flat,.squeeze104,#fill,#batch,#more,#export,#quick42,#water42,#step130,#formats42,#print112,#excel'))n=toolSide200()
 t.event=e
 setSide200(n)
 // The listeners after an await and an event that was stopped halfway: the next task finds side 1.
 leave200.port2.postMessage(0)
}
const leave200=new MessageChannel()
leave200.port1.onmessage=()=>{two200.event=null;setSide200(1)}
{
 const map={1:document.getElementById('rows'),2:document.getElementById('rows2')},first=panel200(1),second=panel200(2)
 // Every listener of the first table works for the second one too.
 const twin=el=>el===map[1]?map[2]:el.id==='heads'?document.getElementById('heads2'):el===first?second:el.tagName==='TABLE'?second.querySelector('table'):document.getElementById('empty2')
 for(const [el,type,fn,opt] of bound200)EventTarget.prototype.addEventListener.call(twin(el),type,fn,opt)
 for(const el of new Set([map[1],document.getElementById('heads'),first,first.querySelector('table'),document.getElementById('empty')]))
  for(const k in el)if(k.startsWith('on')&&typeof el[k]==='function')twin(el)[k]=el[k]
 document.getElementById('query2').oninput=$('query').oninput
 // The look: the same rules, the same weight. The pinned columns write their rules for each table (45-pins190.js).
 const ids=/#(rows|heads|columns|all|empty)(?![\w-])/g
 const look2=list=>{
  for(const rule of list){
   if(rule.selectorText&&/#(rows|heads|columns|all|empty)(?![\w-])/.test(rule.selectorText))rule.selectorText=rule.selectorText.replace(ids,':is(#$1,#$12)')
   if(rule.cssRules?.length)look2(rule.cssRules)
  }
 }
 for(const sheet of document.styleSheets)if(sheet.ownerNode!==pinStyle190)look2(sheet.cssRules)
 // The preview belongs to both tables.
 const get=docks36.get.bind(docks36),has=docks36.has.bind(docks36)
 docks36.get=b=>get(b===map[2]?map[1]:b);docks36.has=b=>has(b===map[2]?map[1]:b)
 const timer=window.setTimeout.bind(window),frame=window.requestAnimationFrame.bind(window)
 const keep=fn=>{const n=side200;return typeof fn==='function'?(...a)=>inSide200(n,()=>fn(...a)):fn}
 window.setTimeout=(fn,ms,...a)=>timer(keep(fn),ms,...a)
 window.requestAnimationFrame=fn=>frame(keep(fn))
 // A comment typed in one table is seen in the other.
 for(const n of [1,2])map[n].addEventListener('input',e=>{
  const field=e.target.matches('.note')&&map[3-n].querySelector('tr[data-id="'+e.target.closest('tr').dataset.id+'"] input.note')
  if(field)field.value=e.target.value
 })
 two200.ready=true
 syncLayers98()
 onSelect180((hook,r)=>{if(hook==='tree')followSide200(r)})
 layoutHalves190()
}
