function changeDialog46(r,convert){
 if(diffs().length||drawingDrafts.has(snapshot.project))return modal('Есть правки','Сначала примените или отмените правки таблицы и чертежей.')
 const library=convert&&r.plib47
 const partName=library?r.name.replace(/[<>:"/\\|?*\x00-\x1f]+/g,'-').replace(/^[ .]+|[ .]+$/g,''):''
 const output=library?'<label class="line">Имя детали<input class="edit" id="partName46" value="'+esc(partName)+'" maxlength="246" required>.m3d</label>':''
 const html=convert?output+'<label>Результат <select id="mode46"><option value="one">Одно тело без истории</option><option value="flat" '+(library?'selected':'')+'>Без истории построения</option><option value="local">С локальными компонентами</option></select></label><p>Заменить '+r.qty+' шт. в «'+esc(data[r.parent].name)+'». Сопряжения сохранятся. После замены проверьте их в КОМПАСе. '+(library?'Сначала будет создана временная сборка. Её копия останется в Trash. Библиотека не изменится.':'Проектная A3D переместится в Trash, если на неё не останется ссылок. Ссылки вне проекта не проверяются.')+' Исполнение берётся то, что стоит в нашей сборке. В деталь переносятся свойства подсборки: наименование, обозначение, материал и остальные.</p>':
 '<label class="line">Раздел спецификации<select id="section46">'+[[20,'Детали'],[25,'Стандартные изделия'],[30,'Прочие изделия'],[35,'Материалы'],[40,'Комплекты']].map(([n,t])=>'<option value="'+n+'">'+t+'</option>').join('')+'</select></label>'+
 [['mark','Обозначение',''],['name','Наименование','required'],['kol','Кол.','required'],['note','Примечание','']].map(([k,label,req])=>'<label class="line">'+label+'<input id="spc130'+k+'" type="text" '+req+' maxlength="'+(k==='kol'?20:k==='name'?159:99)+'"'+(k==='kol'?' value="1"':'')+'></label>').join('')+
 '<label class="line">Масса всего, г<input id="spc130mass" type="number" required min="0" step="any" value="0"></label>'+
 '<p>Поля повторяют строку спецификации: что впишете, то в неё и попадёт. Например, материал: «Кол.» 390, «Примечание» мм. В сборке будет одна позиция с этой массой. Номер позиции назначит КОМПАС, когда спецификация обновится.</p>'
 // Open files are closed in KOMPAS and opened again by the program. On an error the window stays: fix it and press «Повторить».
 let running=false
 modal((convert?'Преобразовать в деталь · ':'Виртуальная позиция · ')+r.name,html+'<p class="muted">Изменятся все вхождения родительской сборки. Перед записью создаётся резервная копия. Открытые в КОМПАСе сборки менеджер закроет сам и откроет снова после операции. Несохранённые правки в них сначала сохраните.</p>',()=>{
 if(running)return false
 let args={action:convert?'convert':'virtual',uid:r.uid,stamp:snapshot.stamp,root:root.filename,mode:$('mode46')?.value}
 if(library)args.partName=$('partName46').value.trim()
 if(!convert){for(const k of ['mark','name','kol','note','mass'])args[k]=$('spc130'+k).value.trim();args.section=+$('section46').value}
 running=true;$('ok').disabled=true;$('error').textContent='';busy('Проверяю сборку…')
 ;(async()=>{
  try{
   await flushNotes()
   let res=await request('/change46',args)
   views.delete(snapshot.project);loadSnapshot(res.snapshot)
   modal('Сборка сохранена','<p>Резервная копия · '+esc(res.backup)+'</p>'+(convert?'<p>Проверьте сопряжения в КОМПАСе.</p>'+esc([res.part,res.reason,res.trash].filter(Boolean).join(' · '))+props46(res.props):res.reason?'<p class="err">'+esc(res.reason)+'</p>':'<p>Отменить добавление можно в «Истории».</p>')+(res.reopened?.length?'<p class="muted">Снова открыты в КОМПАСе · '+esc(res.reopened.join(', '))+'</p>':''))
  }catch(e){
   if($('dlg').open){$('error').textContent=e.message;$('ok').textContent='Повторить';$('ok').disabled=false}
   else modal('Не удалось выполнить операцию','<p>'+esc(e.message)+'</p>')
  }finally{running=false;busy('')}
 })()
 return false
 },convert?'Преобразовать':'Добавить')
}
// The properties of the subassembly taken into the part (copy of props46 in 17-replace-component.py).
function props46(p){
 if(!p)return ''
 return '<p>Свойства перенесены · '+(p.copied?.length?esc(p.copied.join(', ')):'нет других свойств, кроме наименования и обозначения')+'</p>'+
  (p.failed?.length?'<p class="err">Не перенеслись · '+esc(p.failed.join(', '))+'. Впишите их в детали вручную.</p>':'')
}
function formatPanel46(){
 const names={...drawTitles,...Object.fromEntries(Object.entries(cols).map(([k,v])=>[k,v[0]])),file:'Документ / чертёж',parents:'Веток'}
 const options=(value=0)=>['Авто','Слева','По центру','Справа'].map((name,i)=>'<option value="'+i+'" '+(value===i?'selected':'')+'>'+name+'</option>').join('')
 const all=key=>'<select data-all-format74="'+key+'" aria-label="Для всех столбцов"><option value="" hidden>Для всех…</option>'+options(-1)+'</select>'
 return '<details class="card74" id="formatCols74"><summary>Выравнивание и перенос текста</summary><table class="formatTable74"><thead><tr><th>Столбец</th><th>Заголовок</th><th>Строки</th><th>Перенос</th></tr></thead><tbody><tr id="formatAll74"><th>Все столбцы</th><td>'+all('head60')+'</td><td>'+all('cell60')+'</td><td><input type="checkbox" data-all-format74="wrap" aria-label="Перенос во всех столбцах"></td></tr>'+[...new Set(Object.keys(names).map(fontColumn38))].map(k=>{
 const f=look.format46?.[k]||{},title=esc(names[k]||k)
 return '<tr data-format46="'+esc(k)+'"><th>'+title+'</th><td><select data-head60 aria-label="Заголовок — '+title+'">'+options(f.h)+'</select></td><td><select data-cell60 aria-label="Строки — '+title+'">'+options(f.a)+'</select></td><td><input type="checkbox" aria-label="Перенос — '+title+'" '+(f.wrap?'checked':'')+'></td></tr>'
 }).join('')+'</tbody></table></details>'
}
function formats46(){
 let style=$('formatStyle46')||document.head.appendChild(document.createElement('style'))
 style.id='formatStyle46'
 style.textContent=Object.entries(look.format46||{}).map(([k,f])=>{
 let sel='body table tbody td[data-font-col38="'+CSS.escape(k)+'"]',a=['','left','center','right'][f.a]
 const head='body table thead th[data-font-col38="'+CSS.escape(k)+'"]'
 const align=['','left','center','right'][f.h]
 const header=align?head+'{text-align:'+align+'!important}'+head+' :is(.head,.dwTitle){justify-content:'+['','flex-start','center','flex-end'][f.h]+'!important}'+head+' :is(.head,.dwTitle)>span{flex:0 1 auto}':''
 return header+sel+','+sel+' :is(.txt,.ndText,textarea,input[type=text],.note,span:not(.branch),a){'+(a?'text-align:'+a+'!important;':'')+(f.wrap?'white-space:pre-wrap!important;overflow-wrap:anywhere;line-height:1.35!important;max-height:none!important;':'')+'}'+(a?sel+' :is(.branch,.cell){justify-content:'+['','flex-start','center','flex-end'][f.a]+'!important}':'')
 }).join('')
}
formats46()
function islands46(){
 const bar=$('toolbar'),groups=[...bar.querySelectorAll(':scope>nav')]
 const modes=document.createElement('div')
 modes.id='modeBar55'
 document.querySelector('.projectHeading59').before(modes)
 for(const group of groups)modes.append(group)
 const common=document.createElement('nav')
 common.id='common55'
 common.innerHTML='<button id="preview55" aria-pressed="false" aria-label="Предпросмотр" title="Показать или скрыть предпросмотр"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M3 5h18v14H3zM10 5v14"/><path d="M3 5h7v14H3z" fill="currentColor" fill-opacity=".35" stroke="none"/></svg></button>'
 modes.append(common)
 $('preview55').onclick=()=>{
  look.dock36=!look.dock36
  syncToolbars55();savePrefs();requestAnimationFrame(refresh36)
 }
}

// «Создать спецификацию»: a new SPW next to the assembly, linked to it and open in KOMPAS (new_spec130 in 17-take-in.py).
function newSpec130(r){
 const name=r.filename.split('\\').pop().replace(/\.a3d$/i,'.spw')
 let running=false
 modal('Создать спецификацию · '+r.name,'<p>Новая спецификация ляжет рядом со сборкой:</p><p class="muted">'+esc(name)+'</p><p>КОМПАС свяжет её со сборкой, заполнит составом и откроет. В сборку запишется ссылка на спецификацию, перед этим создаётся резервная копия сборки.</p>',()=>{
  if(running)return false
  running=true;$('ok').disabled=true;$('error').textContent='';busy('Создаю спецификацию…')
  ;(async()=>{
   try{
    await flushNotes()
    const res=await request('/change46',{action:'spec',uid:r.uid,stamp:snapshot.stamp,root:root.filename})
    views.delete(snapshot.project);loadSnapshot(res.snapshot)
    modal('Спецификация создана','<p>'+esc(res.spec)+'</p><p class="muted">Она открыта в КОМПАСе.</p>')
   }catch(e){
    if($('dlg').open){$('error').textContent=e.message;$('ok').textContent='Повторить';$('ok').disabled=false}
    else modal('Не удалось создать спецификацию','<p>'+esc(e.message)+'</p>')
   }finally{running=false;busy('')}
  })()
  return false
 },'Создать')
}
// «Создать чертёж»: a new CDW next to the model with its front view; the title block is filled by КОМПАС from the model
// (new_draw200 in 17-take-in.py). The name of the file is that of the model, with «СБ» for an assembly.
const canDraw200=r=>local&&!!r?.file&&!r.docs.length&&inProject83(r)&&(quickMatch(r,4)||quickMatch(r,5))
const drawName200=r=>{const n=baseName77(r.filename).replace(/\.[am]3d$/i,'');return (r.a?/^\S*\d\s+\S/.test(n)?n.replace(/\s+/,'СБ '):n+' СБ':n)+'.cdw'}
function newDraw200(r){
 let running=false
 modal('Создать чертёж · '+(plain150(r.name||'')||baseName77(r.filename)),'<p>Чертёж ляжет рядом с моделью:</p><p class="muted">'+esc(drawName200(r))+'</p><label class="set74"><span>Формат</span><select id="drawFormat200">'+['A4','A3','A2','A1'].map(x=>'<option'+(x===(r.a?'A3':'A4')?' selected':'')+'>'+x+'</option>').join('')+'</select></label><p>На листе будет вид спереди в подходящем масштабе. Штамп КОМПАС заполнит из модели. Остальные виды и размеры добавите сами.'+(r.a?' Строку «Сборочный чертёж» под наименованием впишите в КОМПАСе.':'')+'</p>',()=>{
  if(running)return false
  const format=$('drawFormat200').value
  running=true;$('ok').disabled=true;$('error').textContent='';busy('Создаю чертёж…')
  ;(async()=>{
   try{
    await flushNotes()
    const res=await request('/change46',{action:'draw',uid:r.uid,format,stamp:snapshot.stamp,root:root.filename})
    views.delete(snapshot.project);loadSnapshot(res.snapshot)
    modal('Чертёж создан','<p>'+esc(res.draw)+'</p><p class="muted">Он открыт в КОМПАСе.</p>')
   }catch(e){
    if($('dlg').open){$('error').textContent=e.message;$('ok').textContent='Повторить';$('ok').disabled=false}
    else modal('Не удалось создать чертёж','<p>'+esc(e.message)+'</p>')
   }finally{running=false;busy('')}
  })()
  return false
 },'Создать')
}
// «Забрать в проект»: an outside model is copied into the project and the assemblies use the copy (take_in46 in 17-take-in.py).
function outside46(r){return !!r?.file&&!inProject83(r)&&!/\\(PolynomLib|PLib_)/i.test(r.filename||'')&&/\.(m3d|a3d)$/i.test(r.filename||'')}
const projectFolder200=()=>String(snapshot.projectBase||root.filename.slice(0,root.filename.lastIndexOf('\\'))).replace(/[\\/]+$/,'')
// The folders of the project that hold its files, as paths from the folder of the project.
function folders200(){
 const base=projectFolder200()+'\\',out=new Set()
 for(const f of [...data.map(r=>r.filename),...Object.values(snapshot.files||{})])if(f&&f.toLowerCase().startsWith(base.toLowerCase())){
  const parts=f.slice(base.length).split('\\').slice(0,-1)
  for(let i=1;i<=parts.length;i++)out.add(parts.slice(0,i).join('\\'))
 }
 return [...out].sort((a,b)=>a.localeCompare(b,'ru'))
}
function takeIn46(r){
 const parent=data[r.parent],near=parent?.filename?parent.filename.replace(/\\[^\\]+$/,''):'',top=root.filename.replace(/\\[^\\]+$/,'')
 const owners=new Set(data.filter(x=>x.file&&x.filename===r.filename&&x.parent!=null).map(x=>data[x.parent]?.name)).size
 let running=false
 modal('Забрать в проект · '+r.name,'<p>Файл лежит вне папки проекта:</p><p class="muted">'+esc(r.filename)+'</p><p>Копия ляжет в папку проекта, а сборки проекта ('+owners+') будут ссылаться на копию. Исходный файл не меняется. Потом копию можно переименовать как обычный файл проекта.</p>'+
  '<label class="option"><input type="radio" name="dest46" value="'+esc(near)+'" checked> Рядом со сборкой · '+esc(near.split('\\').pop())+'</label>'+
  (top!==near?'<label class="option"><input type="radio" name="dest46" value="'+esc(top)+'"> В папку главной сборки · '+esc(top.split('\\').pop())+'</label>':'')+
  '<label class="option"><input type="radio" name="dest46" value="*"> Другая папка проекта</label><input id="destOther200" class="edit" list="destFolders200" placeholder="Например: Покупные\\Двигатели" aria-label="Папка внутри проекта" title="Путь от папки проекта. Новую папку программа создаст"><datalist id="destFolders200">'+folders200().map(x=>'<option value="'+esc(x)+'">').join('')+'</datalist>'+
  '<p class="muted">Перед записью создаётся резервная копия сборок. Открытые в КОМПАСе сборки менеджер закроет сам и откроет снова.</p>',()=>{
  if(running)return false
  let dest=document.querySelector('[name=dest46]:checked')?.value||''
  if(dest==='*'){
   const path=$('destOther200').value.trim().replaceAll('/','\\').replace(/^\\+|\\+$/g,'')
   if(!path||path.split('\\').some(x=>!x.trim()||/[<>:"|?*]|[. ]$/.test(x))){$('error').textContent='Впишите папку внутри проекта, например: Покупные\\Двигатели';$('destOther200').focus();return false}
   dest=projectFolder200()+'\\'+path
  }
  running=true;$('ok').disabled=true;$('error').textContent='';busy('Копирую и подставляю в сборки…')
  ;(async()=>{
   try{
    await flushNotes()
    const res=await request('/change46',{action:'take',uid:r.uid,stamp:snapshot.stamp,root:root.filename,dest})
    views.delete(snapshot.project);loadSnapshot(res.snapshot)
    modal('Файл в проекте','<p>'+esc(res.part)+'</p><p>Подставлен в сборки · '+esc(res.owners.join(', '))+'</p>'+(res.reopened?.length?'<p class="muted">Снова открыты в КОМПАСе · '+esc(res.reopened.join(', '))+'</p>':''))
   }catch(e){
    if($('dlg').open){$('error').textContent=e.message;$('ok').textContent='Повторить';$('ok').disabled=false}
    else modal('Не удалось забрать файл','<p>'+esc(e.message)+'</p>')
   }finally{running=false;busy('')}
  })()
  return false
 },'Забрать в проект')
 $('destOther200').oninput=$('destOther200').onfocus=()=>{document.querySelector('[name=dest46][value="*"]').checked=true}
}
