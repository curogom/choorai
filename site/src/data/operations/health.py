from http.client import HTTPConnection
from http.server import BaseHTTPRequestHandler, HTTPServer
from threading import Thread

db_ready = False

class Probe(BaseHTTPRequestHandler):
    def do_GET(self):
        status = {"/live": 200, "/ready": 200 if db_ready else 503}
        self.send_response(status.get(self.path, 404))
        self.end_headers()

    def log_message(self, *args):
        pass

with HTTPServer(("127.0.0.1", 0), Probe) as server:
    worker = Thread(target=server.serve_forever, daemon=True)
    worker.start()
    try:
        for path in ("/live", "/ready"):
            client = HTTPConnection(*server.server_address, timeout=3)
            try:
                client.request("GET", path)
                print(path, client.getresponse().status)
            finally:
                client.close()
    finally:
        server.shutdown()
        worker.join()
