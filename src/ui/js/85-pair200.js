// One comparison for the pair «СБ + СП» (the user's request of 2026-12-23). The remarks over an assembly drawing, the dots and the
// line of state over its specification come from the same answer of /sbCheck190 (specChecks181), so the halves cannot disagree.
// Before it has been asked the drawing says so, as the sheet does, and makes no guesses of its own.
const pairNames200={lead_none:'Нет выноски',lead_manual:'Номер на выноске вписан вручную',lead_mixed:'Номер на выноске вписан вручную',lead_pos:'Номер на выноске не совпадает с СП',
 lead_orphan:'Выноска ведёт к строке, которой нет в СП',lead_unknown:'Выноску не удалось сопоставить с СП',sheet:'СП на листе СБ отличается от файла СП',dup:'Одна позиция у нескольких строк СП',partial:'Чертёж прочитан не весь'}
const isSb200=k=>!!assemblyDrawing150(snapshot.files[k]||'')
function pairOwner200(row){
 return row&&isSb200(row.key)?data.find(r=>r.a&&r.spw?.length&&snapshot.files[r.spw[0]]&&r.docs?.includes(row.key))||null:null
}
// {spw, owner, list: [{k, level, text, pair: the issues}], say: {level, text, act}}
function pairState200(row){
 const owner=pairOwner200(row)
 if(!owner)return null
 const spw=owner.spw[0],c=stateCheck200(spw),out={owner,spw,list:[],say:null},own=baseName77(snapshot.files[row.key]),sp=baseName77(snapshot.files[spw])
 if(remarksRead200.has(spw))out.say={level:'wait',text:'Сверяю выноски с СП…'}
 else if(!c||c.error||!c.drawings)out.say={level:'wait',text:'Выноски с СП не сверены'+(c?.error?'. '+c.error:''),act:local?[c?.error?'Повторить':'Сверить','check']:null}
 else{
  // The specification itself names its drawing. КОМПАС does not tell the other way round.
  const same=c.drawings.find(d=>d.file.toLowerCase()===own.toLowerCase()),linked=c.drawings.filter(d=>d.attached).map(d=>d.file)
  if(!same&&linked.length)out.list.push({k:'',level:'bad',text:'К СП «'+sp+'» подключён другой чертёж: «'+linked.join('», «')+'». С этим СБ не сверено',pair:'card'})
  else if(!linked.length)out.list.push({k:'',level:'bad',text:'СБ не подключён к СП «'+sp+'»',pair:'card'})
  if(same){
   const groups=new Map()
   for(const i of checkIssues200(draft150(owner),new Set([...sbKinds200,...posKinds200]))){
    // The answer covers every drawing of the specification; what is said of another one is not for this sheet.
    if(i.doc&&i.doc!==same.file&&c.drawings.some(d=>d.file===i.doc))continue
    const kind=i.kind.startsWith('sheet_')?'sheet':i.kind
    groups.has(kind)?groups.get(kind).push(i):groups.set(kind,[i])
   }
   for(const [kind,issues] of groups){
    const pos=[...new Set(issues.map(i=>i.pos).filter(Boolean))],more=pos.length>8?' и ещё '+(pos.length-8):'',where=pos.length?' · поз. '+pos.slice(0,8).join(', ')+more:''
    out.list.push({k:'',level:issues.some(i=>i.level==='error')?'bad':'warn',text:(pairNames200[kind]||issues[0].text)+where,tip:issues.map(i=>i.text).join('\n')+'\n\nЩелчок — показать на чертеже и в СП',pair:issues})
   }
  }
 }
 return out
}
function pairSay200(row){
 const x=pairState200(row)?.say
 return x?'<span class="state200">'+signSvg200(x.level)+'<span>'+esc(x.text)+'</span>'+(x.act?'<button type="button" class="plain" data-pair200="'+x.act[1]+'">'+x.act[0]+' ›</button>':'')+'</span>':''
}
function pairAct200(row,at){
 const x=pairState200(row)
 if(!x)return
 if(at==='check')return stateSb200(draft150(x.owner))
 const issue=zoneIssues200(row)[+at]?.pair
 if(issue==='card')specCard170(x.spw)
 else if(issue)openPlace200(x.owner,issue,0,stateCheck200(x.spw).drawings)
}

