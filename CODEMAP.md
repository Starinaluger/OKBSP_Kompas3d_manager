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
| Выбор сборки при открытии проекта | 10-browse.js (pickAssembly113) → /home56 action browse/browseHome → 26-browse.py. Вызывается из 10-projects.js: кнопка «Из Проводника…» и значок папки в окне плитки. Домашняя папка хранится в storage/browse-home.json |
| Запуск, окно, порт 49288 | `28-run.py`, `01-start.py` |

## Кнопки и команды

| Действие | Обработчик JS | Связанная функция JS | Запрос | Python |
| --- | --- | --- | --- | --- |
| Структура | 05-view.js:61 | render · 04-render.js:1 | — | — |
| Дерево / список | 05-view.js:62 | syncView74 · 05-view.js:54 | — | — |
| Спецификация | 01-core.js:385 | specSwitch · 01-core.js:243 | — | — |
| Крепёж | 11-purchases.js:55 | purchaseMode · 11-purchases.js:48 | — | — |
| ПКИ | 11-purchases.js:57 | purchaseMode · 11-purchases.js:48 | — | — |
| Чертежи | 10-tabs-home.js:93 | openDrawings · 10-tabs-home.js:1 | /cdw | cdw_action · `14-drawings.py`:81 |
| Применить и обновить | 09-save.js:44 | drawPatch · 08-drawings-base.js:51 | /cdw | cdw_action · `14-drawings.py`:81 |
| Закрыть чертежи | 09-save.js:14 | — | /cdw | cdw_action · `14-drawings.py`:81 |
| Заменить текст | 09-replace.js:106 | replaceDrawingText · 09-replace.js:1 | /cdw | cdw_action · `14-drawings.py`:81 |
| Применить изменения | 10-apply.js:64 | submitReview · 10-apply.js:5 | /apply | apply_changes · `11-apply-changes.py`:4 |
| PDF | 17-export.js:120 | export42 · 17-export.js:75 | /export | export · `08-export-pdf.py`:133 |
| Открыть модель из структуры | 05-open.js:9 | openFile · 05-open.js:4 | /open/… | open_for_edit · `03-kompas.py`:5 |
| Открыть модель из папки | 26-files-actions.js:3 | openFile111 · 26-files-actions.js:1 | /files111 | open_for_edit · `03-kompas.py`:5 |
| Изменить компонент | 19-component-dialogs.js:19 | changeDialog46 · 19-component-dialogs.js:1 | /change46 | change46 · `17-replace-component.py`:128 |
| Проверить свойства | 10-apply.js:20 | submitReview · 10-apply.js:5 | /preflight | preflight · `12-excel-history.py`:135 |
| Папка проекта | 26-folder.js:61 | folderMode111 · 26-folder.js:38 | /files111 | files_action · `19-storage.py`:1 |
| Вставить / переместить | 26-files-actions.js:143 | paste111 · 26-files-actions.js:137 | /files111 | files_action · `19-storage.py`:1 |
| STEP в деталь | 26-step.js:18 | stepToPart111 · 26-step.js:2 | /files111 | step_action · `19-step.py`:23 |
| Вверх / В проект | 26-files-menu.js:22 | up111 · 26-folder.js:107 | /files111 | files_folder · `19-folder.py`:44 |
| PDF + знак в папке проекта | 26-files-menu.js:26 | water111 · 26-files-actions.js:44 | /files111 | watermark42 · `08-export-pdf.py`:1 |
| Страницы PDF в папке проекта | 26-files-look.js:69 | pager111 · 26-files-view.js:141 | /files111 | files_action · `19-storage.py`:1 |
| Открыть проект из проводника | 10-projects.js:197 | pickAssembly113 · 10-browse.js:22 | /home56 | browse_action · `26-browse.py`:14 |
| Сделать папку домашней | 10-browse.js:90 | pickAssembly113 · 10-browse.js:22 | /home56 | browse_action · `26-browse.py`:14 |

## Запросы интерфейса

Интерфейс вызывает `request('/адрес', параметры)` → `Handler.do_POST` → `operation()` в `20-operation.py`.

