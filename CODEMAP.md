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
| Структура | 05-view.js:61 | render · 04-render.js:1 | — | — |
| Дерево / список | 05-view.js:62 | syncView74 · 05-view.js:54 | — | — |
| Спецификация | 01-core.js:430 | specSwitch · 01-core.js:287 | — | — |
| Крепёж | 11-purchases.js:55 | purchaseMode · 11-purchases.js:48 | — | — |
| ПКИ | 11-purchases.js:57 | purchaseMode · 11-purchases.js:48 | — | — |
| Чертежи | 10-tabs-home.js:93 | openDrawings · 10-tabs-home.js:1 | /cdw | cdw_action · `14-drawings.py`:90 |
| Применить и обновить | 09-save.js:44 | drawPatch · 08-drawings-base.js:51 | /cdw | cdw_action · `14-drawings.py`:90 |
| Закрыть чертежи | 09-save.js:14 | — | /cdw | cdw_action · `14-drawings.py`:90 |
| Заменить текст | 09-replace.js:107 | replaceDrawingText · 09-replace.js:1 | /cdw | cdw_action · `14-drawings.py`:90 |
| Применить изменения | 10-apply.js:64 | submitReview · 10-apply.js:5 | /apply | apply_changes · `11-apply-changes.py`:4 |
| PDF | 17-export.js:144 | export42 · 17-export.js:100 | /export | export · `08-export-pdf.py`:133 |
| Открыть модель из структуры | 05-open.js:9 | openFile · 05-open.js:4 | /open/… | open_for_edit · `03-kompas.py`:5 |
| Открыть модель из папки | 26-files-actions.js:3 | openFile111 · 26-files-actions.js:1 | /files111 | open_for_edit · `03-kompas.py`:5 |
| Изменить компонент | 19-component-dialogs.js:22 | changeDialog46 · 19-component-dialogs.js:1 | /change46 | change46 · `17-replace-component.py`:156 |
| Проверить свойства | 10-apply.js:20 | submitReview · 10-apply.js:5 | /preflight | preflight · `12-excel-history.py`:135 |
| Папка проекта | 26-folder.js:66 | folderMode111 · 26-folder.js:38 | /files111 | files_action · `19-storage.py`:1 |
| Вставить / переместить | 26-files-actions.js:143 | paste111 · 26-files-actions.js:137 | /files111 | files_action · `19-storage.py`:1 |
| STEP в деталь | 26-step.js:18 | stepToPart111 · 26-step.js:2 | /files111 | step_action · `19-step.py`:23 |
| Вверх / В проект | 26-files-menu.js:22 | up111 · 26-folder.js:112 | /files111 | files_folder · `19-folder.py`:44 |
| PDF + знак в папке проекта | 26-files-menu.js:26 | water111 · 26-files-actions.js:44 | /files111 | watermark42 · `08-export-pdf.py`:1 |
| Страницы PDF в папке проекта | 26-files-look.js:85 | pager111 · 26-files-view.js:155 | /files111 | files_action · `19-storage.py`:1 |
| Открыть проект из проводника | 10-projects.js:200 | pickAssembly113 · 10-browse.js:22 | /home56 | browse_action · `26-browse.py`:14 |
| Сделать папку домашней | 10-browse.js:90 | pickAssembly113 · 10-browse.js:22 | /home56 | browse_action · `26-browse.py`:14 |

## Запросы интерфейса

Интерфейс вызывает `request('/адрес', параметры)` → `Handler.do_POST` → `operation()` в `20-operation.py`.

