"""Contract checks with a fixed UTC clock and an optional test-only native adapter.
Build the full game first. Never calls a real service or modifies published files.
"""
from pathlib import Path
import os, tempfile
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
HOOK = '  // An example dungeon sits behind'
CLOCK = """
  window.testDay=Date.parse('2026-12-19T12:00:00Z');
  Date.now=()=>window.testDay;
"""
HOST = """
  window.yatdNativeStore = {
    platform:'android', refreshPrice:2, readyRewarded:()=>true, adConsent:()=>true,
    calls:[], balance:32, mode:'grant',
    async verifiedAccount() {return {rubies:this.balance,noAds:false}},
    async exchangeQuest(order) {
      this.calls.push(order);
      if(this.mode==='cancel')return {granted:false};
      if(this.mode==='bad-receipt')return {...order,id:'wrong',granted:true};
      if(this.mode==='cross-reset')window.testDay+=86400000;
      this.balance-=order.price;
      return {...order,granted:true};
    }
  };
"""
CHECK = """
  window.testContracts = async function(native) {
    const assert=(ok,msg)=>{if(!ok)throw Error(msg)};
    const active=b=>[...b.daily.quests,...b.weekly.quests];
    const ids=b=>active(b).map(q=>q.id);
    const complete=b=>active(b).every(q=>q.done&&q.progress===q.goal);
    const snapshot=()=>JSON.stringify([ydStore().daily,ydStore().weekly]);
    const noOverlap=(a,b)=>a.quests.every(q=>!b.quests.some(r=>q.id===r.id));
    const host=window.yatdNativeStore;
    if(native)assert(await ydServices.sync(),'sync');
    const before=ydStore(), day=before.daily, week=before.weekly;
    assert(day.period==='daily:2026-12-19'&&week.period==='weekly:2026-12-14','period');
    assert(day.resetAt===Date.parse('2026-12-20T00:00Z')&&week.resetAt===Date.parse('2026-12-21T00:00Z'),'UTC calendar');
    assert(day.quests.length===3&&week.quests.length===3&&before.quests.length===5+YD_CAREER.length&&new Set(ids(before)).size===6,'distinct');
    const initial=snapshot();
    ydProfiles.clear();
    assert(initial===snapshot(),'persisted slots');
    const q=day.quests[0];
    if(!native) {
      assert(!ydRefreshOptions().ad&&!ydRefreshOptions().rubies,'web offered real money');
      for(const method of ['ad','rubies'])assert(!(await ydReroll(method,day.period,q.id)).ok,'web reroll');
      assert(snapshot()===initial,'web mutated');
    } else {
      assert(ydRefreshOptions().ad&&ydRefreshOptions().rubies&&ydRefreshOptions().cost===2,'native options');
      assert(!(await ydReroll('coins',day.period,q.id)).ok,'unknown method');
      assert(!(await ydReroll('rubies',week.period,q.id)).ok,'cross period');
      assert(!(await ydReroll('ad','daily:2000-01-01',q.id)).ok,'expired request');
      assert(host.calls.length===0,'unauthorized call');
      for(const mode of ['cancel','bad-receipt']) {
        host.mode=mode;
        assert(!(await ydReroll('ad',day.period,q.id)).ok && snapshot()===initial,mode);
      }
      host.mode='grant';
      const [a,b]=await Promise.all([ydReroll('rubies',day.period,q.id),ydReroll('rubies',day.period,q.id)]);
      assert(a.ok&&!b.ok&&host.calls.length===3&&ydStore().premium===30,'double spend');
      const replacement=ydStore().daily.quests[0];
      assert(replacement.rerolled&&replacement.progress===0&&!ids(before).includes(replacement.id),'new task');
      assert(!(await ydReroll('ad',day.period,replacement.id)).ok,'reroll already rerolled task');
      for(const kind of ['daily','weekly'])for(const x of before[kind].quests){
        if(x.id!==q.id)assert((await ydReroll('ad',before[kind].period,x.id)).ok, 'video exchange');
      }
      assert(ydStore().premium===30&&ydStore().coins===0,'ad debited');
      const after=snapshot();
      ydProfiles.clear();
      assert(snapshot()===after&&new Set([...ids(before),...ids(ydStore())]).size===12,'reroll persistence');
    }
    const saturday=ydStore();
    // Complete actual board counters, then replay the same wave and a fresh
    // wave. Completed tasks may pay only once per period.
    userStarted=true;
    const runWave = () => {
      run.wave=3;run.crystals=3;fl.crystalLost=false;
      fl.hunger={fedWave:true};fl.score=5000;
      Object.assign(fl.stats,{kills:80,scared:0,maxCombo:8,upgrades:30,fearDealt:5000});
      fl.byType={spikes:{fires:100,hits:100},arrows:{fires:100,hits:100},dig:{placed:10},goblin:{passiveDmg:5000}};
      fl.items.set('guard-test',{type:'goblin',hp:5});
      ydHeldWave();
    };
    for(let i=0;i<16;i++){
      run.id='paid-wave-'+i;
      runWave();
    }
    // The synthetic combo also pays the new career record once.
    assert(ydStore().quests.find(q=>q.id==='c_chain').done,'combo reward');
    const expected=16*3+3+7+5+active(saturday).reduce((n,t)=>n+t.reward,0);
    assert(complete(ydStore()) && ydStore().coins===expected, 'reward total');
    ydProfiles.clear();
    runWave();
    assert(ydStore().coins===expected&&run.ydWaveCoins===0,'replay');
    userStarted=false;
    const calls=host?.calls.length||0;
    assert(!(await ydReroll('ad',day.period,ydStore().daily.quests[0].id)).ok,'completed reroll');
    assert(calls===(host?.calls.length||0),'completed task used host');
    window.testDay=day.resetAt;
    const sunday=ydStore();
    assert(noOverlap(saturday.daily,sunday.daily)&&sunday.daily.quests.every(t=>!t.done&&!t.rerolled),'Sunday daily');
    assert(sunday.weekly.quests.every(t=>t.done)&&sunday.weekly.period===week.period,'Sunday weekly');
    if(native){
      host.mode='cross-reset';
      assert(!(await ydReroll('ad',sunday.daily.period,sunday.daily.quests[0].id)).ok,'stale response');
    }
    window.testDay=week.resetAt;
    const monday=ydStore(), reset=snapshot();
    assert(monday.weekly.period==='weekly:2026-12-21'&&noOverlap(monday.weekly,sunday.weekly),'Monday weekly');
    assert(noOverlap(monday.daily,sunday.daily)&&active(monday).every(t=>!t.done&&!t.rerolled&&!t.progress),'Monday daily');
    assert(monday.coins===expected&&monday.quests.slice(0,2).every(t=>t.done),'lost balance or career');
    window.testDay-=3*YD_DAY; ydProfiles.clear();
    assert(snapshot()===reset,'clock rollback');
    let previous=monday, seen=new Set(ids(monday));
    for(let i=1;i<=180;i++){
      window.testDay=week.resetAt+i*YD_DAY;
      const next=ydStore();
      assert(new Set(ids(next)).size===6&&noOverlap(previous.daily,next.daily),'daily collision');
      if(i%7===0)assert(noOverlap(previous.weekly,next.weekly),'weekly collision');
      else assert(previous.weekly.period===next.weekly.period,'early weekly reset');
      ids(next).forEach(id=>seen.add(id)); previous=next;
    }
    assert(seen.size===YD_JOBS.size,'unreachable objective');
    return {native,days:180,pool:seen.size,coins:monday.coins};
  };
"""

def test():
    game = (ROOT / 'index.html').read_text(encoding='utf8')
    assert game.count(HOOK) == 1
    with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
        pagefile = Path(work)/'index.html'
        pagefile.write_text(game.replace(HOOK,CHECK+HOOK),encoding='utf8')
        browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--no-sandbox'])
        for native in [False, True]:
            errors=[]
            page=browser.new_page(locale='pl-PL' if native else 'en-US',timezone_id='Pacific/Honolulu')
            page.add_init_script(CLOCK+(HOST if native else ''))
            page.on('pageerror',lambda e: errors.append(e.stack))
            page.goto(pagefile.as_uri())
            assert not errors, errors
            print(page.evaluate('testContracts',native))
            assert not errors, errors
            page.close()
        browser.close()

if __name__=='__main__':test()
