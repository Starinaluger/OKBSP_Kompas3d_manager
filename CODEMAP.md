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
| Размер шрифта: общий | select#size «Размер шрифта таблиц» в 06-order-colors.js; «Общий · N px» в rowExamples (01-core.js) |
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
| Спецификация | 01-core.js:479 | specSwitch · 01-core.js:336 | — | — |
| Крепёж | 11-purchases.js:55 | purchaseMode · 11-purchases.js:48 | — | — |
| ПКИ | 11-purchases.js:57 | purchaseMode · 11-purchases.js:48 | — | — |
| Чертежи | 10-tabs-home.js:93 | openDrawings · 10-tabs-home.js:1 | /cdw | cdw_action · `14-drawings.py`:109 |
| Применить и обновить | 09-save.js:44 | drawPatch · 08-drawings-base.js:95 | /cdw | cdw_action · `14-drawings.py`:109 |
| Закрыть чертежи | 09-save.js:14 | — | /cdw | cdw_action · `14-drawings.py`:109 |
| Заменить текст | 09-replace.js:114 | replaceDrawingText · 09-replace.js:1 | /cdw | cdw_action · `14-drawings.py`:109 |
| Применить изменения | 10-apply.js:78 | submitReview · 10-apply.js:5 | /apply | apply_changes · `11-apply-changes.py`:4 |
| PDF | 17-export.js:161 | export42 · 17-export.js:116 | /export | export · `08-export-pdf.py`:139 |
| Открыть модель из структуры | 05-open.js:9 | openFile · 05-open.js:4 | /open/… | open_for_edit · `03-kompas.py`:33 |
| Открыть модель из папки | 26-files-actions.js:3 | openFile111 · 26-files-actions.js:1 | /files111 | open_for_edit · `03-kompas.py`:33 |
| Изменить компонент | 19-component-dialogs.js:22 | changeDialog46 · 19-component-dialogs.js:1 | /change46 | change46 · `17-replace-component.py`:261 |
| Проверить свойства | 10-apply.js:28 | submitReview · 10-apply.js:5 | /preflight | preflight · `12-excel-history.py`:190 |
| Папка проекта | 26-folder.js:72 | folderMode111 · 26-folder.js:38 | /files111 | files_action · `19-storage.py`:1 |
| Вставить / переместить | 26-files-actions.js:143 | paste111 · 26-files-actions.js:137 | /files111 | files_action · `19-storage.py`:1 |
| STEP в деталь | 26-step.js:18 | stepToPart111 · 26-step.js:2 | /files111 | step_action · `19-step.py`:23 |
| Вверх / В проект | 26-files-menu.js:22 | up111 · 26-folder.js:118 | /files111 | files_folder · `19-folder.py`:44 |
| PDF + знак в папке проекта | 26-files-menu.js:26 | water111 · 26-files-actions.js:44 | /files111 | watermark42 · `08-export-pdf.py`:1 |
| Страницы PDF в папке проекта | 26-files-look.js:85 | pager111 · 26-files-view.js:155 | /files111 | files_action · `19-storage.py`:1 |
| Открыть проект из проводника | 10-projects.js:229 | pickAssembly113 · 10-browse.js:22 | /home56 | browse_action · `26-browse.py`:14 |
| Сделать папку домашней | 10-browse.js:90 | pickAssembly113 · 10-browse.js:22 | /home56 | browse_action · `26-browse.py`:14 |

## Запросы интерфейса

Интерфейс вызывает `request('/адрес', параметры)` → `Handler.do_POST` → `operation()` в `20-operation.py`.

| Адрес | Функция Python | Файл | Откуда вызывается (JS) |
| --- | --- | --- | --- |
| `/links112` | `links_next` | `08-export-pdf.py`:70 | 07-requests-files.js |
| `/home56` | `home_action` | `26-home.py`:59 | 10-browse.js, 10-projects.js, 26-files-actions.js |
| `/clipboard` | `clipboard_text` | `19-thumbs.py`:29 | 25-structure.js |
| `/files111` | `files_action` | `19-storage.py`:1 | 26-folder.js, 38-tree-search.js |
| `/specPreview` | `spec_preview` | `18-spec-preview.py`:11 | 14-preview.js, 26-files-look.js, 42-strip190.js, 65-drawing-window200.js, 75-links200.js, 80-sheet-state200.js |
| `/spwSheet200` | `spw_sheet200` | `18-spw-sheet.py`:174 | 52-sheet200.js, 64-spec-zones200.js |
| `/spwStamp200` | `spw_stamp200` | `18-spw-stamp.py`:136 | 52-sheet200.js, 53-templates200.js |
| `/notices200` | `notices_action200` | `18-notices.py`:106 | 83-notices200.js, 86-notice-journal200.js, 88-notice-groups200.js |
| `/sheetPdf200` | `sheet_pdf200` | `18-sheet-pdf.py`:47 | 56-sheet-pdf200.js |
| `/closeDoc200` | `close_doc200` | `03-kompas.py`:17 | 54-spec-issues200.js |
| `/specNumber200` | `spec_number200` | `18-spec-number.py`:179 | 55-number200.js, 76-spec-live200.js |
| `/record200` | `record200` | `18-record.py`:114 | 89-record200.js, 90-graph200.js |
| `/graph200` | `graph200` | `18-graph.py`:177 | 90-graph200.js, 95-watch200.js, 99-draw-graph200.js |
| `/datasheet200` | `datasheet_action200` | `18-datasheets.py`:54 | 93-datasheet200.js |
| `/specFormats200` | `spec_formats200` | `18-spec-format.py`:90 | 54-spec-issues200.js, 75-links200.js |
| `/specDocuments200` | `spec_documents200` | `18-spec-format.py`:303 | 71-spec-documents200.js, 80-sheet-state200.js |
| `/specOrigin200` | `spec_origin200` | `18-spec-origin.py`:80 | 54-spec-issues200.js |
| `/templates200` | `templates_action200` | `18-spw-stamp.py`:104 | 53-templates200.js |
| `/project79` | `project_action` | `25-archive.py`:61 | 10-projects.js |
| `/change46` | `change46` | `17-replace-component.py`:261 | 19-component-dialogs.js |
| `/repair45` | `repair45` | `16-repair.py`:5 | 23-links.js |
| `/views` | `custom_views` | `15-projections.py`:136 | 16-dock.js |
| `/projection` | `projection35` | `15-projections.py`:151 | 14-preview.js |
| `/savePalette` | `save_palette35` | `15-projections.py`:222 | 13-paint-settings.js |
| `/preflight` | `preflight` | `12-excel-history.py`:190 | 10-apply.js, 76-spec-live200.js, 89-record200.js, 90-graph200.js, 94-source200.js |
| `/materials` | `material_action` | `09-materials.py`:170 | 22-materials.js |
| `/history` | `history_action` | `12-excel-history.py`:121 | 10-tabs-home.js, 63-zones200.js, 89-record200.js |
| `/cdw` | `cdw_action` | `14-drawings.py`:109 | 08-drawings-base.js, 09-commands.js, 09-replace.js, 09-save.js, 10-tabs-home.js, 23-links.js, 63-zones200.js, 89-record200.js, 90-graph200.js, 94-source200.js, 99-draw-graph200.js |
| `/prefs` | `prefs_save` | `04-notes-prefs.py`:127 | 01-core.js |
| `/notes` | `note_action` | `04-notes-prefs.py`:70 | 01-core.js, 49-find200.js |
| `/tabs` | `tabs_action` | `27-tabs.py`:40 | 10-projects.js, 98-small200.js |
| `/add` | `tabs_action` | `27-tabs.py`:40 | 10-projects.js |
| `/select` | `tabs_action` | `27-tabs.py`:40 | 10-projects.js |
| `/close` | `tabs_action` | `27-tabs.py`:40 | 10-projects.js |
| `/excel` | `excel_export` | `12-excel-history.py`:8 | 11-purchases.js |
| `/pin` | `pin_window` | `04-notes-prefs.py`:3 | 01-core.js |
| `/apply` | `apply_changes` | `11-apply-changes.py`:4 | 09-rename.js, 10-apply.js, 26-files-actions.js, 89-record200.js |
| `/update` | `update` | `03-kompas.py`:142 | 10-apply.js, 10-tabs-home.js, 89-record200.js |
| `/audit` | `audit` | `06-specs-audit.py`:70 | 07-requests-files.js, 12-row-menu.js, 38-tree-search.js |
| `/remove` | `remove_component` | `07-remove-trash.py`:1 | 12-row-menu.js |
| `/trash` | `trash` | `07-remove-trash.py`:130 | 07-requests-files.js, 12-row-menu.js, 38-tree-search.js |
| `/restore` | `restore` | `07-remove-trash.py`:143 | 07-requests-files.js, 38-tree-search.js |
| `/layers` | `layer_list42` | `08-export-pdf.py`:125 | 05-inline.js, 06-order-colors.js, 07-requests-files.js, 24-card.js, 90-graph200.js |
| `/print` | `print_action` | `22-print.py`:95 | 18-viewer.js |
| `/export` | `export` | `08-export-pdf.py`:139 | 01-core.js, 17-export.js, 63-zones200.js, 76-spec-live200.js |

Адреса без своей функции (`/palette`, `/showExcel`, `/folder43`) обрабатываются прямо в `operation()`. `/state`, `/open/…`, `/ping` и GET-запросы (`/`, `/pdf/…`, `/preview/…`, `/file111/…`) — в `23-http.py`.

## Python: `src/py`

Файлы выполняются по порядку номеров в одном пространстве имён (см. `src/Менеджер проекта.pyw`).

### 01-start.py
Импорты, пути (`here`, `assets`, `storage`), кэш win32com для EXE, адрес сервера

—

### 02-scan.py
Чтение сборки: свойства, обозначения, индекс файлов проекта (`scan`, `index`)

`ident`:1, `prop`:2, `token`:5, `update_index_examples122`:9, `index`:29, `kind200`:36, `show_scan_progress122`:44, `scan`:53, `materials`:218

Меняет общие переменные: `_index_rules122`

