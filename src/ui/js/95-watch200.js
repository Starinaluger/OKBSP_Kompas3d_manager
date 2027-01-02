// «Просмотр и правка во время записи» (the user's decisions of 2026-12-24 and 2026-12-25). While КОМПАС writes, the window stays open for
// looking. The files of the writing are grey and wait; the rest can be edited too, and its edits go with the next «Записать».
// Everything that needs КОМПАС or writes a file waits.
// The guard works the other way round: a control not named in WATCH_CONTROLS200 does nothing, so a new button is safe by itself.
// The server gives the pictures, PDFs and the graph beside the writing (28-run.py); busy() in 07-requests-files.js turns this on.
const WATCH_CONTROLS200=[
 ':is(#rows,#rows2) :is([data-fold],[data-doc],[data-pdf],[data-spw110],[data-graph200],[data-links88],[data-branch60],[data-iso200],[data-eye200],input[type=checkbox])',
 '#query,#query2,#lookFind190,.findField200 input,#clear,#fold,#allRows43','.findClear200,[data-tag200],#chipPop200 button',
 '#dwBody [data-drawgraph200]','.halfBar190 :is([data-viewchip200=tree],[data-viewchip200=tree2],[data-viewchip200=graph],[data-viewchip200=strip],[data-viewchip200=strip2],[data-viewchip200=sp],.halfCode190,.halfRoot190,.halfMax190)',
 '.mid190 button','.halfTools200 button,#layersMenu98 label,#layersMenu98 input','.sbBar180 :is(.viewMenu200,[data-look200],[data-zoom190],[data-doc200],[data-side200],label,input)','.strip190 .sheet190,.strip190 .zoneLess200,.field200 button',
 '#look190,#lookWork190,#lookRow200,.lookRow200,[data-code190],[data-look190],#lookRoot190',
 '#graphWin200 header button','#viewFrame200 header :is(button,input)','[data-web200=see],[data-web200=seepdf],[data-web200=back],[data-web200=ahead],[data-web200=crumb],[data-web200=mid],[data-web200=group],[data-kid200]','.graphBody200 summary,#graphPanel200 summary',
 '#viewer45 .picture36','#rowMenu button,#pop button','#feedBox200 *','.strip190 .dimNote200'].join(',')
