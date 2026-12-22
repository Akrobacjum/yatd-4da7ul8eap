"""Between-wave store, full collections, purchases, device rotations and resume."""
from pathlib import Path
import os
import tempfile
from playwright.sync_api import sync_playwright
from local_play import local_welcome

ROOT = Path(__file__).resolve().parents[1]
OUT = os.environ.get('YATD_SCREENSHOTS')
marker = '  // An example dungeon sits behind'
# Only the disposable copy can create a synthetic late-run save.
install = """window.stockShop = (expanded, gift, empty = false, offers = 6) => {
  const ordinary = UPGRADES.filter(u => u.kind === 'card' && !isGift(u.id)).map(u => u.id);
  const gifts = UPGRADES.filter(u => isGift(u.id)).map(u => u.id);
  run.deckSize = expanded ? 12 : 7;
  run.deck = ordinary.slice(0,run.deckSize).concat(gifts.slice(0,expanded ? 7 : 2));
  mods.stashPlus = expanded ? 2 : 0;
  run.stash = ordinary.slice(12,12 + stashCap());
  if (empty) {
    run.deck = [];
    run.stash = [];
    run.fused = [];
    recomputeMods();
  }
  run.wave = 9;
  run.freePicks = empty ? 1 : 0;
  fl.essence = 40;
  run.shop.ids = ordinary.slice(0,offers===6 ? 5 : 4);
  run.shop.rune = offers===4 ? null : Object.keys(FAMILIES)[0];
  mods.titheChoice = gift === 4 ? 1 : 0;
  run.shop.runeDone = null;
  // This gift came from a level gained during this wave. Leaving the
  // Heart at level zero lets Fate String award another pick on the spot.
  if (gift) {
    run.heartLv = 2;
    run.heartUpWave = run.wave;
    run.satiety = heartLvAt(run.heartLv);
  }
  run.heartPicks = gift ? [{lv:2}] : [];
  openModal({type:'shop'});
  return run.deck.length + run.stash.length;
};
window.stockCarriedGift = () => {
  // A saved level-two pick from the previous wave *can* unlock a new
  // gift. This deck spans six themes, enough for all 30 Satiety.
  run.heartLv = 2;
  run.heartUpWave = run.wave-1;
  run.satiety = heartLvAt(3)-30;
  run.heartPicks = [{lv:2,regrow:false,ids:['dhTuning','dhToken','dhToast']}];
  openModal({type:'shop'});
};
window.marketStats = () => ({
  ids:run.shop.ids.slice(), free:run.freePicks, essence:fl.essence,
  rolls:run.shop.rerolls, rollPrice:rerollCost(), deck:[...run.deck], stash:[...run.stash],
  gifts:run.heartPicks.length, pending:run.heartPicks[0]?.lv, level:run.heartLv,
  firstGift:run.heartPicks[0]?.ids?.[0], taken:fl.heartPick?.took,
  price:run.shop.ids.map(id=>UPG[id] ? priceOf(UPG[id]) : null)
});
"""
test_layout = """() => {
  const failures = [];
  for (const selector of ['#card','.scr-body','.shopstage','.offers','.shop-hint','.deckp','.slots','.hand-zone','.stash-zone','.scr-foot','.ccard']) {
    const e = document.querySelector(selector);
    if (!e || e.scrollHeight > e.clientHeight+1 || e.scrollWidth > e.clientWidth+1)
      failures.push([selector, 'overflow or missing']);
  }
  for(const e of document.querySelectorAll('.ccard,.slot,#heart-later,#shop-close,#shop-reroll,#heart-back')) {
    const r = e.getBoundingClientRect();
    const top = document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
    if (r.left < 0 || r.right > innerWidth+1 || r.top < 0 || r.bottom > innerHeight+1 ||
        !r.width || !r.height || !e.contains(top)) failures.push([e.id||e.className,'clipped or covered']);
  }
  for(const zone of document.querySelectorAll('.slots [data-zone]')) {
    const bounds = zone.getBoundingClientRect();
    for(const slot of zone.querySelectorAll('.slot')) {
      const r = slot.getBoundingClientRect();
      if (r.x<bounds.x-1 || r.y<bounds.y-1 || r.right>bounds.right+1 || r.bottom>bounds.bottom+1 ||
          slot.dataset.ck!==zone.dataset.zone) failures.push([slot.title,'outside drop zone']);
    }
  }
  return failures;
}"""

