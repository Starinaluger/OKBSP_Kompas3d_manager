// «Просмотр во время записи» (the user's decision of 2026-12-24, stage 1). While КОМПАС writes, the window stays open for looking:
// the tree, the sheets, ready PDFs, the graph, the search and the cards. Everything that changes something waits.
// The guard works the other way round: a control not named in WATCH_CONTROLS200 does nothing, so a new button is safe by itself.
// The server gives the pictures, PDFs and the graph beside the writing (28-run.py); busy() in 07-requests-files.js turns this on.
const WATCH_CONTROLS200=[
 ':is(#rows,#rows2) :is([data-fold],[data-doc],[data-pdf],[data-spw110],[data-graph200],[data-links88],[data-branch60],[data-iso200],input[type=checkbox])',
 '#query,#query2,#lookFind190,.findField200 input,#clear,#fold,#allRows43','.findClear200,[data-tag200],#chipPop200 button',
 '#dwBody [data-drawgraph200]','.halfBar190 :is([data-viewchip200=tree],[data-viewchip200=tree2],[data-viewchip200=graph],[data-viewchip200=strip],[data-viewchip200=strip2],[data-viewchip200=sp],.halfCode190,.halfRoot190,.halfMax190)',
 '.mid190 button','.halfTools200 button,#layersMenu98 label,#layersMenu98 input','.sbBar180 :is(.viewMenu200,[data-look200],[data-zoom190],[data-doc200],[data-side200],label,input)','.strip190 .sheet190,.strip190 .zoneLess200',
 '#look190,#lookWork190,#lookRow200,.lookRow200,[data-code190],[data-look190],#lookRoot190',
 '#graphWin200 header button','#viewFrame200 header :is(button,input)','[data-web200=see],[data-web200=back],[data-web200=crumb],[data-web200=mid],[data-web200=group],[data-kid200]','.graphBody200 summary,#graphPanel200 summary',
 '#viewer45 .picture36','#rowMenu button,#pop button'].join(',')
