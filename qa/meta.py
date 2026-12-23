"""Integration checks for permanent progression in a temporary game bundle.
Run after python build.py. Treasury and wave fixtures never enter player data.
"""
from pathlib import Path
import tempfile, os
from playwright.sync_api import sync_playwright
import local_play  # keeps the storage of a file:// page over a reload
ROOT = Path(__file__).resolve().parents[1]
env = '''
  window.metaCheck = () => {
    const assert = (ok, message) => {if (!ok) throw Error(message)};
    function dismiss() {
      let i=0;
      while(modalKind && i++ < 15) closeModal();
      assert(!modalKind, 'could not close modal');
    }
    const start = o => {dismiss(); Object.assign(window.YD,o); userStarted=true; newRun(false);};
    const clear = () => {
      dismiss();
      fl.essence = 5000;
      startWave();
      for (let k=0;k<15;k++) step(0.06);
      finishWave();
      const saved=loadSave();
      if(run.demoDone)assert(run.over && modalKind==='end' && $('#card').dataset.outcome==='demo' && !saved,'direct demo ending');
      else assert(fl.phase === 'summary' && saved.stage === 'summary' && saved.run.wave === run.wave,'missing summary w'+run.wave);
      dismiss();
    };
    const catalog=()=>ydStore().catalog;
    // Keep exact 1.35.3 milestone checks separate from the new career tracks.
    const ready = () => ydStore().quests.slice(0,75).filter(q=>q.ready).map(q=>q.id);
    const unclaimed=ydReportRewards({
      quests:[{reward:3,ready:true},{reward:12,done:true},{reward:0,ruby:true,ready:true}],daily:{quests:[]},weekly:{quests:[{reward:9,ready:true}]},
      pending:[{ready:true,reward:7},{ready:true,ruby:true,reward:0}],bonusReady:true
    });
    assert(unclaimed.amount===19 && unclaimed.rubies===3 && unclaimed.jobs.length===6,'pending rewards are not treasury deposits');
    assert(!userStarted && ydProgress().bestWave===0, 'preview credited');
    assert(ydStore().coins===0 && ydStore().premium===0 && ydStore().runs===0,'new wallet');
    assert(catalog().filter(o=>o.owned).length===5, 'starter inventory');
    assert(['spikes','arrows','goblin','loot','crate','dig','tunnel','move','expand','upgrade','demolish'].every(ydOwned), 'missing starter');
    assert(!ydBuy('archer').ok && !ydBuy('bogus').ok && !ydBuy('goblin').ok,'invalid purchase');
    assert(!catalog().some(o=>o.id==='k_spider'), 'incompatible lair offered');
    assert(!UPGRADES.some(u=>u.kind==='unlock'), 'legacy item card');
    start({mode:'pulse',demo:true});
    assert(!('origin' in run.yd) && run.yd.mode==='auto', 'obsolete run option');
    assert(!ydCardVisible(UPG.gambler) && !ydCardVisible(UPG.heartmem),'manual-only cards');
    for(let i=0;i<80;i++) {
      const rune = runeRoll();
      assert(rune && FAMILIES[rune].items.some(x=>run.unlocked.has(x)), 'locked family');
      assert(shopRoll().every(id=>reqOk(UPG[id])),'incompatible card offered');
    }
    for (let i=1;i<=5;i++) {
      assert(run.wave===i && fl.phase==='build','demo wave '+i);
      assert(!run.unlocked.has('web') && run.unlocked.size===11,'kit changed in-run');
      if (i===5) assert(run.next.some(h=>h.boss==='champion'),'no champion');
      clear();
      const before = ydStore().coins;
      if (i===1) {
        assert(before===4 && run.ydCoins===4 && run.ydWaveCoins===4,'first payday');
        assert(ready().includes('first') && !ydBuy('web').ok, 'quest or live purchase');
        ydProfiles.clear();
        ydHeldWave();
        assert(ydProgress().coins===before && run.ydWaveCoins===0 && run.ydCoins===4 && ready().includes('first'), 'duplicate payment after reload');
      }
      if (i===5) assert(!resumeRun(),'demo cannot be replayed after finishing');
      else afterSummary();
      if (i<5) assert(run.wave===i+1, 'demo progression');
    }
    assert(run.over && run.demoDone && run.wave===5 && run.result==='demo' && !run.won && !loadSave(), 'demo stop');
    assert(ydProgress().wins===0 && ydProgress().coins===24 && ready().includes('champion') && ydProgress().bestWave===5, 'demo accounting');
    const payday=ydStore().quests.find(q=>q.id==='first');
    const receipt=ydClaimQuest(payday.period,payday.id);
    assert(receipt.ok && receipt.coins===3 && !ready().includes('first') && ydProgress().coins===27,'manual payday');
    assert(!ydClaimQuest(payday.period,payday.id).ok && ydProgress().coins===27,'no duplicate payday');
    assert(ydBuy('web').ok && !ydBuy('web').ok && ydProgress().coins===11, 'purchase deducted twice');
    // Subsequent purchases assume a returning office with additional earnings.
    ydReadProfile().coins+=60;
    assert(catalog().some(o=>o.id==='k_spider') && ydBuy('k_spider').ok, 'lair not offered');
    ydProfiles.clear();
    assert(ydOwned('web') && ydOwned('k_spider'),'purchase not saved');
    start({mode:'classic',demo:true});
    assert(run.unlocked.has('web') && run.unlocked.has('k_spider') && !run.unlocked.has('spider'), 'wrong kit');
    assert(ydCardVisible(UPG.gambler) && ydCardVisible(UPG.heartmem) && ydCardVisible(UPG.sticky), 'manual cards');
    assert(saveRun('build'),'could not save');
    userStarted=false;
    assert(ydBuy('archer').ok,'office unavailable');
    userStarted=true;
    assert(resumeRun() && !run.unlocked.has('archer') && ydOwned('archer'),'resume leaked future purchases');
    start({mode:'auto',demo:false});
    assert(ydProgress().coins===0 && !ydOwned('web') && !ydOwned('archer'), 'demo leaked into full game');
    for (let i=1;i<=11;i++) {
      assert(run.wave===i,'full progression '+i);
      if (i===8) assert(run.next.some(h=>h.nemesis), 'wave 8');
      if (i===10) assert(run.next.some(h=>h.boss==='final'), 'wave 10');
      clear();
      if (i===10) {
        assert(fl.stats.runBonus===10 && run.ydQuests.some(q=>q.endsWith(' +10')), 'run bonus');
        assert(fl.stats.keepBonus===5 && run.ydQuests.some(q=>q.endsWith(' +5')), 'finale bonus');
        const coins=ydProgress().coins;
        ydHeldWave();
        assert(ydProgress().coins===coins && !run.ydWaveCoins, 'finale double payment');
        run.victoryDone=true;
      }
      afterSummary();
    }
    const p = ydProgress();
    assert(!run.over && run.won && run.wave===12 && p.wins===1 && p.bestWave===11 && p.coins===71,'endless');
    assert(ready().length===4 && p.runs===1,'victory quests');
    start({});
    fl.stats.tormented=6; fl.stats.scared=2; ydHeldWave();
    assert(run.ydWaveCoins===4 && ydStore().quests.find(q=>q.id==='kills').progress===6, 'quest progress');
    start({});
    fl.stats.tormented=4; fl.stats.scared=3; ydHeldWave();
    // A single-wave record also becomes eligible for manual collection.
    assert(run.ydWaveCoins===4 && ready().join(',')==='first,kills,champion,panic,win,c_eviction,c_hard', 'cumulative quests');
    start({});
    run.crystals=0; ydHeldWave();
    assert(run.ydWaveCoins===0 && ydProgress().coins===79,'repeated loss farming');
    start({});
    run.wave=RUN_WAVES; run.won=true; fl.crystalLost=true; ydHeldWave();
    assert(run.ydWaveCoins===22 && fl.stats.runBonus===10 && !fl.stats.keepBonus,'no bonus if the Heart is stolen');
    userStarted=false;
    const all=YD_STOCK.length, price=YD_STOCK.reduce((s,o)=>s+o.price,0);
    assert(new Set(YD_STOCK.map(o=>o.id)).size===all && all===ydStore().total, 'catalog duplicates');
    assert(YD_STOCK.every(o=>o.name && o.desc && Number.isSafeInteger(o.price)), 'bad catalog data');
    // Purchase each remaining item, including all newly visible lairs.
    const permits=ydHallPlans.filter(h=>h.price>0&&h.wing!=='club'&&!ydReadProfile().halls.includes(h.theme));
    ydReadProfile().coins=price+permits.reduce((v,p)=>v+p.price,0);
    for(const h of permits)assert(ydBuyHall(h.theme).ok,'buy room '+h.theme);
    for(let i=0;i<all;i++) {
      const item=catalog().find(o=>!o.owned);
      if (!item) break;
      assert(ydBuy(item.id).ok,'bad purchase '+item.id);
    }
    ydProfiles.clear();
    assert(catalog().length===all && catalog().every(o=>o.owned) && ydProgress().coins===0,'incomplete collection');
    const setItem=Storage.prototype.setItem;
    try {
      Object.assign(window.YD,{demo:true});
      Storage.prototype.setItem=()=>{throw new Error('test storage quota')};
      ydReadProfile().halls.push('mirrors');ydReadProfile().coins=40;
      assert(ydBuy('portrait').ok && !ydStore().persistent && ydOwned('portrait'), 'in-memory fallback');
    } finally { Storage.prototype.setItem=setItem; window.YD.demo=false; }
    return {all,price};
  };
  window.metaReload = () => ydStore().catalog.every(o=>o.owned) && ydStore().coins===0;
'''
def test():
    game = (ROOT/'index.html').read_text(encoding='utf8')
    hook = '  // An example dungeon sits behind'
    assert game.count(hook)==1
    with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
        pagefile = Path(work)/'index.html'
        pagefile.write_text(game.replace(hook,env+hook),encoding='utf8')
        b = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--no-sandbox'])
        for lang in ['en-US','pl-PL']:
            errors=[]
            page=b.new_page(locale=lang,viewport={'width':390,'height':844})
            page.on('pageerror',lambda e: errors.append(e.stack))
            page.goto(pagefile.as_uri())
            assert not errors,errors
            print(lang,page.evaluate('metaCheck()'))
            page.reload()
            assert page.evaluate('metaReload()')
            page.wait_for_timeout(70)
            assert not errors,errors
            page.close()
        b.close()
if __name__=='__main__':test()
