// The exploded view of «Объём» (the user's requests of 2026-12-30): the numbers of the specification on leaders, a picture of it for an instruction and the
// assembly step by step in the user's own order. The moving apart itself is in 05-class-view.js: explode, weights, place.
// Position numbers belong to the assembly in the frame. A nested part points to its direct unit here.
function solidPos200(r,root){
 if(!r||!root)return ''
 let owner=r
 while(owner&&owner.parent!==root.id)owner=data[owner.parent]
 const pos=String(owner?.pos130||'').trim()
 return pos?'Поз. '+pos+(owner===r?'':' · '+solidName200(owner)):''
}
/** «Слои» → «Номер позиции» of the «Структура» on the screen, else of the first one. */
function solidPosOn200(){
 const seen=['main','other'].map(halfView200).filter(v=>v==='tree'||v==='tree2')
 return (seen.length?seen:['tree']).some(v=>layer200('pos',v))
}
/** What is chosen in the picture is lit in the specification of the other half. */
function solidSheet200(ids){
 if(!session150?.links||!root150()||window.apart200?.())return
 const rows=new Set(),uids=new Set()
 for(const id of ids){const hl=componentHl150(data[id]);for(const x of hl?.rows||[])rows.add(x);for(const x of hl?.uids||[])uids.add(x)}
 highlight150([...rows],[...uids],rows.size?'sheet':'')
}
/** The parts the assembly is put together of: its own rows that are on the picture, [{id, parts: the numbers of the components}]. */
function solidItems200(groups,root){
 const items=new Map()
 groups.forEach(([,path],i)=>{
  const id=path.find(id=>data[id]?.parent===root.id);if(id==null)return
  if(!items.has(id))items.set(id,{id,parts:[]});items.get(id).parts.push(i)
 })
 return [...items.values()]
}
/** Where the numbers stand: a column at the left and one at the right, by height, without a crossing in a column. points: [{x, y}] on a sheet w × h;
 * the same with tx, ty and side added, the ones without a place are left out. */
function calloutPlace200(points,w,h,{edge=34,right=edge,top=16,bottom=16,gap=22}={}){
 const room=Math.max(1,Math.floor((h-top-bottom)/gap)+1),sides=[[],[]]
 for(const p of points)sides[p.x<w/2?0:1].push(p)
 // Too many at one side: the ones nearest to the middle go over.
 for(const k of [0,1]){
  const own=sides[k].sort((a,b)=>Math.abs(b.x-w/2)-Math.abs(a.x-w/2)),far=sides[1-k]
  while(own.length>room&&far.length<room)far.push(own.pop())
  own.length=Math.min(own.length,room)
 }
 return sides.flatMap((list,side)=>{
  list.sort((a,b)=>a.y-b.y)
  let last=top-gap
  const out=list.map(p=>({...p,side,tx:side?w-right:edge,ty:last=Math.max(last+gap,Math.min(p.y,h-bottom))}))
  for(let i=out.length-1,most=h-bottom;i>=0;i--,most-=gap)out[i].ty=Math.min(out[i].ty,most)
  return out
 })
}
/** view: {groups(), row(), view: the picture, hidden(): the numbers put out, start(): moves apart, stop(): puts together, eye(): what is hidden has changed, amount(),
 * pick(id)} of the preview. */
