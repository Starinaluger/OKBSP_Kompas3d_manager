// One tip on «Домой», another at every opening (the user's request of 2026-12-25). Nothing turns by itself and nothing slides.
// The tips are those topics of the help (62-help200.js) that have a third, short text; 1 there means the answer itself.
function homeTips200(){return help200.filter(x=>x[2]).map(([title,answer,short])=>[title,short===1?answer:short])}
function homeTip200(step){
 const box=$('homeTip200'),tips=homeTips200()
 box.hidden=!!look.homeTipsOff200||!tips.length
 if(box.hidden)return
 const was=Number(localStorage.getItem('homeTip200')??-1),at=((Number.isInteger(was)?was:-1)+step+tips.length*2)%tips.length
 localStorage.setItem('homeTip200',at)
 box.querySelector('b').textContent=tips[at][0]
 box.querySelector('p').textContent=tips[at][1]
 box.querySelector('p').classList.toggle('list200',tips[at][1].includes('\n'))
 box.querySelector('small').textContent='Совет '+(at+1)+' из '+tips.length
}
$('homeTip200').onclick=e=>{const b=e.target.closest('[data-tip200]');if(b)homeTip200(+b.dataset.tip200)}