#!/usr/bin/env python3
"""Links several screens on the same wifi. Needs nothing but Python 3.
Run:   python3 link-the-screens.py
Then open the address it prints on every phone, tablet or computer in the room. Stop with Ctrl+C.
What the players write is kept in  long-game-saved.json  beside this file. Nothing is sent to the internet."""
import json, queue, random, socket, sys, threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
HERE = Path(__file__).resolve().parent; PAGE = HERE / 'the-long-game.html'; SAVE = HERE / 'long-game-saved.json'
try: DISK = json.loads(SAVE.read_text('utf8'))
except FileNotFoundError: DISK = {}
except ValueError: sys.exit(f'{SAVE} is damaged. Move it somewhere else and start again.')
CODE = DISK.get('code') or ''.join(random.choice('abcdefghjkmnpqrstuvwxyz23456789') for _ in range(5))
KV = DISK.get('kv', {}); LOCK = threading.Lock(); LISTEN = {}; DIRTY = threading.Event()
def save():
    with LOCK: text = json.dumps({'code': CODE, 'kv': KV}, ensure_ascii=False)
    tmp = SAVE.with_suffix('.tmp'); tmp.write_text(text, 'utf8'); tmp.replace(SAVE)
def saver(stop=threading.Event()):
    while not stop.wait(2):
        if DIRTY.is_set(): DIRTY.clear(); save()
def tell(msg, but=None):
    with LOCK: qs = [q for i, q in LISTEN.items() if i != but]
    for q in qs: q.put(msg)
def count():
    with LOCK: n = len(LISTEN)
    tell({'screens': n})
class H(BaseHTTPRequestHandler):
    protocol_version = 'HTTP/1.1'
    def log_message(self, *a): pass
    def reply(self, body, kind='application/json', code=200):
        self.send_response(code); self.send_header('Content-Type', kind + '; charset=utf-8'); self.send_header('Content-Length', str(len(body))); self.send_header('Cache-Control', 'no-store'); self.end_headers(); self.wfile.write(body)
    def do_GET(self):
        path, _, q = self.path.partition('?')
        if path == f'/{CODE}': self.send_response(302); self.send_header('Location', f'/{CODE}/'); self.send_header('Content-Length', '0'); self.end_headers(); return
        if path == f'/{CODE}/': return self.reply(PAGE.read_bytes(), 'text/html')
        if path == f'/{CODE}/state':
            with LOCK: body = json.dumps(KV, ensure_ascii=False).encode()
            return self.reply(body)
        if path == f'/{CODE}/events': return self.events(q[:40])
        self.reply('Wrong address. Look at the teacher\'s computer for the right one.'.encode(), 'text/plain', 404)
    def events(self, me):
        q = queue.Queue()
        with LOCK: LISTEN[me] = q
        self.send_response(200); self.send_header('Content-Type', 'text/event-stream'); self.send_header('Cache-Control', 'no-store'); self.send_header('Connection', 'close'); self.end_headers(); self.close_connection = True; count()
        try:
            while True:
                try: line = 'data: ' + json.dumps(q.get(timeout=15), ensure_ascii=False) + '\n\n'
                except queue.Empty: line = ': still here\n\n'
                self.wfile.write(line.encode()); self.wfile.flush()
        except OSError: pass
        finally:
            with LOCK:
                if LISTEN.get(me) is q: del LISTEN[me]
            count()
    def do_POST(self):
        n = int(self.headers.get('Content-Length') or 0)
        if self.path != f'/{CODE}/set' or n > 8_000_000: self.close_connection = True; return self.reply(b'{}', code=404)
        try: m = json.loads(self.rfile.read(n)); me = str(m['id']); items = {str(k): {'v': x['v'], 't': int(x['t'])} for k, x in m['kv'].items()}
        except (ValueError, KeyError, TypeError, AttributeError): return self.reply(b'{}', code=400)
        with LOCK:
            new = {k: x for k, x in items.items() if x['t'] > KV.get(k, {'t': 0})['t']}; KV.update(new)
        if new: DIRTY.set(); tell({'kv': new}, me)
        self.reply(b'{}')
def address():
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try: s.connect(('192.0.2.1', 9)); return s.getsockname()[0]
    except OSError: return '127.0.0.1'
    finally: s.close()
if __name__ == '__main__':
    if not PAGE.exists(): sys.exit('the-long-game.html must be in the same folder.')
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8080
    try: srv = ThreadingHTTPServer(('0.0.0.0', port), H)
    except OSError as e: sys.exit(f'Port {port} is busy ({e}). Try: python3 link-the-screens.py {port + 1}')
    srv.daemon_threads = True; threading.Thread(target=saver, daemon=True).start(); save()
    print(f'\n  Open this on every screen in the room (same wifi):\n\n      http://{address()}:{port}/{CODE}/\n\n  Stop with Ctrl+C. Everything is saved in {SAVE.name}\n', flush=True)
    try: srv.serve_forever()
    except KeyboardInterrupt: save(); print('\nSaved. Goodbye.')
