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
| Структура | 05-view.js:72 | render · 51-two200.js:69 | — | — |
| Дерево / список | 05-view.js:73 | syncView74 · 05-view.js:65 | — | — |
| Спецификация | 01-core.js:448 | specSwitch · 01-core.js:305 | — | — |
| Крепёж | 11-purchases.js:55 | purchaseMode · 11-purchases.js:48 | — | — |
| ПКИ | 11-purchases.js:57 | purchaseMode · 11-purchases.js:48 | — | — |
| Чертежи | 10-tabs-home.js:93 | openDrawings · 10-tabs-home.js:1 | /cdw | cdw_action · `14-drawings.py`:90 |
| Применить и обновить | 09-save.js:44 | drawPatch · 08-drawings-base.js:65 | /cdw | cdw_action · `14-drawings.py`:90 |
| Закрыть чертежи | 09-save.js:14 | — | /cdw | cdw_action · `14-drawings.py`:90 |
| Заменить текст | 09-replace.js:114 | replaceDrawingText · 09-replace.js:1 | /cdw | cdw_action · `14-drawings.py`:90 |
| Применить изменения | 10-apply.js:74 | submitReview · 10-apply.js:5 | /apply | apply_changes · `11-apply-changes.py`:4 |
| PDF | 17-export.js:157 | export42 · 17-export.js:114 | /export | export · `08-export-pdf.py`:139 |
| Открыть модель из структуры | 05-open.js:9 | openFile · 05-open.js:4 | /open/… | open_for_edit · `03-kompas.py`:33 |
| Открыть модель из папки | 26-files-actions.js:3 | openFile111 · 26-files-actions.js:1 | /files111 | open_for_edit · `03-kompas.py`:33 |
| Изменить компонент | 19-component-dialogs.js:22 | changeDialog46 · 19-component-dialogs.js:1 | /change46 | change46 · `17-replace-component.py`:156 |
| Проверить свойства | 10-apply.js:28 | submitReview · 10-apply.js:5 | /preflight | preflight · `12-excel-history.py`:182 |
| Папка проекта | 26-folder.js:72 | folderMode111 · 26-folder.js:38 | /files111 | files_action · `19-storage.py`:1 |
| Вставить / переместить | 26-files-actions.js:143 | paste111 · 26-files-actions.js:137 | /files111 | files_action · `19-storage.py`:1 |
| STEP в деталь | 26-step.js:18 | stepToPart111 · 26-step.js:2 | /files111 | step_action · `19-step.py`:23 |
| Вверх / В проект | 26-files-menu.js:22 | up111 · 26-folder.js:118 | /files111 | files_folder · `19-folder.py`:44 |
| PDF + знак в папке проекта | 26-files-menu.js:26 | water111 · 26-files-actions.js:44 | /files111 | watermark42 · `08-export-pdf.py`:1 |
| Страницы PDF в папке проекта | 26-files-look.js:85 | pager111 · 26-files-view.js:155 | /files111 | files_action · `19-storage.py`:1 |
| Открыть проект из проводника | 10-projects.js:200 | pickAssembly113 · 10-browse.js:22 | /home56 | browse_action · `26-browse.py`:14 |
| Сделать папку домашней | 10-browse.js:90 | pickAssembly113 · 10-browse.js:22 | /home56 | browse_action · `26-browse.py`:14 |

## Запросы интерфейса

Интерфейс вызывает `request('/адрес', параметры)` → `Handler.do_POST` → `operation()` в `20-operation.py`.

| Адрес | Функция Python | Файл | Откуда вызывается (JS) |
| --- | --- | --- | --- |
| `/links112` | `links_next` | `08-export-pdf.py`:70 | 07-requests-files.js |
| `/home56` | `home_action` | `26-home.py`:59 | 10-browse.js, 10-projects.js, 26-files-actions.js |
| `/clipboard` | `clipboard_text` | `19-thumbs.py`:29 | 25-structure.js |
| `/files111` | `files_action` | `19-storage.py`:1 | 26-folder.js, 38-tree-search.js |
| `/specPreview` | `spec_preview` | `18-spec-preview.py`:11 | 14-preview.js, 26-files-look.js, 42-strip190.js, 65-drawing-window200.js, 75-links200.js |
| `/spwSheet200` | `spw_sheet200` | `18-spw-sheet.py`:150 | 52-sheet200.js, 64-spec-zones200.js |
| `/spwStamp200` | `spw_stamp200` | `18-spw-stamp.py`:131 | 52-sheet200.js, 53-templates200.js |
| `/sheetPdf200` | `sheet_pdf200` | `18-sheet-pdf.py`:47 | 56-sheet-pdf200.js |
| `/closeDoc200` | `close_doc200` | `03-kompas.py`:17 | 54-spec-issues200.js |
| `/specNumber200` | `spec_number200` | `18-spec-number.py`:178 | 55-number200.js, 76-spec-live200.js |
| `/specFormats200` | `spec_formats200` | `18-spec-format.py`:90 | 54-spec-issues200.js, 75-links200.js |
| `/specDocuments200` | `spec_documents200` | `18-spec-format.py`:291 | 71-spec-documents200.js |
| `/specOrigin200` | `spec_origin200` | `18-spec-origin.py`:80 | 54-spec-issues200.js |
| `/templates200` | `templates_action200` | `18-spw-stamp.py`:99 | 53-templates200.js |
| `/project79` | `project_action` | `25-archive.py`:61 | 10-projects.js |
| `/change46` | `change46` | `17-replace-component.py`:156 | 19-component-dialogs.js |
| `/repair45` | `repair45` | `16-repair.py`:5 | 23-links.js |
| `/views` | `custom_views` | `15-projections.py`:136 | 16-dock.js |
| `/projection` | `projection35` | `15-projections.py`:151 | 14-preview.js |
| `/savePalette` | `save_palette35` | `15-projections.py`:222 | 13-paint-settings.js |
| `/preflight` | `preflight` | `12-excel-history.py`:182 | 10-apply.js |
| `/materials` | `material_action` | `09-materials.py`:170 | 22-materials.js |
| `/history` | `history_action` | `12-excel-history.py`:121 | 10-tabs-home.js, 63-zones200.js |
| `/cdw` | `cdw_action` | `14-drawings.py`:90 | 08-drawings-base.js, 09-commands.js, 09-replace.js, 09-save.js, 10-tabs-home.js, 63-zones200.js |
| `/prefs` | `prefs_save` | `04-notes-prefs.py`:126 | 01-core.js |
| `/notes` | `note_action` | `04-notes-prefs.py`:69 | 01-core.js, 49-find200.js |
| `/tabs` | `tabs_action` | `27-tabs.py`:40 | 10-projects.js |
| `/add` | `tabs_action` | `27-tabs.py`:40 | 10-projects.js |
| `/select` | `tabs_action` | `27-tabs.py`:40 | 10-projects.js |
| `/close` | `tabs_action` | `27-tabs.py`:40 | 10-projects.js |
| `/excel` | `excel_export` | `12-excel-history.py`:8 | 11-purchases.js |
| `/pin` | `pin_window` | `04-notes-prefs.py`:3 | 01-core.js |
| `/apply` | `apply_changes` | `11-apply-changes.py`:4 | 09-rename.js, 10-apply.js, 26-files-actions.js |
| `/update` | `update` | `03-kompas.py`:87 | 10-apply.js, 10-tabs-home.js |
| `/audit` | `audit` | `06-specs-audit.py`:70 | 07-requests-files.js, 12-row-menu.js, 38-tree-search.js |
| `/remove` | `remove_component` | `07-remove-trash.py`:1 | 12-row-menu.js |
| `/trash` | `trash` | `07-remove-trash.py`:130 | 07-requests-files.js, 12-row-menu.js, 38-tree-search.js |
| `/restore` | `restore` | `07-remove-trash.py`:143 | 07-requests-files.js, 38-tree-search.js |
| `/layers` | `layer_list42` | `08-export-pdf.py`:125 | 05-inline.js, 06-order-colors.js, 07-requests-files.js, 24-card.js |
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

