"""defaults.py <файл>: настройки этого компьютера без личных данных — для новых пользователей EXE."""
import json, os, re, sys
from pathlib import Path

NAMES = ('okbsp3', 'okbspThemes', 'okbspLook', 'okbsp.tree.order')
# Отметки отдельных файлов, порядок вкладок, принтеры и папки экспорта относятся к одному компьютеру.
PRIVATE = {'tabOrder', 'check42', 'drawingPaint', 'print74', 'export43', 'undefined'}
PATH = re.compile(r'^(?:[A-Za-z]:[\\/]|\\\\|file:)')

def clean(value):
    if isinstance(value, dict):
        return {k: clean(v) for k, v in value.items() if k not in PRIVATE and not PATH.match(k) and not (isinstance(v, str) and PATH.match(v))}
    if isinstance(value, list):
        return [clean(v) for v in value if not (isinstance(v, str) and PATH.match(v))]
    return value

def main(target):
    target.parent.mkdir(parents=True, exist_ok=True)
    storage = Path(os.environ['LOCALAPPDATA']) / 'OKBSP' / 'ProjectManager'
    result = {}
    for name in ('settings45.json', 'settings.json'):
        try:
            saved = json.loads((storage / name).read_text(encoding='utf-8-sig'))
            result = {k: clean(saved[k]) for k in NAMES if isinstance(saved.get(k), dict)}
        except (OSError, ValueError, AttributeError):
            continue
        if result.get('okbspLook'):
            break
        result = {}
    target.write_text(json.dumps(result, ensure_ascii=False), encoding='utf8')
    print('Настройки по умолчанию:', 'взяты с этого компьютера' if result else 'не найдены, останутся заводские')

if __name__ == '__main__':
    main(Path(sys.argv[1]))
