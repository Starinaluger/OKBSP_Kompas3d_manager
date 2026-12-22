const purchaseKinds=['Крепёж','ПКИ']
function kind(r){
if(r.a&&(/\\PolynomLib\\|\\PLib_|\[ПРОЧИЕ\]/i.test(r.filename)||r.purchaseAssembly))return 'ПКИ'
return r.type
}
function inScope(r,includeExcluded=false){
for(let x=r;x;x=x.parent===null?null:data[x.parent]){
if(!includeExcluded&&x.excluded)return false
if(x!==r&&purchaseKinds.includes(kind(x)))return false
}
return true
}
function norm(s){return String(s||'').normalize('NFKC').toLowerCase().replace(/[–—−]/g,'-').replace(/\s+/g,' ').trim()}
function normName(r){
let name=norm(r.name)
if(kind(r)==='Крепёж')name=name.replace(/[мm]\s*(?=\d)/g,'м').replace(/(\d)\s*[хx×]\s*(?=\d)/g,'$1x').replace(/\s*-\s*/g,'-').replace(/\b(din|iso)\s*(?=\d)/g,'$1')
return name
}
function sourceName(r){return parentLabel(r,true)}
function grouped(rows){
let buckets=new Map()
for(let r of rows){
let type=kind(r),proc=purchaseKinds.includes(type)
let key=JSON.stringify([type,normName(r),norm(r.mark),proc?'':r.file||r.uid,proc?'':r.emb])
if(!buckets.has(key))buckets.set(key,[])
buckets.get(key).push(r)
}
let groups=[]
const unique=list=>[...new Set(list.filter(Boolean))]
for(let group of buckets.values()){
let mats=unique(group.map(x=>norm(x.mat)).filter(m=>m&&m!=='не определено'))
let parts=new Map()
for(let r of group){
let mat=norm(r.mat)
let key=mats.length<=1?'':mat&&mat!=='не определено'?mat:'?'
if(!parts.has(key))parts.set(key,[])
parts.get(key).push(r)
}
for(let items of parts.values()){
let r=items[0],total=items.reduce((sum,x)=>sum+x.total,0)
let names=unique(items.map(x=>x.mat).filter(m=>m&&norm(m)!=='не определено'))
let mass=unique(items.map(x=>x.mass==null?'':x.mass.toFixed(3)))
let parents=unique(items.map(sourceName))
groups.push({...r,type:kind(r),qty:total,total,mat:names[0]||'',mass:mass.length===1?Number(mass[0]):null,parents,parentName:parents.join(' | '),items,docs:unique(items.flatMap(x=>x.docs)),pdf:unique(items.flatMap(x=>x.pdf)),comment:unique(items.map(x=>notes[x.uid])).join(' | '),idx:unique(items.map(x=>x.idx)).join(', '),uncertain:!off130('matAll')&&(!names.length||items.some(x=>!x.mat||norm(x.mat)==='не определено'))})
}}
return groups
}
function purchaseMode(next){
if(outside)setOutside(false)
if(specMode)specSwitch(false)
buy=next===buy?'':next
buySearch='';$('buySearch').value='';buySort='name';buyDir=1
setOutside(false);render()
}
$('fast').onclick=()=>purchaseMode('Крепёж')
$('other33').onclick=()=>purchaseMode('Прочие')
$('pki').onclick=()=>purchaseMode('ПКИ')
$('buySearch').oninput=e=>{buySearch=e.target.value;showBuy()}
function showBuy(){
let rows=data.filter(r=>bought111(r)&&(!filters.owner44?.size||ownerMatch44(r,filters.owner44)))
const owner=ownerOnly111()
const collator=new Intl.Collator('ru',{numeric:true,sensitivity:'base'})
let groups=grouped(rows).filter(r=>norm([r.name,r.mark,r.idx,r.mat,r.parentName].join(' ')).includes(norm(buySearch)))
let get=r=>buySort==='parents'?r.parents.length:r[buySort]
groups.sort((a,b)=>buyDir*(typeof get(a)==='number'?get(a)-get(b):collator.compare(get(a),get(b))))
visiblePurchases=groups
$('buyTitle').textContent=buy+(owner?' · '+[shortIndex(owner),owner.name].filter(Boolean).join(' ')+(owner.total>1?' · в изделии '+owner.total+' шт.':''):filters.owner44?.size?' · в выбранных сборках':' · на одно изделие')
$('buyHeader').innerHTML=[['name','Наименование'],['mark','Обозначение'],['mat','Материал'],['parents','Веток'],['total','Всего, шт.']].map(([key,title])=>'<th data-buy-sort="'+key+'">'+title+(buySort===key?(buyDir===1?' ↑':' ↓'):'')+'</th>').join('')
$('buyRows').groups42=groups;$('buyRows').innerHTML=groups.map((r,i)=>'<tr data-font="'+(buy==='ПКИ'?'bought':'fastener')+'" data-buy-row="'+i+'" title="Показать вхождения"><td><button class="plain" data-expand>'+icon('right')+'</button>'+buyName111(r)+'</td><td>'+esc(r.mark||'—')+'</td><td>'+esc(r.mat||'—')+(r.uncertain?' <span class="warn" title="Материал указан не во всех вхождениях">△</span>':'')+'</td><td class="num">'+r.parents.length+'</td><td class="num">'+(owner?.total>1?'<span class="muted">'+r.total/owner.total+' × '+owner.total+' = </span>':'')+'<b>'+r.total+'</b></td></tr><tr data-font="'+(buy==='ПКИ'?'bought':'fastener')+'" hidden class="breakdown"><td colspan="5">'+r.items.map(x=>'<div><span>'+esc(sourceName(x))+'</span><span>'+esc(x.mat||'—')+'</span><b>'+x.total+' шт.</b></div>').join('')+'</td></tr>').join('')||'<tr><td class="center" colspan="5">Нет подходящих позиций</td></tr>'
$('count').textContent='Позиций '+groups.length+'  ·  Всего '+groups.reduce((a,x)=>a+x.total,0)+' шт.'
$('count').title='Сумма по всему изделию с учётом количества подсборок'
$('summary').textContent='Нажмите на строку, чтобы увидеть расчёт по веткам'
}
$('buyHeader').onclick=e=>{let key=e.target.dataset.buySort;if(key){buyDir=key===buySort?-buyDir:1;buySort=key;showBuy()}}
$('buyRows').onclick=e=>{const name=e.target.closest('[data-buy-name]');if(name)return editBuyName111(name);if(e.target.closest('input'))return;let tr=e.target.closest('[data-buy-row]');if(!tr)return;let detail=tr.nextElementSibling;detail.hidden=!detail.hidden;tr.querySelector('button').innerHTML=icon(detail.hidden?'right':'down')}
function buyView(){
let on=!!buy&&!outside&&!specMode
$('buyPanel').hidden=!on
$('fast').classList.toggle('active',on&&buy==='Крепёж')
$('other33').classList.toggle('active',on&&buy==='Прочие')
$('pki').classList.toggle('active',on&&buy==='ПКИ')
$('excel').hidden=outside||specMode;$('nameCheck').hidden=outside||specMode||on
$('repair45').hidden=on||specMode||outside;$('toolbar').classList.toggle('shop',on);$('owner44').hidden=specMode||outside;$('allRows43').hidden=on||specMode||outside
if(on){
$('paintModels').hidden=true
table.parentNode.hidden=true
for(let id of buy==='ПКИ'?['choose','export']:['choose','export','reset','undo','review'])$(id).hidden=true
document.querySelector('footer .hint').hidden=true
showBuy()
$('undo').disabled=!historyList.length
reviewCount200()
}
}


