# Карта кода «Менеджера проекта ОКБСП»

Файл создаётся скриптом `codemap.py`: после правок запусти `python codemap.py`, вручную не правь. Как пользоваться: найди здесь (Ctrl+F или Grep) функцию или тему, открой нужный файл на указанной строке и читай только его. Номера строк считаются от начала файла.

## Куда смотреть

| Задача | Где |
| --- | --- |
| Кнопка или окно в интерфейсе | `src/ui/js` (таблица ниже), стили — Grep по селектору в `src/ui/css` |
| Что делает запрос `/xxx` на сервере | раздел «Запросы интерфейса» ниже → функция → файл `src/py` |
| Работа с КОМПАС через COM | `03-kompas.py` (подключение), дальше по теме: `13-stamp-tt.py`, `14-drawings.py`, `15-projections.py` |
| Экспорт PDF | `08-export-pdf.py` + `05-export-find.py`; в интерфейсе `17-export.js` |
| Переименование, обозначения | `11-apply-changes.py`, `10-links-rename.py`; в интерфейсе `05-edit.js`, `02-names.js` |
| Настройки пользователя | `04-notes-prefs.py`; в интерфейсе `01-core.js`, `13-paint-settings.js` |
| Папка проекта | 26-folder.js → 26-files-view.js, 26-files-actions.js и 26-files-menu.js → /files111 → 19-storage.py. Проверки путей и связей в 19-folder.py |
| Папка проекта: выше проекта, «В проект» | up111, home111 в 26-folder.js; параметр view → files_folder, view_levels в 19-folder.py. Миниатюры: file_thumb в 19-thumbs.py, печать: 22-print.py |
| Папка проекта: предпросмотр, столбцы, страницы | placeInfo111, drawInfo111, pager111 в 26-files-view.js; bindInfoSplit111, bindColumns111, columnsMenu111 в 26-files-menu.js; fileCols111 в 26-folder.js |
| Папка проекта: водяной знак | water111 в 26-files-actions.js → action watermark в 19-storage.py (watermark42, publish42 из 08-export-pdf.py); чертежи проекта — export42 |
| Папка проекта: режим «Просмотр» | кнопка fLook111 → setLook111, drawLook111, drawStage111, lookKey111 в 26-files-look.js; стили 19-folder-look.css; хуки в drawFiles111 и markFiles111 (26-files-view.js). Проба: prototypes/explorer-viewer.html |
| Папка проекта: рамка выделения мышью | bindBand111 в 26-files-menu.js (в «Просмотре» ставит галочки files111.ticks); стили .band111 в 19-folder-look.css. «Просмотр» на всё окно — правило body:has(...) там же |
| Проводник без проекта (вкладка) | openFree111, leaveFree111, closeFree111 в 26-files-free.js; флаги free111, freeTab111 и вкладка в paintTabs (10-projects.js); ctx111, ask111 с free в 26-folder.js → files_action (free) в 19-storage.py, free_levels и files_folder в 19-folder.py; миниатюры /file111/-/ в 19-thumbs.py. Плитка «Проводник» и «＋» → домашняя страница |
| Папка проекта: предпросмотр TXT, Word, Excel, ZIP | peeked111, showPeek111 в 26-files-peek.js (вызовы из drawInfo111 и drawStage111) → action peek → file_peek в 19-peek.py. Только DOCX/XLSX, без Office |
| Папка проекта: упаковать и распаковать ZIP | pack111, unpack111 в 26-files-peek.js; пункты меню в 26-files-menu.js → action pack/unpack → zip_pack, zip_unpack в 19-peek.py |
| Домашняя папка проекта и «Проводника» | ПКМ по «Домой» — homeMenu111, ПКМ в дереве — homeItem111, setBase111 в 26-files-actions.js → action base (пустая папка — по умолчанию) → project_base, project_auto в 19-folder.py; без проекта — browseHome в 26-browse.py |
| Перетаскивание плиток домашней страницы | bindTileMove56 в 10-projects.js → /home56 action order в 26-home.py |
| Дубль модели в Trash | dupActions33, trashDup33 в 12-row-menu.js (меню строки) → /audit и /trash, как «Вне дерева»; дубли — snapshot.duplicates из find_specs (06-specs-audit.py) |
| Вне дерева: папка, тип, сортировка | outView65, outRows65, outFilters65 в 20-toolbars.js; вызов в drawReport (07-requests-files.js). Проверка ссылок по-прежнему по всему проекту (audit) |
| Преобразовать в деталь: исполнения и свойства | change46 в 17-replace-component.py: use46 включает исполнение из нашей сборки, копия компонента (CopyPart) для PLib и исполнений; props46, write_props46 переносят свойства; итог — props46 в 19-component-dialogs.js |
| Чертежи: сборки и сборочные чертежи | клик по сборке — выбор, двойной клик и ▸ (.fold42) — свернуть: dwBody.onclick/ondblclick, foldGroup42 в 09-events.js; чертёж сборки в своей группе (09-owners.js) и первым (sortedIds, 09-sort.js); привязка: главная модель видов листа (views43, кэш cdw43 «views») → одна сборка проекта по ссылкам без PLib → сборка с тем же номером (index без «СБ», 02-scan.py) — match43; PDF А4 у сборки = спецификация — spec_sheets, PDF чертежа первым — order43 (05-export-find.py) |
| Сборочные чертежи (СБ): проверки | asmDraw33, sbMark33, sbName33, drawTarget/drawFlag в 08-drawings-base.js: обозначение с «СБ» (разделитель look.sbSep33 в настройках 13-paint-settings.js) или без, наименование с «Сборочный чертёж»; ignored33 пропускает Ra и материал; поле материала убрано — cell (09-cells.js); names86 (09-names.js) |
| Карточка объекта: назад и закрытие | card105 в 24-card.js: кнопка .up105 к родителю (data-part105), lightDismiss — щелчок мимо закрывает (05-edit.js); значок карточки в строке — card105 (04-render.js); у кнопки «Открыть модель» — три кубика asm113 у сборки, кубик box у детали (modelLinks в 04-grid.js, пути в 01-core.js) |
| Преобразовать в деталь: открытые файлы | change46 в 17-replace-component.py: открытые без правок сборки закрываются (reopen) и открываются снова — reopen46; changeDialog46 (19-component-dialogs.js) не закрывает окно при ошибке, кнопка «Повторить» |
| Исключить объект из проверок | key113, unchecked113, setUnchecked113 в 07-requests-files.js (look.unchecked113, по пути модели) — через fileExcluded72 и excluded71 отключает все проверки; галочка skipBox113/bindSkip113 в 23-links.js — окно красной кнопки problems88 и карточка card105; серая метка ⊘ .off113 в marks88 |
| Папка проекта: фильтр типов под деревом | chips111, sorted111 (фильтр, папки остаются), allFiles111 в 26-files-view.js; общий выбор files111Look().lookFilter с «Просмотром» (lookFilters111 в 26-files-look.js); разметка #fLeft111 = дерево + #fChips111, в «Просмотре» display:contents (19-folder.css) |
| Предпросмотр TXT/DOCX/XLSX: выделение и копирование | showPeek111 (кнопка «Копировать всё», data-copy111), copyText111, peekText111 в 26-files-peek.js; Ctrl+C/Ctrl+A в keydown 26-files-menu.js; user-select в .peek111 (19-folder-look.css) |
| Подсказки кнопок при наведении | tips129 (id кнопки → текст «что делает и что получаем»), tip129 в 29-tips.js; свой title кнопки (счётчики, сочетания клавиш) остаётся под подсказкой |
| Папка проекта: ввод пути и переходы к структуре | editPath111 (щелчок по свободной части пути или Ctrl+L), goPath111, relPath111, rowOfFile111, toStructure111 (reveal70), revealFile111 в 26-files-jump.js; пункты меню: «Показать в структуре» в fileMenu111 (26-files-menu.js), «Показать в папке проекта» в 12-row-menu.js |
| Перенести на слой (несколько строк) | пункт меню в 12-row-menu.js → edit(ids,[layer]) |
| Забрать в проект (внешний файл) | ПКМ по строке → takeIn46, outside46 в 19-component-dialogs.js → /change46 action=take → take_in46 в 17-take-in.py: копия рядом со сборкой, IPart7.FileName на копию во всех сборках проекта, резервная копия, record_step, откат при ошибке |
| Выделение строк и переход к строке | tr.sel — полоса и точка, tr.cursor40 — рамка (05-tree-viewer.css); rowToTop42 в 08-drawings-base.js ставит строку под шапку при reveal70 |
| Оформление Excel | excelStyle122, excelStyleDialog122 в 11-purchases.js (look.excel122) → sheet.style → excel_export в 12-excel-history.py |
| Ячейка таблицы в предпросмотре | bindPeekGrid121 в 26-files-peek.js: щелчок — поле .peekCell121 поверх ячейки; ручки ширины handle121, включая столбец номеров |
| Настройки: группы вкладок | groups71 в 06-order-colors.js; вкладка «Чтение и выдача» — names77/bindNames77 в 02-names.js |
| Штамп и ТТ пакетно (Чертежи) | кнопка #dwStamp130 → stampEditor130 в 09-stamp130.js: графы 110–115 (фамилии) и 130–135 (даты) как stamp:0:N, ТТ дописать/заменить/только пустые; шаблоны look.stamps130, look.tts130. Пустая графа пишется по номеру в apply_text_slots (13-stamp-tt.py) |
| Проверки: включить/выключить | checks130, off130, checksFields130/readChecks130, decimal130 в 32-checks130.js (look.checks130, look.decimal130); общий выключатель в excluded71 (07-requests-files.js, строки чертежей с приставкой dw:). Описание всех проверок — docs/CHECKS.md |
| Чертежи: быстрое открытие из кэша | cached_drawings130 в 14-drawings.py (/cdw cached:true, без КОМПАСа); openCached130, confirmDrawings130 в 10-tabs-home.js; merge130/pending130 в 09-owners.js; серые строки tr.pending130 (09-cells.js, 02-drawings.css) |
| Состояние окна для CSS | state130 в 31-state130.js: body.drawMode130/look130, main.outside130/shop130/spec130/buy130/flat130 вместо :has() у body и main |
| Опечатки в штампах и ТТ | typoScan130, typoFix130, настройки typoFields130/readTypo130 в 30-typo130.js (look.typo130); typos130, typoBlock130, typoAct130 в 09-stamp130.js → счётчик красной кнопки (09-checks.js) и окно problems87 (09-names.js) |
| Разделитель в имени файла | look.nameSep77 → sepClass77, sepStrip77 (02-names.js); архивные имена — look.outSep77/outName77 → archive42 (08-export-pdf.py) |
| Внешний вид: стили, палитры, шрифт, строки, цвета, ярлычки | quickLook200 (99-quick-look200.js); пока окно открыто, look — рабочая копия, savePrefs ждёт (lookOpen200) |
| Перетаскивание вкладок | bindTabMove111, orderTabs111 в 10-projects.js; порядок в look.tabOrder, место «Проводника» в look.freeAt111 |
| Папка проекта: меню дерева | fTree111.oncontextmenu в 26-files-menu.js: копировать, вырезать, вставить, новая папка, переименовать; clip111(move,list), makeFolder111(where), renameFile111 в 26-files-actions.js |
| Папка проекта: история и поиск | back111 (Назад/Вперёд) в 26-folder.js; исключение папок из поиска: skipMenu111, skipFolders111 в 26-files-actions.js → параметр skip → files_scan в 19-folder.py |
| STEP в деталь | 26-step.js → 19-step.py (step_action, step_to_part). Преобразование сборки выполняется отдельно в 17-replace-component.py |
| Открытие моделей | 05-open.js → 23-http.py или 26-files-actions.js → 19-storage.py. Общая функция open_for_edit в 03-kompas.py |
| Состав и замена компонентов | 02-scan.py (scan), 19-component-dialogs.js → /change46 → 17-replace-component.py (change46, build46) |
| Свойства моделей | 05-inline.js → 10-apply.js → /preflight и /apply → 11-apply-changes.py. Библиотека материалов в 22-materials.js и 09-materials.py |
| Интерактивный чертёж | Вкладка «Интерактивный чертёж» → 36-sb-drawing.js → POST /sbDrawing180 → 18-sb-drawing.py. Слева лист СП (33-spec-editor.js), справа PDF листа СБ; номера выносок — кнопки по словам PDF |
| Карточка спецификации | Меню строки спецификации (12-row-menu.js) → specCard170 в 35-spec-card.js → POST /specCard170 → 18-spec-card.py. Привязать можно только CDW сборки с «СБ» в имени; перед записью резервная копия SPW |
| Проверка СП ↔ СБ | Меню строки спецификации (12-row-menu.js) → specCheck160 в 34-spec-check.js → POST /specCheck160 → 18-spec-check.py. Только чтение; что значат ссылки на выносках — docs/SPEC-API.md |
| Материал перетаскиванием из базы крепежа | База крепежа шлёт POST /dropMaterial113 (hover/drop/leave, экранные x,y) → 23-http.py → 09-material-drop.py → native.evaluate_js → materialDrop113 в 22-material-drop.js → applyEdit60. Цели: группа выделенных ячеек, иначе отмеченные строки, иначе одна строка |
| Выбор сборки при открытии проекта | 10-browse.js (pickAssembly113) → /home56 action browse/browseHome → 26-browse.py. Вызывается из 10-projects.js: кнопка «Из Проводника…» и значок папки в окне плитки. Домашняя папка хранится в storage/browse-home.json |
| Запуск, окно, порт 49288 | `28-run.py`, `01-start.py` |

## Кнопки и команды

| Действие | Обработчик JS | Связанная функция JS | Запрос | Python |
| --- | --- | --- | --- | --- |
| Структура | 05-view.js:78 | render · 51-two200.js:69 | — | — |
| Дерево / список | 05-view.js:79 | syncView74 · 05-view.js:71 | — | — |
| Спецификация | 01-core.js:504 | specSwitch · 01-core.js:361 | — | — |
| Крепёж | 11-purchases.js:55 | purchaseMode · 11-purchases.js:48 | — | — |
| ПКИ | 11-purchases.js:57 | purchaseMode · 11-purchases.js:48 | — | — |
| Чертежи | 10-tabs-home.js:129 | openDrawings · 10-tabs-home.js:1 | /cdw | cdw_action · `14-drawings.py`:160 |
| Применить и обновить | 09-save.js:44 | drawPatch · 08-drawings-base.js:98 | /cdw | cdw_action · `14-drawings.py`:160 |
| Закрыть чертежи | 09-save.js:14 | — | /cdw | cdw_action · `14-drawings.py`:160 |
| Заменить текст | 09-replace.js:114 | replaceDrawingText · 09-replace.js:1 | /cdw | cdw_action · `14-drawings.py`:160 |
| Применить изменения | 10-apply.js:103 | submitReview · 10-apply.js:30 | /apply | apply_changes · `11-apply-changes.py`:4 |
| PDF | 17-export.js:168 | export42 · 17-export.js:123 | /export | export · `08-export-pdf.py`:146 |
| Открыть модель из структуры | 05-open.js:9 | openFile · 05-open.js:5 | /open/… | open_for_edit · `03-kompas.py`:33 |
| Открыть модель из папки | 26-files-actions.js:3 | openFile111 · 26-files-actions.js:1 | /files111 | open_for_edit · `03-kompas.py`:33 |
| Изменить компонент | 19-component-dialogs.js:22 | changeDialog46 · 19-component-dialogs.js:1 | /change46 | change46 · `17-replace-component.py`:291 |
| Проверить свойства | 10-apply.js:39 | submitReview · 10-apply.js:30 | /preflight | preflight · `12-excel-history.py`:215 |
| Папка проекта | 26-folder.js:73 | folderMode111 · 26-folder.js:39 | /files111 | files_action · `19-storage.py`:1 |
| Вставить / переместить | 26-files-actions.js:143 | paste111 · 26-files-actions.js:137 | /files111 | files_action · `19-storage.py`:1 |
| STEP в деталь | 26-step.js:18 | stepToPart111 · 26-step.js:2 | /files111 | step_action · `19-step.py`:23 |
| Вверх / В проект | 26-files-menu.js:22 | up111 · 26-folder.js:119 | /files111 | files_folder · `19-folder.py`:44 |
| PDF + знак в папке проекта | 26-files-menu.js:26 | water111 · 26-files-actions.js:44 | /files111 | watermark42 · `08-export-pdf.py`:1 |
| Страницы PDF в папке проекта | 26-files-look.js:85 | pager111 · 26-files-view.js:171 | /files111 | files_action · `19-storage.py`:1 |
| Открыть проект из проводника | 10-projects.js:235 | pickAssembly113 · 10-browse.js:22 | /home56 | browse_action · `26-browse.py`:14 |
| Сделать папку домашней | 10-browse.js:90 | pickAssembly113 · 10-browse.js:22 | /home56 | browse_action · `26-browse.py`:14 |

## Запросы интерфейса

Интерфейс вызывает `request('/адрес', параметры)` → `Handler.do_POST` → `operation()` в `20-operation.py`.

