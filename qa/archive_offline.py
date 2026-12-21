"""Offline byte comparison of a packed index or the HTML inside a real APK.

python build.py --android --pack-archive
CHROMIUM=/path/to/chromium python qa/archive_offline.py [--apk path/to/test.apk]
Exercises Chromium with the Android wrapper's origin and offline settings.
It does not launch Android Java code or execute the archived scripts.
"""
import argparse
import os
import re
from pathlib import Path
from zipfile import ZipFile
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
ORIGIN='https://appassets.androidplatform.net/index.html'
AGENT=('Mozilla/5.0 (Linux; Android 15; Pixel; wv) AppleWebKit/537.36 '
       '(KHTML, like Gecko) Version/4.0 Chrome/134.0.6998.35 Mobile Safari/537.36 YATD-Android/1')


def verify(html, directory):
    files=sorted(directory.glob('*.html'))
    assert files, 'Missing reference files'
    errors=[]
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
        context=browser.new_context(viewport=dict(width=390,height=844),locale='pl-PL',
            is_mobile=True,has_touch=True,user_agent=AGENT,offline=True,service_workers='block')
        def route(r):
            if r.request.url==ORIGIN:
                r.fulfill(body=html,content_type='text/html; charset=utf-8')
            else:
                errors.append('Unexpected network request '+r.request.url[:100])
                r.abort()
        context.route('**/*',route)
        p=context.new_page()
        p.on('pageerror',lambda e: errors.append(e.stack))
        p.add_init_script('''window.inflateCalls=0;
          window.DecompressionStream=new Proxy(window.DecompressionStream,{
            construct(target,args){window.inflateCalls++;return new target(...args)}
          });''')
        p.goto(ORIGIN)
        assert not errors,errors
        assert p.evaluate("typeof window.ydArchiveHTML==='function'"),'Use --pack-archive'
        assert p.evaluate('window.inflateCalls')==0,'Archive unpacked on startup'
        for bad in ['__proto__','constructor','../v1','1.29.0.html',None]:
            assert p.evaluate("""async id=>{
               try{await window.ydArchiveHTML(id)}catch(e){return e instanceof RangeError}
               return false;
            }""",bad),bad
        assert p.evaluate('window.inflateCalls')==0,'Invalid name accessed archive'
        total=0
        for path in files:
            decoded=p.evaluate('v=>window.ydArchiveHTML(v)',path.stem)
            raw=path.read_bytes()
            assert decoded.encode('utf-8')==raw,path.name
            total+=len(raw)
        assert p.evaluate('window.inflateCalls')>len(files)
        assert not errors,errors
        browser.close()
    print(f'{len(files)} archives, {total} bytes equal, offline index {len(html)} bytes')


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    source=parser.add_mutually_exclusive_group()
    source.add_argument('--apk',type=Path)
    source.add_argument('--game',type=Path,default=ROOT/'index.html')
    parser.add_argument('--reference',type=Path,default=ROOT/'archiwum')
    args=parser.parse_args()
    if args.apk:
        with ZipFile(args.apk) as z:
            html=z.read('assets/index.html')
            # Only the full game can use cloud saves and playtest reports.
            # The offline context above still fails on any archive request.
            targets=re.search(rb'connect-src ([^;]+);',html[:2048]).group(1).split()
            sync, = [v for v in targets if re.fullmatch(rb'https://[a-zA-Z0-9.-]+/sync/v1',v)]
            assert sync in z.read('classes.dex')
            assert set(targets)-{sync} == {
                b'https://akrobacjum.github.io/yatd-4da7ul8eap/web_config.json',
                b'https://script.google.com/macros/s/', b'https://script.googleusercontent.com',
            }
            assert 'android.permission.INTERNET'.encode('utf-16le') in z.read('AndroidManifest.xml')
    else:
        html=args.game.read_bytes()
    verify(html,args.reference)


if __name__=='__main__':main()