const xTitles={...Object.fromEntries(Object.entries(cols).map(([k,v])=>[k,v[0]])),idx:'Обозначение · внутр. индекс',mark:'Обозначение · децимальный номер',name:'Наименование',parentIdx:'Вхождение · внутр. индекс',parentMark:'Вхождение · децимальный номер',parentTitle:'Вхождение · наименование',parentName:'Полный путь вхождения',qty:'Кол. в сборке',total:'Всего, шт.',mass:'Масса 1 шт., г',docs:'Чертёж',spw:'Спецификация',filename:'Файл модели'}
function buildSheet(types,keys,tree,withExcluded){
let rows=data.filter(r=>inScope(r,withExcluded)&&types.includes(kind(r)))
if(buy&&(buySearch||filters.owner44?.size))rows=rows.filter(r=>kind(r)!==buy||visiblePurchases.some(g=>g.items.includes(r)))
let included=new Set(rows.map(r=>r.id))
let arr=[]
if(tree){
for(let r of rows)while(r.parent!==null){r=data[r.parent];included.add(r.id)}
function walk(r,level){
if(!included.has(r.id))return
arr.push({r,level})
for(let child of branchOrder(data.filter(x=>x.parent===r.id)))walk(child,level+1)
}
walk(data[0],0)
}else{
let groups=grouped(rows)
if(buy&&types.length===1&&types[0]===buy&&!withExcluded)groups=visiblePurchases
else groups.sort((a,b)=>a.type.localeCompare(b.type,'ru')||a.name.localeCompare(b.name,'ru',{numeric:true}))
arr=groups.map(r=>({r,level:0}))
}
const ownerFields={parentIdx:'idx',parentMark:'mark',parentTitle:'name'}
function ownerValues(r){
let parents=new Map()
for(let item of r.items||[r]){
if(item.parent==null)continue
let p=data[item.parent]
if(!p)continue
let key=JSON.stringify([p.idx,p.mark,p.name])
if(!parents.has(key))parents.set(key,p)
}
let owners=[...parents.values()]
return Object.fromEntries(Object.entries(ownerFields).map(([k,field])=>[k,owners.map(p=>p[field]||(owners.length>1?'—':'')).join(' | ')]))
}
function val(r,k,owners){
if(Object.hasOwn(ownerFields,k))return owners[k]
if(k==='type')return kind(r)
if(k==='parentName')return r.parentName||parentLabel(r,true)
if(k==='comment')return r.items?r.comment:notes[r.uid]||''
if(k==='first200')return [...new Set((r.items||[r]).map(first200).filter(Boolean))].join(' | ')
 if(k==='note200')return [...new Set((r.items||[r]).map(specNote200).filter(Boolean))].join(' | ')
if(['docs','pdf','spw'].includes(k))return [...new Set((r.items||[r]).flatMap(x=>x[k]||[]).map(id=>snapshot.files[id]?.split('\\').pop()).filter(Boolean))].join(', ')
if(k==='modified')return [...new Set((r.items||[r]).map(modifiedLabel).filter(v=>v!=='—'))].join(' | ')
if(k==='filename')return [...new Set((r.items||[r]).map(x=>x.filename))].join(' | ')
if(k==='name'&&tree&&r.excluded)return '⊘ '+r.name
if(k==='mass')return r.mass==null?'':r.mass>0&&r.mass<.05?.1:Math.round(r.mass*10)/10
return r[k]??''
}
return {title:(tree?'Дерево':'Сводный список')+' · '+types.join(', '),tree,indent:keys.includes('name')?keys.indexOf('name'):keys.includes('idx')?keys.indexOf('idx'):keys.indexOf('mark'),headers:keys.map(k=>k==='qty'&&!tree?'Количество, шт.':xTitles[k]),rows:arr.map(({r,level})=>{let owners=ownerValues(r);return {level,asm:kind(r)==='Сборка',cells:keys.map(k=>val(r,k,owners))}})}
}
$('excel').onclick=()=>{
let types=['Сборка','Деталь','ПКИ','Крепёж']
let position=['idx','mark','name'],parent=['parentIdx','parentMark','parentTitle']
let defaults=buy?['name','mark','mat','total','parentIdx','parentMark']:['idx','mark','name','type','qty','total','mat','mass','parentIdx','parentMark']
let keys=[...order.filter(k=>!position.includes(k)&&k!=='preview'&&k!=='parentName'),'spw','filename','parentName']
let idLabels={idx:'Внутренний индекс',mark:'Децимальный номер',name:'Наименование',parentIdx:'Внутренний индекс',parentMark:'Децимальный номер',parentTitle:'Наименование'}
let format=buy||flat?'list':'tree'
let group=(arr,selected,cls,labels)=>'<div class="xgroup '+cls+'">'+arr.map(k=>'<label class="option"><input type="checkbox" value="'+k+'" '+(selected.includes(k)?'checked':'')+'>'+labels[k]+'</label>').join('')+'</div>'
let html='<div class="xmode"><label class="option"><input type="radio" name="xm" id="xtree" '+(format==='tree'?'checked':'')+'>Дерево с уровнями</label><label class="option"><input type="radio" name="xm" '+(format==='list'?'checked':'')+'>Сводный список</label></div><b>Типы позиций</b>'+group(types,buy?[buy]:types,'xtypes',{Сборка:'Сборки',Деталь:'Детали',ПКИ:'ПКИ',Крепёж:'Крепёж'})+'<div class="line"><b>Столбцы</b><span class="grow"></span><button type="button" class="plain" id="xall">Все</button><button type="button" class="plain" id="xnone">Снять выбор</button></div><div class="xfields"><b>Позиция</b>'+group(position,defaults,'xcols',idLabels)+'<b>Вхождение <small>· непосредственная родительская сборка</small></b>'+group(parent,defaults,'xcols',idLabels)+'</div><b>Другие столбцы</b>'+group(keys,defaults,'xcols',xTitles)+'<p class="muted" id="xinfo"></p><p class="muted">Учитывается всё изделие без исключённых веток и внутренностей покупных узлов. Файл появится в папке Excel рядом со сборкой.</p>'
if(buy&&buySearch)html+='<p>Поиск в текущей группе · '+esc(buySearch)+'</p>'
if(diffs().length)html+='<p class="err">Выгружаются данные таблицы с неприменёнными правками.</p>'
html+='<div class="line"><span class="muted">Оформление · '+esc(excelStyle122().font)+' '+excelStyle122().size+' пт</span><span class="grow"></span><button type="button" id="xstyle122">Оформление…</button></div>'
let checked=cls=>[...document.querySelectorAll('.'+cls+' input:checked')].map(x=>x.value)
modal('Экспорт в Excel',html,()=>{
let t=checked('xtypes'),k=checked('xcols')
if(!t.length||!k.length){$('error').textContent='Выберите типы и столбцы';return false}
let sheet=buildSheet(t,k,$('xtree').checked,false)
if(!sheet.rows.length){$('error').textContent='Для выбранных типов нет позиций';return false}
sheet.style=excelStyle122()
setTimeout(()=>task('Создаю Excel…',async()=>{
let result=await request('/excel',sheet)
modal('Excel · '+result.count+' строк','<p>'+esc(result.file)+'</p>',()=>{setTimeout(()=>task('Открываю Excel…',()=>request('/showExcel',{key:result.key})),0)},'Открыть файл')
}),0)
},'Сохранить XLSX')
$('xstyle122').onclick=()=>excelStyleDialog122(()=>$('excel').click())
let info=()=>{$('xinfo').textContent=$('xtree').checked?'Родительские сборки сохраняются как заголовки веток. В Excel их можно сворачивать.':'Повторы суммируются по изделию. Несколько родительских сборок перечисляются через « | » в одном порядке.'}
info();document.querySelectorAll('.xmode input').forEach(x=>x.onchange=info)
for(let id of ['xall','xnone'])$(id).onclick=()=>document.querySelectorAll('.xcols input').forEach(x=>x.checked=id==='xall')
}


