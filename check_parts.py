"""Проверка состава проекта без запуска КОМПАС и чтения пользовательских настроек."""
import ast
import re
import shutil
import subprocess
from pathlib import Path

from codemap import PY_ABOUT

SRC = Path(__file__).resolve().parent / 'src'


def check(src=SRC):
    parts = sorted((src / 'py').glob('[0-9][0-9]-*.py'))
    actual = {p.name for p in parts}
    if actual != set(PY_ABOUT):
        raise ValueError('Сверьте src/py и PY_ABOUT в codemap.py: ' +
                         ', '.join(sorted(actual ^ set(PY_ABOUT))))
    statements = []
    for part in parts:
        text = part.read_text(encoding='utf8')
        compile(text, str(part), 'exec')
        statements.extend(ast.dump(node) for node in ast.parse(text).body)
    code = b''.join(p.read_bytes() for p in parts)
    compile(code, 'bundle', 'exec')
    if statements != [ast.dump(node) for node in ast.parse(code).body]:
        raise ValueError('При объединении Python изменились инструкции на границе файлов')

    ui = src / 'ui'
    page = (ui / 'page.html').read_text(encoding='utf-8-sig')
    includes = re.findall(r'/\*@include (\S+)\*/\n', page)
    assets = {p.relative_to(ui).as_posix() for p in ui.rglob('*') if p.suffix in ('.js', '.css')}
    missing = assets ^ set(includes)
    duplicates = {p for p in includes if includes.count(p) > 1}
    if missing or duplicates or len(includes) != page.count('@include') or not assets:
        raise ValueError('Сверьте подключения page.html: ' + ', '.join(sorted(missing | duplicates)))
    scripts = ''.join((ui / p).read_text(encoding='utf-8-sig') for p in includes if p.endswith('.js'))
    node = shutil.which('node')
    if node:
        subprocess.run([node, '--check'], input=scripts.encode('utf8'), check=True)
    else:
        print('Node.js не найден. Проверка синтаксиса JavaScript пропущена.')
    print(f'Python: {len(parts)}, интерфейс: {len(includes)}')
    return code


if __name__ == '__main__':
    check()
