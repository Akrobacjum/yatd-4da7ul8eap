"""Exercise placement rankings and local report migration after python build.py."""
import os
import tempfile
from pathlib import Path

from playwright.sync_api import sync_playwright
import local_play  # keeps the storage of a file:// page over a reload


ROOT = Path(__file__).resolve().parents[1]
HOOK = '  // An example dungeon sits behind'
TEST = r"""
window.displayQA=(()=>{
  const check=(ok,label)=>{if(!ok)throw Error(label)};
  const same=(a,b)=>check(JSON.stringify(a)===JSON.stringify(b),JSON.stringify({a,b}));
  const dismiss=()=>{for(let k=0;k<12&&modalKind;k++)closeModal()};
  const top=()=>ydTopUses().map(({id,count})=>[id,count]);
  function spot(type){
    for(let y=0;y<WH;y++)for(let x=0;x<WW;x++)if(canPlace(type,x,y))return [x,y];
    throw Error('no spot: '+type);
  }
  function place(id){
    run.unlocked.add(id);
    check(tryPlace(id,...spot(id)),'place '+id);
  }
  async function play(){
    await ydCardCollectionReady;
    same(top(),[]);
    check(ydUpdateIdentity({nick:'Display'}),'profile');
    dismiss();userStarted=true;
    const previous=Math.random;let seed=7110;
    Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    try{newRun(false)}finally{Math.random=previous}
    dismiss();
    fl.essence=5000;
    check(fl.byType.spikes.placed===1&&fl.byType.arrows.placed===1,'starter traps');
    place('goblin');undo();
    check(!run.ydPlacements,'undo');
    place('goblin');
    const goblin=[...fl.items.values()].find(it=>it.type==='goblin');
    check(!tryPlace('goblin',goblin.x,goblin.y),'occupied spot');
    check(moveItem(goblin,...spot('goblin')),'move');
    place('lpotion');place('crate');place('altar');place('spikes');
    same(top(),[]);
    same(run.ydPlacements.counts,{goblin:1,lpotion:1,crate:1,altar:1,spikes:1});
    check(saveRun('build'),'checkpoint');
    same(ydCloudSnapshot().save.run.ydPlacements,run.ydPlacements);
    check(resumeRun(),'resume build');dismiss();
    startWave();place('goblin');
    bt('arrows').fires=123;
    finishWave();
    const expected=[['goblin',2],['altar',1],['crate',1],['lpotion',1]];
    same(top(),expected);
    ydProfiles.clear();ydHeldWave();same(top(),expected);
    dismiss();check(resumeRun(),'resume summary');dismiss();
    check(run.wave===2,'next wave');
    // Simulate resuming a pre-counter raid whose per-wave statistics already
    // contain two purchases. The next placement must keep those purchases.
    const saved=run.ydPlacements;
    delete run.ydPlacements;
    bt('tracker').placed=2;
    ydCountPlacement('tracker');
    same(run.ydPlacements.counts,{tracker:3});
    delete fl.byType.tracker;run.ydPlacements=saved;
    fl.essence=5000;startWave();finishWave();
    same(top(),expected);
    const snap=ydCloudSnapshot();
    same(snap.office.collection.placements,{goblin:2,lpotion:1,crate:1,altar:1,spikes:1});
    check(Object.keys(ydTopUses({collection:{placements:{dig:8,upgrade:3,web:-2}}})).length===0,'ignore non-displays');
    for(const bad of [{dig:100},{move:2},{goblin:-1},{spikes:1.5},{constructor:1}]){
      const copy=structuredClone(snap);
      copy.office.collection.placements=bad;
      let blocked=false;
      try{ydCheckSnapshot(copy)}catch(_){blocked=true}
      check(blocked,'bad cloud count');
    }
    return snap;
  }
  async function restore(data){
    await ydCardCollectionReady;
    await ydApplySnapshot(data,{tag:'Display#1111',revision:1,at:Date.now()});
    return top();
  }
  async function history(){
    await ydCardCollectionReady;
    const wave=(number,items)=>({wave:number,items:Object.fromEntries(
      Object.entries(items).map(([id,placed])=>[id,{placed}]))});
    const first=wave(1,{goblin:3,spikes:2,arrows:1,dig:75,unknown:80});
    const doc=(id,rows)=>({format:'yatd-run',run:{runId:id,at:new Date().toISOString()},
      waves:rows.map(summary=>({wave:summary.wave,summary})),long:[]});
    await reportWrite(doc('old',[first,wave(2,{goblin:4,crate:4,lpotion:3}),
      {...wave(3,{tracker:40}),partial:true},wave(4,{web:15})]));
    await reportWrite(doc('other',[wave(1,{archer:20})]));
    localStorage.setItem(ydOfficeKey(false),JSON.stringify({
      collectionImported:true,receipts:[{id:'old',wave:3,total:19}]
    }));
    localStorage.setItem(SAVE_KEY,JSON.stringify({v:SAVE_VER,
      run:{id:'old',layout:{},waves:[first],waveDocs:[{summary:first}]}}));
  }
  return {play,restore,history,read:async()=>{await ydCardCollectionReady;return top()}};
})();
"""


def test():
    source = (ROOT / 'index.html').read_text(encoding='utf-8')
    assert source.count(HOOK) == 1
    with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
        path = Path(work) / 'uses.html'
        path.write_text(source.replace(HOOK, TEST + HOOK), encoding='utf-8')
        browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
        errors = []

        def fresh():
            p = browser.new_page(offline=True)
            p.on('pageerror', lambda e: errors.append(e.stack))
            p.goto(path.as_uri())
            return p

        p = fresh()
        data = p.evaluate('displayQA.play()')
        p.close()
        p = fresh()
        assert p.evaluate('data=>displayQA.restore(data)', data) == [
            ['goblin', 2], ['altar', 1], ['crate', 1], ['lpotion', 1]]
        p.close()
        p = fresh()
        p.evaluate('displayQA.history()')
        for _ in range(2):
            p.reload()
            assert p.evaluate('displayQA.read()') == [
                ['goblin', 7], ['crate', 4], ['lpotion', 3], ['spikes', 1]]
        assert not errors, errors[:2]
        browser.close()
        print('PASS TOP 4, undo, move, build reload, raid, duplicate payout, cloud transfer, legacy reports')


if __name__ == '__main__':
    test()
