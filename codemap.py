"""codemap.py: пересобирает CODEMAP.md — карту кода для людей и ИИ.

Запуск из корня репозитория после правок: python codemap.py
Описания файлов задаются ниже вручную, списки функций и номера строк берутся из кода.
"""
import ast
import re
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent
PY = ROOT / 'src' / 'py'
JS = ROOT / 'src' / 'ui' / 'js'
CSS = ROOT / 'src' / 'ui' / 'css'

PY_ABOUT = {
    '01-start.py': 'Импорты, пути (`here`, `assets`, `storage`), кэш win32com для EXE, адрес сервера',
    '02-scan.py': 'Чтение сборки: свойства, обозначения, индекс файлов проекта (`scan`, `index`)',
    '03-kompas.py': 'Связь с КОМПАС (`connect`, `app`), открытие документов, `snapshot` и `update`, индекс зависимостей',
    '04-notes-prefs.py': 'Закрепление окна, заметки к файлам, настройки пользователя (`prefs_load`/`prefs_save`)',
    '05-export-find.py': 'Форматы листов PDF, поиск папок экспорта и готовых PDF для чертежей',
    '06-specs-audit.py': 'Поиск спецификаций, проверка проекта (`audit`), новые папки и перенос файлов',
    '07-remove-trash.py': 'Удаление компонентов из сборки, корзина Trash и восстановление',
    '08-export-pdf.py': 'Водяной знак, публикация и архив PDF, проверка слоёв, экспорт (`export`)',
    '09-material-drop.py': 'Перенос материала мышью из базы крепежа: POST /dropMaterial113 → экран в окно → materialDrop113 в странице (`material_drop113`)',
    '09-materials.py':'Материалы: оптика, плотности, библиотеки материалов и крепежа, поиск',
    '10-links-rename.py': 'Ссылки чертежей на модели, слои, запись документов, переименование чертежа',
    '10-safe-write.py': 'Запись «всё или ничего»: проверка документов заранее, возврат всех файлов, прерванные записи (`papers200`, `back200`, `unfinished200`)',
    '11-apply-changes.py': 'Применение правок таблицы: обозначения, наименования, переименование файлов (`apply_changes`)',
    '12-excel-history.py': 'Выгрузка в Excel, история шагов и отмена, предпроверка (`preflight`)',
    '13-stamp-tt.py': 'Штамп и ТТ в CDW, поиск и массовая замена текста, чтение и запись чертежей',
    '14-drawings.py': 'Список чертежей и их кэш, операции с CDW (`cdw_action`)',
    '15-projections.py': 'Проекции и предпросмотр моделей, виды, палитра, шероховатость',
    '16-repair.py': 'Восстановление связей (`repair45`)',
    '17-replace-component.py': 'Замена компонента в сборке (`change46`)',
    '17-take-in.py': 'Забрать внешний файл в проект: копия и подстановка в сборки (`take_in46`)',
    '18-spec-preview.py': 'Предпросмотр листов спецификации SPW',
    '19-folder.py': 'Пути проекта, обход, проверка связей и корзина',
    '19-class-view.py': 'Классификатор ЕСКД: рёбра детали с метками признаков для рисунка рядом с «Почему этот код»',
    '19-solid.py': 'Объёмная деталь и сборка в «Просмотре»: сетка граней, кэш «Детали 3D» по деталям, ход чтения, /solid200',
    '19-class71.py': 'Классификатор ЕСКД: копия M3D, исполнения, класс 71, сверка кода с локальной базой, адрес /class71',
    '19-class745.py': 'Классификатор ЕСКД: гнутые из листа, подкласс 745 (`suggest745`, `number745`)',
    '19-class721.py': 'Классификатор ЕСКД: зубчатые колёса 721, модуль по числу зубьев и окружностям (`suggest721`, `number721`)',
    '19-class753.py': 'Классификатор ЕСКД: винтовые пружины 7535, код по выбранному назначению (`suggest753`, `springs753`)',
    '19-class73.py': 'Классификатор ЕСКД: коды, зависящие от назначения: 731, 732, 733, 735, 743, 754 (`purposes73`, `unflat73`)',
    '19-class74.py': 'Плоские детали ЕСКД 741: чтение контуров API7, восстановление наружного контура, пазы, ступени, отверстия, код',
    '19-step.py': 'Импорт STEP в деталь, план и проверка имён',
    '19-storage.py': 'files_action — навигация, открытие, переименование, перенос и копирование',
    '19-thumbs.py': 'Миниатюры файлов и буфер обмена',
    '19-peek.py': 'Предпросмотр TXT, CSV, DOCX, XLSX, ZIP и упаковка/распаковка ZIP в «Папке проекта»',
    '20-operation.py': 'Маршрутизатор: адрес запроса интерфейса → функция Python (`operation`)',
    '21-thumbs.py': 'Миниатюры моделей и PDF в фоне',
    '22-print.py': 'Печать: принтеры, форматы бумаги, печать PDF (`print_action`)',
    '18-spw-sheet.py': 'Лист СП из печати КОМПАСа: форма, штамп и строки PDF спецификации (`spw_sheet200`, `sheet_read200`, POST /spwSheet200)',
 '18-sheet-pdf.py': '«PDF без связи»: лист СП с незаписанными правками в PDF, без КОМПАСа (`sheet_pdf200`, POST /sheetPdf200)',
 '18-spec-rows.py': 'Строки СП из сборки и ручные: удаление, правка граф, перенос раздела, «Вернуть в СП» (часть `spec_number200`)',
 '18-spec-number.py': '«Перенумеровать и применить»: порядок строк и номера в SPW командами КОМПАСа, выноски СБ (`spec_number200`, POST /specNumber200)',
 '18-spec-docs-edit.py': 'Подключение, замена и отключение вложений строк документации СП',
 '18-model-docs.py': 'Чертежи, записанные в модель («Управление связанными чертежами» КОМПАСа): чтение списка из файла без КОМПАСа (`model_links200`, POST /modelLinks200), запись (`model_bind200`, POST /modelBind200)',
 '18-spec-format.py': 'Графа «Формат» в СП: почему пуста, подключение чертежа к строке через сборку (`spec_formats200`, POST /specFormats200)',
 '28-notify200.py': 'Уведомление Windows и два звука, когда запись закончилась (`notify200`)',
 '03-debug-log.py': 'Журнал отладки: запросы на запись, открытые файлы, время и полный текст ошибок (`logged200`, `log200`), папка «Журнал» рядом с настройками',
 '18-graph.py': 'Граф сборки: что затронет правка (`touch200`, `paper_keys200`, `/graph200`); запись и окна перед ней спрашивают его',
 '18-record.py': 'Что записано об объекте в файлах КОМПАСа: модель, строки СП, штампы; сверка по дате и размеру (`/record200`)',
 '18-name-follow.py': 'Новое имя или обозначение модели — в штампы её чертежей и СП (`follow_names200`), вызывает `apply_changes`',
 '18-notice-layout.py': 'Раскладка содержания извещения по правилам КОМПАСа: абзацы, списки, дроби, ширины букв (`notice_layout200`)',
 '18-notice-draft.py': 'Редактор извещения и проверочный PDF, без записи в документы КОМПАСа',
 '18-notice-groups.py': 'Извещения, которые готовятся: группы по строкам «Структуры», имена, номер изменения (`notice_groups_action200`)',
 '18-notice-journal.py': 'Журнал извещений: чтение штампов CDW и SPW без КОМПАСа, сверка извещений с документами (`notice_journal200`)',
 '18-own-names.py': 'Наименование и обозначение из самого файла модели, без КОМПАСа: чем вписанное в сборке отличается (`own_names200`, поле `own200`)',
 '18-archive.py':'«Сдано в архив»: даты, копии сданных чертежей и СП, что изменилось после сдачи',
 '18-datasheets.py': 'Даташиты ПКИ и прочих: PDF копируется в «Даташит» и привязывается (`datasheet_action200`, POST /datasheet200)',
 '18-notices.py': 'Извещения: поиск файла по номеру, привязка, данные проекта (`notices_action200`, POST /notices200)',
 '18-spw-stamp.py': 'Штамп SPW: чтение и запись граф, резервная копия (`spw_stamp200`, POST /spwStamp200)',
 '18-spw-typed.py': 'Новые графы листа регистрации: отдельный КОМПАС без окна на экране сам «вводит» в них пробел, дальше их пишет API (`change_open200`)',
 '18-spec-origin.py': 'СП против сборки: какие строки пришли из сборки, какие только в СП, что не совпадает (`spec_origin200`, `origin_match200`, POST /specOrigin200)',
 '18-sb-check.py': 'Диагностика «СП ↔ СБ» по ключам, только чтение: таблица соответствий SPW, СП на листе CDW и выносок; связь выноски со строкой — у КОМПАСа (`sb_check190`, `match190`, POST /sbCheck190); примечания СП для столбца «Прим.» (`spec_notes200`, POST /specNotes200)',
    '18-stale.py': 'Что устарело в проекте для «Обновить»: чертежи старше моделей и PDF старше документов, только чтение (`stale200`, POST /stale200)',
    '18-dims.py': '«Проверка размеров»: размеры чертежа без привязки и их место на листе, только чтение (`dims200`, POST /dims200)',
    '18-sb-drawing.py': 'Интерактивный чертёж: лист СБ сборки картинкой и позиционные выноски с местом на листе, только чтение (`sb_drawing180`, POST /sbDrawing180)',
    '18-spec-card.py': 'Карточка спецификации: подключённые документы SPW, привязка и отвязка СБ сборки (`spec_card170`, POST /specCard170)',
    '18-spec-check.py':'Проверка «СП ↔ СБ» только чтением: SPW, СП на листе и выноски сборочного чертежа (`spec_check160`, POST /specCheck160)',
    '18-spec-editor.py': 'Изолированный выпуск и повторная проверка черновика СП',
    '23-http.py': 'Сборка страницы из src/ui (`ui_page`) и HTTP-обработчик (`Handler`)',
    '24-mobile.py': 'Файл «<сборка> · структура ОКБСП.json» для мобильной версии в домашней папке проекта (`mobile_save`, `mobile_target`, фоновая запись)',
    '24-tabs-state.py': 'Состояние вкладок проектов, перетаскивание файлов в окно',
    '25-archive.py': 'Архив проекта в фоне, действия с проектом (`project_action`)',
    '26-browse.py': 'Встроенный проводник выбора сборки: домашняя папка, диски, папки и A3D (`browse_action`, через `/home56`)',
    '26-home.py': 'Домашняя страница: недавние проекты, миниатюры (`home_action`)',
    '27-tabs.py': 'Выбор сборки, переключение и закрытие вкладок (`tabs_action`)',
    '28-clipboard.py': 'История Windows, восстановление текста и CF_HDROP, окно буфера обмена',
    '28-class-solo.py': 'Отдельная программа «Классификатор.exe»: своё окно без проектов, модели с ярлыка (`run_solo200`)',
    '28-mini.py': 'Окна «Просмотр» (F) и «Классификатор ЕСКД», при закрытии прячутся; «Структура» в отдельном окне поверх КОМПАСа (`mini_action200`), страница та же, что у менеджера: 98-small200.js',
    '28-run.py': 'Сервер, вторая копия программы, окно pywebview, запуск (`run`)',
}

