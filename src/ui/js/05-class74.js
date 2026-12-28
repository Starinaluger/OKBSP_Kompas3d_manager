// Signs of a flat part, ЕСКД 741: a value, where it comes from, and the change by hand. The code is counted by the server (19-class74.py).
const SIGNS74={
 form:['Контур',{quad:'Четырёхугольный',tri:'Треугольный',poly:'Пяти- и более угольный',curve:'Криволинейный',comb:'Комбинированный'}],
 angles:['Углы',{right:'Прямые',oblique:'Непрямые',mixed:'Прямые и непрямые'}],
 convex:['Контур в плане',{true:'Выпуклый',false:'Вогнутый'}],
 curves:['Элементы криволинейности',{out:'Выпуклые',in:'Вогнутые',both:'Выпуклые и вогнутые'}],
 repeat:['Повторяющиеся элементы контура',{false:'Нет',true:'Есть'}],
 steps:['Основные плоскости',{0:'Гладкие',1:'Ступенчатые, с одной стороны',2:'Ступенчатые, с двух сторон'}],
 flat:['Выступы',{true:'Плоские',false:'Неплоские'}],
 grooves:['Пазы на основных плоскостях',{false:'Нет',true:'Есть'}],
 sides:['Пазы на гранях',{false:'Нет',true:'Есть'}],
 holes:['Отверстия',{no:'Нет',round:'Круглые',other:'Некруглые',both:'Круглые и некруглые'}],
 use:['Назначение',{plain:'Плоскостная',bent:'Изогнутая из листа',lever:'Рычаг, тяга',support:'Опора, кронштейн',body:'Корпус'}]}
// A part with another purpose is not of 741. Only the subclass is known, its last digits are chosen by the guide.
const PURPOSE74={bent:['745___','Изогнутые из листов, полос и лент — подкласс 745','изогнутая из листа'],lever:['743___','Рычажные, шатунные, кулисные, грузовые, тяговые — подкласс 743','рычаг, тяга'],support:['73____','Опоры и кронштейны — класс 73, обычно 733 или 734','опора, кронштейн'],body:['73____','Корпуса — класс 73, обычно 731 или 732','корпус']}
// A measured sign is the usual case and has no word beside it.
const SOURCES74={user:'вручную',guess:'не проверено'}
function panel74(host,changed){
 const blank=()=>({kind:74,length:'',width:'',height:'',form:'quad',angles:'right',convex:true,curves:'out',repeat:false,holes:'no',grooves:false,steps:0,flat:true,sides:false,use:'plain',src:{},doubt:{},notes:[]})
 let f=blank()
 // Only the signs that matter for this shape: a rectangle has no curves, a smooth plate has no ledges.
 function need(k){
  const steps=+f.steps>0
  return k==='angles'?!steps&&(f.form==='quad'||f.form==='poly'&&!f.convex&&!f.repeat):
   k==='convex'?!steps&&f.form!=='quad'&&f.form!=='tri':
   k==='curves'?!steps&&f.form==='comb'&&!f.convex&&!f.repeat:
   k==='repeat'?!steps&&!f.convex&&(f.form==='poly'||f.form==='comb'):
   k==='flat'?steps:k==='sides'?steps&&f.flat:true
 }
 const source=(k,name)=>k==='check'?'<button type="button" class="src74 check" data-ok="'+name+'" title="Признак определён ненадёжно. Щелчок — подтвердить это значение">уточнить</button>':SOURCES74[k]?'<small class="src74">'+SOURCES74[k]+'</small>':''
 function draw(){
  const at=host.contains(document.activeElement)?document.activeElement.dataset:{}
  const size=(k,t,hint)=>'<label title="'+hint+'">'+t+' <input class="edit" type="number" step="any" min="0" data-size="'+k+'" value="'+esc(String(f[k]))+'"></label>'
  const fact=(t,v,hint='')=>'<span>'+t+'</span><span class="found74"'+(hint?' title="'+hint+'"':'')+'>'+v+'</span>'
  const counts=(...list)=>list.filter(x=>x[1]).map(x=>x[0]+x[1]).join(', ')
  host.innerHTML='<div class="line sizes74">'+size('length','L','Длина. Большая сторона контура')+size('width','B','Ширина. Меньшая сторона контура')+size('height','H','Высота. Толщина, размер между основными плоскостями')+'<span class="muted">'+(f.length&&f.width?'L/B = '+(f.length/f.width).toFixed(2).replace('.',','):'')+'</span></div><div class="signs74">'+
   Object.entries(SIGNS74).filter(([k])=>need(k)).map(([k,[t,vals]])=>'<label for="sign74'+k+'">'+t+'</label><select class="edit" id="sign74'+k+'" data-sign="'+k+'">'+
    Object.entries(vals).map(([v,n])=>'<option value="'+v+'"'+(String(f[k])===v?' selected':'')+'>'+n+'</option>').join('')+'</select>'+source(f.src?.[k],k)).join('')+
   (f.sides_n?(f.chamfers||f.fillets?fact('Не учтены на углах',counts(['фаски: ',f.chamfers],['скругления: ',f.fillets]),'Правило записано для тел вращения, здесь по аналогии'):'')+
    (f.round||f.other?fact('Найдено отверстий',counts(['круглых: ',f.round],['некруглых: ',f.other])):'')+
    (f.threads?fact('Условная резьба','Есть'):''):'')+'</div>'
  const back=at.sign?'[data-sign="'+at.sign+'"]':at.size?'[data-size="'+at.size+'"]':''
  if(back)host.querySelector(back)?.focus()
 }
 const value=(k,v)=>v==='true'?true:v==='false'?false:k==='steps'?+v:v
 function own(k){f.src={...f.src,[k]:'user'};f.doubt={...f.doubt};delete f.doubt[k]}
 host.onchange=e=>{
  const k=e.target.dataset.sign,s=e.target.dataset.size
  if(k){f[k]=value(k,e.target.value);own(k)}
  else if(s)f[s]=e.target.value===''?'':+e.target.value
  else return
  draw();changed()
 }
 host.onclick=e=>{const k=e.target.closest('[data-ok]')?.dataset.ok;if(k){own(k);draw();changed()}}
 return {
  show(next){f={...blank(),...next};draw()},
  clear(){f=blank();draw()},
  purpose(){return PURPOSE74[f.use]},
  value(){return f},
  use(k){f.use=k;own('use');draw()},
  read(){return f.length>0&&f.width>0&&f.height>0&&+f.width<=+f.length?f:null}
 }
}
