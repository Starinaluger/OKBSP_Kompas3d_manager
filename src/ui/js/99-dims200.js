// «Проверка размеров» («Вид» in «Просмотр», the user's request of 2026-12-26): the sizes of a drawing with an end that holds on to nothing are marked on
// its sheet, a dot at each loose end. The sheet comes first, the marks later: КОМПАС reads the sizes (POST /dims200, 18-dims.py), once for each version of the file.
// On until it is switched off (look.dimCheck200 is false; the user's request of 2026-12-28). A size left free on purpose: right button → «Не проверять», the same list as the other remarks (67-skips200.js).
paths.ok200='M5 12.5l4.5 4.5L19 7.5'
const dims200={project:'',got:new Map(),known:new Map(),busy:'',turn:new Map(),file:new Map(),wait:false}
// auto: the drawings rebuilt by the program (the user's request of 2026-12-28), their loose sizes are marked with the check switched off too.
dims200.auto=new Set()
const dimCheckOn200=()=>look.dimCheck200!==false
const dimsOn200=key=>local&&(dimCheckOn200()||dims200.auto.has(key))
const dimKey200=p=>!p||p.spec||specPage200(p)?'':p.pdf?drawingOf200(p):/\.cdw$/i.test(snapshot.files[p.key]||'')?p.key:''
function looseDims200(r){
 if(!dimsOn200(r.key)||r.error||r.old200)return []
 const live=[dimsGot200(r.key),dims200.known.get(r.key)].find(x=>x?.version&&x.version===r.version)
 return dimFree200(r.key,live||(r.pending?null:r.dimensions200))
}
// The violet dot of a row of «Структура» (marks88 in 23-links.js): its drawings with loose sizes, [[key, sizes]].
function dimRow200(r,drawn){
 if(!r.docs?.length||unchecked113(r))return []
 return r.docs.filter(key=>dimsOn200(key)).map(key=>{
  const got=dimsGot200(key),item=drawn?.get(key)
  return [key,dimFree200(key,got?.free?got:dims200.known.get(key)||(item?.pending||dims200.turn.has(key)?null:item?.dimensions200))]
 }).filter(x=>x[1].length)
}
function dimRowTip200(list){
 return list.length?'Отвязаны размеры · '+list.reduce((n,x)=>n+x[1].length,0)+'\n'+list.map(([key,free])=>(list.length>1?baseName77(snapshot.files[key])+'\n':'')+free.slice(0,6).map(dimText200).join('\n')+(free.length>6?'\nи ещё '+(free.length-6):'')).join('\n')+'\nЩелчок — показать на чертеже':''
}
// The drawings read in the earlier sessions: asked once for a reading of the project, КОМПАС is not needed.
async function dimsKnown200(){
 if(!local||!dimCheckOn200()&&!dims200.auto.size||!snapshot.project||!snapshot.settled200)return
 dimsGot200('')
 const at=snapshot.project+'|'+snapshot.stamp
 if(dims200.asked===at)return
 dims200.asked=at
 try{
  const res=await request('/dims200',{known:true,quiet:true})
  if(at!==snapshot.project+'|'+snapshot.stamp)return
  dimsGot200('');dims200.known=new Map(Object.entries(res.known||{}))
  scheduleCount181()
  if(drawShown200())$('dwBody').dimsChanged200?.()
 }catch{}
}
// A click on the dot: the drawing in the other half, the first loose size is chosen as soon as the marks are there.
function dimsShow200(r){
 const list=dimRow200(r,drawings88())
 if(!list.length)return
 dims200.wish={keys:list.map(x=>x[0]),till:Date.now()+20000}
 showDoc200({...r,docs:dims200.wish.keys},'docs')
}
function dimsGot200(key){
 if(dims200.project!==snapshot.project)dims200.auto.clear()
 if(dims200.project!==snapshot.project||dims200.stamp!==snapshot.stamp){
  dims200.project=snapshot.project;dims200.stamp=snapshot.stamp;dims200.got=new Map();dims200.known=new Map();dims200.turn=new Map();dims200.file=new Map()
 }
 return dims200.got.get(key)
}
// These drawings are saved anew (the user's report of 2026-12-28: the mark of a size put right stayed on the new sheet). Their marks go at once,
// the sizes are read again. turn: an answer that was asked before the saving is thrown away.
function dimsForget200(keys){
 dimsGot200('')
 let any=false
 for(const key of keys){dims200.turn.set(key,(dims200.turn.get(key)||0)+1);any=true;dims200.got.delete(key);dims200.known.delete(key)}
 if(!any||!keys.some(key=>dimsOn200(key)))return
 scheduleCount181()
 if(drawShown200())for(const key of keys)$('dwBody').dimsChanged200?.(key)
 // КОМПАС is not asked while the user works in it: the reading waits for the return to this window.
 const now=document.hasFocus()
 dims200.wait=!now
 for(const x of Object.values(strips200))if(x.box&&!x.box.hidden)inStrip200(x.n,()=>{dimsPaint200();if(now)dimsRest200()})
}
// v: the version of the file as sheetNews200 (99-renew200.js) sees it, also after a writing of the program itself.
function dimsFile200(key,v){
 dimsGot200('')
 if(dims200.file.get(key)===v)return
 dims200.file.set(key,v)
 if(dims200.got.get(key)?.version!==v)dimsForget200([key])
}
addEventListener('focus',()=>{
 if(!dims200.wait)return
 dims200.wait=false
 for(const x of Object.values(strips200))if(x.box&&!x.box.hidden)inStrip200(x.n,dimsRest200)
})
const dimFree200=(key,got)=>(got?.free||[]).filter(x=>!skipOn200(key,x.sign))
const dimText200=x=>'Размер '+String(x.value).replace('.',',')+' · '+x.view
const dimHalf200=x=>x.ends?.length===1
// A size left past the edge of the sheet (the user's report of 2026-12-28: «Отвязаны · 2», one is seen) gets an arrow at the edge it stands behind.
const dimOut200=(x,size)=>!!size&&[0,1].some(k=>x.line.every(q=>q[k]<0)||x.line.every(q=>q[k]>size[k]))
function dimEdge200(x,[w,h]){
 const mid=k=>(Math.min(...x.line.map(q=>q[k]))+Math.max(...x.line.map(q=>q[k])))/2,cx=mid(0),cy=mid(1)
 const to=[Math.max(4,Math.min(w-4,cx)),Math.max(4,Math.min(h-4,cy))],turn=Math.atan2(cy-to[1],cx-to[0]),at=(r,a)=>[to[0]+r*Math.cos(turn+a),to[1]+r*Math.sin(turn+a)].map(v=>+v.toFixed(2)).join(' ')
 return 'M'+at(-17,0)+'L'+to.join(' ')+'M'+at(-7,.6)+'L'+to.join(' ')+'L'+at(-7,-.6)
}
// The marks belong to the drawing as it is saved. An older PDF may have its views elsewhere.
const dimFits200=(p,got)=>!(got.oldPdf&&p.pdf&&!look.stripCdw200)
function dimsPage200(el){
 el.querySelector('.dims200')?.remove()
 const p=strip190.pages[+el.dataset.page190],key=p&&dimKey200(p)
 if(key&&dimsOn200(key))dimOverlay200(el,p,key,dimsGot200(key))
}
function dimOverlay200(el,p,key,got,field=false){
 const size=got?.sheets?.[p.page]
 if(!size||(field?got.oldPdf&&p.pdf:!dimFits200(p,got)))return
 const list=dimFree200(key,got).filter(x=>x.page===p.page)
 if(!list.length)return
 const [w,h]=size,box=document.createElement('div')
 box.className='dims200';box.style.setProperty('--ratio200',w/h)
 box.innerHTML='<svg viewBox="0 0 '+w+' '+h+'">'+list.map(x=>{
  const out=dimOut200(x,size),d=out?dimEdge200(x,size):x.line.map((q,i)=>(i?'L':'M')+q.join(' ')).join('')
  return '<g data-dim200="'+esc(x.sign)+'"'+(strip190.dimAt200===x.sign?' class="now200"':'')+'><title>'+esc(dimText200(x)+(out?'\nСтоит за краем листа, в сторону стрелки':'')+(dimHalf200(x)?'\nПривязан только одним концом: конец с точкой после изменения модели останется на месте':'\nНи к чему не привязан: после изменения модели останется на месте')+(x.own?'\nЧисло вписано вручную':'')+'\nПравая кнопка — не проверять')+'</title>'+(out?'<path class="halo" d="'+d+'"/>':'')+'<path class="line'+(out?' out':'')+'" d="'+d+'"/>'+(out?[]:x.ends||[]).map(k=>'<path class="end" d="M'+x.line[k?x.line.length-1:0].join(' ')+'h0"/>').join('')+'<path class="hit" d="'+d+'"/></g>'
 }).join('')+'</svg>'
 el.append(box)
}
function dimsPaint200(){
 for(const el of strip190.scroll?.querySelectorAll('[data-page190]')||[])if(el.painted190)dimsPage200(el)
 if(strip190.field200)fieldDims200(strip190.field200)
 dimsNote200()
}
// One place in the line under the sheet: what is found, and the way to the next one.
function dimsNote200(){
 const s=strip190,b=s.box?.querySelector('.dimNote200'),go=s.box?.querySelector('.dimShow200'),chip=s.box?.querySelector('[data-look200=dims]')
 if(!b)return
 go.hidden=true
 const p=s.pages[s.current],key=dimKey200(p),got=key&&dimsGot200(key),on=dimsOn200(key)
 chip.setAttribute('aria-pressed',String(on));chip.disabled=!local
 chip.title='Подсветить на чертеже размеры, у которых ни к чему не привязан хотя бы один конец. Нужен запущенный КОМПАС, первый раз чертёж читается несколько секунд'
 // A sheet of a part that has a drawing, yet not found for this PDF, says so: silence would look like «all is well».
 const lost=on&&!key&&!!p?.pdf&&!p.spec&&!specPage200(p)&&!!p.r?.docs?.length
 b.hidden=!on||!key&&!lost||!!s.model
 if(b.hidden)return
 if(lost){b.className='dimNote200';b.disabled=true;b.innerHTML='<span>Размеры: чертёж не найден</span>';b.title='У этого PDF другое имя, чем у чертежей объекта: '+p.r.docs.map(k=>baseName77(snapshot.files[k]||'')).join(', ')+'\nНазовите PDF как чертёж или выпустите его заново';return}
 const list=dimFree200(key,got),skipped=(got?.free?.length||0)-list.length,fits=!got?.free||dimFits200(p,got),half=list.filter(dimHalf200).length,out=list.filter(x=>dimOut200(x,got.sheets?.[x.page])).length
 b.className='dimNote200 '+(got?.free&&!got.missed?list.length?'free200':'ok200':'')
 b.disabled=!list.length;go.hidden=!list.length
 b.innerHTML=!got?'<span>Размеры…</span>':got.error?'<span>Размеры не проверены</span>':list.length?'<i aria-hidden="true"></i><span>Отвязаны · '+list.length+(out?' · за листом '+out:'')+(fits?'':' · показать на CDW')+'</span>':got.missed?'<span>Размеры прочитаны не все</span>':icon('ok200')+'<span>'+(got.total?'Размеры привязаны':'Размеров нет')+'</span>'
 b.title=!got?'Читаю размеры чертежа':got.error?'Размеры не проверены: '+got.error:
  ['Размеров на чертеже · '+got.total,list.length-half?'Ни к чему не привязаны · '+(list.length-half):'',half?'Привязаны только одним концом · '+half:'',out?'Стоят за краем листа · '+out+'. На листе вместо них стрелка':'',list.length?'Точка на размере — свободный конец':'',skipped?'Отключены вручную · '+skipped+'. Вернуть: «Замечания» → «Отключённые проверки»':'',got.missed?'Не прочитаны · '+got.missed:'',
   !fits?'PDF старше чертежа, размеры на нём могут стоять иначе. Щелчок — перейти на «CDW»':list.length?'Щелчок — следующий размер':''].filter(Boolean).join('\n')
}
// Asked for the sheet where the strip rests. What the program has read before comes at once and without КОМПАС.
function dimsRest200(){
 const s=strip190
 clearTimeout(s.dims200);dimsNote200()
 if(s.field200){fieldDims200(s.field200);return}
 if(!s.box||s.box.hidden)return
 const p=s.pages[s.current],key=dimKey200(p),project=snapshot.project
 if(!key||!dimsOn200(key))return
 const stamp=snapshot.stamp
 const here=()=>dimsOn200(key)&&!s.field200&&snapshot.stamp===stamp&&snapshot.project===project&&s.pages[s.current]===p&&!s.box.hidden
 const ask=async ready=>{
  if(!here())return
  if(document.body.classList.contains('busy')||dims200.busy)return void(s.dims200=setTimeout(()=>ask(ready),400))
  dims200.busy=key
  const turn=dims200.turn.get(key)
  let got
  try{got=await request('/dims200',{key,pdf:p.pdf?p.key:'',ready,quiet:true})}catch(e){got={error:e.message}}
  finally{dims200.busy=''}
  if(snapshot.project!==project||snapshot.stamp!==stamp)return
  if(dims200.turn.get(key)!==turn)return void(here()&&(s.dims200=setTimeout(()=>ask(true),200)))
  if(got.state==='ask'){dimsGot200(key);dims200.got.delete(key);inStrip200(s.n,dimsPaint200);s.dims200=setTimeout(()=>ask(false),700);return}
  dimsGot200(key);dims200.got.set(key,got);scheduleCount181()
  if(drawShown200())$('dwBody').dimsChanged200?.(key)
  for(const x of Object.values(strips200))if(x.box&&!x.box.hidden)inStrip200(x.n,dimsPaint200)
  const wish=dims200.wish
  if(wish?.keys.includes(key)){dims200.wish=null;if(wish.till>Date.now()&&dimFits200(p,got))inStrip200(s.n,()=>{s.dimAt200='';dimsNext200()})}
 }
 s.dims200=setTimeout(()=>ask(true),200)
}
// The answer of «Обновить» about the sizes: the marks come up by themselves. Returns the words for the line of the state.
const dimsSkips200=keys=>Object.fromEntries(keys.map(key=>[key,(look.skips200?.[key]||[]).filter(x=>x.k==='dim').map(x=>x.s)]))
function dimsRenewed200(items){
 dimsGot200('')
 let loose=0,files=0
 for(const x of items){
  if(!x.dims||!x.version)continue
  const n=dimFree200(x.key,x.dims).length
  if(!n){dims200.auto.delete(x.key);if(dimCheckOn200())dims200.known.set(x.key,{...x.dims,version:x.version});continue}
  loose+=n;files++;dims200.auto.add(x.key);dims200.known.set(x.key,{...x.dims,version:x.version})
 }
 scheduleCount181()
 if(drawShown200())for(const x of items)$('dwBody').dimsChanged200?.(x.key)
 for(const s of Object.values(strips200))if(s.box&&!s.box.hidden)inStrip200(s.n,()=>{dimsPaint200();dimsRest200()})
 return loose?' · отвязаны размеры · '+loose+(files>1?' в '+files+' чертежах':''):''
}
function dimsSwitch200(){
 // Pressed on a sheet marked by itself: the marks go away.
 const was=dimsOn200(dimKey200(strip190.pages[strip190.current]))
 dims200.auto.clear()
 if(was)look.dimCheck200=false;else delete look.dimCheck200
 if(!was)for(const [key,got] of dims200.got)if(got?.error||got?.missed)dims200.got.delete(key)
 savePrefs();strip190.dimAt200='';scheduleCount181()
 if(drawShown200())$('dwBody').dimsChanged200?.()
 for(const x of Object.values(strips200))if(x.box)inStrip200(x.n,()=>{dimsPaint200();dimsRest200()})
}
function dimsChoose200(sign){
 strip190.dimAt200=sign
 for(const g of strip190.scroll.querySelectorAll('[data-dim200]'))g.classList.toggle('now200',g.dataset.dim200===sign)
}
// The drawing opens in КОМПАС with its loose sizes lit (dims_show200, 18-dims.py); sign: this one is brought closer. The file is not changed.
function dimsInKompas200(key,sign=''){
 if(!key||!local)return
 if(watchOn200)return watchSay200()
 const skip=(dimsGot200(key)?.free||[]).map(x=>x.sign).filter(x=>skipOn200(key,x)),name=baseName77(snapshot.files[key]||'')
 return task('Открываю в КОМПАСе · '+name,async()=>{
  const res=await request('/dims200',{key,show:true,sign,skip})
  noteStatus(!res.lit?'Открыт '+name+' · отвязанных размеров нет':'Подсвечены отвязанные размеры · '+res.lit+(res.found?'':' · выбранный уже исправлен')+(res.readonly?' · КОМПАС открыл только для чтения':''))
 })
}
function dimsNext200(){
 const s=strip190,p=s.pages[s.current],key=dimKey200(p),list=dimFree200(key,dimsGot200(key))
 if(!list.length)return
 if(!dimFits200(p,dimsGot200(key)))return lookChip200('cdw')
 const order=[...list].sort((a,b)=>a.page-b.page),at=order.findIndex(x=>x.sign===s.dimAt200),x=at<0?order.find(y=>y.page>=p.page)||order[0]:order[(at+1)%order.length]
 if(x.page!==p.page)stripGo190(s.current-p.page+x.page)
 dimsChoose200(x.sign)
 noteStatus((order.indexOf(x)+1)+' из '+order.length+' · '+dimText200(x)+(dimHalf200(x)?' · свободен один конец':' · не привязан')+(dimOut200(x,dimsGot200(key).sheets?.[x.page])?' · стоит за краем листа':''))
 // On an enlarged sheet the size comes to the middle.
 if(s.zoom>1)setTimeout(()=>s.scroll.querySelector('.dims200 .now200')?.scrollIntoView({block:'center',inline:'center'}),120)
}
{
 const mount=zoneMount200,page=zonePage200,current=zoneCurrent200,paint=zonesPaint200,turn=fileSwitch200
 zoneMount200=(box,scroll)=>{
  mount(box,scroll)
  const b=document.createElement('button')
  b.type='button';b.className='dimNote200';b.hidden=true
  b.onclick=e=>{e.stopPropagation();dimsNext200()}
  const go=document.createElement('button')
  go.type='button';go.className='dimShow200';go.hidden=true;go.textContent='Показать в КОМПАСе'
  go.title='Открыть чертёж в КОМПАСе и подсветить там отвязанные размеры. Выбранный на листе размер будет крупно. Чертёж не меняется'
  go.onclick=e=>{e.stopPropagation();const s=strip190,key=dimKey200(s.pages[s.current]),sign=s.dimAt200;dimsInKompas200(key,dimFree200(key,dimsGot200(key)).some(x=>x.sign===sign)?sign:'')}
  box.querySelector('.zoneSay200').after(go,b)
 }
 zonePage200=el=>{page(el);dimsPage200(el)}
 // «PDF | CDW»: an old PDF has no marks, the CDW has them.
 fileSwitch200=()=>{turn();dimsPaint200()}
 zonesPaint200=()=>{paint();dimsNote200()}
 zoneCurrent200=()=>{current();dimsRest200()}
 // A new PDF is no longer older than its drawing.
 const fresh=freshPdf200
 freshPdf200=done=>{fresh(done);dimsForget200([...dims200.got].filter(x=>x[1]?.oldPdf).map(x=>x[0]))}
 const count=count181
 count181=()=>{count();dimsKnown200()}
 // A click on a mark only chooses it: the sheet under it neither turns nor grows.
 const own=e=>e.target.closest?.('.strip190 [data-dim200]')
 window.addEventListener('click',e=>{const g=own(e);if(g){e.stopPropagation();e.preventDefault();dimsChoose200(g.dataset.dim200)}},true)
 window.addEventListener('contextmenu',e=>{
  const g=own(e)
  if(!g||e.defaultPrevented)return
  const p=strip190.pages[+g.closest('[data-page190]').dataset.page190],key=dimKey200(p),x=dimsGot200(key)?.free?.find(y=>y.sign===g.dataset.dim200)
  if(!x)return
  e.stopImmediatePropagation();dimsChoose200(x.sign)
  openMenu(e,dimText200(x),[['Показать в КОМПАСе',()=>dimsInKompas200(key,x.sign)],['Открыть чертёж в КОМПАСе',()=>openFile(key)],null,['Не проверять этот размер',()=>skipSet200(key,{s:x.sign,k:'dim',t:dimText200(x)},true)]])
 },true)
}
