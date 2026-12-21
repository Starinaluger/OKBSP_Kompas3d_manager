// Проверка «СП ↔ СБ» (только чтение): меню строки спецификации → POST /specCheck160 (18-spec-check.py).
const specKinds160={nodraw:'Нет чертежа',partial:'Прочитано не всё',nolead:'Нет выноски',ghost:'Лишняя выноска',free:'Ручная выноска',sheet:'СП на листе',dup:'Повтор позиции',twice:'Несколько выносок'}
async function specCheck160(key){
 modal('Проверка СП ↔ СБ','<p class="muted">Читаю спецификацию и сборочный чертёж…</p>',null)
 try{
  const r=await request('/specCheck160',{spw:key})
  const head='<p class="muted">'+esc(r.spw)+' · строк '+r.rows+', с позицией '+r.numbered+(r.drawings.length?'<br>'+r.drawings.map(d=>esc(d.file)+' · выносок '+d.leaders+(d.sheet?' · СП на листе '+d.sheet+' строк':' · СП на листе нет')).join('<br>'):'')+
   '<br>Проверено сохранённое состояние файлов. Если сборку меняли, откройте СП и чертёж в КОМПАСе, перестройте и сохраните.</p>'
  const body=r.issues.length?r.issues.map(x=>'<div class="line specCheck160 '+(x.kind==='twice'?'muted':'')+'"><b>'+esc(specKinds160[x.kind]||x.kind)+'</b> · '+esc(x.text)+'</div>').join(''):'<p>Расхождений нет.</p>'
  if($('heading').textContent==='Проверка СП ↔ СБ')$('body').innerHTML=head+body
 }catch(error){if($('heading').textContent==='Проверка СП ↔ СБ')$('body').innerHTML='<p class="bad">'+esc(error.message)+'</p>'}
}