### 03-debug-log.py
Журнал отладки: запросы на запись, открытые файлы, время и полный текст ошибок (`logged200`, `log200`), папка «Журнал» рядом с настройками

`log_folder200`:10, `log200`:11, `log_file200`:21, `logged200`:24

### 03-kompas.py
Связь с КОМПАС (`connect`, `app`), открытие документов, `snapshot` и `update`, индекс зависимостей

`kompas_front200`:5, `close_doc200`:17, `open_for_edit`:33, `connect`:52, `opened`:57, `held200`:65, `not_open200`:72, `kompas_asks200`:82, `alive200`:91, `count200`:95, `drop200`:98, `open_sure200`:108, `copy_names200`:114, `document`:127, `rootfile`:141, `update`:142, `projectfiles`:152, `refcachefile`:159, `filehash`:161, `dependency_index`:166

Меняет общие переменные: `app`, `snapshot`

### 04-notes-prefs.py
Закрепление окна, заметки к файлам, настройки пользователя (`prefs_load`/`prefs_save`)

`pin_window`:3, `note_key`:32, `note_catalog`:40, `note_read`:44, `note_save`:51, `note_action`:70, `copy_notes`:79, `client_file`:93, `factory_prefs132`:103, `prefs_load`:109, `prefs_save`:127

### 05-export-find.py
Форматы листов PDF, поиск папок экспорта и готовых PDF для чертежей

`pdf_formats`:4, `spec_sheets`:19, `spec_stems43`:23, `order43`:25, `duplicate_paths`:33, `export_dirs43`:39, `views43`:52, `archive_name200`:62, `archive_drop200`:69, `archive_find200`:77, `match43`:128, `extras43`:226

### 06-specs-audit.py
Поиск спецификаций, проверка проекта (`audit`), новые папки и перенос файлов

`find_specs`:3, `audit`:70, `newfolder`:107, `relocate`:113

### 07-remove-trash.py
Удаление компонентов из сборки, корзина Trash и восстановление

`remove_component`:1, `trash`:130, `restore`:143

Меняет общие переменные: `snapshot`

### 08-export-pdf.py
Водяной знак, публикация и архив PDF, проверка слоёв, экспорт (`export`)

`watermark42`:1, `publish42`:23, `archive42`:44, `links_next`:70, `links_finish`:79, `check_layers71`:84, `layer_list42`:125, `export`:139

### 09-material-drop.py
Перенос материала мышью из базы крепежа: POST /dropMaterial113 → экран в окно → materialDrop113 в странице (`material_drop113`)

`window_handle113`:7, `drop_client113`:12, `material_drop113`:30

### 09-materials.py
Материалы: оптика, плотности, библиотеки материалов и крепежа, поиск

`readaliases`:3, `require`:5, `optical`:8, `sheet_formats`:15, `local_marks35`:24, `leaders130`:40, `rough`:63, `colorhex`:68, `layerno`:71, `densities`:74, `plain`:86, `library_title`:87, `material_library`:89, `material_libs`:142, `fastener_library`:145, `library_info`:152, `library_search`:159, `material_action`:170, `known_densities`:202

### 10-links-rename.py
Ссылки чертежей на модели, слои, запись документов, переименование чертежа

`pathstat`:1, `links`:4, `getlayers`:9, `layerid`:10, `writing`:21, `useemb`:31, `drawing_rename`:37

### 10-safe-write.py
Запись «всё или ничего»: проверка документов заранее, возврат всех файлов, прерванные записи (`papers200`, `back200`, `unfinished200`)

`papers200`:7, `papers_busy200`:16, `unfinished_folder200`:27, `writing_note200`:28, `writing_done200`:32, `copy_back200`:36, `back200`:46, `process_alive200`:61, `unfinished200`:68, `unfinished_back200`:83

### 11-apply-changes.py
Применение правок таблицы: обозначения, наименования, переименование файлов (`apply_changes`)

`apply_changes`:4

Меняет общие переменные: `snapshot`

### 12-excel-history.py
Выгрузка в Excel, история шагов и отмена, предпроверка (`preflight`)

`excel_export`:8, `history_path`:63, `history_read`:65, `record_step`:68, `pdf_step200`:77, `pdf_back200`:88, `history_action`:121, `preflight`:190

Меняет общие переменные: `snapshot`

### 13-stamp-tt.py
Штамп и ТТ в CDW, поиск и массовая замена текста, чтение и запись чертежей

`stamp_slots`:4, `spw_read`:15, `replacement_scope`:18, `search_replacements`:24, `delete_tt_lines`:64, `set_tt_line200`:80, `like_line200`:101, `write_tt_lines200`:107, `write_tt`:126, `apply_formatted_replacements`:167, `drawing_text_slots`:241, `apply_text_slots`:250, `cdw_read`:270, `cdw_continued`:278, `cdw_apply`:281, `cdw_code200`:291, `off_page200`:307, `off_sheet200`:317, `code_place200`:328, `code_form200`:331, `same_fields200`:351, `stamp_mass`:359, `close_drawings`:362

### 14-drawings.py
Список чертежей и их кэш, операции с CDW (`cdw_action`)

`drawing_cache77`:4, `show_drawing_progress130`:11, `read_drawing77`:16, `drawing_cache_entry130`:37, `list_drawings77`:44, `cached_drawings130`:88, `cdw_action`:109

### 15-projections.py
Проекции и предпросмотр моделей, виды, палитра, шероховатость

`standard_view`:3, `spline_points`:20, `read_projection35`:46, `geometry35`:88, `render35`:101, `preview_model`:128, `custom_views`:136, `projection35`:151, `combine_views`:190, `projection_image`:207, `save_palette35`:222, `ra35`:252, `set_ra35`:256

### 16-repair.py
Восстановление связей (`repair45`)

`repair45`:5

### 17-replace-component.py
Замена компонента в сборке (`change46`)

`components46`:3, `sequence46`:5, `same46`:7, `geometry46`:9, `use46`:13, `get_prop200`:26, `get_prop46`:35, `ticks200`:38, `tie200`:50, `spec_flag200`:71, `tie_mat200`:77, `tie_xml200`:91, `tie_file200`:109, `tie_wrong200`:124, `props_by_id200`:136, `props46`:139, `write_props46`:156, `build46`:177, `section46`:229, `standard_target46`:253, `change46`:261

Меняет общие переменные: `snapshot`

### 17-take-in.py
Забрать внешний файл в проект: копия и подстановка в сборки (`take_in46`)

`take_in46`:5, `new_spec130`:92, `draw_name200`:143, `fit_view200`:147, `new_draw200`:160

Меняет общие переменные: `snapshot`

### 18-datasheets.py
Даташиты ПКИ и прочих: PDF копируется в «Даташит» и привязывается (`datasheet_action200`, POST /datasheet200)

`datasheets_path200`:5, `datasheets_read200`:6, `datasheet_key200`:10, `datasheet_dir200`:15, `datasheets200`:20, `datasheet_moved200`:36, `datasheet_copy200`:45, `datasheet_action200`:54

### 18-graph.py
Граф сборки: что затронет правка (`touch200`, `paper_keys200`, `/graph200`); запись и окна перед ней спрашивают его

`own_papers200`:9, `holders200`:12, `paper_keys200`:15, `above200`:26, `saved_links200`:37, `prints200`:55, `touch200`:65, `around200`:129, `graph200`:177, `versions_all200`:186, `unforeseen200`:188

### 18-name-follow.py
Новое имя или обозначение модели — в штампы её чертежей и СП (`follow_names200`), вызывает `apply_changes`

`flat200`:4, `follow_text200`:6, `follow_stale200`:23, `torn_after200`:33, `follow_ticks200`:42, `follow_tie200`:48, `follow_write200`:66, `follow_names200`:120

### 18-notice-groups.py
Извещения, которые готовятся: группы по строкам «Структуры», имена, номер изменения (`notice_groups_action200`)

`notice_groups_path200`:6, `notice_groups_read200`:7, `notice_izm200`:14, `notice_docs200`:23, `notice_rel200`:26, `notice_groups_view200`:29, `notice_groups_write200`:33, `notice_group_new200`:36, `notice_group_save200`:60, `notice_groups_action200`:78

### 18-notice-journal.py
Журнал извещений: чтение штампов CDW и SPW без КОМПАСа, сверка извещений с документами (`notice_journal200`)

`journal_streams200`:10, `journal_text200`:20, `journal_texts200`:30, `journal_plain200`:37, `journal_cells200`:40, `journal_read200`:55, `journal_body200`:78, `journal_bare200`:91, `journal_split200`:92, `notice_journal200`:97

### 18-notices.py
Извещения: поиск файла по номеру, привязка, данные проекта (`notices_action200`, POST /notices200)

`notice_key200`:9, `notice_match200`:18, `notice_old200`:28, `notice_place200`:33, `notice_file200`:38, `notice_zip200`:48, `notice_find200`:63, `notices_path200`:99, `notices_read200`:100, `notices_write200`:104, `notices_action200`:106

### 18-own-names.py
Наименование и обозначение из самого файла модели, без КОМПАСа: чем вписанное в сборке отличается (`own_names200`, поле `own200`)

`own_texts200`:5, `own_names200`:25

### 18-record.py
Что записано об объекте в файлах КОМПАСа: модель, строки СП, штампы; сверка по дате и размеру (`/record200`)

`record_spec200`:8, `record_rows200`:19, `record_known200`:40, `record_facts200`:50, `record_signature200`:70, `record_read200`:74, `record_model200`:104, `record200`:114

### 18-sb-check.py
Диагностика «СП ↔ СБ» по ключам, только чтение: таблица соответствий SPW, СП на листе CDW и выносок; связь выноски со строкой — у КОМПАСа (`sb_check190`, `match190`, POST /sbCheck190); примечания СП для столбца «Прим.» (`spec_notes200`, POST /specNotes200)

`spw_pairs190`:11, `line200`:21, `match190`:23, `spec_columns190`:99, `spw_base200`:108, `spw_read190`:117, `cdw_read190`:128, `sb_check190`:154, `lead_rows200`:201, `sb_keys200`:218, `note_text200`:271, `note_key200`:275, `match_notes200`:277, `spw_notes200`:295, `note_write200`:309, `sync_notes200`:324, `spec_notes200`:371

