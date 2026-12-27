"""Standalone, read-only PDF viewer. Only user-selected PDF files reach the renderer."""
import base64
from pathlib import Path
import sys
from threading import Lock

import fitz
import webview


class Viewer:
    def __init__(self, args):
        self.args = args
        self.files = []
        self.lock = Lock()
        self.session = 0

    def choose(self, initial=False):
        paths = self.args if initial else None
        if not paths:
            paths = _window.create_file_dialog(webview.OPEN_DIALOG, allow_multiple=True,
                                                   file_types=('PDF (*.pdf)',))
        if not paths:
            return None
        files = [Path(p).absolute() for p in paths if Path(p).suffix.lower() == '.pdf' and Path(p).is_file()]
        if not files:
            raise ValueError('Выберите доступный PDF')
        with self.lock:
            self.session += 1
            self.files = files
            return dict(session=self.session, names=[p.name for p in files])

    def sheet(self, session, index, page, width, height):
        with self.lock:
            if session != self.session:
                return None
            path = self.files[index]
            with fitz.open(str(path), filetype='pdf') as doc:
                if doc.needs_pass:
                    raise ValueError('PDF защищён паролем')
                if not doc.page_count:
                    raise ValueError('Нет страниц')
                sheet = doc[page % doc.page_count]
                rect = sheet.rect
                scale = min(width / rect.width, height / rect.height,
                            4096 / max(rect.width, rect.height),
                            (10000000 / (rect.width * rect.height)) ** .5)
                pix = sheet.get_pixmap(matrix=fitz.Matrix(scale, scale), alpha=False)
                return dict(count=doc.page_count, page=sheet.number,
                            png=base64.b64encode(pix.tobytes('png')).decode('ascii'))


if __name__ == '__main__':
    api = Viewer(sys.argv[1:])
    html = Path(__file__).with_name('pdf-viewer.html').read_text(encoding='utf8')
    _window = webview.create_window('ОКБСП · Просмотр PDF', html=html, js_api=api,
                                      width=1200, height=820, min_size=(560,400),
                                      background_color='#121817')
    webview.start(gui='edgechromium')
