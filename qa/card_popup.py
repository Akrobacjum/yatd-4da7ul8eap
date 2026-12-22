"""Card descriptions on hold, including real touch input and cancelled drags.
After build.py run CHROMIUM=/path/to/chromium python qa/card_popup.py.
Set YATD_SCREENSHOTS to capture Polish portrait and landscape previews.
"""
from pathlib import Path
import os
import tempfile
from playwright.sync_api import sync_playwright
from local_play import local_welcome

ROOT = Path(__file__).resolve().parents[1]
HOOK = '  // An example dungeon sits behind'
OUT = os.environ.get('YATD_SCREENSHOTS')
FIXTURE = """
window.popupQA={
  book(){ydBook(document.querySelector('#card'))},
  album(){
    const p=ydReadProfile();
    p.collection=ydEmptyCollection();p.collectionImported=true;
    ydMergeCollection(p.collection,{cards:['cooldown','spikes','fire','web','arrows','gate','walls'],
      fused:['cooldown'],runes:{fire:3}});
    ydSaveProfile(p,!!window.YD.demo);
    ydAlbum(document.querySelector('#card'),()=>{});
  },
  market(){
    ydPlay(false);
    run.deck=['cooldown','spikes','greed','arrows'];run.fused=['spikes','fire'];run.stash=['fire','gate'];
    run.shop.ids=['cooldown','web','gift','powder','walls'];run.shop.rune='fire';
    run.freePicks=0;run.heartPicks=[];fl.essence=100;
    recomputeMods();openModal({type:'shop'});
  },
  gift(){run.heartPicks=[{lv:2}];openModal({type:'shop'})},
  hand(){closeModal();pickTab('deck');setTrayOpen(true,false)},
  state(){return JSON.stringify([run.deck,run.fused,run.stash,fl.essence,run.shop.ids])},
  end(){
    Object.assign(run,{won:false,over:true,recorded:true,result:'quit',reason:'Test',total:0,waves:[]});
    fl.phase='over';openModal({type:'end'});
  },
  expected(id,fused){return id.startsWith('rune:')?ART.runeTall(id.slice(5)):ART.cardTall(id,fused)}
};
"""
# Distances come from the rendered card and tooltip, including any CSS transforms.
CHECK = """async (card,args)=>{
  const pop=document.querySelector('.yd-pop.yd-hand-tip[role=tooltip]');
  if(!pop||document.querySelectorAll('.yd-pop').length!==1)return 'missing or duplicated tooltip';
  const picture=pop.querySelector('.yd-tip-card img.cardart');
  if(!picture||!pop.querySelector('b')?.innerText.trim()||!pop.querySelector('.tx')?.innerText.trim())
    return 'missing artwork, heading or effect';
  await picture.decode();
  const a=card.getBoundingClientRect(),b=pop.getBoundingClientRect(),im=picture.getBoundingClientRect();
  const dx=Math.max(b.left-a.right,a.left-b.right),dy=Math.max(b.top-a.bottom,a.top-b.bottom);
  let issue='';
  if(args[0]&&picture.src!==popupQA.expected(...args))issue='wrong art or fusion state';
  else if(im.width<22||im.height<22||im.left<b.left||im.right>b.right||im.top<b.top||im.bottom>b.bottom)
    issue='artwork clipped or hidden';
  else if(b.top<0||b.left<0||b.right>innerWidth+1||b.bottom>innerHeight+1)issue='offscreen';
  else if(pop.scrollWidth>pop.clientWidth+2||pop.scrollHeight>pop.clientHeight+2)issue='overflow';
  else if(Math.max(dx,dy)<5||Math.max(dx,dy)>20||Math.min(dx,dy)>0)issue='detached or overlapping';
  else if(matchMedia('(pointer:coarse)').matches){
    if(a.top>=b.height+23 && b.bottom>a.top && b.right>a.left)issue='not above or left';
    if(b.bottom<=a.top&&b.left>Math.max(8,a.left))issue='above but right of card';
  }
  if(issue)return {issue,dx,dy,a:a.toJSON(),b:b.toJSON(),title:pop.querySelector('b').innerText};
}"""


