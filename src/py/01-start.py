import pythoncom
from pathlib import Path
import time,subprocess,ctypes
from http.server import BaseHTTPRequestHandler, HTTPServer
from urllib.parse import unquote
import sys
frozen=bool(getattr(sys,'frozen',False))
here=Path(sys.executable if frozen else __file__).resolve().parent
assets=Path(getattr(sys,'_MEIPASS',here))
import os
storage=main200=Path(os.environ['LOCALAPPDATA'])/'OKBSP'/'ProjectManager'
# «Классификатор.exe» is the same code without the projects (28-class-solo.py): bundle.py puts CLASS_ONLY200 before it, «--class» does it from the sources.
solo200=bool(globals().get('CLASS_ONLY200')) or '--class' in sys.argv
if solo200:storage=main200.with_name('Classifier')
storage.mkdir(exist_ok=True,parents=True)
import win32com,win32com.gen_py
# Never the shared one in Temp: a cleaning of Temp takes a part of its files away and КОМПАС looks closed for ever.
gen=str(storage/('gen_py_36' if frozen else 'gen_py_dev%d%d'%sys.version_info[:2]))
Path(gen).mkdir(exist_ok=True)
win32com.__gen_path__=gen
# Keep generated parents and on-demand children in the same private cache.
win32com.gen_py.__path__=[gen]
from win32com.client import gencache,GetActiveObject
if frozen:
    gencache.is_readonly=False
    gencache.is_zip=False
    gencache.Rebuild(verbose=0)

base=(here/'Викинг').resolve()
host='127.0.0.1'
port=49289 if solo200 else 49288
url=f'http://{host}:{port}'
from pathlib import Path
from win32com.client import CastTo
import os,json,re,hashlib,math
from collections import defaultdict
