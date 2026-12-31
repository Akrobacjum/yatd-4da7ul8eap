"""Build the 0.40 Pages files from the verified single-file candidate.
Run from the root of a clean distribution checkout. Preserve the OLD iOS
directory outside this checkout before building. No network access.
"""
from pathlib import Path
import hashlib, json, os, re, subprocess, sys
if len(sys.argv)!=3:raise SystemExit('release40.py OLD_IOS_DIRECTORY CANDIDATE_PLAY_HTML')
HERE=UP=OUT=Path.cwd()
OLD=Path(sys.argv[1]).resolve()
APPLE=UP/'.github/apple'
FULL=OLD/'play.html'
CANDIDATE=Path(sys.argv[2]).resolve()
if OLD==(OUT/'ios').resolve():raise ValueError('Keep the old iOS directory separate')
ARCHIVE_READER=b"  // Reconstruct the historical HTML as data. The SHA is pinned to the\n  // published root HTML of 0.39.9, never supplied by a response.\n  async function ydRestore399(url,signal){\n    const hex=bytes=>Array.from(new Uint8Array(bytes), x=>x.toString(16).padStart(2,'0')).join('');\n    async function matches(data,hash,size){\n      return data.byteLength===size && hex(await crypto.subtle.digest('SHA-256',data))===hash;\n    }\n    __GH_APPLY_DELTA__\n    const opts={credentials:'omit',mode:'same-origin',redirect:'error',signal,cache:'no-store'};\n    const patch=await fetch(new URL('./0.39.9.bin',url),opts);\n    if(patch.status!==200)throw Error('Missing 0.39.9 archive');\n    const data=new Uint8Array(await patch.arrayBuffer());\n    if(data.length<80||data.length>16777216)throw Error('Bad archive size');\n    const base=await fetch(new URL('../index.html',url),opts);\n    if(base.status!==200)throw Error('Missing source page');\n    const out=await applyDelta(base,data,hex(data.subarray(16,48)),\n      '555af34c80930302bf78e043647cb47eba4ae9cc94f46b731db9b90ef8969f53',85082945);\n    return new TextDecoder('utf-8',{fatal:true}).decode(out);\n  }\n"
REVERSE="'use strict';\n// Generate and verify a streaming reverse patch from the current root HTML.\n// Usage on a later update: node restore.cjs index.html archiwum/0.39.9.bin 0.39.9.index.html\nconst assert=require('node:assert/strict'),fs=require('node:fs');\nconst {sha,make,rebuild}=require('./.github/delta/make.cjs');\nconst [next,out,old]=process.argv.slice(1);\nconst source=fs.readFileSync(next),target=old==='-'?fs.readFileSync(0):fs.readFileSync(old);\nassert.equal(sha(target),'555af34c80930302bf78e043647cb47eba4ae9cc94f46b731db9b90ef8969f53');\nconst d=make(source,target,false);\nassert(d.length>=80&&d.length<=16777216);\nassert(rebuild(source,d).equals(target));\nfs.writeFileSync(out,d);\nconsole.log('Archive',target.length,sha(target),'GHU1',d.length,sha(d));\n"
def run(*cmd,data=None):subprocess.run(cmd,cwd=HERE,check=True,input=data)
def sha(b):return hashlib.sha256(b).hexdigest()
def git(b):return hashlib.sha1(b'blob '+str(len(b)).encode()+b'\0'+b).hexdigest()
def one(s,a,b):
    if s.count(a)!=1:raise ValueError((a[:80],s.count(a)))
    return s.replace(a,b)
def between(s,a,b,repl=b''):
    i=s.index(a);j=s.index(b,i)
    return s[:i]+repl+s[j:]
def stage(f,data):
    f=OUT/f;f.parent.mkdir(parents=True,exist_ok=True);f.write_bytes(data)
    print(f.relative_to(OUT),len(data),sha(data),flush=True)
foreground=(APPLE/'foreground.js').read_bytes()
registration=b"if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});"
def web(s):
    pairs=[
     (b'<link rel="apple-touch-icon" href="../apple-touch-icon.png"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Gloomheart"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">',b'<link rel="apple-touch-icon" href="apple-touch-icon.png">'),
     (b'<link rel="icon" href="../icon-512.png">',b'<link rel="icon" href="icon-512.png">'),
     (foreground,registration),
     (b"fetch('../archiwum/'+version+'.html'",b"fetch('archiwum/'+version+'.html'"),
     (b":'../web_settings.json'",b":'./web_settings.json'")]
    for a,b in pairs:s=one(s,a,b)
    return s