| Адрес | Функция Python | Файл | Откуда вызывается (JS) |
| --- | --- | --- | --- |
| `/links112` | `links_next` | `08-export-pdf.py`:64 | 07-requests-files.js |
| `/home56` | `home_action` | `26-home.py`:59 | 10-browse.js, 10-projects.js, 26-files-actions.js |
| `/clipboard` | `clipboard_text` | `19-thumbs.py`:29 | 25-structure.js |
| `/files111` | `files_action` | `19-storage.py`:1 | 26-folder.js, 38-tree-search.js |
| `/specPreview` | `spec_preview` | `18-spec-preview.py`:11 | 14-preview.js |
| `/project79` | `project_action` | `25-archive.py`:61 | 10-projects.js |
| `/change46` | `change46` | `17-replace-component.py`:156 | 19-component-dialogs.js |
| `/repair45` | `repair45` | `16-repair.py`:5 | 23-links.js |
| `/views` | `custom_views` | `15-projections.py`:136 | 16-dock.js |
| `/projection` | `projection35` | `15-projections.py`:151 | 14-preview.js |
| `/savePalette` | `save_palette35` | `15-projections.py`:222 | 13-paint-settings.js |
| `/preflight` | `preflight` | `12-excel-history.py`:135 | 10-apply.js |
| `/materials` | `material_action` | `09-materials.py`:170 | 22-materials.js |
| `/history` | `history_action` | `12-excel-history.py`:76 | 10-tabs-home.js |
| `/cdw` | `cdw_action` | `14-drawings.py`:90 | 08-drawings-base.js, 09-commands.js, 09-replace.js, 09-save.js, 10-tabs-home.js |
| `/prefs` | `prefs_save` | `04-notes-prefs.py`:126 | 01-core.js |
| `/notes` | `note_action` | `04-notes-prefs.py`:69 | 01-core.js, 49-find200.js |
| `/tabs` | `tabs_action` | `27-tabs.py`:40 | 10-projects.js |
| `/add` | `tabs_action` | `27-tabs.py`:40 | 10-projects.js |
| `/select` | `tabs_action` | `27-tabs.py`:40 | 10-projects.js |
| `/close` | `tabs_action` | `27-tabs.py`:40 | 10-projects.js |
| `/excel` | `excel_export` | `12-excel-history.py`:8 | 11-purchases.js |
| `/pin` | `pin_window` | `04-notes-prefs.py`:3 | 01-core.js |
| `/apply` | `apply_changes` | `11-apply-changes.py`:4 | 09-rename.js, 10-apply.js, 26-files-actions.js |
| `/update` | `update` | `03-kompas.py`:43 | 10-apply.js, 10-tabs-home.js |
| `/audit` | `audit` | `06-specs-audit.py`:70 | 07-requests-files.js, 12-row-menu.js, 38-tree-search.js |
| `/remove` | `remove_component` | `07-remove-trash.py`:1 | 12-row-menu.js |
| `/trash` | `trash` | `07-remove-trash.py`:130 | 07-requests-files.js, 12-row-menu.js, 38-tree-search.js |
| `/restore` | `restore` | `07-remove-trash.py`:143 | 07-requests-files.js, 38-tree-search.js |
| `/layers` | `layer_list42` | `08-export-pdf.py`:119 | 05-inline.js, 06-order-colors.js, 07-requests-files.js, 24-card.js |
| `/print` | `print_action` | `22-print.py`:95 | 18-viewer.js |
| `/export` | `export` | `08-export-pdf.py`:133 | 01-core.js, 17-export.js |

Адреса без своей функции (`/palette`, `/showExcel`, `/folder43`) обрабатываются прямо в `operation()`. `/state`, `/open/…`, `/ping` и GET-запросы (`/`, `/pdf/…`, `/preview/…`, `/file111/…`) — в `23-http.py`.

## Python: `src/py`

Файлы выполняются по порядку номеров в одном пространстве имён (см. `src/Менеджер проекта.pyw`).

### 01-start.py
Импорты, пути (`here`, `assets`, `storage`), кэш win32com для EXE, адрес сервера

—

### 02-scan.py
Чтение сборки: свойства, обозначения, индекс файлов проекта (`scan`, `index`)

`ident`:1, `prop`:2, `token`:5, `update_index_examples122`:9, `index`:29, `kind200`:36, `show_scan_progress122`:44, `scan`:53, `materials`:190

Меняет общие переменные: `_index_rules122`

### 03-kompas.py
Связь с КОМПАС (`connect`, `app`), открытие документов, `snapshot` и `update`, индекс зависимостей

`open_for_edit`:5, `connect`:21, `opened`:26, `document`:35, `rootfile`:42, `update`:43, `projectfiles`:53, `refcachefile`:60, `filehash`:62, `dependency_index`:67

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

`watermark42`:1, `publish42`:23, `archive42`:42, `links_next`:64, `links_finish`:73, `check_layers71`:78, `layer_list42`:119, `export`:133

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

`excel_export`:8, `history_path`:63, `history_read`:65, `record_step`:68, `history_action`:76, `preflight`:135

Меняет общие переменные: `snapshot`

### 13-stamp-tt.py
Штамп и ТТ в CDW, поиск и массовая замена текста, чтение и запись чертежей

`stamp_slots`:4, `spw_read`:15, `replacement_scope`:18, `search_replacements`:24, `delete_tt_lines`:64, `write_tt`:80, `apply_formatted_replacements`:120, `drawing_text_slots`:194, `apply_text_slots`:203, `cdw_read`:220, `cdw_continued`:228, `cdw_apply`:231, `stamp_mass`:240, `close_drawings`:243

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

`take_in46`:5, `new_spec130`:86

Меняет общие переменные: `snapshot`

### 18-sb-check.py
Диагностика «СП ↔ СБ» по ключам, только чтение: таблица соответствий SPW, СП на листе CDW и выносок; связь выноски со строкой — у КОМПАСа (`sb_check190`, `match190`, POST /sbCheck190); примечания СП для столбца «Прим.» (`spec_notes200`, POST /specNotes200)

`spw_pairs190`:11, `match190`:21, `spec_columns190`:94, `spw_base200`:103, `spw_read190`:112, `cdw_read190`:123, `sb_check190`:149, `lead_rows200`:184, `sb_keys200`:201, `note_text200`:254, `note_key200`:258, `match_notes200`:260, `spw_notes200`:278, `spec_notes200`:293

### 18-sb-drawing.py
Интерактивный чертёж: лист СБ сборки картинкой и позиционные выноски с местом на листе, только чтение (`sb_drawing180`, POST /sbDrawing180)

`sb_files180`:8, `sb_leaders180`:15, `sb_place180`:39, `sb_pages200`:57, `sb_drawing180`:67

