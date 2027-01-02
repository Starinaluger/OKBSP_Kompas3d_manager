// Two halves of the screen: the visual view (the side preview, 14-preview.js: drawings, the SPW sheet, the model) on the
// left and the structure on the right, or the other way round after ⇄ (swap190). The border is dragged (panelGrip39, 16-dock.js) and kept per project
// (look.halves190); a double click on the border makes the halves equal again. A double click on the header of a half
// spreads it over the whole screen and back (body[data-max190], 22-halves.css); the choice is not saved.
// The card and «Замечания» open at the right half (#dlg.right190, modal() in 05-edit.js).
function maximize190(side){
 const body=document.body,next=body.dataset.max190===side?'':side
 if(next)body.dataset.max190=next;else delete body.dataset.max190
 // The half on the screen is the active one (46-equal190.js), so Tab goes to the other.
 if(next)activeHalf190(next==='left'?'main':'other')
 // The picture of the left half is drawn for its new size; the table measures its columns again.
 requestAnimationFrame(()=>{refresh36();if(next==='right')window.pairShow190?.();scheduleTT?.()})
}
// ⇄ and Ctrl+U change the places of the halves, as in Total Commander (look.swap190, panelSide42 in 16-dock.js).
// «Слева» and «справа» below are the visual half and the structure: maximize190 and the pages keep these names.
function swap190(){
 const old=shownViews200()
 look.swap190=!look.swap190
 if(!look.swap190)delete look.swap190
 savePrefs()
 gridSide38()
 placePinned2()
 moveViews200(old)
 for(const b of document.querySelectorAll('.swap190'))b.setAttribute('aria-pressed',String(!!look.swap190))
 requestAnimationFrame(()=>{refresh36();scheduleTT?.();if(strip190?.current>=0)stripGo190(strip190.current)})
}
document.addEventListener('keydown',e=>{
 if(!e.ctrlKey||e.altKey||e.shiftKey||e.metaKey||e.code!=='KeyU'||$('dlg').open||!pop.hidden)return
 if(e.target.closest('input,textarea,[contenteditable]'))return
 e.preventDefault();e.stopImmediatePropagation();swap190()
},true)
// The header of the left half: its title line, but not its list of sources and its buttons.
for(const dock of docks36.values()){
 const header=dock.querySelector('.dockHeader134')
 header.title='Двойной щелчок — на весь экран и обратно'
 header.addEventListener('dblclick',e=>{if(!e.target.closest('select,button'))maximize190('left')})
 // ⇄ before ⚙ and ×.
 const swap=document.createElement('button')
 swap.type='button';swap.className='swap190';swap.textContent='⇄'
 swap.title='Поменять половины местами · Ctrl+U';swap.setAttribute('aria-pressed',String(!!look.swap190))
 swap.onclick=swap190
 const gear=[...header.querySelectorAll('button')].at(-2)
 if(gear)gear.before(swap);else header.append(swap)
}
// The header of the right half: the line with the name of the project above the table, past its buttons and fields.
document.querySelector('#workspace .projectHeading59').addEventListener('dblclick',e=>{
 if(!e.target.closest('button,select,input,label'))maximize190('right')
})
// Esc gives back both halves when nothing else is open.
document.addEventListener('keydown',e=>{
 if(e.key!=='Escape'||!document.body.dataset.max190||$('dlg').open||!pop.hidden||e.target.closest('input,textarea,select'))return
 maximize190(document.body.dataset.max190)
})

// The pinned columns of «Структура» are in 45-pins190.js.