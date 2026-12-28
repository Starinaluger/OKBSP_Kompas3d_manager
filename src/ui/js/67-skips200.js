// «Не проверять» for one remark: the right button on a marked place of a sheet of the strip, on a remark over the sheets or on a
// row of the sheet «СП». Only this very remark of this very drawing goes away; when the text of the field, the model or the
// remark itself changes, it is another remark and it is shown again. look.skips200 = {key of the CDW or SPW: [{s: sign, k: field, t: text}]}.
function skipOn200(key,sign){return !!look.skips200?.[key]?.some(x=>x.s===sign)}
function drawSign200(row,k){return k+'|'+drawCompare(row.draft[k])+'|'+drawCompare(drawTarget(row,k))}
// The number of the local signs is left out: one more of them is the same remark.
function roughSign200(row){const a=rough33(row);return 'ra|'+(row.draft.ra||'')+'|'+(a.missing?'missing':a.tip)}
function roughTip200(row){return ignored33(row,'ra')||skipOn200(row.key,roughSign200(row))?'':rough33(row).tip}
function typoSign200(t){return 'typo|'+t.k+'|'+t.word.toLowerCase()}
function posSign200(x){return 'pos|'+x.pos130+'|'+x.name}
function codeSign200(row){return 'code|'+(row.draft[zoneCode200]||'').trim()}
function specSign200(x){return 'sp|'+(x.field||'format')+'|'+bare200(x.name||'')+'|'+x.text}
// What is switched off at this place of the drawing and still is there.
function skipsHere200(row,k){
 return (look.skips200?.[row.key]||[]).filter(x=>x.k===k&&(x.s.startsWith('typo|')?(row.draft[k]||'').toLowerCase().includes(x.s.split('|')[2]):x.s===(k==='ra'?roughSign200(row):k===zoneCode200?codeSign200(row):drawSign200(row,k))))
}
function skipSet200(key,x,on){
 const all=look.skips200??={},left=(all[key]||[]).filter(y=>y.s!==x.s)
 if(on)left.push({s:x.s,k:x.k,t:x.t})
 if(left.length)all[key]=left;else delete all[key]
 savePrefs()
 // Only the link of a drawing is shown in «Структура» too. The strip stays on its sheet: render() leads it to the chosen row.
 if(x.s==='link'){const at=strip190.current;render();setTimeout(()=>{if(strip190.current!==at&&!strip190.box?.hidden)stripGo190(at)},500)}
 skipsPaint200()
 noteStatus(on?'Не проверяется · '+x.t+'. Вернуть: «Замечания» → «Отключённые проверки»':'Проверка возвращена · '+x.t)
}
function skipsPaint200(){
 zones200.issues=null;zonesPaint200();dotsPaint200()
 if(session150&&$('spSheets150'))paintIssues200()
 if(drawShown200())rebuild33?.()
 count181()
}
const skipShort200=v=>v.length>70?v.slice(0,69)+'…':v
// brief: the menu stands at the remark itself, so one remark needs no words of its own.
function skipItems200(key,list,off,brief=false){
 const mine=list.filter(x=>x.sign),one=brief&&mine.length+off.length===1
 return [...mine.map(x=>[one?'Не проверять это замечание':'Не проверять · '+skipShort200(x.text),()=>skipSet200(key,{s:x.sign,k:x.k,t:x.label},true)]),
  ...off.map(x=>[one?'Вернуть проверку':'Вернуть проверку · '+skipShort200(x.t),()=>skipSet200(key,x,false)])]
}
// Before the menu of the preview. A place with nothing to say keeps that menu.
window.addEventListener('contextmenu',e=>{
 const b=e.target.closest?.('.strip190 [data-zone200],.strip190 [data-say200]')
 if(e.defaultPrevented||!b||pop.contains(e.target))return
 const page=b.closest('[data-page190]'),p=strip190.pages[page?+page.dataset.page190:strip190.current],k=b.dataset.zone200,spec=specEntry200(p)
 const row=spec?null:zoneRow200(p),all=spec?specIssues200(p):zoneIssues200(row),list=b.dataset.say200!=null?all.slice(+b.dataset.say200,+b.dataset.say200+1):all.filter(x=>x.k===k)
 const off=row&&page?skipsHere200(row,k):[],items=skipItems200(spec?spec.spw:row?.key,list,off,true)
 if(!items.length)return
 const part=spec&&list[0].link&&data.find(r=>r.uid===list[0].uid)
 const first=spec&&list[0].tie?['Брать из модели…',()=>tieAsk200(list[0].tie.uids,list[0].tie.k)]:part?[specFix200(list[0]),()=>links200(part,{owner:spec.r,attach:true})]:spec?['Исправить на листе СП',()=>specGo200(spec,list[0])]:k?['Изменить…',()=>zoneEdit200(row,k,b.isConnected?b:strip190.scroll.querySelector('.current190 [data-zone200="'+CSS.escape(k)+'"]')||strip190.scroll),!!(row.lock||row.error)]:list[0]?.sign==='link'?linkFix200(row.key):null
 e.stopImmediatePropagation();zoneClose200();cancel33()
 openMenu(e,spec?list[0].title:k?zoneNames200[k]:'Замечание',[...(first?[first]:[]),...(p?.r?[['Исправить связи…',()=>links200(part||p.r,part?{owner:spec.r}:{})],null,['Связанные файлы  ›',()=>linkedMenu200(e,p.r,p.key)]]:[]),null,...items])
},true)