| Адрес | Функция Python | Файл | Откуда вызывается (JS) |
| --- | --- | --- | --- |
| `/links112` | `links_next` | `08-export-pdf.py`:64 | 07-requests-files.js |
| `/home56` | `home_action` | `26-home.py`:59 | 10-browse.js, 10-projects.js, 26-files-actions.js |
| `/clipboard` | `clipboard_text` | `19-thumbs.py`:29 | 25-structure.js |
| `/files111` | `files_action` | `19-storage.py`:1 | 26-folder.js |
| `/specPreview` | `spec_preview` | `18-spec-preview.py`:8 | 14-preview.js |
| `/project79` | `project_action` | `25-archive.py`:61 | 10-projects.js |
| `/change46` | `change46` | `17-replace-component.py`:128 | 19-component-dialogs.js |
| `/repair45` | `repair45` | `16-repair.py`:5 | 23-links.js |
| `/views` | `custom_views` | `15-projections.py`:136 | 16-dock.js |
| `/projection` | `projection35` | `15-projections.py`:151 | 14-preview.js |
| `/savePalette` | `save_palette35` | `15-projections.py`:222 | 13-paint-settings.js |
| `/preflight` | `preflight` | `12-excel-history.py`:135 | 10-apply.js |
| `/materials` | `material_action` | `09-materials.py`:147 | 22-materials.js |
| `/history` | `history_action` | `12-excel-history.py`:76 | 10-tabs-home.js |
| `/cdw` | `cdw_action` | `14-drawings.py`:81 | 08-drawings-base.js, 09-commands.js, 09-replace.js, 09-save.js, 10-tabs-home.js |
| `/prefs` | `prefs_save` | `04-notes-prefs.py`:116 | 01-core.js |
| `/notes` | `note_action` | `04-notes-prefs.py`:69 | 01-core.js |
| `/tabs` | `tabs_action` | `27-tabs.py`:40 | 10-projects.js |
| `/add` | `tabs_action` | `27-tabs.py`:40 | 10-projects.js |
| `/select` | `tabs_action` | `27-tabs.py`:40 | 10-projects.js |
| `/close` | `tabs_action` | `27-tabs.py`:40 | 10-projects.js |
| `/excel` | `excel_export` | `12-excel-history.py`:8 | 11-purchases.js |
| `/pin` | `pin_window` | `04-notes-prefs.py`:3 | 01-core.js |
| `/apply` | `apply_changes` | `11-apply-changes.py`:4 | 09-rename.js, 10-apply.js, 26-files-actions.js |
| `/update` | `update` | `03-kompas.py`:43 | 10-apply.js, 10-tabs-home.js |
| `/audit` | `audit` | `06-specs-audit.py`:70 | 07-requests-files.js, 12-row-menu.js |
| `/remove` | `remove_component` | `07-remove-trash.py`:1 | 12-row-menu.js |
| `/trash` | `trash` | `07-remove-trash.py`:122 | 07-requests-files.js, 12-row-menu.js |
| `/restore` | `restore` | `07-remove-trash.py`:135 | 07-requests-files.js |
| `/layers` | `layer_list42` | `08-export-pdf.py`:119 | 05-inline.js, 06-order-colors.js, 07-requests-files.js |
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

`ident`:1, `prop`:2, `token`:5, `update_index_examples122`:9, `index`:29, `show_scan_progress122`:36, `scan`:45, `materials`:158

Меняет общие переменные: `_index_rules122`

### 03-kompas.py
Связь с КОМПАС (`connect`, `app`), открытие документов, `snapshot` и `update`, индекс зависимостей

`open_for_edit`:5, `connect`:21, `opened`:26, `document`:35, `rootfile`:42, `update`:43, `projectfiles`:53, `refcachefile`:60, `filehash`:62, `dependency_index`:67

Меняет общие переменные: `app`, `snapshot`

### 04-notes-prefs.py
Закрепление окна, заметки к файлам, настройки пользователя (`prefs_load`/`prefs_save`)

`pin_window`:3, `note_key`:31, `note_catalog`:39, `note_read`:43, `note_save`:50, `note_action`:69, `copy_notes`:78, `client_file`:92, `prefs_load`:102, `prefs_save`:116

### 05-export-find.py
Форматы листов PDF, поиск папок экспорта и готовых PDF для чертежей

