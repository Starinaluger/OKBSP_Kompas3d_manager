// The sections of «Объём» in a column (the user's request of 2026-12-30): as many as needed, of the whole model and of its parts, each can be put
// out without being removed. Drawn by 05-class-view.js (CUT200), used by ruler200 (99-solid-ruler200.js).
// An owner is the whole model (parts: null) or the components cut together: {parts, name, on, notch, size, cuts:[{axis, value -100…100, flip, on}]}.
// notch: «Вырез», only what lies beyond all of its planes is taken away (two planes: a quarter); otherwise «Остаток», only that corner is left.
// The sections of a component go before those of the whole model.
const CUTS_MOST200=8
/** Has the section taken this point away? The same as gone() of CUT200. skip: the plane whose own cut face is asked about. */
function cutGone200(set,x,y,z,skip=-1){
 if(!set?.length)return false
 for(let i=0;i<set.length;i++){
  if(i===skip)continue
  const c=set[i],off=c[0]*x+c[1]*y+c[2]*z>c[3]
  if(off!==!!set.notch)return off
 }
 return !!set.notch
}
/** view: {bounds(), size(list): how far the components reach along X, Y, Z, look(): the direction to the eye, outline(list), changed()}. */
function solidCuts200(low,view){
 const box=document.createElement('section');box.className='cuts200';box.hidden=true;low.append(box)
 let owners=[],on=true,trial=null,whole=null,drawn='',number=0,still=false
 const cuts=new Map(),me={done:null,cuts,add,drop,has:i=>owners.some(o=>o.parts?.includes(i)),state,restore,trial:test,clear,get whole(){return whole},get open(){return !!whole||cuts.size>0},get any(){return owners.length>0||!!trial},get note(){return trial?.note||null}}
 const live=o=>o.on?o.cuts.filter(c=>c.on):[],same=(a,b)=>String(a?[...a].sort():'')===String(b?[...b].sort():'')
 const span=(o,a)=>{const b=o.size||view.bounds();return b[a]}
 const where=(o,c)=>{const [from,to]=span(o,c.axis);return (from+to)/2+c.value/200*(to-from)}
 const value=(o,a,x)=>{const [from,to]=span(o,a);return to>from?(x-(from+to)/2)/(to-from)*200:0}
 function planes(o){
  const set=live(o).map(c=>[0,1,2].map(j=>j===c.axis?c.flip:0).concat(c.flip*where(o,c)))
  set.notch=o.notch;return set.length?set:null
 }
 function update(){
  whole=null;cuts.clear()
  for(const o of trial?[trial]:on?owners:[]){
   const set=planes(o)
   if(!set)continue
   if(o.parts)for(const i of o.parts)cuts.set(i,set);
   // The parts before a found place are cut with the pair, pale as they are: they would cover it.
   if(!o.parts||o===trial)whole=set
  }
  paint();view.changed()
 }
 /** list: the components cut together, none: the whole model. Another section of the same ones stands across the former. */
 function add(list,name){
  const parts=list?.length?[...list]:null
  let o=owners.find(x=>same(x.parts,parts))
  if(o?.cuts.length>=CUTS_MOST200)return noteStatus('Не больше '+CUTS_MOST200+' сечений на одну деталь или модель')
  if(!o){
   o={id:++number,parts,name:parts?name:'Вся модель',on:true,notch:true,cuts:[],size:parts?view.size(parts):null}
   if(parts){free(parts);owners.push(o)}else owners.unshift(o)
  }
  if(trial){trial=null;me.done?.(true)}
  const to=view.look(),order=[0,1,2].sort((a,b)=>Math.abs(to[b])-Math.abs(to[a])||a-b),face=a=>to[a]<0?-1:1
  if(!parts&&Math.abs(to[2])>.3)order.sort((a,b)=>+(b===2)-+(a===2))
  const axis=order.find(a=>!o.cuts.some(c=>c.axis===a)),first=o.cuts[0]
  // The fourth one goes along the first and turns the cut into a layer.
  o.cuts.push(axis!=null?{axis,value:0,flip:face(axis),on:true}:{axis:first.axis,value:Math.max(-95,Math.min(95,first.value+first.flip*40)),flip:-first.flip,on:true})
  o.on=on=true;update()
 }
 function free(parts){
  owners=owners.filter(o=>!o.parts||(o.parts=o.parts.filter(i=>!parts.includes(i))).length)
 }
 function drop(list){free(list);update()}
 function clear(){owners=[];trial=null;on=true;whole=null;cuts.clear();paint()}
 function state(){return owners.length?{on,list:owners.map(({parts,name,on,notch,cuts})=>({parts,name,on,notch,cuts:cuts.map(c=>({...c}))}))}:null}
 function restore(got){
  on=got?.on!==false
  owners=(got?.list||[]).filter(o=>o.cuts?.length&&(!o.parts||o.parts.length)).map(o=>({id:++number,parts:o.parts||null,name:o.name,on:o.on!==false,notch:o.notch!==false,size:o.parts?view.size(o.parts):null,
   cuts:o.cuts.slice(0,CUTS_MOST200).filter(c=>[0,1,2].includes(c.axis)&&Number.isFinite(c.value)).map(c=>({axis:c.axis,value:c.value,flip:c.flip<0?-1:1,on:c.on!==false}))}))
  update()
 }
 /** The section of a found pair (05-class-view.js, inspect): the others wait until it is closed. The slider goes only over the overlap. */
 function test(q){
  if(!q){if(trial){trial=null;update()};return}
  const {parts,axis,flip,at,lo,hi,note}=q,size=lo.map((v,j)=>{const m=Math.max((hi[j]-v)*.75,60);return [(v+hi[j])/2-m,(v+hi[j])/2+m]})
  trial={id:-1,parts,name:'Место пересечения',on:true,notch:true,size,at,note,cuts:[]}
  trial.cuts.push({axis,flip,on:true,value:value(trial,axis,at[axis])});update()
 }
 function keep(){
  const o=trial,c=o.cuts[0],x=where(o,c);trial=null
  free(o.parts);o.id=++number;o.size=view.size(o.parts);o.name='Пара из пересечений';c.value=value(o,c.axis,x);delete o.at;delete o.note
  owners.push(o);on=true;update();me.done?.(true)
 }
 const eye=(lit,what)=>'<button type="button" class="plain" data-do="eye" aria-pressed="'+lit+'" title="'+(lit?'Выключить ':'Включить ')+what+'" aria-label="'+(lit?'Выключить ':'Включить ')+what+'">'+icon(lit?'mEye200':'mHide200')+'</button>'
 const row=(c,own)=>'<div class="cut200'+(c.on?'':' off200')+'">'+(own?'':eye(c.on,'это сечение'))+'<span class="axes200" role="group" aria-label="Плоскость сечения">'+['X','Y','Z'].map((n,i)=>'<button type="button" data-axis="'+i+'" aria-pressed="'+(i===c.axis)+'" title="Плоскость поперёк оси '+n+'">'+n+'</button>').join('')+'</span><input aria-label="Положение сечения" type="range" min="-100" max="100" step=".5" value="'+c.value+'"><button type="button" data-do="flip" title="Сменить сторону" aria-label="Сменить сторону">⇄</button>'+(own?'':'<button type="button" data-do="drop" title="Удалить сечение" aria-label="Удалить сечение">×</button>')+'</div>'
 function paint(){
  const now=JSON.stringify([on,trial?.cuts.map(c=>[c.axis]),owners.map(o=>[o.id,o.on,o.notch,o.cuts.map(c=>[c.axis,c.on])])])
  if(still||now===drawn)return
  drawn=now;box.hidden=!me.any
  if(box.hidden){box.innerHTML='';return}
  box.classList.toggle('wait200',!!trial)
  box.innerHTML=(trial?'<div class="own200 trial200" data-own="-1"><header><span>'+trial.name+'</span><button type="button" data-do="keep" title="Оставить это сечение в столбике">Оставить</button><button type="button" data-do="leave" title="Закрыть и вернуть прежний вид" aria-label="Закрыть и вернуть прежний вид">×</button></header>'+row(trial.cuts[0],true)+'</div>':'')+
   (owners.length?'<h4><span>Сечения</span>'+eye(on,'все сечения')+'</h4>'+owners.map((o,k)=>'<div class="own200'+(o.on&&on?'':' off200')+'" data-own="'+k+'"><header><span title="'+esc(o.name||'')+'">'+esc(o.name||'')+'</span>'+eye(o.on,'сечения: '+esc(o.name||''))+'<button type="button" data-do="add" title="Ещё одно сечение, поперёк первого" aria-label="Ещё одно сечение">+</button></header>'+o.cuts.map(c=>row(c)).join('')+
    (live(o).length>1?'<p role="group" aria-label="Что убрать"><button type="button" data-do="notch" aria-pressed="'+o.notch+'" title="Убрать только угол между плоскостями">Вырез</button><button type="button" data-do="rest" aria-pressed="'+!o.notch+'" title="Оставить только этот угол">Остаток</button></p>':'')+'</div>').join(''):'')
 }
 const find=e=>{
  const el=e.target.closest('[data-own]'),k=el&&+el.dataset.own,o=el&&(k<0?trial:owners[k]),line=e.target.closest('.cut200')
  return {o,c:o&&line?o.cuts[[...el.querySelectorAll('.cut200')].indexOf(line)]:null}
 }
 box.addEventListener('input',e=>{
  const {o,c}=find(e)
  if(!c)return
  c.value=+e.target.value
  // A slider lights its section again. The row under the hand is drawn anew only when it is let go.
  if(o!==trial&&!(c.on&&o.on&&on))c.on=o.on=on=still=true
  update()
 })
 box.addEventListener('change',()=>{if(still){still=false;paint()}})
 box.addEventListener('click',e=>{
  const axis=e.target.closest('[data-axis]'),what=axis?'axis':e.target.closest('[data-do]')?.dataset.do,{o,c}=find(e)
  if(!what)return
  if(what==='eye'){if(c)c.on=!c.on;else if(o)o.on=!o.on;else on=!on}
  else if(what==='axis'){c.axis=+axis.dataset.axis;if(o.at)c.value=value(o,c.axis,o.at[c.axis])}
  else if(what==='flip')c.flip*=-1
  else if(what==='drop'){o.cuts.splice(o.cuts.indexOf(c),1);if(!o.cuts.length)owners.splice(owners.indexOf(o),1);view.outline(null)}
  else if(what==='add')return add(o.parts,o.name)
  else if(what==='notch'||what==='rest')o.notch=what==='notch'
  else if(what==='keep')return keep()
  else if(what==='leave')return me.done?.(false)
  update()
 })
 box.addEventListener('pointerover',e=>view.outline(find(e).o?.parts||null))
 box.addEventListener('pointerleave',()=>view.outline(null))
 return me
}
/** The sections of an assembly are kept with the project: look.solidCuts200 = {project:{uid of the row on the screen: state}}; a component is
 * kept by the uids of its path and its number among the same ones. */
