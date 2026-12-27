// «Внешний вид»: the only place where the look of the program is set (user's request 2026-12-27: one place, no repeats).
// Opens with the right button on «Настройки» or on the sun, and from «Настройки» → «Внешний вид».
// While the window is open, `look` is a working copy, so the table shows every change at once; savePrefs() waits (lookOpen200).
// «Отмена» puts the former look, schemes and dark back.
// The styles repeat OKBSP_Badge_Palettes.html: name, shape (38-skins200.css), palette, font, size, one-line row, step of the tree, icons, grid.
// `tc` is the look of 99-tc-row200.js: it keeps the palette, the ground is a share of its accent.
const quickProfiles200={
 classic:['Классика','classic','skinClassic','Tahoma',12,18,16,14,false],
 dense:['Сверхкомпактный','dense','skinDense','Tahoma',11,16,13,11,false],
 steel:['Инженерный','steel','skinSteel','Arial',12,20,16,13,true],
 paper:['Тёплый ретро','paper','skinPaper','Tahoma',12,20,17,14,false],
 light:['Белый строгий','light','skinLight','Segoe UI',12,19,15,13,false],
 dark:['Графит','graphite','skinGraphite','Tahoma',12,19,16,13,false],
 comfort:['Комфортный','light','skinLight','Segoe UI',13,26,18,15,true]
}
const lookTabs200={style:'Стиль',rows:'Строки',cols:'Столбцы',font:'Шрифт',colors:'Цвета',badges:'Ярлычки'}
let lookTab200='style'
const paletteNow200=()=>schemes[dark?'dark':'light']
const toneNow200=k=>look.colors[paletteNow200()]?.[k]||paletteDefs[paletteNow200()][Object.keys(tones).indexOf(k)+2]
// How high the rows of a type stand now: the place of a slider that is still «Авто».
const rowNow200=type=>$('rows').querySelector('tr[data-font="'+type+'"]')?.offsetHeight||look.miniH200||25
// Which card is chosen is seen from the look itself: any own change makes it «свой».
function styleNow200(){
 const size=look.rows?.part?.size||look.size||0
 if(look.mainH200||look.subH200||look.partH200||!round200())return ''
 if(look.tc200)return look.font==='Segoe UI'&&size===16&&look.miniH200===22&&look.glyph200===18&&!!look.noGrid200?'tc':''
 return Object.keys(quickProfiles200).find(k=>{
  const [,skin,palette,font,s,row,step,glyph,grid]=quickProfiles200[k]
  return look.skin200===skin&&paletteNow200()===palette&&look.font===font&&size===s&&look.miniH200===row&&(look.step200||18)===step&&(look.glyph200||16)===glyph&&!look.noGrid200===grid
 })||''
}
function styleCard200(k){
 const p=quickProfiles200[k],d=p&&paletteDefs[p[2]]
 const mix=n=>'color-mix(in srgb,'+toneNow200('accent')+' '+n+'%,'+toneNow200('surface')+')'
 const v=p?{bg:d[3],head:d[4],cur:d[12],line:d[5],text:d[6],mark:d[6]}
  :{bg:mix(dark?14:12),head:mix(dark?22:20),cur:mix(36),line:'transparent',text:toneNow200('text'),mark:dark?'#ff6b6e':'#c40000'}
 const font=p?p[3]:'Segoe UI',size=p?p[4]:14,row=p?p[5]:19,grid=p?p[8]:false
 return '<button type="button" class="style200" data-act="profile" data-v="'+k+'" aria-pressed="'+(styleNow200()===k)+'"><span class="sample200'+(grid?' grid200':'')+'" style="'+Object.entries(v).map(([n,c])=>'--s-'+n+':'+c).join(';')+';font:'+size+'px/'+Math.min(21,row)+'px \''+font+'\'"><i>Обозначение</i><i>Корпус</i><i class="cur">Крышка</i><i class="mark">Винт М3</i></span><b>'+(p?p[0]:'Total Commander')+'</b></button>'
}
function quickLook200(){
 const under=$('dlg').open&&!!$('advanced33')
 if(!under&&document.querySelector('dialog[open]'))return
 const before={look,schemes,dark,darkOwn200},was=JSON.stringify([look,schemes,dark,darkOwn200])
 const changed=()=>JSON.stringify([look,schemes,dark,darkOwn200])!==was
 look=structuredClone(look);schemes={...schemes};lookOpen200=true
 document.body.classList.toggle('looking200',under)
 const box=document.createElement('dialog')
 box.id='quickLook200'
 box.setAttribute('aria-labelledby','quickTitle200')
 box.innerHTML='<div class="quickBar"><b id="quickTitle200">Внешний вид</b><button type="button" aria-label="Закрыть" data-close>×</button></div>'+
  '<nav class="quickTabs" role="tablist">'+Object.entries(lookTabs200).map(([k,t])=>'<button type="button" role="tab" data-tab="'+k+'">'+t+'</button>').join('')+'</nav>'+
  '<div class="quickBody"></div>'+
  '<div class="quickFoot"><button type="button" data-reset title="Вернуть исходное только на этой вкладке">Сбросить вкладку</button><span class="grow" role="status"></span><button type="button" data-close>Отмена</button><button type="button" class="primary" data-save>Сохранить</button></div>'
 document.body.append(box)
 const body=box.querySelector('.quickBody'),status=box.querySelector('.quickFoot [role=status]')

 // ---- The parts of a tab. data-act is the action, data-k its key, data-v the value of a button.
 const group=(title,html)=>'<section><h3>'+title+'</h3>'+html+'</section>'
 const line=(title,html,hint='')=>'<div class="line200"'+(hint?' title="'+esc(hint)+'"':'')+'><span>'+title+'</span>'+html+'</div>'
 const seg=(act,now,list,k='')=>'<span class="seg200" role="group">'+Object.entries(list).map(([v,t])=>'<button type="button" data-act="'+act+'" data-k="'+k+'" data-v="'+esc(v)+'" aria-pressed="'+(String(now)===v)+'">'+t+'</button>').join('')+'</span>'
 const pick=(k,title,now,list,hint)=>line(title,seg('set',now,list,k),hint)
 const slide=(k,title,min,max,now,auto=false)=>'<label class="line200"><span>'+title+'</span><input type="range" data-act="slide" data-k="'+k+'" min="'+min+'" max="'+max+'" value="'+now+'"><output>'+(auto?'Авто':now+' px')+'</output></label>'
 const check=(k,title,on,hint='')=>'<label class="check200"'+(hint?' title="'+esc(hint)+'"':'')+'><input type="checkbox" data-act="check" data-k="'+k+'" '+(on?'checked':'')+'>'+title+'</label>'
 const checks=(...list)=>'<div class="checks200">'+list.join('')+'</div>'
 const color=(act,k,now,title,off=false)=>'<input type="color" data-act="'+act+'" data-k="'+k+'" value="'+now+'" title="'+esc(title)+'" aria-label="'+esc(title)+'" '+(off?'disabled':'')+'>'
 const samples=name=>badgeTypeKeys200.map(k=>badge64(k,undefined,undefined,name)).join('')
 const typeColor=k=>({...defaultTypeColor64(k),...look.typeColors64?.[dark?'dark':'light']?.[k]})
 const shades=mode=>'<div class="tones200" role="group" aria-label="'+(mode?'Тёмные':'Светлые')+'"><span>'+(mode?'Тёмные':'Светлые')+'</span>'+Object.entries(paletteDefs).filter(([,p])=>p[1]===mode).map(([k,p])=>'<button type="button" data-act="palette" data-v="'+k+'" aria-pressed="'+(k===paletteNow200())+'" title="'+esc(p[0])+'" aria-label="'+esc(p[0])+'" style="background:linear-gradient(115deg,'+p[3]+' 50%,'+p[8]+' 51%)"></button>').join('')+'</div>'
 const tabs={
  style:()=>'<div class="styles200">'+['tc',...Object.keys(quickProfiles200)].map(styleCard200).join('')+'</div>'+
   group('Палитра · '+esc(paletteDefs[paletteNow200()][0]),shades(0)+shades(1)+checks(check('windows','Светлая или тёмная, как в Windows',!darkOwn200)))+
   group('Форма',pick('buttons200','Кнопки',look.buttons200||'',buttons200)+pick('round200','Углы',round200()?'1':'',{'':'Строгие','1':'Скруглённые'},'Меняются только углы, размеры и места остаются')),
  rows:()=>group('Строка структуры',line('Вид',seg('tc',look.tc200?'tc':'',{tc:'Total Commander','':'Прежний'}))+
    pick('structureRow200','Порядок',look.structureRow200==='name'?'name':'',{'':'Сначала обозначение',name:'Сначала имя'}))+
   group('Размеры',slide('miniH200','Высота строки',16,60,look.miniH200||25,!look.miniH200)+
    slide('mainH200','Главная сборка',16,120,look.mainH200||rowNow200('main'),!look.mainH200)+
    slide('subH200','Подсборки',16,120,look.subH200||rowNow200('sub'),!look.subH200)+
    slide('partH200','Детали',16,120,look.partH200||rowNow200('part'),!look.partH200)+
    slide('rowH','Строка в две линии',22,140,look.rowH||32)+
    slide('openH111','Развёрнутая вручную',22,200,look.openH111||look.rowH||32,!look.openH111)+
    slide('step200','Шаг дерева',10,30,look.step200||18)+slide('glyph200','Значки',10,22,look.glyph200||16)+
    '<p>Крепёж, ПКИ и спецификации берут «Высоту строки». Двойной щелчок по ползунку сборок или деталей возвращает «Авто».</p>')+
   group('Показывать',checks(check('!noRails200','Линии дерева',!look.noRails200),check('!noGrid200','Сетка структуры',!look.noGrid200),
    check('+brackets111','Скобки у галочек',look.brackets111!==false,'Показывают, где начинается и заканчивается подсборка'),
    check('+asmOpen111','Сборки не сжимать',look.asmOpen111!==false,'В мини-режиме строки сборок остаются высокими'),
    check('!dwOpen111','Чертежи сразу в мини-режиме',look.dwOpen111!==true))),
  cols:()=>group('Расположение',pick('align38','Таблицы',look.align38==='right'?'right':'left',{left:'Слева',right:'Справа'})+
    pick('centerSearch65','Поле поиска',look.centerSearch65?'center':'',{'':'Справа',center:'По центру'}))+
   group('Показывать',checks(check('!dwQuickOff111','Кнопки столбцов над чертежами',look.dwQuickOff111!==true,'Набор кнопок меняется шестерёнкой справа от них'),
    check('!hidePki38','Кнопка «ПКИ»',!look.hidePki38),check('!hideOther38','Кнопка «Прочие»',!look.hideOther38)))+
   formatPanel46(),
  font:()=>group('Общий шрифт',line('Шрифт','<select data-act="font" data-k="font" aria-label="Шрифт">'+['',...faces].map(f=>'<option value="'+f+'" '+(f===(look.font||'')?'selected':'')+'>'+(f||'Как в палитре')+'</option>').join('')+'</select>')+
    slide('size','Размер',10,21,look.rows?.part?.size||look.size||13,!(look.rows?.part?.size||look.size))+
    line('Начертание','<span class="seg200"><button type="button" data-act="flip" data-k="bold" aria-pressed="'+!!look.bold+'"><b>Жирный</b></button><button type="button" data-act="flip" data-k="italic" aria-pressed="'+!!look.italic+'"><i>Курсив</i></button></span>'))+
   group('По типам строк','<div class="fonts200">'+Object.entries(fontTypes).map(([k,[title,base]])=>{
    const f=look.rows?.[k],bold=f?f.bold:base
    return '<span class="fontSample200" data-sample="'+k+'">'+title+'</span><select data-act="typeSize" data-k="'+k+'" aria-label="Размер · '+title+'"><option value="0">Общий</option>'+Array.from({length:19},(_,i)=>'<option value="'+(10+i)+'" '+(f?.size===10+i?'selected':'')+'>'+(10+i)+' px</option>').join('')+'</select><span class="seg200"><button type="button" data-act="typeFace" data-k="'+k+'" data-v="bold" aria-pressed="'+!!bold+'" title="Жирный"><b>Ж</b></button><button type="button" data-act="typeFace" data-k="'+k+'" data-v="italic" aria-pressed="'+!!f?.italic+'" title="Курсив"><i>К</i></button></span>'
   }).join('')+'</div>')+
   '<details data-open="fontCols"><summary>В каких столбцах действует</summary><div class="checks200">'+fontColumns200().map(([k,t])=>check('col:'+k,esc(t),!Array.isArray(look.fontColumns38)||look.fontColumns38.includes(k))).join('')+'</div></details>',
  colors:()=>group('Палитра «'+esc(paletteDefs[paletteNow200()][0])+'»','<div class="colors200">'+Object.entries(tones).filter(([k])=>!(k in assemblyLabels64)).map(([k,t])=>'<label>'+color('tone',k,toneNow200(k),t)+t+'</label>').join('')+'</div>')+
   group('Набор для заливки ячеек','<div class="fills200">'+Object.entries(fillSets76).map(([k,[name,list]])=>'<button type="button" data-act="set" data-k="fillSet76" data-v="'+k+'" aria-pressed="'+(k===fillSet76())+'"><b>'+name+'</b><span>'+list.split(' ').map(c=>'<i style="background:#'+c+'"></i>').join('')+'</span></button>').join('')+'</div>')+
   darkCard200(),
  badges:()=>group('Цвет строк сборок',Object.entries(assemblyLabels64).map(([k,t])=>{
    const now=asmRow200(k).toLowerCase()
    return line(t,'<span class="dots200"><button type="button" class="asmNone200" data-act="asmRow" data-k="'+k+'" data-v="" aria-pressed="'+!now+'" title="Фон строки как в выбранном стиле">Нет</button>'+swatches64[dark?'dark':'light'].map(c=>'<button type="button" data-act="asmRow" data-k="'+k+'" data-v="'+c+'" aria-pressed="'+(now===c)+'" aria-label="'+c+'" title="'+c+'" style="background:'+c+'"></button>').join('')+color('asmOwn',k,now||toneNow200(k),'Свой цвет · '+t)+'</span>')
   }).join('')+'<p>Для светлой и тёмной темы цвета свои. Одну сборку красит «Цвет сборки…» в меню её строки.</p>')+
   '<section><h3>Набор ярлычков</h3><div class="quickGallery">'+Object.entries({'':'Свои цвета',...Object.fromEntries(Object.entries(badgePalettes200).map(([k,p])=>[k,p.name]))}).map(([k,name])=>'<button type="button" data-act="set" data-k="badges200" data-v="'+k+'" aria-pressed="'+(k===(look.badges200||''))+'"><b>'+esc(name)+'</b><span>'+samples(k)+'</span></button>').join('')+'</div></section>'+
   group('Подписи и свои цвета','<div class="types200">'+Object.entries(types64).map(([k,t])=>'<span>'+t[0]+'</span><input type="text" data-act="label" data-k="'+k+'" maxlength="24" value="'+esc(look.typeLabels60?.[k]||t[1])+'" aria-label="Подпись · '+t[0]+'">'+color('fg',k,typeColor(k).fg,'Текст · '+t[0],!!look.badges200)+color('bg',k,typeColor(k).bg,'Фон · '+t[0],!!look.badges200)).join('')+'</div>'+(look.badges200?'<p>Цвета берутся из набора. Чтобы менять их по одному, выберите «Свои цвета».</p>':''))
 }

 function fontColumns200(){
  const titles={...drawTitles,...Object.fromEntries(Object.entries(cols).map(([k,v])=>[k,v[0]])),file:'Документ / чертёж',parents:'Веток'}
  return [...new Set(Object.keys(titles).map(fontColumn38))].map(k=>[k,titles[k]||k])
 }
 function fontSamples(){
  for(const el of body.querySelectorAll('[data-sample]')){
   const [,base,tone]=fontTypes[el.dataset.sample],f=look.rows?.[el.dataset.sample],back=asmRow200(tone)||toneNow200(tone)
   Object.assign(el.style,{font:(f?.italic||look.italic?'italic ':'')+((f?f.bold:base)||look.bold?700:400)+' '+Math.min(18,f?.size||look.size||13)+'px "'+(look.font||'Segoe UI')+'"',background:back,color:ink(back)})
  }
 }
 // A tab is drawn anew after a choice; the focus, the scroll and the opened lists stay. A slider and a colour being dragged are not redrawn.
 function draw(keep=true){
  const at=document.activeElement?.closest?.('[data-act]'),top=keep?body.scrollTop:0
  const opened=[...body.querySelectorAll('details[open]')].map(d=>d.id||d.dataset.open)
  for(const b of box.querySelectorAll('[data-tab]')){b.setAttribute('aria-selected',String(b.dataset.tab===lookTab200));b.tabIndex=b.dataset.tab===lookTab200?0:-1}
  body.innerHTML=tabs[lookTab200]()
  for(const d of body.querySelectorAll('details'))if(keep&&opened.includes(d.id||d.dataset.open))d.open=true
  fontSamples();body.scrollTop=top
  if(keep&&at)[...body.querySelectorAll('[data-act="'+at.dataset.act+'"]')].find(b=>b.dataset.k===at.dataset.k&&b.dataset.v===at.dataset.v)?.focus({preventScroll:true})
 }
 // What the styles alone do not show needs the rows drawn anew.
 const drawnBy=()=>JSON.stringify([look.tc200,look.badges200,look.structureRow200,look.typeLabels60,look.brackets111,look.asmOpen111,look.fontColumns38])
 let drawn=drawnBy()
 function show(){
  theme(true);height33();formats46();syncSearch65()
  if(drawnBy()!==drawn){drawn=drawnBy();if(snapshot?.project)render()}
  status.textContent=''
 }

 // ---- The changes
 let base
 const setBase=()=>base={rows:look.rows,size:look.rows?.part?.size||look.size||0}
 setBase()
 // Types that differ from the parts keep their difference; same — every type gets one size.
 // The rows of Total Commander belong to «Структура»: the other tables keep their size.
 function resize(size,same=false){
  if(!look.tc200)look.size=size
  if(!base.rows)return
  const rows={}
  for(const k of Object.keys(fontTypes)){
   const f=base.rows[k]
   if(f)rows[k]={...f,size:f.size&&size?Math.max(10,Math.min(28,size+(same?0:f.size-(base.size||13)))):0}
  }
  look.rows=rows
 }
 function tcRows(on){
  if(on===!!look.tc200)return
  Object.assign(look,tcLook200(look,on));setBase()
 }
 function tcStyle(){
  tcRows(true)
  // Back to the sizes of Total Commander, what stood before it stays remembered.
  const kept=look.tcBefore200
  Object.assign(look,tcLook200(look,true),{tcBefore200:kept});setBase()
 }
 function choosePalette(k){dark=!!paletteDefs[k][1];darkOwn200=true;schemes[dark?'dark':'light']=k}
 function profile(k){
  look.mainH200=look.subH200=look.partH200=0;delete look.round200
  if(k==='tc'){look.skin200='';look.step200=18;look.noRails200=false;return tcStyle()}
  tcRows(false)
  const [,skin,palette,font,size,row,step200,glyph200,grid]=quickProfiles200[k]
  // Rows in two lines are taller by the second line, as in the sample.
  Object.assign(look,{skin200:skin,font,miniH200:row,rowH:row+size+3,step200,glyph200,noRails200:false,noGrid200:!grid})
  resize(size,true);look.size=size;setBase();choosePalette(palette)
 }
 // The text and the icon always fit into a one-line row.
 function fit(k){
  const row=look.miniH200||25,size=look.rows?.part?.size||look.size||13
  if(k==='size'&&size+4>row)look.miniH200=size+4
  if(k==='glyph200'&&look.glyph200+2>row)look.miniH200=look.glyph200+2
  if(k==='miniH200'){
   if(size>row-4)resize(Math.max(10,row-4))
   if((look.glyph200||16)>row-2)look.glyph200=Math.max(10,row-2)
  }
 }
 const typeRow=k=>(look.rows={...look.rows})[k]={size:0,bold:fontTypes[k][1],italic:false,...look.rows?.[k]}
 const setTone=(k,v)=>{const p=paletteNow200();look.colors={...look.colors,[p]:{...look.colors[p],[k]:v}}}
 const setAsmRow=(k,v)=>{const mode=dark?'dark':'light';look.asmRows200={...look.asmRows200,[mode]:{...look.asmRows200?.[mode],[k]:v}}}
 function setType(k,part,v){
  const mode=dark?'dark':'light'
  look.typeColors64={...look.typeColors64,[mode]:{...look.typeColors64?.[mode],[k]:{...typeColor(k),[part]:v}}}
 }
 function setCheck(k,on){
  if(k==='windows'){darkOwn200=!on;if(on)dark=system200.matches}
  else if(k.startsWith('col:')){
   const all=fontColumns200().map(x=>x[0]),now=new Set(Array.isArray(look.fontColumns38)?look.fontColumns38:all)
   if(on)now.add(k.slice(4));else now.delete(k.slice(4))
   look.fontColumns38=all.every(x=>now.has(x))?null:[...now]
  }else look[k.slice(1)]=k[0]==='!'?!on:on
 }
 // «Выравнивание и перенос»: the row «Все столбцы» sets every row below it.
 function setFormats(target){
  const key=target.dataset.allFormat74
  if(key)for(const row of body.querySelectorAll('[data-format46]')){
   if(key==='wrap')row.querySelector('input').checked=target.checked
   else row.querySelector('[data-'+key+']').value=target.value
  }
  look.format46={}
  for(const row of body.querySelectorAll('[data-format46]')){
   const a=+row.querySelector('[data-cell60]').value,h=+row.querySelector('[data-head60]').value,wrap=row.querySelector('input').checked
   if(a||h||wrap)look.format46[row.dataset.format46]={a,h,wrap}
  }
 }
 const resets={
  style(){look.buttons200='';profile('tc')},
  rows(){
   Object.assign(look,{structureRow200:'',mainH200:0,subH200:0,partH200:0,rowH:32,step200:18,noRails200:false,noGrid200:!!look.tc200,miniH200:look.tc200?22:0,glyph200:look.tc200?18:16,brackets111:true,asmOpen111:true,dwOpen111:false})
   delete look.openH111
  },
  cols(){Object.assign(look,{align38:'left',centerSearch65:false,dwQuickOff111:false,hidePki38:false,hideOther38:true,format46:structuredClone(factoryLook132.format46||{})})},
  font(){
   Object.assign(look,{bold:false,italic:false,fontColumns38:null,size:0,font:'',rows:structuredClone(factoryLook132.rows)})
   if(look.tc200)tcStyle();else setBase()
  },
  colors(){look.colors={...look.colors};delete look.colors[paletteNow200()];delete look.fillSet76;delete look.darkSheet200;if(strip190.box)stripDark200()},
  badges(){look.asmRows200={...look.asmRows200};delete look.asmRows200[dark?'dark':'light'];look.badges200='';delete look.typeLabels60;look.typeColors64={...look.typeColors64};delete look.typeColors64[dark?'dark':'light']}
 }
 box.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(!b)return
  if(b.dataset.tab){lookTab200=b.dataset.tab;return draw(false)}
  if('darkback200' in b.dataset)return setTimeout(()=>box.isConnected&&darkRead200(),0)
  const {act,k,v}=b.dataset
  if(!act)return
  if(act==='profile')profile(v)
  else if(act==='palette')choosePalette(v)
  else if(act==='tc')tcRows(v==='tc')
  else if(act==='asmRow')setAsmRow(k,v)
  else if(act==='flip')look[k]=!look[k]
  else if(act==='typeFace'){const f=typeRow(k);f[v]=!f[v];setBase()}
  else if(act==='set'){
   look[k]=k==='centerSearch65'||k==='round200'?!!v:v
   if(k==='round200'&&look.skin200==='plain')look.skin200=''
  }
  show();draw()
 })
 box.addEventListener('input',e=>{
  const input=e.target,{act,k}=input.dataset
  if(input.matches('[data-dark200]'))return darkRead200()
  if(act==='slide'){
   if(k==='size')resize(+input.value);else look[k]=+input.value
   fit(k);show()
   for(const other of body.querySelectorAll('input[type=range]')){
    const key=other.dataset.k,now=key==='size'?look.rows?.part?.size||look.size:look[key]
    if(now){if(other!==input)other.value=now;other.nextElementSibling.textContent=now+' px'}
   }
   fontSamples()
  }else if(act==='tone'){setTone(k,input.value);show()}
  else if(act==='asmOwn'){setAsmRow(k,input.value);show();for(const b of input.parentNode.querySelectorAll('[data-act=asmRow]'))b.setAttribute('aria-pressed',String(b.dataset.v===input.value))}
  else if(act==='fg'||act==='bg'){setType(k,act,input.value);show()}
  else if(act==='label'){look.typeLabels60={...look.typeLabels60,[k]:input.value.trim()||types64[k][1]};show()}
 })
 box.addEventListener('change',e=>{
  const input=e.target,{act,k}=input.dataset
  if(input.closest('.formatTable74')){setFormats(input);return show()}
  if(act==='check')setCheck(k,input.checked)
  else if(act==='font')look.font=input.value
  else if(act==='typeSize'){typeRow(k).size=+input.value;setBase()}
  else if(act!=='tone'&&act!=='fg'&&act!=='bg'&&act!=='label')return
  show();draw()
 })
 box.addEventListener('dblclick',e=>{
  const k=e.target.matches('input[type=range]')&&e.target.dataset.k
  if(['mainH200','subH200','partH200'].includes(k)){look[k]=0;show();draw()}
 })
 function finish(save){
  if(!box.isConnected)return
  const touched=changed(),moved=look.align38!==before.look.align38
  if(!save)({look,schemes,dark,darkOwn200}=before)
  lookOpen200=false
  document.body.classList.remove('looking200')
  box.close();box.remove()
  if(!touched)return
  theme();height33();formats46();syncSearch65();drawQuick111()
  if(strip190.box)stripDark200()
  if(look.hidePki38&&buy==='ПКИ'||look.hideOther38&&buy==='Прочие')buy=''
  gridSide38(moved)
  if(snapshot?.project){render();if(drawShown200())rebuild33?.()}
  if(!save)return
  persist()
  try{localStorage.okbspLook=JSON.stringify(look);localStorage.okbspThemes=JSON.stringify(schemes)}catch{}
 }
 box.addEventListener('keydown',e=>{
  e.stopPropagation()
  const tab=e.target.closest('[data-tab]'),step={ArrowRight:1,ArrowLeft:-1}[e.key]
  if(!tab||!step)return
  const keys=Object.keys(lookTabs200)
  lookTab200=keys[(keys.indexOf(tab.dataset.tab)+step+keys.length)%keys.length]
  draw(false);box.querySelector('[data-tab="'+lookTab200+'"]').focus()
 })
 box.oncancel=e=>{e.preventDefault();finish(false)}
 box.onclose=()=>finish(false)
 box.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>finish(false))
 box.querySelector('[data-save]').onclick=()=>finish(true)
 box.querySelector('[data-reset]').onclick=()=>{resets[lookTab200]();show();draw()}
 box.onpointerdown=e=>{
  const r=box.getBoundingClientRect()
  if(e.target===box&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)){
   // A click past the window does not throw the changes away.
   if(changed())status.textContent='Сохраните или отмените';else finish(false)
   return
  }
  if(e.button||!e.target.closest('.quickBar')||e.target.closest('button'))return
  const x=e.clientX-r.left,y=e.clientY-r.top
  box.setPointerCapture(e.pointerId)
  box.onpointermove=t=>{box.style.left=Math.max(0,Math.min(innerWidth-r.width,t.clientX-x))+'px';box.style.top=Math.max(0,Math.min(innerHeight-r.height,t.clientY-y))+'px'}
  box.onlostpointercapture=()=>box.onpointermove=null
 }
 draw(false);box.showModal()
 // The window stands at the side where it does not hide the table.
 const seen=table.parentNode.getBoundingClientRect()
 if(seen.width&&seen.left+seen.width/2>innerWidth/2)box.style.left='8px'
}
$('settings').title='Настройки · ПКМ — внешний вид'
$('settings').oncontextmenu=e=>{e.preventDefault();quickLook200()}