`pdf_formats`:4, `spec_sheets`:19, `spec_stems43`:23, `order43`:25, `duplicate_paths`:33, `export_dirs43`:39, `views43`:52, `match43`:62, `extras43`:153

### 06-specs-audit.py
Поиск спецификаций, проверка проекта (`audit`), новые папки и перенос файлов

`find_specs`:3, `audit`:70, `newfolder`:107, `relocate`:113

### 07-remove-trash.py
Удаление компонентов из сборки, корзина Trash и восстановление

`remove_component`:1, `trash`:122, `restore`:135

Меняет общие переменные: `snapshot`

### 08-export-pdf.py
Водяной знак, публикация и архив PDF, проверка слоёв, экспорт (`export`)

`watermark42`:1, `publish42`:23, `archive42`:42, `links_next`:64, `links_finish`:73, `check_layers71`:78, `layer_list42`:119, `export`:133

### 09-materials.py
Материалы: оптика, плотности, библиотеки материалов и крепежа, поиск

`readaliases`:3, `require`:5, `optical`:8, `sheet_formats`:15, `local_marks35`:24, `rough`:40, `colorhex`:45, `layerno`:48, `densities`:51, `plain`:63, `library_title`:64, `material_library`:66, `material_libs`:119, `fastener_library`:122, `library_info`:129, `library_search`:136, `material_action`:147, `known_densities`:179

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

`drawing_cache77`:4, `show_drawing_progress130`:11, `read_drawing77`:16, `list_drawings77`:35, `cached_drawings130`:70, `cdw_action`:81

### 15-projections.py
Проекции и предпросмотр моделей, виды, палитра, шероховатость

`standard_view`:3, `spline_points`:20, `read_projection35`:46, `geometry35`:88, `render35`:101, `preview_model`:128, `custom_views`:136, `projection35`:151, `combine_views`:190, `projection_image`:207, `save_palette35`:222, `ra35`:252, `set_ra35`:256

### 16-repair.py
Восстановление связей (`repair45`)

`repair45`:5

### 17-replace-component.py
Замена компонента в сборке (`change46`)

`components46`:3, `sequence46`:5, `same46`:7, `geometry46`:9, `use46`:13, `get_prop46`:26, `props46`:34, `write_props46`:51, `build46`:72, `standard_target46`:120, `change46`:128

Меняет общие переменные: `snapshot`

### 17-take-in.py
Забрать внешний файл в проект: копия и подстановка в сборки (`take_in46`)

`take_in46`:5

Меняет общие переменные: `snapshot`

### 18-spec-preview.py
Предпросмотр листов спецификации SPW

`spec_sheet`:7, `spec_preview`:8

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

`model_thumb`:8, `pdf_thumb`:27, `preview_request`:42, `send_thumb`:62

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

### 28-run.py
Сервер, вторая копия программы, окно pywebview, запуск (`run`)

`class Server`:1 (server_bind), `page_version`:8, `port_owners`:11, `other_copy`:14, `run`:35

Меняет общие переменные: `native`

## JavaScript: `src/ui/js`

Все файлы — один общий `<script>` (порядок подключения в `src/ui/page.html`). Ниже функции, включая вложенные, с номером строки.

### 01-core.js
Иконки, общее состояние, настройки, тема, спецификации, заметки

`icon`:7, `esc`:19, `diffs`:23, `modelKeys60`:25, `defaults`:26, `savePrefs`:34, `indexShowsName63`:44, `visibleCols`:45, `propertyChanged`:46, `persist`:61, `restore`:66, `mergeKeys`:114, `ink`:125, `rowType`:135, `applyRowFonts`:139, `setting74`:154, `switch74`:155, `card74`:156, `syncAll74`:157, `rowFontPanel`:161, `readRowFonts`:168, `rowExamples`:176, `fillRowFonts`:187, `theme`:197, `changePin`:230, `specSwitch`:243, `adjustView`:250, `specOwnerMode77`:287, `specOwner77`:288, `specHead77`:289, `renderSpecs`:294, `selectedAssembly`:297, `label`:319, `has`:320, `entry`:321, `visit`:335, `sortSpecs110`:375, `hideCol`:388, `noteStatus`:404, `setNote`:405, `saveDraft`:413, `sendNote`:417, `compareNotes`:445, `pullNotes`:452, `startNotes`:492, `flushNotes`:499

