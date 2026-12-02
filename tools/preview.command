#!/usr/bin/env python3
"""Start a local preview of this project; double-click this file on macOS."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.request import ProxyHandler, Request, build_opener
import argparse
import hashlib
import json
import webbrowser

project = Path(__file__).resolve().parents[1]
project_key = hashlib.sha256(str(project).encode()).hexdigest()
status_path = '/__embodiverse-preview__'
parser = argparse.ArgumentParser(description='Preview EmbodiVerse locally.')
parser.add_argument('--port', type=int, default=8000)
parser.add_argument('--no-browser', action='store_true')
args = parser.parse_args()


class PreviewHandler(SimpleHTTPRequestHandler):
    def do_GET(self):
        if self.path == status_path:
            data = json.dumps({'project': project_key}).encode()
            self.send_response(200)
            self.send_header('Content-Type', 'application/json')
            self.send_header('Content-Length', str(len(data)))
            self.end_headers()
            self.wfile.write(data)
        else:
            super().do_GET()

    def log_message(self, *_):
        pass


def open_preview(url):
    print(f'\nEmbodiVerse 本地预览：{url}', flush=True)
    if not args.no_browser:
        webbrowser.open(url)


opener = build_opener(ProxyHandler({}))
for port in range(args.port, args.port + 20):
    url = f'http://127.0.0.1:{port}/'
    try:
        server = ThreadingHTTPServer(
            ('127.0.0.1', port), partial(PreviewHandler, directory=str(project))
        )
    except OSError:
        try:
            with opener.open(Request(url + status_path.lstrip('/')), timeout=0.4) as response:
                if json.load(response).get('project') == project_key:
                    open_preview(url)
                    raise SystemExit(0)
        except (OSError, ValueError):
            pass
        continue
    open_preview(url)
    print('保持此终端窗口打开；按 Ctrl+C 停止预览。', flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()
    break
else:
    raise SystemExit('未找到可用端口，请稍后重试。')
