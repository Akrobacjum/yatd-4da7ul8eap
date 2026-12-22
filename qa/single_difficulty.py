"""One ruleset for new games and real 1.35.1 build, summary and raid saves.

Build index.html first. Set YATD_PRESET_INDEX for an external 1.35.1 file.
All checkpoints and settings live in disposable browser profiles.
"""
import os
import tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
HOOK = '  // An example dungeon sits behind'
OLD = Path(os.environ.get('YATD_PRESET_INDEX', ROOT/'archiwum'/'1.35.1.html'))
COMMON = r"""
  const dismissTest=()=>{for(let i=0;i<20&&modalKind;i++)closeModal()};
  const raidState=()=>[fl.time,fl.score,fl.essence,hungerNeed(run.wave),
    fl.heroes.map(h=>[h.id,h.type,h.hp,h.max]),fl.queue.map(h=>[h.type,h.max])];
  const partyId=()=>JSON.stringify(run.next.map(h=>[h.nm,h.type,h.lvl,h.trait,h.inv]));
"""
BEFORE = COMMON + r"""
  window.preparePreset=(difficulty)=>{
    dismissTest();clearSave();userStarted=true;
    const mode=difficulty==='normal'?'auto':'classic';
    Object.assign(window.YD,{difficulty,mode});newRun(false);dismissTest();
    const stock=run.essence,warrior=makeHero('warrior',5,4,new Set()).hp;
    run.wave=8;startBuild();dismissTest();
    const readParty=()=>{
      // Ask the previous release for its own Hard HP with this exact party.
      const copy=localStorage.getItem(SAVE_KEY);
      run.yd.difficulty='hard';
      const health=run.next.map(h=>{
        const hp=makeHero(h.type,h.lvl,run.nextFor,new Set(),h.boss).max;
        return run.nextFor===8&&h.nemesis&&!h.returning?Math.round(hp*1.10):hp;
      });
      run.yd.difficulty=difficulty;
      return {copy,health,party:partyId(),purse:run.essence};
    };
    fl.essence=57.25;
    if(!saveRun('build'))throw Error('Missing 1.35.1 build');
    const build=readParty();
    startWave();
    for(let i=0;i<60&&!fl.heroes.length;i++)step(.05);
    if(!fl.heroes.length)throw Error('No active hero');
    fl.heroes[0].hp-=7;
    if(!ydSaveRaid())throw Error('Missing 1.35.1 raid');
    const raid={copy:localStorage.getItem(SAVE_KEY),packet:localStorage.getItem(YD_RAID_KEY),state:raidState()};
    fl.essence=1000;finishWave();
    const summary=readParty();
    return {difficulty,mode,stock,warrior,build,raid,summary};
  };
"""
AFTER = COMMON + r"""
  window.checkPreset=({old,reference})=>{
    const check=(v,msg)=>{if(!v)throw Error(old.difficulty+' '+msg)};
    const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
    const controls=()=>{
      const clean={mode:old.mode,demo:false};
      check(equal(run.yd,clean)&&equal(window.YD,clean),'controls');
      const report=runSummary();
      check(!('difficulty' in report)&&report.mode===old.mode,'report');
      check(Math.abs(mods.hungerK-1.2)<1e-6&&guildGuardPower(10)>0,'campaign rules');
    };
    const load=save=>{
      dismissTest();clearSave();
      localStorage.setItem(SAVE_KEY,save.copy);
      if(save.packet)localStorage.setItem(YD_RAID_KEY,save.packet);
      window.YD.mode=old.mode==='auto'?'classic':'auto';
      check(resumeRun(),'resume');controls();
    };
    const waiting=save=>{
      check(partyId()===save.party,'no reroll');
      check(run.next.every((h,i)=>h.hp===h.max&&Math.abs(h.max-raidEndurance(run.nextFor)*save.health[i])<=2),'waiting HP');
      check(run.next.every(h=>{
        const hp=partyHeroHp(h.type,levelStats(h.lvl).hp,run.nextFor,h.boss);
        return h.max===(run.nextFor===8&&h.nemesis&&!h.returning?ydInquisitorHp(hp):hp);
      }),'precise waiting HP');
      check(run.essence===save.purse,'purse');
    };
    dismissTest();clearSave();userStarted=true;
    localStorage.setItem(ydPrefs,JSON.stringify({mode:old.mode,difficulty:old.difficulty}));
    Object.assign(window.YD,ydRead());
    for(const tutorial of [true,false]){
      const card=el('div');ydSetup(card,tutorial);
      check(card.querySelectorAll('.yd-options button').length===2 &&
        card.querySelector('#yd-'+old.mode)?.getAttribute('aria-pressed')==='true' &&
        !/Trudność|Difficulty|Łatwy|Normalny|Trudny|\b(Easy|Normal|Hard)\b/.test(card.textContent),'setup');
    }
    newRun(false);controls();
    check(run.essence===reference.stock&&Math.abs(makeHero('warrior',5,4,new Set()).hp-reference.warrior*1.25)<=1,
      'starting purse and hero HP');
    check(hungerNeed(1)===0&&hungerNeed(2)===Math.round(hungerTab(2)*S.hungerK*1.2),'hunger');
    load(old.build);waiting(old.build);
    check(saveRun('build')&&!('difficulty' in loadSave().run.yd),'write migrated build');
    load({copy:localStorage.getItem(SAVE_KEY)});waiting(old.build);
    load(old.summary);waiting(old.summary);
    load(old.raid);
    check(fl.phase==='raid'&&paused&&equal(raidState(),old.raid.state),'live raid preserved');
    check(ydSaveRaid()&&resumeRun()&&equal(raidState(),old.raid.state),'second raid resume');
    controls();dismissTest();fl.essence=1000;finishWave();dismissTest();afterSummary();
    check(run.wave===9&&fl.phase==='build'&&hungerNeed(9)===hungerParts(9).need,'next wave');
    check(run.next.every(h=>h.max===makeHero(h.type,h.lvl,9,new Set(),h.boss).max),'next party');
  };
"""

def test():
    with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'), args=['--no-sandbox'])
        errors = []

        def page_for(path, fixture, lang):
            game = path.read_text(encoding='utf8')
            assert game.count(HOOK) == 1
            file = Path(work)/path.name
            file.write_text(game.replace(HOOK, fixture+HOOK), encoding='utf8')
            page = browser.new_page(locale=lang)
            page.on('pageerror', lambda error: errors.append(error.stack))
            page.goto(file.as_uri())
            assert not errors, errors
            return page

        before = page_for(OLD, BEFORE, 'pl')
        saves = [before.evaluate('preparePreset', d) for d in ('easy','normal','hard')]
        before.close()
        reference = {key:saves[-1][key] for key in ('stock','warrior')}
        for language in ('pl','en'):
            after = page_for(ROOT/'index.html', AFTER, language)
            for save in saves:
                after.evaluate('checkPreset', {'old':save, 'reference':reference})
                assert not errors, errors
                print(language, save['difficulty'], 'new, build, summary, live raid OK', flush=True)
            after.close()
        browser.close()

if __name__ == '__main__':
    test()