with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
    path = Path(work)/'shop.html'
    html = (ROOT/'index.html').read_text(encoding='utf8')
    assert marker in html
    path.write_text(html.replace(marker,install+marker), encoding='utf8')
    browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),
                                 args=['--no-sandbox','--disable-dev-shm-usage'])
    for lang in ['pl-PL','en-US']:
        errors = []
        p = browser.new_page(viewport=dict(width=390,height=844),locale=lang,is_mobile=True,has_touch=True)
        p.set_default_timeout(10000)
        p.on('pageerror',lambda e: errors.append(str(e)))
        p.add_init_script('Element.prototype.requestFullscreen=Element.prototype.webkitRequestFullscreen=undefined')
        p.goto(path.as_uri())
        p.evaluate('document.fonts.ready')
        assert not errors,errors
        animation = "document.querySelector('.yd-scene canvas').toDataURL()"
        before = p.evaluate(animation)
        p.wait_for_timeout(600)
        assert before != p.evaluate(animation)

        def click(selector):
            p.locator(selector).click()

        def stats():
            return p.evaluate('marketStats()')

        def center(locator):
            bounds = p.locator(locator).first.bounding_box()
            assert bounds,locator
            return bounds['x'] + bounds['width']/2, bounds['y'] + bounds['height']/2

        def drop(selector, zone='.hand-zone', inspect=False):
            # Mouse input also exercises the pointer handlers in mobile Chromium.
            p.mouse.move(*center(selector))
            p.mouse.down()
            try:
                if inspect:
                    popup = p.locator('.yd-pop').first
                    popup.wait_for(state='visible',timeout=3000)
                    p.wait_for_timeout(175)
                    assert popup.inner_text().strip()
                    if OUT:
                        p.screenshot(path=str(Path(OUT)/f'{lang}-390-shop-hold.png'))
                    assert popup.evaluate('''el => {
                      const r = el.getBoundingClientRect();
                      return r.x >= -1 && r.y >= -1 && r.bottom <= innerHeight+1 && r.right <= innerWidth+1;
                    }'''), 'popup clipped'
                p.mouse.move(*center(zone),steps=8)
            finally:
                p.mouse.up()
            p.wait_for_timeout(175)
            assert not p.locator('.yd-pop:visible').count()

        def touch_drop(selector, zone):
            # Playwright's touchscreen helper offers taps only. Chromium's
            # native touch input generates the complete pointer sequence.
            session = p.context.new_cdp_session(p)
            sx, sy = center(selector)
            dx, dy = center(zone)

            def touch(phase, t=0):
                points = [] if phase == 'touchEnd' else [
                    {'x':sx+(dx-sx)*t, 'y':sy+(dy-sy)*t, 'id':1}]
                session.send('Input.dispatchTouchEvent',{'type':phase,'touchPoints':points})

            try:
                touch('touchStart')
                p.locator('.yd-pop').wait_for(state='visible',timeout=2000)
                for step in range(1,7):
                    touch('touchMove', step/6)
                touch('touchEnd')
                p.wait_for_timeout(200)
                assert not p.locator('.yd-pop:visible').count()
            finally:
                session.detach()

        def enter():
            if p.locator('#yd-start').count():
                click('#yd-start')
                if p.locator('#yd-welcome-go').is_visible():local_welcome(p);click('#yd-news-go')
                if p.locator('#yd-skip-intro').is_visible():
                    p.locator('#yd-skip-intro').click()

        def verify(stage):
            for w,h in [(320,568),(568,320),(390,844),(844,390),(1366,768)]:
                p.set_viewport_size(dict(width=w,height=h))
                p.wait_for_timeout(170)
                issues = p.evaluate(test_layout)
                assert not issues,(stage,lang,w,h,issues)
                if OUT:
                    folder = Path(OUT)
                    folder.mkdir(parents=True,exist_ok=True)
                    p.screenshot(path=str(folder/f'{lang}-{w}-shop-{stage}.png'))
            p.set_viewport_size(dict(width=390,height=844))
            p.wait_for_timeout(200)

        enter()
        click('#of-study');click('#yd-setup')
        click('#yd-begin')
        p.evaluate("""() => {let g=window.__yatd;g.startWave();for(let i=0;i<20;i++)g.step(.05);g.finishWave()}""")
        click('#wave-next')
        p.locator('#shop-close').wait_for()
        assert p.evaluate("JSON.parse(localStorage.getItem('yatd-medals-v1')).includes('defense')")
        p.evaluate('window.yatdSuspend()')
        p.reload()
        enter()
        click('#of-study');click('#start-continue')
        p.locator('#shop-close').wait_for()
        p.wait_for_timeout(700)
        verify('early')
        click('#shop-close')
        assert p.evaluate('__yatd.run.wave===2&&!__yatd.run.ydShop')

        # Claim a free card, then direct an ordinary paid card into the stash.
        p.evaluate('stockShop(false,false,true)')
        p.wait_for_timeout(750)
        assert not p.locator('.cdetail').count()
        before = stats()
        p.locator('#offer-0').press('Enter')
        p.locator('.yd-pop').wait_for(state='visible',timeout=2000)
        p.keyboard.press('Escape')
        assert stats() == before and not p.locator('.yd-pop:visible').count()
        drop('#offer-0',inspect=True)
        hand = stats()
        assert hand['deck'] == [before['ids'][0]] and hand['ids'][0] is None
        assert hand['free'] == 0 and hand['essence'] == before['essence']
        touch_drop('#offer-1','.stash-zone')
        stashed = stats()
        assert stashed['stash'] == [hand['ids'][1]] and stashed['deck'] == hand['deck']
        assert stashed['essence'] == hand['essence'] - hand['price'][1]

        for expanded in [False, True]:
            count = p.evaluate('expanded=>stockShop(expanded,false)',expanded)
            p.wait_for_timeout(700)
            assert p.locator('.slot:not(.empty)').count() == count
            assert p.locator('.ccard').count() == 6
            verify('expanded' if expanded else 'full')
            before = stats()
            drop('#shop-rune')
            assert p.locator('#shop-rune.bought').count() == 1
            assert stats()['essence'] < before['essence']
            p.locator('.stash-zone .slot:not(.empty)').last.click()
            assert not p.locator('#shop-sheet,#card-sell,#stash-deck').count()
            assert stats()['stash'] == before['stash']
            item='.stash-zone .slot[data-ci="'+str(len(before['stash'])-1)+'"]'
            touch_drop(item,'.offers.cards')
            sold = stats()
            assert sold['stash'] == before['stash'][:-1]
            click('#shop-reroll')
            refreshed = stats()
            assert refreshed['rolls'] == sold['rolls'] + 1
            assert refreshed['essence'] == sold['essence'] - sold['rollPrice']

        # A gift replaces fewer cards. Switch the very same shop in place,
        # without resampling the offers or changing the size of the hand.
        def card_rects():
            return p.locator('.offers .ccard').evaluate_all('''cards=>cards.map(c=>{
                const r=c.getBoundingClientRect();return [r.width,r.height];
            })''')
        for offers,gifts in [(4,3),(5,4),(6,3)]:
            p.evaluate('([o,g])=>stockShop(o===5,g,false,o)',[offers,gifts])
            p.wait_for_timeout(700)
            for w,h in [(320,568),(568,320),(390,844),(844,390),(768,1024),(1366,768)]:
                p.set_viewport_size(dict(width=w,height=h))
                p.wait_for_timeout(170)
                gift=card_rects()
                assert len(gift)==gifts,(lang,w,h,gift)
                issues=p.evaluate(test_layout)
                assert not issues,(lang,w,h,'gift',issues)
                if OUT and offers==6:
                    p.screenshot(path=str(Path(OUT)/f'{lang}-{w}-shop-gift.png'))
                click('#heart-later')
                # The new hand is laid out in fitMarket's animation frame.
                p.locator('.deckp .slots[style*="grid-template-columns"]').wait_for()
                regular=card_rects()
                assert len(regular)==offers,(lang,w,h,regular)
                issues=p.evaluate(test_layout)
                assert not issues,(lang,w,h,'ordinary',issues)
                for width,height in gift+regular:
                    assert abs(height-width*156/112)<1 and height<=273.5,(lang,w,h,width,height)
                    assert abs(width-regular[0][0])<1 and abs(height-regular[0][1])<1,(lang,w,h,gift,regular)
                click('#heart-back')
        p.set_viewport_size(dict(width=390,height=844))
        p.wait_for_timeout(200)
        pending = stats()
        assert pending['gifts'] == 1 and pending['pending'] == pending['level'] == 2
        drop('#heart-offer-0')
        assert stats()['gifts'] == 0
        assert stats()['taken'] == pending['firstGift']
        p.evaluate('stockShop(false,3,false,6);stockCarriedGift()')
        p.locator('.deckp .slots[style*="grid-template-columns"]').wait_for()
        assert stats()['firstGift'] == 'dhTuning'
        drop('#heart-offer-0')
        advanced = stats()
        assert advanced['taken'] == 'dhTuning'
        assert advanced['gifts'] == 1 and advanced['pending'] == advanced['level'] == 3, advanced
        assert not errors,errors
        print('PASS shop',lang,flush=True)
        p.close()
    browser.close()
