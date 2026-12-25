"""Every window of the office and the dungeon: solid background, even edges, no overlapping and no cut text.

Opens each window with its own function at phone and desktop sizes, in Polish and
English. Run after build.py --web (accounts and friends) or on index.html alone.
The panel of every office room is checked too, before and after the rooms are built,
with nothing chosen and with each exhibit chosen, also on tall desktop windows.
Usage: window_layout.py [file] ; SHOTS=<dir> also saves a picture of every window,
ONLY=shop,news checks some of them (ONLY=rooms just the rooms), LANGS=pl one language and
SIZES=1920x1080,1000x960 these window sizes, so parts can run side by side.
"""
import json
import os
import sys
import tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
HOOK = '  // An example dungeon sits behind'
SIZES = [(360, 640), (412, 800), (320, 568), (412, 915), (800, 360), (1280, 720)]
# From 880 px of height the exhibits turn into cards with a picture and a description.
ROOM_SIZES = SIZES + [(1080, 1920), (1366, 768), (1000, 960), (1100, 1080), (1250, 1040), (1440, 1070),
                      (1920, 1080), (1100, 1185), (1536, 1230), (2560, 1440)]
if os.environ.get('SIZES'):
    SIZES = ROOM_SIZES = [tuple(map(int, s.split('x'))) for s in os.environ['SIZES'].split(',')]

