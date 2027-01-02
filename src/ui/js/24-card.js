// The card of a component: everything the program knows about it in one window.
// The layers of an assembly are asked only when the list is opened: КОМПАС opens the whole assembly for them, and till then everything
// else stood in its line (three times 12 seconds before a graph, the log of 2026-12-25).
function lazyLayers200(select,parent,now){
 if(!select||!parent)return
 let asked=false
 const ask=()=>{
  if(asked)return
  asked=true
  const wait=new Option('Читаю слои сборки…','');wait.disabled=true;select.add(wait)
  request('/layers',{parents:[parent]}).then(list=>{
   wait.remove()
   for(const name of new Set(list))if(name&&name!==now&&select.isConnected)select.add(new Option(name,name))
  }).catch(error=>{wait.textContent=error.message;asked=false})
 }
 for(const type of ['pointerdown','focus'])select.addEventListener(type,ask)
}
function card105(r){
 const old=initial[r.id]||r,inside=data.filter(x=>x.parent===r.id),key=typeKey64(r)
 const same=(r.file?data.filter(x=>x.file===r.file):[r]).filter(x=>!x.excluded),count=same.reduce((n,x)=>n+x.total,0)
 const grams=n=>massText200(n)+' г'
 const line=(name,html)=>'<dt>'+name+'</dt><dd>'+(html||'—')+'</dd>'
 const writable=local&&inProject83(r),parent=r.parent==null?null:data[r.parent]
 const virtual=!!r.virtual46,editPosition=virtual&&canSection130(r)
 const previous=k=>r[k]===old[k]?'':'<div class="was96">Было · '+esc(old[k]||'—')+'</div>'
 const input=(k,options='')=>{
  if(!writable&&!editPosition)return esc(r[k]||'')+previous(k)
  return '<input class="value105'+(r[k]!==old[k]?' pending105':'')+'" type="text" id="card105-'+k+'" data-field105="'+k+'" value="'+esc(r[k]||'')+'" '+options+'>'+previous(k)
 }
 const field=(k,html)=>line('<label for="card105-'+k+'">'+labels[k]+'</label>',html)
 const reading=(label,value)=>'<span>'+label+'<b>'+value+'</b></span>'
 const section=(title,html,button='',id='')=>'<section class="fix87"'+(id?' id="'+id+'"':'')+'><h4>'+title+button+'</h4>'+html+'</section>'
 const act=(name,text)=>'<button type="button" class="plain" data-act105="'+name+'">'+text+'</button>'
 const issue=compareNames(r),lost=lostDocs88(r),problems=[...(issue?issue.tip.split('\n⚠ '):[]),notes88.get(r.id),lost.length?'Виды чертежа построены не из этой модели':''].filter(Boolean)
 const layer=r.layerName71?r.layer+' · '+r.layerName71:r.layer,skipped=skipped71(r),links=linkGroups88(r,false),note=noteSession?.items.get(r.noteKey)
// «Применяется в»: the assemblies that hold the component, with the total quantity in each (docs/PROMPT-UI-NEXT.md, point 5).
const where180=new Map()
for(const x of places88(r)){
 const a=data[x.parent]
 if(!a)continue
 const key=a.file||('u'+a.uid)
 where180.set(key,{a,qty:(where180.get(key)?.qty||0)+x.qty})
}
const whereHtml=where180.size?section('Применяется в<small>'+where180.size+'</small>','<div class="parts105">'+[...where180.values()].map(({a,qty})=>'<button type="button" class="plain" data-where180="'+a.id+'" title="Выделить сборку в дереве">'+esc([shortIndex(a),a.name].filter(Boolean).join(' '))+' · '+qty+' шт</button>').join('')+'</div>'):''
 const color=writable?'<input type="color" id="card105-color" data-field105="color" aria-label="Цвет" value="'+esc(r.color||'#808080')+'">'+previous('color'):
  r.color?'<i class="dot105" style="background:'+esc(r.color)+'"></i>'+esc(r.color):''
 const haveLayer=local&&r.file&&parent&&inProject83(parent)
 const layerPicker=haveLayer?'<select class="value105" id="card105-layer" data-field105="layer"><option value="'+esc(r.layer)+'">'+esc(layer||'—')+'</option></select>'+previous('layer'):esc(layer||'')
 const specField=line('Раздел спецификации',sectionSelect130(r)+previous('section130'))
 // What is looked at rarely is folded; an edit that waits there keeps it open.
 const waits=['layer','color','finish'].some(k=>(r[k]??'')!==(old[k]??''))
 const moreHtml200='<details class="more200"'+(look.cardMore200||waits?' open':'')+'><summary>'+[parent?'Слой '+esc(layer||'—'):'',r.color?'<i class="dot105" style="background:'+esc(r.color)+'"></i>'+(r.finish?'цвет и оптика':'цвет'):'','изменён '+esc(modifiedLabel(r))].filter(Boolean).join('<span aria-hidden="true"> · </span>')+'</summary><dl class="property105">'+
  (parent?field('layer',layerPicker):'')+field('color',color)+(r.finish||old.finish?line('Оптика',esc(r.finish||'')+' %'+previous('finish')):'')+line('Изменён',esc(modifiedLabel(r)))+'</dl></details>'
 const readings='<div class="readings105">'+reading('Количество',esc(r.parent==null?'1':r.qty+(count!==r.qty?' / '+count:'')))+
  (virtual?'':reading('Масса',r.mass==null?'—':grams(r.mass)+(count>1?' / '+grams(r.mass*count):'')))+
  reading('Позиция',esc(r.pos130||'—'))+'</div>'

 // Back to the assembly the component stands in.
 const up=r.parent==null?null:data[r.parent]
 const back=up?'<button type="button" class="plain up105" data-part105="'+up.id+'" title="Карточка сборки · '+esc([shortIndex(up),up.name].filter(Boolean).join(' '))+'">'+icon('back105')+'<span>'+esc([shortIndex(up),up.name].filter(Boolean).join(' · '))+'</span></button>':''
 modal((shortIndex(r)||r.name||'Без имени')+(shortIndex(r)&&r.name?' · '+r.name:''),
  '<div id="card105"'+(virtual?' class="virtual105"':'')+'>'+back+'<div class="side105">'+(virtual?'':'<div class="view105">'+thumbCell(r,true)+'</div>')+
   '<div class="tags105">'+badge64(key)+'<span>'+esc(types64[key][0])+'</span></div>'+(r.excluded?'<p class="bad105">⊘ Исключён из расчётов в КОМПАСе</p>':'')+
   (r.file?'<button type="button" class="primary" data-act105="open">Открыть в КОМПАСе</button><button type="button" data-act105="folder">Открыть папку</button><button type="button" data-act105="path">Копировать путь</button>':virtual?'':'<p class="muted">Нет отдельного файла</p>')+'</div><div class="info105">'+
   (problems.length?section('Замечания','<ul>'+problems.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>',act('names','Исправить…'),'bad105'):'')+
   section('Свойства',readings+'<dl class="property105">'+field('mark',input('mark','maxlength="250"'))+
    field('name',input('name','maxlength="250"'))+
    (virtual?specField+field('virtualMass46',input('virtualMass46','inputmode="decimal" maxlength="24"')):
     field('idx',r.file?input('idx','maxlength="250"'):'')+
     (r.a?'':field('mat',input('mat','list="cardMaterials105" maxlength="250"')))+
     specField)+firstField200(r)+archField200(r)+'</dl>'+(virtual?'':moreHtml200)+
    (!r.a&&writable?'<datalist id="cardMaterials105">'+[...new Set(mats)].map(name=>'<option value="'+esc(name)+'"></option>').join('')+'</datalist>':''),
    r.file&&!r.a?act('mat','Справочник материалов'):'' )+
   (local&&(r.file||virtual)?recordBox200(r):'')+
   (inside.length?section('Состав<small>'+inside.length+'</small>','<div class="parts105">'+branchOrder(inside).map(x=>'<button type="button" class="plain" data-part105="'+x.id+'">'+badge64(typeKey64(x))+'<span>'+esc([shortIndex(x),x.name].filter(Boolean).join(' '))+'</span><b>'+x.qty+' шт.</b></button>').join('')+'</div>'):'')+
   whereHtml+
   (links?'<div id="cardLinks105">'+links+'</div>':'')+
   section('Комментарий<small>Общий для всех</small>','<textarea id="cardNote105" rows="2" maxlength="8000" placeholder="Написать…" '+(note&&!note.conflict?'':'readonly')+'>'+esc(notes[r.uid]||'')+'</textarea>')+
   skipBox113(r)+
   (r.file?'<p class="muted path105">'+esc(r.filename)+(skipped?'<br>'+esc(skipped):'')+'</p>':'')+'</div></div>')
 // A click past the card closes it.
 $('dlg').dataset.lightDismiss=String(!$('dlg').classList.contains('pinnedCard2'))
 const box=$('card105'),thumb=box.querySelector('[data-thumb]')
 box.dataset.cardUid180=r.uid
 cardMount2(r)
 if(thumb&&local)previewSource37(thumb,thumb.dataset.model35,+thumb.dataset.emb35,thumb.dataset.thumb,1,thumb.dataset.previewPdf)
 box.addEventListener('change',e=>{
  const field=e.target,k=field.dataset.field105||(field.matches('[data-section130]')?'section130':'')
  if(!k)return
  try{
   const value=validateEdit60(r,k,field.value,false)
   if(k==='section130'&&value===section130(r))return
   if(k==='mat'&&(!value||!mats.includes(value)&&!known78.has(value)&&!data.some(x=>x.mat===value)))
    throw Error('Выберите материал из списка или справочника')
   if(value===(r[k]??''))return
   const patch=k==='mat'?materialChanges78(known78.get(value)||{name:value}):{[k]:value}
   applyEdit60([r],patch,'Карточка')
   field.value=r[k]??''
   field.classList.toggle('pending105',r[k]!==old[k])
   if(k==='mat'&&patch.color){
    const swatch=$('card105-color')
    if(swatch){swatch.value=r.color;swatch.classList.toggle('pending105',r.color!==old.color)}
   }
   cardImpact2(r)
   $('error').textContent=''
  }catch(error){
   field.value=k==='section130'?section130(r):r[k]??''
   $('error').textContent=error.message
  }
 })
 box.addEventListener('keydown',e=>{
  if(e.key==='Enter'&&e.target.matches('input[data-field105]')){
   e.preventDefault();e.target.blur()
  }
 })
 if(haveLayer){
  lazyLayers200($('card105-layer'),parent.uid,r.layer)
 }
 if(links)bindLinks88($('cardLinks105'),r)
 // The drawings may not have been looked at yet: they come from what was read before, without КОМПАС.
 if(local&&r.docs.length&&!r.docs.every(k=>zones200.rows.has(k)))zonesLoad200().then(()=>{if(box.isConnected)drawFactsPaint200(r)})
 box.querySelector('.more200')?.addEventListener('toggle',e=>{if(!waits&&look.cardMore200!==e.target.open){look.cardMore200=e.target.open;savePrefs()}})
 firstMount200(r);archMount200(r)
 $('cardNote105').oninput=e=>typeNote105(r,e.target.value)
 // The card is drawn again, so the remarks appear or go away.
 bindSkip113(box,r,()=>{const now=data.find(x=>x.uid===r.uid);if(now)card105(now)})
 // The picture grows inside the card, so the card is not lost.
 box.querySelector('.view105')?.addEventListener('click',e=>{e.stopPropagation();e.preventDefault();box.classList.toggle('large105')},true)
 // After an edit the card comes back with the new values.
 const through=open=>{
  open()
  $('dlg').addEventListener('close',()=>{const now=data.find(x=>x.uid===r.uid);if(!$('dlg').open&&now)card105(now)},{once:true})
 }
 box.addEventListener('click',e=>{
  const part=e.target.closest('[data-part105]'),name=e.target.closest('[data-act105]')?.dataset.act105
  if(part)return card105(data[+part.dataset.part105])
 const where=e.target.closest('[data-where180]')
 if(where){const a=data[+where.dataset.where180];if(a)selectInTree180(a);return}
  if(name==='open'){$('dlg').close();openFile(r.file)}
  if(name==='folder')folder43(r.file)
  if(name==='path')copyPaths90([r.filename])
  if(name==='names')through(()=>problems88(r))
  if(name==='mat')through(()=>pickMaterial78([r]))
 })
}
// An open card follows the tree selection (one selection for all views, point 4). Typing in the card is not interrupted.
onSelect180((hook,row)=>{
 if(hook!=='tree'||!row||!$('dlg').open||!$('card105'))return
 const focus=document.activeElement
 if(focus?.matches('input,select,textarea,[contenteditable]')&&$('card105').contains(focus)){
  if(!$('dlg').classList.contains('pinnedCard2'))return
  focus.blur()
 }
 if(row.uid===$('card105').dataset.cardUid180)return
 card105(row)
})

// Object card 2.0. Pinning keeps the same form and the same staged data as the table.
// The shared dialog must be modal again BEFORE it hosts any confirmation or other tool.
// Cover the companion pane only. The rows themselves can be much wider than
// their scroll container, so measure the visible panel and the centre divider.
function placePinned2(){
 const dlg=$('dlg')
 if(!dlg.open||!dlg.classList.contains('pinnedCard2'))return
 const split=halves190?.split,mid=split?.querySelector('.mid190')
 const area=split?.getBoundingClientRect(),divider=mid?.getBoundingClientRect()
 const table=$('rows')?.closest('.panel')?.getBoundingClientRect()
 const left=table&&table.left+table.width/2>innerWidth/2
 let x=left?10:Math.max(10,innerWidth-540),y=10,w=Math.min(530,innerWidth-20),h=innerHeight-20
 if(area?.width&&divider?.width&&look.dock36&&area.bottom>area.top+300){
  x=left?area.left:divider.right+6
  w=left?divider.left-6-x:area.right-x
  y=area.top
  h=Math.min(area.bottom,innerHeight)-y
  if(w<360){w=Math.min(400,innerWidth-20);if(!left)x=area.right-w}
 }
 for(const [k,v] of Object.entries({left:x,top:y,width:w,height:h}))dlg.style.setProperty('--card-'+k,Math.round(v)+'px')
}
const cardBounds2=new ResizeObserver(placePinned2)
function unpinCard2(){
 const dlg=$('dlg')
 if(!dlg.classList.contains('pinnedCard2'))return
 cardBounds2.disconnect()
 dlg.classList.remove('pinnedCard2')
 dlg.close()
}
function cardMode2(pin){
 const dlg=$('dlg')
 dlg.close()
 dlg.classList.toggle('pinnedCard2',pin)
 $('card105').querySelector('[data-act105=open]')?.classList.toggle('primary',!pin)
 cardBounds2.disconnect()
 dlg.dataset.lightDismiss=String(!pin)
 dlg.style.translate=''
 if(pin){
  dlg.show()
  for(const el of [document.body,halves190?.split,$('rows')?.closest('.panel')])if(el)cardBounds2.observe(el)
  placePinned2()
 }
 else{dlg.showModal();placeDialog130('Карточка')}
 $('pinCard2').setAttribute('aria-pressed',String(pin))
 $('pinCard2').textContent=pin?'Открепить':'Закрепить'
 $('card105').focus({preventScroll:true})
}
function cardMount2(r){
 const dlg=$('dlg'),box=$('card105'),pin=dlg.classList.contains('pinnedCard2')
 const footer=$('ok').parentElement
 footer.insertAdjacentHTML('afterbegin',
  '<div id="cardBar2"><button type="button" id="pinCard2" aria-pressed="'+pin+'" title="Оставить карточку открытой при выборе строк в структуре">'+(pin?'Открепить':'Закрепить')+'</button>'+
  '<button type="button" id="planCard2" class="plain" title="Показать правки и затронутые файлы" aria-controls="cardImpact2" aria-expanded="false"></button>'+
  '<button type="button" class="primary" id="saveCard2" hidden>Записать…</button></div>')
 $('error').insertAdjacentHTML('beforebegin','<section id="cardImpact2" hidden aria-label="Предстоящие изменения"></section>')
 $('pinCard2').onclick=()=>cardMode2(!dlg.classList.contains('pinnedCard2'))
 $('saveCard2').onclick=()=>{if(data[r.id]===r&&!locked200())recordWrite200(r)}
 const plan=$('planCard2'),panel=$('cardImpact2')
 plan.onclick=()=>{panel.hidden=!panel.hidden;plan.setAttribute('aria-expanded',String(!panel.hidden))}
 panel.onclick=e=>{
  const button=e.target.closest('[data-undo2]')
  if(!button||data[r.id]!==r)return
  const k=button.dataset.undo2
  if(!recordEdits200(r).includes(k))return
  const top=$('body').scrollTop
  applyEdit60([r],{[k]:initial[r.id][k]})
  card105(r)
  $('body').scrollTop=top
  if(!$('planCard2').disabled)$('planCard2').click()
 }
 // A different project or a new snapshot must not accept writes from a stale form.
 box.row2=r
 if(pin){
  box.querySelector('[data-act105=open]')?.classList.remove('primary')
  placePinned2()
 }
 cardImpact2(r)
}
function cardImpact2(r){
 const box=$('card105'),plan=$('planCard2'),panel=$('cardImpact2'),save=$('saveCard2')
 if(!plan||box?.row2!==r)return
 const keys=recordEdits200(r),old=initial[r.id]
 box.values2=Object.keys(labels).map(k=>r[k])
 $('heading').textContent=[shortIndex(r),r.name].filter(Boolean).join(' · ')||'Без имени'
 $('heading').title=$('heading').textContent
 for(const field of box.querySelectorAll('[data-field105],[data-section130]')){
  const k=field.dataset.field105||'section130'
  field.classList.toggle('pending105',keys.includes(k))
  const dd=field.closest('dd')
  if(!dd)continue
  dd.querySelector('.was96')?.remove()
  if(keys.includes(k))dd.insertAdjacentHTML('beforeend','<div class="was96">Было · '+esc(old[k]||'—')+'</div>')
 }
 const mass=box.querySelector('.readings105 span:nth-child(2)')
 if(mass&&!r.a&&!r.virtual46){
  mass.querySelector('.massHint2')?.remove()
  if(keys.includes('mat'))mass.insertAdjacentHTML('beforeend','<small class="massHint2">Проверим при записи</small>')
 }
 const stamp=JSON.stringify(keys)
 if(panel.dataset.keys2!==stamp){
  panel.dataset.keys2=stamp
  plan.disabled=!keys.length
  save.hidden=!keys.length||!local
  if(!keys.length){
   plan.textContent='Нет правок';panel.hidden=true;plan.setAttribute('aria-expanded','false')
   panel.replaceChildren();return
  }
  plan.textContent=editsText200(keys.length)
  panel.innerHTML='<div class="delta2"></div><div class="impactFiles2 muted">Проверяю связи…</div>'
  const files=panel.lastElementChild
  if(!local)files.textContent='Оценка файлов доступна в локальном проекте'
  else request('/graph200',{changes:keys.map(k=>({uid:r.uid,k}))}).then(result=>{
   if(!files.isConnected)return
   const n=new Set(result.files.filter(f=>f.act==='write').map(f=>f.file)).size
   plan.textContent=writeText200(keys.length,n)
   files.classList.remove('muted')
   files.innerHTML='<h4>Какие файлы затронет запись</h4>'+(graphHtml200(result)||'<p>Связанные файлы не найдены</p>')
  }).catch(()=>{if(files.isConnected)files.textContent='Не удалось получить список файлов. Проверьте его перед записью.'})
 }
 if(!keys.length)return
 panel.firstElementChild.innerHTML='<h4>Изменения в таблице</h4>'+keys.map(k=>'<div><span>'+esc(labels[k])+'</span><del>'+esc(old[k]||'—')+'</del><span>→</span><b>'+esc(r[k]||'—')+'</b><button type="button" class="plain" data-undo2="'+k+'" title="Вернуть исходное значение во всех затронутых строках">Вернуть</button></div>').join('')
}
function refreshPinned2(){
 if(!$('dlg').open||!$('dlg').classList.contains('pinnedCard2'))return
 const box=$('card105'),r=box?.row2
 if(!r||data[r.id]!==r){unpinCard2();return}
 if(!box.contains(document.activeElement)&&Object.keys(labels).some((k,i)=>r[k]!==box.values2[i]))card105(r)
}
