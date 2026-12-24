// Rows of the structure: the mini mode, the brackets of the subassemblies, the composition by a double click.
function keepsOpen111(r){return !!r&&!!r.a&&kind(r)==='Сборка'&&look.asmOpen111!==false}
// «Разделами» (tick in «Слои»): the assemblies are headings with the number of their rows, without a fill; colour marks the
// current row and the remarks only. On trial since 2026-12-22, look.sections200=false brings back the former look
// (css/23-sections200.css).
function sections200(){return layer200('sections200')}
function sectionCount200(r){
 if(!sections200()||!r.a)return ''
 let subs=0,rest=0
 for(const x of data)if(x.parent===r.id)x.a?subs++:rest++
 const word=(n,a,b,c)=>n+' '+(n%10===1&&n%100!==11?a:n%10>=2&&n%10<=4&&(n%100<10||n%100>=20)?b:c)
 const text=[subs&&word(subs,'сборка','сборки','сборок'),rest&&word(rest,'строка','строки','строк')].filter(Boolean).join(', ')
 return text?'<small class="count200">'+text+'</small>':''
}
// The number is always whole: without its letters («АШСД.») it looked lost to the user (2026-12-22). Only an empty one goes.
function shortCode200(html){return sections200()&&html==='—'?'':html}
function rowSize111(r){return isCompact80(r)?'compact77 ':look.rowsOpen80?'':'open111 '}
// A bracket runs beside the check boxes from a subassembly to the last row of its branch.
function brackets111(){
 const rows=[...$('rows').rows],off=look.brackets111===false||flat
 $('rows').classList.toggle('bracketed111',!off)
 if(off)return
 // An assembly shown alone (48-spec-notes200.js) starts the levels anew.
 const area=treeArea200(),from=area?modelDepth64(data[area.id]):0
 const level=rows.map(tr=>(tr.dataset.id!=null?+tr.dataset.depth:modelDepth64(data[+tr.dataset.owner42])+1)-from)
 rows.forEach((tr,i)=>{
  const next=level[i+1]??0,lines=[],depth=level[i]
  const line=(n,y,h)=>lines.push('linear-gradient(var(--bracket111),var(--bracket111)) '+n*4+'px '+y+'/2px '+h+' no-repeat')
  const tick=(n,y)=>lines.push('linear-gradient(var(--bracket111),var(--bracket111)) '+n*4+'px '+y+'/8px 2px no-repeat')
  // Level 1 is a subassembly of the product. The bracket of the whole product would span the table.
  for(let n=1;n<depth&&n<=3;n++){
   const last=next<=n
   line(n-1,'0',last?'50%':'100%')
   if(last||n===depth-1)tick(n-1,'50%')
  }
  if(depth>=1&&depth<=3&&next>depth){
   line(depth-1,'100%','50%');tick(depth-1,'50%')
  }
  // Only the image: the colour of the cell stays with the stylesheet, so the pinned column (22-halves.css) is not see-through.
  const cell=tr.cells[0].style
  cell.background='';cell.backgroundImage=lines.map(x=>x.replace(/ \S+ \S+\/\S+ \S+ no-repeat$/,'')).join(',')
  cell.backgroundPosition=lines.map(x=>x.match(/ (\S+ \S+)\/\S+ \S+ no-repeat$/)?.[1]||'0 0').join(',')
  cell.backgroundSize=lines.map(x=>x.match(/\/(\S+ \S+) no-repeat$/)?.[1]||'auto').join(',')
  cell.backgroundRepeat=lines.length?'no-repeat':''
 })
}
// The whole row of a subassembly responds, only letters and controls keep their own double click.
function overText111(e){
 const walker=document.createTreeWalker(e.target.closest('td')||e.target,NodeFilter.SHOW_TEXT),range=document.createRange()
 while(walker.nextNode()){
  if(!walker.currentNode.data.trim())continue
  range.selectNodeContents(walker.currentNode)
  for(const b of range.getClientRects())if(e.clientX>=b.left-6&&e.clientX<=b.right+6&&e.clientY>=b.top-1&&e.clientY<=b.bottom+1)return true
 }
 return false
}
function selectDirect111(r,add=false){
 if(!r?.a||flat||foldSet.has(r.id))return false
 const ids=shown.filter(x=>x.r.parent===r.id).map(x=>x.r.id)
 if(!ids.length)return false
 selected=new Set([...(add?selected:[]),...ids])
 picked=new Set([...selected].flatMap(id=>visibleCols().map(k=>id+'-'+k)))
 anchor=ids[0];originCell=null;sync()
 $('msg').textContent='Выбран состав · '+r.name+' · '+ids.length
 return true
}

