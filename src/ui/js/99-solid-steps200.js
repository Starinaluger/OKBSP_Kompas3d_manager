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
// All visible occurrences of one position in the displayed assembly, including
// the children of a subassembly. Different names with a duplicate number stay separate.
function solidPositionParts2(items,selected,keyOf,invisible){
 const keys=new Set(),out=new Set()
 for(const item of items){
  if(!item.parts.some(i=>selected.has(i)&&!invisible(i)))continue
  const key=keyOf(item)
  if(key)keys.add(key)
 }
 if(keys.size)for(const item of items)if(keys.has(keyOf(item))){
  for(const i of item.parts)if(!invisible(i))out.add(i)
 }
 return out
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
  if(own.length>room)own.sort((a,b)=>Number(!!b.active)-Number(!!a.active))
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
function guideTrack2(items,fields,home){
 let inherited=home,tail=null
 return items.map(t=>{
  const f=fields(t)
  if(f.tail)tail=f.tail
  if(f.camera)inherited=f.camera
  return f.camera||tail||inherited
 })
}
// A range follows its first step when reordered. A later explicit cut always wins.
function guideCuts2(items,fields){
 const ranges=items.map(()=>null)
 let next=items.length
 for(let i=items.length-1;i>=0;i--){
  const cut=fields(items[i]).cut
  if(!cut)continue
  const count=Number.isSafeInteger(cut.steps)&&cut.steps>0?cut.steps:1
  const end=Math.min(next,i+count)
  ranges.fill({cut,start:i,end,max:next-i},i,end)
  next=i
 }
 return ranges
}
// Keep the original key for the completed group. Its old callouts can refer to any of the copies.
function guideCopies2(t,uid,split,batches=[]){
 if(!split||t.parts.length<2)return [t]
 const singles=t.parts.map((p,i)=>({...t,parts:[p],copy:i+1,total:t.parts.length,
  copyKey:i===t.parts.length-1?uid:'copy:'+uid+':'+i}))
 const grouped=new Map()
 for(const batch of batches||[]){
  if(!Array.isArray(batch)||batch.length<2||batch.length>=singles.length||
   new Set(batch).size!==batch.length||batch.some(i=>!Number.isInteger(i)||!singles[i-1]||grouped.has(i)))continue
  const ids=batch.slice().sort((a,b)=>a-b)
  const item={...singles[ids[0]-1],batch:ids,copyKey:'batch:'+uid+':'+ids.join('-'),parts:ids.map(i=>t.parts[i-1])}
  for(const id of ids)grouped.set(id,item)
 }
 return [...new Set(singles.map(t=>grouped.get(t.copy)||t))]
}
// Only replace selected steps, including non-neighbours. Other operations keep their order.
function guideRegroup2(items,base,uid,selected,separate){
 const picked=items.filter(t=>selected.has(t))
 if(!picked.length||picked.some(t=>t.id!==base.id))return null
 const ordinals=t=>t.batch||[t.copy]
 const ids=picked.flatMap(ordinals)
 const full=ids.length===base.parts.length
 const batches=items.filter(t=>t.id===base.id&&t.batch&&!selected.has(t)).map(t=>t.batch)
 if(!separate&&!full)batches.push(ids)
 const split=separate||!full
 const choices=guideCopies2(base,uid,split,batches)
 const insert=split?choices.filter(t=>ids.includes(t.copy)):[base]
 if(!insert.length||insert.flatMap(t=>t.parts).length!==ids.length)return null
 const where=items.indexOf(picked[0]),next=items.filter(t=>!selected.has(t))
 next.splice(where,0,...insert)
 return {next,where,insert,batches,split}
}
// Only copy shared instructions. Pins and hand-drawn paths depend on a specific occurrence.
function guideSplitPrefs2(book,uid,copies){
 const source=book[uid]||{}
 for(const {copyKey} of copies){
  if(!copyKey||copyKey===uid||book[copyKey])continue
  const entry=book[copyKey]={}
  for(const k of ['tool','supply','note','seconds','camera','cut']){
   if(source[k]!=null)entry[k]=JSON.parse(JSON.stringify(source[k]))
  }
 }
}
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
 const label=t=>t.op?'':String(data[t.id]?.pos130||'').trim()
 const samePosition=t=>label(t)+'|'+solidName200(data[t.id]).toLowerCase()
 let activeParts=new Set()
 function positionOutline(over){
  activeParts.clear()
  if(!show[key()]||!view.row()?.a||!view.groups()?.length)return over
  const selected=view.chosen(),parts=new Set(over||[])
  for(const i of selected)parts.add(i)
  if(!parts.size)return over
  const entries=solidItems200(view.groups(),view.row())
  activeParts=solidPositionParts2(entries,parts,t=>label(t)&&samePosition(t),view.invisible)
  // An unnumbered component retains its own hover outline. Selected components
  // are already outlined by the renderer, so only add the other occurrences.
  const extra=new Set(over||[])
  for(const i of activeParts)extra.add(i)
  for(const i of view.view.picks())extra.delete(i)
  return extra.size?[...extra]:null
 }
 view.view.positionOutline(positionOutline)
 /** The numbers with the places they show, on a sheet of this size. One number for the equal parts of a position. */
 function callouts(w,h,options){
  const by=new Map(),whole=slider.hidden,seen=whole?view.view.anchors():null
  const picked=activeParts
  for(const t of solidItems200(view.groups(),view.row())){
   const text=label(t),parts=t.parts.filter(i=>!view.invisible(i));if(!text||!parts.length)continue
   const active=parts.some(i=>picked.has(i))
   const big=parts.map(i=>({i,...whole?seen[i]?{...view.view.spot(seen[i].at,w,h),size:seen[i].size}:{...view.view.middle(i,w,h),size:0,deep:true}:view.view.place(i,w,h)})).sort((a,b)=>b.size-a.size)[0]
   // Not seen while the whole model is cut: most likely cut away.
   if(big.deep&&seen.cut)continue
   if(!(big.x>=0&&big.y>=0&&big.x<=w&&big.y<=h))continue
   // Two different parts with one number are both shown: it is a mistake worth seeing.
   const one=samePosition(t),old=by.get(one)
   if(!old||(active!==old.active?active:old.size<big.size))by.set(one,{id:t.id,text,x:big.x,y:big.y,size:big.size,deep:!!big.deep,active})
  }
  // Not enough room: the hidden ones are left out first.
  const all=[...by.values()].sort((a,b)=>a.deep-b.deep);return {all,list:calloutPlace200(all,w,h,options)}
 }
 /** How much of the picture an open panel at the right covers. */
 const shut=()=>{const p=[...host.querySelectorAll('.side200 [role=tabpanel]')].find(p=>!p.hidden&&p.offsetWidth);return p?Math.min(p.offsetWidth+8,stage.clientWidth/2):0}
 function paint(){
  const shown=show[key()],live=shown&&view.groups()?.length>1&&!!view.row()?.a&&!!stage.offsetParent;signs.hidden=!(view.groups()?.length>1&&view.row()?.a);signs.setAttribute('aria-pressed',String(shown))
  sheet.toggleAttribute('hidden',!live)
  if(!live){sheet.markup2=null;if(sheet.firstChild)sheet.replaceChildren();return}
  const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return
  const top=(host.querySelector('.left200')?.offsetHeight||0)+24,{all,list}=callouts(w,h,{edge:26,right:26+shut(),top:Math.min(top,h/3),bottom:46})
  sheet.setAttribute('viewBox','0 0 '+w+' '+h)
  const style=c=>c.deep?' class="deep200"':''
  const html=list.map(c=>'<path data-leader="'+c.id+'"'+style(c)+' d="M'+(c.tx+(c.side?-12:12)).toFixed(1)+' '+c.ty.toFixed(1)+'L'+c.x.toFixed(1)+' '+c.y.toFixed(1)+'"/><circle data-leader="'+c.id+'"'+style(c)+' cx="'+c.x.toFixed(1)+'" cy="'+c.y.toFixed(1)+'" r="2.2"/>').join('')
   +list.map(c=>'<g'+style(c)+' data-sign="'+c.id+'" transform="translate('+c.tx.toFixed(1)+' '+c.ty.toFixed(1)+')"><title>'+esc(plainName200(data[c.id]))+(c.deep?' · закрыта другими деталями':'')+' · Выделить позицию</title><rect x="-'+Math.max(13,c.text.length*4+4)+'" y="-10" width="'+Math.max(26,c.text.length*8+8)+'" height="20" rx="4"/><text y="4.5">'+esc(c.text)+'</text></g>').join('')
  // Keep the SVG nodes under the pointer stable while only the highlight changes.
  if(html!==sheet.markup2){sheet.innerHTML=html;sheet.markup2=html}
  const count=list.length
  list.forEach((c,i)=>{
   for(const j of [2*i,2*i+1,2*count+i])sheet.children[j].classList.toggle('selectedSign2',c.active)
  })
  signs.title=(all.length?'Позиции «'+solidName200(view.row())+'» из структуры КОМПАСа. Наведите на номер или деталь, чтобы обвести позицию. Щелчок закрепит выбор. Двойной открывает карточку. Пунктир: деталь закрыта другими':'У деталей этой сборки нет номеров позиций в КОМПАСе')+(all.length>list.length?'. Не поместилось: '+(all.length-list.length):'')
 }
 signs.onclick=()=>{const k=key();show[k]=!show[k];try{localStorage[names[k]]=show[k]?'1':'0'}catch{};view.view.positionOutline(positionOutline);paint()}
 // The double click is told by its count: the press on a number must not turn the model.
 const signOf=e=>{
  const target=e.target.closest('[data-sign],[data-leader]')?.dataset
  return data[target?.sign??target?.leader]
 }
 for(const kind of ['pointerdown','pointerup','dblclick'])sheet.addEventListener(kind,e=>{if(signOf(e))e.stopPropagation()})
 function hoverSign(e){
  const r=signOf(e);if(!r)return
  e.stopPropagation()
  const i=view.groups()?.findIndex(([,path],i)=>path.includes(r.id)&&!view.invisible(i))??-1
  view.view.outline(i<0?null:[i])
 }
 sheet.addEventListener('pointerover',hoverSign)
 sheet.addEventListener('pointermove',hoverSign)
 sheet.addEventListener('pointerleave',()=>view.view.outline(null))
 sheet.addEventListener('click',e=>{
  const r=signOf(e);if(!r)return
  e.stopPropagation()
  if(e.detail>1)card105(r)
  else view.pick(r.id)
 })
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
 // A manual operation owns no mesh. It stays between its neighbours when saved.
 let model=null
 const prefs=()=>look.solidGuide2?.[snapshot.project]?.[view.row().uid]||{}
 const keyOf=t=>t.op||t.copyKey||data[t.id].uid
 const fields=t=>prefs()[keyOf(t)]||{}
 const home={op:'@view'}
 const track=()=>guideTrack2(items,fields,fields(home).camera)
 const cuts=()=>guideCuts2(items,fields)
 const routeOf=t=>fields(t).route?.map(p=>p.map(x=>x/model.mmPerUnit))
 const seconds=t=>fields(t).seconds||(t.op?3:2)
 const film=guideFilm2(host,view.view,i=>{pause();go(i+1)},move)
 let routeReach=0,filmHome=null
 function measureRoutes(){
  routeReach=0
  for(const t of items)for(const p of routeOf(t)||[])routeReach=Math.max(routeReach,30000+Math.max(...p.map(Math.abs)))
 }
 function filmDraw(){
  if(!on)return
  const frames=track(),planes=cuts()
  film.show(items.map((t,i)=>({key:keyOf(t),title:name(t),seconds:seconds(t),route:fields(t).route,
   camera:frames[i]||filmHome,ownView:!!(fields(t).camera||fields(t).tail),cut:renderCut(planes[i]),pins:pinsOf(t).filter(pinOK).map(faceOf),
   parts:t.parts.map(i=>[i,[0,0,0]])})),n-1)
 }
 const name=t=>t.op?(fields(t).title||fields(t).pins?.[0]?.text||'Новая операция'):plainName200(data[t.id])+(t.copy?' · '+(t.batch?'№ '+t.batch.join(', '):t.copy)+' из '+t.total:'')
 const suggest=t=>t.op||data[t.id].a?null:solidTool200(solidName200(data[t.id]),clashSet200())
 const controls=document.createElement('section')
 controls.className='guide2'
 controls.innerHTML='<nav><button data-addop>+ Операция</button><button data-qr title="QR для ссылки на HTML">QR</button><button data-export>Сохранить HTML…</button></nav>'+
 '<nav class="stepView2"><button type="button" data-save-view>Запомнить вид шага</button><button type="button" data-recall-view title="Вернуться к сохранённому виду шага">Вернуть</button><button type="button" data-clear-view title="Убрать вид этого шага" aria-label="Убрать вид этого шага">×</button></nav>'+
 '<nav class="cameraScope2"><button type="button" data-tail title="Применять этот ракурс до конца, кроме шагов со своим видом">До конца</button><button type="button" data-common title="Исходный ракурс для шагов без заданного вида">Общий вид</button></nav>'+
 '<label class="guideSeconds2">Длительность шага <input type="number" min="1" max="60" step="0.5" aria-label="Длительность шага, с"> с</label>'+
 '<section class="guideCut2"></section>'+
 '<label hidden class="guideSeconds2 cutSpan2" title="Правка сечения действует на весь указанный диапазон. Следующее собственное сечение ограничивает диапазон.">Шагов <input type="number" min="1" step="1" aria-label="Число шагов с сечением"><span></span></label>'+
 '<section hidden class="cutTargets2"><button type="button" data-pick-cut>Выбрать деталь</button><button type="button" data-all-cut>Вся сборка</button><div></div></section>'+
 '<section class="guideMarks2"><button data-addpin aria-pressed="false" title="На текущем шаге">↗ Выноска</button> <button data-pin-step title="Вставить указание перед следующей деталью">+ Шаг с выноской</button><small role="status"></small><section></section></section>'+
 '<details><summary>Инструмент и материалы</summary><input data-k="title" aria-label="Название операции" placeholder="Название операции" maxlength="140">'+
 '<input data-k="tool" aria-label="Инструмент" placeholder="Инструмент, бита" maxlength="240"><button data-suggest></button>'+
 '<input data-k="supply" aria-label="Расходники" placeholder="Клей, смазка, расходники" maxlength="240">'+
 '<textarea data-k="note" aria-label="Указания сборщику" placeholder="Указания сборщику" maxlength="2000" rows="2"></textarea><button data-delop>Удалить операцию</button></details>'+
 '<small>В HTML войдёт 3D всей сборки, включая скрытые детали. Проверьте порядок и инструмент.</small><small data-status></small>'
 const split=document.createElement('button')
 split.type='button';split.dataset.split='';split.hidden=true
 panel.append(split,controls)
 const field=k=>controls.querySelector('[data-k="'+k+'"]'),details=controls.querySelector('details'),hint=controls.querySelector('[data-suggest]'),saveGuide=controls.querySelector('[data-export]'),status=controls.querySelector('[data-status]')
 // Camera coordinates are relative to the original mesh, not the current exploded-view scale.
 const saveView=controls.querySelector('[data-save-view]'),recallView=controls.querySelector('[data-recall-view]'),clearView=controls.querySelector('[data-clear-view]')
 let freeView=null,beforeStep=null
 function readView(){
  const {pose,eye}=view.view.camera(),scale=view.view.stage.now?.scale||1
  return {pose:[...pose],eye:eye.map(x=>x/scale)}
 }
 function restoreView(t,smooth=true){
  const camera=t&&track()[items.indexOf(t)]
  // Remember the free camera for leaving the editor.
  if(!camera&&!freeView){
   if(!view.view.stepMoving)beforeStep=readView()
   return
  }
  const to=camera||freeView,scale=view.view.stage.now?.scale||1
  // A quick jump during the return must not replace the common view with a halfway frame.
  freeView=camera?freeView||(view.view.stepMoving&&beforeStep)||readView():null
  if(!camera)beforeStep=to
  view.view.camera({pose:[...to.pose],eye:to.eye.map(x=>x*scale)},smooth)
 }
 const tail=controls.querySelector('[data-tail]'),common=controls.querySelector('[data-common]')
 function setScope(target,key){
  pause()
  const remove=!!fields(target)[key]
  if(!remove)freeView??=beforeStep
  remember(target,key,remove?null:readView())
  restoreView(items[n-1]);draw()
  status.textContent=remove?'Настройка ракурса снята':'Ракурс сохранён. Свои виды шагов сохранены.'
 }
 tail.onclick=()=>setScope(items[n-1],'tail')
 common.onclick=()=>setScope(home,'camera')
 let groupDialog=null
 function chooseBatch(base,t,uid){
  const dialog=groupDialog=document.createElement('dialog')
  dialog.className='stepBatch2'
  dialog.setAttribute('aria-label','Объединение экземпляров')
  dialog.innerHTML='<header><strong>Объединить в один шаг</strong><button type="button" data-cancel aria-label="Закрыть">×</button></header>'+
   '<p></p><button type="button" data-all></button><section></section><small></small>'+
   '<footer><button type="button" data-separate>Разделить группу</button><button type="button" class="primary" data-join></button></footer>'
  const find=s=>dialog.querySelector(s),all=find('[data-all]'),join=find('[data-join]'),apart=find('[data-separate]')
  find('p').textContent=(label(t)?'Поз. '+label(t)+' · ':'')+plainName200(data[t.id])
  const choices=[],picked=new Set([t])
  const preview=parts=>{
   if(groupDialog===dialog&&dialog.open)view.view.previewOccurrences(parts)
  }
  // Use the side opposite this viewport, or the panel edge in full-screen mode.
  function positionPicker(){
   const r=stage.getBoundingClientRect()
   dialog.classList.toggle('atLeft2',r.left>innerWidth-r.right+1)
  }
  function closePicker(){
   if(groupDialog===dialog){
    view.view.previewOccurrences(null)
    groupDialog=null
   }
   window.removeEventListener('resize',positionPicker)
   dialog.remove()
  }
  function update(){
   const count=[...picked].reduce((a,x)=>a+x.parts.length,0)
   all.textContent=picked.size===choices.length?'Снять остальные':'Выбрать все'
   join.disabled=picked.size<2
   join.textContent='Объединить · '+count+' из '+base.parts.length
   find(':scope > small').textContent=(picked.size<2?'Отметьте ещё один или несколько шагов.':'Группа заменит шаг '+(items.findIndex(x=>picked.has(x))+1)+'. Настройки отдельных шагов сохранятся.')
   for(const [x,input] of choices)input.checked=picked.has(x)
  }
  items.forEach((x,i)=>{
   if(x.id!==t.id)return
   const row=document.createElement('label'),input=document.createElement('input')
   input.type='checkbox';input.disabled=x===t;input.value=x.copy
   const title=document.createElement('span')
   title.textContent=(x.batch?'№ '+x.batch.join(', '):'№ '+x.copy)+(x===t?' · текущий':'')
   const step=document.createElement('small');step.textContent='Шаг '+(i+1)
   row.append(input,title,step);find('section').append(row);choices.push([x,input])
   row.onpointerenter=()=>preview(x.parts)
   row.onpointerleave=()=>preview(null)
   input.onfocus=()=>{if(input.matches(':focus-visible'))preview(x.parts)}
   input.onblur=()=>preview(null)
   input.onchange=()=>{if(input.checked)picked.add(x);else picked.delete(x);update()}
  })
  all.onclick=()=>{
   if(picked.size===choices.length){picked.clear();picked.add(t)}
   else for(const [x] of choices)picked.add(x)
   update()
  }
  function apply(separate){
   const plan=guideRegroup2(items,base,uid,separate?new Set([t]):picked,separate)
   if(!plan)return
   const {next,where,insert,batches,split:divided}=plan
   remember(base,'batches',batches)
   if(!separate&&divided&&!prefs()[keyOf(insert[0])]){
    // Keep the individual records intact. New groups start from the active step.
    const info=fields(t),shared={}
    for(const k of ['tool','supply','note','seconds','camera','tail','cut'])if(info[k]!=null)shared[k]=info[k]
    shared.pins=[...picked].flatMap(x=>fields(x).pins||[])
    prefs()[keyOf(insert[0])]=JSON.parse(JSON.stringify(shared))
   }
   items=next
   remember(base,'split',divided)
   view.view.previewOccurrences(null);dialog.close();keep();measureRoutes();go(where+1)
  }
  find('[data-cancel]').onclick=()=>dialog.close()
  apart.hidden=!t.batch;apart.onclick=()=>apply(true);join.onclick=()=>apply(false)
  dialog.onclose=closePicker
  dialog.onkeydown=e=>e.stopPropagation()
  positionPicker();window.addEventListener('resize',positionPicker)
  update();document.body.append(dialog);dialog.showModal()
 }
 split.onclick=()=>{
  const t=items[n-1]
  if(!t||t.op||data[t.id].a)return
  pause();play.textContent='Показать'
  const base=solidItems200(view.groups(),view.row()).find(x=>x.id===t.id)
  if(!base||base.parts.length<2)return
  const uid=data[t.id].uid
  if(t.copy)return chooseBatch(base,t,uid)
  const copies=guideCopies2(base,uid,true)
  items.splice(n-1,1,...copies)
  remember(base,'split',true);guideSplitPrefs2(prefs(),uid,copies)
  keep();measureRoutes();go(n)
  status.textContent='Каждый экземпляр можно переставить отдельно.'
 }
 function viewControls(t){
  split.hidden=!!t.op||data[t.id].a||(!t.copy&&t.parts.length<2)
  const screws=!t.op&&/винт/iu.test(solidName200(data[t.id]))
  split.textContent=t.copy?(t.batch?'Изменить группу · '+t.parts.length+' шт.':'Объединить с другими…'):(screws?'Разделить винты':'Разделить по одному')+' · '+t.parts.length+' шт.'
  split.title=t.copy?'Выберите экземпляры одной позиции для общего шага':'Каждый экземпляр получит отдельный шаг с тем же номером позиции'
  tail.textContent=fields(t).tail?'× До конца':'До конца'
  common.textContent=fields(home).camera?'× Общий вид':'Общий вид'
  tail.setAttribute('aria-pressed',!!fields(t).tail)
  common.setAttribute('aria-pressed',!!fields(home).camera)
  const saved=!!fields(t).camera
  recallView.hidden=!track()[n-1];clearView.hidden=!saved
  saveView.textContent=saved?'Обновить вид шага':'Запомнить вид шага'
  saveView.title='Сохранить ракурс, масштаб и положение для шага '+n+' и HTML'
 }
 saveView.onclick=()=>{
  const t=items[n-1];pause()
  if(view.view.stepMoving)view.view.camera(view.view.camera())
  freeView??=beforeStep
  remember(t,'camera',readView());draw()
  status.textContent='Вид сохранён · шаг '+n
 }
 recallView.onclick=()=>{pause();play.textContent='Показать';restoreView(items[n-1])}
 clearView.onclick=()=>{
  pause();remember(items[n-1],'camera',null);restoreView(items[n-1]);draw()
  status.textContent='Вид шага убран'
 }
 const duration=controls.querySelector('.guideSeconds2 input')
 duration.onchange=()=>{
  const t=items[n-1]
  duration.value=Math.max(1,Math.min(60,duration.valueAsNumber||seconds(t)))
  remember(t,'seconds',+duration.value);filmDraw()
 }
 guideQr2(controls.querySelector('[data-qr]'),()=>{pause();play.textContent='Показать';return view.row()})
 const routePanel=guideRouteEditor2(stage,controls,view.view,{
  get:fields,unit:()=>model.mmPerUnit,
  save(t,points){remember(t,'route',points);measureRoutes();filmDraw()},
  preview(point){
   pause();flight++;play.textContent='Показать'
   const w=new Array(view.groups().length).fill([0,0,0])
   for(const i of items[n-1].parts)w[i]=point
   view.view.weights(w,routeReach)
  },
  finish(){if(on){pause();flight++;play.textContent='Показать';weights(0)}},
  replay(){pause();go(n)}
 })
 // A callout belongs to the current operation, its tip may be on any installed part.
 const pinLayer=document.createElementNS(sheet.namespaceURI,'svg')
 pinLayer.setAttribute('class','guidePins2');stage.append(pinLayer)
 guideDrag2(pinLayer,paintPins,savePrefs,()=>{pause();play.textContent='Показать'})
 const pickBar=document.createElement('button')
 pickBar.type='button';pickBar.hidden=true;pickBar.className='pinCancel2'
 pickBar.onclick=cancelPin;host.append(pickBar)
 const pinsUI=controls.querySelector('.guideMarks2'),addPin=controls.querySelector('[data-addpin]')
 const pinList=pinsUI.querySelector('section'),pinTip=pinsUI.querySelector('small')
 const pinsOf=t=>t&&fields(t).pins||[]
 const leaf=i=>data[view.groups()?.[i]?.[1].slice(-1)[0]]?.uid
 // Each CAD face owns consecutive vertices and indices. Resolve old anchors from the triangle as well.
 let faceEnds=null
 function faceOf(pin){
  if(!model||!pin.tri)return null
  if(!faceEnds){
   const v=new Uint32Array(model.faces.length+1),k=new Uint32Array(v.length)
   model.faces.forEach((f,i)=>{v[i+1]=v[i]+f[1];k[i+1]=k[i]+f[2]})
   faceEnds={v,k}
  }
  const {v,k}=faceEnds,x=pin.tri[0]/3
  let a=0,b=v.length-1
  while(b-a>1){const m=(a+b)>>1;if(v[m]<=x)a=m;else b=m}
  if(![0,4,8].every(i=>pin.tri[i]>=3*v[a]&&pin.tri[i]<3*v[b]))return null
  return {group:pin.group,face:a,start:k[a],count:k[b]-k[a]}
 }
 const pinOK=p=>leaf(p.group)===p.uid&&view.view.pinValid(p)&&!!faceOf(p)
 const stepPin=pinsUI.querySelector('[data-pin-step]')
 const spanLabel=controls.querySelector('.cutSpan2'),spanBox=spanLabel.querySelector('input')
 const targetsUI=controls.querySelector('.cutTargets2'),pickCut=targetsUI.querySelector('[data-pick-cut]'),allCut=targetsUI.querySelector('[data-all-cut]')
 const targetOK=x=>!!x.uid&&leaf(x.group)===x.uid
 function renderCut(range){
  const c=range?.cut
  if(!c)return
  const {axis,offset,flip}=c
  return {axis,offset,flip,groups:c.targets?.filter(targetOK).map(x=>x.group),omit:c.omit?.filter(targetOK).map(x=>x.group)}
 }
 function setOmissions(omit){
  const range=cuts()[n-1]
  if(!range||range.cut.targets)return
  const cut={...range.cut,omit:omit.length?omit:undefined}
  showCut(updateCut(cut)?.cut)
 }
 function exceptAction(group){
  const range=on&&cuts()[n-1]
  if(!range||range.cut.targets||!leaf(group))return null
  pause();play.textContent='Показать'
  const omit=range.cut.omit||[]
  return solidOmitCommand2(group,new Set(omit.filter(targetOK).map(x=>x.group)),ids=>{
   if(!on||cuts()[n-1]?.cut!==range.cut)return
   setOmissions([...omit.filter(x=>!targetOK(x)&&!ids.includes(x.group)),...ids.map(group=>({group,uid:leaf(group)}))])
  })
 }
 function setTargets(targets){
  const range=cuts()[n-1]
  if(!range)return
  const cut={...range.cut,omit:undefined,targets:targets.length?targets:undefined}
  if(targets.length===1&&!range.cut.targets){
   const {c,r}=view.view.stage.box(targets[0].group)
   if(Math.abs(c[cut.axis]-cut.offset)>r)cut.offset=Math.max(-30000,Math.min(30000,Math.round(c[cut.axis])))
  }
  showCut(updateCut(cut)?.cut)
 }
 allCut.onclick=()=>setTargets([])
 pickCut.onclick=()=>{
  if(placing!=null){cancelPin();return}
  const range=cuts()[n-1]
  if(!range)return
  pause();play.textContent='Показать';placing='cut'
  host.classList.add('placingGuide2');pickBar.hidden=false
  pickBar.textContent='Щёлкните по детали для сечения · Отмена (Esc)'
  window.addEventListener('keydown',escapePin,true)
  // Temporarily show whole parts so the removed half can be picked too.
  view.view.guideStep({marks:[],plane:null})
  view.view.pinMode(hit=>{
   if(!hit||!leaf(hit.group))return
   const targets=range.cut.targets||[]
   cancelPin()
   if(!targets.some(x=>x.group===hit.group&&targetOK(x)))setTargets([...targets,{group:hit.group,uid:leaf(hit.group)}])
  })
 }
 function showTargets(cut){
  const targets=cut.targets||[]
  allCut.setAttribute('aria-pressed',!targets.length&&!cut.omit?.length)
  pickCut.textContent=targets.length?'+ Деталь':'Выбрать деталь'
  const box=targetsUI.querySelector('div')
  box.replaceChildren()
  for(const x of cut.omit||targets){
   const b=document.createElement('button'),part=targetOK(x)&&data[view.groups()[x.group][1].at(-1)]
   b.type='button';b.title=(part?plainName200(part)+' · ':'')+(cut.omit?'Снова рассекать':'Убрать из списка')
   const caption=document.createElement('span')
   caption.textContent=part?(cut.omit?'Не рассекать · ':'')+plainName200(part):'Выберите деталь заново'
   b.append(caption,' ×')
   b.onmouseenter=()=>{if(part)view.view.previewOccurrences([x.group])}
   b.onmouseleave=()=>view.view.previewOccurrences(null)
   b.onclick=()=>{view.view.previewOccurrences(null);if(cut.omit)setOmissions(cut.omit.filter(y=>y!==x));else setTargets(targets.filter(y=>y!==x))}
   box.append(b)
  }
 }
 function applyGuide(t,range){
  const marks=pinsOf(t).filter(pinOK).map(faceOf)
  const cut=renderCut(range)
  view.view.guideStep(t?{marks,plane:guidePlane2(cut),groups:cut?.groups,omit:cut?.omit}:null)
  spanLabel.hidden=targetsUI.hidden=!range
  if(!range)return
  showTargets(range.cut)
  const {start,end,max}=range
  spanBox.max=max;spanBox.value=end-start
  spanBox.title='С шага '+(start+1)+' включительно. Максимум '+max
  spanLabel.querySelector('span').textContent=(end===start+1?'Шаг '+end:'Шаги '+(start+1)+'–'+end)
 }
 function updateCut(cut){
  const t=items[n-1]
  if(!t||!on)return
  pause();play.textContent='Показать'
  const owner=cuts()[n-1]?.start??(n-1)
  remember(items[owner],'cut',cut)
  const range=cuts()[n-1]
  if(!cut&&range)showCut(range.cut)
  applyGuide(t,range);warnCut(t,range);filmDraw()
  return range
 }
 const showCut=guideCutControl2(controls.querySelector('.guideCut2'),updateCut)
 spanBox.onchange=()=>{
  const range=cuts()[n-1]
  if(!range)return
  const steps=Math.min(range.max,Math.max(1,Math.trunc(spanBox.valueAsNumber)||range.end-range.start))
  showCut(updateCut({...range.cut,steps})?.cut)
 }
 function warnCut(t,range){
  const cut=renderCut(range),plane=guidePlane2(cut)
  pinTip.textContent=pinsOf(t).some(p=>!pinOK(p)||!items.slice(0,n).some(s=>s.parts.includes(p.group)))?'Проверьте точку и порядок установки деталей.':
   (range?.cut.targets||range?.cut.omit)?.some(x=>!targetOK(x))?'Состав изменился. Выберите детали сечения заново.':
   plane&&pinsOf(t).some(p=>guideSlices2(cut,p.group)&&cutGone200([plane],...p.at))?'Сечение скрывает точку выноски. Измените глубину или сторону.':''
 }
 let placing=null
 function paintPins(){
  const pins=on?pinsOf(items[n-1]):[]
  if(!pins.length){if(pinLayer.firstChild)pinLayer.replaceChildren();return}
  const w=stage.clientWidth,h=stage.clientHeight
  const b=stage.getBoundingClientRect(),p=panel.getBoundingClientRect()
  const right=p.left>b.left+w*.44?Math.max(12,b.right-p.left+12):12
  const hidden=new Set(view.hidden())
  guidePins2(pinLayer,pins,p=>!hidden.has(p.group)&&pinOK(p)&&view.view.pinSpot(p,w,h),w,h,Math.min(h*.27,100),44,right)
 }
 function cancelPin(){
  if(placing==null)return
  if(placing==='cut'&&items[n-1])applyGuide(items[n-1],cuts()[n-1])
  placing=null;stepPin.setAttribute('aria-pressed','false');view.view.pinMode(null);addPin.setAttribute('aria-pressed','false')
  host.classList.remove('placingGuide2');pickBar.hidden=true
  pinTip.textContent='';window.removeEventListener('keydown',escapePin,true)
 }
 function escapePin(e){
  if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();cancelPin()}
 }
 function placePin(index,separate=false){
  if(placing!=null){cancelPin();return}
  const item=items[n-1]
  if(!items.slice(0,n).some(x=>x.parts.length)){pinTip.textContent='Сначала добавьте деталь, на которой будет выноска.';return}
  pause();play.textContent='Показать';placing=index
  if(separate)stepPin.setAttribute('aria-pressed','true');else addPin.setAttribute('aria-pressed','true')
  host.classList.add('placingGuide2');pickBar.hidden=false
  pickBar.textContent='Выберите точку на поверхности · Отмена (Esc)'
  window.addEventListener('keydown',escapePin,true)
  view.view.pinMode(hit=>{
   if(!hit?.at){pickBar.textContent='Укажите видимую грань · Отмена (Esc)';return}
   const target=separate?{op:'op:'+Date.now(),parts:[]}:item
   const info=fields(target),pins=[...pinsOf(target)]
   const text=pins[index]?.text||info.title?.trim()||info.supply?.trim()||'Нанести клей'
   const pin={sign:pins[index]?.sign,color:pins[index]?.color,label:pins[index]?.label,group:hit.group,uid:leaf(hit.group),text:text.slice(0,80),tri:hit.tri,at:hit.at,pose:Array.from(view.view.camera().pose)}
   if(index<0)pins.push(pin);else pins[index]=pin
   cancelPin();remember(target,'pins',pins)
   if(separate){
    // A pin inside the range inherits the cut. At its end copy just one frame.
    const range=cuts()[n-1]
    if(range?.end===n)remember(target,'cut',{...range.cut,steps:1})
    items.splice(n,0,target);keep();go(n+1)
   }else listPins(item)
   const input=pinList.children[index<0?pins.length-1:index].querySelector('input')
   input.focus();input.select()
  })
 }
 function listPins(item){
  cancelPin();pinList.replaceChildren();pinTip.textContent=''
  const range=item&&cuts()[n-1]
  applyGuide(item,range)
  if(!item)return
  showCut(range?.cut);warnCut(item,range)
  pinsOf(item).forEach((pin,i)=>{
   const row=document.createElement('div')
   row.innerHTML='<input maxlength="80" aria-label="Текст выноски" placeholder="Текст выноски"><input type="color" title="Цвет выноски" aria-label="Цвет выноски"><select title="Готовые действия" aria-label="Готовые действия"><option value=""></option><option>Нанести клей</option><option>Снять фаску</option><option>Обезжирить</option></select><button title="Указать точку заново">⌖</button><button title="Удалить выноску">×</button>'
   const input=row.querySelector('input'),select=row.querySelector('select'),[move,remove]=row.querySelectorAll('button')
   const color=row.querySelector('input[type=color]')
   const sign=document.createElement('select')
   sign.className='guideSign2';sign.setAttribute('aria-label','Знак соединения')
   for(const [key,title] of Object.entries(guideSigns2))sign.add(new Option(title,key))
   sign.value=pin.sign||'plain'
   sign.onchange=()=>{pin.sign=sign.value;savePrefs();paintPins()}
   row.append(sign)
   color.value=guideColor2(pin)
   color.oninput=()=>{pin.color=color.value;paintPins()}
   color.onchange=()=>{color.oninput();savePrefs()}
   input.value=pin.text
   if(!pinOK(pin)||!items.slice(0,n).some(s=>s.parts.includes(pin.group))){
    move.textContent='!';pinTip.textContent='Проверьте точку и порядок установки деталей.'
   }
   input.oninput=()=>{
    pin.text=input.value;savePrefs();paintPins()
    if(item.op&&!i&&!fields(item).title){
     out.textContent='Шаг '+n+' из '+items.length+' · '+name(item)
     list.querySelector('[data-i="'+(n-1)+'"] span').textContent='Шаг '+n+' · '+name(item)
    }
   }
   select.onchange=()=>{if(select.value){input.value=select.value;input.oninput();select.selectedIndex=0}}
   move.onclick=()=>placePin(i)
   remove.onclick=()=>{remember(item,'pins',pinsOf(item).filter((_,j)=>j!==i));draw()
    if(item.op&&!fields(item).title&&!pinsOf(item).length){details.open=true;field('title').focus()}
   }
   pinList.append(row)
  })
  paintPins()
 }
 addPin.onclick=()=>placePin(-1)
 stepPin.onclick=()=>placePin(-1,true)
 view.view.framed(paintPins)
 function showFields(t){
  if(!t)split.hidden=true
  controls.hidden=!t;listPins(t);routePanel(t);if(!t)return
  duration.value=seconds(t)
  viewControls(t)
  for(const input of controls.querySelectorAll('[data-k]'))input.value=fields(t)[input.dataset.k]||''
  field('title').hidden=controls.querySelector('[data-delop]').hidden=!t.op
  const tool=suggest(t)
  hint.hidden=!tool?.title;hint.textContent=tool?.title?'Подставить · '+tool.title:''
  hint.title=tool?.note||'Подсказка по обозначению крепежа. Сверьте шлиц.'
  if(tool?.note)hint.textContent+=' · '+tool.note
  const info=fields(t)
  details.querySelector('summary').textContent=[info.tool,info.supply].filter(Boolean).join(' · ')||tool?.title&&'Подсказка · '+tool.title||'Инструмент и материалы'
 }
 function remember(t,k,v){
  const book=((look.solidGuide2??={})[snapshot.project]??={})[view.row().uid]??={}
  ;(book[keyOf(t)]??={})[k]=v
  savePrefs()
  if(['pins','title'].includes(k))filmDraw()
 }
 controls.addEventListener('input',e=>{
  if(!e.target.dataset.k)return
  const t=items[n-1];remember(t,e.target.dataset.k,e.target.value)
  if(t.op&&e.target===field('title'))list.querySelector('[data-i="'+(n-1)+'"] span').textContent='Шаг '+n+' · '+name(t)
 })
 controls.addEventListener('focusin',()=>{if(timer){pause();play.textContent='Показать'}})
 controls.addEventListener('change',e=>{
  if(!e.target.dataset.k||!on||!items[n-1])return
  const t=items[n-1],info=fields(t)
  details.querySelector('summary').textContent=[info.tool,info.supply].filter(Boolean).join(' · ')||'Инструмент и материалы'
  if(t.op)out.textContent='Шаг '+n+' из '+items.length+' · '+name(t)
 })
 controls.querySelector('[data-addop]').onclick=()=>{
  pause()
  const t={op:'op:'+Date.now(),parts:[]}
  items.splice(n,0,t);remember(t,'title','');keep();go(n+1);details.open=true;field('title').focus()
 }
 controls.querySelector('[data-delop]').onclick=()=>{
  const t=items[n-1];if(!t?.op)return
  pause();delete prefs()[t.op];items.splice(n-1,1);keep();go(n)
 }
 hint.onclick=()=>{const t=items[n-1];remember(t,'tool',suggest(t).title);draw()}
 saveGuide.onclick=async()=>{
  pause();draw()
  saveGuide.disabled=true
  try{
   const row=view.row(),stage=view.view.stage
   if(model?.missing||model?.cacheInfo?.stale)throw Error('Обновите объём. Есть пропуски или изменения.')
   if(!stage.now?.amount)throw Error('Выберите разнесение больше нуля.')
   const installed=new Set(),frames=track(),planes=cuts()
   const steps=items.map((t,i)=>{
    const r=data[t.id],info=fields(t),tool=suggest(t),group=new Set(t.parts),cut=renderCut(planes[i])
    if(t.op&&!info.title?.trim()&&!pinsOf(t)[0]?.text.trim())throw Error('Введите название операции на шаге '+(i+1)+'.')
    for(const j of group)installed.add(j)
    if(cut?.omit){
     if(cut.omit.length!==planes[i].cut.omit.length)throw Error('Шаг '+(i+1)+' · проверьте исключения из сечения.')
     cut.omit=cut.omit.filter(j=>installed.has(j))
     if(!cut.omit.length)delete cut.omit
    }
    if(cut?.groups&&cut.groups.length!==planes[i].cut.targets.length)throw Error('Шаг '+(i+1)+' · выберите детали сечения заново.')
    if(cut?.groups){
     if(i===planes[i].end-1&&cut.groups.some(j=>!installed.has(j)))throw Error('Шаг '+(i+1)+' · выбранная деталь ещё не установлена.')
     cut.groups=cut.groups.filter(j=>installed.has(j))
    }
    const pins=pinsOf(t).map(p=>{
     if(!p.text.trim())throw Error('Заполните текст выноски на шаге '+(i+1)+'.')
     if(!installed.has(p.group)||!pinOK(p))throw Error('Шаг '+(i+1)+' · проверьте порядок деталей или укажите грань заново.')
     if(cut&&guideSlices2(cut,p.group)&&cutGone200([guidePlane2(cut)],...p.at))throw Error('Шаг '+(i+1)+' · сечение скрывает точку выноски.')
     return {sign:p.sign,label:p.label,color:guideColor2(p),face:faceOf(p).face,zoom:Math.min(18,Math.max(1.9,29000/stage.box(p.group).r)),group:p.group,at:p.at,pose:p.pose,text:p.text.trim()}
    })
    return {pins,route:routeOf(t),seconds:seconds(t),cut:cut?.groups?.length===0?undefined:cut,camera:frames[i],name:t.op?name(t):[r.mark,name(t)].filter((x,j)=>x&&(!j||x!==r.mark)).join(' '),pos:t.op?'':label(t),
     qty:t.op?'':r.a?r.qty||1:t.parts.length,tool:info.tool,supply:info.supply,note:info.note,
     hint:!info.tool?.trim()&&tool?[tool.title||'Инструмент не определён',tool.note].filter(Boolean).join(' · '):'',
     parts:t.parts.map(j=>[j,stage.travel(j,group).map(x=>x*stage.now.amount)])}
   })
   status.textContent='Готовлю инструкцию…'
   const got=await request('/assemblyGuide2',{front:view.front(),project:snapshot.project,file:row.file,uid:row.uid,saved:model.cacheInfo.saved,groups:model.groups,
    pose:Array.from((freeView||(view.view.stepMoving&&beforeStep)||view.view.camera()).pose),name:[row.mark,plainName200(row)].filter(Boolean).join(' '),steps})
   status.textContent=got.cancel?'':'Сохранено · '+got.file
  }catch(e){status.textContent=e.message}
  finally{saveGuide.disabled=false}
 }
 function first(){
  const size=t=>Math.max(...t.parts.map(i=>view.view.place(i,1,1).size)),set=clashSet200(),all=solidItems200(view.groups(),view.row()).map(t=>({...t,size:size(t),late:!!solidTool200(solidName200(data[t.id]),set)}))
  const base=all.reduce((a,b)=>b.size>(a?.size??-1)?b:a,null)
  return all.sort((a,b)=>(b===base)-(a===base)||a.late-b.late||b.size-a.size).flatMap(t=>
   guideCopies2(t,data[t.id].uid,!data[t.id].a&&(fields(t).split??!t.late),fields(t).batches))
 }
 function order(){
  const kept=look.solidSteps200?.[snapshot.project]?.[view.row().uid],all=first();if(!kept)return all
  for(const op of kept)if(typeof op==='string'&&op.startsWith('op:')&&prefs()[op])all.push({op,parts:[]})
  // What is new in the assembly comes last.
  const rank=new Map(kept.map((key,i)=>[key,i]))
  const at=t=>rank.get(keyOf(t))??(t.copy?rank.get(data[t.id].uid):null)??1e6;return all.map((t,i)=>({...t,i})).sort((a,b)=>at(a)-at(b)||a.i-b.i)
 }
 function keep(){((look.solidSteps200??={})[snapshot.project]??={})[view.row().uid]=items.map(keyOf);savePrefs()}
 function weights(k){
  const t=items[n-1],route=routeOf(t),w=new Array(view.groups().length).fill(route?[0,0,0]:0)
  const delta=route?guideRoute2(route,k):k
  for(const i of t.parts)w[i]=delta
  view.view.weights(w,routeReach)
 }
 function draw(){
  const now=items[n-1];showFields(now);filmDraw()
  const row=view.row()
  panel.querySelector('.stepOwner200').textContent='Позиции · '+[row.mark,solidName200(row)].filter(Boolean).join(' ')
  out.textContent=now?'Шаг '+n+' из '+items.length+': '+name(now)+(now.parts.length>1&&!data[now.id].a?' × '+now.parts.length:''):'В сборке нет деталей для показа'
  play.textContent=timer?'Пауза':'Показать';play.title=timer?'Остановить':'Собрать по порядку от этого шага'
  const at=list.scrollTop
  list.innerHTML=items.map((t,i)=>'<div draggable="true" data-i="'+i+'"'+(i>=n?' class="off200"':'')+'><button type="button" data-go '+(fields(t).camera?'data-framed ':'')+'aria-pressed="'+(i===n-1)+'" title="'+(fields(t).camera?'Есть свой вид. ':'')+'Показать этот шаг. Порядок меняется перетаскиванием или стрелками"><span>Шаг '+(i+1)+' · '+esc(name(t))+'</span><i>'+(t.parts.length>1&&!data[t.id].a?'× '+t.parts.length:'')+'</i>'+(label(t)?'<small>поз. '+esc(label(t))+'</small>':'')+'</button><button type="button" class="plain" data-up title="Раньше" aria-label="Раньше"'+(i?'':' disabled')+'>↑</button><button type="button" class="plain" data-down title="Позже" aria-label="Позже"'+(i<items.length-1?'':' disabled')+'>↓</button></div>').join('')
  list.scrollTop=at
 }
 function pause(){clearTimeout(timer);timer=0}
 function go(k){
  if(!items.length)return draw()
  const opening=!n,previous=items[n-1],frames=track()
  n=Math.max(1,Math.min(items.length,k))
  const t0=items[n-1],turn=++flight,from=performance.now(),ms=seconds(t0)*1000
  const span=(n>1||fields(t0).route)&&!t0.op&&!matchMedia('(prefers-reduced-motion:reduce)').matches?Math.min(ms,1330):0
  status.textContent=''
  weights(span?1:0);view.eye();draw()
  // Only opening the panel changes the spread scale. Later clicks interrupt immediately.
  if(opening)requestAnimationFrame(()=>{if(on&&flight===turn)restoreView(items[n-1],false)})
  else if(previous===t0||fields(t0).camera||fields(t0).tail||frames[items.indexOf(previous)]!==frames[n-1])restoreView(t0)
  list.querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest'})
  const step=()=>{
   if(turn!==flight||!on)return
   // It stands apart for a moment, then comes to its place.
   const t=span?Math.max(0,Math.min(1,(performance.now()-from-180)/(span-180))):1
   if(span)weights(1-t*t*(3-2*t))
   if(t<1)requestAnimationFrame(step)
   else if(timer){if(n<items.length)timer=setTimeout(()=>go(n+1),Math.max(60,ms-(performance.now()-from)));else{pause();draw()}}
  }
  if(span)requestAnimationFrame(step);else step()
 }
 function start(){status.textContent='';details.open=false;on=true;beforeStep=null;view.start();items=order();measureRoutes();filmHome={pose:[...view.view.camera().pose],eye:[0,0,1.19]};go(items.length)}
 function stop(){
  groupDialog?.close()
  if(!on)return
  if(view.view.stepMoving)freeView??=beforeStep
  if(freeView&&view.view.stage?.mesh&&model)restoreView(null,false)
  freeView=null
  film.close();routePanel(null);cancelPin();pause();flight++;on=false;n=0;view.view.guideStep(null);paintPins();view.view.weights(null);view.stop();view.eye()
 }
 function move(from,to){
  if(from<0||from>=items.length||to<0||to>=items.length||from===to)return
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
   pause()
   const sorted=first()
   items=items.map(t=>t.op?t:sorted.shift());keep();return go(items.length)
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
 return {hidden,paint,signs,exceptAction,
  pauseForView(){if(on){pause();play.textContent='Показать'}},
  /** Another picture or put together by its own button. */
  leave(){tab.close()},
  set(v){freeView=beforeStep=null;faceEnds=null;model=v;tab.close();tab.show(v?.groups?.length>1&&!!view.row()?.a);paint()}}
}
