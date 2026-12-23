# -*- coding: utf-8 -*-
"""WebView2 opens connections in advance: a silent one must not hold the requests of the others (28-run.py)."""
import runpy
import socket
import threading
import time
import unittest
import urllib.request
from pathlib import Path
SOURCE = next((Path(__file__).parents[1] / 'src').glob('*.pyw'))


class QuietConnection(unittest.TestCase):
    def test_requests_pass_a_silent_connection(self):
        state = runpy.run_path(str(SOURCE))

        class Handler(state['BaseHTTPRequestHandler']):
            timeout = 3

            def log_message(self, *a):
                pass

            def do_GET(self):
                self.send_response(200)
                self.end_headers()
                self.wfile.write(b'ok')

        server = state['Server'](('127.0.0.1', 0), Handler)
        port = server.server_address[1]
        thread = threading.Thread(target=server.serve_forever, daemon=True)
        thread.start()
        silent = [socket.create_connection(('127.0.0.1', port)) for _ in range(3)]
        try:
            start = time.monotonic()
            for _ in range(5):
                self.assertEqual(urllib.request.urlopen('http://127.0.0.1:%d/' % port, timeout=10).read(), b'ok')
            self.assertLess(time.monotonic() - start, 1)
            # The silent one is still served when it speaks at last.
            silent[0].sendall(b'GET / HTTP/1.0\r\n\r\n')
            silent[0].settimeout(5)
            self.assertIn(b'200', silent[0].recv(200))
        finally:
            for x in silent:
                x.close()
            server.shutdown()
            server.server_close()
            thread.join(5)
        self.assertFalse(thread.is_alive())


if __name__ == '__main__':
    unittest.main()