### 18-spec-card.py
Карточка спецификации: подключённые документы SPW, привязка и отвязка СБ сборки (`spec_card170`, POST /specCard170)

`same_path170`:6, `spec_owner170`:8, `attached170`:18, `spec_card170`:22

### 18-spec-check.py
Проверка «СП ↔ СБ» только чтением: SPW, СП на листе и выноски сборочного чертежа (`spec_check160`, POST /specCheck160)

`spec_rows160`:7, `leaders160`:18, `spec_check160`:37

### 18-spec-editor.py
Изолированный выпуск и повторная проверка черновика СП

`standalone_template150`:8, `spec_editor150`:18

### 18-spec-preview.py
Предпросмотр листов спецификации SPW

`spec_sheet`:7, `drawing_sheet132`:8, `spec_preview`:11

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

`model_thumb`:8, `pdf_thumb`:27, `preview_request`:42, `send_thumb`:63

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

`class Server`:1 (server_bind), `page_version`:8, `port_owners`:11, `other_copy`:14, `tint_window131`:35, `place_window130`:42, `save_place130`:55, `run`:66

Меняет общие переменные: `native`

## JavaScript: `src/ui/js`

Все файлы — один общий `<script>` (порядок подключения в `src/ui/page.html`). Ниже функции, включая вложенные, с номером строки.

### 01-core.js
Иконки, общее состояние, настройки, тема, спецификации, заметки

`icon`:7, `esc`:19, `chipAll200`:26, `chipShown182`:27, `chipHit182`:33, `chipMatch182`:49, `diffs`:56, `modelKeys60`:58, `noteOrder200`:62, `defaultOrder132`:63, `defaults`:64, `savePrefs`:72, `indexShowsName63`:82, `visibleCols`:83, `propertyChanged`:84, `persist`:100, `restore`:105, `mergeKeys`:153, `ink`:164, `rowType`:174, `applyRowFonts`:178, `setting74`:193, `switch74`:194, `card74`:195, `syncAll74`:196, `rowFontPanel`:200, `readRowFonts`:207, `rowExamples`:215, `fillRowFonts`:226, `theme`:236, `changePin`:274, `specSwitch`:287, `adjustView`:294, `specOwnerMode77`:332, `specOwner77`:333, `specHead77`:334, `renderSpecs`:339, `selectedAssembly`:342, `label`:364, `has`:365, `entry`:366, `visit`:380, `sortSpecs110`:420, `hideCol`:433, `noteStatus`:449, `setNote`:450, `saveDraft`:459, `sendNote`:463, `compareNotes`:491, `pullNotes`:498, `startNotes`:538, `flushNotes`:545

### 02-names.js
Имена файлов, обозначения, вхождение, дата изменения

`decorate`:1, `typeNote105`:17, `loadSnapshot`:27, `showLinked`:40, `saveStep`:47, `changeParentMode`:48, `indexExample122`:64, `standardIndex122`:69, `shortIndex`:87, `setFileMode`:91, `fullFileName`:102, `prepare43`:104, `filenameColumn`:121, `baseName77`:122, `indexTooltip63`:123, `nameDiff77`:129, `tidy`:130, `cut`:139, `pairText80`:146, `words`:147, `flush`:152, `edited103`:179, `inProject83`:183, `listed83`:189, `pairs80`:193, `label86`:199, `sepClass77`:204, `sepStrip77`:205, `fileTitle77`:206, `compareNames`:210, `clean`:216, `parentNumber`:244, `modelDepth64`:249, `railMarkup64`:254, `parentCell`:257, `parentLabel`:261, `modifiedTime`:271, `modifiedLabel`:279, `section130`:284, `canSection130`:285, `sectionSelect130`:286, `value`:294, `names77`:297, `opt`:299, `readNames77`:308, `bindNames77`:309, `draw`:310

### 03-pan.js
Прокрутка правой и средней кнопкой мыши

`panOptions`:3, `foldButton107`:9, `foldTarget107`:10, `panPanel`:17, `speed`:18, `fillPan`:29, `sync`:40, `readPan`:54, `installRightPan`:61, `end`:65, `start`:74, `step43`:80, `tick`:98, `velocity`:104, `grid`:113, `spot`:122, `short`:136, `fold`:201

### 04-grid.js
Документы, ширина и шапка основной таблицы

`measureCells`:2, `docOrder110`:14, `showsSpecs110`:18, `modelLinks`:19, `absent`:23, `active`:24, `longer60`:41, `fitModels`:42, `widthKey`:61, `colWidth`:62, `setColWidth`:63, `size`:66, `modes80`:72, `pickMode80`:75, `makeHead`:80, `toggleIndex60`:92, `toggleFile77`:93

### 04-filters.js
Фильтры значений и диапазона массы

`clearSelection`:1, `filterValue`:2, `mass34`:9, `massPass34`:10, `massFilter34`:16, `pos`:21, `val`:22, `print`:23, `label`:24, `draw`:37, `read`:48, `parse`:49, `filterBox`:69, `tally`:81

### 04-render.js
Отрисовка строк и иерархии

`render`:1, `quick200`:31, `match`:32, `visit`:50, `emptyText180`:105, `btn`:106

### 04-selection.js
Выделение и фон ячеек

