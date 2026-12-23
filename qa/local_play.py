"""First-visit choice for tests that exercise the game without a cloud account.

A new player meets the welcome form, then the dungeon tutorial, and sees the
office after leaving it. Importing this module puts every fresh profile at that first return, so
that a test can go straight to the office. qa/onboarding.py covers the way
there and sets DUNGEON_FIRST before it opens a page.
"""
from playwright.sync_api import Browser, Page

DUNGEON_FIRST = False
# Chromium sometimes drops the latest localStorage writes of a large file://
# page when it reloads (a plain page without the game does it too). Page.reload
# keeps a copy in window.name, and the new document puts it back if they are gone.
KEEP = """()=>{
  if(location.protocol!=='file:')return;
  const mark=String(Math.random());
  window.name='yd-keep:'+JSON.stringify([mark,Object.entries(localStorage)]);
  localStorage.setItem('yd-keep',mark);
}"""
RESTORE = """try{
  if(window===window.top&&window.name.startsWith('yd-keep:')){
    const [mark,rows]=JSON.parse(window.name.slice(8));
    if(localStorage.getItem('yd-keep')!==mark){localStorage.clear();for(const [k,v] of rows)localStorage.setItem(k,v)}
    localStorage.removeItem('yd-keep');window.name='';
  }
}catch(e){}"""
FIRST_RETURN = """try{
  if(window===window.top&&!localStorage.length)
    for(const demo of ['','-demo'])localStorage.setItem('yatd-office-tour-v1'+demo,'office');
}catch(e){}"""


def _start_at_office(name):
    make = getattr(Browser, name)
    def opened(*args, **kwargs):
        target = make(*args, **kwargs)
        target.add_init_script(RESTORE)
        if not DUNGEON_FIRST:
            target.add_init_script(FIRST_RETURN)
        return target
    setattr(Browser, name, opened)


for _name in ('new_page', 'new_context'):
    _start_at_office(_name)


_reload = Page.reload


def _reload_keeping_storage(page, **kwargs):
    if page.url.startswith('file:'):
        page.evaluate(KEEP)
    return _reload(page, **kwargs)


Page.reload = _reload_keeping_storage


def answer_consent(page, agree=False):
    # Public builds ask an adult once whether reports may be sent.
    if not page.locator('.yd-consent').count():
        return
    if page.locator('#yd-birth-year').count():
        page.select_option('#yd-birth-year', '1990')
        page.click('#yd-age-next')
    page.click('#yd-consent-yes' if agree else '#yd-consent-no')


def local_welcome(page, *, tap=False, agree=False):
    # File-based tests don't normally mock requests. Keep cloud writes blocked
    # even if a future regression wires the wrong handler to the local button.
    if page.url.startswith('file:'):
        page.route('https://**/sync/v1*', lambda route: route.abort())
    local = page.locator('#yd-welcome-local')
    primary = page.locator('#yd-welcome-go')
    primary.wait_for(state='visible')
    # Demo, linked profiles and earlier builds have only the continue button.
    button = local if local.is_visible() else primary
    if tap:
        button.tap()
    else:
        button.click()
    answer_consent(page, agree)
