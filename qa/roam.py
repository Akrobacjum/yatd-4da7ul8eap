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
  assert(Object.keys(layout).length===26,'missing staff rooms');
  assert(new Set(Object.values(scales)).size>1,'unscaled office');
  let calls=0;
  let latest=[];
  const scratch=document.createElement('canvas'),g=scratch.getContext('2d');
  scratch.width=480;scratch.height=320;
  function patrolScene(...args){
    const enqueue=ydOfficeRoam(...args);
    return function(...input){
      latest=[];
      enqueue(...input,latest);
      assert(!world.children.length,'walkers bypassed the world canvas');
      let last=-Infinity;
      ydDepthPass([],latest,()=>{},entry=>{
        assert(entry[0]>=last,'actor depth out of order');last=entry[0];
        entry[1](g);
      });
    };
  }
  window.captureWalker=(worker,p,t)=>captured.set(worker.seed,{x:p.x,y:p.y,t});
  ydActor=(g,id,x,y,h,s,o)=>{
    types.add(id);poses.add(o.pose);
    if(++calls<=30)original(g,id,x,y,h,s,o);

  };
  const all={k:1,x:5000,y:5000},never={k:1,x:100000,y:100000};
  let run=patrolScene(world,plan,new Set(['goblin','arrows']));
  run(.1,never,100,100);
  assert(!calls,'off-screen drawing');
  run(.2,all,10000,10000);
  assert(types.size===1&&types.has('goblin'),'locked species');
  const count=latest.length;
  assert(count>1,'no workers');
  UI.calmTitle=true;
  run=patrolScene(world,plan,full);
  run(0,all,10000,10000);
  const initial=JSON.stringify([...captured]);
  run(12,all,10000,10000);
  assert(initial===JSON.stringify([...captured]),'animated in calm mode');
  UI.calmTitle=false;
  run=patrolScene(world,plan,full);
  assert(count===latest.length,'different sized patrols');
  const visits=new Set(),crossings=new Set(),traveller=43;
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
  assert(!latest.length,'stale sprites');
  // Track delivery records in the test build only, before camera culling.
  const stations=['kitchen','tavern','games','sports','lounge'];
  const expected=['stew','ale','die','ball','book'];
  const work=['steel','green','lairs','hoard'];
  const patrol=patrolScene(world,plan,full,work);
  for(let leg=0;leg<plan.paths.length*2;leg++){
    captured.clear();patrol(leg*12+1,all,10000,10000);
    const seats=new Set([...captured.values()].map(q=>Math.round(q.x)+','+Math.round(q.y)));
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
    const go=patrolScene(world,ydOfficePlan(shape),staff,permits);
    for(let i=0;i<duration*10;i++)go(i*.1,all,10000,10000);
    assert(maxHop<25,'delivery teleport '+maxHop);
    for(const species of owners)assert(staff.has(species),'missing specialist permit');
    for(let i=0;i<stations.length;i++){
      const allowed=permits.includes(stations[i]);
      assert(moving.has(expected[i])===allowed,'wrong item '+stations[i]);
      assert(through.has(expected[i])===allowed,'bridge missing '+stations[i]);
      assert(received.has(expected[i])===allowed,'handoff missing '+stations[i]);
    }
    assert(latest.length===count,'extra workers');
    window.inspectDuty=null;
  };
  for(const s of [0,2])exercise(s,full,[...work,...stations],148);
  for(const name of stations)exercise(2,new Set(['goblin']),[...work,name],92);
  exercise(2,full,work,15);
  // Return at the same clock time in the middle of sharing a bowl.
  const single=new Set(['goblin']);
  const snap=(shape,hidden)=>{
    const go=patrolScene(world,ydOfficePlan(shape),single,[...work,...stations]);
    if(hidden)go(8.35,never,100,100);
    let at='';
    window.inspectDuty=(who,p,task)=>{
      if(task.item==='stew')at=[p.room?.theme,who.seat,task.shared,task.pose].join(':');
    };
    go(17.2,all,10000,10000);window.inspectDuty=null;
    return at;
  };
  assert(snap(0,true)==='green:1:1:eat'&&snap(2,false)===snap(0,true),'stew handoff in barracks on return');
  run=patrolScene(world,plan,new Set());
  run(.2,all,10000,10000);assert(!latest.length,'no permits');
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
    marker='function paint(target,worker,p,t,phase,detail,idx){'
    assert game.count(marker)==1
    game=game.replace(marker,marker+'window.captureWalker?.(worker,p,t);')
    path.write_text(game.replace(HOOK,CHECK+HOOK),encoding='utf-8')
    browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--no-sandbox'])
    page=browser.new_page(locale='pl-PL')
    page.goto(path.as_uri())
    print(page.evaluate('testRoam()'))
    browser.close()
