"""Render all four stages of each monster after python build.py."""
import base64
import os
import tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
HOOK = '  // An example dungeon sits behind'
CHECK = r"""
window.monsterSheet = async () => {
  await document.fonts.load('bold 22px "Alegreya Sans"');
  await document.fonts.load('600 54px "Grenze Gotisch"');
  const variants=[[1,''],[2,''],[3,'A'],[3,'B']],types=Object.keys(MONSTERS);
  if(types.length!==27)throw Error('Refresh the species count');
  const cv=document.createElement('canvas'),g=cv.getContext('2d');
  cv.width=1700;cv.height=2156;
  g.fillStyle='#080b12';g.fillRect(0,0,cv.width,cv.height);
  g.fillStyle='#e7d6b7';g.font='600 54px "Grenze Gotisch"';
  g.fillText('Bestiariusz',42,61);
  g.fillStyle='#ac977e';g.font='bold 22px "Alegreya Sans"';
  g.fillText('ROZWÓJ POTWORÓW',311,56);
  g.textAlign='right';g.fillText('27 GATUNKÓW     /     108 SYLWETEK',1655,56);
  for(const left of [24,864]){
    g.textAlign='center';g.fillStyle='#cba474';
    ['I','II','III   A','III   B'].forEach((label,i)=>g.fillText(label,left+251+i*158,105));
    g.fillStyle='#4b3b33';g.fillRect(left,117,811,2);
  }
  const s=document.createElement('canvas'),p=s.getContext('2d',{willReadFrequently:true});
  s.width=150;s.height=108;
  let checks=0;
  for(const [idx,t] of types.entries()){
    if(!TRAITS[t]||!TRAITS_B[t])throw Error('Missing branch '+t);
    const left=idx<14?24:864,top=120+144*(idx%14);
    g.fillStyle=idx%14%2?'#0c101a':'#101520';g.fillRect(left,top,811,142);
    g.fillStyle='#d2c3ae';g.textAlign='left';g.font='bold 22px "Alegreya Sans"';
    g.fillText(ITEMS[t].name,left+14,top+77,165);
    for(const pose of ['idle','walk','run','panic','attack','cast','hurt','sleep','sit','eat','work','cheer']){
      const seen=new Set();
      for(const [i,[level,branch]] of variants.entries()){
        const options={level,branch,seed:3,pose,frameIndex:2,light:.87};
        p.clearRect(0,0,s.width,s.height);ydActor(p,t,75,104,66,1,options);
        const data=p.getImageData(0,0,s.width,s.height).data;
        if(!data.some(x=>x))throw Error('Blank '+[t,pose,level,branch]);
        seen.add(s.toDataURL());checks++;
        if(pose==='idle'){
          const u=left+251+i*158,z=top+133;
          g.fillStyle='#05070e';g.beginPath();g.ellipse(u,z-2,46,6,0,0,Math.PI*2);g.fill();
          ydActor(g,t,u,z,87,1,options);
        }
      }
      if(seen.size!==4)throw Error('Shared sprite '+[t,pose,seen.size]);
    }
  }
  return [checks,cv.toDataURL()];
};
"""
with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
    path=Path(work)/'levels.html'
    path.write_text((ROOT/'index.html').read_text(encoding='utf8').replace(HOOK,CHECK+HOOK),encoding='utf8')
    browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'), args=['--no-sandbox'])
    page=browser.new_page(locale='pl-PL')
    errors=[]
    page.on('pageerror',lambda err:errors.append(str(err)))
    page.goto(path.as_uri())
    checks,uri=page.evaluate('monsterSheet()')
    assert not errors,errors
    result = Path(tempfile.gettempdir())/'monster-levels.png'
    result.write_bytes(base64.b64decode(uri.split(',')[1]))
    print(checks,'monster renders checked, saved',result)
    browser.close()
