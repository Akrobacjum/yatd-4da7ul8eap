"""Regression checks for combat, inter-wave state and the build purse."""
import os
import tempfile
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
HOOK = '  // An example dungeon sits behind'
TEST = r"""
window.raidInvariants = () => {
  const checks = {};
  const expect = (name, value) => { checks[name] = !!value; };
  const first = type => [...fl.items.values()].find(i => i.type === type);
  const dismiss = () => { for (let i=0; modalKind && i<15; ++i) closeModal(); };
  const prev = Math.random;
  let seed = 7110;
  Math.random = () => ((seed = (Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  function begin() {
    dismiss();
    userStarted = true;
    Object.assign(window.YD, { mode: 'auto', demo: false });
    newRun(false); dismiss();
    fl.essence = 500;
  }
  function place(type, room = null) {
    run.unlocked.add(type);
    const tile = fl.rooms.filter(r => r.kind === 'room' && (room == null || room === r.id))
      .flatMap(r => r.tiles).find(t => canPlace(type, ...t));
    if (!tile || !tryPlace(type, ...tile)) throw Error('Could not place '+type);
    return first(type);
  }
  function hero() {
    step(.05);
    const h = alive()[0];
    if (!h) throw Error('Missing hero');
    return h;
  }
  try {
    begin();
    const trap = place('bait'), imp = place('imp'), box = place('musicbox'), bats = place('bats');
    startWave();
    const h1 = hero();
    fl.time = 70;
    expect('bait triggered', baitBite(h1, trap));
    expect('bait still cooling in same wave', !baitBite(h1, trap));
    imp.blinkCd = fl.time + 2;
    box.playUntil = fl.time + 4;
    bats.batT = fl.time + 2; bats.batTgt = h1;
    ++run.wave; startBuild(); dismiss(); startWave();
    const h2 = hero();
    expect('bat target belongs to current wave', bats.batTgt !== h1);
    expect('bait re-armed for next party', baitBite(h2, first('bait')));
    const rand = Math.random;
    Math.random = () => 0;
    const hp = imp.hp;
    hurtMonster(imp, 1, null);
    Math.random = rand;
    expect('imp blink available in next wave', imp.hp === hp && imp.blinkCd === fl.time+2);
    expect('music box idle before first trigger', !(box.playUntil > fl.time));

    begin();
    // Some legal heart rooms have no free monster slot. Use the first
    // generated layout that admits the required warden in that room.
    for(let i=0;i<20;i++){
      run.unlocked.add('goblin');
      if(fl.rooms[fl.heart.room].tiles.some(t=>canPlace('goblin',...t)))break;
      begin();
    }
    const g = place('goblin', fl.heart.room);
    run.unlocked.add('r_crypt');
    const mark = toolMarkers('r_crypt').find(m => m.room === fl.rooms[fl.heart.room].key);
    if (!applyTool(mark)) throw Error('Cannot apply crypt');
    run.deck.push('warden'); recomputeMods();
    const base = g.max;
    startWave();
    expect('warden and crypt stack', mods.warden > 0 && g.hp === Math.round(Math.round(base*(1+mods.warden))*1.25));
    ++run.wave; startBuild();
    expect('temporary HP never added to base', g.hp === base && g.max === base);

    begin(); startWave();
    const h = hero();
    h.pastEntry = true; h.inv = []; h.shield = 500;
    h.hp = h.max * .34;
    const before = h.hp;
    damage(h, h.max * .04, {type:'goblin'});
    expect('fully blocked hit gives no trauma', h.hp === before && !h.trauma.pierce);
    h.hp = 1; h.shield = 500;
    const old = bt('goblin').passiveDmg;
    fl.bRooms.acid.add(h.room);
    damage(h, 35, {type:'goblin'});
    expect('lethal acid hit counts actual lost HP and shield', h.dead && h.shield > 0 &&
      Math.abs(bt('goblin').passiveDmg - old - (501-h.shield)) < 1e-6);

    begin();
    place('goblin');
    if (!undoStack.length) throw Error('Missing build undo');
    expect('cancelled offering preserves undo', ofiara(0) === 0 && undoStack.length);
    const purse = fl.essence;
    const paid = ofiara(5);
    undo();
    expect('undo cannot refund an offering', paid === 5 && fl.essence === purse-paid && run.ofiaraN === 5);
    return checks;
  } finally { Math.random = prev; }
};
"""

def test():
    game = (ROOT / 'index.html').read_text(encoding='utf-8')
    assert game.count(HOOK) == 1
    with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
        page_file = Path(work) / 'index.html'
        page_file.write_text(game.replace(HOOK, TEST+HOOK), encoding='utf-8')
        browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'), args=['--no-sandbox'])
        page = browser.new_page()
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.route('https://**/*',lambda route:route.abort())
        page.goto(page_file.as_uri())
        checks = page.evaluate('raidInvariants()')
        browser.close()
        assert not errors, errors
        assert all(checks.values()), [name for name, ok in checks.items() if not ok]
        print('PASS', len(checks), 'raid invariants')

if __name__ == '__main__':
    test()