`ident`:1, `prop`:2, `token`:5, `update_index_examples122`:9, `index`:29, `kind200`:36, `show_scan_progress122`:44, `scan`:53, `materials`:195

Меняет общие переменные: `_index_rules122`

### 03-kompas.py
Связь с КОМПАС (`connect`, `app`), открытие документов, `snapshot` и `update`, индекс зависимостей

`kompas_front200`:5, `close_doc200`:17, `open_for_edit`:33, `connect`:49, `opened`:54, `held200`:62, `not_open200`:69, `document`:79, `rootfile`:86, `update`:87, `projectfiles`:97, `refcachefile`:104, `filehash`:106, `dependency_index`:111

Меняет общие переменные: `app`, `snapshot`

### 04-notes-prefs.py
Закрепление окна, заметки к файлам, настройки пользователя (`prefs_load`/`prefs_save`)

`pin_window`:3, `note_key`:31, `note_catalog`:39, `note_read`:43, `note_save`:50, `note_action`:69, `copy_notes`:78, `client_file`:92, `factory_prefs132`:102, `prefs_load`:108, `prefs_save`:126

### 05-export-find.py
Форматы листов PDF, поиск папок экспорта и готовых PDF для чертежей

`pdf_formats`:4, `spec_sheets`:19, `spec_stems43`:23, `order43`:25, `duplicate_paths`:33, `export_dirs43`:39, `views43`:52, `match43`:62, `extras43`:153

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

### 11-apply-changes.py
Применение правок таблицы: обозначения, наименования, переименование файлов (`apply_changes`)

`apply_changes`:4

Меняет общие переменные: `snapshot`

### 12-excel-history.py
Выгрузка в Excel, история шагов и отмена, предпроверка (`preflight`)

`excel_export`:8, `history_path`:63, `history_read`:65, `record_step`:68, `pdf_step200`:77, `pdf_back200`:88, `history_action`:121, `preflight`:182

Меняет общие переменные: `snapshot`

### 13-stamp-tt.py
Штамп и ТТ в CDW, поиск и массовая замена текста, чтение и запись чертежей

`stamp_slots`:4, `spw_read`:15, `replacement_scope`:18, `search_replacements`:24, `delete_tt_lines`:64, `set_tt_line200`:80, `like_line200`:101, `write_tt_lines200`:107, `write_tt`:126, `apply_formatted_replacements`:167, `drawing_text_slots`:241, `apply_text_slots`:250, `cdw_read`:267, `cdw_continued`:275, `cdw_apply`:278, `cdw_code200`:288, `off_page200`:304, `off_sheet200`:314, `code_place200`:325, `code_form200`:328, `same_fields200`:348, `stamp_mass`:356, `close_drawings`:359

### 14-drawings.py
Список чертежей и их кэш, операции с CDW (`cdw_action`)

`drawing_cache77`:4, `show_drawing_progress130`:11, `read_drawing77`:16, `drawing_cache_entry130`:36, `list_drawings77`:43, `cached_drawings130`:78, `cdw_action`:90

### 15-projections.py
Проекции и предпросмотр моделей, виды, палитра, шероховатость

`standard_view`:3, `spline_points`:20, `read_projection35`:46, `geometry35`:88, `render35`:101, `preview_model`:128, `custom_views`:136, `projection35`:151, `combine_views`:190, `projection_image`:207, `save_palette35`:222, `ra35`:252, `set_ra35`:256

### 16-repair.py
Восстановление связей (`repair45`)

`repair45`:5

### 17-replace-component.py
Замена компонента в сборке (`change46`)

`components46`:3, `sequence46`:5, `same46`:7, `geometry46`:9, `use46`:13, `get_prop46`:26, `props46`:34, `write_props46`:51, `build46`:72, `section46`:124, `standard_target46`:148, `change46`:156

Меняет общие переменные: `snapshot`

### 17-take-in.py
Забрать внешний файл в проект: копия и подстановка в сборки (`take_in46`)

`take_in46`:5, `new_spec130`:92

Меняет общие переменные: `snapshot`

### 18-sb-check.py
Диагностика «СП ↔ СБ» по ключам, только чтение: таблица соответствий SPW, СП на листе CDW и выносок; связь выноски со строкой — у КОМПАСа (`sb_check190`, `match190`, POST /sbCheck190); примечания СП для столбца «Прим.» (`spec_notes200`, POST /specNotes200)

`spw_pairs190`:11, `line200`:21, `match190`:23, `spec_columns190`:99, `spw_base200`:108, `spw_read190`:117, `cdw_read190`:128, `sb_check190`:154, `lead_rows200`:201, `sb_keys200`:218, `note_text200`:271, `note_key200`:275, `match_notes200`:277, `spw_notes200`:295, `note_write200`:309, `sync_notes200`:324, `spec_notes200`:360

### 18-sb-drawing.py
Интерактивный чертёж: лист СБ сборки картинкой и позиционные выноски с местом на листе, только чтение (`sb_drawing180`, POST /sbDrawing180)

`sb_files180`:8, `sb_leaders180`:15, `sb_place180`:39, `sb_pages200`:57, `sb_drawing180`:67

### 18-sheet-pdf.py
«PDF без связи»: лист СП с незаписанными правками в PDF, без КОМПАСа (`sheet_pdf200`, POST /sheetPdf200)

`sheet_fonts200`:5, `sheet_pages200`:14, `sheet_draw200`:24, `sheet_pdf200`:47

### 18-spec-card.py
Карточка спецификации: подключённые документы SPW, привязка и отвязка СБ сборки (`spec_card170`, POST /specCard170)

`same_path170`:6, `spec_owner170`:8, `attached170`:18, `spec_card170`:22

