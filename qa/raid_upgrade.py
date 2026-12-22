"""Upgrade during a raid, with real paused saves and an isolated browser profile.

Run python build.py then CHROMIUM=/path/to/chromium python qa/raid_upgrade.py.
"""
import os
import tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright
import local_play  # keeps the storage of a file:// page over a reload

ROOT = Path(__file__).resolve().parents[1]
HOOK = '  // An example dungeon sits behind'
TEST = r"""
window.raidUpgradeTest = (() => {
  const expect = (x,k) => {if (!x) throw Error(k)};
  const first = type => [...fl.items.values()].find(i => i.type===type);
  function dismiss() {
    for(let i=0; modalKind && i<15;i++) closeModal();
    expect(!modalKind, 'modal left open');
  }
  function begin(mode) {
    dismiss();
    userStarted = true;
    Object.assign(window.YD,{mode,demo:false});
    const prev=Math.random; let seed=7110;
    Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    try { newRun(false); } finally { Math.random=prev; }
    dismiss();
    expect(first('spikes') && first('arrows'), 'starter traps');
  }
  function raid() {
    startWave();
    for(let i=0; i<38; i++) step(.05);
    expect(alive().length, 'party arrived');
  }
  function manual() {
    begin('classic');
    const spot=startTrapSpot('goblin',shortestPath(),.4,.8);
    expect(spot && tryPlace('goblin',...spot),'place a monster');
    raid();
    const m=first('goblin'), t=first('spikes'), a=first('arrows');
    expect(!upgradeItem(m),'no upgrades in live combat');
    // Keep an actual check open while upgrading a separate, wounded monster.
    const h=alive()[0]; h.hp=100000;
    h.x=h.tx=t.x; h.y=h.ty=t.y;
    m.cd=a.cd=30; t.cd=0; t.disabled=false; t.jamUntil=-1;
    checkTick(); const c=fl.check;
    expect(c && c.it===t && !c.result,'manual trigger');
    setTrayOpen(true,true);
    expect(!upgradeItem(t),'no changing the active check');
    c.extra.push(a); c.lock.set(a,[h]);
    expect(!upgradeItem(a),'no changing another volley member');
    c.extra.pop(); c.lock.delete(a);
    m.hp=m.max*.4; m.cd=4.2; m.shot=.31;
    const cost=upgCost(m), power=m.power, money=fl.essence;
    for (const prop of ['temp','down','broken','disabled']) {
      m[prop]=true; expect(!upgradeItem(m),'blocked '+prop); m[prop]=false;
    }
    const hp=m.hp; m.hp=0; expect(!upgradeItem(m),'no revival'); m.hp=hp;
    m.jamUntil=fl.time+1; expect(!upgradeItem(m),'jammed'); m.jamUntil=0;
    fl.essence=cost-.01; expect(!upgradeItem(m),'insufficient'); fl.essence=money;
    expect(upgradeItem(m) && fl.essence===money-cost, 'charge exactly once');
    expect(m.lvl===2 && m.hp/m.max===.4 && m.cd===4.2 && m.shot===.31,'keep wounds and cooldown');
    expect(m.power===power*LVL_MON[2] && fl.check===c && !c.result,'live check preserved');
    expect(ydRaidAvailable(loadSave()) && resumeRun() && paused && trayIsOpen(),'automatic raid checkpoint');
    const b=first('goblin'), d=fl.check;
    expect(!upgradeItem(m) && b!==m && b.lvl===2 && b.hp/b.max===.4 && b.cd===4.2 && b.shot===.31,'restored monster');
    expect(d.it===first('spikes') && d.lock.has(d.it) && d.t0===c.t0 && !d.result,'restored check identity');
    setTrayOpen(false,true);
    resolveCheck((d.r0+d.r1)/2);
    expect(fl.stats.checkCrit===1 && d.result==='crit','same check still playable');
  }
  function group() {
    begin('auto');
    // Far from the gate: a room with heroes in it is closed for changes.
    const room=fl.rooms.findLast(r=>r.kind==='room' && r.tiles.filter(([x,y])=>canPlace('spikes',x,y)).length>=2 &&
      ![...fl.items.values()].some(t=>slotRoom(t.type,t.x,t.y)===r.id));
    expect(room,'room for two traps');
    const slots=room.tiles.filter(([x,y])=>canPlace('spikes',x,y)).slice(0,2);
    for(const [x,y] of slots)expect(tryPlace('spikes',x,y),'two traps');
    const [t,a]=slots.map(([x,y])=>fl.items.get(key(x,y)));
    raid(); setTrayOpen(true,true); a.cd=2.3;
    fl.essence=upgradeAllCost([a,t])-.01;
    expect(!upgradeAll(t) && a.lvl===1 && t.lvl===1,'group cost atomicity');
    fl.essence=100;
    expect(upgradeAll(t)===2 && a.cd===2.3,'upgrade room');
    expect(!upgradeAll(t) && !upgradeItem(t),'branch required');
    const cost=upgradeAllCost([a,t]), money=fl.essence;
    handleTap(t.x+.5,t.y+.5,true);
    $('#sheet-upgrade-all').click();
    expect(modalKind==='branch','group branch');
    $('#card .branch .btn').click();
    expect(a.branch==='A' && t.branch==='A' && fl.essence===money-cost && !modalKind, 'A for both');
    dismiss(); expect(resumeRun() && [...fl.items.values()].filter(i=>i.type==='spikes'&&i.branch==='A').length===2,'group save');
  }
  function startUI(){
    begin('auto'); raid();
    const t=first('spikes');
    setTrayOpen(true,true);
    // A new dungeon no longer pays for two upgrades out of pocket.
    fl.essence=upgCost(t)+upgCost({...t,lvl:2})+2;
    t.cd=1.75;
    cam.manualUntil=realNow+20;
    centerOn(t.x+.5,t.y+.5);
    return fl.essence-upgCost(t)-upgCost({...t,lvl:2});
  }
  function point(){
    const t=first('spikes'), [x,y]=W2S(t.x+.5,t.y+.5,0), r=cv.getBoundingClientRect();
    return [r.left+OX+x,r.top+OY+y];
  }
  function restoreUI(money){
    dismiss(); userStarted=true;
    expect(resumeRun() && paused && trayIsOpen() && fl.phase==='raid','resumed from reload');
    const t=first('spikes');
    expect(t.lvl===3 && t.branch==='B' && t.cd===1.75 && fl.essence===money,'restored B and funds');
    expect(!upgradeItem(t) && fl.stats.upgrades===2,'no fourth level');
    setTrayOpen(false,true);
    const start=fl.time; step(.05);
    expect(!paused && fl.time>start && t.cd<1.75,'continued simulation');
  }
  // 0.36.0: the same gestures between waves and in a paused one.
  function parity() {
    const done=[];
    for(const wave of [false,true]){
      begin('auto');
      let far=fl.rooms.findLast(r=>r.kind==='room'&&r.tiles.filter(([x,y])=>canPlace('spikes',x,y)).length>=4&&
        ![...fl.items.values()].some(t=>slotRoom(t.type,t.x,t.y)===r.id));
      expect(far,'a far room');
      const free=()=>far.tiles.filter(([x,y])=>canPlace('spikes',x,y));
      expect(tryPlace('spikes',...free()[0]),'far spikes');
      run.unlocked.add('crate'); fl.essence=200;
      const seat=far.tiles.find(([x,y])=>crateOk(x,y)&&far.tiles.filter(([a,b])=>canPlace('spikes',a,b)).length>4);
      expect(seat&&tryPlace('crate',...seat),'a crate'); far=fl.rooms[far.id];
      if(wave)raid();
      setTrayOpen(true,true); fl.essence=200; clearUndo();
      const live=[...fl.items.values()].find(i=>i.type==='spikes'&&slotRoom(i.type,i.x,i.y)===far.id),at=()=>[...fl.items.values()].find(i=>i.type==='spikes'&&slotRoom(i.type,i.x,i.y)===far.id);
      const tap=(x,y,mouse)=>{lastTap=null;handleTap(x+.5,y+.5,mouse)},log=[],say=(k,v)=>log.push(k+'='+v);
      const from=[live.x,live.y],to=free()[1];
      tap(...from); say('picked',movingKey===key(...from));
      tap(...from); say('put back',movingKey===null);
      tap(...from); tap(...to); const m=at(); say('moved',m.x===to[0]&&m.y===to[1]&&!movingKey);
      say('undo shown',!$('#btn-undo').hidden&&!$('#btn-undo').disabled);
      $('#btn-undo').click(); say('undone',at().x===from[0]&&at().y===from[1]);
      if(wave)expect(at()===live,'undo keeps the live trap');
      lastTap=null; handleTap(from[0]+.5,from[1]+.5); handleTap(from[0]+.5,from[1]+.5); say('double tap',at().lvl===2&&!movingKey);
      const money=fl.essence,back=at().spent;
      holdRemove(holdTarget(from[0]+.5,from[1]+.5)); say('removed',!at()&&fl.essence===money+back);
      undo(); say('back again',at().lvl===2&&fl.essence===money);
      tap(...from,true); say('click opens',modalKind==='item'&&['upgrade','move','remove'].every(k=>$('#sheet-'+k)));
      $('#sheet-remove').click(); say('sheet removes',!at()); undo(); closeModal();
      const box=objOn(...seat);
      {
        const a=[box.x,box.y],b=fl.rooms[roomOf(...a)].tiles.find(t=>objTargetOk(box,...t));
        tap(...a); say('furniture picked',movingObj===key(...a));
        tap(...b); say('furniture moved',!objOn(...a)&&!!objOn(...b)&&!walkable(...b));
        undo(); say('furniture back',!!objOn(...a)&&!objOn(...b));
      }
      done.push(log.join(' '));
      if(wave){
        // Same trap taken down and built again must still recover.
        const t=at(); t.cd=9; holdRemove({it:t,x:t.x,y:t.y}); fl.essence=200;
        expect(tryPlace('spikes',...from)&&at().cd===9,'no free recharge');
        // A room with heroes stays closed.
        const h=alive()[0],keep=[h.room,h.x,h.y,h.tx,h.ty]; [h.x,h.y]=[h.tx,h.ty]=from; h.room=far.id;
        tap(...from); expect(!movingKey,'closed room'); holdRemove({it:at(),x:from[0],y:from[1]}); expect(at(),'nothing removed next to heroes');
        [h.room,h.x,h.y,h.tx,h.ty]=keep;
        setTrayOpen(false,true); expect(!undoStack.length&&$('#btn-undo').hidden,'playing on ends the undo steps');
        const was=fl.time; for(let i=0;i<20;i++)step(.05); expect(fl.time>was,'plays on');
      }
    }
    expect(done[0]===done[1]&&!done[0].includes('false'),done.join('\n'));
    return done[0];
  }
  return {parity,manual,group,startUI,point,restoreUI};
})();
"""

