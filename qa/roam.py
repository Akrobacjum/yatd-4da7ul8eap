"""One office patrol, with locked species, pausing and camera culling."""
from pathlib import Path
import tempfile
import os
from playwright.sync_api import sync_playwright
ROOT = Path(__file__).resolve().parents[1]
HOOK = '  // An example dungeon sits behind'
CHECK = r"""
window.testRoam=()=>{
  const assert=(ok,why)=>{if(!ok)throw new Error(why)};
  const original=ydActor,calm=UI.calmTitle;
  const full=new Set(ydExhibitionRooms('den').flatMap(h=>h.items));
  const captured=new Map(),types=new Set(),poses=new Set();
  const world=el('div','of-world');
  const layout={study:[600,300]},paths=[];
  let from='study';
  for(const [wing,s,d] of [['den',1,-1],['gallery',-1,-1],['vault',-1,1],['archive',1,1]]){
    from='study';
    for(const [index] of ydExhibitionRooms(wing).entries()){
      const id=index?wing+'-'+index:wing;
      const [x,y]=layout[from];
      layout[id]=[x+s*29.2*16,y+d*14.6*16];
      paths.push({id,from,s,d,length:6,at:u=>[x+320+s*(5+u)*29.2,y+291+d*(5+u)*14.6,s]});
      from=id;
    }
  }
  const plan={layout,paths};
  let calls=0;
  ydActor=(g,id,x,y,h,s,o)=>{
    types.add(id);poses.add(o.pose);
    if(++calls<=30)original(g,id,x,y,h,s,o);
    const m=new DOMMatrix(g.canvas.style.transform);
    captured.set(g.canvas,{x:m.e+x,y:m.f+y});
  };
  const all={k:1,x:5000,y:5000},never={k:1,x:100000,y:100000};
  let run=ydOfficeRoam(world,plan,new Set(['goblin','arrows']));
  run(.1,never,100,100);
  assert(!calls,'off-screen drawing');
  run(.2,all,10000,10000);
  assert(types.size===1&&types.has('goblin'),'locked species');
  const count=world.children.length;
  assert(count>1,'no workers');
  UI.calmTitle=true;
  run=ydOfficeRoam(world,plan,full);
  run(0,all,10000,10000);
  const initial=calls;
  run(12,all,10000,10000);
  assert(initial===calls,'animated in calm mode');
  UI.calmTitle=false;
  run=ydOfficeRoam(world,plan,full);
  assert(count===world.children.length,'leaked canvases');
  const visits=new Set(),traveller=world.firstElementChild;
  let previous=null;
  for(let i=0;i<4200;i++){
    captured.clear();run(i*.1,all,10000,10000);
    const p=captured.get(traveller);
    if(p){
      if(previous)assert(Math.hypot(p.x-previous.x,p.y-previous.y)<25,'teleport');
      for(const [id,[x,y]] of Object.entries(layout)){
        if(Math.abs(p.x-x-320)<28&&Math.abs(p.y-y-291)<42)visits.add(id);
      }
    }
    previous=p;
  }
  assert(visits.size===Object.keys(layout).length,'missing rooms');
  for(const pose of ['sleep','eat','talk','sit','cheer','repair','walk','run'])assert(poses.has(pose),'missing '+pose);
  run(422,never,100,100);
  assert([...world.children].every(n=>n.style.display==='none'),'stale sprites');
  run=ydOfficeRoam(world,plan,new Set());
  assert(!world.childElementCount,'no permits');
  ydActor=original;UI.calmTitle=calm;
  return {visits:visits.size,workers:count,types:types.size,poses:[...poses]};
};
"""
with tempfile.TemporaryDirectory() as td, sync_playwright() as pw:
    path=Path(td)/'test.html'
    game=(ROOT/'index.html').read_text(encoding='utf-8')
    assert HOOK in game
    path.write_text(game.replace(HOOK,CHECK+HOOK),encoding='utf-8')
    browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--no-sandbox'])
    page=browser.new_page(locale='pl-PL')
    page.goto(path.as_uri())
    print(page.evaluate('testRoam()'))
    browser.close()
