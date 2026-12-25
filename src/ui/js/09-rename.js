 function fileMode70(mode){
  look.drawFull70=mode==='full'
  look.drawDecimal69=mode==='decimal'
  savePrefs();build()
 }
 $('dwHead').refreshFile70=build
 $('dwBody').prints112=()=>[...eligibleDrawings()].filter(i=>checked.has(i)).map(i=>({name:rows[i].file,key:rows[i].pdf33}))
 // Used by the menu of a column.
 $('dwHead').column106={
  sort:()=>sort,
  setSort(key,dir){sort={key,dir};build();dwGrid.scrollTop=0},
  hide:k=>commit(drawKeys.filter(x=>x!==k)),
  set:commit
 }
 function rename70(r,mode){
  if(pending().length||diffs().length)return modal('Есть изменения','Сначала примените или отмените правки текущего проекта.')
  const models=[...new Set(r.links||[])]
  const manual=mode==='manual',reverse=mode==='toModel'
  const stem=path=>path.split(/[\\/]/).pop().slice(0,-4)
  const selector=manual?'<input type="text" style="width:100%" id="stem70" required value="'+esc(stem(r.file))+'">':
   '<select id="model70" required style="width:100%">'+(models.length>1?'<option value="">Выберите связанную модель</option>':'')+models.map(path=>'<option value="'+esc(path)+'">'+esc(path)+'</option>').join('')+'</select>'
  modal(reverse?'Переименовать модель':'Переименовать чертёж','<div style="overflow-wrap:anywhere">'+esc(snapshot.files[r.key])+'</div><p>'+selector+'</p><p id="target70" style="overflow-wrap:anywhere"></p>Ссылки проверяются в пределах проекта. PDF останется под старым именем. <label class="option"><input type="checkbox" id="replace70"> Заменить файл, если имя уже занято</label>',()=>{
   const args={mode,key:r.key,version:r.version,model:$('model70')?.value,stem:$('stem70')?.value,replace:$('replace70')?.checked||false}
   const payload={stamp:snapshot.stamp,root:root.filename,changes:[],drawingRename:args}
   setTimeout(()=>task('Переименовываю файл и проверяю ссылки…',async()=>{
    $('dwBody').keepView77()
    const kept=drawingViews77.get(sid),known=new Set(rows.map(x=>x.key))
    const result=await request('/apply',payload)
    loadMappedSnapshot(result)
    drawingMode(false)
    const items=await readDrawings77()
    // A renamed drawing gets a new key. Its mark, colours and folding move to that key.
    const added=items.filter(x=>!known.has(x.key)),key=items.some(x=>x.key===r.key)?r.key:added.length===1?added[0].key:''
    if(key&&key!==r.key){
     for(const map of [look.check42,look.drawingPaint,look.drawingChecksOff133])if(map?.[r.key]){map[key]=map[r.key];delete map[r.key]}
     if(compact71.has(savedKey(r)))compact71.add(savedKey({key}));seen111.add(savedKey({key}))
     savePrefs()
    }
    if(key)kept.checked.add(key)
    const fresh=items.find(x=>x.key===key)
    for(const f of Object.values(kept.filters))if(fresh&&f.values?.has(r.file))f.values.add(fresh.file)
    kept.focus=key
    await showDrawings(items)
    if(result.noteWarning)modal('Переименование выполнено',esc(result.noteWarning))
    else noteStatus('Файл переименован · резервная копия '+result.backup)
   }),0)
  },'Переименовать')
  const field=$(manual?'stem70':'model70')
  field.oninput=()=>{
   const path=field.value.trim()
   $('target70').textContent=path?'Новое имя · '+(manual?path+'.cdw':reverse?stem(r.file)+path.slice(-4):stem(path)+r.file.slice(-4)):''
  }
  field.oninput()
 }
 function locate70(line){
  const r=rows[+line.dataset.copy]
  const links=new Set((r.links||[]).map(x=>x.toLowerCase()))
  let matches=data.filter(x=>x.file&&(links.size?links.has(x.filename.toLowerCase()):x.docs.includes(r.key)))
  if(!matches.length)return modal('Структура','Модель не найдена в текущей структуре.')
  const local=matches.filter(x=>line.viewerOwners?.includes(x.parent))
  if(local.length)matches=local
  const exact=matches.filter(x=>x.file===r.previewModel?.file&&x.emb===r.previewModel?.emb)
  if(exact.length)matches=exact
  if(matches.length===1)return reveal70(matches[0])
  modal('Выберите вхождение','<select id="entry70" style="max-width:100%">'+matches.map(x=>{
   const route=[]
   for(let p=x;p;p=data[p.parent])route.unshift(p.idx||p.name)
   return '<option value="'+x.id+'">'+esc(route.join(' › '))+'</option>'
  }).join('')+'</select>',()=>reveal70(data[+$('entry70').value]),'К модели')
 }