### 18-sb-drawing.py
Интерактивный чертёж: лист СБ сборки картинкой и позиционные выноски с местом на листе, только чтение (`sb_drawing180`, POST /sbDrawing180)

`sb_files180`:8, `sb_leaders180`:15, `sb_place180`:39, `sb_pages200`:57, `sb_drawing180`:67

### 18-sheet-pdf.py
«PDF без связи»: лист СП с незаписанными правками в PDF, без КОМПАСа (`sheet_pdf200`, POST /sheetPdf200)

`sheet_fonts200`:5, `sheet_pages200`:14, `sheet_draw200`:24, `sheet_pdf200`:47

### 18-spec-card.py
Карточка спецификации: подключённые документы SPW, привязка и отвязка СБ сборки (`spec_card170`, POST /specCard170)

`same_path170`:6, `spec_owner170`:8, `sb_other200`:18, `attached170`:29, `card_read200`:34, `card_facts200`:48, `card_pages200`:60, `card_file200`:66, `pdf_older200`:72, `card_more200`:77, `spec_card170`:94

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

`spec_sheet`:7, `drawing_sheet132`:8, `spec_preview`:11, `prepare_spec_sheet200`:35

### 18-spec-rows.py
Строки СП из сборки и ручные: удаление, правка граф, перенос раздела, «Вернуть в СП» (часть `spec_number200`)

`row_title200`:8, `bases200`:10, `row_bases200`:19, `row_find200`:26, `rows_plan200`:35, `rows_check200`:65, `rows_touch200`:85, `rows_drop200`:87, `rows_write200`:95, `row_fill200`:102, `asm_keys200`:110, `off_rows200`:115, `asm_rows200`:122, `off_marks200`:158, `lead_left200`:171

### 18-spw-sheet.py
Лист СП из печати КОМПАСа: форма, штамп и строки PDF спецификации (`spw_sheet200`, `sheet_read200`, POST /spwSheet200)

`sheet_cell200`:17, `sheet_next200`:22, `sheet_change200`:28, `sheet_height200`:47, `sheet_lines200`:49, `sheet_spans200`:72, `sheet_read200`:91, `spw_sheet200`:174

### 18-spw-stamp.py
Штамп SPW: чтение и запись граф, резервная копия (`spw_stamp200`, POST /spwStamp200)

`stamp_plain200`:11, `stamp_key200`:14, `stamp_title200`:19, `stamp_sheet200`:24, `stamp_cells200`:25, `stamp_patch200`:34, `stamp_form200`:51, `form_lost200`:63, `form_place200`:68, `form_file200`:70, `form_apply200`:79, `form_put200`:88, `templates_action200`:104, `templates_find200`:126, `spw_stamp200`:136, `stamp_file200`:224, `stamp_saved200`:225, `stamp_keep200`:229

### 18-spw-typed.py
Новые графы листа регистрации: отдельный КОМПАС без окна на экране сам «вводит» в них пробел, дальше их пишет API (`change_open200`)

`kompas_pids200`:8, `main_window200`:12, `change_cells200`:17, `change_type200`:22, `change_open200`:84

### 19-folder.py
Пути проекта, обход, проверка связей и корзина

`folder_levels`:5, `project_base`:14, `project_auto`:20, `view_levels`:32, `free_levels`:40, `files_folder`:44, `project_item`:58, `hidden_item`:67, `files_usage`:70, `file_item`:80, `files_scan`:84, `files_inside`:97, `file_name`:100, `recycle`:104

### 19-peek.py
Предпросмотр TXT, CSV, DOCX, XLSX, ZIP и упаковка/распаковка ZIP в «Папке проекта»

`peek_text`:6, `peek_part`:12, `peek_docx`:16, `peek_column`:41, `peek_xlsx`:47, `peek_csv`:85, `file_peek`:95, `peek_zip`:110, `free_name`:115, `zip_pack`:120, `zip_unpack`:142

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

`operation`:3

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

### 28-clipboard.py
История Windows, восстановление текста и CF_HDROP, окно буфера обмена

`remember_clipboard131`:8, `watch_clipboard131`:16, `clipboard_drop131`:38, `restore_clipboard131`:41, `drag_out130`:60, `show_clipboard131`:104, `close_clipboard131`:123, `clipboard_action131`:126, `library_path130`:154, `library130`:158

Меняет общие переменные: `clipboard_window131`

### 28-mini.py
«Структура» в отдельном окне поверх КОМПАСа (`mini_action200`), страница та же, что у менеджера: 98-small200.js

`mini_action200`:4, `close_mini200`:25

Меняет общие переменные: `mini_window200`

### 28-run.py
Сервер, вторая копия программы, окно pywebview, запуск (`run`)

`class Server`:1 (server_bind, serve_forever, answer200, look200, line200, accept200, shutdown), `page_version`:72, `port_owners`:75, `other_copy`:78, `tint_window131`:99, `place_window130`:106, `save_place130`:119, `browser_file200`:145, `run`:155

Меняет общие переменные: `native`

## JavaScript: `src/ui/js`

Все файлы — один общий `<script>` (порядок подключения в `src/ui/page.html`). Ниже функции, включая вложенные, с номером строки.

### 01-core.js
Иконки, общее состояние, настройки, тема, спецификации, заметки

`icon`:26, `esc`:38, `chipAll200`:45, `chipShown182`:46, `chipHit182`:52, `chipMatch182`:68, `diffs`:76, `modelKeys60`:78, `noteOrder200`:82, `noteFirst200`:83, `noteOnly200`:84, `defaultOrder132`:85, `defaults`:86, `savePrefs`:94, `indexShowsName63`:110, `visibleCols`:111, `propertyChanged`:112, `persist`:135, `restore`:140, `mergeKeys`:193, `ink`:204, `rowType`:214, `applyRowFonts`:218, `setting74`:233, `switch74`:234, `card74`:235, `syncAll74`:236, `rowFontPanel`:240, `readRowFonts`:247, `rowExamples`:255, `fillRowFonts`:266, `theme`:278, `changePin`:323, `specSwitch`:336, `adjustView`:343, `specOwnerMode77`:381, `specOwner77`:382, `specHead77`:383, `renderSpecs`:388, `selectedAssembly`:391, `label`:413, `has`:414, `entry`:415, `visit`:429, `sortSpecs110`:469, `hideCol`:482, `noteStatus`:498, `setNote`:499, `saveDraft`:508, `sendNote`:512, `compareNotes`:540, `pullNotes`:547, `startNotes`:588, `flushNotes`:595

### 02-names.js
Имена файлов, обозначения, вхождение, дата изменения

`decorate`:1, `typeNote105`:17, `loadSnapshot`:27, `showLinked`:41, `saveStep`:48, `changeParentMode`:49, `indexExample122`:65, `standardIndex122`:70, `shortIndex`:88, `setFileMode`:92, `fullFileName`:103, `prepare43`:105, `filenameColumn`:122, `baseName77`:123, `indexTooltip63`:124, `nameDiff77`:130, `tidy`:131, `cut`:140, `pairText80`:147, `words`:148, `flush`:153, `edited103`:180, `inProject83`:184, `listed83`:190, `pairs80`:194, `label86`:200, `sepClass77`:205, `sepStrip77`:206, `fileTitle77`:207, `compareNames`:211, `clean`:217, `parentNumber`:245, `modelDepth64`:250, `railMarkup64`:255, `outer200`:259, `parentCell`:260, `parentLabel`:265, `modifiedTime`:275, `modifiedLabel`:283, `section130`:288, `canSection130`:289, `sectionSelect130`:290, `massText200`:299, `value`:300, `names77`:303, `opt`:305, `readNames77`:315, `bindNames77`:316, `draw`:317

### 03-pan.js
Прокрутка правой и средней кнопкой мыши

`panOptions`:3, `foldButton107`:9, `foldTarget107`:10, `panPanel`:17, `speed`:18, `fillPan`:29, `sync`:41, `readPan`:55, `installRightPan`:63, `end`:67, `start`:78, `step43`:86, `tick`:104, `velocity`:112, `grid`:121, `web`:127, `spot`:132, `short`:146, `fold`:214

### 04-grid.js
Документы, ширина и шапка основной таблицы

`measureCells`:2, `docOrder110`:14, `showsSpecs110`:18, `modelLinks`:19, `absent`:23, `active`:24, `specLinks200`:41, `longer60`:50, `fitModels`:51, `widthKey`:70, `colWidth`:71, `setColWidth`:72, `sizeSide200`:75, `modes80`:81, `pickMode80`:84, `makeHead`:89, `toggleIndex60`:102, `toggleFile77`:103

### 04-filters.js
Фильтры значений и диапазона массы

`clearSelection`:1, `filterValue`:2, `mass34`:9, `massPass34`:10, `massFilter34`:16, `pos`:21, `val`:22, `print`:23, `label`:24, `draw`:37, `read`:48, `parse`:49, `structureSpw200`:69, `structurePdfs200`:70, `filterBox`:76, `tally`:93

### 04-render.js
Отрисовка строк и иерархии

`renderSide200`:2, `quick200`:32, `match`:33, `visit`:51, `emptyText180`:105, `btn`:106

### 04-selection.js
Выделение и фон ячеек

`fillAlpha76`:2, `tintCells76`:3, `part`:9, `syncSide200`:14, `selectObject180`:45, `onSelect180`:46, `selectInTree180`:48, `line`:51, `line`:70, `tone`:71

### 05-edit.js
Диалоги, сверка имён и подготовка правок

`modal`:1, `moveDialog134`:22, `again`:50, `placeDialog130`:56, `batchNames`:90, `dir`:92, `path`:93, `key`:94, `nameActions`:135, `validateEdit60`:149, `sameNote200`:167, `applyEdit60`:171, `materialShort60`:182

### 05-appearance.js
Цвета сборок, подписи типов и их предпросмотр

`typeKey64`:13, `defaultTypeColor64`:19, `safeColor64`:23, `badge64`:24, `appearancePanels64`:30, `picker`:32, `bindAppearance64`:37, `tab`:38, `fillTypes`:54, `refreshBadgePreview64`:67, `treePreview64`:73, `saveTypes64`:81, `typeLabel60`:87, `assemblyAppearance64`:91, `asmColor200`:99, `askAsmColor200`:100, `set`:102

