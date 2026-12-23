"""The price of new shop offers starts again every wave, also after a loaded save."""
from pathlib import Path
import os
import tempfile
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
HOOK = '  // An example dungeon sits behind'
TEST = r"""
window.testReroll=()=>{
  const seen=[];
  const dismiss=()=>{for(let i=0;i<40&&modalKind;i++)closeModal()};
  const same=(a,b,k)=>{if(a!==b)throw Error(k+': '+a+' instead of '+b)};
  // Load the stored run the way the title screen does.
  const reload=()=>{if(!saveRun(fl.phase))throw Error('not saved in '+fl.phase);const s=loadSave();if(!s)throw Error('no save');resumeRun(s);dismiss()};
  userStarted=true;Object.assign(window.YD,{demo:false,mode:'auto'});
  newRun(false);dismiss();
  for(let n=1;n<=12;n++){
    same(run.wave,n,'wave');same(fl.phase,'build','phase');
    const base=4+Math.ceil(n/2);
    same(rerollCost(),base,'first price, wave '+n);
    reload();same(rerollCost(),base,'first price after loading, wave '+n);
    fl.essence=run.essence=100;
    for(let i=0;i<3;i++){same(rerollCost(),base+2*i,'price '+i+', wave '+n);if(!shopReroll())throw Error('refused')}
    reload();same(rerollCost(),base+6,'loading keeps the price inside wave '+n);
    seen.push(base);
    fl.essence=run.essence=1000;
    startWave();dismiss();fl.queue=[];fl.heroes=[];fl.fed=fl.needNow;
    finishWave();
    if(n%2){reload();same(fl.phase==='build'?run.wave:n+1,n+1,'loaded from the summary')}
    dismiss();
    for(let i=0;i<10&&fl.phase!=='build';i++){afterSummary();dismiss()}
    if(fl.phase!=='build'){proceedToBuild();dismiss()}
  }
  return seen;
};
"""

with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
    page = Path(work) / 'reroll.html'
    html = (ROOT / 'index.html').read_text(encoding='utf8')
    assert html.count(HOOK) == 1
    page.write_text(html.replace(HOOK, TEST + HOOK), encoding='utf8')
    browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM', '/usr/bin/chromium'), args=['--no-sandbox'])
    p = browser.new_page(locale='pl-PL')
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.goto(page.as_uri())
    print('PASS first price by wave', p.evaluate('testReroll()'))
    assert not errors, errors
    browser.close()
