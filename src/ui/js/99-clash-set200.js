// The settings of «Пересечения» (99-clash200.js, the user's request of 2026-12-30): how the name of a screw is written, the words of fasteners, the plain
// holes that are right for a thread, the inserts, the tolerances. Common to all the projects: look.clashSet200 keeps only the sections that differ from
// clashFirst200, the depth is look.clash200. After «Сохранить» the open panels count again (the event clashSet200).
/** first: 'grip' opens it at the norm of the screws. */
function clashSettings200(first=''){
 const box=document.createElement('dialog'),num=s=>+String(s).trim().replace(',','.'),text=n=>String(n).replace('.',','),copy=x=>JSON.parse(JSON.stringify(x))
 const now=copy(clashSet200());let tol=clashTol200()
 box.className='clashSet200';box.setAttribute('aria-label','Настройки пересечений')
 const head=(key,title)=>'<h4>'+title+'<button type="button" data-reset="'+key+'">Вернуть как было</button></h4>'
 box.innerHTML='<h3>Настройки пересечений</h3><div class="body200">'
  +'<section>'+head('names','Как записан винт в названии')+'<p>{d} — размер, {P} — шаг, {L} — длина. По одному образцу в строке, первый подошедший выигрывает. М и x узнаются русские и латинские. Для «Винт 3x5» допишите {d}x{L}.</p><textarea data-list="names" rows="5" spellcheck="false" aria-label="Образцы названий"></textarea>'
  +'<label class="try200">Проверить <input data-try value="Винт М3_5" spellcheck="false"></label><output data-said></output></section>'
  +'<section>'+head('words','Слова крепежа')+'<p>Размер ищется только в названиях с этими словами. Хватит начала слова, через запятую.</p><input data-list="words" spellcheck="false" aria-label="Слова крепежа"></section>'
  +'<section>'+head('sizes','Отверстия под резьбу')+'<p>Гладкое отверстие в этих пределах считается резьбовым, винт в нём не краснеет. Если у размера несколько шагов, без шага в названии берётся верхний.</p><div class="sizes200"><table><thead><tr><th>Размер</th><th>Шаг</th><th>Отверстие от</th><th>до, мм</th><th></th></tr></thead><tbody></tbody></table></div><button type="button" data-more>Добавить строку</button></section>'
  +'<section>'+head('inserts','Резьбовые втулки')+'<p>Втулка запрессована с натягом. Слова через запятую.</p><input data-list="inserts" spellcheck="false" aria-label="Слова втулок"><label>Натяг на сторону, до <input data-num="press" inputmode="decimal"> мм</label></section>'
  +'<section>'+head('limits','Допуски')+'<label>Глубина пересечения, от <input data-num="tol" inputmode="decimal"> мм</label><label>Винт сдвинут от оси отверстия, до <input data-num="axis" inputmode="decimal"> мм</label><p>Сдвиг не бывает меньше глубины: берётся большее из двух.</p></section>'
  +'<section>'+head('grip','Зацепление винтов')+'<p>Сколько диаметров винта должно держаться в резьбе. Меньше — замечание во вкладке «Винты».</p>'+[['Сталь, титан, латунь',0],['Алюминий и прочее',1],['Пластик',2]].map(([t,i])=>'<label>'+t+', от <input data-grip="'+i+'" inputmode="decimal"> d</label>').join('')+'</section>'
  +'</div><p class="bad200" role="alert"></p><footer><button type="button" data-close>Отмена</button><button type="button" class="primary" data-save>Сохранить</button></footer>'
 document.body.append(box)
 const $$=s=>box.querySelector(s),rows=$$('tbody'),said=$$('[data-said]'),bad=$$('.bad200')
 const row=r=>'<tr>'+[0,1,2,3].map(i=>'<td><input inputmode="decimal" value="'+(r[i]==null?'':text(r[i]))+'" aria-label="'+['Размер','Шаг','Отверстие от','Отверстие до'][i]+'"></td>').join('')+'<td><button type="button" data-drop title="Убрать строку" aria-label="Убрать строку">×</button></td></tr>'
 const fill={
  names(){$$('[data-list=names]').value=now.names.join('\n')},
  words(){$$('[data-list=words]').value=now.words.join(', ')},
  sizes(){rows.innerHTML=now.sizes.map(row).join('')},
  inserts(){$$('[data-list=inserts]').value=now.inserts.join(', ');$$('[data-num=press]').value=text(now.press)},
  limits(){$$('[data-num=tol]').value=text(tol);$$('[data-num=axis]').value=text(now.axis)},
  grip(){now.grip.forEach((n,i)=>{$$('[data-grip="'+i+'"]').value=text(n)})}
 }
 /** The form as it stands: {set, tol, errors}. */
 function read(){
  const errors=[],list=(k,by)=>[...new Set($$('[data-list='+k+']').value.split(by).map(s=>s.trim()).filter(Boolean))],set={names:list('names','\n'),words:list('words',','),inserts:list('inserts',',')}
  for(const n of set.names)if(!clashForm200(n))errors.push('В образце «'+n+'» нужен один {d}')
  for(const [k,title] of [['names','образцы'],['words','слова крепежа']])if(!set[k].length)errors.push('Пусто: '+title)
  set.sizes=[]
  for(const tr of rows.rows){
   const raw=[...tr.querySelectorAll('input')].map(i=>i.value.trim())
   if(!raw.some(Boolean))continue
   const [d,p,from,to]=raw.map(num)
   // 'Infinity' is refused too.
   if([d,p,from,to].every(n=>n>0&&n<1000)&&p<d&&from<=to&&to<d)set.sizes.push([d,p,from,to]);else errors.push('Строка М'+(raw[0]||'?')+': нужны шаг и пределы отверстия меньше размера')
  }
  if(!set.sizes.length)errors.push('Пусто: таблица отверстий')
  const own=(k,title,min,max)=>{const n=num($$('[data-num='+k+']').value);if(!(n>=min&&n<=max))errors.push(title+': от '+text(min)+' до '+max+' мм');return n}
  set.press=own('press','Натяг',0,5);set.axis=own('axis','Сдвиг от оси',0,5)
  set.grip=[0,1,2].map(i=>{const n=num($$('[data-grip="'+i+'"]').value);if(!(n>0&&n<=5))errors.push('Зацепление: больше 0 и до 5 диаметров');return n})
  return {set,tol:own('tol','Глубина',.01,5),errors}
 }
 function check(){
  const {set}=read(),name=$$('[data-try]').value
  set.names=set.names.filter(clashForm200)
  const r=clashRead200(name,set),hole=r.d&&set.sizes.find(x=>Math.abs(x[0]-r.d)<.001&&Math.abs(x[1]-r.pitch)<.006)
  said.textContent=!name.trim()?'':r.d?'М'+text(r.d)+', шаг '+text(r.pitch)+(r.length?', длина '+text(r.length):'')+(hole?' · отверстие '+text(hole[2])+'–'+text(hole[3])+' мм':' · такого шага в таблице нет, пределы посчитаются сами')
   :r.unknown?'Размера М'+text(r.unknown)+' нет в таблице':r.screw?'Размер не узнан: нет подходящего образца':r.insert?'Резьбовая втулка':'Не крепёж: нет слова из списка'
  said.classList.toggle('ok200',!!r.d||!r.screw&&r.insert)
 }
 for(const k in fill)fill[k]()
 check()
 box.addEventListener('input',()=>{bad.textContent='';check()})
 box.addEventListener('click',e=>{
  const reset=e.target.closest('[data-reset]')?.dataset.reset
  if(reset){
   if(reset==='limits'){tol=.1;now.axis=clashFirst200.axis}
   else{now[reset]=copy(clashFirst200[reset]);if(reset==='inserts')now.press=clashFirst200.press}
   fill[reset]();bad.textContent='';return check()
  }
  if(e.target.closest('[data-drop]')){e.target.closest('tr').remove();return check()}
  if(e.target.closest('[data-more]')){rows.insertAdjacentHTML('beforeend',row([]));return rows.lastElementChild.querySelector('input').focus()}
  if(e.target.closest('[data-close]'))return box.close()
  if(!e.target.closest('[data-save]'))return
  const got=read()
  if(got.errors.length){bad.textContent=got.errors[0];return}
  const own={}
  for(const k in clashFirst200)if(JSON.stringify(got.set[k])!==JSON.stringify(clashFirst200[k]))own[k]=got.set[k]
  if(Object.keys(own).length)look.clashSet200=own;else delete look.clashSet200
  look.clash200=got.tol
  savePrefs();box.close();window.dispatchEvent(new Event('clashSet200'))
 })
 // The keys of the table and of «Объём» are not for this window.
 box.addEventListener('keydown',e=>e.stopPropagation())
 box.addEventListener('close',()=>box.remove())
 box.showModal();if(first){$$('[data-reset='+first+']').closest('section').scrollIntoView({block:'center'});$$('[data-grip="0"]').focus()}else $$('[data-try]').focus()
}
