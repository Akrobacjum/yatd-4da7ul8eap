"""Desktop browser and Windows layout checks using local builds and disposable storage."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
from local_play import local_welcome

ROOT = Path(__file__).resolve().parents[1]
WIDE = [(1366, 768), (2560, 1080), (1920, 1080), (960, 600), (1280, 720)]
WINDOWS = [(800, 540), (590, 760), (1024, 1280)]
CHECK = """selectors => {
    const issues = [];
    for (const selector of selectors) {
        const el = document.querySelector(selector);
        if (!el) {issues.push('missing '+selector); continue}
        const r = el.getBoundingClientRect();
        const hit = document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
        if (!r.width || !r.height || r.top < -1 || r.left < -1 || r.right > innerWidth+1 ||
            r.bottom > innerHeight+1 || !el.contains(hit))
            issues.push([selector,r.toJSON(),hit?.id]);
    }
    return issues;
}"""


def exercise(browser, desktop):
    name = 'desktop' if desktop else 'web'
    page = browser.new_page(viewport=dict(width=1366, height=768), locale='en' if desktop else 'pl',
                            reduced_motion='reduce', service_workers='block', offline=True)
    page.set_default_timeout(10000)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    if desktop:
        page.add_init_script('window.YATD_DESKTOP=true')
    page.add_init_script('Element.prototype.requestFullscreen=Element.prototype.webkitRequestFullscreen=undefined')
    url = 'https://yatd.example/index.html' if desktop else 'https://akrobacjum.github.io/yatd-4da7ul8eap/'
    page.route('**/*', lambda r: r.fulfill(path=ROOT/(name+'.html'),content_type='text/html; charset=utf-8')
               if r.request.url == url else r.abort())
    page.goto(url)
    page.wait_for_selector('#yd-start:enabled')

    def check(size, *selectors):
        w,h = size
        page.set_viewport_size(dict(width=w, height=h))
        page.evaluate("() => new Promise(ok => requestAnimationFrame(() => requestAnimationFrame(()=>ok())))")
        issues = page.evaluate(CHECK, selectors)
        assert not issues, (name,size,issues)
        assert not errors, (name,size,errors)

    def click(*ids):
        for id in ids:
            page.locator('#'+id).click()

    def rect(selector):
        return page.locator(selector).bounding_box()

    for size in WIDE:
        check(size, '#yd-start', '#yd-title-music')
        assert rect('#yd-title-music')['y'] >= rect('#yd-start')['y'] + rect('#yd-start')['height']
    click('yd-start')
    local_welcome(page)
    click('yd-news-go','yd-skip-intro')
    for size in WINDOWS + WIDE:
        check(size, '#of-study','#yd-contracts','#yd-store','#yd-pass','#yd-book','#yd-friends','#yd-settings')
        assert rect('.of-scene')['width'] >= size[0] * .95
        if size in WIDE:
            assert abs(rect('#yd-settings')['y'] - rect('#yd-contracts')['y']) < 1

    click('of-study')
    for size in WIDE:
        check(size, '#yd-setup','#start-continue','#start-tut','#yd-back')
        panel = rect('.of-panel')
        assert abs(panel['x'] - rect('#yd-back')['x']) < 1
        assert rect('.of-scene')['width'] + panel['width'] >= size[0] * .93

    click('yd-setup','yd-classic')
    check((1366,768),'#yd-begin','#yd-auto','#yd-classic','#yd-back')
    assert abs(rect('#yd-begin')['y'] - rect('#yd-back')['y']) < 1
    click('yd-begin')
    if not desktop:
        # A vertical three-room dungeon with an off-centre gate. On an
        # ultrawide display its projected grid is narrower than the stage.
        # Keep the Windows case random and replay this regression on web.
        page.evaluate("""() => {
            const g=window.__yatd, L=g.run.layout;
            g.run.items.clear(); L.cells.clear(); L.edges.clear();
            L.entrance='1,0'; L.entX=14; L.heartKey='1,2';
            for(let i=0;i<3;i++){
                const b='1,'+i;
                L.cells.set(b,{cx:1,cy:i,x0:i===2?12:10,y0:8*i+2,x1:14,y1:8*i+6,objs:[],born:1,lvl:0});
                if(i){
                    const a='1,'+(i-1), key=a+'|'+b;
                    L.edges.set(key,{a,b,key,horiz:false,pa:13,pb:13,born:1,lvl:0});
                }
            }
            g.startBuild(true);
        }""")
    for size in WINDOWS + WIDE + [(2560,1440)]:
        check(size,'#tray-toggle','#tab-traps','#tab-deck','#item-spikes','#btn-settings','#btn-action')
        for selector in ('#app','#cv'):
            b = rect(selector)
            assert abs(b['width']-size[0]) < 1 and abs(b['height']-size[1]) < 1, (size,selector,b)
        assert page.evaluate('() => Math.abs(cv.width / cv.height - innerWidth / innerHeight) < .01')
        if size in WIDE or size[0] == 2560:
            assert rect('#tab-deck')['y'] > rect('#tab-traps')['y']
            assert page.evaluate("""() => {
                const g=window.__yatd, r=document.querySelector('#stage').getBoundingClientRect();
                return [g.fl.ent,g.fl.heart].every(p => {
                    const [x,y]=g.w2s(p.x+.5,p.y+.5);
                    return x>r.left && x<r.right && y>r.top && y<r.bottom
                });
            }"""), size
    if not desktop:
        # A deliberate pan and zoom must survive the round trip, too.
        def camera():
            return page.evaluate("""() => {
                const g=window.__yatd, c=g.camCentre();
                return [c.x,c.y,g.cam.s/g.buildScale()];
            }""")
        check((2560,1080),'#tray-toggle')
        initial=camera()
        assert abs(initial[0]-14)<.01 and abs(initial[1]-11)<.01,initial
        page.locator('#cv').dispatch_event('wheel',dict(deltaX=32,deltaY=-16,clientX=520,clientY=360))
        panned=camera()
        assert abs(initial[0]-panned[0])+abs(initial[1]-panned[1])>.1,(initial,panned)
        page.keyboard.press('Minus')
        zoomed=camera()
        assert zoomed[2]<panned[2] and max(abs(a-b) for a,b in zip(panned[:2],zoomed[:2]))<.01,(panned,zoomed)
        for size in [(1920,1080),(960,600),(2560,1080)]:
            check(size,'#tray-toggle')
            current=camera()
            assert max(abs(a-b) for a,b in zip(zoomed,current))<.01,(size,zoomed,current)
    # Simulate the visible rows of a late-game catalogue without changing the save.
    assert page.evaluate("""() => {
        const nodes=[...document.querySelectorAll('#tray>.item.art')].slice(0,6);
        for (const n of nodes)n.hidden=false;
        const ok=nodes.length===6 && nodes[3].getBoundingClientRect().top > nodes[0].getBoundingClientRect().bottom;
        window.__yatd.pickTab('traps');
        return ok;
    }""")
    page.evaluate('window.__yatd.startWave()')
    check((1920,1080),'#tray-toggle','#btn-settings')
    assert rect('#stage')['width'] >= 1880
    assert rect('#cv')['width'] == 1920
    print(name,'office, controls, map and raid OK')
    page.close()


def test():
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
        exercise(browser, True)
        if (ROOT / 'web.html').exists():
            exercise(browser, False)
        browser.close()


if __name__ == '__main__':
    test()
