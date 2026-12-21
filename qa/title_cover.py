"""Check title artwork coverage, proportions and controls before and after rotation."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
PHONES = [(390, 844), (844, 390), (360, 780), (780, 360), (320, 568), (568, 320),
          (412, 916), (916, 412), (600, 600), (768, 1024), (1024, 768)]
MONITORS = [(1280, 720), (1536, 864), (1366, 768), (2560, 1080), (1920, 540)]


def check(page, width, height):
    page.set_viewport_size(dict(width=width, height=height))
    result = page.evaluate("""() => {
        const get = selector => document.querySelector(selector);
        const canvas = get('.yd-scene canvas'), start = get('#yd-start');
        const rect = canvas.getBoundingClientRect(), button = start.getBoundingClientRect();
        const mark = get('.yd-mark').getBoundingClientRect();
        const edge = r => [r.left, r.top, innerWidth-r.right, innerHeight-r.bottom];
        // Enclose the animated heart at maximum pulse and keep the hero's head visible.
        const heart = new DOMRect(rect.x+rect.width*.67, rect.y+rect.height*.12,
                                  rect.width*.15, rect.height*.30);
        const hit = document.elementFromPoint(button.x+button.width/2, button.y+button.height/2);
        return {
            pixels: [canvas.width,canvas.height],
            ratio: rect.width / rect.height,
            gaps: [get('.yd-clip').getBoundingClientRect(), rect].flatMap(edge),
            margins: [button, mark, heart].flatMap(edge),
            clear: (mark.right < heart.left || mark.top > heart.bottom)
                && rect.y + rect.height*.53 < innerHeight,
            clickable: start.contains(hit)
        };
    }""")
    assert result['pixels'] == [528, 297] and abs(result['ratio']-16/9) < .001, result
    assert max(result['gaps']) < .5, (width, height, result)
    assert min(result['margins']) > -.5 and result['clear'] and result['clickable'], (width, height, result)


def test():
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
        for name, lang, mobile in [('index', 'pl', True), ('android', 'en', True),
                                   ('web', 'pl', False), ('demo', 'en', False)]:
            path = ROOT / (name + '.html')
            if name != 'index' and not path.exists():
                continue
            page = browser.new_page(locale=lang, is_mobile=mobile, has_touch=mobile,
                                    offline=True, service_workers='block', reduced_motion='reduce')
            page.goto(path.as_uri())
            page.wait_for_selector('#yd-start:enabled', timeout=8000)
            sizes = PHONES if mobile else MONITORS
            for width, height in sizes:
                check(page, width, height)
            print(name, lang, len(sizes), 'title viewports OK')
            page.close()
        browser.close()


if __name__ == '__main__':
    test()
