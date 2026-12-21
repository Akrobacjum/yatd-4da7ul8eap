"""Compare complete live or packaged web, Android and Windows game contents.

python qa/platform_parity.py web.html mobile/game.dat path/to/YATD-Windows.zip
Without arguments compare the three local builds including their shared UI.
"""
from pathlib import Path
from zipfile import ZipFile
from hashlib import sha256
import re,sys

ROOT=Path(__file__).resolve().parents[1]
def page(path):
    if path.suffix=='.zip':
        with ZipFile(path) as z:
            game,=[p for p in z.namelist() if p.endswith('/content/index.html')]
            return z.read(game).decode()
    return path.read_text(encoding='utf-8')

def check(web,android,windows):
    builds=list(map(page,(web,android,windows)))
    reports=(ROOT/'src/playtest.js').read_text(encoding='utf-8')
    android_flag='window.YD.androidReports=true;\n'
    desktop_flag='window.YD.desktopReports=true;\n'
    archive='\n\n;window.ydArchiveHTML = async function(version) {'
    normalized=[]
    histories=[]
    for i,html in enumerate(builds):
        assert html.count('https://dungeon-overlord-sync.contentpheasant16.chatgpt.site/sync/v1')>=2
        assert html.count(reports)==1
        assert html.count(desktop_flag)==int(i==2)
        assert html.count(android_flag)==int(i==1)
        assert ('navigator.serviceWorker.register' in html)==(i==0)
        # Compare font resources, styles, markup, every game module, assets
        # and catalogs. Omit only the wrapper-specific CSP, web installation
        # links, native flags and embedded offline archive.
        html=re.sub('<meta http-equiv="Content-Security-Policy"[^>]+>', '', html,count=1)
        if i==0:
            left,links=html.split('<link rel="manifest"',1)
            html=left+'</head>'+links.split('</head>',1)[1]
        html=html.replace(android_flag,'').replace(desktop_flag,'')
        if archive in html:
            assert i!=0
            start=html.index(archive)
            end=html.index('\n'+reports,start)
            histories.append(html[start:end])
            html=html[:start]+html[end:]
        normalized.append(html)
    assert len(histories) in (0,2) and len(set(histories))<=1
    assert len(set(normalized))==1, [sha256(h.encode()).hexdigest() for h in normalized]
    print('PASS identical game logic, UI, art, fonts & content in three builds, SHA-256',
          sha256(normalized[0].encode()).hexdigest())
    if histories: print('PASS identical offline archive in Windows and Android')

if __name__=='__main__':
    check(*(map(Path,sys.argv[1:]) if len(sys.argv)>1 else
            [ROOT/'web.html',ROOT/'android.html',ROOT/'desktop.html']))
