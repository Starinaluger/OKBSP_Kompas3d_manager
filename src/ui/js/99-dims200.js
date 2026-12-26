// «Проверка размеров» («Вид» in «Просмотр», the user's request of 2026-12-26): the sizes of a drawing with an end that holds on to nothing are marked on
// its sheet, a dot at each loose end. The sheet comes first, the marks later: КОМПАС reads the sizes (POST /dims200, 18-dims.py), once for each version of the file.
// Off by default (look.dimCheck200). A size left free on purpose: right button → «Не проверять», the same list as the other remarks (67-skips200.js).
paths.ok200='M5 12.5l4.5 4.5L19 7.5'
const dims200={project:'',got:new Map(),busy:''}
const dimsOn200=()=>local&&!!look.dimCheck200
const dimKey200=p=>!p||p.spec||specPage200(p)?'':p.pdf?drawingOf200(p):/\.cdw$/i.test(snapshot.files[p.key]||'')?p.key:''
function dimsGot200(key){
 if(dims200.project!==snapshot.project){dims200.project=snapshot.project;dims200.got=new Map()}
 return dims200.got.get(key)
}
const dimFree200=(key,got)=>(got?.free||[]).filter(x=>!skipOn200(key,x.sign))
const dimText200=x=>'Размер '+String(x.value).replace('.',',')+' · '+x.view
const dimHalf200=x=>x.ends?.length===1
// The marks belong to the drawing as it is saved. An older PDF may have its views elsewhere.
const dimFits200=(p,got)=>!(got.oldPdf&&p.pdf&&!look.stripCdw200)
function dimsPage200(el){
 el.querySelector('.dims200')?.remove()
 const p=dimsOn200()&&strip190.pages[+el.dataset.page190],key=p&&dimKey200(p),got=key&&dimsGot200(key),size=got?.sheets?.[p.page]
 if(!size||!dimFits200(p,got))return
 const list=dimFree200(key,got).filter(x=>x.page===p.page)
 if(!list.length)return
 const [w,h]=size,box=document.createElement('div')
 box.className='dims200';box.style.setProperty('--ratio200',w/h)
 box.innerHTML='<svg viewBox="0 0 '+w+' '+h+'">'+list.map(x=>{
  const d=x.line.map((q,i)=>(i?'L':'M')+q.join(' ')).join('')
  return '<g data-dim200="'+esc(x.sign)+'"'+(strip190.dimAt200===x.sign?' class="now200"':'')+'><title>'+esc(dimText200(x)+(dimHalf200(x)?'\nПривязан только одним концом: конец с точкой после изменения модели останется на месте':'\nНи к чему не привязан: после изменения модели останется на месте')+(x.own?'\nЧисло вписано вручную':'')+'\nПравая кнопка — не проверять')+'</title><path class="line" d="'+d+'"/>'+(x.ends||[]).map(k=>'<path class="end" d="M'+x.line[k?x.line.length-1:0].join(' ')+'h0"/>').join('')+'<path class="hit" d="'+d+'"/></g>'
 }).join('')+'</svg>'
 el.append(box)
}
function dimsPaint200(){
 for(const el of strip190.scroll?.querySelectorAll('[data-page190]')||[])if(el.painted190)dimsPage200(el)
 dimsNote200()
}
// One place in the line under the sheet: what is found, and the way to the next one.
function dimsNote200(){
 const s=strip190,b=s.box?.querySelector('.dimNote200'),chip=s.box?.querySelector('[data-look200=dims]')
 if(!b)return
 const p=s.pages[s.current],key=dimKey200(p),got=key&&dimsGot200(key),on=dimsOn200()
 chip.setAttribute('aria-pressed',String(on));chip.disabled=!local
 chip.title='Подсветить на чертеже размеры, у которых ни к чему не привязан хотя бы один конец. Нужен запущенный КОМПАС, первый раз чертёж читается несколько секунд'
 // A sheet of a part that has a drawing, yet not found for this PDF, says so: silence would look like «all is well».
 const lost=on&&!key&&!!p?.pdf&&!p.spec&&!specPage200(p)&&!!p.r?.docs?.length
 b.hidden=!on||!key&&!lost||!!s.model
 if(b.hidden)return
 if(lost){b.className='dimNote200';b.disabled=true;b.innerHTML='<span>Размеры: чертёж не найден</span>';b.title='У этого PDF другое имя, чем у чертежей объекта: '+p.r.docs.map(k=>baseName77(snapshot.files[k]||'')).join(', ')+'\nНазовите PDF как чертёж или выпустите его заново';return}
 const list=dimFree200(key,got),skipped=(got?.free?.length||0)-list.length,fits=!got?.free||dimFits200(p,got),half=list.filter(dimHalf200).length
 b.className='dimNote200 '+(got?.free&&!got.missed?list.length?'free200':'ok200':'')
 b.disabled=!list.length
 b.innerHTML=!got?'<span>Размеры…</span>':got.error?'<span>Размеры не проверены</span>':list.length?'<i aria-hidden="true"></i><span>Отвязаны · '+list.length+(fits?'':' · показать на CDW')+'</span>':got.missed?'<span>Размеры прочитаны не все</span>':icon('ok200')+'<span>'+(got.total?'Размеры привязаны':'Размеров нет')+'</span>'
 b.title=!got?'Читаю размеры чертежа':got.error?'Размеры не проверены: '+got.error:
  ['Размеров на чертеже · '+got.total,list.length-half?'Ни к чему не привязаны · '+(list.length-half):'',half?'Привязаны только одним концом · '+half:'',list.length?'Точка на размере — свободный конец':'',skipped?'Отключены вручную · '+skipped+'. Вернуть: «Замечания» → «Отключённые проверки»':'',got.missed?'Не прочитаны · '+got.missed:'',
   !fits?'PDF старше чертежа, размеры на нём могут стоять иначе. Щелчок — перейти на «CDW»':list.length?'Щелчок — следующий размер':''].filter(Boolean).join('\n')
}
// Asked for the sheet where the strip rests. What the program has read before comes at once and without КОМПАС.
function dimsRest200(){
 const s=strip190
 clearTimeout(s.dims200);dimsNote200()
 if(!dimsOn200()||!s.box||s.box.hidden)return
 const p=s.pages[s.current],key=dimKey200(p),project=snapshot.project
 if(!key)return
 const here=()=>dimsOn200()&&snapshot.project===project&&s.pages[s.current]===p&&!s.box.hidden
 const ask=async ready=>{
  if(!here())return
  if(document.body.classList.contains('busy')||dims200.busy)return void(s.dims200=setTimeout(()=>ask(ready),400))
  dims200.busy=key
  let got
  try{got=await request('/dims200',{key,pdf:p.pdf?p.key:'',ready,quiet:true})}catch(e){got={error:e.message}}
  finally{dims200.busy=''}
  if(snapshot.project!==project)return
  if(got.state==='ask'){dimsGot200(key);dims200.got.delete(key);inStrip200(s.n,dimsPaint200);s.dims200=setTimeout(()=>ask(false),700);return}
  dimsGot200(key);dims200.got.set(key,got)
  for(const x of Object.values(window.strips200||{1:s}))if(x.box&&!x.box.hidden)inStrip200(x.n,dimsPaint200)
 }
 s.dims200=setTimeout(()=>ask(true),200)
}
function dimsSwitch200(){
 if(look.dimCheck200)delete look.dimCheck200;else look.dimCheck200=true
 savePrefs();strip190.dimAt200=''
 for(const x of Object.values(window.strips200||{1:strip190}))if(x.box)inStrip200(x.n,()=>{dimsPaint200();dimsRest200()})
}
function dimsChoose200(sign){
 strip190.dimAt200=sign
 for(const g of strip190.scroll.querySelectorAll('[data-dim200]'))g.classList.toggle('now200',g.dataset.dim200===sign)
}
function dimsNext200(){
 const s=strip190,p=s.pages[s.current],key=dimKey200(p),list=dimFree200(key,dimsGot200(key))
 if(!list.length)return
 if(!dimFits200(p,dimsGot200(key)))return lookChip200('cdw')
 const order=[...list].sort((a,b)=>a.page-b.page),at=order.findIndex(x=>x.sign===s.dimAt200),x=at<0?order.find(y=>y.page>=p.page)||order[0]:order[(at+1)%order.length]
 if(x.page!==p.page)stripGo190(s.current-p.page+x.page)
 dimsChoose200(x.sign)
 noteStatus((order.indexOf(x)+1)+' из '+order.length+' · '+dimText200(x)+(dimHalf200(x)?' · свободен один конец':' · не привязан'))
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
  box.querySelector('.zoneSay200').after(b)
 }
 zonePage200=el=>{page(el);dimsPage200(el)}
 // «PDF | CDW»: an old PDF has no marks, the CDW has them.
 fileSwitch200=()=>{turn();dimsPaint200()}
 zonesPaint200=()=>{paint();dimsNote200()}
 zoneCurrent200=()=>{current();dimsRest200()}
 // A click on a mark only chooses it: the sheet under it neither turns nor grows.
 const own=e=>e.target.closest?.('.strip190 [data-dim200]')
 window.addEventListener('click',e=>{const g=own(e);if(g){e.stopPropagation();e.preventDefault();dimsChoose200(g.dataset.dim200)}},true)
 window.addEventListener('contextmenu',e=>{
  const g=own(e)
  if(!g||e.defaultPrevented)return
  const p=strip190.pages[+g.closest('[data-page190]').dataset.page190],key=dimKey200(p),x=dimsGot200(key)?.free?.find(y=>y.sign===g.dataset.dim200)
  if(!x)return
  e.stopImmediatePropagation();dimsChoose200(x.sign)
  openMenu(e,dimText200(x),[['Открыть чертёж в КОМПАСе',()=>openFile(key)],null,['Не проверять этот размер',()=>skipSet200(key,{s:x.sign,k:'dim',t:dimText200(x)},true)]])
 },true)
}
