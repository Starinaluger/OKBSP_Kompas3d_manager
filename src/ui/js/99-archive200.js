// «Сдано в архив» (the user's request of 2026-12-27). The mark belongs to the documents, a drawing and a specification, and is put
// for all the chosen rows of «Структура» at once. The card shows it in one line without a button. Kept by 18-archive.py.
var arch200={project:'',key:'',rev:0,items:{}}
const archDay200=d=>d?d.split('-').reverse().join('.'):''
const archKeys200=r=>[...new Set([...(r.docs||[]),...(r.spw||[])])].filter(k=>/\.(cdw|spw)$/i.test(snapshot.files[k]||''))
const archOf200=k=>arch200.project===snapshot?.project?arch200.items[k]:null
// {date, changed, done, all}: the last date of the documents of the row.
function archState200(keys){
 const got=keys.map(archOf200).filter(Boolean)
 return got.length?{date:got.map(x=>x.date).sort().at(-1),changed:keys.filter(k=>archOf200(k)?.changed),done:got.length,all:keys.length}:null
}
const archText200=r=>archDay200(archState200(archKeys200(r))?.date)||'—'
function archHtml200(keys){
 const s=archState200(keys)
 if(!s)return keys.length?'—':''
 const tip='Сдано в архив · '+archDay200(s.date)+(s.done<s.all?'\nОтмечено документов · '+s.done+' из '+s.all:'')+(s.changed.length?'\nИзменено после сдачи · '+s.changed.map(k=>baseName77(snapshot.files[k])).join(', '):'')+'\nДвойной щелчок — изменить'
 return '<span class="arch200'+(s.changed.length?' late200':'')+'" title="'+esc(tip)+'">'+archDay200(s.date).replace(/\.\d\d(\d\d)$/,'.$1')+(s.done<s.all?'<i>'+s.done+'/'+s.all+'</i>':'')+'</span>'
}
function archPaint200(){
 for(const td of document.querySelectorAll(':is(#rows,#rows2) td[data-key$="-arch200"]')){
  const r=data[parseInt(td.dataset.key)],html=r&&!r.out182?archHtml200(archKeys200(r)):''
  if(td.innerHTML!==html){td.innerHTML=html;td.title=''}
 }
 for(const td of document.querySelectorAll(':is(#rows,#rows2) [data-archspw200]'))td.innerHTML=archHtml200([td.dataset.archspw200])
 for(const box of document.querySelectorAll('[data-archcard200]')){const r=data.find(x=>x.uid===box.dataset.archcard200);if(r)archCardPaint200(box,r)}
}
function archTake200(got){Object.assign(arch200,{project:snapshot.project,rev:got.rev,items:got.items});archPaint200()}
async function archLoad200(){
 const p=snapshot.project,got=await request('/notices200',{action:'archive',quiet:true})
 if(snapshot?.project===p)archTake200(got)
}
// Called with every drawing of the table, read once for each reading of the project.
function archNeed200(){
 if(!local||!snapshot?.project||hidden.has('arch200'))return
 const s=arch200,key=snapshot.project+'|'+snapshot.stamp
 if(s.key===key)return
 s.key=key
 ;(async()=>{
  while(s.key===key&&document.body.classList.contains('busy'))await new Promise(done=>setTimeout(done,300))
  if(s.key!==key||snapshot?.project+'|'+snapshot?.stamp!==key)return
  try{await archLoad200()}catch(error){if(s.key===key)noteStatus('Столбец «Архив»: '+error.message)}
 })()
}
// The card: one line, only when there is something to say.
const archField200=r=>archKeys200(r).length?'<dt class="archTitle200" hidden>Архив</dt><dd data-archcard200="'+esc(r.uid)+'" hidden></dd>':''
function archCardPaint200(box,r){
 const s=archState200(archKeys200(r))
 box.hidden=box.previousElementSibling.hidden=!s
 if(s)box.innerHTML='Сдано '+archDay200(s.date)+(s.done<s.all?' · документов '+s.done+' из '+s.all:'')+(s.changed.length?' · <span class="warn">изменено после сдачи</span>':'')
}
function archMount200(r,root=$('dlg'),after){
 const box=root.querySelector('[data-archcard200]')
 if(!box)return
 archCardPaint200(box,r)
 if(local)archLoad200().then(after).catch(()=>{})
}
// The chosen rows, if the cell is in one of them.
const archRows200=r=>r&&!(selected.size>1&&selected.has(r.id))?[r]:data.filter(x=>selected.has(x.id))
async function archAsk200(rows){
 const keys=[...new Set(rows.flatMap(archKeys200))]
 if(!keys.length)return noteStatus('У выбранных строк нет чертежей и спецификаций: в архив сдавать нечего')
 try{await archLoad200()}catch(error){return modal('Отметки не прочитаны','<p class="bad">'+esc(error.message)+'</p>')}
 const kind=k=>/\.spw$/i.test(snapshot.files[k])?'spw':'cdw',of=t=>keys.filter(k=>kind(k)===t),today=new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,10)
 const old=keys.map(archOf200).filter(Boolean),late=old.filter(x=>x.changed).length,dates=[...new Set(old.map(x=>x.date))]
 const tick=(t,title)=>of(t).length?'<label class="option"><input type="checkbox" data-archkind200="'+t+'" checked> '+title+' · '+of(t).length+'</label>':''
 modal('Сдано в архив','<label>Дата сдачи<input class="edit" type="date" id="archDate200" max="'+today+'" value="'+(late||dates.length!==1?today:dates[0])+'"></label>'+tick('cdw','Чертежи')+tick('spw','Спецификации')+
  (old.length?'<p>Уже сдано · '+old.length+(late?' · изменено после сдачи · '+late:'')+'</p>'+(late?'<label class="option"><input type="checkbox" id="archOnly200"> Только исправить дату, прежние копии оставить</label>':'')+'<p><button type="button" class="link200" id="archOff200">Снять последнюю отметку</button></p>':'')+
  '<p class="muted">Программа запомнит копии этих файлов, чтобы потом показать, что в них изменилось. Сами чертежи и СП не меняются.</p>',()=>{
   const date=$('archDate200').value,list=chosen()
   if(!date||date>today){$('error').textContent=date?'Дата ещё не наступила':'Укажите дату';return false}
   if(!list.length){$('error').textContent='Не выбрано ни одного документа';return false}
   archSend200(list,date,!!$('archOnly200')?.checked)
  },'Отметить')
 const chosen=()=>keys.filter(k=>document.querySelector('#dlg [data-archkind200="'+kind(k)+'"]')?.checked)
 const off=$('archOff200');if(off)off.onclick=()=>{const list=chosen().filter(archOf200);if(!list.length){$('error').textContent='Среди выбранных документов нет отметок';return}$('dlg').close();archSend200(list,'',false)}
}
function archSend200(keys,date,only){
 setTimeout(()=>task(date?'Запоминаю сданные документы…':'Снимаю отметки…',async()=>{
  const got=await request('/notices200',{action:'archive-save',keys,date,only,rev:arch200.rev})
  archTake200(got)
  noteStatus((date?'Сдано в архив '+archDay200(date)+' · документов · ':'Отметка снята · документов · ')+got.done)
  if(got.bad.length)modal('Отмечено не всё','<div class="review">'+got.bad.map(x=>'<p>'+esc(x)+'</p>').join('')+'</div>')
 }),0)
}
