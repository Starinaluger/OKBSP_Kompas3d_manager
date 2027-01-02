// «Замечания»: one red button in the head of the window for all the checks of the project (user's decision 2026-12-21).
// Structure data (names, index, duplicates, link of a drawing: the red marks of the rows, 23-links.js), the drawings
// read in this session (08-drawings-base.js, 09-checks.js) and «СП ↔ СБ» of every specification (POST /sbCheck190 by keys,
// 18-spec-check.py; it reads files through КОМПАС, so it runs only on a click and the answers are kept until a new snapshot).
const specChecks181=new Map()
let specStamp181=''
function structureRemarks181(){
 const out=[],drawn=drawings88()
 for(const r of data){
  if(r.parent==null||unchecked113(r))continue
  const issue=compareNames(r),note=notes88.get(r.id),lost=lostDocs88(r,drawn).length
  const text=[...(issue?issue.tip.split('\n⚠ '):[]),note,...tornBad200(r),lost?'Виды чертежа построены не из этой модели':''].filter(Boolean)
  if(text.length)out.push({r,text,kind:issue?0:note?1:2})
 }
 return out
}
// items77 strips the draft and model before caching. Use the original rows only
// while this exact project snapshot is alive; no second pass matching every model.
const remarkRows181=new WeakMap()
let countTimer181
function scheduleCount181(){
 if(!countTimer181)countTimer181=setTimeout(()=>{countTimer181=null;count181();dotsPaint200()},220)
}
function drawingRemarks181(){
 const out=[],seen=new Set()
 for(const item of remarkRows181.get(snapshot)||[]){
  if(item.pending||item.old200)continue
  seen.add(item.key)
  const text=[],fields=[],add=(k,t)=>{text.push(t);fields.push(k)}
  if(item.error)add('',item.error)
  else if(item.draft){
   for(const k of Object.keys(drawFields)){
    const flag=drawFlag(item,k)
    if(flag)add(k,drawFields[k]+' · '+flag)
   }
   const rough=roughTip200(item)
   if(rough)add('ra','Шероховатость · '+rough)
   const n=looseDims200(item).length
   if(n)add('dims','Отвязаны размеры · '+n)
  }
  if(text.length)out.push({item,text,fields})
 }
 if(dimsOn200()&&dims200.project===snapshot.project&&dims200.stamp===snapshot.stamp){
  for(const [key,got] of new Map([...dims200.known,...[...dims200.got].filter(x=>x[1]?.free)])){
   if(seen.has(key)||!snapshot.files[key])continue
   const n=dimFree200(key,got).length
   if(n)out.push({item:{key},fields:['dims'],text:['Отвязаны размеры · '+n]})
  }
 }
 return out
}
function specList181(){
 const stamp=snapshot.project+'|'+snapshot.stamp
 if(specStamp181!==stamp){specChecks181.clear();specStamp181=stamp}
 const out=new Map()
 for(const r of data)for(const key of r.spw||[])if(snapshot.files[key]&&!out.has(key))out.set(key,r)
 return out
}
// «СП ↔ СБ» by keys (18-sb-check.py): errors and risks count, «не проверено» and information are shown but not counted.
const specLevels181={error:'Ошибка',warn:'Проверить',unchecked:'Не проверено',info:'Справка'}
// An issue switched off for its object (44-rules190.js, sbOff190) is shown grey and not counted.
const specCount181=(x,owner)=>x?.issues?x.issues.filter(i=>(i.level==='error'||i.level==='warn')&&!sbOff190(owner,i)).length:0
function remarksHere200(){
 return snapshot.project&&!homeVisible56&&!blankTab&&!free111&&!$('workspace').hidden
}
function count181(){
 const b=$('remarks181'),here=remarksHere200()
 centerBadge200()
 $('notices200').hidden=$('designationsButton121').hidden=$('classButton200').hidden=!here
 if(!here||b.dataset.project!==snapshot.project){
  b.hidden=true;b.classList.remove('hasRemarks181');b.textContent='Замечания'
  b.title='';b.dataset.project=here?snapshot.project:''
  if(!remarksWin200.hidden)closeRemarks200()
  if(!here)return
 }
 if(drawingsOpen&&!data.some(r=>r.parent==null))return
 let n=structureRemarks181().length+drawingRemarks181().length
 const specs=specList181()
 for(const [key,x] of specChecks181)n+=specCount181(x,specs.get(key))
 b.hidden=false
 // The names of the layers switch checks off (loadLayers71): until they are read the number is not the true one.
 const ready=!local||snapshot.settled200
 b.title=(data[0]?.name||'Проект')+' · '+(ready?'Все замечания проекта':'Проверяю проект. Число появится, когда всё прочитано')
 b.textContent=!ready?'Замечания · …':n?'Замечания · '+n:'Замечаний нет'
 b.classList.toggle('hasRemarks181',ready&&n>0)
 // The open window follows the edits made beside it.
 if(!remarksWin200.hidden)showRemarks181(true)
}
// The window of the remarks stands over the page and blocks nothing (the user's request 2026-12-23): it is dragged by its head,
// folded to it, resized by its corner; only × (or Esc inside it) closes it. Its place is look.remarksWin200.
const remarksWin200=document.createElement('section')
remarksWin200.id='remarksWin200';remarksWin200.hidden=true;remarksWin200.setAttribute('role','dialog');remarksWin200.setAttribute('aria-label','Замечания')
remarksWin200.innerHTML='<header title="Перетащите за заголовок · двойной щелчок — свернуть"><b>Замечания</b><span class="grow"></span><button type="button" data-win200="fold"></button><button type="button" data-win200="close" title="Закрыть" aria-label="Закрыть">×</button></header><div class="remarksBody200"></div>'
document.body.append(remarksWin200)
const remarksRead200=new Set()
function placeRemarks200(){
 const at=look.remarksWin200||{},el=remarksWin200,fold=!!at.fold,w=Math.max(320,Math.min(at.w||560,innerWidth-12)),h=Math.max(160,Math.min(at.h||Math.round(innerHeight*.6),innerHeight-12))
 el.classList.toggle('fold200',fold)
 el.style.width=(fold?Math.min(w,320):w)+'px';el.style.height=fold?'':h+'px'
 // The head always stays within reach, whatever the window of the program has become.
 el.style.left=Math.max(4,Math.min(at.x??innerWidth-w-14,innerWidth-el.offsetWidth-4))+'px'
 el.style.top=Math.max(4,Math.min(at.y??110,innerHeight-(fold?44:h)-4))+'px'
 const b=el.querySelector('[data-win200=fold]')
 b.textContent=fold?'▢':'—';b.title=fold?'Развернуть':'Свернуть до заголовка';b.setAttribute('aria-label',b.title);b.setAttribute('aria-expanded',String(!fold))
}
function foldRemarks200(on){(look.remarksWin200??={}).fold=on;savePrefs();placeRemarks200();if(!on)showRemarks181()}
function closeRemarks200(){remarksWin200.hidden=true;$('remarks181').setAttribute('aria-pressed','false')}
{
 const el=remarksWin200,head=el.querySelector('header')
 head.addEventListener('pointerdown',e=>{
  if(e.button||e.target.closest('button'))return
  e.preventDefault()
  const r=el.getBoundingClientRect(),x=e.clientX,y=e.clientY
  let moved=false
  head.setPointerCapture(e.pointerId)
  head.onpointermove=v=>{
   if(!moved&&Math.hypot(v.clientX-x,v.clientY-y)<4)return
   moved=true;Object.assign(look.remarksWin200??={},{x:Math.round(r.left+v.clientX-x),y:Math.round(r.top+v.clientY-y)});placeRemarks200()
  }
  head.onlostpointercapture=()=>{
   head.onpointermove=head.onlostpointercapture=null
   if(!moved)return
   const now=el.getBoundingClientRect();Object.assign(look.remarksWin200,{x:Math.round(now.left),y:Math.round(now.top)});savePrefs()
  }
 })
 head.addEventListener('dblclick',e=>{if(!e.target.closest('button'))foldRemarks200(!look.remarksWin200?.fold)})
 el.addEventListener('click',e=>{
  const k=e.target.closest('[data-win200]')?.dataset.win200
  if(k==='close')closeRemarks200();else if(k==='fold')foldRemarks200(!look.remarksWin200?.fold)
 })
 // The corner of the browser (resize:both) changes the size, the release keeps it.
 el.addEventListener('pointerup',()=>{
  if(look.remarksWin200?.fold)return
  const w=el.offsetWidth,h=el.offsetHeight,at=look.remarksWin200||{},was=el.size200
  if(was&&(was[0]!==w||was[1]!==h)){look.remarksWin200={...at,w,h};savePrefs()}
  el.size200=[w,h]
 })
 el.addEventListener('pointerdown',()=>{el.size200=[el.offsetWidth,el.offsetHeight]},true)
 el.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();closeRemarks200();$('remarks181').focus()}})
 addEventListener('resize',()=>{if(!el.hidden)placeRemarks200()})
}
function showRemarks181(again){
 if(!remarksHere200())return
 if(again===true&&look.remarksWin200?.fold)return
 const rows=structureRemarks181(),draws=drawingRemarks181(),specs=specList181()
 const name=r=>esc([shortIndex(r),r.name].filter(Boolean).join(' · ')||r.filename||'—')
 const block=(title,count,html,tip)=>'<section class="remarks181"><h4>'+title+'<small class="'+(count?'bad':'muted')+'">'+(count==null?tip:count?count:'нет')+'</small></h4>'+html+'</section>'
 const kinds=['Имена и обозначения','Индексы и повторы','Связи с чертежами'],names=data.filter(compareNames).length
 // «Расхождения» of the toolbar: the table keeps only the rows with them.
 const only=filters.nameCheck||names||!nameTypes.size?' <button type="button" id="namesOnly200">'+(filters.nameCheck?'Показать все строки':nameTypes.size?'Показать в таблице · '+names:'Проверка имён выключена · настроить')+'</button>':''
 const part1=kinds.map((title,k)=>{const n=rows.filter(x=>x.kind===k).length;return !n&&!(k===0&&only)?'':'<h5 class="kind200">'+title+' · '+n+(k?'':only)+'</h5>'+rows.map((x,i)=>x.kind===k?remarkRow(x,i):'').join('')}).join('')
 function remarkRow({r,text},i){return '<div class="remark181"><button type="button" class="plain grow name181" data-remark181="'+i+'" title="Показать строку в «Структуре»">'+name(r)+'<small>'+esc(text.join(' · '))+'</small></button><button type="button" data-fix181="'+i+'">Исправить…</button></div>'}
 const source=snapshot
 const part2=draws.length?draws.map(({item,text,fields},i)=>{
  const link=(label,k)=>'<button type="button" class="plain" data-draw181="'+i+'" data-issue181="'+k+'">'+esc(label)+'</button>'
  return '<div class="remark181 drawingRemark2"><div class="grow">'+link(baseName77(snapshot.files[item.key]||item.file||''),'')+'<small>'+text.map((t,j)=>link(t,fields[j])).join(' · ')+'</small></div></div>'
 }).join(''):
  '<p class="muted">'+(drawingViews77.get(snapshot.project)?'':'Чертежи ещё не прочитаны. Откройте «Документацию» и нажмите «Прочитать», затем вернитесь сюда.')+'</p>'
 const part3=[...specs].map(([key,owner])=>{
  const x=specChecks181.get(key),n=specCount181(x,owner)
  const state=remarksRead200.has(key)?'<span class="muted">читаю…</span>':!x?'<span class="muted">не проверена</span>':x.error?'<span class="bad">'+esc(x.error)+'</span>':n?'<span class="bad">замечаний '+n+'</span>':'<span class="good181">без замечаний</span>'
  const list=x?.issues?.map((i,n)=>sbOff190(owner,i)?'<div class="sub181 lv181-info off190" title="Проверка выключена у объекта: «Отдельные проверки» в карточке">'+esc('Выключено · '+i.text)+'</div>':'<button type="button" class="plain sub181 lv181-'+i.level+'" data-place181="'+esc(key)+'" data-at181="'+n+'" title="Показать это место на листе СП и на чертеже">'+esc(specLevels181[i.level]+' · '+i.text)+'</button>').join('')||''
  return '<div class="remark181"><span class="grow">'+esc(baseName77(snapshot.files[key]))+' · '+name(owner)+' · '+state+list+ownList200(x?.own)+'</span><button type="button" data-spec181="'+esc(key)+'"'+(remarksRead200.size?' disabled':'')+'>'+(x?'Ещё раз':'Проверить')+'</button></div>'
 }).join('')
 const specTotal=[...specChecks181].reduce((a,[key,x])=>a+specCount181(x,specs.get(key)),0)
 const torn=tornCount200()
 const html=
  block('Данные структуры'+(local&&torn?' <button type="button" id="tieAllGo200" title="Имена, обозначения и графы чертежей, которые вписаны вручную, снова станут браться из моделей">Вернуть связи с моделью · '+torn+'</button>':''),rows.length,part1||'<p class="muted">Расхождений имён, индексов и связей нет.</p>')+
  block('Чертежи',drawingViews77.get(snapshot.project)?draws.length:null,part2,'не прочитаны')+
  block('СП ↔ СБ'+(specs.size?' <button type="button" id="specAll181"'+(remarksRead200.size?' disabled':'')+' title="Прочитать все спецификации и сборочные чертежи через КОМПАС">Проверить все</button>':''),specChecks181.size?specTotal:null,part3||'<p class="muted">В проекте нет спецификаций.</p>','через КОМПАС, по кнопке')+'<div class="actions74">'+offButton200()+'</div>'
 const box=remarksWin200.querySelector('.remarksBody200')
 if(box.html200!==html){const top=box.scrollTop;box.html200=html;box.innerHTML=html;box.scrollTop=top}
 if(again!==true){
  if(look.remarksWin200?.fold)look.remarksWin200.fold=false
  remarksWin200.hidden=false;$('remarks181').setAttribute('aria-pressed','true');placeRemarks200()
 }
 box.onclick=async e=>{
  const hit=e.target.closest('[data-draw181]')
  if(hit){
   if(source!==snapshot)return showRemarks181(true)
   return drawingRemark2(draws[+hit.dataset.draw181].item.key,hit.dataset.issue181)
  }
  const go=e.target.closest('[data-remark181],[data-fix181]'),spec=e.target.closest('[data-spec181]')
  if(go){
   const r=rows[+(go.dataset.remark181??go.dataset.fix181)].r
   reveal70(r)
   if(go.dataset.fix181!=null)problems88(r)
   return
  }
  const place=e.target.closest('[data-place181]')
  if(place)return goRemark200(place.dataset.place181,+place.dataset.at181)
  if(spec)return runSpec181([spec.dataset.spec181])
  if(e.target.id==='namesOnly200'){
   if(look.dock36&&!/^tree/.test(halfView200('main')+' '+halfView200('other'))&&halfView200('other')!=='tree')chooseView190('other','tree')
   $('nameCheck').click();return showRemarks181(true)
  }
  if(e.target.id==='tieAllGo200')return tieAll200()
  if(e.target.id==='specAll181')return runSpec181([...specs.keys()])
 }
}
async function runSpec181(keys){
 // The answer of a check belongs to the reading it was asked for: another project may be opened meanwhile.
 const from=snapshot
 for(const key of keys){
  if(snapshot!==from)break
  remarksRead200.add(key);count181();zonesPaint200()
  let answer
  try{answer=await request('/sbCheck190',{spw:key})}
  catch(error){answer={error:error.message}}
  remarksRead200.delete(key)
  if(snapshot===from){specChecks181.set(key,answer);sayFresh200(zonesPaint200)}
 }
 count181()
}
$('remarks181').onclick=()=>remarksWin200.hidden||look.remarksWin200?.fold?showRemarks181():closeRemarks200()
// The number follows every redraw of the table: «Расхождения» is rewritten by render() (04-render.js).
new MutationObserver(()=>count181()).observe($('nameCheck'),{childList:true,characterData:true,subtree:true})