// ---- «what file is this»: the last line under a sheet of «Просмотр», with what it is compared with. Always there, always one line.
function fileShown200(s,p,el){
 const files=snapshot.files
 if(s.model)return {path:p.r.filename,key:p.r.file,kind:'модель'}
 const spec=p.spec?p.spw:s===strip190?specPage200(p)?.spw:inStrip200(s.n,()=>specPage200(p)?.spw),source=spec||(p.pdf?drawingOf200(p):p.key)
 const live=!!spec&&s.n===liveStrip200&&live200.spw===spec&&!!live200.box?.isConnected,own=live||el.fresh200||!p.pdf||look.stripCdw200&&el.querySelector('.sbPage180')
 const key=own&&source?source:p.key,ext=(files[key]||'').split('.').pop().toUpperCase()
 return {path:files[key]||'',key,kind:ext==='PDF'&&snapshot.archive200?.[key]?'PDF из архива':ext+(p.pdf||own&&ext!=='PDF'&&!el.querySelector('.sheet190>span')?'':', PDF нет'),source,spec}
}
function filePair200(p,x){
 const out=[],add=(label,key,warn,tip)=>snapshot.files[key]&&out.push({label,key,path:snapshot.files[key],warn,tip})
 if(x.spec){
  const owner=p.r,c=stateCheck200(x.spec),mine=(owner.docs||[]).find(isSb200),named=c?.drawings?.find(d=>d.attached)?.file
  const key=named&&(owner.docs||[]).find(k=>baseName77(snapshot.files[k]||'').toLowerCase()===named.toLowerCase())
  if(named&&!key)out.push({label:'СБ',path:named,warn:true,tip:'К этой СП подключён чертёж, которого нет у сборки'})
  else add('СБ',key||mine)
 }else{
  const row=zones200.rows.get(x.source),pair=row&&pairState200(row)
  if(pair)add('СП',pair.spw,pair.list.some(i=>i.pair==='card'),pair.list.find(i=>i.pair==='card')?.text)
 }
 return out
}
function fileHtml200(f){
 const base=projectFolder200()+'\\',path=f.path.toLowerCase().startsWith(base.toLowerCase())?f.path.slice(base.length):f.path,at=path.lastIndexOf('\\')+1
 return '<button type="button" class="plain'+(f.warn?' warn':'')+'"'+(f.key?' data-fileline200="'+esc(f.key)+'"':' disabled')+' title="'+esc((f.tip?f.tip+'\n':'')+f.path+(f.key?'\n\nЩелчок — показать в папке, правая кнопка — путь и другие действия':''))+'">'+
  (at?'<span class="dir200">'+esc(path.slice(0,at-1))+'</span><span>\\</span>':'')+'<b>'+esc(path.slice(at))+'</b></button>'
}
function fileLine200(){
 for(const s of new Set([strip190,...Object.values(window.strips200||{})])){
  if(!s.box)continue
  let el=s.box.querySelector(':scope>.fileLine200')
  if(!el){el=document.createElement('div');el.className='fileLine200';el.setAttribute('aria-label','Какой файл показан');s.box.append(el)}
  const p=s.pages?.[s.current],page=p&&s.scroll.querySelector('[data-page190="'+s.current+'"]')
  let html=''
  if(page&&data[p.r.id]===p.r){
   const x=fileShown200(s,p,page)
   if(x.path)html=fileHtml200(x)+'<span class="kind200">'+esc(x.kind)+'</span>'+(s.model?[]:filePair200(p,x)).map(f=>'<span class="with200">'+f.label+':</span>'+fileHtml200(f)).join('')
  }
  if(el.html200!==html)el.innerHTML=el.html200=html
 }
 specLine200()
}
// The same line under the sheet in the half «СП»: the file of the specification and the drawing it is compared with.
function specLine200(){
 const el=$('spFileLine200'),owner=session150?.assembly
 if(!el||!owner)return
 const key=(owner.spw||[]).find(k=>snapshot.files[k])
 const html=key?fileHtml200({path:snapshot.files[key],key})+'<span class="kind200">SPW</span>'+filePair200({r:owner},{spec:key}).map(f=>'<span class="with200">'+f.label+':</span>'+fileHtml200(f)).join(''):'<span class="kind200">Файла СП ещё нет, лист собран по сборке</span>'
 if(el.html200!==html)el.innerHTML=el.html200=html
}
document.addEventListener('click',e=>{
 const key=e.target.closest('[data-fileline200]')?.dataset.fileline200
 if(key)task('Открываю папку…',()=>request('/folder43',{key,select:true}))
})
window.addEventListener('contextmenu',e=>{
 const key=e.target.closest?.('[data-fileline200]')?.dataset.fileline200
 if(key){e.preventDefault();fileMenu200(e,[key])}
},true)
fileLine200()
