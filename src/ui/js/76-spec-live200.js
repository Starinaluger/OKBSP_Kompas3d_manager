// The specification is edited right on its sheet in «Просмотр» (user's decision 2026-12-23): on «SPW» the pages of a specification
// in the strip (42-strip190.js) carry the live sheets of the editor (33-spec-editor.js) instead of a picture.
// - One draft for the window (session150): the former view «СП» and the strip never show it both, the view «СП» goes first.
// - The sheets lie inside the scroll of the strip, over the pages of the same specification, so the wheel, the zoom and the
//   turning of the pages are those of the strip. «PDF» shows the issued sheet, no edits; a click on a text there comes here.
// - Left of a row: ⠿ (drag, a click opens the menu) and + (a row below); outside of the sheet the card and the links of the
//   component; right of it the dot of its state (80-sheet-state200.js).
// - «Записать · N» writes the rows and the stamp together and issues the PDF; what was not written stays on the sheet.
// counts: {spw: how many sheets its draft takes}; stale: the specifications written without a new PDF.
var live200={box:null,s:null,spw:'',first:0,page:0,hold:false,aim:null,wait:0,turn:0,error:'',counts:new Map(),stale:new Set()}
function livePage200(p){return !p?null:p.spec?{spw:p.spw,r:p.r}:specPage200(p)}
function liveWant200(p){
 const st=strip190,q=livePage200(p)
 return q&&local&&st.n===liveStrip200&&st.box&&!st.box.hidden&&!st.model&&(look.stripCdw200||!p.pdf)&&dockBox150.hidden&&editor150.hidden&&q.r.spw?.[0]===q.spw?q:null
}
function liveOn200(){return !!live200.s&&strip190.n===liveStrip200&&session150===live200.s&&!!live200.box?.isConnected}
// The sheets a specification takes now, when its live sheet is what the strip shows. 0: as many as the PDF has.
function liveSheets200(spw,pdf=true){return strip190.n===liveStrip200&&look.stripCdw200||!pdf?live200?.counts.get(spw)||0:0}
// Called whenever the sheet in place, the switch or the halves change.
function specLive200(){
 // The half that had the view «СП» was given to the table: nobody else closes the sheet left in it, and it would keep the draft.
 if(!dockBox150.hidden&&!Object.values(halfViews190()).includes('sp'))closeDock150()
 const st=strip190,l=live200,p=st.pages[st.current],q=liveWant200(p)
 specHint200()
 if(st.n!==liveStrip200)return
 clearTimeout(l.wait)
 if(l.s&&(!q||l.s.assembly!==q.r))liveClose200()
 if(!q)return
 l.page=p.page
 if(l.s)return livePlace200()
 l.error='';l.wait=setTimeout(()=>liveMount200(q),120)
}
const liveWhy200={off:'КОМПАС закрыт',dirty:'СП открыта в КОМПАСе с несохранёнными правками',none:'у сборки нет СП'}
function liveLabel200(text){
 const st=strip190,p=st.pages[st.current],x=st.scroll.querySelector('[data-page190="'+st.current+'"] .label190')
 if(p&&x){text130(x,stripTitle200(p)+(text?' · '+text:''));x.classList.remove('old200')}
}
async function liveMount200(q){
 const st=strip190,l=live200,here=()=>!l.s&&liveWant200(st.pages[st.current])?.r===q.r
 if(!here())return
 const s=draft150(q.r)
 if(!s.form){
  liveLabel200('читаю SPW…')
  await print200(s)
  if(!here())return
  if(!s.form){l.error=liveWhy200[s.printState]||s.printText||'лист не получен';return liveLabel200((st.pages[st.current].pdf?'это PDF: ':'')+l.error)}
 }
 l.s=s;l.spw=q.spw
 l.box=document.createElement('div')
 l.box.id='spSheets150';l.box.className='spPaperScroll150 specLive200';l.box.setAttribute('aria-label','Лист спецификации')
 session150=s;Object.assign(s,{root:st.box,dock:true,drawing:false,strip:true})
 liveBind200();livePlace200();drawSheet150();print200(s)
}
// The keys of the wheel, in the free corner under the sheet of a specification. It never lies on the paper.
function specHint200(){
 const st=strip190,p=st.pages[st.current]
 if(!st.box)return
 actsPlace200();dotKey200()
 let el=st.box.querySelector('.specHint200')
 if(rowOf200(st.current))return el?.remove()
 const room=(st.scroll.clientWidth-Math.max(80,st.scroll.clientHeight-6)*210/297)/2-14,lines=p&&!st.model&&livePage200(p)?hintLines200(p):[],on=lines.length&&st.zoom===1&&room>=74
 if(!on)return el?.remove()
 if(!el){el=document.createElement('div');el.className='specHint200';st.box.append(el)}
 el.style.maxWidth=Math.floor(room)+'px'
 el.innerHTML=lines.map(([k,v])=>'<span><b>'+k+'</b> '+v+'</span>').join('')
}
function livePlace200(){
 specHint200()
 const st=strip190,l=live200,p=st.pages[st.current]
 if(!l.s||livePage200(p)?.r!==l.s.assembly)return
 l.first=st.current-p.page
 const row=rowOf200(l.first),host=row||st.scroll
 if(l.box.parentNode!==host)host.append(l.box)
 const el=st.scroll.querySelector('[data-page190="'+l.first+'"]'),h=Math.max(80,st.scroll.clientHeight-6)*st.zoom-(row?rowBar200:0),w=row?h:Math.max(80,st.scroll.clientWidth)*Math.max(1,st.zoom)
 l.box.style.top=el.offsetTop+'px';l.box.style.left=row?el.offsetLeft+'px':''
 const mm=Math.min(h/297,w/210)
 l.box.style.setProperty('--mm',mm.toFixed(4)+'px')
 liveLabel200('из файла SPW')
}
function liveCommit200(){
 const el=document.activeElement
 if(live200.box?.contains(el)&&el.value!==el.defaultValue)el.dispatchEvent(new Event('change',{bubbles:true}))
}
function liveClose200(){
 const l=live200
 if(!l.s)return
 liveCommit200()
 if(!l.s)return
 const s=l.s
 l.s=null;l.box.remove();l.box=null;l.hold=false
 s.strip=false;s.root=null
 if(session150===s){session150=null;clearTree150()}
}
// The draft has got longer or shorter: the strip gets as many pages for it.
function liveCount200(n){
 const p=strip190.pages[strip190.current]
 if(livePage200(p)?.spw!==live200.spw||p.count===n)return
 live200.counts.set(live200.spw,n);liveRebuild200()
}
function liveRebuild200(){
 const st=strip190,p=st.pages[st.current],sign=st.sign
 if(!p||!st.root)return
 stripBuild190(st.root)
 if(st.sign===sign)return
 const same=st.pages.flatMap((x,i)=>x.key===p.key?[i]:[])
 stripGo190(same.length?same[Math.min(p.page,same.length-1)]:Math.min(st.pages.length-1,0))
}
function liveSwitch200(){liveRebuild200();specLive200()}
// The strip stays on the sheet while its component is chosen or the table is drawn again; a press elsewhere lets it follow.
function liveHold200(){return !!live200.s&&strip190.n===liveStrip200&&live200.hold}
// The strip was built anew (a first PDF of the specification): the same sheet comes back.
function liveBack200(){
 const st=strip190
 if(st.current>=0)return
 const same=st.pages.flatMap((p,i)=>livePage200(p)?.spw===live200.spw?[i]:[])
 stripGo190(same.length?same[Math.min(live200.page,same.length-1)]:0)
}
// ---- places on the sheet
function sheetSee200(el,block='center'){
 if(!el)return
 if(!live200.box?.contains(el))return el.scrollIntoView({block})
 const n=[...live200.box.children].indexOf(el.closest('.spPaper150'))
 if(n>=0&&live200.first+n!==strip190.current)stripGo190(live200.first+n)
 if(strip190.zoom>1)el.scrollIntoView({block:'nearest',inline:'nearest'})
}
// The component of a row: the strip stays where it is, only «Структура» goes to it.
function sheetPick200(row){session150?.strip?pickStrip200(row,session150.assembly):showPart200(row)}
const liveCell200=el=>el.dataset.spstamp150?{stamp:el.dataset.spstamp150}:el.dataset.spfield150?{id:el.closest('[data-sprow150]').dataset.sprow150,k:el.dataset.spfield150,n:el.dataset.spline150}:null
function liveFind200({stamp,id,k,n}){
 const box=live200.box
 if(!box)return null
 if(stamp)return box.querySelector('[data-spstamp150="'+stamp+'"]')
 const all=[...box.querySelectorAll('[data-sprow150="'+id+'"] [data-spfield150="'+k+'"]')]
 return all.find(x=>x.dataset.spline150===String(n))||all[0]||null
}
function liveFocus200(aim,select){
 const el=liveFind200(aim)
 if(!el)return
 sheetSee200(el);el.focus({preventScroll:true})
 if(select)el.select()
}
// A field that lost its place because the former one was taken into the draft and the sheet drawn again gets the cursor back.
function liveDrawn200(){
 const l=live200,aim=l.aim
 if(aim&&performance.now()-aim.at<400)setTimeout(()=>{if(l.aim===aim&&!l.box?.contains(document.activeElement))liveFocus200(aim)},0)
}
// Two «Просмотр»: a click on the paper of the sheet «SPW» that is not edited here brings the editing over (79-two-strips200.js).
function liveOther200(e){
 const page=e.target.closest('[data-page190]'),sheet=page&&strip190.n!==liveStrip200&&look.stripCdw200&&livePage200(strip190.pages[+page.dataset.page190])&&normSheet200(page)
 if(!sheet)return false
 const fit=fitSheet200(page.querySelector('.sheet190').getBoundingClientRect(),sheet.w,sheet.h),x=(e.clientX-fit.left)/fit.k,y=(e.clientY-fit.top)/fit.k
 return x>0&&y>0&&x<sheet.w&&y<sheet.h
}
async function liveOpen200(then){
 liveTake200()
 if(!look.stripCdw200)lookChip200('cdw')
 for(let i=0;i<300&&!liveOn200()&&!live200.error&&liveWant200(strip190.pages[strip190.current]);i++)await new Promise(r=>setTimeout(r,100))
 if(!liveOn200())return noteStatus('Лист для правки не открыт'+(live200.error?' · '+live200.error:''))
 live200.hold=true;then?.()
}
// A click on the issued PDF: the row or the cell of the stamp under it is edited on «SPW». A moment is left for a double click.
function liveFromPdf200(e){
 const reg=e.shiftKey?null:regPrint200(e)
 const aim=reg?{stamp:reg.key}:liveAim200(e)
 if(!aim&&!liveOther200(e))return false
 clearTimeout(live200.turn);live200.turn=setTimeout(()=>liveOpen200(()=>{if(reg)regType200(reg.key);else if(aim)liveFocus200(aim)}),260)
 return true
}
function liveAim200(e){
 const page=e.target.closest('[data-page190]'),p=page&&strip190.pages[+page.dataset.page190],q=livePage200(p)
 if(!q||!p.pdf||look.stripCdw200&&strip190.n===liveStrip200||e.shiftKey||!draft150(q.r).form)return null
 const sheet=normSheet200(page),entry=specEntry200(p)
 if(!sheet||!specReady200(entry))return null
 const fit=fitSheet200(page.querySelector('.sheet190').getBoundingClientRect(),sheet.w,sheet.h),x=(e.clientX-fit.left)/fit.k,y=(e.clientY-fit.top)/fit.k
 const hit=specHit200(entry,p.page,fit,e.clientX,e.clientY)
 let aim=null
 if(hit){
  if(hit.row.section===5)return null
  const k=Object.keys(specCols200).find(k=>x>=specCols200[k][0]&&x<specCols200[k][0]+specCols200[k][1])||'name'
  aim={id:hit.row.id,k,n:Math.floor((y-hit.at.y)/8)}
 }else if(!p.page){
  const cells=[['mark',85,252,205,267],['name',85,267,155,292],...Object.entries(stampCells200).map(([k,v])=>[k,...v.slice(2)])],at=cells.find(([,a,b,c,d])=>x>=a&&x<c&&y>=b&&y<d)
  if(at)aim={stamp:at[0]}
 }else{
  const k=stampNext200.find(k=>{const [,,a,b,c,d]=stampCell200(k+'_2');return x>=a&&x<c&&y>=b&&y<d})
  if(k)aim={stamp:k+'_'+(p.page+1)}
 }
 return aim
}
// ---- the mouse and the keys. true: the strip leaves the click alone.
function livePass200(e){
 if(!e.target.closest('.specLive200'))return false
 if(e.target.closest('input,button,[data-sprow150]'))return true
 if(regLive200(e)){e.preventDefault();e.stopPropagation();return true}
 // A click past the texts ends the typing; without any it does what is chosen in the settings (77-mouse200.js).
 e.preventDefault();e.stopPropagation();freeClick200(e)
 return true
}
function liveRow200(line){const s=session150;return componentOf200({assembly:s.assembly},[...(s.links?.byRow.get(line.dataset.sprow150)||[])])}
function liveKeys200(e){
 const s=session150,el=e.target
 if(!s?.strip||!el.matches?.('.specLive200 input')||e.isComposing)return
 if(e.key==='Escape'){
  e.preventDefault();e.stopPropagation();zoneClose200()
  if(el.value===el.defaultValue)return el.blur()
  el.value=el.defaultValue
  if(el.matches('.spFit150'))fitCell150(el,parseFloat(live200.box.style.getPropertyValue('--mm')))
  return
 }
 const cell=liveCell200(el)
 if(e.altKey&&!e.ctrlKey&&['ArrowUp','ArrowDown'].includes(e.key)&&cell.id){
  e.preventDefault();e.stopPropagation();liveCommit200()
  const step=e.key==='ArrowUp'?-1:1,row=s.draft.rows.find(r=>r.id===cell.id),list=s.draft.rows.filter(r=>r.section===row?.section)
  if(list[list.indexOf(row)+step])shiftRow200(cell.id,step)
  return liveFocus200(cell)
 }
 if(e.key!=='Enter'||e.shiftKey||e.ctrlKey||e.altKey)return
 e.preventDefault()
 if(cell.stamp)return el.blur()
 const all=[...live200.box.querySelectorAll('[data-spfield150]')],next=all[all.indexOf(el)+1],to=next&&liveCell200(next)
 live200.aim=null
 el.blur()
 if(to)liveFocus200(to,true)
}
function liveBind200(){
 const st=strip190
 if(st.bound200)return
 st.bound200=true
 for(const [type,fn] of sheetOn150)st.box.addEventListener(type,fn)
 st.box.addEventListener('keydown',liveKeys200)
 st.box.addEventListener('input',e=>{if(e.target.closest('.specLive200'))zoneClose200()})
 st.box.addEventListener('focusin',e=>{if(e.target.matches('.specLive200 input'))requestAnimationFrame(()=>{if(document.activeElement===e.target)sheetSee200(e.target)})})
 st.box.addEventListener('click',e=>{
  const line=e.target.closest('.specLive200 [data-sprow150]'),s=session150
  if(!line||!s?.strip)return
  if(e.target.closest('[data-liveadd200]'))return addRow200(linePlace200(line).after)
  if(e.target.closest('.spGrip150'))return lineMenu200(e,line)
  const cell=e.target.closest('.spBad200,.spWarn200,.spSrc200'),k=cell?.dataset.spfield150,x=k&&[...(s.shownIssues||[]),...(s.torn200||[])].find(x=>(x.field||'format')===k&&x.rows.some(r=>r.id===line.dataset.sprow150))
  if(x)livePop200(x,cell)
 })
 // A row held at the edge of the sheet turns to the next sheet of the same specification.
 let edge=0
 st.scroll.addEventListener('dragover',e=>{
  if(!liveOn200()||!drag150)return
  const r=st.scroll.getBoundingClientRect(),step=e.clientY<r.top+30?-1:e.clientY>r.bottom-30?1:0,p=st.pages[st.current]
  if(!step){edge=0;return}
  if(!edge)edge=e.timeStamp
  else if(e.timeStamp-edge>600&&p.page+step>=0&&p.page+step<p.count){edge=e.timeStamp;stripGo190(st.current+step)}
 })
}
document.addEventListener('pointerdown',e=>{
 const l=live200
 if(!l.s||!e.target.closest)return
 l.hold=!!e.target.closest('.specLive200,.zoneLine200,dialog,#rowMenu,.zonePop200,.rowWin200')
 const field=e.button?null:e.target.closest('.specLive200 input'),cell=field&&liveCell200(field)
 l.aim=cell?{...cell,at:performance.now()}:null
},true)
document.addEventListener('keydown',e=>{if(live200.s&&!e.target.closest?.('.specLive200,.zoneLine200,dialog,#rowMenu,.zonePop200,.rowWin200'))live200.hold=false},true)
// ---- the remarks
function livePop200(x,from){
 zoneClose200()
 const s=session150,row=data.find(r=>r.uid===x.uid),pop=zones200.pop=document.createElement('div')
 pop.className='zonePop200';pop.setAttribute('role','dialog');pop.setAttribute('aria-label',x.title||'Замечание')
 pop.innerHTML='<b>'+esc('Поз. '+(x.pos||'—')+' · '+(x.title||(x.format?x.found.length?'старая ссылка на чертёж':'чертёж потерян':'нет формата')))+'</b><small class="'+(x.level==='info'?'muted':x.level==='bad'?'bad':'warn')+'">'+esc(x.text)+'</small>'+
  '<div class="line">'+(x.tie||x.kind&&x.kind!=='src'&&row?'<button type="button" class="primary" data-fix200>'+(x.tie?'Брать из модели…':specFix200(x))+'</button>':'')+'<button type="button" data-skip200>Не проверять</button></div>'
 document.body.append(pop);zonePlace200(pop,from)
 pop.onclick=e=>{
  if(e.target.closest('[data-fix200]')){zoneClose200();if(x.tie)return tieAsk200(x.tie.uids,x.tie.k);links200(row,{owner:s.assembly,attach:true})}
  else if(e.target.closest('[data-skip200]')){zoneClose200();skipSet200(s.assembly.spw[0],{s:x.sign,k:x.field||'format',t:x.label},true)}
 }
 pop.onkeydown=e=>{e.stopPropagation();if(e.key==='Escape'){e.preventDefault();zoneClose200()}}
}
// From a remark over the sheet, or from the PDF, to its cell.
function liveIssue200(x){
 const s=session150
 if(x.k?.startsWith('stamp:')){const n=x.k.slice(6);return liveFocus200({stamp:{1:'name',2:'mark'}[n]||n})}
 const issue=(s.shownIssues||[]).find(y=>y.sign===x.sign)||x,row=issue.rows?.[0]
 if(!row)return noteStatus(x.text)
 const cell=liveFind200({id:row.id,k:issue.field||'format'})
 if(!cell)return
 sheetSee200(cell);highlight150(issue.rows.map(r=>r.id),[issue.uid])
 livePop200(issue,cell)
}
// The checks of the strip (64-spec-zones200.js) read the live sheet as they read a PDF.
function liveEntry200(p){return liveOn200()&&livePage200(p)?.r===live200.s.assembly?{key:p.key,spw:live200.spw,r:live200.s.assembly,s:live200.s,sheet:live200.s.form,state:'ready',live:true}:null}
// ---- the buttons of the sheet
// What «Записать» will put into the SPW and into the models of its rows.
function liveEdits200(s){
 if(!s?.form||!s.layout)return 0
 const c=changes200(s),byId=new Map(s.draft.rows.map(r=>[r.id,r])),hand=id=>{const r=byId.get(id);return !!r&&handRow200(s,r)},off=uid=>data.find(r=>r.uid===uid)?.noSpec200
 let n=c.spaced.size+c.moved.size+c.gone+Object.keys(c.stamp).length
 for(const k of c.cells.keys())if(hand(k.split('|')[0]))n++
 for(const [id,from] of c.fresh)if(from?hand(id):!byId.get(id).src?.length||byId.get(id).src.some(off))n++
 return n+partEdits200(s).length
}
function liveMissing200(s){const by=s.links?.byUid;return by?data.filter(r=>needsRow200(s,r)&&!by.has(r.uid)&&!dropped200(s,r.uid)).length:0}
function liveActs200(q){
 const s=draft150(q.r),on=liveOn200()&&session150===s,n=liveEdits200(s),missing=on?liveMissing200(s):0,pend=on?s.pend?.size||0:0
 const b=(act,text,title,more='')=>'<button type="button" data-zoneact200="'+act+'" title="'+esc(title)+'"'+more+'>'+text+'</button>'
 return (missing?b('spmissing','Нет на листе · '+missing,'Деталей сборки нет на листе: '+missing+'. Добавить в их разделы',' class="bad"'):'')+
  (pend?b('sppend','Правки таблицы на лист · '+pend,'Правки из «Структуры», ещё не записанные в КОМПАС. Сразу перенести их на лист',' class="spPendButton150"'):'')+
  (live200.stale.has(q.spw)?b('sppdf','PDF · 1','СП записана, а её PDF прежний. Выпустить заново'):'')+
  (on?b('spundo',icon('undo'),'Отменить последнюю правку листа · Ctrl+Z',' id="spUndo150" class="undo200" aria-label="Отменить последнюю правку листа"'+(s.undo.length?'':' disabled'))+
   b('spnumber','Перенумеровать','Номера позиций по порядку строк, только на листе')+b('spmore','Ещё ▾','Взять из сборки, вернуть как в СП, обновить лист, PDF без записи, шаблон'):'')+
  b('spwrite','Записать'+(n?' · '+n:''),n?'Показать список правок, записать их в СП и выпустить PDF':'Правок для СП нет',n?' class="primary"':' disabled')
}
function liveAct200(act,e){
 const s=session150,st=strip190,q=livePage200(st.pages[st.current])
 if(act==='spwrite')return liveWrite200()
 if(act==='sppdf')return livePdfAgain200(q.spw)
 if(!s?.strip)return
 liveCommit200()
 if(act==='spundo')undoStep200(s)
 else if(act==='spnumber')renumber200()
 else if(act==='spmissing')addMissing150()
 else if(act==='sppend')acceptPending150()
 else if(act==='spmore')openMenu(e,'Лист СП',[...(regHere200()?[...regActs200(e),null]:[]),
  ['Взять из сборки',()=>fillSheet200(s)],['Вернуть как в СП',takePrint200,asPrinted200(s)&&sameStamp200(s)],null,
  ['Добавить раздел…',()=>setTimeout(()=>newSection200(e),0),!noSections200(s).length],null,
  ['Сравнить со сборкой',()=>{noteStatus('Читаю сборку в КОМПАСе…');loadOrigin200(s,false).then(()=>noteStatus(s.origin?.error?'Со сборкой не сравнено · '+s.origin.error:'СП сверена со сборкой'))}],['Обновить лист',refreshSheet200],null,
  ['PDF без записи в СП',sheetPdf200],null,['Применить шаблон СП…',()=>askForm200([q.spw])],['Карточка спецификации…',()=>specCard170(q.spw)]])
}
// ---- the parts of the rows: a name, a designation, a note or a section typed on the sheet belongs to the model or to the assembly.
const PART_KEYS200=['name','mark','note200','section130']
function partEdits200(s){
 const seen=new Set()
 return diffs().filter(({r,k})=>PART_KEYS200.includes(k)&&r.parent===s.assembly.id).filter(({r,k})=>{
  const id=(['name','mark'].includes(k)&&r.file?r.file+'|'+r.emb:r.uid)+'|'+k
  return !seen.has(id)&&seen.add(id)
 }).map(({r,k,old})=>({uid:r.uid,k,old:k==='note200'?notes200.map.get(r.uid)||'':old,value:r[k],r}))
}
const packPart200=({uid,k,value,old})=>k==='note200'?{uid,k,value,old}:{uid,k,value}
function partText200(parts,errors){
 if(!parts.length)return ''
 const models=parts.filter(x=>['name','mark'].includes(x.k)&&!errors[x.uid+':'+x.k])
 return '<p><b>Детали и сборки</b></p><table class="stampDiff200"><tr><th>Файл</th><th>Свойство</th><th>Сейчас</th><th>Станет</th></tr>'+parts.map(x=>{const bad=errors[x.uid+':'+x.k];return '<tr><td>'+esc(x.r.filename?baseName77(x.r.filename):x.r.name)+'</td><td>'+labels[x.k]+'</td><td>'+esc(plain150(x.old)||'—')+'</td><td>'+(bad?'<span class="bad">Пропуск · '+esc(bad)+'</span>':'<b>'+esc(plain150(x.value)||'—')+'</b>')+'</td></tr>'}).join('')+'</table>'+
  '<div id="graph200"></div>'+(models.length?'<p>Имена файлов останутся прежними.</p>':'')
}
async function writeParts200(s,parts,{typed={},partial=false}={}){
 const names=parts.filter(x=>['name','mark'].includes(x.k))
 let result
 const specs=new Set([...names.flatMap(x=>x.r.spw||[]),...data.filter(r=>names.some(x=>data.some(y=>y.parent===r.id&&(y===x.r||x.r.file&&y.file===x.r.file)))).flatMap(r=>r.spw||[])])
 // The stamps that were written are no edits of the sheets any more; the rows follow in sheetMapped200.
 const before=()=>{
 for(const q of projects150.values())for(const d of [q.draft,...q.undo]){
  for(const x of names)if(q!==s&&x.r.a&&(q.assembly?.uid===x.uid||q.assembly?.file&&q.assembly.file===x.r.file)&&flat200(d.stamp?.[x.k])===flat200(plain150(x.old)))d.stamp[x.k]=plain150(x.value)
 }
 for(const spw of specs)staleSpec200(spw)
 for(const q of projects150.values())if(q!==s&&q.assembly?.spw?.some(k=>specs.has(k))){q.form=null;q.layout=null;q.issueKey=''}
 }
 busy('Записываю детали, сборки и штампы…')
 try{result=await applyModels200({changes:parts,typed,partial,before})}
 finally{busy('')}
 const to=uid=>result.mapping?.[uid]||uid,at=data.find(r=>r.uid===to(s.assembly.uid)),q=at&&draft150(at)
 if(q)await print200(q)
 return result
}
// ---- writing: the rows, then the stamp, then the PDF. Each part that is done leaves the sheet, a failure stops the rest.
async function liveWrite200(){
 if(!liveOn200())return liveOpen200(liveWrite200)
 liveCommit200()
 return sheetWrite200(session150,live200.spw)
}
// One button for the rows and the stamp, on the sheet in «Просмотр» and in the view «СП» (askNumber200).
async function sheetWrite200(s,spw){
 if(!s.form||!s.layout)return
 const plan=numberPlan200(s),parts=partEdits200(s)
 if(!plan)return
 const stamp=stampDiff200(s),typed=sheetOwn200(s,spw,stamp,parts),cells=Object.entries(stamp),rows=plan.show.length||plan.jobs.some(j=>j.added.length||j.moved.length||j.gone.length||j.away.length||j.edits.length||j.spaced.length||j.order.some((x,i)=>x!==i))
 let r=null
 if(rows){
  busy('Проверяю строки…')
  try{r=await request('/specNumber200',{spw,jobs:plan.jobs,show:plan.show})}
  catch(e){return modal('Не удалось проверить строки','<p class="bad">'+esc(e.message)+'</p>')}
  finally{busy('')}
 }
 let errors={}
 if(parts.length){
  busy('Проверяю доступ к файлам…')
  try{errors=await request('/preflight',{changes:parts.map(packPart200)})}
  catch(e){return modal('Не удалось проверить файлы','<p class="bad">'+esc(e.message)+'</p>')}
  finally{busy('')}
 }
 const ready=parts.filter(x=>!errors[x.uid+':'+x.k])
 if(!r&&!cells.length&&!parts.length)return noteStatus('Для СП правок нет')
 const title=k=>k==='1'?'Наименование':k==='2'?'Обозначение':stampCell200(k)[0],go=pdf=>setTimeout(()=>liveRun200(s,spw,{plan:r&&plan,stamp:cells.length&&stamp,parts:ready,typed},pdf),0)
 modal('Записать в СП','<p>'+esc(baseName77(snapshot.files[spw]))+'</p>'+partText200(parts,errors)+
  (cells.length?'<p><b>Штамп</b></p><table class="stampDiff200"><tr><th>Графа</th><th>Сейчас</th><th>Станет</th></tr>'+cells.map(([k,v])=>'<tr><td>'+title(k)+'</td><td>'+esc(v.from||'—')+'</td><td><b>'+esc(v.to.replace(/\n/g,' ')||'—')+'</b></td></tr>').join('')+'</table>'+
   (stamp[1]||stamp[2]?'<p class="muted">Наименование и обозначение в модели сборки уже такие, меняется только штамп СП.</p>':''):'')+
  (r?numberText200(r,{...plan,table:plan.table.filter(row=>!parts.some(x=>row.src?.includes(x.uid)))}):'')+
  '<p class="muted">Сначала сохраняются резервные копии. КОМПАС откроет файлы на несколько секунд, не переключайте в нём окна.</p><button type="button" id="writeOnly200">Только СП, без PDF</button>',()=>{go(true)},'Записать и выпустить PDF')
 $('writeOnly200').onclick=()=>{$('dlg').close();go(false)}
 // The PDF of this sheet and of the drawings are made by the button of the window; those of the other specifications stay.
 const others=new Set(Object.entries(snapshot.specPdf||{}).filter(([k])=>k!==spw).map(([,k])=>snapshot.files[k]))
 graphInto200(ready,null,x=>x.kind!=='pdf'||others.has(x.file))
 if(!ready.length&&!r&&!cells.length)$('ok').disabled=$('writeOnly200').disabled=true
}
// The name or the designation typed in the stamp of a specification is a new one of its assembly: it goes to the parts that are
// written, the stamp takes it along with the other documents. Returns the texts of the stamp as typed.
function sheetOwn200(s,spw,stamp,parts){
 const a=data.find(r=>r.uid===s.assembly.uid),was=a&&initial[a.id],out={}
 if(!was?.file||!inProject83(a))return {}
 for(const [n,k] of [['1','name'],['2','mark']]){
  const x=stamp[n],core=x&&stampCore200(x.to,x.from,was[k],k)
  if(!core||plainText200(core)===plainText200(was[k]))continue
  parts.push({uid:a.uid,k,old:was[k],value:core,r:a});out[n]=x.to;delete stamp[n]
 }
 return Object.keys(out).length?{[spw]:out}:{}
}
function liveRun200(s,spw,{plan,stamp,parts=[],typed={},partial=false},pdf){
 // The table is drawn again after the writing: the strip stays on this sheet.
 live200.hold=true
 const wrote=()=>{live200.stale.add(spw);zoneBar200()}
 const done=async(r,bare)=>{
  let part=null
  if(parts.length){
   try{part=await writeParts200(s,parts,{typed,partial})}
   catch(e){if(paperStop200(e,again=>liveRun200(s,spw,{parts,typed,partial:again},pdf)))return;return modal('Правки деталей не записаны','<p class="bad">'+esc(e.message)+'</p>'+(plan||stamp?'<p>Строки и штамп СП уже записаны.</p>':''))}
   wrote()
  }
  const bad=pdf?await livePdf200(spw,part?.followed):[]
  const again=s.strip?'кнопка «PDF · 1» над листом':'«Просмотр», кнопка «PDF · 1» над листом СП',note=!pdf?'<p>PDF прежний. Выпустить: '+again+'.</p>':bad.length?'<p class="bad">PDF не обновлён: '+esc(bad.join(' · '))+'. Повторить: '+again+'.</p>':'<p>PDF обновлён.</p>'
  if(part?.noteWarning)return modal('Записано, проверьте документы','<ul>'+part.noteWarning.split(' · ').map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>'+note+'<p class="muted">Резервная копия · '+esc(part.backup)+'</p>')
  if(bare)askForm200(bare,'Код проекта не виден на листе','<p>Код проекта записан, но в стандартном бланке КОМПАСа для него нет места. Примените свой бланк.</p>')
  else if(r&&(r.changed.length||r.notices.length||r.issues.length))numberDone200(spw,r,note)
  else if(bad.length)modal('СП записана, PDF прежний',note)
  else noteStatus('Записано в СП'+(pdf?' · PDF обновлён':' · PDF прежний'))
 }
 const next=r=>{if(r)wrote();if(!stamp)return done(r);writeStamps200([{s,assembly:s.assembly,spw,patch:stamp}],bare=>{wrote();done(r,bare)})}
 if(plan)applyNumber200(s,spw,plan,next);else next(null)
}
// Only this specification. Returns why the PDF was not made: an empty list when it was.
// draws: the drawings whose stamp has just been renewed, they are printed too.
async function livePdf200(spw,draws=[]){
 busy(draws.length?'Делаю PDF СП и чертежей…':'Делаю PDF СП…')
 try{
  const res=await request('/export',{ids:draws.length?data.filter(r=>r.docs?.some(k=>draws.includes(k))).map(r=>r.uid):[],drawKeys:draws,specs:[spw],outsideSpec:true,export43:look.export43||{},outName77:{sep:look.outSep77??' - ',name:look.outName77!==false,format:look.outFormat200!==false},formats:draws.length?['pdf']:[],stepTypes:[],watermark:null,stay130:true})
  if(!res.done.length)return res.skipped.length?res.skipped:['КОМПАС не выпустил файл']
  live200.stale.delete(spw)
  // The project is read anew after a PDF, the sheet in place stays.
  const page=liveOn200()&&live200.spw===spw?live200.page:-1
  await exported200(res)
  const st=strip190,i=st.pages.findIndex(p=>livePage200(p)?.spw===spw&&p.page===page)
  if(i>=0&&i!==st.current)stripGo190(i)
  zoneBar200()
  return []
 }catch(e){return [e.message]}
 finally{busy('')}
}
async function livePdfAgain200(spw){
 const go=async()=>{const bad=await livePdf200(spw);bad.length?modal('PDF не сделан','<p class="bad">'+esc(bad.join(' · '))+'</p>'):noteStatus('PDF СП обновлён')}
 // What is typed but not written would be missing in the PDF.
 const typed=stampDrafts200().filter(x=>x.spw===spw)
 typed.length?askStamps200(typed,go):go()
}
