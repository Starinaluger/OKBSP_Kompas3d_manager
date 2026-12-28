// «Папка проекта»: the folders on the left, the files on the right, as in Explorer.
// view: '' is the folder of the project, otherwise one of the folders above it (after «Вверх»).
const files111={project:'',view:'',path:'',here:{view:'',path:''},back:[],ahead:[],items:[],dirs:[],stars:[],name:'',open:new Set(['']),sel:new Set(),anchor:'',clip:null,turn:0,more:false}
const fileViews111={details:['Таблица','M4 5h16M4 10h16M4 15h16M4 20h16'],list:['Список','M4 5h3v3H4zM10 6.5h10M4 10.5h3v3H4zM10 12h10M4 16h3v3H4zM10 17.5h10'],tiles:['Плитка','M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z'],big:['Крупная плитка','M4 4h16v16H4zM4 16l5-5 4 4 2-2 5 4']}
const fileKinds111={'.pdf':['PDF','#d64545','PDF'],'.cdw':['CDW','#7a5bd0','Чертёж КОМПАС'],'.m3d':['M3D','#1f8f83','Деталь КОМПАС'],'.a3d':['A3D','#2b74c4','Сборка КОМПАС'],'.spw':['SPW','#0b8a7c','Спецификация КОМПАС'],'.frw':['FRW','#8b6fd6','Фрагмент КОМПАС'],'.kdw':['KDW','#8b6fd6','Документ КОМПАС'],
 '.doc':['DOC','#2f64b5','Документ Word'],'.docx':['DOC','#2f64b5','Документ Word'],'.xls':['XLS','#22824a','Таблица Excel'],'.xlsx':['XLS','#22824a','Таблица Excel'],'.csv':['CSV','#22824a','Таблица CSV'],'.ppt':['PPT','#c2562d','Презентация'],'.pptx':['PPT','#c2562d','Презентация'],
 '.png':['PNG','#b6519c','Изображение'],'.jpg':['JPG','#b6519c','Изображение'],'.jpeg':['JPG','#b6519c','Изображение'],'.bmp':['BMP','#b6519c','Изображение'],'.gif':['GIF','#b6519c','Изображение'],'.webp':['IMG','#b6519c','Изображение'],'.tif':['TIF','#b6519c','Изображение'],'.tiff':['TIF','#b6519c','Изображение'],
 '.step':['STEP','#b7791f','Модель STEP'],'.stp':['STEP','#b7791f','Модель STEP'],'.stl':['STL','#b7791f','Модель STL'],'.dxf':['DXF','#b7791f','Чертёж DXF'],'.dwg':['DWG','#b7791f','Чертёж DWG'],'.zip':['ZIP','#7d7466','Архив'],'.rar':['RAR','#7d7466','Архив'],'.7z':['7Z','#7d7466','Архив'],'.txt':['TXT','#66727d','Текст']}