TASKS = [
    ('Кнопка или окно в интерфейсе', '`src/ui/js` (таблица ниже), стили — Grep по селектору в `src/ui/css`'),
    ('Что делает запрос `/xxx` на сервере', 'раздел «Запросы интерфейса» ниже → функция → файл `src/py`'),
    ('Работа с КОМПАС через COM', '`03-kompas.py` (подключение), дальше по теме: `13-stamp-tt.py`, `14-drawings.py`, `15-projections.py`'),
    ('Экспорт PDF', '`08-export-pdf.py` + `05-export-find.py`; в интерфейсе `17-export.js`'),
    ('Переименование, обозначения', '`11-apply-changes.py`, `10-links-rename.py`; в интерфейсе `05-edit.js`, `02-names.js`'),
    ('Настройки пользователя', '`04-notes-prefs.py`; в интерфейсе `01-core.js`, `13-paint-settings.js`'),
    ('Папка проекта', '26-folder.js → 26-files-view.js, 26-files-actions.js и 26-files-menu.js → /files111 → 19-storage.py. Проверки путей и связей в 19-folder.py'),
    ('Папка проекта: выше проекта, «В проект»', 'up111, home111 в 26-folder.js; параметр view → files_folder, view_levels в 19-folder.py. Миниатюры: file_thumb в 19-thumbs.py, печать: 22-print.py'),
    ('Папка проекта: предпросмотр, столбцы, страницы', 'placeInfo111, drawInfo111, pager111 в 26-files-view.js; bindInfoSplit111, bindColumns111, columnsMenu111 в 26-files-menu.js; fileCols111 в 26-folder.js'),
    ('Папка проекта: водяной знак', 'water111 в 26-files-actions.js → action watermark в 19-storage.py (watermark42, publish42 из 08-export-pdf.py); чертежи проекта — export42'),
    ('Папка проекта: режим «Просмотр»', 'кнопка fLook111 → setLook111, drawLook111, drawStage111, lookKey111 в 26-files-look.js; стили 19-folder-look.css; хуки в drawFiles111 и markFiles111 (26-files-view.js). Проба: prototypes/explorer-viewer.html'),
    ('Папка проекта: рамка выделения мышью', 'bindBand111 в 26-files-menu.js (в «Просмотре» ставит галочки files111.ticks); стили .band111 в 19-folder-look.css. «Просмотр» на всё окно — правило body:has(...) там же'),
    ('Проводник без проекта (вкладка)', 'openFree111, leaveFree111, closeFree111 в 26-files-free.js; флаги free111, freeTab111 и вкладка в paintTabs (10-projects.js); ctx111, ask111 с free в 26-folder.js → files_action (free) в 19-storage.py, free_levels и files_folder в 19-folder.py; миниатюры /file111/-/ в 19-thumbs.py. Плитка «Проводник» и «＋» → домашняя страница'),
    ('Папка проекта: предпросмотр TXT, Word, Excel, ZIP', 'peeked111, showPeek111 в 26-files-peek.js (вызовы из drawInfo111 и drawStage111) → action peek → file_peek в 19-peek.py. Только DOCX/XLSX, без Office'),
    ('Папка проекта: упаковать и распаковать ZIP', 'pack111, unpack111 в 26-files-peek.js; пункты меню в 26-files-menu.js → action pack/unpack → zip_pack, zip_unpack в 19-peek.py'),
    ('Домашняя папка проекта и «Проводника»', 'ПКМ по «Домой» — homeMenu111, ПКМ в дереве — homeItem111, setBase111 в 26-files-actions.js → action base (пустая папка — по умолчанию) → project_base, project_auto в 19-folder.py; без проекта — browseHome в 26-browse.py'),
    ('Перетаскивание плиток домашней страницы', 'bindTileMove56 в 10-projects.js → /home56 action order в 26-home.py'),
    ('Дубль модели в Trash', 'dupActions33, trashDup33 в 12-row-menu.js (меню строки) → /audit и /trash, как «Вне дерева»; дубли — snapshot.duplicates из find_specs (06-specs-audit.py)'),
    ('Вне дерева: папка, тип, сортировка', 'outView65, outRows65, outFilters65 в 20-toolbars.js; вызов в drawReport (07-requests-files.js). Проверка ссылок по-прежнему по всему проекту (audit)'),
    ('Преобразовать в деталь: исполнения и свойства', 'change46 в 17-replace-component.py: use46 включает исполнение из нашей сборки, копия компонента (CopyPart) для PLib и исполнений; props46, write_props46 переносят свойства; итог — props46 в 19-component-dialogs.js'),
    ('Чертежи: сборки и сборочные чертежи', 'клик по сборке — выбор, двойной клик и ▸ (.fold42) — свернуть: dwBody.onclick/ondblclick, foldGroup42 в 09-events.js; чертёж сборки в своей группе (09-owners.js) и первым (sortedIds, 09-sort.js); привязка: главная модель видов листа (views43, кэш cdw43 «views») → одна сборка проекта по ссылкам без PLib → сборка с тем же номером (index без «СБ», 02-scan.py) — match43; PDF А4 у сборки = спецификация — spec_sheets, PDF чертежа первым — order43 (05-export-find.py)'),
    ('Сборочные чертежи (СБ): проверки', 'asmDraw33, sbMark33, sbName33, drawTarget/drawFlag в 08-drawings-base.js: обозначение с «СБ» (разделитель look.sbSep33 в настройках 13-paint-settings.js) или без, наименование с «Сборочный чертёж»; ignored33 пропускает Ra и материал; поле материала убрано — cell (09-cells.js); names86 (09-names.js)'),
    ('Карточка объекта: назад и закрытие', 'card105 в 24-card.js: кнопка .up105 к родителю (data-part105), lightDismiss — щелчок мимо закрывает (05-edit.js); значок карточки в строке — card105 (04-render.js); у кнопки «Открыть модель» — три кубика asm113 у сборки, кубик box у детали (modelLinks в 04-grid.js, пути в 01-core.js)'),
    ('Преобразовать в деталь: открытые файлы', 'change46 в 17-replace-component.py: открытые без правок сборки закрываются (reopen) и открываются снова — reopen46; changeDialog46 (19-component-dialogs.js) не закрывает окно при ошибке, кнопка «Повторить»'),
    ('Исключить объект из проверок', 'key113, unchecked113, setUnchecked113 в 07-requests-files.js (look.unchecked113, по пути модели) — через fileExcluded72 и excluded71 отключает все проверки; галочка skipBox113/bindSkip113 в 23-links.js — окно красной кнопки problems88 и карточка card105; серая метка ⊘ .off113 в marks88'),
    ('Папка проекта: фильтр типов под деревом', 'chips111, sorted111 (фильтр, папки остаются), allFiles111 в 26-files-view.js; общий выбор files111Look().lookFilter с «Просмотром» (lookFilters111 в 26-files-look.js); разметка #fLeft111 = дерево + #fChips111, в «Просмотре» display:contents (19-folder.css)'),
    ('Предпросмотр TXT/DOCX/XLSX: выделение и копирование', 'showPeek111 (кнопка «Копировать всё», data-copy111), copyText111, peekText111 в 26-files-peek.js; Ctrl+C/Ctrl+A в keydown 26-files-menu.js; user-select в .peek111 (19-folder-look.css)'),
    ('Подсказки кнопок при наведении', 'tips129 (id кнопки → текст «что делает и что получаем»), tip129 в 29-tips.js; свой title кнопки (счётчики, сочетания клавиш) остаётся под подсказкой'),
    ('Папка проекта: ввод пути и переходы к структуре', 'editPath111 (щелчок по свободной части пути или Ctrl+L), goPath111, relPath111, rowOfFile111, toStructure111 (reveal70), revealFile111 в 26-files-jump.js; пункты меню: «Показать в структуре» в fileMenu111 (26-files-menu.js), «Показать в папке проекта» в 12-row-menu.js'),
    ('Перенести на слой (несколько строк)', 'пункт меню в 12-row-menu.js → edit(ids,[''layer''])'),
    ('Забрать в проект (внешний файл)', 'ПКМ по строке → takeIn46, outside46 в 19-component-dialogs.js → /change46 action=take → take_in46 в 17-take-in.py: копия рядом со сборкой, IPart7.FileName на копию во всех сборках проекта, резервная копия, record_step, откат при ошибке'),
    ('Выделение строк и переход к строке', 'tr.sel — полоса и точка, tr.cursor40 — рамка (05-tree-viewer.css); rowToTop42 в 08-drawings-base.js ставит строку под шапку при reveal70'),
    ('Оформление Excel', 'excelStyle122, excelStyleDialog122 в 11-purchases.js (look.excel122) → sheet.style → excel_export в 12-excel-history.py'),
    ('Ячейка таблицы в предпросмотре', 'bindPeekGrid121 в 26-files-peek.js: щелчок — поле .peekCell121 поверх ячейки; ручки ширины handle121, включая столбец номеров'),
    ('Настройки: группы вкладок', 'groups71 в 06-order-colors.js; вкладка «Чтение и выдача» — names77/bindNames77 в 02-names.js'),
    ('Штамп и ТТ пакетно (Чертежи)', 'кнопка #dwStamp130 → stampEditor130 в 09-stamp130.js: графы 110–115 (фамилии) и 130–135 (даты) как stamp:0:N, ТТ дописать/заменить/только пустые; шаблоны look.stamps130, look.tts130. Пустая графа пишется по номеру в apply_text_slots (13-stamp-tt.py)'),
    ('Проверки: включить/выключить', 'checks130, off130, checksFields130/readChecks130, decimal130 в 32-checks130.js (look.checks130, look.decimal130); общий выключатель в excluded71 (07-requests-files.js, строки чертежей с приставкой dw:). Описание всех проверок — docs/CHECKS.md'),
    ('Чертежи: быстрое открытие из кэша', 'cached_drawings130 в 14-drawings.py (/cdw cached:true, без КОМПАСа); openCached130, confirmDrawings130 в 10-tabs-home.js; merge130/pending130 в 09-owners.js; серые строки tr.pending130 (09-cells.js, 02-drawings.css)'),
    ('Состояние окна для CSS', 'state130 в 31-state130.js: body.drawMode130/look130, main.outside130/shop130/spec130/buy130/flat130 вместо :has() у body и main'),
    ('Опечатки в штампах и ТТ', 'typoScan130, typoFix130, настройки typoFields130/readTypo130 в 30-typo130.js (look.typo130); typos130, typoBlock130, typoAct130 в 09-stamp130.js → счётчик красной кнопки (09-checks.js) и окно problems87 (09-names.js)'),
    ('Разделитель в имени файла', 'look.nameSep77 → sepClass77, sepStrip77 (02-names.js); архивные имена — look.outSep77/outName77 → archive42 (08-export-pdf.py)'),
    ('Внешний вид: стили, палитры, шрифт, строки, цвета, ярлычки', 'quickLook200 (99-quick-look200.js); пока окно открыто, look — рабочая копия, savePrefs ждёт (lookOpen200)'),
    ('Перетаскивание вкладок', 'bindTabMove111, orderTabs111 в 10-projects.js; порядок в look.tabOrder, место «Проводника» в look.freeAt111'),
    ('Папка проекта: меню дерева', 'fTree111.oncontextmenu в 26-files-menu.js: копировать, вырезать, вставить, новая папка, переименовать; clip111(move,list), makeFolder111(where), renameFile111 в 26-files-actions.js'),
    ('Папка проекта: история и поиск', 'back111 (Назад/Вперёд) в 26-folder.js; исключение папок из поиска: skipMenu111, skipFolders111 в 26-files-actions.js → параметр skip → files_scan в 19-folder.py'),
    ('STEP в деталь', '26-step.js → 19-step.py (step_action, step_to_part). Преобразование сборки выполняется отдельно в 17-replace-component.py'),
    ('Открытие моделей', '05-open.js → 23-http.py или 26-files-actions.js → 19-storage.py. Общая функция open_for_edit в 03-kompas.py'),
    ('Состав и замена компонентов', '02-scan.py (scan), 19-component-dialogs.js → /change46 → 17-replace-component.py (change46, build46)'),
    ('Свойства моделей', '05-inline.js → 10-apply.js → /preflight и /apply → 11-apply-changes.py. Библиотека материалов в 22-materials.js и 09-materials.py'),
    ('Интерактивный чертёж', 'Вкладка «Интерактивный чертёж» → 36-sb-drawing.js → POST /sbDrawing180 → 18-sb-drawing.py. Слева лист СП (33-spec-editor.js), справа PDF листа СБ; номера выносок — кнопки по словам PDF'),
    ('Карточка спецификации', 'Меню строки спецификации (12-row-menu.js) → specCard170 в 35-spec-card.js → POST /specCard170 → 18-spec-card.py. Привязать можно только CDW сборки с «СБ» в имени; перед записью резервная копия SPW'),
    ('Проверка СП ↔ СБ','Меню строки спецификации (12-row-menu.js) → specCheck160 в 34-spec-check.js → POST /specCheck160 → 18-spec-check.py. Только чтение; что значат ссылки на выносках — docs/SPEC-API.md'),
    ('Материал перетаскиванием из базы крепежа', 'База крепежа шлёт POST /dropMaterial113 (hover/drop/leave, экранные x,y) → 23-http.py → 09-material-drop.py → native.evaluate_js → materialDrop113 в 22-material-drop.js → applyEdit60. Цели: группа выделенных ячеек, иначе отмеченные строки, иначе одна строка'),
    ('Выбор сборки при открытии проекта', '10-browse.js (pickAssembly113) → /home56 action browse/browseHome → 26-browse.py. Вызывается из 10-projects.js: кнопка «Из Проводника…» и значок папки в окне плитки. Домашняя папка хранится в storage/browse-home.json'),
    ('Запуск, окно, порт 49288', '`28-run.py`, `01-start.py`'),
]


