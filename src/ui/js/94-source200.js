// The name and the designation of a component without a link to its model (the user's request 2026-12-24: our sheet has to see what the
// specification of КОМПАС sees). КОМПАС draws a red frame around every such cell, also when the texts are the same. The sheet does it
// too; a remark is only a text that differs from the model or a missing one. The tick is r.src200, the text of the file is r.own200
// (18-own-names.py). КОМПАС does not tell the ticks of an excluded component. A fastener of the library and a local part have no file of the project to compare with, they are left out.
const tornNames200={mark:'Обозначение',name:'Наименование'},tornText200=v=>String(v||'').replace(/@\//g,' ').replace(/\s+/g,' ').trim()
function torn200(r){
 const t=r&&initial[r.id]
 if(!t||t.parent==null||!t.file||t.excluded||excluded71(r,'src'))return []
 return ['mark','name'].filter(k=>t.src200?.[k]===false).flatMap(k=>{
  const now=k==='name'&&t.noName200?'':tornText200(t[k]),own=t.own200?tornText200(t.own200[k]):null
  if(!now&&!own&&(k==='mark'||own!=null))return []
  const bad=own?own!==now:!now,what=tornNames200[k]+(now?' вписано в сборке вручную':' в сборке пустое')
  const text=what+(bad&&own?(now?': «'+now+'», а':',')+' в файле модели «'+own+'»':own==null?'. Файл модели не прочитан, сравнить не с чем':!own?', в файле модели его нет':', текст пока как в файле модели')
  // Without a text in the file there is nothing to take, КОМПАС would leave the cell empty.
  return [{k,now,own,bad,text,fix:own!==''&&canSection130(r)}]
 })
}
// With the drawing that is not written in the model (94-model-docs200.js): one list for the mark, «Замечания» and the search.
const tornBad200=r=>[...torn200(r).filter(x=>x.bad).map(x=>x.text),...modelSay200(r)]
// The same for the rows of a sheet: a row may stand for several components, the worst of them speaks.
function tornIssues200(s){
 const links=(s.links||links150(s)).byRow,out=[]
 for(const row of s.draft.rows){
  const parts=[...(links.get(row.id)||[])].map(uid=>data.find(r=>r.uid===uid)).filter(r=>r?.parent===s.assembly.id)
  for(const k of ['mark','name']){
   const all=parts.flatMap(r=>torn200(r).filter(x=>x.k===k).map(x=>({...x,r}))),x=all.find(x=>x.bad)||all[0]
   if(x)out.push({uid:x.r.uid,level:x.bad?'bad':'info',kind:'src',field:k,title:x.bad?x.now?k==='name'?'наименование не как в модели':'обозначение не как в модели':'пусто':'без связи с моделью',pos:row.position,name:plain150(row.name||row.mark||''),text:x.text+'.',found:[],rows:[row],tie:x.fix?{uids:all.filter(x=>x.fix).map(x=>x.r.uid),k}:null})
  }
 }
 return out
}
// The window says what is there and what it becomes; the files are written by its button only.
function tieAsk200(uids,k){
 const list=uids.flatMap(uid=>{const r=data.find(x=>x.uid===uid);return r?torn200(r).filter(x=>x.fix).map(x=>({...x,r})):[]})
 if(!list.length)return noteStatus('Связь с моделью уже есть или её нельзя вернуть отсюда')
 const asm=[...new Set(list.map(x=>baseName77(data[x.r.parent].filename)))]
 modal('Брать из модели','<table class="stampDiff200"><tr><th></th><th>В сборке</th><th>В модели</th></tr>'+list.map((x,i)=>'<tr><td><label class="option"><input type="checkbox" data-tieask200="'+i+'"'+(!k||x.k===k?' checked':'')+'>'+tornNames200[x.k]+'</label></td><td>'+esc(x.now||'пусто')+'</td><td>'+esc(x.own??'не прочитано')+'</td></tr>').join('')+'</table>'+
  '<p>Изменится сборка: '+esc(asm.join(', '))+'. Сначала сохранится резервная копия. Дальше текст будет сам меняться вслед за моделью.</p>',()=>{
   const by=new Map()
   for(const b of document.querySelectorAll('[data-tieask200]:checked')){const x=list[+b.dataset.tieask200];by.set(x.r.uid,[...by.get(x.r.uid)||[],x.k])}
   if(!by.size){$('error').textContent='Отметьте строки';return false}
   setTimeout(()=>tieWrite200([...by].map(([uid,keys])=>({uid,k:'tie200',value:keys.join(',')}))),0)
  },'Записать')
}
function tieWrite200(changes,partial=false,then=null){
 return task('Возвращаю связь с моделью…',async()=>{
  let said=''
  const specs=new Set(changes.flatMap(c=>{const r=data.find(x=>x.uid===c.uid);return data[r?.parent]?.spw||[]}))
  try{
   const stop=Object.values(await stops200(changes))
   if(stop.length)throw Error([...new Set(stop)].join(' · '))
   said=(await applyModels200({changes,partial,soft:!!then})).noteWarning||''
  }catch(e){if(paperStop200(e,x=>tieWrite200(changes,x,then)))return;return modal('Связь не возвращена','<p class="bad">'+esc(e.message)+'</p>')}
  for(const k of specs)staleSpec200(k)
  if(then)return then(said)
  noteStatus('Связь с моделью возвращена и проверена')
  if(said)modal('Записано, проверьте документы','<p>'+esc(said)+'</p>')
 })
}
// ---- all of them at once (the user's request of 2026-12-24)
// The same component is met in several branches of the table: its assembly is written once.
function tornAll200(){
 const seen=new Set(),parts=[],draws=[],shut=new Set()
 let unread=0,assemblies=0
 for(const r of data){
  const p=data[r.parent],list=torn200(r).filter(x=>x.fix&&x.own!=null)
  if(list.length&&p){
   const id=[p.filename,p.emb,r.filename,r.emb,r.excluded,r.layer,initial[r.id].name,initial[r.id].mark].join('|')
   if(!seen.has(id)){seen.add(id);parts.push({r,list})}
  }
  if(!r.file||!inProject83(r))continue
  for(const key of r.docs||[]){
   if(shut.has(key))continue
   shut.add(key)
   const row=zones200.rows.get(key)
   if(!row||row.unread200||row.error||row.lock){unread++;continue}
   const keys=(drawFacts200(r,key)||[]).filter(f=>!r.a&&initial[r.id].mass&&oldMass200(row,f)||row.src200?.[f.k]===false&&(f.state==='ok'||f.k==='mass'&&f.state==='warn')&&(f.k!=='mass'||initial[r.id].mass)).map(f=>f.k)
   if(!keys.length)continue
   // The stamp of an assembly has «СБ» and «Сборочный чертеж», the model does not give them: such a link would spoil the stamp.
   if(r.a)assemblies++;else draws.push({key,keys,mass:keys.includes('mass')&&(row.stampMass||'пусто')+' → '+massText200(initial[r.id].mass)+' г'})
  }
 }
 return {parts,draws,unread,assemblies}
}
const tornCount200=()=>{const x=tornAll200();return x.parts.length+x.draws.length}
async function tieAll200(){
 await zonesLoad200()
 const {parts,draws,unread,assemblies}=tornAll200(),other=parts.filter(x=>x.list.some(y=>y.bad)),same=parts.filter(x=>!x.list.some(y=>y.bad))
 if(!parts.length&&!draws.length)return noteStatus('Порванных связей, которые можно вернуть, нет'+(unread?' · не прочитано чертежей · '+unread:''))
 const line=(kind,i,name,text)=>'<label class="option"><input type="checkbox" data-'+kind+'="'+i+'" checked><span>'+esc(name)+'<small>'+text+'</small></span></label>'
 const partLine=x=>line('part200',parts.indexOf(x),baseName77(x.r.filename),[...x.list.filter(y=>y.bad).map(y=>tornNames200[y.k]+': '+esc(y.now||'пусто')+' → <b>'+esc(y.own)+'</b>'),[...x.list.filter(y=>!y.bad).map(y=>tornNames200[y.k]),''].join(' · ')+'в сборке '+esc(baseName77(data[x.r.parent].filename))].join('<br>'))
 const block=(title,note,html)=>html?'<h4>'+title+'<small>'+note+'</small></h4><div class="list200">'+html+'</div>':''
 modal('Вернуть все связи с моделью','<div id="tieAll200">'+
  block('Текст изменится · '+other.length,'возьмётся из модели',other.map(partLine).join(''))+
  block('Текст останется тем же · '+same.length,'вернётся только связь',same.map(partLine).join(''))+
  block('Чертежи · '+draws.length,'их PDF выпустятся заново',draws.map((x,i)=>line('draw200',i,baseName77(snapshot.files[x.key]),x.keys.map(k=>k==='mass'?'Масса: '+esc(x.mass):drawFields[k]).join(', '))).join(''))+
  (unread||assemblies?'<p class="muted">'+[assemblies?'Сборочные чертежи не войдут · '+assemblies+': в их штампе есть «СБ», модель его не даёт.':'',unread?'Чертежи не прочитаны или заняты · '+unread+'.':''].filter(Boolean).join(' ')+'</p>':'')+
  '<p class="muted">Сначала сохранится резервная копия. Отменить можно в «Истории».</p></div>',()=>{
   const on=kind=>[...document.querySelectorAll('#tieAll200 [data-'+kind+']:checked')].map(b=>+b.getAttribute('data-'+kind))
   const changes=on('part200').map(i=>({uid:parts[i].r.uid,k:'tie200',value:parts[i].list.map(y=>y.k).join(',')})),papers=on('draw200').map(i=>draws[i])
   if(!changes.length&&!papers.length){$('error').textContent='Отметьте строки';return false}
   setTimeout(()=>changes.length?tieWrite200(changes,false,said=>tieDraws200(papers,said)):task('Возвращаю связь чертежей…',()=>tieDraws200(papers,'')),0)
  },'Записать')
}
async function tieDraws200(papers,said){
 const lost=[]
 if(papers.length){
  zoneTake200((await request('/cdw',{keys:papers.map(x=>x.key),quiet:true})).items,true)
  const rows=[]
  for(const {key,keys} of papers){const row=zones200.rows.get(key);if(row&&!row.error&&!row.lock){row.tie200=[...keys];rows.push(row)}else lost.push((row?.file||baseName77(snapshot.files[key]||''))+' · '+(row?.lock||row?.error||'не прочитан'))}
  if(rows.length)await zoneWrite200(rows,'')
 }
 const more=[...(said?said.split(' · '):[]),...lost]
 if(!more.length)return
 const html=more.map(x=>'<p>'+esc(x)+'</p>').join('')
 // The window of the drawings may be open with a list of its own.
 if($('dlg').open)$('dlg').querySelector('.review')?.insertAdjacentHTML('beforeend',html)
 else modal('Записано, проверьте документы','<div class="review">'+html+'</div>')
}
