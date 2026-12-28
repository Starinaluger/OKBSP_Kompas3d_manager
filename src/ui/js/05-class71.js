// «Классификатор ЕСКД»: class 71 by the fields of this file, flat parts of 741 by panel74 (05-class74.js).
// The export file contains one result. Registration numbers belong to the bureau.
function parseExport71(text){
 const hits=[...text.matchAll(/(?:^|[^0-9])([0-9]{6})(?![0-9])/g)]
 if(hits.length!==1||!/^7[14][1-9]/.test(hits[0][1]))throw Error('Выберите TXT с одним кодом детали класса 71 или 74')
 return hits[0][1]
}
function bindClass71(box,rows,project){
 const byFile=new Map()
 let active=null
 for(const r of rows){
  if(r.excluded||!r.file||!inProject83(r)||!/\.(m3d|a3d)$/i.test(r.filename))continue
  const prev=byFile.get(r.file)
  if(!prev||(!r.emb&&prev.emb))byFile.set(r.file,r)
  if(!active&&selected.has(r.id))active=r
 }
 if(active)byFile.set(active.file,active)
 // Parts first: the program measures them. An assembly has only the tree and its drawing.
 const asm=r=>/\.a3d$/i.test(r?.filename||'')
 const models=[...byFile.values()].sort((a,b)=>asm(a)-asm(b)),parts=models.filter(r=>!asm(r)).length
 const options=(from,to)=>models.slice(from,to).map((r,i)=>'<option value="'+(from+i)+'">'+esc(label(r))+'</option>').join('')
 const label=r=>[shortIndex(r)||r.idx||r.filename.split(/[\\/]/).pop(),r.name].filter(Boolean).join(' · ')
 const choices=(name,items)=>'<select class="edit" id="'+name+'71" name="'+name+'">'+items.map((s,i)=>'<option value="'+(i+1)+'">'+s+'</option>').join('')+'</select>'
 box.insertAdjacentHTML('beforeend',`<div class="window74"><aside class="parts74" aria-label="Открытые детали"><h4>Детали</h4><div></div></aside><div class="main74"><div class="top74">
 <div class="line"><select class="edit" name="model" aria-label="Деталь или сборка">${(parts?'<optgroup label="Детали">'+options(0,parts)+'</optgroup>':'')+(parts<models.length?'<optgroup label="Сборки">'+options(parts)+'</optgroup>':'')||'<option value="">Модель не выбрана</option>'}</select>
 <button type="button" class="primary" name="run" title="Измерить копию модели в отдельном КОМПАСе и подобрать код">Определить по модели</button>
 <button type="button" name="step" title="Только тела вращения: сравнить через временный STEP, без условной резьбы">Через STEP</button>
 <button type="button" name="open" title="Код из TXT программы Classifier: Сохранять код в текстовый файл">Из TXT…</button><input type="file" accept=".txt" hidden name="txt"></div>
 <div class="line result74"><input class="edit" name="prefix" aria-label="Код организации" value="АШСД" maxlength="4"><b data-code>—</b><button type="button" name="copy" disabled>Копировать для бюро</button><span class="muted" data-ref></span><small role="status"></small></div></div>
 <div class="split74"><section class="part74" aria-label="Чертёж">
 <figure data-drawing></figure>
 </section><section class="nav74" aria-label="Классификатор"></section></div></div></div>`)
 // The signs stand under the picture of the group: they are small, and the drawing takes the whole height.
 const nav=guideNav74(box.querySelector('.nav74'),picked=>{
  sayWhy(picked);wide(false)
  rev++
  code=picked.length===6?picked:'';out.textContent=picked.length>1?picked.padEnd(6,'_'):'—';el('copy').disabled=!code
  const other=known.length&&!known.some(c=>c.startsWith(picked)||picked.startsWith(c))?' По модели — '+known.join(' или ')+'.':''
  msg.textContent=(code?'Код выбран вами.':picked.length>1?'Выберите следующую ступень в дереве.':'')+other
  keep({at:picked,picked:true})
 })
 box.querySelector('.facts74').innerHTML=` <div data-executions hidden></div>
 <div class="use74" hidden></div>
 <div class="why74" hidden></div>
 <div class="line" data-signs><b>Признаки</b><span class="modes74" role="group" aria-label="Признаки"><button type="button" data-mode="auto" aria-pressed="true" title="Программа сама отличит тело вращения от плоской детали">По модели</button><button type="button" data-mode="71" aria-pressed="false" title="Ввести размеры и признаки тела вращения">Ввести: вращение</button><button type="button" data-mode="74" aria-pressed="false" title="Ввести размеры и признаки плоской детали">плоская</button></span></div>
  <div data-panel="71" hidden>
 <div class="line sizes74"><label title="Длина, мм">L <input class="edit" type="number" step="any" name="length"></label><label title="Наружный диаметр, мм">D <input class="edit" type="number" step="any" name="diameter"></label><span class="muted" data-ratio></span></div>
 <div class="signs74"><label for="shape71">Наружная поверхность</label>${choices('shape',['Гладкая, без резьбы','Гладкая, с резьбой','Ступенчатая односторонняя, без резьбы','Ступенчатая двухсторонняя, без резьбы','Ступенчатая, с резьбой','С закрытыми уступами, без резьбы','С закрытыми уступами, с резьбой'])}
 <label for="bore71">Центральное отверстие</label>${choices('bore',['Нет','Глухое, без резьбы','Глухое, с резьбой','Сквозное гладкое, без резьбы','Сквозное ступенчатое, без резьбы','Сквозное, с резьбой'])}</div>
 <div class="line"><label><input type="checkbox" name="holes"> Отверстия вне оси детали</label><label><input type="checkbox" name="slots"> Пазы и/или шлицы на наружной поверхности</label><label><input type="checkbox" name="end"> Кольцевые пазы на торцах</label></div>
 </div>
 <div data-panel="74" hidden></div>`
 const el=n=>box.querySelector('[name="'+n+'"]'),out=box.querySelector('[data-code]'),msg=box.querySelector('[role=status]'),ratio=box.querySelector('[data-ratio]')
 const fields=['length','diameter','shape','bore','holes','slots','end']
 let rev=0,code='',current=null,mode71='auto'
 const flat=panel74(box.querySelector('[data-panel="74"]'),()=>update('manual'))
 const drawing=classDrawing(box.querySelector('[data-drawing]'))
 box.addEventListener('toggle',()=>{if(box.open){drawing(row());nav.wake()}})
 const ref=box.querySelector('[data-ref]'),mark=()=>current?.mark||row()?.mark||'',own=()=>{const c=/(?:^|\.)(\d{6})(?:\.|$)/.exec(mark())?.[1]||'';return class74(c)?c:''}
 let known=[]
 // The open parts stand on the left, as «Избранное» of the explorer (the user's request of 2026-12-28). The files and the chosen steps are kept
 // in the browser part of the program, what was measured only while the window lives.
 const store=()=>{try{return JSON.parse(localStorage.okbspClassParts||'{}')}catch{return {}}}
 const tabs71=(store()[project]||[]).filter(t=>byFile.has(t.f)),measured=new Map(),side=box.querySelector('.parts74>div')
 const tab=()=>tabs71.find(t=>t.f===row()?.file)
 function keepTabs(){const all=store(),own=tabs71.filter(t=>!byFile.get(t.f)?.outside);if(own.length)all[project]=own;else delete all[project];try{localStorage.okbspClassParts=JSON.stringify(all)}catch{}}
 function keep(more){
  if(!row())return
  let t=tab()
  if(!t){t={f:row().file};tabs71.push(t)}
  Object.assign(t,more);keepTabs();paintTabs()
 }
 function paintTabs(){
  side.innerHTML=tabs71.map((t,i)=>{
   const r=byFile.get(t.f),mark=shortIndex(r)||r.idx||r.filename.split(/[\\/]/).pop(),now=t.f===row()?.file
   return '<div class="tab74"'+(now?' data-now':'')+'><button type="button" class="plain" data-part="'+i+'"'+(now?' aria-current="true"':'')+' title="'+esc(label(r))+'"><b>'+esc(mark)+'</b><span>'+esc(r.name||'')+'</span><small'+(t.at?.length===6?'':' class="muted"')+'>'+(t.at?.length>1?t.at.padEnd(6,'_'):'код не выбран')+'</small></button><button type="button" class="plain" data-shut="'+i+'" title="Убрать из списка" aria-label="Убрать из списка">'+'×</button></div>'
  }).join('')
  side.querySelector('[data-now]')?.scrollIntoView({block:'nearest'})
 }
 side.onclick=e=>{
  const shut=e.target.closest('[data-shut]'),b=e.target.closest('[data-part]')
  if(shut){
   const i=+shut.dataset.shut,now=tabs71[i]===tab()
   measured.delete(tabs71[i].f)
   const gone=byFile.get(tabs71[i].f)
   tabs71.splice(i,1);keepTabs()
   const next=tabs71[Math.min(i,tabs71.length-1)]
   if(now&&next)turnTo(next.f);else if(now&&gone?.outside){el('model').value='';select();paintTabs()}else paintTabs()
   if(gone?.outside)forget(gone)
  }else if(b&&tabs71[+b.dataset.part]!==tab())turnTo(tabs71[+b.dataset.part].f)
 }
 // Another part: what was measured and what was chosen for it comes back.
 function turnTo(f){
  const i=models.findIndex(m=>m.file===f)
  if(i<0)return
  el('model').value=String(i);nav.fresh();select()
  const was=measured.get(f),t={...tab()}
  if(was){setMode(was.mode);select();if(was.result.embodiments)displayItems(was.result.embodiments,was.by);show(was.shown||was.result,was.by);if(was.use==='741'&&base?.features.kind===74){if(!t.picked)plain()}else if(was.use&&base)applyUse(was.use)}
  if(t.at&&(t.picked||!was))nav.pick(t.at)
 }
 // Why this code: the server says it beside the rules (why71, why74). A step chosen by hand has no reasons of the program.
 const whyBox=box.querySelector('.why74');let why=[]
 function sayWhy(at=''){
  whyBox.hidden=!why.length||!!at&&!known.some(c=>c.startsWith(at))
  whyBox.innerHTML=why.length?'<b>Почему '+esc(known.length>1?known.join(' или '):known[0]||'')+'</b><div>'+why.map(([c,t])=>'<b>'+esc(c)+'</b><span>'+esc(t)+'</span>').join('')+'</div>':''
 }
 // «Что это за деталь?»: cards for a part of class 73, one line «Другое» for a flat one. A click chooses, the second click takes it back.
 const useBox=box.querySelector('.use74');let use='',base=null
 const wide=on=>box.querySelector('.nav74').classList.toggle('ask74',!!on)
 function paintUse(){
  const f=base?.features,whole=f?.kind===73,coil=f?.kind===753
  useBox.hidden=!f||![73,74,753].includes(f.kind)
  if(useBox.hidden)return
  const title=current?.name||row()?.name||'',hint=c=>USES74[c].word.test(title),first=l=>[...l].sort((a,b)=>hint(b)-hint(a)),on=c=>' data-use="'+c+'" aria-pressed="'+(use===c)+'"'
  // A flat part may be thick or long: then «плоская» has to be confirmed too.
  const cards=whole?first(['733','731','732','735']):[],line=coil?first(['press','pull','turn']):whole?['743','754','741']:[...(f.doubt?.use?['741']:[]),...first(['743','754','733'])]
  useBox.innerHTML=(whole?'<b>Что это за деталь?</b><div class="uses74">'+cards.map(c=>{const u=USES74[c];return '<button type="button" class="step74"'+on(c)+'>'+guideImg74(u.pic)+'<span><b>'+c+'</b> '+u.name+(hint(c)?'<em class="model74">по названию</em>':'')+'<small class="muted">'+u.say+'</small></span></button>'}).join('')+'</div>':'')+
   '<div class="line"><span class="muted">'+(coil?'Пружина:':f.doubt?.use?'Назначение:':'Другое:')+'</span>'+line.map(c=>'<button type="button"'+on(c)+(hint(c)?' title="Подходит по названию"':'')+'>'+USES74[c].short+' '+(USES74[c].num||c)+(hint(c)?'<em class="model74">по названию</em>':'')+'</button>').join('')+'</div>'
 }
 // The table of the executions tells the codes of the chosen purpose.
 function useTable(){
  const items=measured.get(row()?.file)?.result.embodiments||[]
  for(const b of table.querySelectorAll('[data-emb]')){
   const x=items[+b.dataset.emb],u=use&&x?.features?.purposes?.[use],cell=b.querySelector('b')
   if(cell&&x)cell.textContent=(u||x).code||((u||x).variants||[]).map(v=>v.code).join(' / ')||(u||x).mask||''
  }
 }
 function applyUse(c){
  use=c;useTable()
  const f=base.features,u=c&&(f.purposes?.[c]||{code:'',mask:c+'___',variants:[],why:[[c,'назначение выбрано вами: '+USES74[c].short]]})
  if(!c){show(base,'use');return}
  panel('');code=u.code;put(code||u.mask,code||!u.variants.length?null:u.variants.map(v=>v.code),u.why)
  el('copy').disabled=!code;wide(f.kind===73);paintUse()
  msg.textContent=code?'':u.variants.length?'Возможны коды '+u.variants.map(v=>v.code).join(' и ')+'. Щёлкните нужный в дереве.':'Дальше выберите ступень в дереве.'
 }
 // «плоская» is said by the user: the code of 741 stands without a question.
 function plain(){use='';flat.use('plain');panel(74);useTable();update('manual')}
 useBox.onclick=e=>{
  const c=e.target.closest('[data-use]')?.dataset.use
  if(!c)return
  rev++
  const was=measured.get(row()?.file)
  if(c==='741'&&base.features.kind===74){if(was)was.use=c;plain()}
  else{applyUse(use===c?'':c);if(was)was.use=use;keep({at:code||(use?out.textContent.replace(/_+$/,''):''),picked:false})}
  useBox.querySelector('[data-use="'+c+'"]')?.focus()
 }
 // The number and the way to it change together.
 function put(text,list,reasons){
  out.textContent=text
  known=(list||[text]).map(c=>c.replace(/_+$/,'')).filter(c=>/^7\d+$/.test(c))
  why=reasons||[];sayWhy()
  nav.show({found:known,own:own()})
 }
 function panel(kind){for(const p of box.querySelectorAll('[data-panel]'))p.hidden=p.dataset.panel!==String(kind)}
 function setMode(m){
  mode71=m
  for(const b of box.querySelectorAll('[data-mode]'))b.setAttribute('aria-pressed',String(b.dataset.mode===m))
  el('step').hidden=m==='74'
 }
 const table=box.querySelector('[data-executions]')
 const mm=n=>String(n).replace('.',',')
 function displayItems(items,mode){
  const word=x=>x.code||(x.variants||[]).map(v=>v.code).join(' / ')||x.mask||'',is74=x=>[73,74,745].includes(x.features?.kind)
  const lists=items.filter(x=>x.features).map(x=>x.code?[x.code]:(x.variants||[]).map(v=>v.code)).filter(l=>l.length)
  const different=lists.some(a=>lists.some(b=>!a.some(c=>b.includes(c)))),flats=items.some(is74),rounds=items.some(x=>x.features&&!is74(x))
  const head=flats&&rounds?['L, мм','B / Ø, мм','H / L:D']:flats?['L, мм','B, мм','H, мм']:['L, мм','D, мм','L/D']
  table.hidden=items.length<2
  if(table.hidden)return
  table.innerHTML='<strong>'+(different?'Разные коды по геометрии · проверьте общее обозначение':'Исполнения · '+items.length)+'</strong>'+
   '<div class="embHead71"><span>Исполнение</span>'+head.map(h=>'<span>'+h+'</span>').join('')+'<span>Код ЕСКД</span></div>'+
   items.map((x,i)=>{
    const f=x.features
    return '<button type="button" data-emb="'+i+'"><span>'+esc(x.mark||('№ '+(x.index+1)))+'</span>'+
     (f&&is74(x)?'<span>'+mm(f.length)+'</span><span>'+mm(f.width)+'</span><span>'+mm(f.height)+'</span><b>'+esc(word(x))+'</b>':f?'<span>'+mm(f.length)+'</span><span>'+mm(f.diameter)+'</span><span>'+mm((f.length/f.diameter).toFixed(3))+'</span><b>'+esc(word(x))+'</b>':'<span class="embError71">'+esc(x.error)+'</span>')+'</button>'
   }).join('')
  table.onclick=e=>{
   const b=e.target.closest('[data-emb]')
   if(!b)return
   const chosen=use
   reset();show(items[+b.dataset.emb],mode)
   if(measured.has(row().file))measured.get(row().file).shown=items[+b.dataset.emb]
   if(chosen&&base)applyUse(chosen);else useTable()
  }
 }
 const row=()=>el('model').value===''?undefined:models[+el('model').value]
 function reset(){
  rev++;code='';out.textContent='—';el('copy').disabled=true;ratio.textContent=''
 }
 function select(){
  reset()
  current=null;base=null;use='';paintUse();wide(false);table.hidden=true;table.replaceChildren();table.onclick=null
  for(const name of fields){const e=el(name);if(e.type==='checkbox')e.checked=false;else e.value=e.tagName==='SELECT'?'1':''}
  const whole=asm(row())
  box.querySelector('[data-signs]').hidden=whole
  flat.clear();panel(whole||mode71==='auto'?'':mode71)
  el('end').disabled=false
  el('step').disabled=el('run').disabled=el('open').disabled=!row()||whole
  ref.textContent=row()?.mark?'В обозначении '+row().mark:''
  msg.textContent=!row()?'':whole?'Код сборки выберите в дереве.':mode71==='auto'?'Нажмите «Определить по модели» или выберите ступень в дереве.':mode71==='74'?'Введите размеры и признаки плоской детали.':'Введите размеры и признаки цилиндрической детали.'
  known=[];why=[];sayWhy();nav.show({own:own(),at:whole||mode71==='auto'?own().slice(0,5):mode71==='71'?'71':'741'})
  if(box.open)drawing(row())
  if(row())keep({})
 }
 async function update(mode,wanted){
  reset()
  const seq=rev,params={}
  try{
   if(mode==='model'||mode==='step'){
    params.emb=wanted??(Number(row().emb)||0)
    params.method=mode==='step'?'step':'tree'
    params.mode=mode==='step'?'71':mode71
    params.file=row().file;params.project=project
    msg.textContent='Проверяю все исполнения на копии в отдельном процессе КОМПАСа…'
   }else if(mode==='txt'){
    const file=el('txt').files[0]
    if(!file||file.size>65536)throw Error('Нужен небольшой TXT с одним кодом')
    const bytes=new Uint8Array(await file.arrayBuffer())
    if(seq!==rev)return
    const enc=bytes[0]===254?'utf-16be':bytes[0]===255||bytes[1]===0?'utf-16le':'utf-8'
    params.code=parseExport71(new TextDecoder(enc).decode(bytes))
   }else if(!box.querySelector('[data-panel="74"]').hidden){
    params.features=flat.read()
    if(!params.features){why=[];sayWhy();msg.textContent='Для кода нужны размеры. Нажмите «Определить по модели», программа измерит деталь сама, или введите L, B и H. Ширина не больше длины.';return}
   }else{
    params.features={}
    for(const n of fields){const e=el(n);params.features[n]=e.type==='checkbox'?e.checked:Number(e.value)}
    if(!params.features.length||!params.features.diameter){why=[];sayWhy();msg.textContent='Укажите длину и диаметр';return}
   }
   const from=row(),result=from?.outside&&(mode==='model'||mode==='step')?await measureOutside71(from,params):await request('/class71',params)
   if(seq!==rev||!box.isConnected||snapshot.project!==project)return
   if(from?.outside&&result.embodiments&&adopted(from,result,mode))return
   if(result.embodiments)displayItems(result.embodiments,mode)
   show(result,mode)
   if(from?.outside&&!/[.]m3d$/i.test(from.filename)&&!result.error)msg.textContent+=' В STEP нет резьбы, отметьте её сами.'
   if(mode!=='manual')measured.set(row().file,{result,by:mode,mode:mode71})
   keep({at:code||'',picked:false})
  }catch(e){if(seq===rev){why=[];sayWhy();msg.textContent=e.message}}
 }
 function show(result,mode){
   base=result.features?result:null;use='';paintUse();wide(result.features?.kind===73)
   if(result.index!==undefined){
    current=result
    for(const b of table.querySelectorAll('[data-emb]'))b.setAttribute('aria-pressed',String(+b.dataset.emb===current.index))
    ref.textContent=current.mark?'В обозначении '+current.mark:''
   }
   if(result.error){
    flat.clear();panel(mode71==='auto'?'':mode71)
    for(const n of fields){const e=el(n);if(e.type==='checkbox')e.checked=false;else e.value=e.tagName==='SELECT'?'1':''}
    el('end').disabled=false
    const bent=/подкласс 745/.test(result.error)
    if(bent)put(PURPOSE74.bent[0],null,[['745','изогнута из листа']]);else{known=[];why=[];sayWhy();nav.show({own:own(),at:own().slice(0,5)})}
    msg.textContent=(bent?'Гнутая деталь из листа, подкласс 745. Дальше выберите ступень в дереве.':result.error+(/[.!?]$/.test(result.error)?'':'.')+' Код можно выбрать в дереве.')
    return
   }
   if(result.features?.kind===74){show74(result);return}
   if([73,753].includes(result.features?.kind)){
    panel('');code='';put(result.mask,null,result.why);el('copy').disabled=true
    msg.textContent=result.features.kind===753?'Выберите, как работает пружина.':'Выберите назначение, остальное программа подберёт сама.'
    return
   }
  if([72,721,745].includes(result.features?.kind)){
   const f=result.features,many=result.variants.length>1
   panel('');code=result.code;put(code||result.mask,code?null:result.variants.map(v=>v.code),result.why)
   el('copy').disabled=!code
   msg.textContent=(many?'Возможны коды '+result.variants.map(v=>v.code).join(' и ')+'. Щёлкните нужный в дереве. ':code?'':result.features.kind===721?'Дальше выберите ступень в дереве. ':'Последнюю цифру выберите в дереве. ')+f.say+'.'
   return
  }
   if(result.features){
    const f=result.features;panel(71)
    for(const n of fields){const e=el(n);if(e.type==='checkbox')e.checked=f[n];else e.value=f[n]}
    ratio.textContent='L/D = '+mm((f.length/f.diameter).toFixed(3))
    el('end').disabled=f.length>2*f.diameter
   }else{const kept=known;select();known=kept}
   code=result.code;put(code,null,result.why)
   el('copy').disabled=!code
   const f=result.features,info=mode==='model'&&f?.threads?
    ['API7',...f.threads.map(t=>(t.internal?'Резьба внутри ':'Резьба снаружи ')+t.diameter+'×'+String(t.pitch).replace('.',',')),'Отверстий вне оси: '+f.offAxis].join(' · ')+'. ':mode==='step'?'STEP. ':''
   msg.textContent=info+(mode==='txt'?'Код из TXT. Проверьте выбранную деталь. ': 'Вариант для проверки. Уточните резьбу, отверстия, пазы и уступы.')
 }
 function show74(result){
  const f=result.features
  panel(74);flat.show(f)
  code=result.code;put(code||result.mask,code?null:result.variants.map(v=>v.code),result.why)
  // What is not counted at the corners stands among the signs.
  const doubts=Object.keys(f.doubt||{}).filter(k=>k!=='use').length,notes=(f.notes||[]).filter(n=>!n.startsWith('На углах не учтены'))
  el('copy').disabled=!code
  msg.textContent=(code?'':doubts?'Возможны коды '+result.variants.map(v=>v.code).join(' и ')+'. Подтвердите признаки «уточнить» или щёлкните код в дереве. ':f.doubt?.use?'Выберите назначение: по форме оно не видно. ':'')+notes.map(n=>n+'. ').join('')
 }
 box.onkeydown=e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT')e.preventDefault()}
 if(active)el('model').value=String(models.indexOf(active))
 el('model').onchange=()=>turnTo(row().file)
 for(const b of box.querySelectorAll('[data-mode]'))b.onclick=()=>{setMode(b.dataset.mode);select()}
 // One measurement at a time: КОМПАС is started for each.
 let line=Promise.resolve()
 async function measure(key){
  const wanted=current?.index
  select()
  const controls=[...box.querySelectorAll('button,input,select')].filter(x=>!x.disabled&&(!x.closest('figure,.nav74')||x.closest('.facts74')))
  controls.forEach(x=>x.disabled=true)
  try{await update(key==='run'?'model':'step',wanted)}finally{controls.forEach(x=>x.disabled=false);el('end').disabled=+el('length').value>2*+el('diameter').value}
 }
 for(const key of ['run','step'])el(key).onclick=()=>line=line.then(()=>measure(key))
 // ---- a model from any folder: dropped here (classDrop71) or given to «Классификатор.exe». The files are only read, each gets its place on the left.
 function adopted(r,result,mode){
  if(result.same&&byFile.has(result.same)){
   // The very same file is in the project: its own row has the drawing too.
   const old=tabs71.findIndex(t=>t.f===r.file)
   if(old>=0)tabs71.splice(old,1)
   measured.set(result.same,{result,by:mode,mode:mode71})
   let t=tabs71.find(t=>t.f===result.same)
   if(!t){t={f:result.same};tabs71.push(t)}
   t.picked=false;t.at=result.code||''
   turnTo(result.same);forget(r);return true
  }
  r.mark=r.idx=result.mark||'';r.name=result.name||r.name;r.picture=result.picture
  const o=el('model').querySelector('option[value="'+models.indexOf(r)+'"]')
  if(o)o.textContent=label(r)
  drawing(r)
 }
 // The place in the list stays empty: the numbers of the others must not move.
 function forget(r){el('model').querySelector('option[value="'+models.indexOf(r)+'"]')?.remove();byFile.delete(r.file);r.file=''}
 box.take71=list=>{
  const good=list.filter(x=>model71.test(x.name))
  if(!good.length){msg.innerHTML='<b class="no74"></b>';msg.firstChild.textContent='Не принято: '+list.map(x=>x.name).join(', ')+'. Нужна деталь .m3d или .step. '+(list.some(x=>/[.]a3d$/i.test(x.name))?'Код сборки выбирают в дереве.':'');return}
  const select71=el('model');let group=select71.querySelector('[data-outside]')
  if(!group){select71.querySelector('option[value=""]')?.remove();group=document.createElement('optgroup');group.label='Перетащенные';group.dataset.outside='';select71.append(group)}
  for(const x of good){
   const r={file:'outside:'+models.length,filename:x.name,name:'',idx:'',outside:x}
   models.push(r);byFile.set(r.file,r);group.append(new Option(label(r),models.length-1))
   tabs71.push({f:r.file})
   line=line.then(async()=>{if(!box.isConnected||!byFile.has(r.file))return;if(mode71==='71'||mode71==='74')setMode('auto');turnTo(r.file);await measure('run')})
  }
  paintTabs()
 }
 el('open').onclick=()=>{el('txt').value='';el('txt').click()}
 el('txt').onchange=()=>update('txt')
 for(const n of fields)el(n).oninput=()=>update('manual')
 el('copy').onclick=async()=>{
  const prefix=el('prefix').value.trim().toUpperCase()
  if(!/^[А-ЯЁA-Z]{4}$/.test(prefix)){msg.textContent='Укажите четыре буквы организации';return}
  if(!code||snapshot.project!==project)return
  const name=current?.name||row()?.name
  // The bureau writes three digits more after the point.
  const text=prefix+'.'+code+'.'+(name?' — '+name:'')
  msg.textContent=await copyText111(text)?'Скопировано · '+text:text
 }
 // The window with the classifier alone goes to the row chosen in the manager (99-class-window200.js).
 box.pick71=r=>{const i=models.findIndex(m=>m.file===r?.file);if(i>=0&&i!==+el('model').value)turnTo(r.file)}
 const first=active?.file||tabs71[tabs71.length-1]?.f
 if(first)turnTo(first);else select()
 // The window opens as it was left: with the classifier or with the list of numbers.
 box.addEventListener('toggle',()=>{if(box.open===!!look.eskd74)return;look.eskd74=box.open;savePrefs()})
 if(look.eskd74)box.open=true
}
// The bytes go to the program as they are; a file given to «Классификатор.exe» is read there by itself.
const model71=/[.](m3d|step|stp)$/i
async function measureOutside71(r,{emb,method,mode}){
 const x=r.outside
 if(x.given!==undefined)return request('/class71',{given:x.given,emb,method,mode})
 let res
 try{res=await fetch('/classModel71',{method:'POST',headers:{'X-Manager':'1','X-Project':snapshot.project||'','X-Model':encodeURIComponent(JSON.stringify({name:x.name,emb,method,mode}))},body:x})}
 catch{throw Error('Модель не прочитана: файл изменился или перенесён. Перетащите её ещё раз.')}
 if(!res.ok)throw Error(await res.text())
 return res.json()
}
/** A file over the open classifier, or a model over the manager: true when the classifier takes it (10-projects.js). */
function classOver71(on=true){
 const box=$('class71'),here=!!box?.open&&$('dlg').open
 box?.classList.toggle('over74',here&&on)
 return here
}
function classDrop71(files){
 if(!classOver71(false)){
  // Over the manager itself: the classifier opens with the model.
  if($('dlg').open||!files.length||![...files].every(f=>model71.test(f.name)))return false
  classWindow200(-1)
 }
 $('class71').take71([...files])
 return true
}
window.takeGiven71=async()=>{const x=await request('/class71',{take:true});if(x.items.length)$('class71')?.take71(x.items)}
