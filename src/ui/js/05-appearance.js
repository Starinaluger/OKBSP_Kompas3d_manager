const types64={
 root:['Главная сборка','СБ','#d4efeb','#275a55','#173b39','#cde7e2'],
 sub:['Подсборка','Под','#cbe3f1','#334f62','#243d52','#d8e6f4'],
 part:['Деталь','Дет','#97d8bd','#244b3e','#214635','#d8ebdf'],
 fastener:['Крепёж','Крепёж','#e3c4e7','#513c56','#553659','#ead8eb'],
 bought:['Покупное / стандартное изделие','ПКИ','#ead8a9','#504632','#584728','#f2e7ca'],
 spec:['Спецификация','SPW','#bde3e1','#334d51','#285057','#d9ecee'],
 other:['Прочие','Проч.','#d0d4db','#424650','#404956','#e1e5eb'],
 virtual:['Виртуальная','Вирт.','#c5cce0','#40485d','#384666','#e1e7f6']
}
const assemblyLabels64={root:'Главная сборка',sub:'Подсборки 1-го уровня',deep:'Подсборки 2-го уровня и глубже'}
const swatches64={dark:['#205b54','#345259','#383e43','#344f70','#4e405f','#364d48'],light:['#bedcd6','#c4dadd','#d6dfe8','#cadced','#ded4e8','#cbded2']}
function typeKey64(row){
 if(row.virtual46)return 'virtual'
 if(row.a&&row.parent===null)return 'root'
 if(/\[прочие\]/iu.test(row.filename||''))return 'other'
 return {'ПКИ':'bought','Крепёж':'fastener','Спецификация':'spec'}[kind(row)]||(row.a?'sub':'part')
}
function defaultTypeColor64(key,mode=dark){
 const entry=types64[key]
 return {fg:entry[mode?2:4],bg:entry[mode?3:5]}
}
function safeColor64(value,fallback){return /^#[\da-f]{6}$/i.test(value||'')?value:fallback}
function badge64(key,caption=look.typeLabels60?.[key]||types64[key][1],colors){
 const base=defaultTypeColor64(key)
 const fg=colors?safeColor64(colors.fg,base.fg):'var(--type-'+key+'-fg64)'
 const bg=colors?safeColor64(colors.bg,base.bg):'var(--type-'+key+'-bg64)'
 return '<span class="tag typeBadge64" title="'+esc(types64[key][0])+'" style="--type-fg64:'+fg+';--type-bg64:'+bg+'">'+esc(caption)+'</span>'
}
function appearancePanels64(){
 const swatches=swatches64[dark?'dark':'light']
 const picker=(id,label)=>'<input type="color" class="swatchInput64" id="'+id+'" aria-label="'+esc(label)+'" title="'+esc(label)+'">'
 const rows=Object.entries(assemblyLabels64).map(([key,title])=>'<div class="assemblySetting64"><span>'+title+'</span><div class="swatches64">'+swatches.map(color=>'<button type="button" class="swatch64" data-tone64="'+key+'" data-color64="'+color+'" style="--swatch64:'+color+';--swatch-ink:'+ink(color)+'" title="'+color+'" aria-label="'+color+'" aria-pressed="false"></button>').join('')+'</div><label class="chosenSwatch64">'+picker('tone_'+key,title)+'<output id="hex64_'+key+'"></output></label></div>').join('')
 const typeRows=Object.entries(types64).map(([key,entry])=>'<tr><th scope="row">'+entry[0]+'</th><td><input class="edit typeText64" id="type64_'+key+'" maxlength="24" aria-label="Подпись · '+entry[0]+'"></td><td>'+picker('fg64_'+key,'Цвет текста · '+entry[0])+'</td><td>'+picker('bg64_'+key,'Цвет фона · '+entry[0])+'</td><td id="badge64_'+key+'"></td></tr>').join('')
 return '<div class="appearance64 card74"><h4>Сборки и типы компонентов</h4><nav class="segments64" aria-label="Оформление компонентов"><button type="button" id="assemblyTab64" aria-pressed="true" class="active">Цвета сборок</button><button type="button" id="typeTab64" aria-pressed="false">Типы компонентов</button></nav><section id="assemblyPanel64">'+rows+'<div class="sampleTitle66">Предпросмотр</div><div class="assemblyPreview64" id="assemblyPreview64"></div><div class="actions74"><button type="button" id="resetAssembly64">По умолчанию</button></div></section><section id="typePanel64" hidden><table class="typeTable64"><thead><tr><th>Тип компонента</th><th>Обозначение</th><th>Цвет текста</th><th>Цвет фона</th><th>Предпросмотр</th></tr></thead><tbody>'+typeRows+'</tbody></table><div class="actions74"><button type="button" id="resetTypes64">По умолчанию</button></div></section></div>'
}
function bindAppearance64(paletteDefaults,preview){
 function tab(types){
  $('assemblyPanel64').hidden=types;$('typePanel64').hidden=!types
  for(const [id,on] of [['assemblyTab64',!types],['typeTab64',types]]){
   $(id).classList.toggle('active',on);$(id).setAttribute('aria-pressed',String(on))
  }
 }
 $('assemblyTab64').onclick=()=>tab(false)
 $('typeTab64').onclick=()=>tab(true)
 $('assemblyPanel64').addEventListener('click',e=>{
  const button=e.target.closest('[data-tone64]')
  if(button){$('tone_'+button.dataset.tone64).value=button.dataset.color64;preview()}
 })
 $('resetAssembly64').onclick=()=>{
  Object.keys(assemblyLabels64).forEach(key=>$('tone_'+key).value=paletteDefaults[Object.keys(tones).indexOf(key)+2])
  preview()
 }
 function fillTypes(reset=false){
  for(const [key,entry] of Object.entries(types64)){
   const defaults=defaultTypeColor64(key)
   const colors=(!reset&&look.typeColors64?.[dark?'dark':'light']?.[key])||defaults
   $('type64_'+key).value=(!reset&&look.typeLabels60?.[key])||entry[1]
   $('fg64_'+key).value=colors.fg||defaults.fg
   $('bg64_'+key).value=colors.bg||defaults.bg
  }
  refreshBadgePreview64()
 }
 $('resetTypes64').onclick=()=>fillTypes(true)
 fillTypes()
}
function refreshBadgePreview64(){
 for(const [key,entry] of Object.entries(types64)){
  const caption=$('type64_'+key).value.trim()||entry[1]
  $('badge64_'+key).innerHTML=badge64(key,caption,{fg:$('fg64_'+key).value,bg:$('bg64_'+key).value})
 }
}
function treePreview64(c){
 for(const key of Object.keys(assemblyLabels64))$('hex64_'+key).textContent=c[key].toUpperCase()
 for(const button of $('assemblyPanel64').querySelectorAll('[data-tone64]'))button.setAttribute('aria-pressed',String(button.dataset.color64.toLowerCase()===c[button.dataset.tone64].toLowerCase()))
 const rows=[['Главная сборка','root',[]],['Блок крышки','sub',[true]],['Корпус','',[true,false]],['Шторка','deep',[true,true]],['Крышка','',[true,true,false]],['Рычаг','',[true,true,true]]]
 const pane=$('assemblyPreview64')
 pane.style.setProperty('--preview-edge64',c.edge)
 pane.innerHTML=rows.map(([name,level,rails])=>'<div class="branch" style="background:'+c[level||'surface']+';color:'+(level?ink(c[level]):c.text)+'">'+railMarkup64(rails)+'<span class="treeSlot64">'+(level?icon('down'):'')+'</span><span class="modelSlot64">'+icon(level?'tree':'box')+'</span><span>'+name+'</span></div>').join('')
}
function saveTypes64(){
 look.typeLabels60=Object.fromEntries(Object.keys(types64).map(key=>[key,$('type64_'+key).value.trim()||types64[key][1]]))
 ;(look.typeColors64??={})[dark?'dark':'light']=Object.fromEntries(Object.keys(types64).map(key=>[key,{fg:$('fg64_'+key).value,bg:$('bg64_'+key).value}]))
}


function typeLabel60(row){
 const key=typeKey64(row)
 return look.typeLabels60?.[key]||types64[key][1]
}
function assemblyAppearance64(row,depth){
 if(!row.a)return ''
 const category=depth===0?'root':depth===1?'sub':'deep'
 const color=asmColor200(row)
 return ' data-assembly-level64="'+category+'"'+(color?' data-asmcolor200 style="--assembly-bg64:'+color+';--assembly-ink64:'+ink(color)+';--rootInk:'+ink(color)+'"':'')
}
// «Цвет сборки…» in the menu of a row: the row of this assembly wherever it stands. Only in the table and only on this
// computer (look.asmColors200, by the file); the colour of the model in КОМПАС is «Цвет и слой модели…».
function asmColor200(row){const c=look.asmColors200?.[row.file||row.uid];return /^#[\da-f]{6}$/i.test(c||'')?c:''}
function askAsmColor200(rows){
 const list=rows.filter(r=>r.a),swatches=swatches64[dark?'dark':'light'],now=asmColor200(list[0])||swatches[0]
 const set=c=>{
  const map=look.asmColors200??={}
  for(const r of list){const k=r.file||r.uid;if(c)map[k]=c;else delete map[k]}
  savePrefs();render()
 }
 modal('Цвет сборки · '+(list.length>1?list.length:list[0].name),'<div class="swatches64 asmSwatches200">'+swatches.map(c=>'<button type="button" class="swatch64" data-asmset200="'+c+'" style="--swatch64:'+c+';--swatch-ink:'+ink(c)+'" title="'+c+'" aria-label="'+c+'"></button>').join('')+'<input type="color" id="asmColor200" value="'+now+'" aria-label="Свой цвет" title="Свой цвет"></div><p><button type="button" id="asmClear200">Снять цвет</button></p><p class="muted">Красится строка сборки в таблице, на этом компьютере. Файл модели не меняется.</p>',()=>set($('asmColor200').value),'Покрасить')
 $('body').querySelector('.asmSwatches200').onclick=e=>{const b=e.target.closest('[data-asmset200]');if(b)$('asmColor200').value=b.dataset.asmset200}
 $('asmClear200').onclick=()=>{set('');$('dlg').close()}
}