### 18-spec-check.py
Проверка «СП ↔ СБ» только чтением: SPW, СП на листе и выноски сборочного чертежа (`spec_check160`, POST /specCheck160)

`spec_rows160`:7, `leaders160`:18, `spec_check160`:37

### 18-spec-docs-edit.py
Подключение, замена и отключение вложений строк документации СП

`spec_doc_edit_file200`:5, `spec_doc_objects200`:15, `spec_doc_row200`:22, `spec_doc_attached200`:27, `spec_doc_full_links200`:31, `spec_doc_state200`:35, `spec_doc_file_choice200`:49, `spec_doc_edit200`:56, `spec_doc_write200`:111

### 18-spec-editor.py
Изолированный выпуск и повторная проверка черновика СП

`standalone_template150`:8, `spec_editor150`:18

### 18-spec-format.py
Графа «Формат» в СП: почему пуста, подключение чертежа к строке через сборку (`spec_formats200`, POST /specFormats200)

`format_rows200`:6, `format_issues200`:23, `format_links200`:59, `format_files200`:70, `format_owner200`:82, `spec_formats200`:90, `linked200`:110, `new_versions200`:115, `to_front200`:121, `put_back200`:126, `format_attach200`:138, `spec_doc_text200`:239, `spec_doc_matches200`:242, `spec_doc_name_pattern200`:251, `spec_doc_also200`:257, `spec_doc_candidates200`:266, `spec_doc_owner200`:288, `spec_documents200`:291

### 18-spec-number.py
«Перенумеровать и применить»: порядок строк и номера в SPW командами КОМПАСа, выноски СБ (`spec_number200`, POST /specNumber200)

`bare_text200`:12, `number_target200`:14, `number_objects200`:31, `number_texts200`:35, `number_blank200`:46, `number_gaps200`:48, `settled200`:59, `number_choose200`:68, `number_added200`:73, `number_plan200`:94, `number_jobs200`:114, `number_move200`:135, `number_unsort200`:148, `number_space200`:156, `number_leads200`:169, `lost_leads200`:172, `spec_number200`:178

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

`sheet_cell200`:17, `sheet_next200`:22, `sheet_height200`:26, `sheet_lines200`:28, `sheet_spans200`:51, `sheet_read200`:70, `spw_sheet200`:150

### 18-spw-stamp.py
Штамп SPW: чтение и запись граф, резервная копия (`spw_stamp200`, POST /spwStamp200)

`stamp_plain200`:9, `stamp_key200`:12, `stamp_title200`:15, `stamp_cells200`:19, `stamp_patch200`:28, `stamp_form200`:45, `form_lost200`:57, `form_place200`:62, `form_file200`:64, `form_apply200`:73, `form_put200`:82, `templates_action200`:99, `templates_find200`:121, `spw_stamp200`:131, `stamp_file200`:201, `stamp_saved200`:202, `stamp_keep200`:206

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

`model_thumb`:8, `pdf_thumb`:27, `preview_request`:49, `send_thumb`:82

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

### 28-run.py
Сервер, вторая копия программы, окно pywebview, запуск (`run`)

`class Server`:1 (server_bind, serve_forever, shutdown), `page_version`:34, `port_owners`:37, `other_copy`:40, `tint_window131`:61, `place_window130`:68, `save_place130`:81, `browser_file200`:107, `run`:117

Меняет общие переменные: `native`

## JavaScript: `src/ui/js`

Все файлы — один общий `<script>` (порядок подключения в `src/ui/page.html`). Ниже функции, включая вложенные, с номером строки.

### 01-core.js
Иконки, общее состояние, настройки, тема, спецификации, заметки

`icon`:21, `esc`:33, `chipAll200`:40, `chipShown182`:41, `chipHit182`:47, `chipMatch182`:63, `diffs`:71, `modelKeys60`:73, `noteOrder200`:77, `noteOnly200`:78, `defaultOrder132`:79, `defaults`:80, `savePrefs`:88, `indexShowsName63`:100, `visibleCols`:101, `propertyChanged`:102, `persist`:118, `restore`:123, `mergeKeys`:171, `ink`:182, `rowType`:192, `applyRowFonts`:196, `setting74`:211, `switch74`:212, `card74`:213, `syncAll74`:214, `rowFontPanel`:218, `readRowFonts`:225, `rowExamples`:233, `fillRowFonts`:244, `theme`:254, `changePin`:292, `specSwitch`:305, `adjustView`:312, `specOwnerMode77`:350, `specOwner77`:351, `specHead77`:352, `renderSpecs`:357, `selectedAssembly`:360, `label`:382, `has`:383, `entry`:384, `visit`:398, `sortSpecs110`:438, `hideCol`:451, `noteStatus`:467, `setNote`:468, `saveDraft`:477, `sendNote`:481, `compareNotes`:509, `pullNotes`:516, `startNotes`:557, `flushNotes`:564

### 02-names.js
Имена файлов, обозначения, вхождение, дата изменения

`decorate`:1, `typeNote105`:17, `loadSnapshot`:27, `showLinked`:41, `saveStep`:48, `changeParentMode`:49, `indexExample122`:65, `standardIndex122`:70, `shortIndex`:88, `setFileMode`:92, `fullFileName`:103, `prepare43`:105, `filenameColumn`:122, `baseName77`:123, `indexTooltip63`:124, `nameDiff77`:130, `tidy`:131, `cut`:140, `pairText80`:147, `words`:148, `flush`:153, `edited103`:180, `inProject83`:184, `listed83`:190, `pairs80`:194, `label86`:200, `sepClass77`:205, `sepStrip77`:206, `fileTitle77`:207, `compareNames`:211, `clean`:217, `parentNumber`:245, `modelDepth64`:250, `railMarkup64`:255, `parentCell`:258, `parentLabel`:262, `modifiedTime`:272, `modifiedLabel`:280, `section130`:285, `canSection130`:286, `sectionSelect130`:287, `massText200`:296, `value`:297, `names77`:300, `opt`:302, `readNames77`:312, `bindNames77`:313, `draw`:314

### 03-pan.js
Прокрутка правой и средней кнопкой мыши

`panOptions`:3, `foldButton107`:9, `foldTarget107`:10, `panPanel`:17, `speed`:18, `fillPan`:29, `sync`:41, `readPan`:55, `installRightPan`:63, `end`:67, `start`:76, `step43`:82, `tick`:100, `velocity`:106, `grid`:115, `spot`:124, `short`:138, `fold`:203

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

`modal`:1, `moveDialog134`:22, `placeDialog130`:52, `batchNames`:86, `dir`:88, `path`:89, `key`:90, `nameActions`:131, `validateEdit60`:145, `sameNote200`:163, `applyEdit60`:167, `materialShort60`:178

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

`drawCompact80`:2, `drawCompacts200`:11, `toggleRow77`:12, `squeezeRows104`:20, `showSqueeze104`:28, `syncSqueeze104`:35, `syncView74`:65, `toggleFlat200`:74

