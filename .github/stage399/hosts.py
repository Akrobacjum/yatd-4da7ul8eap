"""Patch a LOCAL staging tree. Do not edit the live repository or its update.txt."""
from pathlib import Path
import sys
root=Path(sys.argv[1]).resolve()
oldurl='https://akrobacjum.github.io/yatd-4da7ul8eap/mobile/'
newurl=oldurl+'v2/'
limits=[(oldurl,newurl),('32 * 1024 * 1024','80 * 1024 * 1024'),('20 * 1024 * 1024','40 * 1024 * 1024')]
edits={
 'android/src/pl/akrobacjum/yatd/preview/MobileUpdate.java':limits,
 'desktop/Update.cs':limits,
 'desktop/YATD.cs':[('AssemblyVersion("0.39.8.0")','AssemblyVersion("0.39.9.0")'),('AssemblyInformationalVersion("0.39.8-preview")','AssemblyInformationalVersion("0.39.9-preview")')],
 'android/AndroidManifest.xml':[('android:versionCode="13908" android:versionName="0.39.8-preview"','android:versionCode="13909" android:versionName="0.39.9-preview"')],
 'desktop/app.manifest':[('version="0.39.8.0"','version="0.39.9.0"')],
 '.github/delta/make.cjs':[('native?32*MB:128*MB','native?80*MB:128*MB'),('native?20*MB:16*MB','native?40*MB:16*MB')],
 '.github/delta/check.cjs':[
    ("const h=read(dir,'mobile/update.txt');","const channel=dir===prev&& !fs.existsSync(path.join(dir,'mobile/v2/update.txt'))?'mobile/':'mobile/v2/';\n  const h=read(dir,channel+'update.txt');"),
    ("read(dir,'mobile/game.dat')","read(dir,channel+'game.dat')"),
    ('bytes.length<=33554432','bytes.length<=(channel===\'mobile/\'?33554432:83886080)'),
    ("const name=kind+'/delta/'","const name=(kind==='mobile'?'mobile/v2':kind)+'/delta/'"),
    ("kind==='ios'?16:20","kind==='ios'?16:40"),
    ('remaining:33554432-b.bytes.length','remaining:83886080-b.bytes.length')]
}
out={}
for f,changes in edits.items():
 p=root/f
 s=p.read_bytes()
 for a,b in changes:
  if s.count(a.encode())!=1:raise RuntimeError('Unexpected host revision '+f+' '+a)
  s=s.replace(a.encode(),b.encode())
 out[p]=s
for p,s in out.items():p.write_bytes(s);print('staged',p.relative_to(root))