### 02-names.js
Имена файлов, обозначения, вхождение, дата изменения

`decorate`:1, `typeNote105`:17, `loadSnapshot`:27, `showLinked`:40, `saveStep`:47, `changeParentMode`:48, `indexExample122`:64, `standardIndex122`:69, `shortIndex`:87, `setFileMode`:91, `fullFileName`:102, `prepare43`:104, `filenameColumn`:121, `baseName77`:122, `indexTooltip63`:123, `nameDiff77`:129, `tidy`:130, `cut`:139, `pairText80`:146, `words`:147, `flush`:152, `edited103`:179, `inProject83`:183, `listed83`:189, `pairs80`:193, `label86`:199, `sepClass77`:204, `sepStrip77`:205, `fileTitle77`:206, `compareNames`:210, `clean`:216, `parentNumber`:244, `modelDepth64`:249, `railMarkup64`:254, `parentCell`:257, `parentLabel`:261, `modifiedTime`:271, `modifiedLabel`:279, `value`:283, `names77`:286, `opt`:288, `readNames77`:297, `bindNames77`:298, `draw`:299

### 03-pan.js
Прокрутка правой и средней кнопкой мыши

`panOptions`:3, `foldButton107`:9, `foldTarget107`:10, `panPanel`:17, `speed`:18, `fillPan`:29, `sync`:40, `readPan`:54, `installRightPan`:61, `end`:65, `start`:74, `step43`:80, `tick`:98, `velocity`:104, `grid`:113, `spot`:121, `short`:135, `fold`:200

### 04-grid.js
Документы, ширина и шапка основной таблицы

`measureCells`:2, `docOrder110`:14, `showsSpecs110`:18, `modelLinks`:19, `absent`:23, `active`:24, `longer60`:41, `fitModels`:42, `widthKey`:61, `colWidth`:62, `setColWidth`:63, `size`:66, `modes80`:72, `pickMode80`:75, `makeHead`:80, `toggleIndex60`:92, `toggleFile77`:93

### 04-filters.js
Фильтры значений и диапазона массы

`clearSelection`:1, `filterValue`:2, `mass34`:9, `massPass34`:10, `massFilter34`:16, `pos`:21, `val`:22, `print`:23, `label`:24, `draw`:37, `read`:48, `parse`:49, `filterBox`:69, `tally`:85

### 04-render.js
Отрисовка строк и иерархии

`render`:1, `baseMatch`:28, `match`:30, `visit`:45

### 04-selection.js
Выделение и фон ячеек

`fillAlpha76`:2, `tintCells76`:3, `part`:9, `sync`:13, `line`:42, `tone`:43

### 05-edit.js
Диалоги, сверка имён и подготовка правок

`modal`:1, `batchNames`:27, `dir`:29, `path`:30, `key`:31, `nameActions`:72, `validateEdit60`:86, `applyEdit60`:97, `materialShort60`:108

### 05-appearance.js
Цвета сборок, подписи типов и их предпросмотр

`typeKey64`:13, `defaultTypeColor64`:19, `safeColor64`:23, `badge64`:24, `appearancePanels64`:30, `picker`:32, `bindAppearance64`:37, `tab`:38, `fillTypes`:54, `refreshBadgePreview64`:67, `treePreview64`:73, `saveTypes64`:81, `typeLabel60`:87, `assemblyAppearance64`:91

### 05-inline.js
Ветки, компактные строки, редактор ячеек

`branchIds60`:1, `isCompact80`:9, `foldRow60`:10, `canInline60`:17, `inlineEdit60`:24, `hideTip`:46, `lost`:48, `cancel`:49, `edit`:95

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

`branchOrder`:1, `readColors`:35, `preview`:36, `fillLook`:51, `syncFontCols74`:61, `listLayers72`:109, `draw`:112, `draw`:139, `sortRows`:156, `compareTable60`:162, `get`:164, `convert`:175, `sortMain110`:182, `cycleModelSort63`:187

### 07-requests-files.js
`busy`, `request`, `task`, модели вне дерева, сравнение, правила слоёв

