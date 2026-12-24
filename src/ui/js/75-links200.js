// «Связи»: one window for the links of a component, from everywhere (user's request 2026-12-23): the green mark and the menu of a
// row, the sheet «СП», the sheets of «Просмотр», a remark on a printed specification. What is broken stands on top, each with one
// sentence and one button that repairs it; what is in order is folded under «В порядке».
// Nothing is checked anew here: the drawings are those of «Чертежи» (lostDocs88), the line of the specification is
// POST /specFormats200 (18-spec-format.py), the age of a PDF is POST /specPreview with check. What has not been read says so.
// attach: the choice of a drawing for the line of the specification stands open at once.
var linksWin200=null
function links200(r,{owner=data[r?.parent],attach=false}={}){
 if(!r)return
 const w=linksWin200={r,owner:owner?.spw?.length&&r.file&&!r.excluded&&!r.noSpec200?owner:null,attach,query:'',pick:'',spec:null,files:null,ages:new Map(),okOpen:undefined}
 modal('Связи · '+[r.mark,plain150(r.name||'')].filter(Boolean).join(' '),'<div id="links200"></div>')
 linksPaint200(w);linksSpec200(w);linksAges200(w)
}
function linksAgain200(w){
 const r=data.find(x=>x.uid===w.r.uid)
 if(r)links200(r,{owner:w.owner?data.find(x=>x.uid===w.owner.uid):undefined})
}
const linksLive200=w=>linksWin200===w&&$('dlg').open&&!!$('links200')
async function linksSpec200(w,again=0){
 if(!w.owner||!local)return
 w.spec=null
 let got
 try{got=await request('/specFormats200',{spw:w.owner.spw[0]})}catch(error){got={error:error.message}}
 if(!linksLive200(w))return
 if(got.wait&&again<20)return setTimeout(()=>{if(linksLive200(w))linksSpec200(w,again+1)},3000)
 w.spec=got
 if(w.attach)linksChoose200(w)
 linksPaint200(w)
}
async function linksAges200(w){
 if(!local)return
 for(const k of w.r.pdf){
  const key=drawingOf200({r:w.r,key:k})
  if(!key)continue
  let state=''
  try{state=(await request('/specPreview',{key,drawing:true,pdf:k,check:true})).state}catch{}
  if(!linksLive200(w))return
  w.ages.set(k,{state,key})
 }
 linksPaint200(w)
}
// The choice of a file: the drawing the program has found first, then all the drawings of the project.
async function linksChoose200(w){
 w.attach=true
 const issue=linksIssue200(w)
 w.pick=issue?.found[0]?.key||''
 linksPaint200(w)
 if(w.files)return
 try{w.files=(await request('/specFormats200',{spw:w.owner.spw[0],action:'files',uid:w.r.uid})).files}catch(error){w.files=[];w.filesError=error.message}
 if(linksLive200(w))linksPaint200(w)
}
const linksIssue200=w=>w.spec?.issues?.find(x=>x.uid===w.r.uid)
function linksList200(w){
 const {r,owner}=w,drawn=drawings88(),out=[],name=k=>baseName77(snapshot.files[k]||'')||'—',b=(act,text,cls='',tip='')=>'<button type="button" data-l200="'+esc(act)+'"'+(cls?' class="'+cls+'"':'')+(tip?' title="'+esc(tip)+'"':'')+'>'+text+'</button>'
 const add=(state,what,file,text,buttons='',more={})=>out.push({state,what,file,name:file&&snapshot.files[file]?name(file):'',text,buttons,...more})
 // The line of the specification comes first: it is what one is sent here for.
 if(owner){
  const issue=linksIssue200(w),row=w.spec?.rows?.[r.uid],doc=r.a?'спецификация':'чертёж',at='Строка СП'+(issue?.pos||row?.pos?' · поз. '+(issue?.pos||row.pos):'')+' → '+doc
  if(!w.spec)add('wait',at,'','Читаю спецификацию «'+name(owner.spw[0])+'»…')
  else if(w.spec.error||w.spec.wait)add('unknown',at,'','Не проверено. '+(w.spec.error||'Чертежи проекта ещё читаются.'),b('spec','Повторить'))
  else if(issue)add(issue.level==='bad'?'bad':'warn',at,'',issue.text,w.attach?'':b('choose',issue.found.length?'Подключить…':r.a?'Выбрать СП…':'Выбрать чертёж…','primary'),{form:w.attach})
  else if(row?.docs.length)add('ok',at,'','Подключ'+(r.a?'ена':'ён')+' «'+row.docs.join('», «')+'»'+(row.format?', формат '+row.format:''),w.attach?'':b('choose','Заменить…'),{form:w.attach})
 }
 for(const k of r.docs){
  const item=linkRead200(k,drawn),open=b('open:'+k,'Открыть'),fix=r.file?b('relink:'+k,'Исправить…',item&&!item.error&&!linkedTo88(item,r)?'primary':''):''
  if(!item)add('unknown','Чертёж → модель',k,'Не проверено: чертёж не прочитан или изменён после чтения.',open)
  else if(item.error)add('unknown','Чертёж → модель',k,'Не проверено. '+item.error,open)
  else if(!r.file||linkedTo88(item,r))add('ok','Чертёж → модель',k,'Ссылается на эту модель.',open)
  else add('bad','Чертёж → модель',k,linkTale200(item,r).short+'.',fix+open)
 }
 for(const k of r.pdf){
  const age=w.ages.get(k),open=b('open:'+k,'Открыть')
  if(age?.state==='stale')add('warn','PDF → чертёж',k,'PDF старее чертежа.',b('pdf:'+age.key,'Обновить PDF','primary','КОМПАС выпустит PDF заново, прежний уйдёт в папку Old')+open)
  else add(age?.state==='current'?'ok':'rest','PDF',k,age?.state==='current'?'Не старее чертежа.':'',open)
 }
 for(const k of r.spw||[])add('rest','Спецификация',k,'',b('open:'+k,'Открыть'))
 if(r.a&&r.file&&!r.spw?.length&&inProject83(r)&&!unchecked113(r)&&!off130('spw')&&!ruleOff190(r,'spw'))add('warn','Спецификация','','У сборки нет спецификации.',b('newspec','Создать…','primary'))
 if(outside46(r))add('warn','Внешний файл',r.file,'Лежит вне папки проекта: '+r.filename,r.parent!=null?b('take','Забрать в проект…','primary'):'')
 else if(r.file)add('rest','Модель',r.file,'',b('folder:'+r.file,'Показать в папке')+b('open:'+r.file,'Открыть'))
 else add('rest',String(r.filename||'').startsWith('>')?'Виртуальная деталь':'Модель','','Своего файла нет.')
 for(const x of places88(r)){const a=data[x.parent];add('rest','Входит в сборку',a.file,[a.mark,plain150(a.name||'')].filter(Boolean).join(' '),b('go:'+x.id,'Показать'))}
 return out
}
const linksOrder200={bad:0,warn:1,wait:2,unknown:3,ok:4,rest:5},linksWords200={bad:'Нарушена',warn:'Проверить',wait:'Читаю…',unknown:'Не проверено',ok:'В порядке',rest:''}
function linksPaint200(w){
 const box=$('links200'),list=linksList200(w).sort((a,b)=>linksOrder200[a.state]-linksOrder200[b.state]),top=list.filter(x=>linksOrder200[x.state]<4||x.form),rest=list.filter(x=>!top.includes(x))
 const card=x=>'<section class="linkCard200 '+x.state+'"><div class="linkHead200"><b>'+esc(x.what)+'</b>'+(linksWords200[x.state]?'<small>'+linksWords200[x.state]+'</small>':'')+'</div><div class="linkBody200"><span>'+(x.name?'<strong>'+esc(x.name)+'</strong>':'')+(x.text?'<span>'+esc(x.text)+'</span>':'')+'</span>'+(x.buttons?'<span class="linkActs200">'+x.buttons+'</span>':'')+'</div>'+(x.form?linksForm200(w):'')+'</section>'
 box.innerHTML=(top.length?top.map(card).join(''):'<p class="muted">Нарушенных связей нет.</p>')+
  (rest.length?'<details'+(w.okOpen??!top.some(x=>x.state==='bad'||x.state==='warn')?' open':'')+'><summary>Остальные связи · '+rest.length+'</summary>'+rest.map(card).join('')+'</details>':'')
 const more=box.querySelector('details')
 if(more)more.firstChild.onclick=()=>{w.okOpen=!more.open}
 box.onclick=e=>{const act=e.target.closest('[data-l200]')?.dataset.l200;if(act)linksAct200(w,act)}
 box.oninput=e=>{if(e.target.type==='search'){w.query=e.target.value;linksFiles200(w)}else if(e.target.name==='file200'){w.pick=e.target.value;linksNote200(w)}}
 // Enter in the search or in the list must not close the window.
 box.onkeydown=e=>{if(e.key==='Enter'&&e.target.matches('input'))e.preventDefault()}
 if(box.querySelector('.linkForm200'))linksFiles200(w)
}
function linksForm200(w){
 const what=w.r.a?'спецификацию':'чертёж'
 return '<div class="linkForm200"><input type="search" class="edit" placeholder="Найти '+what+' в папке проекта" aria-label="Найти '+what+' в папке проекта" value="'+esc(w.query)+'"><div class="linkFiles200" role="radiogroup" aria-label="Какой файл подключить"></div><p class="linkWarn200" hidden></p>'+
  '<p class="muted">Связь хранится в сборке, поэтому изменятся «'+esc(baseName77(w.owner.filename))+'» и «'+esc(baseName77(snapshot.files[w.owner.spw[0]]))+'». Сначала сохранятся резервные копии.</p>'+
  '<div class="line"><button type="button" class="primary" data-l200="attach">Подключить</button><button type="button" data-l200="cancel">Отмена</button></div></div>'
}
function linksOffers200(w){
 const found=(linksIssue200(w)?.found||[]).map(x=>({...x,note:'найден для этой детали'})),names=new Set(found.map(x=>x.name.toLowerCase()))
 const all=[...found,...(w.files||[]).filter(x=>!names.has(x.name.toLowerCase()))],q=w.query.trim().toLowerCase()
 return q?all.filter(x=>x.name.toLowerCase().includes(q)):all
}
function linksFiles200(w){
 const box=$('links200').querySelector('.linkFiles200'),list=linksOffers200(w),most=60
 box.innerHTML=list.slice(0,most).map(x=>'<label><input type="radio" name="file200" value="'+esc(x.key)+'"'+(x.key===w.pick?' checked':'')+'><span>'+esc(x.name)+(x.note||x.folder?'<small>'+esc(x.note||x.folder)+'</small>':'')+'</span></label>').join('')+
  (list.length>most?'<p class="muted">Ещё '+(list.length-most)+'. Уточните поиск.</p>':!w.files?'<p class="muted">Читаю папку проекта…</p>':w.filesError?'<p class="bad">'+esc(w.filesError)+'</p>':!list.length?'<p class="muted">Ничего не найдено.</p>':'')
 linksNote200(w)
}
// A drawing is named by the designation of the part or by the index of its model file: another number is worth a look, not a stop.
function linksNote200(w){
 const box=$('links200'),x=[...(linksIssue200(w)?.found||[]),...(w.files||[])].find(x=>x.key===w.pick),warn=box.querySelector('.linkWarn200'),bare=v=>String(v||'').replace(/[^\p{L}\d]/gu,'').toLowerCase()
 const codes=[w.r.mark,shortIndex(w.r)].filter(v=>/\d/.test(v||'')),odd=x&&codes.length&&!codes.some(c=>bare(x.name).includes(bare(c)))
 warn.hidden=!odd
 if(odd)warn.textContent='В имени файла нет ни «'+codes.join('», ни «')+'». Проверьте, тот ли это файл.'
 box.querySelector('[data-l200=attach]').disabled=!x
}
function linksAct200(w,act){
 const at=act.indexOf(':'),verb=at<0?act:act.slice(0,at),arg=at<0?'':act.slice(at+1),{r}=w,leave=()=>$('dlg').close()
 if(verb==='choose')return linksChoose200(w)
 if(verb==='cancel'){w.attach=false;return linksPaint200(w)}
 if(verb==='spec'){w.spec=null;linksPaint200(w);return linksSpec200(w)}
 if(verb==='open')return openFile(arg)
 // After a repair the window comes back with what is left.
 if(['attach','relink','take','newspec','pdf'].includes(verb))fixFrom200(()=>linksAgain200(w))
 leave()
 if(verb==='attach')linksAttach200(w)
 else if(verb==='relink')relink88(arg,r)
 else if(verb==='folder')folder43(arg)
 else if(verb==='go')reveal70(data[+arg])
 else if(verb==='take')takeIn46(r)
 else if(verb==='newspec')newSpec130(r)
 else if(verb==='pdf')task('Выпускаю PDF…',async()=>{busy('Делаю PDF…');await zoneExport200([arg]);noteStatus('PDF обновлён · '+baseName77(snapshot.files[arg]))})
}
function linksAttach200(w){
 const s=draft150(w.owner),issue=linksIssue200(w),own=(issue?.found||[]).some(x=>x.key===w.pick)
 // The sheet of the strip is not the open sheet «СП»: its remarks are read again here.
 const after=async()=>{
  try{if(session150!==s){if(s.form)await print200(s);await loadIssues200(s,0,true)}}catch{}
  window.zonesPaint200?.()
  if(linksWin200&&linksWin200.r.uid===w.r.uid&&linksLive200(linksWin200)&&!linksWin200.attach)linksSpec200(linksWin200)
 }
 // Without an issue the user replaces a drawing that is in order: the former one goes.
 return attachDrawings200(s,[{uid:w.r.uid,key:w.pick,...own?{}:{other:true},...issue?{}:{replace:true}}],after)
}
