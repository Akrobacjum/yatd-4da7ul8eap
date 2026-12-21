"""Combat route and UI checks against a temporary copy of the offline build.
Examples: python build.py && python qa/combat.py
Set CHROMIUM to a system Chromium path if needed.
"""
import os
import tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT = Path(__file__).resolve().parents[1]
HOOK = '  // An example dungeon sits behind'
CHECK = r"""
window.testCombat = () => {
  const expect = (x,k) => {if (!x) throw Error(k)};
  function dismiss() {
    for(let i=0; modalKind && i<15;i++) closeModal();
    expect(!modalKind, 'modal left open');
  }
  function begin(style) {
    dismiss();
    userStarted = true;
    window.YD.mode = style;
    newRun(false);
    dismiss();
    expect(combatMode()===style, 'build view '+style);
    startWave();
    expect(!document.getElementById('pulse-bar'), 'no active power HUD');
    for(let i = 0; i < 38; i++) step(.05);
    expect(fl.gateOpen && alive().length > 0, 'party arrived');
    combatUI();
  }
  function attack() {
    // Force a hero into the trigger zone so map RNG cannot hide the test.
    const it = Array.from(fl.items.values()).find(i => i.type==='spikes');
    expect(it, 'seed spikes');
    for (const i of fl.items.values()) if (i!==it) i.cd=30;
    const h = alive()[0]; h.hp=100000;
    h.x=h.tx=it.x; h.y=h.ty=it.y;
    it.cd=0; it.disabled=false; it.jamUntil=-1;
    const before = h.hp;
    checkTick();
    return before - h.hp;
  }
  begin('classic');
  attack();
  expect(fl.check,'classic check');
  resolveCheck((fl.check.r0+fl.check.r1)/2);
  expect(fl.stats.checkCrit===1 && !fl.stats.autoFires,'manual crit');
  begin('auto');
  ff=true;
  const autoFire = fire;
  const strengths = [];
  fire = (item, power, opt) => { strengths.push(power); return autoFire(item,power,opt); };
  try { for(let i=0;i<8;i++) attack(); } finally { fire=autoFire; }
  expect(!fl.check && fl.stats.autoFires===8 && !fl.stats.autoCrits, 'auto cadence');
  expect(strengths.length===8 && strengths.every(x=>x===1),'auto activation power '+strengths);
  for (const code of ['KeyX','KeyC']) document.dispatchEvent(new KeyboardEvent('keydown',{code,bubbles:true}));
  expect(!fl.stats.pulseUses && !fl.furyUntil && !fl.bindUntil, 'removed shortcuts');
  ff=false;
  const h=alive()[0];
  expect(h.stamina>0 && h.stamina<=h.staminaMax,'resource on spawn');
  h.stamina = 10.25; h.rations = h.tonics = 0;
  expect(ydSaveRaid(),'save mid-raid');
  const id=h.id;
  window.YD.mode='classic';
  expect(resumeRun() && paused && combatMode()==='auto','resume mode');
  expect(byId(id).stamina===10.25 && !byId(id).rations && !byId(id).tonics,'spent supplies remain spent');
  setTrayOpen(false); combatUI(); ydClearRaid();
  expect(loadSave().run.yd.mode==='auto','saved mode');
  return ['Manual crit', strengths.length+' normal Auto hits', 'save restored'];
};
"""
def test():
    game = (ROOT/'index.html').read_text(encoding='utf8')
    assert game.count(HOOK)==1
    with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
        file = Path(work)/'index.html'
        file.write_text(game.replace(HOOK,CHECK+HOOK),encoding='utf8')
        b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--no-sandbox'])
        for lang,w,h in [('pl-PL',320,640),('en-US',390,844),('pl-PL',1280,720),('en-US',844,390)]:
            errs=[]
            page=b.new_page(locale=lang, viewport={'width':w,'height':h},has_touch=w<900)
            page.on('pageerror',lambda e: errs.append(str(e)))
            page.goto(file.as_uri())
            assert not errs,errs
            print(lang,w,h,page.evaluate('testCombat()'))
            page.wait_for_timeout(850)
            if os.environ.get('SHOT'):
                page.screenshot(path='/tmp/combat'+str(w)+'.png')
            assert not errs,errs
            page.close()
        b.close()
if __name__=='__main__':test()
