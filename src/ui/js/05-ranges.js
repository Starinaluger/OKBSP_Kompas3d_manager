function rect(a,b){
let [ai,ak]=a.split('-'),[bi,bk]=b.split('-'),i=shown.findIndex(x=>x.r.id==ai),j=shown.findIndex(x=>x.r.id==bi),m=visibleCols().indexOf(ak),n=visibleCols().indexOf(bk)
if(i<0||j<0)return [b]
return shown.slice(Math.min(i,j),Math.max(i,j)+1).flatMap(x=>visibleCols().slice(Math.min(m,n),Math.max(m,n)+1).map(k=>x.r.id+'-'+k))
}
$('rows').onmousedown=e=>{
if(e.button||e.target.closest('button,input,select,tr.context,.ownerText'))return
let td=e.target.closest('[data-key]');if(!td)return
let key=td.dataset.key
if(!e.shiftKey||!originCell)originCell=key
let keep=e.ctrlKey?new Set(picked):new Set()
trail={keep,start:originCell}
picked=new Set([...keep,...rect(originCell,key)])
if(e.ctrlKey&&keep.has(key))picked.delete(key)
selectPicked()
}
function selectPicked(){selected=new Set([...picked].map(x=>Number(x.split('-')[0])));anchor=[...selected][0];sync()}
$('rows').onmouseover=e=>{let td=e.target.closest('[data-key]');if(trail&&td&&!td.closest('tr.context')&&e.buttons===1){picked=new Set([...trail.keep,...rect(trail.start,td.dataset.key)]);selectPicked()}}
window.addEventListener('mouseup',()=>trail=null)
window.addEventListener('blur',()=>trail=null)
function copyPickedCells122(){
 const keys=visibleCols(),rows=[],copiedColumns=new Set()
 for(const tr of $('rows').rows){
  const row=data[tr.dataset.id]
  if(!row||tr.classList.contains('context'))continue
  const values=new Map()
  for(const cell of tr.cells){
   const key=cell.dataset.key
   if(!picked.has(key))continue
   const column=key.slice(key.indexOf('-')+1)
   let text=cell.querySelector('input.note')?.value??cell.innerText
   if(column==='idx'){
    const code=look.decimal60?row.mark:filenameColumn(row)
    const name=cell.querySelector('[data-index-name63]')?row.name:''
    text=[code&&code!=='—'?code:'',name].filter(Boolean).join('-')||'—'
   }
   values.set(column,String(text??'').replace(/[\t\r\n]+/g,' ').trim())
   copiedColumns.add(column)
  }
  if(values.size)rows.push(values)
 }
 const columns=keys.filter(key=>copiedColumns.has(key))
 return rows.map(row=>columns.map(key=>row.get(key)??'').join('\t')).join('\r\n')
}
document.addEventListener('keydown',async e=>{
 if(e.defaultPrevented||!(e.ctrlKey||e.metaKey)||e.shiftKey||e.altKey||e.code!=='KeyC'||!picked.size||!$('rows').getClientRects().length||
    wide45||document.querySelector('dialog[open]')||document.activeElement?.closest('input,textarea,[contenteditable="true"]'))return
 if(getSelection()?.toString())return
 const text=copyPickedCells122()
 if(!text)return
 e.preventDefault()
 if(!await copyText111(text))noteStatus('Не удалось скопировать ячейки')
})
// Colour sets of the cell fill, eight colours in a row. The set is chosen in the settings.
const fillSets76={
 classic:['Прежний','ffffff e2e8f0 b9d8fa bbe9eb b9ebc6 fff3a8 ffd5b0 f8cede cdd5df 859bb4 7ab7f9 6bd0c8 86d581 ffe44d f6a36e ee8daa 364859 173854 1e6ac2 047d87 23815d e9aa16 d9561d a33565'],
 pastel:['Пастельный','f1f3f5 dce8f5 d8eeec dcefdc f6f0cf f8e3d0 f6dbe0 e6def3 cbd3dc b5d0ea b0dad6 b9ddb8 ebdfa0 efc7a5 eab7c1 cbbce6 9eabb8 8bb1d8 85c2bc 93c592 d9c777 e0a67c d88f9f a996d3'],
 earth:['Природный','f2ede4 e6dccb dfe3cf cfdccb cddad8 e8d3c2 e3c8bd d9cdd0 cdbfa8 c2a987 b3bb8c 93ab8a 8fb0ab cf9f7c c08a78 a98f98 8a7a66 8c6f4e 7d8650 5f7d5c 56807c a8683f 96564a 7a5f6c'],
 cool:['Холодный','eef2f6 dde7f2 d3e6ee d2ebe8 d9e0f3 e0dcf2 e8e0ee dfe5e9 bfcddb a9c4e2 9fcadb 9ad3cc aab8e4 b9aee0 cbb2d8 b4c2cb 7f94aa 6f9ccb 62a8c2 5fb3a9 7c8fce 9180c8 a883bd 869aa7']
}
function fillSet76(){return Object.hasOwn(fillSets76,look.fillSet76)?look.fillSet76:'classic'}
function fillPanel76(){
 return card74('Набор цветов для заливки','<p class="muted">Эти цвета предлагает окно «Заливка». Уже залитые ячейки свой цвет не меняют.</p>'+
  Object.entries(fillSets76).map(([k,[name,colors]])=>'<label class="set74"><span><input type="radio" name="fillSet76" value="'+k+'" '+(k===fillSet76()?'checked':'')+'> '+name+'</span><span class="strip76">'+colors.split(' ').map(c=>'<i style="--paint:#'+c+'"></i>').join('')+'</span></label>').join(''))
}
function fillDialog76(keys){
let colors=fillSets76[fillSet76()][1].split(' ')
modal('Заливка ячеек · '+keys.length,digitLegend200()+'<div class="palette">'+colors.map(c=>'<button type="button" data-color="#'+c+'" style="--paint:#'+c+'"></button>').join('')+'</div>'+
 setting74('Насыщенность','<span class="fill76"><input type="range" id="fillAlpha76" min="10" max="100" step="5" value="'+fillAlpha76()+'"><output>'+fillAlpha76()+' %</output></span>','Чем меньше, тем прозрачнее. Действует на все залитые ячейки сразу')+
 '<p class="muted">Набор цветов меняется в «Настройки» → «Оформление».</p><div class="line"><button type="button" id="erase">Без заливки</button><span class="grow"></span>Свой цвет <input id="custom" type="color" value="#ffeb78"></div>',()=>apply($('custom').value))
function apply(c){saveStep();keys.forEach(k=>{if(c)paint[k]=c;else delete paint[k]});persist();render();$('dlg').close()}
$('erase').onclick=()=>apply(null)
$('body').querySelector('.digits200').onclick=e=>{const b=e.target.closest('[data-digit200]');if(b){digitRows200([...new Set(keys.map(k=>+k.split('-')[0]))],digitColors200[b.dataset.digit200]?.[1]);$('dlg').close()}}
$('fillAlpha76').oninput=e=>{look.fillAlpha76=+e.target.value;e.target.nextElementSibling.value=e.target.value+' %';tintCells76()}
$('fillAlpha76').onchange=()=>savePrefs()
$('body').querySelectorAll('[data-color]').forEach(x=>x.onclick=()=>apply(x.dataset.color))
}
$('fill').onclick=()=>fillDialog76(picked.size?[...picked]:[...selected].flatMap(id=>visibleCols().map(k=>id+'-'+k)))