def py_section():
    out = ['## Python: `src/py`', '',
           'Файлы выполняются по порядку номеров в одном пространстве имён (см. `src/Менеджер проекта.pyw`).', '']
    for f in sorted(PY.glob('[0-9][0-9]-*.py')):
        tree = ast.parse(f.read_text(encoding='utf-8'))
        names = []
        for n in tree.body:
            if isinstance(n, (ast.FunctionDef, ast.AsyncFunctionDef)):
                names.append(f'`{n.name}`:{n.lineno}')
            elif isinstance(n, ast.ClassDef):
                methods = [m.name for m in n.body if isinstance(m, ast.FunctionDef)]
                names.append(f'`class {n.name}`:{n.lineno} ({", ".join(methods)})')
        g = sorted({x for s in ast.walk(tree) if isinstance(s, ast.Global) for x in s.names})
        out.append(f'### {f.name}')
        out.append(PY_ABOUT.get(f.name, '—'))
        out.append('')
        out.append(', '.join(names) if names else '—')
        if g:
            out.append('')
            out.append('Меняет общие переменные: ' + ', '.join(f'`{x}`' for x in g))
        out.append('')
    return out


def routes_section(py_defs):
    text = (PY / '20-operation.py').read_text(encoding='utf-8')
    callers = defaultdict(set)
    for f in sorted(JS.glob('*.js')):
        for m in re.finditer(r"""request\(\s*['"`](/[\w]+)""", f.read_text(encoding='utf-8-sig')):
            callers[m[1]].add(f.name)
    out = ['## Запросы интерфейса', '',
           'Интерфейс вызывает `request(\'/адрес\', параметры)` → `Handler.do_POST` → `operation()` в `20-operation.py`.', '',
           '| Адрес | Функция Python | Файл | Откуда вызывается (JS) |', '| --- | --- | --- | --- |']
    for m in re.finditer(r"if path(?:==| in )\(?([^:]+?)\)?:return (\w+)?", text):
        paths = re.findall(r"'(/\w+)'", m[1])
        fn = m[2] or ''
        if fn == 'dict':
            fn = re.search(r'dict\(\w+=(\w+)', text[m.start(2):m.start(2) + 120])
            fn = fn[1] if fn else ''
        where = py_defs.get(fn, '')
        for p in paths:
            out.append(f'| `{p}` | `{fn}` | {where} | {", ".join(sorted(callers.get(p, []))) or "—"} |')
    out.append('')
    out.append('Адреса без своей функции (`/palette`, `/showExcel`, `/folder43`) обрабатываются прямо в `operation()`. '
               '`/state`, `/open/…`, `/ping` и GET-запросы (`/`, `/pdf/…`, `/preview/…`, `/file111/…`) — в `23-http.py`.')
    out.append('')
    return out


