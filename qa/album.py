"""Album page, matching illustrations, locked cards, input and navigation."""
import os
import tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright
from local_play import local_welcome

ROOT = Path(__file__).resolve().parents[1]
HOOK = '  // An example dungeon sits behind'
TEST = """
window.albumTest=(empty=false)=>{
  userStarted=false;
  document.querySelector('#overlay').classList.add('home');
  const deck=UPGRADES.filter(u=>u.kind==='card'&&u.group!=='heart');
  const ids=['cooldown','web','fire','arrows','gate','walls','powder'].filter(id=>deck.some(u=>u.id===id));
  const gift=UPGRADES.find(u=>u.group==='heart'&&u.kind==='card');
  const profile=ydReadProfile();
  profile.collection=ydEmptyCollection();profile.collectionImported=true;profile.coins=820;
  window.alWallet=k=>ydBindery(k);
  window.alShop=()=>{
    ydPlay(false);
    run.shop.ids=['cooldown','fire','web','gift'];run.shop.rune='fire';
    run.deck=['cooldown'];run.freePicks=0;run.heartPicks=[];fl.essence=50;
    openModal({type:'shop'});
  };
  window.alRune=()=>{
    const power=famK('fire'),cd=cdOf('fire'),coins=fl.essence;
    if(runeBuy()!=='ok')throw Error('rune purchase');
    return [famK('fire')/power,cdOf('fire')/cd,coins-fl.essence,ydBindingEssence('gift')];
  };
  window.alDeck=()=>{closeModal();pickTab('deck');setTrayOpen(true,false);};
  window.alTool=()=>{
    run.unlocked.add('fire');pickTab('traps','fire');
    showTip('fire',document.querySelector('#item-fire'),'test');
  };
  window.alFrames=(key)=>ydFramed(key);
  const sample=empty?{cards:[],runes:{},fused:[]}:
    {cards:[...ids,gift.id,'gift'],fused:[ids[0]],runes:{fire:3,beast:4,undead:1,haunt:2}};
  ydMergeCollection(profile.collection,sample);ydSaveProfile(profile,!!window.YD.demo);
  if(empty===null)return;
  ydAlbum(document.querySelector('#card'),()=>{window.albumBack=true});
  const catalog=deck.slice().sort((a,b)=>'crl'.indexOf(a.rar)-'crl'.indexOf(b.rar));
  return {first:catalog.find(u=>ids.includes(u.id)).name,gift:gift.name,
    order:catalog.map(u=>[u.rar,ids.includes(u.id)?u.name:''])};
};
"""
CHECK = """()=>[...document.querySelectorAll('.al-face,.al-footer button,.al-tabs button,.al-head h2,.al-name,.al-detail,.al-deal,.al-craft,.al-copy,.al-compare,.al-description,.al-deal button,#album-workshop')]
.filter(e=>{
  const r=e.getBoundingClientRect();
  return r.left<0||r.top<0||r.bottom>innerHeight+1||r.right>innerWidth+1||e.scrollWidth>e.clientWidth+1||e.scrollHeight>e.clientHeight+1
}).map(e=>[e.className,e.textContent,e.clientWidth,e.scrollWidth,e.clientHeight,e.scrollHeight])"""

