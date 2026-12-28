// The notices on the graphs (the user's request of 2026-12-27): of an object, of a drawing and of a specification. A notice stands at
// the right of the documents it changes; without a notice there is nothing. The data are those of the table (88-notice-groups200.js).
// [{id, done, izm, number, name, keys, lost}]: keys — the documents of the notice, lost — the names of those that are not in the project.
function graphIzvs200(mine){
 if(izv200.project!==snapshot.project)return []
 const own=new Set(mine),out=[],by=new Map()
 for(const x of izv200.groups.flatMap(g=>g.items)){
  const keys=x.docs.map(d=>d.key).filter(Boolean)
  if(!keys.some(k=>own.has(k)))continue
  const done=keys.map(k=>izv200.izm.get(k)).find(d=>d&&d.n>=x.izm)
  out.push({id:x.id,done:!!done,izm:x.izm,number:x.number||'',name:x.name,keys,lost:x.docs.filter(d=>!d.key).map(d=>d.name)})
 }
 // The last change that stands in the title block, when it is not one of ours. The same number in several documents is one notice.
 for(const k of own){
  const d=izv200.izm.get(k)
  if(!d?.number||out.some(x=>x.number===d.number))continue
  const had=by.get(d.number)
  if(had)had.keys.push(k);else by.set(d.number,{id:'',journal:d.id,done:true,izm:d.n,number:d.number,name:'',keys:[k],lost:[]})
 }
 return [...out,...by.values()].sort((a,b)=>a.izm-b.izm)
}
const graphIzvSign200=mine=>JSON.stringify(graphIzvs200(mine))
const graphIzvSay200=x=>'Изм. '+x.izm+' · '+(x.done?'внесено':'готовится')
// shown: the documents that are on this graph already, the line says enough about them.
function graphIzvHtml200(x,shown,at=''){
 const other=x.keys.filter(k=>!shown.includes(k)),rows=other.map(k=>'<button type="button" data-izvdoc200="'+esc(k)+'" title="'+esc(snapshot.files[k]+'\n\nЩелчок — граф этого документа')+'">'+graphBadge200(/\.spw$/i.test(snapshot.files[k])?'spec':'draw')+'<span>'+esc(baseName77(snapshot.files[k]))+'</span></button>').join('')+x.lost.map(n=>'<button type="button" disabled title="Этого файла нет в проекте"><span class="bad">'+esc(n)+' · нет файла</span></button>').join('')
 return '<section class="node200 izvNode200"'+at+' data-act200="calm" data-izvnode200="'+esc(x.id)+'"'+(x.journal?' data-izvdone200="'+esc(x.journal)+'"':'')+' data-izvnumber200="'+esc(x.number)+'" title="'+esc([x.number,x.name].filter(Boolean).join(' · ')+'\n\nЩелчок — показать лист, двойной — '+(x.id?'править':'сверка'))+'"><div class="head200">'+graphBadge200('izv')+'<button type="button" data-web200="see">'+esc(x.number||x.name)+'</button></div><span class="say200">'+esc(graphIzvSay200(x))+'</span>'+
  (rows?'<div class="izvAlso200">Меняет также</div><div class="kids200">'+rows+'</div>':'')+'</section>'
}
// The graph of an object: nodes of the net, at the right of its own drawings and specifications. In a narrow half (tight) a third
// column is out of sight: there they stand under the documents.
function graphIzvNodes200(net,rest,edges,mine,tight){
 const shown=rest.filter(n=>['draw','spec'].includes(n.kind)&&n.key)
 for(const x of graphIzvs200(mine)){
  const from=shown.filter(n=>x.keys.includes(n.key)),own=from.filter(n=>mine.includes(n.key))
  if(!own.length)continue
  const n={id:net.nodes.length,file:'',name:x.number||x.name,kind:'izv',col:Math.max(...own.map(d=>d.col))+(tight?0:1),does:{},izv:x,shown:from.map(d=>d.key),bond:{say:graphIzvSay200(x),own:true,facts:[]}}
  net.nodes.push(n);rest.push(n);for(const d of from)edges.push([d.id,n.id])
 }
}
// The notices have been read or changed: a graph that shows others is drawn anew, but not under a text that is being typed.
function graphIzvSync200(){
 clearTimeout(graphIzvSync200.job)
 graphIzvSync200.job=setTimeout(()=>{
  for(const w of [web200,$('graphPanel200')?.web200])if(w?.izvKeys&&w.box.isConnected&&!w.busy&&!w.typed&&graphIzvSign200(w.izvKeys)!==w.izvSign)w.draw200?w.refresh():w.again()
 },0)
}
function graphIzvWatch200(w,keys){w.izvKeys=keys;w.izvSign=graphIzvSign200(keys);izvNeed200(true)}
{
 const at=e=>{const n=e.target.closest?.('.izvNode200');return n&&{n,id:n.dataset.izvnode200,done:n.dataset.izvdone200||'',number:n.dataset.izvnumber200}}
 const look200=x=>{
  for(const y of x.n.closest('.stage200').querySelectorAll('[aria-current]'))y.removeAttribute('aria-current')
  x.n.setAttribute('aria-current','true')
  x.id?noticeDraftView200(x.id,x.n):noticeLook200(x.number,{el:x.n})
 }
 const open=x=>x.id?izvEdit200(x.id):journal200(x.done)
 window.addEventListener('click',e=>{
  const x=at(e);if(!x)return
  e.stopImmediatePropagation()
  const doc=e.target.closest('[data-izvdoc200]')?.dataset.izvdoc200
  if(doc){
   const w=[web200,$('graphPanel200')?.web200].find(w=>w?.box.contains(x.n))
   return w?.izvGo?.(/\.spw$/i.test(snapshot.files[doc])?specObject200(doc):drawObject200(doc))
  }
  if(e.detail<2)look200(x)
 },true)
 window.addEventListener('dblclick',e=>{const x=at(e);if(!x||e.target.closest('[data-izvdoc200]'))return;e.stopImmediatePropagation();open(x)},true)
 window.addEventListener('contextmenu',e=>{
  const x=at(e);if(!x)return
  e.preventDefault();e.stopImmediatePropagation()
  openMenu(e,x.number||'Извещение',x.id?[['Просмотр',()=>look200(x)],['Править…',()=>open(x)],['Выпустить CDW и PDF…',()=>issueNotice200(x.id)]]:[['Просмотр',()=>look200(x)],['В списке извещений',()=>open(x)]])
 },true)
}