// Where something is typed or chosen. Whose file it is decides whether it answers: watchPlace200.
const WATCH_FIELDS200={
 row:':is(#rows,#rows2) :is(.inline60,select[data-section130])',
 graph:'[data-in200],.in200 .txt200,.why200,label[for],[data-tie200],[data-spec200],.node200 [data-section130],button[data-fact200],[data-web200=undo],[data-cell200],[data-code200],[data-cdw200]',
 sheet:'.specLive200 input',zone:'[data-zone200]',draw:'#dwBody textarea[data-row]',
 free:'.zonePop200 :is(textarea,[data-offer200],[data-done200],[data-undo200],[data-skip200]),#hint78,#hint78 *'
}
const WATCH_TYPED200='.inline60,[data-field105],[data-in200],[data-cell200],[data-code200],.zonePop200 textarea,.specLive200 input,#dwBody textarea'
// What the open card lets do: look further and close.
const WATCH_CARD200='#cancel,[data-part105],[data-where180],[data-act105=path],.view105,.view105 *,summary'
// Places of a sheet that open an editor though they are not buttons, and the nodes of the graph that ask for a file.
const WATCH_EDIT200='.specLive200,#spSheets150,[data-zone200],[data-izm200],[data-fileline200],.zonePop200,.ghost200,.odd200 .txt200,.why200,#dwBody textarea'
// These requests only draw; asked during a writing they would stand in its line and take the connections of the pictures.
const WATCH_LATER200=new Set(['/sbDrawing180','/sbKeys200','/projection','/specNotes200','/layers','/views','/prefs','/dims200'])
// known: the files of the writing are known, the rest may be edited. base: the edits at its beginning, what differs later is new.
var watch200={files:new Set(),known:false,base:new Map(),floor:0,kept:0,used:false,typed:null,card:null,uid:'',ends:[],turn:0}
const watchSay200=()=>noteStatus('Идёт запись. Это заработает, когда она закончится')
const watchBusySay200=()=>noteStatus(watch200.known?'Этот файл записывается. Править его можно, когда запись закончится':'Идёт запись. Какие файлы она затронет, станет ясно через несколько секунд, остальные можно будет править')
const watchHit200=key=>watch200.files.has(String(snapshot.files[key]||'').toLowerCase())
// true: the row waits for the end of the writing.
function watchRow200(r){return !watch200.known||!!r.file&&watch200.files.has(String(r.filename).toLowerCase())||[...(r.docs||[]),...(r.spw||[])].some(watchHit200)}
function watchPaper200(key){return !watch200.known||watchHit200(key)}
function watchGraphOf200(t){const box=t.closest('.web200');return box&&[web200,$('graphPanel200').web200].find(w=>w?.box===box||w?.box?.contains(t))}
function watchObject200(uid){
 if(/^(spw|cdw)\|/.test(uid))return watchPaper200(uid.slice(4))
 const r=data.find(x=>x.uid===uid)
 return !r||watchRow200(r)
}
// null: not a place of editing; true: it may be edited now; false: its file is being written.
function watchPlace200(t){
 const f=WATCH_FIELDS200
 if(t.closest(f.free))return true
 if(t.closest(f.row)){const r=data[+t.closest('tr').dataset.id];return !!r&&!watchRow200(r)}
 if(t.closest('.web200')&&t.closest(f.graph)){
  const w=watchGraphOf200(t),node=t.closest('.node200'),file=node&&w?.fileOf?.(node)
  return !!w&&!watchObject200(w.uid)&&!(file&&watch200.files.has(file.toLowerCase()))
 }
 if(t.closest(f.sheet))return !!live200.spw&&!watchPaper200(live200.spw)
 if(t.closest(f.zone)){
  const page=t.closest('[data-page190]'),p=page&&strip190.pages[+page.dataset.page190],key=p&&(specPage200(p)?.spw||zoneRow200(p)?.key)
  return !!key&&!watchPaper200(key)
 }
 const text=t.closest(f.draw)
 if(text){const key=text.closest('tr')?.dataset.drawkey200;return !!key&&!watchPaper200(key)}
 return null
}
const watchUndo200=()=>watch200.known&&historyList.length>watch200.floor
function watchStop200(e){
 if(!watchOn200||!e.isTrusted)return false
 const t=e.target?.nodeType===1?e.target:document.body,type=e.type,dialog=t.closest('dialog[open]')
 const no=(say=watchSay200)=>{if(['click','contextmenu','keydown','drop','paste'].includes(type))say();return true}
 const place=dialog?null:watchPlace200(t)
 if(place===true&&type!=='contextmenu'&&!/^d(rag|rop)/.test(type)){watch200.used=true;return type==='keydown'&&e.ctrlKey&&['KeyS','KeyP'].includes(e.code)}
 if(dialog){
  // The windows of the writing itself keep all their buttons.
  if(!watchCard200())return false
  if(!$('dlg').classList.contains('watch200')&&t.closest('[data-field105],[data-section130],#card105 label')&&type!=='contextmenu'){watch200.used=true;return false}
  if(type==='keydown')return !['Escape','Tab','ArrowUp','ArrowDown','PageUp','PageDown','Home','End','Shift','Control','Alt'].includes(e.key)&&!(e.ctrlKey&&e.code==='KeyC')
  if(!/^(pointerdown|mousedown|click|dblclick)$/.test(type))return no()
  const c=t.closest('button,a,input,select,textarea,label,summary,.view105')
  return c&&!c.matches(WATCH_CARD200)&&c.id!=='ok'?no():c?.id==='ok'?(type==='click'&&$('dlg').close(),true):false
 }
 const field=t.closest('input:not([type=checkbox]),textarea,[contenteditable]'),search=field?.matches(WATCH_CONTROLS200)
 if(type==='keydown'){
  if(search)return false
  if(field)return e.key!=='Escape'&&e.key!=='Tab'&&no(place===false?watchBusySay200:watchSay200)
  if(['Shift','Control','Alt','Meta'].includes(e.key))return false
  if(e.ctrlKey&&e.code==='KeyZ'&&!e.shiftKey&&watchUndo200())return false
  if(e.ctrlKey)return !['KeyC','KeyF'].includes(e.code)&&no()
  if(e.altKey||e.metaKey)return true
  if(e.key==='Enter'){
   if(t.matches('button')&&t.matches(WATCH_CONTROLS200))return false
   const r=anchor!=null&&data[anchor]
   if(r&&!e.repeat)watchOpen200(r)
   return true
  }
  return !['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','PageUp','PageDown','Home','End','Escape','Tab',' ','Backspace'].includes(e.key)&&e.code!=='KeyF'&&!/^(Digit|Numpad)\d$/.test(e.code)&&no()
 }
 if(type==='paste'||type==='beforeinput')return !search&&no()
 if(!/^(pointerdown|mousedown|click|dblclick)$/.test(type))return no()
 if(e.button===2)return false
 watch200.used=true
 if(place===false)return type==='click'?no(watchBusySay200):e.button!==1
 if(t.closest('#undo')&&watchUndo200())return false
 // The middle and the left button move a sheet and the graph; both begin on the paper itself.
 if(t.closest(WATCH_EDIT200)&&(e.button!==1))return type==='click'?no():true
 const control=t.closest('button,a,input,select,textarea,label,summary,[role=button]')
 if(control&&!control.matches(WATCH_CONTROLS200)&&!control.closest('#rowMenu'))return no()
 if(type==='dblclick'){
  const tr=t.closest(':is(#rows,#rows2) tr[data-id]')
  if(tr&&!control){
   const r=data[+tr.dataset.id]
   if(r&&!watchRow200(r))return false
   if(r)watchOpen200(r)
   return true
  }
  return !t.closest('.halfHead190,.dockHeader134,#graphWin200,#viewFrame200,#graphPanel200,#feedBox200')
 }
 return false
}
// The card of a file that is being written only shows; after the writing it is drawn anew and can be edited.
function watchCard200(){return !!watch200.card?.isConnected&&$('dlg').open}
function watchOpen200(r){
 card105(r)
 watchRow200(r)?watchBusySay200():noteStatus('')
}
{
 const card=card105
 card105=r=>{
  card(r)
  if(!watchOn200)return
  const shut=watchRow200(r)
  watch200.card=$('card105');watch200.uid=r.uid;$('dlg').classList.toggle('watch200',shut)
  if(shut)watchBusySay200()
 }
 // The second line of defence: what opens an editor from places the guard cannot see.
 const inline=inlineEdit60,zone=zoneEdit200,live=liveFromPdf200,open=openFile
 inlineEdit60=(cell,...a)=>{const r=watchOn200&&data[+cell?.closest('tr')?.dataset.id];return r&&watchRow200(r)?watchBusySay200():inline(cell,...a)}
 zoneEdit200=(row,...a)=>watchOn200&&(!row||watchPaper200(row.key))?watchBusySay200():zone(row,...a)
 liveFromPdf200=e=>{
  if(!watchOn200)return live(e)
  const page=e.target.closest?.('[data-page190]'),q=page&&livePage200(strip190.pages[+page.dataset.page190])
  return !!q&&!watchPaper200(q.spw)&&live(e)
 }
 openFile=file=>watchOn200&&!/\.pdf$/i.test(snapshot.files[file]||'')?watchSay200():open(file)
}
function watchTurn200(on){
 const w=watch200
 w.turn++
 if(on){dismiss();Object.assign(w,{known:false,files:new Set(),kept:0,used:false,typed:null});watchBase200();watchPaint200();return}
 w.files=new Set();w.known=false;watchPaint200()
 for(const go of w.ends.splice(0))go()
 // The status of the writing itself comes first, the count of the new edits stands after it.
 if(w.kept)setTimeout(()=>{const n=tableEdits200().length;if(n&&!watchOn200)noteStatus([$('msg').textContent,'новые правки на месте, ждут «Записать»'].filter(Boolean).join(' · '))},0)
 const open=watchCard200()&&$('dlg').classList.contains('watch200'),uid=w.uid
 $('dlg').classList.remove('watch200')
 w.card=null;w.uid=''
 if(open){const r=data.find(x=>x.uid===uid);r?card105(r):$('dlg').close()}
}
// ---- the new edits outlive the writing
const watchEdits200=()=>new Map(diffs().map(({r,k})=>[r.uid+'\n'+k,r[k]]))
function watchBase200(){watch200.base=watchEdits200();watch200.floor=historyList.length;watch200.stale=false}
// What has been edited since the beginning: [{uid, k, value}]; back: an edit that was taken back.
function watchNew200(){
 const now=watchEdits200(),base=watch200.base,out=[],one=(id,x)=>{const at=id.indexOf('\n');out.push({uid:id.slice(0,at),k:id.slice(at+1),...x})}
 for(const [id,value] of now)if(base.get(id)!==value)one(id,{value})
 for(const id of base.keys())if(!now.has(id))one(id,{back:true})
 return out
}
// The answer of a writing replaces the table. A text that is being typed is finished first: at most 20 s without a key.
async function watchTyped200(){
 const w=watch200,busyField=()=>{const t=w.typed;return !!t&&t.el.isConnected&&document.activeElement===t.el}
 while(watchOn200&&busyField()){
  if(performance.now()-w.typed.at>20000){
   const el=w.typed.el;w.typed=null
   if(el.matches('.inline60,.zonePop200 textarea'))el.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',ctrlKey:el.matches('.ttPop200 *'),bubbles:true,cancelable:true}))
   else el.blur()
   break
  }
  await new Promise(go=>setTimeout(go,150))
 }
}
document.addEventListener('input',e=>{if(watchOn200&&e.target.matches?.(WATCH_TYPED200))watch200.typed={el:e.target,at:performance.now()}},true)
{
 const ask=request,load=loadMappedSnapshot
 request=async(path,obj)=>{
  const res=await ask(path,obj)
  if(path==='/apply'&&watchOn200)await watchTyped200()
  return res
 }
 // result.rest200: the edits that were not in this writing (89-record200.js); the new ones come over them.
 loadMappedSnapshot=result=>{
  const w=watch200,on=watchOn200&&!result.reread200,news=on?watchNew200():[],rest=result.rest200||[],to=uid=>result.mapping?.[uid]||uid
  const view=on&&{filters,q:$('query').value,at:anchor!=null?data[anchor]?.uid:null,used:w.used,marks:[...selected].map(i=>data[i]?.uid),top:table.parentNode.scrollTop,left:table.parentNode.scrollLeft},card=on&&watchCard200()?w.uid:''
  if(!result.reread200)for(const x of webWait200.values())for(const k of ['ties','spec'])if(x[k].size)x[k]=new Map([...x[k]].map(([uid,v])=>[to(uid),v]))
  load(result)
  if(result.reread200)return void(w.stale=true)
  const byUid=new Map(data.map(r=>[r.uid,r]))
  for(const x of rest){const r=byUid.get(to(x.uid));if(r)r[x.k]=x.value}
  if(news.length){
   w.kept+=news.length;saveStep()
   for(const x of news){const r=byUid.get(to(x.uid));if(r)r[x.k]=x.back?initial[r.id][x.k]:x.value}
  }
  if(view){
   filters=view.filters;$('query').value=view.q
   // Who worked meanwhile stays at the same row with the same marks; the renamed files are not marked over them.
   if(view.used){selected.clear();for(const uid of view.marks){const r=byUid.get(to(uid));if(r)selected.add(r.id)};anchor=byUid.get(to(view.at))?.id??null}
  }
  if(view||rest.length||news.length)render()
  if(view?.used)table.parentNode.scrollTo(view.left,view.top)
  if(on){
   const floor=news.length?historyList.length-1:historyList.length;watchBase200();w.floor=floor
   const r=card&&byUid.get(to(card));if(r)card105(r);else if(card)$('dlg').close()
  }
 }
}
// The files that are being written: the plan of the graph for /apply, the drawings themselves for /cdw. Called by request().
function watchWrites200(path,obj){
 if(!watchOn200)return
 const w=watch200,turn=w.turn,put=files=>{if(turn!==w.turn||!watchOn200)return;for(const f of files)if(f)w.files.add(String(f).toLowerCase());w.known=true;watchPaint200()}
 if(path==='/apply'){
  if(w.stale)watchBase200()
  w.known=false;watchPaint200()
  // The renaming of a drawing has no plan: everything waits then.
  if(obj.changes?.length)request('/graph200',{changes:obj.changes.map(({uid,k})=>({uid,k}))}).then(x=>put([...x.files.filter(f=>f.act==='write').map(f=>f.file),...Object.keys(obj.typed200||{}).map(k=>snapshot.files[k])]),()=>{})
 }
 else if(path==='/saveView2')put([snapshot.files[obj.file]])
 else if(path==='/cdw'&&(obj.edits||obj.renew))put(obj.edits?obj.edits.map(x=>snapshot.files[x.key]):obj.renew.map(k=>snapshot.files[k]))
 else if(obj.spw&&obj.action==='write')put([snapshot.files[obj.spw]])
 else if(['/export','/excel','/sheetPdf200'].includes(path))put([])
}
// A rule of CSS and not a mark in the rows: the rows are drawn anew while one looks, and nothing in them moves.
const watchStyle200=document.head.appendChild(document.createElement('style'))
function watchPaint200(){
 const on=watch200.files
 watchNodes200()
 if(!on.size){watchStyle200.textContent='';return}
 const w=watch200,known=w.known;w.known=true
 const ids=data.filter(watchRow200).map(r=>r.id),keys=Object.keys(snapshot.files).filter(k=>/\.cdw$/i.test(snapshot.files[k])&&watchHit200(k))
 w.known=known
 const rows=[ids.length&&':is(#rows#rows#rows,#rows2#rows2#rows2) tr:is('+ids.map(i=>'[data-id="'+i+'"]').join(',')+')',keys.length&&'#dwBody#dwBody#dwBody tr:is('+keys.map(k=>'[data-drawkey200="'+k+'"]').join(',')+')'].filter(Boolean)
 if(!rows.length){watchStyle200.textContent='';return}
 // Grey: the words lose their colour, the pictures and the fills too. The contrast of the words stays that of the muted text.
 const all=':is('+rows.join(',')+')',cell=visibleCols().includes('idx')?'-idx"] .branch::after':'-name"]::after'
 watchStyle200.textContent=all+'{filter:grayscale(1)}'+all+'>td{background:color-mix(in srgb,var(--ui-muted) 16%,var(--ui-surface))!important}'+all+'>td :not(input,svg,svg *){background:transparent!important}'+all+'>td,'+all+'>td *{color:var(--ui-muted)!important}'+all+'.sel>td,'+all+'.sel>td *{color:var(--ui-text)!important}'+
  (ids.length?rows[0]+' td[data-key$="'+cell+'{content:"записывается"}':'')
}
// The cards on the graph: that of a file which is being written is grey as well.
function watchNodes200(){
 for(const w of [web200,$('graphPanel200')?.web200])if(w?.box?.isConnected)for(const n of w.box.querySelectorAll('.node200')){
  const file=w.fileOf?.(n),paper=/^(spw|cdw)\|/.test(w.uid)?snapshot.files[w.uid.slice(4)]:'',own=n.matches('.me200')
  const grey=watchOn200&&(file&&watch200.files.has(file.toLowerCase())||own&&(paper?watch200.files.has(paper.toLowerCase()):watch200.known&&watchObject200(w.uid)))
  n.classList.toggle('writing200',!!grey)
 }
}
