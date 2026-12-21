"""Offline recovery, purchases and telemetry. Uses an isolated browser profile."""
from pathlib import Path
import tempfile
import os
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
HOOK = '  // An example dungeon sits behind'
PROBE = """
  function sharingSession(){return 'qa-only'}
  window.cases = {
    read: async()=>{await ydCardCollectionReady;return ydCardCollection()},
    start(){
      const dismiss=()=>{ for(let i=0;i<16&&modalKind;i++) closeModal(); };
      dismiss(); userStarted=true; newRun(false); dismiss();
    },
    purchase(){
      const checks=[];
      function ok(v,label){if(!v)throw Error(label);checks.push(label)}
      const album=()=>ydCardCollection();
      const offer=(...ids)=>{run.shop={ids,rune:'mech',wave:run.wave,rerolls:0}};
      ok(!userStarted&&album().cards.length===0,'title has no discoveries');
      applyUpgrade(UPG.powder);
      ok(!album().cards.length,'title preview ignored');
      this.start();
      fl.essence=0;run.freePicks=0;
      offer('spikes','infusion','cooldown','walls');
      ok(shopBuy(0,'d')==='ess'&&runeBuy()==='ess','failed card and rune purchases');
      ok(!album().cards.length&&!Object.keys(album().runes).length,'offers not owned');
      fl.essence=80;
      ok(shopBuy(1,'s')==='hand'&&!album().cards.length,'invalid destination');
      ok(shopBuy(0,'d')==='ok'&&album().cards.join()==='spikes','paid card');
      ok(shopBuy(0,'d')==='no'&&album().cards.length===1,'cannot buy again');
      ok(shopBuy(2,'s')==='stash'&&album().cards.includes('cooldown'),'direct to stash');
      ok(shopBuy(1,'d')==='ok'&&album().cards.includes('infusion'),'instant');
      run.freePicks=1;
      ok(shopBuy(3,'d')==='ok'&&album().cards.includes('walls'),'free pick');
      offer('spikes','cooldown');
      ok(shopBuy(0,'d')==='fused'&&shopBuy(1,'d')==='fused','deck and stash fuse');
      ok(album().fused.length===2&&album().cards.length===4,'unique card count');
      sellCard(run.deck.indexOf('spikes'));sellStash(run.stash.indexOf('cooldown'));
      ok(!run.fused.length&&album().fused.length===2,'sale keeps stars');
      run.heartPicks=[{lv:1,regrow:false,ids:['heartmem','heartgrowth']}];
      ok(heartTake(0)==='ok'&&album().cards.includes('heartmem')&&!album().cards.includes('heartgrowth'),'selected gift only');
      run.heartPicks=[{lv:3,regrow:true,ids:['regrow','crystal']}];
      run.crystals=run.maxCrystals-1;
      ok(heartTake(0)==='ok'&&album().cards.includes('regrow')&&!album().cards.includes('crystal'),'instant gift');
      ok(runeBuy()==='ok'&&album().runes.mech===1,'rune');
      for(let i=1;i<RUNE_MAX;i++){
        run.shop.rune='mech';ok(runeBuy()==='ok'&&album().runes.mech===i+1,'rune level '+(i+1));
      }
      run.shop.rune='mech';
      ok(runeBuy()==='no'&&album().runes.mech===RUNE_MAX,'rune cap');
      const copy=album();copy.cards.splice(0);copy.runes.mech=0;
      ok(album().cards.length===6&&album().runes.mech===5,'snapshot isolated');
      const report=runSummary();
      ok(report.famLv.mech===5&&report.collectedFused.length===2&&report.heartCards.includes('heartmem'),'campaign report');
      const bad='not-a-game-code';
      const clean=ydCollectionReport({heartCards:[bad],stash:[bad],famLv:{mech:7,[bad]:1},collectedFused:[bad]});
      ok(!JSON.stringify(clean).includes(bad)&&!clean.famLv.mech,'report fields are whitelisted');
      ok(ydObserve('album',{action:'open'})&&ydObserve('skit',{room:'den',page:0}),'album and skit events');
      const packet=ydGameSnapshot();
      ok(packet.meta.collection.cards.length===6&&packet.meta.collection.runes.mech===5&&
         packet.run.collectedFused.length===2,'consented telemetry');
      this.start();fl.essence=20;offer('powder');runeBuy();
      ok(album().runes.mech===5&&run.famLv.mech===1&&!run.deck.length,'collection is permanent, buffs are not');
      run.ydBenchmark=true;applyUpgrade(UPG.powder);
      ok(!album().cards.includes('powder')&&runSummary().ydBenchmark,'benchmark ignored');
      return {checks:checks.length,total:YD_COLLECTIBLE.size,runes:Object.keys(FAMILIES).length};
    },
    async legacy(){
      await ydCardCollectionReady;
      const p=ydReadProfile();
      delete p.collectionImported;
      p.coins=38;p.earnedRubies=7;
      p.collection={cards:['walls','bad','__proto__','walls'],runes:{beast:2,undead:-2,imaginary:3}};
      ydSaveProfile(p,ydDemo);
      localStorage.setItem(SAVE_KEY,JSON.stringify({v:SAVE_VER,stage:'build',run:{
        yd:{demo:ydDemo},layout:{},deck:['spikes'],stash:['cooldown'],upgrades:['gift'],runes:['mech','mech'],
        famLv:{beast:1,green:3},sold:['heavy'],fused:['spikes'],shop:{ids:['arrows'],rune:'haunt'},
        heartPicks:[{ids:['crystal']}],waveDocs:[{summary:{heartPicks:[{took:'heartmem',offer:['crystal','heartmem']}]}}]
      }}));
      await reportWrite({format:'yatd-run',run:{runId:'past',at:'2026-03-15',deck:['fire'],sold:['powder'],
        upgrades:['infusion'],famLv:{beast:4},fused:['fire']},
        waves:[{upgrades:['gate']}],long:[{deck:['web']}]});
      await reportWrite({format:'yatd-run',run:{runId:'ignored',at:'2026-03-16',ydBenchmark:true,deck:['mimic']},
        waves:[{upgrades:['pact']}],long:[]});
    },
    wallet:()=>[ydReadProfile().coins,ydReadProfile().earnedRubies],
    demo(){
      this.start();applyUpgrade(UPG.pact);return ydCardCollection();
    }
  };
"""

