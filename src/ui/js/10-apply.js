document.addEventListener('keydown',e=>{
 if(!e.ctrlKey||e.shiftKey||e.altKey||e.code!=='KeyZ'||e.target.closest('input,textarea,select,[contenteditable]')||document.querySelector('dialog[open]')||document.body.classList.contains('busy')||drawingsOpen||outside||specMode||buy||!historyList.length)return
 e.preventDefault();$('undo').click()
})
function submitReview(){
// The cells typed on the sheets of the specifications go first, in a window of their own (52-sheet200.js).
const sheets200=stampDrafts200()
if(sheets200.length)return askStamps200(sheets200)
let seenFiles=new Set()
let changes=diffs().filter(({r,k})=>{
if(r.file&&['color','finish'].includes(k)){
 let id=r.file+'-'+r.emb+'-'+k
 if(seenFiles.has(id))return false
 seenFiles.add(id)
}
if(k==='note200'){
 const p=data[r.parent],id=[k,p.file,p.emb,r.filename,r.emb,r.name,r.mark,r.excluded].join('|')
 if(seenFiles.has(id))return false
 seenFiles.add(id);return true
}
if(!r.file||k!=='idx')return true
if(seenFiles.has(r.file))return false
seenFiles.add(r.file);return true
}).map(({r,k,old})=>({uid:r.uid,k,old:k==='note200'?notes200.map.get(r.uid)||'':old,value:r[k],r}))
if(!changes.length)return
let pack=({uid,k,value,old})=>k==='note200'?{uid,k,value,old}:{uid,k,value}
task('Проверяю доступ к файлам…',async()=>{
let errors=await request('/preflight',{changes:changes.map(pack)})
let html='<p>Снимите отметки с правок, которые нужно пропустить. После записи пропущенные правки будут сброшены.</p><div class="review plan22">'+changes.map(({r,k,old,value,uid},i)=>{
 let error=errors[uid+':'+k],text=['idx','name','mark','mat'].includes(k)?edited103(old,value):[esc(old),esc(value)]
 return '<label><input type="checkbox" value="'+i+'" '+(error?'disabled':'checked')+'> <b>'+esc(initial[r.id].idx||r.name)+'</b> · '+labels[k]+'<br><del>'+(text[0]||'—')+'</del> → <ins>'+(text[1]||'—')+'</ins>'+(error?'<small>Пропуск · '+esc(error)+'</small>':'<button type="button" class="plain" data-skipfile="'+i+'">Пропустить файл</button>')+'</label>'
}).join('')+'</div><p>Свойства изменятся во всех вхождениях. Слой задаётся в родительской сборке. Изменяемые документы будут переоткрыты.</p>'
for(let {r,k,value} of changes)if(k==='idx'){
let old=initial[r.id],file=old.filename.split('\\').pop()
let planned=value+file.slice(-4)
html+='<p class="muted">'+esc(file)+' → <b>'+esc(planned)+'</b></p>'
}
if(changes.some(x=>x.k==='idx'))html+='<p class="err">Проверка ссылок ограничена папкой проекта и её подпапками. Связи из других проектов могут потеряться.</p>'
if(changes.some(x=>x.k==='note200'))html+='<p>Примечание пишется в сборке, где стоит деталь. Потом её СП откроется в КОМПАСе на несколько секунд, чтобы взять новый текст, и сохранится.</p>'
html+='<div id="graph200"></div>'
html+='<p class="muted">Перед записью создаётся резервная копия. Если хоть один документ не обновится, все файлы вернутся как были. Комментарии общие, заливка сохраняется на этом компьютере.</p>'
modal('Применить изменения · '+changes.length,html,()=>{
let chosen=[...document.querySelectorAll('.plan22 input:checked')].map(e=>pack(changes[e.value]))
if(!chosen.length){$('error').textContent='Нет доступных правок для записи';return false}
let payload={stamp:snapshot.stamp,root:root.filename,changes:chosen}
const write200=async()=>{
let result
try{result=await request('/apply',payload)}
catch(e){
 if(paperStop200(e,again=>{payload.partial200=again;setTimeout(()=>task('Проверяю связи и записываю изменения…',write200),0)}))return
 modal('Не удалось записать изменения','<p>'+esc(e.message)+'</p><p>Можно исключить проблемный файл в списке правок. При ошибке восстановления сначала проверьте резервную копию.</p>',()=>{setTimeout(submitReview,0)},'Выбрать файлы…')
 return
}
for(const c of chosen)if(c.k==='note200')notes200.map.set(result.mapping?.[c.uid]||c.uid,c.value)
loadMappedSnapshot(result)
modal('Изменения применены','<p>Пропущено правок · '+(changes.length-chosen.length)+'</p>'+esc(result.noteWarning||'')+'<p>Проверено документов · '+result.count+' · '+result.seconds+' с</p><p>Связи из индекса · '+result.hits+'</p><p>Резервная копия</p><p class="muted">'+esc(result.backup)+'</p>')
}
setTimeout(()=>task('Проверяю связи и записываю изменения…',write200),0)
},'Записать в КОМПАС')
const chosen200=()=>new Set([...document.querySelectorAll('.plan22 input:checked')].map(x=>+x.value)),graph=graphInto200(changes,chosen200())
let tally=()=>{graph(chosen200());let n=document.querySelectorAll('.plan22 input:checked').length;$('ok').textContent='Записать · '+n+' / '+changes.length}
document.querySelector('.plan22').onclick=e=>{
 let b=e.target.closest('button[data-skipfile]');if(!b)return
 e.preventDefault()
 let target=changes[b.dataset.skipfile].r
 for(let box of document.querySelectorAll('.plan22 input'))if(changes[box.value].r.filename===target.filename)box.checked=false
 tally()
}
document.querySelector('.plan22').onchange=e=>{
 let a=changes[e.target.value]
 if(a.r.file&&!['layer','note200'].includes(a.k))for(let box of document.querySelectorAll('.plan22 input:not(:disabled)')){
 let b=changes[box.value];if(a.k===b.k&&a.r.file===b.r.file&&a.r.emb===b.r.emb)box.checked=e.target.checked
 }
 tally()
};tally()
})
}
$('review').onclick=submitReview
$('update').onclick=()=>{
let act=async()=>{setSide200(1);let on=outside,sc=table.parentNode,top=sc.scrollTop,left=sc.scrollLeft,structure35=closed.structure,folded=new Set([...closed].map(i=>data[i].uid)),marked=new Set([...selected].map(i=>data[i].uid)),saved=filters,q=$('query').value
await task('Обновляю данные сборки…',async()=>{
let s=await request('/update');tabs.set(s.project,s);loadSnapshot(s);filters=saved;$('query').value=q;closed=new Set(data.filter(r=>folded.has(r.uid)).map(r=>r.id));closed.structure=structure35;selected=new Set(data.filter(r=>marked.has(r.uid)).map(r=>r.id));render()
sc.scrollTop=top;sc.scrollLeft=left
if(on){busy('Проверяю зависимости проекта…');await auditNow()}else $('msg').textContent='Обновлено · '+s.stamp.split(' ')[1]
})}
if(diffs().length)modal('Обновить данные?','<p>Правки свойств заменятся данными КОМПАСа. Вписанное на листах СП, заливка и комментарии сохранятся.</p>',()=>{setTimeout(act,0)},'Обновить');else act()
}

