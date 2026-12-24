"""Private, offline end-to-end checks for the 0.38 raid and presentation."""
from stories38 import ROOT, HOOK, SETUP
from playwright.sync_api import sync_playwright
from pathlib import Path
import tempfile, os

CREDIT=r"""
testStart38();run.wave=4;run.next=null;startBuild(false);clear38();
fl.essence=500;add38('spikes');saveRun('build');startWave();clear38();
const ok=(v,k)=>{if(!v)throw Error(k)},same=(a,b)=>Math.abs(a-b)<.000001;
const reset=()=>{fl.chain=null;fl.essence=fl.fed=fl.score=0;fl.needFor=4;fl.needNow=18;
 for(const k of ['essWave','essGlut','essHeart','titheHeld','essSurplus'])fl.stats[k]=0};
const ledger=()=>[fl.fed,fl.essence,...['essWave','essGlut','essHeart','titheHeld','essSurplus'].map(k=>fl.stats[k])];
const keep=mods.storeK;
for(const glut of [1,1.25])for(const amount of [5,18,33.2,83,225]){
 mods.storeK=glut;reset();essIn(amount,null);const expected=ledger();
 reset();const C=fl.chain={g:0,cm:1,greed:1,who:new Map(),mx:1,prov:0};
 for(let i=1;i<=27;i++){
   C.g=amount*i/27/chainValue(C,1);ydCreditChain38();ydCreditChain38();
   if(chainValue(C)<18)ok(!fl.essence,'reserved hunger');
 }
 ok(same(fl.essence,expected[1]),'available before settlement '+amount+' '+ledger()+' '+expected);
 payChain();ok(ledger().every((n,i)=>same(n,expected[i])),'split '+ledger()+' '+expected);
}
mods.storeK=keep;reset();
addPts(5);ok(fl.fed>0&&!fl.essence,'heart before purse');addPts(170);
const total=chainValue(fl.chain),earned=fl.essence;
ok(earned>0&&same(earned,fl.chain.purse38),'earned from actual chain');
if(!trayIsOpen())setTrayOpen(true,true);
const it=[...fl.items.values()].find(it=>it.type==='spikes'&&canUpgradeNow(it));
ok(it&&raidWorkshop(),'workshop');
const cost=upgCost(it);ok(upgradeItem(it)&&same(earned-cost,fl.essence),'spend');
undo();ok(same(earned,fl.essence)&&fl.chain,'undo');
ok(upgradeItem(it)&&ydSaveRaid(),'save active chain');clear38();
ok(resumeRun()&&fl.phase==='raid'&&fl.chain,'resume');
ok(same(earned-cost,fl.essence),'no resume duplication');ydCreditChain38();
ok(same(payChain(),total)&&same(earned-cost,fl.essence)&&same(fl.score,total),'no double payout');
({total,earned,cost,after:fl.essence})
"""
REPLAY=r"""
const results=[],seen=new Set(),defenses=new Set();
for(let j=0;j<5;j++){
 testStart38(41414);run.wave=6;run.next=null;startBuild(true);clear38();fl.essence=700;
 for(const t of ['goblin','bridgetroll','spider','goblin','cage','spikes','spikes','spikes'])add38(t);
 clear38();startWave();
 defenses.add(JSON.stringify([...fl.items.values()].map(m=>[m.type,m.x,m.y])));
 const replies=[];
 for(let i=0;i<8000&&fl.ending===null;i++){
   const s=fl.banter38;step(.05);realNow+=.05;
   if(s?.i===2){
     if(!MONSTERS[s.a.type]||!HEROES[s.b.type]||!s.a.watch38)throw Error('wrong actors');
     if(seen.has(s.key))throw Error('early repeat '+s.key);
     seen.add(s.key);replies.push([s.key,...s.lines]);
   }
 }
 if(fl.ending===null)throw Error('stuck');
 ydPublishBill38();results.push(replies);
}
if(defenses.size!==1||results.some(r=>!r.length)||![...seen].some(k=>k.startsWith('combat.mob.')))throw Error('fixture '+defenses.size+' '+JSON.stringify(results));
results
"""
CROWD=r"""
testStart38();startWave();clear38();fl.time=18;paused=false;ff=false;
const [ow,oh,oz]=[cw,ch,UIZ],stats=[];UIZ=1;
for(const [w,h] of [[320,568],[360,740],[844,390],[1180,774]]){
 cw=w;ch=h;ydVoiceUnits38.clear();ydVoiceLive38.clear();const group=[];
 const styles=new Set(),fill=ctx.fillText;
 ctx.fillText=function(text,...args){if(text==='Zdanie próbne')styles.add(this.font+' '+this.fillStyle);return fill.call(this,text,...args)};
 for(let i=0;i<5;i++){
  const actor={hp:1,denName:'M'+i,nm:['H'+i],T:{color:'#cccccc'},bubble:{text:'Zdanie próbne',at:18,until:40,prio:i+1}};
  const u={actor,monster:i>=3,H:32,x:w/2+(i-2)*14,top:h/2-20,feet:h/2+12};group.push(u);ydVoiceUnits38.set(actor,u);
 }
 let before=null,max=0;
 for(let f=0;f<80;f++){
  speechClock+=.016;
  for(const [i,u] of group.entries())u.x+=f<40?(i%2?1:-1):0;
  drawBubblesIn();
  if(ydSpeechBounds.length!==5)throw Error('missing speaker '+w+' '+ydSpeechBounds.length);
  const boxes=group.map(u=>ydVoiceLive38.get(u.actor).entry.slot);
  for(const [i,r] of boxes.entries()){
   if(r.x<0||r.y<0||r.x+r.w>w||r.y+r.h>h||boxes.slice(i+1).some(b=>ydTouches38(r,b)))throw Error('overlap '+w);
   if(before)max=Math.max(max,Math.abs(r.x-before[i].x),Math.abs(r.y-before[i].y));
  }
  before=boxes;
 }
 ctx.fillText=fill;
 if(max>2.57||styles.size!==1)throw Error('jump or font '+w+' '+max+' '+[...styles]);
 stats.push([w,max,...styles]);
}
cw=ow;ch=oh;UIZ=oz;stats
"""
END=r"""
testStart38();run.total=12643;run.ydXP=843;run.ydCoins=298;run.oneHeart=true;
run.waves=Array.from({length:8},(_,i)=>({wave:i+1,heroes:[],rooms:[],score:(i+2)*232,groza:350,stats:{scared:3,crystalSaved:1},items:{goblin:{pts:186},spikes:{pts:148},spider:{pts:75}}}));
openModal({type:'end'});
"""
def main():
 with tempfile.TemporaryDirectory() as work,sync_playwright() as pw:
  src=(ROOT/'index.html').read_text();f=Path(work)/'rc.html';f.write_text(src.replace(HOOK,SETUP+HOOK))
  b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox'])
  failures=[]
  for lang in ['pl-PL','en-US']:
   p=b.new_page(locale=lang,has_touch=True);cdp=p.context.new_cdp_session(p)
   p.route('https://**',lambda route:route.abort())
   p.on('pageerror',lambda e:failures.append(str(e)))
   for label,code in [('credit',CREDIT),('replay',REPLAY),('crowd',CROWD),('end',END)]:
    p.goto(f.as_uri())
    try: print(lang,label,p.evaluate('code=>probe38(code)',code),flush=True)
    except Exception as e: failures.append(label+' '+str(e)[:360]);continue
    if label!='end':continue
    for w,h in [(320,568),(360,740),(844,390),(1180,774)]:
     p.set_viewport_size(dict(width=w,height=h));p.wait_for_timeout(240)
     q=p.locator('.rf-summary')
     result=q.evaluate("""x=>{
      x.scrollTop=0;const rows=[...x.children].map(c=>c.getBoundingClientRect());
      const bad=rows.some((r,i)=>rows.slice(i+1).some(s=>s.top<r.bottom-1&&s.bottom>r.top+1&&s.left<r.right-1&&s.right>r.left+1));
      const bars=[...x.querySelectorAll('.rf-defender i')].map(e=>e.getBoundingClientRect().height);
      return [bad,x.scrollWidth-x.clientWidth,x.scrollHeight-x.clientHeight,bars];
     }""")
     print(lang,w,result,flush=True)
     if result[0] or result[1]>1 or result[3]!=[5]*3:failures.append(str([w,result]))
     if result[2]>1:
      q.hover();p.mouse.wheel(0,1200);p.wait_for_timeout(320)
      if q.evaluate('x=>x.scrollTop')<1:failures.append('wheel '+str(w))
      q.evaluate('x=>x.scrollTop=0');r=q.bounding_box()
      def swipe(action,d=0):
       points=[] if action=='touchEnd' else [dict(x=r['x']+r['width']*.4,y=r['y']+r['height']*(.85-d))]
       cdp.send('Input.dispatchTouchEvent',dict(type=action,touchPoints=points))
      swipe('touchStart')
      for i in range(1,8):swipe('touchMove',.085*i)
      swipe('touchEnd');p.wait_for_timeout(240)
      if q.evaluate('x=>x.scrollTop')<1:failures.append('touch '+str(w))
   p.close()
  b.close()
  assert not failures,failures
if __name__=='__main__':main()