def demo(s):
    s=one(s,b"window.YD={mode:'auto',demo:false};",b"window.YD={mode:'auto',demo:true};")
    s=one(s,b' \xc2\xb7 '+re.search(br'<meta name="version" content="([\d.]+)">',s[:1600])[1]+b'</title>',b' \xc2\xb7 Demo \xc2\xb7 '+re.search(br'<meta name="version" content="([\d.]+)">',s[:1600])[1]+b'</title>')
    s=between(s,b'  const install392=',b'  let ydLaunched=false;')
    s=between(s,b'  // Optional 1.34 preview module. Exclude with --no-archive.',b'var playtime39,refreshRaid39;')
    s=one(s,b'    install392?.add(home);',b'')
    s=one(s,b"install392?.webLabel||'Start'",b"'Start'")
    s=one(s,b"https://dungeon-overlord-sync.contentpheasant16.chatgpt.site/sync/v1',{",b"',{")
    s=between(s,b'<link rel="apple-touch-icon"',b'<script>')
    s=one(s,b'<script>'+foreground+b'</script>',b'')
    s=between(s,b"img-src 'self' data: blob:;",b'"><meta name="version"',b"img-src data: blob:; media-src data: blob:; connect-src 'none'; worker-src blob:; frame-src 'none'; form-action 'none'; base-uri 'none';")
    for x in (b'dungeon-overlord-sync.',b'web_config.json',b'ydSharingKey',b'script.google.com/macros',b'ydRestore396(',b'install392?.add',b'navigator.serviceWorker.register(',b"navigator.serviceWorker;"):assert x not in s,x
    return s
def restore(s):
    worker=(APPLE/'worker.js').read_bytes()
    apply=worker[worker.index(b'async function applyDelta('):worker.index(b'async function gameData(')]
    code=one(ARCHIVE_READER,b'__GH_APPLY_DELTA__',apply)
    s=one(s,b"['Beta','0.39.8 0.39.7 ",b"['Beta','0.39.9 0.39.8 0.39.7 ")
    s=one(s,b'  async function ydRestore396(',code+b'  async function ydRestore396(')
    s=one(s,b"            if(version==='0.39.7')",b"            if(version==='0.39.9')source=await ydRestore399(res.url,job.signal);\n            if(version==='0.39.7')")
    # The complete root HTML is fetched for reconstruction. The ordinary
    # thirty-second deadline for tiny archival wrappers can expire first.
    s=one(s,b'        },30000);\n        const offline=',b"        },version==='0.39.9'?120000:30000);\n        const offline=")
    isolation=s[s.index(b'  function ydIsolatedBoot(lang){'):s.index(b'  async function ydRestore399(')]
    page=b"""<!doctype html><html lang="pl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Gloomheart 0.39.9</title><style>body{margin:0;background:#0a0c15;color:#efdbb6}iframe{display:block;width:100vw;height:100dvh;border:0}</style></head>
<body><p id="status">Gloomheart 0.39.9...</p><script>
(async()=>{
 'use strict';
 const LANG=navigator.language.startsWith('pl')?'pl':'en';
 __ISO__
 __READER__
 const source=await ydRestore399(location.href,AbortSignal.timeout(120000));
 const frame=document.createElement('iframe');
 frame.title='Gloomheart 0.39.9';frame.id='yd-archive-player';
 frame.setAttribute('sandbox','allow-scripts');frame.referrerPolicy='no-referrer';
 frame.srcdoc=ydIsolateBuild(source);document.body.replaceChildren(frame);
})().catch(()=>{document.getElementById('status').textContent='Nie udalo sie otworzyc archiwum. / Archive unavailable.'});
</script></body></html>""".replace(b'__ISO__',isolation).replace(b'__READER__',code)
    page=one(page,b'Nie udalo sie otworzyc archiwum.',"Nie udało się otworzyć archiwum.".encode())
    stage('archiwum/0.39.9.html',page)
    return s
