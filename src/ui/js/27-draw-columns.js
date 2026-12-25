// The buttons of the columns above the table of the drawings. Which of them are shown is chosen in the settings.
const quickDefault111=['preview','name','mat','stampMass','ra','first',drawCode200,'tt','parent','modified','state']
const quickBar111=document.createElement('div')
quickBar111.id='quickCols111'
quickBar111.setAttribute('role','group')
quickBar111.setAttribute('aria-label','Столбцы чертежей')
dwPanel.insertBefore(quickBar111,dwPanel.querySelector('.split36'))
function quickKeys111(){return (Array.isArray(look.dwQuick111)?look.dwQuick111:quickDefault111).filter(k=>Object.hasOwn(drawTitles,k))}
function drawQuick111(){
 quickBar111.hidden=look.dwQuickOff111===true
 quickBar111.innerHTML=quickKeys111().map(k=>{
  const on=drawKeys.includes(k),last=on&&drawKeys.length===1
  return '<button type="button" data-quick111="'+k+'" aria-pressed="'+on+'"'+(last?' disabled':'')+' title="'+(last?'Последний столбец скрыть нельзя':on?'Скрыть столбец':'Показать столбец')+'">'+drawTitles[k]+'</button>'
 }).join('')+'<button type="button" class="plain" id="quickSetup111" title="Выбрать кнопки столбцов" aria-label="Выбрать кнопки столбцов">'+icon('sliders')+'</button>'
}
// A column returns to the place where it was.
function toggleQuick111(k){
 const order=Array.isArray(look.dwOrder111)?look.dwOrder111.slice():[]
 if(drawKeys.includes(k)){
  look.dwOrder111=[...drawKeys,...order.filter(x=>!drawKeys.includes(x))]
  look.dwAfter111={...look.dwAfter111,[k]:drawKeys.slice(0,drawKeys.indexOf(k))}
  return $('dwHead').column106.hide(k)
 }
 const before=look.dwAfter111?.[k]||drawDefault.slice(0,Math.max(0,drawDefault.indexOf(k)))
 const at=before.length||k==='file'?Math.max(-1,...before.map(x=>drawKeys.indexOf(x)))+1:drawKeys.length
 const keys=drawKeys.slice();keys.splice(at,0,k)
 $('dwHead').column106.set(keys)
 $('dwHead').querySelector('[data-col="'+k+'"]')?.scrollIntoView({block:'nearest',inline:'nearest'})
}
function chooseQuick111(){
 const shown=new Set(quickKeys111())
 modal('Кнопки столбцов чертежей','<p class="muted">Отмеченные столбцы получат кнопку над таблицей.</p><div id="quickChoices111">'+Object.keys(drawTitles).filter(k=>k!=='mark').map(k=>'<label class="option"><input type="checkbox" value="'+k+'" '+(shown.has(k)?'checked':'')+'> '+drawTitles[k]+'</label>').join('')+'</div>',()=>{
  look.dwQuick111=[...document.querySelectorAll('#quickChoices111 input:checked')].map(e=>e.value)
  savePrefs();drawQuick111()
 },'Сохранить')
}
quickBar111.onclick=e=>{
 if(e.target.closest('#quickSetup111'))return chooseQuick111()
 const k=e.target.closest('[data-quick111]')?.dataset.quick111
 if(k)toggleQuick111(k)
}
drawQuick111()
