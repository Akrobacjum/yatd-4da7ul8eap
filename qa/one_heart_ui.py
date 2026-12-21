"""Use actual settlement and the browser UI to test both single-crystal loss paths."""
import os
import tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = os.environ.get('YATD_SCREENSHOTS')
MARK = '  // An example dungeon sits behind'
HOOK = """
  window.heartTest = {
    begin(legacy=false){
      const dismiss=()=>{for(let i=0;i<16 && modalOpen;i++)closeModal()};
      dismiss(); userStarted=true; newRun(false); dismiss();
      if(legacy){ delete run.oneHeart; run.crystals=run.maxCrystals=3; }
      startWave(); finishWave(); dismiss(); afterSummary(); dismiss();
      updateHud();
      return [run.wave,run.crystals,run.maxCrystals];
    },
    die(theft) {
      fl.essence=1;
      startWave();
      for(let i=0;i<30 && !fl.heroes.length;i++)step(.05);
      if(theft) {
        const h=fl.heroes[0]; takeCrystal([h]); heroExit(h);
      } else {
        const need=hungerNeed(run.wave);
        fl.score=fl.fed=fl.stats.essHeart=need-1.25;
      }
      finishWave();
      return [runStatus(),run.defeatCause||null,run.crystals,fl.hunger?.shortfall];
    },
    report:()=>[run.result,run.over,fl.phase],
    resume:()=>{closeModal();return resumeRun()}
  };
"""
LAYOUT = """()=>{
 const bad=[];
 for(const node of document.querySelectorAll('#card,#wave-next,.yd-defeat,.yd-defeat-tip,.yd-defeat~button,.ws-event,.ws-head h2,#wave-history,.ws-tale span,.ws-heart')) {
   const r=node.getBoundingClientRect();
   if(node.scrollWidth>node.clientWidth+2||(node.scrollHeight>node.clientHeight+2&&getComputedStyle(node).overflowY!=="visible")||r.top<0||r.bottom>innerHeight+1||r.left<0||r.right>innerWidth+1)
     bad.push([node.id||node.className||node.tagName, r.top,r.bottom,node.scrollWidth-node.clientWidth,node.scrollHeight-node.clientHeight]);
   if(node.matches('button')&&!node.contains(document.elementFromPoint(r.left+r.width*.5,r.top+r.height*.5)))bad.push([node.id,'covered']);
 }
 return bad;
}"""


def test():
    game = (ROOT / 'index.html').read_text(encoding='utf8')
    assert game.count(MARK) == 1
    with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
        path = Path(work) / 'heart.html'
        path.write_text(game.replace(MARK,HOOK+MARK),encoding='utf8')
        b = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--no-sandbox'])
        errors = []
        for lang in ['pl','en']:
            p = b.new_page(viewport=dict(width=390,height=844),locale=lang,is_mobile=True,has_touch=True)
            p.set_default_timeout(5000)
            p.on('pageerror',lambda e: errors.append(e.stack or str(e)))
            p.route('https://**',lambda route: route.abort())
            p.add_init_script(f"localStorage.setItem('yatd-lang','{lang}')")
            p.goto(path.as_uri())

            def verify(stage):
                p.wait_for_timeout(450)
                for w,h in [(320,568),(568,320),(390,844),(844,390),(1366,768)]:
                    p.set_viewport_size(dict(width=w,height=h))
                    p.wait_for_timeout(120)
                    if OUT and lang=='pl':
                        Path(OUT).mkdir(exist_ok=True,parents=True)
                        p.screenshot(path=str(Path(OUT)/f'heart-{stage}-{w}.png'))
                    bad=p.evaluate(LAYOUT)
                    if bad:
                        errors.append((lang,stage,w,bad))
                        print(errors[-1],flush=True)

            for cause in ['hunger','theft']:
                hungry = cause=='hunger'
                assert p.evaluate('heartTest.begin()')==[2,1,1]
                state = p.evaluate('theft=>heartTest.die(theft)',not hungry)
                assert state==['end',cause,1 if hungry else 0,.25 if hungry else None],state
                assert not p.locator('#wave-save,#vic-end').count()
                assert p.locator('#wave-history i.lost').count()==1
                assert ('1/1' if hungry else '0/1') in p.locator('#wave-crystals').inner_text()
                deficit = '0,25' if lang=='pl' else '0.25'
                if hungry:
                    assert deficit in p.locator('.ws-tale').inner_text()
                verify('summary-'+cause)
                p.locator('#wave-details').click()
                assert not p.locator('#wtab-scout,#wave-save,#wave-retire').count()
                assert p.locator('#wave-crystal-why').count()==1
                if hungry:
                    assert deficit in p.locator('#wave-crystal-why').inner_text()
                p.locator('#wave-next').click()
                p.locator('.yd-defeat').wait_for()
                verify('loss-'+cause)
                if hungry:
                    assert p.evaluate('heartTest.resume()')
                    assert deficit in p.locator('.yd-defeat').inner_text()
                p.locator('#card .btn.primary').click()
                assert p.evaluate('heartTest.report()')==['end',True,'over']
            assert p.evaluate('heartTest.begin(true)')==[2,3,3]
            assert p.evaluate('heartTest.die(false)')==['active',None,2,None]
            assert p.locator('#wave-save').count()==1
            print('Checked',lang,'single crystal, starvation, theft, reload, legacy and 5 layouts',flush=True)
            p.close()
        b.close()
        assert not errors,errors


if __name__ == '__main__':
    test()
