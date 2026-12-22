// Material dragged from «База крепежа ОКБСП» onto the «Материал» column.
// The server calls materialDrop113 with window coordinates in device pixels (09-material-drop.py).
// The cell under the cursor decides the targets: its group of picked cells, else the checked rows, else its own row.
function dropTargets113(td){
 const row=data[+td.closest('tr[data-id]')?.dataset.id]
 if(!row)return []
 let rows
 if(picked.has(td.dataset.key)){
  rows=[...$('rows').querySelectorAll('td[data-k="mat"]')].filter(c=>picked.has(c.dataset.key)).map(c=>data[+c.closest('tr[data-id]').dataset.id])
 }else if(selected.has(row.id))rows=[...selected].map(i=>data[i])
 else rows=[row]
 return [...new Set(rows.filter(r=>r&&!r.a))]
}
function dropMark113(rows){
 for(const td of $('rows').querySelectorAll('td.drop113'))td.classList.remove('drop113')
 const ids=new Set(rows.map(r=>r.id))
 for(const td of $('rows').querySelectorAll('td[data-k="mat"]'))if(ids.has(+td.closest('tr[data-id]').dataset.id))td.classList.add('drop113')
}
function materialDrop113({stage,x,y,material}){
 dropMark113([])
 if(stage==='leave')return {ok:false}
 if(homeVisible56||$('workspace').hidden||document.querySelector('dialog[open]')||document.body.classList.contains('busy'))
  return {ok:false,text:'Откройте таблицу проекта и закройте окна'}
 const scale=window.devicePixelRatio||1
 const td=document.elementFromPoint(x/scale,y/scale)?.closest(':is(#rows,#rows2) td[data-key]')
 if(!td||td.dataset.k!=='mat')return {ok:false,text:'Отпустите над ячейкой «Материал» детали'}
 const rows=dropTargets113(td).filter(inProject83)
 if(!rows.length)return {ok:false,text:'Для записи материала нужна деталь с файлом в проекте'}
 if(stage==='hover'){dropMark113(rows);return {ok:true,count:rows.length}}
 if(typeof material?.name!=='string'||!material.name.trim())return {ok:false,text:'У материала нет названия'}
 if(!Number.isFinite(Number(material.rho))||Number(material.rho)<=0)return {ok:false,text:'У материала нет плотности. Заполните её и сохраните материал.'}
 const name=material.name.trim()
 known78.set(name,{...material,name})
 applyEdit60(rows,materialChanges78({...material,name}))
 const text='Материал «'+material.name+'» внесён · деталей '+rows.length+' · нажмите «Применить изменения»'
 $('msg').textContent=text
 return {ok:true,count:rows.length,text}
}
