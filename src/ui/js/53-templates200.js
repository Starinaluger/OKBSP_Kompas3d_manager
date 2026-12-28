// «Шаблоны» in the settings: the paths of the user's forms and templates (look.templates200, on this computer), and
// «Применить шаблон СП»: the form goes into the SPW itself (POST /spwStamp200, action form, 18-spw-stamp.py).
const templates200=[['Бланки (.lyt)',[['specForm','Бланк СП','Ставится в СП командой «Применить шаблон СП», при записи штампа и в новые СП'],['drawForm','Бланк чертежа','']]],
 ['Шаблоны документов',[['drawing','Чертёж',''],['asmDrawing','Сборочный чертёж',''],['spec','Спецификация',''],['notice','Извещение',''],['assembly','Сборка',''],['part','Деталь','']]]]
const dir200=path=>String(path||'').replace(/[\\/][^\\/]*$/,'')
function templatesPanel200(){
 const row=([k,title,about])=>'<div class="template200"><label for="template200-'+k+'">'+title+(about?'<small>'+about+'</small>':'')+'<small class="err" data-lost200="'+k+'" hidden>Файл не найден</small></label>'+
  '<input type="text" id="template200-'+k+'" data-template200="'+k+'" spellcheck="false" placeholder="Не указан" value="'+esc(look.templates200?.[k]||'')+'"><button type="button" data-pick200="'+k+'">Выбрать…</button></div>'
 return '<section id="templates200" hidden><div class="card74"><h4>Папка с шаблонами</h4><p class="muted">Программа сама найдёт в ней файлы по названиям и заполнит пути.</p><button type="button" id="templatesFolder200">Выбрать папку…</button><p id="templatesFound200" hidden></p></div>'+
  templates200.map(([title,rows])=>card74(title,rows.map(row).join(''))).join('')+'<p class="muted">Для выпуска извещения выберите однолистовой CDW с оформлением 72. Изменяется только копия.</p></section>'
}
const templateFields200=()=>[...document.querySelectorAll('[data-template200]')]
async function checkTemplates200(){
 const paths=Object.fromEntries(templateFields200().map(e=>[e.dataset.template200,e.value.trim()]))
 try{
  const r=await request('/templates200',{paths})
  for(const el of document.querySelectorAll('[data-lost200]'))el.hidden=!r.missing.includes(el.dataset.lost200)
  const box=$('templatesFound200')
  if(!box)return
  box.hidden=!r.found||!!paths.specForm
  if(!box.hidden){
   box.innerHTML='Бланк СП найден в файлах проекта: <small>'+esc(r.found)+'</small> <button type="button">Взять</button>'
   box.querySelector('button').onclick=()=>{$('template200-specForm').value=r.found;checkTemplates200()}
  }
 }catch(e){if($('error'))$('error').textContent=e.message}
}
function bindTemplates200(){
 const near=()=>dir200(templateFields200().find(e=>e.value.trim())?.value)
 $('templates200').onclick=async e=>{
  const b=e.target.closest('[data-pick200],#templatesFolder200')
  if(!b)return
  $('error').textContent=''
  try{
   const kind=b.dataset.pick200,r=await request('/templates200',kind?{action:'pick',kind,near:dir200($('template200-'+kind).value)||near()}:{action:'folder',near:near()})
   if(r.path)$('template200-'+kind).value=r.path
   for(const [k,path] of Object.entries(r.paths||{}))$('template200-'+k).value=path
   if(r.paths&&!Object.keys(r.paths).length)$('error').textContent='В этой папке шаблоны по названиям не найдены'
   checkTemplates200()
  }catch(x){$('error').textContent=x.message}
 }
 $('templates200').onchange=checkTemplates200
}
function saveTemplates200(){
 look.templates200=Object.fromEntries(templateFields200().map(e=>[e.dataset.template200,e.value.trim().replace(/^"|"$/g,'')]).filter(([,v])=>v))
}
// The question for the form: a path, taken from the settings or from another SPW of the project. go(form) runs after «ok».
function formDialog200(title,text,go,ok){
 modal(title,text+'<div class="template200 only200"><label for="formPath200">Бланк СП</label><input type="text" id="formPath200" spellcheck="false" placeholder="Путь к файлу .lyt" value="'+esc(look.templates200?.specForm||'')+'"><button type="button" id="formPick200">Выбрать…</button></div><p class="muted">Путь запомнится в «Настройках» → «Шаблоны». Сначала сохраняется резервная копия СП.</p>',()=>{
  const path=$('formPath200').value.trim().replace(/^"|"$/g,'')
  if(!/\.lyt$/i.test(path)){$('error').textContent='Укажите файл .lyt';return false}
  look.templates200={...look.templates200,specForm:path};savePrefs()
  setTimeout(()=>go(path),0)
 },ok)
 $('formPick200').onclick=async()=>{
  try{const r=await request('/templates200',{action:'pick',kind:'specForm',near:dir200($('formPath200').value)});if(r.path)$('formPath200').value=r.path}
  catch(e){$('error').textContent=e.message}
 }
 if(!$('formPath200').value)request('/templates200',{}).then(r=>{const el=$('formPath200');if(el&&!el.value&&r.found)el.value=r.found},()=>{})
}
function askForm200(specs,title='Применить шаблон СП',text=''){
 const list=[...new Set(specs)].filter(k=>snapshot.files[k])
 if(list.length)formDialog200(title,text+'<p>'+list.map(k=>esc(baseName77(snapshot.files[k]))).join('<br>')+'</p>',form=>applyForm200(list,form),'Применить шаблон')
}
async function applyForm200(list,form){
 let done=0,error=''
 for(const spw of list){
  busy('Применяю шаблон СП · '+(done+1)+' из '+list.length+'…')
  try{await request('/spwStamp200',{spw,action:'form',form,stamp:snapshot.stamp});done++;staleSpec200(spw)}
  catch(e){error=baseName77(snapshot.files[spw])+': '+e.message;break}
  finally{busy('')}
 }
 if(session150&&list.includes(session150.assembly.spw?.[0]))print200(session150)
 if(error)return modal('Шаблон не применён','<p class="bad">'+esc(error)+'</p>'+(done?'<p>До этого готово · '+done+'</p>':''))
 noteStatus('Шаблон применён · СП: '+done)
}
// The SPW names a form that is not found: КОМПАС would replace it with its own one for good.
function noForm200(error,again,plain){
 formDialog200('Шаблон СП не найден','<p>'+esc(error.message)+'</p>',again,'Применить шаблон и записать')
 $('body').insertAdjacentHTML('beforeend','<button type="button" id="formPlain200">Записать без шаблона</button><p class="muted">Без шаблона СП перейдёт на стандартный бланк КОМПАСа, код проекта на листе не напечатается.</p>')
 $('formPlain200').onclick=()=>{$('dlg').close();setTimeout(plain,0)}
}