CHECK = r"""(part)=>{
 const issues=[],dialogs=[...document.querySelectorAll('dialog[open]')];
 const card=document.querySelector('#card');
 const clear=e=>{const s=getComputedStyle(e);return s.backgroundImage==='none'&&s.backgroundColor==='rgba(0, 0, 0, 0)'};
 let root=dialogs.at(-1)||card.querySelector(':scope>.yd-pane')||card;
 // Some dialogs are an invisible frame around the window itself.
 if(root.tagName==='DIALOG'&&clear(root)&&root.childElementCount===1)root=root.firstElementChild;
 if(part)root=card.querySelector(part);
 const page=!!part||root===card&&document.querySelector('#overlay').classList.contains('home');
 const R=e=>e.getBoundingClientRect(),name=e=>(e.id?'#'+e.id:e.tagName.toLowerCase()+(e.classList[0]?'.'+e.classList[0]:''))+(e.innerText?' "'+e.innerText.trim().slice(0,24).replace(/\s+/g,' ')+'"':'');
 const seen=e=>e.checkVisibility({checkOpacity:true,checkVisibilityCSS:true})&&R(e).width>1&&R(e).height>1;
 // The part of a rectangle that scrolling and clipping ancestors leave on the screen.
 const clip=(r,e)=>{
   let q={l:r.left,r:r.right,t:r.top,b:r.bottom},cut=null;
   for(let p=e;p&&p!==document.documentElement;p=p.parentElement){
     const s=getComputedStyle(p),c=R(p);
     if(s.overflowX!=='visible'){if(!(/auto|scroll/.test(s.overflowX)&&p.scrollWidth>p.clientWidth+1)&&(q.r>c.right+1.5||q.l<c.left-1.5))cut=cut||p;q.l=Math.max(q.l,c.left);q.r=Math.min(q.r,c.right)}
     if(s.overflowY!=='visible'){
       const scroll=/auto|scroll/.test(s.overflowY)&&p.scrollHeight>p.clientHeight+1;
       if(!scroll&&(q.b>c.bottom+2.5||q.t<c.top-2.5))cut=cut||p;
       if(scroll&&(q.b>c.bottom||q.t<c.top)){q.t=Math.max(q.t,c.top);q.b=Math.min(q.b,c.bottom);if(q.b-q.t<2)return [null,null]}
       q.t=Math.max(q.t,c.top);q.b=Math.min(q.b,c.bottom)
     }
     if(p===root)break;
   }
   return [q.r-q.l>1&&q.b-q.t>1?q:null,cut];
 };
 // 1. The window hides what lies behind it.
 if(!page){
   const s=getComputedStyle(root),layers=s.backgroundImage.split(/,\s*(?=[a-z-]*gradient\()/),solid=/^rgb\(/.test(s.backgroundColor)||layers.some(l=>/gradient/.test(l)&&!/rgba|transparent|\/ /.test(l));
   if(!solid)issues.push('see-through '+name(root).slice(0,40)+' '+s.backgroundColor+' '+s.backgroundImage.slice(0,60));
   if(s.opacity!=='1')issues.push('see-through opacity '+s.opacity);
   const r=R(root);
   if(r.left<-1||r.top<-1||r.right>innerWidth+1||r.bottom>innerHeight+1)issues.push('off screen '+JSON.stringify(r));
 }
 const LOOSE='.tech-map,.offers,.slot,.fam';
 const all=[...root.querySelectorAll('*')].filter(e=>!e.closest('.of-underlay,svg')&&seen(e));
 // Every control wears the game's font, not the one of the system.
 for(const e of all)if(e.matches('button,select,input:not([type=checkbox],[type=range],[type=radio]),textarea')&&/^(arial|system-ui|sans-serif|-apple|menu)/i.test(getComputedStyle(e).fontFamily))issues.push('plain system control '+name(e));
 // 2. Boxes that reach the side of the window end on the same line.
 const boxed=e=>{const s=getComputedStyle(e);return parseFloat(s.borderRightWidth)>0&&s.borderRightStyle!=='none'&&!/, 0\)$/.test(s.borderRightColor)&&parseFloat(s.borderLeftWidth)>0};
 // Nodes of the tree sit on a map that the player drags, and offers are loose cards.
 const boxes=all.filter(e=>!e.closest(LOOSE)&&boxed(e)&&!all.some(p=>p!==e&&p.contains(e)&&boxed(p))&&R(e).height>18);
 const shown=boxes.map(e=>[e,clip(R(e),e)[0]]).filter(([,q])=>q);
 for(const side of ['l','r']){
   if(shown.length<2)break;
   const v=shown.map(([e,q])=>[side==='l'?q.l:-q.r,e]).sort((a,b)=>a[0]-b[0]),near=v.filter(x=>x[0]-v[0][0]<=14);
   if(near.length>1&&near.at(-1)[0]-near[0][0]>1.6)
     issues.push('uneven '+(side==='l'?'left':'right')+' '+(near.at(-1)[0]-near[0][0]).toFixed(1)+' px: '+name(near[0][1])+' | '+name(near.at(-1)[1]));
 }
 // 3. Text is whole and nothing lies on top of it.
 const texts=[];
 for(const e of all){
   const nodes=[...e.childNodes].filter(n=>n.nodeType===3&&n.data.trim());
   if(!nodes.length)continue;
   const s=getComputedStyle(e);
   if(s.textOverflow==='ellipsis'&&s.overflowX!=='visible'&&e.scrollWidth>e.clientWidth+1)issues.push('shortened '+name(e));
   for(const n of nodes){
     const g=document.createRange();g.selectNodeContents(n);
     for(const r of g.getClientRects()){
       if(r.width<2)continue;
       const pad=Math.max(0,(r.height-parseFloat(s.fontSize)*1.02)/2),[q,cut]=clip({left:r.left,right:r.right,top:r.top+pad,bottom:r.bottom-pad},e);
       if(cut)issues.push('cut '+name(e)+' by '+name(cut).slice(0,40));
       if(q&&q.b-q.t>4)texts.push([e,n,q]);
     }
   }
 }
 const hit=(a,b)=>Math.min(a.r,b.r)-Math.max(a.l,b.l)>2.5&&Math.min(a.b,b.b)-Math.max(a.t,b.t)>3;
 for(let i=0;i<texts.length;i++)for(let j=i+1;j<texts.length;j++)
   if(texts[i][1]!==texts[j][1]&&hit(texts[i][2],texts[j][2]))issues.push('text over text '+name(texts[i][0])+' | '+name(texts[j][0]));
 for(const b of all.filter(e=>e.matches('button,a,input,select,textarea'))){
   const q=clip(R(b),b)[0];if(!q)continue;
   for(const [e,,t] of texts)if(!b.contains(e)&&!e.contains(b)&&hit(q,t))issues.push('text under a button '+name(e)+' | '+name(b));
 }
 // The parts of a room's panel keep to their own place, one under another.
 if(part){
   const rows=[...root.children].filter(seen);
   if(root.scrollHeight>root.clientHeight+2)issues.push('panel too short by '+(root.scrollHeight-root.clientHeight));
   for(const e of rows)if(e.matches('.of-tabs,.of-detail,.of-upgrade')&&e.scrollHeight>e.clientHeight+2)issues.push('no room in '+name(e).slice(0,40)+' for '+(e.scrollHeight-e.clientHeight)+' px');
   for(const b of root.querySelectorAll('.of-tabs button')){const c=b.querySelector('canvas');if(c&&seen(c)&&R(c).height<30)issues.push('tiny picture '+name(b)+' '+R(c).height)}
 }
 // Two buttons never share a spot.
 const buttons=all.filter(e=>e.matches('button:not(.slot)')).map(e=>[e,clip(R(e),e)[0]]).filter(x=>x[1]);
 for(let i=0;i<buttons.length;i++)for(let j=i+1;j<buttons.length;j++)
   if(!buttons[i][0].contains(buttons[j][0])&&hit(buttons[i][1],buttons[j][1]))issues.push('buttons overlap '+name(buttons[i][0])+' | '+name(buttons[j][0]));
 return [...new Set(issues)];
}"""

