"""The window about the hungry Gloomheart belongs to the tutorial, and is as small as its text."""
from pathlib import Path
import os,tempfile
from playwright.sync_api import sync_playwright
from local_play import local_welcome
ROOT=Path(__file__).resolve().parents[1]
HOOK='  // An example dungeon sits behind'
FIX="""window.tipQA=(guided,ended,wave)=>{
  closeModal();
  Object.assign(run,{wave,guided,hungerTip:false,tutLog:{ended}});
  ydTeachHunger();
  const c=document.querySelector('#card'),b=c.querySelector('.btn');
  const on=!!modalOpen&&c.textContent.includes('Gloomheart');
  const out=on?[c.getBoundingClientRect().height,b.getBoundingClientRect().width/c.clientWidth,c.scrollHeight-c.clientHeight]:null;
  if(on)b.click();
  return [on,out,!!modalOpen];
};"""
with tempfile.TemporaryDirectory() as work,sync_playwright() as pw:
    page=Path(work)/'tip.html'
    page.write_text((ROOT/'index.html').read_text(encoding='utf8').replace(HOOK,FIX+HOOK),encoding='utf8')
    b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
    for w,h in ((390,844),(320,568),(568,320),(1366,768)):
        p=b.new_page(viewport=dict(width=w,height=h),locale='pl-PL')
        p.goto(page.as_uri());p.locator('#yd-start').click();local_welcome(p)
        if p.locator('#yd-skip-intro').count():p.locator('#yd-skip-intro').click()
        p.locator('#of-study').click();p.locator('#yd-setup').click();p.locator('#yd-begin').click()
        p.wait_for_timeout(300)
        for case in ((False,None,2),(True,'quit@place',2),(True,None,3)):
            assert p.evaluate('a=>tipQA(...a)',case)[0] is False,(w,case)
        on,size,after=p.evaluate('a=>tipQA(...a)',(True,None,2))
        assert on and not after and size[0]<=320 and size[1]>.75 and size[2]<=2,(w,size)
        print(w,'hunger tip PASS',size,flush=True)
    b.close()
