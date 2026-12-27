"""Build the portable Windows release, using a previously verified unsigned launcher.
Run with: python3 windows394.py old.zip mobile/game.dat Gloomheart-Windows-0.39.4.zip
This local builder does not publish. It works with the two equivalent released launchers.
"""
from pathlib import Path
import hashlib,zipfile,sys,json
def sha(data):
    return hashlib.sha256(data).hexdigest()
def members(items):
    return sha(json.dumps(items,separators=(',',':')).encode())
def stamp(exe,n):
    assert sha(exe)=={1:'6f50501215ea65cfca5b3cec6e775d05a62626c07d3f42d9adabd68d2257ad01',
                      3:'6232d9389eee9e8adfe38b6f4dd07a6cedb80bbc82718fec817ce697f52d284a'}[n]
    data=bytearray(exe)
    for i in [24790,253742,253750]:
        assert data[i]==n
        data[i]=4
    for enc in ['ascii','utf-16le']:
        old=('0.39.'+str(n)).encode(enc)
        assert data.count(old)=={'ascii':2,'utf-16le':5}[enc]
        data=data.replace(old,'0.39.4'.encode(enc))
    assert sum(a!=b for (a,b) in zip(data,exe))==10
    assert sha(data)=='d5c751f4f1417541073b86393ab3676ec08d7bf39ffe306a31bd75b791a70867'
    return bytes(data)
def run(previous,game,destination):
    if not __debug__: raise RuntimeError('Assertions required')
    source={'5810dc099ae7ebdf337d6a438216044b4cbf82030c629b0b8388feb2c51d37a0':1,
            'b6267ceaf759b1d019e7132bf3819713f6f95bd66902e624ba45817f61ee55d9':3}[sha(previous.read_bytes())]
    original=('0.39.'+str(source)).encode()
    raw=game.read_bytes()
    assert raw.count(b'window.YD.androidReports=true;')==1 and b'window.YD.desktopReports=true;' not in raw
    assert b"release:'0.39.4'" in raw
    page=raw.replace(b'window.YD.androidReports=true;',b'window.YD.desktopReports=true;')
    before=[]; after=[]
    with zipfile.ZipFile(previous) as base, zipfile.ZipFile(destination,'x') as out:
        assert len(base.infolist())==12 and not base.testzip()
        for name in base.namelist():
            data=base.read(name)
            oldhash=sha(data)
            if name=='Gloomheart/content/index.html':
                oldhash='b9196c79f7c5625bb698536438b9505c90d529a60cee3adbf7a127b5e53eb09c'
                data=page
            elif name=='Gloomheart/content/checking.html':
                assert data.count(original)==1
                oldhash=sha(data.replace(original,b'0.39.3'))
                data=data.replace(original,b'0.39.4')
            elif name=='Gloomheart/Gloomheart.exe':
                oldhash='6232d9389eee9e8adfe38b6f4dd07a6cedb80bbc82718fec817ce697f52d284a'
                data=stamp(data,source)
            before.append((name,oldhash))
            info=zipfile.ZipInfo(name,date_time=(2026,1,1,0,0,0))
            info.external_attr=0o644<<16
            out.writestr(info,data,compress_type=zipfile.ZIP_DEFLATED,compresslevel=9)
            after.append((name,sha(data)))
    assert members(before)=='2752b754bb1f822b16989fc570ad8d374dfe9b7939c3a3d91c40dc2e286f791e'
    with zipfile.ZipFile(destination) as out:
        assert out.testzip() is None
        assert [(name,sha(out.read(name))) for name in out.namelist()]==after
    print(json.dumps({'android':sha(raw),'desktop':sha(page),'listing':members(after),'zip':sha(destination.read_bytes())},indent=2))
if __name__=='__main__': run(*map(Path,sys.argv[1:]))