`paintProgress122`:2, `busy`:13, `request`:28, `task`:35, `setOutside`:39, `drawReport`:50, `eligible`:58, `outCount`:59, `auditNow`:66, `quickMatch`:82, `tallyFiles`:93, `unique`:95, `matchForCount`:104, `selectBranch`:105, `drawCompare`:114, `parseLayers71`:115, `key113`:119, `unchecked113`:120, `off`:123, `setUnchecked113`:127, `fileExcluded72`:133, `excluded71`:136, `skip`:142, `skipped71`:146, `rest112`:155, `idle112`:156, `settle112`:161, `loadLayers71`:185, `track71`:201, `compactLine71`:208

### 08-drawings-base.js
Данные чертежей, ширины, миниатюры, масштаб

`drawingRows`:2, `stem`:18, `a4`:22, `asmDraw33`:31, `sbMark33`:32, `sbName33`:33, `drawTarget`:34, `drawFlag`:41, `drawPatch`:51, `readDrawings77`:60, `paintDeltas77`:73, `fitDrawings`:103, `drawWidths`:117, `scheduleTT`:131, `dwChoose`:150, `dwFilter`:159, `update`:182, `thumbCell`:196, `loadThumb`:202, `observeThumbs`:215, `drawBadge`:230, `drawingMode`:235, `zoomDraw`:253, `reveal70`:290, `find`:295, `rowToTop42`:303, `loadMappedSnapshot`:309

### 09-drawings-panel.js
showDrawings — состояние панели и выбор строк

`showDrawings`:2, `controls`:11, `pending`:20, `eligibleDrawings`:25, `paintChecks`:32, `mark`:43, `toggleDraw`:65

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

`label`:4, `group`:5, `identity`:27, `assembly`:28, `numbers`:33, `uids`:71, `relevant`:76, `ownerText`:80, `setOwnerMode`:81, `drawOwnerButton`:87, `tallyOwners`:95, `applyOwners`:107, `activeGroups`:111, `ownerList`:129, `groupTitle`:177

### 09-checks.js
Замечания, фильтрация и состояние строки

`badFields85`:1, `roughIssue87`:3, `before95`:5, `listed95`:6, `listedRough95`:7, `lostLink88`:8, `flags`:9, `valueAt`:15, `passes`:32, `updateLine`:56

### 09-sort.js
Сортировка, поиск и видимость

`sortValue`:1, `sortedIds`:11, `own`:15, `drawHeader`:26, `changeSort`:35, `searchWords`:39, `matchesText`:40, `refresh`:47

### 09-names.js
Имена файлов и расхождения

`names86`:2, `alike`:5, `nameLines86`:10, `line`:13, `problems87`:18, `section`:20, `row`:21, `block`:23, `store`:28, `draw`:43, `takeName86`:68, `editName86`:74, `finish`:81, `fileDelta77`:94, `norm77`:97

### 09-cells.js
Построение ячеек и строк

`cell`:1, `build`:28, `line`:41, `commit`:60

### 09-replace.js
Групповая замена текста

`replaceDrawingText`:1, `invalidate`:56, `enable`:91

### 09-rename.js
Режим имени, переименование и переход к модели

`fileMode70`:1, `rename70`:15, `stem`:19, `locate70`:55

### 09-commands.js
Контекстное меню, заголовки и группировка

`toggle71`:2, `fill`:13, `invoke`:20, `list`:32, `openFilter`:63, `clearDrop`:73

### 09-events.js
Правки полей, выбор строк и сворачивание

`set`:1, `redraw`:5, `foldGroup42`:38, `foldCards73`:118

### 09-save.js
Обновление из моделей, закрытие, перечитывание и запись

`own`:68

### 10-tabs-home.js
Открытие и перечитывание чертежей, история

`openDrawings`:1, `openCached130`:24, `reading130`:39, `paintRead130`:46, `confirmDrawings130`:56, `say`:58, `refreshDrawings77`:77, `same`:79, `face`:83

### 10-apply.js
Проверка и применение правок, обновление проекта

`submitReview`:5, `pack`:18, `tally`:47, `act`:66

### 10-projects.js
Вкладки, архив и домашняя страница

