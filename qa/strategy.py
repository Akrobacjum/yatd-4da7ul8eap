"""Starter-only strategy check for the compiled game, using a disposable profile.

Run python build.py then CHROMIUM=/path/to/chromium python qa/strategy.py 6.
Each seed is played in Auto with both build orders on Easy and Normal. This is
a regression check for reachable victories, not a player win-rate estimate.
"""
import json
import os
import sys
import tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
HOOK = '  // An example dungeon sits behind'
BOT = r"""
window.testStrategy = ([strategy,difficulty,initialSeed])=>{
  const dismiss = () => {
    for(let i=0;i<20 && modalKind;i++) closeModal();
    if (modalKind) throw Error('Modal stuck: '+modalKind);
  };
  dismiss();
  userStarted=true;
  const prior = Math.random;
  let seed=initialSeed;
  Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  try {
    Object.assign(window.YD,{mode:'auto',difficulty,demo:false});
    newRun(false);
    const logs=[];
    const types=strategy==='fort' ? ['goblin','spikes','goblin','arrows'] :
      ['arrows','spikes','arrows','goblin','arrows','spikes'];
    const priority=['regrow','crystal','secondheart','essence','bank','heavycrystal','curse',
      'stoneheart','bloodcredit','monster','pack','warden','tithe','heartbeat','arrows',
      'spikes','rhythm','echo','tempered'];
    const score = id => priority.includes(id) ? priority.indexOf(id) :
      !id || ['glass','overload','pact'].includes(id) ? 1000 : UPG[id]?.kind==='instant' ? 90 : 80;
    const pickOffer = ids => ids.map((id,i)=>({i,s:score(id)}))
      .sort((a,b)=>a.s-b.s).find(e=>e.s<1000)?.i;
    for(let n=1;n<=10;n++){
      dismiss();
      if(run.wave!==n || fl.phase!=='build') throw Error('Bad phase '+n);
      // Spend the offers awarded by ordinary wave play. No profile grants.
      for(let j=0;j<4;j++) {
        const offer=heartOffer();
        if(!offer)break;
        const i=pickOffer(offer.ids);
        if(i==null)break;
        heartTake(i);
      }
      for(let j=0;j<3 && run.freePicks;j++){
        const i=pickOffer(run.shop.ids);
        if(i==null)break;
        shopBuy(i);
      }
      const path=shortestPath();
      if(!run.oneHeart && run.crystals<run.maxCrystals && fl.essence>=crystalCost())buyCrystal();
      if(run.oneHeart && (run.crystals!==1 || run.maxCrystals!==1))throw Error('Crystal changed before combat');
      const reserve=n===1 ? 0 : Math.min(14,Math.ceil(hungerNeed(n)*.12));
      const upgrade=()=>{
        // Prioritise the previous wave's high scorers and then the build order.
        const items=[...fl.items.values()].filter(it=>ACTIVE[it.type] && it.lvl<3)
          .sort((a,b)=>((b.lp||0)-(a.lp||0))||(types.indexOf(a.type)-types.indexOf(b.type)));
        for(const t of items) {
          if(fl.essence>=reserve+upgCost(t))upgradeItem(t,t.type==='arrows'?'B':'A');
        }
      };
      if(n>1)upgrade();
      for(let i=0;i<12;i++){
        const type=types[i%types.length];
        if(fl.essence<reserve+costOf(type))continue;
        // Spread the earliest investments along the path.
        const fraction=[.85,.4,.65][i%3];
        const spot=startTrapSpot(type,path,Math.max(0,fraction-.4),fraction);
        if(spot)tryPlace(type,...spot);
        if(n===1 && i===2)upgrade();
      }
      upgrade();
      dismiss();
      const stock=Math.round(fl.essence);
      if(stock<0) throw Error('Negative funds');
      startWave();
      for(let t=0;t<12000;t++){
        realNow+=.05;
        step(.05);
        if(fl.check || fl.stats.autoCrits)throw Error('Unexpected Auto crit or check');
        if(fl.ending!==null && (fl.ending-=.05)<=0){fl.ending=null;break;}
      }
      if(fl.time>=599)throw Error('Timeout '+n);
      finishWave();
      if(!Number.isFinite(run.essence) || !Number.isFinite(run.total)) throw Error('Invalid totals');
      logs.push({wave:run.wave,sec:Math.round(fl.time),kills:fl.stats.kills,
        score:Math.round(fl.score),crystals:run.crystals,stock,hungerLoss:fl.stats.starved||fl.stats.hungerAte||0,
        thefts:fl.stats.crystalTaken,provided:Math.round(fl.fed),needed:fl.needNow});
      if(run.starved || run.crystals<=0 || n===10)break;
      dismiss();
      afterSummary();
      particles.length=floats.length=orbs.length=0;
    }
    return {strategy,difficulty,seed:initialSeed,last:run.wave,oneHeart:!!run.oneHeart,win:!!run.won,logs};
  } finally { Math.random=prior; }
};
"""

def test(seeds=1):
    game=(ROOT/'index.html').read_text(encoding='utf8')
    assert game.count(HOOK)==1
    with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
        file=Path(work)/'index.html'
        file.write_text(game.replace(HOOK,BOT+HOOK), encoding='utf8')
        browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'), args=['--no-sandbox'])
        page=browser.new_page()
        errors=[]
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.goto(file.as_uri())
        assert not errors, errors
        for seed in range(7110,7110+seeds):
            for difficulty in ('easy','normal'):
                for strategy in ('fort','line'):
                    result=page.evaluate('window.testStrategy',[strategy,difficulty,seed])
                    assert not errors, errors
                    print(json.dumps(result), flush=True)
        browser.close()

if __name__=='__main__':
    test(int(sys.argv[1]) if len(sys.argv)>1 else 1)
