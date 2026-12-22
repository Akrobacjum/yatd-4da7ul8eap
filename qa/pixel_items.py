"""Tray grid, class and HUD glyphs with legacy saves in a disposable game.
CHROMIUM=/path/to/chromium python qa/pixel_items.py [/tmp/sheet.png]
"""
import os
import sys
import base64
import tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright
from local_play import local_welcome

ROOT=Path(__file__).resolve().parents[1]
HOOK='  // An example dungeon sits behind'
INSPECT=r"""
window.dungeonGlyphs=async()=>{
  await Promise.all(['bold 18px "Alegreya Sans"','600 52px "Grenze Gotisch"'].map(f=>document.fonts.load(f)));
  const fail=text=>{throw Error(text)};
  const C=document.createElement('canvas'),g=C.getContext('2d');
  const cols=10,W=152,H=95,margin=26;
  const groups=[
    ['Pułapki',TABS[0].items],['Potwory',TABS[1].items],
    ['Łupy i obiekty',[...TABS[2].items,...TABS[3].items]],
    ['Loch i ulepszenia',[...TABS[4].items,'upgrade']]
  ];
  const head=253,header=47;
  C.width=cols*W+2*margin;
  C.height=head+groups.reduce((n,[_,a])=>n+header+Math.ceil(a.length/cols)*H,0)+20;
  const fill=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  const gold='#deaf68',warm='#f6e5cb',dim='#c5bbad';
  const text=(s,x,y,px,color,align='left',size=240,family='Alegreya Sans')=>{
    g.textAlign=align;g.font='700 '+px+'px "'+family+'"';g.fillStyle=color;g.fillText(s,x,y,size);
  }
  g.imageSmoothingEnabled=false;
  fill(0,0,C.width,C.height,'#090d15');
  fill(margin,24,4,73,gold);
  text('DUNGEON OVERLORD',margin+20,43,20,gold);
  text('Ikony lochu',margin+18,90,54,warm,'left',440,'Grenze Gotisch');
  text('Sterowanie, klasy i budowa',C.width-margin-12,80,25,dim,'right',505);
  const controls=[['gear','Menu'],['undo','Cofnij'],['heart','Głód'],['crystal','Serce'],
    ['carried','Kradzież'],['lost','Utrata'],['deck','Talia'],['store','Sklep'],['rune','Rodziny'],['crown','Korony']];
  const dx=(C.width-2*margin)/controls.length;
  const controlImages=new Set();
  for(const [i,[name,label]] of controls.entries()){
    const x=Math.round(margin+(i+.5)*dx);
    const art=ydPixelCanvas(name);
    if(!art || art.width!==16 || art.height!==16 || art!==ydPixelCanvas(name))fail('HUD: '+name);
    controlImages.add(art.toDataURL());
    g.drawImage(art,x-24,111,48,48);
    text(label,x,175,16,dim,'center',98);
  }
  if(controlImages.size!==controls.length)fail('Duplicate HUD icon');
  const roles=Object.keys(HEROES);
  for(const [i,id] of roles.entries()){
    const x=Math.round(margin+(i+.5)*dx);
    if(!CLASS_ICON[id]||CLASS_ICON[id].length!==11||CLASS_ICON[id].some(s=>s.length!==11))fail('Class: '+id);
    const old=ctx;
    try{ctx=g;drawClassIcon(id,x,207,33,HEROES[id].color)}finally{ctx=old}
    text(HEROES[id].name[0],x,243,16,dim,'center',98);
  }
  let y=head;
  const tiles=new Set();
  const palette=new Set(ART.HEX.map(s=>parseInt(s.slice(1),16)));
  for(const [label,keys] of groups){
    text(label,margin+10,y+31,26,gold);
    fill(margin+242,y+25,C.width-2*margin-251,1,'#755435');
    y+=header;
    const perRow=keys.length===27?9:cols;
    for(const [i,t] of keys.entries()){
      const tile=ART.tileCanvas(t);
      if(!ART.has(t)||!tile||tile.width!==128||tile.height!==64||tile!==ART.tileCanvas(t))fail('Missing tile '+t);
      const pixels=tile.getContext('2d').getImageData(0,0,128,64).data;
      const rgba=new Uint32Array(pixels.buffer),used=new Set();
      for(let j=0;j<64;j+=2)for(let k=0;k<128;k+=2){
        const n=j*128+k, value=rgba[n],z=n*4;
        if(value!==rgba[n+1]||value!==rgba[n+128]||value!==rgba[n+129])fail('Pixel grid '+t);
        if(pixels[z+3]!==255||!palette.has((pixels[z]<<16)+(pixels[z+1]<<8)+pixels[z+2]))fail('Palette '+t);
        used.add(value);
      }
      if(used.size<6)fail('Insufficient contrast '+t);
      tiles.add(ART.tile(t));
      const row=Math.floor(i/perRow), count=Math.min(perRow,keys.length-row*perRow);
      const x=margin+((cols-count)*.5+i%perRow)*W+12,v=y+row*H;
      fill(x-1,v-1,130,66,'#544737');
      g.drawImage(tile,x,v);text(ITEMS[t].name,x+64,v+82,17,warm,'center',140);
    }
    y+=Math.ceil(keys.length/cols)*H;
  }
  if(tiles.size!==ITEM_ORDER.length)fail('Missing or duplicate tile');
  return {sheet:C.toDataURL(),items:tiles.size,controls:controlImages.size,heroes:roles.length};
}
window.dungeonGemStates=()=>{
  const read=()=>Array.from(document.querySelectorAll('#h-cry svg'),x=>x.dataset.sprite).join(',');
  const old=fl.phase,p=fl.party,flight=fl.gemFlight,legacy=[run.crystals,run.maxCrystals,run.oneHeart,run.starved];
  const check=(ok,where)=>{if(!ok)throw Error('Heart sprite '+where)};
  try{
    updateHud();const out=[read()];
    check(!ydHeartAway(),'at home');
    fl.phase='raid';fl.party={...p,carrierId:0};updateHud();out.push(read());
    check(ydHeartAway(),'empty altar after theft');
    fl.party.carrierId=-1;
    fl.gemFlight={to:-1,age:.05,duration:.5};
    check(ydHeartAway()===!reduceMotion,'returning');
    fl.gemFlight.age=.51;
    check(!ydHeartAway(),'at home after return');
    run.crystals=0;updateHud();out.push(read());
    check(ydHeartAway(),'stolen');
    const stolen=document.querySelector('#h-cry').title;
    run.crystals=1;run.starved=true;updateHud();out.push(read());
    check(!ydHeartAway()&&ydDefeated()&&document.querySelector('#h-cry').title!==stolen,'starved at home');
    run.starved=false;
    run.oneHeart=false;run.maxCrystals=3;run.crystals=2;fl.party.carrierId=0;updateHud();out.push(read());
    return out;
  }finally{
    [run.crystals,run.maxCrystals,run.oneHeart,run.starved]=legacy;fl.phase=old;fl.party=p;fl.gemFlight=flight;updateHud();
  }
};
"""