`paintTabs`:5, `stash`:13, `activate`:18, `switchTab`:41, `addProject`:51, `close`:75, `bindTabMove111`:84, `place`:91, `move`:98, `up`:107, `orderTabs111`:123, `send`:135, `bytes79`:142, `archive79`:143, `watchArchive79`:156, `free`:158, `newTab`:178, `leaveBlank`:189, `hasFiles`:198, `dragOff`:199, `initTabs`:224, `openHome56`:239, `closeHome56`:251, `drawHome56`:255, `loadNext`:262, `pathField76`:285, `homePath76`:290, `bindPick76`:291, `saveHome76`:303, `addHome76`:310, `hint`:312, `editHome56`:320, `editTilePicture121`:339, `setFile`:347, `save`:360, `paste`:388, `bindTileMove56`:438, `clear`:448, `move`:449, `up`:464

### 10-browse.js
Встроенный проводник выбора сборки `pickAssembly113`: домашняя папка, диски, окно Windows как запасной вариант

`browseDialog113`:5, `pickAssembly113`:22, `finish`:26, `error`:28, `current`:29, `draw`:30, `mark`:43, `load`:53, `choose`:62, `pick`:67

### 11-purchases.js
Закупка и выгрузка в Excel

`kind`:2, `inScope`:6, `norm`:13, `normName`:14, `sourceName`:19, `grouped`:20, `unique`:29, `purchaseMode`:48, `showBuy`:59, `get`:64, `buyView`:76, `buildSheet`:98, `walk`:105, `ownerValues`:118, `val`:130, `group`:151, `checked`:156, `info`:169, `excelStyle122`:177, `excelFields122`:179, `color`:181, `readExcel122`:190, `bindExcel122`:191, `excelStyleDialog122`:192

### 12-row-menu.js
Меню строки, удаление компонентов, резервные копии

`dismiss`:2, `openMenu`:3, `exportMenu`:40, `dupActions33`:98, `trashDup33`:107, `rowTrashActions`:128, `removeRow`:138, `backup`:152

### 13-paint-settings.js
Покраска, палитра, расширенные настройки, колонки спецификации

`paintingTab35`:2, `toRgb`:5, `pad`:6, `paint`:7, `collect`:31, `advanced33`:69, `opt`:70, `select`:71, `addRule33`:112, `rules33`:117, `ignored33`:118, `read33`:124, `height33`:162, `currentRa35`:184, `rough33`:191, `signIcon93`:204, `roughBlock93`:205, `bindRough93`:213, `value`:217, `draw`:222, `press`:223, `choose`:233, `raCell35`:247, `suppressed`:253, `other33`:254, `duplicates33`:255, `ownerFilter33`:265, `matchOwner33`:279, `paletteMatch`:283, `by`:285, `swatch33`:292, `paintDialog`:295, `partKey`:309, `tally`:310, `refreshPaint`:315, `specCols33`:345, `specWidths36`:353, `specChoose33`:400, `pdf33Title`:417, `pdf33Settings`:418, `pdfLink33`:424, `style33`:431

### 14-preview.js
Предпросмотр моделей и проекций

`viewKey35`:3, `preview35`:4, `pump36`:14, `active`:22, `embedded36`:35, `next`:37, `previewUrl37`:48, `previewSource37`:51, `display36`:56, `valid`:60, `paint`:62, `sharpSpec111`:99, `select`:129, `model36`:143, `text130`:152, `showDock36`:157, `load`:172, `updateDock36`:180, `refresh36`:188, `settings36`:194, `change36`:195, `previewOptions41`:200, `previewMenu41`:205, `root`:207, `options`:221, `apply`:223, `mark`:234, `show`:235, `chooseView`:244, `cancel33`:271, `enter36`:283, `next`:314, `drawFill33`:321, `apply`:325, `shift`:339, `addGrip`:364

### 15-fonts-headers.js
Шрифты, шапки и сворачивание столбцов

`fontColumn38`:6, `fontScope38`:7, `fontChooser38`:11, `appearance38`:16, `foldedColumn38`:25, `toggleColumn38`:26, `gridSide38`:36, `updateHeaders38`:46, `headerColumn38`:93, `columnMenu106`:103

### 16-dock.js
Боковая панель предпросмотра, открытие PDF

`sideChoice39`:3, `viewTitle39`:6, `currentKey39`:11, `loadViewNames39`:17, `fillViewList39`:23, `panelWidth39`:33, `openPdf39`:85, `horizontalRow41`:93, `depth`:98, `isChild`:99, `indicateRow40`:115, `cursorBody76`:125, `panelSide42`:183, `resizeBoundary42`:186, `hidePreview42`:201, `followRow42`:208, `specPreview42`:219

