"""Equipment, limbs, cues and pose rendering in a disposable copy of the game.
Run python build.py then CHROMIUM=/path/to/chromium python qa/actors.py.
"""
import os
import tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
HOOK = '  // An example dungeon sits behind'
CHECK = r"""
window.testActors = () => {
  const c=document.createElement('canvas'), g=c.getContext('2d',{willReadFrequently:true});
  c.width=156;c.height=100;
  const kit=['weapon','armor','boots','amulet','charm','potion','bomb','crowbar','lantern'];
  const actions=['idle','walk','attack','steal','carry','cast','help','drink','rest','sleep','dodge','panic','hurt','block','work','repair','equip','archery','rally','eat','tonic','talk','caged'];
  let trials=0;
  for(const type of Object.keys(HEROES)) {
    const versions=new Map();
    for(const item of [...kit,'all','none'])for(const pose of actions) {
      const inv=item==='all'?kit.map(type=>({type,r:3})):item==='none'?[]:[{type:item,r:3}];
      g.clearRect(0,0,c.width,c.height);
      ydActor(g,type,78,94,66,1,{pose,seed:1,t:.5,progress:.45,inv});
      const data=g.getImageData(0,0,c.width,c.height).data;
      // A crowbar once left its translation active and both legs detached.
      let shins=0,feet=0;
      for(let y=84;y<94;y++)for(let x=56;x<99;x++){
        if(data[(y*c.width+x)*4+3]<255)continue;
        if(y<88)shins++;
        if(y>=90)feet++;
      }
      if(!shins||!feet)throw Error('missing leg: '+[type,item,pose]);
      if(pose==='idle')versions.set(item,data);
      trials++;
    }
    const empty=versions.get('none');
    for(const item of kit){
      if(!versions.get(item).some((n,i)=>n!==empty[i]))throw Error('missing attachment: '+[type,item]);
    }
  }
  // Sample an anticipation frame and a contact frame, each compared with the
  // corresponding idle image. Every species has an action in the live raid.
  const gestures={
    bellkeeper:['cast'],tracker:['work','run'],
    goblin:['repair'],archer:['archery'],spider:['cast'],ogre:['block'],shaman:['cast'],
    ghost:['cast','aura'],shade:['cast','aura'],bats:['cast'],skeleton:['rejoin'],
    zombie:['attack'],lich:['cast'],imp:['cast','aura','blink'],hound:['attack'],
    siren:['cast','aura'],demon:['attack'],sapper:['repair'],warlord:['rally'],rats:['attack'],
    jailer:['attack'],mourner:['cast'],jelly:['attack'],slaggolem:['attack','cast'],hoarder:['attack'],bridgetroll:['block'],mara:['cast']
  };
  for(const type of Object.keys(MONSTERS)){
    const poses=new Set(['idle','walk','sleep','eat','attack','hurt',...gestures[type]]);
    const idle=[];
    for(const pose of poses){
      let first,differs=false;
      for(const i of [0,1]){
        g.clearRect(0,0,c.width,c.height);
        ydActor(g,type,78,94,66,-1,{pose,seed:2,frameIndex:i?2:0,progress:i?.5:0});
        const pixels=g.getImageData(0,0,c.width,c.height).data;
        if(!pixels.some(Boolean))throw Error('missing monster: '+[type,pose]);
        if(pose==='idle')idle.push(pixels);
        else differs ||= pixels.some((n,k)=>n!==idle[i][k]);
        if(first&&!pixels.some((n,k)=>n!==first[k]))throw Error('static pose: '+[type,pose]);
        first=pixels;
        trials++;
      }
      if(!differs&&pose!=='idle')throw Error('idle fallback: '+[type,pose]);
    }
  }
  // The same equipped sprite must project onto the opposite side of the
  // ground plane when the dominant lamp changes sides.
  for(const sign of [-1,1]){
    const options={seed:0,t:.32,pose:'idle',light:{strength:.9,color:'#ffd389',dx:sign,dy:-sign}};
    const sample=ground=>{
      g.clearRect(0,0,c.width,c.height);
      ydActor(g,'warrior',78,74,60,1,{...options,ground});
      return g.getImageData(0,0,c.width,c.height).data;
    };
    const bare=sample(),shadow=sample({y:74,pitch:.6,range:80});
    let area=0,offset=0;
    for(let i=3;i<bare.length;i+=4){
      const delta=shadow[i]-bare[i];
      if(delta>0){
        area+=delta;
        offset+=delta*((i-3)/4%c.width-78);
      }
    }
    if(area<500||offset*sign>=0)throw Error('wrong shadow direction: '+sign);
    trials+=2;
  }
  return trials;
};
"""
with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
    path=Path(work)/'actors.html'
    path.write_text((ROOT/'index.html').read_text(encoding='utf8').replace(HOOK,CHECK+HOOK),encoding='utf8')
    browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'), args=['--no-sandbox'])
    page=browser.new_page(locale='pl-PL')
    errors=[]
    page.on('pageerror',lambda err:errors.append(str(err)))
    page.goto(path.as_uri())
    print(page.evaluate('testActors()'),'actor renders')
    assert not errors,errors
    browser.close()