function solidSteps200(host,slider,tabs,view){
 const stage=host.querySelector('.stage200'),sheet=document.createElementNS('http://www.w3.org/2000/svg','svg')
 sheet.setAttribute('class','callouts200');stage.append(sheet)
 const signs=document.createElement('button'),save=document.createElement('button')
 for(const [b,text,tip] of [[signs,'Позиции',''],[save,'Картинка…','Сохранить взрыв-схему в PNG на белом фоне']]){b.type='button';b.textContent=text;b.title=tip}
 slider.append(save);signs.hidden=true
 // Two answers of their own: apart the numbers are wanted from the start, on the assembled model only when asked for.
 const show={apart:true,whole:false},key=()=>slider.hidden?'whole':'apart',names={apart:'okbspSolidSigns',whole:'okbspSolidSignsWhole'}
 try{show.apart=localStorage[names.apart]!=='0';show.whole=localStorage[names.whole]==='1'}catch{}
 let items=[],n=0,flight=0,timer=0,on=false
 const label=t=>String(data[t.id]?.pos130||'').trim()
 /** The numbers with the places they show, on a sheet of this size. One number for the equal parts of a position. */
 function callouts(w,h,options){
  const gone=new Set(view.hidden()),late=new Set(hidden()),by=new Map(),whole=slider.hidden,seen=whole?view.view.anchors():null
  for(const t of solidItems200(view.groups(),view.row())){
   const text=label(t),parts=t.parts.filter(i=>!gone.has(i)&&!late.has(i));if(!text||!parts.length)continue
   const big=parts.map(i=>({i,...whole?seen[i]?{...view.view.spot(seen[i].at,w,h),size:seen[i].size}:{...view.view.middle(i,w,h),size:0,deep:true}:view.view.place(i,w,h)})).sort((a,b)=>b.size-a.size)[0]
   // Not seen while the whole model is cut: most likely cut away.
   if(big.deep&&seen.cut)continue
   if(!(big.x>=0&&big.y>=0&&big.x<=w&&big.y<=h))continue
   // Two different parts with one number are both shown: it is a mistake worth seeing.
   const one=text+'|'+solidName200(data[t.id]).toLowerCase()
   if(!by.has(one)||by.get(one).size<big.size)by.set(one,{id:t.id,text,x:big.x,y:big.y,size:big.size,deep:!!big.deep})
  }
  // Not enough room: the hidden ones are left out first.
  const all=[...by.values()].sort((a,b)=>a.deep-b.deep);return {all,list:calloutPlace200(all,w,h,options)}
 }
 /** How much of the picture an open panel at the right covers. */
 const shut=()=>{const p=[...host.querySelectorAll('.side200 [role=tabpanel]')].find(p=>!p.hidden&&p.offsetWidth);return p?Math.min(p.offsetWidth+8,stage.clientWidth/2):0}
 function paint(){
  const shown=show[key()],live=shown&&view.groups()?.length>1&&!!view.row()?.a&&!!stage.offsetParent;signs.hidden=!(view.groups()?.length>1&&view.row()?.a);signs.setAttribute('aria-pressed',String(shown))
  sheet.toggleAttribute('hidden',!live)
  if(!live){if(sheet.firstChild)sheet.replaceChildren();return}
  const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return
  const top=(host.querySelector('.left200')?.offsetHeight||0)+24,{all,list}=callouts(w,h,{edge:26,right:26+shut(),top:Math.min(top,h/3),bottom:46})
  sheet.setAttribute('viewBox','0 0 '+w+' '+h)
  sheet.innerHTML=list.map(c=>'<path'+(c.deep?' class="deep200"':'')+' d="M'+(c.tx+(c.side?-12:12)).toFixed(1)+' '+c.ty.toFixed(1)+'L'+c.x.toFixed(1)+' '+c.y.toFixed(1)+'"/><circle cx="'+c.x.toFixed(1)+'" cy="'+c.y.toFixed(1)+'" r="2.2"/>').join('')
   +list.map(c=>'<g'+(c.deep?' class="deep200"':'')+' data-sign="'+c.id+'" transform="translate('+c.tx.toFixed(1)+' '+c.ty.toFixed(1)+')"><title>'+esc(plainName200(data[c.id]))+(c.deep?' · закрыта другими деталями':'')+'</title><rect x="-13" y="-10" width="26" height="20" rx="4"/><text y="4.5">'+esc(c.text)+'</text></g>').join('')
  signs.title=(all.length?'Позиции «'+solidName200(view.row())+'» из структуры КОМПАСа. Щелчок по номеру выделяет деталь, двойной открывает карточку. Пунктир: деталь закрыта другими':'У деталей этой сборки нет номеров позиций в КОМПАСе')+(all.length>list.length?'. Не поместилось: '+(all.length-list.length):'')
 }
 signs.onclick=()=>{const k=key();show[k]=!show[k];try{localStorage[names[k]]=show[k]?'1':'0'}catch{};paint()}
 // The double click is told by its count: the press on a number must not turn the model.
 const signOf=e=>data[e.target.closest('[data-sign]')?.dataset.sign]
 for(const kind of ['pointerdown','dblclick'])sheet.addEventListener(kind,e=>{if(signOf(e))e.stopPropagation()})
 sheet.addEventListener('click',e=>{const r=signOf(e);if(!r)return;e.stopPropagation();if(e.detail>1)card105(r);else view.pick(r.id)})
 /** The picture as it is on the screen, on white, with the numbers. */
 function picture(){
  const W=2400,ratio=W/stage.clientWidth,H=Math.round(stage.clientHeight*ratio),c=document.createElement('canvas'),g=c.getContext('2d')
  c.width=W;c.height=H;g.fillStyle='#fff';g.fillRect(0,0,W,H);g.drawImage(view.view.picture(W,H,ratio),0,0)
  if(show[key()]){
   const k=ratio,list=callouts(W,H,{edge:26*k,top:20*k,bottom:20*k,gap:22*k}).list
   g.lineWidth=1.1*k;g.strokeStyle=g.fillStyle='#222';g.font='600 '+Math.round(14*k)+'px "Segoe UI",sans-serif';g.textAlign='center';g.textBaseline='middle'
   for(const s of list){
    const x=s.tx+(s.side?-14:14)*k,far=s.tx+(s.side?13:-13)*k,y=s.ty+9*k
    // As on a drawing: a dot, the leader and a shelf under the number.
    g.beginPath();g.moveTo(s.x,s.y);g.lineTo(x,y);g.lineTo(far,y);g.stroke();g.beginPath();g.arc(s.x,s.y,2.4*k,0,7);g.fill();g.fillText(s.text,s.tx,s.ty)
   }
  }
  return c
 }
 save.onclick=async()=>{
  const row=view.row(),name=[row.mark,solidName200(row),n?'шаг '+n:'взрыв-схема'].filter(Boolean).join(' ').replace(/[\\/:*?"<>|@]+/g,' ').replace(/\s+/g,' ').trim();save.disabled=true
  try{
   const got=await request('/pictureSave200',{name:name.slice(0,120),image:picture().toDataURL('image/png').split(',')[1]})
   if(!got.cancel)noteStatus('Картинка сохранена · '+got.file)
  }catch(e){noteStatus('Картинка не сохранена: '+e.message)}
  finally{save.disabled=false}
 }

 // Step by step. n: how many of the items are in place, the last of them comes in; 0: the tab is closed. The order is kept in look.solidSteps200 = {project: {the assembly: [uid, …]}}.
 const panel=document.createElement('section');panel.className='clash200 steps200'
 panel.innerHTML='<small class="stepOwner200"></small><output></output><nav><button type="button" data-step="-1" title="Предыдущий шаг" aria-label="Предыдущий шаг">‹</button><button type="button" data-play></button><button type="button" data-step="1" title="Следующий шаг" aria-label="Следующий шаг">›</button><button type="button" data-first title="Крупные детали сначала, крепёж в конце">Порядок заново</button></nav><div></div>'
 const tab=tabs.add('Шаги сборки','Показать порядок установки компонентов. Номера шагов не меняют позиции в СП.',panel,open=>open?start():stop())
 const out=panel.querySelector('output'),list=panel.querySelector('div'),play=panel.querySelector('[data-play]')
 const hidden=()=>on?items.slice(n).flatMap(t=>t.parts):[]
 function first(){
  const size=t=>Math.max(...t.parts.map(i=>view.view.place(i,1,1).size)),set=clashSet200(),all=solidItems200(view.groups(),view.row()).map(t=>({...t,size:size(t),late:!!solidTool200(solidName200(data[t.id]),set)}))
  const base=all.reduce((a,b)=>b.size>(a?.size??-1)?b:a,null)
  return all.sort((a,b)=>(b===base)-(a===base)||a.late-b.late||b.size-a.size)
 }
 function order(){
  const kept=look.solidSteps200?.[snapshot.project]?.[view.row().uid],all=first();if(!kept)return all
  // What is new in the assembly comes last.
  const at=t=>{const k=kept.indexOf(data[t.id].uid);return k<0?1e6:k};return all.map((t,i)=>({...t,i})).sort((a,b)=>at(a)-at(b)||a.i-b.i)
 }
 function keep(){((look.solidSteps200??={})[snapshot.project]??={})[view.row().uid]=items.map(t=>data[t.id].uid);savePrefs()}
 function weights(k){
  const w=new Array(view.groups().length).fill(0);for(const i of items[n-1]?.parts||[])w[i]=k
  view.view.weights(w)
 }
 function draw(){
  const name=t=>plainName200(data[t.id]),now=items[n-1]
  const row=view.row()
  panel.querySelector('.stepOwner200').textContent='Позиции · '+[row.mark,solidName200(row)].filter(Boolean).join(' ')
  out.textContent=now?'Шаг '+n+' из '+items.length+': '+name(now)+(now.parts.length>1&&!data[now.id].a?' × '+now.parts.length:''):'В сборке нет деталей для показа'
  play.textContent=timer?'Пауза':'Показать';play.title=timer?'Остановить':'Собрать по порядку от этого шага'
  const at=list.scrollTop
  list.innerHTML=items.map((t,i)=>'<div draggable="true" data-i="'+i+'"'+(i>=n?' class="off200"':'')+'><button type="button" data-go aria-pressed="'+(i===n-1)+'" title="Показать этот шаг. Порядок меняется перетаскиванием или стрелками"><span>Шаг '+(i+1)+' · '+esc(name(t))+'</span><i>'+(t.parts.length>1&&!data[t.id].a?'× '+t.parts.length:'')+'</i>'+(label(t)?'<small>поз. '+esc(label(t))+'</small>':'')+'</button><button type="button" class="plain" data-up title="Раньше" aria-label="Раньше"'+(i?'':' disabled')+'>↑</button><button type="button" class="plain" data-down title="Позже" aria-label="Позже"'+(i<items.length-1?'':' disabled')+'>↓</button></div>').join('')
  list.scrollTop=at
 }
 function pause(){clearTimeout(timer);timer=0}
 function go(k){
  if(!items.length)return draw()
  n=Math.max(1,Math.min(items.length,k));const turn=++flight,from=performance.now(),span=n>1&&!matchMedia('(prefers-reduced-motion:reduce)').matches?900:0
  weights(span?1:0);view.eye();draw();list.querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest'})
  const step=()=>{
   if(turn!==flight||!on)return
   // It stands apart for a moment, then comes to its place.
   const t=span?Math.max(0,Math.min(1,(performance.now()-from-250)/(span-250))):1
   weights((1-t)**3)
   if(t<1)requestAnimationFrame(step)
   else if(timer){if(n<items.length)timer=setTimeout(()=>go(n+1),450);else{pause();draw()}}
  }
  if(span)requestAnimationFrame(step)
 }
 function start(){on=true;view.start();items=order();go(items.length)}
 function stop(){
  if(!on)return
  pause();flight++;on=false;n=0;view.view.weights(null);view.stop();view.eye()
 }
 function move(from,to){
  if(to<0||to>=items.length||from===to)return
  pause();const own=items[from];items.splice(from,1);items.splice(to,0,own);keep();go(to+1)
 }
 panel.addEventListener('click',e=>{
  e.stopPropagation()
  const i=+(e.target.closest('[data-i]')?.dataset.i??-1),step=+e.target.closest('[data-step]')?.dataset.step
  if(e.target.closest('[data-up]'))return move(i,i-1)
  if(e.target.closest('[data-down]'))return move(i,i+1)
  if(e.target.closest('[data-go]')){pause();return go(i+1)}
  if(step){pause();return go(n+step)}
  if(e.target.closest('[data-first]')){
   const all=look.solidSteps200?.[snapshot.project];if(all){delete all[view.row().uid];if(!Object.keys(all).length)delete look.solidSteps200[snapshot.project];savePrefs()}
   pause();items=first();return go(items.length)
  }
  if(e.target.closest('[data-play]')){
   if(timer){pause();return draw()}
   timer=1;go(n>=items.length?1:n+1)
  }
 })
 let drag=-1
 const over=e=>e.target.closest('[data-i]'),clear=()=>{for(const x of list.querySelectorAll('.before200,.after200'))x.classList.remove('before200','after200')}
 list.addEventListener('dragstart',e=>{e.stopPropagation();drag=+(over(e)?.dataset.i??-1);e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain','')})
 list.addEventListener('dragover',e=>{
  const x=over(e);clear();if(drag<0||!x)return
  e.preventDefault();e.stopPropagation();const r=x.getBoundingClientRect();x.classList.add(e.clientY>r.top+r.height/2?'after200':'before200')
 })
 list.addEventListener('drop',e=>{
  const x=over(e);if(drag<0||!x)return
  e.preventDefault();e.stopPropagation();const to=+x.dataset.i+(x.classList.contains('after200')?1:0),from=drag;drag=-1;clear();move(from,to>from?to-1:to)
 })
 list.addEventListener('dragend',()=>{drag=-1;clear()})
 view.view.framed(paint)
 return {hidden,paint,signs,
  /** Another picture or put together by its own button. */
  leave(){tab.close()},
  set(v){tab.close();tab.show(v?.groups?.length>1&&!!view.row()?.a);paint()}}
}
