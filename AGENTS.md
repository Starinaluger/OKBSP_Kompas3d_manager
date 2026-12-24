# Совместная работа над менеджером

- Перед правкой проверь git status и актуальный текст нужного участка. Сохрани незавершённые изменения других участников. Если файл менялся параллельно, перечитай его и перенеси только свою правку.
- Сверься с ROADMAP.md: что сейчас в приоритете и кто какую область ведёт. Взяв задачу, пометь её там, закончив — отметь [x].
- Чинишь тормоза, отскоки или странное поведение — сначала загляни в docs/SOLUTIONS.md: там причины и решения прошлых починок. После непростой починки допиши туда признак, причину, как нашёл, решение и что не сработало.
- Разбираешь ошибку у пользователя — начни с журнала `%LOCALAPPDATA%\OKBSP\ProjectManager\Журнал\<дата>.log` (03-debug-log.py), только чтение. Новый адрес, который пишет файлы, добавь в `LOGGED200`.
- Меняешь запись в файлы КОМПАСа — сверься с docs/RIPPLE.md: там таблица «что меняем → что должно обновиться». Новую связь допиши туда.
- Прочитай верхние записи CHANGELOG.md: что сделано недавно и что осталось. Закончив работу, добавь туда запись сверху: дата, версия, кто делал, что сделано, где искать, что не проверено.
- Начни с поиска кнопки, команды или адреса в CODEMAP.md. Читай только относящиеся к задаче функции. Правила по темам и описание файлов находятся в CLAUDE.md.
- Файлы src/ui/js выполняются как единый сценарий в порядке src/ui/page.html. Части 09 и 20 используют общие локальные переменные внешних функций. Синтаксис проверяй на собранном сценарии.
- При добавлении Python-файла обнови PY_ABOUT в codemap.py, при добавлении JS или CSS подключи файл в page.html. После изменения строк функций выполни python codemap.py.
- Проверки из корня проекта — python check_parts.py и python -m unittest discover -s tests. Для проверки JavaScript нужен Node.js. Для тестов файлового менеджера нужны Windows и зависимости проекта.
- Используй тестовые копии. Не открывай рабочие модели ради тестов и не добавляй в репозиторий настройки пользователя, кэши, снимки проектов и журналы.
- Не публикуй изменения и не заменяй работающий EXE без поручения.

## graphify

This project has a knowledge graph at graphify-out/ with god nodes, community structure, and cross-file relationships.

When the user types `/graphify`, use the installed graphify skill or instructions before doing anything else.

Rules:
- When graphify-out/graph.json exists, use the graph before your first grep, search or source-file read for a codebase question, and put this rule in every subagent prompt that explores code. For a precise structural lookup, run a terse `file:line` command — `graphify def NAME`, `graphify callers NAME` / `graphify callees NAME` (add `--depth 3` for callers of callers), `graphify chain FROM TO`, `graphify importers FILE`, `graphify tests NAME`, or `graphify outline FILE`; `callers` already cross-checks with rg, so do not grep again to confirm. Use `graphify query "<question>"` for a broad question about how a feature spans files. Read raw files only for the lines these commands point to. Use `graphify path "<A>" "<B>"` for relationships and `graphify explain "<concept>"` for focused concepts. When the answer is under a Markdown heading, `graphify section "<heading>"` prints that section's text, so the .md need not be opened. These return a scoped subgraph, usually much smaller than GRAPH_REPORT.md or raw grep output.
- Dirty graphify-out/ files are expected after hooks or incremental updates; dirty graph files are not a reason to skip graphify. Only skip graphify if the task is about stale or incorrect graph output, or the user explicitly says not to use it.
- If graphify-out/wiki/index.md exists, use it for broad navigation instead of raw source browsing.
- Read graphify-out/GRAPH_REPORT.md only for broad architecture review or when query/path/explain do not surface enough context.
- After modifying code, run `graphify update .` to keep the graph current (AST-only, no API cost).
- A committed graphify-out/graph.json is rewritten whole on every build, so a large diff to it in a pull request is expected. Do not flag it as churn or suggest skipping the graph rebuild or its hooks.
