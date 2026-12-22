"""Settings keep the source map alive, with its own camera and back stack."""
import os
from pathlib import Path
import tempfile

from playwright.sync_api import sync_playwright
from local_play import local_welcome

ROOT = Path(__file__).resolve().parents[1]
HOOK = '  // An example dungeon sits behind'
INSPECT = r"""
window.settingsQA = {
  remember(){
    this.frame=$('.of-frame');this.surface=$('.of-surface');
    this.view=$('.of-world').style.transform;
    return this.view;
  },
  state(){
    return [modalKind,$('#card').dataset.page,
      $('#overlay').classList.contains('home'),
      this.frame===$('.of-frame')&&this.surface===$('.of-surface')&&this.surface.width>0,
      this.view===$('.of-world')?.style.transform];
  },
  begin(raid){
    window.YD.mode='auto';
    ydPlay(false);while(modalKind)closeModal();
    if(raid){startWave();while(modalKind)closeModal();setTrayOpen(false);setPaused(false,true)}
    updateTray();updateHud();resize();draw();
  },
  game(){return [fl.phase,modalKind,paused,cv.width,cv.height]}
};
"""


def scenario(browser, fixture, width, height, lang, out):
    mobile = width < 1000
    page = browser.new_page(viewport=dict(width=width, height=height), locale=lang,
                            is_mobile=mobile, has_touch=mobile, device_scale_factor=2 if mobile else 1)
    page.set_default_timeout(12000)
    errors = []
    page.on('pageerror', lambda e: errors.append(e.stack))
    page.add_init_script("window.ydArchiveHTML=async()=>''")
    page.goto(fixture.as_uri())
    click = page.tap if mobile else page.click
    click('#yd-start')
    local_welcome(page, tap=mobile)
    click('#yd-skip-intro')
    page.wait_for_timeout(500)

    def shot(name):
        if out:
            page.wait_for_timeout(310)
            page.screenshot(path=str(out / f'{width}-{name}.png'))

    def office():
        state = page.evaluate('settingsQA.state()')
        assert state == ['start', 'office', True, True, True], state

    def close():
        page.locator('#yd-settings-window').wait_for(state='detached')
        office()

    initial = page.evaluate('settingsQA.remember()')
    scene = page.locator('.of-scene').bounding_box()
    page.mouse.move(scene['x'] + scene['width'] * .59, scene['y'] + scene['height'] * .54)
    page.mouse.wheel(0, -180)
    page.wait_for_function('t=>document.querySelector(".of-world").style.transform !== t', arg=initial)
    page.evaluate('settingsQA.remember()')
    shot('map')
    click('#yd-settings')
    sheet = page.locator('#yd-settings-window')
    assert sheet.evaluate('d=>d.matches(":modal") && d.scrollWidth<=d.clientWidth+1')
    office()
    shot('settings')
    # The levels stay locked until the player takes over from the automatic modes.
    assert page.evaluate('[...document.querySelectorAll("#gfx-seg button")].every(b=>b.disabled)')
    before = page.evaluate('document.documentElement.dataset.gfx')
    click('#gfx-rate [data-rate="manual"]')
    page.wait_for_function('m=>document.querySelector("#gfx-seg .on")?.dataset.gfx===m', arg=before)
    for mode in ('low','ultra'):
        click(f'#gfx-seg [data-gfx="{mode}"]')
        page.wait_for_function('m=>document.querySelector("#gfx-seg .on")?.dataset.gfx===m', arg=mode)
        office()
    for mode in ('auto30','auto60'):
        click(f'#gfx-rate [data-rate="{mode}"]')
        assert page.evaluate('[localStorage.getItem("yatd-gfx"),document.querySelectorAll("#gfx-rate .on").length,document.querySelectorAll("#gfx-seg .on,#gfx-seg :enabled").length]') == [mode,1,0]
        office()
    click('#yd-opt-data')
    click('#yd-reset-save')
    page.keyboard.press('Escape')
    page.locator('#yd-reset-cancel').wait_for(state='detached')
    assert sheet.is_visible()
    if page.locator('#yd-archive').count():
        click('#yd-archive')
        page.locator('#yd-archive-back').wait_for()
        assert page.evaluate('window.yatdBack()')
        page.locator('#yd-archive-window').wait_for(state='detached')
        assert sheet.is_visible()
    click('#yd-settings-window > .row .btn.primary')
    close()
    click('#yd-settings')
    page.keyboard.press('Escape')
    close()
    click('#yd-settings')
    assert page.evaluate('window.yatdBack()')
    close()
    if width in (390, 1366):
        click('#yd-settings')
        target = 'en' if lang == 'pl' else 'pl'
        with page.expect_navigation():
            click(f'#lang-seg [data-lang="{target}"]')
        click('#yd-start')
        click('#yd-settings')
        assert page.locator('#yd-settings-title').inner_text() == ('Settings' if target=='en' else 'Ustawienia')
        page.keyboard.press('Escape')
        page.locator('#yd-settings-window').wait_for(state='detached')
        for raid in (False,True):
            page.evaluate('r=>settingsQA.begin(r)',raid)
            click('#btn-settings')
            page.locator('#menu-back').wait_for()
            phase, mode, pause, w, h = page.evaluate('settingsQA.game()')
            assert phase == ('raid' if raid else 'build') and mode == 'menu' and (not raid or pause)
            click('#card .choices .btn:nth-child(2)')
            page.locator('#gfx-seg').wait_for()
            assert not page.locator('#yd-settings-window,.of-frame').count()
            assert page.evaluate('settingsQA.game()') == [phase,'settings',pause,w,h]
            shot(phase)
            page.keyboard.press('Escape')
            page.locator('#menu-back').wait_for()
            assert page.evaluate('settingsQA.game()') == [phase,'menu',pause,w,h]
            click('#menu-back')
            assert page.evaluate('settingsQA.game()')[1:3] == [None,False]
    assert not errors, errors
    print(width,height,lang,'PASS',flush=True)
    page.close()


if __name__ == '__main__':
    source = (ROOT / 'index.html').read_text()
    assert source.count(HOOK) == 1
    out = Path(os.environ['YATD_SCREENSHOTS']) if os.environ.get('YATD_SCREENSHOTS') else None
    if out:
        out.mkdir(exist_ok=True, parents=True)
    with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
        file = Path(work) / 'settings.html'
        file.write_text(source.replace(HOOK, INSPECT+HOOK))
        browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
        for w,h,language in [(1366,768,'pl'),(390,844,'en'),(320,568,'pl'),(844,390,'pl')]:
            scenario(browser, file, w, h, language, out)
        browser.close()
