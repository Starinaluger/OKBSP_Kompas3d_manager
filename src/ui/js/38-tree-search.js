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
function drawChips182(){
 const box=$('chips182'),on=filters.chips182||new Set(),tag=$('chipTag182')
 tag.hidden=!on.size;tag.textContent=[...on].join(' + ')+' ×'
 box.innerHTML=chipShown182().map(([c,tip])=>'<button type="button" class="chip182" data-chip182="'+c+'" aria-pressed="'+on.has(c)+'" title="'+tip+' · складывает дерево до них · повторный клик снимает">'+c+'</button>').join('')+
  '<button type="button" class="chip182" data-chip182="out" aria-pressed="'+!!out182+'" title="Файлы в папке сборки, которых нет в дереве · группой в конце дерева">Вне сборки</button>'
}
$('query').closest('label').insertAdjacentHTML('beforeend','<span id="chipTag182" class="chipTag182" hidden title="Фильтр по разделам · щелчок снимает"></span><span id="chips182" class="chips182"></span>')
$('chipTag182').addEventListener('click',e=>{e.preventDefault();e.stopPropagation();delete filters.chips182;clearSelection();render()})
$('chips182').addEventListener('click',e=>{
 const b=e.target.closest('[data-chip182]')
 if(!b)return
 e.preventDefault();e.stopPropagation()
 const c=b.dataset.chip182
  if(c==='out'){toggleOut182();return}
  if(out182)toggleOut182(false)
 const set=filters.chips182||new Set()
 set.has(c)?set.delete(c):set.add(c)
 if(set.size)filters.chips182=set;else delete filters.chips182
 clearSelection();render()
})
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
 const list=[outRow182(-1,'Не входят в сборку','','',{outHead182:true})]
 for(let i=0;i<(outReport182.rows||[]).length;i++){
  const x=outReport182.rows[i],rel=String(x.file||'')
  if(rel.includes('\\')||rel.includes('/'))continue
  if(q&&!((rel+' '+(x.status||'')).toLowerCase().includes(q)))continue
  list.push(outRow182(-2-i,rel,x.status||'',outReport182.folder+'\\'+rel,{size182:x.size,duplicate182:x.duplicate}))
 }
 if(list.length===1)list.push(outRow182(-999,'Все модели входят в сборку','',''))
 return list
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
// The strip of chips lives in <body> under the field: the groups of the toolbar clip and transform what is inside them.
// It shows while the mouse is over the field or the strip, or the field has focus.
document.body.append($('chips182'))
let chipsHide182=0
function chipsShow182(on){
 clearTimeout(chipsHide182)
 const c=$('chips182')
 if(!on){chipsHide182=setTimeout(()=>{if(!c.matches(':hover')&&!$('search73').matches(':hover')&&document.activeElement!==$('query'))c.classList.remove('open182')},180);return}
 const r=$('search73').getBoundingClientRect()
 if(!r.width)return
 c.style.left=r.left+'px';c.style.top=(r.bottom+2)+'px';c.classList.add('open182')
}
$('search73').addEventListener('pointerenter',()=>chipsShow182(true))
$('query').addEventListener('focus',()=>chipsShow182(true))
for(const el of [$('search73'),$('chips182')])el.addEventListener('pointerleave',()=>chipsShow182(false))
$('chips182').addEventListener('pointerenter',()=>chipsShow182(true))
$('query').addEventListener('blur',()=>chipsShow182(false))
// The chips follow every redraw (filters change in many places: «Снять фильтры», tabs of projects, «Сбросить»).
new MutationObserver(()=>drawChips182()).observe($('rows'),{childList:true})
drawChips182()
