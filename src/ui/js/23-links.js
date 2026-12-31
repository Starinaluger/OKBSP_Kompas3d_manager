// Marks of a row of «Структура»: what has to be checked and what the component is linked with.
// The drawings that have been read in this session, by key.
function drawings88(){
 const view=drawingViews77.get(snapshot.project)
 return new Map((view?.stamp===snapshot.stamp?view.items||[]:[]).map(x=>[x.key,x]))
}
function linkedTo88(item,r){return (item.links||[]).some(x=>x.toLowerCase()===r.filename.toLowerCase())}
function lostDocs88(r,drawn=drawings88()){return r.file&&!unchecked113(r)&&!off130('link')&&!ruleOff190(r,'link')?r.docs.filter(k=>{const item=drawn.get(k);return item&&!item.error&&!skipOn200(k,'link')&&!linkedTo88(item,r)}):[]}
// All the rows of one model, one for each assembly that contains it.
function places88(r){
 const rows=r.file?data.filter(x=>x.file===r.file):[r]
 return [...new Map(rows.filter(x=>x.parent!=null).map(x=>[data[x.parent].file||x.parent,x])).values()]
}
function linkCount88(r){return r.docs.length+(r.spw?.length||0)+r.pdf.length+places88(r).length}
// The problems that a row had before the edits that are not applied yet.
const firstNotes95=new Map()
function fixed95(r){
 const old=initial[r.id],changed=old&&['idx','name','mark'].some(k=>propertyChanged(r,old,k)),note=notes88.get(r.id)
 if(!changed){if(note)firstNotes95.set(r.uid,note);else firstNotes95.delete(r.uid);return null}
 const issue=compareNames(old),was=firstNotes95.get(r.uid)
 return {issue,note:was||''}
}
function marks88(r,drawn){
 const issue=issues80.get(r.id),note=notes88.get(r.id),lost=lostDocs88(r,drawn).length,clash=clashes200(r),torn=tornBad200(r),bad=(issue?.fields.length||0)+Number(!!note)+lost+clash.length+torn.length,links=linkCount88(r),fixed=fixed95(r)&&!bad,tip=clashTip200(clash)
 // An object out of the checks keeps a grey mark: through it the checks are turned on again.
 const off=unchecked113(r)?'<button type="button" class="plain count85 off113" data-problems88 title="Не проверяется · исключён вручную&#10;Щелчок — включить проверку">⊘</button>':''
 const red=off||(bad||fixed?'<button type="button" class="plain count85'+(bad?'':' fixed200')+'" data-problems88 aria-label="'+(bad?'Замечаний · '+bad:'Исправлено, не записано')+'" title="'+esc([bad>1?'Замечаний · '+bad:'',fixed?'Изменено, но ещё не применено':'',issue?.tip,note,...torn,lost?'Виды чертежа построены не из этой модели':'',tip,'Щелчок — посмотреть и исправить'].filter(Boolean).join('\n'))+'">'+(bad||'✓')+'</button>':'')
 const loose=dimRowTip200(dimRow200(r,drawn)),violet=loose&&!off?'<button type="button" class="plain count85 loose200" data-loose200 aria-label="'+esc(loose.split('\n')[0])+'" title="'+esc(loose)+'"></button>':''
 return '<span class="marks88"'+(tip?' data-clash200="'+esc(tip)+'"':'')+(violet?' data-dims200="'+esc(loose)+'"':'')+'>'+red+violet+(links?'<button type="button" class="plain count85 good88" data-links88 title="Связей · '+links+'&#10;Щелчок — показать граф"><span>'+links+'</span>'+icon('link')+'</button>':'')+'</span>'
}
// The file name is an index and a title. Only the title is compared with the name.
function splitTitle88(stem){
 const code=shortIndex({idx:stem}),title=code?stem.slice(code.length).replace(sepStrip77(),''):stem.replace(/^\[(?:ПРОЧИЕ|СТАНДАРТ)\]\s*/iu,'')
 return [stem.slice(0,stem.length-title.length),title]
}
// The differences are drawn behind the text of a field, so it can be edited as usual.
function backText97(field,html){field.previousElementSibling.innerHTML=html||''}
// «Было» under a field and the green marks of the new text in it.
function showEdit103(field,was,old){
 const layer=field.parentNode.querySelector('.new97'),pair=edited103(old,field.value)
 was.hidden=field.value===old
 was.innerHTML='Было · '+(pair[0]||'—')
 layer.innerHTML=was.hidden?'':pair[1]
 // The marks stand behind the letters, so a text with other spaces or lines cannot be marked.
 if(layer.textContent!==field.value.trimEnd())layer.innerHTML=''
}
// The tick that takes the object out of all the checks: in the window of the red button and in the card.
function skipBox113(r){return '<label class="option skip113" title="Замечания по этому объекту не показываются: имена, индекс, дубли, чертежи, шероховатость. Действует на этом компьютере"><input type="checkbox" data-skip113 '+(unchecked113(r)?'checked':'')+'> Не проверять этот объект</label>'+ruleBox190(r)}
function bindSkip113(box,r,after){
 const tick=box.querySelector('[data-skip113]')
 if(tick)tick.onchange=()=>{setUnchecked113(r,tick.checked);after?.()}
 // Single checks of the object (44-rules190.js).
 bindRules190(box,r,after)
}
// What is wrong with the index at the start of a file name (the same rules as prepare43, 02-names.js), for the text being typed.
// lead is the part to mark; std and twin are the explanations, empty when that rule is kept.
function indexCheck200(r,idx){
 const stem=String(idx||'').trim(),code=shortIndex({idx:stem}),lead=code||stem.match(/^[^\s_–—-]+/u)?.[0]||''
 const kinds=[...new Set([usualIndex122,...(look.indexExamples122??defaultIndexExamples122).split(/\r?\n/).map(indexExample122).filter(Boolean)])]
 const twins=code?[...new Map(data.filter(x=>x.file&&x.file!==r.file&&shortIndex(x).toLowerCase()===code.toLowerCase()).map(x=>[x.file,x.idx])).values()]:[]
 return {lead,std:/^ашсд\./i.test(stem)&&!standardIndex122(stem)?'В имени файла «'+lead+'», а принят вид '+kinds.slice(0,3).join(' или '):'',
  twin:twins.length?'Индекс «'+code+'» стоит ещё у '+(twins.length===1?'файла':'файлов')+' '+twins.slice(0,3).map(x=>'«'+x+'»').join(', ')+(twins.length>3?' и ещё у '+(twins.length-3):''):''}
}
const indexNotes200={std:['Нестандартный внутренний индекс','Внутренний индекс теперь принятого вида'],twin:['Одинаковый индекс у разных файлов','Индекс теперь не повторяется']}
function problems88(r){
 const issue=compareNames(r),note=notes88.get(r.id),lost=lostDocs88(r),own=inProject83(r)
 const fields=!r.file?[]:['name','idx','mark']
 const field=(k,label,sign,tip)=>'<div class="pair80">'+label86(label,sign?k:'',sign,tip)+'<div class="field97"><div class="back97 new97" aria-hidden="true"></div><div class="back97" aria-hidden="true"></div><textarea rows="1" data-field88="'+k+'" aria-label="'+label+'" '+(k==='idx'&&!own?'readonly':'')+'>'+esc(r[k])+'</textarea></div></div><div class="was96" data-was96="'+k+'" hidden></div>'
 const names=fields.length?'<section class="fix87"><h4>Наименование и имя файла<small></small></h4>'+field('mark','Обозн.')+
  field('name','Наим.',own?'↓':'','Назвать файл по этому наименованию')+field('idx','Файл','↑','Взять наименование из имени файла')+'</section>':''
 // «Возможный дубль»: the extra file goes to Trash right here (dupActions33, 12-row-menu.js); a file used in the tree only gets a line.
 const dups=dupActions33(r)
 const indexBad=Object.keys(indexNotes200).filter(k=>note?.includes(indexNotes200[k][0]))
 const rest=indexBad.reduce((s,k)=>s.replace(indexNotes200[k][0],''),note||'').replace(/^[\s·]+|[\s·]+$/g,'')
 const info=note?'<section class="fix87"><h4>Проверить</h4>'+indexBad.map(k=>'<div class="checkSay200" data-index200="'+k+'"></div>').join('')+(rest?'<div class="checkSay200"><b>'+esc(rest)+'</b></div>':'')+dups.map(([label,go],i)=>go?'<div class="line"><span class="grow">'+esc(label.replace(/^Дубль в Trash · |…$/g,''))+'</span><button type="button" class="danger" data-dup130="'+i+'" title="Проверить, что ссылок на файл нет, и перенести его в Trash проекта">Удалить дубль…</button></div>':'<div class="muted">'+esc(label.replace(/^Дубль в сборке · /,''))+' · используется в сборке, удалить нельзя</div>').join('')+'</section>':''
 const broken=lost.map(k=>'<section class="fix87"><h4>Связь чертежа<small class="bad">Нарушена</small></h4><div class="line"><span class="grow">'+esc(baseName77(snapshot.files[k]))+'</span><button type="button" data-relink88="'+k+'">Исправить связь…</button></div></section>').join('')
 const torn=torn200(r).filter(x=>x.bad),source200=torn.length?'<section class="fix87"><h4>Связь с моделью<small class="bad">Вписано вручную</small></h4>'+torn.map(x=>'<div class="line"><span class="grow">'+esc(x.text)+'</span>'+(x.fix?'<button type="button" data-tieback200="'+x.k+'">Брать из модели…</button>':'')+'</div>').join('')+'</section>':''
 const unwritten=modelSay200(r),others=unwritten.length?modelRows200().length:0,paper200=unwritten.length?'<section class="fix87"><h4>Чертёж в модели<small class="bad">Не записан</small></h4><div class="line"><span class="grow">'+esc(unwritten[0])+'</span><button type="button" data-bindone200>Записать в модель…</button></div>'+(others>1?'<div class="line"><span class="grow muted">Таких моделей в проекте · '+others+'</span><button type="button" data-bindall200>Показать все…</button></div>':'')+'</section>':''
 const off=unchecked113(r)
 modal('Проверка · '+(shortIndex(r)||r.name),'<div id="problems87">'+(off?'<p class="muted">Объект исключён из проверок. Снимите галочку, чтобы снова видеть замечания.</p>':names+source200+info+broken+paper200+recordBox200(r,true)||'<p>Замечаний нет.</p>')+skipBox113(r)+'</div>',fields.length&&!off?()=>{
  try{
   const changes={}
   for(const k of fields){const v=value(k);if(v!==r[k])changes[k]=validateEdit60(r,k,v,false)}
   if(Object.keys(changes).length){applyEdit60([r],changes);$('msg').textContent='Исправлено · нажмите «Записать»';if(lost.length||dups.some(x=>x[1]))again()}
  }catch(error){$('error').textContent=error.message;return false}
 }:null,'Внести в таблицу')
 const again=()=>{const typed=fields.length?fields.map(k=>[k,value(k)]):[];fixFrom200(()=>{
  const now=data.find(x=>x.uid===r.uid)
  if(!now)return
  problems88(now)
  for(const [k,v] of typed){const field=$('problems87').querySelector('[data-field88="'+k+'"]');if(field&&field.value!==v){field.value=v;field.dispatchEvent(new Event('input',{bubbles:true}))}}
 })}
 const panel=$('problems87'),input=k=>panel.querySelector('[data-field88="'+k+'"]'),value=k=>input(k).value
 // The window is drawn again: with the checks or without them.
 bindSkip113(panel,r,()=>{const now=data.find(x=>x.uid===r.uid);if(now)problems88(now)})
 panel.querySelectorAll('[data-dup130]').forEach(b=>b.onclick=()=>{again();dups[+b.dataset.dup130][1]()})
 for(const [mark,one] of [['bindone200',r],['bindall200',null]]){const b=panel.querySelector('[data-'+mark+']');if(b)b.onclick=()=>{$('dlg').close();modelBindAsk200(one)}}
 if(off)return
 // Both texts are remembered, so it is possible to go from one to the other any number of times.
 const first=!issue&&fixed95(r)?.issue?initial[r.id]:r,source={name:first.name,idx:first.idx}
 const draw=()=>{
  if(!fields.length)return
  const left=compareNames({...r,...Object.fromEntries(fields.map(k=>[k,value(k)]))}),small=panel.querySelector('small')
  // The label says what differs, so a missing dot in the designation is not a riddle.
  const what=left?[...new Set(left.fields)].map(k=>({mark:'обозначение',name:'наименование',idx:'имя файла'})[k]).filter(Boolean):[]
  small.textContent=left?'Расхождение'+(what.length?' · '+what.join(', '):''):'Совпадают';small.classList.toggle('bad',!!left);$('error').textContent=''
  const [code,current]=splitTitle88(value('idx')),pair=left?.fields.includes('name')?pairText80(value('name'),current):null
  // The designation is right when it is a decimal number (АШСД.468242.001) or the same as the title of the file (compareNames).
  const marks=left?.fields.includes('mark')?pairText80(value('mark'),left.markFix||current):null
  // The index that breaks a rule is marked in the name of the file, and the remark says what is expected.
  const typed=value('idx'),index=indexBad.length?indexCheck200(r,typed):{},at=indexBad.some(k=>index[k])?typed.indexOf(index.lead):-1,end=at+(index.lead?.length||0)
  const markIndex=at>=0&&index.lead&&(!pair||end<=code.length),start=pair?code:typed
  backText97(input('name'),pair?.[0])
  backText97(input('idx'),markIndex?esc(start.slice(0,at))+'<span class="diff80">'+esc(index.lead)+'</span>'+esc(start.slice(end))+(pair?pair[1]:''):pair&&esc(code)+pair[1])
  input('idx').closest('.field97').classList.toggle('bad97',at>=0)
  for(const el of panel.querySelectorAll('[data-index200]')){
   const k=el.dataset.index200,say=index[k]
   el.classList.toggle('checkFine200',!say)
   el.innerHTML='<b>'+(say?'':'✓ ')+esc(indexNotes200[k][say?0:1])+'</b>'+(say?'<span>'+esc(say)+'</span>':'')
  }
  backText97(input('mark'),marks?.[0])
  if(left?.markFix)small.textContent+=' · после номера лишний текст'
  else if(marks)small.textContent+=' · нужен децимальный номер или «'+current.trim()+'»'
  input('mark').closest('.field97').classList.toggle('bad97',!!marks)
  input('name').closest('.field97').classList.toggle('bad97',!!pair)
  const title=splitTitle88(source.idx)[1],differ=source.name.trim()!==title
  for(const [k,text] of [['name',source.name.trim()],['idx',title]]){
   const on=differ&&value('name').trim()===text&&splitTitle88(value('idx'))[1]===text
   const own=panel.querySelector('[data-field88="'+k+'"]').closest('.pair80').querySelector('[data-take83]')
   if(own){own.setAttribute('aria-pressed',String(on));own.querySelector('b').textContent=on?'✓':k==='name'?'↓':'↑'}
  }
  for(const k of fields)showEdit103(input(k),panel.querySelector('[data-was96="'+k+'"]'),initial[r.id][k]||'')
 }
 panel.oninput=e=>{const k=e.target.dataset.field88;if(k in source)source[k]=e.target.value;draw()}
 panel.onkeydown=e=>{if(e.key==='Enter'&&e.target.matches('textarea')){e.preventDefault();$('form').requestSubmit()}}
 panel.onclick=e=>{
  const link=e.target.closest('[data-relink88]')
  const tie=e.target.closest('[data-tieback200]')
  if(tie){again();$('dlg').close();tieAsk200([r.uid],tie.dataset.tieback200);return}
  if(link){again();$('dlg').close();relink88(link.dataset.relink88,r);return}
  const take=e.target.closest('[data-take83]')?.dataset.take83
  if(take==='name'){input('name').value=source.name;input('idx').value=splitTitle88(source.idx)[0]+source.name.trim()}
  if(take==='idx'){input('idx').value=source.idx;input('name').value=splitTitle88(source.idx)[1]}
  draw()
 }
 draw()
}
// A window with several problems comes back after each repair, until the user closes it (the user's request 2026-12-23). The
// repair opens its own windows and may write for a while: the former window waits for the last of them. back() draws it anew.
let fixBack200=null
function fixFrom200(back){fixBack200=back}
$('dlg').addEventListener('close',()=>{
 const back=fixBack200
 if(!back)return
 const look=()=>{
  if(fixBack200!==back||$('dlg').open)return
  if(document.body.classList.contains('busy'))return setTimeout(look,150)
  fixBack200=null;back()
 }
 setTimeout(look,150)
})
// The links of a component by kind. The window of the links and the card of the component show the same lists.
// ---- a drawing against its model, field by field: the card of the object (the user's request of 2026-12-24)
// [{k, title, now, state: ok|bad|warn|info, say, fix:[label, value]}]. The data are those of the sheets (63-zones200.js), so КОМПАС
// is not opened, and the rules are those of «Чертежи»: what is switched off there is not a remark here.
function grams200(text){
 const m=drawCompare(text).replace(/\s/g,'').match(/^(\d+(?:[.,](\d+))?)(мг|mg|г|g|кг|kg|т|t)?\.?$/u)
 if(!m)return null
 const unit={мг:.001,mg:.001,г:1,g:1,т:1e6,t:1e6}[m[3]]??1000
 // The last figure of the stamp is rounded: one unit of it is not a difference.
 return {g:Number(m[1].replace(',','.'))*unit,step:unit/10**(m[2]?.length||0)}
}
// «Источник» stands, but the number in the stamp is not that of the model: КОМПАС renews it only when the file of the model changes.
const oldMass200=(row,f)=>f.k==='mass'&&f.state==='warn'&&row?.src200?.mass===true&&(!String(row.stampMass||'').trim()||!!grams200(row.stampMass))
function drawFacts200(r,key){
 const row=zones200.rows.get(key),was=initial[r.id]
 if(!row||row.unread200||row.error||!was)return null
 const at={...row,draft:{...row.original},model:row.model||was},out=[],text=k=>String(row.original[k]||'').trim()
 const put=(k,title,now,state,say='',fix=null)=>out.push({k,title,now,state,say,fix})
 if(was.file){
  const lost=!linkedTo88(row,was)
  put('link','Связь с моделью',lost?linkTale200(row,was).short:baseName77(was.filename),!lost?'ok':row.old200||off130('link')||skipOn200(key,'link')?'info':'bad',lost?'другой файл':'')
 }
 for(const k of ['mark','name','mat']){
  if(k==='mat'&&was.a)continue
  const flag=drawFlag(at,k),target=drawTarget(at,k),same=!flag||k!=='mat'&&target&&carries200(text(k),was[k],k==='mark')
  // «Пусто» on both sides is not an agreement.
  put(k,drawFields[k],fracShow200(text(k)),same?(text(k)?'ok':'info'):'bad',same?'':!target?'':text(k).replace(/[‐-―−]/g,'-')===target.replace(/[‐-―−]/g,'-')?'в модели другое тире':'в модели «'+target+'»',!same&&target&&!row.lock?['Вписать из модели',target]:null)
 }
 const mass=grams200(row.stampMass)
 if(was.mass!=null&&!was.virtual46){
  // The stamp of a drawing of several embodiments carries the mass of one of them.
  const other=!was.a&&drawCompare(text('mark'))!==drawCompare(was.mark)&&initial.some(x=>x.file===was.file&&x.emb!==was.emb)
  const near=mass&&Math.abs(mass.g-was.mass)<=Math.max(mass.step,was.mass*.01)*1.001
  put('mass','Масса',row.stampMass||'',!mass||other||!was.mass?'info':near?'ok':'warn',near&&!other?'':other?'в штампе другое исполнение':!was.mass?'в модели нет массы':mass?'в модели '+massText200(was.mass)+' г':row.stampMass?'сверить нельзя':'в штампе нет')
 }
 const hosts=[...new Set(places88(r).map(x=>data[x.parent]?.mark).filter(Boolean))],first=text('first'),known=first&&(was.a?[...hosts,was.mark]:hosts).some(m=>drawCompare(m)===drawCompare(first))
 put('first',drawFields.first,first,known?'ok':first||!hosts.length?'info':'warn',known||!hosts.length?'':first?'другое изделие':'пусто',!first&&hosts.length===1&&!row.lock?['Вписать '+hosts[0],hosts[0]]:null)
 if(!was.a){
  const rough=rough33(row),tip=roughTip200(row)
  put('ra','Шероховатость',rough.text==='—'?'':rough.text,tip?'warn':rough.text==='—'?'info':'ok',tip)
 }
 return out
}
function drawFactsHtml200(r,key){
 const row=zones200.rows.get(key),list=drawFacts200(r,key)
 if(!list)return '<div class="line"><span class="grow muted">'+(row?.error?'Чертёж не прочитан · '+esc(row.error):'Чертёж ещё не прочитан, сверить пока не с чем')+'</span><button type="button" data-fact200="read">Прочитать</button></div>'
 return '<div class="places200 facts200">'+list.map(x=>'<div><span>'+esc(x.title)+'</span><b>'+(x.now?esc(x.now):'<i class="muted">пусто</i>')+'</b><em>'+
   (x.fix?'<button type="button" class="plain" data-fact200="'+x.k+'" title="Щелчок: '+esc(x.fix[0])+', сначала покажу, что изменится">'+esc(x.say||x.fix[0])+' ›</button>':
    x.k==='link'&&x.state==='bad'?'<button type="button" class="plain" data-fact200="link" title="Щелчок: перепривязать виды к этой модели">Исправить связь ›</button>':
    x.say?'<span class="'+x.state+'">'+esc(x.say)+'</span>':'')+signSvg200(x.state)+'</em></div>').join('')+'</div>'+
  (row.old200?'<div class="line"><span class="grow muted">Чертёж сохранён позже, чем прочитан</span><button type="button" data-fact200="read">Перечитать</button></div>':'')
}
function drawFactsPaint200(r){firstPaint200(r);for(const box of document.querySelectorAll('#cardLinks105 [data-facts200]'))box.innerHTML=drawFactsHtml200(r,box.dataset.facts200)}
async function drawFactsRead200(r,key,b){
 b.disabled=true;b.textContent='Читаю…'
 try{
  zoneTake200((await request('/cdw',{keys:[key],quiet:true})).items,true);zonesPaint200();drawFactsPaint200(r)
 }catch(e){if(b.isConnected){b.disabled=false;b.textContent='Прочитать';$('error').textContent=e.message}}
}
// One field of the stamp takes the text of the model: the usual list of changes is shown, «Отмена» leaves the drawing as it was.
function drawFactFix200(r,key,k){
 const row=zones200.rows.get(key),x=drawFacts200(r,key)?.find(y=>y.k===k)
 if(!row||!x?.fix)return
 const old=row.draft[k];let ok=false
 row.draft[k]=x.fix[1]
 zoneSave200('',[row])
 const go=$('form').onsubmit
 $('form').onsubmit=e=>{ok=true;return go(e)}
 $('dlg').addEventListener('close',()=>{
  if(ok)return
  row.draft[k]=old;zones200.issues=null;zonesPaint200()
  const now=data.find(y=>y.uid===r.uid);if(now)setTimeout(()=>card105(now),0)
 },{once:true})
}
function linkGroups88(r,where=true){
 const drawn=drawings88()
 const line=(text,state,buttons,path='')=>'<div class="link88"><span '+(path?'data-path98="'+path+'" role="button" tabindex="0" title="Открыть папку · '+esc(snapshot.files[path]||'')+'"':'')+'>'+text+(state||'')+'</span>'+buttons+'</div>'
 const file=(k,more='',state='')=>line(esc(baseName77(snapshot.files[k])||'—'),state,'<button type="button" data-show88="'+k+'">Открыть</button>'+more,snapshot.files[k]?k:'')
 const state=k=>{if(!where)return '';const item=drawn.get(k);return !item||item.error?'':linkedTo88(item,r)?'<small>Связан с моделью</small>':'<small class="bad">Связь с моделью нарушена</small>'}
 const group=(title,rows)=>rows.length?'<section class="fix87"><h4>'+title+'<small>'+rows.length+'</small></h4>'+rows.join('')+'</section>':''
 return group('Чертежи',r.docs.map(k=>file(k,r.file?'<button type="button" data-relink88="'+k+'">Связь…</button>':'',state(k))+(where?'':'<div data-facts200="'+k+'">'+drawFactsHtml200(r,k)+'</div>')))+
  group('Спецификации',(r.spw||[]).map(k=>file(k)))+group('PDF',r.pdf.map(k=>file(k)))+
  (where?group('Входит в сборки',places88(r).map(x=>line(esc([shortIndex(data[x.parent]),data[x.parent].name].filter(Boolean).join(' ')),'','<button type="button" data-go88="'+x.id+'">Показать</button>',data[x.parent].file))):'')
}
function bindLinks88(box,r){
 box.onkeydown=e=>{if(e.target.dataset.path98&&['Enter',' '].includes(e.key)){e.preventDefault();e.target.click()}}
 box.onclick=e=>{
  const path=e.target.closest('[data-path98]')
  if(path){$('dlg').close();folder43(path.dataset.path98);return}
  const b=e.target.closest('button')
  if(!b)return
  const fact=b.dataset.fact200,at=fact&&b.closest('[data-facts200]').dataset.facts200
  if(fact==='read')return drawFactsRead200(r,at,b)
  // The window takes the place of the card without closing it: a late «close» of the card would take the edit back.
  if(fact&&fact!=='link')return drawFactFix200(r,at,fact)
  $('dlg').close()
  if(fact){fixFrom200(()=>{const now=data.find(x=>x.uid===r.uid);if(now)card105(now)});const fix=linkFix200(at);fix&&!fix[2]?fix[1]():relink88(at,r)}
  else if(b.dataset.show88)openFile(b.dataset.show88)
  else if(b.dataset.relink88){fixFrom200(()=>{const now=data.find(x=>x.uid===r.uid);if(now)card105(now)});relink88(b.dataset.relink88,r)}
  else if(b.dataset.go88)reveal70(data[+b.dataset.go88])
 }
}
function links88(r){links200(r)}
// Paths go to the clipboard, one a line.
async function copyPaths90(paths){
 const text=[...new Set(paths.filter(Boolean))].join('\n')
 if(!text)return
 try{await navigator.clipboard.writeText(text)}
 catch{
  const box=document.createElement('textarea');box.value=text;box.style.cssText='position:fixed;opacity:0'
  document.body.append(box);box.select();const ok=document.execCommand('copy');box.remove()
  if(!ok){modal('Путь','<textarea rows="4" style="width:100%" readonly>'+esc(text)+'</textarea><p>Скопируйте текст вручную.</p>');return}
 }
 noteStatus('Путь скопирован · '+text.split('\n').join(' · '))
}
// The path of the model is typed or pasted, so a drawing can be linked to any model.
function relink88(key,r=data.find(x=>x.file&&x.docs.includes(key))){
 const now=drawings88().get(key)?.links||[],lost=r&&now.length&&!linkedTo88({links:now},r)
 modal('Связь чертежа с моделью','<div id="relinkBox88"><p><b>'+esc(baseName77(snapshot.files[key]))+'</b></p>'+(now.length?'<p class="muted">Сейчас ссылается на '+now.map(x=>esc(x)).join('<br>')+'</p>':'')+
  '<label>Путь к модели <input type="text" id="model88" spellcheck="false" autocomplete="off" placeholder="C:\\Проект\\Деталь.m3d" value="'+esc(lost?r.filename:now[0]||r?.filename||'')+'"></label><p class="muted">Путь можно взять из меню строки: ПКМ → «Копировать путь». Запись — после подтверждения и с резервной копией.</p></div>',()=>{
   const model=$('model88').value.replace(/^["'\s]+|["'\s]+$/g,'')
   if(!/^([a-z]:|\\\\)[\\/]?.*[.](m3d|a3d)$/i.test(model)){$('error').textContent='Нужен полный путь к файлу .m3d или .a3d';return false}
   setTimeout(()=>repairLinks88({key,model}),0)
  },'Проверить')
}
// One drawing has changed: it is read again, the others keep what was read, so their marks do not go away.
async function reread200(key,kept){
 const items=(await request('/cdw',{budget:true,keys:[key],quiet:true})).items,view=drawingViews77.get(snapshot.project)
 if(kept&&view){view.items=kept.filter(x=>snapshot.files[x.key]).map(x=>items.find(y=>y.key===x.key)||x);view.stamp=snapshot.stamp}
 zoneTake200(items,true);zonesPaint200()
 if(!drawingsOpen)render()
}
// Without arguments all the drawings are checked against the models with the same names.
function repairLinks88(args={}){
 const single=!!args.key
 task('Проверяю связи CDW и моделей…',async()=>{
  if(diffs().length||drawingDrafts.get(snapshot.project)?.dirty)return modal('Восстановить связи','Сначала завершите редактирование проекта.')
  const res=await request('/repair45',args)
  const issues=r=>r.issues.map(x=>'<p class="err">'+esc(x)+'</p>').join('')
  const about=single?'':'<p>Чертежей в проекте · '+res.count+'　 Совпадающих связей · '+res.verified+'</p><p>Проверяются одноимённые модели в дереве. Восстанавливаются только оборванные ссылки. Перед записью создаётся резервная копия.</p>'
  const html=about+'<div class="review">'+res.candidates.map(c=>'<label class="option"><input type="checkbox" class="link45" value="'+c.id+'" checked><span><b>'+esc(c.file)+'</b><br><small>'+esc(c.old)+(c.exists?' · этот файл существует':'')+'</small><br>→ '+esc(c.model)+(c.outside?'<br><small class="err">Модель не входит в текущий проект. Чертёж останется в списке с пометкой о связи.</small>':'')+'</span></label>').join('')+issues(res)+'</div>'+(!single&&modelRows200().length?'<p>Чертёж не записан в модель · '+modelRows200().length+' <button type="button" data-bindall200>Показать…</button></p>':'')
  const papers=()=>{const b=$('body').querySelector('[data-bindall200]');if(b)b.onclick=()=>{$('dlg').close();modelBindAsk200()}}
  if(single&&res.verified){
   // The link is right in the file, so the remark came from an older reading: the drawing is read again whatever list showed it.
   await reread200(args.key,drawings88().size?[...drawings88().values()]:null)
  }
  if(!res.candidates.length)return modal(single&&res.verified?'Связь в порядке':'Нет однозначных замен',single&&res.verified?'<p>Чертёж уже связан с этой моделью. Программа перечитала его, замечание о связи снято.</p>':html),papers()
  modal('Восстановить связи',html,()=>{
   let apply=[...document.querySelectorAll('.link45:checked')].map(x=>x.value)
   if(!apply.length)return false
   setTimeout(()=>task('Восстанавливаю и проверяю связи…',async()=>{
    const result=await request('/repair45',{...args,apply}),open=drawingsOpen
    if(result.done.length){
     drawingDrafts.delete(snapshot.project)
     const view=drawingViews77.get(snapshot.project),kept=single&&view?.stamp===snapshot.stamp&&view.items
     if(view)view.items=null
     loadSnapshot(await request('/state'))
     if(single)await reread200(args.key,kept)
     if(open){drawingMode(false);await showDrawings(await readDrawings77())}
    }
    // The window the repair was asked from comes back with what is left: no window about the success in between.
    if(single&&fixBack200&&result.done.length&&!result.issues.length)return noteStatus('Связь исправлена · '+result.done.join(', '))
    modal('Восстановлено · '+result.done.length,'<div class="review">'+result.done.map(f=>'<p>'+esc(f)+'</p>').join('')+issues(result)+'</div>')
   }),0)
  },'Восстановить')
  papers()
 })
}
$('repair45').onclick=()=>repairLinks88()
// «Слои»: what the rows show. Each view keeps its own set (the user's request 2026-12-23): «Структура» in the fields of always
// (look.marks98, look.block200…), the second «Структура» and «Чертежи» in look.layers200[view]. A view that was never set by
// itself follows «Структура», until the two stand side by side and one of them is changed.
const layerBase200={check:true,links:true,count:true,specs:true,pos:false,rows42:false,block200:true,bracket200:true,sections200:true,notices200:false,dwSpecs200:true,dwIzv200:true}
const layerField200={rows42:'showSpecs42',block200:'block200',bracket200:'bracket200',sections200:'sections200'}
function layer200(key,view=side200===2?'tree2':'tree'){
 const own=view==='tree'?undefined:look.layers200?.[view]?.[key]
 return own??(layerField200[key]?look[layerField200[key]]:look.marks98?.[key])??layerBase200[key]
}
function putLayer200(view,key,on){
 if(view!=='tree')((look.layers200??={})[view]??={})[key]=on
 else if(layerField200[key])look[layerField200[key]]=on
 else(look.marks98??={})[key]=on
}
function setLayer200(view,key,on){
 // The views on the screen that followed «Структура» until now keep what they show.
 if(view==='tree')for(const v of look.dock36?Object.values(halfViews190()):[])if(v==='tree2'||v==='dw')putLayer200(v,key,layer200(key,v))
 putLayer200(view,key,on)
 savePrefs();syncLayers98()
 if(key==='block200'||key==='bracket200')paintBlocks200()
 else if(key==='dwSpecs200'||key==='dwIzv200')$('dwBody').papersAgain200?.()
 else if(view!=='dw'&&['specs','pos','rows42','sections200','notices200'].includes(key))inSide200(view==='tree2'?2:1,renderOwn200)
}
// The second table left alone takes the place of the first one with its layers.
function swapLayers200(){for(const key of Object.keys(layerBase200)){const a=layer200(key,'tree'),b=layer200(key,'tree2');putLayer200('tree',key,b);putLayer200('tree2',key,a)}syncLayers98()}
// The classes stand on the tables, not on the page: each table is styled by its own.
function syncLayers98(){
 for(const [view,box] of [['tree',$('rows').closest('.panel')],['tree2',document.getElementById('tree2Panel200')],['dw',$('drawingPanel')]]){
  if(!box)continue
  for(const [key,name] of [['check','noCheck98'],['links','noLinks98'],['count','noCount98']])box.classList.toggle(name,!layer200(key,view))
  box.classList.toggle('sections200',view!=='dw'&&layer200('sections200',view))
 }
}
const layerItems200=[['dwSpecs200','Спецификации','Строки СП под своими сборками'],['dwIzv200','Извещения','Готовящиеся извещения и последнее внесённое изменение под своим документом'],['check','Проверка','Красный значок с замечаниями'],['links','Связи','Зелёный значок со связями'],['count','Показывать количество связей','Без галочки вместо числа стоит значок'],['block200','Рамка вокруг сборки','Обводит выбранную сборку со всем составом и слегка затеняет остальные строки'],['bracket200','Скобка у выбранной сборки','Рядом с галочками, от строки сборки до последней детали, как в «Чертежах»'],['rows42','Показывать спецификации в структуре','Строки СП под своими сборками'],['notices200','Показывать извещения в структуре','Строки готовящихся извещений под деталями и сборками'],['specs','Ярлычок СП в «Документах»','Кнопка СП у сборок в столбце «Документы»'],['pos','Номер позиции','«Поз. N» у деталей и сборок: номер из КОМПАСа, чтобы сверить со спецификацией.'],['sections200','Сборки разделами','Сборки — заголовки с числом строк, без синей заливки; крепёж серый; цветом только текущая строка и замечания. Без галочки — прежний вид']]
function openLayers200(view,button){
 const panel=$('layersMenu98')
 if(panel.matches(':popover-open')||panel.from200===button&&performance.now()-(panel.closed200||0)<250)return panel.hidePopover()
 panel.view200=view;panel.from200=button
 const title={tree:'Слои · Структура',tree2:'Слои · вторая Структура',dw:'Слои · Документация'}[view]||'Слои · Просмотр',rows=['tree','tree2','dw'].includes(view)
 panel.innerHTML='<b>'+title+'</b>'+layerItems200.filter(([k])=>rows&&(view==='dw'?['check','block200','dwSpecs200','dwIzv200'].includes(k):!/^dw/.test(k))).map(([k,name,hint])=>'<label title="'+hint+'"><input type="checkbox" data-layer98="'+k+'"> '+name+'</label>').join('')+(rows?'<hr>':'')+'<label title="Подсветка замечаний на листах чертежей и СП, точки у строк и выносок. Общее для всех окон"><input type="checkbox" data-layer98="errors200"> Контроль ошибок на листах</label>'
 drawLayers200()
 panel.showPopover()
 const r=button.getBoundingClientRect()
 panel.style.top=Math.max(6,Math.min(r.bottom+4,innerHeight-panel.offsetHeight-6))+'px'
 panel.style.left=Math.max(5,Math.min(r.left,innerWidth-panel.offsetWidth-6))+'px'
}
function drawLayers200(){
 const panel=$('layersMenu98'),view=panel.view200
 for(const x of panel.querySelectorAll('input')){const k=x.dataset.layer98;x.checked=k==='errors200'?zonesOn200():layer200(k,view);if(k==='count')x.disabled=!layer200('links',view)}
}
function mountLayers98(){
 const button=$('layers98'),panel=document.createElement('div')
 button.type='button';button.innerHTML=icon('layers')+'Слои';button.title='Показать или скрыть значки в строках и контроль ошибок на листах'
 panel.id='layersMenu98';panel.popover='auto'
 document.body.append(panel)
 button.onclick=()=>openLayers200(drawingsOpen?'dw':toolSide200()===2?'tree2':'tree',button)
 panel.onchange=e=>{
  const k=e.target.dataset.layer98
  if(k==='errors200')return zoneSwitch200(e.target.checked)
  setLayer200(panel.view200,k,e.target.checked);drawLayers200()
 }
 panel.addEventListener('toggle',e=>{if(e.newState==='closed')panel.closed200=performance.now()})
}
syncLayers98()
