"""Reconstruct the pinned Gloomheart 0.39.7 player files from the exact 0.39.6 release."""
import hashlib, io, json, re, shutil, struct, subprocess, sys, tempfile, zipfile, zlib
from pathlib import Path
sys.dont_write_bytecode=True
from transport import game_source, game_restore

HERE=Path(__file__).resolve().parent
APK='Gloomheart-0.39.7.apk'
WIN='Gloomheart-Windows-0.39.7.zip'
ARCHIVE='archiwum/0.39.6.html'
PUBLIC=('README.md','docs/zapisy-039.md','index.html','demo.html','ios/play.html',
        'ios/sw.js','mobile/update.txt','mobile/game.dat',ARCHIVE)
OLD={
 'index.html':'294105c37a6acd73672cf349e3d6483329da2111a41ea77931a39062f48fc931',
 'web_config.json':'65decc091e8fe0c146bdc55c78796925cb3e45833b599ef584c1ebe4d7337ab8',
 'mobile/game.dat':'4b2acccadeab4d9c04917ade71db42235cb27e432e60d5c7ca162d1ffa52acf3',
 'mobile/update.txt':'9e1233bb802ea9a9bc6642f9c71717228deb022d713d52c0d010fc324aa79e79'}
def need(ok,msg):
    if not ok: raise ValueError(msg)
def sha(b):
    return hashlib.sha256(b).hexdigest()
def pins(digest):
    raw=(HERE/'sha.json').read_bytes()
    need(sha(raw)==digest,'Wrong delivery/sha.json pin')
    entries=json.loads(raw,object_pairs_hook=lambda pairs:pairs)
    names=(*PUBLIC,APK,WIN,'notes.md')
    need(len(entries)==len(names) and set(dict(entries))==set(names),'Unexpected pin names')
    expected=dict(entries)
    need(all(re.fullmatch('[a-f0-9]{64}',v) for v in expected.values()),'Invalid SHA-256 pin')
    need(expected[ARCHIVE]=='6adc2a30949da4c16ed298ade3ab34a3136785c5e63fe95770ff2f60e0502093','Expected an exact 0.39.6 archive')
    return expected
def stream(name):
    file=HERE/name
    parts=sorted(HERE.glob(name+'.*'))
    if file.is_file():
        need(not parts and file.stat().st_size<=720000,'Ambiguous or oversized payload '+name)
        body=file.read_bytes()
    else:
        need(len(parts)>1,'No complete payload for '+name)
        body=bytearray()
        for i,path in enumerate(parts):
            need(path.name==name+'.%03d'%i and path.is_file(),'Missing or unexpected part '+path.name)
            size=path.stat().st_size
            need(0<size<=720000 and (i+1==len(parts) or size==720000),'Wrong part size '+path.name)
            body.extend(path.read_bytes())
    unpack=zlib.decompressobj()
    data=unpack.decompress(body)+unpack.flush()
    need(unpack.eof and not unpack.unused_data and not unpack.unconsumed_tail,'Malformed '+name)
    return data
def text_delta(base,records):
    body=bytearray()
    for ref in records:
        if isinstance(ref,str):
            body.extend(ref.encode('utf-8'))
        else:
            a,b=ref
            need(type(a) is int and type(b) is int and 0<=a<b<=len(base),'Invalid HTML byte span')
            body.extend(memoryview(base)[a:b])
    return bytes(body)
def binary_delta(base,data):
    refs=memoryview(data)
    original=memoryview(base)
    out=bytearray()
    i=0
    while i<len(refs):
        need(i+8<=len(refs),'Incomplete block header')
        offset,n=struct.unpack_from('>II',refs,i)
        i+=8
        need(n>0,'Zero-length block')
        if offset==0xffffffff:
            need(i+n<=len(refs),'Short literal')
            out.extend(refs[i:i+n])
            i+=n
        else:
            need(offset+n<=len(original),'Invalid dictionary block')
            out.extend(original[offset:offset+n])
    return out