### 05-designations.js
Импорт децимальных номеров и ручное распределение

`designationList121`:1, `designationName121`:14, `designationPlan121`:19, `key`:20, `importDesignations121`:46, `chip`:62, `refresh`:66, `place`:96

### 06-order-colors.js
Порядок групп, цвета, слои, сортировка таблицы

`branchOrder`:1, `readColors`:35, `preview`:36, `fillLook`:51, `syncFontCols74`:61, `listLayers72`:111, `draw`:114, `draw`:141, `move`:156, `up`:163, `sortRows`:181, `compareTable60`:187, `get`:189, `convert`:200, `sortMain110`:207, `cycleModelSort63`:212

### 07-requests-files.js
`busy`, `request`, `task`, модели вне дерева, сравнение, правила слоёв

`paintProgress122`:2, `busy`:13, `request`:28, `fault200`:39, `faultHtml200`:43, `chooseLibrary130`:49, `task`:73, `setOutside`:77, `drawReport`:88, `eligible`:96, `outCount`:97, `auditNow`:104, `quickMatch`:121, `tallyFiles`:132, `unique`:134, `matchForCount`:143, `selectBranch`:144, `fracCode200`:156, `fracRead200`:164, `fracShow200`:165, `drawCompare`:170, `parseLayers71`:171, `key113`:175, `unchecked113`:176, `off`:179, `setUnchecked113`:183, `fileExcluded72`:189, `drawingCheckOff133`:192, `setDrawingChecks133`:195, `excluded71`:204, `skip`:211, `skipped71`:215, `rest112`:223, `idle112`:224, `settle112`:229, `settleRead200`:233, `loadLayers71`:257, `track71`:273, `compactLine71`:280

### 08-drawings-base.js
Данные чертежей, ширины, миниатюры, масштаб

`drawingRows`:2, `stem`:18, `a4`:22, `asmDraw33`:31, `sbMark33`:32, `sbName33`:33, `drawTarget`:34, `drawFlag`:41, `drawFlagAll200`:45, `posMiss130`:58, `posText130`:64, `drawPatch`:65, `readDrawings77`:74, `paintDeltas77`:87, `fitDrawings`:117, `drawWidths`:131, `scheduleTT`:145, `dwChoose`:164, `dwFilter`:173, `update`:196, `thumbCell`:210, `loadThumb`:216, `observeThumbs`:229, `drawBadge`:244, `drawingMode`:250, `zoomDraw`:273, `reveal70`:310, `find`:316, `rowToTop42`:324, `loadMappedSnapshot`:330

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

`names86`:2, `alike`:5, `nameLines86`:10, `line`:13, `problems87`:18, `section`:20, `row`:21, `block`:23, `store`:32, `draw`:47, `takeName86`:78, `editName86`:84, `finish`:91, `fileDelta77`:104, `norm77`:107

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

`toggle71`:2, `drawingCheckActions133`:8, `action`:13, `fill`:31, `invoke`:46, `list`:65, `openFilter`:107, `clearDrop`:117

### 09-events.js
Правки полей, выбор строк и сворачивание

`set`:1, `redraw`:5, `foldGroup42`:50, `foldCards73`:130

### 09-save.js
Обновление из моделей, закрытие, перечитывание и запись

`own`:79

### 10-tabs-home.js
Открытие и перечитывание чертежей, история

`openDrawings`:1, `openCached130`:24, `reading130`:39, `paintRead130`:46, `confirmDrawings130`:56, `say`:58, `refreshDrawings77`:77, `same`:79, `face`:83

### 10-apply.js
Проверка и применение правок, обновление проекта

`submitReview`:5, `pack`:26, `tally`:57, `act`:76

### 10-projects.js
Вкладки, архив и домашняя страница

`paintTabs`:5, `stash`:13, `activate`:19, `switchTab`:44, `addProject`:54, `close`:78, `bindTabMove111`:87, `place`:94, `move`:101, `up`:110, `orderTabs111`:126, `send`:138, `bytes79`:145, `archive79`:146, `watchArchive79`:159, `free`:161, `newTab`:181, `leaveBlank`:192, `hasFiles`:201, `dragOff`:202, `initTabs`:230, `openHome56`:251, `closeHome56`:263, `drawHome56`:267, `loadNext`:274, `pathField76`:297, `homePath76`:302, `bindPick76`:303, `saveHome76`:315, `addHome76`:322, `hint`:324, `editHome56`:332, `editTilePicture121`:351, `setFile`:359, `save`:372, `paste`:400, `bindTileMove56`:450, `clear`:460, `move`:461, `up`:476

### 10-browse.js
Встроенный проводник выбора сборки `pickAssembly113`: домашняя папка, диски, окно Windows как запасной вариант

`browseDialog113`:5, `pickAssembly113`:22, `finish`:26, `error`:28, `current`:29, `draw`:30, `mark`:43, `load`:53, `choose`:62, `pick`:67

### 11-purchases.js
Закупка и выгрузка в Excel

`kind`:2, `inScope`:6, `norm`:13, `normName`:14, `sourceName`:19, `grouped`:20, `unique`:29, `purchaseMode`:48, `showBuy`:59, `get`:64, `buyView`:76, `buildSheet`:97, `walk`:104, `ownerValues`:117, `val`:129, `group`:152, `checked`:157, `info`:170, `excelStyle122`:178, `excelFields122`:180, `color`:182, `readExcel122`:191, `bindExcel122`:192, `excelStyleDialog122`:193

### 12-row-menu.js
Меню строки, удаление компонентов, резервные копии

`menuIcon200`:23, `dismiss`:24, `openMenu`:25, `exportMenu`:68, `fileMenu200`:73, `inside`:77, `dupActions33`:160, `trashDup33`:169, `rowTrashActions`:190, `removeRow`:201, `backup`:216

### 13-paint-settings.js
Покраска, палитра, расширенные настройки, колонки спецификации

`paintingTab35`:2, `toRgb`:5, `pad`:6, `paint`:7, `collect`:31, `advanced33`:69, `opt`:70, `select`:71, `addRule33`:111, `rules33`:116, `ignored33`:117, `read33`:123, `height33`:161, `currentRa35`:183, `rough33`:190, `signIcon93`:203, `roughBlock93`:204, `bindRough93`:212, `value`:216, `draw`:221, `press`:222, `choose`:232, `raCell35`:246, `suppressed`:252, `other33`:253, `duplicates33`:254, `ownerFilter33`:264, `matchOwner33`:278, `paletteMatch`:282, `by`:284, `swatch33`:291, `paintDialog`:294, `partKey`:308, `tally`:309, `refreshPaint`:314, `specCols33`:344, `specWidths36`:352, `specChoose33`:399, `pdf33Title`:416, `pdf33Settings`:417, `pdfLink33`:423, `style33`:430

### 14-preview.js
Предпросмотр моделей и проекций

