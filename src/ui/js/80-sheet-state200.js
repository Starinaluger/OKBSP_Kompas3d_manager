// The state of the sheet «СП» (approved by the user on a mock-up, 2026-12-23): a dot at the right of every row says only how the
// row is, a small window at the dot says why and offers the repair, two buttons at the left outside of the frame open the card
// and the links of the row, a line over the sheet says how the whole specification is.
// Nothing is checked here. The facts come from what is read already: the formats and the attached drawings (54, POST
// /specFormats200), the comparison with the assembly (s.origin), the drawings (drawings88), «СП ↔ СБ» (specChecks181, 37), and,
// for a row without a component, its documents (POST /specDocuments200) when its window opens.
// One list of facts feeds the dot and the window, so they never disagree.
var state200={pins:new Map(),hover:null,show:0,hide:0,top:0,docs:new Map(),ages:new Map()}
const stateSign200={ok:'M5 12.5l4.5 4.5L19 7.5',warn:'M12 4L2.8 20h18.4zM12 10v4.6M12 17.3v.2',bad:'M6 6l12 12M18 6L6 18',info:'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M12 11v5.5M12 7.4v.2',wait:'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M12 7v5l3.2 2'}
const stateWord200={ok:'в порядке',warn:'проверить',bad:'ошибка',info:'для сведения',wait:'ещё не проверено'}
const signSvg200=l=>'<svg class="sign200 '+l+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="'+stateWord200[l]+'"><path d="'+stateSign200[l]+'"/></svg>'
// What КОМПАС answered about the leaders of the drawing. It opens files, so it runs only on a click.
function stateCheck200(spw){specList181();return specChecks181.get(spw)}
const checkLevel200={error:'bad',warn:'warn',unchecked:'wait',info:'info'}
const posKinds200=new Set(['dup','lead_pos','sheet_pos']),sbKinds200=new Set(['lead_none','lead_manual','lead_mixed','lead_orphan','lead_unknown','sheet_extra','sheet_missing','partial'])
function checkIssues200(s,kinds){
 const c=stateCheck200(s.assembly.spw?.[0]),rows=s.draft.base?.rows||s.draft.rows
 // КОМПАС keeps a number for a material and does not print it: nobody sees that number, so it cannot be wrong.
 const unseen=i=>posKinds200.has(i.kind)&&i.evidence?.lines?.length&&i.evidence.lines.every(l=>rows.some(r=>r.section===l.section&&!r.position&&bare200(r.mark)===bare200(l.mark)&&bare200(r.name).startsWith(bare200(l.name))))
 return (c?.issues||[]).filter(i=>kinds.has(i.kind)&&i.level!=='info'&&!sbOff190(s.assembly,i)&&!unseen(i))
}
// ---- the facts of one row: [{level, text, html, act: [label, function(event)]}]
function stateScene200(s){
 const byUid=new Map(data.filter(r=>r.parent===s.assembly.id).map(r=>[r.uid,r]))
 return {s,spw:s.assembly.spw?.[0],byUid,drawn:drawings88(),check:stateCheck200(s.assembly.spw?.[0]),base:new Map((s.draft.base?.rows||[]).map(r=>[r.id,r])),links:links150(s).byRow}
}
function rowPart200(scene,row){for(const uid of scene.links.get(row.id)||[]){const r=scene.byUid.get(uid);if(r)return r}return null}
function docsSign200(s,row){return [snapshot.stamp,s.form?.version||'',sheetDocRef200(s,row,null).sign].join('|')}
function rowFactsOf200(scene,row){
 const {s,spw}=scene,part=rowPart200(scene,row),out=[],x=s.originRows?.get(row.id),name=k=>baseName77(snapshot.files[k]||'')
 const add=(level,text,act,html)=>out.push({level,text,act,html}),mine=(s.shownIssues||[]).filter(i=>i.rows.some(r=>r.id===row.id)),said=new Set()
 const issue=test=>{const i=mine.find(i=>!said.has(i)&&test(i));if(i)said.add(i);return i},level=i=>i.level==='bad'?'bad':'warn'
 const attach=['Подключить',()=>links200(part,{owner:s.assembly,attach:true})],links=['Исправить',()=>links200(part,{owner:s.assembly})]
 // Where the row comes from.
 const hand=issue(i=>i.kind==='asm_manual'||i.kind==='asm_gone'),docs=row.section===5?state200.docs.get(docsSign200(s,row)):null
 if(hand)add(level(hand),hand.text)
 else if(docs?.why==='aux')add('info','Вспомогательная строка: просто текст, файл к ней не подключить',['Превратить',e=>rowDocs200(s,row,e)])
 else if(x?.state==='own')add('info','Вписана вручную, есть только в СП. Это нормально')
 else if(!s.layout?.printed.some(r=>r.id===row.id)&&s.layout)add('info','Строка добавлена на листе, в СП ещё не записана')
 else if(x)add('ok','Связана с моделью'+(part?.file?' «'+name(part.file)+'»':part?' · виртуальная деталь':''))
 else if(s.origin?.apart)add('wait','Со сборкой не сравнено: СП к ней не подключена')
 else if(row.section!==5)add('wait','Со сборкой не сравнено'+(part?.file?'. Найдена модель «'+name(part.file)+'»':''),['Сравнить',()=>stateAsm200(s)])
 // The assembly.
 const qty=issue(i=>i.kind==='asm_qty'),bad=issue(i=>i.kind==='asm_data')
 if(qty)add(level(qty),qty.text)
 else if(x&&x.state!=='own'&&!hand)add('ok','Есть в сборке'+(row.quantity&&row.section!==35?', количество совпадает: '+row.quantity:''))
 if(bad)add(level(bad),bad.text)
 else if(x&&x.state!=='own'&&!hand)add('ok','Данные как в сборке')
 const mark=issue(i=>i.field==='mark'&&!i.kind)
 if(mark)add(level(mark),mark.text)
 // The drawing, or the specification of a subassembly.
 if(part?.file&&[15,20].includes(row.section)){
  const fmt=issue(i=>i.found&&i.kind!=='src'&&!String(i.kind||'').startsWith('asm_')),got=s.formats?.[part.uid],what=part.a?'Спецификация':'Чертёж'
  if(fmt)add(level(fmt),fmt.text,attach)
  else if(!s.issues)add('wait',s.issueError?'Подключённый документ не проверен. '+s.issueError:'Читаю, что подключено к строке…')
  else if(got?.docs.length)add('ok',what+(part.a?' подключена':' подключён')+' к строке: «'+got.docs.join('», «')+'»')
  else add('info',what+' к строке не подключ'+(part.a?'ена':'ён')+(row.format?', формат вписан: '+row.format:''),attach)
  for(const k of part.docs||[]){
   const item=linkRead200(k,scene.drawn)
   if(!item)add('wait','Виды не проверены: чертёж «'+name(k)+'» не прочитан или изменён после чтения')
   else if(item.error)add('wait','Виды не проверены. '+item.error)
   else if(linkedTo88(item,part))add('ok','Виды чертежа построены из этой модели')
   else if(off130('dw:link')||skipOn200(k,'link'))add('info','Связь видов с моделью не проверяется')
   else add('bad',linkTale200(item,part).short,item.links?.length&&local?['Перепривязать',()=>repairLinks88({key:k,model:part.filename})]:links)
  }
  const sheet=part.a?'':format150(part)
  if(sheet&&row.format&&!/[*Б]/i.test(row.format)){
   if(cell200('format',sheet)===cell200('format',row.format))add('ok','Формат '+row.format+', как на листе чертежа')
   else add('warn','Формат: в СП '+row.format+', на листе чертежа '+sheet,links)
  }
  // The issued PDF: of the drawing, for a subassembly of its specification.
  const pdfs=part.a?(part.spw||[]).slice(0,1).map(k=>[k,snapshot.specPdf?.[k]]):(part.pdf||[]).map(k=>[drawingOf200({r:part,key:k}),k])
  for(const [k,pdf] of pdfs){
   if(!pdf){add('info','PDF спецификации нет');continue}
   const age=state200.ages.get(snapshot.stamp+'|'+pdf),place=(pdfs.length>1?'«'+name(pdf)+'» ':'')+pdfPlace200(snapshot.files[pdf],snapshot.files[k])
   if(age==='stale')add('warn','PDF старее '+(part.a?'спецификации':'чертежа')+' · '+place,['Обновить',()=>pdfAgain200(part.a,k)])
   else add(age==='current'?'ok':'info','PDF есть'+(age==='current'?', свежий':'')+' · '+place)
  }
  if(!pdfs.length&&part.docs?.length)add('info','PDF чертежа нет',local?['Выпустить',()=>pdfAgain200(false,part.docs[0])]:null)
 }
 if(row.section===5)docFacts200(s,row,docs,add)
 const tie=i=>i.tie?['Брать из модели',()=>tieAsk200(i.tie.uids,i.tie.k)]:undefined
 for(const i of mine)if(!said.has(i))add(level(i),i.text,tie(i))
 for(const i of s.torn200||[])if(i.rows.some(r=>r.id===row.id))add('info',i.text,tie(i))
 posFacts200(scene,row,add)
 // The rest: the executions and the checks that are switched off.
 const base=String(row.mark||'').replace(/-\d{2,3}$/,''),runs=base?s.draft.rows.filter(r=>r!==row&&r.mark&&r.mark.replace(/-\d{2,3}$/,'')===base):[]
 if(runs.length)add('info','Исполнения в этой СП: '+runs.map(r=>r.mark.slice(base.length)||'базовое').join(', '))
 for(const i of (s.skipped200||[]).filter(i=>i.rows.some(r=>r.id===row.id)))add('info','Не проверяется: '+i.text,['Вернуть',()=>skipSet200(spw,{s:i.sign,k:i.field||'format',t:i.label},false)])
 return out
}
function pdfPlace200(pdf,source){
 const dir=p=>String(p||'').replace(/[\\/][^\\/]*$/,'')
 return archived200(pdf||'')?'в архиве':dir(pdf).toLowerCase()===dir(source).toLowerCase()?'рядом с исходным файлом':'в папке «'+dir(pdf).split(/[\\/]/).pop()+'»'
}
function pdfAgain200(spec,key){
 if(spec)return livePdfAgain200(key)
 task('Выпускаю PDF…',async()=>{busy('Делаю PDF…');await zoneExport200([key]);noteStatus('PDF обновлён · '+baseName77(snapshot.files[key]))})
}
// The menu of «Документация» has every action on its files.
function rowDocs200(s,row,e){
 const el=session150===s&&root150()?.querySelector('[data-sprow150="'+row.id+'"]')||[...document.querySelectorAll('[data-picrow200="'+CSS.escape(row.id)+'"]')].find(x=>picPlace200(x)?.s===s)?.closest('[data-page190]')
 if(el)specDocActions200(e,sheetDocRef200(s,row,el),'menu')
 else noteStatus('Откройте лист этой СП')
}
function docFacts200(s,row,res,add){
 const act=label=>[label,e=>rowDocs200(s,row,e)]
 if(!res||res.wait)return add('wait',res?'Читаю подключённые файлы…':'Подключённые файлы ещё не прочитаны')
 if(res.error)return add('wait','Подключённые файлы не прочитаны. '+res.error)
 for(const f of res.missing||[])add('bad','Подключённого файла нет: «'+f+'»',act('Заменить'))
 for(const f of res.files||[])add(f.attached?'ok':'info',f.attached?'Подключён «'+f.name+'»':'Найден по имени, не подключён «'+f.name+'»',f.attached||res.why==='aux'||f.ext==='PDF'?null:act('Подключить'))
 if(!res.files?.length&&!res.missing?.length&&res.why!=='aux')add(res.why==='off'?'wait':'info',res.why==='off'?'Связи не прочитаны: КОМПАС закрыт или не отвечает':'Файл не подключён',res.why==='off'?null:act('Подключить'))
}
async function rowDocsRead200(s,row){
 if(row.section!==5||!local||!s.assembly.spw?.length)return
 const key=docsSign200(s,row)
 if(state200.docs.has(key))return
 state200.docs.set(key,{wait:true})
 const ref=sheetDocRef200(s,row,null)
 let res
 try{res=await request('/specDocuments200',{spw:ref.spw,mark:plain150(ref.row.mark),name:plain150(ref.row.name)})}catch(error){res={error:error.message}}
 // A failed reading is asked again the next time.
 state200.docs.set(key,res)
 if(res.error||res.why==='off')setTimeout(()=>{if(state200.docs.get(key)===res)state200.docs.delete(key)},4000)
 stateRepaint200(s)
}
// The position in the SPW, on the leaders and in the specification on the sheet of the drawing: one line, the wrong number is red.
function checkRow200(scene,row){
 const was=scene.base.get(row.id)||row,rows=(scene.check?.rows||[]).filter(r=>r.section===was.section&&bare200(r.full||r.name)===bare200(was.name)),same=rows.filter(r=>bare200(r.mark)===bare200(was.mark))
 // An execution may have only «-01» for its designation there, then the position tells it from the others.
 return same.find(r=>r.pos===was.position)||same[0]||rows.find(r=>r.pos===was.position)
}
function posFacts200(scene,row,add){
 const {s,spw,check:c}=scene
 if(!row.position||row.section===5||!spw)return
 if(!c||c.error||!c.rows)return add('wait','Позиция '+row.position+'. С выносками на СБ не сверена'+(c?.error?'. '+c.error:''),local?['Сверить',()=>stateSb200(s)]:null)
 const r=checkRow200(scene,row)
 if(!r)return add('wait','Позиция '+row.position+'. В сверке с СБ этой строки нет')
 const near=i=>(i.evidence?.lines||[]).some(l=>l.pos===r.pos&&bare200(l.name)===bare200(r.name)),issues=c.issues.filter(i=>near(i)&&(posKinds200.has(i.kind)||sbKinds200.has(i.kind)||i.kind==='lead_twice')&&!sbOff190(s.assembly,i))
 const tied=[...new Set(r.leaders.filter(l=>l.linked).map(l=>l.shown))],sheets=c.drawings?.some(d=>d.sheet),n=v=>v===r.pos?esc(v||'—'):'<b class="bad">'+esc(v||'—')+'</b>'
 const parts=['в СП '+esc(r.pos||'—')],wrong=tied.some(v=>v!==r.pos)||r.sheet!=null&&r.sheet!==r.pos||issues.some(i=>i.kind==='dup')
 if(tied.length)parts.push('на выноске '+tied.map(n).join(', '))
 if(r.sheet!=null)parts.push('на листе СБ '+n(r.sheet));else if(sheets)parts.push('на листе СБ <b class="bad">нет</b>')
 if(row.position!==r.pos)parts.push('у нас на листе '+esc(row.position)+', не записано')
 const leads=[...new Set(r.leaders.map(l=>l.lead).filter(Boolean))],line={section:r.section,pos:r.pos,mark:r.mark,name:r.name}
 const list=issues.length?issues:[{kind:'sheet',level:'info',text:'Поз. '+r.pos+' · '+r.name,pos:r.pos,doc:'',view:'',evidence:{lines:[line],leads}}]
 add(wrong?'bad':tied.length&&!(sheets&&r.sheet==null)?'ok':'info','Позиция '+r.pos,c.drawings?.length?['Показать на СБ',()=>openPlace200(s.assembly,list,0,c.drawings)]:null,'Позиция '+esc(r.pos)+': '+parts.join(' · '))
 for(const i of issues){
  if(i.kind==='lead_none')add(checkLevel200[i.level],r.leaders.length?'Связанной выноски нет':'Выноски нет'+(i.level==='info'?', для этой строки это нормально':''))
  else if(i.kind==='lead_manual'||i.kind==='lead_mixed')add('warn','Номер на выноске вписан вручную, за позицией он не следит')
  else if(i.kind==='lead_twice')add('info','Позиция на нескольких выносках: '+[...new Set(r.leaders.map(l=>l.view).filter(Boolean))].join(', ')+'. Это не ошибка')
  else if(i.kind==='sheet_missing')add(checkLevel200[i.level],'В СП на листе чертежа этой строки нет')
  else if(i.kind==='dup')add('bad',i.text)
 }
}
// ---- the dots. The worst fact gives the colour; a row that lives in the specification only is grey.
function rowLevel200(scene,row,facts){
 const x=scene.s.originRows?.get(row.id),has=l=>facts.some(f=>f.level===l)
 return has('bad')?'bad':has('warn')?'warn':x?.state==='own'?'own':x?.state==='linked'||[15,20].includes(row.section)&&row.position&&has('ok')?'ok':row.position||row.section===5?'none':''
}
// Kept until something is read or changed: the leaders of the drawing ask for it at every move of the mouse.
function rowStates200(s,again=false){
 const out=new Map(),sign=s&&[s.issues,s.origin,s.draft.rows,s.shownIssues,stateCheck200(s.assembly.spw?.[0])]
 if(!again&&s?.states200?.sign.every((x,i)=>x===sign[i]))return s.states200.map
 if(!s?.issues&&!s?.issueError||!s.assembly.spw?.length||!s.originRows)return out
 const scene=stateScene200(s)
 for(const row of s.draft.rows){const l=rowLevel200(scene,row,rowFactsOf200(scene,row));if(l)out.set(row.id,l==='ok'&&!s.issues?'none':l)}
 s.states200={sign,map:out}
 return out
}
const stateNames200={bad:'есть ошибка',warn:'проверить',ok:'всё в порядке',own:'только в СП, это нормально',none:'проверено не всё'}
function paintDots200(s){
 const states=rowStates200(s,true),rows=new Map(s.draft.rows.map(r=>[r.id,r]))
 for(const line of root150().querySelectorAll('.spRow150:not(.spMore150)')){
  const id=line.dataset.sprow150,state=states.get(id)
  line.classList.toggle('spOwn200',state==='own')
  let dot=line.querySelector('.spDot200')
  if(!state||!(s.strip?marksOn200():zonesOn200())){dot?.remove();continue}
  if(!dot){dot=document.createElement('button');dot.type='button';dot.tabIndex=-1;line.append(dot)}
  dot.className='spDot200 '+state+'200'
  const row=rows.get(id);dot.setAttribute('aria-label',(row?.position?'Поз. '+row.position+' · ':'')+stateNames200[state])
 }
 // The leaders of the drawing beside the sheet take the colours of their rows.
 for(const h of [halves190?.main,halves190?.dock2])if(h?.sbDrawing180?.data)paintLeaders180(h.sbDrawing180)
 if(s.drawing)paintLeaders180()
 stateWins200();dotKey200()
 stateAges200(s)
 return states
}
// Whether the PDFs are older than their files: two dates of the disk, КОМПАС is not needed. Asked once for a reading of the project.
async function stateAges200(s){
 if(!local||!s.issues||s.ageJob200===snapshot.stamp)return
 const view=snapshot,stamp=s.ageJob200=view.stamp,asked=[]
 for(const r of data)if(r.parent===s.assembly.id&&r.file&&!r.excluded){
  if(r.a){const k=r.spw?.[0],pdf=k&&view.specPdf?.[k];if(pdf)asked.push({key:k,pdf})}
  else for(const pdf of r.pdf||[]){const key=drawingOf200({r,key:pdf});if(key)asked.push({key,pdf,drawing:true})}
 }
 let n=0
 for(const q of asked){
  if(snapshot!==view||session150!==s&&!picShown200(s))break
  const id=stamp+'|'+q.pdf
  if(state200.ages.has(id))continue
  try{state200.ages.set(id,(await request('/specPreview',{...q,check:true})).state);n++}catch{}
 }
 if(snapshot===view&&session150!==s&&!picShown200(s))s.ageJob200=''
 if(n)stateRepaint200(s)
}
function stateRepaint200(s){
 if(session150===s&&$('spSheets150'))paintIssues200()
 else{stateWins200();window.zonesPaint200?.()}
}
// ---- the window at a dot. Under the mouse it comes and goes; a click pins it, several may stay.
const pinKey200=(s,id)=>s.key+'|'+id
function winHtml200(w){
 const row=w.s.draft.rows.find(r=>r.id===w.id)
 if(!row)return false
 const scene=stateScene200(w.s)
 w.facts=rowFactsOf200(scene,row)
 const title=(row.position?'Поз. '+row.position+' · ':'')+factText200(row.name||row.mark),box=w.box,scroll=box.querySelector('ul')?.scrollTop||0
 const at=box.contains(document.activeElement)?document.activeElement.dataset.fact200:undefined
 box.setAttribute('aria-label',title);box.classList.toggle('pinned200',w.pinned)
 box.innerHTML='<header title="'+(w.pinned?'Потяните, чтобы переставить окно':'')+'"><b>'+esc(title)+'</b><button type="button" data-win200="pin" aria-pressed="'+w.pinned+'" title="'+(w.pinned?'Открепить':'Закрепить окно')+'" aria-label="'+(w.pinned?'Открепить':'Закрепить окно')+'">'+icon('mPin200')+'</button><button type="button" data-win200="close" title="Закрыть · Esc" aria-label="Закрыть">×</button></header>'+
  '<ul>'+w.facts.map((f,i)=>'<li>'+signSvg200(f.level)+'<span>'+(f.html||esc(f.text))+'</span>'+(f.act?'<button type="button" data-fact200="'+i+'">'+f.act[0]+' ›</button>':'')+'</li>').join('')+'</ul>'
 box.querySelector('ul').scrollTop=scroll
 if(at!==undefined)box.querySelector('[data-fact200="'+at+'"]')?.focus({preventScroll:true})
 return true
}
function winOpen200(s,id,dot,pinned){
 const key=pinKey200(s,id),old=state200.pins.get(key),row=s.draft.rows.find(r=>r.id===id)
 if(!row)return
 if(old){if(pinned){old.box.style.zIndex=58+(++state200.top%2);old.box.focus({preventScroll:true})}return}
 let w=state200.hover
 // From one dot to the next the window is there at once: only the first one appears.
 const quick=winWarm200()
 if(w&&pinKey200(w.s,w.id)!==key){winClose200(w);w=null}
 if(!w){
  const box=document.createElement('section')
  box.className='rowWin200';box.tabIndex=-1;box.setAttribute('role','dialog')
  w=state200.hover={s,id,key,box,pinned:false,view:snapshot.project}
  document.body.append(box);winBind200(w)
 }
 rowDocsRead200(s,row)
 if(pinned)winPin200(w)
 else winHtml200(w)
 if(!w.placed){w.placed=true;winPlace200(w,dot);if(!quick)w.box.classList.add('in200')}
 if(pinned)w.box.focus({preventScroll:true})
}
function winPin200(w,on=true){
 w.pinned=on
 if(on){state200.pins.set(w.key,w);if(state200.hover===w)state200.hover=null}
 else{state200.pins.delete(w.key);if(state200.hover&&state200.hover!==w)winClose200(state200.hover);state200.hover=w}
 winHtml200(w)
}
// soft: closed by the mouse. Esc, the wheel and the change of the sheet close at once.
function winWarm200(){return !!state200.hover||performance.now()-state200.gone<400}
function winClose200(w,soft){
 if(!w)return
 if(state200.hover===w){state200.hover=null;state200.gone=performance.now()}
 if(state200.pins.get(w.key)===w)state200.pins.delete(w.key)
 if(!soft)return w.box.remove()
 w.box.inert=true;w.box.classList.add('out200');setTimeout(()=>w.box.remove(),100)
}
// Beside the dot and never over it: at the right when there is room, otherwise under or over the row.
function winPlace200(w,dot){
 const a=dot.getBoundingClientRect(),b=w.box.getBoundingClientRect(),right=a.right+8,fits=right+b.width+8<=innerWidth
 const left=fits?right:Math.max(8,Math.min(innerWidth-b.width-8,a.right-b.width)),top=fits?a.top-8:a.bottom+4+b.height<=innerHeight-8?a.bottom+4:a.top-b.height-4
 winMove200(w,left,top)
 const at=w.box.style
 at.transformOrigin=Math.round(a.left+a.width/2-parseFloat(at.left))+'px '+Math.round(a.top+a.height/2-parseFloat(at.top))+'px'
}
function winMove200(w,left,top){
 const b=w.box.getBoundingClientRect()
 w.box.style.left=Math.max(8,Math.min(innerWidth-b.width-8,left))+'px'
 w.box.style.top=Math.max(8,Math.min(innerHeight-b.height-8,top))+'px'
}
function winBind200(w){
 const box=w.box
 box.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(!b)return
  if(b.dataset.win200==='close')return winClose200(w,true)
  if(b.dataset.win200==='pin'){winPin200(w,!w.pinned);box.querySelector('[data-win200=pin]').focus({preventScroll:true});return}
  const f=w.facts[+b.dataset.fact200]
  // The window under the mouse has done its work; a pinned one stays and shows what has changed.
  if(!w.pinned)winClose200(w)
  f?.act?.[1](e)
 })
 box.addEventListener('pointerdown',e=>{
  if(e.button||!w.pinned||!e.target.closest('header')||e.target.closest('button'))return
  const r=box.getBoundingClientRect(),dx=e.clientX-r.left,dy=e.clientY-r.top,move=m=>winMove200(w,m.clientX-dx,m.clientY-dy)
  e.preventDefault();box.setPointerCapture(e.pointerId);box.classList.add('dragged200')
  const end=()=>{box.removeEventListener('pointermove',move);box.classList.remove('dragged200')}
  box.addEventListener('pointermove',move);box.addEventListener('pointerup',end,{once:true});box.addEventListener('pointercancel',end,{once:true})
 })
}
// The open windows show the present state; the ones whose row or project has gone are closed.
function stateWins200(){
 for(const w of [state200.hover,...state200.pins.values()])if(w&&(w.view!==snapshot.project||!winHtml200(w)))winClose200(w)
}
document.addEventListener('mouseover',e=>{
 const t=state200,dot=e.target.closest?.('.spDot200'),inside=t.hover?.box.contains(e.target)
 clearTimeout(t.show)
 if(dot||inside)clearTimeout(t.hide)
 if(dot){
  const pic=picPlace200(dot),s=pic?.s||session150,id=pic?.row.id||dot.closest('[data-sprow150]')?.dataset.sprow150
  if(s&&id&&!e.buttons)t.show=setTimeout(()=>{if(dot.isConnected&&(pic||session150===s))winOpen200(s,id,dot,false)},winWarm200()?0:120)
 }else if(t.hover&&!inside){clearTimeout(t.hide);t.hide=setTimeout(()=>winClose200(t.hover,true),220)}
})
document.addEventListener('wheel',e=>{if(state200.hover&&!state200.hover.box.contains(e.target))winClose200(state200.hover)},{passive:true,capture:true})
window.addEventListener('keydown',e=>{
 const t=state200
 if(e.key!=='Escape'||!t.hover&&!t.pins.size||zones200.pop||!pop.hidden||$('dlg').open||document.querySelector('dialog[open]')||e.target.matches?.('input,textarea,select'))return
 const w=[...t.pins.values()].find(w=>w.box.contains(document.activeElement))||t.hover||[...t.pins.values()].at(-1)
 e.preventDefault();e.stopImmediatePropagation();winClose200(w)
},true)
// ---- the two buttons of a row, in the dark field at the left of the sheet
function rowActs200(s,row){
 const uids=s.links?.byRow.get(row.id),part=uids?.size&&componentOf200({assembly:s.assembly},[...uids]),what=esc(factText200(row.name||row.mark))
 const b=(act,sign,text)=>'<button type="button" tabindex="-1" data-rowact200="'+act+'" title="'+text+' · '+what+'" aria-label="'+text+' · '+what+'">'+icon(sign)+'</button>'
 const html=part?b('card','card105','Карточка')+b('links','link','Связи'):s.assembly.spw?.length&&row.section&&(row.name||row.mark)?b('docs','link','Подключённые файлы'):''
 return html&&'<span class="rowActs200">'+html+'</span>'
}
function rowAct200(s,row,act,e,el){
 const part=componentOf200({assembly:s.assembly},[...(s.links?.byRow.get(row.id)||[])])
 if(act==='docs')el?specDocActions200(e,sheetDocRef200(s,row,el),'menu'):rowDocs200(s,row,e)
 else if(part)act==='card'?card105(part):links200(part,{owner:s.assembly})
}
onSheet150('click',e=>{
 const s=session150,line=e.target.closest('[data-sprow150]'),dot=e.target.closest('.spDot200'),act=e.target.closest('[data-rowact200]')?.dataset.rowact200,state=e.target.closest('#spIssues200 [data-state200]')
 if(state&&s)return stateAct200(s,state.dataset.state200,e)
 if(!s||!line||!dot&&!act)return
 e.stopPropagation()
 if(dot){clearTimeout(state200.show);return winOpen200(s,line.dataset.sprow150,dot,true)}
 const row=s.draft.rows.find(r=>r.id===line.dataset.sprow150)
 if(row)rowAct200(s,row,act,e)
})
// ---- the state of the whole specification: {k, level, text, act: label}
function sheetParts200(s){
 const out=[],spw=s.assembly.spw?.[0],c=stateCheck200(spw),add=(k,level,text,act='')=>out.push({k,level,text,act})
 if(!spw)return out
 if(s.printState==='dirty')add('dirty','warn','СП открыта в КОМПАСе с несохранёнными правками')
 // The assembly drawing and its leaders.
 if(remarksRead200.has(spw))add('sb','wait','СБ: сверяю…')
 else if(!c)add('sb','wait','СБ: не сверена',local?'Сверить':'')
 else if(c.error)add('sb','wait','СБ: не сверена. '+c.error,'Повторить')
 else if(!c.drawings.length)add('sbCard','bad','СБ: чертежа нет','Подключить')
 else{
  const due=c.rows.filter(r=>r.pos&&r.section!==5&&(![35,40].includes(r.section)&&!r.own||r.leaders.some(l=>l.linked))),led=due.filter(r=>r.leaders.some(l=>l.linked)).length,left=checkIssues200(s,sbKinds200),sheet=left.filter(i=>i.kind.startsWith('sheet')).length
  if(!c.drawings.some(d=>d.attached))add('sbCard','bad','СБ: чертёж не подключён к самой СП','Подключить')
  if(left.length)add('sbShow',left.some(i=>i.level==='error')?'bad':left.some(i=>i.level==='warn')?'warn':'wait','СБ: '+(c.drawings.some(d=>d.attached)?'подключена · ':'')+'выносок '+led+' из '+due.length+(sheet?' · на листе расхождений: '+sheet:''),'Разобрать')
  else if(c.drawings.some(d=>d.attached))add('sb','ok','СБ: подключена полностью')
  const pos=new Set(checkIssues200(s,posKinds200).map(i=>i.pos)).size
  add('pos',pos?'bad':'ok',pos?'Позиции: не совпадают '+pos:'Позиции: совпадают',pos?'Показать':'')
 }
 // The assembly. What is not in the specification, what is too much there, what differs.
 const o=s.origin,kind=k=>(s.shownIssues||[]).filter(x=>x.kind===k).length,miss=kind('asm_missing'),gone=kind('asm_gone'),hand=kind('asm_manual'),old=kind('asm_data')+kind('asm_qty')
 if(!o)add('retry','wait',s.issueError?'Проверено не всё. '+s.issueError:'Сборка: сравниваю…',s.issueError?'Повторить':'')
 else if(o.wait)add('asm','wait','Сборка: не сравнена','Сравнить')
 else if(o.error)add('asm','wait','Сборка: не сравнена. '+o.error,'Повторить')
 else if(o.apart)add('asmApart','bad','Сборка: СП к ней не подключена')
 else if(miss+gone+hand+old)add('asmShow',miss+old?'bad':'warn','Сборка: '+[old&&'СП отстаёт, строк '+old,miss&&'нет в СП '+miss,gone&&'лишних '+gone,hand&&'вписано вручную '+hand].filter(Boolean).join(' · '),'Показать')
 else add('asm','ok','Сборка: совпадает')
 const form=s.formLyt200
 if(form)add('form',form.name?form.found?'ok':'warn':'info',!form.name?'Бланк: стандартный':form.found?'Бланк: свой, найден':'Бланк: «'+form.name+'» не найден, код проекта не печатается',form.name&&!form.found?'Указать':'')
 // КОМПАС numbers a section from the top: a number that goes back means the rows were moved or typed.
 const back=orderRow200(s)
 if(back)add('order','warn','Порядок: поз. '+back.position+' стоит не по номеру','Показать')
 return out
}
function orderRow200(s){
 let last=0
 for(const [n] of sections150)for(const r of s.draft.rows)if(r.section===n&&/^\d+$/.test(r.position)){if(+r.position<last)return r;last=+r.position}
 return null
}
// narrow: the one line over the strip shows only its beginning, so what needs a hand stands first there.
function stateHtml200(s,quiet,narrow){
 const list=sheetParts200(s),rank=x=>['bad','warn','wait','info','ok'].indexOf(x.level)
 list.sort((a,b)=>rank(a)-rank(b))
 if(!list.length)return ''
 if(quiet&&list.every(x=>x.level==='ok'||x.level==='info'))return '<span class="state200" title="'+esc(list.map(x=>x.text).join('\n'))+'"><i class="calm200"></i>Замечаний нет</span>'
 // What is in order takes one word each.
 const calm=narrow?[]:list.filter(x=>!x.act&&(x.level==='ok'||x.level==='info')&&x.text.includes(':'))
 return list.filter(x=>calm.length<2||!calm.includes(x)).map(x=>'<span class="state200">'+signSvg200(x.level)+'<span>'+esc(x.text)+'</span>'+(x.act?'<button type="button" class="plain" data-state200="'+x.k+'">'+x.act+' ›</button>':'')+'</span>').join('')+(calm.length<2?'':'<span class="state200" title="'+esc(calm.map(x=>x.text).join('\n'))+'">'+signSvg200('ok')+'<span>В порядке: '+esc([...new Set(calm.map(x=>x.text.split(':')[0]))].map(x=>x==='СБ'?x:x.toLowerCase()).join(', '))+'</span></span>')
}
async function stateSb200(s){
 const spw=s.assembly.spw[0],job=runSpec181([spw])
 noteStatus('Сверяю СП со сборочным чертежом в КОМПАСе…');stateRepaint200(s)
 await job
 const c=stateCheck200(spw)
 noteStatus(c?.error?'С СБ не сверено · '+c.error:'СП сверена со сборочным чертежом')
 stateRepaint200(s)
}
async function stateAsm200(s){
 noteStatus('Читаю сборку в КОМПАСе…')
 await loadOrigin200(s,false)
 noteStatus(s.origin?.error?'Со сборкой не сравнено · '+s.origin.error:s.origin?.apart?'СП не подключена к сборке':'СП сверена со сборкой')
 stateRepaint200(s)
}
// To a row of the sheet: on «SPW» of the strip or on the sheet «СП», with its window pinned.
function stateRow200(s,row){
 const show=()=>{
  const el=root150()?.querySelector('[data-sprow150="'+row.id+'"]')
  if(!el)return
  sheetSee200(el);highlight150([row.id],[...(s.links?.byRow.get(row.id)||[])],'sheet')
  const dot=el.querySelector('.spDot200');if(dot)winOpen200(s,row.id,dot,true)
 }
 if(session150===s&&$('spSheets150'))show();else if(!picGo200(s,row))liveOpen200(show)
}
function stateAct200(s,k,e){
 const spw=s.assembly.spw[0],c=stateCheck200(spw)
 if(k==='sb')stateSb200(s)
 else if(k==='sbCard')specCard170(spw)
 else if(k==='sbShow')openPlace200(s.assembly,checkIssues200(s,sbKinds200),0,c.drawings)
 else if(k==='pos')openPlace200(s.assembly,checkIssues200(s,posKinds200),0,c.drawings)
 else if(k==='asm')stateAsm200(s)
 else if(k==='retry'){s.issueError='';stateRepaint200(s);loadIssues200(s,0,session150!==s).then(()=>stateRepaint200(s))}
 else if(k==='form')askForm200([spw])
 else if(k==='order')stateRow200(s,orderRow200(s))
 else if(k==='asmShow'){
  const list=(s.shownIssues||[]).filter(x=>['asm_missing','asm_gone','asm_manual','asm_data','asm_qty'].includes(x.kind))
  openMenu(e,'СП и сборка',list.map(x=>[[x.pos&&'Поз. '+x.pos,plain150(x.name||''),x.title].filter(Boolean).join(' · '),()=>x.rows[0]?stateRow200(s,x.rows[0]):modal('Нет в СП','<p>'+esc(x.text)+'</p><p>Добавить строку на лист: кнопка «Нет на листе» над ним. В файл СП её поставит КОМПАС, когда обновит СП по сборке.</p>',null)]))
 }
}
