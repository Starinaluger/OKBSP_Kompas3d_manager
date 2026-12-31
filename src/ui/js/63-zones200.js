// Interactive drawings: on the sheets of the strip (42-strip190.js) the places of the title block, of the roughness and of the
// technical requirements show what the checks of «Чертежи» say about them, and a click edits the text there.
// - The rules are those of the table «Чертежи» (drawFlag, rough33, typoScan130, posMiss130), so a check switched off in the
//   settings is off here too. Nothing is measured on the picture: the places are those of the title block by ГОСТ 2.104, in
//   millimetres from the corner of the sheet; the place of the requirements is taken from the number of their lines.
// - The data are those of «Чертежи»: first the last known ones without КОМПАС, then the drawing in place is compared with its file.
// - An edit waits in zones200.rows (draft); «Записать» shows the list and writes through /cdw, with a backup and a check.
//   The PDF stays old until «PDF»: the new text lies over the sheet till then.
var zones200={key:'',project:'',rows:new Map(),byPdf:new Map(),stale:new Map(),issues:null,loading:null,pop:null,later:0,said:''}
const zoneCode200=drawCode200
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
    // Another version with the same former text: only something else in the file has changed, the edit still fits.
    if(old.version===row.version||Object.keys(patch).every(k=>(row.original[k]||'')===(old.original[k]||'')))Object.assign(row.draft,patch)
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
 if(z.project!==snapshot.project){z.project=snapshot.project;z.rows=new Map();z.stale=new Map();z.step=''}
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
 clearTimeout(strip190.sure200)
 strip190.sure200=setTimeout(async()=>{
  const p=strip190.pages[strip190.current],spec=specEntry200(p),row=spec?null:zoneRow200(p),key=z.key
  if((zonesOn200()||marksOn200())&&!strip190.box?.hidden&&spec&&!spec.state)return document.body.classList.contains('busy')?zoneSure200():specLoad200(spec)
  if(!zonesOn200()||strip190.box?.hidden||!row||row.sure200)return
  if(z.loading)return twoStrips200()?zoneSure200():undefined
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
 const specs=async()=>{for(const e of specsUnread200()){if(z.key!==key)return;noteStatus('Проверяю СП · '+baseName77(snapshot.files[e.spw]||''));await specLoad200(e)}noteStatus('Чертежи и СП прочитаны')}
 if(!keys.length)return specs()
 task('Читаю чертежи…',async()=>{
  for(let rest=keys;rest?.length&&z.key===key;){
   busy('Читаю чертежи · осталось '+rest.length)
   const part=await request('/cdw',{budget:true,keys:rest,quiet:true})
   zoneTake200(part.items,true);rest=part.rest
  }
  zonesPaint200()
  // Outside of the task: the reading of a specification waits until the window is free.
  setTimeout(specs,0)
 })
}
function zoneRow200(p){
 if(!p||p.spec||specPage200(p))return null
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
  const list=[],add=(k,text,level='bad',more={})=>list.push({k,text,level,label:(k?zoneNames200[k]+' · ':'')+text,...more})
  if(r.error)add('',r.error)
  else if(!r.unread200){
   for(const k of Object.keys(drawFields)){
    const flag=drawFlag(r,k)
    if(flag)add(k,flag==='Пусто'?'не заполнено':'в модели «'+drawTarget(r,k)+'»','bad',{sign:drawSign200(r,k)})
   }
   const rough=roughTip200(r)
   if(rough)add('ra',rough,'bad',{sign:roughSign200(r)})
   for(const t of typos.get(i)||[])if(!skipOn200(r.key,typoSign200(t)))add(t.k,'возможная опечатка «'+t.word+'»'+(t.fix?', чаще «'+t.fix+'»':''),'warn',{typo:t,sign:typoSign200(t)})
   if(!ignored33(r,'code')&&!off130('dw:code')&&!skipOn200(r.key,codeSign200(r))){
    const sign=codeSign200(r)
    const code=(r.draft[zoneCode200]||'').trim(),n=codes.find(x=>x[0]===code)?.[1]||0
    if(!code){if(withCode*2>=read.length&&withCode)add(zoneCode200,'не вписан, в проекте чаще «'+codes[0][0]+'»','warn',{sign})}
    else{const like=codes.find(x=>x[0]!==code&&x[1]>n&&bare(x[0])===bare(code));if(like)add(zoneCode200,'в проекте чаще «'+like[0]+'»','warn',{sign})}
   }
   if(r.reason===lostText88&&!r.old200&&!off130('dw:link')&&!skipOn200(r.key,'link')){const tale=linkTale200(r,linkOwner200(r.key));add('',tale.short,'bad',{sign:'link',tip:tale.full+'\n\nПравая кнопка — перепривязать виды или не проверять'})}
   if(!pairOwner200(r))for(const x of posMiss130(r))add('',posText130(x,r.leaders130.free),'bad',{sign:posSign200(x)})
  }
  if(r.failed)add('','Не записано · '+r.failed)
  out.set(r.key,list)
 })
 return out
}
// With the leaders against the specification, the same answer as on its sheet (85-pair200.js).
function zoneIssues200(row){return row?[...zoneAll200().get(row.key)||[],...!row.unread200&&!row.error&&pairState200(row)?.list||[]]:[]}
// ---- the places on the sheet, in millimetres from its top left corner: [field, x, y, width, height, turned]
function zoneRects200({p,w,h},row){
 const right=w-5,base=h-5,out=[]
 if(p.page)return [['mark',right-120,base-15,110,15]]
 out.push(['mark',right-120,base-55,120,15],['name',right-120,base-40,70,25],['first',5,h-292,15,60,true],[zoneCode200,5,h-172,15,27,true])
 if(!asmDraw33(row))out.push(['mat',right-120,base-15,70,15],['ra',right-55,5,55,24])
 ;[['110',30],['111',25],['112',20],['114',10],['115',5]].forEach(([n,y])=>out.push(['stamp:0:'+n,right-168,base-y,23,5]))
 // КОМПАС puts the requirements over the title block, about 7 mm for a line of 185 mm.
 const count=v=>String(v||'').split('\n').reduce((n,x)=>n+Math.max(1,Math.ceil(x.length/75)),0),high=Math.min(h-90,Math.max(count(row.draft.tt),count(row.original.tt))*7+14)
 out.push(['tt',right-185,base-57-high,185,high])
 return out.filter(z=>z[1]>=0&&z[2]>=0)
}
function zoneText200(k,v){
 if(k!=='ra')return fracShow200(v)
 try{const [text,,extra]=JSON.parse(v);return text+(extra?' (√)':'')}catch{return ''}
}
function zonePage200(el){
 el.querySelector('.zones200:not(.hoverRows200)')?.remove()
 const p=strip190.pages[+el.dataset.page190],spec=specPage200(p),row=spec?null:zoneRow200(p)
 if(spec)return specPaint200(el,p)
 if(!row||!zonesOn200())return
 const list=zoneIssues200(row),stale=zones200.stale.get(row.key),patch=drawPatch(row)
 const sheet=normSheet200(el)
 if(!sheet||row.unread200||row.error)return
 const {w,h}=sheet,box=document.createElement('div'),pc=(a,b)=>(a/b*100).toFixed(3)+'%'
 box.className='zones200';box.style.setProperty('--ratio200',w/h)
 box.innerHTML=zoneRects200(sheet,row).map(([k,x,y,ww,hh,up])=>{
  const own=list.filter(i=>i.k===k),edited=Object.hasOwn(patch,k),fresh=edited||stale?.has(k),skips=skipsHere200(row,k),off=ignored33(row,k)||!!skips.length
  const kind=own.some(i=>i.level==='bad')?'bad':own.length?'warn':fresh?'new':off||!zoneText200(k,row.draft[k]).trim()?'off':'ok'
  const title=[zoneNames200[k]+' · '+(zoneText200(k,row.draft[k])||'пусто'),...own.map(i=>i.text),edited?'Изменено, ещё не записано в чертёж':fresh?'Записано в чертёж, PDF прежний':'',skips.length?'Не проверяется: '+skips.map(x=>x.t).join('; '):off?'Не проверяется':'',row.lock||'Щелчок — изменить'+(own.length?', правая кнопка — не проверять':'')].filter(Boolean).join('\n')
  return '<button type="button" class="zone200 '+kind+(up?' up':'')+'" data-zone200="'+esc(k)+'" title="'+esc(title)+'" aria-label="'+esc(title)+'" style="left:'+pc(x,w)+';top:'+pc(y,h)+';width:'+pc(ww,w)+';height:'+pc(hh,h)+'">'+
   (fresh&&k!=='tt'?'<span style="font-size:'+(k==='mark'||k==='name'?5:3.5)/h*100+'cqh">'+esc(zoneText200(k,row.draft[k])||'—')+'</span>':'')+'</button>'
 }).join('')
 el.append(box)
}
function specPaint200(el,p){
 const sheet=normSheet200(el),e=specEntry200(p)
 if(!sheet||!zonesOn200()&&!marksOn200())return
 const {w,h}=sheet,box=document.createElement('div'),pc=(a,b)=>(a/b*100).toFixed(3)+'%'
 box.className='zones200';box.style.setProperty('--ratio200',w/h)
 const rows=picRows200(p,e)
 box.innerHTML=(rows&&'<div class="picRows200">'+rows+'</div>')+(zonesOn200()?specZones200(p):[]).map(([x,left,top,ww,hh])=>{
  const title=x.title+' · '+x.text+'\nЩелчок — исправить, правая кнопка — не проверять'
  return '<button type="button" class="zone200 '+x.level+'" data-zone200="'+x.k+'" title="'+esc(title)+'" aria-label="'+esc(title)+'" style="left:'+pc(left,w)+';top:'+pc(top,h)+';width:'+pc(ww,w)+';height:'+pc(hh,h)+'"></button>'
 }).join('')
 el.append(box)
 if(rows&&p===strip190.pages[strip190.current])stateAges200(e.s)
}
function zonesPaint200(){
 centerBadge200()
 drawGraphs200();firstAll200()
 const s=strip190
 if(!s.scroll)return
 for(const el of s.scroll.querySelectorAll('[data-page190]'))if(el.painted190)zonePage200(el)
 zoneBar200();stateWins200()
}
// ---- the bar over the strip
function zonePending200(){return [...zones200.rows.values()].filter(r=>Object.keys(drawPatch(r)).length)}
function zoneWrong200(){
 const seen=new Set(),out=[]
 strip190.pages.forEach((p,i)=>{
  const spec=specEntry200(p)
  if(spec){if(!seen.has(spec.key)){seen.add(spec.key);if(specIssues200(p).length)out.push(i)}return}
  const row=zoneRow200(p);if(row&&!seen.has(row.key)&&zoneIssues200(row).length){seen.add(row.key);out.push(i)}
 })
 return out
}
function zoneBar200(){
 const s=strip190,b=s.box?.querySelector('.zoneBar200')
 if(!b)return
 const on=zonesOn200(),wrong=on?zoneWrong200():[],n=zonePending200().length,unread=on?[...zones200.rows.values()].filter(r=>r.unread200).length+specsUnread200().length:0
 const now=s.bare200?undefined:s.pages[s.current],sheet=livePage200(now),marks=marksOn200(),spec=(on||marks)&&now?liveEntry200(now)||specEntry200(now):null,row=spec||!now?null:zoneRow200(now),at=wrong.findIndex(i=>spec?s.pages[i].key===spec.key:!!row&&zoneRow200(s.pages[i])===row)
 // Every button of this row keeps its place: what does not apply is off or unseen, not taken away.
 b.innerHTML='<label class="zoneTick200" title="Подсветить проверки на листах: красное — замечание, жёлтое — проверить, синее — ваша правка"><input type="checkbox" data-zoneact200="on"'+(on?' checked':'')+'><span>Контроль<i> ошибок</i></span></label>'+
  '<span class="zoneNav200'+(on?'':' off200')+'"><button type="button" data-zoneact200="back" title="Предыдущий чертёж с замечаниями"'+(wrong.length?'':' disabled')+'><svg viewBox="0 0 14 14" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8.5 3.5 5 7l3.5 3.5"/></svg></button><span class="'+(wrong.length?'bad':'muted')+'" title="Чертежей и СП с замечаниями в этом списке">'+(wrong.length?(at>=0?(at+1)+' из ':'')+wrong.length:'нет')+'</span><button type="button" data-zoneact200="next" title="Следующий чертёж с замечаниями"'+(wrong.length?'':' disabled')+'><svg viewBox="0 0 14 14" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5.5 3.5 9 7l-3.5 3.5"/></svg></button></span>'
 // What comes and goes stands at the end of the second row.
 s.box.querySelector('.zoneActs200').innerHTML=sheet&&local?liveActs200(sheet):(unread?'<button type="button" data-zoneact200="read" title="Эти чертежи и СП ещё не прочитаны, замечаний по ним нет. Нужен запущенный КОМПАС">Прочитать · '+unread+'</button>':'')+
  (n?'<button type="button" class="primary" data-zoneact200="save" title="Показать список правок и записать их в чертежи">Записать · '+n+'</button>':'')+
  (zones200.stale.size?'<button type="button" data-zoneact200="pdf" title="Чертежи записаны, а их PDF прежние. Выпустить заново">PDF · '+zones200.stale.size+'</button>':'')+
  (zones200.step&&!n?'<button type="button" data-zoneact200="undo" title="Вернуть чертежи и их PDF, какими они были до последней записи">↶ Отменить запись</button>':'')
 // The remarks of the sheet in place: one line that is always there, so that the sheets do not jump and nothing covers them.
 const say=s.box.querySelector('.zoneSay200'),list=spec?specIssuesOf200(spec):zoneIssues200(row)
 say.innerHTML=s.bare200?'<span class="muted">Чертежа нет, показана модель</span>':spec?specSay200(spec,list,now):!on?'':!row?'':(row.unread200?'<button type="button" class="plain" data-zoneread200>Чертёж ещё не прочитан · прочитать</button>':list.map((x,i)=>'<button type="button" data-say200="'+i+'" class="plain '+x.level+'"'+(x.k?' data-zone200="'+esc(x.k)+'"':'')+(x.pair?' data-pair200="'+i+'"':'')+' title="'+esc(x.tip||x.text)+'">'+esc((x.k?zoneNames200[x.k]+' · ':'')+x.text)+'</button>').join('')+pairSay200(row)||'<span class="muted">Замечаний нет</span>')+
  (row.lock?'<span class="muted">'+esc(row.lock)+'</span>':'')+(row.said200?'<span class="muted">'+esc(row.said200)+'</span>':'')
 sayFit200();fileLine200()
 if(zones200.said){noteStatus(zones200.said);zones200.said=''}
}
function specsUnread200(){
 const seen=new Map()
 for(const p of strip190.pages){const e=specEntry200(p);if(e&&!e.state)seen.set(e.key,e)}
 return [...seen.values()]
}
function specSay200(e,list,p){
 const on=zonesOn200(),marks=marksOn200(),miss=marks&&e.state!=='wait'&&marksMiss200(p,e),none=miss?'<span class="muted">'+esc('Пометки недоступны для этого вида · '+miss)+'</span>':''
 const say=t=>'<span class="muted">'+esc(t)+'</span>'
 if(e.state==='wait'||!e.state)return say('Проверяю СП…')
 if(e.state==='error')return none||say('СП не проверена · '+e.error)
 const old=specOld200(e)
 return none+(old?'<span class="warn" title="Замечания относятся к СП, места — к этому PDF">PDF отличается от СП, выпустите его заново</span>':'')+
  (marks?stateHtml200(e.s,!list.length&&!old&&!miss,true):'')+(on?list:[]).map((x,i)=>'<button type="button" data-say200="'+i+'" class="plain '+x.level+'" data-zone200="'+x.k+'" title="'+esc(x.text)+'">'+esc(x.title+(x.k.startsWith('stamp')?' · '+x.text:''))+'</button>').join('')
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
 // The drawings may have been read again while the text was typed.
 row=zones200.rows.get(row.key)||row
 if(k in row.original||v)row.draft[k]=v;else delete row.draft[k]
 row.failed='';zones200.issues=null
 zonesPaint200()
 // An edit is seen over the sheet of the file, not over the issued PDF. The requirements are never drawn over the sheet.
 if(k!=='tt'&&strip190.box&&!strip190.box.hidden&&!look.stripCdw200&&v!==(row.original[k]||'')){lookChip200('cdw');noteStatus('Правка видна в «CDW», в «PDF» прежний лист')}
}
function zonePlace200(pop,from){
 zones200.popTop=strip190.scroll?.scrollTop||0;zones200.popRow=0
 const a=from.getBoundingClientRect(),b=pop.getBoundingClientRect()
 pop.style.left=Math.max(8,Math.min(innerWidth-b.width-8,a.left))+'px'
 pop.style.top=Math.max(8,a.top-b.height-6>=8?a.top-b.height-6:Math.min(innerHeight-b.height-8,a.bottom+6))+'px'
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
 pop.className='zonePop200'+(k==='tt'?' ttPop200':'');pop.setAttribute('role','dialog');pop.setAttribute('aria-label',zoneNames200[k])
 pop.innerHTML='<b>'+esc(zoneNames200[k])+'</b>'+list.map(i=>'<small class="'+i.level+'">'+esc(i.text)+'</small>').join('')+
  '<textarea class="edit" rows="'+(k==='tt'?Math.max(8,Math.min(22,now.split('\n').length+3)):k==='name'?2:1)+'" spellcheck="false">'+esc(fracShow200(now))+'</textarea>'+
  offers.map(([t,v],i)=>'<button type="button" class="offer200" data-offer200="'+i+'">'+(t?'<span class="muted">'+t+'</span> ':'')+esc(t==='Исправить'?typo.fix:fracShow200(v))+'</button>').join('')+
  '<div class="line"><button type="button" class="primary" data-done200>Готово</button>'+(now!==(row.original[k]||'')?'<button type="button" data-undo200>Вернуть</button>':'')+(typo?'<button type="button" data-skip200>Это не ошибка</button>':'')+'</div>'+
  '<small class="muted">'+(k==='tt'||k==='mat'?'Дробь: {верх / низ}. ':'')+(k==='tt'?'Ctrl+Enter':'Enter')+' — готово, Esc — закрыть. В файл попадёт после «Записать».</small>'
 // Inside an open window of the program (dialog) the body would lie under it; the strip is never in one.
 document.body.append(pop)
 zonePlace200(pop,from)
 const area=pop.querySelector('textarea'),tidy=v=>k==='tt'?v.replace(/\r\n/g,'\n'):v.split(/\r?\n/).map(x=>x.trim()).filter(Boolean).join(k==='name'||k==='mat'?'\n':' ')
 const typed=()=>fracRead200(area.value,row.original[k])
 const done=v=>{zoneClose200();if(tidy(v)!==tidy(now))zoneSet200(row,k,tidy(v))}
 area.focus()
 // A long text is not chosen whole: one key would wipe it. The word in question is.
 const at=k==='tt'&&typo?area.value.indexOf(typo.word):-1
 if(k!=='tt')area.select();else if(at>=0)area.setSelectionRange(at,at+typo.word.length);else area.setSelectionRange(0,0)
 pop.onkeydown=e=>{
  e.stopPropagation()
  if(e.key==='Escape'){e.preventDefault();zoneClose200()}
  else if(e.key==='Enter'&&(k==='tt'?e.ctrlKey:!e.shiftKey)&&!e.isComposing&&!e.target.closest('button')){e.preventDefault();done(typed())}
 }
 pop.onclick=e=>{
  const o=e.target.closest('[data-offer200]')
  if(o)done(offers[+o.dataset.offer200][1])
  else if(e.target.closest('[data-done200]'))done(typed())
  else if(e.target.closest('[data-undo200]')){zoneClose200();zoneSet200(row,k,row.original[k]||'')}
  else if(e.target.closest('[data-skip200]')){zoneClose200();typoSkip130(typo.word);zones200.issues=null;zonesPaint200()}
 }
}
// A drawing whose places cannot be pressed says why; one that was not read is read now.
function zoneWhy200(page,e){
 const p=strip190.pages[+page.dataset.page190],row=zoneRow200(p),img=page.querySelector('.sheet190 img')
 if(!img||!p||p.spec||specPage200(p)||page.querySelector('.zones200:not(.hoverRows200)')||e.target.closest('.sbLead180'))return
 if(!zonesOn200())return noteStatus('Чтобы править графы на листе, включите «Контроль ошибок»')
 if(row?.error)return noteStatus('Правка недоступна · '+row.error)
 if(!row||row.unread200){
  noteStatus('Читаю чертёж, после этого графы можно будет править…')
  if(row)row.sure200=false
  return zoneSure200()
 }
 noteStatus('Правка на листе недоступна: размер листа не прочитан. Щёлкните правой кнопкой → «Открыть в КОМПАСе»')
}
// A click on the strip: true when it was for a place of the title block.
function zoneClick200(e){
 const b=e.target.closest('[data-zone200]'),page=e.target.closest('[data-page190]')
 if(page&&!b)zoneWhy200(page,e)
 if(!page||!b)return false
 // The place of the requirements is only near, on a drawing of an assembly it may lie over a number of a leader.
 if(b.dataset.zone200==='tt'&&stripNear190(e,page))return false
 const p=strip190.pages[+page.dataset.page190]
 if(specPage200(p))specOpen200(p,b.dataset.zone200,b)
 else zoneEdit200(zoneRow200(p),b.dataset.zone200,b)
 return true
}
window.addEventListener('pointerdown',e=>{if(zones200.pop&&!e.target.closest('.zonePop200'))zoneClose200()},true)
// ---- writing
function zoneSave200(form='',only=null){
 zoneClose200()
 const table=new Set((drawingDrafts.get(snapshot.project)?.rows||[]).filter(r=>Object.keys(drawPatch(r)).length).map(r=>r.key))
 const all=only||zonePending200(),rows=all.filter(r=>!table.has(r.key)),busy200=all.filter(r=>table.has(r.key))
 const spare=look.templates200?.drawForm||'',show=(k,v)=>esc(zoneText200(k,v)||'пусто'),own=new Map(rows.map(r=>[r.key,stampOwn200(r)]).filter(([,x])=>Object.keys(x).length))
 const html=rows.map(r=>'<p><b>'+esc(r.file)+'</b>'+(r.opened?' <span class="muted">открыт в КОМПАСе, будет закрыт</span>':'')+Object.entries(drawPatch(r)).map(([k,v])=>'<br>'+esc(zoneNames200[k]||k)+': '+show(k,r.original[k])+' → <b>'+show(k,v)+'</b>').join('')+(own.has(r.key)?stampOwnHtml200(r,own.get(r.key)):'')+stampLone200(r)+'</p>').join('')+
  (own.size?'<label class="option"><input type="checkbox" id="own200" checked> Изменить и сами модели: сборки, СП и штампы других их документов обновятся вместе с ними. Без галочки текст останется только в штампе и связь с моделью порвётся</label>':'')+
  (form?'<p>Будет поставлен бланк '+esc(form)+'. Тексты штампа сохранятся. На копии чертежа проверено: код проекта встаёт на лист.'+(look.templates200?.drawForm!==form?' Этот бланк запомнится в настройках.':'')+'</p>':'')+
  (!form&&spare&&rows.some(r=>drawPatch(r)[zoneCode200])?'<p class="muted">Где в бланке нет графы «Код проекта», встанет бланк из настроек: '+esc(baseName77(spare))+'. Тексты штампа сохранятся.</p>':'')+
  busy200.map(r=>'<p class="muted">'+esc(r.file)+' · сначала запишите его правки в «Чертежах»</p>').join('')
 modal(form?'Сменить бланк и записать':'Записать в чертежи · '+rows.length,'<div class="review">'+html+'</div><p class="muted">Перед записью программа сделает резервную копию. После записи сразу выпустит PDF, прежние уйдут в папку Old.</p>',rows.length?()=>{
  const mine=$('own200')?.checked?own:new Map()
  setTimeout(()=>task('Записываю чертежи…',()=>zoneWrite200(rows,form,mine)),0)
 }:null,form?'Сменить бланк и записать':'Записать')
}
// The rows as their files are now. The program may have written a drawing since its edit was typed (a PDF, a name, a mass): the edit
// kept the old version of the file and was refused for ever. An edit that is in the file already is done, one whose place has
// another text now is not written over it. КОМПАС reads only the files that have changed.
async function zoneNow200(rows){
 const z=zones200,want=new Map(rows.map(r=>[r.key,drawPatch(r)])),said=z.said,lost=[]
 const {items}=await request('/cdw',{keys:rows.map(r=>r.key),quiet:true})
 zoneTake200(items.filter(x=>x.fields&&!x.error),true);z.said=said
 return {lost,rows:rows.map(r=>{
  const now=z.rows.get(r.key)
  if(!now||now===r)return r
  now.tie200=r.tie200
  const patch=want.get(r.key),gone=Object.keys(patch).filter(k=>drawPatch(now)[k]!==patch[k]&&(now.original[k]||'')!==patch[k])
  if(gone.length)lost.push(r.file+' · чертёж изменился, правка снята: '+gone.map(k=>zoneNames200[k]||k).join(', ')+'. Впишите её ещё раз')
  return now
 })}
}
async function zoneWrite200(rows,form,fresh200=new Map(),partial=false,retry=null){
 const project=snapshot.project,retries=[]
 const z=zones200,mine=r=>fresh200.get(r.key)||{},now200=await zoneNow200(rows),spare=look.templates200?.drawForm
 rows=now200.rows
 // A new name of a model goes to all its files at once (89-record200.js), the rest is of this drawing alone.
 const edits=rows.map(r=>({key:r.key,version:r.version,patch:Object.fromEntries(Object.entries(drawPatch(r)).filter(([k])=>!(k in mine(r)))),closeClean:!!r.opened,...form?{form}:spare?{spare}:{},...r.tie200?.length?{tie200:r.tie200}:{}})).filter(x=>x.tie200||Object.keys(x.patch).length)
 if(retry&&rows.length){
  if(rows.length!==1||rows[0].key!==retry.key||rows[0].version!==retry.version||snapshot.project!==project)throw Error('Чертёж изменился. Обновите проект.')
  edits.splice(0,edits.length,retry)
 }
 for(const r of rows)r.tie200=false
 const result=edits.length?await request('/cdw',{edits,quiet:true}):{items:[]}
 if(result.step)z.step=result.step
 let own='',lateStep=''
 const bad=now200.lost,noCell=[],fresh=[],late=new Set(),notes=[],view=drawingViews77.get(snapshot.project)
 for(const x of result.items){
  const r=rows.find(y=>y.key===x.key)
  if(x.massRetry&&!fresh200.has(x.key))retries.push({r,edit:{...edits.find(y=>y.key===x.key),recalc200:x.massRetry}})
  if(x.freshMass&&snapshot.project===project){
   const {file,emb,grams}=x.freshMass
   for(const list of [initial,data])for(const row of list)if(row.file===file&&(row.emb||0)===emb)row.mass=grams
  }
  if(x.recalculated)for(const list of [initial,data])for(const row of list)if(row.file===x.recalculated.file)row.version=x.recalculated.version
  if(x.error){if(x.form&&x.form!==form||!form&&/нет графы «Код проекта»/.test(x.error)){noCell.push(r);own=x.form||own}else bad.push(r.file+' · '+x.error);r.failed=x.error;continue}
  const stale=z.stale.get(r.key)||new Set()
  for(const k of Object.keys(drawPatch(r)))stale.add(k)
  z.stale.set(r.key,stale);fresh.push(r.key)
  Object.assign(r,{failed:'',opened:false,version:x.version,stampMass:x.stampMass,continued:x.continued,src200:x.src200,original:{...x.fields},draft:{...x.fields,...Object.fromEntries(Object.keys(mine(r)).map(k=>[k,r.draft[k]]))}})
  const item=view?.items?.find(y=>y.key===r.key)
  if(item)Object.assign(item,{opened:false,version:x.version,stampMass:x.stampMass,continued:x.continued,src200:x.src200,fields:{...x.fields}})
 }
 if(fresh200.size){
  busy('Записываю модели и их документы…')
  try{
   const named=rows.filter(r=>fresh200.has(r.key)),models=await stampModels200(named,fresh200,partial)
   for(const k of new Set([...named.map(r=>r.key),...models.followed||[]])){late.add(k);if(!fresh.includes(k))fresh.push(k);z.stale.set(k,z.stale.get(k)||new Set(['name']))}
   for(const r of named)r.failed=''
   lateStep=models.step||'';if(lateStep)z.step=lateStep
   for(const spw of new Set(data.flatMap(r=>r.spw||[])))if(named.some(r=>data.some(x=>x.file===r.model.file&&(x.spw?.includes(spw)||data[x.parent]?.spw?.includes(spw)))))staleSpec200(spw)
   if(models.noteWarning)notes.push(...models.noteWarning.split(' · '))
  }catch(e){
   z.issues=null;zonesPaint200()
   if(paperStop200(e,again=>task('Записываю модели и их документы…',()=>zoneWrite200(rows.filter(r=>fresh200.has(r.key)),'',fresh200,again))))return
   return modal('Модели не изменены','<p class="bad">'+esc(e.message)+'</p>'+(fresh.length?'<p>Остальные правки штампов записаны.</p>':''))
  }
 }
 z.issues=null;zonesPaint200()
 noteStatus('Записано чертежей · '+rows.filter(r=>!r.failed).length+(bad.length+noCell.length?' · не записано · '+(bad.length+noCell.length):'')+(result.warning?' · '+result.warning:''))
 if(fresh.length){
  busy('Делаю PDF…')
  try{
   // Each PDF belongs to the step of the history that has written its drawing.
   let made=0
   for(const [keys,step] of [[fresh.filter(k=>!late.has(k)),result.step||''],[[...late],lateStep]])if(keys.length){
    const pdf=await zoneExport200(keys,step);made+=pdf.made;bad.push(...pdf.bad.map(x=>'PDF · '+x))
   }
   noteStatus('Записано чертежей · '+fresh.length+' · PDF обновлены · '+made)
  }catch(e){bad.push('PDF · '+e.message)}
 }
 if(drawShown200())refreshDrawings77()
 // The form has put the code on the sheet: the next drawings get it at once.
 if(result.items.some(x=>x.freshMass)&&snapshot.project===project){
  render()
  isoSchedule200(snapshot)
 }
 if(form&&fresh.length&&look.templates200?.drawForm!==form){look.templates200={...look.templates200,drawForm:form};savePrefs()}
 if(notes.length&&!bad.length)modal('Записано, проверьте документы','<div class="review">'+notes.map(x=>'<p>'+esc(x)+'</p>').join('')+'</div>')
 else if(bad.length){
  modal('Сделано не всё','<div class="review">'+[...bad,...notes].map(x=>'<p>'+esc(x)+'</p>').join('')+'</div>'+(rows.some(r=>r.failed)?'<p>Ваши правки остались на листе. Исправьте причину и нажмите «Записать» ещё раз, лишнюю правку уберёт «Вернуть» в окне графы.</p>':''))
  for(const {r,edit} of retries){
   const b=document.createElement('button')
   b.type='button';b.textContent='Пересчитать и записать · '+edit.recalc200.name
   b.onclick=()=>modal('Пересчитать массу детали?', '<p>'+esc(edit.recalc200.name)+' → '+esc(r.file)+'</p><p>Сохранится модель, повторятся правки чертежа и обновится PDF. Перед записью создаётся резервная копия. Отмена через «Историю».</p>',()=>{
    if(snapshot.project!==project||zones200.rows.get(r.key)!==r){$('error').textContent='Данные изменились. Повторите проверку.';return false}
    task('Записываю массу детали и чертёж…',()=>zoneWrite200([r],form,new Map(),false,edit))
   },'Пересчитать и записать')
   $('body').querySelector('.review').append(b)
  }
 }
 else if(noCell.length&&own)zoneSave200(own,noCell)
 else if(noCell.length)modal('Код проекта не вписан','<div class="review">'+noCell.map(r=>'<p>'+esc(r.file)+'</p>').join('')+'</div><p>В бланке этих чертежей нет графы для кода проекта. Бланк с такой графой на листе рядом с бланком из настроек не найден. Укажите его в «Настройки → Шаблоны → Бланк чертежа» и нажмите «Записать» ещё раз.</p>')
}
// The PDFs of the written drawings. They belong to the step of the history, so its undo brings the former ones back from «Old».
async function zoneExport200(keys,step=zones200.step){
 const z=zones200,stem=x=>String(x).split(/[\\/]/).pop().replace(/\.[^.]+$/,'').toLowerCase()
 const res=await request('/export',{ids:data.filter(r=>r.docs?.some(k=>keys.includes(k))).map(r=>r.uid),drawKeys:keys,specs:[],outsideSpec:false,export43:look.export43||{},outName77:{sep:look.outSep77??' - ',name:look.outName77!==false,format:look.outFormat200!==false},formats:['pdf'],stepTypes:[],watermark:null,stay130:true,...step?{step}:{}})
 const done=res.done.map(stem)
 for(const k of keys)if(done.includes(stem(snapshot.files[k])))z.stale.delete(k)
 if(res.done.length)await exported200(res)
 // A drawing without a PDF has one now.
 z.key='';await zonesLoad200();zonesPaint200()
 return {made:res.done.length,bad:res.skipped.filter(x=>!x.startsWith('Архив · '))}
}
function zonePdf200(){
 task('Делаю PDF…',async()=>{
  const {made,bad}=await zoneExport200([...zones200.stale.keys()])
  noteStatus('PDF обновлены · '+made)
  if(bad.length)modal('PDF не сделаны','<div class="review">'+bad.map(x=>'<p>'+esc(x)+'</p>').join('')+'</div>')
 })
}
// The undo of the last write from the strip. The same request as «История проекта».
async function zoneUndo200(){
 const step=zones200.step
 if(diffs().length||drawingDrafts.has(snapshot.project))return modal('Есть незаписанные правки','<p>Сначала примените или отмените правки в таблицах: после отмены записи проект покажется заново.</p>')
 try{
  if((await request('/history')).latest!==step){zones200.step='';zoneBar200();return noteStatus('После этой записи были другие. Отмените их по порядку: «История»')}
 }catch(e){return noteStatus(e.message)}
 modal('Отменить последнюю запись?','<p>Чертежи вернутся из резервной копии, их прежние PDF — из папки Old. Если файлы с тех пор менялись, программа остановится и скажет об этом.</p>',()=>{
  setTimeout(()=>task('Возвращаю чертежи и PDF…',()=>historyBack200(step)),0)
 },'Отменить запись')
}
async function historyBack200(step){
 const at=strip190.pages[strip190.current],result=await request('/history',{restore:step}),z=zones200
 z.step='';z.rows=new Map();z.stale=new Map();z.key=''
 const view=drawingViews77.get(snapshot.project);if(view)view.items=null
 loadSnapshot(result.snapshot)
 if(result.pdfs?.length)freshPdf200(result.pdfs)
 // The sheet that was in place comes back.
 const i=at?strip190.pages.findIndex(p=>p.key===at.key&&p.page===at.page):-1
 if(i>=0&&strip190.box&&!strip190.box.hidden){stripGo190(i);stripTree190(strip190.pages[i])}
 // The sheet «СП» in the other half draws itself later and takes the strip along.
 if(at)setTimeout(()=>{const p=strip190.pages[strip190.current],n=strip190.pages.findIndex(p=>p.key===at.key&&p.page===at.page);if(n>=0&&p?.key!==at.key&&!strip190.box?.hidden)stripGo190(n)},500)
 zoneCurrent200()
 noteStatus('Предыдущая версия восстановлена'+(result.pdfs?.length?' · прежних PDF · '+result.pdfs.length:''))
 if(result.pdfLeft?.length)modal('Чертежи восстановлены, PDF не все','<div class="review">'+result.pdfLeft.map(x=>'<p>'+esc(x)+'</p>').join('')+'</div>')
}
// «Контроль ошибок», one switch for the strip and for «Слои» (23-links.js): the marks of errors on the sheets of drawings, on the
// printed and the edited sheets of the specifications and on the leaders. The red buttons «Замечания» stay.
function zoneSwitch200(on){
 look.zones200=on;savePrefs();zoneClose200();zonesPaint200()
 if(on){zonesLoad200();zoneSure200()}
 if(session150&&$('spSheets150'))paintIssues200()
 for(const d of [halves190?.main?.sbDrawing180,halves190?.dock2?.sbDrawing180,...sheetLeaves200()])if(d?.data)paintLeaders180(d)
}
// ---- the strip calls these (42-strip190.js)
function zoneMount200(box,scroll){
 const b=document.createElement('span')
 b.className='zoneBar200'
 box.querySelector('.viewMenu200').before(b)
 const acts=document.createElement('span'),line=document.createElement('div')
 acts.className='zoneActs200';line.className='zoneLine200'
 b.onclick=acts.onclick=e=>{
  const act=e.target.closest('[data-zoneact200]')?.dataset.zoneact200
  if(act==='on')zoneSwitch200(!zonesOn200())
  else if(act==='next'||act==='back')zoneJump200(act==='next'?1:-1)
  else if(act==='read')zoneReadAll200()
  else if(act==='save')zoneSave200()
  else if(act==='pdf')zonePdf200()
  else if(act==='undo')zoneUndo200()
  else if(act)liveAct200(act,e)
 }
 const count=box.querySelector('.sbCount200'),say=document.createElement('div')
 say.className='zoneSay200';line.append(say,box.querySelector('.sbSummary180'),count,acts)
 // Under the sheet: what is said about it changes, and the bar over it stays one line.
 scroll.after(line)
 say.addEventListener('wheel',e=>{if(!e.ctrlKey&&say.scrollWidth>say.clientWidth){e.preventDefault();say.scrollLeft+=e.deltaY||e.deltaX}},{passive:false})
 say.onclick=e=>{
  if(e.target.closest('.sayAll200'))return sayAll200(e)
  const now=strip190.pages[strip190.current],live=liveEntry200(now),spec=live||specEntry200(now),row=zoneRow200(now),x=e.target.closest('[data-zone200]')
  if(spec){
   const state=e.target.closest('[data-state200]')
   if(state)stateAct200(spec.s,state.dataset.state200,e)
   else if(live&&x){const issue=specIssuesOf200(live).find(y=>y.k===x.dataset.zone200);if(issue)liveIssue200(issue)}
   else if(x){
    const issue=specIssues200(now).find(y=>y.k===x.dataset.zone200)
    const away=issue?.page!=null&&issue.page!==now.page,k=x.dataset.zone200
    const open=()=>specOpen200(now,k,strip190.scroll.querySelector('.current190 .zones200 [data-zone200="'+CSS.escape(k)+'"]')||say)
    // The scroll to the other sheet closes the small window, so it opens after it.
    if(away){stripGo190(strip190.current-now.page+issue.page);setTimeout(open,200)}else open()
   }
   return
  }
  const pair=e.target.closest('[data-pair200]')
  if(pair)pairAct200(row,pair.dataset.pair200)
  else if(e.target.closest('[data-zoneread200]')){row.sure200=false;zoneSure200()}
  else if(x)zoneEdit200(row,x.dataset.zone200,strip190.scroll.querySelector('.current190 .zones200 [data-zone200="'+CSS.escape(x.dataset.zone200)+'"]')||x)
 }
 // A picture of a sheet has come: now it is known how the sheet lies.
 scroll.addEventListener('load',e=>{const el=e.target.closest?.('[data-page190]');if(el)zonePage200(el)},true)
 // The event of a scroll made before the window opened may come later.
 scroll.addEventListener('scroll',e=>{if(Math.abs(scroll.scrollTop-(zones200.popTop||0))>3||e.target.matches?.('.docRow200'))zoneClose200()},true)
 zoneBar200()
}
function zoneCurrent200(){if(zonesOn200()||marksOn200()){zonesLoad200();zoneSure200()}zoneBar200()}
if(strip190.box)zoneMount200(strip190.box,strip190.scroll)
