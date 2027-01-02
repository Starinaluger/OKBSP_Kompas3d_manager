
# The page is assembled from src/ui on every load. Include order is significant: all scripts share one scope.
def ui_page():
    ui=assets/'ui'
    page=(ui/'page.html').read_text(encoding='utf-8-sig')
    page=re.sub(r'/\*@include (\S+)\*/\n',lambda m:(ui/m[1]).read_text(encoding='utf-8-sig'),page)
    return page.replace('{{Cat.png}}',base64.b64encode((assets/'Cat.png').read_bytes()).decode())

class Handler(BaseHTTPRequestHandler):
    timeout=3
    def log_message(self,*a): pass
    def reply(self,status,msg,kind='text/plain'):
        self.send_response(status)
        self.send_header('Content-Type',kind+'; charset=utf-8')
        self.send_header('Cache-Control','no-store')
        self.send_header('X-Frame-Options','DENY')
        self.end_headers()
        self.wfile.write(msg.encode('utf8'))
    def do_GET(self):
        if self.headers.get('Host')!=url[7:]:return self.reply(404,'')
        if self.path.startswith('/preview/'):return preview_request(self)
        if self.path.startswith('/file111/'):return file_thumb(self)
        if self.path.startswith('/eskd74/'):return answer74(self)
        if solo200 and self.path=='/':
            self.send_response(302);self.send_header('Location','/?class=solo');self.end_headers();return
        if self.path.startswith('/pdf/'):
            key=self.path.split('/')[2]
            p=Path(next((s['files'][key] for s in list(projects.values()) if key in s['files']),''))
            if p.suffix.lower()!='.pdf' or not p.is_file():return self.reply(404,'PDF не найден. Обновите таблицу.')
            from urllib.parse import quote
            try:content=read_shared200(p)
            except OSError:return self.reply(404,'PDF сейчас обновляется. Откройте его ещё раз.')
            if not content.startswith(b'%PDF-'):return self.reply(422,'Некорректный PDF')
            self.send_response(200)
            self.send_header('Content-Type','application/pdf')
            self.send_header('Content-Length',str(len(content)))
            self.send_header('Content-Disposition',"inline; filename*=UTF-8''"+quote(p.name))
            self.send_header('Cache-Control','no-store')
            self.end_headers()
            self.wfile.write(content)
            return
        if self.path=='/clipboard-window':return self.reply(200,(assets/'ui'/'clipboard.html').read_text('utf8'),'text/html')
        if self.path!='/' and not self.path.startswith(('/?small=','/?viewer=','/?class=')):return self.reply(404,'')

        prefs=json.dumps(prefs_load(),ensure_ascii=True).replace('<','\\u003c')
        page=ui_page()
        factory=json.dumps(factory_prefs132(),ensure_ascii=True).replace('<','\\u003c')
        page=page.replace('/*FACTORY_PREFS*/{}',factory,1)
        self.reply(200,page.replace('/*USER_PREFS*/{}',prefs,1),'text/html')
    def do_POST(self):
        if self.headers.get('Host')!=url[7:] or self.headers.get('Origin')!=url or self.headers.get('X-Manager')!='1':
            return self.reply(403,'')
        self.server.last=time.monotonic()
        if self.path=='/ping':return self.reply(200,'')
        if solo200 and self.path not in SOLO200:return self.reply(403,'Этого нет в отдельном классификаторе')
        if self.path=='/videoSave2':
            try:
                meta=dict(length=int(self.headers.get('Content-Length',0)),name=self.headers.get('X-Video-Name','')[:1500])
                result=logged200(self.path,meta,lambda:operation(self.path,dict(meta,stream=self.rfile)))
                self.reply(200,json.dumps(result,ensure_ascii=False),'application/json')
            except Exception as e:self.reply(400,str(e))
            return
        if self.path=='/classModel71':
            # A model dropped on the classifier: 19-class71.py.
            try:
                if self.headers.get('X-Project') in projects:select_tab(self.headers['X-Project'])
                result=logged200('/class71',{},lambda:upload71(self))
                self.reply(200,json.dumps(result,ensure_ascii=False),'application/json')
            except Exception as e:self.reply(400,str(e))
            return
        if self.path=='/clipboardHistory':
            try:
                size=int(self.headers.get('Content-Length','0'))
                require(0<=size<=8192,'Слишком большой запрос')
                params=json.loads(self.rfile.read(size) or '{}')
                self.reply(200,json.dumps(clipboard_action131(params),ensure_ascii=False),'application/json')
            except Exception as e:self.reply(400,str(e))
            return
        if self.path=='/mini200':
            try:
                size=int(self.headers.get('Content-Length','0'))
                require(0<=size<=4096,'Слишком большой запрос')
                self.reply(200,json.dumps(mini_action200(json.loads(self.rfile.read(size) or '{}'))),'application/json')
            except Exception as e:self.reply(400,str(e))
            return
        if self.path=='/library130':
            try:
                size=int(self.headers.get('Content-Length','0'))
                require(0<=size<=4096,'Слишком большой запрос')
                self.reply(200,json.dumps(library130(json.loads(self.rfile.read(size) or '{}')),ensure_ascii=False),'application/json')
            except Exception as e:self.reply(400,str(e))
            return
        if self.path=='/dragOut130':
            try:
                size=int(self.headers.get('Content-Length','0'))
                require(0<=size<=400000,'Слишком много файлов')
                self.reply(200,json.dumps(drag_out130(json.loads(self.rfile.read(size) or '{}'))),'application/json')
            except Exception as e:self.reply(400,str(e))
            return
        if self.path=='/specEditor':
            try:
                size=int(self.headers.get('Content-Length','0'))
                require(0<=size<=800000,'Слишком большой черновик')
                result=spec_editor150(json.loads(self.rfile.read(size) or '{}'))
                self.reply(200,json.dumps(result,ensure_ascii=False),'application/json')
            except Exception as e:self.reply(400,str(e))
            return
        if self.path=='/specCheck160':
            # Read-only check «СП ↔ СБ»: see 18-spec-check.py.
            try:
                size=int(self.headers.get('Content-Length','0'))
                require(0<=size<=4096,'Слишком большой запрос')
                result=spec_check160(json.loads(self.rfile.read(size) or '{}'))
                self.reply(200,json.dumps(result,ensure_ascii=False),'application/json')
            except Exception as e:self.reply(400,str(e))
            return
        if self.path=='/sbCheck190':
            # Diagnostics «СП ↔ СБ» by keys, read only (18-sb-check.py).
            try:
                size=int(self.headers.get('Content-Length','0'))
                require(0<=size<=8192,'Слишком большой запрос')
                result=sb_check190(json.loads(self.rfile.read(size) or '{}'))
                self.reply(200,json.dumps(result,ensure_ascii=False),'application/json')
            except Exception as e:self.reply(400,str(e))
            return
        if self.path=='/sbKeys200':
            # The rows of the leaders by the keys of КОМПАС, read only (18-sb-check.py).
            try:
                size=int(self.headers.get('Content-Length','0'))
                require(0<=size<=8192,'Слишком большой запрос')
                result=sb_keys200(json.loads(self.rfile.read(size) or '{}'))
                self.reply(200,json.dumps(result,ensure_ascii=False),'application/json')
            except Exception as e:self.reply(400,str(e))
            return
        if self.path=='/specNotes200':
            # «Примечание» of a specification for the column «Прим.», read only (18-sb-check.py).
            try:
                size=int(self.headers.get('Content-Length','0'))
                require(0<=size<=4096,'Слишком большой запрос')
                result=spec_notes200(json.loads(self.rfile.read(size) or '{}'))
                self.reply(200,json.dumps(result,ensure_ascii=False),'application/json')
            except Exception as e:self.reply(400,str(e))
            return
        if self.path=='/sbDrawing180':
            # Interactive assembly drawing: the sheet and its position leaders, read only (18-sb-drawing.py).
            try:
                size=int(self.headers.get('Content-Length','0'))
                require(0<=size<=8192,'Слишком большой запрос')
                params=json.loads(self.rfile.read(size) or '{}');result=logged200(self.path,params,lambda:sb_drawing180(params))
                self.reply(200,json.dumps(result,ensure_ascii=False),'application/json')
            except Exception as e:self.reply(400,str(e))
            return
        if self.path=='/specCard170':
            # Spec card: attached documents, attach / detach the assembly drawing (18-spec-card.py).
            try:
                size=int(self.headers.get('Content-Length','0'))
                require(0<=size<=8192,'Слишком большой запрос')
                params=json.loads(self.rfile.read(size) or '{}');result=logged200(self.path,params,lambda:spec_card170(params))
                self.reply(200,json.dumps(result,ensure_ascii=False),'application/json')
            except Exception as e:self.reply(400,str(e))
            return
        if self.path=='/dropMaterial113':
            # The fastener manager drags a material onto the table: see 09-material-drop.py.
            try:
                size=int(self.headers.get('Content-Length','0'))
                require(0<=size<=100000,'Слишком большой запрос')
                self.reply(200,json.dumps(material_drop113(json.loads(self.rfile.read(size) or '{}')),ensure_ascii=False),'application/json')
            except Exception as e:self.reply(400,str(e))
            return
        sid=self.headers.get('X-Project')
        if self.path=='/graph200' and threading.current_thread() is getattr(self.server,'quick200',None):
            # Asked while another request works: only read, the common variables of that request are not touched.
            try:
                size=int(self.headers.get('Content-Length','0'))
                require(0<=size<=4000000 and sid in projects,'Откройте проект заново')
                self.reply(200,json.dumps(graph200(json.loads(self.rfile.read(size) or '{}'),projects[sid]),ensure_ascii=False),'application/json')
            except Exception as e:self.reply(400,str(e))
            return
        if self.path=='/solid200' and threading.current_thread() in getattr(self.server,'solid200',()):
            # Beside everything else, for the project named in the request; the common variables are not touched.
            try:
                size=int(self.headers.get('Content-Length','0'))
                require(0<=size<=65536,'Слишком большой запрос')
                params=json.loads(self.rfile.read(size) or '{}')
                require(params.get('project') in projects,'Откройте проект заново')
                result=logged200(self.path,params,lambda:solid200(params))
                self.reply(200,json.dumps(result,ensure_ascii=False),'application/json')
            except Exception as e:self.reply(400,str(e))
            return
        if self.path=='/select' and threading.current_thread() is getattr(self.server,'quick200',None):
            # Another tab while a project is being read: its table is only given. The next request of that tab chooses it as usual.
            try:
                size=int(self.headers.get('Content-Length','0'))
                require(0<=size<=4096,'Слишком большой запрос')
                state=projects.get(json.loads(self.rfile.read(size) or '{}').get('sid'))
                require(state,'Вкладка закрыта. Перезагрузите менеджер.')
                require(state.get('_ready43'),'Эта вкладка после запуска ещё не открывалась. Она откроется, когда закончится чтение.')
                self.reply(200,json.dumps(state,ensure_ascii=False),'application/json')
            except Exception as e:self.reply(400,str(e))
            return
        if sid and self.path not in ('/clipboard','/notify200','/materials','/templates200','/project79','/solidNotes2','/notes','/prefs','/tabs','/add','/select','/close','/home56'):
            if sid not in projects:return self.reply(409,'Откройте проект заново')
            select_tab(sid)
        if self.path in ('/saveView2','/draftCheck2','/class71','/solid200','/pictureSave200','/guideQr2','/assemblyGuide2','/showParts200','/stale200','/dims200','/clipboard','/notify200','/links112','/files111','/specPreview','/spwSheet200','/spwStamp200','/notices200','/specFormats200','/specDocuments200','/specOrigin200','/sheetPdf200','/closeDoc200','/specNumber200','/record200','/graph200','/datasheet200','/templates200','/materials','/project79','/home56','/change46','/repair45','/modelLinks200','/modelBind200','/folder43','/layers','/views','/projection','/savePalette','/palette','/cdw','/preflight','/history','/solidNotes2','/notes','/prefs','/tabs','/add','/select','/close','/excel','/showExcel','/pin','/apply','/update','/audit','/export','/print','/remove','/trash','/restore'):
            try:
                size=int(self.headers.get('Content-Length',0))
                if size>32000000:raise ValueError('Слишком много объектов')
                params=json.loads(self.rfile.read(size) or '{}')
                self.server.writing=self.path in ('/saveView2','/files111','/specPreview','/spwSheet200','/spwStamp200','/notices200','/specFormats200','/specDocuments200','/specOrigin200','/specNumber200','/datasheet200','/change46','/repair45','/modelBind200','/savePalette','/projection','/cdw','/history','/solidNotes2','/notes','/prefs','/apply','/remove','/trash','/restore','/excel','/export','/print')
                try:
                    # The hidden КОМПАС may have the same files open: a writing waits for the end of its reading, as it did in one line.
                    if self.server.writing and self.path not in ('/solidNotes2','/notes','/prefs','/savePalette','/history'):
                        with solid_wait200:result=logged200(self.path,params,lambda:operation(self.path,params))
                    else:result=logged200(self.path,params,lambda:operation(self.path,params))
                finally:self.server.writing=False
                self.reply(200,json.dumps(result,ensure_ascii=False),'application/json')
            except Exception as e:self.reply(400,str(e))
            return

        if self.path=='/state':return self.reply(200,json.dumps(snapshot,ensure_ascii=False),'application/json')
        key=self.path[6:] if self.path.startswith('/open/') else ''
        p=Path(snapshot['files'].get(key,''))
        if not p.is_file() or p.suffix.lower() not in ('.pdf','.cdw','.m3d','.a3d','.spw'):
            return self.reply(404,'Файл недоступен. Считайте сборку повторно.')
        try:
            if p.suffix.lower()=='.pdf':
                os.startfile(str(p))
                return self.reply(200,'Открыт PDF · '+p.name)
            doc=open_for_edit(p)
            self.reply(200,('КОМПАС оставил только чтение. Проверьте права и блокировку файла · ' if doc.ReadOnly else 'Редактирование · ')+p.name)
        except Exception as e:self.reply(500,('Не удалось открыть PDF. ' if p.suffix.lower()=='.pdf' else 'КОМПАС не открыл файл. ')+str(e))