`pdfVersion200`:6, `viewKey35`:7, `preview35`:8, `pump36`:18, `active`:26, `embedded36`:39, `next`:41, `previewUrl37`:52, `previewSource37`:55, `display36`:60, `valid`:64, `paint`:66, `sharpSpec111`:103, `dockPosition134`:132, `select`:179, `model36`:193, `text130`:205, `dockDocuments134`:210, `dockAvailable134`:236, `dockPreference134`:244, `dockMode134`:253, `dockPlan134`:269, `paintDock134`:279, `sourceNote200`:293, `showDock36`:307, `load`:346, `updateDock36`:352, `refresh36`:364, `settings36`:370, `change36`:371, `previewOptions41`:376, `rowAt200`:382, `linkedMenu200`:394, `specPlaces200`:412, `sign`:413, `specMenu200`:417, `title`:421, `showInSpec200`:427, `light`:445, `on`:447, `sheetMenu200`:457, `previewMenu41`:465, `choose`:470, `root`:471, `options`:488, `apply`:490, `mark`:501, `show`:502, `chooseView`:511, `cancel33`:538, `enter36`:552, `next`:583, `drawFill33`:590, `apply`:594, `shift`:608, `addGrip`:633

### 15-fonts-headers.js
Шрифты, шапки и сворачивание столбцов

`fontColumn38`:6, `fontScope38`:7, `fontChooser38`:11, `appearance38`:16, `foldedColumn38`:25, `toggleColumn38`:26, `gridSide38`:36, `updateHeaders38`:46, `headerColumn38`:94, `columnMenu106`:104

### 16-dock.js
Боковая панель предпросмотра, открытие PDF

`sideChoice39`:3, `viewTitle39`:6, `currentKey39`:11, `loadViewNames39`:17, `fillViewList39`:23, `ownShare200`:37, `panelWidth39`:38, `wait200`:45, `dragBorder200`:46, `apply`:49, `wheelRows200`:105, `go`:110, `openPdf39`:135, `horizontalRow41`:143, `depth`:148, `isChild`:149, `indicateRow40`:165, `cursorBody76`:176, `specCurrent200`:203, `arrowRows200`:216, `arrowAt200`:220, `panelSide42`:270, `resizeBoundary42`:273, `hidePreview42`:288, `centerRow200`:296, `followRow42`:303, `specPreview42`:314

### 17-export.js
Листы PDF, экспорт, водяной знак, фильтр по сборке

`pages42`:1, `update`:10, `specs42`:21, `sync`:25, `exported200`:34, `freshPdf200`:45, `onlySpecs200`:60, `mainSpecs42`:61, `scope42`:99, `keys`:102, `export42`:114, `run`:123, `go200`:135, `step130`:163, `showNew130`:175, `watermark43`:184, `folder43`:205, `external44`:206, `ownerMatch44`:210, `updateOwnerCaption59`:217, `tally`:247, `specPdf43`:260, `paths43`:272, `exportSettings43`:273

### 18-viewer.js
Полноэкранный просмотр

`viewerEntries`:2, `keyOf`:5, `fromRow`:7, `printPdfs74`:37, `printFiles112`:42, `printNow200`:46, `ready`:48, `formats`:56, `option`:57, `allowed`:61, `loadPapers`:62, `viewerNavigation`:91, `filteredEntries`:144, `inBranch`:146, `code`:159, `persist`:164, `size`:176, `finish`:191, `add`:198, `rebuild70`:202, `ownAssembly130`:240, `arrange`:252, `children`:255, `visit`:260, `select`:313, `browse45`:373, `close`:405

### 19-component-dialogs.js
Диалоги изменения компонента и форматов

`changeDialog46`:1, `props46`:34, `formatPanel46`:39, `options`:41, `all`:42, `formats46`:48, `islands46`:60, `newSpec130`:77, `outside46`:98, `projectFolder200`:99, `folders200`:101, `takeIn46`:109

### 20-toolbars.js
Поиск и общие элементы панелей

`mountSearch65`:1, `active`:28, `syncSearch65`:45, `outDirOf65`:52, `outRows65`:53, `outFilters65`:59, `filterOutside65`:78, `mountToolbars59`:87, `house`:90, `syncToolbars55`:115

### 20-layout.js
mountBars72 — группы, кнопки, перенос старых настроек

`mountBars72`:1, `presets`:23, `rank`:38, `outside75`:42, `layers98`:53, `folder111`:64, `print112`:71, `stepBar130`:77, `related`:90, `normalize75`:91, `common200`:106

### 20-position.js
Расчёт положения блоков и привязки

`schedule`:1, `blockLeft`:4, `tableEdges75`:7, `groups75`:20, `arrange75`:22, `snapLeft`:29, `lost200`:51, `position`:56, `split200now`:100, `flag200`:111, `seen200`:112, `fitCommon200`:113, `groups`:119, `over`:120, `place75`:132, `sizeOf`:134, `fit75`:190, `widthOf`:196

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

`drawings88`:3, `linkedTo88`:7, `lostDocs88`:8, `places88`:10, `linkCount88`:14, `fixed95`:17, `marks88`:23, `splitTitle88`:31, `backText97`:36, `showEdit103`:38, `skipBox113`:47, `bindSkip113`:48, `problems88`:54, `field`:57, `draw`:79, `linkGroups88`:114, `line`:116, `file`:117, `state`:118, `group`:119, `bindLinks88`:124, `links88`:137, `copyPaths90`:139, `relink88`:151, `repairLinks88`:161, `issues`:166, `layer200`:198, `putLayer200`:202, `setLayer200`:207, `swapLayers200`:216, `syncLayers98`:218, `openLayers200`:226, `drawLayers200`:238, `mountLayers98`:242

### 24-card.js
Карточка объекта: окно со всеми сведениями о компоненте

`card105`:2, `grams`:5, `line`:6, `previous`:9, `input`:10, `field`:14, `reading`:15, `section`:16, `act`:17, `through`:109

### 25-structure.js
Мини-режим и скобки «Структуры», колёсико на «Вхождении», правка имён ПКИ, меню «Копировать / Вставить»

`keepsOpen111`:2, `sections200`:6, `sectionCount200`:7, `word`:11, `shortCode200`:16, `rowSize111`:17, `brackets111`:19, `line`:28, `tick`:29, `overText111`:48, `selectDirect111`:57, `bought111`:69, `ownerOnly111`:70, `ownerSteps111`:75, `stepOwner111`:86, `canRename111`:106, `buyName111`:107, `editBuyName111`:113, `close`:119, `lost`:120, `textField111`:143, `copyText111`:147, `pasteText111`:154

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

`off130`:29, `decimalLook130`:34, `decimalRuns130`:36, `decimalWords130`:40, `n`:41, `decimalRules130`:45, `decimal130`:60, `checksFields130`:61, `row`:62, `group`:63, `bindChecks130`:75, `show`:77, `readChecks130`:88

