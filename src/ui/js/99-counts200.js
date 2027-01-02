// The counters of the files (tallyFiles, 07-requests-files.js) stand between the halves under the buttons: a sign, the number under it, the
// name in the tip (the user, 2026-12-27). The status line then takes no height: its message comes up at the bottom for a while.
// Where the column is not seen (the small window, a half over the whole window, the purchases) both stand in the status line.
const countSigns200=[['Сборки','sub'],['Детали','part'],['Чертежи','draw'],['PDF',''],['Детали без чертежей','part',1],['Сборки без чертежей','sub',1],['Сборки без спецификации','spec',1],['Спецификации','spec']]
function countSign200(i,n){
 const [,type,lack]=countSigns200[i]
 return '<span class="countSign200'+(lack?' lack200'+(n?' some200':''):'')+'"'+(type?' data-type200="'+type+'"':'')+' aria-hidden="true">'+(type?typeIcon200(type):'<b>PDF</b>')+'</span>'
}
function countTip200(i,n){return countSigns200[i][0]+' · '+n+'\nЩелчок — показать только их, ещё раз — всё.'}
{
 const count=$('count'),foot=count.parentNode,mid=halves190.mid,msg=$('msg'),page=foot.parentNode
 let timer
 msg.setAttribute('role','status')
 const say=()=>{
  clearTimeout(timer)
  const text=msg.textContent.trim()
  const volume=text&&document.querySelector('.solid200.on200:not([hidden])')
  foot.classList.toggle('volumeMsg2',!!volume)
  foot.classList.toggle('filmMsg2',!!volume&&volume.classList.contains('hasFilm2'))
  foot.classList.toggle('quiet200',!text)
  // What went wrong stays longer.
  if(text)timer=setTimeout(hide,/^Не |ошибк/i.test(text)?25000:5000+60*text.length)
 }
 const hide=()=>{if(foot.matches(':hover'))timer=setTimeout(hide,1500);else foot.classList.add('quiet200')}
 const place=()=>{
  const inside=!!mid.offsetWidth&&!!count.querySelector('.quick'),home=inside?mid:foot
  if(count.parentNode!==home){if(inside)mid.append(count);else foot.prepend(count)}
  if(page.classList.contains('bare200')!==inside){page.classList.toggle('bare200',inside);say()}
 }
 new MutationObserver(place).observe(count,{childList:true})
 new MutationObserver(say).observe(msg,{childList:true,characterData:true,subtree:true})
 new ResizeObserver(()=>requestAnimationFrame(()=>wait200(place)||place())).observe(mid)
 foot.addEventListener('click',()=>{if(page.classList.contains('bare200'))foot.classList.add('quiet200')})
 place();say()
}