| Адрес | Функция Python | Файл | Откуда вызывается (JS) |
| --- | --- | --- | --- |
| `/solidNotes2` | `solid_notes2` | `04-notes-prefs.py`:115 | 99-solid-notes2.js |
| `/draftCheck2` | `draft_versions2` | `20-operation.py`:3 | 99-recovery2.js |
| `/links112` | `links_next` | `08-export-pdf.py`:70 | 07-requests-files.js |
| `/home56` | `home_action` | `26-home.py`:59 | 10-browse.js, 10-projects.js, 26-files-actions.js |
| `/notify200` | `notify200` | `28-notify200.py`:71 | 99-notify200.js |
| `/clipboard` | `clipboard_text` | `19-thumbs.py`:29 | 05-cells200.js, 25-structure.js |
| `/files111` | `files_action` | `19-storage.py`:1 | 26-folder.js, 38-tree-search.js |
| `/specPreview` | `spec_preview` | `18-spec-preview.py`:153 | 05-class-draw.js, 14-preview.js, 26-files-look.js, 42-strip190.js, 65-drawing-window200.js, 75-links200.js, 80-sheet-state200.js |
| `/dims200` | `dims200` | `18-dims.py`:160 | 99-dims200.js, 99-field200.js, 99-project-ready.js |
| `/stale200` | `stale200` | `18-stale.py`:4 | 99-project-ready.js, 99-stale200.js |
| `/spwSheet200` | `spw_sheet200` | `18-spw-sheet.py`:174 | 52-sheet200.js, 64-spec-zones200.js |
| `/spwStamp200` | `spw_stamp200` | `18-spw-stamp.py`:136 | 52-sheet200.js, 53-templates200.js, 99-first200.js, 99-project-ready.js |
| `/class71` | `class_action71` | `19-class71.py`:712 | 05-class-tree.js, 05-class71.js |
| `/solid200` | `solid200` | `19-solid.py`:939 | 99-background200.js, 99-iso-queue200.js, 99-solid-preview.js, 99-solid-thumb200.js |
| `/guideQr2` | `guide_qr2` | `19-solid.py`:87 | 99-guide-qr2.js |
| `/assemblyGuide2` | `assembly_guide2` | `19-solid.py`:260 | 99-solid-steps200.js |
| `/saveView2` | `save_view2` | `15-projections.py`:363 | 99-solid-preview.js |
| `/videoSave2` | `video_save2` | `19-solid.py`:30 | — |
| `/pictureSave200` | `picture_save200` | `19-solid.py`:68 | 99-guide-qr2.js, 99-solid-capture2.js, 99-solid-steps200.js |
| `/showParts200` | `show_parts200` | `19-solid.py`:784 | 99-clash200.js |
| `/notices200` | `notices_action200` | `18-notices.py`:143 | 83-notice-look200.js, 83-notices200.js, 86-notice-journal200.js, 88-notice-editor200.js, 88-notice-groups200.js, 99-archive200.js |
| `/sheetPdf200` | `sheet_pdf200` | `18-sheet-pdf.py`:47 | 56-sheet-pdf200.js |
| `/closeDoc200` | `close_doc200` | `03-kompas.py`:17 | 54-spec-issues200.js |
| `/specNumber200` | `spec_number200` | `18-spec-number.py`:179 | 55-number200.js, 76-spec-live200.js |
| `/record200` | `record200` | `18-record.py`:114 | 89-record200.js, 90-graph200.js |
| `/graph200` | `graph200` | `18-graph.py`:184 | 24-card.js, 90-graph200.js, 95-watch200.js, 99-draw-graph200.js, 99-project-center.js |
| `/datasheet200` | `datasheet_action200` | `18-datasheets.py`:54 | 93-datasheet200.js |
| `/specFormats200` | `spec_formats200` | `18-spec-format.py`:90 | 54-spec-issues200.js, 75-links200.js |
| `/specDocuments200` | `spec_documents200` | `18-spec-format.py`:303 | 71-spec-documents200.js, 80-sheet-state200.js |
| `/specOrigin200` | `spec_origin200` | `18-spec-origin.py`:80 | 54-spec-issues200.js |
| `/templates200` | `templates_action200` | `18-spw-stamp.py`:104 | 53-templates200.js, 88-notice-editor200.js |
| `/project79` | `project_action` | `25-archive.py`:61 | 10-projects.js |
| `/change46` | `change46` | `17-replace-component.py`:291 | 19-component-dialogs.js |
| `/repair45` | `repair45` | `16-repair.py`:5 | 23-links.js |
| `/modelLinks200` | `model_links200` | `18-model-docs.py`:62 | 94-model-docs200.js |
| `/modelBind200` | `model_bind200` | `18-model-docs.py`:79 | 94-model-docs200.js |
| `/views` | `custom_views` | `15-projections.py`:136 | 16-dock.js |
| `/projection` | `projection35` | `15-projections.py`:151 | 14-preview.js |
| `/savePalette` | `save_palette35` | `15-projections.py`:222 | 13-paint-settings.js |
| `/preflight` | `preflight` | `12-excel-history.py`:215 | 10-apply.js, 89-record200.js, 99-project-ready.js |
| `/materials` | `material_action` | `09-materials.py`:170 | 22-materials.js |
| `/history` | `history_action` | `12-excel-history.py`:123 | 10-tabs-home.js, 63-zones200.js, 89-record200.js |
| `/cdw` | `cdw_action` | `14-drawings.py`:160 | 08-drawings-base.js, 09-commands.js, 09-replace.js, 09-save.js, 10-tabs-home.js, 23-links.js, 63-zones200.js, 89-record200.js, 90-graph200.js, 94-source200.js, 99-draw-graph200.js, 99-project-ready.js, 99-recovery2.js, 99-renew200.js, 99-stale200.js |
| `/prefs` | `prefs_save` | `04-notes-prefs.py`:210 | 01-core.js |
| `/notes` | `note_action` | `04-notes-prefs.py`:70 | 01-core.js, 49-find200.js |
| `/tabs` | `tabs_action` | `27-tabs.py`:40 | 10-projects.js, 98-small200.js, 99-class-window200.js |
| `/add` | `tabs_action` | `27-tabs.py`:40 | 10-projects.js |
| `/select` | `tabs_action` | `27-tabs.py`:40 | 10-projects.js, 99-background200.js |
| `/close` | `tabs_action` | `27-tabs.py`:40 | 10-projects.js |
| `/excel` | `excel_export` | `12-excel-history.py`:8 | 11-purchases.js |
| `/pin` | `pin_window` | `04-notes-prefs.py`:3 | 01-core.js, 99-class-window200.js |
| `/apply` | `apply_changes` | `11-apply-changes.py`:4 | 09-rename.js, 10-apply.js, 26-files-actions.js, 89-record200.js |
| `/update` | `update` | `03-kompas.py`:144 | 10-tabs-home.js, 89-record200.js, 99-background200.js, 99-reread200.js |
| `/audit` | `audit` | `06-specs-audit.py`:70 | 07-requests-files.js, 12-row-menu.js, 38-tree-search.js |
| `/remove` | `remove_component` | `07-remove-trash.py`:1 | 12-row-menu.js |
| `/trash` | `trash` | `07-remove-trash.py`:130 | 07-requests-files.js, 12-row-menu.js, 38-tree-search.js |
| `/restore` | `restore` | `07-remove-trash.py`:143 | 07-requests-files.js, 38-tree-search.js |
| `/layers` | `layer_list42` | `08-export-pdf.py`:126 | 05-inline.js, 06-order-colors.js, 07-requests-files.js, 24-card.js |
| `/print` | `print_action` | `22-print.py`:95 | 18-viewer.js |
| `/export` | `export` | `08-export-pdf.py`:146 | 01-core.js, 10-apply.js, 17-export.js, 63-zones200.js, 76-spec-live200.js, 99-stale200.js |

Адреса без своей функции (`/palette`, `/showExcel`, `/folder43`) обрабатываются прямо в `operation()`. `/state`, `/open/…`, `/ping` и GET-запросы (`/`, `/pdf/…`, `/preview/…`, `/file111/…`) — в `23-http.py`.

## Python: `src/py`

Файлы выполняются по порядку номеров в одном пространстве имён (см. `src/Менеджер проекта.pyw`).

### 01-start.py
Импорты, пути (`here`, `assets`, `storage`), кэш win32com для EXE, адрес сервера

—

### 02-scan.py
Чтение сборки: свойства, обозначения, индекс файлов проекта (`scan`, `index`)

`ident`:1, `prop`:2, `token`:5, `update_index_examples122`:9, `index`:29, `kind200`:36, `show_scan_progress122`:44, `scan`:53, `materials`:225

Меняет общие переменные: `_index_rules122`

### 03-debug-log.py
Журнал отладки: запросы на запись, открытые файлы, время и полный текст ошибок (`logged200`, `log200`), папка «Журнал» рядом с настройками

`log_folder200`:10, `log200`:11, `log_file200`:21, `lap200`:27, `lap_now200`:35, `lap_plan200`:39, `step200`:42, `feed_say200`:59, `do200`:63, `do_text200`:74, `laps_log200`:75, `logged200`:87

### 03-kompas.py
Связь с КОМПАС (`connect`, `app`), открытие документов, `snapshot` и `update`, индекс зависимостей

`kompas_front200`:5, `close_doc200`:17, `open_for_edit`:33, `connect`:52, `opened`:57, `held200`:65, `not_open200`:72, `kompas_asks200`:82, `alive200`:91, `count200`:95, `drop200`:98, `open_sure200`:108, `copy_names200`:114, `document`:127, `rootfile`:143, `update`:144, `projectfiles`:154, `refcachefile`:161, `filehash`:163, `dependency_index`:168

Меняет общие переменные: `app`, `snapshot`

### 04-notes-prefs.py
Закрепление окна, заметки к файлам, настройки пользователя (`prefs_load`/`prefs_save`)

`pin_window`:3, `note_key`:32, `note_catalog`:40, `note_read`:44, `note_save`:51, `note_action`:70, `copy_notes`:79, `solid_note_data2`:94, `solid_notes2`:115, `client_file`:172, `factory_prefs132`:184, `prefs_load`:192, `prefs_save`:210

### 05-export-find.py
Форматы листов PDF, поиск папок экспорта и готовых PDF для чертежей

`pdf_formats`:4, `spec_sheets`:19, `spec_stems43`:23, `order43`:25, `duplicate_paths`:33, `export_dirs43`:39, `views43`:52, `archive_name200`:62, `archive_drop200`:69, `archive_find200`:77, `match43`:128, `extras43`:232

### 06-specs-audit.py
Поиск спецификаций, проверка проекта (`audit`), новые папки и перенос файлов

`find_specs`:3, `audit`:70, `newfolder`:107, `relocate`:113

### 07-remove-trash.py
Удаление компонентов из сборки, корзина Trash и восстановление

`remove_component`:1, `trash`:130, `restore`:143

Меняет общие переменные: `snapshot`

### 08-export-pdf.py
Водяной знак, публикация и архив PDF, проверка слоёв, экспорт (`export`)

`watermark42`:1, `publish42`:23, `archive42`:44, `links_next`:70, `links_finish`:79, `check_layers71`:84, `layer_list42`:126, `export`:146

### 09-material-drop.py
Перенос материала мышью из базы крепежа: POST /dropMaterial113 → экран в окно → materialDrop113 в странице (`material_drop113`)

`window_handle113`:7, `drop_client113`:12, `material_drop113`:30

### 09-materials.py
Материалы: оптика, плотности, библиотеки материалов и крепежа, поиск

`readaliases`:3, `require`:5, `optical`:8, `sheet_formats`:15, `local_marks35`:24, `leaders130`:40, `rough`:63, `colorhex`:68, `layerno`:71, `densities`:74, `plain`:86, `library_title`:87, `material_library`:89, `material_libs`:142, `fastener_library`:145, `library_info`:152, `library_search`:159, `material_action`:170, `known_densities`:202

### 10-links-rename.py
Ссылки чертежей на модели, слои, запись документов, переименование чертежа

`pathstat`:1, `links`:4, `getlayers`:9, `layerid`:10, `writing`:21, `resolved_emb2`:31, `useemb`:39, `drawing_rename`:46

### 10-safe-write.py
Запись «всё или ничего»: проверка документов заранее, возврат всех файлов, прерванные записи (`papers200`, `back200`, `unfinished200`)

`papers200`:7, `papers_busy200`:16, `unfinished_folder200`:27, `writing_note200`:28, `writing_done200`:32, `copy_back200`:36, `back200`:46, `process_alive200`:62, `unfinished200`:69, `unfinished_back200`:84

### 11-apply-changes.py
Применение правок таблицы: обозначения, наименования, переименование файлов (`apply_changes`)

`apply_changes`:4

Меняет общие переменные: `snapshot`

### 12-excel-history.py
Выгрузка в Excel, история шагов и отмена, предпроверка (`preflight`)

`excel_export`:8, `history_path`:63, `history_read`:65, `record_step`:68, `pdf_step200`:77, `pdf_back200`:88, `history_action`:123, `stale_files200`:192, `preflight`:215

Меняет общие переменные: `snapshot`

### 13-stamp-tt.py
Штамп и ТТ в CDW, поиск и массовая замена текста, чтение и запись чертежей

`stamp_slots`:4, `spw_read`:15, `replacement_scope`:18, `search_replacements`:24, `delete_tt_lines`:64, `set_tt_line200`:80, `like_line200`:101, `write_tt_lines200`:107, `write_tt`:126, `apply_formatted_replacements`:167, `drawing_text_slots`:241, `apply_text_slots`:250, `cdw_read`:270, `cdw_continued`:278, `cdw_apply`:281, `cdw_code200`:291, `off_page200`:310, `off_sheet200`:320, `code_place200`:331, `code_form200`:334, `same_fields200`:354, `stamp_mass`:362, `close_drawings`:365

### 14-drawings.py
Список чертежей и их кэш, операции с CDW (`cdw_action`)

`drawing_cache77`:4, `show_drawing_progress130`:11, `read_drawing77`:16, `drawing_cache_entry130`:41, `list_drawings77`:48, `cached_drawings130`:99, `current_mass200`:120, `mass_target200`:142, `mass_recalc200`:151, `cdw_action`:160

### 15-projections.py
Проекции и предпросмотр моделей, виды, палитра, шероховатость

`standard_view`:3, `spline_points`:20, `read_projection35`:46, `geometry35`:88, `render35`:101, `preview_model`:128, `custom_views`:136, `projection35`:151, `combine_views`:190, `projection_image`:207, `save_palette35`:222, `ra35`:252, `set_ra35`:256, `view_matrix2`:271, `view_filename2`:280, `write_view_file2`:302, `save_view2`:363

### 16-repair.py
Восстановление связей (`repair45`)

`repair45`:5

### 17-replace-component.py
Замена компонента в сборке (`change46`)

`components46`:3, `sequence46`:5, `same46`:7, `geometry46`:9, `use46`:13, `get_prop200`:26, `get_prop46`:35, `ticks200`:38, `tie200`:50, `spec_flag200`:71, `tie_mat200`:77, `tie_xml200`:91, `tie_file200`:109, `tie_wrong200`:124, `grams200`:136, `mass_late200`:142, `mass_again200`:148, `props_by_id200`:166, `props46`:169, `write_props46`:186, `build46`:207, `section46`:259, `standard_target46`:283, `change46`:291

Меняет общие переменные: `snapshot`

### 17-take-in.py
Забрать внешний файл в проект: копия и подстановка в сборки (`take_in46`)

`take_in46`:5, `new_spec130`:92, `draw_name200`:143, `fit_view200`:147, `new_draw200`:160

Меняет общие переменные: `snapshot`

### 18-archive.py
«Сдано в архив»: даты, копии сданных чертежей и СП, что изменилось после сдачи

`archive_path200`:7, `archive_read200`:8, `archive_docs200`:14, `archive_sum200`:20, `archive_match200`:26, `archive_view200`:36, `archive_keep200`:44, `archive_save200`:52

### 18-datasheets.py
Даташиты ПКИ и прочих: PDF копируется в «Даташит» и привязывается (`datasheet_action200`, POST /datasheet200)

`datasheets_path200`:5, `datasheets_read200`:6, `datasheet_key200`:10, `datasheet_dir200`:15, `datasheets200`:20, `datasheet_moved200`:36, `datasheet_copy200`:45, `datasheet_action200`:54

### 18-dims.py
«Проверка размеров»: размеры чертежа без привязки и их место на листе, только чтение (`dims200`, POST /dims200)

`dim_links200`:7, `dim_loose200`:31, `dim_line200`:39, `dim_shape200`:48, `dims_read200`:64, `dims_light200`:109, `dims_show200`:122, `dims_after200`:139, `dims_known200`:150, `dims200`:160

### 18-graph.py
Граф сборки: что затронет правка (`touch200`, `paper_keys200`, `/graph200`); запись и окна перед ней спрашивают его

`own_papers200`:9, `holders200`:12, `paper_keys200`:15, `above200`:26, `saved_links200`:37, `prints200`:55, `touch200`:68, `around200`:132, `graph200`:184, `versions_all200`:193, `unforeseen200`:195

### 18-model-docs.py
Чертежи, записанные в модель («Управление связанными чертежами» КОМПАСа): чтение списка из файла без КОМПАСа (`model_links200`, POST /modelLinks200), запись (`model_bind200`, POST /modelBind200)

`model_meta200`:12, `model_docs_in200`:17, `model_docs200`:26, `model_docs_put200`:36, `model_links200`:62, `model_bind200`:79

### 18-name-follow.py
Новое имя или обозначение модели — в штампы её чертежей и СП (`follow_names200`), вызывает `apply_changes`

`flat200`:4, `follow_text200`:6, `follow_stale200`:23, `torn_after200`:33, `follow_ticks200`:42, `follow_tie200`:48, `follow_write200`:67, `auto_mass200`:122, `drawing_masses200`:130, `follow_mass200`:139, `follow_names200`:153

### 18-notice-draft.py
Редактор извещения и проверочный PDF, без записи в документы КОМПАСа

`notice_isolated200`:6, `notice_prepare200`:22, `notice_code200`:40, `notice_number_code200`:44, `notice_rows200`:49, `notice_fonts200`:57, `notice_write200`:66, `notice_breaks200`:105, `notice_want200`:116, `notice_faded200`:125, `notice_check200`:133, `notice_print200`:145, `notice_cad200`:166, `class NoticeShift200`:173 (), `notice_fill200`:175, `notice_sheet_fields200`:243, `notice_letters200`:272, `notice_fractions200`:283, `notice_line200`:306, `notice_content200`:320, `notice_issue200`:368, `notice_catalog200`:450, `notice_details200`:467, `notice_draft200`:505, `notice_proof_bytes200`:528, `itertools_groups200`:633, `notice_proof200`:637

### 18-notice-groups.py
Извещения, которые готовятся: группы по строкам «Структуры», имена, номер изменения (`notice_groups_action200`)

`notice_groups_path200`:6, `notice_groups_read200`:7, `notice_izm200`:14, `notice_docs200`:23, `notice_rel200`:26, `notice_groups_view200`:29, `notice_groups_write200`:33, `notice_group_new200`:36, `notice_group_save200`:60, `notice_groups_action200`:79

### 18-notice-journal.py
Журнал извещений: чтение штампов CDW и SPW без КОМПАСа, сверка извещений с документами (`notice_journal200`)

`journal_streams200`:10, `journal_text200`:20, `journal_texts200`:30, `journal_plain200`:37, `journal_cells200`:40, `journal_read200`:55, `journal_body200`:78, `journal_bare200`:91, `journal_split200`:92, `notice_journal200`:97

