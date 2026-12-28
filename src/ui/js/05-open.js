// 49289: «Классификатор.exe».
const local=location.origin==='http://127.0.0.1:49288'||location.origin==='http://127.0.0.1:49289'
function post(path){return fetch(path,{method:'POST',headers:{'X-Project':snapshot.project||'','X-Manager':'1'}})}
if(local)setInterval(()=>post('/ping').catch(()=>{}),30000)
async function openFile(file){
if(!file){modal('Нет отдельного файла','<p>Компонент локальный, ссылка недоступна или файл находится за пределами тестовой копии.</p>');return}
if(!local){modal('Открытие в КОМПАСе','<p>Запустите «Менеджер проекта.exe» из папки outputs. </p><p><a href="http://127.0.0.1:49288/">Перейти в уже запущенное приложение</a></p>');return}
$('msg').textContent='Открываю '+snapshot.files[file].split('\\').pop()
try{let res=await post('/open/'+encodeURIComponent(file)),s=await res.text();if(!res.ok)throw Error(s);$('msg').textContent=s;if(s.startsWith('Только чтение'))modal('Файл открыт только для чтения','<p>'+esc(s)+'</p><p>Проверьте доступ к файлу. Внешние библиотечные файлы открываются только для чтения.</p>')}
catch(err){$('msg').textContent='';modal('Не удалось открыть документ','<p>'+esc(err.message)+'</p><p>Проверьте доступ к файлу и программу для его открытия.</p>')}
}
$('open').onclick=()=>openFile(data[[...selected][0]].file)
$('rows').onclick=e=>{
let tr=e.target.closest('tr');if(!tr)return
let id=+tr.dataset.id,r=data[id]
if(e.target.closest('[data-branch60]'))return selectBranch(r)
if(e.target.closest('[data-problems88]'))return problems88(r)
if(e.target.closest('[data-loose200]'))return dimsShow200(r)
if(e.target.closest('[data-links88]'))return local&&(r.file||r.parent!=null)?openGraph200(r):links88(r)
if(e.target.closest('[data-graph200]'))return local&&(r.file||r.parent!=null)?openGraph200(r):card105(r)
if(e.target.closest('[data-open],[data-doc],[data-pdf],[data-spw110]')){
 if(e.detail>1||!r)return
 if(e.target.closest('[data-open]'))return openFile(r.file)
 if(e.target.closest('[data-pdf]'))return showLinked({pdf:structurePdfs200(r)},'pdf')
 return showLinked(r,e.target.closest('[data-doc]')?'docs':'spw')
}
if(e.target.closest('[data-fold]'))return foldRow60(r)
if(!e.target.closest('input[type=checkbox]'))return
picked.clear();originCell=null
for(const key of r.spw||[])specChoice200.get(selected)?.delete(key)
let pos=shown.findIndex(x=>x.r.id===anchor),end=shown.findIndex(x=>x.r.id===id)
if(e.shiftKey&&pos>=0)shown.slice(Math.min(pos,end),Math.max(pos,end)+1).forEach(x=>selected.add(x.r.id))
else{selected.has(id)?selected.delete(id):selected.add(id);anchor=id}
sync()
}

