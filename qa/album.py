"""Album page, matching illustrations, locked cards, input and navigation."""
import os
import tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
HOOK = '  // An example dungeon sits behind'
TEST = """
window.albumTest=(empty=false)=>{
  userStarted=false;
  document.querySelector('#overlay').classList.add('home');
  const deck=UPGRADES.filter(u=>u.kind==='card'&&u.group!=='heart');
  const ids=deck.filter((u,i)=>i%5===1).slice(0,7).map(u=>u.id);
  const gift=UPGRADES.find(u=>u.group==='heart'&&u.kind==='card');
  const profile=ydReadProfile();
  profile.collection=ydEmptyCollection();profile.collectionImported=true;
  const sample=empty?{cards:[],runes:{},fused:[]}:
    {cards:[...ids,gift.id,'gift'],fused:[ids[0]],runes:{fire:3,beast:4,undead:1,haunt:2}};
  ydMergeCollection(profile.collection,sample);ydSaveProfile(profile,!!window.YD.demo);
  if(empty===null)return;
  ydAlbum(document.querySelector('#card'),()=>{window.albumBack=true});
  return {first:deck.find(u=>ids.includes(u.id)).name,gift:gift.name};
};
"""
CHECK = """()=>[...document.querySelectorAll('.al-face,.al-footer button,.al-tabs button,.al-head h2,.al-name,.al-detail')]
.filter(e=>{
  const r=e.getBoundingClientRect();
  return r.left<0||r.top<0||r.bottom>innerHeight+1||r.right>innerWidth+1||e.scrollWidth>e.clientWidth+1||e.scrollHeight>e.clientHeight+1
}).map(e=>[e.className,e.textContent,e.clientWidth,e.scrollWidth,e.clientHeight,e.scrollHeight])"""

def test():
    game=(ROOT/'index.html').read_text(encoding='utf-8')
    assert game.count(HOOK)==1
    with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
        file=Path(work)/'index.html'
        file.write_text(game.replace(HOOK,TEST+HOOK),encoding='utf-8')
        browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--no-sandbox'])
        for lang in ('pl','en'):
            p=browser.new_page(locale=lang,has_touch=True,is_mobile=True,viewport=dict(width=390,height=844))
            p.set_default_timeout(4500)
            errors=[]
            p.on('pageerror',lambda e: errors.append(e.stack))
            p.add_init_script(f"localStorage.setItem('yatd-lang','{lang}')")
            p.goto(file.as_uri())
            p.evaluate('document.fonts.ready')
            p.evaluate('albumTest(null)')
            p.tap('#yd-start')
            p.tap('#yd-skip-intro')
            p.tap('#of-vault')
            p.tap('#of-visit-album')
            p.locator('#of-open-album').wait_for()
            p.wait_for_timeout(1200)
            if lang=='pl' and os.getenv('YATD_SCREENSHOTS'):
                p.screenshot(path=str(Path(os.environ['YATD_SCREENSHOTS'])/'album-office.png'))
            p.tap('#of-open-album')
            assert p.locator('.al-face .al-art').count()==7
            p.tap('#yd-back')
            p.locator('#of-open-album').wait_for()
            p.evaluate('albumTest(true)')
            assert p.locator('.al-empty').count()==1 and not p.locator('.al-art').count()
            info=p.evaluate('albumTest()')
            for w,h in [(390,844),(844,390),(320,568),(568,320),(360,640),(1280,768)]:
                p.set_viewport_size(dict(width=w,height=h))
                p.wait_for_timeout(80)
                for i in range(4):
                    p.locator(f'#album-tab-{i}').tap()
                    p.evaluate('Promise.all([...document.querySelectorAll(".al-art")].map(e=>e.decode()))')
                    if lang=='pl' and os.getenv('YATD_SCREENSHOTS') and ((w==390 and i==0) or (w==844 and i==1)):
                        p.screenshot(path=str(Path(os.environ['YATD_SCREENSHOTS'])/f'album{w}.png'))
                    assert not p.evaluate(CHECK),(lang,w,i,p.evaluate(CHECK))
                    assert not p.locator('.al-locked img').count()
                    p.locator('button.al-face').first.tap()
                    assert not p.evaluate(CHECK),(lang,w,i,p.evaluate(CHECK))
                    if i==0:
                        assert p.locator('.al-copy h3').inner_text()==info['first']
                        assert p.locator('.al-fused').count()==1
                        p.locator('#album-next').tap()
                        assert p.locator('.al-copy h3').inner_text()!=info['first']
                    if i==1:assert '3 / 5' in p.locator('.al-kind').inner_text()
                    if i==2:assert p.locator('.al-copy h3').inner_text()==info['gift']
                    p.locator('#yd-back').tap()
                    assert not p.locator('.al-detail').count()
            p.locator('#album-tab-0').tap()
            p.locator('#album-next').tap()
            assert p.locator('#album-prev').is_enabled()
            p.locator('#yd-back').tap()
            assert p.evaluate('window.albumBack')
            assert not errors,errors
            print(lang,'6 layouts, 4 tabs, details and navigation OK')
            p.close()
        browser.close()

if __name__=='__main__':
    test()
