# -*- coding: utf-8 -*-
"""Pictures, PDFs and the graph are answered while a long request works (28-run.py, 21-thumbs.py)."""
import json
import os
import runpy
import tempfile
import threading
import time
import unittest
import urllib.request
from pathlib import Path
from unittest.mock import patch
SOURCE = next((Path(__file__).parents[1] / 'src').glob('*.pyw'))


class Watch(unittest.TestCase):
    def setUp(self):
        import fitz
        self.tmp = tempfile.TemporaryDirectory(); self.addCleanup(self.tmp.cleanup)
        self.folder = Path(self.tmp.name).resolve() / 'p'; self.folder.mkdir()
        self.pdf = self.folder / 'Лист.pdf'; self.model = self.folder / 'Деталь.m3d'; self.model.write_bytes(b'model')
        with fitz.open() as doc:
            doc.new_page(width=595, height=842); doc.save(str(self.pdf))
        with patch.dict(os.environ, LOCALAPPDATA=self.tmp.name):
            self.app = runpy.run_path(str(SOURCE))
        g = self.g = self.app['Handler'].do_POST.__globals__
        self.go = threading.Event(); self.inside = threading.Event(); self.order = []; self.threads = set()

        def operation(path, params):
            self.threads.add(threading.get_ident()); self.order.append(path)
            if path == '/apply':
                self.inside.set(); self.go.wait(15)
            return {'done': path}
        g['operation'] = operation
        g['model_thumb'] = lambda p: (self.order.append('model'), b'picture')[1]
        root = dict(uid='u0', id=0, parent=None, file='a', filename=str(self.folder / 'Сборка.a3d'), a=True, emb=0, name='Сборка', mark='')
        part = dict(uid='u1', id=1, parent=0, file='m', filename=str(self.model), a=False, emb=0, name='Деталь', mark='', version='1')
        g['projects']['s'] = {'project': 's', 'rows': [root, part], 'files': {'pdf': str(self.pdf), 'm': str(self.model)}}
        self.server = self.app['Server'](('127.0.0.1', 0), self.app['Handler']); self.server.last = 0
        self.url = 'http://127.0.0.1:%d' % self.server.server_address[1]; g['url'] = self.url
        self.main = threading.Thread(target=self.server.serve_forever, daemon=True); self.main.start()
        self.addCleanup(self.stop)

    def stop(self):
        self.go.set(); self.server.shutdown(); self.server.server_close(); self.main.join(5)
        self.assertFalse(self.main.is_alive())

    def ask(self, path, body=None, timeout=5):
        head = {'Origin': self.url, 'X-Manager': '1', 'X-Project': 's'}
        data = None if body is None else json.dumps(body).encode()
        with urllib.request.urlopen(urllib.request.Request(self.url + path, data=data, headers=head), timeout=timeout) as r:
            return r.status, r.headers, r.read()

    def picture(self, path):
        for _ in range(100):
            got = self.ask(path)
            if got[0] != 202 or got[1].get('X-Wait'):
                return got
            time.sleep(.03)

    def writing(self):
        t = threading.Thread(target=self.ask, args=('/apply', {}, 20), daemon=True); t.start()
        self.assertTrue(self.inside.wait(5))
        return t

    def test_looking_goes_on_and_the_rest_waits(self):
        t = self.writing(); start = time.monotonic()
        self.assertEqual(self.picture('/preview/s/pdf?hq=1')[0], 200)
        self.assertTrue(self.ask('/pdf/pdf/x.pdf')[2].startswith(b'%PDF-'))
        self.assertEqual(self.ask('/ping', {})[0], 200)
        names = {n['name'] for n in json.loads(self.ask('/graph200', {'uid': 'u1'})[2])['nodes']}
        self.assertIn('Деталь.m3d', names)
        self.assertLess(time.monotonic() - start, 4)
        late = threading.Thread(target=self.ask, args=('/materials', {}, 20), daemon=True); late.start(); time.sleep(.3)
        self.assertEqual(self.order, ['/apply'])
        self.go.set(); t.join(5); late.join(5)
        self.assertEqual(self.order, ['/apply', '/materials'])
        self.assertEqual(self.threads, {self.main.ident})

    def test_a_model_is_not_opened_while_kompas_writes(self):
        t = self.writing()
        status, head, _ = self.picture('/preview/s/m?v=1')
        self.assertEqual((status, head.get('X-Wait')), (202, '1'))
        self.assertNotIn('model', self.order)
        self.go.set(); t.join(5)
        for _ in range(100):
            if self.ask('/preview/s/m?v=1')[0] == 200:
                break
            time.sleep(.03)
        self.assertIn('model', self.order)

    def test_the_writing_waits_for_a_picture_that_is_being_read(self):
        g = self.g; reading = threading.Event(); free = threading.Event()
        work = g['own_file200'](lambda: (reading.set(), free.wait(5), 'read')[2]); got = []
        r = threading.Thread(target=lambda: got.append(work())); r.start(); reading.wait(5)
        h = threading.Thread(target=g['hold_files200'], args=(True,)); h.start(); time.sleep(.2)
        self.assertTrue(h.is_alive())
        free.set(); h.join(5); r.join(5)
        self.assertEqual(got, ['read']); self.assertIs(work(), g['LATER200'])
        g['hold_files200'](False)

    def test_a_pdf_can_be_renamed_while_it_is_read(self):
        g = self.g; moved = []; fd = g['os'].fdopen

        def slow(*a):
            f = fd(*a); self.pdf.rename(self.folder / 'Старый.pdf'); moved.append(1)
            return f
        with patch.object(g['os'], 'fdopen', slow):
            self.assertTrue(g['read_shared200'](self.pdf).startswith(b'%PDF-'))
        self.assertEqual(moved, [1])


if __name__ == '__main__':
    unittest.main()