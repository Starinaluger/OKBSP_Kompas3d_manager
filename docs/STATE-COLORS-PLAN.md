# Состояния: единая палитра — ВЫПОЛНЕНО (этап 1 и этап 2 применены 2026-12-24, см. CHANGELOG)

## Этап 2 — начат 2026-12-24 (инвентарь и порядок; значения извлекаются по файлам)

Факт: переменных `--ui-*` в коде НЕТ (описание задачи устарело). Реальная схема: светлая тема — hex прямо в правилах; тёмная — блок `body.dark{…}` в `01-base.css:4` (2034 знака, один строкой) + точечные `.dark …` в файлах; у строк типов — `--assembly-bg64/ink64` (`12-panels-types.css:106-114`); у документов — `--doc-*` (`12-panels-types.css:80-81`); состояния — `--state-*` (этап 1).

Семейства переменных (цель):
1. Поверхности: `--ui-bg` (фон), `--ui-panel` (панель), `--ui-raised` (приподнятое), `--ui-pop` (всплывающее).
2. Текст: `--ui-text`, `--ui-sub`, `--ui-muted`.
3. Действие/фокус/выделение/наведение: `--ui-accent`, `--ui-focus`, `--ui-sel`, `--ui-hover`.
4. Границы: `--ui-edge` (+`--ui-edge-strong`).
5. Типы строк: `--row-part`, `--row-asm`, `--row-bought`, `--row-fastener`, `--row-root` (+`-ink` на каждый).
6. Типы документов: `--doc-model/-drawing/-pdf/-spec/-missing` (уже есть).

Порядок по файлам (по одному, после каждого — отчёт «что заменено»): 01-base.css (переменные + базовые правила) → 12-panels-types.css → 18-structure.css → 05-tree-viewer.css → 06-edits-home.css → 02-drawings.css → 07-drawing-tree.css → 09-viewer.css → 04-preview-specs.css → 13-toolbars-compact.css → 03-settings-paint.css → 14-settings.css → 15-materials.css → 16-modes-pairs.css → 17-card.css → 19-folder.css, 19-folder-look.css → 20-browse.css → 21-spec-editor.css → 21-material-drop.css → 22-halves.css → 23-sections200.css → 25-notices200.css → 08-owner-filter.css, 10-toolbar-align.css, 11-toolbar-blocks.css, 24-motion200.css (проверка остатка).

Правила: менять только цвета; hex остаётся только в определениях переменных (обе темы); светлую тему подбирать заново, тёмную не переворачивать; суффиксы 200/64/130 сохранять; отчёт по файлу; в конце — список файлов, таблица контраста, что не проверено.


Пользователь 2026-12-24: сначала «не применяй, складывай наработки», затем «давай дальше без остановки» — ЭТАП 1 ПРИМЕНЁН полностью (см. CHANGELOG 2026-12-24 · DeepSeek). Записи ниже — план и итог замен; этап 2 остаётся заготовкой.

## Этап 1 — шаг 1: аудит (где цветом показано состояние)