### 18-notice-layout.py
Раскладка содержания извещения по правилам КОМПАСа: абзацы, списки, дроби, ширины букв (`notice_layout200`)

`notice_paras200`:46, `notice_text200`:67, `notice_numbers200`:85, `notice_units200`:97, `notice_layout200`:114, `notice_fits200`:169

### 18-notices.py
Извещения: поиск файла по номеру, привязка, данные проекта (`notices_action200`, POST /notices200)

`notice_key200`:9, `notice_match200`:18, `notice_old200`:28, `notice_place200`:33, `notice_file200`:38, `notice_zip200`:48, `notice_find200`:63, `notice_preview200`:99, `notices_path200`:123, `notices_read200`:124, `notices_write200`:128, `notice_gallery200`:130, `notices_action200`:143

### 18-own-names.py
Наименование и обозначение из самого файла модели, без КОМПАСа: чем вписанное в сборке отличается (`own_names200`, поле `own200`)

`own_texts200`:5, `own_names200`:25

### 18-record.py
Что записано об объекте в файлах КОМПАСа: модель, строки СП, штампы; сверка по дате и размеру (`/record200`)

`record_spec200`:8, `record_rows200`:19, `record_known200`:40, `record_facts200`:50, `record_signature200`:70, `record_read200`:74, `record_model200`:104, `record200`:114

### 18-sb-check.py
Диагностика «СП ↔ СБ» по ключам, только чтение: таблица соответствий SPW, СП на листе CDW и выносок; связь выноски со строкой — у КОМПАСа (`sb_check190`, `match190`, POST /sbCheck190); примечания СП для столбца «Прим.» (`spec_notes200`, POST /specNotes200)

`spw_pairs190`:11, `line200`:21, `match190`:23, `spec_columns190`:99, `spw_base200`:108, `spw_read190`:117, `cdw_read190`:128, `sb_check190`:154, `lead_rows200`:201, `sb_keys200`:218, `note_text200`:271, `note_key200`:275, `match_notes200`:277, `spw_notes200`:295, `note_write200`:309, `sync_notes200`:324, `spec_notes200`:374

### 18-sb-drawing.py
Интерактивный чертёж: лист СБ сборки картинкой и позиционные выноски с местом на листе, только чтение (`sb_drawing180`, POST /sbDrawing180)

`sb_files180`:8, `sb_leaders180`:15, `sb_place180`:39, `sb_pages200`:57, `sb_drawing180`:67

### 18-sheet-pdf.py
«PDF без связи»: лист СП с незаписанными правками в PDF, без КОМПАСа (`sheet_pdf200`, POST /sheetPdf200)

`sheet_fonts200`:5, `sheet_pages200`:14, `sheet_draw200`:24, `sheet_pdf200`:47

### 18-spec-card.py
Карточка спецификации: подключённые документы SPW, привязка и отвязка СБ сборки (`spec_card170`, POST /specCard170)

`same_path170`:6, `spec_owner170`:8, `sb_other200`:18, `attached170`:29, `card_read200`:34, `card_facts200`:48, `card_pages200`:64, `card_file200`:70, `pdf_older200`:76, `card_more200`:81, `spec_card170`:98

### 18-spec-check.py
Проверка «СП ↔ СБ» только чтением: SPW, СП на листе и выноски сборочного чертежа (`spec_check160`, POST /specCheck160)

`spec_rows160`:7, `leaders160`:18, `spec_check160`:37

### 18-spec-docs-edit.py
Подключение, замена и отключение вложений строк документации СП

`spec_doc_edit_file200`:5, `spec_doc_objects200`:15, `spec_doc_row200`:22, `spec_doc_attached200`:27, `spec_doc_full_links200`:31, `spec_doc_state200`:35, `spec_doc_file_choice200`:49, `spec_doc_edit200`:56, `spec_doc_save200`:121, `spec_doc_write200`:194, `spec_doc_cells200`:231, `spec_doc_desc200`:233, `spec_doc_lines200`:235, `spec_doc_aux200`:239, `spec_doc_object200`:244

### 18-spec-editor.py
Изолированный выпуск и повторная проверка черновика СП

`standalone_template150`:8, `spec_editor150`:18

### 18-spec-format.py
Графа «Формат» в СП: почему пуста, подключение чертежа к строке через сборку (`spec_formats200`, POST /specFormats200)

`format_rows200`:6, `format_issues200`:23, `format_links200`:59, `format_files200`:70, `format_owner200`:82, `spec_formats200`:90, `linked200`:112, `linked_keep200`:117, `new_versions200`:127, `to_front200`:133, `put_back200`:138, `format_attach200`:150, `spec_doc_text200`:251, `spec_doc_matches200`:254, `spec_doc_name_pattern200`:263, `spec_doc_also200`:269, `spec_doc_candidates200`:278, `spec_doc_owner200`:300, `spec_documents200`:303

### 18-spec-number.py
«Перенумеровать и применить»: порядок строк и номера в SPW командами КОМПАСа, выноски СБ (`spec_number200`, POST /specNumber200)

`bare_text200`:12, `number_target200`:14, `number_objects200`:31, `number_texts200`:35, `number_blank200`:46, `number_gaps200`:48, `settled200`:59, `number_choose200`:68, `number_added200`:73, `number_plan200`:94, `number_jobs200`:115, `number_move200`:136, `number_unsort200`:149, `number_space200`:157, `number_leads200`:170, `lost_leads200`:173, `spec_number200`:179

### 18-spec-origin.py
СП против сборки: какие строки пришли из сборки, какие только в СП, что не совпадает (`spec_origin200`, `origin_match200`, POST /specOrigin200)

`origin_lines200`:8, `origin_match200`:20, `origin_issues200`:55, `origin_read200`:61, `spec_origin200`:80

### 18-spec-preview.py
Предпросмотр листов спецификации SPW

`spec_sheet`:7, `drawing_sheet132`:8, `views_file200`:17, `views_read200`:18, `views_keep200`:22, `views_time200`:27, `late_models200`:31, `rebuilt_sheet200`:50, `fresh_drawing200`:80, `renew_drawings200`:93, `spec_preview`:153, `prepare_spec_sheet200`:189

### 18-spec-rows.py
Строки СП из сборки и ручные: удаление, правка граф, перенос раздела, «Вернуть в СП» (часть `spec_number200`)

`row_title200`:8, `bases200`:10, `row_bases200`:19, `row_find200`:26, `rows_plan200`:35, `rows_check200`:65, `rows_touch200`:85, `rows_drop200`:87, `rows_write200`:95, `row_fill200`:102, `asm_keys200`:110, `off_rows200`:115, `asm_rows200`:122, `off_marks200`:158, `lead_left200`:171

### 18-spw-sheet.py
Лист СП из печати КОМПАСа: форма, штамп и строки PDF спецификации (`spw_sheet200`, `sheet_read200`, POST /spwSheet200)

`sheet_cell200`:17, `sheet_next200`:22, `sheet_change200`:28, `sheet_height200`:47, `sheet_lines200`:49, `sheet_spans200`:72, `sheet_read200`:91, `spw_sheet200`:174

### 18-spw-stamp.py
Штамп SPW: чтение и запись граф, резервная копия (`spw_stamp200`, POST /spwStamp200)

`stamp_plain200`:11, `stamp_key200`:14, `stamp_title200`:19, `stamp_sheet200`:24, `stamp_cells200`:25, `stamp_patch200`:34, `stamp_form200`:51, `form_lost200`:63, `form_place200`:68, `form_file200`:70, `form_apply200`:79, `form_put200`:88, `templates_action200`:104, `templates_find200`:126, `spw_stamp200`:136, `stamp_file200`:240, `stamp_saved200`:241, `stamp_keep200`:245

### 18-spw-typed.py
Новые графы листа регистрации: отдельный КОМПАС без окна на экране сам «вводит» в них пробел, дальше их пишет API (`change_open200`)

`kompas_pids200`:8, `main_window200`:12, `change_cells200`:17, `change_type200`:22, `change_open200`:84

### 18-stale.py
Что устарело в проекте для «Обновить»: чертежи старше моделей и PDF старше документов, только чтение (`stale200`, POST /stale200)

`stale200`:4

### 19-class-view.py
Классификатор ЕСКД: рёбра детали с метками признаков для рисунка рядом с «Почему этот код»

`neighbours200`:6, `walls200`:16, `round_marks200`:26, `flat_marks200`:65, `marks200`:104, `pack200`:130, `view200`:152, `viewer200`:192

### 19-class71.py
Классификатор ЕСКД: копия M3D, исполнения, класс 71, сверка кода с локальной базой, адрес /class71

`copy71`:3, `box71`:37, `length71`:51, `read_tree71`:56, `tree_geometry71`:96, `all_embodiments71`:117, `arcs72`:153, `sector71`:172, `eskd_item72`:202, `eskd_item71`:227, `comma71`:238, `why71`:240, `measure_direct71`:253, `import_step71`:295, `isolated_app71`:309, `export71`:327, `geometry71`:358, `turned71`:389, `axis71`:408, `counted71`:422, `suggest71`:426, `number71`:494, `eskd_wide71`:514, `measure_copy71`:530, `guide_page74`:557, `site74`:571, `keep_file74`:587, `names71`:594, `keep_all74`:598, `keep74`:631, `answer74`:641, `guide74`:649, `measured71`:664, `model_class71`:673, `same_file71`:686, `upload71`:694, `class_action71`:712

### 19-class721.py
Классификатор ЕСКД: зубчатые колёса 721, модуль по числу зубьев и окружностям (`suggest721`, `number721`)

`rows721`:6, `crowns721`:15, `suggest721`:51, `number721`:114, `eskd_item721`:133

### 19-class73.py
Классификатор ЕСКД: коды, зависящие от назначения: 731, 732, 733, 735, 743, 754 (`purposes73`, `unflat73`)

`bases73`:4, `purpose73`:44, `gasket73`:51, `purposes73`:63, `unflat73`:110, `eskd_item73`:117

### 19-class74.py
Плоские детали ЕСКД 741: чтение контуров API7, восстановление наружного контура, пазы, ступени, отверстия, код

`read_shape74`:7, `dot74`:60, `shells74`:62, `plane_pair74`:75, `flatten74`:89, `in_face74`:149, `outline74`:157, `elements74`:241, `points74`:275, `box74`:282, `gap74`:302, `corners74`:306, `contour74`:340, `round74`:364, `holes74`:405, `relief74`:416, `bends74`:483, `suggest74`:493, `number74`:548, `variants74`:577, `why74`:597, `why_item74`:630, `eskd_item74`:638

### 19-class745.py
Классификатор ЕСКД: гнутые из листа, подкласс 745 (`suggest745`, `number745`)

`contour745`:4, `suggest745`:23, `number745`:127, `eskd_item745`:149

### 19-class753.py
Классификатор ЕСКД: винтовые пружины 7535, код по выбранному назначению (`suggest753`, `springs753`)

`suggest753`:3, `springs753`:34, `os_prefix753`:50, `eskd_item753`:54

### 19-folder.py
Пути проекта, обход, проверка связей и корзина

`folder_levels`:5, `project_base`:14, `project_auto`:20, `view_levels`:32, `free_levels`:40, `files_folder`:44, `project_item`:58, `hidden_item`:67, `files_usage`:70, `file_item`:80, `files_scan`:84, `files_inside`:97, `file_name`:100, `recycle`:104

### 19-peek.py
Предпросмотр TXT, CSV, DOCX, XLSX, ZIP и упаковка/распаковка ZIP в «Папке проекта»

`peek_text`:6, `peek_part`:12, `peek_docx`:16, `peek_column`:41, `peek_xlsx`:47, `peek_csv`:85, `file_peek`:95, `peek_zip`:110, `free_name`:115, `zip_pack`:120, `zip_unpack`:142

### 19-solid.py
Объёмная деталь и сборка в «Просмотре»: сетка граней, кэш «Детали 3D» по деталям, ход чтения, /solid200

`solid_progress200`:4, `solid_state200`:15, `solid_teller200`:19, `video_save2`:30, `picture_save200`:68, `guide_qr2`:87, `assembly_page2`:138, `assembly_guide2`:260, `solid_big200`:283, `solid_folder200`:285, `solid_kept200`:287, `solid_stamp200`:288, `solid_trim200`:292, `border_place200`:301, `thread_run200`:311, `thread_labels200`:318, `solid_axis200`:343, `solid_surface200`:355, `flat_end200`:380, `lost_threads200`:386, `faces_mesh200`:410, `read_mesh200`:465, `borders200`:469, `mesh_view200`:495, `solid_leash200`:512, `solid_loop200`:529, `stop_solid200`:585, `solid_copy200`:590, `solid_open200`:603, `read_solid200`:617, `assembly_mesh200`:630, `assembly_part200`:699, `read_assembly_meshes200`:707, `assembly_items200`:755, `show_parts200`:784, `assembly_solid200`:827, `solid200`:939

Меняет общие переменные: `solid_worker200`

### 19-step.py
Импорт STEP в деталь, план и проверка имён

`step_to_part`:1, `step_action`:23

### 19-storage.py
files_action — навигация, открытие, переименование, перенос и копирование

`files_action`:1

### 19-thumbs.py
Миниатюры файлов и буфер обмена

`picture_thumb`:1, `file_thumb`:13, `clipboard_text`:29

### 20-operation.py
Маршрутизатор: адрес запроса интерфейса → функция Python (`operation`)

`draft_versions2`:3, `operation`:10

### 21-thumbs.py
Миниатюры моделей и PDF в фоне

`hold_files200`:13, `own_file200`:18, `read_shared200`:28, `model_thumb`:36, `pdf_thumb`:54, `preview_request`:77, `later200`:110, `send_thumb`:115

### 22-print.py
Печать: принтеры, форматы бумаги, печать PDF (`print_action`)

`printer_papers`:4, `page_format`:14, `choose_paper`:19, `print_pdf`:29, `print_page`:72, `print_action`:95

### 23-http.py
Сборка страницы из src/ui (`ui_page`) и HTTP-обработчик (`Handler`)

`ui_page`:3, `class Handler`:9 (log_message, reply, do_GET, do_POST)

### 24-mobile.py
Файл «<сборка> · структура ОКБСП.json» для мобильной версии в домашней папке проекта (`mobile_save`, `mobile_target`, фоновая запись)

`mobile_tree`:8, `mobile_target`:25, `unc`:27, `mobile_save`:33, `mobile_flush`:44, `mobile_write`:53

### 24-tabs-state.py
Состояние вкладок проектов, перетаскивание файлов в окно

`save_json`:4, `keepstate`:8, `save_tabs`:16, `attach`:18, `setup_tabs`:28, `receive_drop`:42

Меняет общие переменные: `current`, `snapshot`

### 25-archive.py
Архив проекта в фоне, действия с проектом (`project_action`)

`packager`:4, `project_folder`:7, `archive_list`:12, `archive_target`:21, `archive_run`:28, `project_action`:61

### 26-browse.py
Встроенный проводник выбора сборки: домашняя папка, диски, папки и A3D (`browse_action`, через `/home56`)

`browse_home`:4, `browse_drives`:11, `browse_action`:14

### 26-home.py
Домашняя страница: недавние проекты, миниатюры (`home_action`)

`home_path`:1, `home_catalog`:7, `remember_home`:20, `tile_picture`:32, `save_tile_picture`:37, `home_action`:59, `home_thumbnail`:150

### 27-tabs.py
Выбор сборки, переключение и закрытие вкладок (`tabs_action`)

`pick_assembly`:3, `choose_assembly`:9, `select_tab`:35, `tabs_action`:40

Меняет общие переменные: `app`, `current`, `snapshot`

### 28-class-solo.py
Отдельная программа «Классификатор.exe»: своё окно без проектов, модели с ярлыка (`run_solo200`)

`given_action71`:5, `models71`:16, `give_running71`:19, `manager_window71`:25, `run_solo200`:37

Меняет общие переменные: `current`, `given_sent71`, `native`

### 28-clipboard.py
История Windows, восстановление текста и CF_HDROP, окно буфера обмена

`remember_clipboard131`:8, `watch_clipboard131`:16, `clipboard_drop131`:38, `restore_clipboard131`:41, `drag_out130`:60, `show_clipboard131`:104, `close_clipboard131`:123, `clipboard_action131`:126, `library_path130`:154, `library130`:158

Меняет общие переменные: `clipboard_window131`

### 28-mini.py
Окна «Просмотр» (F) и «Классификатор ЕСКД», при закрытии прячутся; «Структура» в отдельном окне поверх КОМПАСа (`mini_action200`), страница та же, что у менеджера: 98-small200.js

`ready_window200`:8, `put_away200`:28, `take200`:33, `bring200`:36, `page200`:43, `tell200`:46, `viewer_action200`:48, `class_action200`:68, `mini_action200`:86, `close_mini200`:109

Меняет общие переменные: `leaving200`, `mini_window200`

### 28-notify200.py
Уведомление Windows и два звука, когда запись закончилась (`notify200`)

`notify_wave200`:5, `notify_sound200`:15, `notify_front200`:20, `notify_open200`:25, `notify_icon200`:36, `notify_toast200`:48, `notify200`:71

### 28-run.py
Сервер, вторая копия программы, окно pywebview, запуск (`run`)

`class Server`:1 (server_bind, serve_forever, answer200, look200, line200, accept200, shutdown), `page_version`:81, `port_owners`:84, `other_copy`:87, `tint_window131`:108, `place_window130`:115, `save_place130`:128, `browser_file200`:154, `run`:164

Меняет общие переменные: `native`

## JavaScript: `src/ui/js`

Все файлы — один общий `<script>` (порядок подключения в `src/ui/page.html`). Ниже функции, включая вложенные, с номером строки.

### 01-core.js
Иконки, общее состояние, настройки, тема, спецификации, заметки