def run(dest=None):
    with tempfile.TemporaryDirectory() as work,sync_playwright() as pw:
        file=Path(work)/'icons.html'
        file.write_text((ROOT/'index.html').read_text(encoding='utf8').replace(HOOK,INSPECT+HOOK),encoding='utf8')
        b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
        p=b.new_page(locale='pl-PL',viewport=dict(width=390,height=844),is_mobile=True,has_touch=True)
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.set_default_timeout(6000)
        p.goto(file.as_uri())
        res=p.evaluate('dungeonGlyphs()')
        sheet=res.pop('sheet')
        print(res)
        assert not errors,errors
        p.locator('#yd-start').click()
        local_welcome(p)
        p.locator('#yd-news-go').click()
        if p.locator('#yd-skip-intro').count():p.locator('#yd-skip-intro').click()
        p.locator('#of-study').click()
        p.locator('#yd-setup').click()
        p.locator('#yd-begin').click()
        assert p.evaluate('dungeonGemStates()')==['crystal','carried','lost','lost','crystal,carried,lost']
        p.locator('#tab-deck').click()
        for sel in ('#btn-settings','#btn-undo','#h-heart','#tab-deck','#tray .shoptile','#tray .famtile'):
            assert p.locator(sel+' svg[shape-rendering=crispEdges]').count()==1,sel
        assert not errors,errors
        if dest:Path(dest).write_bytes(base64.b64decode(sheet.split(',')[1]))
        b.close()

if __name__=='__main__':run(*sys.argv[1:])
