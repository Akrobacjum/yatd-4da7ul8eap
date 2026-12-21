"""Mobile ground unit rules in a compiled game. Use a disposable browser profile."""
import os
import tempfile
from pathlib import Path

from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parents[1]
HOOK = '  // An example dungeon sits behind'
TEST = r"""
window.testPursuit = () => {
  const tests = [];
  const ok = (v, k) => {if (!v) throw Error(k); tests.push(k)};
  function dismiss() { for (let i=0; modalKind && i<15;i++) closeModal() }
  function hero(x, y) {
    spawnHero(makeHero('warrior', 8, 1, new Set()));
    return Object.assign(fl.heroes.at(-1), {x,y,tx:x,ty:y,room:roomOf(x,y),nx:null,ny:null,prog:0,
      stamina:60,winded:false,inv:[],state:'walk',trait:null,hp:500,max:500,shield:0,shieldUpUntil:-1,
      fear:0,courage:500,thinkT:1,scan:1});
  }
  function unit(type, x, y, lvl=1, branch='A') {
    const hp=ITEMS[type].hp;
    const m={x,y,type,lvl,branch,hp,max:hp,cd:0,anim:0,disabled:false,detected:false,jamUntil:0,
      gx:x+.5,gy:y+.5,flash:0,spent:0,power:1,shot:.5};
    fl.items.set(key(x,y),m);
    run.unlocked.add(type);
    return m;
  }
  function tick(n=1) {
    for(let i=0;i<n;++i) {
      fl.time+=.05;
      ydGroundTick(.05);
      for (const [k,m] of fl.items) {
        if (k!==key(m.x,m.y) || !Number.isFinite(m.gx + m.gy)) throw Error('occupancy or coordinate corruption');
      }
    }
  }
  function start() {
    dismiss();userStarted=true;
    Object.assign(window.YD,{mode:'auto',difficulty:'normal',demo:false});
    const previous=Math.random;
    let seed=8410;
    Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    try { newRun(false);dismiss();startWave();dismiss(); } finally { Math.random=previous; }
    fl.queue=[];fl.gateOpen=true;fl.time=2;fl.items.clear();fl.objects.clear();
    const hall=fl.rooms.find(r=>r.kind==='hall'&&!r.secret);
    const [a,b]=hall.doors;
    const roomSide=d=>{
      const [u,v]=DIRS.find(([u,v])=>roomOf(d.x+u,d.y+v)===d.a);
      return [d.x+u,d.y+v];
    };
    const [x,y]=roomSide(a);
    const [tx,ty]=roomSide(b);
    const far=fl.rooms[b.a].tiles.find(([u,v])=>walkable(u,v)&&Math.abs(u-tx)+Math.abs(v-ty)===2);
    return {a,b,hall,x,y,far,h:hero(...far)};
  }
  {
    const {x,y,h,a}=start();
    const m=unit('tracker',x,y);
    h.wetUntil=fl.time+60;
    a.closedUntil=fl.time+3;
    tick(20);
    ok(!m.walking&&!m.hunt&&!fl.stats.wetTracks,'closed grate blocks wet tracks');
    a.closedUntil=0;tick(7);
    ok(m.walking&&m.ydMotion==='chase'&&m.hunt.id===h.id&&fl.stats.wetTracks===1,'wet tracks in adjacent room');
    const before=roomLoads();
    const copy=ydUnpackGraph(ydPackGraph({fl,run,m}));
    ok(copy.fl.ydTransit.size>0&&copy.m.walking&&copy.fl.items===copy.run.items&&copy.fl.items.get(key(x,y))===copy.m,'mid-step checkpoint keeps object identity');
    fl=copy.fl; run=copy.run;
    tick(240);
    const moved=copy.m;
    ok(moved.x!==x||moved.y!==y,'checkpoint resumed chase');
    ok(roomLoads().every((n,r)=>n===before[r])&&!canPlace('tracker',x,y),'home slot and room capacity reserved');
    ok(fl.stats.pursuitStrikes>0&&copy.fl.heroes[0].hp<500,'caught up after real door crossings');
    moved.lvl=2;
    setupFl('build');
    ok(fl.items.size===1&&fl.items.get(key(x,y))===moved&&moved.lvl===2&&!moved.walking&&!moved.ydMob,'upgrade and original placement survive wave end');
  }
  {
    const {x,y,h,a}=start();
    const m=unit('tracker',x,y);
    h.crystal=true;tick(3);
    ok(m.walking&&fl.stats.carrierHunts===1,'carrier triggers pursuit without bleeding');
    a.closedUntil=fl.time+3;tick(15);
    ok(!m.walking&&m.gx===x+.5&&m.gy===y+.5&&!fl.ydTransit.size,'gate closure cancels step without crossing');
    a.closedUntil=0;
    const post=unit('ogre',...fl.rooms[a.a].tiles.find(([u,v])=>walkable(u,v)&&u!==x&&v!==y));
    const {x:px,y:py}=post;
    tick(80);
    ok(post.x===px&&post.y===py&&!post.walking,'ogre holds position');
  }
  {
    const {x,y,h,a}=start();
    const m=unit('goblin',x,y);
    tick(6);
    ok(m.ydMotion==='patrol'&&m.walking,'idle patrol');
    tick(125);
    ok(roomOf(m.x,m.y)===a.a&&!fl.stats.monsterChases,'patrol cannot leave home room');
    const bell=unit('bellkeeper',...fl.rooms[a.a].tiles.find(([u,v])=>walkable(u,v)&&!fl.items.has(key(u,v))&&!ydFloorBusy(u,v)),3,'B');
    ok(ydRaiseAlarm(h.room,h,7)===1&&fl.stats.bellRelays===1&&ydAlarmPower(m)===1.2,'bell relays and inspires a patrol');
    ydRaiseAlarm(h.room,h,7);
    ok(fl.stats.bellCalls===1&&bell.ydRingUntil>fl.time,'no recursive or repeated bells');
    tick(55);
    ok(m.ydMob.trail===h.id&&fl.stats.monsterChases===1,'alarm mobilizes a goblin');
    tick(120);
    ok(ydAlarmPower(m)===1,'rally expires');
  }
  {
    const {x,y,a}=start();
    const bell=unit('bellkeeper',x,y,3,'A');
    const [gx,gy]=fl.rooms[a.a].tiles.find(([u,v])=>walkable(u,v)&&u!==x&&v!==y);
    const p=unit('goblin',gx,gy);
    const near=hero(...fl.rooms[a.a].tiles.find(([u,v])=>walkable(u,v)&&!fl.items.has(key(u,v))));
    tick();
    ok(bell.ydMob.rang&&p.ydMob.alarm===fl.time+12&&p.ydMob.called===near.id,'local bell grants a longer alarm');
    ok(fire(bell,1)&&near.hp<500&&fl.stats.bellCalls===1,'bell active action without a second relay');
  }
  {
    const {x,y,a}=start();
    const [u,v]=fl.rooms[a.a].tiles.find(([u,v])=>walkable(u,v)&&Math.abs(u-x)+Math.abs(v-y)===1);
    const h=hero(u,v);
    const m=unit('tracker',x,y,3,'B'); h.crystal=true;
    ok(fire(m,1)&&h.slowUntil>fl.time&&fl.stats.ankleSnaps===1,'carrier bite on active attack');
    ydCarrierContact(m,h); ydTrackerBite(m,h);
    ok(fl.stats.carrierContacts===1,'sustained contact counted once across attack modes');
    ok(fl.stats.ankleSnaps===1,'ankle snap cooldown');
    fl.time+=4.2; ydTrackerBite(m,h);
    ok(fl.stats.ankleSnaps===2,'second bite after cooldown');
    fl.items.clear();
    const shy=unit('goblin',x,y);shy.hp=1;shy.ydMob={quirk:.1};
    Object.assign(h,{foe:shy,state:'fight',crystal:false});
    tick();
    ok(shy.ydMotion==='flee'&&h.foe===null&&h.needPlan&&fl.stats.monsterRetreats===1,'wounded skittish goblin disengages');
    hurtMonster(shy,99,h);
    ok(!fl.ydTransit.size&&!shy.walking&&shy.down,'death clears a moving reservation');
  }
  {
    const {x,y,a}=start();
    const [u,v]=fl.rooms[a.a].tiles.find(([u,v])=>walkable(u,v)&&Math.abs(u-x)===1&&Math.abs(v-y)===1);
    const h=hero(u,v),m=unit('tracker',x,y);
    h.crystal=true;
    tick(2);
    ok(m.actionCue==='strike'&&h.hp===500,'tracker winds up before lunging');
    tick(6);
    ok(fl.stats.carrierStrikes===1&&fl.stats.carrierContacts===1&&h.hp<500,'tracker intercepts at an open corner');
  }
  {
    const {x,y,a,h}=start();
    const [u,v]=fl.rooms[a.a].tiles.find(([u,v])=>walkable(u,v)&&Math.abs(u-x)+Math.abs(v-y)===1);
    const guard=hero(u,v),m=unit('tracker',x,y);
    tick();
    ok(!m.hunt&&m.ydMotion==='patrol','tracker sidesteps unscented intruders');
    tick(32);
    guard.fled=true;
    h.crystal=true;
    tick(74);
    ok(m.ydMob.trail===h.id,'tracker picks up the crystal after sidestepping');
  }
  {
    const {h}=start();
    const r=fl.rooms[fl.heart.room],door=r.doors.find(d=>!d.secret&&!d.entrance);
    const [x,y]=r.tiles.filter(([x,y])=>walkable(x,y)&&Math.abs(x-fl.heart.x)+Math.abs(y-fl.heart.y)===1)
      .sort(([x,y],[a,b])=>Math.hypot(x-door.x,y-door.y)-Math.hypot(a-door.x,b-door.y))[0];
    Object.assign(h,{x,y,tx:x,ty:y,room:r.id});
    const [u,v]=fl.rooms[door.b].tiles.find(([u,v])=>Math.abs(u-door.x)+Math.abs(v-door.y)===1);
    const m=unit('tracker',u,v,3,'B');
    fl.known.fill(1);
    takeCrystal([h]);
    for(let i=0;i<240&&!fl.stats.carrierContacts&&!h.fled&&!h.dead&&fl.ending===null;++i) step(.05);
    ok(fl.stats.carrierContacts>0&&h.hp<500&&fl.stats.ankleSnaps>0,'intercept a carrier following a real escape route');
  }
  return tests;
};
"""


def test():
    game = (ROOT / 'index.html').read_text(encoding='utf-8')
    assert game.count(HOOK) == 1
    with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
        page_file = Path(work) / 'index.html'
        page_file.write_text(game.replace(HOOK, TEST+HOOK), encoding='utf-8')
        browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'), args=['--no-sandbox'])
        page = browser.new_page()
        errors = []
        page.on('pageerror', lambda e: errors.append(e.stack))
        page.route('https://**/*', lambda route: route.abort())
        page.goto(page_file.as_uri())
        print(page.evaluate('window.testPursuit()'))
        assert not errors, errors
        browser.close()


if __name__ == '__main__':
    test()
