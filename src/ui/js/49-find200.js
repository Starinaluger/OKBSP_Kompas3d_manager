// The search and the chips of each half (docs/MAP-PANELS.md, section 7: 5, 12, 13). A view is in one half only, so its text
// and its chips belong to the view and move with it. «Структура», «Чертежи» and «Проводник» keep their own fields
// (#query, #dwQuery, #query111: the filters, the tabs and the saved views read them), the field of the half writes there.
// «СП» and «СБ» light what is found, Enter goes to the next one; «Просмотр» keeps the sheets of the rows found.
var find200={text:{sp:'',sb:'',strip:'',graph:''},chips:{dw:new Set(),sp:new Set(),sb:new Set(),strip:new Set()},at:{sp:-1,sb:-1}}
const findSource200={tree:'query',dw:'dwQuery',files:'query111'}
const findHint200={tree:'Поиск по таблице',tree2:'Поиск по таблице',dw:'Поиск по чертежам и ТТ',files:'Поиск в папке проекта',graph:'Найти объект · Enter — дальше',sp:'Найти на листе СП · Enter — дальше',sb:'Найти на чертеже · Enter — дальше',strip:'Поиск по чертежам',strip2:'Поиск по чертежам'}
const findText200=view=>stripOf200(view)?stripFind200(stripOf200(view)).text:view==='tree2'?inSide200(2,()=>$('query').value):findSource200[view]?$(findSource200[view]).value:find200.text[view]||''
const findChips200=view=>stripOf200(view)?stripFind200(stripOf200(view)).chips:view==='tree2'?inSide200(2,()=>filters.chips182||new Set()):view==='tree'?filters.chips182||new Set():find200.chips[view]||new Set()
// The names of the views in a narrow half (22-halves.css shows one of the two).
const viewShort200={tree:'Стр.',dw:'Докум.',strip:'Просм.',files:'Пров.',graph:'Граф'}
const chipsWork200=view=>['tree','tree2','dw','sp','sb','strip','strip2'].includes(view)
// The remarks of the program about a row, as its red button shows them (issues80 and notes88 are filled by render).
function remarkText200(r,drawn=drawings88()){
 if(r.parent==null||unchecked113(r))return ''
 return [issues80.get(r.id)?.tip,notes88.get(r.id),...tornBad200(r),lostDocs88(r,drawn).length?'Виды чертежа построены не из этой модели · нарушена связь':''].filter(Boolean).join(' · ')
}
const ownText200=r=>[r.idx,r.name,r.mark,r.mat,materialShort60(r.mat),r.layer,r.filename,parentNumber(r),parentLabel(r),modifiedLabel(r)].join(' ').toLowerCase()
// The row holds the text: 'own' in its columns, else the place that is not seen in the table.
function findIn200(r,q,drawn){
 if(ownText200(r).includes(q)||['крепёж','крепеж'].includes(q)&&chipHit182(r,'Крепёж'))return 'own'
 for(const [name,text] of [['Комментарий',notes[r.uid]],['Прим.',specNote200(r)],['Перв. примен.',first200(r)],['Замечание',remarkText200(r,drawn)]])
  if(String(text||'').toLowerCase().includes(q))return [name,String(text)]
 return null
}
function where200(r,q){
 const hit=q&&findIn200(r,q)
 return hit&&hit!=='own'?'<span class="where200" title="'+esc(hit[0]+': '+hit[1])+'">'+hit[0]+': '+esc(hit[1])+'</span>':''
}
function rowHit200(r,q,set){return (!q||!!findIn200(r,q))&&(!set.size||chipMatch182(r,set))}
// The strip: every drawing of its assembly, narrowed by its own field only. «Просмотр» (F) has a search of its own.
function stripHit200(r){
 if(document.body.dataset.view190)return true
 return rowHit200(r,find200.text.strip.trim().toLowerCase(),find200.chips.strip)
}
// The drawings: the models of a drawing give their comment, remarks and kinds.
function drawModels200(){
 const map=new Map()
 for(const r of data)for(const key of r.docs||[]){if(!map.has(key))map.set(key,[]);map.get(key).push(r)}
 return map
}
function drawChip200(item,tr,models){
 const set=find200.chips.dw
 if(!set.size)return true
 const own=(models.get(item.key)||[]).filter(r=>r.parent!=null),on=chipsOn200(set)
 if(set.has('не:С замечаниями')&&tr.dataset.warn==='1')return false
 // The drawing of a part that stands in several places goes away when it is out in all of them.
 if(own.length&&own.every(r=>chipOut200(r,set)))return false
 if(!on.length)return true
 if(on.includes('ИЗВ')&&izmState200({docs:[item.key]}))return true
 for(const c of on)if(c==='С замечаниями'?tr.dataset.warn==='1':(models.get(item.key)||[]).some(r=>r.parent!=null&&chipHit182(r,c)||c==='Сборки'&&r.a))return true
 return false
}
// What is found in the comment or the remarks of a drawing: the text for the mark in its row, or ''.
function drawWhere200(item,tr,models,q){
 for(const r of models.get(item.key)||[])if(String(notes[r.uid]||'').toLowerCase().includes(q))return 'Комментарий: '+notes[r.uid]
 const bad=tr.querySelector('.dwProblem')?.textContent||''
 return bad.toLowerCase().includes(q)?'Замечание: '+bad:''
}