`fillAlpha76`:2, `tintCells76`:3, `part`:9, `sync`:13, `selectObject180`:44, `onSelect180`:45, `selectInTree180`:47, `line`:50, `line`:68, `tone`:69

### 05-edit.js
Диалоги, сверка имён и подготовка правок

`modal`:1, `moveDialog134`:20, `placeDialog130`:50, `batchNames`:84, `dir`:86, `path`:87, `key`:88, `nameActions`:129, `validateEdit60`:143, `applyEdit60`:160, `materialShort60`:171

### 05-appearance.js
Цвета сборок, подписи типов и их предпросмотр

`typeKey64`:13, `defaultTypeColor64`:19, `safeColor64`:23, `badge64`:24, `appearancePanels64`:30, `picker`:32, `bindAppearance64`:37, `tab`:38, `fillTypes`:54, `refreshBadgePreview64`:67, `treePreview64`:73, `saveTypes64`:81, `typeLabel60`:87, `assemblyAppearance64`:91

### 05-inline.js
Ветки, компактные строки, редактор ячеек

`branchIds60`:1, `isCompact80`:9, `foldRow60`:10, `canInline60`:17, `inlineEdit60`:24, `hideTip`:46, `lost`:48, `cancel`:49, `edit`:96

### 05-ranges.js
Выделение диапазонов и заливка

`rect`:1, `selectPicked`:17, `copyPickedCells122`:21, `fillSet76`:61, `fillPanel76`:62, `apply`:72

### 05-open.js
Открытие документов и команды строки

`post`:2, `openFile`:4

### 05-view.js
Плотность строк и переключение представления

`drawCompact80`:2, `toggleRow77`:11, `squeezeRows104`:19, `showSqueeze104`:27, `syncSqueeze104`:34, `syncView74`:54

### 05-designations.js
Импорт децимальных номеров и ручное распределение

`designationList121`:1, `designationName121`:14, `designationPlan121`:19, `key`:20, `importDesignations121`:46, `chip`:62, `refresh`:66, `place`:96

### 06-order-colors.js
Порядок групп, цвета, слои, сортировка таблицы

`branchOrder`:1, `readColors`:35, `preview`:36, `fillLook`:51, `syncFontCols74`:61, `listLayers72`:109, `draw`:112, `draw`:139, `move`:154, `up`:161, `sortRows`:179, `compareTable60`:185, `get`:187, `convert`:198, `sortMain110`:205, `cycleModelSort63`:210

### 07-requests-files.js
`busy`, `request`, `task`, модели вне дерева, сравнение, правила слоёв

`paintProgress122`:2, `busy`:13, `request`:28, `chooseLibrary130`:37, `task`:61, `setOutside`:65, `drawReport`:76, `eligible`:84, `outCount`:85, `auditNow`:92, `quickMatch`:108, `tallyFiles`:119, `unique`:121, `matchForCount`:130, `selectBranch`:131, `drawCompare`:140, `parseLayers71`:141, `key113`:145, `unchecked113`:146, `off`:149, `setUnchecked113`:153, `fileExcluded72`:159, `drawingCheckOff133`:162, `setDrawingChecks133`:165, `excluded71`:174, `skip`:181, `skipped71`:185, `rest112`:193, `idle112`:194, `settle112`:199, `loadLayers71`:223, `track71`:239, `compactLine71`:246

### 08-drawings-base.js
Данные чертежей, ширины, миниатюры, масштаб

`drawingRows`:2, `stem`:18, `a4`:22, `asmDraw33`:31, `sbMark33`:32, `sbName33`:33, `drawTarget`:34, `drawFlag`:41, `drawPatch`:51, `readDrawings77`:60, `paintDeltas77`:73, `fitDrawings`:103, `drawWidths`:117, `scheduleTT`:131, `dwChoose`:150, `dwFilter`:159, `update`:182, `thumbCell`:196, `loadThumb`:202, `observeThumbs`:215, `drawBadge`:230, `drawingMode`:235, `zoomDraw`:256, `reveal70`:293, `find`:299, `rowToTop42`:307, `loadMappedSnapshot`:313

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

`badFields85`:1, `roughIssue87`:3, `before95`:5, `listed95`:6, `listedRough95`:7, `lostLink88`:8, `posMiss130`:12, `posText130`:18, `flags`:19, `valueAt`:25, `passes`:42, `updateLine`:66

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

`replaceDrawingText`:1, `invalidate`:57, `enable`:92

### 09-rename.js
Режим имени, переименование и переход к модели

`fileMode70`:1, `rename70`:15, `stem`:19, `locate70`:55

### 09-commands.js
Контекстное меню, заголовки и группировка

`toggle71`:2, `drawingCheckActions133`:8, `action`:13, `fill`:31, `invoke`:46, `list`:69, `openFilter`:100, `clearDrop`:110

### 09-events.js
Правки полей, выбор строк и сворачивание

`set`:1, `redraw`:5, `foldGroup42`:50, `foldCards73`:130

### 09-save.js
Обновление из моделей, закрытие, перечитывание и запись

`own`:69

### 10-tabs-home.js
Открытие и перечитывание чертежей, история