// «Вхождение»: the wheel over the button goes through the assemblies one by one.
function bought111(r){return (buy==='Прочие'?other33(r):kind(r)===buy)&&inScope(r)}
function ownerOnly111(){
 const ids=[...(filters.owner44||[])].filter(id=>id!=='+')
 return ids.length===1?data.find(r=>r.uid===ids[0]):null
}
// Assemblies that have something to show in the current mode.
function ownerSteps111(nested=!!filters.owner44?.has('+')){
 const found=new Set()
 for(const r of data){
  if(specMode?!r.spw?.length:buy?!bought111(r):false)continue
  for(let p=specMode?r:data[r.parent];p;p=data[p.parent]){
   found.add(p)
   if(!nested)break
  }
 }
 return data.filter(r=>found.has(r))
}
function stepOwner111(dir){
 const nested=filters.owner44?.has('+'),list=[null,...ownerSteps111()],now=ownerOnly111()
 const next=list[(Math.max(0,list.indexOf(now))+dir+list.length)%list.length]
 if(next)filters.owner44=new Set([next.uid,...(nested?['+']:[])]);else delete filters.owner44
 if($('ownerPopup73')?.matches(':popover-open'))$('ownerPopup73').hidePopover()
 clearSelection();render();table.parentNode.scrollTop=0
}
{
 let last=0
 for(const id of ['owner44','dwOwners'])$(id).addEventListener('wheel',e=>{
  if(e.ctrlKey||!(e.deltaY||e.deltaX))return
  e.preventDefault();e.stopPropagation()
  if($(id).disabled||performance.now()-last<90)return
  last=performance.now()
  const dir=Math.sign(e.deltaY||e.deltaX)
  if(id==='owner44')stepOwner111(dir);else $(id).step111?.(dir)
 },{passive:false})
}

// Names of purchased parts are edited in «ПКИ», one value for all the uses of a part.
function canRename111(r){return buy==='ПКИ'&&r.items.every(x=>x.file&&inProject83(x))}
function buyName111(r){
 const changed=r.items.some(x=>propertyChanged(x,initial[x.id],'name'))
 const text='<span class="buyText111'+(changed?' changed':'')+'">'+esc(r.name)+'</span>'
 if(buy!=='ПКИ')return text
 return text+(canRename111(r)?'<button class="plain edit111" data-buy-name title="Изменить наименование" aria-label="Изменить наименование">'+icon('edit')+'</button>':'<span class="lock111" title="Файл библиотеки или другой папки. Наименование меняется там.">библиотека</span>')
}
function editBuyName111(button){
 const cell=button.closest('td'),r=$('buyRows').groups42[+cell.parentNode.dataset.buyRow]
 if(!r||!canRename111(r)||cell.querySelector('.inline111'))return
 const input=document.createElement('input')
 input.className='edit inline111';input.value=r.name;input.maxLength=250;input.setAttribute('aria-label','Наименование')
 cell.classList.add('editing111');cell.append(input)
 const close=()=>{input.removeEventListener('blur',lost);input.remove();cell.classList.remove('editing111')}
 const lost=()=>{if(document.hasFocus())close()}
 input.addEventListener('blur',lost)
 input.onkeydown=e=>{
  if(!['Enter','Escape'].includes(e.key))return
  e.preventDefault();e.stopPropagation()
  const name=input.value.trim()
  if(e.key==='Enter'&&!name){input.setCustomValidity('Введите наименование');input.reportValidity();return}
  close()
  if(e.key==='Enter'&&r.items.some(x=>x.name!==name)){
   applyEdit60(r.items,{name})
   $('msg').textContent='Наименование изменено · вхождений '+r.items.length+' · Запишите кнопкой «Применить изменения»'
  }
 }
 input.oninput=()=>input.setCustomValidity('')
 input.focus();input.select()
}
$('buyRows').addEventListener('dblclick',e=>{
 const button=e.target.closest('.buyText111')&&e.target.closest('td').querySelector('[data-buy-name]')
 if(button)editBuyName111(button)
})

