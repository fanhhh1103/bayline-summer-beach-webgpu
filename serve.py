from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import os

os.chdir(Path(__file__).resolve().parent)


class Page(SimpleHTTPRequestHandler):
    def send_head(self):
        path = Path(self.translate_path(self.path)).resolve()
        if not path.is_relative_to(Path.cwd()) or any(
            part.startswith('.') or part == 'node_modules'
            for part in path.relative_to(Path.cwd()).parts
        ):
            return self.send_error(404)
        return super().send_head()


print('盛夏晴空海滩驰骋   http://127.0.0.1:8880/   Ctrl+C 停止', flush=True)
ThreadingHTTPServer(('127.0.0.1', 8880), Page).serve_forever()