`openDrawings`:1, `openCached130`:24, `reading130`:39, `paintRead130`:46, `confirmDrawings130`:56, `say`:58, `refreshDrawings77`:77, `same`:79, `face`:83

### 10-apply.js
Проверка и применение правок, обновление проекта

`submitReview`:5, `pack`:18, `tally`:47, `act`:66

### 10-projects.js
Вкладки, архив и домашняя страница

`paintTabs`:5, `stash`:13, `activate`:19, `switchTab`:44, `addProject`:54, `close`:78, `bindTabMove111`:87, `place`:94, `move`:101, `up`:110, `orderTabs111`:126, `send`:138, `bytes79`:145, `archive79`:146, `watchArchive79`:159, `free`:161, `newTab`:181, `leaveBlank`:192, `hasFiles`:201, `dragOff`:202, `initTabs`:230, `openHome56`:245, `closeHome56`:257, `drawHome56`:261, `loadNext`:268, `pathField76`:291, `homePath76`:296, `bindPick76`:297, `saveHome76`:309, `addHome76`:316, `hint`:318, `editHome56`:326, `editTilePicture121`:345, `setFile`:353, `save`:366, `paste`:394, `bindTileMove56`:444, `clear`:454, `move`:455, `up`:470

### 10-browse.js
Встроенный проводник выбора сборки `pickAssembly113`: домашняя папка, диски, окно Windows как запасной вариант

`browseDialog113`:5, `pickAssembly113`:22, `finish`:26, `error`:28, `current`:29, `draw`:30, `mark`:43, `load`:53, `choose`:62, `pick`:67

### 11-purchases.js
Закупка и выгрузка в Excel

`kind`:2, `inScope`:6, `norm`:13, `normName`:14, `sourceName`:19, `grouped`:20, `unique`:29, `purchaseMode`:48, `showBuy`:59, `get`:64, `buyView`:76, `buildSheet`:98, `walk`:105, `ownerValues`:118, `val`:130, `group`:152, `checked`:157, `info`:170, `excelStyle122`:178, `excelFields122`:180, `color`:182, `readExcel122`:191, `bindExcel122`:192, `excelStyleDialog122`:193

### 12-row-menu.js
Меню строки, удаление компонентов, резервные копии

`dismiss`:2, `openMenu`:3, `exportMenu`:40, `dupActions33`:102, `trashDup33`:111, `rowTrashActions`:132, `removeRow`:143, `backup`:158

### 13-paint-settings.js
Покраска, палитра, расширенные настройки, колонки спецификации

`paintingTab35`:2, `toRgb`:5, `pad`:6, `paint`:7, `collect`:31, `advanced33`:69, `opt`:70, `select`:71, `addRule33`:111, `rules33`:116, `ignored33`:117, `read33`:123, `height33`:161, `currentRa35`:183, `rough33`:190, `signIcon93`:203, `roughBlock93`:204, `bindRough93`:212, `value`:216, `draw`:221, `press`:222, `choose`:232, `raCell35`:246, `suppressed`:252, `other33`:253, `duplicates33`:254, `ownerFilter33`:264, `matchOwner33`:278, `paletteMatch`:282, `by`:284, `swatch33`:291, `paintDialog`:294, `partKey`:308, `tally`:309, `refreshPaint`:314, `specCols33`:344, `specWidths36`:352, `specChoose33`:399, `pdf33Title`:416, `pdf33Settings`:417, `pdfLink33`:423, `style33`:430

### 14-preview.js
Предпросмотр моделей и проекций

`pdfVersion200`:6, `viewKey35`:7, `preview35`:8, `pump36`:18, `active`:26, `embedded36`:39, `next`:41, `previewUrl37`:52, `previewSource37`:55, `display36`:60, `valid`:64, `paint`:66, `sharpSpec111`:103, `dockPosition134`:132, `select`:176, `model36`:190, `text130`:202, `dockDocuments134`:207, `dockAvailable134`:231, `dockPreference134`:239, `dockMode134`:248, `dockPlan134`:262, `paintDock134`:272, `showDock36`:286, `load`:316, `updateDock36`:322, `refresh36`:332, `settings36`:338, `change36`:339, `previewOptions41`:344, `previewMenu41`:349, `root`:351, `options`:364, `apply`:366, `mark`:377, `show`:378, `chooseView`:387, `cancel33`:414, `enter36`:426, `next`:457, `drawFill33`:464, `apply`:468, `shift`:482, `addGrip`:507

### 15-fonts-headers.js
Шрифты, шапки и сворачивание столбцов

`fontColumn38`:6, `fontScope38`:7, `fontChooser38`:11, `appearance38`:16, `foldedColumn38`:25, `toggleColumn38`:26, `gridSide38`:36, `updateHeaders38`:46, `headerColumn38`:93, `columnMenu106`:103

### 16-dock.js
Боковая панель предпросмотра, открытие PDF

`sideChoice39`:3, `viewTitle39`:6, `currentKey39`:11, `loadViewNames39`:17, `fillViewList39`:23, `panelWidth39`:36, `wait200`:43, `dragBorder200`:44, `apply`:47, `openPdf39`:111, `horizontalRow41`:119, `depth`:124, `isChild`:125, `indicateRow40`:141, `cursorBody76`:152, `specCurrent200`:179, `panelSide42`:238, `resizeBoundary42`:241, `hidePreview42`:256, `centerRow200`:264, `followRow42`:271, `specPreview42`:282