JS_DEF = re.compile(r'^(?:async\s+)?function\s*\*?\s*(\w+)|^(?:const|let|var)\s+(\w+)\s*=\s*(?:async\s*)?(?:function|\([^)]*\)\s*=>|\w+\s*=>)')



def controls_section(py_defs):
    # Только проверенные цепочки. Номера строк получаем из текущих исходников.
    actions = [
        ('Структура', "$('tree').onclick", 'render', '', ''),
        ('Дерево / список', "$('flat').onclick", 'syncView74', '', ''),
        ('Спецификация', "$('specTab').onclick", 'specSwitch', '', ''),
        ('Крепёж', "$('fast').onclick", 'purchaseMode', '', ''),
        ('ПКИ', "$('pki').onclick", 'purchaseMode', '', ''),
        ('Чертежи', "$('drawingTab').onclick", 'openDrawings', '/cdw', 'cdw_action'),
        ('Применить и обновить', "$('dwSave').onclick", 'drawPatch', '/cdw', 'cdw_action'),
        ('Закрыть чертежи', "$('dwCloseDocs').onclick", '', '/cdw', 'cdw_action'),
        ('Заменить текст', 'replaceButton.onclick=', 'replaceDrawingText', '/cdw', 'cdw_action'),
        ('Применить изменения', "$('review').onclick", 'submitReview', '/apply', 'apply_changes'),
        ('PDF', "$('quick42').onclick", 'export42', '/export', 'export'),
        ('Открыть модель из структуры', "post('/open/'", 'openFile', '/open/…', 'open_for_edit'),
        ('Открыть модель из папки', "ask111('open'", 'openFile111', '/files111', 'open_for_edit'),
        ('Изменить компонент', "request('/change46'", 'changeDialog46', '/change46', 'change46'),
        ('Проверить свойства', "request('/preflight'", 'submitReview', '/preflight', 'preflight'),
        ('Папка проекта', "$('folder111').onclick", 'folderMode111', '/files111', 'files_action'),
        ('Вставить / переместить', "ask111('paste'", 'paste111', '/files111', 'files_action'),
        ('STEP в деталь', "ask111('step'", 'stepToPart111', '/files111', 'step_action'),
        ('Вверх / В проект', "$('fHome111').onclick", 'up111', '/files111', 'files_folder'),
        ('PDF + знак в папке проекта', "$('fWater111').onclick", 'water111', '/files111', 'watermark42'),
        ('Страницы PDF в папке проекта', "ask111('pages'", 'pager111', '/files111', 'files_action'),
        ('Открыть проект из проводника', "$('browseFile').onclick", 'pickAssembly113', '/home56', 'browse_action'),
        ('Сделать папку домашней', "$('browseSetHome113').onclick", 'pickAssembly113', '/home56', 'browse_action'),
    ]
    sources = [(f.name, f.read_text(encoding='utf-8-sig').splitlines()) for f in JS.glob('*.js')]

    def locate(pattern):
        for name, lines in sources:
            for i, line in enumerate(lines, 1):
                if pattern in line:
                    return f'{name}:{i}'
        raise ValueError(f'Обновите карту кнопок, не найдено {pattern}')

    result = ['## Кнопки и команды', '', '| Действие | Обработчик JS | Связанная функция JS | Запрос | Python |',
              '| --- | --- | --- | --- | --- |']
    for label, marker, fn, route, server in actions:
        ref = fn + ' · ' + locate('function ' + fn + '(') if fn else '—'
        target = server + ' · ' + py_defs[server] if server else '—'
        result.append(f'| {label} | {locate(marker)} | {ref} | {route or "—"} | {target} |')
    return result + ['']



