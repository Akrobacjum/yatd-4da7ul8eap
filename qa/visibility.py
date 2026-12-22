"""Reproducible dungeon readability check. Build first, then run
CHROMIUM=/path/to/chromium python qa/visibility.py /tmp/check [old-index.html].
The optional reference must have the same gameplay and balance. Different
positions or equipment fail the comparison to prevent misleading screenshots.
The harness renders in a disposable profile with no real player save.
"""
import base64
import os
import sys
import tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright

GAME = Path(__file__).resolve().parents[1] / 'index.html'
HOOK = '  // An example dungeon sits behind'
SETUP = r"""
window.visibilityChecks=()=>{
  const assert=(cond,message)=>{if(!cond)throw Error(message)};
  const x=fl.heroes[0].x+.5,y=fl.heroes[0].y+.5;
  const room=roomOf(Math.floor(x),Math.floor(y));
  const A=ydArchitecture.byRoom[room], lamps=A?A.lamps:ydArchitecture.active;
  const save=lamps.slice(),when=fl.time;
  try{
    // Same geometry, independently flickering flames. The original renderer
    // alternated between left and right when either was marginally brighter.
    const pair=[-1,1].map(s=>({room,gx:x+s,gy:y+.43,radius:3,steady:.91,color:'#ffbe83'}));
    lamps.splice(0,lamps.length,...pair);
    for(let i=0;i<120;i++){
      pair[0].power=.87+.13*Math.cos(i*.25); pair[1].power=1.74-pair[0].power;
      const l=ydCharacterLight(x,y);
      assert(Math.abs(l.dx)<.00001&&Math.abs(l.dy-.43)<.00001,'flickering changed direction');
    }
    let prev=null;
    // Sample the interior of this tile. The right edge can be in a
    // different room with a separate set of lights.
    for(let i=0;i<100;i++){
      const l=ydCharacterLight(x+(i+.5)/100-.5,y);
      if(prev)assert(Math.hypot(l.dx-prev.dx,l.dy-prev.dy)<.07,'abrupt change near two lamps');
      prev=l;
    }
    pair[0].gy=pair[1].gy=y;
    assert(ydCharacterLight(x,y).shade<.001,'opposite lamps should soften the cast');
    const h={...fl.heroes[0],dead:false,winded:false,crystal:false,slowUntil:-1,
      rootUntil:-1,stunUntil:-1,sprintUntil:fl.time+3};
    const walk={walk:true};
    assert(ydGait(h,walk,null)==='run'&&walk.drive===1,'sprint start');
    fl.time+=.21;
    assert(ydGait(h,walk,null)==='run'&&walk.drive===4,'sprint extension');
    fl.time+=.08;
    assert(ydGait(h,{},null)==='brake','sprint braking');
    fl.time+=.26;
    assert(ydGait(h,{},null)===null,'sprint end');
    const c=document.createElement('canvas'),g=c.getContext('2d');c.width=128;c.height=98;
    for(const type of [...Object.keys(HEROES),'hound']){
      const frames=new Set();
      for(const pose of ['walk','run'])for(let i=0;i<8;i++){
        g.clearRect(0,0,128,98);
        ydActor(g,type,64,98,66,1,{pose,frameIndex:i,seed:1,team:1});
        const data=c.toDataURL();
        if(pose==='walk')frames.add(data);
        else assert(!frames.has(data),'run reuses a walk frame for '+type);
      }
    }
  }finally{lamps.splice(0,lamps.length,...save);fl.time=when;}
};
window.visibilityCamera=()=>{
  // Same scene at 32 degrees, once settled and once mid-flight. Compare
  // actual detailed arch draws, not the FX or the adaptive raster size.
  const saved=ydArch;
  let arches=0;
  ydArch=function(F,h,m,T,fine,shallow){
    if(fine)arches++;
    return saved(F,h,m,T,fine,shallow);
  };
  const observations=[];
  GFX.mode='auto60';GFX.auto=60;WC.on=false;cam.s=38;
  for(const [pitch,to,lvl] of [[32,32,0],[32,55,0],[32,55,1],[32,55,2]]){
    arches=0;setPitchNow(pitch);VIEW.to=to;GFX.lvl=lvl;draw();
    observations.push(arches);
  }
  ydArch=saved;
  if(!observations[0]||new Set(observations).size!==1)throw Error('dropped arch details '+observations);
  WC.on=true;GFX.lvl=0;WC.budX=2000;
  setPitchNow(32);VIEW.to=32;draw();
  setPitchNow(45);VIEW.to=55;draw();
  if(DRAWN.wb)throw Error('transient angle polluted the cache');
  setPitchNow(32);VIEW.to=32;draw();
  if(!DRAWN.wh||DRAWN.wb)throw Error('lost warm wall stamps');
  const wallHits=DRAWN.wh;
  const geometry=ydSceneGeometry, labels=drawRoomLabels, target=ctx;
  let frames=0,signs=0;
  let pixels;
  ydSceneGeometry=function(...args){
    if(ctx!==rc||DPR!==Math.min(WORLD_DENSITY,pixels))throw Error('wrong world grid');
    if((ctx===target)!==(pixels<=WORLD_DENSITY))throw Error('unnecessary or missing world buffer');
    frames++;
    return geometry(...args);
  };
  drawRoomLabels=function(...args){
    if(ctx!==rc||DPR!==Math.min(WORLD_DENSITY,pixels))throw Error('room signs off the world grid');
    signs++;
    return labels(...args);
  };
  for(const lvl of [0,2]){
    GFX.lvl=lvl;resize();pixels=DPR;
    const surface=ydWorldSurface;
    for(const scale of [34,48.25,59.15,59.5,72]){
      cam.s=scale;draw();
      if(cam.s!==scale||ctx!==target||DPR!==pixels)throw Error('changed camera or canvas');
      if(surface!==ydWorldSurface)throw Error('reallocated surface while zooming');
    }
  }
  ydSceneGeometry=geometry;drawRoomLabels=labels;
  if(!frames||frames*2!==signs)throw Error('missing world or room signs '+[frames,signs]);
  return {detailedArches:observations,wallHits,frames};
};
window.visibilityScene=([seed,seconds,scale])=>{
  while(modalKind)closeModal();
  userStarted=true;
  const prior=Math.random;
  Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  try{
    Object.assign(window.YD,{mode:'auto',demo:false});
    realNow=1;
    newRun(false);
    while(modalKind)closeModal();
    const path=shortestPath();
    fl.essence=500;
    for(const [type,frac] of [['goblin',.28],['spikes',.35],['arrows',.35],['spider',.41],['rune',.45],['snare',.19],['ogre',.49]]){
      run.unlocked.add(type);
      const spot=startTrapSpot(type,path,.01,frac);
      if(spot)tryPlace(type,...spot);
    }
    realNow+=1;
    startWave();
    for(let i=0;i<seconds*20;i++){realNow+=.05;step(.05)}
    updateTray(); updateHud(); resize();
    cam.s=Math.min(MAX_S,scale);
    setPitchNow(32); VIEW.to=32; cam.manualUntil=realNow+120;
    const c=path[Math.floor(path.length*.21)];
    centerOn(c[0]+.5,c[1]+.5);
    draw();
    return {image:cv.toDataURL(),items:[...fl.items.values()].map(i=>[i.type,i.x,i.y]),
      heroes:fl.heroes.map(h=>[h.type,heroPos(h).x,heroPos(h).y]),cam:[cam.s,cam.ox,cam.oy],center:c};
  }finally{Math.random=prior}
};
"""

