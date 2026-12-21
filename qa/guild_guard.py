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
  run.yd.difficulty='hard';const top=guildGuardPower();check(top>0,'hard');
  run.yd.difficulty='normal';check(guildGuardPower()===top,'normal');
  run.wave=8;check(guildGuardPower()<top,'first drill');
  check(guildTrapGuard(h,'spikes')===1 && h.stamina===60,'first hit full');
  check(guildTrapGuard(h,'spikes')===1 && h.stamina===60,'same volley');
  // Give the disposable pre-wave checkpoint the same synthetic wave.
  run.wave=baseSave.run.wave;check(ydSaveRaid() && resumeRun(),'save party memory');
  run.wave=8;h=byId(id);fl.time+=1;
  check(fl.drills.has('spikes') && guildTrapGuard(h,'spikes')<1 && h.stamina===54,'restore and react');
  check(guildTrapGuard(h,'arrows')===1,'new trap type');
  h.state='fight';check(guildTrapGuard(h,'spikes')===1 && h.stamina===54,'pinned');
  h.state='walk';h.stamina=4;check(guildTrapGuard(h,'spikes')===1 && h.stamina===4,'low stamina');
  h.stamina=54;h.winded=true;check(guildTrapGuard(h,'spikes')===1 && h.stamina===54,'exhausted');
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