`icon`:29, `esc`:41, `chipAll200`:48, `chipShown182`:49, `chipHit182`:56, `chipNot200`:74, `chipKnown200`:75, `chipsOn200`:76, `chipOut200`:79, `chipMatch182`:88, `diffs`:98, `modelKeys60`:100, `noteOrder200`:104, `noteIzm200`:105, `noteFirst200`:106, `noteOnly200`:107, `defaultOrder132`:108, `defaults`:109, `savePrefs`:119, `indexShowsName63`:137, `visibleCols`:138, `propertyChanged`:139, `persist`:162, `restore`:167, `mergeKeys`:232, `ink`:243, `rowType`:253, `applyRowFonts`:257, `setting74`:272, `switch74`:273, `card74`:274, `syncAll74`:275, `round200`:284, `skin200`:285, `theme`:291, `changePin`:348, `specSwitch`:361, `adjustView`:368, `specOwnerMode77`:406, `specOwner77`:407, `specHead77`:408, `renderSpecs`:413, `selectedAssembly`:416, `label`:438, `has`:439, `entry`:440, `visit`:454, `sortSpecs110`:494, `hideCol`:507, `showTicks200`:512, `noteStatus`:530, `setNote`:531, `saveDraft`:540, `sendNote`:544, `compareNotes`:572, `pullNotes`:579, `startNotes`:620, `flushNotes`:627

### 02-names.js
Имена файлов, обозначения, вхождение, дата изменения

`decorate`:1, `typeNote105`:17, `loadSnapshot`:27, `showLinked`:42, `saveStep`:49, `changeParentMode`:50, `indexExample122`:66, `standardIndex122`:71, `shortIndex`:89, `setFileMode`:93, `fullFileName`:104, `prepare43`:106, `filenameColumn`:123, `baseName77`:124, `indexTooltip63`:125, `nameDiff77`:131, `tidy`:132, `cut`:141, `pairText80`:148, `words`:149, `flush`:154, `edited103`:181, `inProject83`:185, `listed83`:191, `pairs80`:195, `label86`:202, `sepClass77`:207, `sepStrip77`:208, `fileTitle77`:209, `compareNames`:213, `clean`:219, `parentNumber`:249, `modelDepth64`:254, `railMarkup64`:259, `outer200`:263, `parentCell`:264, `parentLabel`:269, `modifiedTime`:279, `modifiedLabel`:287, `section130`:292, `canSection130`:293, `sectionSelect130`:294, `massText200`:303, `value`:304, `names77`:307, `opt`:309, `readNames77`:319, `bindNames77`:320, `draw`:321

### 03-wasd200.js
—

—

### 03-pan.js
Прокрутка правой и средней кнопкой мыши

`panOptions`:3, `foldButton107`:9, `foldTarget107`:10, `panPanel`:17, `speed`:18, `fillPan`:29, `sync`:41, `readPan`:55, `installRightPan`:63, `end`:67, `start`:78, `step43`:86, `tick`:104, `velocity`:112, `grid`:121, `web`:127, `spot`:132, `short`:146, `fold`:214

### 04-grid.js
Документы, ширина и шапка основной таблицы

`measureCells`:2, `docOrder110`:14, `showsSpecs110`:18, `modelLinks`:19, `absent`:23, `active`:24, `specLinks200`:42, `longer60`:52, `fitModels`:53, `widthKey`:72, `ownWidth200`:73, `colWidth`:74, `tcSize200`:76, `nameCol200`:77, `tickWidth200`:78, `freeWidth200`:79, `nameWidth200`:83, `keepName200`:92, `setColWidth`:97, `sizeSide200`:100, `modes80`:107, `pickMode80`:110, `makeHead`:115, `toggleIndex60`:129, `toggleFile77`:130, `autoWidth200`:149

### 04-filters.js
Фильтры значений и диапазона массы

`clearSelection`:1, `filterValue`:2, `mass34`:9, `massPass34`:10, `massFilter34`:16, `pos`:21, `val`:22, `print`:23, `label`:24, `draw`:37, `read`:48, `parse`:49, `structureSpw200`:69, `structurePdfs200`:70, `filterBox`:76, `tally`:94

### 04-render.js
Отрисовка строк и иерархии

`groupOwners200`:3, `close`:6, `patchBranch200`:44, `renderSide200`:69, `quick200`:100, `match`:101, `visit`:121, `rowHTML`:135, `emptyText180`:189, `btn`:190

### 04-selection.js
Выделение и фон ячеек

`fillAlpha76`:2, `tintCells76`:3, `part`:10, `markSpec200`:19, `syncSpecs200`:23, `syncPicked200`:34, `syncSide200`:62, `selectObject180`:96, `onSelect180`:97, `selectInTree180`:99, `line`:102, `line`:121, `tone`:122

### 05-edit.js
Диалоги, сверка имён и подготовка правок

`modal`:1, `moveDialog134`:29, `again`:57, `placeDialog130`:63, `batchNames`:109, `dir`:111, `path`:112, `key`:113, `nameActions`:154, `validateEdit60`:169, `sameNote200`:190, `applyEdit60`:195, `materialShort60`:210

### 05-appearance.js
Цвета сборок, подписи типов и их предпросмотр

`typeKey64`:14, `defaultTypeColor64`:20, `safeColor64`:24, `badgeMix200`:38, `badgeLum200`:39, `badgeContrast200`:40, `badgeReadable200`:41, `badgeAccent200`:43, `badgePaletteColors200`:49, `badge64`:59, `typeLabel60`:67, `assemblyAppearance64`:71, `asmRow200`:78, `asmTone200`:80, `asmColor200`:83, `askAsmColor200`:84, `set`:86

### 05-inline.js
Ветки, компактные строки, редактор ячеек

`branchIds60`:1, `isCompact80`:9, `foldRow60`:10, `canInline60`:17, `inlineEdit60`:24, `hideTip`:46, `lost`:48, `cancel`:49, `edit`:104

### 05-ranges.js
Выделение диапазонов и заливка

`rect`:1, `selectPicked`:18, `copyPickedCells122`:22, `fillSet76`:66, `fillDialog76`:67, `apply`:72

### 05-cells200.js
—

`canChangeField200`:6, `canFill200`:14, `fillTargets200`:16, `keepSet200`:24, `rawCell200`:35, `clipText200`:36, `readCells200`:37, `fillNotes200`:44, `pasteRows200`:52, `cellAt200`:79, `markCell200`:80

### 05-open.js
Открытие документов и команды строки

`post`:3, `openFile`:5

### 05-view.js
Плотность строк и переключение представления

`drawCompact80`:2, `drawCompacts200`:11, `toggleRow77`:12, `squeezeRows104`:20, `showSqueeze104`:28, `syncSqueeze104`:35, `card200`:45, `syncView74`:71, `toggleFlat200`:80

### 05-designations.js
Импорт децимальных номеров и ручное распределение

`designationList121`:1, `designationName121`:14, `designationPlan121`:19, `key`:20, `importDesignations121`:46, `chip`:64, `refresh`:68, `place`:98

### 05-class74.js
—

`panel74`:25, `blank`:26, `need`:29, `source`:37, `draw`:38, `size`:40, `fact`:41, `counts`:42, `value`:52, `own`:53

### 05-class-draw.js
—

`classDrawing`:8, `big`:18, `pages`:23, `picture`:24, `load`:33

### 05-class-pics.js
—

—

### 05-class-tree.js
—

`part74`:42, `unpackPics74`:46, `guideImg74`:54, `guideNav74`:62, `mark`:71, `step`:79, `parts`:83, `forced`:85, `kids`:86, `tags`:87, `paint`:88, `walk`:90, `sight`:111, `pictures`:118, `load`:128, `fill`:136, `go`:145, `fold`:152, `to`:166, `kept`:181, `names`:194

### 05-class-view.js
—

`viewTags200`:7, `cutBasis200`:24, `cutWave200`:25, `solidHosts200`:110, `dot`:111, `solidPath200`:154, `solidQuick200`:164, `take`:169, `side`:177, `solidLay200`:219, `clear`:222, `side`:223, `given`:225, `classStage200`:261, `edgeEnds`:267, `build`:280, `bytes`:288, `put`:294, `attribute`:295, `program`:297, `init`:298, `mark`:302, `load`:309, `make`:339, `free`:353, `wipe`:357, `paleLines`:359, `lighten`:376, `step`:380, `fresh`:393, `move`:400, `threads`:441, `winding`:458, `burst`:483, `weights`:485, `explode`:486, `settle`:515, `shift`:517, `place`:529, `paths`:538, `hide`:547, `ends`:548, `split`:550, `borders`:553, `key`:556, `has`:557, `outlines`:571, `flat`:574, `at`:575, `add`:587, `near`:596, `reach`:612, `meets`:618, `trim`:624, `thin`:635, `dot`:636, `line`:637, `at`:639, `contours`:647, `put`:652, `go`:661, `at`:675, `draw`:709, `s0`:715, `lit`:728, `clip`:739, `face`:745, `caps`:754, `draw`:771, `pass`:781, `layer`:782, `flush`:795, `strokes`:814, `flush`:829, `contour`:857, `shown`:860, `localCut`:862, `seen`:878, `shell`:932, `marked`:959, `hold`:999, `ball`:1011, `near`:1016, `pickSet`:1022, `anchors`:1031, `classView200`:1072, `hurry`:1077, `home`:1082, `start`:1085, `spin`:1088, `at`:1091, `row`:1098, `paint`:1105, `colour`:1110, `later`:1138, `flyStep`:1143, `tick`:1146, `fly`:1163, `row`:1165, `step`:1170, `overlap`:1187, `lines`:1190, `inspect`:1211, `light`:1241, `half`:1242, `zoom`:1289, `classLook200`:1443, `paint`:1447

### 05-class71.js
—

`parseExport71`:3, `bindClass71`:8, `asm`:19, `options`:21, `label`:22, `choices`:23, `el`:64, `store`:74, `tab`:76, `keepTabs`:77, `keep`:78, `paintTabs`:84, `turnTo`:104, `sayWhy`:116, `lightWhy`:126, `codesOf`:131, `purpose`:133, `purposes`:138, `hintUse`:145, `stem`:146, `useOf`:147, `same`:148, `big`:149, `offers`:151, `card`:159, `paintUse`:165, `useTable`:174, `setUse`:181, `choose`:187, `put`:205, `panel`:210, `setMode`:211, `mm`:217, `displayItems`:218, `word`:219, `row`:241, `reset`:242, `select`:245, `update`:261, `show`:299, `lay`:305, `show74`:350, `measure`:367, `adopted`:376, `forget`:393, `measureOutside71`:440, `classOver71`:450, `classDrop71`:455

### 06-order-colors.js
Порядок групп, цвета, слои, сортировка таблицы

`branchOrder`:1, `listLayers72`:63, `draw`:66, `draw`:93, `move`:108, `up`:115, `sortRows`:133, `compareTable60`:139, `get`:141, `convert`:152, `sortMain110`:159, `cycleModelSort63`:164

### 07-requests-files.js
`busy`, `request`, `task`, модели вне дерева, сравнение, правила слоёв

`paintProgress122`:2, `locked200`:21, `busy`:22, `request`:54, `send`:63, `fault200`:71, `faultHtml200`:75, `chooseLibrary130`:81, `task`:105, `setOutside`:111, `drawReport`:122, `eligible`:130, `outCount`:131, `auditNow`:138, `quickMatch`:155, `tallyFiles`:166, `unique`:168, `matchForCount`:185, `selectBranch`:186, `fracCode200`:201, `fracRead200`:209, `fracShow200`:210, `drawCompare`:215, `parseLayers71`:216, `key113`:220, `unchecked113`:221, `off`:224, `setUnchecked113`:228, `fileExcluded72`:234, `drawingCheckOff133`:237, `setDrawingChecks133`:240, `excluded71`:249, `skip`:256, `skipped71`:260, `rest112`:268, `idle112`:269, `settle112`:274, `settleRead200`:278, `loadLayers71`:302, `track71`:318, `compactLine71`:325

### 08-drawings-base.js
Данные чертежей, ширины, миниатюры, масштаб

`linkTale200`:3, `say`:6, `linkRead200`:12, `linkOwner200`:17, `unlinked200`:18, `linkFix200`:23, `drawingRows`:28, `stem`:44, `a4`:48, `asmDraw33`:59, `sbMark33`:60, `sbName33`:61, `drawTarget`:62, `drawFlag`:69, `drawFlagAll200`:73, `posMiss130`:87, `posText130`:97, `drawPatch`:98, `readDrawings77`:107, `paintDeltas77`:120, `fitDrawings`:157, `drawWidths`:171, `scheduleTT`:185, `dwChoose`:204, `dwFilter`:213, `update`:236, `thumbCell`:250, `loadThumb`:257, `observeThumbs`:277, `drawBadge`:292, `drawingMode`:298, `zoomDraw`:321, `reveal70`:358, `find`:364, `rowToTop42`:372, `loadMappedSnapshot`:378

### 09-drawings-panel.js
showDrawings — состояние панели и выбор строк

`showDrawings`:2, `controls`:11, `pending`:22, `eligibleDrawings`:36, `paintChecks`:43, `mark`:55, `toggleDraw`:77

### 09-roughness.js
Знаки шероховатости, Ra и Rz

`quickRa94`:2, `editRa35`:18, `updateSign38`:41, `plan`:57

### 09-requirements.js
Групповые ТТ и первое применение

`clean`:4, `key`:5, `existing`:6, `preview`:30, `codeBatch200`:75

### 09-stamp130.js
—

`typos130`:3, `stampEditor130`:10, `common`:13, `field`:14, `list`:47, `item`:49, `save`:54, `typoBlock130`:84, `typoAct130`:89

### 09-owners.js
Иерархия и фильтр вхождений

`label`:4, `group`:5, `identity`:29, `assembly`:30, `numbers`:35, `uids`:85, `relevant`:90, `narrow200`:94, `ownerText`:96, `setOwnerMode`:97, `drawOwnerButton`:103, `tallyOwners`:111, `applyOwners`:123, `activeGroups`:127, `ownerList`:145, `groupTitle`:193

### 09-checks.js
Замечания, фильтрация и состояние строки

`badFields85`:1, `roughIssue87`:3, `before95`:5, `listed95`:6, `listedRough95`:7, `lostLink88`:8, `flags`:9, `valueAt`:16, `passes`:33, `updateLine`:57

### 09-sort.js
Сортировка, поиск и видимость

`sortValue`:1, `sortedIds`:11, `own`:15, `drawHeader`:26, `changeSort`:35, `searchWords`:39, `matchesText`:40, `refresh`:47

### 09-names.js
Имена файлов и расхождения

`names86`:2, `alike`:5, `nameLines86`:10, `line`:13, `problems87`:19, `section`:21, `row`:22, `block`:24, `store`:34, `draw`:49, `takeName86`:80, `editName86`:86, `finish`:93, `fileDelta77`:106, `norm77`:109

### 09-papers200.js
—

`paperKeys200`:7, `paperSignNow200`:8, `paperNotes200`:9, `paperText200`:14, `paperRow200`:15, `paperNoteRows200`:20, `paperSpecRows200`:27, `paperList200`:37, `bindPapers200`:44, `showPapers200`:49, `changePaper200`:77, `clickPaper200`:86, `menuPaper200`:99

### 09-cells.js
Построение ячеек и строк

`cell`:1, `build`:28, `line`:42, `commit`:65

### 09-replace.js
Групповая замена текста

`replaceDrawingText`:1, `invalidate`:64, `enable`:99

### 09-rename.js
Режим имени, переименование и переход к модели

`fileMode70`:1, `rename70`:15, `stem`:19, `locate70`:55

### 09-commands.js
Контекстное меню, заголовки и группировка

`toggle71`:2, `drawingCheckActions133`:8, `action`:13, `fill`:33, `invoke`:48, `list`:69, `openFilter`:112, `clearDrop`:122

### 09-events.js
Правки полей, выбор строк и сворачивание

`set`:1, `redraw`:5, `foldGroup42`:57, `foldCards73`:141

### 09-cell-fill200.js
—

`canSet200`:4, `spread200`:5, `putAll200`:6

### 09-save.js
Обновление из моделей, закрытие, перечитывание и запись

`dwAsk200`:46, `dwWrite200`:53, `mine`:54, `mine200`:55, `own`:129

### 10-tabs-home.js
Открытие и перечитывание чертежей, история

`openDrawings`:1, `openCached130`:28, `reading130`:43, `paintRead130`:50, `confirmDrawings130`:60, `say`:62, `refreshDrawings77`:81, `same`:83, `face`:87, `dwUnlock200`:100

### 10-apply.js
Проверка и применение правок, обновление проекта

`modelPdfOption200`:2, `modelPdfWrite200`:5, `submitReview`:30, `pack`:37, `write200`:59, `said200`:83, `chosen200`:84, `tally`:85, `updateApply200`:105

### 10-projects.js
Вкладки, архив и домашняя страница

`paintTabs`:5, `stash`:14, `activate`:21, `switchTab`:49, `addProject`:59, `close`:83, `bindTabMove111`:93, `place`:101, `move`:107, `up`:116, `orderTabs111`:132, `closeTab200`:143, `send`:172, `bytes79`:179, `archive79`:180, `watchArchive79`:193, `free`:195, `newTab`:215, `leaveBlank`:227, `hasFiles`:236, `dragOff`:237, `initTabs`:270, `openHome56`:328, `closeHome56`:342, `drawHome56`:346, `loadNext`:353, `pathField76`:376, `homePath76`:381, `bindPick76`:382, `saveHome76`:394, `addHome76`:401, `hint`:403, `editHome56`:411, `editTilePicture121`:430, `setFile`:438, `save`:451, `paste`:479, `bindTileMove56`:529, `clear`:539, `move`:540, `up`:555

### 10-browse.js
Встроенный проводник выбора сборки `pickAssembly113`: домашняя папка, диски, окно Windows как запасной вариант

`browseDialog113`:5, `pickAssembly113`:22, `finish`:26, `error`:28, `current`:29, `draw`:30, `mark`:43, `load`:53, `choose`:62, `pick`:67

### 11-purchases.js
Закупка и выгрузка в Excel

`kind`:2, `inScope`:6, `norm`:13, `normName`:14, `sourceName`:19, `grouped`:20, `unique`:29, `purchaseMode`:48, `showBuy`:59, `get`:64, `buyView`:76, `buildSheet`:97, `walk`:104, `ownerValues`:117, `val`:129, `group`:152, `checked`:157, `info`:170, `excelStyle122`:178, `excelFields122`:180, `color`:182, `readExcel122`:191, `bindExcel122`:192, `excelStyleDialog122`:193

### 12-row-menu.js
Меню строки, удаление компонентов, резервные копии

