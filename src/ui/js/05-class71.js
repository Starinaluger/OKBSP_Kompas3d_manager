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
 <div class="line result74"><span class="ways74" role="group" aria-label="Открытые ступени"><button type="button" data-way="-1" title="Назад · Alt+←" disabled>${icon('back111')}Назад</button><button type="button" class="plain" data-way="1" title="Вперёд · Alt+→" aria-label="Вперёд" disabled>${icon('ahead111')}</button></span><input class="edit" name="prefix" aria-label="Код организации" value="АШСД" maxlength="4"><b data-code>—</b><button type="button" name="copy" disabled>Копировать для бюро</button><span class="muted" data-ref></span><small role="status"></small></div></div>
 <div class="split74"><section class="part74" aria-label="Деталь и чертёж">
 <div class="modes74 look200" role="group" aria-label="Что показать" hidden><button type="button" data-show="part" title="Деталь с поверхностями">Деталь</button><button type="button" data-show="lines" title="Только линии, скрытые бледнее">Линии</button><button type="button" data-show="sheet">Чертёж</button></div>
 <figure data-drawing></figure>
 <figure class="view200" hidden></figure>
 </section><section class="nav74" aria-label="Классификатор"></section></div></div></div>`)
 // The signs stand under the picture of the group: they are small, and the drawing takes the whole height.
 const nav=guideNav74(box.querySelector('.nav74'),picked=>{
  rev++
  // The step itself says which purpose is chosen: the cards, the tree and «Назад» never part.
  if(base){const k=useOf(picked);if(k!==use)setUse(k)}
  at=picked
  if(origin&&at===origin.at&&!use){
   code=origin.code;out.textContent=origin.text;msg.textContent=origin.msg
   keep({at:code,picked:false})
  }else{
   code=at.length===6?at:'';out.textContent=at.length>1?at.padEnd(6,'_'):'—'
   const other=known.length&&!known.some(c=>c.startsWith(at)||at.startsWith(c))?' По модели — '+known.join(' или ')+'.':''
   msg.textContent=(code?(base&&known.includes(code)?'Код готов.':'Код выбран вами.'):at.length>1&&!offers().list.some(x=>x.to.startsWith(at))?'Выберите следующую ступень в дереве.':'')+other
   keep({at,picked:true})
  }
  el('copy').disabled=!code;paintUse();sayWhy()
 })
 box.querySelector('.facts74').innerHTML=` <div data-executions hidden></div>
 <div class="line else74" hidden></div>
 <div class="why74" hidden></div>
 <div class="line" data-signs><b>Признаки</b><span class="modes74" role="group" aria-label="Признаки"><button type="button" data-mode="auto" aria-pressed="true" title="Программа сама отличит тело вращения от плоской детали">По модели</button><button type="button" data-mode="71" aria-pressed="false" title="Ввести размеры и признаки тела вращения">Ввести: вращение</button><button type="button" data-mode="74" aria-pressed="false" title="Ввести размеры и признаки плоской детали">плоская</button></span></div>
  <div data-panel="73" class="signs74" hidden></div>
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
 const drawing=classDrawing(box.querySelector('[data-drawing]')),look=classLook200(box.querySelector('.part74'),on=>solid.lines(on)),solid=classView200(box.querySelector('.view200'),on=>look(on,!row()?.outside))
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
  if(was){setMode(was.mode);select();if(was.result.embodiments)displayItems(was.result.embodiments,was.by);show(was.shown||was.result,was.by)}
  // With the measurement at hand «Назад» returns to what the program offered.
  if(t.at&&(t.picked||!was))nav.pick(t.at,!was)
 }
 // Why this code: the server says it beside the rules (why71, why74). A step chosen by hand has no reasons of the program.
 // What a card already tells is not told again.
 const whyBox=box.querySelector('.why74');let why=[]
 function sayWhy(){
  const cards=offers().list.map(x=>x.to),rows=why.map((r,i)=>[...r,i]).filter(([c,t])=>c!=='?'&&!(use&&t.startsWith('назначение выбрано вами'))&&!cards.includes(c)&&!(known.length>1&&c.length===6))
  whyBox.hidden=!rows.length||!!at&&!known.some(c=>c.startsWith(at)||at.startsWith(c))
  whyBox.innerHTML=rows.length?'<b>Почему '+esc(known.includes(at)?at:known.length>1?known.join(' или '):known[0]||'')+'</b><div>'+rows.map(([c,t,i])=>{const on=solid.tags(t).length?' class="seen200" data-why="'+i+'"':'';return '<b'+on+'>'+esc(c)+'</b><span'+on+(on?' tabindex="0"':'')+'>'+esc(t)+'</span>'}).join('')+'</div>':''
  solid.light([])
 }
 // «Программа предлагает»: the purposes of a part whose shape does not tell them, then the codes left to choose from, then the chosen one.
 // Everything here follows from what is measured (base), the purpose (use) and the open step (at).
 const useBox=box.querySelector('.use74'),elseBox=box.querySelector('.else74');let use='',base=null,origin=null,at=''
 // A reason under the pointer or in the focus lights its surfaces on the part.
 const lightWhy=e=>{const i=e.target.closest('[data-why]')?.dataset.why;solid.light(i===undefined?[]:solid.tags(why[i][1]))}
 for(const b of [whyBox,useBox]){
  b.onpointerover=lightWhy;b.addEventListener('focusin',lightWhy)
  b.onpointerleave=()=>solid.light([]);b.addEventListener('focusout',()=>solid.light([]))
 }
 const codesOf=x=>x.code?[x.code]:(x.variants||[]).map(v=>v.code)
 /** What the purpose gives: codes, or only the known digits. */
 function purpose(k){
  const f=base.features,u=k==='741'&&f.kind===74?base:f.purposes?.[k]||{mask:k,why:[]}
  return {codes:codesOf(u),mask:(u.mask||k).replace(/_+$/,''),why:u.why||[]}
 }
 /** Purposes: main are asked for, other stand in the line «Другое». The one the name of the part speaks for is first. */
 function purposes(){
  const f=base?.features,title=current?.name||row()?.name||'',first=l=>[...l].sort((a,b)=>hintUse(b,title)-hintUse(a,title))
  if(f?.kind===73)return {main:first(['733','731','732','735']),other:['743','754','741']}
  if(f?.kind===74)return f.doubt?.use?{main:first(['741','743','754','733']),other:[]}:{main:[],other:first(['743','754','733'])}
  if(f?.kind===753)return {main:first(['press','pull','turn'].filter(k=>purpose(k).codes.length)),other:[]}
  return {main:[],other:[]}
 }
 const hintUse=(k,title)=>USES74[k].word.test(title)
 const stem=k=>base.features.kind===753?purpose(k).codes[0].slice(0,5):k
 const useOf=c=>{const {main,other}=purposes();return [...main,...other].find(k=>c.startsWith(stem(k)))||''}
 const same=l=>l.reduce((a,b)=>{while(!b.startsWith(a))a=a.slice(0,-1);return a})
 const big=t=>t.charAt(0).toUpperCase()+t.slice(1)
 /** {title, list:[{to, name, say, why, use}]}: the cards for the open step. */
 function offers(){
  const {main}=purposes(),codes=known.filter(c=>c.length===6),title=current?.name||row()?.name||''
  if(main.length&&!use)return {title:'Программа предлагает',list:main.map(k=>{
   const p=purpose(k),u=USES74[k],n=p.codes.length
   return {to:n===1?p.codes[0]:stem(k),use:k,name:u.name||big(u.short),hint:hintUse(k,title),
    say:[u.say,n===1?'сразу готовый код':n===2?'дальше '+p.codes.join(' или '):n?'дальше на выбор кодов: '+n:'дальше по дереву'].filter(Boolean).join(' · ')}
  })}
  if(!codes.length||codes.length<2&&!use)return {title:'',list:[]}
  const card=c=>{
   const i=why.findIndex(r=>r[0]===c),t=(why[i]?.[1]||'').replace(/^если /,''),cut=/^(.{3,45}?): (.+)$/.exec(t)
   return {to:c,name:big(cut?cut[1]:t||'Подходит по признакам модели'),say:cut?cut[2]:'',why:i}
  }
  return codes.includes(at)?{title:'Выбран код',list:[card(at)],done:true}:{title:codes.length>1&&use?'Уточните':'Программа предлагает',list:codes.map(card)}
 }
 function paintUse(){
  const o=offers(),{other}=purposes()
  useBox.hidden=!o.list.length;elseBox.hidden=!other.length
  // While the purpose is asked for, the pictures of the next steps would only repeat the cards.
  box.querySelector('.nav74').classList.toggle('ask74',!!o.list.length&&at.length<4&&o.list.some(x=>x.to.startsWith(at)))
  useBox.innerHTML='<b>'+o.title+'</b><div class="uses74">'+o.list.map(x=>'<button type="button"'+(x.use?' data-use="'+x.use+'"':' data-to="'+x.to+'"')+(x.why>=0?' data-why="'+x.why+'"':'')+(o.done?' aria-pressed="true"':'')+'><b>'+esc(x.to)+'</b><span>'+esc(x.name)+(x.hint?'<em class="model74">по названию</em>':'')+(x.say?'<small class="muted">'+esc(x.say)+'</small>':'')+'</span></button>').join('')+'</div>'
  elseBox.innerHTML='<span class="muted">Другое:</span>'+other.map(k=>'<button type="button" data-use="'+k+'" aria-pressed="'+(use===k)+'">'+USES74[k].short+' '+k+(hintUse(k,current?.name||row()?.name||'')?'<em class="model74">по названию</em>':'')+'</button>').join('')
 }
 // The table of the executions tells the codes of the chosen purpose.
 function useTable(){
  const items=measured.get(row()?.file)?.result.embodiments||[]
  for(const b of table.querySelectorAll('[data-emb]')){
   const x=items[+b.dataset.emb],u=use&&x?.features?.purposes?.[use],cell=b.querySelector('b')
   if(cell&&x)cell.textContent=(u||x).code||((u||x).variants||[]).map(v=>v.code).join(' / ')||(u||x).mask||''
  }
 }
 function setUse(k){
  use=k;useTable()
  if(k){const p=purpose(k);known=p.codes.length?p.codes:[p.mask];why=p.why}else{known=origin.known;why=origin.why}
  nav.found(known)
 }
 /** The purpose is a step too: «Назад» returns from it. */
 function choose(k){
  const {main,other}=purposes()
  if(![...main,...other].includes(k))return
  const p=purpose(k);nav.pick(p.codes.length?same(p.codes):p.mask,false)
 }
 useBox.onclick=e=>{
  const b=e.target.closest('[data-use],[data-to]')
  if(!b)return
  if(b.dataset.use)choose(b.dataset.use);else if(b.dataset.to!==at)nav.pick(b.dataset.to,false)
  useBox.querySelector('button')?.focus()
 }
 elseBox.onclick=e=>{
  const k=e.target.closest('[data-use]')?.dataset.use
  if(!k)return
  if(k===use)nav.pick(origin.at,false);else choose(k)
  elseBox.querySelector('[data-use="'+k+'"]')?.focus()
 }
 // The number and the way to it change together.
 function put(text,list,reasons){
  out.textContent=text
  known=(list||[text]).map(c=>c.replace(/_+$/,'')).filter(c=>/^7\d+$/.test(c))
  why=reasons||[];at=nav.show({found:known,own:own()})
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
   reset();nav.fresh();show(items[+b.dataset.emb],mode)
   if(measured.has(row().file))measured.get(row().file).shown=items[+b.dataset.emb]
   if(chosen&&base)choose(chosen);else useTable()
  }
 }
 const row=()=>el('model').value===''?undefined:models[+el('model').value]
 function reset(){
  rev++;code='';out.textContent='—';el('copy').disabled=true;ratio.textContent=''
 }
 function select(){
  reset()
  current=null;base=null;use='';origin=null;known=[];why=[];table.hidden=true;table.replaceChildren();table.onclick=null
  for(const name of fields){const e=el(name);if(e.type==='checkbox')e.checked=false;else e.value=e.tagName==='SELECT'?'1':''}
  const whole=asm(row())
  box.querySelector('[data-signs]').hidden=whole
  flat.clear();panel(whole||mode71==='auto'?'':mode71)
  el('end').disabled=false
  el('step').disabled=el('run').disabled=el('open').disabled=!row()||whole
  ref.textContent=row()?.mark?'В обозначении '+row().mark:''
  msg.textContent=!row()?'':whole?'Код сборки выберите в дереве.':mode71==='auto'?'Нажмите «Определить по модели» или выберите ступень в дереве.':mode71==='74'?'Введите размеры и признаки плоской детали.':'Введите размеры и признаки цилиндрической детали.'
  solid.show(null)
  at=nav.show({own:own(),at:whole||mode71==='auto'?own().slice(0,5):mode71==='71'?'71':'741'});paintUse();sayWhy()
  if(box.open)drawing(row())
  if(row())keep({})
 }
 async function update(mode,wanted){
  reset()
  const seq=rev,params={},chosen=use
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
   if(result.embodiments){classKeep200(from,result.embodiments);displayItems(result.embodiments,mode)}
   if(mode==='manual')nav.fresh()
   show(result,mode)
   if(from?.outside&&!/[.]m3d$/i.test(from.filename)&&!result.error)origin.msg=msg.textContent+=' В STEP нет резьбы, отметьте её сами.'
   if(mode!=='manual')measured.set(row().file,{result,by:mode,mode:mode71})
   keep({at:code||'',picked:false})
   // A sign is corrected: the purpose stays as it was chosen.
   if(mode==='manual'&&chosen&&base)choose(chosen)
  }catch(e){if(seq===rev){why=[];sayWhy();msg.textContent=e.message}}
 }
 function show(result,mode){
  base=result.features?result:null;use=''
  lay(result,mode)
  origin={at,known,why,code,text:out.textContent,msg:msg.textContent}
  paintUse();sayWhy()
 }
 function lay(result,mode){
   if(result.index!==undefined){
    current=result
    // The geometry comes with its execution, a sign changed by hand keeps it.
    solid.show(result.view||result.embodiments?.find(x=>x.index===result.index)?.view)
    for(const b of table.querySelectorAll('[data-emb]'))b.setAttribute('aria-pressed',String(+b.dataset.emb===current.index))
    ref.textContent=current.mark?'В обозначении '+current.mark:''
   }
   if(result.error){
    flat.clear();panel(mode71==='auto'?'':mode71)
    for(const n of fields){const e=el(n);if(e.type==='checkbox')e.checked=false;else e.value=e.tagName==='SELECT'?'1':''}
    el('end').disabled=false
    const bent=/подкласс 745/.test(result.error)
    if(bent)put(PURPOSE74.bent[0],null,[['745','изогнута из листа']]);else{known=[];why=[];at=nav.show({own:own(),at:own().slice(0,5)})}
    msg.textContent=(bent?'Гнутая деталь из листа, подкласс 745. Дальше выберите ступень в дереве.':result.error+(/[.!?]$/.test(result.error)?'':'.')+' Код можно выбрать в дереве.')
    return
   }
   if(result.features?.kind===74){show74(result);return}
   if([73,753].includes(result.features?.kind)){
   const f=result.features,fact=(t,v)=>'<span>'+t+'</span><span class="found74">'+esc(v)+'</span>',mm2=n=>mm(n)+' мм'
   box.querySelector('[data-panel="73"]').innerHTML=f.kind===753?fact('Длина',mm2(f.length))+fact('Наружный диаметр',mm2(f.diameter))+fact('Проволока','Ø'+mm(f.wire))+(f.turns?fact('Витков',mm(f.turns)):''):
    fact('Длина',mm2(f.length))+fact('Ширина',mm2(f.width))+fact('Высота',mm2(f.height))+(f.bases?.length?fact(f.bases.length>1?'Базовые отверстия':'Базовое отверстие',f.bases.map(b=>'Ø'+mm(b.d)+(b.blind?' глухое':' сквозное')).join(', ')):'')
   panel(73);code='';put(result.mask,null,result.why);el('copy').disabled=true
   msg.textContent=!purposes().main.length?'Форма витков не определена, выберите ступень в дереве.':f.kind===753?'Выберите, как работает пружина.':'Выберите назначение, остальное программа подберёт сама.'
    return
   }
  if([72,721,745].includes(result.features?.kind)){
   const f=result.features,many=result.variants.length>1
   panel('');code=result.code;put(code||result.mask,code?null:result.variants.map(v=>v.code),result.why)
   el('copy').disabled=!code
   msg.textContent=(many?'Возможны коды '+result.variants.map(v=>v.code).join(' и ')+'. ':code?'':result.features.kind===721?'Дальше выберите ступень в дереве. ':'Последнюю цифру выберите в дереве. ')+f.say+'.'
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
  code=result.code
  // The purpose is asked first: the code of the flat part is one of the answers.
  if(f.doubt?.use)put('74____',null,[]);else put(code||result.mask,code?null:result.variants.map(v=>v.code),result.why)
  // What is not counted at the corners stands among the signs.
  const doubts=Object.keys(f.doubt||{}).filter(k=>k!=='use').length,notes=(f.notes||[]).filter(n=>!n.startsWith('На углах не учтены'))
  el('copy').disabled=!code
  msg.textContent=(code?'':f.doubt?.use?'Выберите назначение: по форме оно не видно. ':doubts?'Возможны коды '+result.variants.map(v=>v.code).join(' и ')+'. Подтвердите признаки «уточнить» или выберите код. ':'')+notes.map(n=>n+'. ').join('')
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
  const controls=[...box.querySelectorAll('button,input,select')].filter(x=>!x.disabled&&(!x.closest('figure,.nav74,.ways74')||x.closest('.facts74')))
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
   measured.set(result.same,{result,by:mode,mode:mode71});classKeep200(byFile.get(result.same),result.embodiments)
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
 box.pick71=r=>{
  const i=models.findIndex(m=>m.file===r?.file)
  if(i<0)return
  const other=i!==+el('model').value||models[i].emb!==r.emb
  models[i]=r;byFile.set(r.file,r)
  if(other)turnTo(r.file)
  const index=+r.emb||0
  if(current&&current.index!==index&&!table.hidden){
   // Use the same handler as a click in the table of executions.
   table.querySelector('[data-emb="'+index+'"]')?.click()
  }
 }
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
