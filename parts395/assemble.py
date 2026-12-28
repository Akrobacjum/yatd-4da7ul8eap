"""Verify the tested player files before copying them into the 0.39.5 candidate."""
import hashlib, json, re, struct, sys, zipfile, zlib
from pathlib import Path
src=Path(__file__).resolve().parent
repo=Path(sys.argv[1]).resolve()
out=Path(sys.argv[2]).resolve()
release=Path(sys.argv[3]).resolve()
expected=json.loads((src/'sha.json').read_text(encoding='ascii'))
apk='Gloomheart-0.39.5.apk'
win='Gloomheart-Windows-0.39.5.zip'
def sha(data):
 return hashlib.sha256(data).hexdigest()
def save(name,data,target=out):
 if expected[name]!=sha(data):raise ValueError(name+' digest mismatch')
 file=target/name
 file.parent.mkdir(parents=True,exist_ok=True)
 file.write_bytes(data)
 print(sha(data),len(data),name)
def stream(name,count):
 file=src/('payload/'+name)
 if file.is_file():return file.read_bytes()
 return b''.join((src/'payload'/(name+'.%03d'%i)).read_bytes() for i in range(count))
def apply(old,refs):
 return b''.join(old[r[0]:r[1]] if isinstance(r,list) else r.encode() for r in refs)
if not __debug__:raise SystemExit('Checks required')
ref=(repo/'index.html').read_bytes()
save('archiwum/0.39.4.html',ref)
first=ref.index(b'<script type="application/octet-stream" id="gh25-')
last=ref.index(b'</script>',ref.rindex(b'<script type="application/octet-stream" id="gh25-'))+9
assert ref[first:last].count(b'<script')==1999
a=ref[:first]+b'__ART_395__'+ref[last:]
changes=json.loads(zlib.decompress((src/'web.z').read_bytes()))
b=apply(a,changes[0])
c=apply(b,changes[1])
art=zlib.decompress(stream('art',33))
assert sha(art)=='76d14d1c41ebd42644e09e6ffe1ecbdd9df30046e0e651a35cb94dabb8bc2e75'
tags=[]
for entry in art.split(b'|'):
 k,data=entry.split(b':',1)
 assert re.fullmatch(rb'i?[brf][0-9]{1,3}|back-[crl]',k) and re.fullmatch(rb'[A-Za-z0-9+/=]+',data)
 tags.append(b'<script type="application/octet-stream" id="gh25-'+k+b'">'+data+b'</script>')
assert len(tags)==1999
artwork=b'\n'.join(tags)
for name,body in [('index.html',b),('demo.html',c)]:
 assert body.count(b'__ART_395__')==1
 save(name,body.replace(b'__ART_395__',artwork))
cfg=(repo/'web_config.json').read_bytes()
assert cfg.endswith(b'"}\n') and len(cfg)==39783885
save('web_config.json',cfg[:-2]+b',"art395":"'+art+b'"}\n')
for name in ['README.md','docs/zapisy-039.md','mobile/update.txt']:
 save(name,(src/'files'/name).read_bytes())
package=stream('apk',36)
save(apk,package,release)
header=stream('win',2)
start,pos,size=struct.unpack_from('>III',header)
save(win,header[12:12+pos]+package[start:start+size]+header[12+pos:],release)
with zipfile.ZipFile(release/apk) as z:
 assert z.testzip() is None
 game=z.read('assets/index.html')
save('mobile/game.dat',game)
with zipfile.ZipFile(release/win) as z:
 assert z.testzip() is None
 assert z.read('Gloomheart/content/index.html')==game.replace(b'window.YD.androidReports=true;',b'window.YD.desktopReports=true;')
assert len(game)<33554432
assert sha((src/'notes.md').read_bytes())==expected['notes.md']
assert all(sha((out/name).read_bytes())==expected[name] for name in ['mobile/game.dat','mobile/update.txt','index.html','demo.html','README.md','docs/zapisy-039.md','archiwum/0.39.4.html','web_config.json'])