### 17-export.js
Листы PDF, экспорт, водяной знак, фильтр по сборке

`pages42`:1, `update`:10, `specs42`:20, `sync`:24, `freshPdf200`:34, `mainSpecs42`:49, `scope42`:85, `keys`:88, `export42`:100, `run`:109, `step130`:150, `showNew130`:162, `watermark43`:171, `folder43`:192, `external44`:193, `ownerMatch44`:197, `updateOwnerCaption59`:204, `tally`:234, `specPdf43`:247, `paths43`:259, `exportSettings43`:260

### 18-viewer.js
Полноэкранный просмотр

`viewerEntries`:2, `keyOf`:5, `fromRow`:7, `printPdfs74`:37, `printFiles112`:42, `ready`:44, `formats`:52, `option`:53, `allowed`:57, `loadPapers`:58, `viewerNavigation`:87, `filteredEntries`:140, `inBranch`:142, `code`:155, `persist`:160, `size`:172, `finish`:187, `add`:194, `rebuild70`:198, `ownAssembly130`:236, `arrange`:248, `children`:251, `visit`:256, `select`:309, `browse45`:369, `close`:401

### 19-component-dialogs.js
Диалоги изменения компонента и форматов

`changeDialog46`:1, `props46`:34, `formatPanel46`:39, `options`:41, `all`:42, `formats46`:48, `islands46`:60, `newSpec130`:77, `outside46`:98, `takeIn46`:99

### 20-toolbars.js
Поиск и общие элементы панелей

`mountSearch65`:1, `active`:28, `syncSearch65`:45, `outDirOf65`:52, `outRows65`:53, `outFilters65`:59, `filterOutside65`:78, `mountToolbars59`:87, `house`:90, `syncToolbars55`:115

### 20-layout.js
mountBars72 — группы, кнопки, перенос старых настроек

`mountBars72`:1, `presets`:23, `rank`:38, `outside75`:42, `layers98`:53, `folder111`:64, `print112`:71, `stepBar130`:77, `related`:90, `normalize75`:91

### 20-position.js
Расчёт положения блоков и привязки

`schedule`:1, `blockLeft`:4, `tableEdges75`:7, `groups75`:20, `arrange75`:22, `snapLeft`:29, `lost200`:51, `position`:56, `place75`:93, `sizeOf`:95, `fit75`:151, `widthOf`:157

### 20-size.js
Размеры панелей и разделители

`resize75`:2, `box`:8, `glued`:11, `put`:21, `divider75`:58, `dropDivider75`:92, `natural75`:93, `height`:94

### 20-drag.js
Построение, перенос кнопок и сохранение раскладки

`rebuild`:1, `end`:47, `plan74`:52, `box`:59, `fits`:80, `preview74`:85, `freeze74`:97, `title`:168, `copy75`:203, `standard75`:205, `scopePreview46`:226

### 21-bar-layouts.js
Снимки расстановки кнопок: готовые и свои, раздел настроек «Кнопки»

`builtinBars75`:2, `at`:5, `table`:6, `after`:7, `sources`:12, `apply`:13, `rare`:14, `barsPanel75`:66, `bindDocOrder110`:72, `draw`:76, `move`:80, `bindBars75`:103, `draw`:107, `row`:109, `save`:123

### 22-materials.js
Окно выбора материала, подключённые библиотеки, раздел настроек «Материалы»

`libs78`:4, `libTitle78`:5, `materialChanges78`:9, `density78`:14, `pickMaterial78`:20, `choose`:38, `show`:46, `load`:56, `go`:73, `materialSearch78`:100, `known`:103, `mark`:104, `show`:109, `search`:117, `materialsPanel78`:168, `bindMaterials78`:173, `drawLibraries78`:191, `about`:198, `row`:199, `saveMaterials78`:205

### 22-material-drop.js
Приём материала, перетащенного из базы крепежа: подсветка и запись в группу ячеек `materialDrop113`

`dropTargets113`:4, `dropMark113`:14, `materialDrop113`:19

### 23-links.js
Красная и зелёная кнопки строк «Структуры», окна проблем и связей, восстановление связей чертежей

`drawings88`:3, `linkedTo88`:7, `lostDocs88`:8, `places88`:10, `linkCount88`:14, `fixed95`:17, `marks88`:23, `splitTitle88`:31, `backText97`:36, `showEdit103`:38, `skipBox113`:47, `bindSkip113`:48, `problems88`:54, `field`:57, `draw`:79, `linkGroups88`:114, `line`:116, `file`:117, `state`:118, `group`:119, `bindLinks88`:124, `links88`:137, `copyPaths90`:142, `relink88`:154, `repairLinks88`:164, `issues`:169, `syncLayers98`:197, `mountLayers98`:205, `draw`:212

### 24-card.js
Карточка объекта: окно со всеми сведениями о компоненте

