from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit
import webbrowser
import os

os.chdir(Path(__file__).resolve().parents[1])
url = 'http://127.0.0.1:5500/index.html'
def public_files():
    return {'index.html'} | {
        path.as_posix() for path in Path('recursos').rglob('*')
        if path.is_file() and path.suffix.lower() in {
            '.css', '.js', '.png', '.jpg', '.jpeg', '.webp', '.svg', '.ttf', '.woff2'
        }
    }

class Preview(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def end_headers(self):
        self.send_header('Cache-Control','no-store')
        super().end_headers()

    def do_GET(self):
        assets = public_files()
        name = urlsplit(self.path).path[1:] or 'index.html'
        if name in ('index.html','version'):
            version = str(max(Path(f).stat().st_mtime_ns for f in assets))
            self.send_response(200)
            self.send_header('Content-Type','text/plain' if name=='version' else 'text/html; charset=utf-8')
            self.end_headers()
            if name=='version':
                return self.wfile.write(version.encode())
            script = """<script>
            setInterval(async () => {
              try {
                const response = await fetch('/version')
                if (response.ok && await response.text() !== 'VERSION') location.reload()
              } catch {}
            }, 1000)
            </script>""".replace('VERSION',version)
            self.wfile.write(Path(name).read_bytes().replace(b'</body>',script.encode()+b'</body>'))
        elif name in assets:
            super().do_GET()
        else:
            self.send_error(404)

    def do_HEAD(self):
        self.send_error(405)

if __name__=='__main__':
    try:
        server = ThreadingHTTPServer(('127.0.0.1',5500),Preview)
    except OSError as error:
        if error.winerror != 10048:
            raise
        webbrowser.open(url)
    else:
        webbrowser.open(url)
        server.serve_forever()
