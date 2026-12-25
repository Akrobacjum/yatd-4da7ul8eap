"""Integration checks with controlled opportunities for low-frequency events."""
from stories38 import *
JS=r"""
testStart38();
const ok=(v,k)=>{if(!v)throw Error(k);checks.push(k)},checks=[];
run.wave=4;run.next=null;startBuild(false);clear38();startWave();
for(let j=0;j<180&&fl.ending===null;j++){step(.05);realNow+=.05}
const [a,b,c]=alive(),r=fl.rooms.find(r=>r.kind==='room'&&r.tiles.length>8);
const place=(h,j)=>{const [x,y]=r.tiles[j];Object.assign(h,{x,y,tx:x,ty:y,room:r.id,nx:null,ny:null,crystal:false,fleeing:false,fear:0,hurtAt:-10,state:'walk',bubble:null,talkUntil:0,goHome:false,homeRun:false,orders38:true,stunUntil:0,rootUntil:0});};
fl.fearless=false;fl.party.plan='explore';fl.party.council=null;
fl.scene38=null;fl.breath38=fl.major38=0;fl.party.queueSay=[];fl.ending=null;
for(const [i,h] of [a,b,c].entries())place(h,i);
const id=r.key;
const trial=i=>{
  place(a,0);a.hp=a.max*.5;const s=run.finds38[id]={seen:true,kind:i};
  for(let j=0;j<10;j++)ydSiteTick38(a,b,s,.5);
  return s;
};
ok(trial(0).visitors.length===1&&statusOn(a,'wet')&&a.hp>a.max*.55,'spring');
ok(trial(1).fired,'sarcophagus');ok(trial(2).fired&&statusOn(a,'root'),'ruins');
a.fear=22;const chapel=run.finds38[id]={seen:true,kind:3};ydSiteTick38(a,b,chapel,.5);
ok(a.fear===8,'shrine');
trial(4);place(b,1);ydCrystal38(a,'shock');ok(fl.crystalEcho38>fl.time,'crystal');
ok(trial(5).fired&&a.room!==r.id,'shaft');
ok(trial(6).fired,'ogre');for(const [k,m] of fl.items)if(m.temp)fl.items.delete(k);
ok(trial(7).fired,'vault');
const crew=[a,b];for(const g of ['room','captive','treasure','veteran']){
 place(a,0);place(b,1);
 run.goal38={id:g,room:id,label:g,denId:701};fl.essence=100;
 if(g==='treasure')fl.items.set('qa-loot',{type:'loot',x:a.x,y:a.y});
 if(g==='captive')run.prison38={name:g,room:id,until:6,story:[]};
 const m={x:a.x,y:a.y,type:'goblin',denId:701,hp:0,watch38:{active:true}};
 if(g==='veteran')fl.items.set('test',m);
 for(let j=0;j<10;j++)ydGoalTick38(crew,.5);
 ok(run.goal38.done&&({room:run.sacked38?.wave===5,captive:run.saved38?.name==='captive',treasure:fl.essence===85,veteran:m.off38===5})[g],g);
 fl.items.delete('test');
}
ok(Object.keys(ydGoalNames38).length===12&&ydSiteNames38.length===24,'catalogue sizes');
const old=run.wave;
for(const [k,t] of Object.entries(ydTasks38)){
  place(a,0);place(b,1);a.stamina=10;a.hp=15;a.fear=15;a.cursed=true;
  const g=run.goal38={id:k,room:id,label:k,type:k==='lure'?'goblin':'spikes'};
  const site=run.finds38[id]={kind:0,seen:true};
  const trap={type:g.type,x:a.tx,y:a.ty,detected:false};fl.items.set('test',trap);
  if(k==='cache')fl.items.set('qa-loot',{type:'loot',x:b.x,y:b.y});
  const agent={inv:[],courage:30};
  for(let i=0;i<15;i++)ydGoalTick38(crew,.5);
  ok(g.done&&run.aftermath38?.id===k&&t.lines.length===4,'goal '+k);
  run.wave=5;fl.known.fill(0);ydMissionStart38();ydMissionKit38([agent],5);
  const effect={sketch:trap.detected,seal:!ydSiteOf38(a),cache:a.stamina>10&&agent.inv[0]?.type==='bomb',vigil:a.fear<15&&agent.courage===33,atlas:fl.known[a.ty*WW+a.tx],recipe:a.hp>15&&agent.inv[0]?.type==='potion',lure:trap.cd===6,relic:!a.cursed&&agent.inv[0]?.type==='amulet'};
  ok(effect[k],'effect '+k);
  run.wave=6;fl.known.fill(0);trap.detected=false;trap.cd=0;agent.inv=[];
  ydMissionStart38();ydMissionKit38([agent],6);
  ok(!agent.inv.length&&agent.courage===(k==='vigil'?33:30)&&!trap.detected&&trap.cd===0&&ydSiteOf38(a)&&!fl.known.some(Boolean),'expiry '+k);
  fl.items.delete('qa-loot');fl.items.delete('test');run.wave=old;
}
run.goal38=null;
fl.gateOpen=true;fl.scene38=null;fl.breath38=fl.major38=0;fl.party.queueSay=[];
place(a,0);place(b,1);place(c,0);
c.dead=true;c.outKind='dead';c.ydRemains={x:a.x+.5,y:a.y+.5};
ydPyre38([a,b]);
ok(c.pyre38===fl.time&&fl.scene38?.key==='pyre','funeral pyre');
for(const h of fl.heroes)if(h!==a&&h!==b)h.dead=true;
fl.stats.paused38=fl.pauseScene38=0;
ok(ydPatience38(29)===3&&fl.stats.paused38===26,'scene limit');
fl.pauseScene38=0;ok(ydPatience38(26)===7&&fl.stats.paused38===45,'wave limit');
a.hurtAt=fl.time;ydDirect38(.05);ok(fl.scene38?.key!=='pyre'&&!talking(a),'interrupt on hit');
b.dead=true;fl.queue=[];run.prison38=null;a.state='caged';a.boss=null;
ok(ydHold38(a)&&a.captive38&&run.prison38.until===6,'last prisoner');
ydCompanyEnd();ok(!run.lastSurvivors38,'a captive cannot report');
run.omenAlways=true;run.omens={};run.lastSurvivors38=1;run.plan38=null;run.prison38=null;
run.intel38={x:{room:id,label:'A',deep:true,fork:true}};
for(let n=3;n<=30;n++){
 run.wave=n;run.rumors38=[{wave:n-1,type:'loot',trust:65,n:1,name:'H'}];
 const p=ydReadOrder38(n);
 ok(p.party==='thief'&&!!run.goal38===ydMissionWave38(n)&&!(run.goal38&&omenOf(n)),'orders '+n);
}
checks
"""
def test_world():
 with tempfile.TemporaryDirectory() as work,sync_playwright() as pw:
  src=(ROOT/'index.html').read_text();f=Path(work)/'world.html';f.write_text(src.replace(HOOK,SETUP+HOOK))
  b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox'])
  for lang in ['pl-PL','en-US']:
   p=b.new_page(locale=lang);errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
   p.route('https://**',lambda route:route.abort());p.goto(f.as_uri())
   print(lang,p.evaluate('code=>probe38(code)',JS));assert not errors,errors;p.close()
  b.close()
if __name__=='__main__':test_world()
