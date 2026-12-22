"""Wave scouting, roster navigation, fog privacy and viewport rotation."""
from pathlib import Path
import tempfile, os
from playwright.sync_api import sync_playwright
ROOT = Path(__file__).resolve().parents[1]
HOOK = '  // An example dungeon sits behind'
FIXTURE = """
  window.waveCheck = {
    begin() {
      function dismiss(){for(let i=0;i<16 && modalOpen;i++)closeModal()}
      dismiss(); userStarted=true; newRun(false);dismiss();
      for(let wave=1;wave<4;wave++) {
        fl.essence=1000;startWave();
        for(let i=0;i<20;i++)step(.05);
        finishWave();dismiss();afterSummary();dismiss();
      }
      updateHud();
      return run.next.length;
    },
    hide() {
      run.next.forEach(e=>e.fog=true);
      mods.revealAll=false;
      openModal({type:'news'});
    },
    champion(){
      const e=run.next[0];e.boss='champion';e.female=true;e.fog=false;
      openModal({type:'news',omen:true});queueModal({type:'shop',between:true});
    },
    inspect:()=>[fl.phase,run.wave,modalKind,previewState()],
  };
"""
CHECK="""() => {
  const issues=[];
  for(const node of document.querySelectorAll('#card,.scout,.scout-head,.scout-footer,.scout-list,.scout-notes,.scout-unit,.scout-tabs button,#news-close')){
    if(!node.clientWidth) continue;
    if(node.scrollWidth>node.clientWidth+2||!node.matches('.yd-scrolls')&&node.scrollHeight>node.clientHeight+2) issues.push([node.className,node.scrollWidth-node.clientWidth,node.scrollHeight-node.clientHeight]);
    const r=node.getBoundingClientRect();
    if(r.left<0||r.right>innerWidth+1||!node.matches('.scout-unit')&&(r.top<0||r.bottom>innerHeight+1)) issues.push([node.className,r]);
  }
  return issues;
}"""
def test():
    game = (ROOT/'index.html').read_text(encoding='utf8')
    assert game.count(HOOK)==1
    with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
        pagefile = Path(work)/'index.html'
        pagefile.write_text(game.replace(HOOK,FIXTURE+HOOK),encoding='utf8')
        b = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--no-sandbox'])
        for lang in ['pl','en']:
            errors=[]
            p=b.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True)
            p.on('pageerror',lambda e: errors.append(e.stack))
            p.add_init_script(f"localStorage.setItem('yatd-lang','{lang}')")
            p.goto(pagefile.as_uri())
            p.set_default_timeout(4000)
            count=p.evaluate('waveCheck.begin()')
            p.locator('#banner').wait_for(state='hidden')
            p.wait_for_timeout(240)
            def capture(name):
                if os.environ.get('YATD_SCREENSHOTS'):
                    p.screenshot(path=str(Path(os.environ['YATD_SCREENSHOTS'])/f'wave-{lang}-{name}.png'))
            capture('hud')
            p.locator('#h-wave').tap()
            p.wait_for_timeout(300)
            assert p.evaluate('waveCheck.inspect()')==['build',4,'news','vis']
            assert p.locator('.scout-unit').count()==count
            for w,h in [(390,844),(844,390),(320,568),(568,320),(1280,768)]:
                p.set_viewport_size(dict(width=w,height=h))
                p.wait_for_timeout(120)
                issues=p.evaluate(CHECK)
                assert not issues,(lang,w,issues)
                capture(w)
                if p.locator('#scout-intel').is_visible():
                    p.locator('#scout-intel').tap()
                    assert p.locator('.scout-notes').is_visible()
                    assert not p.evaluate(CHECK)
                    p.locator('#scout-roster').tap()
            p.locator('.scout-unit').last.tap()
            p.locator('#yd-hero-close').tap()
            p.keyboard.press('Escape')
            assert p.evaluate('waveCheck.inspect()')==['build',4,None,'none']
            p.locator('#h-wave').tap()
            p.locator('#scout-dismiss').tap()
            assert p.evaluate('waveCheck.inspect()')[2] is None
            p.evaluate('waveCheck.champion()')
            assert p.locator('.scout-footer button').count()==1
            assert p.locator('#news-close').inner_text().lower().startswith('do sklepu' if lang=='pl' else 'shop')
            assert not p.locator('#scout-alert,#scout-dismiss').count()
            p.locator('#news-close').tap()
            p.locator('#shop-close').tap()
            assert p.evaluate('waveCheck.inspect()')[2] is None
            p.evaluate('waveCheck.hide()')
            assert p.locator('.scout-unit,.scout-art,.bossbox').count()==0
            assert p.locator('.scout-unknown').is_visible()
            p.locator('#news-close').tap()
            p.locator('#shop-close').tap()
            assert p.evaluate('waveCheck.inspect()')[2] is None
            assert not errors,errors
            print(lang,'wave four, raid intel, 5 layouts, hero details, back stack and fog OK')
            p.close()
        b.close()
if __name__=='__main__':test()
