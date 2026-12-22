"""Сервер для скриншота «Чертежей» с проекта пользователя: только чтение, без КОМПАСа (данные чертежей из кэша)."""
import json, sys
from pathlib import Path
repo = Path(sys.argv[1]); snap_file = Path(sys.argv[2]); scenario = Path(sys.argv[3])
loader = repo / 'src' / 'Менеджер проекта.pyw'
ns = {'__name__': 'check', '__file__': str(loader)}
exec(compile(loader.read_text(encoding='utf-8'), str(loader), 'exec'), ns)
def no_kompas(): raise ValueError('КОМПАС не используется')
ns['connect'] = no_kompas
# nothing is written into the profile of the user
for name in ('prefs_save', 'note_action', 'tabs_action', 'save_json'):
    if name in ns: ns[name] = (lambda *a, **k: {}) if name != 'save_json' else (lambda *a, **k: None)
snap = json.loads(snap_file.read_text('utf8'))
ns['snapshot'] = snap; ns['current'] = 'shot'
page = ns['ui_page']
script = scenario.read_text(encoding='utf-8')
ns['ui_page'] = lambda: page().replace("location.origin==='http://127.0.0.1:49288'", 'true', 1) + '<script>window.DEMO=' + json.dumps(snap, ensure_ascii=False) + ';\n' + scenario.read_text(encoding='utf-8') + '</script>'
ns['port'] = 49399; ns['url'] = 'http://127.0.0.1:49399'
try: ns['projects'][snap.get('project') or 'shot'] = snap
except Exception: pass
srv = ns['Server'](('127.0.0.1', 49399), ns['Handler']); srv.last = 0
print('serving', flush=True)
srv.serve_forever()