`card105`:2, `grams`:5, `line`:6, `previous`:9, `input`:10, `field`:14, `reading`:15, `section`:16, `act`:17, `through`:109

### 25-structure.js
Мини-режим и скобки «Структуры», колёсико на «Вхождении», правка имён ПКИ, меню «Копировать / Вставить»

`keepsOpen111`:2, `sections200`:6, `sectionCount200`:7, `word`:11, `shortCode200`:16, `rowSize111`:17, `brackets111`:19, `line`:28, `tick`:29, `overText111`:48, `selectDirect111`:57, `bought111`:69, `ownerOnly111`:70, `ownerSteps111`:75, `stepOwner111`:86, `canRename111`:106, `buyName111`:107, `editBuyName111`:113, `close`:119, `lost`:120, `textField111`:143, `copyText111`:147, `pasteText111`:154

### 26-folder.js
Состояние, навигация и загрузка папок

`inFolder111`:13, `files111Look`:14, `shownCols111`:20, `colWidth111`:21, `fileKind111`:22, `fileIcon111`:23, `fileSize111`:28, `fileTime111`:29, `ctx111`:31, `ask111`:32, `starred111`:33, `upper111`:34, `fileUrl111`:35, `chosen111`:36, `folderMode111`:38, `startFolder111`:58, `refreshFolder111`:71, `goFolder111`:95, `above111`:107, `up111`:112, `home111`:121, `back111`:127, `folderNote111`:138, `doFolder111`:139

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

`looking111`:8, `lookFilter111`:9, `lookItems111`:11, `lookCurrent111`:15, `lookBar111`:19, `setLook111`:31, `openFavorite111`:40, `drawLook111`:56, `meta`:64, `markLook111`:70, `pagesOf111`:82, `drawStage111`:95, `loadStage111`:114, `showPage111`:134, `turnLook111`:146, `folderTiles111`:152, `stepLook111`:162, `tickLook111`:170, `lookKey111`:179, `wideLook111`:188, `ticksLook111`:189, `bindLook111`:190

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

`off130`:28, `decimalLook130`:33, `decimalRuns130`:35, `decimalWords130`:39, `n`:40, `decimalRules130`:44, `decimal130`:59, `checksFields130`:60, `row`:61, `group`:62, `bindChecks130`:74, `show`:76, `readChecks130`:87

### 33-spec-editor.js
—

`selectedAssembly150`:8, `format150`:19, `assemblyDrawing150`:22, `plain150`:24, `wrap150`:26, `sectionNo150`:27, `parts150`:30, `match150`:31, `links150`:33, `kind150`:43, `fill150`:51, `draft150`:73, `persist150`:90, `mutate150`:93, `root150`:103, `remount150`:104, `showSpecEditor150`:105, `commands150`:124, `addMissing150`:140, `mountEditor150`:144, `status150`:184, `at150`:194, `fit150`:195, `lines150`:206, `push`:208, `pending150`:222, `sectionToTree200`:243, `moveSection200`:263, `undoSheet200`:270, `acceptPending150`:276, `grid150`:295, `line`:297, `text150`:321, `frame150`:324, `line150`:345, `pendingTitle150`:384, `name`:385, `fitCell150`:394, `fitSheet150`:413, `run`:418, `drawSheet150`:421, `drawSources150`:450, `onSheet150`:482, `inBranch150`:483, `dockSheet150`:484, `componentHl150`:514, `sheetButton150`:524, `host`:525, `closeDock150`:536, `mountDock150`:547, `clearTree150`:563, `treeMarks150`:567, `highlight150`:584, `paintHl150`:595, `hover150`:613, `insert150`:667, `clearDrop150`:745

### 34-spec-check.js
—

`specCheck160`:3

### 35-spec-card.js
—

`specCardBody170`:4, `kind`:5, `specCard170`:16, `mine`:18, `bindCard170`:31

### 36-sb-drawing.js
—

`showDrawing180`:7, `load180`:34, `current`:37, `positions180`:53, `at`:55, `draw180`:61, `sheetHtml200`:71, `layout180`:76, `fitDrawing180`:83, `most`:84, `zoom180`:87, `paintLeaders180`:93, `leaderHl180`:124, `text200`:133, `ties200`:134, `litBy200`:150, `loadKeys200`:152, `keysFor200`:165, `componentOf200`:172, `goLeader200`:174, `showPart200`:194, `showBeside200`:198, `litLeaders200`:206, `count200`:210, `atLeader200`:221, `hideDockDrawing180`:257, `stepAssembly190`:268, `dockDrawing180`:288, `state`:299, `resized`:321, `leader`:324

### 37-remarks.js
—

`structureRemarks181`:7, `drawingRemarks181`:17, `specList181`:29, `specCount181`:38, `count181`:39, `showRemarks181`:50, `name`:52, `block`:53, `runSpec181`:81

### 38-tree-search.js
—

`treeHits182`:10, `drawChips182`:27, `outRow182`:37, `outShown182`:38, `outBase200`:55, `outMenu200`:62, `ask`:66, `again`:67, `toggleOut182`:87

### 39-keyboard180.js
—

—

### 40-view-state180.js
—

`viewState180`:3, `ids`:4, `rememberView180`:15, `applyView180`:21