def test():
    with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
        file = Path(work)/'index.html'
        browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--no-sandbox'])
        page = browser.new_page()
        errors = []
        page.on('pageerror',lambda e: errors.append(e.stack))
        page.on('request',lambda r: errors.append(r.url[:70]) if r.url.startswith('http') else None)
        def load(demo=False):
            spec=ROOT/('demo.html' if demo else 'index.html')
            raw=spec.read_text(encoding='utf8')
            assert raw.count(HOOK)==1
            file.write_text(raw.replace(HOOK,PROBE+HOOK),encoding='utf8')
            page.goto(file.as_uri())
            return page.evaluate('cases.read()')
        assert load()==dict(cards=[],fused=[],runes={})
        print(page.evaluate('cases.purchase()'))
        saved=load()
        assert len(saved['cards'])==6 and len(saved['fused'])==2 and saved['runes']=={'mech':5}
        assert load(True)==dict(cards=[],fused=[],runes={})
        assert page.evaluate('cases.demo()')['cards']==['pact']
        assert load()==saved
        page.evaluate('cases.legacy()')
        recovered=load()
        assert sorted(recovered['cards'])==sorted(['walls','spikes','cooldown','gift','heartmem','fire','infusion','gate','web']), recovered
        assert sorted(recovered['fused'])==['fire','spikes']
        assert recovered['runes']==dict(beast=4,green=3,mech=2)
        assert page.evaluate('cases.wallet()')==[38,7]
        assert load()==recovered and load(True)['cards']==['pact']
        assert not errors,errors
        print('full/demo isolated, indexed reports and checkpoint imported exactly once, wallet unchanged')
        browser.close()

if __name__=='__main__':test()
