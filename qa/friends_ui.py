"""Exercise the actual friends dialog with an in-memory relationship service."""
import os
from pathlib import Path
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
HOOK='  // An example dungeon sits behind'
INSPECT=r"""
window.testFriends=(mode='normal')=>{
  let link=mode==='local'||mode==='pending'?null:{tag:'Strażnik#6543'};
  const person=(n,nick)=>({id:('abcde'+n.toString(16)).padEnd(32,'0'),nick});
  const data={socialNick:mode==='legacy'?'':'Strażnik',friends:[person(1,'Gryf'),person(2,'Smok'),person(3,'<Żmija>')],
    incoming:[person(4,'WWWWWWWWWWWWWWWW')],outgoing:[]};
  const calls=window.requests=[];
  let offline=false,delay=0;
  window.stubOffline=value=>offline=value;
  window.stubDelay=value=>delay=value;
  window.stubDisconnect=()=>link=null;
  ydCloudLink=()=>link;
  ydCloudStarting=()=>mode==='pending'?'pending':'';
  ydFriendsRequest=async(key,options={})=>{
    calls.push({key,...options});
    if(delay)await new Promise(r=>setTimeout(r,delay));
    if(offline)throw Error('offline');
    if(key==='choose'){
      if(options.target==='Kruk')throw Error('nickname_taken');
      if(options.target!=='Biały Kruk')throw Error('invalid');
      data.socialNick=options.target;
    }else if(key==='invite'){
      if(options.target==='Kruk')throw Error('ambiguous');
      if(options.target==='Nikt')throw Error('not_found');
      if(!['Łotr','Cień'].includes(options.target))throw Error('invalid');
      data.outgoing.push(person(data.outgoing.length+5,options.target));
    }else if(key!=='list'){
      const source=key==='cancel'?data.outgoing:key==='remove'?data.friends:data.incoming;
      const i=source.findIndex(p=>p.id===options.id);
      if(i<0)throw Error('missing');
      const [removed]=source.splice(i,1);
      if(key==='accept')data.friends.push(removed);
    }
    return JSON.parse(JSON.stringify({ok:true,...data}));
  };
  if(mode==='empty'||mode==='legacy')data.friends=[];
  if(mode==='lots'){
    for(let i=12;i<112;i++)data.incoming.push(person(i,'Łowca '+i));
  }
  ydOpenFriends();
};
"""
CHECK=r"""()=>{
 const dialog=document.querySelector('#yd-friends-window');
 const bad=[];
 // The list of people scrolls. Rows outside its window need no check of their place.
 const list=dialog.querySelector('.yf-list'),view=list?.getBoundingClientRect();
 const away=n=>list?.contains(n)&&n!==list&&(n.getBoundingClientRect().bottom>view.bottom+1||n.getBoundingClientRect().top<view.top-1);
 if(list&&!/auto|scroll/.test(getComputedStyle(list).overflowY)&&list.scrollHeight>list.clientHeight+1)bad.push(['list cannot scroll']);
 for(const node of dialog.querySelectorAll('button,input,.yf-body,.yf-list,.yf-person,.yf-search,.yf-tabs,.yf-panel,.yf-empty,.yd-pages')){
   const r=node.getBoundingClientRect();
   if(!r.width)continue;
   if(node.scrollWidth>node.clientWidth+2&&node.tagName!=='INPUT')bad.push([node.id||node.className,'overflow',node.scrollWidth,node.clientWidth]);
   if(node!==list&&node.scrollHeight>node.clientHeight+1&&node.tagName!=='INPUT')bad.push([node.id||node.className,'vertical overflow',node.scrollHeight,node.clientHeight]);
   if(node.tagName==='BUTTON'&&!away(node)&&(r.height<40||r.width<40||r.x<0||r.right>innerWidth||r.y<0||r.bottom>innerHeight))bad.push([node.textContent,r.x,r.y,r.width,r.height]);
 }
 if(dialog.scrollWidth>dialog.clientWidth||dialog.scrollHeight>dialog.clientHeight+1)bad.push(['dialog overflow']);
 if(dialog.innerText.includes('#')||dialog.innerText.includes('ABCDE'))bad.push(['tag or relationship leak']);
 if(dialog.querySelectorAll('input').length!==1||dialog.querySelector('input').placeholder.includes('#'))bad.push(['nickname only']);
 return bad;
}"""
def main():
    html=(ROOT/'index.html').read_text(encoding='utf8')
    assert html.count(HOOK)==1 and 'function ydOpenFriends(' in html
    with TemporaryDirectory() as work,sync_playwright() as pw:
        file=Path(work)/'friends.html'
        file.write_text(html.replace(HOOK,INSPECT+HOOK),encoding='utf8')
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
        for lang,w,h in [('pl',390,844),('pl',844,390),('en',320,568),('pl',568,320),('en',1366,768),('pl',320,568)]:
            p=browser.new_page(locale=lang,viewport=dict(width=w,height=h),is_mobile=w<1000,has_touch=w<1000,reduced_motion='reduce')
            errors=[]
            p.on('pageerror',lambda e: errors.append(e.stack))
            p.route('https://**/*',lambda r:r.abort())
            p.set_default_timeout(6000)
            p.goto(file.as_uri())
            p.wait_for_selector('#yd-start')
            def click(selector):
                control=p.locator(selector).first
                if w<1000:control.tap()
                else:control.click()
            bounds=None
            def check(view):
                nonlocal bounds
                rect=p.locator('#yd-friends-window').bounding_box()
                if bounds is None:bounds=rect
                assert rect==bounds,(lang,w,view,'friends dialog resized')
                assert not errors,errors[:1]
                issues=p.evaluate(CHECK)
                assert not issues,(lang,w,view,issues)
                if os.environ.get('YATD_FRIENDS_SHOTS'):
                    p.screenshot(path=str(Path(os.environ['YATD_FRIENDS_SHOTS'])/f'{lang}-{w}-{view}.png'))
            def action(key):click('[data-action="'+key+'"]')
            def close():
                click('#yd-friends-close')
                p.locator('#yd-friends-window').wait_for(state='detached')
            p.evaluate('testFriends()')
            p.locator('.yf-person').first.wait_for()
            click('#yf-invite')
            assert len(p.evaluate('requests'))==1
            check('friends')
            assert p.locator('.yf-person strong').last.text_content()=='<Żmija>'
            action('confirm');check('confirm');action('keep')
            assert len(p.evaluate('requests'))==1
            action('confirm');action('remove')
            assert p.locator('.yf-person').count()==2
            click('#yf-incoming');check('incoming');action('accept')
            assert p.locator('.yf-person').count()==3
            # A pasted code must be discarded even if the remaining name
            # matches more than one historical profile.
            p.fill('#yf-nick','Kruk#0042')
            assert p.locator('#yf-nick').input_value()=='Kruk'
            n=len(p.evaluate('requests'))
            click('#yf-invite')
            assert p.locator('#yf-status.yf-error').is_visible()
            assert p.evaluate('requests.at(-1).target')=='Kruk'
            assert len(p.evaluate('requests'))==n+1
            check('ambiguous')
            click('#yf-outgoing')
            assert not p.locator('.yf-person').count()
            p.fill('#yf-nick','Łotr#123')
            click('#yf-invite')
            assert len(p.evaluate('requests'))==n+1
            p.fill('#yf-nick','Łotr#1200');p.press('#yf-nick','Enter')
            assert p.evaluate('requests.at(-1).target')=='Łotr'
            assert p.locator('.yf-person strong').text_content()=='Łotr'
            assert p.locator('#yf-nick').input_value()==''
            check('sent')
            action('cancel');check('empty')
            p.fill('#yf-nick','Łotr');click('#yf-invite')
            p.fill('#yf-nick','Cień');click('#yf-invite')
            assert p.evaluate('requests.at(-1).target')=='Cień'
            assert all('#' not in req.get('target','') for req in p.evaluate('requests'))
            p.evaluate('stubOffline(true)');click('#yf-refresh');check('offline')
            assert p.locator('#yf-status.yf-error').count() and p.locator('.yf-person').count()==2
            p.evaluate('stubOffline(false);stubDelay(300)')
            p.evaluate("for(let i=0;i<5;i++)document.querySelector('#yf-refresh').click()")
            assert p.locator('#yf-refresh').is_disabled()
            close()
            p.evaluate("testFriends('lots')");click('#yf-incoming');check('lots')
            assert p.locator('.yf-person').count()==101
            assert not p.locator('#yd-friends-window .yd-pages').count()
            shown=p.evaluate('''()=>{
              const list=document.querySelector('#yf-list'),found=[];
              if(list.scrollWidth>list.clientWidth+1)throw Error('List overflow');
              const names=new Set();
              for(list.scrollTop=0;;){
                const view=list.getBoundingClientRect();
                for(const row of list.children){
                  const r=row.getBoundingClientRect();
                  if(r.top>=view.top-1&&r.bottom<=view.bottom+1)names.add(row.querySelector('strong').textContent);
                }
                const before=list.scrollTop;list.scrollTop+=60;
                if(list.scrollTop===before)break;
              }
              found.push(...names);list.scrollTop=0;
              return found;
            }''')
            assert shown==['W'*16]+['Łowca '+str(i) for i in range(12,112)],(lang,w,shown)
            action('decline');assert p.locator('.yf-person').count()==100
            p.evaluate("stubDisconnect();document.dispatchEvent(new Event('yd-cloud-change'))")
            assert not p.locator('.yf-person').count() and p.locator('#yf-connect').is_visible()
            close()
            p.evaluate("testFriends('legacy')");check('choose')
            assert p.locator('#yf-invite').text_content()==('Zapisz nick' if lang=='pl' else 'Save nickname')
            p.fill('#yf-nick','Kruk#0042');click('#yf-invite')
            assert p.evaluate('requests.at(-1)')=={'key':'choose','target':'Kruk'}
            assert p.locator('#yf-status.yf-error').count()==1
            check('taken')
            p.fill('#yf-nick','Biały Kruk');p.press('#yf-nick','Enter')
            assert p.locator('#yf-hint strong').text_content()=='Biały Kruk'
            assert p.locator('#yf-nick').input_value()==''
            assert p.locator('#yf-invite').text_content()==('Zaproś' if lang=='pl' else 'Invite')
            assert not p.evaluate("requests.some(r=>r.key==='invite')")
            p.fill('#yf-nick','Cień');click('#yf-invite')
            assert p.evaluate('requests.at(-1)')=={'key':'invite','target':'Cień'}
            check('alias')
            close()
            for mode in ('empty','local','pending'):
                p.evaluate('mode=>testFriends(mode)',mode);check(mode)
                assert p.locator('#yf-connect').count()==(mode!='empty')
                close()
            assert not errors,errors[:1]
            print('PASS',lang,w,h,'list, invites, responses, removal, offline and empty states',flush=True)
            p.close()
        browser.close()

if __name__=='__main__':main()