// The bar under the headers.
{
 const h=halves190,cell=w=>'<div class="findCell200" data-half190="'+w+'"><span class="viewChips200" role="group" aria-label="Вид этой половины · колесо выбирает, щелчок колёсиком — в отдельном окне, правая кнопка открывает все виды"></span><label class="findField200">'+icon('search')+'<input type="search" autocomplete="off" spellcheck="false" aria-label="Поиск в этой половине"><span class="chipTags200"></span></label>'+
  '<button type="button" class="findClear200" title="Снять поиск, чипсы и фильтры этой половины" aria-label="Снять поиск, чипсы и фильтры">×</button><span class="findCount200" aria-live="polite"></span></div>'
 h.find=document.createElement('div')
 h.find.className='halfBar190 find200'
 h.find.innerHTML=cell('other')+'<i></i>'+cell('main')
 h.rows.before(h.find)
 panelWidth39() // the new bar takes the width of the half, too
 const half=e=>e.target.closest('[data-half190]')?.dataset.half190
 h.find.addEventListener('input',e=>{if(e.target.matches('input'))setFind200(halfView200(half(e)),e.target.value)})
 h.find.addEventListener('focusin',e=>{const w=half(e);if(w&&w!==h.active)activeHalf190(w);if(w&&e.target.matches('input'))showChips200(w)})
 h.find.addEventListener('focusout',e=>{if(e.target.matches('input'))showChips200('')})
 h.find.addEventListener('click',e=>{
  const w=half(e),view=w&&halfView200(w),tag=e.target.closest('[data-tag200]')
  if(!w)return
  const chip=e.target.closest('[data-viewchip200]')
  if(chip){dropAim200();return pickView200(w,chip.dataset.viewchip200)}
  if(tag){e.preventDefault();return pickChip200(view,tag.dataset.tag200)}
  if(e.target.closest('.findClear200'))return clearFind200(view)
  if(e.target.closest('.findField200'))showChips200(w)
 })
 h.find.addEventListener('wheel',e=>{
  const views=e.target.closest('.viewChips200')
  if(!views||e.ctrlKey||!e.deltaY)return
  e.preventDefault();aimView200(half(e),views,Math.sign(e.deltaY),e.timeStamp)
 },{passive:false})
 h.find.addEventListener('contextmenu',e=>{
  const views=e.target.closest('.viewChips200')
  if(!views)return
  e.preventDefault();e.stopPropagation();dropAim200();openViews200(half(e),e.target.closest('button')||views)
 })
 h.find.addEventListener('keydown',e=>{
  if(!e.target.matches('input'))return
  const view=halfView200(half(e))
  if(e.key==='Escape'){
   e.preventDefault();e.stopPropagation()
   if(findText200(view))setFind200(view,'')
   else if(findChips200(view).size)clearFind200(view)
   else e.target.blur()
  }else if(e.key==='Enter'){e.preventDefault();e.stopPropagation();nextFind200(view,e.shiftKey?-1:1)}
 })
}
// The wheel over the chips of the views moves a frame along them and round, one chip a notch; the view changes once, when the wheel has
// stopped (the user's request 2026-12-24): a half is laid out again only for the view that was wanted. Esc and a click drop the frame.
const AIM_WAIT200=250
let aim200=null
function dropAim200(){
 if(!aim200)return
 clearTimeout(aim200.timer);aim200.views.querySelector('.aim200')?.classList.remove('aim200');aim200=null
}
function aimView200(w,views,dir,at){
 if(aim200&&aim200.w!==w)dropAim200()
 if(aim200&&at-aim200.at<40)return
 const taken=look.dock36?halfView200(w==='main'?'other':'main'):'',now=homeView200(halfView200(w))
 // The views the other half has taken and, while КОМПАС writes, the tables that have to wait are passed over.
 const keys=[...views.children].map(b=>b.dataset.viewchip200).filter(k=>k===now||!(k===taken&&k!=='tree'&&k!=='strip')&&!(watchOn200&&(k==='dw'||k==='files')))
 const from=aim200?.key||now,key=keys[((keys.includes(from)?keys.indexOf(from):dir>0?-1:keys.length)+dir+keys.length)%keys.length]
 clearTimeout(aim200?.timer)
 views.querySelector('.aim200')?.classList.remove('aim200')
 const chip=views.querySelector('[data-viewchip200="'+key+'"]')
 chip.classList.add('aim200');chip.scrollIntoView({block:'nearest',inline:'nearest'})
 aim200={w,views,key,at,timer:setTimeout(()=>{dropAim200();if(key!==homeView200(halfView200(w))&&!locked200())pickView200(w,key)},AIM_WAIT200)}
}
window.addEventListener('keydown',e=>{if(aim200&&e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();dropAim200()}},true)
// The chips open under the field while the cursor is in it (user's decision 2026-12-22: «как раньше, внутри поиска»).
// The strip lies in <body>: the halves clip what sticks out of them. A press on it does not take the cursor away.
const chipPop200=document.createElement('div')
chipPop200.id='chipPop200';chipPop200.hidden=true
document.body.append(chipPop200)
chipPop200.addEventListener('pointerdown',e=>e.preventDefault())
chipPop200.addEventListener('mousedown',e=>e.preventDefault())
chipPop200.addEventListener('click',e=>{
 const view=halfView200(chipPop200.half200),chip=e.target.closest('[data-chip200]'),set=e.target.closest('.chipSet200')
 if(chip)pickChip200(view,chip.dataset.chip200)
 else if(set){openChips200(set,findText200(view));showChips200('')}
})
chipPop200.addEventListener('contextmenu',e=>{
 e.preventDefault();e.stopPropagation()
 const chip=e.target.closest('[data-chip200]')?.dataset.chip200,view=halfView200(chipPop200.half200)
 if(!chip||chip==='Вне сборки')return
 if(view==='sp'||view==='sb'&&!(strips200[2].volume200&&solidTypes200.includes(chip)))return noteStatus('Здесь чипсы только подсвечивают найденное')
 pickChip200(view,chip,true)
})
function showChips200(which){
 chipPop200.half200=which
 const field=which&&halves190.find.querySelector('[data-half190='+which+'] .findField200')
 chipPop200.hidden=!field||!chipsWork200(halfView200(which))
 if(chipPop200.hidden)return
 drawChipPop200()
 const at=field.getBoundingClientRect()
 chipPop200.style.maxWidth=Math.max(at.width,300)+'px'
 chipPop200.style.left=Math.max(4,Math.min(at.left,innerWidth-chipPop200.offsetWidth-4))+'px'
 chipPop200.style.top=at.bottom+3+'px'
}
function drawChipPop200(){
 if(chipPop200.hidden)return
 const view=halfView200(chipPop200.half200),on=findChips200(view)
 if(!chipsWork200(view)){chipPop200.hidden=true;return}
 const html=chipShown182().filter(([c])=>c!=='Вне сборки'||view==='tree').map(([c,tip])=>'<button type="button" class="chip200" data-chip200="'+esc(c)+'" aria-pressed="'+(c==='Вне сборки'?!!out182:on.has(c))+'"'+(on.has('не:'+c)?' data-off200 aria-label="'+esc(c)+' · исключено"':'')+' title="'+esc(tip+(c==='Вне сборки'||view==='sp'||view==='sb'?'':on.has('не:'+c)?'\nИсключено · правый щелчок вернёт':'\nПравый щелчок — исключить'))+'">'+esc(c)+'</button>').join('')+'<button type="button" class="chipSet200" title="Настроить чипсы" aria-label="Настроить чипсы">⚙</button>'
 if(chipPop200.html200!==html){chipPop200.html200=html;chipPop200.innerHTML=html}
}
addEventListener('resize',()=>{if(!chipPop200.hidden)showChips200(chipPop200.half200)})
function setFind200(view,text){
 if(stripOf200(view)&&stripOf200(view)!==strip190.n)return inStrip200(stripOf200(view),()=>setFind200(view,text))
 if(view==='tree2')return inSide200(2,()=>setFind200('tree',text))
 if(findSource200[view]){
  const el=$(findSource200[view])
  if(el.value!==text){el.value=text;el.dispatchEvent(new Event('input',{bubbles:true}))}
 }else if(baseView200(view) in find200.text)find200.text[baseView200(view)]=text
 applyFind200(view)
}
function solidSearch200(view){
 const st=strips200[stripNo200(view)],solid=st?.dock?.solid200
 return st?.model&&st.volume200&&st.box&&!st.box.hidden&&solid?.groups?.length?solid:null
}
function applyFind200(view){
 if(stripOf200(view)&&stripOf200(view)!==strip190.n)return inStrip200(stripOf200(view),()=>applyFind200(view))
 if(solidSearch200(view))return syncFinds200()
 if(stripOf200(view)){stripAgain200();syncFinds200()}
 else if(view==='sp'||view==='sb'){find200.at[view]=-1;paintFind200(view);if(findText200(view)||findChips200(view).size)nextFind200(view,1)}
 else{
  // «Граф» goes to the object found.
  if(view==='graph'&&findText200(view).trim())nextFind200(view,0)
  syncFinds200()
 }
}
// off: the chip takes its kind out; the same button once more puts it back.
function pickChip200(view,c,off=false){
 if(stripOf200(view)&&stripOf200(view)!==strip190.n)return inStrip200(stripOf200(view),()=>pickChip200(view,c,off))
 if(view==='tree2')return inSide200(2,()=>pickChip200('tree',c,off))
 if(view==='tree'){
  if(c==='Вне сборки')return toggleOut182()
  if(out182)toggleOut182(false)
 }
 if(stripOf200(view)&&c==='ИЗВ'&&!off){showChips200('');return noticeGallery200(strips200[stripOf200(view)].box)}
 const set=new Set(findChips200(view))
 const key=off?'не:'+c:c
 set.delete(off?c:'не:'+c)
 set.has(key)?set.delete(key):set.add(key)
 if(view==='tree'){
  if(set.size)filters.chips182=set;else delete filters.chips182
  clearSelection();renderOwn200();return syncFinds200()
 }
 find200.chips[baseView200(view)]=set
 if(view==='dw'&&c==='ИЗВ')$('dwBody').papersAgain200?.()
 if(view==='dw')$('dwQuery').dispatchEvent(new Event('input',{bubbles:true}))
 applyFind200(view)
}
function clearFind200(view){
 if(stripOf200(view)&&stripOf200(view)!==strip190.n)return inStrip200(stripOf200(view),()=>clearFind200(view))
 if(view==='tree2')return inSide200(2,()=>clearFind200('tree'))
 find200.chips[baseView200(view)]?.clear()
 if(view==='tree'){if(out182)toggleOut182(false);$('clear').click()}
 else if(view==='dw')$('dwClear').click()
 else setFind200(view,'')
 syncFinds200()
}
function stripAgain200(){
 const s=strip190,p=s.pages[s.current]
 if(!s.box||s.box.hidden||!s.root)return
 stripBuild190(s.root)
 const at=p?s.pages.findIndex(x=>x.key===p.key&&x.page===p.page):-1
 if(s.pages.length){stripGo190(Math.max(0,at));if(at<0)stripTreeLater200(s.pages[0])}
 else s.box.querySelector('.count190').textContent=''
}
// «СП» and «СБ»: what is found stays lit, whatever row is chosen.
const findDock200=view=>[halves190.main,halves190.dock2].find(d=>!d.hidden&&d.view190===halfModes190[view])
function foundEls200(view){
 const q=findText200(view).trim().toLowerCase(),set=view==='sb'?new Set(chipsOn200(findChips200(view))):findChips200(view),dock=findDock200(view)
 if(!dock||!q&&!set.size)return []
 if(view==='sp'){
  const s=session150
  if(!s?.dock)return []
  const byRow=new Map()
  for(const [uid,rows] of s.links?.byUid||[])for(const row of rows){if(!byRow.has(row.id))byRow.set(row.id,[]);byRow.get(row.id).push(uid)}
  const byUid=new Map(data.map(r=>[r.uid,r]))
  return [...root150().querySelectorAll('.spRow150:not(.spMore150)')].filter(el=>{
   const row=s.draft.rows.find(x=>x.id===el.dataset.sprow150)
   if(!row)return false
   const parts=(byRow.get(row.id)||[]).map(uid=>byUid.get(uid)).filter(Boolean)
   const text=Object.values(row).filter(v=>typeof v==='string'||typeof v==='number').join(' ').toLowerCase()
   return (!q||text.includes(q)||parts.some(r=>findIn200(r,q)))&&(!set.size||parts.some(r=>chipMatch182(r,set)))
  })
 }
 const d=dock.sbDrawing180
 if(!d?.data)return []
 const ties=ties200(d)
 const sheets=sheetLeaves200().filter(x=>x.assembly===d.assembly&&x.page?.closest('.sb200'))
 return (sheets.length?sheets:[d]).flatMap(x=>[...x.box.querySelectorAll('.sbLead180')]).filter(b=>{
  const l=d.data.leaders[+b.dataset.sblead180],p=ties[+b.dataset.sblead180]
  if(!l||!p)return false
  const parts=data.filter(r=>p.uids.has(r.uid)&&r.parent===d.assembly.id)
  // A number means the position itself: «1» must not light 10, 11 and 21.
  return (!q||(/^\d{1,3}$/.test(q)?String(l.pos)===q:String(p.name||'').toLowerCase().includes(q)||parts.some(r=>findIn200(r,q))))&&(!set.size||parts.some(r=>chipMatch182(r,set)))
 })
}
function paintFind200(view){
 const dock=findDock200(view)
 if(!dock)return
 const list=foundEls200(view),old=dock.querySelectorAll('.found200')
 for(const el of old)el.classList.remove('found200','foundAt200')
 list.forEach((el,i)=>{el.classList.add('found200');el.classList.toggle('foundAt200',i===find200.at[view])})
 find200['n_'+view]=list.length
 syncFinds200()
}
function nextFind200(view,step){
 if(stripOf200(view)&&stripOf200(view)!==strip190.n)return inStrip200(stripOf200(view),()=>nextFind200(view,step))
 const solid=solidSearch200(view)
 if(solid){solid.nextHit(step);return syncFinds200()}
 if(view==='tree2')return inSide200(2,()=>nextFind200('tree',step))
 if(view==='graph'){
  const q=findText200(view).trim().toLowerCase(),list=q?data.filter(r=>!r.excluded&&ownText200(r).includes(q)):[],at=list.findIndex(r=>r.id===anchor)
  if(list.length&&(step||at<0))selectInTree180(list[at<0?0:(at+step+list.length)%list.length])
  return
 }
 if(stripOf200(view)){
  const n=strip190.pages.length
  if(n){const i=(strip190.current+step+n)%n;stripGo190(i);stripTree190(strip190.pages[i])}
  return
 }
 if(view!=='sp'&&view!=='sb'){
  // The tables: the next found row becomes the current one.
  if(view==='tree'){
   const list=shown.filter(x=>x.r.id>=0).map(x=>x.r),at=list.findIndex(r=>r.id===anchor)
   if(list.length)selectInTree180(list[at<0?(step>0?0:list.length-1):(at+step+list.length)%list.length])
  }
  return
 }
 const list=foundEls200(view)
 if(!list.length)return
 find200.at[view]=(find200.at[view]+step+list.length)%list.length
 paintFind200(view)
 list[find200.at[view]].scrollIntoView({block:'center',inline:'nearest'})
}
// The fields, the chips and the counts of both halves. Called after each redraw of a view.
function syncFinds200(){
 const h=halves190
 if(!h?.find||!snapshot)return
 if(side200!==1)return inSide200(1,syncFinds200)
 window.dispatchEvent(new Event('kinds200'))
 for(const el of h.find.querySelectorAll('[data-half190]')){
  const view=halfView200(el.dataset.half190),input=el.querySelector('input'),text=findText200(view),on=findChips200(view)
  if(input.value!==text)input.value=text
  const solid=solidSearch200(view)
  input.placeholder=input.title=solid?'Поиск в сборке · Enter — дальше':findHint200[view]
  const more=view==='tree2'?inSide200(2,()=>Object.keys(filters).length):view==='tree'?Object.keys(filters).length||out182:view==='dw'?!$('dwClear').hidden:on.size
  el.querySelector('.findClear200').disabled=!text&&!more
  const n=!text&&!more?null:solid?solid.found?.length??solid.visibleCount:stripOf200(view)?new Set(strips200[stripOf200(view)].pages.map(p=>p.key)).size:view==='sp'||view==='sb'?find200['n_'+view]||0:view==='tree'&&!out182?shown.length:view==='tree2'?inSide200(2,()=>shown.length):null
  const label=n==null?'':solid?solid.found&&solid.hit>=0?(solid.hit+1)+' / '+n:String(n):(view==='sp'||view==='sb')&&n&&find200.at[view]>=0?find200.at[view]+1+' / '+n:String(n)
  text130(el.querySelector('.findCount200'),label)
  el.querySelector('.findCount200').title=n==null?'':'Найдено: '+n
  // The chips that are on stay seen in the field: a press takes one off.
  const tags=[...on,...(view==='tree'&&out182?['Вне сборки']:[])].map(c=>{const not=chipNot200(c);return '<button type="button" data-tag200="'+esc(c)+'"'+(not?' data-off200':'')+' title="'+(not?'Исключено: '+esc(not)+' · щелчок вернёт':'Снять чипс «'+esc(c)+'»')+'">'+esc(not||c)+' ×</button>'}).join(''),row=el.querySelector('.chipTags200')
  if(row.html200!==tags){row.html200=tags;row.innerHTML=tags}
  // The views themselves, as in the list of the header; those without a tick there are left out. «СП» and the filter «СБ» have buttons of their own
  // beside the sheet number (spButton200).
  const now=homeView200(view),there=look.dock36?halfView200(el.dataset.half190==='main'?'other':'main'):'',views=el.querySelector('.viewChips200'),dirty=drawingDrafts.get(snapshot.project)?.dirty
  const html=Object.entries(halfNames190).filter(([k])=>homeView200(k)===k&&k!=='sp'&&(k===now||!viewOff200(k))).map(([k,name])=>'<button type="button" data-viewchip200="'+k+'" aria-pressed="'+(k===now)+'"'+(k===there&&k!=='strip'&&k!=='tree'?' class="there200"':'')+' title="'+esc(name+' · '+halfTips190[k]+(k===there&&k!==now?k==='strip'||k==='tree'?' · откроется второй, со своим поиском':' · уже открыт в другой половине':''))+'"><span>'+name+(k==='dw'&&dirty?' ●':'')+'</span><i>'+(viewShort200[k]||name)+(k==='dw'&&dirty?' ●':'')+'</i></button>').join('')
  if(views.html200!==html){views.html200=html;views.innerHTML=html}
 }
 spButton200()
 drawChipPop200()
 window.syncTools200?.()
}
// «СП» opens the sheet in this half, a second press closes it. «СБ» in the bar of «Просмотр» is a filter of that very half
// (sbFilter200, 79-two-strips200.js); in the bar of the sheet «СП» it opens «Просмотр» with the filter on.
const docTips200={sb:['Сборочный чертёж с номерами позиций этой сборки','Закрыть сборочный чертёж'],sp:['Лист СП этой сборки','Закрыть лист СП']}
const sbHalf200=b=>{const w=halves190.main.contains(b)?'main':'other';return homeView200(halfView200(w))==='strip'?w:''}
function docHalf200(view){const v=halfViews190();return v.main===view?'main':look.dock36&&v.other===view?'other':''}
function spButton200(){
 for(const b of document.querySelectorAll('[data-side200]')){
  // The arrow looks at the half where the sheet opens.
  const left=halves190.main.contains(b)===!look.swap190,view=b.dataset.side200,own=halfView200(halves190.main.contains(b)?'main':'other')===view,on=!own&&!!docHalf200(view),what=view==='sb'?'сборочный чертёж':'лист СП'
  b.classList.toggle('left200',!left);b.setAttribute('aria-pressed',String(on))
  b.disabled=own;b.title=own?'Сборочный чертёж уже в этом окне':on?'Закрыть '+what:'Открыть '+what+' '+(left?'справа':'слева')
 }
 for(const b of document.querySelectorAll('.openSp200[data-doc200]')){
  if(b.dataset.doc200==='sb'&&sbHalf200(b)){
   const on=halfView200(sbHalf200(b))==='sb'
   b.setAttribute('aria-pressed',String(on));b.title=strips200[on?2:stripNo200(halfView200(sbHalf200(b)))||1].volume200?(on?'Показывать модель каждой строки отдельно':'Показать всю сборку, выбранная строка подсвечена'):on?'Снова листать все чертежи':'Листать только сборочные чертежи'
   continue
  }
  const view=b.dataset.doc200,which=docHalf200(view),near=which&&!halfDock190(which)?.contains(b)
  b.setAttribute('aria-pressed',String(!!which))
  b.title=docTips200[view][which?1:0]+(near?' в соседней половине':'')
 }
 window.winDocs200?.()
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-doc200]')
 if(!b)return
 if(b.dataset.doc200==='sb'&&sbHalf200(b))return sbFilter200(sbHalf200(b))
 const view=b.dataset.doc200,which=docHalf200(view)
 if(!which){
  find200.two=twoStrips200()
  return chooseView190(halves190.main.contains(b)?'main':'other',view)
 }
 // «Просмотр» comes back in its place; when it is in the other half already, «Структура» does.
 chooseView190(which,halfViews190()[which==='main'?'other':'main']==='strip'&&!find200.two?'tree':'strip')
})
// ⚙: which chips stand in the row and in what order, and chips of the user's own (a name and the words to look for).
const chips200=document.createElement('div')
chips200.id='chips200';chips200.popover='auto'
document.body.append(chips200)
let chipEdit200=null
function drawChipSet200(){
 const all=chipAll200(),on=chipShown182().map(([c])=>c),list=[...on,...all.map(([c])=>c).filter(c=>!on.includes(c))],own=new Set((look.ownChips200||[]).map(x=>x.name))
 const tip=new Map(all)
 chips200.innerHTML='<b>Чипсы</b>'+list.map(c=>{const i=on.indexOf(c);return '<div class="row200"><label title="'+esc(tip.get(c)||'')+'"><input type="checkbox" data-show200="'+esc(c)+'"'+(i>=0?' checked':'')+'> '+esc(c)+'</label>'+
  (own.has(c)?'<button type="button" class="plain" data-edit200="'+esc(c)+'" title="Изменить" aria-label="Изменить чипс">✎</button><button type="button" class="plain" data-drop200="'+esc(c)+'" title="Удалить" aria-label="Удалить чипс">×</button>':'')+
  '<button type="button" class="plain" data-up200="'+esc(c)+'"'+(i>0?'':' disabled')+' title="Левее" aria-label="Левее">↑</button><button type="button" class="plain" data-down200="'+esc(c)+'"'+(i>=0&&i<on.length-1?'':' disabled')+' title="Правее" aria-label="Правее">↓</button></div>'}).join('')+
  '<form class="newChip200"><b>'+(chipEdit200?.old?'Изменить чипс':'Свой чипс')+'</b><input name="name" maxlength="24" placeholder="Название, например Винты" value="'+esc(chipEdit200?.name||'')+'" aria-label="Название чипса"><input name="text" maxlength="200" placeholder="Что искать: винт, болт" value="'+esc(chipEdit200?.text||'')+'" aria-label="Что искать" title="Слова через запятую: подойдёт строка с любым из них"><small class="bad"></small><span><button type="submit">'+(chipEdit200?.old?'Сохранить':'Добавить')+'</button><button type="button" data-reset200 title="Все готовые чипсы в обычном порядке. Свои чипсы останутся в списке без галочки">Как было</button></span></form>'
}
function openChips200(button,text){
 if(performance.now()-(chips200.closed||0)<250)return
 chipEdit200={name:'',text}
 drawChipSet200();chips200.showPopover()
 const at=button.getBoundingClientRect()
 chips200.style.left=Math.max(4,Math.min(at.right-chips200.offsetWidth,innerWidth-chips200.offsetWidth-4))+'px'
 chips200.style.top=Math.max(4,Math.min(at.bottom+3,innerHeight-chips200.offsetHeight-4))+'px'
}
function saveChips200(list){look.chips182=list;savePrefs();drawChipSet200();syncFinds200()}
chips200.addEventListener('toggle',e=>{if(e.newState==='closed')chips200.closed=performance.now()})
chips200.addEventListener('keydown',e=>e.stopPropagation())
chips200.addEventListener('change',e=>{
 const c=e.target.dataset.show200
 if(!c)return
 const on=chipShown182().map(([x])=>x)
 saveChips200(e.target.checked?[...on,c]:on.filter(x=>x!==c))
})
chips200.addEventListener('click',e=>{
 const b=e.target.closest('button'),on=chipShown182().map(([x])=>x)
 if(!b)return
 const move=(c,d)=>{const i=on.indexOf(c);[on[i],on[i+d]]=[on[i+d],on[i]];saveChips200(on)}
 if(b.dataset.up200!=null)move(b.dataset.up200,-1)
 else if(b.dataset.down200!=null)move(b.dataset.down200,1)
 else if(b.dataset.edit200!=null){const x=look.ownChips200.find(x=>x.name===b.dataset.edit200);chipEdit200={old:x.name,...x};drawChipSet200();chips200.querySelector('[name=name]').focus()}
 else if(b.dataset.drop200!=null){dropChip200(b.dataset.drop200);look.ownChips200=look.ownChips200.filter(x=>x.name!==b.dataset.drop200);saveChips200(on.filter(x=>x!==b.dataset.drop200))}
 else if('reset200' in b.dataset)saveChips200([...chipKinds182.map(([c])=>c)])
})
// A chip that is gone or has another meaning is switched off everywhere.
function dropChip200(c){
 for(const set of Object.values(find200.chips)){set.delete(c);set.delete('не:'+c)}
 for(const n of [1,2])inSide200(n,()=>{if([c,'не:'+c].filter(k=>filters.chips182?.delete(k)).length){if(!filters.chips182.size)delete filters.chips182;if(n===1||twoOn200())render()}})
}
chips200.addEventListener('submit',e=>{
 e.preventDefault()
 const f=e.target,name=f.elements.name.value.trim(),text=f.elements.text.value.trim(),old=chipEdit200?.old
 const say=t=>f.querySelector('small').textContent=t
 if(!name||!text)return say('Нужны название и слова для поиска')
 if(name!==old&&chipAll200().some(([c])=>c.toLowerCase()===name.toLowerCase()))return say('Такой чипс уже есть')
 const on=chipShown182().map(([x])=>x),own=(look.ownChips200||[]).slice(),i=own.findIndex(x=>x.name===old)
 if(old)dropChip200(old)
 if(i>=0)own[i]={name,text};else own.push({name,text})
 look.ownChips200=own;chipEdit200=null
 saveChips200(old&&on.includes(old)?on.map(x=>x===old?name:x):[...on,name])
})
// Ctrl+F: the field of the active half. «Просмотр» (F), the viewer and the pages without halves keep their own search.
document.addEventListener('keydown',e=>{
 if(!e.ctrlKey||e.altKey||e.shiftKey||e.metaKey||e.code!=='KeyF'||document.body.dataset.view190||document.querySelector('dialog[open]')||$('viewer45')||!halves190.find.offsetWidth)return
 const input=halves190.find.querySelector('[data-half190='+(look.dock36?halves190.active:'other')+'] input')
 if(!input||input.disabled||!input.offsetWidth)return
 e.preventDefault();e.stopImmediatePropagation();input.focus();input.select()
},true)

