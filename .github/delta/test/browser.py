"""Loopback only. No user profile, cloud, public deployment or external requests."""
from pathlib import Path
import hashlib, json, os, sys, threading
from urllib.parse import urlsplit
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
from playwright.sync_api import sync_playwright
base=Path(__file__).resolve().parents[3]
target=Path(sys.argv[1]).resolve()
sha=lambda f:hashlib.sha256((f/'ios/play.html').read_bytes()).hexdigest()
original,expected=sha(base),sha(target)
root=base
mode='ok'
log=[]
class Handler(BaseHTTPRequestHandler):
    def log_message(self,*a): pass
    def do_GET(self):
        path=urlsplit(self.path).path.lstrip('/')
        log.append(path)
        if path=='ios/probe':
            data=b'<!doctype html><title>Probe</title>'
        else:
            f=(root/path).resolve()
            if not f.is_relative_to(root) or not f.is_file():return self.send_error(404)
            data=f.read_bytes()
        if path=='ios/sw.js' and mode=='quota':
            data=data.replace(b'await cache.put(resource',b'''if(file==='play.html')throw new DOMException('simulated','QuotaExceededError');await cache.put(resource''')
        if path=='ios/sw.js' and mode=='unchanged':
            old=json.loads((base/'ios/sw.js').read_text().split('const release = ')[1].split(';\n')[0])
            old.update(id='b'*64,deltas=[])
            data=(base/'.github/apple/worker.js').read_text().replace('__GH_BUILD__',json.dumps(old)).encode()
        if path.endswith('.bin') and mode in ['fallback','fail']:data=data[:-1]+bytes([data[-1]^1])
        if path=='ios/play.html' and mode=='fail':data=data[:200]
        self.send_response(200)
        self.send_header('Cache-Control','no-store')
        self.send_header('Content-Type','text/javascript' if path.endswith('.js') else 'text/html;charset=utf-8' if path.endswith(('.html','probe')) else 'application/octet-stream')
        self.send_header('Content-Length',str(len(data)));self.end_headers();self.wfile.write(data)
def activate(page):
    return page.evaluate("""async ()=>{
      const reg=await navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'});
      if(reg.active && !reg.installing) await reg.update();
      const worker=reg.installing||reg.waiting||reg.active;
      return new Promise((ok,no)=>{
        const id=setTimeout(()=>no(Error('timeout')),90000);
        const change=()=>{if(['activated','redundant'].includes(worker.state)){clearTimeout(id);ok(worker.state)}};
        worker.addEventListener('statechange',change);change();
      })
    }""")
def digest(p):
    return p.evaluate("""async ()=>{
      const res=await fetch('./play.html?offline=1');
      if(res.headers.get('X-Content-Type-Options')!=='nosniff')throw Error('wrong headers');
      return [...new Uint8Array(await crypto.subtle.digest('SHA-256',await res.arrayBuffer()))].map(x=>x.toString(16).padStart(2,'0')).join('')
    }""")
with ThreadingHTTPServer(('127.0.0.1',0),Handler) as server,sync_playwright() as pw:
    threading.Thread(target=server.serve_forever,daemon=True).start()
    origin='http://127.0.0.1:'+str(server.server_port)
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--disable-background-networking','--mute-audio'])
    for fault in ['ok','fail','fallback','quota','same']:
        root=base;mode='ok'
        ctx=browser.new_context()
        ctx.route('**/*',lambda r:r.continue_() if r.request.url.startswith(origin+'/') else r.abort())
        p=ctx.new_page()
        p.goto(origin+'/ios/probe')
        p.evaluate("""async ()=>{localStorage.setItem('test-save','snapshot');await caches.open('gloomheart-apple:/different/:retain');await caches.open('user-art')}""")
        assert activate(p)=='activated'
        p.wait_for_function('!!navigator.serviceWorker.controller')
        assert digest(p)==original
        root=target if fault!='same' else base
        mode=fault;log.clear()
        if fault=='same':
            # Real patched worker with unchanged play.html and new template.
            root=target
            mode='unchanged'
        result=activate(p)
        print(fault,result,list(log),flush=True)
        assert result==('redundant' if fault in ['fail','quota'] else 'activated')
        assert sum(x.endswith('.bin') for x in log)==int(fault!='same') and log.count('ios/play.html')==int(fault in ['fail','fallback'])
        ctx.set_offline(True)
        assert digest(p)==(original if fault in ['fail','quota','same'] else expected)
        assert p.evaluate("localStorage.getItem('test-save')")=='snapshot'
        keys=p.evaluate('caches.keys()')
        assert len(keys)==3 and 'user-art' in keys and 'gloomheart-apple:/different/:retain' in keys,keys
        if fault=='ok':
            errors=[]
            p.on('pageerror',lambda e: errors.append(str(e)))
            p.goto(origin+'/ios/play.html',wait_until='domcontentloaded',timeout=90000)
            p.wait_for_selector('#yd-start:enabled',timeout=90000)
            assert p.evaluate("document.querySelector('meta[name=version]').content")=='0.39.8' and not errors,errors
            print('Offline RC1 title ready',browser.version,flush=True)
        ctx.close()
    browser.close();server.shutdown()
