// «Папка проекта»: a typed or pasted path, and the jumps between a file and its row of «Структура».
// A path is absolute (D:\...\01 РКД\x.a3d) or from the top of the list (01 РКД\CDW). A file opens its folder with it chosen.
function fullPath111(x){return files111.folder+(x.path?'\\'+x.path:'')}
function relPath111(abs){
 const clean=String(abs||'').trim().replace(/^"+|"+$/g,'').replace(/\//g,'\\').replace(/\\+$/,'')
 if(!clean)return null
 if(!/^[a-z]:\\|^\\\\/i.test(clean))return {view:files111.view,path:clean.replace(/^\\+/,'')}
 const low=clean.toLowerCase()
 // The shown top first (it may be above the project), then the folder of the project.
 for(const [view,top] of [[files111.view,files111.folder],['',files111.base]]){
  const t=String(top||'').toLowerCase()
  if(t&&(low===t||low.startsWith(t+'\\')))return {view,path:clean.slice(t.length+1)}
 }
 return null
}
async function goPath111(abs){
 const at=relPath111(abs)
 if(!at)return folderNote111('Путь вне папки проекта · '+abs,true)
 if(at.view!==files111.view){files111.view=at.view;files111.open=new Set([''])}
 const file=/\.[^.\\]+$/.test(at.path)
 if(!file)return goFolder111(at.path)
 await goFolder111(upper111(at.path),at.path)
 toTop111(at.path)
}
// The file stands on the first line of the list (under the heads of the columns), as far as the list scrolls.
function toTop111(path){
 const box=$('fileList111'),el=box&&!looking111()&&box.querySelector('[data-file="'+CSS.escape(path)+'"]')
 if(!el)return
 box.scrollTop+=el.getBoundingClientRect().top-box.getBoundingClientRect().top-(box.querySelector('thead')?.offsetHeight||0)
}
// The path field: a click on the free part of the bar or Ctrl+L, Enter goes, Esc returns the buttons.
function editPath111(){
 const crumbs=$('fCrumbs111')
 if(!crumbs||$('fPathBox111'))return
 const box=document.createElement('input')
 box.id='fPathBox111';box.className='edit pathBox111';box.spellcheck=false
 box.value=files111.folder+(files111.path?'\\'+files111.path:'')
 box.title='Впишите или вставьте путь к папке или файлу · Enter — перейти · Esc — отмена'
 crumbs.hidden=true;crumbs.after(box);box.focus();box.select()
 const done=go=>{
  if(!box.isConnected)return
  const value=box.value;box.remove();crumbs.hidden=false
  if(go&&value.trim()&&value.trim()!==files111.folder+(files111.path?'\\'+files111.path:''))goPath111(value)
 }
 box.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter'){e.preventDefault();done(true)}else if(e.key==='Escape'){e.preventDefault();done(false)}}
 box.onblur=()=>done(false)
}
document.addEventListener('click',e=>{
 const crumbs=e.target.closest?.('#fCrumbs111')
 if(crumbs&&!e.target.closest('[data-go111]'))editPath111()
})
document.addEventListener('keydown',e=>{
 if(e.ctrlKey&&e.code==='KeyL'&&inFolder111()&&!$('workspace').hidden&&!document.querySelector('dialog[open]')){e.preventDefault();editPath111()}
},true)

// The row of «Структура» made from this file: the same path of the file.
function rowOfFile111(x){
 if(free111||!x||x.dir||!data?.length)return null
 const path=fullPath111(x).toLowerCase()
 return data.find(r=>r.file&&String(r.filename||'').toLowerCase()===path)||null
}
function toStructure111(r){
 folderMode111(false)
 reveal70(r)
}
// From a row to its file in «Папка проекта».
async function revealFile111(filename){
 if(!inFolder111())folderMode111(true)
 if(!files111.base){
  const tree=await ask111('tree')
  Object.assign(files111,{folder:tree.folder,base:tree.base,views:tree.views})
 }
 // The chip of another kind of files («Модели») would hide the drawing that is looked for.
 const only=lookFilter111()[2],name=baseName77(filename)
 const ext='.'+name.split('.').pop().toLowerCase()
 if(only&&!only(ext,{name,ext,path:filename})){files111Look().lookFilter=lookFilters111.find(f=>!f[2])[0];savePrefs()}
 await goPath111(filename)
 const at=relPath111(filename)
 if(at&&!files111.more&&!files111.items.some(x=>x.path.toLowerCase()===at.path.toLowerCase()))folderNote111('Файла нет в папке · '+name,true)
}
