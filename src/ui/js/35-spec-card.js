// Карточка спецификации: меню строки спецификации → POST /specCard170 (18-spec-card.py).
// Shows the attached documents of the SPW; the assembly drawing (СБ) of its assembly is attached or detached here.
const specCardTitle170='Карточка спецификации'
// A file of the card: its name opens the menu of files, the folder stands under it.
function filePlace200(path){
 const dir=path.slice(0,Math.max(0,path.lastIndexOf('\\'))),base=projectFolder200(),low=dir.toLowerCase(),top=base.toLowerCase(),inside=low===top||low.startsWith(top+'\\')
 return {inside,text:low===top?'папка проекта':inside?dir.slice(base.length+1):dir}
}
function cardFile200(f,more=''){
 if(f.inner)return '<div class="cardFile200"><span>'+esc(f.name)+'</span><small class="muted">модель внутри сборки, отдельного файла нет</small></div>'
 return '<div class="cardFile200"><span><button type="button" class="plain" data-cardfile200="'+esc(f.path)+'" title="'+esc(f.path)+'">'+esc(f.name)+'</button>'+(f.exists===false?' <b class="bad">файла нет</b>':'')+more+'</span><small class="muted">'+esc(filePlace200(f.path).text)+'</small></div>'
}
const sheetKinds200={spec:'спецификация',reg:'лист регистрации изменений',other:'другой бланк','':''}
function cardForm200(r){
 const f=r.form,name=f.path.split('\\').pop(),change=' <button type="button" data-cardform200>'+(f.own&&!f.found?'Указать бланк…':'Сменить…')+'</button>'
 if(!f.own)return '<p>Стандартный бланк КОМПАСа'+(name?' «'+esc(name)+'»':'')+'. Графы для кода проекта в нём нет.'+change+'</p>'
 return cardFile200({name,path:f.path,exists:f.found})+'<p>'+(f.found?'Свой бланк, файл на месте.':'<span class="bad">КОМПАС открывает СП в стандартном бланке, код проекта не печатается.</span>')+change+'</p>'
}
function cardSheets200(r,bare=false){
 const runs=[]
 r.sheets.forEach((s,i)=>{const last=runs.at(-1),t=[s.format.replace('A','А'),sheetKinds200[s.kind]].filter(Boolean).join(' · ');if(last?.t===t)last.to=i+1;else runs.push({t,from:i+1,to:i+1})})
 return '<ul class="cardList200">'+runs.map(x=>'<li>'+(x.to>x.from?'Листы '+x.from+'–'+x.to:'Лист '+x.from)+' · '+esc(x.t)+'</li>').join('')+'</ul>'+
  (bare?'':r.pdf?'<p class="muted">PDF</p>'+cardFile200({name:r.pdf.path.split('\\').pop(),path:r.pdf.path,exists:r.pdf.exists}):'<p class="muted">PDF ещё не выпущен</p>')
}
// The rows by the sections of the specification, each with the files attached to it.
function cardRows200(r){
 return sections150.map(([n,title])=>{
  const rows=r.rows.filter(x=>x.section===n)
  if(!rows.length)return ''
  const files=rows.reduce((k,x)=>k+x.docs.filter(f=>!f.inner).length,0),lost=rows.reduce((k,x)=>k+x.docs.filter(f=>!f.exists).length,0)
  return '<details'+(lost||r.rows.length<=12||n===5?' open':'')+'><summary><b>'+title+'</b> <span class="muted">строк '+rows.length+' · файлов '+files+'</span>'+(lost?' <span class="bad">нет на месте '+lost+'</span>':'')+'</summary>'+
   rows.map(x=>'<div class="cardRow200"><span>'+esc(x.pos)+'</span><div><div>'+esc(factText200([x.mark,x.name].filter(Boolean).join(' ')))+'</div>'+(x.docs.length?x.docs.map(f=>cardFile200(f)).join(''):'<small class="muted">файлов нет</small>')+'</div></div>').join('')+'</details>'
 }).join('')||'<p class="muted">Строк нет</p>'
}
function specCardBody170(r,note=''){
 const kind=l=>l.kind==='a3d'?'Сборка':l.kind==='cdw'?(l.sb?'Сборочный чертёж':'Чертёж'):'Документ'
 const links=r.links.length?r.links.map(l=>'<div class="card170"><span class="kind170">'+esc(kind(l))+'</span> <span title="'+esc(l.path)+'">'+esc(l.name)+'</span>'+
  (l.exists?'':' <span class="bad">нет файла</span>')+(l.other?' <span class="bad" title="'+esc(l.other)+'">от другой сборки</span>':'')+(l.kind==='cdw'?' <button type="button" data-detach170="'+esc(l.path)+'">Отвязать</button>':'')+'</div>').join(''):'<p class="muted">Нет подключённых документов</p>'
 // The drawing of an upper assembly refers to this model as well: it is offered apart (sb_other200).
 const own200=r.candidates.filter(c=>!c.other),free=own200.filter(c=>!c.linked),others=r.candidates.filter(c=>c.other&&!c.linked)
 const offer=c=>'<div class="card170"><span title="'+esc(c.path)+'">'+esc(c.name)+'</span> <button type="button" class="'+(c.other?'':'primary')+'" data-attach170="'+esc(c.path)+'">Привязать</button></div>'
 const sb=(own200.length?free.length?free.map(offer).join(''):'<p class="muted">Сборочный чертёж уже привязан.</p>'
  :'<p class="muted">У сборки нет сборочного чертежа: CDW с «СБ» в имени рядом с моделью.</p>')+
  (others.length?'<details><summary class="muted">Чертежи других сборок · '+others.length+'</summary>'+others.map(offer).join('')+'</details>':'')
 const own=r.links.find(l=>l.kind==='a3d'),same=own&&own.path.toLowerCase()===(r.assembly.file||'').toLowerCase()
 return '<h3>Файл СП</h3>'+cardFile200({name:r.name,path:r.path})+(r.live?'<p class="warn">СП открыта в КОМПАСе с несохранёнными правками, показано то, что в ней сейчас.</p>':'')+
  '<h3>Сборка</h3><p><b>'+esc([r.assembly.mark,r.assembly.name].filter(Boolean).join(' · '))+'</b></p>'+(r.assembly.file?cardFile200({name:r.assembly.file.split('\\').pop(),path:r.assembly.file}):'')+
  (!own?'<p class="bad">СП не подключена к сборке.</p>':same?'':'<p class="bad">СП подключена к другой сборке:</p>'+cardFile200({name:own.name,path:own.path,exists:own.exists}))+
  (r.cells?'<h3>Штамп</h3><p><label>Перв. примен.<input class="edit" id="cardFirst200" maxlength="250" autocomplete="off" value="'+esc(r.cells[25])+'"></label>'+
   (r.parent&&r.parent!==r.cells[25]?' <button type="button" id="cardParent200" title="Обозначение сборки, в которую входит эта">Подставить '+esc(r.parent)+'</button>':'')+
   '</p><p><label>Код проекта<input class="edit" id="cardCode200" maxlength="250" autocomplete="off" value="'+esc(r.cells[1500])+'"></label></p><p><button type="button" class="primary" id="cardWrite200" disabled>Записать в СП</button></p>':'')+
  '<h3>Шаблон</h3>'+cardForm200(r)+'<h3>Листы · '+r.sheets.length+'</h3>'+cardSheets200(r)+
  '<h3>Подключены ко всей СП</h3>'+links+'<h3>Сборочный чертёж сборки</h3>'+sb+
  '<h3>Подключены к строкам</h3><p><button type="button" data-cardlinks200>Исправить связи…</button></p>'+cardRows200(r)+
  '<p class="muted">Перед записью делается резервная копия SPW. Документы в КОМПАСе с несохранёнными правками не трогаются.</p>'+
  (note?'<p>'+note+'</p>':'')+'<p id="cardError170" class="bad"></p>'
}
async function specCard170(key,action='info',cdw=''){
 if(action==='info')modal(specCardTitle170,'<p class="muted">Читаю спецификацию…</p>',null)
 const mine=()=>$('heading').textContent===specCardTitle170
 for(const b of $('body').querySelectorAll('button'))b.disabled=true
 if(action!=='info')busy(action==='attach'?'Привязываю чертёж…':'Отвязываю чертёж…')
 try{
  const r=await request('/specCard170',{spw:key,action,cdw,stamp:snapshot.stamp})
  const note=action==='attach'?'Чертёж привязан. Резервная копия · '+esc(r.backup):action==='detach'?'Чертёж отвязан. Резервная копия · '+esc(r.backup):''
  if(mine()){$('body').innerHTML=specCardBody170(r,note);bindCard170(key,r.cells)}
 }catch(error){
  if(!mine())return
  if($('cardError170')){$('cardError170').textContent=error.message;for(const b of $('body').querySelectorAll('button'))b.disabled=false}
  else $('body').innerHTML='<p class="bad">'+esc(error.message)+'</p>'
 }finally{if(action!=='info')busy('')}
}
function bindCard170(key,cells){
 bindStamp200(key,cells)
 const owner=data.find(r=>r.spw?.includes(key))
 for(const b of $('body').querySelectorAll('[data-cardfile200]'))b.onclick=e=>{
  const path=b.dataset.cardfile200,low=path.toLowerCase(),k=Object.keys(snapshot.files).find(k=>snapshot.files[k].toLowerCase()===low)
  k?fileMenu200(e,[k]):openMenu(e,b.textContent,[['Копировать путь',()=>copyPaths90([path])]])
 }
 for(const b of $('body').querySelectorAll('[data-cardform200]'))b.onclick=()=>askForm200([key])
 for(const b of $('body').querySelectorAll('[data-cardlinks200]'))b.onclick=()=>owner&&links200(owner)
 for(const b of $('body').querySelectorAll('[data-attach170]'))b.onclick=()=>specCard170(key,'attach',b.dataset.attach170)
 for(const b of $('body').querySelectorAll('[data-detach170]'))b.onclick=()=>specCard170(key,'detach',b.dataset.detach170)
}
function bindStamp200(key,cells){
 const button=$('cardWrite200'),fields={25:$('cardFirst200'),1500:$('cardCode200')}
 if(!button)return
 const patch=()=>Object.fromEntries(Object.entries(fields).filter(([k,el])=>el.value.trim()!==cells[k]).map(([k,el])=>[k,{from:cells[k],to:el.value.trim()}]))
 const check=()=>{button.disabled=!Object.keys(patch()).length}
 for(const el of Object.values(fields))el.oninput=check
 if($('cardParent200'))$('cardParent200').onclick=()=>{fields[25].value=$('cardParent200').textContent.replace('Подставить ','');check()}
 button.onclick=async()=>{
  button.disabled=true;$('cardError170').textContent=''
  try{
   const r=await writeStamp200(key,patch())
   await specCard170(key)
   if($('cardError170'))$('cardError170').insertAdjacentHTML('beforebegin','<p>Штамп записан. Резервная копия · '+esc(r.backup)+(r.hint?'<br>'+esc(r.hint):'')+'</p>')
   // The open sheet of this specification takes the new print.
   if(session150?.assembly.spw?.[0]===key)print200(session150)
  }catch(error){if($('cardError170')){$('cardError170').textContent=error.message;check()}}
 }
}
