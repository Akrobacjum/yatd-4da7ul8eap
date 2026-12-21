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
  const plan=ydOfficePlan(2),{layout,scales}=plan;
  assert(Object.keys(layout).length===25,'missing staff rooms');
  assert(new Set(Object.values(scales)).size>1,'unscaled office');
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
  const visits=new Set(),crossings=new Set(),traveller=world.firstElementChild;
  const stops=Object.entries(layout).map(([id,[x,y]])=>{
    const [wing,index]=id.split('-'),hall=ydOfficeHalls(wing)[Number(index)||0];
    const v=hall?.theme==='beast'?330:hall?.items.length===4?263:hall?.items.length===5?257:290;
    return [id,x+320-27,y+291+(v-291)*scales[id]];
  });
  const spans=plan.paths.map(r=>r.at(r.length/2));
  let previous=null;
  for(let i=0;i<plan.paths.length*2*120;i++){
    captured.clear();run(i*.1,all,10000,10000);
    const p=captured.get(traveller);
    if(p){
      if(previous)assert(Math.hypot(p.x-previous.x,p.y-previous.y)<25,'teleport');
      for(const [id,x,y] of stops)if(Math.hypot(p.x-x,p.y-y)<1)visits.add(id);
      for(const [i,[x,y]] of spans.entries())if(Math.hypot(p.x-x,p.y-y)<13)crossings.add(i);
    }
    previous=p;
  }
  assert(visits.size===Object.keys(layout).length,'missing rooms');
  assert(crossings.size===plan.paths.length,'missed bridge or shortcut');
  for(const pose of ['sleep','eat','talk','sit','cheer','repair','walk','run'])assert(poses.has(pose),'missing '+pose);
  run(plan.paths.length*24+1,never,100,100);
  assert([...world.children].every(n=>n.style.display==='none'),'stale sprites');
  // Track delivery records in the test build only, before camera culling.
  const stations=['kitchen','tavern','games','sports','lounge'];
  const expected=['stew','ale','die','ball','book'];
  const work=['steel','green','lairs','hoard'];
  const patrol=ydOfficeRoam(world,plan,full,work);
  for(let leg=0;leg<plan.paths.length*2;leg++){
    patrol(leg*12+1,all,10000,10000);
    const seats=new Set([...world.children].map(c=>c.style.transform));
    assert(seats.size===count,'shared patrol seat at leg '+leg);
  }
  const exercise=(shape,staff,permits,duration)=>{
    const tracking=new Map(),moving=new Set(),received=new Set(),owners=new Set(),through=new Set();
    let maxHop=0;
    window.inspectDuty=(who,p,task,t)=>{
      owners.add(who.id);
      if(task.item&&task.travel)moving.add(task.item);
      if(task.item&&p.bridge)through.add(task.item);
      if(task.shared===1&&who.seat>0&&task.item){
        assert(!p.room.site,'delivery to closed room');
        received.add(task.item);
      }
      const prev=tracking.get(who.seed);
      if(prev)maxHop=Math.max(maxHop,Math.hypot(p.x-prev.x,p.y-prev.y));
      tracking.set(who.seed,p);
    };
    const go=ydOfficeRoam(world,ydOfficePlan(shape),staff,permits);
    for(let i=0;i<duration*10;i++)go(i*.1,all,10000,10000);
    assert(maxHop<25,'delivery teleport '+maxHop);
    for(const species of owners)assert(staff.has(species),'missing specialist permit');
    for(let i=0;i<stations.length;i++){
      const allowed=permits.includes(stations[i]);
      assert(moving.has(expected[i])===allowed,'wrong item '+stations[i]);
      assert(through.has(expected[i])===allowed,'bridge missing '+stations[i]);
      assert(received.has(expected[i])===allowed,'handoff missing '+stations[i]);
    }
    assert(world.childElementCount===count,'extra workers');
    window.inspectDuty=null;
  };
  for(const s of [0,2])exercise(s,full,[...work,...stations],148);
  for(const name of stations)exercise(2,new Set(['goblin']),[...work,name],92);
  exercise(2,full,work,15);
  // Return at the same clock time in the middle of sharing a bowl.
  const single=new Set(['goblin']);
  const snap=(shape,hidden)=>{
    const go=ydOfficeRoam(world,ydOfficePlan(shape),single,[...work,...stations]);
    if(hidden)go(8.35,never,100,100);
    let at='';
    window.inspectDuty=(who,p,task)=>{
      if(task.item==='stew')at=[p.room?.theme,who.seat,task.shared,task.pose].join(':');
    };
    go(17.2,all,10000,10000);window.inspectDuty=null;
    return at;
  };
  assert(snap(0,true)==='green:1:1:eat'&&snap(2,false)===snap(0,true),'stew handoff in barracks on return');
  run=ydOfficeRoam(world,plan,new Set());
  assert(!world.childElementCount,'no permits');
  ydActor=original;UI.calmTitle=calm;
  return {visits:visits.size,crossings:crossings.size,workers:count,types:types.size,poses:[...poses]};
};
"""
with tempfile.TemporaryDirectory() as td, sync_playwright() as pw:
    path=Path(td)/'test.html'
    game=(ROOT/'index.html').read_text(encoding='utf-8')
    assert HOOK in game
    marker='const p=member.legs[idx](elapsed-pauseFor);'
    assert game.count(marker)==1
    game=game.replace(marker,marker+"""
      if(member.duty&&window.inspectDuty)window.inspectDuty(member,p,routine(member,p,phase,idx),t);
    """)
    path.write_text(game.replace(HOOK,CHECK+HOOK),encoding='utf-8')
    browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--no-sandbox'])
    page=browser.new_page(locale='pl-PL')
    page.goto(path.as_uri())
    print(page.evaluate('testRoam()'))
    browser.close()