### 41-halves190.js
—

`maximize190`:6, `swap190`:16

### 42-strip190.js
—

`stripRoot190`:15, `treeInside200`:24, `stripPages190`:28, `sb`:31, `stripHeight190`:60, `stripPageHeight190`:61, `stripAt190`:63, `stripMount190`:67, `resized`:112, `stripPaint190`:153, `stripTitle200`:162, `stripBuild190`:163, `stripWiden200`:177, `stripGo190`:186, `stripCurrent190`:194, `stripSettle190`:209, `specRow200`:222, `stripRowFirst200`:223, `stripMove200`:231, `go`:234, `stripTreeLater200`:245, `stripTree190`:250, `stripRow190`:268, `stripSpec200`:280, `stripZoom190`:286, `hideStrip190`:297, `dockStrip190`:304, `stripSb190`:332, `stripLeaders190`:335, `stripPlace190`:356, `stripPlaceAll190`:362, `stripMark190`:364, `stripNear190`:372, `stripLead190`:383

### 43-view190.js
—

`viewMount190`:7, `viewRoots190`:56, `branchHasDrawings190`:63, `code190`:68, `viewList190`:70, `seek190`:84, `viewFilter190`:85, `viewMark190`:100, `view190Toggle`:110

### 44-rules190.js
—

`rulesOf190`:15, `ruleOff190`:22, `setRule190`:27, `sbOff190`:36, `ruleBox190`:43, `row`:47, `part`:48, `bindRules190`:55

### 45-pins190.js
—

`pinCols190`:6, `togglePin190`:15, `placePins190`:20, `watchPins190`:51

### 46-equal190.js
—

`halfViews190`:14, `pairFits190`:22, `pairOther190`:23, `halfDock190`:24, `head`:42, `which`:76, `activeHalf190`:109, `layoutHalves190`:115, `syncHalves190`:131, `fill`:140, `assemblyOf190`:157, `halfView200`:166, `shownViews200`:171, `moveViews200`:179, `chooseView190`:197, `stepView190`:225, `showAssembly190`:233, `needTree190`:245, `pairRow190`:254, `pairShow190`:258, `pairFollow190`:263, `pairDock190`:270, `highlightRow190`:294

### 47-panels200.js
—

`hosted200`:5, `hostOf200`:6, `drawShown200`:12, `hostPanels200`:15, `lightDraw200`:41, `lightFolder200`:46, `focus200`:52, `top`:60, `loadPanels200`:72, `wholePanel200`:94, `toggleFiles200`:100, `decimal200`:108, `toggleDecimal200`:113, `followDraw200`:133, `markDraw200`:148, `viewOff200`:171, `openViews200`:175

### 48-spec-notes200.js
—

`treeArea200`:8, `drawArea200`:21, `narrows200`:24, `home200`:26, `setTree200`:35, `setDraw200`:41, `aimTree200`:48, `admit200`:53, `aimDraw200`:55, `chooseArea200`:62, `chooseRoot200`:63, `headerRoot200`:75, `switchOnly200`:81, `syncPaths200`:95, `specNote200`:128, `loadNotes200`:129, `live`:137, `paintNotes200`:164

### 49-find200.js
—

`findText200`:8, `findChips200`:9, `chipsWork200`:10, `remarkText200`:12, `ownText200`:16, `findIn200`:18, `where200`:24, `rowHit200`:28, `stripHit200`:30, `drawModels200`:35, `drawChip200`:40, `drawWhere200`:47, `half`:62, `showChips200`:96, `drawChipPop200`:107, `setFind200`:115, `applyFind200`:122, `pickChip200`:127, `clearFind200`:142, `stripAgain200`:149, `findDock200`:158, `foundEls200`:159, `paintFind200`:187, `nextFind200`:196, `syncFinds200`:217, `drawChipSet200`:241, `openChips200`:249, `saveChips200`:257, `move`:269, `dropChip200`:277, `say`:284, `drawModel200`:306, `drawNote200`:310, `noteRow200`:314, `paintDrawNotes200`:326

### 50-block200.js
—

`blockOn200`:8, `bracketOn200`:9, `treeBlock200`:10, `inside`:16, `drawBlock200`:19, `depth`:22, `fitBlock200`:34, `frameBlock200`:41, `paintBlocks200`:62, `go`:65

## CSS: `src/ui/css`

Подключаются по порядку номеров, поздние перекрывают ранние. Стили одного элемента бывают в нескольких файлах — ищи селектор Grep по всей папке.

`01-base.css`, `02-drawings.css`, `03-settings-paint.css`, `04-preview-specs.css`, `05-tree-viewer.css`, `06-edits-home.css`, `07-drawing-tree.css`, `08-owner-filter.css`, `09-viewer.css`, `10-toolbar-align.css`, `11-toolbar-blocks.css`, `12-panels-types.css`, `13-toolbars-compact.css`, `14-settings.css`, `15-materials.css`, `16-modes-pairs.css`, `17-card.css`, `18-structure.css`, `19-folder-look.css`, `19-folder.css`, `20-browse.css`, `21-material-drop.css`, `21-spec-editor.css`, `22-halves.css`, `23-sections200.css`
