"""Spatial regression on a generated dungeon. Both languages, offline."""
from stories38 import ROOT, HOOK, SETUP
from playwright.sync_api import sync_playwright
from pathlib import Path
import tempfile, os

CASE=r"""(()=>{
 testStart38();saveRun('build');startWave();clear38();while(fl.queue.length)spawnHero(fl.queue.shift());
 setPaused(true);fl.time=18;fl.gateOpen=true;
 const checks=[],ok=(v,n)=>{if(!v)throw Error(n);checks.push(n)};
 const [a,b]=fl.heroes,P=fl.party;
 const tile=(d,r)=>DIRS.map(([x,y])=>[x+d.x,y+d.y]).find(([x,y])=>roomOf(x,y)===r&&passable(x,y));
 const position=(h,[x,y])=>Object.assign(h,{x,y,tx:x,ty:y,nx:null,ny:null,room:roomOf(x,y),bubble:null,hp:h.max});
 const hall=fl.rooms.find(u=>{
  if(u.kind!=='hall'||u.secret||u.doors.length!==2)return false;
  const [d,e]=u.doors, f=tile(d,d.a),g=tile(e,e.a);
  if(!f||!g||!tile(d,u.id))return false;
  position(a,f);position(b,g);
  return stepsWithin(a,b,14);
 });
 ok(hall,'room, hall, room');
 const [d,e]=hall.doors,X=tile(d,d.a),Y=tile(e,e.a),H=tile(d,hall.id);
 const reset=()=>{P.queueSay=[];fl.scene38=null;fl.breath38=0;fl.major38=0;a.bubble=b.bubble=null;a.saidUntil=b.saidUntil=0};
 const scene=(a,b)=>ydScene38({a,b,key:'probe',kind:'party',title:'probe',lines:['Start','Reply']});
 reset();position(a,X);position(b,Y);
 ok(!canSee(a,b)&&!canHear(a,b)&&!canHear(b,a)&&!scene(a,b),'rooms isolated');
 ok(canHearShout(b,a),'cry through hall');
 ok(!ydPeers38(a,[b.id]),'queued reply blocked');
 const mid={tx:H[0],ty:H[1],room:hall.id};
 ok(ydVoiceGroup38([mid,a,b]).length===2,'no relay through third speaker');
 const fake=(t,[x,y])=>({type:t,hp:30,max:30,x:X[0],y:X[1],gx:x+.5,gy:y+.5});
 const m=fake('goblin',Y),n=fake('spider',X);ydDenInit(m);ydDenInit(n);
 ok(!ydLocal38(m,n)&&!scene(m,n)&&!scene(m,a)&&!ydCombatPair38(m,a),'live monster tile, mixed and combat');
 const dummy=new Map(fl.items);
 fl.items.set(key(...Y),m);denShift(m);
 P.leaderId=b.id;P.searchId=a.id;
 const shout=(kind,tag)=>{
  a.bubble=null;delete b.cries38;
  ok(say(a,pick(SAY[kind]),4)&&b.cries38?.[a.id]?.kind===tag,kind);
 };
 shout('hurt','pain');shout('panic','fear');shout('help','help');
 const pos=tIdx(a);
 ok(P.searchGoal===pos&&P.seen[a.id].x===X[0]&&ydCryTile38(b,a)===pos,'search at cry');
 const label=L('Ostatni krzyk','Last cry');
 ok(ydCompanyCard(b).includes(label)&&ydDenCard(m).includes(label),'both factions heard it');
 fl.items.clear();for(const [k,v] of dummy)fl.items.set(k,v);
 const away=fl.rooms[d.a].tiles.find(([x,y])=>passable(x,y)&&(x!==X[0]||y!==X[1]));
 position(a,away);
 ok(ydCryTile38(b,a)===pos&&pos!==tIdx(a),'no tracking');
 fl.time+=15;ok(ydCryTile38(b,a)===-1&&!ydCompanyCard(b).includes(label),'memory expiry');
 position(a,X);delete b.cries38;
 d.closedUntil=fl.time+5;ydHearCry38(a,'help');
 ok(!b.cries38&&!canHearShout(b,a),'closed gate');
 position(b,H);ok(!canHear(a,b)&&!canHear(b,a),'gate blocks conversation');
 d.closedUntil=-1;
 ok(canHear(a,b)&&canHear(b,a)&&scene(a,b),'both ways through open gate');
 position(b,Y);fl.time=fl.scene38.next+.01;fl.gateOpen=false;ydDirect38(.05);fl.gateOpen=true;
 ok(!fl.scene38&&!b.bubble,'separated before reply');
 reset();fl.rooms[d.a].rt='hush';ydHearCry38(a,'help');
 ok(!b.cries38&&!canHearShout(b,a),'hush');fl.rooms[d.a].rt=null;
 fl.bRooms||={};fl.bRooms.howl=new Set([e.a]);
 ydHearCry38(a,'help');ok(!b.cries38&&!canHearShout(b,a),'howl');fl.bRooms.howl.clear();
 d.secret='test';position(b,H);ok(!canHear(a,b),'secret');delete d.secret;
 position(b,X);ok(scene(a,b),'same room');reset();
 fl.major38=fl.time+99;
 ok(ydScene38({a,b,key:'probe',kind:'party',title:'probe',lines:['Start','Reply'],major:true}),'no global event cooldown in old save');reset();
 a.gold=2;b.gold=0;P.threads38=[{kind:'gold',stage:1,a:a.id,b:b.id,choice:0,at:0}];
 ydCoThreads(P);ok(fl.scene38?.thread38&&a.gold===2,'transfer pending');
 position(b,Y);fl.gateOpen=false;ydDirect38(.05);fl.gateOpen=true;
 ok(!fl.scene38&&a.gold===2&&!b.gold&&P.threads38[0].stage===1,'no distant transfer');
 reset();shout('help','help');
 ok(ydSaveRaid(),'checkpoint');clear38();
 ok(resumeRun()&&ydCryTile38(byId(b.id),byId(a.id))===pos,'checkpoint restores last heard tile');
 const x=byId(a.id),y=byId(b.id),Q=fl.party;
 Q.queueSay=[{id:y.id,peers38:[x.id],cv:77,text:'Across the wall',at:fl.time}];
 const words=[];
 sayHook=(h,t)=>words.push(t);partyThink(.1);sayHook=null;
 ok(!Q.queueSay.some(q=>q.cv===77)&&!words.includes('Across the wall'),'actual queue drops response');
 // Keep the entire dispute fixed. Move the hazard, then test a new injury to trust.
 fl.items.clear();fl.fearless=fl.exhausted=false;Q.council=Q.duel38=null;Q.plan='explore';
 for(const h of [x,y]){
  position(h,X);
  Object.assign(h,{state:'walk',fear:0,winded:false,goHome:false,homeRun:false,crystal:false,fleeing:false,hurtAt:-10,bond:null});
 }
 x.mood.anger=50;Q.strain38=60;ydCoShift(x,y,-44,-38,'theft',true);
 run.highlights38=99;fl.highlights38=['pyre.77'];
 const trap=([x,y])=>fl.items.set(key(x,y),{x,y,type:'spikes',anim:1});
 trap(X);ydCoChallenge(x,y,false);ok(!Q.duel38,'nearby firing spikes deter confrontation');
 const far=fl.rooms.flatMap(r=>r.tiles).find(([i,j])=>Math.abs(i-X[0])+Math.abs(j-X[1])>4);
 fl.items.clear();trap(far);ydCoChallenge(x,y,false);ok(Q.duel38,'same pair, distant spikes allow confrontation');
 Q.duel38=null;ydCoChallenge(x,y,false);ok(Q.duel38,'interrupted before contact, still unresolved');
 position(y,tile(x,x.room));
 for(let j=0;j<110&&Q.duel38;j++){fl.time+=.1;ydCoDuel(Q,[x,y])}
 ok(!Q.duel38&&fl.stats.finishedClashes38===1,'actual exchange settles dispute');
 fl.time+=1;ydCoChallenge(x,y,false);ok(!Q.duel38,'same grievance consumed after combat');
 ydCoShift(x,y,-18,-20,'first',true);ydCoChallenge(x,y,false);ok(Q.duel38,'new harm reopens dispute despite previous events');
 return checks;
})()"""
with tempfile.TemporaryDirectory() as work,sync_playwright() as pw:
 path=Path(work)/'hearing.html'
 path.write_text((ROOT/'index.html').read_text().replace(HOOK,SETUP+HOOK))
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
 for lang in ['pl-PL','en-US']:
  p=b.new_page(locale=lang);errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.route('https://**',lambda route:route.abort())
  p.goto(path.as_uri())
  print(lang,p.evaluate('code=>probe38(code)',CASE))
  assert not errors,errors
  p.close()
 b.close()