# Windows that open over the office: name, code run inside the game.
OFFICE = [
    ('new dungeon', "ydSetup($('#card'))"),
    ('tutorial setup', "ydSetup($('#card'),true)"),
    ('replace the run', "ydAsk($('#card'),false,ydRead())"),
    *[(f'codex {i}', f"ydBook($('#card'));$('#section-{i}').click()") for i in range(6)],
    ('contracts daily', "ydContracts($('#card'))"),
    ('contracts weekly', "ydContracts($('#card'),'weekly')"),
    ('contracts career', "ydContracts($('#card'),'career')"),
    ('album', "ydAlbum($('#card'))"),
    ('research tree', "ydTech($('#card'))"),
    ('mint', "ydVault($('#card'))"),
    ('ruby shop', "$('#yd-store').click()"),
    ('battle pass', "$('#yd-pass').click()"),
    ('settings', "$('#yd-settings').click()"),
    ('profile', "$('.profile-name').closest('button').click()"),
    ('friends', "ydOpenFriends()"),
    ('cloud', "ydOpenCloud($('#card'))"),
    ('changelog', "$('#yd-settings').click() THEN $('#yd-changelog').click()"),
    ('clear the save', "$('#yd-settings').click() THEN $('#yd-reset-save').click()"),
    ('older versions', "$('#yd-settings').click() THEN $('#yd-archive').click()"),
    ('welcome', "localStorage.removeItem('yatd-notice-v1');ydWelcome($('#card'),()=>{})"),
    ('what is new', "localStorage.removeItem('yatd-news-v1');ydNews($('#card'),()=>{},false)"),
    ('survey', "ydSurvey(()=>{})"),
    ('legal birth year', "localStorage.removeItem('yatd-age-v1');ydConsentSheet($('#yd-settings'),()=>{})"),
    ('legal consent', "ydSetBirthYear(1990);ydConsentSheet($('#yd-settings'),()=>{})"),
    ('legal data', "ydDataInfo($('#yd-settings'))"),
    ('legal delete', "localStorage.setItem(ydCloudKey,JSON.stringify({tag:'Mrok#0042',revision:1}));ydDeleteAccount($('#yd-settings'));localStorage.removeItem(ydCloudKey);if(!$('#yd-delete-window'))throw Error('closed')"),
    ('legal nick', "ydReportNick({id:'a',nick:'Kruk'},$('#yd-settings'))"),
]
START = r"""
closeModal();userStarted=true;
{const rand=Math.random;let seed=7110;
Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
try{newRun(false)}finally{Math.random=rand}}
closeModal();fl.essence=500;run.wave=9;run.waves.push({heroes:[]});run.pactDebt=2;run.nextFor=9;
for(const t of Object.keys(ITEMS))run.unlocked.add(t);
resize();
"""
ITEM = "[...fl.items.values()].find(t=>MONSTERS[t.type]||t.type==='spikes')"
DUNGEON = [
    *[(k, f"openModal({{type:'{k}',e:500,stages:[2,3,4]}})") for k in
      ['menu', 'keys', 'tests', 'unspent', 'name', 'families', 'esencja', 'hungerTip', 'heart', 'onb', 'settings', 'news', 'shop']],
    ('raid map', "run.waves=[{wave:1,time:9,raid:ydRaidRecord(),stats:{},heroes:[]}];ydOpenRaidMap(run.waves,1,()=>{})"),
    ('runs', "openModal({type:'runs',back:()=>{}})"),
    ('menu, leave', "openModal({type:'menu'});$('#card .choices').lastElementChild.click()"),
    ('item', f"{{const t={ITEM};t.lvl=1;openModal({{type:'item',k:key(t.x,t.y)}})}}"),
    ('level 3 branch', f"{{const t={ITEM};t.lvl=2;openModal({{type:'branch',k:key(t.x,t.y)}})}}"),
    ('breach', f"{{const t={ITEM};run.layout.breach={{fresh:true}};fl.breach={{x:t.x,y:t.y}};openModal({{type:'breach'}})}}"),
    ('hero', "openModal({type:'news'}) THEN $('#scout-hero-0').click()"),
]

