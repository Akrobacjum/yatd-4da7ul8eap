"""Render timed cues through the real sprite cache, checking prop swaps,
armour poses, and the connection between hero states and their actions.
Run after python build.py. An optional output path receives a contact sheet.
"""
import base64
import os
from pathlib import Path
import sys
import tempfile
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
HOOK = '  // An example dungeon sits behind'
CHECK = r"""
window.checkActions = async () => {
  await document.fonts.load('bold 22px "Alegreya Sans"');
  await document.fonts.load('600 54px "Grenze Gotisch"');
  const cv=document.createElement('canvas'),g=cv.getContext('2d');
  const rows=[
    ['Klucz w locie','sapper','throw','wrench'],
    ['Ostatni tonik','mage','throw','tonic'],
    ['Opatrunek','priest','bandage'],
    ['Rozbrojenie','thief','disarm'],
    ['Podpalenie lontu','alchemist','fuse'],
    ['Znak na posadzce','ranger','chalk'],
    ['Przeszukiwanie','warrior','loot'],
    ['Przerwa','goblin','sit'],
    ['Wiwat','ogre','cheer'],
    ['Galop','hound','run',null,3]
  ];
  cv.width=1460;cv.height=132+136*rows.length;
  g.fillStyle='#080b12';g.fillRect(0,0,cv.width,cv.height);
  g.fillStyle='#e7d6b7';g.font='600 54px "Grenze Gotisch"';
  g.fillText('Życie lochu',42,61);
  g.fillStyle='#ac977e';g.font='bold 22px "Alegreya Sans"';
  g.fillText('POSTACIE W RUCHU',328,56);
  g.textAlign='right';g.fillText('YOU ARE THE DUNGEON     /     1.32',1410,56);
  const frames=[0,2,4,5,6,8,11];
  g.textAlign='center';g.fillStyle='#cba474';
  for(let i=0;i<frames.length;i++)g.fillText('0'+(i+1),325+i*168,105);
  g.fillStyle='#4b3b33';g.fillRect(26,117,1408,2);
  for(const [idx,[label,type,pose,cueItem,level]] of rows.entries()){
    const top=120+136*idx;
    g.fillStyle=idx%2?'#0c101a':'#101520';g.fillRect(26,top,1408,134);
    g.fillStyle='#d2c3ae';g.textAlign='left';g.font='bold 22px "Alegreya Sans"';
    g.fillText(label,42,top+77,190);
    for(const [i,beat] of frames.entries()){
      const x=325+i*168,y=top+122;
      const options={pose,cueItem,level,seed:1,light:.9,frameIndex:i,progress:beat/11};
      g.fillStyle='#05070e';g.beginPath();g.ellipse(x,y-2,46,6,0,0,Math.PI*2);g.fill();
      ydActor(g,type,x,y,93,1,options);
    }
  }
  const s=document.createElement('canvas'),p=s.getContext('2d',{willReadFrequently:true});
  s.width=156;s.height=110;
  let renders=0;
  function sample(type,pose,beat,cueItem,level=1){
    const options={pose,cueItem,seed:1,level,light:.9,frameIndex:2,progress:beat/11};
    p.clearRect(0,0,s.width,s.height);ydActor(p,type,78,100,66,1,options);
    const data=p.getImageData(0,0,s.width,s.height).data;
    if(!data.some(Boolean))throw Error('empty sprite '+[type,pose,beat]);
    renders++;
    return s.toDataURL();
  }
  for(const type of [...Object.keys(HEROES),'goblin','sapper']){
    for(const beat of [3,6]){
      const props=['coin','wrench','tonic','ration'].map(id=>sample(type,'throw',beat,id));
      if(new Set(props).size!==(beat<5?4:1))throw Error('parcel cache or release '+type);
    }
    for(const pose of ['throw','bandage','disarm','fuse','loot','chalk','search']){
      const states=new Set(frames.map(i=>sample(type,pose,i)));
      if(states.size<3)throw Error('stale animation '+[type,pose,states.size]);
    }
  }
  for(const type of Object.keys(MONSTERS))for(const level of [1,3]){
    for(const pose of ['sit','cheer']){
      if(sample(type,pose,5,null,level)===sample(type,'idle',5,null,level))
        throw Error('idle fallback '+[type,pose,level]);
    }
  }
  const hero={id:1,type:'warrior',hp:30,max:30,lvl:1,state:'walk',cueAt:fl.time-.5,cueUntil:fl.time+.5};
  const p0={x:fl.heart.x+.5,y:fl.heart.y+.5};
  const art=()=>ydHeroArt(hero,p0,{});
  hero.actionCue='throw';hero.cueItem='coin';
  if(art().pose!=='throw'||art().cueItem!=='coin')throw Error('throw hook');
  hero.actionCue='bandage';
  if(art().pose!=='bandage')throw Error('bandage hook');
  hero.actionCue='repair';hero.state='disarm';hero.dur=3;hero.timer=2;
  for(const [intent,pose] of [['bomb','fuse'],['disarm','disarm'],['bless','cast']]){
    hero.intent=intent;
    if(art().pose!==pose||Math.abs(art().progress-1/3)>.001)throw Error('timer '+intent);
  }
  hero.actionCue=null;hero.state='loot';
  if(art().pose!=='loot')throw Error('loot hook');
  const monster={...hero,type:'goblin',x:fl.heart.x,y:fl.heart.y,actionCue:'throw',cueItem:'wrench'};
  ydMonsterGroup(()=>{
    const a=ydMonsterGroup.current;
    if(a.pose!=='throw'||a.cueItem!=='wrench')throw Error('monster throw hook');
  },monster,p0.x,p0.y,24);
  const previous=fl.ydEncounters, before=hero.face;
  try {
    const target={nx:null,x:fl.heart.x-2,y:fl.heart.y};
    const s=fl.ydEncounters={};
    hero.state='walk';hero.actionCue='work';
    s.mark={author:hero.id,t:fl.time};
    if(art().pose!=='chalk')throw Error('chalk hook');
    hero.state='wait';hero.actionCue=null;hero.look={kind:'obj',...target,at:0,dwell:2};
    if(art().pose!=='search'||art().actionFace!==-1)throw Error('furniture hook');
    hero.actionCue='throw';hero.state='walk';
    s.flight={from:hero,to:target,kind:'tonic'};
    if(art().actionFace!==-1)throw Error('tonic facing');
    target.x+=4;
    s.share={from:monster,to:target,kind:'ration'};
    if(ydActionFace(monster,'throw',p0.x,p0.y)!==1)throw Error('share facing');
    s.patch={from:hero,to:target};hero.actionCue='bandage';
    if(art().actionFace!==1||hero.face!==before)throw Error('bandage facing');
    s.patch.to=hero;
    if(art().actionFace)throw Error('self-bandage');
  } finally {fl.ydEncounters=previous;}
  return [renders,cv.toDataURL()];
};
"""
with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
    path=Path(work)/'motion.html'
    path.write_text((ROOT/'index.html').read_text(encoding='utf8').replace(HOOK,CHECK+HOOK),encoding='utf8')
    browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'), args=['--no-sandbox'])
    page=browser.new_page(locale='pl-PL')
    errors=[]
    page.on('pageerror',lambda err:errors.append(str(err)))
    page.goto(path.as_uri())
    checks,uri=page.evaluate('checkActions()')
    assert not errors,errors
    if len(sys.argv)>1:
        Path(sys.argv[1]).write_bytes(base64.b64decode(uri.split(',')[1]))
    print(checks,'timed sprite checks, 13 action and direction checks')
    browser.close()
