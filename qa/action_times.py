"""Simulation-time action tests, including checkpoint identity and cancellation.
Run python build.py then CHROMIUM=/path/to/chromium python qa/action_times.py.
"""
import os
import tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
HOOK = '  // An example dungeon sits behind'
TEST = r"""
window.testActionTimes=()=>{
  const results=[];
  function check(v,k){if(!v)throw Error(k); results.push(k)}
  for(let i=0; modalKind && i<15;i++) closeModal();
  userStarted=true;
  window.YD.mode='auto';
  newRun(false);startWave();
  fl.queue=[];fl.gateOpen=true;fl.time=2;
  const first=t=>[...fl.items.values()].find(it=>it.type===t);
  let t=first('spikes'); t.detected=true;t.cd=10;
  spawnHero(makeHero('thief',1,1,new Set()));
  let h=fl.heroes.at(-1), room=roomOf(t.x,t.y);
  Object.assign(h,{x:t.x,y:t.y,tx:t.x,ty:t.y,room,inv:[],trait:null,disarmT:t,scan:300});
  fl.party.leaderId=h.id;
  const job=disarmJob(h,bfs(h.x,h.y,{noDanger:true}));
  check(job && job.goal===-1 && h.state==='disarm' && h.dur>2,'rookie starts slowly');
  const base=h.dur;
  function tick(n){for(let i=0;i<n;i++){fl.time+=.05;updateHero(h,.05)}}
  h.rootUntil=fl.time+1;tick(8);
  check(h.timer===base && !t.disabled,'held hands stop');
  h.rootUntil=-1;tick(11);
  const mid=h.timer,id=h.id;
  check(mid>0 && mid<base && !t.disabled && quietWhy()==='disarm','in progress');
  check(ydSaveRaid() && resumeRun(),'raid restore');
  t=first('spikes');h=byId(id);
  check(paused && h.item===t && h.timer===mid && h.dur===base && !t.disabled,'same timer and trap');
  setTrayOpen(false);
  tick(Math.ceil(mid/.05-1e-8)-1);check(!t.disabled,'no premature result');
  tick(2);check(t.disabled && fl.stats.disarmed===1,'single completion');
  t.disabled=false;mods.disarm=2;beginDisarm(h,t);
  check(h.dur===base*2,'lock card');
  mods.disarm=1;beginDisarm(h,first('arrows'));check(h.dur>base,'complex mechanism');
  h.R=levelStats(50);beginDisarm(h,t);
  check(h.dur>=.8 && h.dur<base,'veteran floor');
  const expert=h.dur;
  t.lvl=3;beginDisarm(h,t);check(h.dur>expert,'reinforced lock');
  t.disabled=true;tick(1);check(h.state==='walk' && !h.item,'cancel stale disarm');
  h.R=levelStats(1);
  const k=key(t.x,t.y), coins={type:'loot',x:t.x,y:t.y};
  fl.items.set(k,coins);
  pickup(h,coins,true);tick(3);
  check(h.state==='loot' && fl.items.get(k)===coins,'search in progress');
  fl.items.delete(k);tick(1);check(!h.loot && h.state==='walk','rival took item');
  fl.items.set(k,coins);pickup(h,coins,true);
  tick(Math.ceil(h.dur/.05)+1);check(!fl.items.has(k) && h.loot===1,'loot awarded once');
  const pot={type:'potion',r:1}; h.inv=[pot];h.hp=1;h.state='walk';
  potionTick(h,.15);check(h.sip && h.hp===1 && h.inv.includes(pot),'potion windup');
  check(ydSaveRaid() && resumeRun(),'save during sip'); h=byId(id);
  check(h.sip.pot===h.inv[0],'same bottle after save');
  potionTick(h,.5);check(h.hp>1 && !h.inv.length && !h.sip,'potion resolved once');
  h.inv=[pot];h.hp=1;potionTick(h,.15);h.inv=[];potionTick(h,.5);
  check(h.hp===1 && !h.sip,'lost bottle');
  h.hp=h.max; h.inv=[{type:'bomb',r:1}];
  t.disabled=false;fl.items.set(k,t);
  h.path=[[t.x,t.y]];fl.party.target=-1;fl.party.detour=null;fl.party.plan='explore';
  const b=bombJob(h,bfs(h.x,h.y,{noDanger:true}));
  check(b && b.goal===-1 && !t.disabled && h.inv.length===1,'bomb windup');
  tick(6);check(!t.disabled && !fl.stats.bombs,'not thrown yet');
  tick(12);check(t.disabled && fl.stats.bombs===1 && !h.inv.length,'bomb released');
  return {results,base,expert};
};
"""

def test():
    game = (ROOT / 'index.html').read_text(encoding='utf-8')
    assert game.count(HOOK) == 1
    with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
        file = Path(work) / 'index.html'
        file.write_text(game.replace(HOOK, TEST+HOOK), encoding='utf-8')
        browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'), args=['--no-sandbox'])
        page = browser.new_page()
        page.route('https://**/*',lambda route:route.abort())
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.goto(file.as_uri())
        print(page.evaluate('window.testActionTimes()'))
        assert not errors, errors
        browser.close()

if __name__ == '__main__':
    test()
