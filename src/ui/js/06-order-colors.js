function branchOrder(children){
 if(nativeOrder)return children
 return children.slice().sort((a,b)=>groupOrder.indexOf(a.type)-groupOrder.indexOf(b.type))
}
$('settings').onclick=()=>{
let draft=groupOrder.slice()
let palette=document.body.dataset.palette,def=paletteDefs[palette]
let checkPanel='<section id="checkPanel" hidden><div class="card74"><h4>Имя файла</h4><p class="muted">Для каких позиций сверять имя файла с наименованием и обозначением в КОМПАСе.</p>'+Object.entries(checkLabels).map(([k,label])=>'<label class="option set74"><span>'+label+'</span><input type="checkbox" value="'+k+'" '+(nameTypes.has(k)?'checked':'')+'></label>').join('')+'<p class="muted">Внутренний индекс и расширение файла не учитываются. Файлы без названия после индекса и компоненты PolynomLib пропускаются.</p></div></section>'
let panel='<nav><button type="button" class="active" id="orderTab">Порядок в дереве</button><button type="button" id="lookTab">Шрифты и цвета</button><button type="button" id="rowTab">Шрифты строк</button><button type="button" id="checkTab">Проверка имён</button><button type="button" id="panTab">Мышь</button><button type="button" id="advTab">Вид</button><button type="button" id="paintingTab">Покраска</button><button type="button" id="rulesTab">Правила</button><button type="button" id="barsTab">Кнопки</button><button type="button" id="matTab">Материалы</button><button type="button" id="excelTab">Excel</button><button type="button" id="namesTab">Имена файлов</button><button type="button" id="templatesTab200">Шаблоны</button><button type="button" id="menusTab200">Контекстное меню</button></nav>'+templatesPanel200()+menusPanel200()+'<section id="names77" hidden>'+names77()+'<div class="card74"><h4>Форматы внутренних индексов</h4><label for="indexExamples122">Примеры индексов или имён файлов</label><textarea class="edit" id="indexExamples122" rows="4" maxlength="8000" spellcheck="false" style="display:block;width:100%;margin-top:6px">'+esc(look.indexExamples122??defaultIndexExamples122)+'</textarea><p class="muted">По одному примеру на строку. Менеджер запоминает число групп и расположение букв и цифр. Например, АШСД.21.Т2.00.06 добавит формат и для АШСД.22.Т3.01.07.</p></div></section><section id="excel122" hidden>'+excelFields122()+'</section><section id="painting35" hidden></section>'+materialsPanel78()+advanced33()+barsPanel75()+panPanel()+checkPanel+rowFontPanel()+'<section id="appearance" hidden>'+appearancePanels64()+'<div class="card74"><h4>Шрифт таблиц</h4><label class="set74"><span>Шрифт</span><select id="face"><option value="">Как в теме</option>'+faces.filter(f=>document.fonts.check('14px "' + f + '"')).map(f=>'<option>'+f+'</option>').join('')+'</select></label><label class="set74" title="Размер текста в таблицах. Для отдельных типов строк его можно поменять в «Шрифтах строк»"><span>Размер шрифта таблиц</span><select id="size"><option value="">Авто · 13 px</option>'+Array.from({length:11},(_,i)=>'<option value="'+(11+i)+'">'+(11+i)+' px</option>').join('')+'</select></label>'+switch74('allBold','<b>Жирный</b>')+switch74('allItalic','<i>Курсив</i>')+fontChooser38()+'</div>'+card74('Вид кнопок',setting74('Кнопки половин и «Просмотра»','<select id="shape200">'+Object.entries(buttons200).map(([k,label])=>'<option value="'+k+'">'+label+'</option>').join('')+'</select>','То же есть в меню тем: правая кнопка по солнышку'))+fillPanel76()+'<div class="card74"><h4>Цвета темы «'+def[0]+'»</h4><div id="tones">'+Object.entries(tones).filter(([v])=>!['root','sub','deep'].includes(v)).map(([v,label])=>'<label>'+label+'<input type="color" id="tone_'+v+'"></label>').join('')+'</div><div class="actions74"><button type="button" id="normalLook">Исходный шрифт и цвета темы</button></div></div></section>'
modal('Настройки клиента',panel+'<section id="sorting"><div class="card74"><h4>Порядок групп</h4><p class="muted">Группы сортируются внутри каждой сборки. Порядок внутри группы берётся из КОМПАСа.</p><div id="groupRows"></div>'+switch74('nativeOrder','Как в КОМПАСе, без группировки')+'<div class="actions74"><button type="button" id="reverseGroups">Обратный порядок</button><button type="button" id="defaultGroups">По умолчанию</button></div></div></section>',()=>{
const examples=$('indexExamples122').value.trim()
const invalid=examples.split(/\r?\n/).find(line=>line.trim()&&!indexExample122(line))
if(invalid){
 $('namesTab').click()
 $('error').textContent='Не удалось распознать пример индекса · '+invalid.trim().slice(0,90)
 $('indexExamples122').focus()
 return false
}
look.buttons200=$('shape200').value;look.bold=$('allBold').checked;look.italic=$('allItalic').checked;look.font=$('face').value;look.size=Number($('size').value)
look.fontColumns38=$('allFontCols38').checked?null:[...$('fontCols38').querySelectorAll('[data-font-choice38]:checked')].map(e=>e.value)
look.centerSearch65=$('centerSearch65').checked;syncSearch65()
look.excel122=readExcel122();readNames77();look.typo130=readTypo130();readChecks130()
look.fillSet76=$('appearance').querySelector('[name=fillSet76]:checked').value
look.colors[palette]=readColors();saveTypes64();look.rows=readRowFonts();look.pan=readPan();read33();saveMaterials78();saveTemplates200();saveMenus200()
try{localStorage.okbspLook=JSON.stringify(look)}catch{$('msg').textContent='Не удалось сохранить оформление'}
theme()
let nextTypes=new Set([...document.querySelectorAll('#checkPanel .option input:checked')].map(e=>e.value))
if(filters.nameCheck&&standardGroups.some(k=>nameTypes.has(k)!==nextTypes.has(k)))clearSelection()
look.indexExamples122=examples
nameTypes=nextTypes
groupOrder=draft.slice();nativeOrder=$('nativeOrder').checked;savePrefs();drawChips182()
try{localStorage.setItem('okbsp.tree.order',JSON.stringify({order:groupOrder,native:nativeOrder,nameTypes:[...nameTypes]}))}catch{$('msg').textContent='Не удалось сохранить настройки'}
originCell=null;anchor=null;if(snapshot.project)render()
},'Сохранить')
function readColors(){return Object.fromEntries(Object.keys(tones).map(k=>[k,$('tone_'+k).value]))}
function preview(){
 const pane=$('assemblyPreview64')
 pane.style.fontWeight=$('allBold').checked?'700':'400'
 pane.style.fontStyle=$('allItalic').checked?'italic':'normal'
 pane.style.fontFamily=$('face').value||'var(--font200,"Segoe UI")'
 pane.style.fontSize=($('size').value||13)+'px'
 treePreview64(readColors())
 refreshBadgePreview64()
 const prior=look
 try{
  look=structuredClone(prior)
  Object.assign(look,{buttons200:$('shape200').value,font:$('face').value,size:Number($('size').value),bold:$('allBold').checked,italic:$('allItalic').checked})
  look.colors[palette]=readColors();saveTypes64();theme()
 }finally{look=prior}
}
function fillLook(v){
$('allBold').checked=!!v.bold;$('allItalic').checked=!!v.italic;$('face').value=v.font||'';$('size').value=v.size||''
Object.keys(tones).forEach((k,i)=>$('tone_'+k).value=v.colors?.[palette]?.[k]||def[2+i]);preview()
}
$('normalLook').onclick=()=>fillLook({})
bindExcel122();bindNames77()
$('shape200').value=look.buttons200||''
$('centerSearch65').checked=!!look.centerSearch65
bindAppearance64(def,preview)
$('appearance').oninput=preview;fillLook(look)
const fontBoxes74=[...$('fontCols38').querySelectorAll('[data-font-choice38]')]
const syncFontCols74=()=>{
 syncAll74($('allFontCols38'),fontBoxes74)
 $('fontCount74').textContent=fontBoxes74.filter(x=>x.checked).length+' из '+fontBoxes74.length
}
$('allFontCols38').onchange=e=>{fontBoxes74.forEach(x=>x.checked=e.target.checked);syncFontCols74()}
$('fontCols38').addEventListener('change',e=>{if(e.target.matches('[data-font-choice38]'))syncFontCols74()})
syncFontCols74()
$('rowFonts').addEventListener('input',e=>{
 const kind=e.target.dataset.all74
 if(kind)for(const k of Object.keys(fontTypes))$(kind+'_'+k).checked=e.target.checked
},true)
$('formatAll74').onchange=e=>{
 const key=e.target.dataset.allFormat74
 for(const row of document.querySelectorAll('[data-format46]')){
  if(key==='wrap')row.querySelector('input').checked=e.target.checked
  else row.querySelector('[data-'+key+']').value=e.target.value
 }
}
fillRowFonts(look.rows);fillPan()
rules33().forEach(addRule33);$('addRule').onclick=()=>addRule33()
$('rowFonts').oninput=rowExamples
$('resetRowFonts').onclick=()=>fillRowFonts(factoryLook132.rows)
const panels={orderTab:'sorting',lookTab:'appearance',rowTab:'rowFonts',checkTab:'checkPanel',panTab:'panPanel',advTab:'advanced33',barsTab:'bars75',rulesTab:'rules33',paintingTab:'painting35',matTab:'materials78',excelTab:'excel122',namesTab:'names77',templatesTab200:'templates200',menusTab200:'menus200'}
for(let id in panels)$(id).onclick=()=>{
for(let tab in panels){$(panels[tab]).hidden=tab!==id;$(tab).classList.toggle('active',tab===id)}
$(panels[id]).scrollTop=0
if(id==='rowTab')rowExamples()
if(id==='checkTab')listLayers72()
if(id==='advTab')fillViewList39()
if(id==='matTab')drawLibraries78()
if(id==='templatesTab200')checkTemplates200()
if(id==='menusTab200')drawMenus200()
}
// The tabs in groups, as the user thinks of them: look, tables, names, checks, materials, export, mouse.
const groups71=[['Внешний вид',{lookTab:['Оформление','sliders'],rowTab:['Шрифты строк','list']}],['Таблицы и панели',{advTab:['Таблицы и панели','list'],orderTab:['Структура','tree'],barsTab:['Кнопки','sliders']}],['Обозначения и имена',{namesTab:['Чтение и выдача','doc'],rulesTab:['Правила имён','doc']}],['Проверки',{checkTab:['Проверки','search']}],['Материалы и покраска',{matTab:['Материалы','fill'],paintingTab:['Покраска','box']}],['Документы',{templatesTab200:['Шаблоны','folder']}],['Выгрузка',{excelTab:['Excel','doc']}],['Управление',{panTab:['Мышь','sliders'],menusTab200:['Контекстное меню','list']}]]
bindTemplates200();bindMenus200()
const tabs71=Object.assign({},...groups71.map(g=>g[1]))
const nav71=$('orderTab').parentNode
for(const [group,items] of groups71){
 nav71.insertAdjacentHTML('beforeend','<div class="group71">'+group+'</div>')
 for(const [id,[label,glyph]] of Object.entries(items)){
 const b=$(id)
 b.innerHTML=icon(glyph)+'<span>'+label+'</span>';nav71.append(b)
 $(panels[id]).insertAdjacentHTML('afterbegin','<h3 class="section71">'+label+'</h3>')
}
}
{const p=$('checkPanel'),h=p.querySelector(':scope>.section71');(h||p).insertAdjacentHTML(h?'afterend':'afterbegin',checksFields130());bindChecks130()}
$('checkPanel').insertAdjacentHTML('beforeend',typoFields130())
$('checkPanel').insertAdjacentHTML('beforeend','<div class="card74"><h4>Не проверять имена файлов в слоях</h4><input type="text" id="names72" placeholder="Например, Электрика, Стандартные" value="'+esc((look.layerRules71?.fileNames||[]).join(', '))+'"><div id="fileLayers72"></div></div>')
const field72=$('names72'),list72=$('fileLayers72')
let loaded72=false
function listLayers72(){
 if(loaded72)return
 loaded72=true
 const draw=xs=>{
  if(!list72.isConnected)return
  const names=new Map()
  for(const x of [...parseLayers71(field72.value),...xs])if(x?.trim())names.set(x.trim().toLowerCase(),x.trim())
  list72.innerHTML=[...names].map(([key,name])=>'<label><input type="checkbox" value="'+esc(key)+'">'+esc(name)+'</label>').join('')
  field72.oninput=()=>{
   const chosen=parseLayers71(field72.value)
   for(const el of list72.querySelectorAll('input'))el.checked=chosen.includes(el.value)
  }
  list72.onchange=e=>{
   const chosen=new Set(parseLayers71(field72.value))
   if(e.target.checked)chosen.add(e.target.value);else chosen.delete(e.target.value)
   field72.value=[...chosen].map(k=>names.get(k)||k).join(', ')
  }
  field72.oninput()
 }
 const known=data.map(x=>x.layerName71).filter(Boolean)
 draw(known)
 const parents=[...new Map(data.filter(x=>x.a&&x.file).map(x=>[x.file,x.uid])).values()]
 if(parents.length&&local)request('/layers',{parents}).then(xs=>draw([...known,...xs])).catch(()=>{if(list72.isConnected)list72.append('Не удалось получить все слои. Введите названия через запятую.')})
}
$('checkPanel').insertAdjacentHTML('beforeend','<div class="card74"><h4>Исключаемые слои</h4>'+Object.entries(checks71).map(([k,label])=>'<label class="layerRule71 set74"><span>'+label+'</span><input type="text" aria-label="Исключаемые слои · '+label+'" id="layer71_'+k+'" placeholder="Названия через запятую" value="'+esc((look.layerRules71?.[k]||[]).join(', '))+'"></label>').join('')+'</div>')
bindBars75();bindMaterials78()
$('lookTab').click()
$('dlg').addEventListener('close',()=>theme(),{once:true})
paintingTab35()
$('nativeOrder').checked=nativeOrder
function draw(){
$('groupRows').innerHTML=draft.map((k,i)=>'<div class="groupRow" data-group130="'+k+'" title="Перетащите строку, чтобы поменять порядок"><span class="grip130" aria-hidden="true">⠿</span><span class="muted">'+(i+1)+'</span><span class="tag '+k+'">'+groupNames[k]+'</span><span class="grow"></span><button type="button" title="Выше" data-pos="'+i+'" data-step="-1" '+(i===0?'disabled':'')+'>↑</button><button type="button" title="Ниже" data-pos="'+i+'" data-step="1" '+(i===draft.length-1?'disabled':'')+'>↓</button></div>').join('')
$('groupRows').inert=$('nativeOrder').checked
$('groupRows').style.opacity=$('nativeOrder').checked?'.45':'1'
}
$('groupRows').onclick=e=>{
let btn=e.target.closest('button');if(!btn)return
let i=+btn.dataset.pos,j=i+Number(btn.dataset.step)
if(j>=0&&j<draft.length){[draft[i],draft[j]]=[draft[j],draft[i]];draw()}
}
// A row is dragged with the mouse: the rows move in place, the order is taken from them on release. The arrows stay.
$('groupRows').onpointerdown=e=>{
 const box=$('groupRows'),row=e.target.closest('.groupRow')
 if(!row||e.button||e.target.closest('button'))return
 e.preventDefault();row.classList.add('drag130')
 const move=v=>{
  const rows=[...box.children],from=rows.indexOf(row)
  const to=rows.findIndex(r=>r!==row&&(()=>{const b=r.getBoundingClientRect();return v.clientY>=b.top&&v.clientY<=b.bottom})())
  if(to<0)return
  box.insertBefore(row,to>from?rows[to].nextSibling:rows[to])
  ;[...box.children].forEach((r,i)=>r.children[1].textContent=i+1)
 }
 const up=()=>{
  removeEventListener('pointermove',move);removeEventListener('pointerup',up);removeEventListener('pointercancel',up)
  draft=[...box.children].map(r=>r.dataset.group130);draw()
 }
 addEventListener('pointermove',move);addEventListener('pointerup',up);addEventListener('pointercancel',up)
}
$('nativeOrder').onchange=draw
$('defaultGroups').onclick=()=>{
 const factory=factoryPrefs132['okbsp.tree.order']||{}
 draft=[...new Set([...(factory.order||[]),...standardGroups])]
 $('nativeOrder').checked=!!factory.native
 draw()
}
$('reverseGroups').onclick=()=>{draft.reverse();$('nativeOrder').checked=false;draw()}
draw()
}