### 33-spec-editor.js
—

`selectedAssembly150`:8, `format150`:19, `assemblyDrawing150`:22, `plain150`:24, `wrap150`:26, `sectionNo150`:27, `parts150`:30, `match150`:31, `links150`:33, `kind150`:43, `fill150`:51, `fillKeep200`:74, `draft150`:94, `persist150`:112, `mutate150`:115, `root150`:125, `remount150`:126, `showSpecEditor150`:127, `undoStep200`:146, `renumber200`:153, `fillSheet200`:159, `commands150`:160, `dropped200`:167, `needsRow200`:169, `addMissing150`:171, `mountEditor150`:175, `status150`:215, `at150`:225, `fit150`:226, `lines150`:238, `push`:241, `pending150`:261, `sectionToTree200`:284, `moveSection200`:304, `cellToTree200`:314, `undoSheet200`:332, `acceptPending150`:338, `settle150`:342, `line150`:358, `pendingTitle150`:400, `name`:401, `fitCell150`:410, `fitSheet150`:427, `run`:433, `sheets150`:437, `drawSheet150`:454, `drawSources150`:477, `onSheet150`:511, `inBranch150`:512, `dockSheet150`:513, `componentHl150`:543, `sheetButton150`:555, `host`:556, `closeDock150`:568, `mountDock150`:580, `clearTree150`:607, `treeMarks150`:611, `sheetText150`:631, `highlight150`:636, `paintHl150`:647, `hover150`:665, `insert150`:733, `clearDrop150`:833, `emptyPlace200`:838, `real`:841, `row`:845

### 34-spec-check.js
—

`ownList200`:4, `specCheck160`:5

### 35-spec-card.js
—

`specCardBody170`:4, `kind`:5, `specCard170`:19, `mine`:21, `bindCard170`:34, `bindStamp200`:40, `patch`:43, `check`:44

### 36-sb-drawing.js
—

`showDrawing180`:7, `load180`:34, `current`:37, `positions180`:53, `at`:55, `draw180`:61, `sheetHtml200`:72, `layout180`:77, `fitDrawing180`:84, `most`:85, `zoom180`:88, `paintLeaders180`:94, `leaderHl180`:128, `text200`:137, `ties200`:138, `litBy200`:156, `loadKeys200`:158, `keysFor200`:171, `componentOf200`:178, `goLeader200`:180, `showPart200`:203, `litLeaders200`:208, `count200`:212, `atLeader200`:223, `hideDockDrawing180`:259, `stepAssembly190`:270, `dockDrawing180`:291, `state`:302, `resized`:324, `leader`:327

### 37-remarks.js
—

`structureRemarks181`:7, `drawingRemarks181`:17, `specList181`:29, `specCount181`:38, `count181`:39, `placeRemarks200`:62, `foldRemarks200`:72, `closeRemarks200`:73, `showRemarks181`:108, `name`:111, `block`:112, `runSpec181`:147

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

`newStrip200`:17, `stripRoot190`:21, `treeInside200`:30, `hasSheet200`:35, `stripOne200`:36, `stripPages190`:37, `sb`:40, `stripHeight190`:74, `stripPageHeight190`:76, `stripAt190`:78, `stripMount190`:83, `to`:130, `resized`:145, `stripPaint190`:198, `stripTitle200`:210, `stripBuild190`:211, `stripWiden200`:225, `stripGo190`:234, `stripCurrent190`:242, `stripLens200`:261, `stripFresh200`:267, `label`:274, `here`:278, `stripSettle190`:305, `specRow200`:318, `stripRowFirst200`:321, `stripMove200`:331, `go`:334, `stripTreeLater200`:345, `stripTree190`:350, `findRow`:355, `stripRow190`:373, `stripSpec200`:385, `stripZoom190`:391, `hideStrip190`:403, `stripModel200`:413, `stripView200`:414, `stripDark200`:431, `stripMarks200`:439, `lookChip200`:443, `dockStrip190`:467, `dockOwnStrip200`:474, `stripSb190`:506, `stripSbLabel200`:509, `stripLeaders190`:516, `stripPlace190`:540, `stripPlaceAll190`:546, `stripMark190`:548, `stripNear190`:556, `stripLead190`:567

### 79-two-strips200.js
—

`stripOf200`:14, `baseView200`:15, `twoStrips200`:16, `setStrip200`:17, `inStrip200`:30, `stripFind200`:35, `enterStrip200`:39, `stripEvent200`:40, `keep`:54, `both`:63, `stripLeaves200`:75, `settleStrips200`:77, `aloneStrip200`:86, `stripKeep200`:99, `liveTake200`:114

### 43-view190.js
—

`viewMount190`:7, `lookListed200`:69, `lookExport200`:72, `stem`:74, `lookDone200`:91, `same`:98, `showLookPdf200`:103, `viewRoots190`:110, `branchHasDrawings190`:117, `code190`:122, `viewList190`:124, `seek190`:138, `viewFilter190`:139, `viewMark190`:154, `view190Toggle`:164

### 44-rules190.js
—

`rulesOf190`:15, `ruleOff190`:22, `setRule190`:27, `sbOff190`:36, `ruleBox190`:43, `row`:47, `part`:48, `bindRules190`:55

### 45-pins190.js
—

`pinCols190`:6, `togglePin190`:15, `placePins190`:20, `sidePins200`:24, `watchPins190`:55

### 46-equal190.js
—

`halfViews190`:14, `pairFits190`:29, `pairOther190`:30, `halfDock190`:31, `head`:49, `which`:83, `activeHalf190`:116, `layoutHalves190`:126, `syncHalves190`:144, `go`:148, `fill`:154, `assemblyOf190`:172, `halfView200`:182, `shownViews200`:187, `moveViews200`:195, `chooseView190`:213, `stepView190`:267, `showAssembly190`:275, `needTree190`:287, `pairRow190`:296, `pairShow190`:305, `pairFollow190`:310, `pairDock190`:317, `highlightRow190`:341

### 47-panels200.js
—

`hosted200`:5, `hostOf200`:6, `drawShown200`:12, `hostPanels200`:15, `lightDraw200`:42, `lightFolder200`:47, `focus200`:53, `top`:61, `loadPanels200`:73, `wholePanel200`:95, `toggleFiles200`:101, `decimal200`:109, `toggleDecimal200`:115, `followDraw200`:142, `markDraw200`:159, `viewOff200`:193, `pagesShown200`:200, `openPage200`:201, `openViews200`:211, `showDoc200`:246, `stem`:251, `show`:252

### 48-spec-notes200.js
—

`treeArea200`:8, `drawArea200`:21, `narrows200`:24, `home200`:26, `setTree200`:38, `setDraw200`:44, `aimTree200`:51, `admit200`:59, `aimDraw200`:61, `chooseArea200`:68, `chooseRoot200`:69, `headerRoot200`:81, `isoBadge200`:91, `switchOnly200`:105, `syncPaths200`:119, `specNote200`:155, `noteEdit200`:156, `loadNotes200`:157, `live`:165, `paintNotes200`:192

