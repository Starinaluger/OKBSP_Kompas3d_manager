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
  const text=[...(issue?issue.tip.split('\n⚠ '):[]),note,lost?'Нарушена связь чертежа с моделью':''].filter(Boolean)
  if(text.length)out.push({r,text})
 }
 return out
}
function drawingRemarks181(){
 const out=[]
 for(const item of drawings88().values()){
  let text=[]
  try{
   if(item.error)text.push(item.error)
   else text=badFields85(item).map(k=>drawFields[k]+' · '+drawFlag(item,k))
  }catch{continue}
  if(text.length)out.push({item,text})
 }
 return out
}
function specList181(){
 if(specStamp181!==snapshot.stamp){specChecks181.clear();specStamp181=snapshot.stamp}
 const out=new Map()
 for(const r of data)for(const key of r.spw||[])if(snapshot.files[key]&&!out.has(key))out.set(key,r)
 return out
}
// «СП ↔ СБ» by keys (18-sb-check.py): errors and risks count, «не проверено» and information are shown but not counted.
const specLevels181={error:'Ошибка',warn:'Проверить',unchecked:'Не проверено',info:'Справка'}
// An issue switched off for its object (44-rules190.js, sbOff190) is shown grey and not counted.
const specCount181=(x,owner)=>x?.issues?x.issues.filter(i=>(i.level==='error'||i.level==='warn')&&!sbOff190(owner,i)).length:0
function count181(){
 const b=$('remarks181')
 if(!snapshot.project||drawingsOpen&&!data.some(r=>r.parent==null)){b.hidden=!snapshot.project;return}
 let n=0
 try{n=structureRemarks181().length+drawingRemarks181().length}catch{return}
 const specs=specList181()
 for(const [key,x] of specChecks181)n+=specCount181(x,specs.get(key))
 b.hidden=false
 b.textContent=n?'Замечания · '+n:'Замечаний нет'
 b.classList.toggle('hasRemarks181',n>0)
}
function showRemarks181(){
 const rows=structureRemarks181(),draws=drawingRemarks181(),specs=specList181()
 const name=r=>esc([shortIndex(r),r.name].filter(Boolean).join(' · ')||r.filename||'—')
 const block=(title,count,html,tip)=>'<section class="remarks181"><h4>'+title+'<small class="'+(count?'bad':'muted')+'">'+(count==null?tip:count?count:'нет')+'</small></h4>'+html+'</section>'
 const part1=rows.map(({r,text},i)=>'<div class="remark181"><button type="button" class="plain grow name181" data-remark181="'+i+'" title="Показать строку в «Структуре»">'+name(r)+'<small>'+esc(text.join(' · '))+'</small></button><button type="button" data-fix181="'+i+'">Исправить…</button></div>').join('')
 const part2=draws.length?draws.map(({item,text})=>'<div class="remark181"><span class="grow">'+esc(baseName77(snapshot.files[item.key]||item.file||''))+'<small>'+esc(text.join(' · '))+'</small></span></div>').join(''):
  '<p class="muted">'+(drawingViews77.get(snapshot.project)?'':'Чертежи ещё не прочитаны. Откройте «Чертежи» и нажмите «Прочитать», затем вернитесь сюда.')+'</p>'
 const part3=[...specs].map(([key,owner])=>{
  const x=specChecks181.get(key),n=specCount181(x,owner)
  const state=!x?'<span class="muted">не проверена</span>':x.error?'<span class="bad">'+esc(x.error)+'</span>':n?'<span class="bad">замечаний '+n+'</span>':'<span class="good181">без замечаний</span>'
  const list=x?.issues?.map((i,n)=>sbOff190(owner,i)?'<div class="sub181 lv181-info off190" title="Проверка выключена у объекта: «Отдельные проверки» в карточке">'+esc('Выключено · '+i.text)+'</div>':'<button type="button" class="plain sub181 lv181-'+i.level+'" data-place181="'+esc(key)+'" data-at181="'+n+'" title="Показать это место на листе СП и на чертеже">'+esc(specLevels181[i.level]+' · '+i.text)+'</button>').join('')||''
  return '<div class="remark181"><span class="grow">'+esc(baseName77(snapshot.files[key]))+' · '+name(owner)+' · '+state+list+ownList200(x?.own)+'</span><button type="button" data-spec181="'+esc(key)+'">'+(x?'Ещё раз':'Проверить')+'</button></div>'
 }).join('')
 const specTotal=[...specChecks181].reduce((a,[key,x])=>a+specCount181(x,specs.get(key)),0)
 modal('Замечания',
  block('Данные структуры',rows.length,part1||'<p class="muted">Расхождений имён, индексов и связей нет.</p>')+
  block('Чертежи',drawingViews77.get(snapshot.project)?draws.length:null,part2,'не прочитаны')+
  block('СП ↔ СБ'+(specs.size?' <button type="button" id="specAll181" title="Прочитать все спецификации и сборочные чертежи через КОМПАС">Проверить все</button>':''),specChecks181.size?specTotal:null,part3||'<p class="muted">В проекте нет спецификаций.</p>','через КОМПАС, по кнопке')+'<div class="actions74">'+offButton200()+'</div>',null)
 const box=$('body')
 box.onclick=async e=>{
  const go=e.target.closest('[data-remark181],[data-fix181]'),spec=e.target.closest('[data-spec181]')
  if(go){
   const r=rows[+(go.dataset.remark181??go.dataset.fix181)].r
   $('dlg').close();reveal70(r)
   if(go.dataset.fix181!=null)problems88(r)
   return
  }
  const place=e.target.closest('[data-place181]')
  if(place)return goRemark200(place.dataset.place181,+place.dataset.at181)
  if(spec)return runSpec181([spec.dataset.spec181])
  if(e.target.id==='specAll181')return runSpec181([...specs.keys()])
 }
}
async function runSpec181(keys){
 for(const b of $('body').querySelectorAll('[data-spec181],#specAll181'))b.disabled=true
 for(const key of keys){
  const b=$('body').querySelector('[data-spec181="'+CSS.escape(key)+'"]')
  if(b)b.textContent='Читаю…'
  try{specChecks181.set(key,await request('/sbCheck190',{spw:key}))}
  catch(error){specChecks181.set(key,{error:error.message})}
 }
 count181()
 if($('dlg').open&&$('heading').textContent==='Замечания')showRemarks181()
}
$('remarks181').onclick=showRemarks181
// The number follows every redraw of the table: «Расхождения» is rewritten by render() (04-render.js).
new MutationObserver(()=>count181()).observe($('nameCheck'),{childList:true,characterData:true,subtree:true})