function solidCutsKept200(groups,row){
 const got=look.solidCuts200?.[snapshot.project]?.[row?.uid]
 if(!got)return null
 const seen={},at=new Map()
 ;(groups||[]).forEach(([,path],i)=>{const key=path.map(id=>data[id]?.uid).join('/'),n=seen[key]=(seen[key]??-1)+1;at.set(key+'#'+n,i)})
 return {on:got.on,list:got.list.map(o=>({...o,parts:o.parts&&o.parts.map(k=>at.get(k)).filter(i=>i!=null)}))}
}
/** true: something has changed and is to be saved. */
function solidCutsKeep200(state,groups,row){
 const project=snapshot.project
 const all=look.solidCuts200??={},mine=all[project]??={},was=JSON.stringify(mine[row.uid])
 if(state){
  const seen={},keys=(groups||[]).map(([,path])=>{const key=path.map(id=>data[id]?.uid).join('/');return key+'#'+(seen[key]=(seen[key]??-1)+1)})
  mine[row.uid]={on:state.on,list:state.list.map(o=>({...o,parts:o.parts&&o.parts.map(i=>keys[i])}))}
 }else delete mine[row.uid]
 const now=JSON.stringify(mine[row.uid])
 if(!Object.keys(mine).length)delete all[project]
 return now!==was
}
