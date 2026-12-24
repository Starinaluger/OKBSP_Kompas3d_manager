// Exclusions by rule for one object (user's plan, item 2): in the card and in the window of the red button
// a list «Отдельные проверки» switches off single checks of this object, the others stay.
// look.rules190 = {key113(r): ['name','sb:lead_none',…]} — kept by the file of the model on this computer, as «Не проверять
// этот объект» (unchecked113). Keys without «sb:» are the checks of the structure (excluded71, 07-requests-files.js);
// keys with «sb:» are the kinds of «СП ↔ СБ» (18-sb-check.py), filtered in «Замечания» (37-remarks.js).
const rules190={
 own:[['name','Наименование и имя файла'],['mark','Обозначение и имя файла'],['idx','Внутренний индекс в имени файла'],['src','Вписанное в сборке вместо модели'],['dup','Возможный дубль'],['link','Связь чертежа с моделью']],
 part:[['docs','Нет чертежа']],
 asm:[['docs','Нет сборочного чертежа'],['spw','Нет спецификации']],
 // As a component: the line of its position in the specification of the parent assembly.
 pos:[['sb:lead_none','Нет выноски'],['sb:lead_manual','Номер выноски вписан вручную'],['sb:lead_pos','Номер выноски не совпадает с позицией'],['sb:sheet_missing','Нет строки в СП на листе СБ'],['sb:sheet_pos','Другая позиция в СП на листе СБ'],['sb:asm_manual','Строка СП без связи с моделью'],['sb:asm_gone','Строка СП, которой нет в сборке'],['sb:asm_qty','Количество в СП и в сборке'],['sb:asm_data','Данные в СП и в сборке']],
 // As an assembly: its own specification and assembly drawing.
 spec:[['sb:nodraw','СБ не подключена к СП'],['sb:dup','Одна позиция у нескольких строк'],['sb:sheet_extra','Лишняя строка в СП на листе'],['sb:lead_orphan','Выноска связана с чужой строкой'],['sb:lead_mixed','Ручной номер рядом со связанными'],['sb:partial','Часть видов не прочиталась'],['sb:nokey','Строки без ключа'],['sb:asm_missing','Компонента сборки нет в СП']]
}
function rulesOf190(r){
 if(!r)return []
 const list=[...(r.file?rules190.own:[]),...(r.file?(r.a?rules190.asm:rules190.part):[])]
 if(r.parent!=null&&data[r.parent]?.a)list.push(...rules190.pos)
 if(r.a&&r.spw?.length)list.push(...rules190.spec)
 return list
}
function ruleOff190(r,key){
 const map=look.rules190
 if(!map||!r||r.owners71)return false
 return !!map[key113(r)]?.includes(key)
}
function setRule190(r,key,off){
 const map=look.rules190??={},k=key113(r),list=new Set(map[k]||[])
 if(off)list.add(key);else list.delete(key)
 if(list.size)map[k]=[...list];else delete map[k]
 savePrefs();render()
 if(drawShown200())rebuild33?.()
}
// An issue of «СП ↔ СБ» of the specification of owner is off when the assembly is told so, or when every component of its
// position is. A component that stands in several assemblies is taken by its file, so it is off in all of them.
function sbOff190(owner,issue){
 const key='sb:'+issue.kind
 if(ruleOff190(owner,key))return true
 if(!issue.pos||!owner)return false
 const kids=data.filter(x=>x.parent===owner.id&&String(x.pos130||'')===issue.pos)
 return kids.length>0&&kids.every(x=>ruleOff190(x,key))
}
function ruleBox190(r){
 const list=rulesOf190(r)
 if(!list.length||unchecked113(r))return ''
 const off=list.filter(([k])=>ruleOff190(r,k)).length
 const row=([k,name])=>'<label class="option"><input type="checkbox" data-rule190="'+esc(k)+'"'+(ruleOff190(r,k)?'':' checked')+'> '+esc(name)+'</label>'
 const part=(title,keys)=>{const rows=list.filter(([k])=>keys.some(([x])=>x===k));return rows.length?'<div class="group190">'+title+'</div>'+rows.map(row).join(''):''}
 return '<details class="rules190"'+(off?' open':'')+'><summary>Отдельные проверки'+(off?' · выключено '+off:'')+'</summary>'+
  '<p class="muted">Снятая галочка выключает одну проверку только у этого объекта, остальные работают. Действует на этом компьютере.</p>'+
  part('Структура',[...rules190.own,...rules190.part,...rules190.asm])+
  part('Позиция в спецификации сборки',rules190.pos)+
  part('Своя спецификация и СБ',rules190.spec)+'</details>'
}
function bindRules190(box,r,after){
 for(const tick of box.querySelectorAll('[data-rule190]'))tick.onchange=()=>{setRule190(r,tick.dataset.rule190,!tick.checked);after?.()}
}
