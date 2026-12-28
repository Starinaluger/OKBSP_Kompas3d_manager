function clearSelection(){specChoice200.delete(selected);selected.clear();picked.clear();originCell=null;anchor=null}
function filterValue(r,k){
 if(k==='idx'&&look.decimal60)return r.mark||'—'
 if(k==='mat')return String(r.mat||'—')
 if(k==='type'&&suppressed(r))return 'Погашенные'
 if(k==='type'&&/\[прочие\]/iu.test((r.filename||'').split(/[\\/]/).pop()))return '[ПРОЧИЕ]'
 return value(r,k)
}
function mass34(v){return Math.round(v*1000)/1000}
function massPass34(r,f){
 let {min,max,blank}=f.bounds
 if(!Number.isFinite(r.mass))return blank
 let m=mass34(r.mass)
 return m>=min&&(max===null||m<=max)
}
function massFilter34(){
 let values=data.map(x=>x.mass).filter(Number.isFinite),limit=values.reduce((m,x)=>Math.max(m,mass34(x)),0)
 let old=filters.mass?.bounds
 let low=Math.min(old?.min||0,limit),high=Math.min(old?.max??limit,limit)
 let useLog=limit>500,steps=100000
 const pos=n=>!limit?0:Math.round(steps*(useLog?Math.log1p(n)/Math.log1p(limit):n/limit))
 const val=n=>mass34(useLog?Math.expm1(n/steps*Math.log1p(limit)):n/steps*limit)
 let print=n=>String(n).replace('.',',')
 let label=n=>n.toLocaleString('ru',{maximumFractionDigits:1})+' г'
 modal('Фильтр · Масса, г','<div id="mass34"><div class="mInputs"><label>От, г<input id="mLo" class="edit" inputmode="decimal"></label><span>—</span><label>До, г<input id="mHi" class="edit" inputmode="decimal"></label></div><div class="mTrack" id="mTrack"><i></i><input aria-label="Минимальная масса" type="range" min="0" max="'+steps+'" id="mA"><input aria-label="Максимальная масса" type="range" min="0" max="'+steps+'" id="mB"></div><div class="mLabels"><span>0 г</span><span>'+label(limit)+'</span></div><p class="muted">'+(useLog?'Шкала растянута для лёгких деталей. ':'')+'Границы включены. Точность до 0,001 г.</p><label class="option"><input id="mBlank" type="checkbox" '+(old?.blank?'checked':'')+'> Включить позиции без массы ('+(data.length-values.length)+')</label><b id="mCount"></b><div class="line"><button type="button" class="plain" id="hide">Скрыть столбец</button><button type="button" class="plain" id="remove">Снять фильтр</button></div></div>',()=>{
  if(!read())return false
  let blank=$('mBlank').checked
  if(low===0&&high===limit&&(blank||values.length===data.length))delete filters.mass
  else{
   let bounds={min:low,max:high===limit?null:high,blank}
   filters.mass=Object.assign(new Set([JSON.stringify(bounds)]),{bounds})
  }
  clearSelection();render()
 },'Применить')
 let a=$('mA'),b=$('mB'),track=$('mTrack'),lo=$('mLo'),hi=$('mHi')
 a.disabled=b.disabled=!limit
 function draw(write){
  if(write){lo.value=print(low);hi.value=print(high)}
  a.value=pos(low);b.value=pos(high)
  a.setAttribute('aria-valuetext',label(low));b.setAttribute('aria-valuetext',label(high))
  let p=pos(low)/steps,q=pos(high)/steps
  track.style.setProperty('--from',100*p+'%');track.style.setProperty('--to',100*q+'%')
  a.style.zIndex=p+q>1?'3':'2';b.style.zIndex=p+q>1?'2':'3'
  let bounds={min:low,max:high,blank:$('mBlank').checked}
  $('mCount').textContent='В диапазоне · '+data.filter(r=>massPass34(r,{bounds})).length+' из '+data.length+' позиций проекта'
  $('error').textContent='';$('ok').disabled=false
 }
 function read(){
  let parse=t=>{let v=t.value.replace(/\s/g,'').replace(',','.');return /^(?:\d+(?:\.\d{0,3})?|\.\d{1,3})$/.test(v)?Number(v):NaN}
  let l=parse(lo),h=parse(hi)
  if(!(l>=0&&l<=h&&h<=limit)){
   $('ok').disabled=true;$('error').textContent='Укажите диапазон от 0 до '+label(limit)+' по возрастанию.';return false
  }
  low=l;high=h;draw(false);return true
 }
 a.oninput=()=>{low=Math.min(val(+a.value),high);draw(true)}
 b.oninput=()=>{high=Math.max(val(+b.value),low);draw(true)}
 track.onpointerdown=e=>{
  if(e.target!==track||e.button!==0||!limit)return
  let rect=track.getBoundingClientRect(),at=Math.max(0,Math.min(steps,Math.round((e.clientX-rect.left-9)/(rect.width-18)*steps)))
  let t=at<(pos(low)+pos(high))/2?a:b;t.value=at;t.oninput()
 }
 lo.oninput=hi.oninput=$('mBlank').onchange=read
 $('remove').onclick=()=>{delete filters.mass;clearSelection();$('dlg').close();render()}
 $('hide').onclick=()=>{$('dlg').close();hideCol('mass')}
 draw(true)
}

