"""Stress-test upgrading with the workshop and two timing policies.

Use a compiled offline index.html. In Classic, checks are adjudicated directly
in a cycle of two criticals, three grazes, one miss (no human timing model).
Auto always uses normal hits. Every 15 s, at most one available upgrade can be
bought after fully feeding the heart. Uses the same two starter build orders
as early_waves.py. This is diagnostic only, never touches live save data.
"""
import os
import tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright
from early_waves import HOOK, ROOT, opening_bot

def fixture():
    js=opening_bot()
    for old,new in [
        ("const logs=[];","const logs=[];let checkIndex=0, purchases=0;"),
        ("const c=fl.check; resolveCheck((c.g0+c.g1)/2); clearCheck();", """
          const c=fl.check, i=checkIndex++%6;
          resolveCheck(i===5?0:i%3===0?(c.r0+c.r1)/2:(c.g0+c.g1)/2);
          clearCheck();"""),
        ("step(.05);","""step(.05);
        if(t && t%300===0 && fl.fed>=fl.needNow && fl.ending===null && !fl.check){
          const options=[...fl.items.values()].filter(it=>ACTIVE[it.type] && it.lvl<3 && fl.essence>=reserve+upgCost(it));
          if(options.length) {
            setTrayOpen(true,true);
            const target=options.find(canUpgradeNow);
            if(target){
              const prev=fl.essence, price=upgCost(target);
              if(!upgradeItem(target,target.type==='arrows'?'B':'A') || Math.abs(fl.essence-prev+price)>1e-5)throw Error('Incorrect price');
              purchases++;
            }
            setTrayOpen(false,true);
          }
        }"""),
        ("return {strategy,mode,difficulty","return {purchases,checkIndex,strategy,mode,difficulty")
    ]:
        assert js.count(old)==1,old
        js=js.replace(old,new)
    return js

def test():
    game=(ROOT/'index.html').read_text(encoding='utf8')
    assert game.count(HOOK)==1
    with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
        file=Path(work)/'probe.html'
        file.write_text(game.replace(HOOK,fixture()+HOOK),encoding='utf8')
        b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--no-sandbox'])
        for mode in ('auto','classic'):
            page=b.new_page()
            page.route('https://**/*',lambda route:route.abort())
            errors=[]
            page.on('pageerror',lambda e: errors.append(str(e)))
            page.goto(file.as_uri())
            rows=[]
            for base in (7110,7310,8110,8310):
                for seed in range(base,base+3):
                    for strategy in ('fort','line'):
                        row=page.evaluate('window.testStrategy',[strategy,'normal',seed,mode,10])
                        assert not errors,errors
                        rows.append(row)
            assert sum(r['purchases'] for r in rows)>0
            assert bool(sum(r['checkIndex'] for r in rows))==(mode=='classic')
            for kind in ('all','fort','line'):
                sample=[r for r in rows if kind=='all' or kind==r['strategy']]
                print(mode,kind,'attempts',len(sample),'waves',sum(r['last']for r in sample),
                      'checks',sum(r['checkIndex']for r in sample),'upgrades',sum(r['purchases']for r in sample),
                      'finale',sum(r['last']==10 for r in sample),'wins',sum(r['win']for r in sample),flush=True)
            page.close()
        b.close()

if __name__=='__main__':test()
