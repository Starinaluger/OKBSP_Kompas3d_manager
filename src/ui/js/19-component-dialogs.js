function changeDialog46(r,convert){
 if(diffs().length||drawingDrafts.has(snapshot.project))return modal('Есть правки','Сначала примените или отмените правки таблицы и чертежей.')
 const html=convert?'<label>Результат <select id="mode46"><option value="one">Одно тело без истории</option><option value="flat">Без истории построения</option><option value="local">С локальными компонентами</option></select></label><p>Заменить '+r.qty+' шт. в «'+esc(data[r.parent].name)+'». Сопряжения сохранятся. После замены проверьте их в КОМПАСе. Для PLib в Trash сохранится копия узла. Проектная A3D переместится в Trash, если на неё не останется ссылок. Ссылки вне проекта не проверяются.</p>':
 ['Наименование','Обозначение','Масса одной позиции, г','Длина одной позиции, мм','Количество'].map((label,i)=>'<label class="line">'+label+'<input id="v46'+i+'" '+(i<2?'type="text" '+(i?'':'required'):'type="number" required min="'+(i===4?1:0)+'" step="'+(i===4?1:'any')+'" value="'+(i===4?1:0)+'"')+'></label>').join('')+'<p>Длина войдёт в наименование. Масса задаётся вручную.</p>'
 modal((convert?'Преобразовать в деталь · ':'Виртуальная позиция · ')+r.name,html+'<p class="muted">Изменятся все вхождения родительской сборки. Перед записью создаётся резервная копия. Закройте связанные сборки в КОМПАСе.</p>',()=>{
 let args={action:convert?'convert':'virtual',uid:r.uid,stamp:snapshot.stamp,root:root.filename,mode:$('mode46')?.value}
 if(!convert)['name','mark','mass','length','qty'].forEach((k,i)=>args[k]=$('v46'+i).value)
 setTimeout(()=>task('Проверяю сборку…',async()=>{
 let res=await request('/change46',args)
 views.delete(snapshot.project);loadSnapshot(res.snapshot)
 modal('Сборка сохранена','<p>Резервная копия · '+esc(res.backup)+'</p>'+(convert?'<p>Проверьте сопряжения в КОМПАСе.</p>'+esc([res.reason,res.trash].filter(Boolean).join(' · ')):''))
 }),0)
 },convert?'Преобразовать':'Добавить')
}
function formatPanel46(){
 const names={...drawTitles,...Object.fromEntries(Object.entries(cols).map(([k,v])=>[k,v[0]])),file:'Документ / чертёж',parents:'Веток'}
 const options=(value=0)=>['Авто','Слева','По центру','Справа'].map((name,i)=>'<option value="'+i+'" '+(value===i?'selected':'')+'>'+name+'</option>').join('')
 const labels60='<details><summary>Показ обозначений</summary><label><input id="fullIndex60" type="checkbox" '+(fullFile?'checked':'')+'> Показывать полное имя файла в режиме внутреннего индекса</label><div><label><input id="internalName63" type="checkbox" '+(look.internalName63?'checked':'')+'> Показывать наименование второй строкой для внутреннего индекса</label></div><div><label><input id="decimalName63" type="checkbox" '+(look.decimalName63?'checked':'')+'> Показывать наименование второй строкой для децимального номера</label></div></details>'
 return labels60+'<details><summary>Выравнивание и перенос текста</summary><div style="max-height:240px;overflow:auto">'+[...new Set(Object.keys(names).map(fontColumn38))].map(k=>{
 const f=look.format46?.[k]||{}
 return '<div class="line" data-format46="'+esc(k)+'"><span style="flex:1">'+esc(names[k]||k)+'</span><label>Заголовок <select data-head60>'+options(f.h)+'</select></label><label>Строки <select data-cell60>'+options(f.a)+'</select></label><label><input type="checkbox" '+(f.wrap?'checked':'')+'> Перенос</label></div>'
 }).join('')+'</div></details>'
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
 common.innerHTML='<button id="preview55" aria-pressed="false">Предпросмотр</button>'
 modes.append(common)
 common.append(bar46)
 $('preview55').onclick=()=>{
  look.dock36=!look.dock36
  syncToolbars55();savePrefs();requestAnimationFrame(refresh36)
 }
 align42()
}