### 05-inline.js
Ветки, компактные строки, редактор ячеек

`branchIds60`:1, `isCompact80`:9, `foldRow60`:10, `canInline60`:17, `inlineEdit60`:26, `hideTip`:48, `lost`:50, `cancel`:51, `edit`:104

### 05-ranges.js
Выделение диапазонов и заливка

`rect`:1, `selectPicked`:17, `copyPickedCells122`:21, `fillSet76`:61, `fillPanel76`:62, `fillDialog76`:66, `apply`:71

### 05-open.js
Открытие документов и команды строки

`post`:2, `openFile`:4

### 05-view.js
Плотность строк и переключение представления

`drawCompact80`:2, `drawCompacts200`:11, `toggleRow77`:12, `squeezeRows104`:20, `showSqueeze104`:28, `syncSqueeze104`:35, `card200`:47, `syncView74`:71, `toggleFlat200`:80

### 05-designations.js
Импорт децимальных номеров и ручное распределение

`designationList121`:1, `designationName121`:14, `designationPlan121`:19, `key`:20, `importDesignations121`:46, `chip`:62, `refresh`:66, `place`:96

### 06-order-colors.js
Порядок групп, цвета, слои, сортировка таблицы

`branchOrder`:1, `readColors`:35, `preview`:36, `fillLook`:51, `syncFontCols74`:62, `listLayers72`:113, `draw`:116, `draw`:143, `move`:158, `up`:165, `sortRows`:183, `compareTable60`:189, `get`:191, `convert`:202, `sortMain110`:209, `cycleModelSort63`:214

### 07-requests-files.js
`busy`, `request`, `task`, модели вне дерева, сравнение, правила слоёв

`paintProgress122`:2, `locked200`:18, `busy`:19, `request`:41, `fault200`:54, `faultHtml200`:58, `chooseLibrary130`:64, `task`:88, `setOutside`:94, `drawReport`:105, `eligible`:113, `outCount`:114, `auditNow`:121, `quickMatch`:138, `tallyFiles`:149, `unique`:151, `matchForCount`:160, `selectBranch`:161, `fracCode200`:173, `fracRead200`:181, `fracShow200`:182, `drawCompare`:187, `parseLayers71`:188, `key113`:192, `unchecked113`:193, `off`:196, `setUnchecked113`:200, `fileExcluded72`:206, `drawingCheckOff133`:209, `setDrawingChecks133`:212, `excluded71`:221, `skip`:228, `skipped71`:232, `rest112`:240, `idle112`:241, `settle112`:246, `settleRead200`:250, `loadLayers71`:274, `track71`:290, `compactLine71`:297

### 08-drawings-base.js
Данные чертежей, ширины, миниатюры, масштаб

`linkTale200`:3, `say`:6, `linkRead200`:12, `linkOwner200`:17, `unlinked200`:18, `linkFix200`:23, `drawingRows`:28, `stem`:44, `a4`:48, `asmDraw33`:57, `sbMark33`:58, `sbName33`:59, `drawTarget`:60, `drawFlag`:67, `drawFlagAll200`:71, `posMiss130`:84, `posText130`:94, `drawPatch`:95, `readDrawings77`:104, `paintDeltas77`:117, `fitDrawings`:147, `drawWidths`:161, `scheduleTT`:175, `dwChoose`:194, `dwFilter`:203, `update`:226, `thumbCell`:240, `loadThumb`:247, `observeThumbs`:267, `drawBadge`:282, `drawingMode`:288, `zoomDraw`:311, `reveal70`:348, `find`:354, `rowToTop42`:362, `loadMappedSnapshot`:368

### 09-drawings-panel.js
showDrawings — состояние панели и выбор строк

`showDrawings`:2, `controls`:11, `pending`:20, `eligibleDrawings`:26, `paintChecks`:33, `mark`:45, `toggleDraw`:67

### 09-roughness.js
Знаки шероховатости, Ra и Rz

`quickRa94`:2, `editRa35`:18, `updateSign38`:41, `plan`:57

### 09-requirements.js
Групповые ТТ и первое применение

`clean`:4, `key`:5, `existing`:6, `preview`:30

### 09-stamp130.js
—

`typos130`:3, `stampEditor130`:10, `common`:13, `field`:14, `list`:47, `item`:49, `save`:54, `typoBlock130`:84, `typoAct130`:89

### 09-owners.js
Иерархия и фильтр вхождений

`label`:4, `group`:5, `identity`:27, `assembly`:28, `numbers`:33, `uids`:71, `relevant`:76, `narrow200`:80, `ownerText`:82, `setOwnerMode`:83, `drawOwnerButton`:89, `tallyOwners`:97, `applyOwners`:109, `activeGroups`:113, `ownerList`:131, `groupTitle`:179

### 09-checks.js
Замечания, фильтрация и состояние строки

`badFields85`:1, `roughIssue87`:3, `before95`:5, `listed95`:6, `listedRough95`:7, `lostLink88`:8, `flags`:9, `valueAt`:15, `passes`:32, `updateLine`:56

### 09-sort.js
Сортировка, поиск и видимость

`sortValue`:1, `sortedIds`:11, `own`:15, `drawHeader`:26, `changeSort`:35, `searchWords`:39, `matchesText`:40, `refresh`:47

### 09-names.js
Имена файлов и расхождения

`names86`:2, `alike`:5, `nameLines86`:10, `line`:13, `problems87`:19, `section`:21, `row`:22, `block`:24, `store`:33, `draw`:48, `takeName86`:79, `editName86`:85, `finish`:92, `fileDelta77`:105, `norm77`:108

### 09-cells.js
Построение ячеек и строк

`cell`:1, `build`:28, `line`:41, `commit`:60

### 09-replace.js
Групповая замена текста

`replaceDrawingText`:1, `invalidate`:64, `enable`:99

### 09-rename.js
Режим имени, переименование и переход к модели

`fileMode70`:1, `rename70`:15, `stem`:19, `locate70`:55

### 09-commands.js
Контекстное меню, заголовки и группировка

`toggle71`:2, `drawingCheckActions133`:8, `action`:13, `fill`:31, `invoke`:46, `list`:66, `openFilter`:108, `clearDrop`:118

### 09-events.js
Правки полей, выбор строк и сворачивание

`set`:1, `redraw`:5, `foldGroup42`:50, `foldCards73`:130

### 09-save.js
Обновление из моделей, закрытие, перечитывание и запись

`dwWrite200`:50, `mine`:51, `own`:110

### 10-tabs-home.js
Открытие и перечитывание чертежей, история

`openDrawings`:1, `openCached130`:24, `reading130`:39, `paintRead130`:46, `confirmDrawings130`:56, `say`:58, `refreshDrawings77`:77, `same`:79, `face`:83

### 10-apply.js
Проверка и применение правок, обновление проекта

`submitReview`:5, `pack`:26, `write200`:46, `chosen200`:60, `tally`:61, `act`:80

### 10-projects.js
Вкладки, архив и домашняя страница

`paintTabs`:5, `stash`:13, `activate`:19, `switchTab`:44, `addProject`:54, `close`:78, `bindTabMove111`:88, `place`:96, `move`:102, `up`:111, `orderTabs111`:127, `closeTab200`:138, `send`:167, `bytes79`:174, `archive79`:175, `watchArchive79`:188, `free`:190, `newTab`:210, `leaveBlank`:221, `hasFiles`:230, `dragOff`:231, `initTabs`:262, `openHome56`:288, `closeHome56`:300, `drawHome56`:304, `loadNext`:311, `pathField76`:334, `homePath76`:339, `bindPick76`:340, `saveHome76`:352, `addHome76`:359, `hint`:361, `editHome56`:369, `editTilePicture121`:388, `setFile`:396, `save`:409, `paste`:437, `bindTileMove56`:487, `clear`:497, `move`:498, `up`:513

### 10-browse.js
Встроенный проводник выбора сборки `pickAssembly113`: домашняя папка, диски, окно Windows как запасной вариант

`browseDialog113`:5, `pickAssembly113`:22, `finish`:26, `error`:28, `current`:29, `draw`:30, `mark`:43, `load`:53, `choose`:62, `pick`:67

### 11-purchases.js
Закупка и выгрузка в Excel

`kind`:2, `inScope`:6, `norm`:13, `normName`:14, `sourceName`:19, `grouped`:20, `unique`:29, `purchaseMode`:48, `showBuy`:59, `get`:64, `buyView`:76, `buildSheet`:97, `walk`:104, `ownerValues`:117, `val`:129, `group`:152, `checked`:157, `info`:170, `excelStyle122`:178, `excelFields122`:180, `color`:182, `readExcel122`:191, `bindExcel122`:192, `excelStyleDialog122`:193

### 12-row-menu.js
Меню строки, удаление компонентов, резервные копии

`fileItem200`:27, `archived200`:32, `byArchive200`:33, `menuIcon200`:34, `dismiss`:36, `openMenu`:39, `showFile200`:91, `exportMenu`:92, `fileMenu200`:97, `inside`:101, `dupActions33`:188, `trashDup33`:197, `rowTrashActions`:218, `removeRow`:229, `backup`:244

### 13-paint-settings.js
Покраска, палитра, расширенные настройки, колонки спецификации

`paintingTab35`:2, `toRgb`:5, `pad`:6, `paint`:7, `collect`:31, `advanced33`:69, `opt`:70, `select`:71, `addRule33`:111, `rules33`:116, `ignored33`:117, `read33`:123, `height33`:161, `currentRa35`:183, `rough33`:190, `signIcon93`:203, `roughBlock93`:204, `bindRough93`:212, `value`:216, `draw`:221, `press`:222, `choose`:232, `raCell35`:246, `suppressed`:252, `other33`:253, `duplicates33`:254, `ownerFilter33`:264, `matchOwner33`:278, `paletteMatch`:282, `by`:284, `swatch33`:291, `paintDialog`:294, `partKey`:308, `tally`:309, `refreshPaint`:314, `specCols33`:344, `specWidths36`:352, `specChoose33`:399, `pdf33Title`:416, `pdf33Settings`:417, `pdfLink33`:423, `style33`:430