function structureSpw200(){return look.docsSpw200!==false}
function structurePdfs200(r){
 const pdfs=r?.pdf||[]
 if(structureSpw200())return pdfs
 const linked=new Set(Object.values(snapshot.specPdf||{}))
 return pdfs.filter(key=>!linked.has(key)&&!specPage200({r,key,pdf:true}))
}
function filterBox(k){
if(k==='mass')return massFilter34()
if(k==='parentName')return ownerFilter33()
const list=[...new Set(k==='modified'?data.slice().sort((a,b)=>(modifiedTime(b)??-Infinity)-(modifiedTime(a)??-Infinity)).map(modifiedLabel):data.map(r=>filterValue(r,k)))]
if(k==='type'&&!list.includes('ИЗВ'))list.push('ИЗВ')
if(k!=='modified')list.sort((a,b)=>a.localeCompare(b,'ru',{numeric:true}))
const spw=k==='docs'?'<label class="option"><input id="showSpw200" type="checkbox" '+(structureSpw200()?'checked':'')+'> SPW · Спецификации</label>':''
modal('Фильтр · '+cols[k][0],spw+'<button type="button" class="plain" id="hide">Скрыть столбец</button><input class="edit" id="find"  placeholder="Поиск значений"><div class="line" style="justify-content:space-between;margin:6px 0"><label class="option"><input type="checkbox" id="every">Все видимые</label><button type="button" class="plain" id="remove">Снять фильтр</button></div><div id="options">'+list.map((v,i)=>'<label><input type="checkbox" value="'+i+'" '+(!filters[k]||filters[k].has(v)?'checked':'')+'>'+(k==='color'?'<i class="swatch" style="background:'+v+'"></i>':'')+esc(v)+'</label>').join('')+'</div>',()=>{
let s=new Set(visible().filter(x=>x.checked).map(x=>list[x.value]))
if(!s.size){$('error').textContent='Выберите значение';return false}
if(s.size===list.length)delete filters[k];else filters[k]=s
if(k==='docs'&&$('showSpw200').checked!==structureSpw200()){
 look.docsSpw200=$('showSpw200').checked
 savePrefs()
}
clearSelection();render()
})
let items=[...$('options').querySelectorAll('input')],visible=()=>items.filter(x=>!x.parentNode.hidden)
function tally(){let li=visible(),n=li.filter(x=>x.checked).length;$('every').checked=n===li.length;$('every').indeterminate=n>0&&n<li.length}
$('find').oninput=()=>{items.forEach(x=>{const value=list[x.value],query=$('find').value.toLowerCase();x.parentNode.hidden=!value.toLowerCase().includes(query)&&!(k==='mat'&&materialShort60(value).toLowerCase().includes(query))});tally()}
$('options').onchange=tally;$('every').onchange=()=>{visible().forEach(x=>x.checked=$('every').checked);tally()};tally()
$('hide').onclick=()=>{$('dlg').close();hideCol(k)}
$('remove').onclick=()=>{
 delete filters[k]
 if(k==='docs'&&!structureSpw200()){delete look.docsSpw200;savePrefs()}
 clearSelection();$('dlg').close();render()
}
}
$('clear').onclick=()=>{filters={};$('query').value='';clearSelection();renderOwn200()}
$('layout').onclick=()=>{order=defaultOrder132();width=defaults();persist();render()}
let filterClosed=new Set(),filterSig='',foldSet=closed
