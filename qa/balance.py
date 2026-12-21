"""Small reproducible bot smoke test, not a human balance or revenue forecast.
Use python build.py, then CHROMIUM=/path/to/chromium python qa/balance.py.
Use two office inventories in a disposable profile for comparison. No changes to
the battle economy, crystals, incoming heroes, timer or rules.
"""
import json,sys,tempfile,os
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
env=r"""
window.testBot = ([loadout,difficulty,seed]) => {
  const close=()=>{ for(let i=0;i<20 && modalKind;i++) closeModal(); };
  close(); userStarted=true;
  const rand = Math.random;
  Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  ydProfiles.clear();
  localStorage.removeItem(ydOfficeKey(false)); if(loadout==='office')ydReadProfile().owned.push('archer','web');
  Object.assign(window.YD,{mode:'auto',difficulty,demo:false});
  newRun(false);
  const logs=[];
  for(let n=1;n<=10;n++){
    close();
    if(run.wave!==n || fl.phase!=='build') throw Error('bad phase '+n);
    if(run.heartPicks.length) heartTake(0);
    if(run.freePicks) {
      const i=run.shop.ids.findIndex(id=>UPG[id] && UPG[id].kind==='card');
      shopBuy(i<0?0:i);
    }
    const path = shortestPath(), kit=loadout==='office'?['web','archer']:['spikes','goblin'];
    const types=[kit[0],'spikes','arrows',kit[1],'goblin','spikes',kit[1],'arrows','spikes'];
    for(let i=0;i<15;i++) {
      const type=types[i%types.length];
      if(fl.essence<costOf(type)) continue;
      const spot=startTrapSpot(type,path,.2,.9);
      if(spot) tryPlace(type,spot[0],spot[1]);
    }
    const top=[...fl.items.values()].filter(it=>ACTIVE[it.type]).sort((a,b)=>(b.lp||0)-(a.lp||0));
    for (const it of top) if(it.lvl<3 && fl.essence>5)upgradeItem(it,'A');
    close(); startWave();
    const actions=fl.items.size;
    for(let t=0;t<12000;t++) {
      realNow+=.05;
      step(.05);
      if (fl.ending!==null && (fl.ending-=.05)<=0) { fl.ending=null;break; }
    }
    if (fl.time>=599) throw Error('stuck '+n);
    finishWave();
    logs.push([run.wave,actions,Math.round(fl.time),fl.stats.kills,fl.stats.scared,Math.round(fl.score),run.crystals]);
    if(run.crystals<=0 || n===10) break;
    close();afterSummary();
  }
  Math.random=rand;
  return {loadout,difficulty,last:run.wave,win:run.won,logs};
};
"""
with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
    path=Path(work)/'test.html'
    hook='  // An example dungeon sits behind'
    path.write_text((ROOT/'index.html').read_text(encoding='utf8').replace(hook,env+hook),encoding='utf8')
    b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--no-sandbox'])
    p=b.new_page()
    p.on('pageerror',lambda e: print(e,file=sys.stderr))
    p.goto(path.as_uri())
    for seed in range(int(sys.argv[1]) if len(sys.argv)>1 else 1):
        for d in ['normal','easy','hard']:
            for o in ['starter','office']:
                print(json.dumps(p.evaluate('window.testBot',[o,d,7009+seed])),flush=True)
    b.close()
