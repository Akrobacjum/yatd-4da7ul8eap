"""Regression cases for alarm preparation, hand-offs, pinning and gate isolation.
Build with python build.py, then CHROMIUM=/path/to/chromium python qa/chase_rescue.py.
"""
import os
import tempfile
from pathlib import Path

from playwright.sync_api import sync_playwright
from alarms import HOOK, ROOT, TEST as ALARMS

# Use the same wave, door and spawn helpers as qa/alarms.py.
EXTRA = r"""
  const knockDown = m => Object.assign(m,{hp:0,down:true,downR:realNow});
  function tick(n=1) {
    for(let i=0;i<n;++i){fl.time+=.05;ydGroundTick(.05)}
  }
  {
    const {h,o,x,y,dx,dy}=start();
    const m=post('tracker',1);
    knockDown(m);
    move(h,x-dx,y-dy);
    takeCrystal([h]);
    tick(30);
    check(m.down && !m.ydMob?.primed,'the Heart alone cannot revive trackers');
    ydRaiseAlarm(h.room,o,6);
    check(!m.ydMob?.primed,'late alarm cannot prime a downed tracker');
  }
  {
    const {h,o,x,y,dx,dy,door}=start();
    const m=post('tracker',1);
    knockDown(m);
    const plate=install('alarmplate',o.x,o.y);
    check(fire(plate,1)&&m.ydMob.primed,'plate primes downed tracker');
    tick(25);
    check(m.down,'no revival before theft');
    move(h,x-dx,y-dy);
    takeCrystal([h]);
    door.closedUntil=fl.time+3;
    tick(25);
    check(!m.ydMob.waking && m.down,'closed bars stop the scent');
    door.closedUntil=fl.time;
    tick(8);
    check(m.ydMob.waking>fl.time && m.down,'visible wake delay');
    const copy=ydUnpackGraph(ydPackGraph({fl,run,m,h,o}));
    check(copy.m.ydMob.waking===m.ydMob.waking &&
      copy.fl.items.get(key(m.x,m.y))===copy.m,'mid-rally save keeps clock and identity');
    fl=copy.fl; run=copy.run;
    const dog=copy.m;
    move(copy.o,dog.x,dog.y);
    tick(22);
    check(dog.down,'never rise under a hero');
    move(copy.o,x,y);
    Object.assign(copy.o,{nx:dog.x,ny:dog.y});
    tick(8);
    check(dog.down,'respect a hero approaching the tile');
    copy.o.nx=copy.o.ny=null;
    tick(8);
    check(!dog.down && dog.hp===16 && fl.stats.trackerRallies===1 &&
      dog.ydMob.called===copy.h.id && dog.ydMob.alarm>fl.time+5,'one rally at 40% with new scent');
    if(dog.walking)ydStopGround(dog);
    knockDown(dog);
    ydRaiseAlarm(copy.h.room,copy.h,6);
    tick(40);
    check(dog.down && fl.stats.trackerRallies===1,'cannot chain revivals');
  }
  {
    const {h,o,x,y,dx,dy}=start();
    const bell=post('bellkeeper',2), dog=post('tracker',1);
    ydRaiseAlarm(o.room,o,6,1,bell);
    check(bell.ydMob.rang && dog.ydMob.primed && fl.stats.bellCalls===1,'keeper primes tracker');
    takeCrystal([h]);
    check(bell.ydMob.rangOut && fl.stats.bellCalls===2 && fl.stats.bellIntercepts===1,'keeper saves one carrier call');
    const until=dog.ydMob.alarm;
    ydRaiseAlarm(o.room,o,6);
    check(dog.ydMob.called===h.id && dog.ydMob.alarm===until,'escort cannot hijack a live alarm');
    h.hp=100; fl.time+=1;
    dog.hunt={id:h.id};
    Object.assign(dog.ydMob,{windup:h.id,hitAt:fl.time+.15});
    handThink(h,[h,o],finOf(fl.party));
    check(o.crystal && !h.crystal && dog.hunt.id===o.id && dog.ydMob.called===o.id &&
      fl.stats.alarmTransfers===1,'active call follows a real hand-off from hero zero');
    check(!dog.ydMob.hitAt && dog.ydMob.alarm===until,'old bite cancelled without extending call');
    ydRaiseAlarm(o.room,o,8,1,bell);
    check(fl.stats.bellCalls===2 && dog.ydMob.alarm===until,'hand-off grants no new bell');
    fl.time=until+1;
    ydPassScent(o,h);
    check(dog.ydMob.called===o.id && fl.stats.alarmTransfers===1,'expired call stays expired');
  }
  {
    const {h,o}=start();
    const a=post('tracker',1), b=post('tracker',1);
    h.crystal=true;
    ydTrackerBite(a,h);
    check(!rooted(h)&&!h.ydPinned&&!h.fear,'ordinary bite has no pin');
    setStatus(h,'marked',4,'returngate');
    ydTrackerBite(a,h);
    const f=h.fear, until=h.rootUntil;
    check(rooted(h) && f>0 && until===fl.time+1.25 && fl.stats.trackerPins===1,
      'marked carrier faces fear and a brief pin');
    fl.time+=5;
    setStatus(h,'marked',4,'returngate');
    ydTrackerBite(b,h);
    check(!rooted(h) && h.fear===f && fl.stats.trackerAmbushes===1,
      'one pin per carrier across the entire pack');
    h.crystal=false; o.crystal=true; o.boss='final';
    ydRaiseAlarm(o.room,o,6);
    ydTrackerBite(a,o);
    check(o.fear>0 && !rooted(o) && fl.stats.trackerPins===1 && fl.stats.trackerAmbushes===2,
      'alarm follows root immunity for the final boss');
  }
  {
    const s=start(),{h,o,x,y,door}=s;
    const gate=install('returngate',x,y);
    depart(s,false);
    check(fire(gate,1) && statusOn(h,'marked') && fl.stats.gateBrands===1,
      'actual escort split marks the carrier');
    h.hp=90;fl.time+=1;
    handThink(h,[h,o],finOf(fl.party));
    check(h.crystal && !o.crystal,'cannot pass a crystal through closed bars');
    door.closedUntil=fl.time;
    handThink(h,[h,o],finOf(fl.party));
    check(o.crystal && !h.crystal,'reopened bars allow a pass');
  }
  {
    const s=start(),{h,o,x,y}=s;
    const gate=install('returngate',x,y);
    o.fled=true;
    depart(s,false);
    check(fire(gate,1)&&!h.returnCut&&!statusOn(h,'marked')&&!fl.stats.gateBrands,
      'no split bonus when fleeing solo');
  }
"""
def test():
    game = (ROOT / 'index.html').read_text(encoding='utf-8')
    assert game.count(HOOK) == 1 and ALARMS.count('  return checks;') == 1
    script = ALARMS.replace('  return checks;', EXTRA+'  return checks;')
    with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
        file = Path(work) / 'index.html'
        file.write_text(game.replace(HOOK, script+HOOK), encoding='utf-8')
        browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
        for lang in ('pl-PL','en-US'):
            page = browser.new_page(locale=lang)
            errors = []
            page.on('pageerror', lambda e: errors.append(e.stack))
            page.route('https://**/*', lambda route: route.abort())
            page.goto(file.as_uri())
            checks = page.evaluate('''() => {
              let seed=9030;
              Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
              return window.testAlarms();
            }''')
            assert not errors, errors
            print(lang, len(checks), 'alarm and chase checks passed')
            page.close()
        browser.close()

if __name__ == '__main__':
    test()
