"""Verify all portraits and frame pairings. Set YATD_REVIEW to export level sheets."""
import base64
import os
import tempfile
from pathlib import Path

from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parents[1]
HOOK = '  // An example dungeon sits behind'
CHECK = r"""
window.profileArtCheck=()=>{
  const check=(ok,msg)=>{if(!ok)throw new Error(msg)};
  const seen=new Set(),faces=ydAvatarLevels.map((_,i)=>ydAvatarName(i)),frames=ydFrameLevels.map((_,i)=>ydFrameName(i));
  check(faces.length===20&&ydProfileFaces.length===20,'avatar count');
  check(frames.length===11&&ydPrizeFrames.length===8,'frame count');
  for(const set of [faces,frames])check(set.every(Boolean)&&new Set(set).size===set.length,'missing or duplicate name');
  const pixels=c=>c.getContext('2d').getImageData(8,8,20,20).data;
  for(const [i,art] of ydProfileFaces.entries()){
    const palette=art.palette.split(' '),rows=art.rows.trim().split('\n');
    check(palette.length===16&&palette.every(c=>/^[0-9a-f]{6}$/.test(c)),faces[i]+' palette');
    check(rows.length===28&&rows.every(row=>/^[.0-9a-f]{14}(?:\|[.0-9a-f]{14})?$/.test(row)),faces[i]+' pixels');
    const core=pixels(ydAvatarArt(i,-1));
    for(let n=-1;n<frames.length;n++){
      const art=ydAvatarArt(i,n),key=faces[i]+' / '+(frames[n]||'plain');
      check(art.width===36&&art.height===36&&art.style.imageRendering==='pixelated',key+' canvas');
      check(pixels(art).every((p,j)=>p===core[j]),key+' obscured face');
      const url=art.toDataURL();
      check(!seen.has(url),key+' duplicate art');
      seen.add(url);
    }
  }
  for(const [i,frame] of ydPrizeFrames.entries()){
    check(frame.colors.split(' ').length===8,frame.en+' palette');
    check(frame.corner.length===8&&frame.corner.every(row=>/^[.0-7]{8}$/.test(row)),frame.en+' corners');
    check(frame.rail.every(row=>/^[.0-7]{10}$/.test(row)),frame.en+' edges');
    check(ydFrameLevels[i+3]===ydAvatarLevels[i+12],frame.en+' level mismatch');
  }
  return {faces:faces.length,frames:frames.length,unique:seen.size};
};
window.profileArtSheet=()=>{
  const c=document.createElement('canvas'),g=c.getContext('2d');
  c.width=1250;c.height=780;g.imageSmoothingEnabled=false;
  const box=(x,y,w,h,t)=>{g.fillStyle=t;g.fillRect(x,y,w,h)};
  function caption(s,x,y,t,px=22,face='Alegreya Sans'){
    g.fillStyle=t;g.textAlign='center';g.font='700 '+px+'px "'+face+'"';g.fillText(s,x,y)
  }
  box(0,0,c.width,c.height,'#080810');
  caption('DUNGEON OVERLORD',625,40,'#d7aa75',23);
  caption(L('Nagrody za poziomy','Level rewards'),625,99,'#fce5cc',56,'Grenze Gotisch');
  for(let i=0;i<10;i++){
    const x=145+i%5*240,y=125+318*Math.floor(i/5);
    box(x-115,y,230,308,'#171421');
    box(x-115,y,230,2,'#674744');
    caption(ydLevelLabel(ydAvatarLevels[i+10]),x,y+30,'#f8cb7d',22);
    g.drawImage(ydAvatarArt(i+10,i+1),x-90,y+45,180,180);
    caption(ydAvatarName(i+10),x,y+259,'#fce5cc',27);
    caption(L('Ramka ','Frame ')+ydFrameName(i+1),x,y+288,'#c7b9d1',20);
  }
  return c.toDataURL();
};
"""


def test():
    source = (ROOT / 'index.html').read_text(encoding='utf8')
    assert source.count(HOOK) == 1
    review = os.environ.get('YATD_REVIEW')
    with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
        page = Path(work) / 'profile-art.html'
        page.write_text(source.replace(HOOK, CHECK + HOOK), encoding='utf8')
        browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
        for locale in ('pl-PL', 'en-US'):
            tab = browser.new_page(locale=locale, offline=True)
            errors = []
            tab.on('pageerror', lambda e: errors.append(e.stack))
            tab.goto(page.as_uri())
            print(locale, tab.evaluate('profileArtCheck()'))
            if review:
                tab.evaluate('document.fonts.ready')
                url = tab.evaluate('profileArtSheet()')
                out = Path(review)
                out.mkdir(exist_ok=True, parents=True)
                (out / f'profile-{locale}.png').write_bytes(base64.b64decode(url.split(',')[1]))
            assert not errors, errors[:2]
            tab.close()
        browser.close()


if __name__ == '__main__':
    test()