`fileItem200`:27, `archived200`:32, `byArchive200`:33, `menuIcon200`:34, `dismiss`:36, `openMenu`:39, `showFile200`:95, `exportMenu`:96, `fileMenu200`:101, `inside`:105, `paperMenu200`:125, `dupActions33`:204, `trashDup33`:213, `rowTrashActions`:234, `removeRow`:245, `backup`:260

### 13-paint-settings.js
Покраска, палитра, расширенные настройки, колонки спецификации

`paintingTab35`:2, `toRgb`:5, `pad`:6, `paint`:7, `collect`:31, `advanced33`:69, `opt`:70, `select`:71, `addRule33`:106, `rules33`:111, `ignored33`:112, `read33`:118, `height33`:151, `currentRa35`:176, `rough33`:183, `signIcon93`:196, `roughBlock93`:197, `bindRough93`:205, `value`:209, `draw`:214, `press`:215, `choose`:225, `raCell35`:239, `suppressed`:245, `other33`:246, `duplicates33`:247, `ownerFilter33`:257, `matchOwner33`:271, `paletteMatch`:275, `by`:277, `swatch33`:286, `paintDialog`:289, `partKey`:303, `tally`:304, `refreshPaint`:309, `specCols33`:339, `specWidths36`:347, `specChoose33`:394, `pdf33Title`:411, `pdf33Settings`:412, `pdfLink33`:418, `style33`:425

### 14-preview.js
Предпросмотр моделей и проекций

`pdfVersion200`:6, `modelsOf200`:10, `viewKey35`:16, `preview35`:17, `pump36`:31, `active`:39, `embedded36`:54, `next`:56, `free`:62, `previewUrl37`:74, `previewSource37`:77, `display36`:82, `valid`:87, `paint`:89, `embedded`:115, `current`:120, `build`:121, `sharpSpec111`:148, `dockPosition134`:177, `select`:224, `model36`:238, `text130`:250, `dockDocuments134`:255, `dockAvailable134`:281, `dockPreference134`:289, `dockMode134`:298, `dockPlan134`:314, `paintDock134`:324, `sourceNote200`:338, `showDock36`:352, `load`:392, `updateDock36`:398, `refresh36`:410, `settings36`:416, `change36`:417, `previewOptions41`:422, `rowAt200`:428, `fixMenu200`:441, `linkedMenu200`:446, `specPlaces200`:469, `sign`:470, `specMenu200`:474, `title`:478, `showInSpec200`:484, `light`:502, `on`:504, `sheetMenu200`:514, `previewMenu41`:522, `choose`:527, `root`:528, `options`:545, `apply`:547, `mark`:558, `show`:559, `chooseView`:569, `cancel33`:596, `enter36`:612, `next`:643, `drawFill33`:650, `apply`:654, `shift`:668, `addGrip`:693

### 15-fonts-headers.js
Шрифты, шапки и сворачивание столбцов

`fontColumn38`:6, `fontScope38`:7, `appearance38`:11, `foldedColumn38`:20, `toggleColumn38`:21, `gridSide38`:31, `verticalHead200`:41, `orientHead200`:45, `directionActions200`:56, `apply`:58, `updateHeaders38`:68, `headerColumn38`:119, `columnMenu106`:129

### 16-dock.js
Боковая панель предпросмотра, открытие PDF

`sideChoice39`:3, `viewTitle39`:6, `currentKey39`:11, `loadViewNames39`:17, `fillViewList39`:23, `ownShare200`:37, `panelWidth39`:38, `wait200`:45, `dragBorder200`:46, `apply`:49, `leaveArea200`:110, `wheelRows200`:127, `go`:133, `openPdf39`:161, `horizontalRow41`:169, `depth`:174, `isChild`:175, `indicateRow40`:191, `cursorBody76`:202, `specCurrent200`:228, `arrowRows200`:241, `arrowAt200`:245, `panelSide42`:295, `resizeBoundary42`:298, `hidePreview42`:313, `centerRow200`:321, `followRow42`:328, `specPreview42`:339

### 17-export.js
Листы PDF, экспорт, водяной знак, фильтр по сборке

`pages42`:1, `update`:10, `specs42`:21, `sync`:25, `exported200`:34, `freshPdf200`:45, `onlySpecs200`:60, `mainSpecs42`:62, `scope42`:108, `keys`:111, `export42`:123, `run`:134, `go200`:146, `step130`:174, `filesWin200`:187, `showNew130`:192, `watermark43`:202, `folder43`:223, `external44`:224, `ownerMatch44`:228, `updateOwnerCaption59`:235, `tally`:265, `specPdf43`:278, `paths43`:290, `exportSettings43`:291

### 18-viewer.js
Полноэкранный просмотр

`viewerEntries`:2, `keyOf`:5, `fromRow`:7, `printPdfs74`:37, `printFiles112`:42, `printNow200`:46, `ready`:48, `formats`:56, `option`:57, `allowed`:61, `loadPapers`:62, `viewerNavigation`:91, `filteredEntries`:144, `inBranch`:146, `code`:159, `persist`:164, `size`:176, `finish`:191, `add`:198, `rebuild70`:202, `ownAssembly130`:240, `arrange`:252, `children`:255, `visit`:260, `select`:313, `browse45`:373, `close`:405

### 19-component-dialogs.js
Диалоги изменения компонента и форматов

`changeDialog46`:1, `props46`:34, `formatPanel46`:39, `options`:41, `all`:42, `formats46`:48, `islands46`:60, `newSpec130`:77, `canDraw200`:99, `drawName200`:100, `newDraw200`:101, `outside46`:122, `projectFolder200`:123, `folders200`:125, `takeIn46`:133

### 20-toolbars.js
Поиск и общие элементы панелей

`mountSearch65`:1, `active`:28, `syncSearch65`:45, `outDirOf65`:52, `outRows65`:53, `outFilters65`:59, `filterOutside65`:78, `mountToolbars59`:87, `house`:90, `syncToolbars55`:115

### 20-layout.js
mountBars72 — группы, кнопки, перенос старых настроек

`mountBars72`:1, `presets`:23, `rank`:39, `outside75`:43, `layers98`:54, `folder111`:65, `print112`:72, `stepBar130`:78, `related`:91, `normalize75`:92, `common200`:109, `topBar200`:116

### 20-position.js
Расчёт положения блоков и привязки

`schedule`:1, `blockLeft`:4, `tableEdges75`:7, `groups75`:20, `arrange75`:22, `snapLeft`:29, `lost200`:51, `position`:56, `split200now`:108, `headOnce200`:111, `top200now`:112, `topMore200`:116, `flag200`:133, `seen200`:134, `full200`:137, `fitCommon200`:138, `over`:150, `groups`:159, `over`:160, `place75`:172, `sizeOf`:174, `fit75`:230, `widthOf`:236

### 20-size.js
Размеры панелей и разделители

`resize75`:2, `box`:8, `glued`:11, `put`:21, `divider75`:58, `dropDivider75`:92, `natural75`:93, `height`:94

### 20-drag.js
Построение, перенос кнопок и сохранение раскладки

`rebuild`:1, `end`:50, `plan74`:55, `box`:62, `fits`:83, `preview74`:88, `freeze74`:100, `title`:171, `copy75`:209, `standard75`:212, `scopePreview46`:249

### 21-bar-layouts.js
Снимки расстановки кнопок: готовые и свои, раздел настроек «Кнопки»

`builtinBars75`:2, `at`:5, `table`:6, `after`:7, `sources`:12, `apply`:13, `rare`:14, `barsPanel75`:66, `bindDocOrder110`:72, `draw`:76, `move`:80, `bindBars75`:103, `topOn`:106, `draw`:114, `row`:116, `save`:130

### 22-materials.js
Окно выбора материала, подключённые библиотеки, раздел настроек «Материалы»

`libs78`:4, `libTitle78`:5, `materialChanges78`:9, `density78`:14, `pickMaterial78`:20, `choose`:38, `show`:46, `load`:56, `go`:73, `materialSearch78`:100, `known`:103, `mark`:104, `show`:109, `search`:117, `materialsPanel78`:168, `bindMaterials78`:173, `drawLibraries78`:191, `about`:198, `row`:199, `saveMaterials78`:205

### 22-material-drop.js
Приём материала, перетащенного из базы крепежа: подсветка и запись в группу ячеек `materialDrop113`

`dropTargets113`:4, `dropMark113`:14, `materialDrop113`:19

### 23-links.js
Красная и зелёная кнопки строк «Структуры», окна проблем и связей, восстановление связей чертежей

`drawings88`:3, `linkedTo88`:7, `lostDocs88`:8, `places88`:10, `linkCount88`:14, `fixed95`:17, `marks88`:23, `splitTitle88`:32, `backText97`:37, `showEdit103`:39, `skipBox113`:48, `bindSkip113`:49, `indexCheck200`:57, `problems88`:65, `field`:68, `again`:87, `draw`:101, `fixFrom200`:151, `look`:155, `grams200`:166, `oldMass200`:174, `drawFacts200`:175, `put`:179, `drawFactsHtml200`:205, `drawFactsPaint200`:214, `drawFactsRead200`:215, `drawFactFix200`:222, `linkGroups88`:236, `line`:238, `file`:239, `state`:240, `group`:241, `bindLinks88`:246, `links88`:264, `copyPaths90`:266, `relink88`:278, `reread200`:288, `repairLinks88`:295, `issues`:300, `papers`:303, `layer200`:336, `putLayer200`:340, `setLayer200`:345, `swapLayers200`:355, `syncLayers98`:357, `openLayers200`:365, `drawLayers200`:377, `mountLayers98`:381

### 24-card.js
Карточка объекта: окно со всеми сведениями о компоненте

`lazyLayers200`:4, `ask`:7, `card105`:18, `grams`:21, `line`:22, `previous`:25, `input`:26, `field`:30, `reading`:31, `section`:32, `act`:33, `through`:130, `placePinned2`:162, `unpinCard2`:180, `cardMode2`:187, `cardMount2`:205, `cardImpact2`:236, `refreshPinned2`:280

### 25-structure.js
Мини-режим и скобки «Структуры», колёсико на «Вхождении», правка имён ПКИ, меню «Копировать / Вставить»

`keepsOpen111`:2, `sections200`:6, `sectionCount200`:7, `word`:11, `shortCode200`:16, `rowSize111`:17, `brackets111`:19, `line`:28, `tick`:29, `overText111`:48, `selectDirect111`:57, `bought111`:69, `ownerOnly111`:70, `ownerSteps111`:75, `stepOwner111`:86, `canRename111`:106, `buyName111`:107, `editBuyName111`:113, `close`:119, `lost`:120, `textField111`:143, `copyField111`:147, `pasteText111`:154

### 26-folder.js
Состояние, навигация и загрузка папок

`inFolder111`:13, `files111Look`:14, `shownCols111`:20, `colWidth111`:21, `noticeFileKind200`:22, `fileKind111`:23, `fileIcon111`:24, `fileSize111`:29, `fileTime111`:30, `ctx111`:32, `ask111`:33, `starred111`:34, `upper111`:35, `fileUrl111`:36, `chosen111`:37, `folderMode111`:39, `startFolder111`:65, `refreshFolder111`:78, `goFolder111`:102, `above111`:114, `up111`:119, `home111`:128, `back111`:134, `folderNote111`:145, `doFolder111`:146

### 26-files-view.js
Дерево папок, список, сортировка и предпросмотр

`drawFolder111`:3, `projectPath111`:30, `drawTree111`:36, `row`:39, `walk`:40, `allFiles111`:46, `sorted111`:51, `chips111`:56, `fresh130`:61, `need130`:68, `drawFiles111`:74, `star`:78, `attrs`:79, `head`:87, `showPicture111`:109, `valid`:111, `paint`:113, `embedded`:122, `markFiles111`:130, `placeInfo111`:138, `drawInfo111`:148, `pager111`:171, `update`:189

### 26-files-actions.js
Открытие, избранное, буфер обмена, переименование и удаление

`openFile111`:1, `star111`:5, `chooseBase111`:6, `setBase111`:15, `homeItem111`:19, `homeMenu111`:28, `hint`:36, `baseList111`:41, `water111`:44, `skips111`:60, `skipMenu111`:61, `setSkips111`:66, `drawSkips111`:71, `skipFolders111`:77, `makeFolder111`:94, `renameFile111`:102, `clip111`:132, `paste111`:137, `plural130`:152, `moveTo130`:153, `undoMove130`:162, `deleteFiles111`:175

### 26-step.js
Импорт STEP и выбор папки

`stepToPart111`:2, `row`:7, `isStep111`:31

### 26-files-menu.js
Меню, мышь и клавиатура

`fileMenu111`:1, `view111`:11, `bindFolder111`:12, `sortBy`:15, `bindBand111`:93, `allowed`:105, `light`:106, `finish`:107, `esc130`:112, `move`:113, `up`:138, `at`:149, `update`:153, `move`:174, `up`:180, `bindInfoSplit111`:202, `bindColumns111`:216, `columnsMenu111`:246, `pick111`:253

### 26-files-look.js
Режим «Просмотр» папки проекта: крупный лист, список с отметками

`looking111`:8, `lookFilter111`:9, `lookItems111`:11, `lookCurrent111`:15, `lookBar111`:19, `setLook111`:31, `openFavorite111`:40, `drawLook111`:56, `meta`:64, `markLook111`:70, `pagesOf111`:82, `drawStage111`:101, `loadStage111`:120, `showPage111`:140, `turnLook111`:152, `folderTiles111`:158, `stepLook111`:168, `tickLook111`:176, `lookKey111`:185, `wideLook111`:194, `ticksLook111`:195, `bindLook111`:196

### 26-files-free.js
Вкладка «Проводник» без проекта: от домашней папки (параметр `free` в `/files111`)

`openFree111`:5, `leaveFree111`:26, `closeFree111`:35

### 26-files-peek.js
Предпросмотр TXT, Word, Excel, ZIP; упаковать и распаковать ZIP

`peekOf111`:5, `showPeek111`:14, `copyText111`:41, `peekText111`:49, `peekTable111`:57, `letter`:59, `bindPeekGrid121`:63, `close`:77, `applyWidth`:98, `pack111`:112, `unpack111`:120

### 26-files-jump.js
—

`fullPath111`:3, `relPath111`:4, `goPath111`:16, `toTop111`:26, `editPath111`:32, `done`:40, `rowOfFile111`:57, `toStructure111`:62, `revealFile111`:67

### 27-draw-columns.js
Кнопки столбцов над таблицей чертежей

`quickKeys111`:8, `drawQuick111`:9, `toggleQuick111`:17, `chooseQuick111`:30

### 28-print.js
Кнопка «Печать»: что печатается в каждом режиме

`prints112`:2, `printable111`:14, `print112`:22

### 29-tips.js
—

`tip129`:76

### 30-typo130.js
—

`typoLook130`:7, `typoDistance130`:9, `typoForm130`:25, `typoCase130`:30, `typoScan130`:32, `best`:45, `typoFix130`:76, `typoSkip130`:80, `typoFields130`:85

### 31-state130.js
—

`state130`:12, `shown`:15, `set`:18, `later`:29

### 32-checks130.js
—

`off130`:30, `decimalLook130`:35, `decimalRuns130`:37, `decimalWords130`:41, `n`:42, `decimalRules130`:46, `decimalRest130`:61, `decimal130`:70, `checksFields130`:71, `row`:72, `group`:73, `bindChecks130`:85, `show`:87, `readChecks130`:98

### 33-spec-editor.js
—

`selectedAssembly150`:8, `format150`:20, `assemblyDrawing150`:25, `plain150`:27, `wrap150`:29, `sectionNo150`:30, `parts150`:33, `match150`:34, `links150`:36, `kind150`:46, `fill150`:54, `keepOwn200`:81, `fillKeep200`:90, `draft150`:115, `persist150`:133, `mutate150`:137, `root150`:147, `remount150`:148, `showSpecEditor150`:149, `undoStep200`:168, `renumber200`:175, `fillSheet200`:181, `commands150`:182, `dropped200`:189, `needsRow200`:191, `addMissing150`:193, `mountEditor150`:197, `status150`:237, `at150`:247, `fit150`:248, `lines150`:263, `push`:266, `pending150`:286, `sectionToTree200`:309, `moveSection200`:329, `cellToTree200`:338, `treeValue200`:354, `sheetMapped200`:366, `to`:367, `follow`:370, `healRows200`:384, `heal`:386, `sheetBack200`:406, `putTree200`:425, `treeFollow200`:431, `undoSheet200`:445, `acceptPending150`:451, `settle150`:455, `line150`:471, `pendingTitle150`:511, `name`:512, `fitCell150`:521, `fitSheet150`:538, `run`:544, `sheets150`:548, `drawSheet150`:565, `drawSources150`:588, `onSheet150`:622, `inBranch150`:623, `dockSheet150`:624, `componentHl150`:654, `sheetButton150`:666, `host`:667, `closeDock150`:679, `mountDock150`:691, `clearTree150`:720, `treeMarks150`:724, `sheetText150`:744, `highlight150`:749, `paintHl150`:760, `hover150`:778, `insert150`:847, `clearDrop150`:946, `emptyPlace200`:951, `real`:954, `row`:958

### 34-spec-check.js
—

`ownList200`:4, `specCheck160`:5

### 35-spec-card.js
—

`filePlace200`:5, `cardFile200`:9, `cardForm200`:14, `cardSheets200`:19, `cardRows200`:26, `specCardBody170`:35, `kind`:36, `offer`:41, `specCard170`:58, `mine`:60, `bindCard170`:73, `bindStamp200`:85, `patch`:88, `check`:89

### 36-sb-drawing.js
—

`showDrawing180`:7, `load180`:34, `current`:37, `positions180`:53, `at`:55, `draw180`:61, `sheetHtml200`:72, `layout180`:77, `fitDrawing180`:84, `most`:85, `zoom180`:88, `paintLeaders180`:94, `leaderHl180`:129, `text200`:138, `ties200`:139, `litBy200`:157, `loadKeys200`:159, `keysFor200`:172, `componentOf200`:179, `goLeader200`:181, `showPart200`:204, `litLeaders200`:209, `count200`:213, `atLeader200`:224, `hideDockDrawing180`:267, `dockSb200`:268, `sbCurrent200`:298, `barOf200`:313

### 37-remarks.js
—

