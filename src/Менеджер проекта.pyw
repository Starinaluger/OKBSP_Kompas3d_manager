# Точка входа «Менеджера проекта ОКБСП».
# Сам код лежит в src/py. Файлы выполняются по порядку номеров в одном общем пространстве имён,
# поэтому работают так же, как прежний единый файл: общие переменные и `global` не меняются.
# Карта кода — CODEMAP.md в корне репозитория. При сборке EXE bundle.py склеивает части в один файл.
from pathlib import Path as _Path
for _part in sorted((_Path(__file__).resolve().parent/'py').glob('[0-9][0-9]-*.py')):
    exec(compile(_part.read_text(encoding='utf-8'),str(_part),'exec'))
