"""Build edits, contract credit, and final scores. Run after python build.py."""
import os
import tempfile
from pathlib import Path

from playwright.sync_api import sync_playwright
import local_play


ROOT = Path(__file__).resolve().parents[1]
HOOK = '  // An example dungeon sits behind'
TEST = r"""
window.editQA = (() => {
  const check = (v,msg) => {if(!v) throw Error(msg)};
  const dismiss = () => {for(let n=0; modalKind && n<20; n++) closeModal()};
  const first = id => [...fl.items.values()].find(it=>it.type===id);
  function begin() {
    dismiss(); userStarted=true;
    const rnd=Math.random; let seed=7110;
    Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    try {newRun(false)} finally {Math.random=rnd}
    dismiss(); fl.essence=500;
    check(first('spikes') && first('arrows'),'starter traps');
  }
  function place(id) {
    for(let y=0;y<WH;y++) for(let x=0;x<WW;x++) {
      if(canPlace(id,x,y)&&tryPlace(id,x,y)) return [x,y];
    }
    throw Error('cannot place '+id);
  }
  function rank() {
    begin(); startWave(); fl.score=39.7; run.crystals=0;
    fl.crystalLost=true; run.defeatCause='theft'; finishWave();
    ydProfiles.clear();
    check(run.over && run.total===40 && ydReadProfile().career.m_rank===40,
      'defeated wave counted twice: '+run.total+'/'+ydReadProfile().career.m_rank);
  }
  function trade(){
    begin();
    const edit = () => {place('goblin'); check(undoStack.length>0,'missing undo')};
    function committed(action) {
      edit(); check(action(),'cannot complete transaction');
      const after=fl.essence;
      undo(); check(fl.essence===after && !undoStack.length,'stale undo after '+action);
    }
    edit(); const balance=fl.essence; fl.essence=0;
    check(!shopReroll() && undoStack.length===1,'rejected trade lost undo');
    fl.essence=balance; undo();
    const card=UPGRADES.find(u=>u.kind==='card' && !isGift(u.id) && reqOk(u));
    run.shop.ids=[card.id];
    committed(()=>shopBuy(0)==='ok');
    committed(()=>sellCard(run.deck.indexOf(card.id))>0);
    committed(()=>runeBuy()==='ok');
    committed(()=>shopReroll());
  }
  function cancellation() {
    begin();
    for (const raid of [false,true]) {
      if(raid){startWave();setTrayOpen(true,true);check(raidWorkshop(),'paused raid')}
      const money=fl.essence;
      for(let i=0;i<3;i++){check(upgradeItem(first('spikes')),'upgrade'); undo()}
      check(first('spikes').lvl===1 && fl.essence===money && !(fl.stats.upgrades||bt('spikes').upgraded),
        'canceled upgrades still credited: '+fl.phase);
    }
  }
  async function building() {
    begin();
    const waitSave=()=>new Promise(resolve=>setTimeout(resolve,900));
    const n=run.layout.cells.size;
    check(applyTool(toolMarkers('dig')[0]),'dig');
    await waitSave();
    check(loadSave().run.layout.cells.size===n+1,'dig autosave');
    const [x,y]=place('crate');
    await waitSave();
    check([...loadSave().run.layout.cells.values()].some(c=>c.objs.some(o=>o[0]===x && o[1]===y && o[2]==='crate')),'crate autosave');
    const p=ydReadProfile(); ydRotateBoards(p);
    p.daily.slots=['upgrades','dig','hold'].map(id=>ydNewSlot(p,'daily',id));
    ydSaveProfile(p,false);
    check(upgradeItem(first('spikes')),'persistent upgrade');
    check(saveRun('build'),'build save');
    check(ydCloudSnapshot().save.run.ydBuildEdits.counts.upgrades===1,'cloud build');
    for(let i=0;i<2;i++) {
      check(resumeRun(),'resume'); dismiss();
      check(first('spikes').lvl===2 && fl.stats.upgrades===1 && bt('spikes').upgraded===1 && bt('dig').placed===1,
        'resuming lost the actions');
    }
    startWave(); finishWave(); ydProfiles.clear();
    check(ydReadProfile().daily.slots.every(s=>s.progress===1),'credit actual edits once');
    check(!loadSave().run.ydBuildEdits,'build counters leaked to the summary');
    dismiss(); afterSummary(); dismiss();
    check(run.wave===2 && !fl.stats.upgrades && !bt('dig').placed,'counters leaked to next wave');
  }
  function raid() {
    begin(); startWave(); setTrayOpen(true,true);
    for(const id of ['goblin','spikes','loot']) {
      const [x,y]=place(id), cost=fl.essence;
      check(ydRaidAvailable(loadSave()) && resumeRun(),'raid checkpoint after '+id);
      check(raidWorkshop() && fl.items.get(key(x,y))?.type===id && fl.essence===cost,'raid edit lost: '+id);
    }
  }
  return {rank,trade,cancellation,building,raid};
})();
"""

if __name__ == '__main__':
    html = (ROOT / 'index.html').read_text(encoding='utf8')
    assert html.count(HOOK) == 1
    with tempfile.TemporaryDirectory() as tmp, sync_playwright() as pw:
        f = Path(tmp) / 'index.html'
        f.write_text(html.replace(HOOK, TEST + HOOK), encoding='utf8')
        browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
        errors = []
        for case in ('rank', 'trade', 'cancellation', 'building', 'raid'):
            page = browser.new_page()
            page.route('https://**', lambda r: r.abort())
            page.on('pageerror', lambda e: errors.append(str(e)))
            page.goto(f.as_uri())
            try:
                page.evaluate('name=>editQA[name]()', case)
                print(case, 'OK')
            except Exception as e:
                errors.append(f'{case}: {e}')
            page.close()
        browser.close()
        assert not errors, errors
