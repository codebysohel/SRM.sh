from build import build, out
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
import webbrowser, sys
build()
server=ThreadingHTTPServer(('127.0.0.1',8795),partial(SimpleHTTPRequestHandler,directory=str(out)))
url='http://127.0.0.1:8795/'
print(url,flush=True)
if '--quiet' not in sys.argv:webbrowser.open(url)
server.serve_forever()