def geometry(p):
    # The art, checkout and navigation each own their space even when a
    # confirmation, different art or a two-line purchase result replaces it.
    assert not p.evaluate(CHECK),p.evaluate(CHECK)
    return p.evaluate('''()=>[...document.querySelectorAll('.album,.al-field,.al-detail,.al-frame,.al-art,.al-craft,.al-deal,.al-compare,.al-footer')].map(e=>{
        const {x,y,width,height}=e.getBoundingClientRect();
        if(e.matches('.al-frame,.al-art')&&Math.abs(width-height*112/156)>.1)
          throw Error('Card aspect ratio '+width+' x '+height);
        return [x,y,width,height];
    })''')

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
            p.add_init_script('Element.prototype.requestFullscreen=Element.prototype.webkitRequestFullscreen=undefined')
            p.goto(file.as_uri())
            p.evaluate('document.fonts.ready')
            p.evaluate('albumTest(null)')
            p.tap('#yd-start')
            local_welcome(p, tap=True)
            p.tap('#yd-news-go')
            p.tap('#yd-skip-intro')
            p.tap('#of-vault')
            p.tap('#of-visit-album')
            p.locator('#of-open-album').wait_for()
            p.wait_for_timeout(1200)
            if lang=='pl' and os.getenv('YATD_SCREENSHOTS'):
                p.screenshot(path=str(Path(os.environ['YATD_SCREENSHOTS'])/'album-office.png'))
            p.tap('#of-open-album')
            assert p.locator('.al-face .al-art').count()>=1
            p.tap('#yd-back')
            p.locator('#of-open-album').wait_for()
            p.evaluate('albumTest(true)')
            assert p.locator('.al-empty').count()==1 and not p.locator('.al-art').count()
            info=p.evaluate('albumTest()')
            # Traverse every back as well as the fronts. Discovery must never move a card.
            actual=p.evaluate('''() => {
              const rows=[];
              for(let i=0;i<200;i++){
                for(const card of document.querySelectorAll('.al-face')){
                  rows.push([card.dataset.rarity,card.querySelector('.al-name')?.textContent||'']);
                  if(card.classList.contains('al-locked')&&card.querySelector('img,button,.yd-foil'))
                    throw Error('revealed unopened card');
                }
                const next=document.querySelector('#album-next');
                if(next.disabled)break;
                next.click();
              }
              return rows;
            }''')
            assert actual==info['order']
            for w,h in [(390,844),(844,390),(320,568),(568,320),(360,640),(1280,768)]:
                p.set_viewport_size(dict(width=w,height=h))
                p.wait_for_timeout(80)
                p.tap('#album-workshop')
                frame=geometry(p)
                assert not p.evaluate(CHECK),(lang,w,p.evaluate(CHECK))
                p.tap('#album-bind')
                assert geometry(p)==frame
                assert not p.evaluate(CHECK),(lang,w,p.evaluate(CHECK))
                p.tap('#album-bind-no')
                assert geometry(p)==frame
                p.tap('#yd-back')
                for i in range(4):
                    p.locator(f'#album-tab-{i}').tap()
                    p.evaluate('Promise.all([...document.querySelectorAll(".al-art")].map(e=>e.decode()))')
                    if lang=='pl' and os.getenv('YATD_SCREENSHOTS') and ((w==390 and i==0) or (w==844 and i==1)):
                        p.screenshot(path=str(Path(os.environ['YATD_SCREENSHOTS'])/f'album{w}.png'))
                    assert not p.evaluate(CHECK),(lang,w,i,p.evaluate(CHECK))
                    geometry(p)
                    assert not p.locator('.al-locked img').count()
                    while not p.locator('button.al-face').count():
                        assert p.locator('#album-next').is_enabled(),(lang,w,i)
                        p.tap('#album-next')
                    p.locator('button.al-face').first.tap()
                    assert not p.evaluate(CHECK),(lang,w,i,p.evaluate(CHECK))
                    if i==0:
                        assert p.locator('.al-copy h3').inner_text()==info['first']
                        assert p.locator('.al-fused').count()==1
                        frame=geometry(p)
                        for fused in (False,True):
                            p.tap('.al-compare')
                            assert p.locator('.al-fused').is_visible()==fused
                            assert geometry(p)==frame
                        p.tap('#album-bind')
                        assert geometry(p)==frame
                        p.tap('#album-bind-no')
                        assert geometry(p)==frame
                        p.locator('#album-next').tap()
                        assert p.locator('.al-copy h3').inner_text()!=info['first']
                    if i==1:assert '3 / 5' in p.locator('.al-kind').inner_text()
                    if i==2:assert p.locator('.al-copy h3').inner_text()==info['gift']
                    p.locator('#yd-back').tap()
                    assert not p.locator('.al-detail').count()
            shots=os.getenv('YATD_SCREENSHOTS')
            def snap(name):
                if shots:p.screenshot(path=str(Path(shots)/f'{name}-{lang}.png'))
            p.set_viewport_size(dict(width=390,height=844))
            p.wait_for_timeout(120)
            for i,key in [(0,'cooldown'),(1,'rune:fire'),(3,'gift')]:
                p.tap(f'#album-tab-{i}')
                p.locator('button.al-face').first.tap()
                before=p.evaluate('alWallet().coins')
                frame=geometry(p)
                p.tap('#album-bind')
                assert geometry(p)==frame
                assert p.evaluate('alWallet().coins')==before
                assert '20' in p.locator('#album-bind-yes').inner_text()
                if not i:snap('frame-confirm')
                p.tap('#album-bind-no')
                assert not p.locator('.al-frame .yd-foil').count()
                assert p.evaluate('alWallet().coins')==before
                p.tap('#album-bind')
                p.tap('#album-bind-yes')
                assert p.evaluate('alWallet().coins')==before-20
                assert geometry(p)==frame
                assert p.evaluate('key=>alFrames(key)',key)
                assert p.locator('.al-frame.yd-framed .yd-foil').count()==1
                assert not p.locator('#album-bind').count()
                if i==0:snap('frame-card')
                if i==1:
                    assert not p.evaluate("alFrames('fire')"),'card and rune share a raw id'
                    assert ('8,16%' if lang=='pl' else '8.16%') in p.locator('.al-copy p').inner_text()
                    p.set_viewport_size(dict(width=844,height=390));p.wait_for_timeout(100)
                    snap('frame-rune')
                p.tap('#yd-back')
                assert p.locator('.al-face.yd-framed .yd-foil').count()==1
                assert not p.evaluate(CHECK),(lang,i,p.evaluate(CHECK))
            p.set_viewport_size(dict(width=390,height=844));p.wait_for_timeout(120)
            p.tap('#album-workshop')
            prices={'deck':[60,100,160],'runes':[30,50,80],'gifts':[40,65,95],'instant':[15,25,40]}
            levels=dict.fromkeys(prices,0)
            covers=set()
            for tab,(key,steps) in enumerate(prices.items()):
                p.tap(f'#album-tab-{tab}')
                assert p.locator('.al-detail').get_attribute('data-album')==key
                assert p.locator(f'#album-tab-{tab}').get_attribute('aria-pressed')=='true'
                covers.add(p.locator('.al-volume canvas').evaluate('c=>c.toDataURL()'))
                snap('album-'+key+'-start')
                for n,price in enumerate(steps):
                    before=p.evaluate('alWallet().coins')
                    frame=geometry(p)
                    assert str(price) in p.locator('#album-bind').inner_text()
                    p.tap('#album-bind')
                    if not n:snap('album-'+key+'-confirm')
                    prompt=p.locator('.al-prompt').inner_text()
                    assert p.locator(f'#album-tab-{tab}').evaluate('b=>b.firstChild.textContent') in prompt
                    p.tap('#album-bind-no')
                    assert p.evaluate('alWallet().coins')==before
                    p.tap('#album-bind');p.tap('#album-bind-yes')
                    assert geometry(p)==frame
                    levels[key]=n+1
                    state=p.evaluate('k=>alWallet(k)',key)
                    assert state['coins']==before-price and state['albums']==levels and state['level']==n+1
                    assert not p.evaluate(CHECK),(lang,tab,n,p.evaluate(CHECK))
                assert not p.locator('#album-bind').count()
                snap('album-'+key+'-max')
            assert len(covers)==4
            assert p.evaluate('alWallet().coins')==0
            p.tap('#yd-back')
            p.tap('#album-tab-1')
            p.locator('button.al-face').first.tap()
            text=p.locator('.al-copy p').inner_text()
            assert ('8,28%' if lang=='pl' else '8.28%') in text and ('4,14%' if lang=='pl' else '4.14%') in text
            snap('album-max-rune')
            p.tap('#yd-back')
            p.tap('#album-tab-2')
            p.locator('button.al-face').first.tap()
            assert p.locator('#album-bind').is_disabled()
            p.tap('#yd-back')
            p.locator('#album-tab-0').tap()
            p.locator('#album-next').tap()
            assert p.locator('#album-prev').is_enabled()
            p.locator('#yd-back').tap()
            assert p.evaluate('window.albumBack')
            p.evaluate('alShop()')
            p.wait_for_timeout(1150)
            assert p.locator('#offer-0.yd-framed .yd-foil,#shop-rune.yd-framed .yd-foil,.slot.yd-framed .yd-foil').count()==3
            assert not p.locator('#offer-1 .yd-foil').count()
            snap('frame-market')
            p.locator('#offer-0').hover()
            p.mouse.down()
            p.locator('.yd-pop[data-card="cooldown"]').wait_for(state='visible')
            assert p.locator('.yd-pop .yd-boost').count()==1
            p.mouse.move(160,465,steps=6)
            assert p.locator('.yd-lifted .yd-foil').count()==1
            p.keyboard.press('Escape');p.mouse.up()
            p.locator('#shop-rune').hover()
            p.mouse.down()
            p.locator('.yd-pop[data-card="rune:fire"]').wait_for(state='visible')
            assert ('8,28%' if lang=='pl' else '8.28%') in p.locator('.yd-pop').inner_text()
            p.mouse.up()
            power,cooldown,cost,essence=p.evaluate('alRune()')
            assert abs(power-1.0828)<1e-8 and abs(cooldown-.9586)<1e-8,(power,cooldown)
            assert cost==5 and abs(essence-1.4)<1e-8,(cost,essence)
            p.evaluate('alDeck()')
            held=p.locator('#tray [data-ck=d][data-ci="0"]')
            held.wait_for(state='visible')
            assert held.locator('.yd-foil').count()==1
            # The deck starts a hold timer, then paints its popup. Neither
            # the previous shop tip nor a fixed delay proves it is ready.
            held.hover();p.mouse.down()
            p.locator('.yd-hand-tip[data-card="cooldown"]').wait_for(state='visible')
            assert p.locator('.yd-hand-tip .yd-foil').count()==1
            assert ('3,5%' if lang=='pl' else '3.5%') in p.locator('.yd-hand-tip .yd-boost').inner_text()
            snap('frame-in-hand')
            p.mouse.move(170,480,steps=6)
            assert p.locator('.yd-moving-card .yd-foil').count()==1
            p.mouse.up()
            p.evaluate('alTool()')
            fine=p.locator('#tip .fine').inner_text()
            assert ('8,28%' if lang=='pl' else '8.28%') in fine and ('4,14%' if lang=='pl' else '4.14%') in fine
            assert not errors,errors
            print(lang,'6 layouts, 4 tabs, sorting, frames, upgrades and drag OK')
            p.close()
        browser.close()

if __name__=='__main__':
    test()
