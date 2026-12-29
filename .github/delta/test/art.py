"""Simulate local document handoff, first with a local artwork response,
then with all network requests denied. Never starts an actual WebView."""
from pathlib import Path
import hashlib, json, os, re, sys, tempfile
from playwright.sync_api import sync_playwright
old,new=[Path(x).resolve() for x in sys.argv[1:]]
data=(new/'web_config.json').read_bytes()
with tempfile.TemporaryDirectory() as work,sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--mute-audio','--disable-background-networking'])
    for platform,origin in [('android','https://appassets.androidplatform.net/index.html'),('windows','https://yatd.example/index.html')]:
        ctx=browser.new_context(service_workers='block',viewport={'width':800,'height':450})
        attempts=[]
        def intercept(r):
            url=r.request.url
            if url==origin and r.request.is_navigation_request():
                return r.fulfill(path=local,content_type='text/html; charset=utf-8')
            if url.endswith('/web_config.json') and 'range' in r.request.headers:
                attempts.append(url)
                if src==old:
                    start,end=map(int,r.request.headers['range'][6:].split('-'))
                    assert (start,end)==(art['offset'],art['offset']+art['size']-1)
                    return r.fulfill(status=206,path=asset,content_type='application/octet-stream',
                      headers={'Access-Control-Allow-Origin':'*','Content-Range':f'bytes {start}-{end}/{len(data)}'})
            return r.abort()
        ctx.route('**/*',intercept)
        for src in [old,new]:
            attempts.clear()
            body=(src/'mobile/game.dat').read_bytes()
            art=json.loads(re.findall(rb'pack\((\{"offset"[^}]+\})\)',body)[-1])
            asset=Path(work)/'plates.bin'
            asset.write_bytes(data[art['offset']:art['offset']+art['size']])
            assert hashlib.sha256(asset.read_bytes()).hexdigest()==art['sha256']
            if platform=='windows':body=body.replace(b'window.YD.androidReports=true;',b'window.YD.desktopReports=true;')
            local=Path(work)/'page.html';local.write_bytes(body)
            p=ctx.new_page();errors=[]
            p.on('pageerror',lambda e: errors.append(str(e)))
            p.add_init_script("localStorage.setItem('yatd-cloud-choice-v1','off')")
            if src==new:ctx.set_offline(True)
            p.goto(origin,wait_until='domcontentloaded',timeout=90000)
            p.wait_for_selector('#yd-start:enabled',timeout=90000)
            n=p.evaluate("""document.querySelectorAll('script[id^="gh25-"]').length""")
            print(platform,src.name,'art range requests',len(attempts),'attached',n,'errors',errors,flush=True)
            assert not errors and len(attempts)==int(src==old) and n==1999
            if src==old:p.evaluate("localStorage.setItem('gh-test','ok')")
            else:assert p.evaluate("localStorage.getItem('gh-test')")=='ok'
            p.close()
        ctx.close()
    browser.close()
