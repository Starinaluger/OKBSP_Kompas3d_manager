// «Классификатор ЕСКД» in a window of its own (class_action200 in 28-mini.py): the page of the manager with ?class=<project>, the dialog with
// the classifier fills it, so the keys and the watch over the dialogs work as in the manager. The window can be minimized and pinned over
// КОМПАС; closed, it is only hidden, so it comes back at once and as it was left. It writes nothing: neither the models nor the settings.
function openClass200(){
 const row=data[anchor]||{}
 let top=true
 try{top=localStorage.okbspClassTop!=='0'}catch{}
 $('dlg').close()
 request('/mini200',{action:'class',sid:snapshot.project,row:row.id??-1,stamp:snapshot.stamp,top}).catch(e=>modal('Классификатор ЕСКД','<p>'+esc(e.message)+'</p>'))
}
function classWindow200(row){
 if(class200)document.title='Классификатор ЕСКД'+(root?.name?' · '+root.name:'')
 modal('Классификатор ЕСКД','<div id="designations121"><details id="class71" open><summary hidden></summary></details></div>')
 const box=$('class71'),line=box.ownerDocument.createElement('button')
 if(data[row]?.file){selected.clear();selected.add(row)}
 bindClass71(box,data,snapshot.project)
 if(!class200)return
 line.type='button';line.id='classPin200';line.title='Держать окно поверх КОМПАСа и других программ'
 line.innerHTML=icon('mPin200')+'Поверх окон'
 box.querySelector('.top74 .line').append(line)
 const pin=toggle=>request('/pin',{window:'class',toggle,quiet:true}).then(x=>{line.setAttribute('aria-pressed',String(x.pinned));if(toggle)localStorage.okbspClassTop=x.pinned?'1':'0'}).catch(()=>{line.hidden=true})
 line.onclick=()=>pin(true)
 pin(false)
}
if(class200){
 document.body.classList.add('class200')
 // The dialog is the window: neither Esc nor a click past it closes it.
 $('dlg').addEventListener('cancel',e=>{e.preventDefault();e.stopImmediatePropagation()},true)
 $('dlg').addEventListener('close',()=>{if(!$('class71')?.isConnected||!$('dlg').open)setTimeout(()=>{if(!$('dlg').open)$('dlg').showModal()},0)})
 // A table read anew is taken when the window is asked for again, not under the hands.
 if(talk200.link)talk200.link.onmessage=null
 window.showClass200=async(sid,row,stamp)=>{
  lookTake200()
  if(sid!==snapshot.project||stamp&&stamp!==snapshot.stamp){
   const s=(await request('/tabs')).items.find(x=>x.project===sid)
   if(!s)return
   tabs.clear();views.clear();activate(s)
   return classWindow200(row)
  }
  if(row!=null)$('class71').pick71?.(data[row])
 }
}
