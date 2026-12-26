document.addEventListener('keydown',e=>{
 if(!e.ctrlKey||e.shiftKey||e.altKey||e.code!=='KeyZ'||e.target.closest('input,textarea,select,[contenteditable]')||document.querySelector('dialog[open]')||locked200()||drawingsOpen||outside||specMode||buy||!historyList.length)return
 e.preventDefault();$('undo').click()
})
function submitReview(){
// The cells typed on the sheets of the specifications go first, in a window of their own (52-sheet200.js).
const sheets200=stampDrafts200()
if(sheets200.length)return askStamps200(sheets200)
let changes=tableEdits200().map(({r,k,old})=>({uid:r.uid,k,old:k==='note200'?notes200.map.get(r.uid)||'':old,value:r[k],r}))
if(!changes.length)return
let pack=({uid,k,value,old})=>k==='note200'?{uid,k,value,old}:{uid,k,value}
task('Проверяю доступ к файлам…',async()=>{
let pre=await request('/preflight',{changes:changes.map(pack)}),errors=pre.errors||pre,replaceable=pre.replaceable||{}
let html='<p>Снимите отметки с правок, которые нужно пропустить. После записи пропущенные правки будут сброшены.</p><div class="review plan22">'+changes.map(({r,k,old,value,uid},i)=>{
 let error=errors[uid+':'+k],rep=replaceable[uid+':'+k],text=['idx','name','mark','mat'].includes(k)?edited103(old,value):[esc(old),esc(value)]
 return '<label><input type="checkbox" value="'+i+'" '+(error?'disabled':'checked')+'> <b>'+esc(initial[r.id].idx||r.name)+'</b> · '+labels[k]+(rep?' <span class="err">⚠ имя занято · файл «'+esc(rep)+'» будет заменён</span>':'')+'<br><del>'+(text[0]||'—')+'</del> → <ins>'+(text[1]||'—')+'</ins>'+(error?'<small>Пропуск · '+esc(error)+'</small>':'<button type="button" class="plain" data-skipfile="'+i+'">Пропустить файл</button>')+'</label>'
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
modal('Записать · '+editsText200(changes.length),html,()=>{
let chosen=[...document.querySelectorAll('.plan22 input:checked')].map(e=>pack(changes[e.value]))
if(!chosen.length){$('error').textContent='Нет доступных правок для записи';return false}
let replaceNames=[...document.querySelectorAll('.plan22 input:checked')].map(e=>changes[e.value]).filter(c=>replaceable[c.r.uid+':'+c.k]).map(c=>c.r.uid+':'+c.k)
let payload={stamp:snapshot.stamp,root:root.filename,changes:chosen,...(replaceNames.length?{replaceNames}:{})}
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
let files200=null
// The title counts what is ticked, as the button does.
const said200=()=>{const n=chosen200().size,text='Записать · '+writeText200(n,n?files200:null);$('heading').textContent=text;$('ok').textContent=n?text:'Записать'}
const chosen200=()=>new Set([...document.querySelectorAll('.plan22 input:checked')].map(x=>+x.value)),graph=graphInto200(changes,chosen200(),null,n=>{files200=n;said200()})
let tally=()=>{said200();graph(chosen200())}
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
const {map,kept,lost,clash}=await readAgain200();filters=saved;$('query').value=q;const at=new Map(data.map(r=>[r.uid,r.id])),ids=set=>new Set([...set].map(uid=>at.get(map[uid])).filter(id=>id!=null));closed=ids(folded);closed.structure=structure35;selected=ids(marked);render()
sc.scrollTop=top;sc.scrollLeft=left
if(on){busy('Проверяю зависимости проекта…');await auditNow()}else $('msg').textContent='Обновлено · '+snapshot.stamp.split(' ')[1]+(kept?' · правки на месте, '+kept:'')
if(lost.length||clash.length)modal('Обновлено, проверьте правки',(clash.length?'<p>Это же изменено и в КОМПАСе. Правка осталась, «Записать» заменит ею текст из КОМПАСа.</p>'+editsList200(clash):'')+(lost.length?'<p>Объекта больше нет в сборке, правка снята.</p>'+editsList200(lost):''))
});await staleAsk200()}
act()
}