// The same drawing may belong to several rows. Keep the exact file from the remark.
let remarkJump2=0
function drawingRemark2(key,field){
 const project=snapshot,token=++remarkJump2,r=data.find(x=>x.docs?.includes(key))
 if(!snapshot.files[key])return noteStatus('Чертёж недоступен. Обновите проект.')
 if(!r||!halves190||document.body.dataset.view190)return drawingWindow200(key)
 const here=()=>dimKey200(strip190.pages[strip190.current])===key
 if(strip190.field200)fieldClose200(strip190)
 if(strip190.model||strip190.volume200)lookChip200('cdw')
 if(!here()||!look.dock36||!Object.values(halfViews190()).includes('strip'))showDoc200({...r,docs:[key]},'docs')
 if(!field||!here())return
 if(field==='dims'){
  const got=dimsGot200(key)
  if(got?.free?.length&&dimFits200(strip190.pages[strip190.current],got))return dimsNext200()
  dims200.wish={keys:[key],till:Date.now()+20000}
  if(got?.oldPdf&&strip190.pages[strip190.current].pdf)lookChip200('cdw')
  dimsRest200()
  return
 }
 const page=strip190.pages[strip190.current]
 if(page.page)stripGo190(strip190.current-page.page)
 const s=strip190
 function point(n){
  if(token!==remarkJump2||snapshot!==project||strip190!==s||!here())return
  const zone=s.scroll.querySelector('.current190 .zones200 [data-zone200="'+CSS.escape(field)+'"]')
  if(!zone||!zone.getClientRects().length){
   if(n)return setTimeout(()=>point(n-1),100)
   return noteStatus('Чертёж открыт. Область замечания пока недоступна.')
  }
  zone.scrollIntoView({block:'nearest',inline:'nearest'})
  zone.animate([{outline:'3px solid var(--state-bad-ink)',backgroundColor:'rgba(240,100,70,.22)'},{outline:'2px solid transparent',backgroundColor:'transparent'}],{duration:2200})
 }
 point(45)
}
