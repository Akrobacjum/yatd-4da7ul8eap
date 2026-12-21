"""Campaign-only training, checkpoint, costs and counters. Uses a disposable browser."""
import os
import tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
HOOK = '  // An example dungeon sits behind'
TEST = r"""
window.testGuildGuard=()=>{
  const results=[];
  function check(v,k){if(!v)throw Error(k); results.push(k)}
  for(let i=0; modalKind && i<15;i++) closeModal();
  userStarted=true;
  Object.assign(window.YD,{mode:'auto',difficulty:'normal',demo:false});
  newRun(false);startWave();
  fl.queue=[];fl.gateOpen=true;fl.time=2;
  spawnHero(makeHero('warrior',8,1,new Set()));
  let h=fl.heroes.at(-1),id=h.id;
  Object.assign(h,{stamina:60,winded:false,inv:[],state:'walk',trait:null});
  const baseSave=loadSave();run.wave=7;check(!guildGuardPower(),'no early guard');
  run.wave=11;check(!guildGuardPower(),'endless unchanged');
  run.wave=10;run.yd.difficulty='easy';check(!guildGuardPower(),'easy unchanged');
  check([6,7,8,9,10,11].map(hungerTab).join()==='84,108,148,185,225,270','base curve before easy modifier');
  run.yd.difficulty='hard';const top=guildGuardPower();check(top>0,'hard');
  run.yd.difficulty='normal';check(guildGuardPower()===top,'normal');
  check([1,2,3,4,5,6,7,8,9,10,11].map(hungerTab).join()==='0,18,28,44,66,84,108,148,185,225,270','single-crystal hunger and endless');
  check(stealNeed()===6.5 && Math.abs(top-.18)<1e-6,'single-crystal extraction and drill');
  run.oneHeart=false;
  check([1,5,6,7,8,9,10,11].map(hungerTab).join()==='0,104,160,210,270,330,390,420','legacy campaign hunger and endless');
  check(stealNeed()===5 && Math.abs(guildGuardPower()-.3)<1e-6,'legacy extraction and drill');
  run.oneHeart=true;
  run.yd.demo=true;check(!guildGuardPower() && hungerTab(8)===230,'demo unchanged');run.yd.demo=false;
  run.wave=8;check(guildGuardPower()<top,'first drill');
  check(guildTrapGuard(h,'spikes')===1 && h.stamina===60,'first hit full');
  check(guildTrapGuard(h,'spikes')===1 && h.stamina===60,'same volley');
  // Give the disposable pre-wave checkpoint the same synthetic wave.
  run.wave=baseSave.run.wave;check(ydSaveRaid() && resumeRun(),'save party memory');
  run.wave=8;h=byId(id);fl.time+=1;
  check(fl.drills.has('spikes') && Math.abs(guildTrapGuard(h,'spikes')-.74)<1e-6 && h.stamina===54 && fl.stats.guildReads===1,'restore and predict');
  check(guildTrapGuard(h,'arrows')===1,'new trap type');
  h.state='fight';check(guildTrapGuard(h,'spikes')===1 && h.stamina===54,'pinned');
  h.state='walk';h.stamina=4;check(guildTrapGuard(h,'spikes')===1 && h.stamina===4,'low stamina');
  h.stamina=54;h.winded=true;check(guildTrapGuard(h,'spikes')===1 && h.stamina===54,'exhausted');
  h.winded=false;fl.time+=5;
  check(Math.abs(guildTrapGuard(h,'spikes')-.94)<1e-6,'expired pattern');
  check(Math.abs(guildTrapGuard(h,'arrows')-.94)<1e-6,'mixing traps');
  damage(h,1,{kind:'monster',type:'goblin'});
  const before=h.stamina;
  fl.time+=2.99;
  check(guildTrapGuard(h,'arrows')===1 && h.stamina===before,'monster distracts without draining stamina');
  fl.time+=.02;
  check(guildTrapGuard(h,'arrows')<1 && h.stamina===before-6,'guard recovers');
  return results;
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
        print(page.evaluate('window.testGuildGuard()'))
        assert not errors, errors
        browser.close()

if __name__ == '__main__':
    test()
