// Проверка «СП ↔ СБ» (только чтение): меню строки спецификации → POST /specCheck160 (18-spec-check.py).
const specKinds160={asm:'Сборка',apart:'Не сравнено',nodraw:'Нет чертежа',partial:'Прочитано не всё',nolead:'Нет выноски',ghost:'Лишняя выноска',free:'Ручная выноска',sheet:'СП на листе',dup:'Повтор позиции',twice:'Несколько выносок'}
// Rows typed in the specification by hand are not a remark (18-spec-origin.py).
const ownList200=own=>own?.length?'<p class="muted">Только в СП, это нормально · '+own.length+': '+own.map(esc).join('; ')+'</p>':''
async function specCheck160(key){
 modal('Проверка СП ↔ СБ','<p class="muted">Читаю спецификацию и сборочный чертёж…</p>',null)
 try{
  const r=await request('/specCheck160',{spw:key})
  const head='<p class="muted">'+esc(r.spw)+' · строк '+r.rows+', с позицией '+r.numbered+(r.drawings.length?'<br>'+r.drawings.map(d=>esc(d.file)+' · выносок '+d.leaders+(d.sheet?' · СП на листе '+d.sheet+' строк':' · СП на листе нет')).join('<br>'):'')+
   '<br>Проверено сохранённое состояние файлов. Если сборку меняли, откройте СП и чертёж в КОМПАСе, перестройте и сохраните.</p>'
  const body=r.issues.length?r.issues.map((x,i)=>'<button type="button" class="plain line specCheck160 '+(x.kind==='twice'?'muted':'')+'" data-place160="'+i+'" title="Показать это место на листе СП и на чертеже"><b>'+esc(specKinds160[x.kind]||x.kind)+'</b> · '+esc(x.text)+'</button>').join(''):'<p>Расхождений нет.</p>'
  if($('heading').textContent==='Проверка СП ↔ СБ'){
   $('body').innerHTML=head+body+ownList200(r.own)
   const owner=specList181().get(key),list=r.issues.map(x=>({...x,level:x.kind==='twice'?'info':['free','apart','partial'].includes(x.kind)?'warn':'error'}))
   for(const b of $('body').querySelectorAll('[data-place160]'))b.onclick=()=>{$('dlg').close();openPlace200(owner,list,+b.dataset.place160,[],()=>specCheck160(key))}
  }
 }catch(error){if($('heading').textContent==='Проверка СП ↔ СБ')$('body').innerHTML='<p class="bad">'+esc(error.message)+'</p>'}
}
