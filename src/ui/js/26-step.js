let stepFolder111=null
function stepToPart111(){
 const list=chosen111().filter(isStep111),stem=x=>x.name.slice(0,-x.ext.length)
 if(!list.length)return
 const dirs=['',...files111.dirs.slice().sort((a,b)=>a.localeCompare(b,'ru',{numeric:true}))]
 const here=stepFolder111?.project===ctx111()&&dirs.includes(stepFolder111.path)?stepFolder111.path:files111.path
 const row=d=>'<label style="--depth111:'+(d?d.split('\\').length:0)+'" data-dir="'+esc(d.toLowerCase())+'" title="'+esc(d||files111.folder)+'"><input type="radio" name="step111" value="'+esc(d)+'" '+(d===here?'checked':'')+'>'+folderIcon76+'<span>'+esc(d?d.split('\\').pop():files111.name)+'</span></label>'
 modal(list.length===1?'Преобразовать в деталь':'Преобразовать в детали · '+list.length,
  (list.length===1?'<label>Имя детали<input class="edit" type="text" id="stepName111" maxlength="240" value="'+esc(stem(list[0]))+'"></label>':'<div class="review stepList111">'+list.map(x=>'<p>'+esc(stem(x))+'.m3d</p>').join('')+'</div>')+
  '<div class="stepHead111"><b>Куда положить</b><input class="edit" type="search" id="stepFind111" placeholder="Найти папку" aria-label="Найти папку"></div><div id="stepDirs111">'+dirs.map(row).join('')+'</div>'+
  '<p class="muted">STEP останется на месте.</p>',()=>{
  const target=document.querySelector('#stepDirs111 input:checked')?.value,name=$('stepName111')?.value.trim()
  if(target==null){$('error').textContent='Выберите папку';return false}
  if($('stepName111')&&!name){$('error').textContent='Введите имя детали';return false}
  const items=list.map(x=>({path:x.path,name:name||stem(x)}))
  stepFolder111={project:ctx111(),path:target}
  setTimeout(()=>task('Преобразую STEP в деталь…',async()=>{
   const result=await ask111('step',{target,items})
   if(result.done.length){
    await goFolder111(target,result.done[0].path)
    files111.sel=new Set(result.done.map(x=>x.path));markFiles111()
    const x=result.done[0]
    folderNote111(result.done.length>1?'Создано деталей · '+result.done.length:'Деталь создана · тел '+x.bodies+(x.inner?' · вложенных компонентов '+x.inner:''))
   }
   if(result.errors.length)modal('Не всё преобразовано','<div class="review">'+result.errors.map(x=>'<p class="err">'+esc(x)+'</p>').join('')+'</div>')
  }),0)
 },'Преобразовать')
 $('stepFind111').oninput=e=>{const q=e.target.value.trim().toLowerCase();for(const el of $('stepDirs111').children)el.hidden=!!q&&!el.dataset.dir.includes(q)}
 $('stepDirs111').querySelector('input:checked')?.scrollIntoView({block:'nearest'})
}
function isStep111(x){return ['.step','.stp'].includes(x.ext)}