### 14-preview.js
Предпросмотр моделей и проекций

`pdfVersion200`:6, `viewKey35`:7, `preview35`:8, `pump36`:18, `active`:26, `embedded36`:41, `next`:43, `free`:49, `previewUrl37`:61, `previewSource37`:64, `display36`:69, `valid`:73, `paint`:75, `sharpSpec111`:112, `dockPosition134`:141, `select`:188, `model36`:202, `text130`:214, `dockDocuments134`:219, `dockAvailable134`:245, `dockPreference134`:253, `dockMode134`:262, `dockPlan134`:278, `paintDock134`:288, `sourceNote200`:302, `showDock36`:316, `load`:354, `updateDock36`:360, `refresh36`:372, `settings36`:378, `change36`:379, `previewOptions41`:384, `rowAt200`:390, `fixMenu200`:403, `linkedMenu200`:408, `specPlaces200`:431, `sign`:432, `specMenu200`:436, `title`:440, `showInSpec200`:446, `light`:464, `on`:466, `sheetMenu200`:476, `previewMenu41`:484, `choose`:489, `root`:490, `options`:507, `apply`:509, `mark`:520, `show`:521, `chooseView`:530, `cancel33`:557, `enter36`:571, `next`:602, `drawFill33`:609, `apply`:613, `shift`:627, `addGrip`:652

### 15-fonts-headers.js
Шрифты, шапки и сворачивание столбцов

`fontColumn38`:6, `fontScope38`:7, `fontChooser38`:11, `appearance38`:16, `foldedColumn38`:25, `toggleColumn38`:26, `gridSide38`:36, `updateHeaders38`:46, `headerColumn38`:94, `columnMenu106`:104

### 16-dock.js
Боковая панель предпросмотра, открытие PDF

`sideChoice39`:3, `viewTitle39`:6, `currentKey39`:11, `loadViewNames39`:17, `fillViewList39`:23, `ownShare200`:37, `panelWidth39`:38, `wait200`:45, `dragBorder200`:46, `apply`:49, `leaveArea200`:110, `wheelRows200`:127, `go`:133, `openPdf39`:158, `horizontalRow41`:166, `depth`:171, `isChild`:172, `indicateRow40`:188, `cursorBody76`:199, `specCurrent200`:226, `arrowRows200`:239, `arrowAt200`:243, `panelSide42`:293, `resizeBoundary42`:296, `hidePreview42`:311, `centerRow200`:319, `followRow42`:326, `specPreview42`:337

### 17-export.js
Листы PDF, экспорт, водяной знак, фильтр по сборке

`pages42`:1, `update`:10, `specs42`:21, `sync`:25, `exported200`:34, `freshPdf200`:45, `onlySpecs200`:60, `mainSpecs42`:61, `scope42`:101, `keys`:104, `export42`:116, `run`:127, `go200`:139, `step130`:167, `filesWin200`:180, `showNew130`:185, `watermark43`:195, `folder43`:216, `external44`:217, `ownerMatch44`:221, `updateOwnerCaption59`:228, `tally`:258, `specPdf43`:271, `paths43`:283, `exportSettings43`:284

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

`mountBars72`:1, `presets`:23, `rank`:38, `outside75`:42, `layers98`:53, `folder111`:64, `print112`:71, `stepBar130`:77, `related`:90, `normalize75`:91, `common200`:106

### 20-position.js
Расчёт положения блоков и привязки

`schedule`:1, `blockLeft`:4, `tableEdges75`:7, `groups75`:20, `arrange75`:22, `snapLeft`:29, `lost200`:51, `position`:56, `split200now`:104, `flag200`:115, `seen200`:116, `fitCommon200`:117, `groups`:123, `over`:124, `place75`:136, `sizeOf`:138, `fit75`:194, `widthOf`:200

### 20-size.js
Размеры панелей и разделители

`resize75`:2, `box`:8, `glued`:11, `put`:21, `divider75`:58, `dropDivider75`:92, `natural75`:93, `height`:94

### 20-drag.js
Построение, перенос кнопок и сохранение раскладки

`rebuild`:1, `end`:50, `plan74`:55, `box`:62, `fits`:83, `preview74`:88, `freeze74`:100, `title`:171, `copy75`:207, `standard75`:210, `scopePreview46`:242

### 21-bar-layouts.js
Снимки расстановки кнопок: готовые и свои, раздел настроек «Кнопки»

`builtinBars75`:2, `at`:5, `table`:6, `after`:7, `sources`:12, `apply`:13, `rare`:14, `barsPanel75`:66, `bindDocOrder110`:72, `draw`:76, `move`:80, `bindBars75`:103, `draw`:111, `row`:113, `save`:127

### 22-materials.js
Окно выбора материала, подключённые библиотеки, раздел настроек «Материалы»

`libs78`:4, `libTitle78`:5, `materialChanges78`:9, `density78`:14, `pickMaterial78`:20, `choose`:38, `show`:46, `load`:56, `go`:73, `materialSearch78`:100, `known`:103, `mark`:104, `show`:109, `search`:117, `materialsPanel78`:168, `bindMaterials78`:173, `drawLibraries78`:191, `about`:198, `row`:199, `saveMaterials78`:205

### 22-material-drop.js
Приём материала, перетащенного из базы крепежа: подсветка и запись в группу ячеек `materialDrop113`

`dropTargets113`:4, `dropMark113`:14, `materialDrop113`:19

### 23-links.js
Красная и зелёная кнопки строк «Структуры», окна проблем и связей, восстановление связей чертежей

`drawings88`:3, `linkedTo88`:7, `lostDocs88`:8, `places88`:10, `linkCount88`:14, `fixed95`:17, `marks88`:23, `splitTitle88`:31, `backText97`:36, `showEdit103`:38, `skipBox113`:47, `bindSkip113`:48, `problems88`:54, `field`:57, `again`:73, `draw`:86, `fixFrom200`:125, `look`:129, `grams200`:140, `drawFacts200`:147, `put`:151, `drawFactsHtml200`:177, `drawFactsPaint200`:186, `drawFactsRead200`:187, `drawFactFix200`:194, `linkGroups88`:208, `line`:210, `file`:211, `state`:212, `group`:213, `bindLinks88`:218, `links88`:236, `copyPaths90`:238, `relink88`:250, `reread200`:260, `repairLinks88`:267, `issues`:272, `layer200`:306, `putLayer200`:310, `setLayer200`:315, `swapLayers200`:324, `syncLayers98`:326, `openLayers200`:334, `drawLayers200`:346, `mountLayers98`:350

### 24-card.js
Карточка объекта: окно со всеми сведениями о компоненте

`card105`:2, `grams`:5, `line`:6, `previous`:9, `input`:10, `field`:14, `reading`:15, `section`:16, `act`:17, `through`:115

### 25-structure.js
Мини-режим и скобки «Структуры», колёсико на «Вхождении», правка имён ПКИ, меню «Копировать / Вставить»

`keepsOpen111`:2, `sections200`:6, `sectionCount200`:7, `word`:11, `shortCode200`:16, `rowSize111`:17, `brackets111`:19, `line`:28, `tick`:29, `overText111`:48, `selectDirect111`:57, `bought111`:69, `ownerOnly111`:70, `ownerSteps111`:75, `stepOwner111`:86, `canRename111`:106, `buyName111`:107, `editBuyName111`:113, `close`:119, `lost`:120, `textField111`:143, `copyField111`:147, `pasteText111`:154

### 26-folder.js
Состояние, навигация и загрузка папок

`inFolder111`:13, `files111Look`:14, `shownCols111`:20, `colWidth111`:21, `fileKind111`:22, `fileIcon111`:23, `fileSize111`:28, `fileTime111`:29, `ctx111`:31, `ask111`:32, `starred111`:33, `upper111`:34, `fileUrl111`:35, `chosen111`:36, `folderMode111`:38, `startFolder111`:64, `refreshFolder111`:77, `goFolder111`:101, `above111`:113, `up111`:118, `home111`:127, `back111`:133, `folderNote111`:144, `doFolder111`:145

### 26-files-view.js
Дерево папок, список, сортировка и предпросмотр

`drawFolder111`:3, `projectPath111`:29, `drawTree111`:35, `row`:38, `walk`:39, `allFiles111`:45, `sorted111`:50, `chips111`:55, `fresh130`:60, `need130`:67, `drawFiles111`:73, `star`:77, `attrs`:78, `head`:86, `showPicture111`:107, `markFiles111`:114, `placeInfo111`:122, `drawInfo111`:132, `pager111`:155, `update`:173

### 26-files-actions.js
Открытие, избранное, буфер обмена, переименование и удаление

`openFile111`:1, `star111`:5, `chooseBase111`:6, `setBase111`:15, `homeItem111`:19, `homeMenu111`:28, `hint`:36, `baseList111`:41, `water111`:44, `skips111`:60, `skipMenu111`:61, `setSkips111`:66, `drawSkips111`:71, `skipFolders111`:77, `makeFolder111`:94, `renameFile111`:102, `clip111`:132, `paste111`:137, `plural130`:152, `moveTo130`:153, `undoMove130`:162, `deleteFiles111`:175

### 26-step.js
Импорт STEP и выбор папки

`stepToPart111`:2, `row`:7, `isStep111`:31

### 26-files-menu.js
Меню, мышь и клавиатура

`fileMenu111`:1, `view111`:11, `bindFolder111`:12, `sortBy`:15, `bindBand111`:93, `allowed`:105, `light`:106, `finish`:107, `esc130`:112, `move`:113, `up`:138, `at`:149, `update`:153, `move`:174, `up`:180, `bindInfoSplit111`:202, `bindColumns111`:216, `columnsMenu111`:246, `pick111`:252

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

`tip129`:75

### 30-typo130.js
—

`typoLook130`:7, `typoDistance130`:9, `typoForm130`:25, `typoCase130`:30, `typoScan130`:32, `best`:45, `typoFix130`:76, `typoSkip130`:80, `typoFields130`:85

### 31-state130.js
—

