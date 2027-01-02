// «Объём» over the picture of a part in «Просмотр»: the part as a solid that the mouse turns (19-solid.py, drawn by 05-class-view.js).
function solidPart200(r){return !!r?.file&&data[r.id]===r&&/[.]m3d$/i.test(snapshot.files[r.file]||'')}
function solidAssembly200(r){return !!r?.a&&data[r.id]===r&&/[.]a3d$/i.test(snapshot.files[r.file]||'')}
// With «СБ» pressed the assembly stays in the frame and the chosen row is lit in it; without it every row shows itself.
function solidRoot200(s,row){
 if(!s.volume200||!row||s.field200||document.body.dataset.view190)return null
 const g=s.force200?.graph
 if(g&&s.force200.uid===row.uid&&graphVolume200()===s&&solidAssembly200(data[g.frame]))return data[g.frame]
 if(!s.sb)return solidAssembly200(row)?row:null
 let near=null
 for(let p=row;p;p=data[p.parent])if(solidAssembly200(p)){
  if(p.uid===s.volumeRoot)return p
  near??=p
 }
 s.volumeRoot=near?.uid??null
 return near
}
let solidOn200=true
try{solidOn200=localStorage.okbspSolid!=='0'}catch{}
function solidState200(bar,preview){
 const b=bar.querySelector('[data-look200=solid]')
 if(!b)return
 const shown=!!preview?.host.classList.contains('on200')
 const busy=!!preview?.host.querySelector('[data-solid]')?.disabled
 b.setAttribute('aria-pressed',String(b.dataset.pinned==='1'||shown))
 b.setAttribute('aria-busy',String(busy))
 if(shown||busy)for(const el of bar.querySelectorAll('[data-look200=pdf],[data-look200=cdw]'))el.setAttribute('aria-pressed','false')
}
function solidSwitch200(s){
 const b=s.box?.querySelector('[data-look200=solid]')
 if(!b)return
 const r=s.solidRow
 b.dataset.pinned=s.volume200?'1':'0'
 b.disabled=!s.volume200&&(!!s.field200||!!document.body.dataset.view190||!(solidPart200(r)||solidAssembly200(r)))
 b.title=(s.volume200?'Вернуть чертежи':b.disabled?'Выберите деталь или сборку в структуре':'Показывать модели вместо чертежей')+'\nПри открытии сборки рядом с деревом или графом включается СБ. Отожмите СБ для просмотра по одной детали.\nОбъём + СБ — вся сборка, выбранная строка подсвечена'
 solidState200(s.box,s.model?s.dock?.solid200:null)
}
// «Сечение» and «Изолировать» in the menu of «Структура» (the user's request of 2026-12-30): at once when «Объём» shows these rows, otherwise it is
// opened with «СБ» and does it when the picture is here.
let solidWant200=null
function solidDo200(what,rows){
 const ids=rows.map(r=>r.id),row=rows[0]
 for(const s of Object.values(strips200)){
  const own=s.box&&!s.box.hidden&&s.volume200&&s.dock?.solid200
  if(own&&own.has(ids))return own.act(what,ids)
 }
 // The assembly «Объём» had in the frame when it holds all of them, else the nearest one that does; an assembly alone is held by the one above it.
 const up=r=>{const list=[];for(let p=data[r.parent];p;p=data[p.parent])if(solidAssembly200(p))list.push(p);return list}
 const all=up(row).filter(p=>rows.every(r=>up(r).includes(p))),had=Object.values(strips200).map(s=>s.volumeRoot)
 const root=all.find(p=>had.includes(p.uid))||all[0]||(solidAssembly200(row)?row:null)
 if(!root)return noteStatus('Нет файла сборки, в которой это видно')
 const halves=['main','other']
 let which=halves.find(w=>halfView200(w)==='sb')||halves.find(w=>stripOf200(halfView200(w)))
 if(!which){which=halves.find(w=>!/^tree/.test(halfView200(w)))||'other';chooseView190(which,'strip');which=halves.find(w=>stripOf200(halfView200(w)))}
 if(!which)return noteStatus('Откройте «Просмотр» рядом со «Структурой»')
 const n=()=>stripNo200(halfView200(which))||1
 solidWant200={what,ids,project:snapshot.project,till:performance.now()+600000}
 inStrip200(n(),()=>{strip190.volume200=true})
 if(halfView200(which)!=='sb')sbFilter200(which)
 inStrip200(n(),()=>{
  const s=strip190
  s.volume200=true;s.volumeRoot=root.uid;s.force200=null;s.model200=null;s.instant200=true
  try{stripView200(row)}finally{s.instant200=false}
 })
}
// The plane can remove the entire part. Resolve its row from assembly paths, never from visible triangles.
function solidRowExcept2(r){
 if(!r||r.a||data[r.id]!==r)return null
 for(const strip of Object.values(strips200)){
  const own=strip.box&&!strip.box.hidden&&strip.volume200&&strip.dock?.solid200
  if(!own||own.project!==snapshot.project||own.host.hidden||!own.has([r.id]))continue
  const groups=own.groups,pending=own.pendingParts()
  const ids=groups.flatMap(([,path],i)=>path.at(-1)===r.id&&!pending.has(i)?[i]:[])
  const action=ids.length&&own.exceptAction(ids[0])
  if(!action)continue
  const valid=()=>own.groups===groups&&data[r.id]===r&&own.project===snapshot.project&&own.has([r.id])
  if(ids.length===1)return [action[0],()=>{if(valid())action[1]()}]
  const title=ids.every(i=>action.omitted.has(i))?'Снова рассекать':'Не рассекать'
  return [title+'… · '+ids.length,()=>{if(valid())solidRowOmitPick2(own,r,ids,action,valid)}]
 }
 return null
}
function solidRowOmitPick2(own,r,ids,action,valid){
 const dialog=document.createElement('dialog'),rect=own.host.getBoundingClientRect()
 dialog.className='stepBatch2'
 dialog.classList.toggle('atLeft2',rect.left>innerWidth-rect.right+1)
 dialog.setAttribute('aria-label','Не рассекать')
 dialog.innerHTML='<header><strong>Не рассекать</strong><button aria-label="Закрыть">×</button></header><p></p><small>Отметьте экземпляры, которые должны остаться целыми. Наведите на строку для подсветки.</small><section></section><footer><button data-all></button><button data-join>Применить</button></footer>'
 dialog.querySelector('p').textContent=solidName200(r)
 const list=dialog.querySelector('section'),all=dialog.querySelector('[data-all]')
 const boxes=ids.map((id,k)=>{
  const row=document.createElement('label'),box=document.createElement('input')
  box.type='checkbox';box.checked=action.omitted.has(id)
  row.append(box,'Экземпляр '+(k+1));list.append(row)
  row.onmouseenter=box.onfocus=()=>{if(valid())own.previewOccurrences([id])}
  row.onmouseleave=box.onblur=()=>own.previewOccurrences(null)
  return box
 })
 const refresh=()=>{all.textContent=boxes.every(b=>b.checked)?'Снять все':'Выбрать все'}
 list.onchange=refresh;refresh()
 all.onclick=()=>{const tick=boxes.some(b=>!b.checked);boxes.forEach(b=>b.checked=tick);refresh()}
 dialog.querySelector('header button').onclick=()=>dialog.close()
 dialog.querySelector('[data-join]').onclick=()=>{
  if(valid())action.applySelection(ids.map((id,k)=>[id,boxes[k].checked]))
  dialog.close()
 }
 dialog.onkeydown=e=>e.stopPropagation()
 dialog.onclose=()=>{own.previewOccurrences(null);dialog.remove()}
 document.body.append(dialog);dialog.showModal()
}
/** The items for the chosen rows of «Структура». */
function solidMenu200(rows){
 const list=rows.filter(r=>r&&data[r.id]===r&&(r.a||r.file)),many=list.length>1?' · '+list.length:''
 if(!list.length)return []
 return [['Сечение в «Объёме»'+many,()=>solidDo200('cut',list)],['Изолировать в «Объёме»'+many,()=>solidDo200('only',list)]]
}
// Keep the СБ filter on when returning to a drawing or the assembly's line view.
function solidClick200(s){
 solidSwitch200(s)
 const b=s.box.querySelector('[data-look200=solid]'),r=s.sb&&s.volume200?s.dock.solid200?.row||s.solidRow:s.solidRow
 if(b.disabled)return
 s.volume200=b.getAttribute('aria-pressed')!=='true'
 // Opening an assembly beside the linked tree or graph pins it. Pressing СБ again still releases it.
 if(s.volume200&&!s.sb&&solidAssembly200(r)&&look.dock36&&!apart200()&&!document.body.dataset.view190){
  const which=['main','other'].find(w=>stripOf200(halfView200(w))===s.n)
  if(which&&['tree','graph'].includes(halfView200(which==='main'?'other':'main')))return sbFilter200(which,r)
 }
 s.volumeRoot=s.volume200&&s.sb&&solidAssembly200(r)?r.uid:null
 if(!r)return solidSwitch200(s)
 s.force200={uid:r.uid,model:s.volume200||!hasSheet200(r)}
 s.instant200=true
 try{
  if(!s.volume200&&s.root)stripBuild190(s.root)
  stripView200(r)
  if(!s.model){stripRow190(r);syncFinds200()}
 }finally{s.instant200=false}
}
const solidJobs200=new Map()
window.solidProgress200=(key,label,step)=>solidJobs200.get(key)?.(label,step)
// The wheel with what is being read: the stage, which part of how many, which face of how many.
function solidLoad200(host){
 const box=document.createElement('div');box.className='load200';box.hidden=true
 box.innerHTML='<i aria-hidden="true"></i><b></b><span></span><progress max="1"></progress><small></small>'
 host.append(box)
 const [,stage,line,bar,time]=box.children
 let shown=-1
 return {
  start(text){shown=-1;box.hidden=false;host.classList.add('loading200');stage.textContent=text;line.textContent='';time.textContent='';bar.removeAttribute('value')},
  step(text,step){
   stage.textContent=step?.stage||text
   const {part,face}=step||{}
   line.textContent=[part&&part[1]>1?'деталь '+part[0]+' из '+part[1]:'',face?.[1]?'грань '+face[0].toLocaleString('ru')+' из '+face[1].toLocaleString('ru'):''].filter(Boolean).join(' · ')
   const own=face?.[1]?face[0]/face[1]:0,all=part?(part[0]-1+own)/part[1]:face?own:null
   // Never backwards; without numbers the bar only runs.
   if(all==null)bar.removeAttribute('value');else bar.value=shown=Math.max(shown,all)
  },
  tick(s){time.textContent=s>1?s+' с':''},
  stop(){box.hidden=true;host.classList.remove('loading200')}}
}
function solidHost200(dock,picture){
 if(dock.solid200)return dock.solid200
 const host=document.createElement('div');host.className='solid200';host.hidden=true
 host.innerHTML='<div hidden></div><p><span role="status"></span><button type="button" data-again hidden title="Прочитать деталь заново из файла, если она изменилась">Обновить</button><button type="button" data-solid aria-pressed="false">Объём</button></p>'
 const retry=document.createElement('button')
 retry.type='button';retry.hidden=true;retry.textContent='Обновить проект'
 retry.title='Перечитать текущий проект и повторить показ сборки'
 host.querySelector('p').append(retry)
 retry.onclick=async e=>{
  e.stopPropagation()
  const strip=Object.values(strips200).find(x=>x.dock===dock&&!x.box?.hidden)
  const uid=s.row?.uid,project=s.project
  if(!strip||!uid||project!==snapshot.project||$('update').disabled)return
  retry.disabled=true
  say.textContent='Обновляю проект…'
  try{
   await $('update').onclick()
   if(project!==snapshot.project||strip.box?.hidden)return
   const r=data.find(x=>x.uid===uid)
   if(!r)return
   inStrip200(strip.n,()=>{
    strip.volume200=true;strip.volumeRoot=strip.sb?uid:null;strip.model200=null;s.id=null;s.again=true
    stripView200(r)
   })
  }finally{retry.disabled=false}
 }
 const load=solidLoad200(host)
 const info=document.createElement('aside');info.className='solidInfo200'
 picture.after(host)
 const view=classView200(host.firstChild,()=>{},true),chip=host.querySelector('[data-solid]'),say=host.querySelector('[role=status]'),again=host.querySelector('[data-again]')
 // The view selector belongs to the 3D pane, including single parts without an assembly timeline.
 const cameraDock=document.createElement('span'),wheel=document.createElement('button')
 cameraDock.className='cameraDock200'
 const home=host.querySelector('[data-home]')
 home.before(cameraDock);cameraDock.append(wheel,home)
 wheel.type='button';wheel.dataset.wheel2=''
 const basis={
  get:()=>look.solidFront2?.[poseKey()]||null,
  canWrite:()=>solidPart200(s.row)&&!+s.row.emb&&!s.row.plib47,
  write(){
   if(!basis.canWrite())return
   if(watchOn200||busyClock122)return noteStatus('Дождитесь завершения операции')
   if(diffs().length||drawingDrafts.has(snapshot.project))return modal('Есть правки','Сначала запишите или отмените правки таблицы и чертежей.')
   if(!s.cache?.modified||s.stale)return modal('Обновите объём','Перед записью нажмите «Обновить» в окне объёма.')
   const r=s.row,pose=[...view.camera().pose],front=basis.get(),file=snapshot.files[r.file]
   const params={project:snapshot.project,stamp:snapshot.stamp,uid:r.uid,file:r.file,modified:s.cache.modified,pose}
   modal('Записать вид в КОМПАС', '<p><b>'+esc(file.split(/[\\/]/).pop())+'</b></p>'+
    '<p>Деталь будет открываться в текущем ракурсе целиком. Масштаб и сечения не переносятся.</p>'+
    '<label class="line"><input type="checkbox" id="frontWrite2"> Также изменить главный вид · '+(front?'взять «Спереди» из штурвала':'считать текущий вид передним')+'</label>'+
    '<p class="muted">При смене главного вида проверьте связанные чертежи. Закройте деталь в КОМПАСе. Перед записью создаётся резервная копия. Отмена через «Историю».</p>',()=>{
     if($('frontWrite2').checked)params.front=front||pose
     task('Записываю вид детали · '+solidName200(r),async()=>{
      const result=await request('/saveView2',params)
      if(s.row===r&&params.project===snapshot.project){
       if(params.front&&!front)basis.set(pose)
       s.cache.modified=result.modified;describe()
      }
      noteStatus('Вид записан и проверен · '+solidName200(r)+' · Отмена через «Историю»')
     })
    },'Записать в M3D')
  },
  set(p){
   const key=poseKey()
   if(!key)return noteStatus('У модели нет ключа для сохранения ракурса')
   if(p)(look.solidFront2??={})[key]=p
   else delete look.solidFront2[key]
   view.front(p);savePrefs()
   noteStatus(p?'Главный вид сохранён · '+solidName200(s.row):'Направления модели восстановлены')
  }
 }
 const closeWheel=guideWheel2(wheel,()=>view.camera().pose,pose=>{
  steps.pauseForView()
  view.camera({pose,eye:[...view.camera().eye]},true)
 },basis)
 wheel.title='Штурвал · 6 основных видов и 4 изометрии'
 wheel.querySelector('svg').innerHTML='<g stroke="currentColor" stroke-width="1.6" fill="none" stroke-linejoin="round" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="m12 6 4 6-4 6-4-6zM12 1v3m11 8h-3M12 23v-3M1 12h3"/><path d="m12 6 4 6H8Z" fill="currentColor"/></g>'
 const left=host.querySelector('.left200'),tools=left.firstChild,side=host.querySelector('.side200'),tabs=solidTabs200(side);left.append(info)
 // Both panels float over the full canvas. Stagger controls on narrow previews.
 new ResizeObserver(()=>host.classList.toggle('roomy200',host.clientWidth>=720)).observe(host)
 const hid=document.createElement('section'),hidTab=tabs.add('Скрыто','Что скрыто глазом и меню и что погашено чипсами и фильтрами «Структуры»',hid)
 hid.className='hide200';hid.innerHTML='<p class="muted">Ничего не скрыто. Скрыть деталь: правая кнопка по ней или глаз в «Структуре»</p>';hid.addEventListener('click',e=>e.stopPropagation())
 const clash=clashPanel200(host,tabs,{mesh:view.mesh,marks:view.marks,row:()=>s.row,focus:places=>{aim(places);eye()},hidden:()=>eyed,red:view.red,inspect:f=>{if(f)assemble();view.inspect(f)}})
 const screws=solidScrews200(tabs,{mesh:view.mesh,row:()=>s.row,focus:places=>{aim(places);eye()},hidden:()=>eyed,inspect:f=>{if(f)assemble();view.inspect(f)}})
 const gaps=solidGaps200(tabs,{mesh:view.mesh,row:()=>s.row,focus:places=>{aim(places);eye()},hidden:()=>eyed,inspect:f=>{if(f)assemble();view.inspect(f)}})
 const leave=()=>{clash.leave();screws.leave();gaps.leave()},recount=()=>{clash.eye();screws.eye();gaps.eye()}
 let cutting=false,saving
 view.sliced(on=>{
  clash.cut(on)
  if(cutting||!s.row)return
  if(solidCutsKeep200(view.sections(),s.groups,s.row)){clearTimeout(saving);saving=setTimeout(savePrefs,600)}
 })
 view.named(i=>{const r=data[s.groups?.[i]?.[1].at(-1)],pos=r&&solidPosOn200()?solidPos200(r,s.row):'';return [...new Set([r?.mark,solidName200(r)])].filter(Boolean).join('  ').replace(/\s*@\/\s*/g,' ')+(pos?'\n'+pos:'')})
 view.inspected(kept=>{if(!kept)leave()})
 view.picked(list=>{const ids=[...new Set(list.map(i=>s.groups[i][1].at(-1)))];if(!ids.length&&!s.mine.length)return;s.mine=ids;if(s.bySign||ids.length){s.bySign=s.byFind=false;s.hit=-1;s.focusIds=[];view.focus([]);describe()}else aim();solidTree200(ids);solidSheet200(ids);mass.paint()})
 const parts=solidParts200(host,hid,{fade:()=>fade(),groups:()=>s.groups,root:()=>s.row,out:()=>out,outline:view.outline,picks:view.picks,unpick:view.unpick,section:(...args)=>view.section(...args),uncut:view.uncut,cut:view.cut,isolate:list=>isolate(list),reread:r=>ask(true,++s.turn,true,false,r)})
 const fades=solidFades200(hid,{fade:()=>fade()}),pale=solidPaleRow200(hid)
 solidHelp200(host,tools)
 const paints=solidPaint200(tools,{groups:()=>s.groups,row:()=>host.classList.contains('on200')?s.row:null,tint:view.tint})
 const threads=solidThreads200(tools,{mesh:view.mesh,show:view.threads,rows:v=>v.groups?.length?v.groups.map(([,path])=>data[path.at(-1)]):[s.row]})
 view.edges(look.solidEdges200!==false,solidPale200())
 const s=dock.solid200={host,edges:view.edges,row:null,turn:0,mine:[],found:null,byFind:false,
  focus(ids){
   // Chosen in the picture itself: they are outlined there already, nothing goes pale.
   if(ids.length&&s.mine.length&&ids.every(id=>s.mine.includes(id)))return
   if(String(ids)===String(s.focusIds)&&!s.mine.length)return
   if(s.mine.length){s.mine=[];view.unpick()}
   s.focusIds=ids;s.byFind=s.bySign=false;s.hit=-1;eye();seek();aim();describe();mass.paint()
  },
  show(r,auto=null,instant=false){
   const id=r?JSON.stringify([snapshot.project,snapshot.stamp,r.file,+r.emb||0,r.version,r.a?r.uid:null,auto]):''
   // Repainting the same row must not cancel a manual read or reset the camera.
   if(id&&id===s.id&&s.enabled===solidOn200){s.row=r;describe();return}
   clearTimeout(s.timer);retry.hidden=true
   s.project=snapshot.project;s.id=id;s.enabled=solidOn200
   const at=++s.turn;load.stop()
   s.row=r;s.stale=null;say.textContent='';again.textContent='Обновить';chip.disabled=again.disabled=false;put(null);host.hidden=!r
   if(r&&auto){
    const fresh=s.again;s.again=false
    ask(instant||fresh,at,fresh,!instant&&!fresh)
   }else if(r&&auto==null&&solidOn200)ask(false,at)
  },
  exceptAction:i=>steps.exceptAction(i)||view.exceptAction(i),
  previewOccurrences:view.previewOccurrences,
  pendingParts:()=>new Set(steps.hidden()),
  has:ids=>host.classList.contains('on200')&&ids.every(id=>s.groups?.some(([,path])=>path.includes(id))),
  /** From the menu of «Структура»: what is 'cut' or 'only', ids: of the rows. */
  act(what,ids){
   const list=s.groups.flatMap(([,path],i)=>path.some(id=>ids.includes(id))?[i]:[])
   if(what==='only')return isolate(list)
   view.section(list,solidName200(data[ids[0]])+(ids.length>1?' и ещё '+(ids.length-1):''))
  }}
 // Isolated (the user's request of 2026-12-30): only these components are seen, the numbers of them. Nothing of it is kept, a button brings the others back.
 let only=null
 const back=document.createElement('button');back.type='button';back.dataset.only='';back.hidden=true;back.title='Вернуть остальные детали';back.setAttribute('aria-pressed','true')
 const lone=document.createElement('button');lone.type='button';lone.hidden=true;lone.title='Оставить на картинке только найденное поиском'
 // Keep contextual actions and readings out of the fixed tool groups.
 const bar=document.createElement('div'),analysis=document.createElement('div'),display=document.createElement('div')
 bar.className='solidBar200';bar.setAttribute('role','group');bar.setAttribute('aria-label','Инструменты объёма')
 const section=tools.querySelector('[data-section]'),measure=section.previousElementSibling
 const help=tools.querySelector('[data-about]'),paint=tools.querySelector('[data-paint200]'),panels=side.querySelector('.tabs200')
 const glyph=path=>'<svg aria-hidden="true" viewBox="0 0 20 20"><path d="'+path+'"/></svg>'
 measure.insertAdjacentHTML('afterbegin',glyph('M2 13 13 2l5 5L7 18z M6 9l2 2m1-5 2 2m1-5 2 2'))
 section.insertAdjacentHTML('afterbegin',glyph('M4 8V4h12v4M4 12v4h12v-4M1 10h18M6 16l4-4m1 4 4-4'))
 threads.button.insertAdjacentHTML('afterbegin',glyph('M6 2h8v16H6z M6 7l8-3M6 11l8-3M6 15l8-3'))
 paint.insertAdjacentHTML('afterbegin',glyph('M10 2 18 6v8l-8 4-8-4V6zM2 6l8 4 8-4m-8 4v8'))
 const explode=document.createElement('button'),slider=document.createElement('div')
 explode.type='button';explode.hidden=true;explode.setAttribute('aria-pressed','false')
 explode.innerHTML=glyph('M10 2v6m-3-3 3-3 3 3M8 12l-6 5m0-4v4h4m6-5 6 5m0-4v4h-4')+'Взрыв-схема'
 explode.title='Разнести детали сборки. Повторный щелчок соберёт их обратно'
 slider.className='explode200';slider.hidden=true
 slider.innerHTML='Разнесение <input type="range" min="0" max="250" value="55" aria-label="Разнесение деталей" title="До 250 %. Колесо мыши меняет понемногу"><b></b><button type="button" title="Линии от места детали в сборке до разнесённого. Без кнопки они видны у выделенных деталей и у той, на которую навели">Траектории</button>'
 const amount=slider.querySelector('input'),ways=slider.querySelector('button'),percent=slider.querySelector('b')
 let trails=false;try{trails=localStorage.okbspSolidTrails==='1'}catch{}
 const trace=()=>{ways.setAttribute('aria-pressed',String(trails));view.trails(trails)}
 ways.onclick=()=>{trails=!trails;try{localStorage.okbspSolidTrails=trails?'1':'0'}catch{};trace()};trace()
 function shift(){
  const value=slider.hidden?0:+amount.value
  percent.textContent=value+' %';amount.setAttribute('aria-valuetext',value+' %')
  host.classList.toggle('exploded200',value>0);view.explode(value/100)
 }
 function assemble(){
  if(slider.hidden)return
  slider.hidden=true;explode.setAttribute('aria-pressed','false');steps.leave();burst.leave();shift()
 }
 const apart=()=>{
  leave()
  if(!+amount.value)amount.value=55
  slider.hidden=false;explode.setAttribute('aria-pressed','true');shift()
 }
 const steps=solidSteps200(host,slider,tabs,{front:basis.get,chosen:()=>s.focusIds?.includes(s.row?.id)?view.picks():chosen(),invisible:i=>hidden.has(i),groups:()=>s.groups,row:()=>s.row,view,hidden:()=>eyed,start(){if(slider.hidden)apart()},stop:()=>assemble(),eye:()=>eye(),pick:id=>{view.unpick();s.mine=[id];s.bySign=true;s.focusIds=[id];s.byFind=false;solidTree200([id]);solidSheet200([id]);aim();eye();describe();mass.paint()}})
 const stopCapture=solidCapture2(host,view,home,()=>s.row)
 // Chosen in the picture, else by its row or its number.
 const chosen=()=>{const picks=view.picks();return picks.length||!s.groups?picks:s.focusIds?.length?s.groups.flatMap(([,path],i)=>path.some(id=>s.focusIds.includes(id))?[i]:[]):[]}
 const burst=solidBurst200(slider,{groups:()=>s.groups,row:()=>s.row,view,chosen:()=>{const list=chosen();return list.length===s.groups?.length?[]:list}})
 const views=solidViews200(tabs,{groups:()=>s.groups,row:()=>s.row,camera:view.camera,sections:view.sections,resection:view.resection,hidden:()=>eyed,
  /** Only these are not seen, whatever the eyes say. */
  hide(list){isolate(null);if(String(eyed)!==String(list)){const off=new Set(list);isolate(s.groups.flatMap((g,i)=>off.has(i)?[]:[i]))}},
  burst(n){if(n==null)return slider.hidden?0:+amount.value;if(!n)return assemble();amount.value=n;apart()}})
 const mass=solidMassTab200(host,tabs,{view,groups:()=>s.groups,row:()=>s.row,start:()=>assemble(),missing:()=>s.missing||0,
  chosen})
 explode.onclick=()=>{
  if(!slider.hidden)return assemble()
  apart()
 }
 amount.oninput=shift
 slider.addEventListener('wheel',e=>{if(e.target!==amount)return;e.preventDefault();e.stopPropagation();amount.value=+amount.value+((e.deltaY||e.deltaX)<0?5:-5);shift()},{passive:false})
 slider.onkeydown=e=>{if(e.key==='Escape'){e.stopPropagation();assemble();explode.focus()}}
 for(const b of [measure,section])b.addEventListener('click',assemble,true)
 analysis.append(measure,section,explode);display.append(paint,threads.button,steps.signs)
 const savePose=document.createElement('button'),clearPose=document.createElement('button')
 savePose.type=clearPose.type='button'
 savePose.innerHTML=glyph('M4 2h12v16l-6-4-6 4z')+'Запомнить вид'
 clearPose.innerHTML=glyph('M3 8A7 7 0 1 1 4 14M3 3v5h5')
 clearPose.title='Забыть сохранённый вид и вернуть изометрию'
 clearPose.setAttribute('aria-label',clearPose.title)
 const notes=solidNotes2(host,view,()=>s.row,()=>s.project)
 display.append(notes.button,savePose,clearPose,help)
 const poseKey=()=>s.row?.uid&&snapshot?.project?JSON.stringify([snapshot.project,s.row.uid]):null
 function savedPose(restore=false){
  const key=poseKey(),to=key&&look.solidHome2?.[key]
  savePose.disabled=!key;clearPose.hidden=!to
  savePose.title=to?'Обновить начальный вид этой модели':'Запомнить поворот, масштаб и положение этой модели в «Объёме»'
  if(restore&&to?.pose?.length===9&&to.eye?.length===3)view.camera(to)
 }
 savePose.onclick=()=>{
  const key=poseKey();if(!key)return
  const {pose,eye}=view.camera()
  ;(look.solidHome2??={})[key]={pose:[...pose],eye:[...eye]}
  savePrefs();savedPose();noteStatus('Вид сохранён · '+solidName200(s.row))
 }
 clearPose.onclick=()=>{
  delete look.solidHome2[poseKey()];savePrefs();savedPose();view.defaultCamera()
 }
 panels.setAttribute('aria-label','Проверка сборки')
 bar.append(analysis,display,panels);tools.prepend(bar,slider,back,lone)
 solidFloats200(host,side,tools,slider,bar)
 new ResizeObserver(()=>host.style.setProperty('--bar200',bar.offsetHeight+'px')).observe(bar)
 back.onclick=()=>isolate(null);lone.onclick=()=>isolate(s.found)
 function isolate(list){
  only=list?.length?new Set(list):null
  back.hidden=!only;back.textContent=only?'Показать всё · изолировано '+only.size:''
  view.unpick();eye();seek();aim();describe();recount();mass.paint();syncFinds200()
 }
 // The search lights what it finds until a row is chosen; without a choice it is lit again.
 function sources(){
  const strip=Object.values(strips200).find(x=>x.dock===dock&&x.box&&!x.box.hidden)
  if(!strip?.volume200||!s.groups?.length)return []
  const own=strip.sb?'sb':strip.n===2?'strip2':'strip'
  return window.apart200?.()?[own]:[own,...new Set(['main','other'].map(halfView200).filter(v=>v.startsWith('tree')))]
 }
 function seek(){
  const views=sources(),query=JSON.stringify(views.map(v=>[v,findText200(v).trim().toLowerCase(),...findChips200(v)]))
  const changed=s.lastQuery!==query
  s.lastQuery=query
  const now=s.groups?.length?solidFound200(s.groups,s.row,views,hidden):null
  lone.hidden=!now?.length||!!only;lone.textContent=now?'Изолировать найденное · '+now.length:''
  if(!changed&&JSON.stringify(now)===JSON.stringify(s.found))return false
  s.found=now;s.byFind=now!==null;s.hit=-1;return true
 }
 s.nextHit=step=>{
  const n=s.found?.length
  if(!n)return
  s.hit=s.hit<0?(step<0?n-1:0):(s.hit+step+n)%n
  s.byFind=true;aim([s.found[s.hit]])
 }
 function aim(places){
  let ids=s.focusIds||[]
  if(!places&&s.byFind&&s.hit>=0&&s.found?.[s.hit]!=null)places=[s.found[s.hit]]
  if(!places&&s.found&&(s.byFind||!ids.length)){
   ids=[];places=s.found.length&&s.found.length<s.visibleCount?s.found:null
  }
  if(ids.length&&hidden.size){
   const chosen=new Set(ids)
   const count=s.groups.reduce((n,[,path],i)=>n+(!hidden.has(i)&&path.some(id=>chosen.has(id))),0)
   if(!count||count===s.visibleCount)ids=[]
  }
  view.focus(ids,places)
 }
 // The assemblies and parts put out by the eye (99-eye200.js) are not drawn. A row chosen inside of one is shown all the same.
 let eyed=[],out=[]
 let hidden=new Set()
 const kinds=()=>solidKinds200(sources())
 const fade=()=>view.fade(out.map(x=>x&&!only?1-solidFade200(solidFadeKey200(x))/100:0))
 function eye(now=kinds()){
  s.kinds=JSON.stringify(now);out=solidOut200(s.groups,s.row,now)
  eyed=only?s.groups.flatMap((g,i)=>only.has(i)?[]:[i]):out.flatMap((x,i)=>x?[i]:[])
  hidden=new Set([...(only?eyed:eyed.filter(i=>!s.groups[i][1].slice(out[i].k+1).some(id=>s.focusIds?.includes(id)))),...steps.hidden()])
  s.visibleCount=(s.groups?.length||0)-hidden.size;view.hide([...hidden])
  fade();const n=fades.paint(out)+parts.paint();hidTab.count(n);hid.firstChild.hidden=n>0;pale(n>0)
 }
 // A line of the specification in the other half: every part it stands for is lit, what was chosen in the picture is let go.
 window.addEventListener('sheetLit200',e=>{if(window.apart200?.())return;const ids=e.detail.filter(id=>s.groups?.some(([,path])=>path.includes(id)));if(ids.length&&host.classList.contains('on200')&&host.offsetParent){s.mine=[];view.unpick();s.focus(ids)}})
 window.addEventListener('eye200',()=>{if(!s.groups)return;eye();seek();aim();describe();recount();syncFinds200()})
 window.addEventListener('kinds200',()=>{
  if(!s.groups||!host.isConnected||!host.classList.contains('on200'))return
  if(!window.apart200?.()&&sources().some(v=>v.startsWith('tree'))&&!selected.size&&anchor==null&&s.focusIds?.length&&!s.mine.length)s.focus([])
  const now=kinds(),changed=s.kinds!==JSON.stringify(now)
  if(changed){eye(now);recount()}
  if(seek()||changed){aim();describe();mass.paint()}
 })
 function describe(){
  const r=s.row
  info.textContent=r?[r.mat,Number.isFinite(r.mass)?massText200(r.mass)+' г':'',s.bounds?'≈ '+s.bounds.map(x=>x.toLocaleString('ru',{maximumFractionDigits:1})).join(' × ')+' мм':''].filter(Boolean).join(' · '):''
  if(s.groups&&s.focusIds?.length&&!s.groups.some(([,path])=>path.some(id=>s.focusIds.includes(id))))info.textContent+=' · Выбранный компонент без геометрии'
  if(s.found)info.textContent+=' · Найдено деталей: '+s.found.length
  if(s.missing)info.textContent+=' · Не показано вхождений: '+s.missing
  if(s.cache?.saved){
   const when=t=>new Date(t*1000).toLocaleString('ru-RU'),line=document.createElement('span')
   line.textContent=(s.cache.cached?'Из кэша':'Кэш')+' '+when(s.cache.saved)+' · Файл '+when(s.cache.modified)
   info.append(line)
  }
 }
 function put(v){
  stopCapture();closeWheel()
  const wasAssembly=!!s.groups?.length
  assemble();explode.hidden=!(v?.groups?.length>1)
  only=null;back.hidden=lone.hidden=true;s.mine=[];s.found=null
  s.stale=v?.cacheInfo?.stale?v.cacheInfo:null;s.groups=v?.groups;s.missing=v?.missing; s.cache=v?.cacheInfo; s.bounds=v?.bounds
  view.front(v?basis.get():null)
  const error=view.show(v)
  if(v&&!error)savedPose(true)
  if(v&&!error&&s.row)isoFrom200(s.row,v,view.stage)
  tabs.show(v?.groups?.length>1);eye();seek()
  if(v?.groups)aim()
  describe()
  clash.set(error?null:v);for(const t of [screws,gaps,steps,views,mass,burst])t.set(error?null:v)
  warn()
  if(v&&!error){cutting=true;try{view.resection(solidCutsKept200(v.groups,s.row))}finally{cutting=false}}
  if(error){say.textContent=error;v=null}
  host.classList.toggle('on200',!!v);dock.classList.toggle('solidNow200',!!v);again.hidden=!v
  chip.setAttribute('aria-pressed',String(!!v));chip.textContent='Объём'
  notes.set(v);sync();paints.set();threads.set(error?null:v)
  if(v?.groups?.length||wasAssembly)syncFinds200()
  // Asked for in «Структура» before the picture was here.
  const want=solidWant200
  if(v&&want&&(want.project!==snapshot.project||performance.now()>want.till))solidWant200=null
  else if(v&&want&&s.has(want.ids)){solidWant200=null;s.act(want.what,want.ids)}
  chip.title=v?'Вернуть картинку':'Показать деталь объёмной, её можно крутить. Первый раз программа читает копию в отдельном КОМПАСе, это несколько секунд'
 }
 // The file is newer than the picture: the old one stays, the button reads the new one.
 function warn(){
  const c=s.stale
  host.classList.toggle('stale200',!!c)
  if(!c){if(say.told200)say.textContent=say.title='';say.told200=false;return}
  say.told200=true;say.textContent=c.newer.length>1?'Изменились файлы: '+c.newer.length:'Файл изменился: '+c.newer[0]
  say.title=c.newer.join('\n')
  again.title=c.project?'Состав мог измениться: программа перечитает проект и сборку':'Прочитать только изменённые файлы, остальное останется из кэша'
 }
 // Back from КОМПАС: has the file on the screen been saved meanwhile? Only the date is asked.
 window.addEventListener('focus',async()=>{
  const r=s.row,at=s.turn
  if(!r||!s.cache||s.stale||again.disabled||!host.isConnected||!host.offsetParent||s.project!==snapshot.project)return
  try{
   const got=await request('/solid200',{file:r.file,emb:+r.emb||0,uid:r.uid,project:s.project,meta:true,check:true})
   if(at===s.turn&&got.cacheInfo?.stale&&!again.disabled){s.stale=got.cacheInfo;warn()}
  }catch{}
 })
 function sync(){
  const bar=dock.querySelector('.strip190:not([hidden])')
  if(bar&&bar.classList.contains('model200'))solidState200(bar,s)
 }
 /** part: the row of one part of the assembly on the screen, only its file is read again; the look, the sections and what is isolated stay. */
 async function ask(read,at,fresh=false,autoRead=false,part=null){
  const r=s.row,start=performance.now(),key=start+'-'+Math.random()
  const stage=part?'Перечитываю '+solidName200(part):fresh?'Обновляю модель':r.a?'Читаю сборку':'Читаю деталь'
  const paint=()=>{
   if(at!==s.turn||!host.isConnected)return
   load.tick(Math.floor((performance.now()-start)/1000))
  }
  const clock=read?setInterval(paint,1000):null
  if(read)solidJobs200.set(key,(label,step)=>{if(at===s.turn&&host.isConnected)load.step(label,step)})
  retry.hidden=true
  if(read){chip.disabled=again.disabled=true;(fresh?again:chip).textContent='Читаю…';say.textContent='';load.start(stage);sync()}
  const done=()=>{load.stop();chip.disabled=again.disabled=false;chip.textContent='Объём';again.textContent='Обновить';say.textContent='';say.title='';sync()}
  try{
   const got=await solidAsk200({file:r.file,emb:+r.emb||0,uid:r.uid,project:snapshot.project,read,fresh,meta:true,progress:read?key:null,...(part?{part:part.uid}:{})},()=>at===s.turn&&host.isConnected)
   if(!got)return
   if(at!==s.turn||!host.isConnected||s.project!==snapshot.project)return
   done()
   if(!got.wait){
    const look=part&&view.camera(),kept=part&&only&&[...only],n=s.groups?.length
    put(got)
    if(look)view.camera(look)
    if(kept&&n===s.groups?.length)isolate(kept)
   }
   else if(autoRead&&r.a&&!dock.whole200){
    // Leafing through the rows does not start the reading of a whole assembly.
    say.textContent='Сборка ещё не прочитана';again.hidden=false;again.textContent='Прочитать'
   }else if(autoRead)s.timer=setTimeout(()=>{if(at===s.turn&&host.isConnected&&s.project===snapshot.project)ask(true,at)},220)
  }catch(e){
   if(at!==s.turn)return
   done()
   if(!fresh)put(null)
   if(read||autoRead)say.textContent=e.message
   retry.hidden=!r.a||!e.message.includes('Нет координат вхождений')
   s.id=null
  }finally{clearInterval(clock);solidJobs200.delete(key)}
 }
 chip.onclick=e=>{
  e.stopPropagation()
  const on=!host.classList.contains('on200')
  s.enabled=solidOn200=on
  try{localStorage.okbspSolid=on?'1':'0'}catch{}
  const at=++s.turn
  if(on)ask(true,at);else{put(null);say.textContent=''}
 }
 again.onclick=e=>{e.stopPropagation();if(s.stale?.project&&!$('update').disabled)return retry.onclick(e);ask(true,++s.turn,true)}
 // A right click without a drag opens the menu of the picture.
 host.addEventListener('contextmenu',e=>{
  e.stopPropagation()
  const more=()=>picture.dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true,clientX:e.clientX,clientY:e.clientY,button:2}))
  const i=s.groups&&e.target.closest('.stage200')?view.component(e):null
  if(i==null)more();else parts.menu(e,i,more,s.exceptAction(i))
 })
 return s
}
/** Called by paintDock134 (14-preview.js) for every picture. Only the model of a part has a volume, a drawing has none. */
function solidDock200(dock,picture,r,mode,pdf){
 const part=r?.file&&!pdf&&(mode==='thumbnail'||mode==='auto')&&/[.]m3d$/i.test(snapshot.files[r.file]||'')
 if(dock.volume200&&solidAssembly200(r)&&dock.classList.contains('modelled200'))return solidHost200(dock,picture).show(r,true,dock.instant200)
 if(part||dock.solid200)solidHost200(dock,picture).show(part?r:null,dock.classList.contains('modelled200')?dock.volume200:null,dock.instant200)
}