// No list of the words typed before over the fields of search: it covered the chips and the buttons.
document.addEventListener('focusin',e=>{if(e.target.matches?.('input[type=search]:not([autocomplete])'))e.target.autocomplete='off'},true)

// «Замечания» of «Чертежи»: the user's own text under the remarks of the program. It is the comment of the part
// (typeNote105, the same for everybody), nothing is written to the drawing.
function drawModel200(item){
 const list=data.filter(r=>r.docs?.includes(item.key)),file=item.previewModel?.file
 return list.find(r=>r.file===file)||list[0]||null
}
function drawNote200(item){
 const r=drawModel200(item)
 return r?'<input class="dwNote200" data-note200="'+esc(r.noteKey)+'" maxlength="8000" placeholder="Своё замечание…" aria-label="Своё замечание" title="Общее с «Комментарием» детали. В файл чертежа не пишется" value="'+esc(notes[r.uid]||'')+'">':''
}
const noteRow200=el=>data.find(r=>r.noteKey===el.dataset.note200)
$('dwBody').addEventListener('input',e=>{if(e.target.matches('.dwNote200')){const r=noteRow200(e.target);if(r)typeNote105(r,e.target.value)}})
$('dwBody').addEventListener('focusin',async e=>{
 if(!e.target.matches('.dwNote200'))return
 const s=noteSession,key=e.target.dataset.note200
 if(!s?.ready){e.target.blur();noteStatus('Загружаю общие комментарии…');return}
 if(s.items.get(key)?.conflict){
  e.target.blur()
  try{const v=await request('/notes',{project:s.project});if(noteSession===s)compareNotes(s,key,v.items[key]||{rev:'',text:''})}catch(error){noteStatus(error.message)}
 }
})
$('dwBody').addEventListener('keydown',e=>{if(e.target.matches('.dwNote200')){e.stopPropagation();if(e.key==='Enter'||e.key==='Escape')e.target.blur()}})
function paintDrawNotes200(){
 for(const el of $('dwBody').querySelectorAll('.dwNote200')){
  if(el===document.activeElement)continue
  const r=noteRow200(el),text=r&&notes[r.uid]||''
  if(el.value!==text)el.value=text
 }
}
new MutationObserver(()=>{paintDrawNotes200();syncFinds200()}).observe($('rows'),{childList:true})
syncFinds200()