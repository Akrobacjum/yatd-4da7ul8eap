"""Dense account dialogs, with local fixture data. Build index.html first."""
import os
from pathlib import Path
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
HOOK = '  // An example dungeon sits behind'
INSPECT = r"""
const sampleName='WWWWWWWWWWWWWWWW', sampleTag=sampleName+'#9999';
const sampleData=()=>({
  office:{identity:{nick:sampleName},xp:390000,coins:42000,earnedRubies:1346},
  save:{run:{wave:567},stage:'summary'},fallback:true
});
let fakeLink=null,choice='off';
ydCloudLink=()=>fakeLink;
ydCloudChoice=()=>choice;
ydCloudSnapshot=sampleData;
ydCheckSnapshot=()=>{};
ydUpdateIdentity=()=>false;
ydCloudRequest=async()=>({
  revision:4,data:sampleData(),tag:sampleTag,at:1734123456789,
  versions:[4,3,2,1].map(revision=>({revision,at:1734123456789}))
});
window.openSample=mode=>{
  fakeLink=mode.endsWith('Linked')||mode.startsWith('friend')?
    {tag:sampleTag,at:1734123456789,revision:4,changedNumber:true}:null;
  choice=mode==='taken'?'taken':'off';
  const card=$('#card');
  if(mode.startsWith('editor')){
    ydProfileEditor(card,$('#yd-start'),()=>{});
  }else if(mode.startsWith('friend')){
    const topUses=Object.keys(ITEMS)
      .sort((a,b)=>ITEMS[b].name.length-ITEMS[a].name.length)
      .slice(0,4).map(id=>({id,count:12345}));
    const person={id:'ab1234',nick:sampleName,avatar:2,frame:3,xp:390000,
      bestWave:299,runs:1025,streak:1032,topUses,office:{}};
    ydFriendsRequest=async command=>{
      if(command!=='list')throw Error('not_found');
      return {socialNick:mode==='friendsOld'?'':sampleName,
        friends:[person,{...person,id:'123456'}],incoming:[{id:'ab4321',nick:sampleName}],outgoing:[]};
    };
    ydOpenFriends();
  }else ydOpenCloud(card,sampleName);
}
"""
CHECK = r"""()=>{
  const dialog=document.querySelector('dialog[open]'),bad=[];
  const frame=dialog.getBoundingClientRect();
  if(frame.left<0||frame.top<0||frame.right>innerWidth||frame.bottom>innerHeight)bad.push('viewport');
  for(const n of [dialog,...dialog.querySelectorAll('*')]){
    if(!n.clientHeight||!n.clientWidth||n.matches('svg,canvas'))continue;
    const r=n.getBoundingClientRect();
    const parent=n===dialog?frame:n.parentElement.getBoundingClientRect();
    // Text inputs pan with the caret. Display type can have glyph descenders
    // below its CSS line box. Check their boxes, and all content containers.
    // Long lists scroll: only the list itself has to stay in the frame.
    if(n.parentElement.closest('.yf-list')&&dialog.contains(n))continue;
    const extra=n.matches('input,h2,h3,h4,.yf-list')?0:n.scrollHeight-n.clientHeight;
    const wide=n.matches('input')?0:n.scrollWidth-n.clientWidth;
    if(extra>1||wide>1||r.top<parent.top-1||r.bottom>parent.bottom+1||
        r.left<frame.left-1||r.right>frame.right+1){
      bad.push([n.id||n.className||n.tagName,wide,extra,r.toJSON()]);
    }
  }
  return [dialog.id,frame.toJSON(),bad];
}"""


def main():
    source=(ROOT/'index.html').read_text(encoding='utf8')
    assert source.count(HOOK)==1
    with TemporaryDirectory() as work,sync_playwright() as pw:
        file=Path(work)/'layout.html'
        file.write_text(source.replace(HOOK,INSPECT+HOOK),encoding='utf8')
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
        for lang in ('pl','en'):
            p=browser.new_page(locale=lang,is_mobile=True,has_touch=True,reduced_motion='reduce')
            errors=[]
            p.on('pageerror',lambda e: errors.append(e.stack))
            p.route('https://**',lambda route:route.abort())
            p.goto(file.as_uri())
            p.wait_for_selector('#yd-start')
            p.evaluate('document.fonts.ready')

            def check(view):
                assert not errors,errors[:1]
                dialog,rect,issues=p.evaluate(CHECK)
                assert not issues,(lang,w,h,view,issues)
                assert bounds.setdefault(dialog,rect)==rect,(lang,w,h,view,'dialog moved or resized')

            def open_view(mode):
                p.evaluate('mode=>openSample(mode)',mode)
                check(mode)

            def click(key):
                p.evaluate('key=>document.querySelector(key).click()',key)
                check(key)

            def close():
                p.evaluate("document.querySelector('dialog').close()")
                p.wait_for_selector('dialog',state='detached')

            for w,h in [(320,500),(480,320),(320,568),(568,320),(390,844),(844,390),(600,544),(615,615),(1280,720)]:
                bounds={}
                p.set_viewport_size(dict(width=w,height=h))
                for mode in ('editor','editorLinked'):
                    open_view(mode)
                    click('#yd-avatar-7')
                    click('#yd-profile-frames')
                    click('#yd-profile-save')
                    assert p.locator('.profile-save-note').is_visible()
                    close()
                open_view('friends')
                click('.yf-open')
                click('#yf-back')
                click('[data-action=confirm]')
                click('#yf-incoming')
                click('#yf-outgoing')
                close()
                open_view('friendsOld')
                p.fill('#yf-nick','Żmij')
                click('#yf-invite')
                close()
                open_view('cloud')
                click('#yc-load')
                assert p.inner_text('#yc-error')
                click('#yc-create')
                click('#yc-back')
                p.fill('#yc-code','W#1234')
                click('#yc-load')
                assert p.locator('.yc-summary').count()==2
                close()
                open_view('cloudLinked')
                assert p.inner_text('#yc-status')
                click('#yc-history')
                click('#yc-restore-1')
                click('#yc-back')
                click('#yc-unlink')
                close()
                open_view('taken')
                close()
                print('PASS',lang,w,h,'fixed profile, friends and cloud dialogs')
            p.close()
        browser.close()


if __name__=='__main__':
    main()