`structureRemarks181`:7, `scheduleCount181`:21, `drawingRemarks181`:24, `specList181`:52, `specCount181`:62, `remarksHere200`:63, `count181`:66, `placeRemarks200`:96, `foldRemarks200`:106, `closeRemarks200`:107, `showRemarks181`:142, `name`:146, `block`:147, `remarkRow`:152, `link`:155, `runSpec181`:201, `drawingRemark2`:221, `here`:225, `point`:241

### 38-tree-search.js
—

`treeHits182`:10, `drawChips182`:27, `outRow182`:37, `outShown182`:38, `outBase200`:55, `outMenu200`:62, `ask`:66, `again`:67, `toggleOut182`:87

### 39-keyboard180.js
—

—

### 40-view-state180.js
—

`viewState180`:3, `ids`:4, `rememberView180`:15, `applyView180`:22

### 41-halves190.js
—

`maximize190`:6, `swap190`:16

### 42-strip190.js
—

`newStrip200`:17, `stripRoot190`:21, `treeInside200`:30, `hasSheet200`:35, `stripOne200`:36, `stripPages190`:37, `sb`:40, `stripHeight190`:88, `stripPageHeight190`:90, `stripSeen200`:92, `stripAt190`:97, `stripMount190`:104, `to`:179, `resized`:194, `stripPaint190`:252, `stripPdf200`:266, `stripSheet200`:267, `freshId200`:271, `stripWait200`:272, `stripBack200`:289, `stripTitle200`:290, `stripBuild190`:291, `stripWiden200`:307, `stripGo190`:316, `stripCurrent190`:325, `stripLens200`:345, `stripFresh200`:351, `label`:358, `here`:362, `lateText200`:395, `lateButton200`:396, `lateAsk200`:403, `stripSettle190`:420, `specRow200`:434, `stripRowFirst200`:437, `stripMove200`:447, `go`:450, `stripTreeLater200`:461, `stripTree190`:466, `findRow`:472, `stripRow190`:490, `stripSpec200`:503, `stripZoom190`:511, `hideStrip190`:535, `stripWire200`:546, `stripModel200`:547, `stripView200`:558, `stripDark200`:586, `stripMarks200`:601, `lookChip200`:605, `dockStrip190`:658, `dockOwnStrip200`:665, `stripFollow200`:685, `stripSb190`:702, `stripSbLabel200`:705, `stripLeaders190`:714, `stripPlace190`:746, `stripPlaceAll190`:753, `stripMark190`:755, `stripNear190`:763, `stripLead190`:774

### 79-two-strips200.js
—

`stripOf200`:17, `baseView200`:18, `homeView200`:20, `twoStrips200`:21, `stripNo200`:23, `sbShown200`:24, `secondStrip200`:25, `keepLook200`:26, `sbMode200`:28, `sbChips200`:42, `sbFilter200`:48, `setStrip200`:68, `inStrip200`:81, `stripFind200`:86, `enterStrip200`:90, `stripEvent200`:91, `keep`:105, `both`:114, `sheetLeaves200`:126, `settleStrips200`:128, `aloneStrip200`:142, `stripKeep200`:155, `liveTake200`:170

### 80-sheet-state200.js
—

`signSvg200`:11, `stateCheck200`:13, `checkIssues200`:16, `unseen`:19, `stateScene200`:23, `rowPart200`:27, `docsSign200`:28, `rowFactsOf200`:29, `add`:31, `issue`:32, `tie`:82, `pdfPlace200`:92, `dir`:93, `pdfAgain200`:96, `rowDocs200`:101, `docFacts200`:106, `act`:107, `rowDocsRead200`:114, `checkRow200`:128, `posFacts200`:133, `near`:139, `rowLevel200`:157, `rowStates200`:162, `paintDots200`:172, `stateAges200`:191, `stateRepaint200`:208, `pinKey200`:213, `winHtml200`:214, `winOpen200`:228, `winPin200`:248, `winWarm200`:255, `winClose200`:256, `winPlace200`:264, `winMove200`:271, `winBind200`:276, `end`:292, `stateWins200`:297, `rowActs200`:317, `b`:319, `rowAct200`:323, `sheetParts200`:338, `orderRow200`:370, `stateHtml200`:376, `stateSb200`:385, `stateAsm200`:393, `stateRow200`:400, `show`:401, `stateAct200`:409

### 81-picture-marks200.js
—

`marksOn200`:6, `marksSwitch200`:7, `marksShow200`:15, `actsPlace200`:28, `sheetGrid200`:38, `marksMiss200`:43, `picRows200`:52, `picPlace200`:62, `picClick200`:66, `picHover200`:76, `actsChosen200`:93, `picShown200`:98, `picGo200`:100, `open`:107, `sayFit200`:114, `sayWord200`:129, `sayAll200`:130

### 82-change-sheet200.js
—

`regKey200`:7, `regCell200`:8, `regKeys200`:10, `regAt200`:11, `regFields200`:16, `regCommit200`:23, `regType200`:28, `regUnder200`:37, `regLive200`:44, `regPrint200`:52, `regLines200`:62, `regPut200`:67, `regAdd200`:72, `regRemove200`:79, `regActs200`:85, `regHere200`:90

### 83-notices200.js
—

`noticeCell200`:4, `noticeText200`:5, `noticeField200`:7, `noticePrint200`:12, `openNotice200`:20, `where`:25, `file`:26, `draw`:27, `alive`:52, `run`:53, `open`:59, `ask`:60, `noticeOfField200`:81

### 83-notice-look200.js
—

`noticeGallery200`:5, `show`:23, `noticeOwn200`:51, `noticeHalf200`:52, `noticeShown200`:57, `repeatNotice200`:59, `noticeFile200`:64, `noticeLook200`:71, `docText200`:88, `dragPan200`:94, `docZoom200`:124, `zoom`:126

### 84-dot-key200.js
—

`dotHtml200`:8, `dotKey200`:9, `sideTurn200`:31, `docKey200`:45, `docRest200`:46, `docNow200`:47, `docGo200`:51, `dropDocAim200`:65, `docSb200`:85, `same`:92

### 85-pair200.js
—

`isSb200`:6, `pairOwner200`:7, `pairState200`:11, `pairSay200`:38, `pairAct200`:42, `fileShown200`:52, `filePair200`:60, `fileHtml200`:73, `fileLine200`:78, `specLine200`:94

### 86-notice-journal200.js
—

`journalLive200`:6, `journal200`:8, `journalItems200`:9, `journalLoad200`:10, `journalOwner200`:23, `journalState200`:24, `journalWord200`:28, `journalNumber200`:30, `journalOf200`:31, `journalItem200`:32, `button`:34, `journalPaint200`:43, `journalAct200`:63, `journalSheets200`:70, `live`:74, `show`:86

### 87-motion200.js
—

`fadeStop200`:5, `fadeArm200`:7, `picture`:12, `live`:19, `out`:20, `sayFresh200`:37, `text`:38

### 88-notice-groups200.js
—

`izvDocs200`:6, `izvTake200`:7, `izvOf200`:12, `add`:17, `izmDone200`:25, `izmState200`:31, `izmText200`:35, `izmCell200`:36, `izvPaintCells200`:42, `noticeFilter200`:48, `izvRowsOn200`:49, `izvRepaint200`:50, `izvNeed200`:56, `live`:62, `noticeRows200`:76, `izvCreate200`:109, `izvShell200`:124, `izvTabs200`:129, `tab`:133, `izvTabHas200`:138, `izvIssued200`:140, `izvLive200`:146, `izvOpen200`:147, `izvPaint200`:161, `doc`:165, `item`:166, `izvFind200`:179, `izvSay200`:180, `izvSave200`:186, `izvCopy200`:196, `izvMove200`:197, `group`:199, `izvBind200`:207, `marks`:259

### 88-notice-layout200.js
—

`noticeMm200`:2, `noticeLayout200`:4, `heavy`:5, `letter`:6, `noticeInkRun200`:68, `noticeInkHtml200`:81, `part`:86

### 88-notice-rich200.js
—

`noticeStyle200`:9, `noticeRich200`:11, `make`:13, `btn`:16, `lineIcon`:17, `pick`:28, `place`:40, `rowAt`:41, `count`:42, `value`:43, `rows`:44, `span`:45, `tidy`:46, `offsets`:48, `pos`:52, `point`:61, `select`:68, `current`:79, `update`:88, `marks`:101, `set`:104, `fits`:113, `render`:120, `mm`:123, `capture`:148, `remember`:149, `repaint`:150, `put`:151, `applyStyle`:152, `unmark`:163, `setList`:170, `apply`:177, `inList`:220, `fillPara`:221, `field`:223, `openPop`:228, `fracFind`:243, `fillFrac`:254, `field`:259, `putFrac`:262, `offFrac`:268, `closePop`:270, `hold`:289, `setMm`:290, `scale`:308, `drag`:309, `move`:316, `snap`:320, `stop`:334, `setZoom`:344, `fit`:351, `zoom`:352, `replace`:377, `enter`:392

### 88-notice-editor200.js
—

`issueNotice200`:2, `publish`:20, `noticeDraftView200`:34, `noticeLinks200`:48, `norm`:53, `paint`:62, `close`:65, `choose`:66, `highlight`:79, `suggest`:85, `noticeInline200`:149, `label`:153, `edit`:166, `inlineNoticeMount200`:194, `izvEdit200`:211, `cellAt`:251, `alive`:277, `value`:280, `paint`:283, `total`:288, `collect`:297, `keep`:300, `save`:303, `izvProof200`:318, `button`:328, `show`:329, `noticeFields200`:355, `wide`:356, `rows`:357, `fit`:362

### 89-record200.js
—

`plainText200`:11, `oneLine200`:12, `carries200`:15, `recordIndex200`:22, `places200`:31, `put`:35, `clashes200`:74, `recordWhere200`:75, `clashTip200`:76, `recordJudge200`:77, `dotsPaint200`:87, `recordPaint200`:95, `recordAsk200`:102, `recordTake200`:120, `recordStale200`:129, `recordQuick200`:137, `recordCatchUp200`:143, `recordNews200`:161, `recordEdits200`:170, `recordPlaces200`:172, `recordSay200`:177, `recordHtml200`:181, `state`:187, `recordBox200`:194, `recordCheck200`:204, `stampWith200`:225, `stops200`:233, `recordWrite200`:238, `recordGo200`:260, `applyModels200`:274, `pack`:278, `to`:280, `paperStop200`:288, `stampCore200`:298, `stampOwn200`:309, `stampLone200`:323, `stampOwnHtml200`:328, `stampModels200`:332, `unfinished200`:345

### 90-graph200.js
—

`graphHtml200`:5, `on`:6, `line`:8, `part`:13, `graphInto200`:19, `draw`:22, `editId200`:31, `tableEdits200`:35, `editsText200`:40, `writeText200`:41, `writeFiles200`:44, `webHue200`:73, `webKey200`:80, `webWaitOf200`:81, `webTake200`:87, `webDone200`:88, `to`:89, `webStamps200`:101, `webJobs200`:108, `webText200`:127, `whyOf200`:134, `remarks200`:143, `graphAct200`:148, `pdfMenu200`:155, `scope`:157, `item`:158, `pdfAsk200`:163, `kindOf`:167, `lines`:169, `bondOf200`:181, `add`:184, `names`:185, `typeName200`:214, `graphType200`:215, `printLine200`:217, `graphBadge200`:222, `tickHtml200`:228, `graphLegend200`:233, `graphAt200`:246, `placeGraph200`:247, `say`:253, `foldGraph200`:257, `closeGraph200`:258, `showGraph200`:295, `webName200`:302, `webAt200`:303, `trail200`:306, `arrow`:310, `trailGo200`:314, `step`:315, `graphBack200`:324, `way200`:338, `lostGraph200`:351, `openGraph200`:363, `graphPick200`:375, `webWinLoad200`:376, `webWinSync200`:398, `webMount200`:417, `was`:437, `edited`:451, `stampsOf`:452, `touchedKeys`:455, `act`:456, `next`:462, `tying`:472, `tagsOf`:474, `huesOf`:486, `hueNode`:487, `wire`:489, `rowOf`:500, `codeOf`:505, `codeHtml`:511, `codeNode`:512, `fieldHtml`:513, `inSpecNow`:519, `propsHtml`:521, `flat`:522, `moreHtml`:527, `signs`:538, `whys`:540, `paperHtml`:560, `ghostHtml`:562, `meHtml`:568, `nodeHtml`:578, `el`:597, `seen`:598, `place`:603, `late`:610, `recount`:624, `paint`:625, `commit`:712, `refill`:717, `typeCode`:720, `again`:743, `away`:744, `quick`:747, `canTie`:758, `tie`:759, `unput`:760, `take`:762, `fix`:763, `put`:765, `model`:767, `mend`:790, `from`:793, `run`:802, `read`:813, `pdf`:821, `go`:822, `write`:827, `see`:884, `attach`:892, `seeNode`:893, `has`:897, `redOf`:916, `to`:922, `paperSign`:971, `holdGraph200`:1003, `webPanel200`:1004, `webCenter200`:1050, `filesText200`:1066

### 91-spec-graph200.js
—

`specObject200`:4, `showSpecGraph200`:5, `specWinLoad200`:6, `specMount200`:20, `line`:24, `file`:25, `where`:27, `part`:32, `tie`:38, `tieOf`:53, `rowHtml`:61, `lostIn`:66, `field`:73, `sum`:75, `grip`:87, `patch`:100, `paint`:101, `again`:111, `run`:112, `link`:121, `pdf`:123, `go`:125, `see`:137

### 92-graph-pick200.js
—

`graphVolume200`:6, `graphAim200`:13, `graphDetail200`:21, `graphSee200`:24, `stripShows200`:52

### 93-datasheet200.js
—

`sheetable200`:2, `pdfTarget200`:4, `pdfOnly200`:9, `pdfLight200`:11, `dropDatasheet200`:12, `datasheet200`:19, `pickDatasheet200`:32

### 94-source200.js
—

`torn200`:6, `tornBad200`:19, `tornIssues200`:21, `tieAsk200`:33, `tieWrite200`:45, `tornAll200`:62, `tornCount200`:85, `tieAll200`:86, `line`:90, `partLine`:91, `block`:92, `on`:99, `tieDraws200`:105

### 94-model-docs200.js
—

`modelMiss200`:5, `modelGone200`:10, `modelSay200`:11, `modelTake200`:17, `modelAsk200`:24, `modelRows200`:37, `modelJobs200`:50, `modelFile200`:55, `modelBindAsk200`:60, `count`:91, `filter`:116, `modelBind200`:148

### 95-watch200.js
—

`watchSay200`:30, `watchBusySay200`:31, `watchHit200`:32, `watchRow200`:34, `watchPaper200`:35, `watchGraphOf200`:36, `watchObject200`:37, `watchPlace200`:43, `watchUndo200`:60, `watchStop200`:61, `no`:64, `watchCard200`:115, `watchOpen200`:116, `watchTurn200`:140, `watchEdits200`:154, `watchBase200`:155, `watchNew200`:157, `watchTyped200`:164, `watchWrites200`:211, `watchPaint200`:227, `watchNodes200`:242

### 96-menus200.js
—

`menuItem200`:36, `menuHidden200`:37, `menuGroupOrder200`:39, `menuOwn200`:63, `menuAdded200`:64, `menuMine200`:65, `menuLine200`:67, `menuShown200`:69, `menuOrder200`:71, `menuKind200`:81, `menuTidy200`:82, `menuGear200`:102, `menusPanel200`:111, `menuBlocks200`:118, `drawMenus200`:122, `move`:125, `drop`:126, `moveMenu200`:137, `moveGroup200`:147, `bindMenus200`:152, `clear`:158, `see`:159, `find`:213, `saveMenus200`:218

### 43-view190.js
—

`viewMount190`:7, `lookShown200`:77, `lookKey200`:78, `lookRange200`:79, `lookWalk200`:85, `lookTick200`:96, `lookTicked200`:103, `lookTicks200`:104, `lookListed200`:114, `lookScope200`:118, `stem`:120, `lookExport200`:135, `lookDone200`:142, `same`:149, `showLookPdf200`:154, `viewRoots190`:161, `branchHasDrawings190`:168, `code190`:173, `viewList190`:175, `seek190`:190, `viewFilter190`:191, `viewMark190`:206, `view190Toggle`:217, `warmViewer200`:251, `lookSpace200`:263

### 44-rules190.js
—

`rulesOf190`:15, `ruleOff190`:22, `setRule190`:27, `sbOff190`:36, `ruleBox190`:43, `row`:47, `part`:48, `bindRules190`:55

### 45-pins190.js
—

`pinCols190`:6, `togglePin190`:15, `placePins190`:20, `sidePins200`:24, `watchPins190`:55

### 46-equal190.js
—

`halfViews190`:14, `pairFits190`:29, `pairOther190`:30, `halfDock190`:31, `head`:49, `which`:80, `closeRootMenu200`:112, `openRootMenu200`:118, `row`:121, `activeHalf190`:161, `layoutHalves190`:175, `rootTree200`:197, `walk`:207, `syncHalves190`:220, `go`:224, `fill`:230, `assemblyOf190`:250, `halfView200`:260, `shownViews200`:265, `moveViews200`:273, `mirrorShare200`:291, `chooseView190`:300, `pickView200`:357, `stepView190`:359, `showAssembly190`:367, `needTree190`:379, `pairRow190`:388, `pairShow190`:397, `pairFollow190`:404, `pairDock190`:411, `highlightRow190`:429

### 47-panels200.js
—

`hosted200`:5, `viewWinView200`:7, `winDock200`:9, `hostOf200`:16, `drawShown200`:23, `hostPanels200`:26, `lightDraw200`:53, `lightFolder200`:58, `focus200`:64, `top`:72, `loadPanels200`:84, `wholePanel200`:106, `toggleFiles200`:113, `decimal200`:121, `toggleDecimal200`:127, `followDraw200`:154, `paperSheet200`:173, `half`:176, `markDraw200`:190, `viewOff200`:213, `pagesShown200`:220, `openPage200`:221, `openViews200`:231, `showDoc200`:266, `stem`:271, `show`:272

### 48-spec-notes200.js
—