// What the open card lets do: look further and close.
const WATCH_CARD200='#cancel,[data-part105],[data-where180],[data-act105=path],.view105,.view105 *,summary'
// Places of a sheet that open an editor though they are not buttons, and the nodes of the graph that ask for a file.
const WATCH_EDIT200='.specLive200,#spSheets150,[data-zone200],[data-izm200],[data-fileline200],.zonePop200,.ghost200,.odd200 .txt200,.why200,#dwBody textarea'
// These requests only draw; asked during a writing they would stand in its line and take the connections of the pictures.
const WATCH_LATER200=new Set(['/sbDrawing180','/sbKeys200','/projection','/specNotes200','/layers','/views','/prefs'])
var watch200={files:new Set(),card:null,uid:'',ends:[],turn:0}
const watchSay200=()=>noteStatus('Идёт запись. Смотреть можно, правки и КОМПАС — когда она закончится')
function watchStop200(e){
 if(!watchOn200||!e.isTrusted)return false
 const t=e.target?.nodeType===1?e.target:document.body,type=e.type,dialog=t.closest('dialog[open]')
 const no=()=>{if(['click','contextmenu','keydown','drop','paste'].includes(type))watchSay200();return true}
 if(dialog){
  // The windows of the writing itself keep all their buttons.
  if(!watchCard200())return false
  if(type==='keydown')return !['Escape','Tab','ArrowUp','ArrowDown','PageUp','PageDown','Home','End','Shift','Control','Alt'].includes(e.key)&&!(e.ctrlKey&&e.code==='KeyC')
  if(!/^(pointerdown|mousedown|click|dblclick)$/.test(type))return no()
  const c=t.closest('button,a,input,select,textarea,label,summary,.view105')
  return c&&!c.matches(WATCH_CARD200)&&c.id!=='ok'?no():c?.id==='ok'?(type==='click'&&$('dlg').close(),true):false
 }
 const field=t.closest('input:not([type=checkbox]),textarea,[contenteditable]'),search=field?.matches(WATCH_CONTROLS200)
 if(type==='keydown'){
  if(search)return false
  if(field)return e.key!=='Escape'&&e.key!=='Tab'&&no()
  if(['Shift','Control','Alt','Meta'].includes(e.key))return false
  if(e.ctrlKey)return !['KeyC','KeyF'].includes(e.code)&&no()
  if(e.altKey||e.metaKey)return true
  if(e.key==='Enter'){
   if(t.matches('button')&&t.matches(WATCH_CONTROLS200))return false
   const r=anchor!=null&&data[anchor]
   if(r&&!e.repeat)watchOpen200(r)
   return true
  }
  return !['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','PageUp','PageDown','Home','End','Escape','Tab',' ','Backspace'].includes(e.key)&&e.code!=='KeyF'&&no()
 }
 if(type==='paste'||type==='beforeinput')return !search&&no()
 if(!/^(pointerdown|mousedown|click|dblclick)$/.test(type))return no()
 if(e.button===2)return false
 // The middle and the left button move a sheet and the graph; both begin on the paper itself.
 if(t.closest(WATCH_EDIT200)&&(e.button!==1))return type==='click'?no():true
 const control=t.closest('button,a,input,select,textarea,label,summary,[role=button]')
 if(control&&!control.matches(WATCH_CONTROLS200)&&!control.closest('#rowMenu'))return no()
 if(type==='dblclick'){
  const tr=t.closest(':is(#rows,#rows2) tr[data-id]')
  if(tr&&!control){const r=data[+tr.dataset.id];if(r)watchOpen200(r);return true}
  return !t.closest('.halfHead190,.dockHeader134,#graphWin200,#viewFrame200,#graphPanel200')
 }
 return false
}
// A card opened meanwhile only shows; after the writing it is drawn anew and can be edited.
function watchCard200(){return !!watch200.card?.isConnected&&$('dlg').open}
function watchOpen200(r){
 card105(r)
 watchSay200()
}
{
 const card=card105
 card105=r=>{card(r);if(watchOn200){watch200.card=$('card105');watch200.uid=r.uid;$('dlg').classList.add('watch200');noteStatus('Карточка открыта для просмотра: идёт запись')}}
 // The second line of defence: what opens an editor from places the guard cannot see.
 const inline=inlineEdit60,zone=zoneEdit200,live=liveFromPdf200,open=openFile
 inlineEdit60=(...a)=>watchOn200?watchSay200():inline(...a)
 zoneEdit200=(...a)=>watchOn200?watchSay200():zone(...a)
 liveFromPdf200=(...a)=>watchOn200?false:live(...a)
 openFile=file=>watchOn200&&!/\.pdf$/i.test(snapshot.files[file]||'')?watchSay200():open(file)
}
function watchTurn200(on){
 const w=watch200
 w.turn++
 if(on){dismiss();return}
 w.files=new Set();watchPaint200()
 for(const go of w.ends.splice(0))go()
 const open=watchCard200(),uid=w.uid
 $('dlg').classList.remove('watch200')
 w.card=null;w.uid=''
 if(open){const r=data.find(x=>x.uid===uid);r?card105(r):$('dlg').close()}
}
// The files that are being written: the plan of the graph for /apply, the drawings themselves for /cdw. Called by request().
function watchWrites200(path,obj){
 if(!watchOn200)return
 const turn=watch200.turn,put=files=>{if(turn!==watch200.turn||!watchOn200)return;for(const f of files)if(f)watch200.files.add(String(f).toLowerCase());watchPaint200()}
 if(path==='/apply'&&obj.changes)request('/graph200',{changes:obj.changes.map(({uid,k})=>({uid,k}))}).then(x=>put(x.files.filter(f=>f.act==='write').map(f=>f.file)),()=>{})
 else if(path==='/cdw'&&obj.edits)put(obj.edits.map(x=>snapshot.files[x.key]))
 else if(obj.spw&&obj.action==='write')put([snapshot.files[obj.spw]])
}
// A rule of CSS and not a mark in the rows: the rows are drawn anew while one looks, and nothing in them moves.
const watchStyle200=document.head.appendChild(document.createElement('style'))
function watchPaint200(){
 const on=watch200.files,mark=(sel,text)=>sel.length?sel.join(',')+'{content:"'+text+'"}':''
 if(!on.size){watchStyle200.textContent='';return}
 const hit=key=>on.has(String(snapshot.files[key]||'').toLowerCase()),ids=[]
 for(const r of data){
  if(r.file&&on.has(String(r.filename).toLowerCase())||[...(r.docs||[]),...(r.spw||[])].some(hit))ids.push(r.id)
 }
 const cell=visibleCols().includes('idx')?'-idx"] .branch::after':'-name"]::after'
 watchStyle200.textContent=mark(ids.map(i=>':is(#rows,#rows2) td[data-key="'+i+cell),'записывается')
}