OFFICE_OPEN = r"""built=>{
 document.querySelectorAll('dialog[open]').forEach(d=>d.close());
 ydEval(`closeModal();openModal({type:'start'});{const p=ydReadProfile();p.halls=${built}?Object.keys(ydHallPrices):[];p.coins=${built}?5000:20;ydSaveProfile(p,false)}
  document.querySelector('#card').replaceChildren();ydOffice(document.querySelector('#card'))`);
 return [...document.querySelectorAll('.of-interior')].map(e=>e.dataset.room)}"""
ROOM = r"""room=>{
 document.getElementById('of-'+room).click();
 return [...document.querySelectorAll('.of-panel .of-tabs button')].map(b=>b.id)}"""


def check_rooms(page, lang, shots, found):
    """The panel of each room: exhibits, their descriptions, the upgrade and the price."""
    for w, h in ROOM_SIZES:
        page.set_viewport_size(dict(width=w, height=h))
        for built in (True, False):
            rooms = page.evaluate(OFFICE_OPEN, built)
            assert len(rooms) > 15, rooms
            for room in rooms:
                exhibits = page.evaluate(ROOM, room)
                page.evaluate("()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))")
                if shots:
                    Path(shots).mkdir(exist_ok=True)
                    page.screenshot(path=f"{shots}/room-{room}-{'built' if built else 'plan'}-{lang}-{w}x{h}.png")
                # Choosing an exhibit lays the panel out at once, so one call can go through all of them.
                results = page.evaluate("([ids])=>{const check=" + CHECK + ";return [null,...ids].map(id=>{if(id)document.getElementById(id).click();return check('.of-panel')})}", [exhibits])
                for chosen, issues in zip([None, *exhibits], results):
                    name = f"room {room}{'' if built else ' unbuilt'}{' ' + chosen if chosen else ''}"
                    for i in issues[:6]:
                        print('FAIL', name, lang, f'{w}x{h}', i, flush=True)
                    if issues:
                        found.setdefault(name, []).append((lang, w, h, issues))


