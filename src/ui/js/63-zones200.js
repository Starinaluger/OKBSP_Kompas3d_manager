// Interactive drawings: on the sheets of the strip (42-strip190.js) the places of the title block, of the roughness and of the
// technical requirements show what the checks of «Чертежи» say about them, and a click edits the text there.
// - The rules are those of the table «Чертежи» (drawFlag, rough33, typoScan130, posMiss130), so a check switched off in the
//   settings is off here too. Nothing is measured on the picture: the places are those of the title block by ГОСТ 2.104, in
//   millimetres from the corner of the sheet; the place of the requirements is taken from the number of their lines.
// - The data are those of «Чертежи»: first the last known ones without КОМПАС, then the drawing in place is compared with its file.
// - An edit waits in zones200.rows (draft); «Записать» shows the list and writes through /cdw, with a backup and a check.
//   The PDF stays old until «PDF»: the new text lies over the sheet till then.
var zones200={key:'',project:'',rows:new Map(),byPdf:new Map(),stale:new Map(),issues:null,loading:null,pop:null,later:0,said:''}
const zoneCode200='stamp:0:1500'
const zoneNames200={...typoNames130,...drawFields,ra:'Шероховатость',[zoneCode200]:'Код проекта'}
function zonesOn200(){return look.zones200!==false}
// ---- the data
function zoneRead200(row){return !row.unread200&&!row.error}
function zoneTake200(items,sure){
 const z=zones200
 for(const row of drawingRows(items.map(x=>({...x,fields:x.fields||{}})))){
  const old=z.rows.get(row.key),src=items.find(x=>x.key===row.key)
  row.unread200=!src.fields&&!src.error
  row.sure200=sure&&!src.pending130
  if(row.pending130)row.lock=''
  // The edits that wait stay while the file is the same one.
  if(old){
   const patch=drawPatch(old)
   if(Object.keys(patch).length){
    if(old.version===row.version)Object.assign(row.draft,patch)
    else z.said='Файл '+row.file+' изменился на диске, правки на листе сняты'
   }
  }
  z.rows.set(row.key,row)
 }
 z.byPdf=new Map([...z.rows.values()].filter(r=>r.pdf33).map(r=>[r.pdf33,r]))
 z.issues=null
}
async function zonesLoad200(){
 const z=zones200,key=snapshot?.project+'|'+snapshot?.stamp
 if(!local||!snapshot?.project||z.key===key)return
 z.key=key
 if(z.project!==snapshot.project){z.project=snapshot.project;z.rows=new Map();z.stale=new Map()}
 const same=()=>z.key===snapshot.project+'|'+snapshot.stamp,view=drawingViews77.get(snapshot.project)
 try{
  const known=view?.stamp===snapshot.stamp&&view.items
  const items=known||(await request('/cdw',{cached:true,quiet:true})).items
  if(!same())return
  // The drawings that have left the project leave the list as well.
  const keys=new Set(items.map(x=>x.key));for(const k of [...z.rows.keys()])if(!keys.has(k))z.rows.delete(k)
  zoneTake200(items,!!known);zonesPaint200();zoneSure200()
 }catch(e){z.key='';z.said='Проверки не прочитаны · '+e.message;zoneBar200()}
}
// The drawing of the sheet in place is compared with its file; КОМПАС opens it only when the file is newer than the last data.
function zoneSure200(){
 const z=zones200
 clearTimeout(z.later)
 z.later=setTimeout(async()=>{
  const p=strip190.pages[strip190.current],row=zoneRow200(p),key=z.key
  if(!zonesOn200()||strip190.box?.hidden||!row||row.sure200||z.loading)return
  if(document.body.classList.contains('busy'))return zoneSure200()
  z.loading=row.key
  try{
   const res=await request('/cdw',{keys:[row.key],quiet:true})
   if(z.key===key){zoneTake200(res.items,true);zonesPaint200()}
  }catch(e){row.sure200=true;row.said200='Не сверено с файлом · '+e.message;zonesPaint200()}
  finally{z.loading=null}
  if(strip190.pages[strip190.current]!==p)zoneSure200()
 },300)
}
function zoneReadAll200(){
 const z=zones200,keys=[...z.rows.values()].filter(r=>r.unread200).map(r=>r.key),key=z.key
 if(!keys.length)return
 task('Читаю чертежи…',async()=>{
  for(let rest=keys;rest?.length&&z.key===key;){
   busy('Читаю чертежи · осталось '+rest.length)
   const part=await request('/cdw',{budget:true,keys:rest,quiet:true})
   zoneTake200(part.items,true);rest=part.rest
  }
  zonesPaint200()
 })
}
function zoneRow200(p){
 if(!p||p.spec)return null
 const z=zones200
 if(z.byPdf.has(p.key)||z.rows.has(p.key))return z.byPdf.get(p.key)||z.rows.get(p.key)
 const stem=k=>baseName77(snapshot.files[k]||'').replace(/\.[^.]+$/,'').toLowerCase()
 const key=(p.r.docs||[]).find(k=>stem(k)===stem(p.key))
 return z.rows.get(key)||null
}
// ---- the checks
function zoneCodes200(){
 const count=new Map()
 for(const r of zones200.rows.values()){const v=(r.draft[zoneCode200]||'').trim();if(v&&zoneRead200(r))count.set(v,(count.get(v)||0)+1)}
 return [...count].sort((a,b)=>b[1]-a[1])
}
function zoneAll200(){
 const z=zones200
 if(z.issues)return z.issues
 const out=z.issues=new Map(),rows=[...z.rows.values()],read=rows.filter(zoneRead200)
 const typos=typoScan130(rows.map(r=>zoneRead200(r)?r.draft:null)),codes=zoneCodes200(),bare=v=>v.replace(/[^\p{L}\d]/gu,'').toLowerCase()
 const withCode=codes.reduce((n,x)=>n+x[1],0)
 rows.forEach((r,i)=>{
  const list=[],add=(k,text,level='bad',more={})=>list.push({k,text,level,...more})
  if(r.error)add('',r.error)
  else if(!r.unread200){
   for(const k of Object.keys(drawFields)){
    const flag=drawFlag(r,k)
    if(flag)add(k,flag==='Пусто'?'не заполнено':'в модели «'+drawTarget(r,k)+'»')
   }
   const rough=ignored33(r,'ra')?'':rough33(r).tip
   if(rough)add('ra',rough)
   for(const t of typos.get(i)||[])add(t.k,'возможная опечатка «'+t.word+'»'+(t.fix?', чаще «'+t.fix+'»':''),'warn',{typo:t})
   if(!ignored33(r,'code')&&!off130('dw:code')){
    const code=(r.draft[zoneCode200]||'').trim(),n=codes.find(x=>x[0]===code)?.[1]||0
    if(!code){if(withCode*2>=read.length&&withCode)add(zoneCode200,'не вписан, в проекте чаще «'+codes[0][0]+'»','warn')}
    else{const like=codes.find(x=>x[0]!==code&&x[1]>n&&bare(x[0])===bare(code));if(like)add(zoneCode200,'в проекте чаще «'+like[0]+'»','warn')}
   }
   if(r.reason===lostText88&&!off130('dw:link'))add('','Нет связи с моделью')
   for(const x of posMiss130(r))add('',posText130(x,r.leaders130.free))
  }
  if(r.failed)add('','Не записано · '+r.failed)
  out.set(r.key,list)
 })
 return out
}
function zoneIssues200(row){return row?zoneAll200().get(row.key)||[]:[]}
// ---- the places on the sheet, in millimetres from its top left corner: [field, x, y, width, height, turned]
function zoneRects200({p,w,h},row){
 const right=w-5,base=h-5,out=[]
 if(p.page)return [['mark',right-120,base-15,110,15]]
 out.push(['mark',right-120,base-55,120,15],['name',right-120,base-40,70,25],['first',5,h-292,15,60,true],[zoneCode200,5,h-172,15,27,true])
 if(!asmDraw33(row))out.push(['mat',right-120,base-15,70,15],['ra',right-55,5,55,24])
 ;[['110',35],['111',30],['112',25],['114',15],['115',10]].forEach(([n,y])=>out.push(['stamp:0:'+n,right-168,base-y,23,5]))
 // КОМПАС puts the requirements over the title block, about 7 mm for a line of 185 mm.
 const lines=String(row.draft.tt||'').split('\n').reduce((n,x)=>n+Math.max(1,Math.ceil(x.length/75)),0),high=Math.min(h-90,Math.max(14,lines*7+4))
 out.push(['tt',right-185,base-57-high,185,high])
 return out.filter(z=>z[1]>=0&&z[2]>=0)
}
function zoneText200(k,v){
 if(k!=='ra')return String(v||'')
 try{const [text,,extra]=JSON.parse(v);return text+(extra?' (√)':'')}catch{return ''}
}
function zonePage200(el){
 el.querySelector('.zones200')?.remove()
 if(!zonesOn200())return
 const p=strip190.pages[+el.dataset.page190],row=zoneRow200(p)
 if(!row)return
 const list=zoneIssues200(row),stale=zones200.stale.get(row.key),patch=drawPatch(row)
 const sheet=normSheet200(el)
 if(!sheet||row.unread200||row.error)return
 const {w,h}=sheet,box=document.createElement('div'),pc=(a,b)=>(a/b*100).toFixed(3)+'%'
 box.className='zones200';box.style.setProperty('--ratio200',w/h)
 box.innerHTML=zoneRects200(sheet,row).map(([k,x,y,ww,hh,up])=>{
  const own=list.filter(i=>i.k===k),edited=Object.hasOwn(patch,k),fresh=edited||stale?.has(k),off=ignored33(row,k)
  const kind=own.some(i=>i.level==='bad')?'bad':own.length?'warn':fresh?'new':off||!zoneText200(k,row.draft[k]).trim()?'off':'ok'
  const title=[zoneNames200[k]+' · '+(zoneText200(k,row.draft[k])||'пусто'),...own.map(i=>i.text),edited?'Изменено, ещё не записано в чертёж':fresh?'Записано в чертёж, PDF прежний':'',off?'Не проверяется':'',row.lock||'Щелчок — изменить'].filter(Boolean).join('\n')
  return '<button type="button" class="zone200 '+kind+(up?' up':'')+'" data-zone200="'+esc(k)+'" title="'+esc(title)+'" aria-label="'+esc(title)+'" style="left:'+pc(x,w)+';top:'+pc(y,h)+';width:'+pc(ww,w)+';height:'+pc(hh,h)+'">'+
   (fresh&&k!=='tt'?'<span style="font-size:'+(k==='mark'||k==='name'?5:3.5)/h*100+'cqh">'+esc(zoneText200(k,row.draft[k])||'—')+'</span>':'')+'</button>'
 }).join('')
 el.append(box)
}
function zonesPaint200(){
 const s=strip190
 if(!s.scroll)return
 for(const el of s.scroll.querySelectorAll('[data-page190]'))if(el.painted190)zonePage200(el)
 zoneBar200()
}
// ---- the bar over the strip
function zonePending200(){return [...zones200.rows.values()].filter(r=>Object.keys(drawPatch(r)).length)}
function zoneWrong200(){
 const seen=new Set(),out=[]
 strip190.pages.forEach((p,i)=>{const row=zoneRow200(p);if(row&&!seen.has(row.key)&&zoneIssues200(row).length){seen.add(row.key);out.push(i)}})
 return out
}
function zoneBar200(){
 const s=strip190,b=s.box?.querySelector('.zoneBar200')
 if(!b)return
 const on=zonesOn200(),wrong=on?zoneWrong200():[],n=zonePending200().length,unread=on?[...zones200.rows.values()].filter(r=>r.unread200).length:0
 const row=zoneRow200(s.pages[s.current]),at=wrong.findIndex(i=>zoneRow200(s.pages[i])===row)
 b.innerHTML='<button type="button" data-zoneact200="on" aria-pressed="'+on+'" title="Подсветить проверки на листах: красное — замечание, жёлтое — проверить, зелёное — в порядке, синее — ваша правка">Проверки</button>'+
  (on?'<button type="button" data-zoneact200="back" title="Предыдущий чертёж с замечаниями"'+(wrong.length?'':' disabled')+'>‹</button><span class="'+(wrong.length?'bad':'muted')+'" title="Чертежей с замечаниями в этой ленте">'+(wrong.length?(at>=0?(at+1)+' из ':'')+wrong.length:'нет')+'</span><button type="button" data-zoneact200="next" title="Следующий чертёж с замечаниями"'+(wrong.length?'':' disabled')+'>›</button>':'')+
  (unread?'<button type="button" data-zoneact200="read" title="Эти чертежи ещё не прочитаны, проверок по ним нет. Нужен запущенный КОМПАС">Прочитать · '+unread+'</button>':'')+
  (n?'<button type="button" class="primary" data-zoneact200="save" title="Показать список правок и записать их в чертежи">Записать · '+n+'</button>':'')+
  (zones200.stale.size?'<button type="button" data-zoneact200="pdf" title="Чертежи записаны, а их PDF прежние. Выпустить заново">PDF · '+zones200.stale.size+'</button>':'')
 // The remarks of the sheet in place: one line that is always there, so that the sheets do not jump and nothing covers them.
 const say=s.box.querySelector('.zoneSay200'),list=zoneIssues200(row)
 say.hidden=!on
 say.innerHTML=!row?'':(row.unread200?'<button type="button" class="plain" data-zoneread200>Чертёж ещё не прочитан · прочитать</button>':list.map(x=>'<button type="button" class="plain '+x.level+'"'+(x.k?' data-zone200="'+esc(x.k)+'"':'')+' title="'+esc(x.text)+'">'+esc((x.k?zoneNames200[x.k]+' · ':'')+x.text)+'</button>').join('')||'<span class="muted">Замечаний нет</span>')+
  (row.lock?'<span class="muted">'+esc(row.lock)+'</span>':'')+(row.said200?'<span class="muted">'+esc(row.said200)+'</span>':'')
 if(zones200.said){noteStatus(zones200.said);zones200.said=''}
}
function zoneJump200(step){
 const s=strip190,wrong=zoneWrong200()
 if(!wrong.length)return
 const now=s.current-(s.pages[s.current]?.page||0)
 const i=step>0?wrong.find(x=>x>now)??wrong[0]:wrong.findLast(x=>x<now)??wrong.at(-1)
 stripGo190(i);stripTree190(s.pages[i])
}
// ---- editing
function zoneClose200(){zones200.pop?.remove();zones200.pop=null}
function zoneSet200(row,k,v){
 if(k in row.original||v)row.draft[k]=v;else delete row.draft[k]
 row.failed='';zones200.issues=null
 zonesPaint200()
}
function zoneEdit200(row,k,from){
 zoneClose200()
 if(!row)return
 if(row.lock||row.error){modal(zoneNames200[k]||'Чертёж','<p>'+esc(row.file)+'</p><p>'+esc(row.error||row.lock)+'</p>');return}
 const list=zoneIssues200(row).filter(i=>i.k===k)
 if(k==='ra'){
  if(!row.draft.ra){modal('Шероховатость','<p>Общий знак шероховатости не прочитан.</p>');return}
  modal('Общая шероховатость','<div id="problems87"><p class="muted">'+esc(row.file)+(rough33(row).detail?'<br>'+esc(rough33(row).detail):'')+'</p>'+roughBlock93()+'</div>',()=>{
   const v=pick.value(row)
   if(v===null){$('error').textContent='Укажите положительное число';return false}
   zoneSet200(row,'ra',v)
  },'Готово')
  const pick=bindRough93($('rough93'),row);return
 }
 const now=row.draft[k]||'',model=drawTarget(row,k),typo=list.find(i=>i.typo)?.typo,offers=[]
 if(model&&drawCompare(model)!==drawCompare(now))offers.push(['Из модели',model])
 if(typo?.fix)offers.push(['Исправить',typoFix130(now,typo.word,typo.fix)])
 if(k===zoneCode200)for(const [v] of zoneCodes200().slice(0,4))if(v!==now.trim())offers.push(['',v])
 // «Перв. примен.» is the designation of an assembly this drawing's part goes into.
 if(k==='first')for(const v of new Set(initial.filter(r=>r.docs?.includes(row.key)&&!r.a).map(r=>initial.find(x=>x.id===r.parent)?.mark).filter(Boolean)))if(drawCompare(v)!==drawCompare(now)&&offers.length<4)offers.push(['Сборка',v])
 const pop=zones200.pop=document.createElement('div')
 pop.className='zonePop200';pop.setAttribute('role','dialog');pop.setAttribute('aria-label',zoneNames200[k])
 pop.innerHTML='<b>'+esc(zoneNames200[k])+'</b>'+list.map(i=>'<small class="'+i.level+'">'+esc(i.text)+'</small>').join('')+
  '<textarea class="edit" rows="'+(k==='tt'?Math.min(12,now.split('\n').length+1):k==='name'?2:1)+'" spellcheck="false">'+esc(now)+'</textarea>'+
  offers.map(([t,v],i)=>'<button type="button" class="offer200" data-offer200="'+i+'">'+(t?'<span class="muted">'+t+'</span> ':'')+esc(t==='Исправить'?typo.fix:v)+'</button>').join('')+
  '<div class="line"><button type="button" class="primary" data-done200>Готово</button>'+(now!==(row.original[k]||'')?'<button type="button" data-undo200>Вернуть</button>':'')+(typo?'<button type="button" data-skip200>Это не ошибка</button>':'')+'</div>'+
  '<small class="muted">'+(k==='tt'?'Ctrl+Enter':'Enter')+' — готово, Esc — закрыть. В файл попадёт после «Записать».</small>'
 // Inside an open window of the program (dialog) the body would lie under it; the strip is never in one.
 document.body.append(pop)
 const a=from.getBoundingClientRect(),b=pop.getBoundingClientRect()
 pop.style.left=Math.max(8,Math.min(innerWidth-b.width-8,a.left))+'px'
 pop.style.top=Math.max(8,a.top-b.height-6>=8?a.top-b.height-6:Math.min(innerHeight-b.height-8,a.bottom+6))+'px'
 const area=pop.querySelector('textarea'),tidy=v=>k==='tt'?v.replace(/\r\n/g,'\n'):v.split(/\r?\n/).map(x=>x.trim()).filter(Boolean).join(k==='name'||k==='mat'?'\n':' ')
 const done=v=>{zoneClose200();if(tidy(v)!==tidy(now))zoneSet200(row,k,tidy(v))}
 area.focus();area.select()
 pop.onkeydown=e=>{
  e.stopPropagation()
  if(e.key==='Escape'){e.preventDefault();zoneClose200()}
  else if(e.key==='Enter'&&(k==='tt'?e.ctrlKey:!e.shiftKey)&&!e.isComposing&&!e.target.closest('button')){e.preventDefault();done(area.value)}
 }
 pop.onclick=e=>{
  const o=e.target.closest('[data-offer200]')
  if(o)done(offers[+o.dataset.offer200][1])
  else if(e.target.closest('[data-done200]'))done(area.value)
  else if(e.target.closest('[data-undo200]')){zoneClose200();zoneSet200(row,k,row.original[k]||'')}
  else if(e.target.closest('[data-skip200]')){zoneClose200();typoSkip130(typo.word);zones200.issues=null;zonesPaint200()}
 }
}
// A click on the strip: true when it was for a place of the title block.
function zoneClick200(e){
 const b=e.target.closest('[data-zone200]'),page=e.target.closest('[data-page190]')
 if(!page||!b)return false
 // The place of the requirements is only near, on a drawing of an assembly it may lie over a number of a leader.
 if(b.dataset.zone200==='tt'&&stripNear190(e,page))return false
 zoneEdit200(zoneRow200(strip190.pages[+page.dataset.page190]),b.dataset.zone200,b)
 return true
}
window.addEventListener('pointerdown',e=>{if(zones200.pop&&!e.target.closest('.zonePop200'))zoneClose200()},true)
// ---- writing
function zoneSave200(form='',only=null){
 zoneClose200()
 const table=new Set((drawingDrafts.get(snapshot.project)?.rows||[]).filter(r=>Object.keys(drawPatch(r)).length).map(r=>r.key))
 const all=only||zonePending200(),rows=all.filter(r=>!table.has(r.key)),busy200=all.filter(r=>table.has(r.key))
 const show=(k,v)=>esc(zoneText200(k,v)||'пусто')
 const html=rows.map(r=>'<p><b>'+esc(r.file)+'</b>'+(r.opened?' <span class="muted">открыт в КОМПАСе, будет закрыт</span>':'')+Object.entries(drawPatch(r)).map(([k,v])=>'<br>'+esc(zoneNames200[k]||k)+': '+show(k,r.original[k])+' → <b>'+show(k,v)+'</b>').join('')+'</p>').join('')+
  (form?'<p>Будет поставлен бланк '+esc(form)+'. Тексты штампа сохранятся.</p>':'')+
  busy200.map(r=>'<p class="muted">'+esc(r.file)+' · сначала запишите его правки в «Чертежах»</p>').join('')
 modal(form?'Сменить бланк и записать':'Записать в чертежи · '+rows.length,'<div class="review">'+html+'</div><p class="muted">Перед записью программа сделает резервную копию. Отмена — «История проекта».</p>',rows.length?()=>{
  setTimeout(()=>task('Записываю чертежи…',()=>zoneWrite200(rows,form)),0)
 }:null,form?'Сменить бланк и записать':'Записать')
}
async function zoneWrite200(rows,form){
 const z=zones200
 const result=await request('/cdw',{edits:rows.map(r=>({key:r.key,version:r.version,patch:drawPatch(r),closeClean:!!r.opened,...form?{form}:{}})),quiet:true})
 const bad=[],noCell=[],view=drawingViews77.get(snapshot.project)
 for(const x of result.items){
  const r=rows.find(y=>y.key===x.key)
  if(x.error){if(!form&&/нет графы «Код проекта»/.test(x.error))noCell.push(r);else bad.push(r.file+' · '+x.error);r.failed=x.error;continue}
  const stale=z.stale.get(r.key)||new Set()
  for(const k of Object.keys(drawPatch(r)))stale.add(k)
  if(r.pdf33)z.stale.set(r.key,stale)
  Object.assign(r,{failed:'',opened:false,version:x.version,stampMass:x.stampMass,continued:x.continued,original:{...x.fields},draft:{...x.fields}})
  const item=view?.items?.find(y=>y.key===r.key)
  if(item)Object.assign(item,{opened:false,version:x.version,stampMass:x.stampMass,continued:x.continued,fields:{...x.fields}})
 }
 z.issues=null;zonesPaint200()
 noteStatus('Записано чертежей · '+(rows.length-bad.length-noCell.length)+(bad.length+noCell.length?' · не записано · '+(bad.length+noCell.length):'')+(result.warning?' · '+result.warning:''))
 if(drawShown200())refreshDrawings77()
 const own=look.templates200?.drawForm||look.templates200?.specForm||''
 if(bad.length)modal('Не записано','<div class="review">'+bad.map(x=>'<p>'+esc(x)+'</p>').join('')+'</div>')
 else if(noCell.length&&own)zoneSave200(own,noCell)
 else if(noCell.length)modal('Код проекта не вписан','<div class="review">'+noCell.map(r=>'<p>'+esc(r.file)+'</p>').join('')+'</div><p>В бланке этих чертежей нет графы для кода проекта. Укажите свой бланк в «Настройки → Шаблоны → Бланк чертежа» и нажмите «Записать» ещё раз.</p>')
}
function zonePdf200(){
 const keys=[...zones200.stale.keys()]
 task('Экспорт…',async()=>{
  const res=await request('/export',{ids:data.filter(r=>r.docs?.some(k=>keys.includes(k))).map(r=>r.uid),drawKeys:keys,specs:[],outsideSpec:false,export43:look.export43||{},outName77:{sep:look.outSep77??' - ',name:look.outName77!==false,format:look.outFormat200!==false},formats:['pdf'],stepTypes:[],watermark:null,stay130:true})
  const stem=x=>String(x).split(/[\\/]/).pop().replace(/\.[^.]+$/,'').toLowerCase(),done=res.done.map(stem)
  for(const k of keys)if(done.some(n=>n.startsWith(stem(snapshot.files[k]))))zones200.stale.delete(k)
  if(res.done.length)await exported200(res)
  zonesPaint200()
  noteStatus('PDF обновлены · '+res.done.length)
  if(res.skipped.length)modal('PDF обновлены · '+res.done.length,'<div class="review">'+res.skipped.map(x=>'<p>'+esc(x)+'</p>').join('')+'</div>')
 })
}
// ---- the strip calls these (42-strip190.js)
function zoneMount200(box,scroll){
 const b=document.createElement('span')
 b.className='zoneBar200'
 box.querySelector('.sbBar180 .grow').after(b)
 b.onclick=e=>{
  const act=e.target.closest('[data-zoneact200]')?.dataset.zoneact200
  if(act==='on'){look.zones200=!zonesOn200();savePrefs();zoneClose200();zonesPaint200();if(zonesOn200()){zonesLoad200();zoneSure200()}}
  else if(act==='next'||act==='back')zoneJump200(act==='next'?1:-1)
  else if(act==='read')zoneReadAll200()
  else if(act==='save')zoneSave200()
  else if(act==='pdf')zonePdf200()
 }
 const say=document.createElement('div')
 say.className='zoneSay200';say.hidden=true
 box.querySelector('.sbBar180').after(say)
 say.onclick=e=>{
  const row=zoneRow200(strip190.pages[strip190.current]),x=e.target.closest('[data-zone200]')
  if(e.target.closest('[data-zoneread200]')){row.sure200=false;zoneSure200()}
  else if(x)zoneEdit200(row,x.dataset.zone200,strip190.scroll.querySelector('.current190 .zones200 [data-zone200="'+CSS.escape(x.dataset.zone200)+'"]')||x)
 }
 // A picture of a sheet has come: now it is known how the sheet lies.
 scroll.addEventListener('load',e=>{const el=e.target.closest?.('[data-page190]');if(el)zonePage200(el)},true)
 scroll.addEventListener('scroll',zoneClose200)
 zoneBar200()
}
function zoneCurrent200(){if(zonesOn200()){zonesLoad200();zoneSure200()}zoneBar200()}
if(strip190.box)zoneMount200(strip190.box,strip190.scroll)
