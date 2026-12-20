"""bundle.py <файл>: склеивает части src/py по порядку номеров в один файл для PyInstaller.

Так PyInstaller видит все import, а EXE работает с тем же кодом, что и прежний единый файл.
Без аргумента только проверяет, что части читаются и собираются в корректный Python.
"""
import sys
from pathlib import Path

from check_parts import check

code = check()
if len(sys.argv) > 1:
    target = Path(sys.argv[1])
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_bytes(code)
lines = code.count(b'\n')
print(f'Строк Python: {lines}')
