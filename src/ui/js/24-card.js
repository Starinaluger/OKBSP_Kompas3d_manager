// The card of a component: everything the program knows about it in one window.
function card105(r){
 const old=initial[r.id]||r,inside=data.filter(x=>x.parent===r.id),key=typeKey64(r)
 const same=(r.file?data.filter(x=>x.file===r.file):[r]).filter(x=>!x.excluded),count=same.reduce((n,x)=>n+x.total,0)
 const grams=n=>n>=1000?(n/1000).toLocaleString('ru',{maximumFractionDigits:3})+' кг':n.toLocaleString('ru',{maximumFractionDigits:3})+' г'
 const line=(name,html)=>'<dt>'+name+'</dt><dd>'+(html||'—')+'</dd>'
 // An edited value is shown with the one that is still in the file.
 const prop=(k,tail='')=>r[k]===old[k]?r[k]?esc(r[k])+tail:'':edited103(old[k],r[k])[1]+tail+'<div class="was96">Было · '+(edited103(old[k],r[k])[0]||'—')+'</div>'
 const section=(title,html,button='',id='')=>'<section class="fix87"'+(id?' id="'+id+'"':'')+'><h4>'+title+button+'</h4>'+html+'</section>'
 const act=(name,text)=>'<button type="button" class="plain" data-act105="'+name+'">'+text+'</button>'
 const issue=compareNames(r),lost=lostDocs88(r),problems=[...(issue?issue.tip.split('\n⚠ '):[]),notes88.get(r.id),lost.length?'Нарушена связь чертежа с моделью':''].filter(Boolean)
 const layer=r.layerName71?r.layer+' · '+r.layerName71:r.layer,skipped=skipped71(r),links=linkGroups88(r),note=noteSession?.items.get(r.noteKey)
 const color=r.color?'<i class="dot105" style="background:'+esc(r.color)+'"></i>'+prop('color'):''
 // Back to the assembly the component stands in.
 const up=r.parent==null?null:data[r.parent]
 const back=up?'<button type="button" class="plain up105" data-part105="'+up.id+'" title="Карточка сборки · '+esc([shortIndex(up),up.name].filter(Boolean).join(' '))+'">'+icon('back105')+'<span>'+esc([shortIndex(up),up.name].filter(Boolean).join(' · '))+'</span></button>':''
 modal((shortIndex(r)||r.name||'Без имени')+(shortIndex(r)&&r.name?' · '+r.name:''),
  '<div id="card105">'+back+'<div class="side105"><div class="view105">'+thumbCell(r,true)+'</div>'+
   '<div class="tags105">'+badge64(key)+'<span>'+esc(types64[key][0])+'</span></div>'+(r.excluded?'<p class="bad105">⊘ Исключён из расчётов в КОМПАСе</p>':'')+
   (r.file?'<button type="button" class="primary" data-act105="open">Открыть в КОМПАСе</button><button type="button" data-act105="folder">Открыть папку</button><button type="button" data-act105="path">Копировать путь</button>':'<p class="muted">Нет отдельного файла</p>')+'</div><div class="info105">'+
   (problems.length?section('Замечания','<ul>'+problems.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>',act('names','Исправить…'),'bad105'):'')+
   section('Имена','<dl>'+line('Обозначение',prop('mark'))+line('Наименование',prop('name'))+line('Имя файла',r.file?prop('idx','<span class="muted">'+esc(r.filename.slice(-4))+'</span>'):'')+'</dl>',r.file?act('names','Изменить…'):'')+
   section('Свойства','<dl>'+(r.a?'':line('Материал',prop('mat')))+line('Масса',r.mass==null?'':grams(r.mass)+(count>1?'<span class="muted"> · на всё изделие '+grams(r.mass*count)+'</span>':''))+
    line('Количество',r.parent==null?'1':r.qty+' шт. в сборке'+(count!==r.qty?'<span class="muted"> · всего в изделии '+count+'</span>':''))+
    (r.parent==null?'':line('Слой',r.layer===old.layer?esc(layer):prop('layer')))+line('Цвет',color)+(r.finish||old.finish?line('Оптика',prop('finish',' %')):'')+line('Изменён',modifiedLabel(r))+'</dl>',
    (r.a?'':act('mat','Материал…'))+act('paint',r.parent==null?'Цвет…':'Цвет и слой…'))+
   (inside.length?section('Состав<small>'+inside.length+'</small>','<div class="parts105">'+branchOrder(inside).map(x=>'<button type="button" class="plain" data-part105="'+x.id+'">'+badge64(typeKey64(x))+'<span>'+esc([shortIndex(x),x.name].filter(Boolean).join(' '))+'</span><b>'+x.qty+' шт.</b></button>').join('')+'</div>'):'')+
   (links?'<div id="cardLinks105">'+links+'</div>':'')+
   section('Комментарий<small>Общий для всех</small>','<textarea id="cardNote105" rows="2" maxlength="8000" placeholder="Написать…" '+(note&&!note.conflict?'':'readonly')+'>'+esc(notes[r.uid]||'')+'</textarea>')+
   skipBox113(r)+
   (r.file?'<p class="muted path105">'+esc(r.filename)+(skipped?'<br>'+esc(skipped):'')+'</p>':'')+'</div></div>')
 // A click past the card closes it.
 $('dlg').dataset.lightDismiss='true'
 const box=$('card105'),thumb=box.querySelector('[data-thumb]')
 if(thumb&&local)previewSource37(thumb,thumb.dataset.model35,+thumb.dataset.emb35,thumb.dataset.thumb,1,thumb.dataset.previewPdf)
 if(links)bindLinks88($('cardLinks105'),r)
 $('cardNote105').oninput=e=>typeNote105(r,e.target.value)
 // The card is drawn again, so the remarks appear or go away.
 bindSkip113(box,r,()=>{const now=data.find(x=>x.uid===r.uid);if(now)card105(now)})
 // The picture grows inside the card, so the card is not lost.
 box.querySelector('.view105').addEventListener('click',e=>{e.stopPropagation();e.preventDefault();box.classList.toggle('large105')},true)
 // After an edit the card comes back with the new values.
 const through=open=>{
  open()
  $('dlg').addEventListener('close',()=>{const now=data.find(x=>x.uid===r.uid);if(!$('dlg').open&&now)card105(now)},{once:true})
 }
 box.addEventListener('click',e=>{
  const part=e.target.closest('[data-part105]'),name=e.target.closest('[data-act105]')?.dataset.act105
  if(part)return card105(data[+part.dataset.part105])
  if(name==='open'){$('dlg').close();openFile(r.file)}
  if(name==='folder')folder43(r.file)
  if(name==='path')copyPaths90([r.filename])
  if(name==='names')through(()=>problems88(r))
  if(name==='mat')through(()=>pickMaterial78([r]))
  if(name==='paint')through(()=>edit([r.id],r.parent==null?['color']:['color','layer']))
 })
}