| # | Место (файл:строка) | Смысл | Сейчас |
| --- | --- | --- | --- |
| 1 | `css/22-halves.css:639-643, 270-271` + классы из `js/80-sheet-state200.js:178` | Точки строк листа СП: `bad200/warn200/ok200/own200/none200` | `--status-error/-warn/-ok`; «только в СП» и «не проверено» — серый `#8a9696` (жёстко, строка 642); `none` — только кольцо; значков в точках нет |
| 2 | `css/22-halves.css:271` | Точка 9 px на выноске СБ (тот же `--dot200`) | как у строк |
| 3 | `css/22-halves.css:685-691`, знаки из `js/80-sheet-state200.js:9` | ✓/!/✕/ⓘ в окне фактов и строке состояния листа | `.sign200` ok/warn/bad — `--status-*`; `wait`/`info` — `--ui-muted`; `.calm200` — `--status-ok` |
| 4 | `css/21-spec-editor.css:196,221`, `css/22-halves.css:287-291`, `js/37-remarks.js:114-121` | Полоса замечаний: текст причины всегда красный, уровни `lv181-error/-warn` | `--status-error-ink` / `--status-warn` |
| 5 | `js/04-grid.js:33` → `css/12-panels-types.css:93` | Метка «Нет PDF» | `--doc-missing` (#62676D / #B2B7BD); заявленные 1,6:1 в коде не воспроизводятся (на белом ≈ 5,6:1) |
| 6 | `css/06-edits-home.css:1-8, 35-41` | «Ожидают»/«изменено» (`td.changed`, `dirtyField`, `pending69`) | жёсткие `#fff0c9/#523200`, `#e0a534` 18%, `#c38b26`, ошибка поля `#ca5255`, `#8e2c20/#ffb6a8` |
| 7 | `css/05-tree-viewer.css:9-23` | Заливка изменённых строк `edited99` | жёсткий янтарь `#e5ae38` (18%/55%) |
| 8 | `css/12-panels-types.css:42-43`, `css/16-modes-pairs.css:133-136` | del/ins сравнения | жёсткие `#9e3848/#226650` (белый текст), `#a3142f/#d52e4926`, тёмные `#ff9aa6/#ff768533`, `#1f8a5b33/#3fbf8550` |
| 9 | `css/01-base.css:32` | `#batchNames strong` — ошибка переименования | жёсткие `#ae3e24` / `.dark #ffb69e` |
| 10 | `css/16-modes-pairs.css:107` | `.field97.bad97` — рамка поля с ошибкой | `var(--ui-bad, #e5707a)`; **`--ui-bad` нигде не определён** |
| 11 | `css/01-base.css:86-87` | Полоса ошибки `td.nameMismatch` | `--status-error` (уже переменная) |
| 12 | `css/22-halves.css:260-268, 322-341, 396` | Плашки СП, зоны чертежа, метка устаревшего PDF | уже на `--status-*` |
| 13 | `css/21-spec-editor.css:159,172-179` | Выноски СБ: вручную / нет в СП / без выноски | уже на `--status-*` |

`--status-*` объявлены в `css/01-base.css:4` (светлая `:root` и `body.dark`). Известные провалы: белый текст на тёмной `--status-error` #e5534b = 3,7:1; красный текст замечаний 4,2:1 (тёмная тема); «Нет PDF» 1,6:1 (заявлено, в коде не воспроизвёлся).

## Этап 1 — шаг 2: палитра `--state-*` (метка · -ink · -bg · -sign)

| Состояние | Светлая: метка / -ink / -bg / -sign | Тёмная: метка / -ink / -bg / -sign |
| --- | --- | --- |
| `--state-ok` | #1f7a4d / #0f5c37 / #d9efe3 / #ffffff | #4ec98f / #8ce0b8 / #173527 / #0f2b1e |
| `--state-warn` | #9c6f00 / #6b4d00 / #f7e8c6 / #ffffff | #e8b14d / #f0c979 / #34280f / #241a05 |
| `--state-bad` | #c03a33 / #8f1d22 / #f5d9d6 / #ffffff | #ef6a5c / #ffa296 / #3a1d19 / #2b0d09 |
| `--state-none` | #6f767d / #4a5057 / #e6e9ec / #ffffff | #9aa1a8 / #b6bcc2 / #26292d / #191c1f |
| `--state-info` | #3d6b8f / #2c4f6b / #dde9f2 / #ffffff | #7fb3d8 / #cfe3f2 / #1c2c38 / #12202a |

Смыслы: `-X` — метка/точка/рамка (графика, норма 3:1); `-X-ink` — текст на странице и на плашке (4,5:1); `-X-bg` — фон плашки; `-X-sign` — значок внутри метки (на цвете `-X`, 3:1). Старые `--status-*` удалить, `--ui-bad` → `--state-bad`.

## Этап 1 — шаг 3: точные замены по файлам (не применены)

### css/01-base.css
- Строка 4: блок `:root{--status-error:…}` и `body.dark{--status-error:…}` заменить на определения `--state-*` (таблица выше): светлые в `:root`, тёмные в `body.dark`. Удалить старые имена.
- Строка 32: `#batchNames strong{color:#ae3e24}.dark #batchNames strong{color:#ffb69e}` → `#batchNames strong{color:var(--state-bad-ink)}` (строку `.dark` удалить — переменная уже темозависима).
- Строки 85-87: `var(--status-error)` → `var(--state-bad)` (2 места).

### css/21-spec-editor.css
- 144: `--status-warn-ink` → `--state-warn-ink`.
- 159: `--status-error-ink` → `--state-bad-ink`.
- 172-173: `--status-warn` → `--state-warn`, `--status-error` → `--state-bad`.
- 179: `--status-error` → `--state-bad`.
- 196, 221: `--status-error-ink` → `--state-bad-ink`.

### css/22-halves.css
- 256: `--status-error-ink` → `--state-bad-ink`.
- 260-268: `--status-error` → `--state-bad`, `--status-warn` → `--state-warn` (6 мест).
- 270: `.bad200{--dot200:var(--state-bad)}.warn200{…var(--state-warn)}.ok200{…var(--state-ok)}`.
- 271: без изменений (берёт `--dot200`).
- 287-291: `--status-error-ink` → `--state-bad-ink`; **текстовые** `--status-warn` → `--state-warn-ink` (текст, не метка).
- 297-298: `--status-warn` → `--state-warn`, `--status-error` → `--state-bad` (кольцо-мишень `spot200`).
- 301, 303: → `--state-bad`, `--state-warn`.
- 322-341, 359, 396: `--status-*` → `--state-*` по смыслу.
- 642: `.own200{--dot200:#8a9696}.none200{--dot200:#8a9696}` → `{--dot200:var(--state-none)}`; строка 643 `.spDot200.none200::before` оставить (кольцо).
- 685-691: `.sign200.ok/warn/bad` → `--state-*`; `.sign200.wait,.sign200.info` → `--state-none`/`--state-info` (вместо `--ui-muted`); `.calm200` → `--state-ok`.

### css/06-edits-home.css
- 1: `--pending-bg:#fff0c9;--pending-ink:#523200` → `--pending-bg:var(--state-warn-bg);--pending-ink:var(--state-warn-ink)`.
- 4: `border-bottom-color:#b78427` → `var(--state-warn)`. 7: `#ca5255` → `var(--state-bad)`.
- 35-37: `#e0a534` → `var(--state-warn)`, `#c38b26` → `var(--state-warn)`. 40-41: `#8e2c20` → `var(--state-bad-ink)`, тёмную строку 41 удалить (переменная темозависима).

### css/05-tree-viewer.css
- 9-23: `#e5ae38` → `var(--state-warn)` (2 места — 18% и 55% в color-mix).

### css/12-panels-types.css
- 42: `del{background:#9e3848;color:white}` → `del{background:var(--state-bad);color:var(--state-bad-sign)}`.
- 43: `ins{background:#226650;color:white}` → `ins{background:var(--state-ok);color:var(--state-ok-sign)}`.
- 93: `.docMissing61.noPdf110{color:var(--doc-missing)}` → `color:var(--state-none-ink)`. Переменную `--doc-missing` не трогать (тип документа, этап 2).

### css/16-modes-pairs.css
- 107: `var(--ui-bad,#e5707a)` → `var(--state-bad)`.
- 133-136: `#a3142f/#d52e4926` → `var(--state-bad-ink)`/`color-mix(in srgb,var(--state-bad) 16%,transparent)`; тёмные `#ff9aa6/#ff768533` — удалить (переменные темозависимы); ins `#1f8a5b33`/`#3fbf8550` → `color-mix(in srgb,var(--state-ok) 20%,transparent)` (одно значение для обеих тем, строку `.dark` удалить).

## Этап 1 — шаг 4: значок на точке (только CSS, JS не меняется)

- `css/22-halves.css:640` — `.spDot200::before` (круг с `--dot200`): добавить `display:grid;place-items:center;font:700 calc(max(1.7*var(--mm),5px))/1 sans-serif;color:var(--dot-sign200)`.
- Там же: `.ok200{--dot-sign200:var(--state-ok-sign)}` + `content:'✓'`; `.warn200{…--state-warn-sign;content:'!'}`; `.bad200{…--state-bad-sign;content:'✕'}`; `none200/own200` — только кольцо, без знака (пустой кружок = не проверено).
- Легенда `css/22-halves.css:570-571` (`.dotKey200 i`, 10 px): те же знаки по классам элементов; проверить, какие классы ставит `js/84-dot-key200.js`, и добавить content по классу.
- Выноски СБ (271): знак не добавлять (9 px), цвет общий.

## Этап 1 — шаг 5: контраст (расчёт, WCAG)

| Пара | Тема | Было | Станет |
| --- | --- | --- | --- |
| Точка warn на белом листе | светлая | #d9a03a 1,9:1 ✗ | #9c6f00 **4,5:1 ✓** |
| Точка bad на белом / ok / none | светлая | 5,4 / 5,3 / — | 5,4 / 5,3 / 4,3 ✓ (точки: 3:1) |
| Точка bad на тёмном листе | тёмная | #e5534b 4,6:1 | #ef6a5c **5,7:1 ✓** |
| Точки ok/warn/none на тёмном | тёмная | — | 8,3 / 9,0 / 6,7 ✓ |
| Текст warn на странице (#f3f6fa) | светлая | #c7861d 4,0:1 ✗ | #6b4d00 **6,1:1 ✓** |
| Текст bad на странице | обе | 8,9 / 8,6 | 8,9 / 8,6 ✓ |
| Текст на плашках (-ink на -bg) | обе | 8,4 (светлая) | 6,2–7,2 (светлая), 7,2–10,8 (тёмная) ✓ |
| Знак внутри точки (-sign на -X) | обе | — | 4,3–8,7 ✓ (значки: 3:1) |
| «Нет PDF» | светлая/тёмная | ~5,6 / 9,0 | 6,5 / 8,9 ✓ |
| Белый текст на тёмной ошибке (#e5534b) | тёмная | 3,7:1 ✗ | устранено: тексты — `-ink`, фон плашки — `-bg` |

Печать и ч/б: знаки — это текст (✓/!/✕), печатаются; none — кольцо, читается и без цвета. prefers-reduced-motion не затрагивается (правки только цветов).

## Что не проверено
- Визуально в окне (обе темы) — не применялось.
- Классы элементов легенды в `js/84-dot-key200.js` перед добавлением знаков.

## Этап 2 (заготовка, только по команде)

Таблица смысловых переменных: поверхности (фон/панель/приподнятое/всплывающее), текст (основной/второстепенный/приглушённый), действие/фокус/выделение/наведение, границы, типы строк (деталь/сборка/ПКИ/крепёж/корневая), типы документов (уже есть `--doc-*`). Обе темы задают только переменные; в правилах hex не остаётся. Порядок — по одному файлу CSS, после каждого — список замен. Светлую тему подбирать отдельно, тёмную не переворачивать.