def js_section():
    about = {}
    claude = (ROOT / 'CLAUDE.md').read_text(encoding='utf-8')
    for m in re.finditer(r'^\| `(\d\d-[\w-]+\.js)` \| (.+?) \|$', claude, re.M):
        about[m[1]] = m[2]
    out = ['## JavaScript: `src/ui/js`', '',
           'Все файлы — один общий `<script>` (порядок подключения в `src/ui/page.html`). Ниже функции, включая вложенные, с номером строки.', '']
    page = (JS.parent / 'page.html').read_text(encoding='utf-8-sig')
    for filename in re.findall(r'@include js/([\w-]+\.js)', page):
        f = JS / filename
        names = []
        for i, line in enumerate(f.read_text(encoding='utf-8-sig').splitlines(), 1):
            m = JS_DEF.match(line.lstrip())
            if m:
                names.append(f'`{m[1] or m[2]}`:{i}')
        out.append(f'### {f.name}')
        out.append(about.get(f.name, '—'))
        out.append('')
        out.append(', '.join(names) if names else '—')
        out.append('')
    return out


def css_section():
    out = ['## CSS: `src/ui/css`', '',
           'Подключаются по порядку номеров, поздние перекрывают ранние. Стили одного элемента бывают в нескольких файлах — ищи селектор Grep по всей папке.', '']
    out.append(', '.join(f'`{f.name}`' for f in sorted(CSS.glob('*.css'))))
    out.append('')
    return out


def main():
    py_defs = {}
    for f in sorted(PY.glob('[0-9][0-9]-*.py')):
        for n in ast.parse(f.read_text(encoding='utf-8')).body:
            if isinstance(n, (ast.FunctionDef, ast.ClassDef)):
                py_defs[n.name] = f'`{f.name}`:{n.lineno}'
    lines = ['# Карта кода «Менеджера проекта ОКБСП»', '',
             'Файл создаётся скриптом `codemap.py`: после правок запусти `python codemap.py`, вручную не правь. '
             'Как пользоваться: найди здесь (Ctrl+F или Grep) функцию или тему, открой нужный файл на указанной строке '
             'и читай только его. Номера строк считаются от начала файла.', '',
             '## Куда смотреть', '', '| Задача | Где |', '| --- | --- |']
    lines += [f'| {a} | {b} |' for a, b in TASKS]
    lines.append('')
    lines += controls_section(py_defs) + routes_section(py_defs) + py_section() + js_section() + css_section()
    (ROOT / 'CODEMAP.md').write_text('\n'.join(lines), encoding='utf-8')
    print('CODEMAP.md:', len(lines), 'строк')


if __name__ == '__main__':
    main()