### 17-export.js
Листы PDF, экспорт, водяной знак, фильтр по сборке

`pages42`:1, `update`:9, `specs42`:19, `sync`:23, `mainSpecs42`:31, `scope42`:60, `keys`:63, `export42`:75, `run`:84, `watermark43`:123, `folder43`:144, `external44`:145, `ownerMatch44`:149, `updateOwnerCaption59`:156, `tally`:185, `specPdf43`:198, `paths43`:209, `exportSettings43`:210

### 18-viewer.js
Полноэкранный просмотр

`viewerEntries`:2, `keyOf`:5, `fromRow`:7, `printPdfs74`:37, `printFiles112`:42, `ready`:44, `formats`:52, `option`:53, `allowed`:57, `loadPapers`:58, `viewerNavigation`:87, `filteredEntries`:140, `inBranch`:142, `code`:155, `persist`:160, `size`:172, `finish`:187, `add`:194, `rebuild70`:198, `arrange`:230, `children`:233, `visit`:238, `select`:291, `browse45`:340, `close`:374

### 19-component-dialogs.js
Диалоги изменения компонента и форматов

`changeDialog46`:1, `props46`:31, `formatPanel46`:36, `options`:38, `all`:39, `formats46`:45, `islands46`:57, `outside46`:74, `takeIn46`:75

### 20-toolbars.js
Поиск и общие элементы панелей

`mountSearch65`:1, `active`:26, `syncSearch65`:43, `outDirOf65`:50, `outRows65`:51, `outFilters65`:57, `filterOutside65`:76, `mountToolbars59`:85, `house`:88, `syncToolbars55`:113

### 20-layout.js
mountBars72 — группы, кнопки, перенос старых настроек

`mountBars72`:1, `presets`:23, `rank`:38, `outside75`:42, `layers98`:53, `folder111`:64, `print112`:71, `related`:84, `normalize75`:85

### 20-position.js
Расчёт положения блоков и привязки

`schedule`:1, `blockLeft`:4, `tableEdges75`:7, `groups75`:20, `arrange75`:22, `snapLeft`:29, `position`:50, `place75`:80, `sizeOf`:82, `fit75`:138, `widthOf`:144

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

### 23-links.js
Красная и зелёная кнопки строк «Структуры», окна проблем и связей, восстановление связей чертежей

`drawings88`:3, `linkedTo88`:7, `lostDocs88`:8, `places88`:10, `linkCount88`:14, `fixed95`:17, `marks88`:23, `splitTitle88`:31, `backText97`:36, `showEdit103`:38, `skipBox113`:47, `bindSkip113`:48, `problems88`:52, `field`:55, `draw`:74, `linkGroups88`:109, `line`:111, `file`:112, `state`:113, `group`:114, `bindLinks88`:119, `links88`:132, `copyPaths90`:137, `relink88`:149, `repairLinks88`:159, `issues`:164, `syncLayers98`:192, `mountLayers98`:199, `draw`:206

### 24-card.js
Карточка объекта: окно со всеми сведениями о компоненте

`card105`:2, `grams`:5, `line`:6, `prop`:8, `section`:9, `act`:10, `through`:43

### 25-structure.js
Мини-режим и скобки «Структуры», колёсико на «Вхождении», правка имён ПКИ, меню «Копировать / Вставить»

`keepsOpen111`:2, `rowSize111`:3, `brackets111`:5, `line`:12, `tick`:13, `overText111`:27, `selectDirect111`:36, `bought111`:48, `ownerOnly111`:49, `ownerSteps111`:54, `stepOwner111`:65, `canRename111`:85, `buyName111`:86, `editBuyName111`:92, `close`:98, `lost`:99, `textField111`:122, `copyText111`:126, `pasteText111`:133

### 26-folder.js
Состояние, навигация и загрузка папок

`inFolder111`:13, `files111Look`:14, `shownCols111`:20, `colWidth111`:21, `fileKind111`:22, `fileIcon111`:23, `fileSize111`:28, `fileTime111`:29, `ctx111`:31, `ask111`:32, `starred111`:33, `upper111`:34, `fileUrl111`:35, `chosen111`:36, `folderMode111`:38, `startFolder111`:53, `refreshFolder111`:66, `goFolder111`:90, `above111`:102, `up111`:107, `home111`:116, `back111`:122, `folderNote111`:133, `doFolder111`:134

