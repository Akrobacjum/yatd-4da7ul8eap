"""RC2. Verify visible dialogue turns, work interruptions and equipment state."""
from stories38 import ROOT, HOOK, SETUP
from playwright.sync_api import sync_playwright
from pathlib import Path
import tempfile, os
test=r"""(mode=>{
 testStart38();run.wave=4;run.next=null;startBuild(true);clear38();saveRun('build');startWave();clear38();while(fl.queue.length)spawnHero(fl.queue.shift());
 setPaused(true);fl.time=18;fl.gateOpen=true;
 const [a,b]=fl.heroes,P=fl.party;
 const room=fl.rooms.find(u=>u.kind==='room'&&!u.secret&&u.tiles.some(([x,y])=>Array.from({length:4},(_,i)=>i).every(i=>roomOf(x+i,y)===u.id&&passable(x+i,y)&&!isExitTile(x+i,y))));
 const [x,y]=room.tiles.find(([x,y])=>Array.from({length:4},(_,i)=>i).every(i=>roomOf(x+i,y)===room.id&&passable(x+i,y)&&!isExitTile(x+i,y)));
 fl.items.clear();fl.fearless=fl.exhausted=false;P.council=P.duel38=null;P.plan='explore';P.leaderId=a.id;
 const place=(h,i)=>Object.assign(h,{x:x+i,y:y,tx:x+i,ty:y,nx:null,ny:null,room:room.id,bubble:null,shield:0,state:'walk',fear:0,winded:false,goHome:false,homeRun:false,crystal:false,fleeing:false,hurtAt:-10,bond:null,path:[],needPlan:true});
 fl.heroes=fl.heroes.slice(0,2);place(a,0);place(b,1);
 fl.scene38=null;fl.breath38=0;fl.major38=0;P.queueSay=[];a.bubble=b.bubble=null;a.talkUntil=b.talkUntil=0;
 const checks=[],check=(v,k)=>{if(!v)throw Error(k);checks.push(k)};

 if(typeof mode==='number'){
  const c=riseZombie(a,'goblin');ydDenInit(c);
  const k=DEN_SCRIPT.password;const lines=[k[0], k[3],L('Tylko nie mów, że znasz.','Don’t tell them you got it.')];
  const s={a:c,b:a,lines,key:'den.password',kind:'mixed',title:'pass',i:0,next:0};fl.scene38=s;
  const seen=new Set();
  for(let n=0;n<600;n++){
    if(s.i<3&&s.next<=fl.time)ydSpeak38(s);
    [c,a].forEach(q=>{const out=speechFor(q);if(out&&out.line)seen.add(out.line.text)});
    fl.time+=mode/60;speechClock+=1/60;
  }
  check([...seen].join('|')===lines.join('|'),'all turns x'+mode);
  // A queued reply cannot mask an alarm.
  a.bubble={text:'start',prio:3,at:fl.time,until:fl.time+5,scene382:true};
  speechFor(a);a.bubble={...a.bubble,text:'reply'};speechFor(a);
  a.bubble={...a.bubble,text:'alarm',prio:4,scene382:false};
  check(speechFor(a).line.text==='alarm'&&!speechShown.get(a).pending,'alarm first');
  return checks;
 }

 for(const h of [a,b])Object.assign(h,{orders38:true,boss:false,lost:false,toSafe:false,rootUntil:0,stunUntil:0});
 if(mode==='work'){
   const loot=key(x+2,y);fl.items.set(loot,{x:x+2,y,type:'loot'});
   const g=run.goal38={id:'treasure',room:room.key,label:'Vault',work:2.55};
   fl.essence=100;
   const paused=label=>{ydGoalTick38([a],.5);check(!g.done&&g.work===2.55&&fl.essence===100,label)};
   a.stunUntil=fl.time+2;paused('stunned');a.stunUntil=0;
   a.rootUntil=fl.time+2;paused('rooted');a.rootUntil=0;
   a.state='disarm';paused('disarming');a.state='walk';
   a.nx=x+2;a.ny=y;paused('walking');a.nx=a.ny=null;
   ydCoChallenge(a,b,false,false,true);check(!!P.duel38,'duel ready');paused('duelling');P.duel38=null;
   a.stunUntil=fl.time+4;ydGoalTick38([a,b],.5);
   check(g.done&&g.stolen===15&&fl.essence===85&&b.job382===fl.time&&!fl.items.has(loot),'ally takes over');
   ydGoalTick38([a,b],.5);check(fl.essence===85,'one withdrawal');
   fl.time+=5;
   const next=run.goal38={id:'sketch',type:'spikes',room:room.key,label:'Sketch',work:3.8};
   ydGoalTick38([a],.5);check(!next.done&&next.vacant382&&!run.aftermath38,'missing trap');
   const empty=run.goal38={id:'treasure',room:room.key,label:'Vault',work:2.8};
   ydGoalTick38([a],.5);check(!empty.done&&empty.vacant382&&fl.essence===85,'empty vault');
 }
 if(mode==='site'){
   for(const kind of [7,ydExtraSites38.findIndex(e=>e.work)+8]){
     const site={kind,seen:true};a.stunUntil=fl.time+6;
     for(let i=0;i<10;i++){fl.time+=.45;ydSiteTick38(a,b,site,.45)}
     check(!site.progress&&!site.fired,'no work when stunned '+kind);
     fl.time+=2;
     for(let i=0;i<10;i++){fl.time+=.45;ydSiteTick38(a,b,site,.45)}
     check(site.fired,'finished after recovery '+kind);
   }
 }
 if(mode==='curse'){
   const it={type:'armor',r:1,cursed:true};a.inv=[it];a.cursed=true;
   const stronger={type:'armor',r:3};check(!canTake(a,stronger),'locked');
   const magnet=ydExtraSites38.find(e=>e.art==='shackles'&&e.name===L('Magnetyczny próg','Lodestone threshold'));
   magnet.act(a);
   check(!it.cursed&&!a.cursed&&canTake(a,stronger)&&a.noItemUntil===fl.time+6,'cleansed, still on cooldown');
   a.cursed=it.cursed=true;ydMissionWin38({id:'relic',room:room.key},[a],room);
   check(!it.cursed&&!a.cursed,'relic');
   a.cursed=it.cursed=true;b.type='priest';ydSettleWorld382(a,b,'trap',8,0);
   check(!it.cursed&&!a.cursed,'blessing');
 }
 return checks;
})"""
with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
 path=Path(work)/'work.html'
 path.write_text((ROOT/'index.html').read_text().replace(HOOK,SETUP+HOOK))
 browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
 for lang in ['pl-PL','en-US']:
  page=browser.new_page(locale=lang);errors=[]
  page.on('pageerror',lambda e:errors.append(str(e)))
  page.route('https://**',lambda route:route.abort());page.goto(path.as_uri())
  for mode in ['work','site','curse',1,2,3,4]:
   print(lang,mode,page.evaluate('([code,mode])=>probe38(code)(mode)',[test,mode]))
  assert not errors,errors
  page.close()
 browser.close()