// «Оформление Excel»: the font, the colours of the head and the assemblies, the stripes, the zoom (excel_export checks them).
const excelDefault122={font:'GOST Type BU',size:12,italic:true,head:'#F6C6AD',asm:'#D0DFE6',stripes:true,zebra:'#F4F4F4',zoom:115}
function excelStyle122(){return {...excelDefault122,...(look.excel122||{})}}
// The fields of the Excel style: in «Настройки» (tab «Excel», 06-order-colors.js) and in the export window.
function excelFields122(s=excelStyle122()){
 const fonts=['GOST Type BU','GOST type A','GOST type B','Calibri','Arial','Times New Roman','Segoe UI']
 const color=(k,t)=>'<label class="set74"><span>'+t+'</span><input type="color" id="xs_'+k+'" value="'+s[k]+'"></label>'
 return '<div class="card74" id="xsFields122"><h4>Оформление выгрузки Excel</h4><label class="set74"><span>Шрифт</span><select id="xs_font">'+fonts.map(f=>'<option'+(f===s.font?' selected':'')+'>'+f+'</option>').join('')+'</select></label>'+
  '<label class="set74"><span>Размер, пт</span><select id="xs_size">'+[9,10,11,12,13,14].map(v=>'<option'+(v==s.size?' selected':'')+'>'+v+'</option>').join('')+'</select></label>'+
  '<label class="option set74"><span>Курсив</span><input type="checkbox" id="xs_italic" '+(s.italic?'checked':'')+'></label>'+
  color('head','Шапка таблицы')+color('asm','Строки сборок')+
  '<label class="option set74"><span>Полосы через строку</span><input type="checkbox" id="xs_stripes" '+(s.stripes?'checked':'')+'></label>'+color('zebra','Цвет полос')+
  '<label class="set74"><span>Масштаб листа, %</span><select id="xs_zoom">'+[100,115,130,150].map(v=>'<option'+(v==s.zoom?' selected':'')+'>'+v+'</option>').join('')+'</select></label>'+
  '<p class="muted">По умолчанию — как ведомость децимальных номеров бюро. Действует на этом компьютере.</p><div class="actions74"><button type="button" id="xs_reset">По умолчанию</button></div></div>'
}
function readExcel122(){return {font:$('xs_font').value,size:+$('xs_size').value,italic:$('xs_italic').checked,head:$('xs_head').value,asm:$('xs_asm').value,stripes:$('xs_stripes').checked,zebra:$('xs_zebra').value,zoom:+$('xs_zoom').value}}
function bindExcel122(){$('xs_reset').onclick=()=>{$('xsFields122').outerHTML=excelFields122(excelDefault122);bindExcel122()}}
function excelStyleDialog122(back){
 modal('Оформление Excel',excelFields122(),()=>{look.excel122=readExcel122();savePrefs();if(back)setTimeout(back,0)},'Сохранить')
 bindExcel122()
}
$('excel').addEventListener('contextmenu',e=>{e.preventDefault();excelStyleDialog122()})
