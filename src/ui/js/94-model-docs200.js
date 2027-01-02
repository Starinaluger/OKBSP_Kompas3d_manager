// The drawings written in a model, the list of «Управление связанными чертежами» of КОМПАС (request of 2026-12-31: to see the missing ones and
// to heal them without going there). The server reads the lists from the files (18-model-docs.py), КОМПАС is needed only to write. A drawing of
// the table that is not in the list of its model is a remark of «Структура»; the switch is that of «Связь чертежа с моделью».
const modelDocs200={project:'',stamp:'',sig:'',models:{},going:null}
function modelMiss200(r){
 const list=r?.file&&r.docs?.length&&modelDocs200.project===snapshot?.project?modelDocs200.models[r.file]:null
 if(!list||unchecked113(r)||off130('link')||ruleOff190(r,'link'))return []
 return r.docs.filter(k=>!skipOn200(k,'link')&&!list.some(x=>x.key===k))
}
const modelGone200=r=>modelDocs200.project===snapshot?.project?(modelDocs200.models[r?.file]||[]).filter(x=>x.gone):[]
function modelSay200(r){
 const miss=modelMiss200(r)
 if(!miss.length)return []
 const gone=modelGone200(r)
 return ['Чертёж не записан в модель: '+miss.map(k=>baseName77(snapshot.files[k])).join(', ')+(gone.length?'. Вместо него «'+gone[0].name+'», такого файла нет':'')]
}
function modelTake200(res){
 if(!res?.models||!snapshot?.project||res.stamp!==snapshot.stamp)return false
 const sig=JSON.stringify(res.models),same=sig===modelDocs200.sig&&modelDocs200.project===snapshot.project
 Object.assign(modelDocs200,{project:snapshot.project,stamp:res.stamp,sig,models:res.models,going:null})
 if(!same&&!inFolder111())render()
 return true
}
async function modelAsk200(){
 const s=snapshot
 if(!s?.project||modelDocs200.going?.s===s||document.hidden||($('dlg').open&&$('modelBind200')))return
 const job=modelDocs200.going={s}
 try{
  const res=await request('/modelLinks200')
  if(snapshot===s&&job===modelDocs200.going)modelTake200(res)
 }catch(e){if(e instanceof TypeError||e instanceof ReferenceError)console.error(e)}
 finally{if(modelDocs200.going===job)modelDocs200.going=null}
}
// Back from КОМПАС: a list changed there is seen at once.
addEventListener('focus',()=>setTimeout(modelAsk200,300))
// Different executions of one file can have different drawings. Count each pair only once.
function modelRows200(only=null){
 const seen=new Set(),out=[]
 for(const r of only?[only]:data){
  if(!r.file)continue
  const miss=modelMiss200(r),gone=modelGone200(r)[0]?.name||''
  if(only&&!miss.length)miss.push(r.docs?.find(k=>!(modelDocs200.models[r.file]||[]).some(x=>x.key===k))||'')
  for(const key of miss){
   const id=r.file+'|'+key
   if(!seen.has(id)){seen.add(id);out.push({r,key,gone})}
  }
 }
 return out
}
function modelJobs200(rows){
 const jobs=new Map()
 for(const {r,key,checked} of rows)if(checked&&key)jobs.set(r.file+'|'+key,{model:r.file,drawing:key})
 return [...jobs.values()]
}
function modelFile200(path){
 if(!path)return 'Выберите чертёж'
 const name=baseName77(path),folder=path.slice(0,-name.length-1)
 return '<span>'+esc(name)+'</span>'+(folder?'<small>'+esc(folder)+'</small>':'')
}
function modelBindAsk200(r=null){
 const s=snapshot,stamp=s?.stamp
 if(!s?.project)return
 task('Читаю чертежи проекта…',async()=>{
  const res=await request('/modelLinks200',{list:true})
  if(snapshot!==s||stamp!==s.stamp||!modelTake200(res))return
  const rows=modelRows200(r),names=res.drawings
  if(!rows.length)return modal('Чертежи в моделях','<p>Нет замечаний по связи чертежей с моделями.</p>')
  for(const x of rows){
   if(!names[x.key])x.key=''
   x.checked=!!x.key
  }
  const now=r?res.models[r.file]:null
  const hint=r?now?.length?'Сейчас в модели · '+now.map(x=>esc(x.name)+(x.gone?' (файла нет)':'')).join(', '):now?'В модели нет связанных чертежей.':'Не удалось прочитать связи модели.':'Проверьте выбранные чертежи. Чтобы заменить файл, нажмите на его имя.'
  modal(r?'Чертёж модели · '+(shortIndex(r)||r.name):'Связать чертежи с моделями',
   '<div id="modelBind200"><div class="pairs200"><p>'+hint+'</p>'+
   '<div class="bindGrid200"><div class="bindHead200"><label><input type="checkbox" data-all200 aria-label="Выбрать все пары">Модель</label><span>Чертёж</span></div>'+
   rows.map(({r,key,gone,checked},i)=>'<div class="bindPair200"><label title="'+esc(r.filename)+'"><input type="checkbox" data-bind200="'+i+'"'+(checked?' checked':' disabled')+'><span>'+esc(baseName77(r.filename))+(gone?'<small class="err">Не найден · '+esc(gone)+'</small>':'')+'</span></label>'+
    '<button type="button" data-pick200="'+i+'" title="Выбрать чертёж для '+esc(baseName77(r.filename))+'"><span>'+modelFile200(names[key])+'</span></button></div>').join('')+'</div>'+
   '<p>Менеджер сохранит резервную копию. Отменить запись можно в «Истории».</p></div>'+
   '<div hidden data-esc200><div class="bindBar200"><button type="button">← К списку</button><strong></strong></div>'+
   '<input type="search" placeholder="Имя чертежа или папка" aria-label="Поиск по имени чертежа или папке"><div class="bindList200"></div></div></div>',()=>{
    if(!picker.hidden)return false
    const jobs=modelJobs200(rows)
    if(!jobs.length)return false
    if(snapshot!==s||stamp!==s.stamp){$('error').textContent='Проект изменился. Откройте список заново.';return false}
    setTimeout(()=>modelBind200(jobs,s,stamp),0)
   },'Записать')
  const box=$('modelBind200'),pairs=box.firstElementChild,picker=box.lastElementChild
  $('dlg').addEventListener('close',()=>{picker.hidden=true},{once:true})
  const all=pairs.querySelector('[data-all200]'),ticks=pairs.querySelectorAll('[data-bind200]')
  function count(){
   const n=modelJobs200(rows).length
   all.disabled=!rows.some(x=>x.key)
   all.checked=!all.disabled&&rows.every(x=>!x.key||x.checked)
   all.indeterminate=!!n&&!all.checked
   $('ok').textContent=n?'Записать · '+n:'Записать'
   $('ok').disabled=!n||!picker.hidden
  }
  pairs.onchange=e=>{
   if(e.target===all)ticks.forEach((tick,i)=>rows[i].checked=tick.checked=!tick.disabled&&all.checked)
   else rows[e.target.dataset.bind200].checked=e.target.checked
   count()
  }
  // One searchable list per dialog, created on demand. Never build models × drawings options.
  let keys
  pairs.onclick=e=>{
   const button=e.target.closest('[data-pick200]')
   if(!button)return
   const i=button.dataset.pick200,x=rows[i],mine=new Set(x.r.docs||[])
   const search=picker.querySelector('input'),list=picker.lastElementChild,grid=pairs.querySelector('.bindGrid200'),scroll=grid.scrollTop
   if(!keys){
    const sort=new Intl.Collator('ru',{numeric:true})
    keys=Object.keys(names).sort((a,b)=>sort.compare(names[a],names[b]))
   }
   const ordered=[...mine].filter(k=>names[k]).concat(keys.filter(k=>!mine.has(k)))
   function filter(){
    const words=search.value.toLowerCase().trim().split(/\s+/)
    list.innerHTML=ordered.filter(k=>words.every(w=>names[k].toLowerCase().includes(w))).map(k=>
     '<button type="button" data-key="'+esc(k)+'" aria-pressed="'+(k===x.key)+'"><span>'+modelFile200(names[k])+'</span>'+(mine.has(k)?'<small>Из таблицы</small>':'')+'</button>'
    ).join('')||'<p>Чертежей не найдено.</p>'
    list.scrollTop=0
   }
   picker.querySelector('strong').textContent=baseName77(x.r.filename)
   picker.hidden=false;pairs.hidden=true;count()
   search.value='';search.oninput=filter;filter();search.focus()
   picker.esc200=picker.querySelector('button').onclick=()=>{
    picker.hidden=true;pairs.hidden=false;grid.scrollTop=scroll;count();button.focus({preventScroll:true})
   }
   list.onclick=ev=>{
    const k=ev.target.closest('[data-key]')?.dataset.key
    if(!k)return
    x.key=k;ticks[i].disabled=false;ticks[i].checked=x.checked=true
    button.firstElementChild.innerHTML=modelFile200(names[k])
    picker.esc200()
   }
   search.onkeydown=ev=>{
    if(ev.isComposing||!['Enter','ArrowDown'].includes(ev.key))return
    ev.preventDefault()
    const first=list.querySelector('button')
    if(ev.key==='ArrowDown')first?.focus()
    else if(first&&!first.nextElementSibling)first.click()
    else first?.focus()
   }
  }
  count()
 })
}
function modelBind200(jobs,s,stamp){
 task('Записываю чертежи в модели · '+jobs.length+'…',async()=>{
  if(snapshot!==s||stamp!==s.stamp)return noteStatus('Проект изменился. Откройте список заново.')
  const res=await request('/modelBind200',{stamp,jobs})
  if(snapshot!==s||stamp!==s.stamp)return
  modelTake200(res)
  const issues=res.issues.map(x=>'<p class="err">'+esc(x)+'</p>').join('')
  if(!issues)return noteStatus('Чертёж записан в модель · '+(res.done.length>1?res.done.length:res.done[0]))
  modal(res.done.length?'Записано · '+res.done.length+', не записано · '+res.issues.length:'Не записано','<div class="review">'+issues+res.done.map(x=>'<p>'+esc(x)+'</p>').join('')+'</div>')
 })
}