`state130`:12, `shown`:15, `set`:18, `later`:29

### 32-checks130.js
—

`off130`:30, `decimalLook130`:35, `decimalRuns130`:37, `decimalWords130`:41, `n`:42, `decimalRules130`:46, `decimal130`:61, `checksFields130`:62, `row`:63, `group`:64, `bindChecks130`:76, `show`:78, `readChecks130`:89

### 33-spec-editor.js
—

`selectedAssembly150`:8, `format150`:20, `assemblyDrawing150`:25, `plain150`:27, `wrap150`:29, `sectionNo150`:30, `parts150`:33, `match150`:34, `links150`:36, `kind150`:46, `fill150`:54, `keepOwn200`:81, `fillKeep200`:90, `draft150`:115, `persist150`:133, `mutate150`:136, `root150`:146, `remount150`:147, `showSpecEditor150`:148, `undoStep200`:167, `renumber200`:174, `fillSheet200`:180, `commands150`:181, `dropped200`:188, `needsRow200`:190, `addMissing150`:192, `mountEditor150`:196, `status150`:236, `at150`:246, `fit150`:247, `lines150`:262, `push`:265, `pending150`:285, `sectionToTree200`:308, `moveSection200`:328, `cellToTree200`:337, `treeValue200`:353, `sheetMapped200`:365, `to`:366, `follow`:368, `healRows200`:382, `heal`:384, `sheetBack200`:404, `putTree200`:423, `treeFollow200`:429, `undoSheet200`:443, `acceptPending150`:449, `settle150`:453, `line150`:469, `pendingTitle150`:509, `name`:510, `fitCell150`:519, `fitSheet150`:536, `run`:542, `sheets150`:546, `drawSheet150`:563, `drawSources150`:586, `onSheet150`:620, `inBranch150`:621, `dockSheet150`:622, `componentHl150`:652, `sheetButton150`:664, `host`:665, `closeDock150`:677, `mountDock150`:689, `clearTree150`:717, `treeMarks150`:721, `sheetText150`:741, `highlight150`:746, `paintHl150`:757, `hover150`:775, `insert150`:843, `clearDrop150`:942, `emptyPlace200`:947, `real`:950, `row`:954

### 34-spec-check.js
—

`ownList200`:4, `specCheck160`:5

### 35-spec-card.js
—

`filePlace200`:5, `cardFile200`:9, `cardForm200`:14, `cardSheets200`:19, `cardRows200`:26, `specCardBody170`:35, `kind`:36, `offer`:41, `specCard170`:58, `mine`:60, `bindCard170`:73, `bindStamp200`:85, `patch`:88, `check`:89

### 36-sb-drawing.js
—

`showDrawing180`:7, `load180`:34, `current`:37, `positions180`:53, `at`:55, `draw180`:61, `sheetHtml200`:72, `layout180`:77, `fitDrawing180`:84, `most`:85, `zoom180`:88, `paintLeaders180`:94, `leaderHl180`:129, `text200`:138, `ties200`:139, `litBy200`:157, `loadKeys200`:159, `keysFor200`:172, `componentOf200`:179, `goLeader200`:181, `showPart200`:204, `litLeaders200`:209, `count200`:213, `atLeader200`:224, `hideDockDrawing180`:267, `dockSb200`:268, `sbCurrent200`:292, `barOf200`:307

### 37-remarks.js
—

`structureRemarks181`:7, `drawingRemarks181`:17, `specList181`:29, `specCount181`:38, `count181`:39, `placeRemarks200`:63, `foldRemarks200`:73, `closeRemarks200`:74, `showRemarks181`:109, `name`:112, `block`:113, `runSpec181`:150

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

`newStrip200`:17, `stripRoot190`:21, `treeInside200`:30, `hasSheet200`:35, `stripOne200`:36, `stripPages190`:37, `sb`:40, `stripHeight190`:88, `stripPageHeight190`:90, `stripSeen200`:92, `stripAt190`:97, `stripMount190`:104, `to`:173, `resized`:188, `stripPaint190`:246, `stripTitle200`:258, `stripBuild190`:259, `stripWiden200`:274, `stripGo190`:283, `stripCurrent190`:292, `stripLens200`:312, `stripFresh200`:318, `label`:325, `here`:329, `stripSettle190`:357, `specRow200`:371, `stripRowFirst200`:374, `stripMove200`:384, `go`:387, `stripTreeLater200`:398, `stripTree190`:403, `findRow`:408, `stripRow190`:426, `stripSpec200`:439, `stripZoom190`:447, `hideStrip190`:467, `stripModel200`:477, `stripView200`:478, `stripDark200`:495, `stripMarks200`:510, `lookChip200`:514, `dockStrip190`:542, `dockOwnStrip200`:549, `stripFollow200`:569, `stripSb190`:586, `stripSbLabel200`:589, `stripLeaders190`:597, `stripPlace190`:621, `stripPlaceAll190`:628, `stripMark190`:630, `stripNear190`:638, `stripLead190`:649

### 79-two-strips200.js
—

`stripOf200`:17, `baseView200`:18, `homeView200`:20, `twoStrips200`:21, `stripNo200`:23, `sbShown200`:24, `secondStrip200`:25, `keepLook200`:26, `sbMode200`:28, `sbChips200`:42, `sbFilter200`:48, `setStrip200`:60, `inStrip200`:73, `stripFind200`:78, `enterStrip200`:82, `stripEvent200`:83, `keep`:97, `both`:106, `sheetLeaves200`:118, `settleStrips200`:120, `aloneStrip200`:134, `stripKeep200`:147, `liveTake200`:162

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

`noticeCell200`:4, `noticeText200`:5, `noticeField200`:7, `noticePrint200`:12, `openNotice200`:20, `where`:25, `file`:26, `draw`:27, `alive`:51, `run`:52, `open`:58, `ask`:59, `noticeOfField200`:78

### 84-dot-key200.js
—

`dotHtml200`:8, `dotKey200`:9, `sideTurn200`:31, `docKey200`:45, `docRest200`:46, `docNow200`:47, `docGo200`:51, `dropDocAim200`:65, `docSb200`:85, `same`:92

### 85-pair200.js
—

`isSb200`:6, `pairOwner200`:7, `pairState200`:11, `pairSay200`:38, `pairAct200`:42, `fileShown200`:52, `filePair200`:60, `fileHtml200`:73, `fileLine200`:78

### 86-notice-journal200.js
—

`journal200`:6, `journalLive200`:12, `journalLoad200`:13, `journalOwner200`:22, `journalState200`:23, `journalItem200`:27, `button`:29, `doc`:32, `journalPaint200`:39, `journalAct200`:57, `say`:60

### 87-motion200.js
—

`fadeStop200`:5, `fadeArm200`:7, `picture`:12, `live`:19, `out`:20, `sayFresh200`:37, `text`:38

### 88-notice-groups200.js
—

`izvDocs200`:6, `izvTake200`:7, `izvOf200`:9, `add`:14, `izmDone200`:22, `izmState200`:28, `izmText200`:32, `izmCell200`:33, `izvPaintCells200`:39, `izvRowsOn200`:45, `izvRepaint200`:46, `izvNeed200`:51, `live`:57, `noticeRows200`:71, `izvCreate200`:96, `izvShell200`:111, `izvTabs200`:116, `tab`:118, `izvLive200`:122, `izvOpen200`:123, `izvEdit200`:136, `izvPaint200`:142, `doc`:147, `item`:148, `izvFind200`:161, `izvSay200`:162, `izvSave200`:168, `izvCopy200`:178, `izvMove200`:179, `izvBind200`:186, `marks`:231

### 89-record200.js
—

`plainText200`:11, `oneLine200`:12, `carries200`:15, `recordIndex200`:22, `places200`:31, `put`:35, `clashes200`:74, `recordWhere200`:75, `clashTip200`:76, `recordJudge200`:77, `recordPaint200`:87, `recordAsk200`:99, `recordTake200`:116, `recordStale200`:124, `recordQuick200`:132, `recordCatchUp200`:138, `recordNews200`:156, `recordEdits200`:165, `recordHtml200`:166, `state`:173, `recordBox200`:180, `recordCheck200`:190, `stampWith200`:211, `recordWrite200`:217, `recordGo200`:239, `applyModels200`:252, `pack`:256, `to`:258, `paperStop200`:268, `stampCore200`:278, `stampOwn200`:289, `stampLone200`:303, `stampOwnHtml200`:308, `stampModels200`:312, `unfinished200`:325

### 90-graph200.js
—

`graphHtml200`:5, `on`:6, `line`:8, `part`:13, `graphInto200`:19, `draw`:22, `webHue200`:37, `webKey200`:44, `webWaitOf200`:45, `webStamps200`:50, `webJobs200`:57, `whyOf200`:77, `graphAct200`:86, `pdfMenu200`:93, `scope`:95, `item`:96, `pdfAsk200`:101, `kindOf`:105, `lines`:107, `count`:116, `bondOf200`:124, `add`:127, `names`:128, `graphType200`:157, `graphBadge200`:158, `tickHtml200`:164, `graphLegend200`:169, `graphAt200`:182, `placeGraph200`:183, `say`:189, `foldGraph200`:193, `closeGraph200`:194, `showGraph200`:231, `webName200`:238, `webAt200`:239, `trail200`:242, `trailGo200`:249, `step`:250, `graphBack200`:257, `way200`:269, `lostGraph200`:280, `openGraph200`:292, `graphPick200`:304, `webWinLoad200`:305, `webWinSync200`:327, `webMount200`:346, `was`:365, `edited`:380, `stampsOf`:381, `touchedKeys`:384, `act`:385, `next`:391, `tying`:401, `tagsOf`:403, `huesOf`:414, `hueNode`:415, `wire`:417, `rowOf`:426, `fieldHtml`:429, `inSpecNow`:435, `propsHtml`:437, `flat`:438, `moreHtml`:443, `signs`:452, `whys`:454, `paperHtml`:474, `ghostHtml`:476, `meHtml`:482, `oldPdf`:493, `nodeHtml`:494, `el`:509, `seen`:510, `place`:515, `late`:522, `paint`:532, `commit`:603, `refill`:608, `again`:627, `away`:628, `quick`:631, `canTie`:643, `tie`:644, `unput`:645, `take`:647, `fix`:648, `put`:650, `model`:652, `mend`:676, `from`:679, `run`:688, `read`:697, `pdf`:705, `go`:706, `write`:711, `see`:752, `attach`:760, `seeNode`:761, `has`:765, `redOf`:778, `to`:784, `holdGraph200`:830, `webPanel200`:831, `webCenter200`:872, `filesText200`:888

