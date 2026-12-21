"""Small deterministic combat stress test, not a balance benchmark.
A bot builds spikes and goblins along the shortest path, upgrades without digging,
takes free cards and uses the starter kit. Never awards
itself money, HP or resources. Rolls Classic timing outcomes (20% crit / 65%
graze / 15% miss), no human reaction time. New file origin for safe local saves.
Run 'python build.py' first, then 'python qa/raid_sim.py 3' for 3 seeds per mode.
"""
import json, os, sys, tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT = Path(__file__).resolve().parents[1]
HOOK = '  // An example dungeon sits behind'
BOT = r"""
window.combatRun = ([mode, seed]) => {
  const prior = Math.random;
  Math.random = () => ((seed = (Math.imul(seed,1664525)+1013904223)>>>0) / 4294967296);
  const dismiss = () => {
    for(let i=0; modalKind && i<15;i++) closeModal();
    if (modalKind) throw Error('modal stuck: '+modalKind);
  };
  const waves=[];
  try {
    dismiss();
    userStarted = true;
    S.volume = S.music = 0;
    window.YD.mode = mode;
    newRun(false);
    for(let w=1;w<=10;w++){
      dismiss();
      if (fl.phase !== 'build' || run.wave!==w) throw Error('reserve wave '+w);
      if (heartOffer()) heartTake(0);
      if (run.freePicks) {
        for(const [i,id] of run.shop.ids.entries()) {
          if (run.freePicks && UPG[id]?.kind==='card') shopBuy(i);
        }
      }
      const path=shortestPath();
      for (const [x,y] of path.slice(1)) {
        const type = fl.items.size % 3 ? 'spikes' : 'goblin';
        if (fl.essence >= costOf(type) && canPlace(type,x,y)) tryPlace(type,x,y);
      }
      for(const it of fl.items.values()) if (ACTIVE[it.type] && fl.essence > 12) upgradeItem(it,'A');
      dismiss(); startWave();
      for(let t=0;t<9000;t++) {
        if (fl.check) {
          const c=fl.check, k=Math.random();
          resolveCheck(k<.2?(c.r0+c.r1)/2:k<.85?(c.g0+c.g1)/2:-1);
          clearCheck();
        }
        realNow+=.05; step(.05);
        if(fl.heroes.some(h=>!(0<=h.mana && h.mana<=h.manaMax && 0<=h.stamina && h.stamina<=h.staminaMax))) throw Error('hero resource out of range');
        if(mode==='auto' && (fl.check || fl.stats.autoCrits || fl.stats.checkCrit)) throw Error('manual action in Auto');
        if(fl.ending!==null) break;
      }
      if(fl.ending===null) throw Error('raid timeout '+w);
      finishWave();
      if(fl.phase!==(ydDefeated()?'over':'summary') || !Number.isFinite(run.essence) || !Number.isFinite(run.total)) throw Error('bad totals');
      waves.push({n:w,sec:Math.round(fl.time),kills:fl.stats.kills,score:Math.round(fl.score),crystals:run.crystals,checks:fl.stats.checkCrit||0,rations:fl.stats.rations||0,tonics:fl.stats.tonics||0,assists:fl.stats.goblinAssists||0});
      if(run.won || ydDefeated()) break;
      dismiss(); afterSummary();
      // Keep transient effects bounded during simulation without draw frames.
      particles.length=floats.length=orbs.length=0;
    }
    return {mode,win:!!run.won,waves};
  } finally { Math.random = prior; }
};
"""
def test(seeds=1):
    game=(ROOT/'index.html').read_text(encoding='utf8')
    assert game.count(HOOK)==1
    with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
        file=Path(work)/'index.html'
        file.write_text(game.replace(HOOK,BOT+HOOK),encoding='utf8')
        b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--no-sandbox'])
        page=b.new_page()
        errs=[]
        page.on('pageerror',lambda e: errs.append(str(e)))
        page.goto(file.as_uri())
        assert not errs,errs
        for seed in range(1,seeds+1):
            for mode in ('classic','auto'):
                result=page.evaluate('combatRun', [mode,seed])
                assert not errs,errs
                print(json.dumps(dict(seed=seed,**result)),flush=True)
        b.close()
if __name__=='__main__':test(int(sys.argv[1]) if len(sys.argv)>1 else 1)
