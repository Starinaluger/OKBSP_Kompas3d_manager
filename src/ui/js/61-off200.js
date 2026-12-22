// «Отключённые проверки»: everything that has been told not to be checked, in one list with «Вернуть». Five places keep it:
// one remark (look.skips200, 67-skips200.js),
// a whole object (look.unchecked113), one check of an object (look.rules190), one check of a drawing (look.drawingChecksOff133)
// and what is off for all in «Настройки → Проверки» (look.checks130, look.layerRules71).
function offList200(){
 const out=[],byKey=new Map(),names=new Map(checks130.flatMap(([,list])=>list.map(([k,name])=>[k,name]))),rules=new Map(Object.values(rules190).flat())
 for(const r of data)if(!byKey.has(key113(r)))byKey.set(key113(r),r)
 const title=r=>[shortIndex(r),r.name].filter(Boolean).join(' · ')||baseName77(r.filename),file=k=>baseName77(k.replace(/^uid:/,''))
 const add=(group,here,name,what,back)=>out.push({group,here,name,what,back})
 for(const k of look.unchecked113||[]){
  const r=byKey.get(k)
  add('Объекты',!!r,r?title(r):file(k),'не проверяется совсем',()=>{look.unchecked113=look.unchecked113.filter(x=>x!==k)})
 }
 for(const [k,list] of Object.entries(look.rules190||{}))for(const rule of list){
  const r=byKey.get(k)
  add('Объекты',!!r,r?title(r):file(k),rules.get(rule)||rule,()=>{const left=look.rules190[k].filter(x=>x!==rule);if(left.length)look.rules190[k]=left;else delete look.rules190[k]})
 }
 for(const [k,list] of Object.entries(look.drawingChecksOff133||{}))for(const check of list){
  const path=snapshot.files?.[k]
  add('Чертежи',!!path,path?baseName77(path):'Чертёж другого проекта',names.get('dw:'+check)||drawFields[check]||check,()=>{const all=look.drawingChecksOff133,left=all[k].filter(x=>x!==check);if(left.length)all[k]=left;else delete all[k]})
 }
 for(const [k,list] of Object.entries(look.skips200||{}))for(const x of list){
  const path=snapshot.files?.[k]
  add('Отдельные замечания',!!path,path?baseName77(path):'Файл другого проекта',x.t,()=>{const left=look.skips200[k].filter(y=>y.s!==x.s);if(left.length)look.skips200[k]=left;else delete look.skips200[k]})
 }
 for(const [k,on] of Object.entries(look.checks130||{}))if(on===false)add('Во всех проектах',true,names.get(k)||k,k.startsWith('dw:')?'у всех чертежей':'у всех моделей',()=>{delete look.checks130[k]})
 for(const [k,layers] of Object.entries(look.layerRules71||{}))for(const layer of layers||[])add('Во всех проектах',true,'Слой «'+layer+'»',k==='fileNames'?'имена файлов':checks71[k]||k,()=>{look.layerRules71[k]=look.layerRules71[k].filter(x=>x!==layer)})
 return out
}
function showOff200(){
 const all=offList200(),list=all.filter(x=>x.here),far=all.length-list.length
 const part=group=>{const rows=list.filter(x=>x.group===group);return rows.length?'<section class="remarks181"><h4>'+group+'<small class="muted">'+rows.length+'</small></h4>'+rows.map(x=>'<div class="remark181"><span class="grow">'+esc(x.name)+'<small class="what200">'+esc(x.what)+'</small></span><button type="button" data-back200="'+list.indexOf(x)+'">Вернуть</button></div>').join('')+'</section>':''}
 modal('Отключённые проверки',(list.length?['Объекты','Чертежи','Отдельные замечания','Во всех проектах'].map(part).join(''):'<p>В этом проекте проверяется всё.</p>')+
  (far?'<p class="muted">Ещё '+far+' отключено в других проектах. Чтобы вернуть, откройте тот проект.</p>':'')+'<p class="muted">Список хранится на этом компьютере.</p>',null)
 $('body').onclick=e=>{
  const b=e.target.closest('[data-back200]')
  if(!b)return
  const x=list[+b.dataset.back200]
  x.back();savePrefs();render()
  skipsPaint200()
  noteStatus('Проверка возвращена · '+x.name+' · '+x.what)
  showOff200()
 }
}
const offButton200=()=>{const n=offList200().filter(x=>x.here).length;return '<button type="button" id="offList200"'+(n?'':' disabled')+' title="Всё, что помечено «Не проверять», с кнопкой «Вернуть»">Отключённые проверки · '+n+'</button>'}
document.addEventListener('click',e=>{if(e.target.closest?.('#offList200')){e.preventDefault();$('dlg').close();setTimeout(showOff200,0)}})