`treeArea200`:8, `drawArea200`:21, `narrows200`:24, `home200`:26, `setTree200`:38, `setDraw200`:46, `aimTree200`:53, `admit200`:61, `aimDraw200`:63, `chooseArea200`:70, `chooseRoot200`:71, `headerRoot200`:83, `lampBadge200`:96, `headParts200`:104, `headAlone200`:105, `isolateHead200`:108, `switchOnly200`:134, `rootList200`:151, `syncPaths200`:156, `specNote200`:195, `noteEdit200`:196, `loadNotes200`:197, `live`:205, `paintNotes200`:232

### 49-find200.js
—

`findText200`:8, `findChips200`:9, `chipsWork200`:12, `remarkText200`:14, `ownText200`:18, `findIn200`:20, `where200`:26, `rowHit200`:30, `stripHit200`:32, `drawModels200`:37, `drawChip200`:42, `drawWhere200`:55, `half`:70, `dropAim200`:108, `aimView200`:112, `showChips200`:145, `drawChipPop200`:156, `setFind200`:164, `solidSearch200`:173, `applyFind200`:177, `pickChip200`:189, `clearFind200`:210, `stripAgain200`:219, `findDock200`:228, `foundEls200`:229, `paintFind200`:258, `nextFind200`:267, `syncFinds200`:297, `sbHalf200`:329, `docHalf200`:330, `spButton200`:331, `drawChipSet200`:367, `openChips200`:375, `saveChips200`:383, `move`:395, `dropChip200`:403, `say`:410, `drawModel200`:432, `drawNote200`:436, `noteRow200`:440, `paintDrawNotes200`:452

### 50-block200.js
—

`blockOn200`:9, `bracketOn200`:10, `treeBlock200`:11, `inside`:25, `drawBlock200`:28, `depth`:31, `fitBlock200`:43, `frameBlock200`:50, `paintBlocks200`:72, `go`:75

### 51-two200.js
—

`panel200`:15, `twoPanel200`:16, `twoOn200`:17, `sides200`:18, `toolSide200`:19, `openAll200`:21, `takeState200`:25, `putState200`:28, `setSide200`:33, `inSide200`:38, `adopt200`:46, `twoState200`:64, `render`:69, `renderOwn200`:79, `repaint200`:85, `laterSide200`:95, `go`:99, `sync`:107, `size`:112, `standIn200`:119, `treeTools200`:120, `followSide200`:133, `line`:138, `chooseHalf200`:150, `alone200`:156, `enter200`:165, `twin`:187, `look2`:194, `keep`:205

### 52-sheet200.js
—

`natural200`:12, `svgText200`:14, `svgForm200`:23, `line`:24, `formPage200`:28, `stampCell200`:39, `stampOn200`:44, `stampKeys200`:45, `stampPrint200`:46, `stampValue200`:47, `flat200`:48, `stampDiff200`:50, `stampInk200`:58, `stampField200`:66, `stampName200`:75, `wrapName200`:81, `frame150`:89, `place`:91, `field`:92, `cell200`:99, `rowsKey200`:100, `bare200`:101, `spwRows200`:103, `asPrinted200`:127, `shape200`:129, `sameStamp200`:130, `printGaps200`:133, `draftPlace200`:157, `keptGaps200`:168, `printedLines200`:185, `gaps200`:200, `placeRow200`:210, `base200`:221, `rebase200`:223, `print200`:255, `noteSheet200`:302, `takePrint200`:317, `sheetText200`:325, `drop`:328, `stampDrafts200`:333, `reviewCount200`:345, `askStamps200`:351, `title`:353, `writeStamps200`:366, `writeStamp200`:385, `staleSpec200`:395, `firstDrawing200`:402, `first200`:408, `loadFirst200`:409, `paintFirst200`:426, `askFirst200`:434, `write`:436, `documents200`:445, `drawKey200`:455, `documentHl200`:456

### 53-templates200.js
—

`dir200`:5, `templatesPanel200`:6, `row`:7, `templateFields200`:12, `checkTemplates200`:13, `bindTemplates200`:27, `near`:28, `saveTemplates200`:43, `formDialog200`:47, `askForm200`:60, `applyForm200`:64, `noForm200`:77

### 54-spec-issues200.js
—

`loadOrigin200`:5, `originRows200`:16, `eq`:18, `originIssues200`:27, `loadIssues200`:39, `issueRows200`:56, `ownIssues200`:58, `listIssues200`:61, `paintIssues200`:73, `goIssue200`:94, `askAttach200`:104, `unsaved200`:116, `closeDoc200`:121, `attachDrawings200`:131

### 55-number200.js
—

`handRow200`:4, `auxRow200`:9, `numberJobs200`:14, `place`:17, `gap`:50, `waits200`:62, `settleWritten200`:66, `numberPlan200`:76, `askNumber200`:84, `numberText200`:90, `list`:91, `names`:92, `applyNumber200`:107, `numberDone200`:123, `list`:124

### 56-sheet-pdf200.js
—

`sheetGeometry200`:3, `sheetPdf200`:41, `changes200`:56, `factText200`:85, `facts200`:86, `assemblyFacts200`:90, `rowFacts200`:95, `section`:96, `paintChanges200`:105, `mark`:109

### 57-sheet-menu200.js
—

`sectionTitle200`:4, `linePlace200`:6, `setGap200`:23, `addRow200`:31, `shiftRow200`:37, `sectionMenu200`:48, `noSections200`:56, `newSection200`:57, `backMenu200`:61, `removeRow200`:64, `lineMenu200`:69, `has`:80, `refreshSheet200`:110

### 58-place200.js
—

`openPlace200`:11, `stepPlace200`:18, `shown`:31, `pairShowPlace200`:45, `sameText200`:57, `placePart200`:59, `placeRows200`:69, `showOnSheet200`:82, `placeDock200`:93, `leaveSpot200`:94, `showOnDrawing200`:100, `placeDrawn200`:134, `paintPlace200`:135, `closePlace200`:149, `goRemark200`:173, `loud`:176

### 59-link200.js
—

`apart200`:8, `ownKey200`:9, `ownRow200`:13, `heldRow200`:19, `turn200`:27, `takeOwn200`:33, `chooseOwn200`:35, `ownWheel200`:46, `lightOwn200`:54, `leadOnce200`:65, `paintLink200`:72, `setLink200`:80

### 60-norm200.js
—

`norm200`:10, `normSheet200`:12, `normSpec200`:28, `normZones200`:29, `add`:31, `normBand200`:44, `inside`:47, `cuts`:48, `kind`:51, `normPage200`:68, `normAll200`:79, `normSettings200`:85, `normMount200`:98

### 61-off200.js
—

`offList200`:5, `title`:8, `add`:9, `showOff200`:30, `part`:32, `offButton200`:45

### 62-help200.js
—

`showHelp200`:211

### 63-zones200.js
—

`zonesOn200`:12, `zoneRead200`:14, `zoneTake200`:15, `zonesLoad200`:36, `same`:41, `zoneSure200`:52, `zoneReadAll200`:70, `specs`:72, `zoneRow200`:85, `stem`:89, `zoneCodes200`:94, `zoneAll200`:99, `zoneIssues200`:131, `zoneRects200`:133, `count`:140, `zoneText200`:144, `zonePage200`:148, `specPaint200`:167, `zonesPaint200`:180, `zonePending200`:189, `zoneWrong200`:190, `zoneBar200`:199, `specsUnread200`:219, `specSay200`:224, `say`:226, `zoneJump200`:233, `zoneClose200`:241, `zoneSet200`:242, `zonePlace200`:251, `zoneEdit200`:257, `typed`:288, `done`:289, `zoneWhy200`:308, `zoneClick200`:321, `zoneSave200`:334, `zoneNow200`:352, `zoneWrite200`:365, `zoneExport200`:448, `zonePdf200`:458, `zoneUndo200`:466, `historyBack200`:476, `zoneSwitch200`:493, `zoneMount200`:500, `open`:531, `zoneCurrent200`:548

### 64-spec-zones200.js
—

`specPage200`:7, `specEntry200`:13, `specLoad200`:23, `specPairs200`:39, `specSlot200`:49, `specIssues200`:59, `specIssuesOf200`:60, `add`:63, `specOld200`:86, `face`:88, `specZones200`:91, `specOpen200`:95, `specFix200`:115, `specGo200`:116

### 65-drawing-window200.js
—

`isDrawing200`:5, `drawingKey200`:6, `drawingOf200`:11, `drawingRenamed200`:14, `drawingPdf200`:18, `archivePdf200`:23, `drawingWindow200`:24, `drawingList200`:63, `drawingAct200`:64, `drawingLoad200`:75, `drawingWide200`:95, `drawingSay200`:96, `drawingBar200`:97, `drawingPicture200`:104, `drawingFine200`:114, `drawingSize200`:121, `drawingFit200`:128, `drawingZoom200`:129, `drawingRelease200`:148

### 66-hover200.js
—

`hoverDrawings200`:5, `hoverPlaces200`:9, `hoverUids200`:14, `hoverPaint200`:26, `hoverScroll200`:49, `hoverNow200`:64, `lit`:73

### 67-skips200.js
—

`skipOn200`:4, `drawSign200`:5, `roughSign200`:7, `roughTip200`:8, `typoSign200`:9, `posSign200`:10, `codeSign200`:11, `specSign200`:12, `skipsHere200`:14, `skipSet200`:17, `skipsPaint200`:27, `skipShort200`:33, `skipItems200`:35

### 68-places200.js
—

`specReady200`:5, `fitSheet200`:7, `specHit200`:8, `placeStem200`:12, `pictureSheet200`:14, `pictureLeads200`:34, `docPlace200`:43, `placeAt200`:50, `act`:68, `printedAt200`:87, `specMiss200`:96, `wait`:104, `rowUids200`:127, `pickRow200`:128, `pickStrip200`:134, `pickPicture200`:142, `placeShow200`:147

### 71-spec-documents200.js
—

`specDocRef200`:3, `sheetDocRef200`:6, `specDocStatus200`:10, `specDocOne200`:26, `closeSpecDoc200`:32, `backSpecDoc200`:39, `specDocHost200`:44, `specDocHover200`:51, `specDocPreview200`:55, `resize`:77, `current`:91, `paint`:102, `step`:114, `specDocActions200`:125, `active`:133, `open`:135, `reveal`:136, `show`:137, `choose`:138, `item`:153, `specDocPick200`:171, `paint`:178, `specDocEditMenu200`:189, `stillHere`:191, `send`:192, `failed`:193, `confirm`:194, `chooseFile`:215, `existing`:224, `redraw`:229, `again`:236, `convert`:242, `blocked`:254

### 72-tools200.js
—

`press200`:12, `toolKind200`:42, `toolPrefs200`:43, `keepTools200`:53, `splitBars200`:58, `topBars200`:62, `cellOf`:73, `viewOf`:74, `marks`:97, `target`:104, `runTool200`:127, `toolAt200`:134, `toolName200`:142, `moreTools200`:143, `offTool200`:148, `toolMenu200`:149, `syncTools200`:164, `go`:167, `drawHalfTools200`:170, `pressHalfTool200`:188, `drawTools200`:193, `fitTools200`:221

### 73-spaces200.js
—

`spacesOn200`:18, `spaceView200`:19, `spacePair200`:21, `samePair200`:22, `spaces200`:23, `activeSpace200`:32, `spaceMoved200`:33, `copy200`:34, `equal200`:35, `takeSpace200`:37, `leaveSpace200`:47, `factoryKept200`:53, `putSpace200`:61, `putPair200`:104, `goSpace200`:112, `syncSpaces200`:145, `fitSpaces200`:160, `freeName200`:168, `nameSpace200`:169, `newSpace200`:177, `moveSpace200`:188, `spaceMenu200`:194, `allSpaces200`:220, `switchSpaces200`:225, `of`:238, `clear`:246

### 74-paper200.js
—

`fileTips200`:8, `name`:9, `fileSwitch200`:19, `swapSheets200`:33, `leafPaper200`:56, `now`:57, `put`:60

### 75-links200.js
—

`links200`:8, `linksAgain200`:14, `linksLive200`:18, `linksSpec200`:19, `linksAges200`:30, `linksChoose200`:43, `linksIssue200`:52, `linksList200`:53, `add`:55, `linksPaint200`:85, `card`:87, `linksForm200`:98, `linksOffers200`:104, `linksFiles200`:109, `linksNote200`:116, `linksAct200`:123, `linksAttach200`:140, `after`:143

### 76-spec-live200.js
—

`livePage200`:11, `liveWant200`:12, `liveOn200`:16, `liveSheets200`:18, `specLive200`:20, `liveLabel200`:34, `liveMount200`:38, `specHint200`:55, `livePlace200`:67, `liveCommit200`:80, `liveClose200`:84, `liveCount200`:95, `liveRebuild200`:100, `liveSwitch200`:108, `liveHold200`:110, `liveBack200`:112, `sheetSee200`:119, `sheetPick200`:127, `liveCell200`:128, `liveFind200`:129, `liveFocus200`:136, `liveDrawn200`:143, `liveOther200`:148, `liveOpen200`:154, `liveFromPdf200`:162, `liveAim200`:169, `livePass200`:191, `liveRow200`:199, `liveKeys200`:200, `liveBind200`:225, `livePop200`:260, `liveIssue200`:274, `liveEntry200`:285, `liveEdits200`:288, `liveMissing200`:296, `liveActs200`:297, `b`:299, `liveAct200`:307, `partEdits200`:325, `packPart200`:332, `partText200`:333, `writeParts200`:339, `before`:344, `to`:354, `liveWrite200`:359, `sheetWrite200`:365, `title`:386, `sheetOwn200`:400, `liveRun200`:410, `wrote`:413, `done`:414, `next`:429, `livePdf200`:434, `livePdfAgain200`:450, `go`:451

### 77-mouse200.js
—

`mouseList200`:11, `mouseAct200`:12, `mouseOn200`:18, `mouseKey200`:19, `mouseMode200`:20, `mouseCard200`:21, `lensCursor200`:30, `fillMouse200`:31, `readMouse200`:38, `firstOf200`:49, `stripDoc200`:51, `stripLeaves200`:59, `stripSheets200`:63, `mouseNotch200`:72, `pageUnder200`:83, `freePlace200`:88, `paperRect200`:102, `edge200`:112, `past`:114, `rowSheet200`:120, `stripNext200`:132, `freeClick200`:143, `mouseMount200`:151, `mouseCursor200`:184, `hintLines200`:194, `modelZoom200`:202

### 78-release200.js
—

`stemOf200`:3, `drawOwners200`:6, `pdfSource200`:11, `releaseGo200`:18, `releaseRemarks200`:33, `remarkWord200`:54, `releaseAsk200`:56, `releasePdfs200`:75

### 97-view-window200.js
—

`viewAt200`:12, `viewBody200`:13, `placeViewWin200`:14, `say`:31, `showWinStrip200`:35, `liftStrip200`:41, `of`:43, `backStrip200`:51, `closeViewWin200`:56, `openViewWin200`:66, `fold`:92, `winBar200`:124, `winSheet200`:125, `winAssembly200`:126, `winDocs200`:127, `winDoc200`:134, `winTurn200`:148

### 98-small200.js
—

`lookTake200`:23, `pick`:25, `follow200`:39, `later`:43, `openSmall200`:59, `take`:86, `draw`:87, `keep`:92, `show`:93

### 99-half-export200.js
—

`at`:18, `outCount200`:38, `outSay200`:39, `outRows200`:45, `outName200`:46, `outFile200`:47, `outWhat200`:49, `pdfs`:51, `own`:81, `outRun200`:87, `outPdfMenu200`:99, `outMore200`:103

### 99-draw-graph200.js
—

`drawObject200`:5, `paperOf200`:7, `isPaper200`:11, `paperHas200`:12, `drawRead200`:14, `drawWinLoad200`:19, `drawGraphs200`:33, `drawMount200`:35, `row`:40, `print`:42, `line`:47, `part`:48, `field`:54, `meHtml`:61, `levels`:67, `node`:78, `worst`:79, `modelHtml`:80, `specHtml`:86, `othersHtml`:91, `ghost`:97, `bar`:113, `draw`:121, `again`:133, `run`:134, `goOf`:141, `see`:142

### 99-view-row200.js
—

`rowOn200`:6, `rowSet200`:8, `rowTick200`:14, `rowOf200`:17, `stripTop200`:18, `rowWrap200`:20, `rowHere200`:39, `at`:44, `far`:49, `rowShow200`:53, `rowNear200`:59, `rowSize200`:61, `rowPicture200`:70, `rowJust200`:78, `rowClick200`:80, `rowKey200`:93, `zoomAim200`:105, `rowAim200`:120, `rowScale200`:132, `rowZoom200`:137, `rowSync200`:147

### 99-field200.js
—

`sheetMm200`:10, `fieldPages200`:15, `fieldShelves200`:27, `fieldGroups200`:35, `fieldGroupSize200`:48, `fieldPlace200`:54, `place`:57, `fieldBuild200`:68, `fieldCode200`:92, `fieldName200`:93, `fieldTitle200`:94, `fieldPicture200`:96, `fieldSeen200`:116, `fieldDims200`:123, `live`:160, `fieldSharp200`:180, `fieldDraw200`:190, `fieldLeast200`:203, `fieldFit200`:204, `fieldZoom200`:211, `fieldMark200`:219, `fieldPick200`:227, `fieldOpen200`:237, `place`:248, `fieldClose200`:267, `fieldSay200`:280, `fieldMouse200`:285, `tile`:286

### 99-home-tips200.js
—

`homeTips200`:3, `homeTip200`:4

### 99-notify200.js
—

`writeAsked200`:4, `writeTold200`:12

### 99-reread200.js
—

`rowsMatch200`:5, `place`:7, `readAgain200`:26, `move`:32, `editsList200`:52, `editsPlain200`:53, `to`:78

### 99-type-icons200.js
—

`typeIcon200`:2, `cube`:4, `solid`:9

### 99-feed200.js
—

`feedPlace200`:33, `feedTime200`:39, `feedTurn200`:40, `feedPaint200`:44

### 99-digits200.js
—

`digitRows200`:9, `digitGraph200`:17, `cardOf200`:23, `cardFill200`:29, `fillNodes200`:35, `again`:45, `digitPaint200`:48, `done`:50, `digitLegend200`:71, `freshRow200`:83

### 99-eye200.js
—

