 function badFields85(r){return r.error?[]:Object.keys(drawFields).filter(k=>drawFlag(r,k))}
 // The number of fields to check is shown as a red badge, so the text can go without it.
 function roughIssue87(r){return r.error||ignored33(r,'ra')?'':rough33(r).tip}
 // Corrected fields stay in the list of problems until the drawing is saved.
 function before95(r){return {...r,draft:r.original}}
 function listed95(r){return r.error?[]:Object.keys(drawFields).filter(k=>drawFlag(r,k)||r.draft[k]!==r.original[k]&&drawFlag(before95(r),k))}
 function listedRough95(r){return roughIssue87(r)||(r.draft.ra!==r.original.ra?roughIssue87(before95(r)):'')}
 function lostLink88(r){return !r.error&&r.reason===lostText88&&!off130('dw:link')}
 // Virtual positions (wire, glue…) of the assembly of this drawing whose number is not on a leader typed by hand.
 // КОМПАС cannot link a leader to them (no geometry), so the number is compared as text (docs/VIRTUAL.md).
 // A drawing read before leaders130 existed has no data: nothing is said until it is read again.
 function posMiss130(r){
  if(r.error||!r.leaders130||off130('dw:pos'))return []
  const owners=new Set(r.owners71||[]),free=new Set(r.leaders130.free.map(String))
  const own=initial.filter(x=>x.virtual46&&x.pos130&&owners.has(x.parent)&&!free.has(String(x.pos130)))
  return [...new Map(own.map(x=>[x.pos130+'|'+x.name,x])).values()]
 }
 function posText130(x,free){return 'Поз. '+x.pos130+' · '+x.name+' · на чертеже нет выноски с этим номером'+(free.length?' · вписаны вручную: '+free.join(', '):'')}
 function flags(r,counted=true){
  if(r.error)return r.error
  let n=counted?badFields85(r).length:0
  let why=counted?roughIssue87(r):''
  return [r.failed,r.lock,r.reason,why?'Ra · '+why:'',n?'Проверить полей · '+n:''].filter(Boolean).join(' · ')
 }
 function valueAt({i,g},k){
  let r=rows[i]
  if(k==='sheetFormat')return r.sheetFormat||'—'
  if(k==='ra')return rough33(r).text
  if(k==='pdf')return r.pdf33?pdf33Title(r.pdf33):'—'
  if(k==='stampMass')return r.stampMass||''
  if(k==='preview')return r.previewModel?.name||'—'
  if(k==='file')return r.file
  if(k==='idx')return [...indices[i]].join(' | ')
  if(k==='modified')return r.version?modifiedLabel(r):''
  if(k==='state')return [flags(r),skipped71(r)].filter(Boolean).join(' · ')
  if(k==='parent'||k==='path'){
   let route=g?.sources|| (g?[g]:[...owners[i]])
   return [...new Set(route.filter(x=>x.ids.has(i)&&relevant(x)).map(x=>k==='parent'?ownerText(x.chain.at(-1)):x.path))].join(' | ')
  }
  return r.draft[k]||''
 }
 function passes(p,k,f){
  if(k==='ra'){
   if(excluded71(rows[p.i],'ra')&&['need35','noSign','otherRa'].includes(f.mode))return false
   let a=currentRa35(rows[p.i])
   if(f.mode==='need35')return !!rough33(rows[p.i]).missing
   if(f.mode==='local35')return !!rows[p.i].locals35?.count
   if(f.values&&!f.values.has(valueAt(p,k)))return false
   if(f.mode==='noSign')return a?.created===false
   if(f.mode==='otherRa')return !!rough33(rows[p.i]).diff
   if(f.mode==='mixedRa')return !!a?.extra
   if(f.mode==='singleRa')return a?.created&&!a.extra
  }
  let r=rows[p.i],v=valueAt(p,k),target=drawCompare(drawTarget(r,k))
  if(f.values&&!f.values.has(v))return false
  switch(f.mode){
   case 'empty':return !excluded71(r,k)&&!r.error&&!drawCompare(v)
   case 'filled':return !!drawCompare(v)
   case 'warn':return !!flags(r)
   case 'diff':return !r.error&&drawFlag(r,k)==='Расхождение'
   case 'same':return !excluded71(r,k)&&!!target&&target===drawCompare(v)
   case 'changed':return r.draft[k]!==r.original[k]
   default:return true
  }
 }
 function updateLine(r,i){
  let message=flags(r),dirty=Object.keys(drawPatch(r)).length>0
  let saved=!dirty&&!!r.version&&savedDrawings.get(savedKey(r))===r.version
  for(let field of fieldMap[i]){
   let k=field.dataset.k,flag=drawFlag(r,k)
   if(field.value!==r.draft[k])field.value=r.draft[k]
   field.classList.toggle('warnField',!!flag);field.classList.toggle('dirtyField',propertyChanged(r.draft,r.original,k))
   if(field.nextElementSibling?.matches('.dwSource'))field.nextElementSibling.hidden=!flag&&r.draft[k]===r.original[k]
   const pair=flag==='Расхождение'?pairText80(drawTarget(r,k),r.draft[k]):null,source=field.nextElementSibling
   field.delta77=pair?pair[1]:''
   if(source?.matches('.dwSource')&&drawTarget(r,k)){source.innerHTML='<span>'+(pair?pair[0]:esc(drawTarget(r,k)))+'</span><b>'+(drawCompare(drawTarget(r,k))===drawCompare(r.draft[k])?'✓':'↑')+'</b>'}
   field.title=excluded71(r,k)?'Не проверялось · слой исключён':[r.lock,flag,drawTarget(r,k)?'В модели '+drawTarget(r,k):''].filter(Boolean).join(' · ')
   if(k==='mat'){
    field.title=[r.draft.mat,field.title].filter(Boolean).join(' · ')
   }
  }
  for(let tr of copies[i]){
   tr.classList.toggle('dwEdited',dirty);tr.classList.toggle('dwSaved',saved)
   tr.querySelector('.dwCheck').title=dirty?'Есть несохранённые правки':saved?'Сохранено в этом сеансе':''
   const title69=tr.querySelector('.name69')
   if(title69){
    if(!title69.querySelector('.edit86'))title69.innerHTML=nameLines86(r)
    title69.title=(r.draft.name||r.model?.name||'—')+(drawFlag(r,'name')==='Расхождение'?' · В модели '+drawTarget(r,'name'):'')
    title69.closest('td').classList.toggle('pending69',propertyChanged(r.draft,r.original,'name'))
   }
   let badge=tr.querySelector('.dwChange');if(badge)badge.textContent=dirty?'Изменено':saved?'Сохранено':''
   tr.querySelectorAll('.dwDecimal').forEach(el=>el.textContent=r.draft.mark||'—')
   let roughButton=tr.querySelector('.ra35')
   if(roughButton)roughButton.outerHTML=raCell35(r)
   let mass=tr.querySelector('.dwMass');if(mass)mass.textContent=r.stampMass||'—'
   compactLine71(tr,r,savedKey(r))
   tr.title=skipped71(r)
   tr.dataset.warn=message?'1':'0'
   const bad=badFields85(r),typos=typos130(i),list=[...bad.map(k=>drawFields[k]+' · '+drawFlag(r,k)+(drawTarget(r,k)?' · В модели '+drawTarget(r,k):'')),...typos.map(t=>'Опечатка? · '+typoNames130[t.k]+' · '+t.word+(t.fix?' → '+t.fix:'')),...posMiss130(r).map(x=>posText130(x,r.leaders130.free))].join('\n'),rough=roughIssue87(r),lost=lostLink88(r),count=bad.length+Number(!!rough)+Number(lost)+typos.length+posMiss130(r).length
   const mark85=tr.querySelector('.document69>.count85')
   const fixed=!count&&!!(listed95(r).length||listedRough95(r)),shown85=count||'✓'
   if(mark85){mark85.hidden=!count&&!fixed;mark85.textContent=shown85;mark85.title=[fixed?'Исправлено, ещё не записано в чертёж':'',lost?r.reason:'',list,rough?'Шероховатость · '+rough:'','Щелчок — посмотреть и исправить'].filter(Boolean).join('\n')}
   tr.querySelectorAll('.dwProblem').forEach(el=>{
    el.textContent=flags(r,false)
    if((count||fixed)&&!el.closest('.file42'))el.insertAdjacentHTML('afterbegin','<button type="button" class="plain count85" data-problems87>'+shown85+'</button>')
    el.title=[message,skipped71(r),list].filter(Boolean).join('\n')
   })
  }
 }
 let sort=view?.sort||{key:'',dir:1}
 if(['tt','parent','path','sheetFormat'].includes(sort.key))sort={key:'',dir:1}
 const collator=new Intl.Collator('ru',{numeric:true,sensitivity:'base'})