def capture(browser, source, dimensions, scene):
    html=source.read_text(encoding='utf8')
    assert html.count(HOOK)==1
    with tempfile.TemporaryDirectory() as work:
        file=Path(work)/'index.html'
        file.write_text(html.replace(HOOK, SETUP+HOOK),encoding='utf8')
        page=browser.new_page(viewport=dict(zip(('width','height'),dimensions)),device_scale_factor=2,
                              is_mobile=True,has_touch=True)
        page.add_init_script("window.YATD_LANG_DEFAULT='pl';Date.now=()=>1789123456789;window.requestAnimationFrame=()=>0")
        errors=[]
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.goto(file.as_uri())
        page.evaluate('document.fonts.ready')
        result=page.evaluate('a=>visibilityScene(a)',scene)
        if source==GAME:
            page.evaluate("visibilityChecks()")
            print(page.evaluate("visibilityCamera()"))
        assert not errors,errors
        page.close()
        return result

def main(folder='/tmp/yatd-visibility', old=None):
    out=Path(folder)
    out.mkdir(parents=True,exist_ok=True)
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--no-sandbox'])
        for name,viewport in [('portrait',(390,844)),('landscape',(844,390))]:
            scene=[7110,5,45] if name=='portrait' else [451,4.7,47]
            a=capture(browser,GAME,viewport,scene)
            data=a.pop('image')
            print(name,a)
            (out/(name+'.png')).write_bytes(base64.b64decode(data.split(',')[1]))
            if old:
                b=capture(browser,Path(old),viewport,scene)
                before=b.pop('image')
                assert a==b, (a,b)
                (out/(name+'-before.png')).write_bytes(base64.b64decode(before.split(',')[1]))
        browser.close()

if __name__=='__main__':
    main(*sys.argv[1:])
