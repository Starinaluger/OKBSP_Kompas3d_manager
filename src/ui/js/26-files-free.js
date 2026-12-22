// «Проводник» on its own tab: the explorer of «Папка проекта» without a project, from the home folder
// (the same one as in the choice of an assembly, 26-browse.py). The state lives in free111 and freeTab111 (10-projects.js).
// The project of the window stays loaded underneath; its toolbars are hidden (19-folder-look.css).
const freeSearch111={}
function openFree111(){
 if(document.body.classList.contains('busy'))return
 if(!free111){
  if(snapshot.project&&!homeVisible56&&!blankTab)stash()
  if(inFolder111())folderMode111(false)
  if(typeof drawingsOpen!=='undefined'&&drawingsOpen)drawingMode(false)
 }
 closeHome56();blankTab=false
 free111=true;freeTab111=true;look.freeTab111=true;savePrefs()
 $('welcome').hidden=true;$('workspace').hidden=false
 document.body.classList.add('free111')
 // The search of the folder lives in the toolbar of the project: without a project it moves to the bar of the folder.
 const q=$('query111')
 if(!freeSearch111.parent){freeSearch111.parent=q.parentNode;freeSearch111.next=q.nextSibling}
 hostPanels200()
 document.querySelector('main').classList.add('folderMode111');$('folderView111').hidden=false
 startFolder111()
 $('fCrumbs111').after(q)
 paintTabs()
 $('fileList111').focus({preventScroll:true})
}
function leaveFree111(){
 if(!free111)return
 free111=false
 document.body.classList.remove('free111')
 const q=$('query111')
 if(freeSearch111.parent){freeSearch111.parent.insertBefore(q,freeSearch111.next);freeSearch111.parent=null}
 q.value=''
 document.querySelector('main').classList.remove('folderMode111');$('folderView111').hidden=true;hostPanels200()
}
function closeFree111(){
 const shown=free111
 freeTab111=false;look.freeTab111=false;savePrefs()
 if(!shown)return paintTabs()
 leaveFree111()
 if(snapshot.project&&tabs.has(snapshot.project))activate(tabs.get(snapshot.project))
 else openHome56(false)
}
