"""Measure controls on local Android, Windows and Web builds, including the widest strings.

Run after build.py --android, --desktop and --web. Exercise the same controls under both modal
hosts. settings_background.py covers actual game navigation and pause state.
"""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
MOBILE = [(320,480),(320,568),(568,320),(390,844),(844,390),(640,360)]
DESKTOP = [(590,760),(800,540),(1366,768),(1920,1080)]
BUILDS = [
    ('android', 'https://appassets.androidplatform.net/index.html', True, MOBILE),
    ('desktop', 'https://yatd.example/index.html', False, DESKTOP),
    ('web', 'https://akrobacjum.github.io/yatd-4da7ul8eap/', False, DESKTOP)
]
HOOK = '  // An example dungeon sits behind'
INSPECT = r"""
window.openOptionsQA = office => {
  window.YD.mode='classic'; // This exposes more controls than auto.
  window.ydArchiveHTML=async()=>''; // No historic game is launched.
  localStorage.setItem(ydCloudKey,JSON.stringify({tag:'Tester#0567',revision:42}));
  lastTransfer=L('Przekazano raport bez potwierdzenia zapisu przez serwer.',
                 'Submitted without server confirmation.');
  if(office)ydOfficeSettings();
  else openModal({type:'settings'});
};
"""
MEASURE = r"""
() => {
  const box=document.querySelector('.yd-settings'), problems=[];
  const id=n=>n.id||n.className||n.tagName;
  const rect=n=>n.getBoundingClientRect();
  const bounds=n=>[rect(n).left,rect(n).top,rect(n).width,rect(n).height].map(Math.round);
  const controls=host=>[host,...host.querySelectorAll('button,input')].filter(n=>n.getClientRects().length);
  function fit(host) {
    const r=rect(host);
    if(r.left<-.5||r.top<-.5||r.right>innerWidth+.5||r.bottom>innerHeight+.5)
      problems.push(['viewport',id(host),bounds(host)]);
    for(const n of [host,...host.querySelectorAll('*')]){
      if(!n.getClientRects().length)continue;
      const b=rect(n),list=n.closest('.yd-scrolls'),row=list&&list!==n;   // rows may wait below the edge of a list
      if(b.left<r.left-1||b.right>r.right+1||!row&&(b.top<r.top-1||b.bottom>r.bottom+1))
        problems.push(['outside',id(host),id(n)]);
      if((n.clientWidth && n.scrollWidth>n.clientWidth+1)||(n.clientHeight && !n.matches('.yd-scrolls') && n.scrollHeight>n.clientHeight+1))
        problems.push(['overflow',id(n),n.scrollWidth-n.clientWidth,n.scrollHeight-n.clientHeight]);
    }
    const items=controls(host).slice(1).filter(n=>{
      const list=n.closest('.yd-scrolls');   // clipped rows of a list do not cover anything
      return !list||rect(n).top>=rect(list).top-1&&rect(n).bottom<=rect(list).bottom+1;
    });
    items.forEach((n,i)=>{
      const a=rect(n);
      for(const other of items.slice(i+1)){
        const b=rect(other);
        if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>1 && Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1)
          problems.push(['overlap',id(n),id(other)]);
      }
    });
  }
  function stable(nodes) {
    const expected=nodes.map(bounds);
    return () => nodes.forEach((n,i)=>{
      if(bounds(n).some((v,j)=>Math.abs(v-expected[i][j])>1))
        problems.push(['moved',id(n),expected[i],bounds(n)]);
    });
  }
  const tabs=[...box.querySelectorAll('.yd-opt-nav button')];
  if(tabs.length!==5)throw Error('Missing a settings group');
  const fixed=stable([box,...tabs,box.querySelector('.row .primary')]);
  for(const tab of tabs){
    tab.click();fixed();fit(box);
    const unchanged=stable(controls(box));
    for(const n of box.querySelectorAll('section:not([hidden]) :is([data-rate],[data-gfx],.yd-opt-actions .btn:not(#yd-full),input,#yd-share-tests)')){
      if(n.type==='range'){
        const original=n.value;
        for(const v of [n.min,n.max,original]){
          n.value=v;n.dispatchEvent(new Event('input',{bubbles:true}));unchanged();fit(box);
        }
      } else {
        n.click();unchanged();fit(box);
        if(!n.dataset.gfx&&!n.dataset.rate){n.click();unchanged();fit(box)}
      }
    }
  }
  document.querySelector('#yd-reset-save').click();
  const reset=document.querySelector('#yd-reset-window');
  fit(reset);
  const resetStable=stable(controls(reset));
  const alert=reset.querySelector('[role=alert]');
  alert.hidden=false;alert.textContent='Could not clear the save. Check the browser’s storage permissions.';
  resetStable();fit(reset);
  document.querySelector('#yd-reset-cancel').click();
  document.querySelector('#yd-archive').click();
  const archive=document.querySelector('#yd-archive-window');
  const versions=archive.querySelectorAll('[data-version]'),seen=new Set();
  const archiveStable=stable([archive,...archive.querySelectorAll('nav button,footer button')]);
  const list=archive.querySelector('#yd-archive-list');
  for(const group of archive.querySelectorAll('nav button')){
    group.click();
    // Each range is one scrolling list: walk it to the end.
    for(let top=0;;top+=list.clientHeight*.7){
      list.scrollTop=top;archiveStable();fit(archive);
      const view=rect(list);
      for(const v of versions){const r=rect(v);if(r.height&&r.top>=view.top-1&&r.bottom<=view.bottom+1)seen.add(v)}
      if(list.scrollTop+list.clientHeight>=list.scrollHeight-1)break;
    }
  }
  if(seen.size!==versions.length)throw Error('Some archived releases cannot be reached');
  archive.querySelector('#yd-archive-back').click();
  fixed();
  return problems;
}
"""


def exercise(browser, name, url, touch, sizes):
    source = (ROOT / f'{name}.html').read_text()
    assert source.count(HOOK) == 1
    fixture = source.replace(HOOK, INSPECT + HOOK)
    for lang in ['pl-PL', 'en-GB']:
        for office in [True, False]:
            page = browser.new_page(locale=lang, is_mobile=touch, has_touch=touch,
                                    service_workers='block')
            errors = []
            page.on('pageerror', lambda e: errors.append(e.stack))
            page.route('**/*', lambda route: route.fulfill(body=fixture, content_type='text/html; charset=utf-8')
                       if route.request.url == url else route.abort())
            if name == 'desktop':
                page.add_init_script('window.YATD_DESKTOP=true')
            page.goto(url + '#perf')
            page.evaluate('office=>openOptionsQA(office)', office)
            page.evaluate('document.fonts.ready')
            page.wait_for_timeout(350)
            # A busy machine can still be playing the card's entrance.
            page.evaluate("""()=>Promise.all(document.getAnimations().filter(a=>a.effect.getTiming().iterations!==Infinity)
                .map(a=>a.finished.catch(()=>0)))""")
            for w, h in sizes:
                page.set_viewport_size(dict(width=w, height=h))
                page.wait_for_selector('#yd-reset-cancel', state='detached')
                problems = page.evaluate(MEASURE)
                assert not problems, (name, lang, office, w, h, problems[:5])
            assert not errors, errors[:2]
            page.close()
            print(name, lang, 'office' if office else 'dungeon', 'PASS', flush=True)


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
        for build in BUILDS:
            exercise(browser, *build)
        browser.close()