`eyeOff200`:8, `eyeLone200`:10, `eyeBranch200`:12, `eyeHolds200`:17, `eyePass200`:22, `eyeFold200`:27, `eyeInside200`:38, `eyeBadge200`:50, `eyeParts200`:63, `eyeTurn200`:67, `eyeOuter200`:81, `eyeMenu200`:82

### 99-renew200.js
—

`renewTip200`:5, `renewHtml200`:6, `renewLate200`:11, `renewPaint200`:17, `renewDraw200`:25, `go`:29, `renewRun200`:33, `renewSeen200`:52, `renewSheets200`:62, `sheetNews200`:82, `take`:87

### 99-dark200.js
—

`darkOn200`:6, `darkSide200`:7, `darkColors200`:8, `darkFilter200`:9, `at`:15, `darkPaint200`:24, `darkContrast200`:30, `lum`:31, `darkCard200`:35, `row`:36, `darkRowColors200`:45, `darkSample200`:46, `darkRead200`:59

### 99-dims200.js
—

`dimCheckOn200`:8, `dimsOn200`:9, `dimKey200`:10, `looseDims200`:11, `dimRow200`:17, `dimRowTip200`:24, `dimsKnown200`:28, `dimsShow200`:43, `dimsGot200`:49, `dimsForget200`:58, `dimsFile200`:71, `dimFree200`:82, `dimText200`:83, `dimHalf200`:84, `dimOut200`:86, `dimEdge200`:87, `mid`:88, `dimFits200`:93, `dimsPage200`:94, `dimOverlay200`:99, `dimsPaint200`:112, `dimsNote200`:118, `dimsRest200`:139, `here`:147, `ask`:148, `dimsSkips200`:168, `dimsRenewed200`:169, `dimsSwitch200`:183, `dimsChoose200`:193, `dimsInKompas200`:198, `dimsNext200`:207, `own`:242

### 99-stale200.js
—

`drawTyped200`:6, `staleAsk200`:9, `line`:25, `ticks200`:36, `count`:38, `staleRun200`:46, `name`:47

### 99-quick-look200.js
—

`paletteNow200`:18, `toneNow200`:19, `rowNow200`:21, `styleNow200`:23, `styleCard200`:32, `mix`:34, `quickLook200`:40, `changed`:44, `group`:58, `line`:59, `seg`:60, `pick`:61, `slide`:62, `check`:63, `checks`:64, `color`:65, `samples`:66, `typeColor`:67, `shades`:68, `fontColumns200`:111, `fontSamples`:115, `draw`:122, `drawnBy`:132, `show`:134, `setBase`:142, `resize`:146, `tcRows`:156, `tcStyle`:160, `choosePalette`:166, `profile`:167, `fit`:177, `typeRow`:186, `setTone`:187, `setAsmRow`:188, `setType`:189, `setCheck`:193, `setFormats`:202, `finish`:276

### 99-path-bar200.js
—

`pathInside200`:16, `pathEnd200`:18, `folderSteps200`:25, `samePath200`:31, `folderAt200`:33, `goFolderPath200`:38, `pathArea200`:45, `pathHtml200`:46, `lightPath200`:66, `paintPath200`:70

### 99-counts200.js
—

`countSign200`:5, `countTip200`:9, `say`:14, `hide`:24, `place`:25

### 99-tc-row200.js
—

`tcLook200`:8, `tcIdle200`:17, `fit`:25

### 99-first200.js
—

`firstHosts200`:3, `firstRows200`:5, `firstSpec200`:8, `firstState200`:10, `firstBox200`:17, `firstField200`:24, `firstBoxes200`:26, `firstPaint200`:28, `firstAll200`:30, `firstPaintBox200`:31, `firstMount200`:40, `again`:43, `put`:51, `firstWrite200`:61

### 99-archive200.js
—

`archDay200`:4, `archKeys200`:5, `archOf200`:6, `archState200`:8, `archText200`:12, `archHtml200`:13, `archPaint200`:19, `archTake200`:27, `archLoad200`:28, `archNeed200`:33, `archField200`:45, `archCardPaint200`:46, `archMount200`:51, `archRows200`:58, `archAsk200`:59, `kind`:63, `tick`:65, `chosen`:74, `archSend200`:77

### 99-graph-izv200.js
—

`graphIzvs200`:4, `graphIzvSign200`:22, `graphIzvSay200`:23, `graphIzvHtml200`:25, `graphIzvNodes200`:32, `graphIzvSync200`:42, `graphIzvWatch200`:48, `at`:50, `look200`:51, `open`:56

### 99-class-window200.js
—

`openClass200`:4, `classWindow200`:11, `pin`:21

### 99-clash200.js
—

`clashForm200`:21, `clashRead200`:32, `clashScrew200`:49, `clashTol200`:50, `clashSet200`:51, `clashWork200`:53, `R`:56, `limits`:63, `dot`:64, `cells`:88, `each`:94, `far`:110, `to`:113, `deep`:130, `threads`:148, `text`:176, `inThread`:177, `sample`:185, `long`:190, `look`:226, `clashStore200`:249, `clashAsk200`:254, `clashKey200`:256, `clashKept200`:260, `clashKeep200`:263, `clashGroups200`:275, `clashPanel200`:286, `stop`:296, `nameOf`:297, `paint`:298, `show`:309, `eye`:328, `label`:330, `put`:343, `go`:351, `unchoose`:355, `forget`:361, `run`:365, `fail`:370, `toggle`:391, `place`:396, `places`:400, `show3d`:401, `again`:440

### 99-clash-set200.js
—

`clashSettings200`:5, `head`:9, `row`:21, `read`:31, `own`:44, `check`:49

### 99-solid-screws200.js
—

`solidScrewWork200`:11, `wall`:25, `point`:80, `off`:100, `point`:108, `solidScrewSay200`:116, `mm`:117, `solidGrip200`:135, `solidTool200`:150, `text`:152, `give`:156, `solidFasteners200`:171, `solidMany200`:182, `solidTools200`:190, `solidScrews200`:201, `spare`:207, `row`:208, `stop`:209, `paint`:210, `unchoose`:215, `go`:221, `show`:228, `size`:232, `kind`:237, `line`:240, `part`:241, `forget`:251, `run`:252

### 99-guide-pins2.js
—

`guideColor2`:4, `guideContrast2`:5, `guideDrag2`:9, `ratio`:29, `end`:33, `guidePins2`:50, `clamp`:53, `add`:58, `path`:105, `guideSlices2`:135, `guidePlane2`:138, `guideCutControl2`:143, `show`:147, `change`:152, `guideFrame2`:162, `guideQuaternion2`:167, `guideCameraPath2`:175, `guideRoute2`:197, `guideScene2`:210, `shader`:212, `loc`:264, `upload`:266, `anchor`:282, `draw`:296, `guideBearings2`:345, `iso`:347, `wheelPose2`:362, `multiply`:364, `guideWheel2`:371, `close`:378, `outside`:384, `add`:420, `roll`:426

### 99-guide-editor2.js
—

`guideFilm2`:3, `release`:19, `render`:26, `run`:42, `card`:60, `clear`:62, `show`:81, `guideRouteEditor2`:113, `round`:121, `limit`:122, `clamp`:123, `paint`:124, `choose`:131, `commit`:136, `rebuild`:140

### 99-guide-qr2.js
—

`guideQrImage2`:2, `guideQr2`:16, `el`:27, `position`:31, `refresh`:40, `run`:57

### 99-solid-steps200.js
—

`solidPos200`:4, `solidPosOn200`:12, `solidSheet200`:17, `solidItems200`:24, `solidPositionParts2`:34, `calloutPlace200`:48, `guideTrack2`:68, `guideCuts2`:78, `guideCopies2`:92, `guideRegroup2`:107, `ordinals`:110, `guideSplitPrefs2`:124, `solidSteps200`:134, `label`:144, `samePosition`:145, `positionOutline`:147, `callouts`:164, `shut`:182, `paint`:183, `style`:190, `signOf`:203, `hoverSign`:208, `picture`:224, `hidden`:252, `prefs`:255, `keyOf`:256, `fields`:257, `track`:259, `cuts`:260, `routeOf`:261, `seconds`:262, `measureRoutes`:265, `filmDraw`:269, `name`:276, `suggest`:277, `field`:296, `readView`:300, `restoreView`:304, `setScope`:318, `chooseBatch`:329, `find`:336, `preview`:339, `positionPicker`:343, `closePicker`:347, `update`:355, `apply`:382, `viewControls`:419, `pinsOf`:473, `leaf`:474, `faceOf`:477, `pinOK`:490, `targetOK`:494, `renderCut`:495, `setOmissions`:501, `exceptAction`:507, `setTargets`:517, `showTargets`:545, `applyGuide`:563, `updateCut`:575, `warnCut`:593, `paintPins`:600, `cancelPin`:609, `escapePin`:616, `placePin`:619, `listPins`:646, `showFields`:689, `remember`:703, `first`:771, `size`:772, `order`:777, `at`:782, `keep`:784, `weights`:785, `draw`:791, `pause`:801, `go`:802, `step`:814, `start`:824, `stop`:825, `move`:833, `over`:855

### 99-solid-burst200.js
—

`solidBurst200`:5, `send`:12, `keep`:13, `paint`:20, `grab`:45

### 99-solid-more200.js
—

`solidGapWork200`:5, `tree`:15, `mid`:18, `make`:19, `apart`:33, `dot`:34, `cross`:35, `take`:37, `lines`:39, `facing`:50, `inside`:52, `corner`:60, `faceOf`:61, `near`:65, `wide`:82, `plainName200`:102, `solidGaps200`:105, `row`:111, `stop`:112, `paint`:113, `unchoose`:117, `go`:118, `show`:124, `put`:138, `forget`:144, `run`:145, `fail`:149, `solidKeys200`:184, `solidViews200`:190, `mine`:196, `put`:197, `take`:203, `open`:207, `draw`:212, `solidMiddles200`:244, `solidMass200`:263, `solidMassTab200`:272, `place`:278, `paint`:282

### 99-solid-about200.js
—

`solidAbout200`:2, `solidHelp200`:19, `open`:24

### 99-solid-parts200.js
—

`solidName200`:4, `solidColumns200`:9, `columnPass200`:12, `solidKinds200`:15, `solidOwn200`:40, `solidOut200`:43, `hit`:51, `solidFade200`:59, `solidFadeKey200`:61, `solidFadeTo200`:63, `solidFades200`:70, `solidPale200`:93, `solidLines200`:95, `solidPalePaint200`:102, `solidPaleRow200`:108, `solidEyes200`:121, `solidParts200`:129, `ones`:136, `keep`:137, `one`:143, `these`:149, `all`:161, `paint`:167, `at`:180, `row`:198, `solidTabs200`:232, `open`:235, `solidFound200`:255, `test`:266, `solidTree200`:282, `line`:305, `solidTint200`:316, `solidPaint200`:327, `set`:332, `solidFloats200`:350, `fit`:352, `clamp`:355, `wrap`:364, `reset`:373, `fold`:375

### 99-solid-cuts200.js
—

`cutGone200`:8, `solidOmitCommand2`:18, `apply`:20, `solidCuts200`:28, `live`:33, `span`:34, `range`:35, `where`:40, `value`:41, `planes`:42, `exceptAction`:49, `update`:58, `cancel`:71, `times`:74, `along`:76, `stand`:77, `turn`:83, `choose`:87, `mark`:100, `add`:108, `free`:125, `drop`:128, `clear`:129, `state`:130, `restore`:131, `test`:140, `keep`:147, `eye`:152, `row`:153, `paint`:154, `find`:164, `solidCutsKept200`:215, `solidCutsKeep200`:222

### 99-solid-ruler200.js
—

`axisGap200`:2, `dot`:4, `solidGap200`:12, `dot`:13, `drop`:28, `solidProjection2`:36, `solidRim2`:44, `solidRound200`:54, `solidCircle200`:66, `far`:73, `solidLathe200`:79, `dot`:80, `apart`:92, `solidRod200`:113, `dot`:114, `ruler200`:138, `fmt`:145, `select`:150, `local`:151, `prompt`:158, `controls`:159, `clearCurrent`:166, `direction`:178, `press`:194, `reset`:197, `shut`:204, `pick`:206, `clear`:248, `outline`:249, `find`:254, `component`:262, `lines`:265, `onEdge`:283, `bendOf`:313, `snap`:340, `show`:397, `place`:402, `take`:409, `rodOf`:427, `faceAt`:431, `showFace`:439, `leave`:448, `spread`:489, `drawMarks`:497, `line`:499

### 99-solid-threads200.js
—

`solidThreadList200`:8, `solidThreads200`:25, `paint`:28

### 99-solid-thumb200.js
—

`isoColours200`:6, `isoVersion200`:14, `version`:18, `childVersion`:20, `isoStore200`:28, `isoKept200`:33, `isoRemember200`:36, `isoKeep200`:40, `isoDraw200`:53, `sheet`:65, `draw`:66, `make`:71, `pack`:83, `isoFrom200`:95, `isoPump200`:109, `isoThumb200`:134, `isoBare200`:162

### 99-iso-queue200.js
—

`isoPaintReady200`:5, `isoQueue200`:13, `isoWorker200`:27, `isoRenderer200`:44, `receive`:50, `isoLocal200`:64, `isoProgress200`:72, `isoSchedule200`:85, `isoPrepare200`:105, `alive`:107, `delay`:108, `idle`:109

### 99-solid-capture2.js
—

`solidOverlay2`:2, `n`:7, `solidCapture2`:29, `fileName`:41, `canvas`:42, `frame`:49, `report`:65, `fail`:66, `picture`:71, `stop`:78, `idle`:84, `finish`:87, `tick`:126

### 99-solid-notes2.js
—

`solidNoteLines2`:3, `solidNotes2`:21, `valid`:28, `paint`:32, `status`:39, `read`:46, `poll`:58, `save`:65, `cancel`:78, `escKey`:83, `place`:84, `edit`:96, `q`:104, `draft`:106, `submit`:119

### 99-solid-preview.js
—

`solidPart200`:2, `solidAssembly200`:3, `solidRoot200`:5, `solidState200`:20, `solidSwitch200`:29, `solidDo200`:41, `up`:48, `n`:56, `solidRowExcept2`:67, `valid`:76, `solidRowOmitPick2`:83, `refresh`:99, `solidMenu200`:112, `solidClick200`:118, `solidLoad200`:141, `solidHost200`:160, `leave`:244, `glyph`:300, `trace`:313, `shift`:315, `assemble`:320, `apart`:324, `chosen`:332, `poseKey`:357, `savedPose`:358, `isolate`:378, `sources`:384, `seek`:390, `aim`:405, `kinds`:421, `fade`:422, `eye`:423, `describe`:440, `when`:447, `put`:452, `warn`:480, `sync`:497, `ask`:502, `paint`:505, `done`:513, `more`:550, `solidDock200`:557

### 99-background200.js
—

`tabMark200`:13, `tabMarks200`:18, `solidAsk200`:30, `updateBusy200`:73, `updateDone200`:76, `updateBack200`:81

### 99-project-ready.js
—

`readyState200`:8, `classStore200`:10, `classKeep200`:11, `list`:15, `classCheck200`:20, `step`:26, `centerReady200`:30, `add`:32, `names`:33, `doc`:39, `once`:44, `readySay200`:98, `n`:99, `readyHtml200`:102, `lines`:105, `readyQuick200`:112, `readyRead200`:121, `each`:123

### 99-project-center.js
—

`centerSource2`:7, `centerToken2`:11, `centerResume2`:12, `centerChanges200`:16, `put`:18, `base`:19, `add`:30, `set`:51, `change`:52, `centerText200`:70, `centerBadge200`:72, `centerNotice200`:91, `centerGo200`:101, `centerDrawings200`:108, `wait`:114, `openCenter200`:122, `active`:131, `close`:132, `button`:133, `link`:134, `sign`:135, `status`:136, `remember`:142, `refresh`:147, `identity`:154, `title`:155, `marked`:156, `chosen`:157, `attr`:158, `count`:159, `box`:160, `related`:161, `linkChoices`:163, `scope`:168, `actions`:169, `blocked`:179, `icon`:186, `badge`:187, `fileIcon`:191, `files`:196, `on`:207, `add`:208, `renderFile`:222, `notice`:224, `row`:236, `value`:238, `showRows`:243, `routes`:270, `changesHtml`:277, `paint`:288, `auto`:379

### 99-recovery2.js
—

`draftState2`:4, `draftStatus2`:20, `draftRefs2`:29, `model`:31, `draftRecords2`:43, `draftSave2`:77, `draftLeave2`:101, `draftClosed2`:107, `draftGraph2`:114, `draftReason2`:124, `draftCheck2`:154, `draftApply2`:167, `openDraft2`:216, `here`:221, `line`:226

## CSS: `src/ui/css`

Подключаются по порядку номеров, поздние перекрывают ранние. Стили одного элемента бывают в нескольких файлах — ищи селектор Grep по всей папке.

`01-base.css`, `02-drawings.css`, `03-settings-paint.css`, `04-preview-specs.css`, `05-tree-viewer.css`, `06-edits-home.css`, `07-drawing-tree.css`, `08-owner-filter.css`, `09-viewer.css`, `10-toolbar-align.css`, `11-toolbar-blocks.css`, `12-panels-types.css`, `13-toolbars-compact.css`, `14-settings.css`, `15-materials.css`, `16-modes-pairs.css`, `17-card.css`, `18-structure.css`, `19-folder-look.css`, `19-folder.css`, `20-browse.css`, `21-material-drop.css`, `21-spec-editor.css`, `22-halves.css`, `23-sections200.css`, `24-motion200.css`, `24-small200.css`, `25-notices200.css`, `26-view-bar200.css`, `27-buttons200.css`, `28-half-export200.css`, `29-themes200.css`, `30-view-row200.css`, `31-top-bar200.css`, `32-field200.css`, `33-types-tips200.css`, `34-feed200.css`, `35-digits200.css`, `36-dims200.css`, `37-quick-look200.css`, `38-skins200.css`, `39-path-bar200.css`, `39-structure-row200.css`, `40-tc-row200.css`, `41-dots200.css`, `42-asm-rows200.css`, `42-head-tabs200.css`, `43-counts200.css`, `43-papers200.css`, `44-cells200.css`, `99-class-view.css`, `99-guide-editor2.css`, `99-project-center.css`, `99-view-wheel2.css`