def package(shell,game,entry):
    start,level=struct.unpack_from('>IB',shell)
    need(0<start<len(shell)-5 and 1<=level<=9,'Invalid archive shell')
    enc=zlib.compressobj(level,zlib.DEFLATED,-15)
    data=shell[5:5+start]+enc.compress(game)+enc.flush()+shell[5+start:]
    with zipfile.ZipFile(io.BytesIO(data)) as z:
        need(z.namelist().count(entry)==1 and z.testzip() is None and z.read(entry)==game,
             'Package content mismatch '+entry)
    return data
def apple(repo,html,scratch):
    for name in ('.github/apple/build.cjs','.github/apple/foreground.js','.github/apple/worker.js',
                 'ios/index.html','ios/launch.js','ios/manifest.webmanifest','apple-touch-icon.png',
                 'icon-192.png','icon-512.png','icon-maskable-512.png'):
        dest=scratch/name
        dest.parent.mkdir(parents=True,exist_ok=True)
        shutil.copyfile(repo/name,dest)
    (scratch/'index.html').write_bytes(html)
    subprocess.run(['node','.github/apple/build.cjs'],cwd=scratch,check=True)
    return {name:(scratch/name).read_bytes() for name in ('ios/play.html','ios/sw.js')}
def main(repo,out,release,digest):
    expected=pins(digest)
    def checked(name,data):
        need(name in expected and sha(data)==expected[name],'Digest mismatch '+name)
        return data
    for name,digest0 in OLD.items():
        need(sha((repo/name).read_bytes())==digest0,'Unexpected 0.39.6 base '+name)
    checked('notes.md',(HERE/'notes.md').read_bytes())
    old=(repo/'index.html').read_bytes()
    one,two=json.loads(stream('web.z'))
    html=checked('index.html',text_delta(old,one))
    demo=checked('demo.html',text_delta(html,two))
    files={ARCHIVE:checked(ARCHIVE,stream('archive.z')),'index.html':html,'demo.html':demo}
    for name in ('README.md','docs/zapisy-039.md','mobile/update.txt'):
        files[name]=checked(name,(HERE/Path(name).name).read_bytes())
    envelope=binary_delta(game_source((repo/'mobile/game.dat').read_bytes()),stream('game.z'))
    game=checked('mobile/game.dat',game_restore(envelope))
    del envelope
    files['mobile/game.dat']=game
    need(len(game)<33554432 and b"release:'0.39.7'" in game,'Invalid update payload')
    header=b'\n'.join((repo/'mobile/update.txt').read_bytes().splitlines()[:3])
    header+=f'\nversion=0.39.7\nsize={len(game)}\nsha256={sha(game)}\n'.encode()
    manifest=files['mobile/update.txt']
    need(manifest.startswith(header) and re.fullmatch(rb'signature=[a-zA-Z0-9+/]{512,}={0,2}\n',manifest[len(header):]),
         'Invalid update metadata')
    marker=b'window.YD.androidReports=true;'
    need(game.count(marker)==1,'Unknown platform marker')
    desktop=game.replace(marker,b'window.YD.desktopReports=true;')
    files[APK]=checked(APK,package(stream('apk.z'),game,'assets/index.html'))
    files[WIN]=checked(WIN,package(stream('win.z'),desktop,'Gloomheart/content/index.html'))
    out.parent.mkdir(parents=True,exist_ok=True)
    with tempfile.TemporaryDirectory(dir=out.parent) as tmp:
        files.update(apple(repo,html,Path(tmp)))
    need(set(files)==set(PUBLIC)|{APK,WIN},'Unexpected output file list')
    for name,data in files.items():
        checked(name,data)
    # No public file is touched before every pin, including the iOS build, matches.
    for name,data in files.items():
        target=(release if name in (APK,WIN) else out)/name
        target.parent.mkdir(parents=True,exist_ok=True)
        target.write_bytes(data)
        checked(name,target.read_bytes())
        print(sha(data),len(data),name,flush=True)
if __name__=='__main__':
    if len(sys.argv)!=5: raise SystemExit('Usage: python -B assemble.py BASE_DIR OUT_DIR RELEASE_DIR SHA256_OF_SHA_JSON')
    main(*(Path(x).resolve() for x in sys.argv[1:4]),sys.argv[4])
