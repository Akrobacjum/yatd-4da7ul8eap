"""Inject checks only into an isolated copy of the packaged HTML."""
import os, tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright

script = r"""
  window.snapTest = {
    begin(mode, late = false, guide = false) {
      const dismiss = () => { while (modalKind) closeModal(); };
      dismiss(); userStarted = true;
      Object.assign(window.YD,{mode, origin:"fire", difficulty:"normal"});
      newRun(guide); dismiss();
      if (late) {
        while (run.wave < 10) {
          fl.essence = 5000; startWave();
          for (let i=0;i<15;i++) step(.05);
          finishWave(); dismiss(); afterSummary(); dismiss();
        }
      }
      startWave();
      for (let i=0;i<60;i++) step(.05);
      if (mode === "classic") {
        for (let i=0;i<900 && !fl.check && fl.ending===null;i++) step(.05);
      }
      window.yatdSuspend();
      if (!ydRaidAvailable(loadSave())) throw Error("No saved raid");
      userStarted=false; // don't overwrite this checkpoint on pagehide
      return this.state();
    },
    state() {
      const c=fl.check;
      return {id:run.id, wave:run.wave, time:fl.time, mode:combatMode(),
        phase:fl.phase, paused, stamina:fl.heroes[0].stamina, size:localStorage.getItem(YD_RAID_KEY)?.length,
        grid:[WW, WH], hp:fl.heroes.map(h=>h.hp), check: c?.shape || null,
        locks:c?.lock.get(c.it)?.map(h=>h.id), pos:fl.heroes.map(h=>[h.x,h.y]),
        items:[...fl.items.keys()], gold:fl.essence, guide:run.tut};
    },
    restore(corrupt = false) {
      if (corrupt) {
        const packet = JSON.parse(localStorage.getItem(YD_RAID_KEY));
        if (corrupt === 'wave') packet.wave++;
        if (corrupt === 'id') packet.id += '_other';
        if (corrupt === 'build') packet.at--;
        if (corrupt === 'reference') packet.nodes[0][1][0][1] = [packet.nodes.length + 1];
        localStorage.setItem(YD_RAID_KEY, corrupt === 'syntax' ? '{bad' : JSON.stringify(packet));
      }
      closeModal(); userStarted=true;
      if (!resumeRun()) throw Error("No base save");
      if (corrupt) return fl.phase;
      if (fl.items !== run.items || !(run.layout.cells instanceof Map) ||
          !(run.unlocked instanceof Set) || !(fl.known instanceof Uint8Array) ||
          !(fl.danger instanceof Float32Array)) throw Error("Broken references");
      if (fl.check && (![...fl.items.values()].includes(fl.check.it) ||
        !fl.check.lock.has(fl.check.it) || !fl.check.lock.get(fl.check.it).every(h => fl.heroes.includes(h)))) throw Error("Broken target lock");
      return this.state();
    },
    play() {
      setTrayOpen(false);
      if (paused) throw Error("Still paused");
      for (let i=0;i<150 && fl.ending===null;i++) {
        if (fl.check) {resolveCheck(fl.check.g0 + .01);clearCheck()}
        step(.04);
      }
      draw();
      finishWave();
      if (localStorage.getItem(YD_RAID_KEY)) throw Error("Raid not cleared");
      if (fl.phase !== "summary") throw Error("Wave not completed");
      return true;
    }
  };
"""
ROOT = Path(__file__).resolve().parents[1]
def test():
    errors = []
    with tempfile.TemporaryDirectory() as d, sync_playwright() as pw:
        file = Path(d)/"game.html"
        html = (ROOT/"index.html").read_text(encoding="utf-8")
        marker = "  // An example dungeon sits behind"
        assert marker in html
        file.write_text(html.replace(marker,script+marker),encoding="utf-8")
        b = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM"))
        p = b.new_page(viewport={"width":390, "height":844})
        p.on("pageerror", lambda e: errors.append(str(e)))
        p.on("console",lambda m: print(m.text) if m.type == 'error' else None)
        p.goto(file.as_uri())
        for mode, late, guide in [('auto',False,False), ('classic',False,False), ('auto',True,False), ('auto',False,True)]:
            x=p.evaluate('a=>snapTest.begin(...a)', [mode,late,guide])
            p.reload()
            y=p.evaluate('snapTest.restore()')
            assert y == x, (x,y)
            assert y['phase']=='raid' and y['paused']
            print(mode, 'wave', x['wave'], 'guide', guide, 'check', x['check'], 'chars', x['size'])
            p.wait_for_timeout(120)
            assert p.evaluate('snapTest.play()')
            p.reload()
            assert not errors, errors
        for fault in ['syntax','wave','id','build','reference']:
            p.evaluate("snapTest.begin('auto')")
            p.reload()
            assert p.evaluate("f => snapTest.restore(f)", fault)=='build'
        assert not errors, errors
        print("Recovered corrupt or mismatched checkpoints using pre-wave save")
        b.close()

if __name__=="__main__":
    test()
