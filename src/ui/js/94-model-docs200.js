// The drawings written in a model, the list of «Управление связанными чертежами» of КОМПАС (request of 2026-12-31: to see the missing ones and
// to heal them without going there). The server reads the lists from the files (18-model-docs.py), КОМПАС is needed only to write. A drawing of
// the table that is not in the list of its model is a remark of «Структура»; the switch is that of «Связь чертежа с моделью».
const modelDocs200={project:'',stamp:'',sig:'',models:{},going:false}
function modelMiss200(r){
 const list=r?.file&&r.docs?.length&&modelDocs200.project===snapshot?.project?modelDocs200.models[r.file]:null
 if(!list||unchecked113(r)||off130('link')||ruleOff190(r,'link'))return []
 return r.docs.filter(k=>!skipOn200(k,'link')&&!list.some(x=>x.key===k))
}
const modelGone200=r=>(modelDocs200.models[r?.file]||[]).filter(x=>x.gone)
function modelSay200(r){
 const miss=modelMiss200(r)
 if(!miss.length)return []
 const gone=modelGone200(r)
 return ['Чертёж не записан в модель: '+miss.map(k=>baseName77(snapshot.files[k])).join(', ')+(gone.length?'. Вместо него «'+gone[0].name+'», такого файла нет':'')]
}
function modelTake200(res){
 const sig=JSON.stringify(res.models),same=sig===modelDocs200.sig&&modelDocs200.project===snapshot.project
 Object.assign(modelDocs200,{project:snapshot.project,stamp:res.stamp,sig,models:res.models})
 if(!same&&!inFolder111())render()
}
async function modelAsk200(){
 const s=snapshot
 if(!s?.project||modelDocs200.going||document.hidden)return
 modelDocs200.going=true
 try{const res=await request('/modelLinks200');if(snapshot===s)modelTake200(res)}
 catch(e){if(e instanceof TypeError||e instanceof ReferenceError)console.error(e)}
 finally{modelDocs200.going=false}
}
// Back from КОМПАС: a list changed there is seen at once.
addEventListener('focus',()=>setTimeout(modelAsk200,300))
/** The models to heal: [{r, key, gone}], key: the drawing the table has for the model, '' when it has none. */
function modelRows200(only=null){
 const seen=new Set(),out=[]
 for(const r of only?[only]:data){
  if(!r.file||seen.has(r.file))continue
  seen.add(r.file)
  const miss=modelMiss200(r),gone=modelGone200(r)[0]?.name||''
  for(const key of miss)out.push({r,key,gone})
  if(only&&!miss.length)out.push({r,key:r.docs.find(k=>!(modelDocs200.models[r.file]||[]).some(x=>x.key===k))||'',gone})
 }
 return out
}
/** r: one model, whatever it has; none: all the models with the remark. */
function modelBindAsk200(r=null){
 task('Читаю чертежи проекта…',async()=>{
  const res=await request('/modelLinks200',{list:true}),names=res.drawings
  modelTake200(res)
  const rows=modelRows200(r)
  if(!rows.length)return modal('Чертежи в моделях','<p>Все чертежи таблицы записаны в свои модели.</p>')
  const all=Object.entries(names).sort((a,b)=>a[1].localeCompare(b[1],'ru',{numeric:true}))
  const options=x=>{
   const mine=x.r.docs.filter(k=>names[k]),line=([k,v])=>'<option value="'+k+'"'+(k===x.key?' selected':'')+'>'+esc(v.split('\\').pop())+'</option>'
   return '<option value="">Выберите чертёж</option>'+(mine.length?'<optgroup label="Чертёж этой модели">'+mine.map(k=>line([k,names[k]])).join('')+'</optgroup>':'')+'<optgroup label="Все чертежи проекта">'+all.filter(([k])=>!mine.includes(k)).map(line).join('')+'</optgroup>'
  }
  const now=r?modelDocs200.models[r.file]:null
  modal(r?'Чертёж модели · '+(shortIndex(r)||r.name):'Чертежи не записаны в модели · '+rows.length,
   '<div id="modelBind200"><p class="muted">'+(r?now?.length?'Сейчас в модели: '+now.map(x=>esc(x.name)+(x.gone?' (файла нет)':'')).join(', '):'Сейчас в модели нет ни одного чертежа':'В КОМПАСе у этих моделей пусто в «Управление связанными чертежами». Чертёж уже подобран, его можно сменить.')+'</p>'+
   '<table class="stampDiff200"><tr><th>Модель</th><th>Чертёж</th></tr>'+rows.map((x,i)=>'<tr><td><label class="option"><input type="checkbox" data-bind200="'+i+'"'+(x.key&&names[x.key]?' checked':'')+'><span>'+esc(baseName77(x.r.filename))+(x.gone?'<br><small class="err">записан «'+esc(x.gone)+'», такого файла нет</small>':'')+'</span></label></td><td><select data-pick200="'+i+'" aria-label="Чертёж · '+esc(baseName77(x.r.filename))+'">'+options(x)+'</select></td></tr>').join('')+'</table>'+
   '<p class="muted">Запишет КОМПАС в фоне. Сначала сохранится резервная копия, отмена есть в «Истории».</p></div>',()=>{
    const jobs=rows.flatMap((x,i)=>{const drawing=box.querySelector('[data-pick200="'+i+'"]').value;return box.querySelector('[data-bind200="'+i+'"]').checked&&drawing?[{model:x.r.file,drawing}]:[]})
    if(!jobs.length){$('error').textContent='Отметьте модель и выберите чертёж';return false}
    setTimeout(()=>modelBind200(jobs),0)
   },'Записать в модели')
  const box=$('modelBind200')
  const count=()=>{const n=box.querySelectorAll('[data-bind200]:checked').length;$('ok').textContent=n>1?'Записать · '+n:'Записать в модель';$('ok').disabled=!n}
  box.onchange=e=>{const i=e.target.dataset.pick200;if(i!=null)box.querySelector('[data-bind200="'+i+'"]').checked=!!e.target.value;count()}
  count()
 })
}
function modelBind200(jobs){
 task('Записываю чертежи в модели · '+jobs.length+'…',async()=>{
  const res=await request('/modelBind200',{stamp:snapshot.stamp,jobs})
  modelTake200(res);render()
  const issues=res.issues.map(x=>'<p class="err">'+esc(x)+'</p>').join('')
  if(!issues)return noteStatus('Чертёж записан в модель · '+(res.done.length>1?res.done.length:res.done[0]))
  modal(res.done.length?'Записано · '+res.done.length+', не записано · '+res.issues.length:'Не записано','<div class="review">'+issues+res.done.map(x=>'<p>'+esc(x)+'</p>').join('')+'</div>')
 })
}