### 91-spec-graph200.js
—

`specObject200`:4, `showSpecGraph200`:5, `specWinLoad200`:6, `specMount200`:20, `line`:24, `file`:25, `where`:27, `part`:32, `tie`:38, `tieOf`:53, `rowHtml`:61, `lostIn`:66, `field`:73, `sum`:75, `grip`:87, `patch`:100, `paint`:101, `again`:111, `run`:112, `link`:121, `pdf`:123, `go`:125, `see`:137

### 92-graph-pick200.js
—

`graphSee200`:5, `stripShows200`:31

### 93-datasheet200.js
—

`sheetable200`:2, `pdfTarget200`:4, `pdfOnly200`:9, `pdfLight200`:11, `dropDatasheet200`:12, `datasheet200`:19, `pickDatasheet200`:32

### 94-source200.js
—

`torn200`:6, `tornBad200`:18, `tornIssues200`:20, `tieAsk200`:32, `tieWrite200`:44, `tornAll200`:61, `tornCount200`:84, `tieAll200`:85, `line`:89, `partLine`:90, `block`:91, `on`:98, `tieDraws200`:104

### 95-watch200.js
—

`watchSay200`:20, `watchStop200`:21, `no`:24, `watchCard200`:63, `watchOpen200`:64, `watchTurn200`:78, `watchWrites200`:90, `watchPaint200`:99, `hit`:102

### 96-menus200.js
—

`menuItem200`:36, `menuHidden200`:37, `menuGroupOrder200`:39, `menuOwn200`:63, `menuAdded200`:64, `menuMine200`:65, `menuLine200`:67, `menuShown200`:69, `menuOrder200`:71, `menuKind200`:81, `menuTidy200`:82, `menuGear200`:102, `menusPanel200`:111, `menuBlocks200`:118, `drawMenus200`:122, `move`:125, `drop`:126, `moveMenu200`:137, `moveGroup200`:147, `bindMenus200`:152, `clear`:158, `see`:159, `find`:213, `saveMenus200`:218

### 43-view190.js
—

`viewMount190`:7, `lookShown200`:76, `lookKey200`:77, `lookRange200`:78, `lookWalk200`:84, `lookTick200`:95, `lookTicked200`:102, `lookTicks200`:103, `lookListed200`:113, `lookScope200`:117, `stem`:119, `lookExport200`:134, `lookDone200`:141, `same`:148, `showLookPdf200`:153, `viewRoots190`:160, `branchHasDrawings190`:167, `code190`:172, `viewList190`:174, `seek190`:189, `viewFilter190`:190, `viewMark190`:205, `view190Toggle`:216, `lookSpace200`:252

### 44-rules190.js
—

`rulesOf190`:15, `ruleOff190`:22, `setRule190`:27, `sbOff190`:36, `ruleBox190`:43, `row`:47, `part`:48, `bindRules190`:55

### 45-pins190.js
—

`pinCols190`:6, `togglePin190`:15, `placePins190`:20, `sidePins200`:24, `watchPins190`:55

### 46-equal190.js
—

`halfViews190`:14, `pairFits190`:29, `pairOther190`:30, `halfDock190`:31, `head`:49, `which`:80, `activeHalf190`:112, `layoutHalves190`:125, `syncHalves190`:146, `go`:150, `fill`:156, `assemblyOf190`:173, `halfView200`:183, `shownViews200`:188, `moveViews200`:196, `mirrorShare200`:214, `chooseView190`:223, `pickView200`:280, `stepView190`:282, `showAssembly190`:290, `needTree190`:302, `pairRow190`:311, `pairShow190`:320, `pairFollow190`:327, `pairDock190`:334, `highlightRow190`:351

### 47-panels200.js
—

`hosted200`:5, `viewWinView200`:7, `winDock200`:9, `hostOf200`:16, `drawShown200`:23, `hostPanels200`:26, `lightDraw200`:53, `lightFolder200`:58, `focus200`:64, `top`:72, `loadPanels200`:84, `wholePanel200`:106, `toggleFiles200`:113, `decimal200`:121, `toggleDecimal200`:127, `followDraw200`:154, `markDraw200`:171, `viewOff200`:194, `pagesShown200`:201, `openPage200`:202, `openViews200`:212, `showDoc200`:247, `stem`:252, `show`:253

### 48-spec-notes200.js
—

`treeArea200`:8, `drawArea200`:21, `narrows200`:24, `home200`:26, `setTree200`:38, `setDraw200`:44, `aimTree200`:51, `admit200`:59, `aimDraw200`:61, `chooseArea200`:68, `chooseRoot200`:69, `headerRoot200`:81, `isoBadge200`:94, `headParts200`:102, `headAlone200`:103, `isolateHead200`:106, `switchOnly200`:130, `syncPaths200`:144, `specNote200`:180, `noteEdit200`:181, `loadNotes200`:182, `live`:190, `paintNotes200`:217

### 49-find200.js
—

`findText200`:8, `findChips200`:9, `chipsWork200`:12, `remarkText200`:14, `ownText200`:18, `findIn200`:20, `where200`:26, `rowHit200`:30, `stripHit200`:32, `drawModels200`:37, `drawChip200`:42, `drawWhere200`:49, `half`:64, `dropAim200`:102, `aimView200`:106, `showChips200`:132, `drawChipPop200`:143, `setFind200`:151, `applyFind200`:159, `pickChip200`:168, `clearFind200`:184, `stripAgain200`:192, `findDock200`:201, `foundEls200`:202, `paintFind200`:231, `nextFind200`:240, `syncFinds200`:267, `sbHalf200`:297, `docHalf200`:298, `spButton200`:299, `drawChipSet200`:335, `openChips200`:343, `saveChips200`:351, `move`:363, `dropChip200`:371, `say`:378, `drawModel200`:400, `drawNote200`:404, `noteRow200`:408, `paintDrawNotes200`:420

### 50-block200.js
—

`blockOn200`:8, `bracketOn200`:9, `treeBlock200`:10, `inside`:16, `drawBlock200`:19, `depth`:22, `fitBlock200`:34, `frameBlock200`:41, `paintBlocks200`:62, `go`:65

### 51-two200.js
—

`panel200`:15, `twoPanel200`:16, `twoOn200`:17, `sides200`:18, `toolSide200`:19, `openAll200`:21, `takeState200`:25, `putState200`:28, `setSide200`:33, `inSide200`:38, `adopt200`:46, `twoState200`:64, `render`:69, `renderOwn200`:78, `repaint200`:84, `laterSide200`:94, `go`:98, `sync`:106, `size`:111, `standIn200`:118, `treeTools200`:119, `followSide200`:132, `line`:137, `chooseHalf200`:149, `alone200`:155, `enter200`:164, `twin`:186, `look2`:193, `keep`:204

### 52-sheet200.js
—

`natural200`:12, `svgText200`:14, `svgForm200`:23, `line`:24, `formPage200`:28, `stampCell200`:39, `stampOn200`:44, `stampKeys200`:45, `stampPrint200`:46, `stampValue200`:47, `flat200`:48, `stampDiff200`:50, `stampInk200`:58, `stampField200`:66, `stampName200`:75, `wrapName200`:81, `frame150`:89, `place`:91, `field`:92, `cell200`:99, `rowsKey200`:100, `bare200`:101, `spwRows200`:103, `asPrinted200`:127, `shape200`:129, `sameStamp200`:130, `printGaps200`:133, `draftPlace200`:157, `keptGaps200`:168, `printedLines200`:185, `gaps200`:200, `placeRow200`:210, `base200`:221, `rebase200`:223, `print200`:255, `noteSheet200`:302, `takePrint200`:317, `sheetText200`:325, `drop`:328, `stampDrafts200`:333, `reviewCount200`:345, `askStamps200`:350, `title`:352, `writeStamps200`:365, `writeStamp200`:384, `staleSpec200`:394, `firstDrawing200`:401, `first200`:407, `loadFirst200`:408, `paintFirst200`:425, `askFirst200`:433, `write`:435, `documents200`:444, `drawKey200`:454, `documentHl200`:455

### 53-templates200.js
—

`dir200`:5, `templatesPanel200`:6, `row`:7, `templateFields200`:12, `checkTemplates200`:13, `bindTemplates200`:27, `near`:28, `saveTemplates200`:43, `formDialog200`:47, `askForm200`:60, `applyForm200`:64, `noForm200`:77

### 54-spec-issues200.js
—

`loadOrigin200`:5, `originRows200`:16, `eq`:18, `originIssues200`:27, `loadIssues200`:39, `issueRows200`:56, `ownIssues200`:58, `listIssues200`:61, `paintIssues200`:73, `goIssue200`:93, `askAttach200`:103, `unsaved200`:115, `closeDoc200`:120, `attachDrawings200`:130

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

`showHelp200`:104

### 63-zones200.js
—

`zonesOn200`:12, `zoneRead200`:14, `zoneTake200`:15, `zonesLoad200`:35, `same`:40, `zoneSure200`:51, `zoneReadAll200`:69, `specs`:71, `zoneRow200`:84, `stem`:88, `zoneCodes200`:93, `zoneAll200`:98, `zoneIssues200`:130, `zoneRects200`:132, `count`:139, `zoneText200`:143, `zonePage200`:147, `specPaint200`:166, `zonesPaint200`:179, `zonePending200`:187, `zoneWrong200`:188, `zoneBar200`:197, `specsUnread200`:217, `specSay200`:222, `say`:224, `zoneJump200`:231, `zoneClose200`:239, `zoneSet200`:240, `zonePlace200`:247, `zoneEdit200`:253, `typed`:284, `done`:285, `zoneWhy200`:304, `zoneClick200`:317, `zoneSave200`:330, `show`:334, `zoneWrite200`:344, `zoneExport200`:400, `zonePdf200`:410, `zoneUndo200`:418, `historyBack200`:428, `zoneSwitch200`:445, `zoneMount200`:452, `open`:483, `zoneCurrent200`:500