def exercise(browser, url, w, h):
    mobile = w < 1000
    lang = 'pl' if w in (390,844,568) else 'en'
    p = browser.new_page(viewport=dict(width=w,height=h),locale=lang,is_mobile=mobile,has_touch=mobile)
    p.set_default_timeout(4000)
    errors = []
    p.on('pageerror',lambda e: errors.append(e.stack))
    p.add_init_script(f"localStorage.setItem('yatd-lang','{lang}')")
    p.add_init_script('let seed=29; Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)')
    p.goto(url)
    p.evaluate('document.fonts.ready')
    p.click('#yd-start')
    local_welcome(p)
    p.click('#yd-news-go')
    if p.locator('#yd-skip-intro').count():
        p.click('#yd-skip-intro')
    session = p.context.new_cdp_session(p) if mobile else None

    def pointer(phase, x=0, y=0):
        if session:
            points = [] if phase=='End' else [dict(x=x,y=y,id=1)]
            session.send('Input.dispatchTouchEvent',dict(type='touch'+phase,touchPoints=points))
        elif phase=='End':
            p.mouse.up()
        else:
            p.mouse.move(x,y)
            if phase=='Start':
                p.mouse.down()

    def hold(selector, card='', fused=False, shot=None, drag=False):
        item = p.locator(selector).first
        item.scroll_into_view_if_needed()
        box = item.bounding_box()
        x,y = box['x']+box['width']/2,box['y']+box['height']/2
        if not mobile:
            p.mouse.move(x-7,y)
            p.wait_for_timeout(240)
            p.mouse.move(x,y)
            p.wait_for_timeout(220)
            assert not p.locator('.yd-pop:visible').count(),(selector,'hover fired while moving')
            p.locator('.yd-pop:visible').wait_for(timeout=1500)
            failure=item.evaluate(CHECK,[card,fused])
            assert not failure,(selector,'hover',failure)
            assert not p.locator('.yd-lifted').count()
            p.mouse.move(2,2)
            p.locator('.yd-pop').wait_for(state='detached')
        pointer('Start',x,y)
        try:
            pointer('Move',x+11,y+2)
            p.locator('.yd-pop:visible').wait_for(timeout=1600)
            p.wait_for_timeout(175)
            pointer('Move',x+19,y+6)
            p.wait_for_timeout(60)
            failure = item.evaluate(CHECK,[card,fused])
            assert not failure,(w,selector,failure)
            if OUT and shot and w in (390,844):
                p.screenshot(path=str(Path(OUT)/f'{shot}-{w}.png'))
            if drag:
                pointer('Move',w*.51,h*.49)
                p.locator('.yd-lifted').wait_for()
                assert not p.locator('.yd-pop:visible').count(),(w,selector,'tip obscures drop targets')
                p.keyboard.press('Escape')
        finally:
            pointer('End')
        p.locator('.yd-lifted,.yd-pop').first.wait_for(state='detached')
        assert not errors,errors[:2]

    p.evaluate('popupQA.book()')
    p.click('#section-3')
    assert p.locator('#section-3').inner_text()=='Lore' and not p.locator('.yd-entry .yd-card').count()
    p.evaluate('popupQA.album()')
    cover = '.al-face:has(.al-badge)'
    hold(cover,'cooldown',True,'Album')
    assert not p.locator('.al-detail').count()
    p.locator(cover).first.click()
    hold('.al-detail .al-frame','cooldown',True,'Szczegoly')
    p.click('.al-compare')
    hold('.al-detail .al-frame','cooldown')
    p.click('#yd-back')
    p.click('#album-tab-1')
    hold('button.al-face','rune:fire',shot='Album-runa')
    p.evaluate('popupQA.market()')
    p.wait_for_timeout(400)
    before=p.evaluate('popupQA.state()')
    hold('#offer-0','cooldown',True,'Sklep',drag=True)
    hold('#offer-4','walls')
    hold('#shop-rune','rune:fire',shot='Runa')
    hold('.hand-zone [data-ci="1"]','spikes',True)
    hold('.stash-zone [data-ci="0"]','fire',True)
    p.evaluate('popupQA.gift()')
    p.wait_for_timeout(380)
    hold('#heart-offer-0',shot='Dar')
    p.evaluate('popupQA.hand()')
    p.wait_for_timeout(450)
    hold('#tray [data-ck=d][data-ci="1"]','spikes',True,'Talia',drag=True)
    hold('#tray [data-ck=s][data-ci="0"]','fire',True,'Schowek')
    assert p.evaluate('popupQA.state()')==before
    p.evaluate('popupQA.end()')
    p.click('#end-details')
    p.wait_for_function("document.querySelector('.rf-root .report-nav span')?.textContent.length > 0")
    for _ in range(50):
        if p.locator('.rf-card').first.is_visible():
            break
        p.locator('.rf-root .report-nav button:last-child').click()
    hold('.rf-card','cooldown',False,'Raport')
    p.close()
    print('PASS',w,h,lang,'codex, album, shop, rune, heart gift, deck, stash, cancelled drags, final report',flush=True)


def test():
    source=(ROOT/'index.html').read_text(encoding='utf-8')
    assert source.count(HOOK)==1
    if OUT:
        Path(OUT).mkdir(exist_ok=True,parents=True)
    with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
        page=Path(work)/'popup.html'
        page.write_text(source.replace(HOOK,FIXTURE+HOOK),encoding='utf-8')
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
        for w,h in [(390,844),(844,390),(320,568),(568,320),(1366,768)]:
            exercise(browser,page.as_uri(),w,h)
        browser.close()


if __name__=='__main__':
    test()