### 26-files-view.js
Дерево папок, список, сортировка и предпросмотр

`drawFolder111`:3, `projectPath111`:29, `drawTree111`:35, `row`:38, `walk`:39, `allFiles111`:45, `sorted111`:50, `chips111`:55, `drawFiles111`:60, `star`:64, `attrs`:65, `head`:73, `showPicture111`:93, `markFiles111`:100, `placeInfo111`:108, `drawInfo111`:118, `pager111`:141, `update`:159

### 26-files-actions.js
Открытие, избранное, буфер обмена, переименование и удаление

`openFile111`:1, `star111`:5, `chooseBase111`:6, `setBase111`:15, `homeItem111`:19, `homeMenu111`:28, `hint`:36, `baseList111`:41, `water111`:44, `skips111`:60, `skipMenu111`:61, `setSkips111`:66, `drawSkips111`:71, `skipFolders111`:77, `makeFolder111`:94, `renameFile111`:102, `clip111`:132, `paste111`:137, `deleteFiles111`:149

### 26-step.js
Импорт STEP и выбор папки

`stepToPart111`:2, `row`:7, `isStep111`:31

### 26-files-menu.js
Меню, мышь и клавиатура

`fileMenu111`:1, `view111`:11, `bindFolder111`:12, `sortBy`:15, `bindBand111`:93, `at`:98, `update`:102, `move`:123, `up`:129, `bindInfoSplit111`:151, `bindColumns111`:165, `columnsMenu111`:195, `pick111`:201

### 26-files-look.js
Режим «Просмотр» папки проекта: крупный лист, список с отметками

`looking111`:8, `lookFilter111`:9, `lookItems111`:11, `lookCurrent111`:15, `lookBar111`:19, `setLook111`:31, `drawLook111`:40, `meta`:48, `markLook111`:54, `pagesOf111`:66, `drawStage111`:79, `loadStage111`:98, `showPage111`:118, `turnLook111`:130, `folderTiles111`:136, `stepLook111`:146, `tickLook111`:154, `lookKey111`:163, `wideLook111`:172, `ticksLook111`:173, `bindLook111`:174

### 26-files-free.js
Вкладка «Проводник» без проекта: от домашней папки (параметр `free` в `/files111`)

`openFree111`:5, `leaveFree111`:25, `closeFree111`:34

### 26-files-peek.js
Предпросмотр TXT, Word, Excel, ZIP; упаковать и распаковать ZIP

`peekOf111`:5, `showPeek111`:14, `copyText111`:41, `peekText111`:49, `peekTable111`:57, `letter`:59, `bindPeekGrid121`:63, `close`:77, `applyWidth`:98, `pack111`:112, `unpack111`:120

### 26-files-jump.js
—

`fullPath111`:3, `relPath111`:4, `goPath111`:16, `editPath111`:24, `done`:32, `rowOfFile111`:49, `toStructure111`:54, `revealFile111`:59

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

`off130`:27, `decimalLook130`:32, `decimalRuns130`:34, `decimalWords130`:38, `n`:39, `decimalRules130`:43, `decimal130`:58, `checksFields130`:59, `row`:60, `group`:61, `bindChecks130`:73, `show`:75, `readChecks130`:86

## CSS: `src/ui/css`

Подключаются по порядку номеров, поздние перекрывают ранние. Стили одного элемента бывают в нескольких файлах — ищи селектор Grep по всей папке.

`01-base.css`, `02-drawings.css`, `03-settings-paint.css`, `04-preview-specs.css`, `05-tree-viewer.css`, `06-edits-home.css`, `07-drawing-tree.css`, `08-owner-filter.css`, `09-viewer.css`, `10-toolbar-align.css`, `11-toolbar-blocks.css`, `12-panels-types.css`, `13-toolbars-compact.css`, `14-settings.css`, `15-materials.css`, `16-modes-pairs.css`, `17-card.css`, `18-structure.css`, `19-folder-look.css`, `19-folder.css`, `20-browse.css`