// Right click on selected text or in a field: copy and paste.
const textTypes111=new Set(['text','search','number','url','email','tel'])
function textField111(t){
 const el=t.closest?.('input,textarea')
 return el&&!el.disabled&&(el.tagName==='TEXTAREA'||textTypes111.has(el.type))?el:null
}
async function copyField111(text,field,cut=false){
 try{
  if(field){field.focus();if(document.execCommand(cut?'cut':'copy'))return}
  await navigator.clipboard.writeText(text)
  if(field&&cut)document.execCommand('delete')
 }catch(error){modal('Не удалось скопировать','<p>'+esc(error.message)+'</p>')}
}
async function pasteText111(field){
 try{
  const {text}=await request('/clipboard',{})
  if(!field.isConnected)return
  field.focus()
  if(text)document.execCommand('insertText',false,field.tagName==='TEXTAREA'?text:text.replace(/[\r\n\t]+/g,' ').trim())
 }catch(error){$('msg').textContent='Не удалось вставить · '+error.message}
}
window.addEventListener('contextmenu',e=>{
 if(e.defaultPrevented||pop.contains(e.target))return
 // The search of «Папка проекта» has its own menu (26-files-menu.js).
 if(e.target.id==='query111'&&inFolder111())return
 // A line of the sheet has its own menu (57-sheet-menu200.js).
 if(e.target.closest?.('#spSheets150 [data-spgroup150]')&&!sheetText150(e.target))return
 const field=textField111(e.target)
 if(field){
  const some=field.selectionStart==null||field.selectionStart!==field.selectionEnd,locked=field.readOnly
  const row=e.target.closest(':is(#rows,#rows2) tr[data-id],#dwBody tr[data-copy]'),{clientX,clientY}=e
  const actions=[['Вырезать',()=>copyField111('',field,true),!some||locked],['Копировать',()=>copyField111('',field),!some],['Вставить',()=>pasteText111(field),locked],null,['Выделить всё',()=>{field.focus();field.select()},!field.value]]
  if(regKey200(field.dataset.spstamp150||''))actions.push(null,...regActs200(e,Math.floor((field.dataset.spstamp150-10000)/10)))
  const number=noticeCell200(field.dataset.spstamp150||'')&&noticeText200(field.value)
  if(number)actions.push(null,['Извещение '+number+'…',()=>noticeOfField200(field,number,e,false)])
  // The row has its own menu, the field covers it.
  if(row)actions.push(null,['Меню строки…',()=>(row.querySelector('.document69,.indexText63')||row.cells[1]).dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true,clientX,clientY}))])
  e.stopImmediatePropagation()
  return openMenu(e,'Текст',actions)
 }
 const chosen=getSelection(),text=chosen.toString()
 if(text.trim()&&chosen.containsNode(e.target,true)){
  e.stopImmediatePropagation()
  openMenu(e,'Текст',[['Копировать',()=>copyText111(text)]])
 }
},true)