def main():
    source = Path(sys.argv[1]) if len(sys.argv) > 1 else next(p for p in (ROOT / 'web.html', ROOT / 'index.html') if p.exists())
    html = source.read_text()
    assert html.count(HOOK) == 1
    shots = os.environ.get('SHOTS')
    found, skipped = {}, {}
    with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
        file = Path(work) / 'check.html'
        file.write_text(html.replace(HOOK, 'window.ydEval=s=>eval(s);\n' + HOOK))
        browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
        for lang in os.environ.get('LANGS', 'pl,en').split(','):
            page = browser.new_page(locale=lang, viewport=dict(width=412, height=800), has_touch=True, reduced_motion='reduce')
            page.route('https://**', lambda route: route.abort())
            page.set_default_timeout(5000)
            page.goto(file.as_uri())
            page.evaluate("()=>{localStorage.setItem('yatd-notice-v1','0.38.1');localStorage.setItem('yatd-news-v1','0.38.1');localStorage.setItem('yatd-office-tour-v1','imported')}")
            page.reload()
            page.wait_for_selector('#yd-start:enabled')
            page.evaluate('document.fonts.ready')
            for part, windows in (('office', OFFICE), ('dungeon', DUNGEON)):
                if part == 'dungeon':
                    page.evaluate("s=>{ydEval(s)}", START)
                for name, code in windows:
                    if os.environ.get('ONLY') and not any(o in name for o in os.environ['ONLY'].split(',')):
                        continue
                    for w, h in SIZES:
                        page.set_viewport_size(dict(width=w, height=h))
                        try:
                            page.evaluate("""([part])=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());
                                if(part==='office')ydEval("closeModal();openModal({type:'start'})");else ydEval('modalQueue.length=0;closeModal()');
                                if(part==='office')ydEval("ydOffice($('#card'))")}""", [part])
                            page.wait_for_timeout(30)
                            # A step after another one: the window it needs is open by then.
                            for step in code.split(' THEN '):
                                page.evaluate('s=>{ydEval(s)}', step)
                                page.wait_for_timeout(30)
                        except Exception as e:
                            skipped[name] = str(e).split('\n')[0][:160]
                            break
                        page.wait_for_timeout(90)
                        issues = page.evaluate(CHECK)
                        page.evaluate("document.querySelectorAll('#card *,dialog[open] *').forEach(e=>{if(!e.closest('.of-underlay')&&e.scrollHeight>e.clientHeight+1&&/auto|scroll/.test(getComputedStyle(e).overflowY))e.scrollTop=1e5})")
                        page.wait_for_timeout(40)
                        issues += [i for i in page.evaluate(CHECK) if i not in issues]
                        if shots:
                            Path(shots).mkdir(exist_ok=True)
                            page.screenshot(path=f"{shots}/{name.replace(' ', '-').replace(',', '')}-{lang}-{w}.png")
                        for i in issues[:6]:
                            print('FAIL', name, lang, f'{w}x{h}', i, flush=True)
                        if issues:
                            found.setdefault(name, []).append((lang, w, h, issues))
            if not os.environ.get('ONLY') or 'rooms' in os.environ['ONLY'].split(','):
                page.evaluate("()=>localStorage.clear()")
                page.evaluate("()=>{localStorage.setItem('yatd-notice-v1','0.38.1');localStorage.setItem('yatd-news-v1','0.38.1');localStorage.setItem('yatd-office-tour-v1','imported')}")
                page.reload()
                page.wait_for_selector('#yd-start:enabled')
                page.evaluate('document.fonts.ready')
                check_rooms(page, lang, shots, found)
            page.close()
        browser.close()
    print(json.dumps(dict(windows=len(OFFICE) + len(DUNGEON), failing=len(found), could_not_open=skipped), ensure_ascii=False))
    assert not found and not skipped


if __name__ == '__main__':
    main()