### 64-spec-zones200.js
—

`specPage200`:7, `specEntry200`:13, `specLoad200`:23, `specPairs200`:39, `specSlot200`:49, `specIssues200`:59, `specIssuesOf200`:60, `add`:63, `specOld200`:86, `face`:88, `specZones200`:91, `specOpen200`:95, `specFix200`:115, `specGo200`:116

### 65-drawing-window200.js
—

`isDrawing200`:5, `drawingKey200`:6, `drawingOf200`:11, `drawingPdf200`:12, `archivePdf200`:17, `drawingWindow200`:18, `drawingList200`:57, `drawingAct200`:58, `drawingLoad200`:69, `drawingWide200`:89, `drawingSay200`:90, `drawingBar200`:91, `drawingPicture200`:98, `drawingFine200`:108, `drawingSize200`:115, `drawingFit200`:122, `drawingZoom200`:123, `drawingRelease200`:142

### 66-hover200.js
—

`hoverDrawings200`:5, `hoverPlaces200`:9, `hoverUids200`:14, `hoverPaint200`:22, `hoverScroll200`:45, `hoverNow200`:60, `lit`:69

### 67-skips200.js
—

`skipOn200`:4, `drawSign200`:5, `roughSign200`:7, `roughTip200`:8, `typoSign200`:9, `posSign200`:10, `codeSign200`:11, `specSign200`:12, `skipsHere200`:14, `skipSet200`:17, `skipsPaint200`:27, `skipShort200`:33, `skipItems200`:35

### 68-places200.js
—

`specReady200`:5, `fitSheet200`:7, `specHit200`:8, `placeStem200`:12, `pictureSheet200`:14, `pictureLeads200`:34, `docPlace200`:43, `placeAt200`:50, `act`:68, `printedAt200`:87, `specMiss200`:96, `wait`:104, `rowUids200`:127, `pickRow200`:128, `pickStrip200`:134, `pickPicture200`:142, `placeShow200`:147

### 71-spec-documents200.js
—

`specDocRef200`:3, `sheetDocRef200`:6, `specDocStatus200`:10, `specDocOne200`:26, `closeSpecDoc200`:32, `backSpecDoc200`:39, `specDocHost200`:44, `specDocHover200`:51, `specDocPreview200`:55, `resize`:74, `current`:86, `paint`:93, `step`:105, `specDocActions200`:115, `active`:123, `open`:125, `reveal`:126, `show`:127, `choose`:128, `item`:143, `specDocPick200`:161, `paint`:168, `specDocEditMenu200`:179, `stillHere`:181, `send`:182, `failed`:183, `confirm`:184, `chooseFile`:205, `existing`:214, `redraw`:219, `again`:226, `convert`:232, `blocked`:244

### 72-tools200.js
—

`press200`:12, `toolKind200`:42, `toolPrefs200`:43, `keepTools200`:53, `splitBars200`:58, `cellOf`:69, `viewOf`:70, `marks`:93, `target`:100, `runTool200`:123, `toolAt200`:130, `toolName200`:138, `moreTools200`:139, `offTool200`:144, `toolMenu200`:145, `syncTools200`:160, `go`:163, `drawHalfTools200`:166, `pressHalfTool200`:184, `drawTools200`:189, `fitTools200`:217

### 73-spaces200.js
—

`spacesOn200`:18, `spaceView200`:19, `spacePair200`:21, `samePair200`:22, `spaces200`:23, `activeSpace200`:32, `spaceMoved200`:33, `copy200`:34, `equal200`:35, `takeSpace200`:37, `leaveSpace200`:47, `factoryKept200`:53, `putSpace200`:61, `putPair200`:104, `goSpace200`:112, `syncSpaces200`:145, `fitSpaces200`:160, `freeName200`:168, `nameSpace200`:169, `newSpace200`:177, `moveSpace200`:188, `spaceMenu200`:194, `allSpaces200`:220, `switchSpaces200`:225, `of`:238, `clear`:246

### 74-paper200.js
—

`fileTips200`:8, `name`:9, `fileSwitch200`:19, `swapSheets200`:30, `leafPaper200`:53, `now`:54, `put`:57

### 75-links200.js
—

`links200`:8, `linksAgain200`:14, `linksLive200`:18, `linksSpec200`:19, `linksAges200`:30, `linksChoose200`:43, `linksIssue200`:52, `linksList200`:53, `add`:55, `linksPaint200`:85, `card`:87, `linksForm200`:98, `linksOffers200`:104, `linksFiles200`:109, `linksNote200`:116, `linksAct200`:123, `linksAttach200`:140, `after`:143

### 76-spec-live200.js
—

`livePage200`:11, `liveWant200`:12, `liveOn200`:16, `liveSheets200`:18, `specLive200`:20, `liveLabel200`:34, `liveMount200`:38, `specHint200`:55, `livePlace200`:67, `liveCommit200`:80, `liveClose200`:84, `liveCount200`:95, `liveRebuild200`:100, `liveSwitch200`:108, `liveHold200`:110, `liveBack200`:112, `sheetSee200`:119, `sheetPick200`:127, `liveCell200`:128, `liveFind200`:129, `liveFocus200`:136, `liveDrawn200`:143, `liveOther200`:148, `liveOpen200`:154, `liveFromPdf200`:162, `liveAim200`:169, `livePass200`:191, `liveRow200`:199, `liveKeys200`:200, `liveBind200`:225, `livePop200`:260, `liveIssue200`:274, `liveEntry200`:285, `liveEdits200`:288, `liveMissing200`:296, `liveActs200`:297, `b`:299, `liveAct200`:307, `partEdits200`:325, `packPart200`:332, `partText200`:333, `writeParts200`:339, `before`:344, `to`:354, `liveWrite200`:359, `sheetWrite200`:365, `title`:386, `sheetOwn200`:400, `liveRun200`:410, `wrote`:413, `done`:414, `next`:429, `livePdf200`:434, `livePdfAgain200`:450, `go`:451

### 77-mouse200.js
—

`mouseList200`:11, `mouseAct200`:12, `mouseOn200`:18, `mouseKey200`:19, `mouseMode200`:20, `mouseCard200`:21, `lensCursor200`:29, `fillMouse200`:30, `readMouse200`:37, `firstOf200`:48, `stripDoc200`:50, `stripLeaves200`:58, `stripSheets200`:62, `mouseNotch200`:71, `pageUnder200`:82, `freePlace200`:87, `paperRect200`:101, `edge200`:111, `past`:113, `rowSheet200`:119, `stripNext200`:131, `freeClick200`:142, `mouseMount200`:150, `mouseCursor200`:183, `hintLines200`:193, `modelZoom200`:201

### 78-release200.js
—

`stemOf200`:3, `drawOwners200`:6, `pdfSource200`:11, `releaseGo200`:18, `releaseRemarks200`:33, `remarkWord200`:54, `releaseAsk200`:56, `releasePdfs200`:75

### 97-view-window200.js
—

`viewAt200`:12, `viewBody200`:13, `placeViewWin200`:14, `say`:31, `showWinStrip200`:35, `liftStrip200`:41, `of`:43, `backStrip200`:51, `closeViewWin200`:56, `openViewWin200`:66, `fold`:92, `winBar200`:124, `winSheet200`:125, `winAssembly200`:126, `winDocs200`:127, `winDoc200`:134, `winTurn200`:148

### 98-small200.js
—

`follow200`:20, `later`:24, `openSmall200`:40, `take`:67, `draw`:68, `keep`:73, `show`:74

### 99-half-export200.js
—

`at`:18, `outCount200`:38, `outSay200`:39, `outRows200`:45, `outName200`:46, `outFile200`:47, `outWhat200`:49, `pdfs`:51, `own`:81, `outRun200`:87, `outPdfMenu200`:99, `outMore200`:103

### 99-draw-graph200.js
—

`drawObject200`:5, `paperOf200`:7, `isPaper200`:11, `paperHas200`:12, `drawRead200`:14, `drawWinLoad200`:19, `drawGraphs200`:33, `drawMount200`:35, `row`:40, `print`:42, `line`:47, `part`:48, `field`:54, `meHtml`:61, `levels`:67, `node`:78, `worst`:79, `modelHtml`:80, `specHtml`:86, `othersHtml`:91, `ghost`:97, `bar`:113, `draw`:121, `again`:133, `run`:134, `goOf`:140, `see`:141

### 99-view-row200.js
—

`rowOn200`:6, `rowSet200`:8, `rowTick200`:14, `rowOf200`:17, `stripTop200`:18, `rowWrap200`:20, `rowHere200`:39, `at`:44, `far`:49, `rowShow200`:53, `rowNear200`:59, `rowSize200`:61, `rowPicture200`:70, `rowJust200`:78, `rowClick200`:80, `rowKey200`:93, `rowZoom200`:103, `rowSync200`:112

## CSS: `src/ui/css`

Подключаются по порядку номеров, поздние перекрывают ранние. Стили одного элемента бывают в нескольких файлах — ищи селектор Grep по всей папке.

`01-base.css`, `02-drawings.css`, `03-settings-paint.css`, `04-preview-specs.css`, `05-tree-viewer.css`, `06-edits-home.css`, `07-drawing-tree.css`, `08-owner-filter.css`, `09-viewer.css`, `10-toolbar-align.css`, `11-toolbar-blocks.css`, `12-panels-types.css`, `13-toolbars-compact.css`, `14-settings.css`, `15-materials.css`, `16-modes-pairs.css`, `17-card.css`, `18-structure.css`, `19-folder-look.css`, `19-folder.css`, `20-browse.css`, `21-material-drop.css`, `21-spec-editor.css`, `22-halves.css`, `23-sections200.css`, `24-motion200.css`, `24-small200.css`, `25-notices200.css`, `26-view-bar200.css`, `27-buttons200.css`, `28-half-export200.css`, `29-themes200.css`, `30-view-row200.css`