def build():
    assert sha((OLD/'sw.js').read_bytes())=='4d291d40814a982b6409f70e50a1735d0aacacdb6498aed3cda0ce1068f0ee1c'
    src=CANDIDATE.read_bytes()
    assert sha(src)=='68d4569dc9c0940b0c0d41cb41d21675d9a589d8c53a9f826b0f7891f8c6bc9b'
    orig=FULL.read_bytes()
    assert git(orig)=='c84a25d66ac80f8697611d1452a23001840d6dbc'
    original=web(orig)
    assert sha(original)=='555af34c80930302bf78e043647cb47eba4ae9cc94f46b731db9b90ef8969f53'
    assert git(original)=='56ac877b92e7087c89a15d8005b4c9db0b20440b'
    assert git(demo(orig))=='f2a9f6f4083d936cfe8bc35b6fa093b5da14e0ab'
    print('Published 0.39.9 index, demo, iOS and worker verified',flush=True)
    del orig
    src=one(src,b"if (!('serviceWorker' in navigator)||!/^https?:$/.test(location.protocol)) return;",b"if (!('serviceWorker' in navigator)) return;")
    assert foreground in src and b'0.40.0-RC' not in src and b'0.40.0 RC' not in src
    for required in (b"release:'0.40.0'",b"const ydNoticeVersion='0.40.0'",b"const ydNotesVersion='0.40.0'",b'meta name="version" content="0.40.0"',b"slotSync40:2",b"owner.reportConsent",b"r.agreed=ydPrivacy.date",b"../web_settings.json"):
        assert required in src,required
    demoin=one(src,b"window.YD={mode:'auto',demo:false,slotSync40:2};",b"window.YD={mode:'auto',demo:false};")
    stage('demo.html',demo(demoin));del demoin
    run(sys.executable,'-B',UP/'android/check_page.py',OUT/'demo.html','YATD-Demo')
    # Do not advertise a binary before it has the original publisher signature.
    instructions=src.decode()
    start=instructions.index("          download('Gloomheart-'+ydNotesVersion+'.apk'")
    stop=instructions.index("        }else if(platform==='windows'){",start)
    instructions=instructions[:start]+"""          body.append(text('Na Androidzie możesz już grać w 0.40 w przeglądarce. Aktualizacja aplikacji jest w przygotowaniu.','Play 0.40 in your browser on Android. The app update is in preparation.'));
          body.append(text('Masz postępy w aplikacji? Przed pierwszą grą w przeglądarce zapisz je w chmurze. Po przejściu na 0.40 starsza aplikacja nie odczyta nowych zapisów. Zachowaj jej dane.','Already playing in the app? Sync there before you play in your browser. The older app cannot load 0.40 cloud saves. Keep its local data.'));
          const play=ydButton(body,'gh-action392',L('Wróć do gry','Back to the game'),()=>d.close());
          play.id='gh-play-web400';
""" +instructions[stop:]
    instructions=one(instructions,"android:L('Pobierz na Androida','Get for Android')","android:L('Graj na Androidzie','Play on Android')")
    instructions=one(instructions,"d.append(text('Przenosisz postępy? Zapisz grę w chmurze i zachowaj swój tag.','Moving your progress? Save to the cloud and keep your save tag.'));","d.append(text('Przed zmianą urządzenia wyślij zapis i zachowaj swój tag. Kopia z 0.40 wymaga gry w wersji 0.40 lub nowszej.','Sync and keep your save tag before switching devices. Cloud saves from 0.40 require version 0.40 or later.'));")
    src=instructions.encode()
    src=restore(src)
    stage('index.html',web(src))
    run('node','-e',REVERSE,OUT/'index.html',OUT/'archiwum/0.39.9.bin','-',data=original)
    del original
    run('node',APPLE/'build.cjs')
    assert (OUT/'ios/play.html').read_bytes()==src
    run('node',UP/'.github/delta/make.cjs','ios',OLD/'play.html',OUT/'ios/play.html',OUT/'ios/delta')
    run('node',APPLE/'build.cjs')
    worker=(OUT/'ios/sw.js').read_text()
    release=json.loads(re.search(r'^const release = (.*);$',worker,re.M)[1])
    assert release['version']=='0.40.0' and len(release['deltas'])==1
    assert release['deltas'][0]['baseId']=='ea790181c178bc26b8245bb9f0d76a773a007b3a65846c5aaa958f9c4c0f05b4'
    assert release['files'][-1][1]==sha(src)
    print('Pages OK',sha(src),release['id'])
if __name__=='__main__':build()