### 49-find200.js
—

`findText200`:8, `findChips200`:9, `chipsWork200`:12, `remarkText200`:14, `ownText200`:18, `findIn200`:20, `where200`:26, `rowHit200`:30, `stripHit200`:32, `drawModels200`:37, `drawChip200`:42, `drawWhere200`:49, `half`:64, `showChips200`:100, `drawChipPop200`:111, `setFind200`:119, `applyFind200`:127, `pickChip200`:132, `clearFind200`:148, `stripAgain200`:156, `findDock200`:165, `foundEls200`:166, `paintFind200`:194, `nextFind200`:203, `syncFinds200`:225, `docHalf200`:255, `spButton200`:256, `drawChipSet200`:279, `openChips200`:287, `saveChips200`:295, `move`:307, `dropChip200`:315, `say`:322, `drawModel200`:344, `drawNote200`:348, `noteRow200`:352, `paintDrawNotes200`:364

### 50-block200.js
—

`blockOn200`:8, `bracketOn200`:9, `treeBlock200`:10, `inside`:16, `drawBlock200`:19, `depth`:22, `fitBlock200`:34, `frameBlock200`:41, `paintBlocks200`:62, `go`:65

### 51-two200.js
—

`panel200`:15, `twoPanel200`:16, `twoOn200`:17, `sides200`:18, `toolSide200`:19, `openAll200`:21, `takeState200`:25, `putState200`:28, `setSide200`:33, `inSide200`:38, `adopt200`:46, `twoState200`:64, `render`:69, `renderOwn200`:78, `repaint200`:84, `laterSide200`:94, `go`:98, `sync`:106, `size`:111, `standIn200`:118, `treeTools200`:119, `followSide200`:132, `line`:137, `chooseHalf200`:149, `alone200`:155, `enter200`:164, `twin`:186, `look2`:193, `keep`:204

### 52-sheet200.js
—

`natural200`:12, `svgText200`:14, `svgForm200`:23, `line`:24, `formPage200`:28, `stampCell200`:39, `stampOn200`:43, `stampKeys200`:44, `stampPrint200`:45, `stampValue200`:46, `flat200`:47, `stampDiff200`:49, `stampInk200`:57, `stampField200`:65, `stampName200`:74, `wrapName200`:80, `frame150`:88, `place`:90, `field`:91, `cell200`:98, `rowsKey200`:99, `bare200`:100, `spwRows200`:102, `asPrinted200`:126, `shape200`:128, `sameStamp200`:129, `printGaps200`:132, `draftPlace200`:156, `keptGaps200`:167, `printedLines200`:184, `gaps200`:199, `placeRow200`:209, `base200`:220, `rebase200`:222, `print200`:254, `noteSheet200`:298, `takePrint200`:313, `sheetText200`:320, `drop`:323, `askStamp200`:327, `stampDrafts200`:329, `reviewCount200`:341, `askStamps200`:346, `title`:348, `writeStamps200`:361, `writeStamp200`:380, `staleSpec200`:390, `firstDrawing200`:397, `first200`:403, `loadFirst200`:404, `paintFirst200`:421, `askFirst200`:429, `write`:431, `documents200`:440, `drawKey200`:450, `documentHl200`:451

### 53-templates200.js
—

`dir200`:5, `templatesPanel200`:6, `row`:7, `templateFields200`:12, `checkTemplates200`:13, `bindTemplates200`:27, `near`:28, `saveTemplates200`:43, `formDialog200`:47, `askForm200`:60, `applyForm200`:64, `noForm200`:77

### 54-spec-issues200.js
—

`loadOrigin200`:5, `originRows200`:16, `eq`:18, `originIssues200`:27, `loadIssues200`:39, `issueRows200`:56, `ownIssues200`:58, `rowStates200`:63, `paintDots200`:73, `listIssues200`:88, `paintIssues200`:97, `goIssue200`:119, `askAttach200`:129, `unsaved200`:141, `closeDoc200`:146, `attachDrawings200`:156

### 55-number200.js
—

`handRow200`:4, `auxRow200`:9, `numberJobs200`:14, `place`:17, `gap`:50, `waits200`:62, `settleWritten200`:66, `numberPlan200`:76, `askNumber200`:84, `numberText200`:101, `list`:102, `names`:103, `applyNumber200`:118, `numberDone200`:134, `list`:135

### 56-sheet-pdf200.js
—

`sheetGeometry200`:3, `sheetPdf200`:41, `changes200`:56, `factText200`:85, `facts200`:86, `assemblyFacts200`:90, `rowFacts200`:95, `section`:96, `paintChanges200`:105, `mark`:109

### 57-sheet-menu200.js
—

`sectionTitle200`:4, `linePlace200`:6, `setGap200`:23, `addRow200`:31, `shiftRow200`:37, `sectionMenu200`:48, `backMenu200`:56, `removeRow200`:59, `lineMenu200`:64, `has`:75, `refreshSheet200`:101

### 58-place200.js
—

`openPlace200`:10, `stepPlace200`:17, `shown`:30, `pairShowPlace200`:43, `sameText200`:55, `placePart200`:57, `placeRows200`:67, `showOnSheet200`:80, `placeDock200`:91, `leaveSpot200`:92, `showOnDrawing200`:98, `placeDrawn200`:129, `paintPlace200`:130, `closePlace200`:144, `goRemark200`:168, `loud`:171

### 59-link200.js
—

`apart200`:8, `ownKey200`:9, `ownRow200`:13, `heldRow200`:19, `turn200`:27, `takeOwn200`:33, `chooseOwn200`:35, `ownWheel200`:46, `lightOwn200`:54, `leadOnce200`:65, `paintLink200`:72, `setLink200`:80

### 60-norm200.js
—

`norm200`:10, `normSheet200`:12, `normSpec200`:22, `normZones200`:23, `add`:25, `normBand200`:38, `inside`:41, `cuts`:42, `kind`:45, `normPage200`:62, `normAll200`:73, `normSettings200`:79, `normMount200`:92

### 61-off200.js
—

`offList200`:5, `title`:8, `add`:9, `showOff200`:30, `part`:32, `offButton200`:45

### 62-help200.js
—

`showHelp200`:43

### 63-zones200.js
—

