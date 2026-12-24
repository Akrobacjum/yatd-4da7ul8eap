"""Regression cases for mutually dependent raid, rescue and excavation events."""
from stories38 import ROOT, HOOK, SETUP
from playwright.sync_api import sync_playwright
import tempfile, os
from pathlib import Path

CASES=r"""
testStart38();
run.wave=4;run.next=null;startBuild(false);clear38();startWave();
for(let j=0;j<180&&fl.ending===null;j++){step(.05);realNow+=.05}
const [a,b,c]=alive(),room=fl.rooms.find(r=>r.kind==='room');
const [x,y]=room.tiles[0],checks=[];
const ok=(v,k)=>{if(!v)throw Error(k);checks.push(k)};
for(const h of [a,b,c])Object.assign(h,{x,y,tx:x,ty:y,room:room.id,nx:null,ny:null,crystal:false,
  fleeing:false,fear:0,hurtAt:-10,state:'walk',bubble:null,goHome:false,homeRun:false});
fl.gateOpen=true;fl.fearless=false;fl.party.plan='explore';fl.party.council=null;
run.finds38[room.key]={seen:true,kind:4};
for(const k of ['shock','spark','steam','frost','blaze','detonate','webfire','shatter']){
  fl.crystalEcho38=0;a.frostUntil=fl.time+1;
  ydCrystal38(a,k);ok(REACTIONS[k]&&fl.crystalEcho38>fl.time,'element '+k);
}
fl.crystalEcho38=0;a.frostUntil=0;
for(const k of ['shatter','seep','discord','outbreak','frenzy'])ydCrystal38(a,k);
ok(!fl.crystalEcho38,'no echo from daze or non-elemental hits');
a.trait='brave';
run.prison38={name:a.nm[0],room:room.key,until:6};
const goal={id:'captive',label:a.nm[0]},crew=[a,b,c];
ok(ydRescueScene38(a,b,crew,goal,{})===3,'rescuer namesake');
ok(ydRescueScene38(a,b,crew,{...goal,label:'Nobody'},{})===5,'stale prisoner manifest');
c.state='caged';c.nm=['Nobody'];
ok(ydRescueScene38(a,b,crew,goal,{})===5,'wrong cell');
c.room=-1;
ok(ydRescueScene38(a,b,crew,goal,{})===3,'different room');
const first={name:'Witness',person:'first',type:'spikes',trust:60,tile:key(x,y)};
const second={name:'Other',person:'second',type:'loot',trust:30,tile:null};
run.rumors38=[first,second];run.rumor.traps.set(first.tile,first.type);
remapRunState(WW,CELL);
ok(first.tile===key(x+CELL,y)&&run.rumor.traps.has(first.tile)&&second.tile===null,'map expands left');
ydCoDisprove(a,{type:'spikes',x:x+CELL,y});
ok(first.disproved&&first.trust===25&&run.doubt38.first===run.wave+2,'contradiction after moving map');
remapRunState(WW,-CELL);
ok(first.tile===key(x,y)&&run.rumor.traps.has(first.tile),'reverse shift');
checks
"""
def test_world_edges():
 with tempfile.TemporaryDirectory() as work,sync_playwright() as pw:
  src=(ROOT/'index.html').read_text();f=Path(work)/'edges.html';f.write_text(src.replace(HOOK,SETUP+HOOK))
  b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox'])
  for lang in ['pl-PL','en-US']:
   p=b.new_page(locale=lang);errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
   p.route('https://**',lambda route:route.abort());p.goto(f.as_uri())
   print(lang,p.evaluate('code=>probe38(code)',CASES));assert not errors,errors;p.close()
  b.close()
if __name__=='__main__':test_world_edges()
