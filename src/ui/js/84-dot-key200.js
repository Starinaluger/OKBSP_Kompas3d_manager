// What the colours of the dots mean, in one line under the sheet (the user's request of 2026-12-23): the rows of a specification
// (80-sheet-state200.js, 81-picture-marks200.js) and the leaders of a drawing (36-sb-drawing.js). The line keeps its height on
// every sheet, so nothing moves when the pages are turned.
const dotNames200={
 rows:[['bad','ошибка'],['warn','проверить'],['ok','в порядке'],['own','только в СП, это нормально'],['none','проверено не всё'],['torn','без связи с моделью']],
 leads:[['bad','ошибка или нет в СП'],['warn','номер вручную, устарел или проверить'],['ok','в порядке']]
}
const dotHtml200=kind=>kind?dotNames200[kind].map(([k,t])=>'<span><i class="'+k+'200"></i>'+t+'</span>').join(''):''
function dotKey200(){
 for(const s of new Set([strip190,...Object.values(window.strips200||{})])){
  if(!s.box)continue
  let el=s.box.querySelector(':scope>.dotKey200')
  if(!el){el=document.createElement('div');el.className='dotKey200';el.setAttribute('aria-label','Что значат цвета точек');s.box.append(el)}
  const p=s.pages?.[s.current],page=p&&s.scroll.querySelector('[data-page190="'+s.current+'"]')
  const kind=!p||s.model?'':livePage200(p)?marksOn200()&&!specEntry200(p)?.sheet?.pages[p.page]?.change?'rows':'':page?.querySelector('.sbLead180:is(.bad200,.warn200,.ok200)')?'leads':''
  if(el.kind200!==kind){el.kind200=kind;el.innerHTML=dotHtml200(kind);el.title=el.innerText}
 }
 window.fileLine200?.()
 const dock=document.querySelector('#spDotKey200')
 if(dock)dock.style.visibility=zonesOn200()?'':'hidden'
}
dotKey200()

// «Чертёж →» and «СП →» (the user's requests): the sheet in the other half, this one stays. A second press closes it.
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-side200]')
 if(!b)return
 const half=halves190.main.contains(b)?'other':'main'
 sideTurn200(b.dataset.side200,half,halfView200(half==='main'?'other':'main')==='sp'?session150?.assembly:livePage200(strip190.pages[strip190.current])?.r)
})
function sideTurn200(view,half,owner){
 const v=halfViews190(),there=look.dock36?v[half]:'',mine=v[half==='main'?'other':'main']
 // What the sheet stood over comes back.
 if(there===view){
  const was=find200.under200
  return chooseView190(half,was&&was!==mine&&!['sp','sb'].includes(was)?was:'tree')
 }
 // One button after the other: the view under both of them is remembered, not the first sheet.
 if(!['sp','sb'].includes(there)){find200.two=twoStrips200();find200.under200=there}
 if(owner)takeOwn200(owner)
 chooseView190(half,view)
}
// A click on the row «Сборочный чертёж» of a specification: the same as «Чертёж →», the drawing of that very assembly. False when
// there is no such drawing or no other half (the window of the specification, F); then the row opens its preview (71-spec-documents200.js).
function docSb200(ref){
 if(!ref.spw||document.body.dataset.view190||!halves190.split.contains(ref.el)||editor150.contains(ref.el))return false
 if(!/СБ$/i.test(bare200(ref.row.mark))&&!/^сборочный черт[её]ж/i.test(plain150(ref.row.name).trim()))return false
 const own=[session150?.assembly,...data].find(r=>r?.a&&r.spw?.[0]===ref.spw&&[...r.docs||[],...r.pdf||[]].some(k=>assemblyDrawing150(snapshot.files[k]||'')))
 if(!own)return false
 const half=halves190.main.contains(ref.el)?'other':'main',shown=fn=>inStrip200(2,fn),there=()=>look.dock36&&halfViews190()[half]==='sb'
 backSpecDoc200()
 const same=()=>shown(()=>strip190.pages[strip190.current]?.r.id===own.id)
 if(!there()||same())sideTurn200('sb',half,own)
 // The neighbour may stand on another assembly.
 if(there()&&!same()){
  const at=shown(()=>strip190.pages.findIndex(p=>p.r.id===own.id))
  if(at>=0)shown(()=>stripGo190(at));else selectInTree180(own)
 }
 return true
}
