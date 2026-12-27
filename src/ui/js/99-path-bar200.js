// The field in the header of each half: the assembly in hand, and a press anywhere on it opens the list of the assemblies
// (openRootMenu200, 46-equal190.js). The chain of the parents is gone, the list shows it as a tree (the user, 2026-12-27).
// In «Проводник» it is the real path of the folder with its steps and «..». The active half has its field in the accent.
{
 const bar=halves190.bar
 bar.addEventListener('click',e=>{
  const b=e.target.closest('.pathCell200 button'),w=e.target.closest('[data-half190]')?.dataset.half190
  if(!b||!w)return
  activeHalf190(w)
  if(b.dataset.folder200!=null)goFolderPath200(b.dataset.folder200)
  else if(b.matches('.up200'))up111()
 })
 new ResizeObserver(()=>{for(const el of bar.querySelectorAll('.pathCell200'))el.scrollLeft=el.scrollWidth}).observe(bar)
 paintPath200()
}
function pathInside200(a,r){for(let p=r;p;p=data[p.parent])if(p===a)return true;return false}
// The object a half stands at: its row while it lies inside the assembly the half shows, else that assembly.
function pathEnd200(which,view){
 const base=headerRoot200(which,view)||data[root.id],dock=halfDock190(which)
 const own=window.apart200?.()&&(halfModes190[view]||view==='dw')
 const row=own?data.find(r=>r.uid===(view==='dw'?'':dock?.own200?.uid)):data[anchor]
 return row&&pathInside200(base,row)?row:base
}
// The folders of a path from the drive or the share down: [full path, name].
function folderSteps200(full){
 const head=/^\\\\[^\\]+\\[^\\]+|^[a-z]:/i.exec(full)?.[0]||'',out=head?[[head+(head.endsWith(':')?'\\':''),head]]:[]
 let at=head
 for(const name of full.slice(head.length).split('\\').filter(Boolean)){at+=(at?'\\':'')+name;out.push([at,name])}
 return out
}
const samePath200=(a,b)=>String(a||'').replace(/\\+$/,'').toLowerCase()===String(b||'').replace(/\\+$/,'').toLowerCase()
// Where a folder of the path is for the explorer: null when it may not be opened (above the levels it shows).
function folderAt200(full){
 const top=files111.views?.find(x=>samePath200(x,full))
 if(top)return {view:samePath200(top,files111.base)?'':top,path:''}
 return relPath111(full)
}
function goFolderPath200(full){
 const at=folderAt200(full)
 if(!at)return
 if(at.view!==files111.view){files111.view=at.view;files111.open=new Set([''])}
 return goFolder111(at.path)
}
// The assembly the table of a half is narrowed to.
function pathArea200(view){return view==='tree'?treeArea200():view==='tree2'?inSide200(2,treeArea200):view==='dw'?drawArea200():null}
function pathHtml200(which){
 const view=halfView200(which),area=view==='files'?null:pathArea200(view)?.uid
 let steps,up
 if(view==='files'){
  if(!files111.folder)return ''
  const full=files111.folder.replace(/\\+$/,'')+(files111.path?'\\'+files111.path:'')
  steps=folderSteps200(full).map(([path,name])=>({name,tip:path,data:folderAt200(path)&&'data-folder200="'+esc(path)+'"'}))
  up=files111.path||above111()?'':null
 }else{
  let p=pathEnd200(which,view)
  if(p&&!p.a)p=data[p.parent]||p
  if(!p)return ''
  const code=code190(p,decimal200(view)),name=p.name||p.mark||p.idx||'Без имени',own=/[\p{L}\p{N}]/u.test(code||'')&&code!==name
  return '<b'+(p.uid===area?' class="area200"':'')+' title="'+esc((p.uid===area?'Показана только эта сборка\n':'')+[own?code:'',name].filter(Boolean).join(' · ')+'\nЩелчок — список сборок, колесо — следующая')+'">'+(own?'<span class="code200">'+esc(code)+'</span>':'')+'<span>'+esc(name)+'</span></b>'
 }
 const upTip=up==null?'Выше ничего нет':'На папку выше'
 return '<button type="button" class="plain up200" '+(up??'disabled')+' title="'+esc(upTip)+'" aria-label="'+esc(upTip)+'">..</button>'+
  steps.map((s,i)=>i===steps.length-1?'<b'+(s.uid&&s.uid===area?' class="area200"':'')+' style="--c200:'+s.name.length+'" title="'+esc(s.tip)+'" aria-current="location">'+(s.code&&s.code!==s.name?'<span class="code200">'+esc(s.code)+' · </span>':'')+esc(s.name)+'</b>':s.data?'<button type="button" class="plain'+(s.uid&&s.uid===area?' area200':'')+'" style="--c200:'+s.name.length+'" '+s.data+' title="'+esc(s.tip)+'">'+esc(s.name)+'</button>':'<span style="--c200:'+s.name.length+'" title="'+esc(s.tip)+'">'+esc(s.name)+'</span>').join('<i>›</i>')
}
// Only the colour of the side: a press must not rebuild the button it is on, the click would be lost.
function lightPath200(){
 for(const el of halves190.bar.querySelectorAll('.pathBox200'))el.classList.toggle('active200',!look.dock36||halves190.active===el.closest('[data-half190]').dataset.half190)
}
onSelect180(()=>paintPath200())
function paintPath200(){
 const bar=halves190?.bar
 if(!bar)return
 if(side200!==1)return inSide200(1,paintPath200)
 lightPath200()
 for(const el of bar.querySelectorAll('.pathCell200')){
  const which=el.closest('[data-half190]').dataset.half190,html=snapshot?.project&&root&&(which==='other'||look.dock36)?pathHtml200(which):''
  if(el.html200===html)continue
  // «..» pressed from the keyboard stays under the finger.
  const again=el.contains(document.activeElement)&&document.activeElement.matches('.up200')
  el.html200=html;el.innerHTML=html
  el.parentNode.classList.toggle('rootField200',!!html&&halfView200(which)!=='files')
  // A chain that does not fit shows its end: the current object matters most, «..» stays in sight.
  el.scrollLeft=el.scrollWidth
  if(again)el.querySelector('.up200:not(:disabled)')?.focus({preventScroll:true})
 }
}