def test():
    game = (ROOT / 'index.html').read_text(encoding='utf-8')
    assert game.count(HOOK) == 1
    with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
        file = Path(work) / 'index.html'
        file.write_text(game.replace(HOOK, TEST+HOOK), encoding='utf-8')
        browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'), args=['--no-sandbox'])
        for lang,w,h in [('pl-PL',320,568), ('pl-PL',390,844), ('en-US',844,390), ('pl-PL',1366,768)]:
            p = browser.new_page(locale=lang,viewport={'width':w,'height':h},has_touch=True)
            errors = []
            p.on('pageerror', lambda e: errors.append(str(e)))
            p.route('https://**/*',lambda route:route.abort())
            p.goto(file.as_uri())
            p.set_default_timeout(4000)
            p.evaluate('raidUpgradeTest.manual()')
            p.evaluate('raidUpgradeTest.group()')
            money=p.evaluate('raidUpgradeTest.startUI()')
            p.wait_for_timeout(650)
            print(p.evaluate('raidUpgradeTest.parity()')) if lang=='pl-PL' and w==320 else None
            if w==320:
                money=p.evaluate('raidUpgradeTest.startUI()')
                p.wait_for_timeout(650)
            spot=p.evaluate('raidUpgradeTest.point()')
            if w<1000:   # a finger: two quick taps, as between waves
                p.touchscreen.tap(*spot); p.touchscreen.tap(*spot)
                p.wait_for_timeout(500)
                p.touchscreen.tap(*spot); p.touchscreen.tap(*spot)
            else:   # a mouse: the sheet with the same three actions as between waves
                p.mouse.click(*spot)
                p.locator('#sheet-upgrade').wait_for()
                for locator in ('#sheet-move','#sheet-remove'):
                    assert p.locator(locator).is_enabled(),locator
                p.locator('#sheet-upgrade').click()
                p.locator('#sheet-upgrade').click()
            p.locator('#card .branch .gold').click()
            p.reload()
            p.evaluate('raidUpgradeTest.restoreUI',money)
            assert not errors, errors
            print('PASS',lang,w,h,flush=True)
            p.close()
        browser.close()

if __name__ == '__main__':
    test()
