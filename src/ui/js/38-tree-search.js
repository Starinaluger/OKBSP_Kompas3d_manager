// Search in «Дерево» folds the tree (user's decision 2026-12-21, through Боковой чат): only the branches with found rows
// stay, the path to them is kept, the parts beside a found row stay dimmed, each assembly on the path gets «М3 · 12 шт»
// counted up the tree with the quantities. The chips next to the field are filters of the same tree (filters.chips182):
// several chips — any of them, chips and the text — both. «Вне сборки» opens the list of files outside the assembly.
// Esc in the field clears the text, the second Esc the chips; the folding of the tree comes back (render keeps
// the folded branches of a search apart from the ordinary ones: filterClosed and closed, 04-render.js).

// How many found pieces each assembly holds, with the quantities of the branches: a found row counts r.qty in its
// parent, its parent's qty in the grandparent multiplies it, and so on to the top.
function treeHits182(matches,q){
 const count=new Map()
 for(const id of matches){
  const r=data[id]
  if(r.a&&[...matches].some(m=>data[m].parent===id))continue
  let n=Number(r.qty)||1
  for(let p=data[r.parent];p;p=data[p.parent]){
   count.set(p.id,(count.get(p.id)||0)+n)
   n*=Number(p.qty)||1
  }
 }
 const what=[$('query').value.trim(),[...(filters.chips182||[])].join(' / ')].filter(Boolean).join(' · ')
 const out=new Map()
 for(const [id,n] of count)out.set(id,'<span class="hits182" title="Найдено в этой ветке с учётом количества вхождений">'+esc(what)+' · '+n+' шт</span>')
 return out
}
// The chips stand in the bar of the half (49-find200.js).
function drawChips182(){if(window.find200)syncFinds200()}
$('query').addEventListener('keydown',e=>{
 if(e.key!=='Escape')return
 if($('query').value){$('query').value='';e.preventDefault();e.stopPropagation();clearSelection();render();return}
  if(out182){toggleOut182(false);e.preventDefault();e.stopPropagation();return}
 if(filters.chips182){delete filters.chips182;e.preventDefault();e.stopPropagation();clearSelection();render()}
})
// «Вне сборки»: the files of the project that are not in the assembly — a group at the end of the tree (user's decision).
// The list comes from the same request as the old «Вне сборки» mode (/audit); the old panel stays intact.
let out182=false,outReport182=null
const outRow182=(id,idx,name,file,extra={})=>({r:Object.assign({id,parent:null,out182:true,idx,name:name||'',filename:file||'',file:'',a:false,qty:1,total:1,mat:'',mark:'',layer:'',excluded:false,emb:0,docs:[],pdf:[],color:'',mass:null,type:'Деталь',comment:'',finish:'',section130:'',pos130:''},extra),rails:[],context:true,hasChild:false})
function outShown182(){
 if(!outReport182)return []
 const q=String($('query').value||'').trim().toLowerCase()
 // Only the files that lie in the folder of the assembly itself (the chosen one, else the main one), not in its subfolders.
 const base=outBase200()
 const list=[outRow182(-1,'Не входят в сборку','','',{outHead182:true})]
 for(let i=0;i<(outReport182.rows||[]).length;i++){
  const x=outReport182.rows[i],rel=String(x.file||'')
  const cut=rel.replace(/\//g,'\\').lastIndexOf('\\'),name=rel.slice(cut+1)
  if((cut<0?'':rel.slice(0,cut)).toLowerCase()!==base.toLowerCase()||name.startsWith('~$'))continue
  if(q&&!((name+' '+(x.status||'')).toLowerCase().includes(q)))continue
  list.push(outRow182(-2-i,name,x.status||'',outReport182.folder+'\\'+rel,{size182:x.size,duplicate182:x.duplicate}))
 }
 if(list.length===1)list.push(outRow182(-999,q?'Ничего не найдено':'В папке сборки лишних файлов нет','',''))
 return list
}
// The folder of the shown assembly inside the folder of the project, '' for the folder of the project itself.
function outBase200(){
 const top=String(outReport182.folder||'').toLowerCase(),a=scope200.area&&data[scope200.area.id],file=a?.file?String(a.filename):''
 const dir=file.slice(0,file.lastIndexOf('\\'))
 return dir.toLowerCase().startsWith(top+'\\')?dir.slice(top.length+1):''
}
// The right button on such a file. Trash is the folder of the project (07-remove-trash.py: it checks the links again and can
// bring the file back), the recycle bin is that of Windows (recycle, 19-folder.py).
function outMenu200(e,id){
 const x=outReport182?.rows[-2-id]
 if(!x)return
 const path=outReport182.folder+'\\'+x.file,name=x.file.split('\\').pop(),kompas=/\.(m3d|a3d|cdw|spw)$/i.test(name),model=/\.(m3d|a3d)$/i.test(name)
 const ask=(action,more={})=>request('/files111',{action,view:outReport182.folder,expectedFolder:outReport182.folder,paths:[x.file],...more})
 const again=async()=>{outReport182=await request('/audit');clearSelection();render();drawChips182()}
 const why=x.status||(outReport182.errors?.length?'проверены не все документы':'')
 openMenu(e,name,[
  [kompas?'Открыть в КОМПАСе':'Открыть',()=>task('Открываю…',()=>ask('open'))],
  ['Показать в проводнике Windows',()=>task('Открываю папку…',()=>ask('show'))],
  ['Показать в «Проводнике» программы',()=>task('Открываю папку…',()=>revealFile111(path))],
  ['Копировать путь',()=>copyPaths90([path])],null,
  ...(model?[[why?'В Trash проекта · нельзя: '+why:'В Trash проекта…',()=>modal('Перенести в Trash проекта?','<p><b>'+esc(name)+'</b></p><p>'+esc(outReport182.folder)+'\\Trash</p><p>Перед переносом связи проверятся ещё раз. Вернуть файл: правая кнопка в этом списке → «Вернуть последнее из Trash…».</p>',()=>{setTimeout(()=>task('Повторная проверка и перенос…',async()=>{await request('/trash',{ids:[x.id]});await again()}),0)},'В Trash'),!!why]]:[]),
  ['Удалить в корзину Windows…',()=>task('Проверяю связи…',async()=>{
   const info=await ask('check')
   if(info.root)return modal('Удаление невозможно','<p>Это главная сборка проекта.</p>')
   const bad=x.extra43?'':x.status
   modal('Удалить в корзину Windows?','<p><b>'+esc(name)+'</b></p>'+(bad?'<p class="err"><b>'+esc(bad)+'</b></p><p class="err">После удаления эта связь нарушится.</p>':'')+(info.more?'<p class="err">Файл используется в проекте.</p>':'')+'<p class="muted">Вернуть можно из корзины Windows.</p>',()=>{
    setTimeout(()=>task('Удаляю…',async()=>{await ask('delete',{used:info.more});await again()}),0)
   },'Удалить в корзину')
  }),false,'danger'],null,
  ['Отметить несколько…',()=>$('otherTab').click()],
  ['Вернуть последнее из Trash…',()=>modal('Вернуть последнее перемещение?','<p>Файлы из последней партии вернутся на свои места без перезаписи существующих файлов.</p>',()=>{setTimeout(()=>task('Возвращаю модели…',async()=>{await request('/restore');await again()}),0)},'Вернуть')]
 ])
}
function toggleOut182(on){
 if(on===undefined)on=!out182
 if(!on){out182=false;outReport182=null;clearSelection();render();drawChips182();return}
 task('Проверяю связи A3D, M3D, CDW и SPW…',async()=>{
  const rep=await request('/audit')
  outReport182=rep;out182=true;delete filters.chips182
  clearSelection();render();drawChips182()
  if(rep.errors?.length)modal('Проверка папки','<p>'+esc(rep.errors[0])+'</p>')
 })
}