let sortKey='',direction=1,outside=false,report=null
function sortRows(){
table.classList.toggle('listmode',flat)
if(!flat||!sortKey)return
shown.sort(({r:a},{r:b})=>compareTable60(a,b))
}
const collator60=new Intl.Collator('ru',{numeric:true,sensitivity:'base'})
function compareTable60(a,b){
 const k=sortKey
 const get=r=>{
  if(k==='parentName'){
   const parent=r.parent==null?null:data[r.parent]
   return parent?.[parentMode]
  }
  if(k==='idx')return shortIndex(r)||r.idx
  if(k==='modified')return modifiedTime(r)
  if(['mass','qty','total'].includes(k))return r[k]
  return k==='mat'?materialShort60(r.mat):value(r,k)
 }
 const numeric=['mass','qty','total','modified'].includes(k)
 const convert=value=>numeric&&value!=null&&value!==''?Number(value):value
 const x=convert(get(a)),y=convert(get(b)),blank=z=>z==null||z==='—'||z===''||Number.isNaN(z)
 if(blank(x)||blank(y))return Number(blank(x))-Number(blank(y))
 return direction*(numeric?x-y:collator60.compare(x,y))
}
// Sorting always shows the list, so the tree keeps its order. Without sorting the former view comes back.
let listBefore110=false
function sortMain110(key,dir){
 if(!sortKey)listBefore110=flat
 sortKey=dir?key:'';direction=dir||1;flat=dir?true:listBefore110
 renderOwn200()
}
function cycleModelSort63(key){sortMain110(key,sortKey!==key?-1:direction===-1?1:0)}
heads.addEventListener('click',e=>{
 if(!e.target.closest('.head>span')||e.target.closest('button,[data-index60]'))return
 const key=e.target.closest('th')?.dataset.col
 if(key)cycleModelSort63(key)
})