Object.assign(paths,{back111:'M19 12H5M11.5 5.5 5 12l6.5 6.5',ahead111:'M5 12h14M12.5 5.5 19 12l-6.5 6.5',up111:'M12 20V5M5 11.5 12 4.5l7 7',home111:'M3 11 12 3.5l9 7.5M5.5 9v11.5h4.5v-6h4v6h4.5V9',swap111:'M8 4 4 8l4 4M4 8h13M16 12l4 4-4 4M20 16H7'})
// The columns of «Таблица»: key, title, width by default (the name takes the rest).
const fileCols111=[['name','Имя',0],['time','Изменён',150],['ext','Тип',150],['size','Размер',90],['used','В проекте',170]]
const pictured111=new Set(['.pdf','.cdw','.m3d','.a3d','.spw','.frw','.png','.jpg','.jpeg','.bmp','.gif','.webp','.tif','.tiff'])
function inFolder111(){return document.querySelector('main').classList.contains('folderMode111')}
function files111Look(){
 const prefs=look.folder111??={view:'details',sort:'name',dir:1}
 prefs.hide??=[];prefs.widths??={};prefs.info??=320;// The preview lies left of the tree by default (1.15.19).
 if(!prefs.left119){prefs.infoLeft=true;prefs.left119=true}
 return prefs
}
function shownCols111(){const hide=files111Look().hide;return fileCols111.filter(([k])=>k==='name'||!hide.includes(k))}
function colWidth111(k){return Math.max(50,Math.min(800,Number(files111Look().widths[k])||fileCols111.find(c=>c[0]===k)[2]))}
const noticeFileKind200=x=>!x.dir&&['.cdw','.pdf'].includes(x.ext)&&(/извещени|^[А-ЯЁA-Z]{2,8}[. ]?\d+-20\d\d-\d+/i.test(x.name)||/[\\/]извещения[\\/]/i.test(x.path||''))
function fileKind111(x){return noticeFileKind200(x)?['ИЗВ','#aa754a','Извещение · '+x.ext.slice(1).toUpperCase()]:x.dir?['','','Папка с файлами']:fileKinds111[x.ext]||[x.ext.slice(1,5).toUpperCase()||'—','#66727d',x.ext?'Файл '+x.ext.slice(1).toUpperCase():'Файл']}
function fileIcon111(x){
 if(x.dir)return '<span class="fIcon111">'+folderIcon76+'</span>'
 const [text,color]=fileKind111(x)
 return '<span class="fIcon111 sheet111" style="--kind111:'+color+'"><svg viewBox="0 0 32 40" aria-hidden="true"><path class="page111" d="M5 1.5h15L29.5 11v25a2.5 2.5 0 0 1-2.5 2.5H5A2.5 2.5 0 0 1 2.5 36V4A2.5 2.5 0 0 1 5 1.5z"/><path class="corner111" d="M20 1.5V11h9.5"/><rect x="0" y="20" width="32" height="13" rx="2.5"/><text x="16" y="29.6" text-anchor="middle">'+esc(text)+'</text></svg></span>'
}
function fileSize111(n){for(const [unit,size] of [['ГБ',1073741824],['МБ',1048576]])if(n>=size)return (n/size).toFixed(n/size<10?1:0).replace('.',',')+' '+unit;return Math.max(n?1:0,Math.round(n/1024))+' КБ'}
function fileTime111(t){return new Date(t).toLocaleString('ru',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'}).replace(',','')}
// Whose files are shown: the open project or «Проводник» without a project (26-files-free.js).
function ctx111(){return free111?'*free':snapshot.project}
function ask111(action,args={}){return request('/files111',{action,view:files111.view,expectedFolder:action==='tree'?undefined:files111.folder,...(free111?{free:true}:{}),...args})}
function starred111(path){return files111.stars.some(x=>x.path===path)}
function upper111(path){return path.includes('\\')?path.slice(0,path.lastIndexOf('\\')):''}
function fileUrl111(x,large){return '/file111/'+(free111?'-':encodeURIComponent(snapshot.project))+'/'+encodeURIComponent(x.path)+'?v='+encodeURIComponent(x.version)+(files111.view?'&view='+encodeURIComponent(files111.view):'')+(large?'&hq=1':'')}
function chosen111(){return files111.items.filter(x=>files111.sel.has(x.path))}

function folderMode111(on){
 const main=document.querySelector('main')
 if(on===inFolder111())return
 // The explorer stands in a half of the window (47-panels200.js): it stays there with its folder.
 if(hosted200($('folderView111'))){
  if(on)activeHalf190(hostOf200('files'));else lightFolder200(false)
  return
 }
 // From a row to its file: the explorer opens in a half, next to the table when the table is on the screen.
 if(on&&!free111&&halves190){
  if(outside||specMode||buy)$('tree').click()
  chooseView190(!look.dock36||/^tree/.test(halfViews190().other)?'main':halves190.active,'files')
  return
 }
 if(on){
  if(drawingsOpen)drawingMode(false)
  buy='';specSwitch(false);setOutside(false);cancel33()
 }
 main.classList.toggle('folderMode111',on)
 $('folderView111').hidden=!on
 $('folder111').classList.toggle('active',on);$('folder111').setAttribute('aria-pressed',String(on))
 render()
 if(on)startFolder111()
}
// A new project (or «Проводник») starts at its own folder.
// The explorer of a project opens at the folder of the project every time; the last place stays under «Назад».
function startFolder111(){
 if(files111.project!==ctx111()){
  Object.assign(files111,{project:ctx111(),view:'',folder:'',base:'',clip:null,path:'',here:{view:'',path:''},back:[],ahead:[],items:[],dirs:[],stars:[],name:'',open:new Set(['']),sel:new Set(),anchor:'',more:false})
  files111.ticks?.clear()
  $('query111').value=''
 }else if(!free111&&(files111.view||files111.path)){drawFolder111();return home111()}
 drawFolder111();refreshFolder111(true)
}
$('folder111').onclick=()=>hosted200($('folderView111'))?wholePanel200('files'):folderMode111(!inFolder111())
document.addEventListener('click',e=>{
 if(inFolder111()&&e.target.closest('#tree,#otherTab,#specTab,#drawingTab,#fast,#pki,#other33'))folderMode111(false)
},true)

async function refreshFolder111(keep=false){
 const turn=++files111.turn,project=ctx111()
 try{
  const tree=await ask111('tree')
  if(turn!==files111.turn||project!==ctx111())return
  if(files111.base&&tree.base!==files111.base){
   Object.assign(files111,{clip:null,back:[],ahead:[],here:{view:'',path:''},path:'',view:'',open:new Set(['']),base:tree.base,anchor:'',cursor:''})
   files111.sel.clear();files111.ticks?.clear();$('query111').value=''
   if(tree.folder!==tree.base)return refreshFolder111()
  }
  const list=await ask111('list',{expectedFolder:tree.folder,path:files111.path,query:$('query111').value,skip:skips111()})
  if(turn!==files111.turn||project!==ctx111())return
  Object.assign(files111,{dirs:tree.dirs,stars:tree.stars,name:tree.name,folder:tree.folder,base:tree.base,auto:tree.auto||'',levels:tree.levels,views:tree.views,work:tree.work,items:list.items,more:list.more})
  const here=new Set(list.items.map(x=>x.path))
  files111.sel=new Set(keep?[...files111.sel].filter(p=>here.has(p)):[])
  drawFolder111()
 }catch(error){
  if(turn!==files111.turn||project!==ctx111())return
  if(files111.path){files111.path='';return refreshFolder111()}
  if(files111.view){files111.view='';files111.open=new Set(['']);return refreshFolder111()}
  files111.items=[];drawFolder111();folderNote111(error.message,true)
 }
}
// moved: true for «Назад» and «Вперёд», which keep their own lists.
async function goFolder111(path,select='',moved=false){
 const was=files111.here
 if(!moved&&(was.view!==files111.view||was.path!==path)){files111.back.push(was);if(files111.back.length>50)files111.back.shift();files111.ahead=[]}
 files111.here={view:files111.view,path}
 files111.path=path;files111.sel=new Set(select?[select]:[]);files111.anchor=files111.cursor=select;$('query111').value=''
 for(let p=path;p;p=upper111(p))files111.open.add(upper111(p))
 folderNote111('')
 await refreshFolder111(!!select)
 if(select)$('fileList111').querySelector('[data-file="'+CSS.escape(select)+'"]')?.scrollIntoView({block:'nearest'})
 else $('fileList111').scrollTop=0
}
// The folder above the shown one, when the shown one is the top of the list.
function above111(){
 const views=files111.views||[],at=views.indexOf(files111.folder)
 return at>=0?views[at+1]||'':''
}
// «Вверх»: inside the shown folder, then above the folder of the project.
function up111(){
 if(files111.path)return goFolder111(upper111(files111.path),files111.path)
 const above=above111()
 if(!above)return
 const from=files111.folder.split('\\').pop()
 files111.view=above===files111.base?'':above;files111.open=new Set([''])
 return goFolder111('',from)
}
// «В проект»: back to the folder of the project from anywhere.
function home111(){
 if(!files111.view&&!files111.path)return
 files111.view='';files111.open=new Set([''])
 return goFolder111('')
}
// «Назад» (Alt+← или боковая кнопка мыши) и «Вперёд» (Alt+→), как в Проводнике.
function back111(step=-1){
 const from=step<0?files111.back:files111.ahead,to=step<0?files111.ahead:files111.back
 const place=from.pop()
 if(!place)return
 to.push(files111.here)
 // The folder we leave is selected when it is inside the one we return to.
 const left=files111.here,prefix=place.path?place.path+'\\':''
 const select=left.view===place.view&&left.path!==place.path&&left.path.startsWith(prefix)?prefix+left.path.slice(prefix.length).split('\\')[0]:''
 if(files111.view!==place.view){files111.view=place.view;files111.open=new Set([''])}
 return goFolder111(place.path,select,true)
}
function folderNote111(text,bad=false){const el=$('fileNote111');if(el){el.textContent=text;el.classList.toggle('err',bad)}}
async function doFolder111(text,fun){
 folderNote111(text)
 try{await fun()}catch(error){folderNote111('');modal('Не удалось выполнить','<p>'+esc(error.message)+'</p>')}
}
