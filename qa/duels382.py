from stories38 import ROOT,HOOK,SETUP
from playwright.sync_api import sync_playwright
from pathlib import Path
import tempfile,os
js=r"""(mode=>{
 const checks=[],ok=(v,label)=>{if(!v)throw Error(mode+' / '+label);checks.push(label)};
 const dist=mode==='adjacent'?1:3;
 testStart38();if(mode==='peace'||mode==='battle'){run.wave=6;run.next=null;startBuild(true);clear38()}saveRun('build');startWave();clear38();while(fl.queue.length)spawnHero(fl.queue.shift());
 setPaused(true);fl.time=18;fl.gateOpen=true;
 const [a,b]=fl.heroes,P=fl.party;
 const room=fl.rooms.find(u=>u.kind==='room'&&!u.secret&&u.tiles.some(([x,y])=>Array.from({length:dist+1},(_,i)=>i).every(i=>roomOf(x+i,y)===u.id&&passable(x+i,y)&&!isExitTile(x+i,y))));
 const [x,y]=room.tiles.find(([x,y])=>Array.from({length:dist+1},(_,i)=>i).every(i=>roomOf(x+i,y)===room.id&&passable(x+i,y)&&!isExitTile(x+i,y)));
 fl.items.clear();fl.fearless=fl.exhausted=false;P.council=P.duel38=null;P.plan='explore';P.leaderId=a.id;

 const place=(h,i,j=0)=>Object.assign(h,{x:x+i,y:y+j,tx:x+i,ty:y+j,nx:null,ny:null,room:room.id,bubble:null,hp:h.max,shield:0,state:'walk',fear:0,winded:false,goHome:false,homeRun:false,crystal:false,fleeing:false,hurtAt:-10,bond:null,path:[],needPlan:true});
 const [c,d]=fl.heroes.slice(2);
 if(mode!=='battle'&&mode!=='peace')fl.heroes=fl.heroes.slice(0,2);
 place(a,0);place(b,dist);
 const reset=()=>{fl.scene38=null;fl.breath38=0;fl.major38=0;P.queueSay=[];a.bubble=b.bubble=null;a.talkUntil=b.talkUntil=0};
 const reply=()=>{fl.time=fl.scene38.next+.01;fl.gateOpen=false;ydDirect38(.05);fl.gateOpen=true};
 reset();
 if(mode==='initiative'||mode==='shield'){
   place(b,1);
   const roll=Math.random,leaders=new Set();
   try{
     for(let i=0;i<24;i++){
       fl.time+=15;reset();place(a,0);place(b,1);a.hp=a.max*.4;
       const l=i%2?a:b,r=l===a?b:a;
       ydCoChallenge(l,r,false,true,true);
       const match=P.duel38;
       ok(match!=null,'captains ready '+i);
       let guard;
       for(let j=0;j<175&&P.duel38;j++){
         fl.time+=.05;
         if(mode==='shield'&&match.swing&&!match.swing.parry&&!guard){
           guard=byId(match.swing.to);guard.shield=40;
         }
         const before=[a.hp,b.hp];
         ydCoDuel(P,alive());
         if(guard&&match.hits===1){
           if(!P.duel38||a.hp!==before[0]||b.hp!==before[1]||guard.shield>=40)throw Error('shield counted as blood');
         }
       }
       if(P.duel38||match.hits!==(guard?2:1)||fl.stats.finishedClashes38!==i+1)throw Error('bad outcome');
       const winner=byId(fl.clashFx382.from),target=byId(fl.clashFx382.to);
       if(guard&&winner!==guard||!(target.hp<(target===a?.4:1)*target.max))throw Error('no real wound');
       if(ydSpotlight38()!==L('Wygrywa ','Winner · ')+winner.nm[0])throw Error('wrong winner');
       leaders.add(winner===l);
     }
     ok(leaders.size===2,'both positions can win');
   }finally{Math.random=roll}
   return checks.slice(-1);
 }
 if(mode==='hands'){
   const positive=ydEnding38;ydEnding38=()=>0;
   try{
    a.state='caged';a.cageUntil=fl.time+18;
    ydWorldEvent38(a,b,'trap',1);ok(!fl.scene38&&caged(a),'no remote cage rescue');
    place(b,1);ydWorldEvent38(a,b,'trap',1);
    ok(caged(a)&&fl.scene38?.hand382===1,'wait for rescuer');
    place(b,3);reply();ok(caged(a)&&!fl.scene38&&!fl.worldSeen38?.trap1,'lost contact');
    reset();place(b,1);ydWorldEvent38(a,b,'trap',1);reply();
    ok(!caged(a)&&fl.worldSeen38.trap1&&fl.stats.rescues===1,'actual rescue once');
    reset();a.hp=a.max*.4;a.inv=[];a.invCap=3;b.inv=[{type:'potion'}];const count=a.inv.length;
    ydWorldEvent38(a,b,'trap',33);ok(fl.scene38?.hand382===33,'offer potion');
    b.inv=[];reply();ok(a.inv.length===count&&!fl.worldSeen38.trap33,'missing potion');
    reset();b.inv=[{type:'potion'}];ydWorldEvent38(a,b,'trap',33);reply();
    ok(a.inv.length===count+1&&!b.inv.length,'potion delivered');
    reset();a.gold=2;b.gold=0;P.threads38=[{kind:'gold',stage:1,a:a.id,b:b.id,choice:0,at:0}];
    place(b,3);ydCoThreads(P);ok(!fl.scene38&&a.gold===2,'no distant handoff in same room');
    place(b,1);ydCoThreads(P);ok(fl.scene38?.thread38,'gold offered');
    place(b,3);reply();ok(!fl.scene38&&a.gold===2&&P.threads38[0].stage===1,'withdrawn exchange');
    reset();place(b,1);ydCoThreads(P);reply();ok(a.gold===1&&b.gold===1,'one coin conserved');
    reset();a.hp=a.max-14;fl.promise38={a:a.id,b:b.id,hp:a.max,gold:1,other:1,fear:0,room:room.id,at:0,dead:0,habit:1,start:0};
    fl.arcCheck38=0;ydArcTick38();ok(fl.scene38?.arc382==='wound'&&a.hp===a.max-14,'bandage pending');
    place(b,3);reply();ok(a.hp===a.max-14&&fl.promise38&&!fl.scene38,'no healing after separation');
    reset();place(b,1);ydArcTick38();reply();ok(a.hp===a.max-10&&!fl.promise38,'bandage on reply');
   }finally{ydEnding38=positive}
   return checks;
 }
 if(mode==='battle'||mode==='peace'){
   ok(c&&d,'witnesses');place(b,1);place(c,2);place(d,3);
   for(const h of [c,d])h.trait='brave';
   if(mode==='peace')c.trait='caring';
 }
 const battle=mode==='battle',omen=mode==='omen'||battle;
 ydCoChallenge(a,b,battle,omen,true);
 const D=P.duel38;
 ok(!!D&&ydSpotlight38()===L('Wyzwanie','Challenge'),'challenge before any swing');
 if(mode==='blocked'){
   fl.danger.fill(1);fl.danger[y*WW+x]=fl.danger[y*WW+x+dist]=0;
   fl.time+=2;ydCoDuel(P,alive());
   ok(!D.hits&&!P.duel38&&!fl.stats.duel38&&!ydSpotlight38(),'no path, no duel');
   ydCompanyTick(.05);ok(!P.duel38&&!!P.stalled382,'no repeat while blocked');
   fl.danger.fill(0);place(b,1);fl.time+=.7;ydCompanyTick(.05);
   ok(P.duel38===D&&fl.stats.challenges38===1,'same challenge resumes when route opens');
   return checks;
 }
 if(mode==='peace'){
   const rand=Math.random;Math.random=()=>0;fl.time+=2;
   try{ydCoDuel(P,alive())}finally{Math.random=rand}
   ok(!D.hits&&!P.duel38&&!fl.stats.duel38&&!ydSpotlight38(),'mediator prevents fight');return checks;
 }
 if(mode==='battle'){
   a.banner38=c.banner38=0;b.banner38=d.banner38=1;
   let t=0;
   while(P.duel38&&t++<220){
     fl.time+=.05;ydCoDuel(P,alive());
     if(D.swing&&!ydTouch382(byId(D.swing.from),byId(D.swing.to)))throw Error('distant bystander');
   }
   ok(!P.duel38&&D.hits===6&&fl.stats.battle38===1,'six close blows');return checks;
 }
 let last=null,parried=false,from=[],show=false,impact=false;
 for(let i=0;i<320&&P.duel38;i++){
    const prev=D.hits;
    step(.05);realNow+=.05;
    if(D.swing&&mode==='resume'){
      ok(ydSaveRaid(),'save mid-swing');clear38();ok(resumeRun(),'resume');clear38();
      const restored=fl.party.duel38;
      ok(restored?.swing?.from===a.id,'attacker restored');
      for(let n=0;n<200&&fl.party.duel38;n++){step(.05);realNow+=.05}
      ok(restored.hits===3&&fl.stats.finishedClashes38===1,'no duplicate hit or outcome');return checks;
    }
    if(D.swing&&mode==='interrupted'){
      ok(ydSpotlight38()===L('Wyzwanie','Challenge')&&fl.pauseReason38===L('wyzwanie','challenge'),'both labels wait for contact');
      b.stunUntil=fl.time+2;place(b,3);fl.time+=.36;ydCoDuel(P,alive());
      ok(!D.hits&&!fl.clashFx382&&a.hp===a.max&&b.hp===b.max,'target left before impact');return checks;
    }
    if(D.swing){
      const o=byId(D.swing.from),pose=ydHeroArt(o,heroPos(o),{});
      if(pose.pose==='attack')show=true;
      if(!ydTouch382(a,b))throw Error('no contact');
    }
    const f=fl.clashFx382;
    if(f&&f!==last){
      last=f;
      if(P.duel38&&ydSpotlight38()!==L('Pojedynek','Duel'))throw Error('missing duel label');
      if(f.parry){parried=true;ok(!D.hits&&a.hp===a.max&&b.hp===b.max,'parry costs nothing')}
      else{
       if(prev+1!==D.hits||Math.abs(a.x-b.x)+Math.abs(a.y-b.y)!==1)throw Error('bad hit');
       from.push(f.from);
       const u=byId(f.to);
       impact=ydHeroArt(u,heroPos(u),{}).pose==='hurt';
      }
      draw();
    }
 }
 ok(show&&impact,'attack and hit reaction');
 ok(!P.duel38&&fl.stats.finishedClashes38===1&&ydSpotlight38().startsWith(L('Wygrywa ','Winner')),'winner after combat');
 if(omen){
   const winner=byId(from[0]),loser=winner===a?b:a;
   ok(parried&&from.length===1&&loser.hp<loser.max&&winner.hp===winner.max,'first blood');
   ok(ydSpotlight38()===L('Wygrywa ','Winner · ')+winner.nm[0]&&fl.completedFights382.duel,'winner recorded');
 }
 else ok(from.join()===[a.id,b.id,a.id].join()&&a.hp<a.max&&b.hp<b.max,'both attack and lose HP');
 return checks;
})"""
with tempfile.TemporaryDirectory() as work,sync_playwright() as pw:
 path=Path(work)/'duels.html'
 path.write_text((ROOT/'index.html').read_text().replace(HOOK,SETUP+HOOK))
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
 for lang in ['pl-PL','en-US']:
  p=b.new_page(locale=lang);errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.route('https://**',lambda route:route.abort());p.goto(path.as_uri())
  for mode in ['step','adjacent','omen','interrupted','hands','battle','peace','blocked','resume','initiative','shield']:
   print(lang,mode,p.evaluate('([code,mode])=>probe38(code)(mode)',[js,mode]))
  assert not errors,errors
  p.close()
 b.close()