`zonesOn200`:12, `zoneRead200`:14, `zoneTake200`:15, `zonesLoad200`:35, `same`:40, `zoneSure200`:51, `zoneReadAll200`:69, `specs`:71, `zoneRow200`:84, `stem`:88, `zoneCodes200`:93, `zoneAll200`:98, `zoneIssues200`:129, `zoneRects200`:131, `count`:138, `zoneText200`:142, `zonePage200`:146, `specPaint200`:166, `zonesPaint200`:177, `zonePending200`:184, `zoneWrong200`:185, `zoneBar200`:194, `specsUnread200`:213, `specSay200`:218, `say`:219, `zoneJump200`:227, `zoneClose200`:235, `zoneSet200`:236, `zonePlace200`:243, `zoneEdit200`:249, `typed`:280, `done`:281, `zoneClick200`:297, `zoneSave200`:309, `show`:313, `zoneWrite200`:321, `zoneExport200`:355, `zonePdf200`:365, `zoneUndo200`:373, `historyBack200`:383, `zoneSwitch200`:400, `zoneMount200`:407, `open`:435, `zoneCurrent200`:450

### 64-spec-zones200.js
—

`specPage200`:7, `specEntry200`:11, `specLoad200`:21, `specPairs200`:37, `specSlot200`:47, `specIssues200`:57, `specIssuesOf200`:58, `add`:61, `specOld200`:84, `face`:86, `specZones200`:89, `specOpen200`:93, `specFix200`:113, `specGo200`:114

### 65-drawing-window200.js
—

`isDrawing200`:5, `drawingKey200`:6, `drawingOf200`:11, `drawingPdf200`:12, `drawingWindow200`:16, `drawingList200`:55, `drawingAct200`:56, `drawingLoad200`:67, `drawingWide200`:87, `drawingSay200`:88, `drawingBar200`:89, `drawingPicture200`:96, `drawingFine200`:106, `drawingSize200`:113, `drawingFit200`:120, `drawingZoom200`:121, `drawingRelease200`:140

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

`specDocRef200`:3, `sheetDocRef200`:6, `specDocStatus200`:10, `specDocOne200`:24, `closeSpecDoc200`:30, `specDocHost200`:36, `specDocHover200`:43, `specDocPreview200`:47, `resize`:62, `current`:74, `paint`:81, `step`:93, `specDocActions200`:103, `active`:106, `open`:108, `reveal`:109, `show`:110, `choose`:111, `item`:126, `specDocPick200`:144, `paint`:151, `specDocEditMenu200`:162, `stillHere`:164, `send`:165, `failed`:166, `confirm`:167, `chooseFile`:191, `existing`:200, `blocked`:205

### 72-tools200.js
—

`press200`:9, `toolKind200`:38, `toolPrefs200`:39, `keepTools200`:49, `splitBars200`:54, `cellOf`:65, `viewOf`:66, `marks`:89, `target`:96, `runTool200`:119, `toolAt200`:126, `toolName200`:134, `moreTools200`:135, `offTool200`:140, `toolMenu200`:141, `syncTools200`:156, `go`:159, `drawTools200`:162, `fitTools200`:189

### 73-spaces200.js
—

`spacesOn200`:18, `spaceView200`:19, `spacePair200`:21, `samePair200`:22, `spaces200`:23, `activeSpace200`:32, `spaceMoved200`:33, `copy200`:34, `equal200`:35, `takeSpace200`:37, `leaveSpace200`:47, `factoryKept200`:53, `putSpace200`:61, `putPair200`:104, `goSpace200`:112, `syncSpaces200`:145, `fitSpaces200`:160, `freeName200`:168, `nameSpace200`:169, `newSpace200`:177, `moveSpace200`:188, `spaceMenu200`:194, `allSpaces200`:220, `switchSpaces200`:225, `of`:238, `clear`:246

### 74-paper200.js
—

`fileTips200`:8, `name`:9, `fileSwitch200`:19, `swapSheets200`:30, `leafPaper200`:52, `now`:53, `put`:56

### 75-links200.js
—

`links200`:8, `linksLive200`:14, `linksSpec200`:15, `linksAges200`:26, `linksChoose200`:39, `linksIssue200`:48, `linksList200`:49, `add`:51, `linksPaint200`:81, `card`:83, `linksForm200`:94, `linksOffers200`:100, `linksFiles200`:105, `linksNote200`:112, `linksAct200`:119, `linksAttach200`:134, `after`:137

### 76-spec-live200.js
—

`livePage200`:10, `liveWant200`:11, `liveOn200`:15, `liveSheets200`:17, `specLive200`:19, `liveLabel200`:31, `liveMount200`:35, `specHint200`:52, `livePlace200`:62, `liveCommit200`:73, `liveClose200`:77, `liveCount200`:88, `liveRebuild200`:93, `liveSwitch200`:101, `liveHold200`:103, `liveBack200`:105, `sheetSee200`:112, `sheetPick200`:120, `liveCell200`:121, `liveFind200`:122, `liveFocus200`:129, `liveDrawn200`:136, `liveOther200`:141, `liveOpen200`:147, `liveFromPdf200`:155, `liveAim200`:161, `livePass200`:183, `liveRow200`:190, `liveKeys200`:191, `liveBind200`:216, `livePop200`:252, `liveIssue200`:266, `liveEntry200`:277, `liveEdits200`:280, `liveMissing200`:288, `liveActs200`:289, `b`:291, `liveAct200`:299, `liveWrite200`:315, `title`:331, `liveRun200`:339, `wrote`:342, `done`:343, `next`:351, `livePdf200`:355, `livePdfAgain200`:371, `go`:372

### 77-mouse200.js
—

`mouseList200`:10, `mouseAct200`:11, `mouseOn200`:16, `mouseKey200`:17, `mouseMode200`:18, `mouseCard200`:19, `lensCursor200`:26, `fillMouse200`:27, `readMouse200`:34, `firstOf200`:45, `stripDoc200`:47, `stripLeaves200`:55, `stripSheets200`:59, `mouseNotch200`:68, `pageUnder200`:79, `freePlace200`:84, `paperRect200`:98, `edge200`:108, `past`:110, `rowSheet200`:116, `stripNext200`:128, `freeClick200`:139, `mouseMount200`:147, `mouseCursor200`:178, `hintLines200`:188, `modelZoom200`:196

### 78-release200.js
—

`stemOf200`:3, `drawOwners200`:6, `pdfSource200`:11, `releaseGo200`:18, `releaseRemarks200`:33, `remarkWord200`:54, `releaseAsk200`:56, `releasePdfs200`:75

## CSS: `src/ui/css`

Подключаются по порядку номеров, поздние перекрывают ранние. Стили одного элемента бывают в нескольких файлах — ищи селектор Grep по всей папке.

`01-base.css`, `02-drawings.css`, `03-settings-paint.css`, `04-preview-specs.css`, `05-tree-viewer.css`, `06-edits-home.css`, `07-drawing-tree.css`, `08-owner-filter.css`, `09-viewer.css`, `10-toolbar-align.css`, `11-toolbar-blocks.css`, `12-panels-types.css`, `13-toolbars-compact.css`, `14-settings.css`, `15-materials.css`, `16-modes-pairs.css`, `17-card.css`, `18-structure.css`, `19-folder-look.css`, `19-folder.css`, `20-browse.css`, `21-material-drop.css`, `21-spec-editor.css`, `22-halves.css`, `23-sections200.css`
