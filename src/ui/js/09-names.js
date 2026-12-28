 // The names that the drawing can take. The chosen one is marked, the others stay until the changes are applied.
 function names86(r){
  const now=r.draft.name,old=r.original.name,model=drawTarget(r,'name'),same=(a,b)=>drawCompare(a)===drawCompare(b)
  // «Сборочный чертёж» under the name of an assembly drawing is not another name.
  const alike=(a,b)=>same(a,b)||asmDraw33(r)&&sbName33(a)===sbName33(b)
  if(r.error||!model||ignored33(r,'name')||alike(now,model)&&alike(old,model))return null
  const own=old&&!same(now,old)&&same(now,model)?old:now
  return {own,model,chosen:same(now,own)?'own':'model'}
 }
 function nameLines86(r){
  const n=names86(r)
  if(!n)return esc(r.draft.name||r.model?.name||'—')
  const line=(id,text,sign,tip,html)=>'<span class="pair80" data-name86="'+id+'">'+label86(text,r.lock?'':id,sign,tip,n.chosen===id)+'<span>'+(html||'—')+'</span></span>'
  const pair=pairText80(n.model,n.own)
  return line('own','Чертёж','↑','Оставить наименование чертежа',pair[1])+line('model','Модель','↑','Взять наименование из модели',pair[0])
 }
 // Everything that is wrong with one drawing, with the values of the drawing and of the model one under another.
 window.problemsBy200=key=>{const i=rows.findIndex(x=>x.key===key);if(i>=0)problems87(i)}
 function problems87(i){
  const r=rows[i],keys=listed95(r),rough=listedRough95(r),start=r.original,same=(a,b)=>drawCompare(a)===drawCompare(b)
  const section=(title,state,html,data='')=>'<section class="fix87" '+data+'><h4>'+title+'<small class="bad">'+state+'</small></h4>'+html+'</section>'
  const row=(text,button)=>'<div class="line"><span class="grow">'+text+'</span>'+(r.lock?'':button)+'</div>'
  // Every field can be typed by hand; the model is the only ready variant.
  const block=k=>section(drawFields[k],'','<div class="pair80">'+label86('Чертёж',r.lock?'':'own','↺','Вернуть значение чертежа')+
   '<div class="field97"><div class="back97 new97" aria-hidden="true"></div><div class="back97" aria-hidden="true"></div><textarea rows="1" aria-label="'+drawFields[k]+'" placeholder="Написать…" '+(r.lock?'readonly':'')+'>'+esc(fracShow200(r.draft[k]))+'</textarea></div></div><div class="was96" hidden></div>'+
   (drawTarget(r,k)?'<div class="pair80">'+label86('Модель',r.lock?'':'model','↑','Взять из модели')+'<span data-text87></span></div>':''),'data-fix87="'+k+'"')
  const link=lostLink88(r)?section('Связь с моделью','Нарушена',row(r.links?.length?'Чертёж ссылается на '+r.links.map(x=>'<span class="path130" title="'+esc(x)+'">'+esc(x.split(/[\\/]/).pop())+'</span>').join('<br>'):'В чертеже нет ссылки на модель','<button type="button" id="relink88">Исправить связь…</button>')):''
  const raEdit=!!rough&&!r.lock&&!!r.draft.ra
  const roughContent=raEdit?roughBlock93():rough?section('Шероховатость','Проверить',esc(rough)):
   drawingCheckOff133(r,'ra')?section('Шероховатость','Проверка отключена',''):''
  const loose=looseDims200(r).map(x=>section('Лист '+(x.page+1)+' · '+esc(dimText200(x)),dimHalf200(x)?'Отвязан один конец':'Размер отвязан','')).join('')
  const pos130=posMiss130(r).map(x=>section('Выноска · поз. '+esc(x.pos130),'Нет на чертеже',row(esc(x.name)+' — виртуальная позиция сборки. На чертеже нет выноски с номером '+esc(x.pos130)+(r.leaders130.free.length?'. Вписаны вручную: '+esc(r.leaders130.free.join(', ')):'')+'. Исправьте номер на выноске в КОМПАСе и перечитайте чертёж.',''))).join('')
  const ra=roughContent?'<div data-rough-problem133>'+roughContent+'<small class="muted" data-rough-status133 role="status"></small></div>':''
  const store=()=>{
   const next=Object.fromEntries(keys.map(k=>[k,fracRead200($('problems87').querySelector('[data-fix87="'+k+'"] textarea').value,start[k])]))
   if(raEdit){
    next.ra=roughPick.value()
    if(next.ra===null){$('error').textContent='Шероховатость: укажите положительное число';return false}
   }
   const undo=Object.keys(next).filter(k=>next[k]!==r.draft[k]).map(k=>[i,k,r.draft[k]])
   if(!undo.length)return
   drawUndo.push(undo)
   for(const [,k] of undo)r.draft[k]=next[k]
   updateLine(r,i);refresh()
   status.textContent='Исправлено полей · '+undo.length+' · нажмите «Применить и обновить»'
  }
  modal('Замечания к чертежу','<div id="problems87"><p class="muted">'+esc(r.file)+(r.lock?'<br>'+esc(r.lock):'')+'</p>'+(link+keys.map(block).join('')+ra+loose+pos130+typoBlock130(r,i)||'<p>Замечаний нет.</p>')+'</div>',r.lock||!keys.length&&!raEdit?null:store,'Внести в таблицу')
  const roughPick=raEdit?bindRough93($('rough93'),r):null
  const draw=box=>{
   const k=box.dataset.fix87,v=fracRead200(box.querySelector('textarea').value,start[k]),target=drawTarget(r,k),note=box.querySelector('small')
   const left=!drawCompare(v)?'Пусто':target&&!same(v,target)?'Расхождение':''
   note.textContent=left||'Исправлено';note.classList.toggle('bad',!!left)
   backText97(box.querySelector('textarea'),target&&v.trim()&&!same(v,target)?pairText80(fracShow200(v),fracShow200(target))[0]:'')
   showEdit103(box.querySelector('textarea'),box.querySelector('.was96'),fracShow200(start[k]))
   if(target)box.querySelector('[data-text87]').innerHTML=v.trim()?pairText80(fracShow200(v),fracShow200(target))[1]:esc(fracShow200(target))
   const model=box.querySelector('[data-take83=model]'),own=box.querySelector('[data-take83=own]')
   if(model){model.setAttribute('aria-pressed',String(same(v,target)));model.querySelector('b').textContent=same(v,target)?'✓':'↑'}
   if(own)own.disabled=v===start[k]
  }
  const panel=$('problems87')
  const roughPanel=panel.querySelector('[data-rough-problem133]')
  if(roughPanel)roughPanel.oncontextmenu=e=>{
   openMenu(e,'Шероховатость',drawingCheckActions133(i,'ra','шероховатость',message=>{
    roughPanel.querySelector('[data-rough-status133]').textContent=message
   }))
  }
  panel.querySelectorAll('[data-fix87]').forEach(draw)
  panel.oninput=e=>{const box=e.target.closest('[data-fix87]');if(box)draw(box)}
  panel.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&e.target.matches('textarea')&&e.target.closest('[data-fix87]').dataset.fix87!=='tt'){e.preventDefault();$('form').requestSubmit()}}
  panel.onclick=e=>{
   if(e.target.closest('#relink88')){fixFrom200(()=>window.problemsBy200(r.key));$('dlg').close();relink88(r.key);return}
   if(typoAct130(e,i))return
   const button=e.target.closest('[data-take83]'),box=button?.closest('[data-fix87]')
   if(!box)return
   const k=box.dataset.fix87
   box.querySelector('textarea').value=fracShow200(button.dataset.take83==='own'?start[k]:drawTarget(r,k))
   draw(box)
  }
 }
 function takeName86(i,value,source){
  const r=rows[i]
  if(r.lock||value===r.draft.name)return
  drawUndo.push([[i,'name',r.draft.name]]);set({dataset:{row:i,k:'name'}},value);refresh()
  status.textContent=source+' · «'+value+'»'
 }
 function editName86(i,line){
  const r=rows[i],n=names86(r),span=line.querySelector(':scope>span'),box=line.closest('.name69')
  if(r.lock||!n||!span)return
  const input=document.createElement('input')
  input.type='text';input.className='edit86';input.value=line.dataset.name86==='own'?r.draft.name===n.own?r.draft.name:n.own:n[line.dataset.name86]
  input.setAttribute('aria-label','Наименование чертежа')
  let done=false
  const finish=save=>{
   if(done)return
   done=true
   const value=input.value.trim()
   input.remove();box.innerHTML=nameLines86(r)
   if(save&&value)takeName86(i,value,'Наименование чертежа')
  }
  input.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter'||e.key==='Escape'){e.preventDefault();finish(e.key==='Enter')}}
  input.onblur=()=>finish(false)
  span.replaceChildren(input);input.focus({preventScroll:true});input.select()
 }
 // The drawing is named after its model. An assembly drawing may have «СБ» after the designation or at the end
 // and «Сборочный чертёж» at the end: «АШСД.21.12.00СБ Элемент активный в сборе Сборочный чертеж».
 function fileDelta77(r,stem){
  const own=!off130('dw:file')&&!drawingCheckOff133(r,'file')&&r.model?.file&&r.links?.length&&!ignored33(r,'name')&&!fileExcluded72(r.model)?r.model.idx:''
  // The index of a model can keep its extension (two files with one name: «Резонатор.m3d» and «Резонатор.a3d»).
  const norm77=s=>drawCompare(s).replace(/\.(m3d|a3d)$/u,'').replace(/\s*сборочный\s+черт[её]ж$/u,'').replace(/^(\S+?)[\s_.–—-]*сб(?=\s|$)/u,'$1').replace(/[\s_–—-]*сб$/u,'')
  return own&&norm77(own)!==norm77(stem)?pairText80(own,stem)[1]:esc(stem)
 }
