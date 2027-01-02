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
// Same toggle in the picture and in the tree. Apply a whole row in one redraw.
function solidOmitCommand2(i,omitted,save){
 const skipped=omitted.has(i)
 function apply(changes){
  const next=new Set(omitted)
  for(const [id,skip] of changes)if(skip)next.add(id);else next.delete(id)
  save([...next])
 }
 return Object.assign([skipped?'Снова рассекать':'Не рассекать',()=>apply([[i,!skipped]])],{omitted,applySelection:apply})
}
/** view: {bounds(), size(list): how far the components reach along X, Y, Z, look(): the direction to the eye, outline(list), changed()}. */
function solidCuts200(low,view){
 const box=document.createElement('section');box.className='cuts200';box.hidden=true;low.append(box)
 let picking=null,rest=0
 let owners=[],on=true,trial=null,whole=null,drawn='',number=0,still=false
 const cuts=new Map(),me={get picking(){return picking},choose,cancel,done:null,cuts,add,drop,exceptAction,has:i=>owners.some(o=>o.parts?.includes(i)),state,restore,trial:test,clear,get whole(){return whole},get open(){return !!whole||cuts.size>0},get any(){return owners.length>0||!!trial},get note(){return trial?.note||null}}
 const live=o=>o.on?o.cuts.filter(c=>c.on&&c!==picking?.c):[],same=(a,b)=>String(a?[...a].sort():'')===String(b?[...b].sort():'')
 const span=(o,a)=>{const b=o.size||view.bounds();return b[a]}
 const range=(o,c)=>{
  if(!c.normal)return span(o,c.axis)
  const b=o.size||view.bounds()
  return [0,1].map(end=>c.normal.reduce((sum,v,j)=>sum+v*b[j][v<0?1-end:end],0))
 }
 const where=(o,c)=>{const [from,to]=range(o,c);return (from+to)/2+c.value/200*(to-from)}
 const value=(o,a,x)=>{const [from,to]=span(o,a);return to>from?(x-(from+to)/2)/(to-from)*200:0}
 function planes(o){
  // The wave is only for the look of the edge: about a hundredth of the part high, nine times as long.
  const high=o.parts&&o.size?Math.max(...o.size.map(([a,b])=>b-a))*.011:0,swell=c=>c.wave&&high?[high*(c.wave===2?2.2:1),2*Math.PI/9/(high*(c.wave===2?2.2:1)),0,0]:[]
  const set=live(o).map(c=>(c.normal?c.normal.map(v=>v*c.flip):[0,1,2].map(j=>j===c.axis?c.flip:0)).concat(c.flip*where(o,c),swell(c)))
  set.notch=o.notch;return set.length?set:null
 }
 // A local empty plane list overrides every global plane for this occurrence.
 function exceptAction(i){
  if(!whole||trial||picking)return null
  const o=owners.find(x=>!x.parts)
  if(!o)return null
  return solidOmitCommand2(i,new Set(o.omit),ids=>{
   if(!owners.includes(o)||!whole||trial||picking)return
   o.omit=ids;update()
  })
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
  if(whole&&!trial)for(const i of owners.find(o=>!o.parts)?.omit||[])cuts.set(i,[])
  paint();view.changed()
 }
 // «По грани»: the section waits for a click in the picture (99-solid-ruler200.js) and does not cut meanwhile, the others do.
 function cancel(){
  if(picking){picking=null;view.pickMode(false);update()}
 }
 const times=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),unit=v=>{const l=Math.hypot(...v);return v.map(x=>x/l)}
 /** Across the axis number i of the model as far as the line along way lets it: the plane holds the line. null: the line goes along that axis. */
 const along=(way,i)=>{const v=way.map((x,j)=>(i===j)-x*way[i]);return Math.hypot(...v)>.3?unit(v):null}
 function stand(o,c,normal,point){
  c.normal=normal
  const [lo,hi]=range(o,c);c.value=hi>lo?(times(normal,point)-(lo+hi)/2)*200/(hi-lo):0
  c.flip=times(normal,view.look())<0?-1:1
 }
 /** X, Y, Z of a section through the axis of a cylinder turn it about this axis. The one the cylinder itself goes along: across its middle. */
 function turn(o,c,i){
  c.axis=i;stand(o,c,along(c.way,i)||c.way,c.at)
 }
 /** kind: 'plane', way: the normal of the face; 'axis', way: the axis of the cylinder. at: a place on it, in the units of the mesh. */
 function choose(kind,way,at){
  if(!picking)return
  const {o,c}=picking,to=view.look()
  let normal=unit(way),point=at,axis=c.axis
  delete c.way;delete c.at
  if(kind==='plane'){
   // A little into the material: exactly on the face the hatching and the face itself would flicker through each other.
   const side=times(normal,to)<0?-1:1;point=at.map((v,i)=>v-normal[i]*side*3)
  }else{
   // Along the axis there are many planes: the one of X, Y, Z that is seen best. One that already goes through this axis gives way to the next,
   // so two sections by one hole make a quarter, and another click on the same hole turns the plane.
   const line=normal,taken=o.cuts.filter(x=>x!==c||x.normal).map(x=>({n:x.normal||[0,1,2].map(j=>+(j===x.axis)),w:where(o,x)})).filter(x=>Math.abs(times(x.n,line))<.001&&Math.abs(times(x.n,at)-x.w)<6)
   const ways=[0,1,2].filter(j=>along(line,j))
   const mark=j=>{const v=along(line,j);return Math.abs(times(v,to))-(taken.some(x=>Math.abs(times(x.n,v))>.999)?2:0)}
   axis=ways.sort((a,b)=>mark(b)-mark(a))[0];normal=along(line,axis);c.way=line;c.at=at
  }
  c.kind=kind;c.axis=axis;stand(o,c,normal,point)
  c.on=o.on=on=true
  cancel()
 }
 /** list: the components cut together, none: the whole model. Another section of the same ones stands across the former. */
 function add(list,name){
  cancel()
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
  const axis=order.find(a=>!o.cuts.some(c=>!c.normal&&c.axis===a)),first=o.cuts[0]
  // The fourth one goes along the first and turns the cut into a layer.
  o.cuts.push(axis!=null?{axis,value:0,flip:face(axis),on:true}:{axis:first.axis,value:Math.max(-95,Math.min(95,first.value+first.flip*40)),flip:-first.flip,on:true})
  o.on=on=true;update()
 }
 function free(parts){
  owners=owners.filter(o=>!o.parts||(o.parts=o.parts.filter(i=>!parts.includes(i))).length)
 }
 function drop(list){cancel();free(list);update()}
 function clear(){picking=null;view.pickMode(false);owners=[];trial=null;on=true;whole=null;cuts.clear();paint()}
 function state(){return owners.length?{on,list:owners.map(({parts,name,on,notch,cuts,omit})=>({parts,name,on,notch,...(omit?.length?{omit:[...omit]}:{}),cuts:cuts.map(c=>({...c}))}))}:null}
 function restore(got){
  cancel()
  on=got?.on!==false
  owners=(got?.list||[]).filter(o=>o.cuts?.length&&(!o.parts||o.parts.length)).map(o=>({id:++number,parts:o.parts||null,omit:o.omit&&[...o.omit],name:o.name,on:o.on!==false,notch:o.notch!==false,size:o.parts?view.size(o.parts):null,
   cuts:o.cuts.slice(0,CUTS_MOST200).filter(c=>[0,1,2].includes(c.axis)&&Number.isFinite(c.value)).map(c=>({axis:c.axis,value:c.value,flip:c.flip<0?-1:1,on:c.on!==false,...([1,2].includes(c.wave)&&o.parts?{wave:c.wave}:{}),
    ...(Array.isArray(c.normal)&&c.normal.length===3&&c.normal.every(Number.isFinite)&&Math.abs(Math.hypot(...c.normal)-1)<1e-5?{normal:c.normal,kind:c.kind==='axis'?'axis':'plane',...([c.way,c.at].every(v=>Array.isArray(v)&&v.length===3&&v.every(Number.isFinite))?{way:c.way,at:c.at}:{})}:{})}))}))
  update()
 }
 /** The section of a found pair (05-class-view.js, inspect): the others wait until it is closed. The slider goes only over the overlap. */
 function test(q){
  cancel()
  if(!q){if(trial){trial=null;update()};return}
  const {parts,axis,flip,at,lo,hi,note,title}=q,size=lo.map((v,j)=>{const m=Math.max((hi[j]-v)*.75,60);return [(v+hi[j])/2-m,(v+hi[j])/2+m]})
  trial={id:-1,parts,name:title||'Место пересечения',on:true,notch:true,size,at,note,cuts:[]}
  trial.cuts.push({axis,flip,on:true,value:value(trial,axis,at[axis])});update()
 }
 function keep(){
  const o=trial,c=o.cuts[0],x=where(o,c);trial=null
  free(o.parts);o.id=++number;o.size=view.size(o.parts);o.name='Пара из пересечений';c.value=value(o,c.axis,x);delete o.at;delete o.note
  owners.push(o);on=true;update();me.done?.(true)
 }
 const eye=(lit,what)=>'<button type="button" class="plain" data-do="eye" aria-pressed="'+lit+'" title="'+(lit?'Выключить ':'Включить ')+what+'" aria-label="'+(lit?'Выключить ':'Включить ')+what+'">'+icon(lit?'mEye200':'mHide200')+'</button>'
 const row=(c,own,parts)=>'<div class="cut200'+(c.on?'':' off200')+'">'+(own?'':eye(c.on,'это сечение'))+'<span class="axes200" role="group" aria-label="Плоскость сечения">'+['X','Y','Z'].map((n,i)=>'<button type="button" data-axis="'+i+'" aria-pressed="'+(i===c.axis&&(!c.normal||!!c.way))+'" title="'+(!c.way?'Плоскость поперёк оси '+n:i===c.axis?'Ещё раз — обычное сечение через середину':along(c.way,i)?'Повернуть вокруг оси цилиндра, поперёк '+n:'Поперёк цилиндра, через его середину')+'">'+n+'</button>').join('')+(own?'':'<button type="button" class="facePick200" data-do="face" aria-pressed="'+(picking?.c===c||!!c.normal)+'" title="Выбрать плоскую грань или провести сечение через ось цилиндра">'+(picking?.c===c?'Отмена':c.normal?(c.kind==='axis'?'По оси':'Грань'):'По грани')+'</button>')+'</span><input aria-label="Положение сечения" type="range" min="-100" max="100" step=".5" value="'+c.value+'"><button type="button" data-do="flip" title="Сменить сторону" aria-label="Сменить сторону">⇄</button>'+(own||!parts?'':'<button type="button" class="wave200" data-do="wave" aria-pressed="'+!!c.wave+'" title="'+['Волнистый край, как линия обрыва на чертеже. Только для вида: замеры идут по ровной плоскости','Волна крупнее','Ровный край'][c.wave||0]+'" aria-label="Волнистый край"><svg aria-hidden="true" viewBox="0 0 20 20"><path d="'+(c.wave===2?'M1 10c3-9 6-9 9 0s6 9 9 0':'M1 10c1.5-5 3-5 4.5 0s3 5 4.5 0 3-5 4.5 0 3 5 4.5 0')+'"/></svg></button>')+(own?'':'<button type="button" data-do="drop" title="Удалить сечение" aria-label="Удалить сечение">×</button>')+'</div>'
 function paint(){
  const now=JSON.stringify([on,trial?.cuts.map(c=>[c.axis]),owners.map(o=>[o.id,o.on,o.notch,o.omit,o.cuts.map(c=>[c.axis,c.on,c.wave,c.normal,c.kind,!!c.way,picking?.c===c])])])
  if(still||now===drawn)return
  drawn=now;box.hidden=!me.any
  if(box.hidden){box.innerHTML='';return}
  box.classList.toggle('wait200',!!trial)
  box.innerHTML=(trial?'<div class="own200 trial200" data-own="-1"><header><span>'+trial.name+'</span><button type="button" data-do="keep" title="Оставить это сечение в столбике">Оставить</button><button type="button" data-do="leave" title="Закрыть и вернуть прежний вид" aria-label="Закрыть и вернуть прежний вид">×</button></header>'+row(trial.cuts[0],true)+'</div>':'')+
   (owners.length?'<h4><span>'+(picking?'Щёлкните цилиндр или плоскую грань':'Видимость всех сечений')+'</span>'+eye(on,'все сечения')+'</h4>'+owners.map((o,k)=>'<div class="own200'+(o.on&&on?'':' off200')+(o.parts?'':' whole200')+'" data-own="'+k+'"><header><span title="'+esc(o.name||'')+'">'+esc(o.name||'')+'</span>'+eye(o.on,'сечения: '+esc(o.name||''))+'<button type="button" data-do="add" title="Ещё одно сечение, поперёк первого" aria-label="Ещё одно сечение">+</button></header>'+(o.omit?.length?'<button type="button" data-do="resetOmit" title="Вернуть все детали в сечение">Не рассекать · '+o.omit.length+'  ×</button>':'')+o.cuts.map(c=>row(c,false,!!o.parts)).join('')+
    (o.on&&o.cuts.filter(c=>c.on).length>1?'<p role="group" aria-label="Что убрать"><button type="button" data-do="notch" aria-pressed="'+o.notch+'" title="Убрать только угол между плоскостями">Вырез</button><button type="button" data-do="rest" aria-pressed="'+!o.notch+'" title="Оставить только этот угол">Остаток</button></p>':'')+'</div>').join(''):'')
 }
 const find=e=>{
  const el=e.target.closest('[data-own]'),k=el&&+el.dataset.own,o=el&&(k<0?trial:owners[k]),line=e.target.closest('.cut200')
  return {o,c:o&&line?o.cuts[[...el.querySelectorAll('.cut200')].indexOf(line)]:null}
 }
 box.addEventListener('input',e=>{
  const {o,c}=find(e)
  if(!c)return
  cancel();c.value=+e.target.value
  // A slider lights its section again. The row under the hand is drawn anew only when it is let go.
  if(o!==trial&&!(c.on&&o.on&&on))c.on=o.on=on=still=true
  update()
 })
 // The wheel over a slider moves the plane, not the size of the model (the user's request of 2026-12-30); with Shift finely.
 box.addEventListener('wheel',e=>{
  const s=e.target.closest('.cut200')?.querySelector('input')
  if(!s||e.target.closest('.cut200 button'))return
  e.preventDefault();e.stopPropagation()
  const was=+s.value;s.value=was+((e.deltaY||e.deltaX)<0?1:-1)*(e.shiftKey?.5:3)
  if(+s.value===was)return
  s.dispatchEvent(new Event('input',{bubbles:true}));clearTimeout(rest);rest=setTimeout(()=>{if(still){still=false;paint()}},400)
 },{passive:false})
 box.addEventListener('change',()=>{if(still){still=false;paint()}})
 box.addEventListener('click',e=>{
  const axis=e.target.closest('[data-axis]'),what=axis?'axis':e.target.closest('[data-do]')?.dataset.do,{o,c}=find(e)
  if(!what)return
  if(what==='face'){
   const was=picking?.c===c
   cancel()
   if(!was){picking={o,c};view.pickMode(true);update()}
   return
  }
  cancel()
  if(what==='eye'){if(c)c.on=!c.on;else if(o)o.on=!o.on;else on=!on}
  else if(what==='axis'&&c.way&&+axis.dataset.axis!==c.axis)turn(o,c,+axis.dataset.axis)
  else if(what==='axis'){if(c.normal){for(const k of ['normal','kind','way','at'])delete c[k];c.value=0}c.axis=+axis.dataset.axis;if(o.at)c.value=value(o,c.axis,o.at[c.axis])}
  else if(what==='resetOmit')o.omit=[]
  else if(what==='flip')c.flip*=-1
  else if(what==='wave')c.wave=((c.wave||0)+1)%3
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
 const at=new Map(solidKeys200(groups).map((k,i)=>[k,i]))
 return {on:got.on,list:got.list.map(o=>({...o,omit:o.omit?.map(k=>at.get(k)).filter(i=>i!=null),parts:o.parts&&o.parts.map(k=>at.get(k)).filter(i=>i!=null)}))}
}
/** true: something has changed and is to be saved. */
function solidCutsKeep200(state,groups,row){
 const project=snapshot.project
 const all=look.solidCuts200??={},mine=all[project]??={},was=JSON.stringify(mine[row.uid])
 if(state){
  const keys=solidKeys200(groups)
  mine[row.uid]={on:state.on,list:state.list.map(o=>({...o,omit:o.omit?.map(i=>keys[i]),parts:o.parts&&o.parts.map(i=>keys[i])}))}
 }else delete mine[row.uid]
 const now=JSON.stringify(mine[row.uid])
 if(!Object.keys(mine).length)delete all[project]
 return now!==was
}
