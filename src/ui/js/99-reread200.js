// A file saved in КОМПАС after the table was read used to stop the writing, and «Обновить» threw the edits away: there was no way out
// (the user's report of 2026-12-25). Now the project is read again by itself, the edits stay, and the writing goes on.
// The rows of the former reading and of the new one: {former uid: new uid}. A row whose text was changed in КОМПАС has another uid.
var moved200={}
function rowsMatch200(old,now){
 const map={},left=new Map(now.map(r=>[r.uid,r])),at=new Map()
 const place=(r,parent)=>[parent,String(r.filename).toLowerCase(),r.emb,!!r.excluded].join('|')
 for(const r of old)if(left.has(r.uid)){map[r.uid]=r.uid;at.set(r.id,left.get(r.uid).id);left.delete(r.uid)}
 // Parents stand before their parts, so the place of a parent is known by the time its parts come.
 for(const r of old){
  if(map[r.uid])continue
  if(r.parent!=null&&!at.has(r.parent))continue
  const here=place(r,r.parent==null?null:at.get(r.parent)),all=[...left.values()].filter(x=>place(x,x.parent)===here)
  const twins=old.filter(x=>!map[x.uid]&&x.parent===r.parent&&place(x,null)===place(r,null))
  let one=all.length===1&&twins.length===1?all[0]:null
  if(!one)for(const same of [x=>x.mark===r.mark&&x.name===r.name,x=>x.mark===r.mark,x=>x.name===r.name]){
   const hit=all.filter(same)
   if(hit.length===1&&twins.filter(x=>same(x)).length===1){one=hit[0];break}
  }
  if(one){map[r.uid]=one.uid;at.set(r.id,one.id);left.delete(one.uid)}
 }
 return map
}
// Reads the project again and puts the edits back. Returns {map, kept, lost: edits whose row is gone, clash: edits of a text that was
// changed in КОМПАС too}.
async function readAgain200(got){
 const sid=snapshot.project,s=got||await request('/update')
 if(snapshot.project!==sid||s.project!==sid)throw Error('Открыт другой проект')
 // The edits are taken after the reading: nothing typed meanwhile is missed.
 const map=rowsMatch200(initial,s.rows),edits=diffs().map(({r,k,old})=>({uid:r.uid,k,old,value:r[k],name:initial[r.id].name||baseName77(r.filename)}))
 const waits=[...webWait200].map(([key,x])=>[key,x]),loose=new Map(initial.filter(r=>!r.file).map(r=>[r.uid,map[r.uid]])),view={filters,q:$('query').value}
 const move=m=>new Map([...m].filter(([uid])=>map[uid]).map(([uid,v])=>[map[uid],v]))
 loadMappedSnapshot({snapshot:s,mapping:map,reread200:true})
 const byUid=new Map(data.map(r=>[r.uid,r])),lost=[],clash=[]
 for(const e of edits){
  const r=byUid.get(map[e.uid])
  if(!r){lost.push(e);continue}
  const now=initial[r.id][e.k]
  if(e.k!=='note200'&&now!==e.old&&now!==e.value)clash.push({...e,now})
  r[e.k]=e.value
 }
 // What is chosen in the graph waits by the file, but the ties and the rows of the specification by the row.
 moved200=map
 webWait200.clear()
 for(const [key,x] of waits){
  const to=loose.has(key)?loose.get(key):key
  if(to)webWait200.set(to,{...x,ties:move(x.ties),spec:move(x.spec)})
 }
 filters=view.filters;$('query').value=view.q;render()
 return {map,kept:edits.length-lost.length,lost,clash}
}
function editsList200(list){return '<table class="stampDiff200"><tr><th>Объект</th><th>Свойство</th><th>В КОМПАСе</th><th>Ваша правка</th></tr>'+list.map(e=>'<tr><td>'+esc(e.name)+'</td><td>'+(labels[e.k]||e.k)+'</td><td>'+esc(e.now??'нет в сборке')+'</td><td><b>'+esc(e.value||'—')+'</b></td></tr>').join('')+'</table>'}
function editsPlain200(list){return list.map(e=>e.name+', '+String(labels[e.k]||e.k).toLowerCase()+' «'+(e.value||'—')+'»').join('; ')}
{
 const ask=request
 request=async(path,obj={})=>{
  if(path!=='/apply'||obj.reread200)return ask(path,obj)
  const {stale}=await ask('/preflight',{stale:true,changes:obj.changes||[],all:!!obj.drawingRename})
  if(!stale?.length)return ask(path,obj)
  let first
  try{
   busy('Файл сохранён в КОМПАСе, перечитываю проект · '+stale[0]+(stale.length>1?' и ещё '+(stale.length-1):'')+'…')
   const was=new Map(initial.map(r=>[r.uid,r]))
   first=await readAgain200()
   const now=new Map(initial.map(r=>[r.uid,r])),lost=[],clash=[]
   for(const c of obj.changes||[]){
    const a=was.get(c.uid),b=now.get(first.map[c.uid]),e={name:a?.name||'',k:c.k,value:c.value}
    if(!b)lost.push(e)
    // A text changed in КОМПАС too is not written over without a word: the edit waits, the next «Записать» writes it.
    else if(c.k in labels&&c.k!=='note200'&&(a[c.k]??'')!==(b[c.k]??'')&&(b[c.k]??'')!==c.value)clash.push(e)
   }
   if(lost.length)throw Error('Ничего не записано. После сохранения в КОМПАСе в сборке нет объекта для правки: '+editsPlain200(lost)+'. Остальные правки на месте.')
   if(clash.length)throw Error('Ничего не записано. Это же свойство изменено и в КОМПАСе: '+editsPlain200(clash)+'. Правки на месте. Проверьте их и нажмите «Записать» ещё раз.')
  }catch(e){
   // The writing has not begun, but the user is waiting for its end.
   notes200wr.list.push({error:e.message});throw e
  }
  const to=uid=>first.map[uid]||uid
  busy('Проверяю связи и записываю изменения…')
  const res=await ask(path,{...obj,stamp:snapshot.stamp,root:root.filename,changes:(obj.changes||[]).map(c=>({...c,uid:to(c.uid)}))})
  // The callers know the rows by their former uid.
  const mapping={...res.mapping}
  for(const [a,b] of Object.entries(first.map))mapping[a]=res.mapping?.[b]||b
  return {...res,mapping}
 }
}
