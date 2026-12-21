"""Integration checks for permanent progression in a temporary game bundle.
Run after python build.py. Treasury and wave fixtures never enter player data.
"""
from pathlib import Path
import tempfile, os
from playwright.sync_api import sync_playwright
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
      assert(fl.phase === 'summary' && saved.stage === 'summary' && saved.run.wave === run.wave,'missing summary w'+run.wave);
      dismiss();
    };
    const catalog=()=>ydStore().catalog;
    const rotating = () => {
      const {daily,weekly}=ydStore();
      return [...daily.quests,...weekly.quests].reduce((sum,q)=>sum+(q.done?q.reward:0),0);
    };
    assert(!userStarted && ydProgress().bestWave===0, 'preview credited');
    assert(ydStore().coins===0 && ydStore().premium===0 && ydStore().runs===0,'new wallet');
    assert(catalog().filter(o=>o.owned).length===5, 'starter inventory');
    assert(['spikes','arrows','goblin','loot','crate','dig','tunnel','move','expand','upgrade','demolish'].every(ydOwned), 'missing starter');
    assert(!ydBuy('archer').ok && !ydBuy('bogus').ok && !ydBuy('goblin').ok,'invalid purchase');
    assert(!catalog().some(o=>o.id==='k_spider'), 'incompatible lair offered');
    assert(!UPGRADES.some(u=>u.kind==='unlock'), 'legacy item card');
    start({mode:'pulse',difficulty:'normal',demo:true});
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
        assert(before===6 && run.ydCoins===6 && run.ydWaveCoins===6 && run.ydQuests.length===1,'first payday');
        assert(ydStore().quests[0].done && !ydBuy('web').ok, 'quest or live purchase');
        ydProfiles.clear();
        ydHeldWave();
        assert(ydProgress().coins===before && run.ydWaveCoins===0 && run.ydCoins===6, 'duplicate payment after reload');
      }
      if (i===5) assert(resumeRun(),'demo resume');
      else afterSummary();
      if (i<5) assert(run.wave===i+1, 'demo progression');
    }
    assert(run.over && run.demoDone && run.wave===5 && run.result==='demo' && !run.won && !loadSave(), 'demo stop');
    assert(ydProgress().wins===0 && ydProgress().coins===32+rotating() && ydProgress().bestWave===5, 'demo accounting');
    assert(ydBuy('web').ok && !ydBuy('web').ok && ydProgress().coins===19+rotating(), 'purchase deducted twice');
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
    const diff = ydDifficulties().map(d=>{
      start({difficulty:d.id});
      return [run.essence,makeHero('warrior',5,4,new Set()).hp,hungerNeed(2)];
    });
    assert(diff[0][0]>diff[1][0] && diff[1][0]>diff[2][0], 'starting budget');
    for (let j=1;j<=2;j++) assert(diff[0][j]<diff[1][j] && diff[1][j]<diff[2][j],'enemy/hunger difficulty');
    start({difficulty:'normal',demo:false});
    for (let i=1;i<=11;i++) {
      assert(run.wave===i,'full progression '+i);
      if (i===8) assert(run.next.some(h=>h.nemesis), 'wave 8');
      if (i===10) assert(run.next.some(h=>h.boss==='final'), 'wave 10');
      clear();
      if (i===10) {
        assert(fl.stats.keepBonus===5 && run.ydQuests.some(q=>q.endsWith(' +5')), 'finale bonus');
        const coins=ydProgress().coins;
        ydHeldWave();
        assert(ydProgress().coins===coins && !run.ydWaveCoins, 'finale double payment');
        run.victoryDone=true;
      }
      afterSummary();
    }
    const p = ydProgress();
    assert(!run.over && run.won && run.wave===12 && p.wins===1 && p.bestWave===11 && p.coins===83+rotating(),'endless');
    assert(ydStore().quests.filter(q=>q.done).length===3 && p.runs===1,'victory quests');
    let prior=rotating();
    start({difficulty:'hard'});
    fl.stats.kills=6; fl.stats.scared=2; ydHeldWave();
    assert(run.ydWaveCoins===4+rotating()-prior && ydStore().quests.find(q=>q.id==='kills').progress===6, 'quest progress');
    start({difficulty:'normal'});
    prior=rotating();
    fl.stats.kills=4; fl.stats.scared=3; ydHeldWave();
    const done=ydStore().quests.filter(q=>q.done).map(q=>q.id);
    // Three heroes fled in the last wave, paying the new single-wave record too.
    assert(run.ydWaveCoins===19+5+rotating()-prior && done.join(',')==='first,kills,champion,panic,win,c_eviction', 'cumulative quests');
    start({difficulty:'normal'});
    run.crystals=0; ydHeldWave();
    assert(run.ydWaveCoins===0 && ydProgress().coins===106+5+rotating(),'repeated loss farming');
    start({difficulty:'normal'});
    prior=rotating();
    run.wave=RUN_WAVES; run.won=true; fl.crystalLost=true; ydHeldWave();
    assert(run.ydWaveCoins===11+rotating()-prior && !fl.stats.keepBonus,'no bonus if crystal stolen');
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
      ydReadProfile().halls.push('mirrors');ydReadProfile().coins=10;
      assert(ydBuy('portrait').ok && !ydStore().persistent && ydOwned('portrait'), 'in-memory fallback');
    } finally { Storage.prototype.setItem=setItem; window.YD.demo=false; }
    return {diff,all,price};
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
