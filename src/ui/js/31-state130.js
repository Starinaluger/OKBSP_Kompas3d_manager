// The state of the window as classes on body and main, for the CSS.
// Rules like main:has(#outside:not([hidden])) made the browser check body and main again after every change
// of the page and recalculate the style of all 13 000 elements: ~140 ms for each new text or picture.
// A class on body or main costs nothing until the state really changes. The extra :not(#n130) in the CSS keep the weight
// of the old selectors (an id inside :has), so the order of the rules stays as it was.
//  body.drawMode130 — «Чертежи» (main.drawMode)
//  body.look130     — «Просмотр» in «Папка проекта»
//  main.outside130  — «Вне сборки» (#outside shown)
//  main.shop130     — «Крепёж», «ПКИ» (#toolbar.shop)
//  main.spec130, main.buy130 — the panels of the specification and of the purchases are shown
//  main.flat130     — the button «Список» stands on the bars
function state130(){
 const main=document.querySelector('main'),body=document.body
 if(!main)return
 const shown=id=>{const el=document.getElementById(id);return !!el&&!el.hidden}
 const flat=main.querySelector('.item72[data-tool=flat]')
 const view=document.getElementById('folderView111')
 const set=(el,name,on)=>{if(el.classList.contains(name)!==on)el.classList.toggle(name,on)}
 set(body,'drawMode130',main.classList.contains('drawMode'))
 set(body,'look130',shown('workspace')&&main.classList.contains('folderMode111')&&!!view&&!view.hidden&&!view.classList.contains('half200')&&view.classList.contains('look111'))
 set(main,'outside130',shown('outside'))
 set(main,'shop130',!!document.getElementById('toolbar')?.classList.contains('shop'))
 set(main,'spec130',shown('specPanel'))
 set(main,'buy130',shown('buyPanel'))
 set(main,'flat130',!!flat&&!flat.hidden)
}
{
 let queued=false
 const later=()=>{if(!queued){queued=true;queueMicrotask(()=>{queued=false;state130()})}}
 // Only the attributes that the states depend on; a microtask gathers a whole render into one check.
 new MutationObserver(later).observe(document.body,{subtree:true,attributes:true,attributeFilter:['hidden','class']})
 state130()
}
