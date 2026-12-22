"""Codex navigation, survivor stories, combat reference and search in PL/EN."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
from local_play import local_welcome
ROOT=Path(__file__).resolve().parents[1]
OUT=os.environ.get('YATD_CODEX_SHOTS')
def test():
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
        for lang,w,h in [('pl',390,844),('pl',320,568),('pl',568,320),('en',844,390),('en',1366,768)]:
            p=browser.new_page(locale=lang,viewport=dict(width=w,height=h),is_mobile=w<1000,has_touch=True,reduced_motion='reduce')
            p.set_default_timeout(5000)
            p.add_init_script('Element.prototype.requestFullscreen=Element.prototype.webkitRequestFullscreen=undefined')
            errors=[]
            p.on('pageerror',lambda e: errors.append(e.stack))
            p.route('https://**',lambda route:route.abort())
            p.goto((ROOT/'index.html').as_uri())
            p.tap('#yd-start')
            local_welcome(p, tap=True)
            for key in ['yd-news-go','yd-skip-intro','yd-book']:p.tap('#'+key)
            tabs=p.locator('.yd-booktabs button')
            pl=lang=='pl'
            assert [x.lower() for x in tabs.all_text_contents()]==(['zasady','mechaniki','lore','bohaterowie','statusy','kronika'] if pl else ['rules','mechanics','lore','heroes','statuses','records'])
            def shot(stage):
                if OUT:
                    Path(OUT).mkdir(exist_ok=True,parents=True)
                    p.screenshot(path=str(Path(OUT)/f'{stage}-{lang}-{w}.png'))
            def fit():
                bad=p.evaluate("""()=>[...document.querySelectorAll('.yd-booktabs button,.yd-index,.yd-entry,#yd-back')].filter(e=>{
                  const r=e.getBoundingClientRect();
                  return e.scrollWidth>e.clientWidth+2||r.right>innerWidth+.5||r.left<-.5
                }).map(e=>[e.className,e.textContent.slice(0,20),e.scrollWidth,e.clientWidth])""")
                assert not bad,(w,lang,bad)
                assert p.locator('.yd-index').evaluate('e=>e.clientHeight>=120')
            frame=p.locator('.yd-pane').bounding_box()
            def text():
                # Read every reachable page, including the last one, then go back.
                return p.evaluate("""frame=>{
                  const box=document.querySelector('.yd-pane'), body=box.querySelector('.yd-index');
                  const [prev,next]=box.querySelectorAll('.yd-pages button');
                  const parts=[];
                  do{
                    const r=box.getBoundingClientRect();
                    if(['x','y','width','height'].some(k=>Math.abs(r[k]-frame[k])>1)||
                       body.scrollHeight>body.clientHeight+1||box.scrollHeight>box.clientHeight+1)
                      throw Error('book overflow or moving frame: '+body.innerText.slice(0,30));
                    parts.push(body.innerText);if(next.disabled)break;
                    next.click();
                  }while(parts.length<100);
                  while(!prev.disabled)prev.click();
                  return parts.join(' ').toLowerCase()
                }""",frame)
            assert ('nakarm serce' if pl else 'feed the heart') in text()
            for part in (['obrona serca','szyk bohaterów','cofanie się'] if pl else ['heart defence','hero guard','backtracking']):
                assert part in text(),part
            for n in [3,2,1,5,4,0]:
                p.tap('#section-'+str(n))
                assert p.locator('#section-'+str(n)).get_attribute('aria-pressed')=='true'
                if n in (2,3):shot('book'+str(n))
                fit()
                assert text()
                if n==3:
                    for part in (['overlordzi','gildia','bohaterowie','uciekinier','esencji'] if pl else ['overlords','guild','heroes','survivors','essence']):assert part in text(),part
                if n==2:
                    for part in (['chciwość','groza','combo','esencja','typy obrażeń','karty','potwory','obiekty','gildia','plotki','nemezis'] if pl else ['greed','dread','combo','essence','damage types','cards','monsters','objects','guild','rumours','nemesis']):assert part in text(),part
                    p.fill('.yd-query','Nemezis' if pl else 'Nemesis')
                    assert p.locator('.yd-entry:visible').count()==1
                if n==1:assert p.locator('.yd-entry').count()==10
            assert not errors,errors[:1]
            print('PASS',lang,w,h,flush=True)
            p.close()
        browser.close()
if __name__=='__main__':test()
