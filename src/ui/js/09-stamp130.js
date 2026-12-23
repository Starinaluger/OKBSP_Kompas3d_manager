 // Typos of the drawings of this tab. One scan serves a whole synchronous redraw; the next event scans again.
 let typoCache130=null
 function typos130(i){
  if(!typoCache130){typoCache130=typoScan130(rows.map(r=>r.error?null:r.draft));queueMicrotask(()=>{typoCache130=null})}
  return (typoCache130.get(i)||[]).filter(t=>!skipOn200(rows[i].key,typoSign200(t)))
 }
 // The stamp and TT editor: signatures and TT go into the marked drawings; the templates are on the right.
 const stampRows130=[['110','130','Разраб.'],['111','131','Пров.'],['112','132','Т.контр.'],['114','134','Н.контр.'],['115','135','Утв.']]
 $('dwStamp130').onclick=()=>stampEditor130()
 function stampEditor130(){
  const ids=[...eligibleDrawings()].filter(i=>checked.has(i)&&!rows[i].lock)
  if(!ids.length)return
  const common=k=>{const v=new Set(ids.map(i=>rows[i].draft[k]||''));return v.size===1?[...v][0]:null}
  const field=(col,ph)=>{
   const k='stamp:0:'+col,c=common(k)
   return '<input class="edit" data-st130="'+k+'" data-mixed130="'+(c===null?1:0)+'" data-was130="'+esc(c??'')+'" value="'+esc(c??'')+'" placeholder="'+(c===null?'разные · не менять':ph)+'" autocomplete="off">'
  }
  const tt=common('tt')
  const html='<div class="stamp130"><div class="main130"><p class="muted">Выбрано чертежей · '+ids.length+'. Меняются только поля, которые вы изменили. Поле «разные» без текста не трогает чертежи.</p>'+
   '<h4>Угловой штамп</h4><div class="st130"><b></b><b class="muted">Фамилия</b><b class="muted">Дата</b>'+stampRows130.map(([n,d,label])=>'<span>'+label+'</span>'+field(n,'пусто')+field(d,'—')).join('')+'</div>'+
   '<h4>Технические требования <small class="muted">Дробь: {верх / низ}</small></h4><textarea id="tt130" class="edit" rows="7" placeholder="'+(tt===null?'В чертежах разные ТТ. Впишите текст или выберите шаблон справа':'Пункт на строке')+'">'+esc(fracShow200(tt))+'</textarea>'+
   '<div class="modes130"><label><input type="radio" name="ttMode130" value="append" checked> дописать в конец</label><label><input type="radio" name="ttMode130" value="replace"> заменить ТТ</label><label><input type="radio" name="ttMode130" value="empty"> только где ТТ пусто</label></div>'+
   '<p class="muted">Для записи на диск нажмите «Применить и обновить».</p></div>'+
   '<aside class="tpl130"><h4>Шаблоны</h4><div id="tplList130"></div><input id="tplName130" class="edit" placeholder="Имя шаблона" autocomplete="off"><div class="line"><button type="button" id="tplStamp130">Сохранить штамп</button><button type="button" id="tplTT130">Сохранить ТТ</button></div></aside></div>'
  modal('Штамп и ТТ · '+ids.length+' черт.',html,()=>{
   const undo=[],stamp=[...$('body').querySelectorAll('[data-st130]')].filter(x=>x.dataset.mixed130==='1'?x.value.trim():x.value!==x.dataset.was130)
   for(const i of ids){
    const r=rows[i]
    // An empty graph is not read from the drawing: it is written only when there is a text for it.
    for(const x of stamp){const k=x.dataset.st130,v=x.value.trim();if((r.draft[k]||'')!==v&&(k in r.draft||v)){undo.push([i,k,r.draft[k]]);r.draft[k]=v}}
   }
   const text=fracRead200($('tt130').value,tt).replace(/\r\n/g,'\n').replace(/\n+$/,''),mode=$('body').querySelector('[name=ttMode130]:checked').value
   if(text.trim()&&text!==(tt??''))for(const i of ids){
    const r=rows[i],before=r.draft.tt||''
    let next=before
    if(mode==='replace')next=text
    else if(mode==='empty'){if(!before.trim())next=text}
    else if(!before.includes(text))next=before+(before&&!before.endsWith('\n')?'\n':'')+text
    if(next!==before){undo.push([i,'tt',before]);r.draft.tt=next}
   }
   if(!undo.length){$('error').textContent='Нет изменений для внесения';return false}
   drawUndo.push(undo)
   for(const i of new Set(undo.map(x=>x[0])))updateLine(rows[i],i)
   checked.clear();refresh()
   status.textContent='Штамп и ТТ · изменено полей · '+undo.length+' · Ctrl+Z для отмены · затем «Применить и обновить»'
  },'Внести в таблицу')
  const list=()=>{
   const s=look.stamps130||[],t=look.tts130||[]
   const item=(kind,x,n)=>'<div class="tplItem130"><button type="button" class="plain" data-use130="'+kind+':'+n+'" title="'+esc(kind==='s'?stampRows130.map(([c,,l])=>l+' '+(x.v[c]||'—')).join('\n'):x.text)+'">'+esc(x.name)+'</button><button type="button" class="plain" data-del130="'+kind+':'+n+'" title="Удалить шаблон" aria-label="Удалить шаблон">×</button></div>'
   $('tplList130').innerHTML='<div class="group130">Угловые штампы</div>'+(s.map((x,n)=>item('s',x,n)).join('')||'<p class="muted">Пока нет. Заполните поля и нажмите «Сохранить штамп».</p>')+
    '<div class="group130">Технические требования</div>'+(t.map((x,n)=>item('t',x,n)).join('')||'<p class="muted">Пока нет.</p>')
  }
  list()
  const save=(kind)=>{
   const name=$('tplName130').value.trim()
   if(!name){$('error').textContent='Введите имя шаблона';$('tplName130').focus();return}
   $('error').textContent=''
   if(kind==='s'){
    const v={};for(const [n,d] of stampRows130)for(const c of [n,d]){const x=$('body').querySelector('[data-st130="stamp:0:'+c+'"]');if(x.value.trim())v[c]=x.value.trim()}
    look.stamps130=[...(look.stamps130||[]).filter(x=>x.name!==name),{name,v}]
   }else{
    if(!$('tt130').value.trim()){$('error').textContent='Впишите ТТ для шаблона';return}
    look.tts130=[...(look.tts130||[]).filter(x=>x.name!==name),{name,text:fracRead200($('tt130').value,tt).replace(/\r\n/g,'\n').trim()}]
   }
   savePrefs();list();$('tplName130').value=''
  }
  $('tplStamp130').onclick=()=>save('s')
  $('tplTT130').onclick=()=>save('t')
  $('tplList130').onclick=e=>{
   const use=e.target.closest('[data-use130]'),del=e.target.closest('[data-del130]')
   if(use){
    const [kind,n]=use.dataset.use130.split(':')
    if(kind==='s'){const v=look.stamps130[+n].v;for(const [a,b] of stampRows130)for(const c of [a,b]){const x=$('body').querySelector('[data-st130="stamp:0:'+c+'"]');x.value=v[c]||''}}
    else $('tt130').value=fracShow200(look.tts130[+n].text)
    $('tplName130').value=use.textContent
   }
   if(del){
    const [kind,n]=del.dataset.del130.split(':'),key=kind==='s'?'stamps130':'tts130'
    look[key]=look[key].filter((x,j)=>j!==+n);savePrefs();list()
   }
  }
 }
 // One typo in the window of the red button: the word, the frequent variant, «Исправить», «Это не ошибка».
 function typoBlock130(r,i){
  return typos130(i).map((t,n)=>'<section class="fix87 typo130"><h4>Возможная опечатка · '+esc(typoNames130[t.k])+'<small class="bad">'+(t.glued?'Цифра приклеена к слову':'Проверить')+'</small></h4>'+
   '<div class="line"><span class="grow"><span class="bad130">'+esc(t.word)+'</span>'+(t.fix?' → <span class="good130">'+esc(t.fix)+'</span> <span class="muted">в чертежах · '+t.n+'</span>':'')+'</span></div>'+
   (r.lock?'':'<div class="line">'+(t.fix?'<button type="button" data-typofix130="'+n+'">Исправить</button>':'')+'<button type="button" data-typoskip130="'+n+'">Это не ошибка</button></div>')+'</section>').join('')
 }
 function typoAct130(e,i){
  const fix=e.target.closest('[data-typofix130]'),skip=e.target.closest('[data-typoskip130]')
  if(!fix&&!skip)return false
  const t=typos130(i)[+(fix||skip).dataset[fix?'typofix130':'typoskip130']],r=rows[i]
  if(!t)return true
  if(fix){drawUndo.push([[i,t.k,r.draft[t.k]]]);r.draft[t.k]=typoFix130(r.draft[t.k],t.word,t.fix);status.textContent='Опечатка исправлена · «Применить и обновить» запишет в чертёж'}
  else{typoSkip130(t.word);status.textContent='«'+t.word+'» больше не считается ошибкой'}
  typoCache130=null;redraw()
  problems87(i)
  return true
 }
