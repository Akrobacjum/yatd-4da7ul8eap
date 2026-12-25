"""Den regression: placed units, save, identity, all partnerships and scripts in both locales."""
import os
from pathlib import Path
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
HOOK='  // An example dungeon sits behind'
TEST=r"""
window.denTests=()=>{
 const flags={}, expect=(k,v)=>{flags[k]=!!v; if(!v)throw Error(k)};
 const prev=Math.random;let seed=327;
 Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 function close(){for(let i=0;modalKind&&i<12;i++)closeModal()}
 try{
  userStarted=true;window.YD.mode='auto';close();newRun(false);close();
  run.wave=3;run.unlocked=new Set(Object.keys(ITEMS));startBuild(true);close();fl.essence=500;
  const rooms=fl.rooms.filter(r=>r.kind==='room');
  const place=(r,type)=>{
   const spot=r.tiles.find(t=>canPlace(type,...t));if(!spot||!tryPlace(type,...spot))throw Error('No tile for '+type);
   return fl.items.get(key(...spot))
  };
  const a=place(rooms[0],'hound'),b=place(rooms[0],'spider');
  expect('all body types',Object.keys(MONSTERS).length===27&&Object.keys(MONSTERS).every(t=>DEN_BODY[t]));
  expect('88 bilingual scripts',Object.keys(DEN_SCRIPT).length===88&&Object.values(DEN_SCRIPT).every(row=>row.length===6&&row.every(s=>s&&s.length<56)));
  expect('88 pairs of alternate scenes',Object.keys(DEN_SCRIPT).every(k=>DEN_ALT[k].length===12));
  expect('personal habits',ydHabits38.length>=90&&ydHabits38.every((_,i)=>DEN_INSTINCT[i]&&denHabitRow(i)?.length===5));
  expect('trait reports',Object.keys(HERO_TRAITS).every(k=>DEN_PERSONAL[denNature({trait:k})]?.length===4));
  const utterances=[...Object.values(DEN_SCRIPT).flat(),...Object.values(DEN_VOICE).flat(),
    ...Object.values(DEN_BOSS).flatMap(v=>v.split('|')),...Object.values(DEN_ALT).flat(),
    ...Object.values(DEN_PERSONAL).flat(),...DEN_HABITS.flat(),...Object.values(DEN_STORIES).flatMap(s=>s.lines.flat())];
  expect('distinct, short lines',new Set(utterances).size===2183&&utterances.every(x=>x&&x.length<56));
  expect('35 quiet scenes', DEN_CALM.size===35&&[...DEN_CALM].every(k=>DEN_SCRIPT[k]));
  expect('personality answers',Object.keys(HERO_TRAITS).every(t=>DEN_VOICE[denNature({trait:t})]?.length===4));
  expect('placed with identity',a.denId!==b.denId&&a.denName&&b.denName&&a.denName!==b.denName&&a.wish&&b.trait&&a.quirk>=0);
  expect('no invisible boost',ydDenMagic(a,b)===1&&ydDenPower(a)===1);
  expect('duets reversible',DEN_DUETS.length===16&&DEN_DUETS.slice(0,-1).every(([x,y,id])=>denPair({type:y},{type:x}).id===id));
  const veteran={type:'goblin',x:a.x,y:a.y,hp:30,max:30};ydDenInit(veteran);
  denAward(veteran,denShift(veteran));expect('idle does not count',veteran.den.rounds===0);
  denAward(veteran,{active:true,fell:true});expect('downed does not count',veteran.den.rounds===0);
  for(let i=0;i<9;i++)denAward(veteran,{active:true,hurt:6,slain:0});
  expect('two scars max',veteran.history38.length===2&&new Set(veteran.history38).size===2);
  expect('24 traces', Object.keys(DEN_SCARS).length===24);
  const lessons=[];
  for(const [k,row] of Object.entries(DEN_LESSONS)){
    for(const move of row[1].split(' ')){
      veteran.den.lessons[k]=move;
      const label=denLessonText(veteran,k);
      if(!DEN_MOVES[move]||!label||label.includes('undefined'))throw Error(k+'/'+move);
      lessons.push(label);
    }
  }
  expect('72 distinct lessons',new Set(lessons).size===72&&Object.keys(DEN_SCARS).every(k=>DEN_LESSONS[k]));
  veteran.off38=run.wave;const rounds=veteran.den.rounds;
  denAward(veteran,{active:true,hurt:6,slain:0});
  expect('veteran out on orders',veteran.den.rounds===rounds&&veteran.history38.length===2);
  veteran.off38=0;veteran.muted38=run.wave;
  denAward(veteran,{active:true,hurt:6,slain:0});
  expect('veteran in a disabled room',veteran.den.rounds===rounds&&veteran.history38.length===2);
  const threat={id:123,nm:['Intruder'],gold:0};
  veteran.muted38=0;veteran.wish='revenge';veteran.quirk=0;veteran.trait='brave';
  veteran.history38=[];veteran.den.fellWave=0;veteran.fame=0;veteran.mood.pride=0;
  expect('stranger',denDecision(veteran,threat,[])[0]==='watch');
  denShift(veteran).oldHurt=['Intruder'];
  expect('revenge',denDecision(veteran,threat,[])[0]==='revenge');
  veteran.wish='safety';
  expect('defensive memory',denDecision(veteran,threat,[])[0]==='brace');
  veteran.quirk=1;
  expect('warn friend',denDecision(veteran,threat,[b])[0]==='share');
  denShift(veteran).oldHurt=[];denRelate(veteran,b,1);veteran.den.promise=b.denId;
  expect('keep a promise',denDecision(veteran,threat,[b])[0]==='shield');
  veteran.quirk=7;threat.gold=1;
  expect('notice gold',denDecision(veteran,threat,[])[0]==='pick');
  denRelate(a,b,3);denRelate(b,a,-3);
  expect('directed bonds',denAffinity(a,b)===3&&denAffinity(b,a)===-3);
  a.history38=['cut'];a.fame=4;a.mood.anger=22;
  expect('biography',ydDenCard(a).includes(a.denName)&&ydDenCard(a).includes(denWord(DEN_SCARS.cut)));
  expect('save',saveRun('build'));
  const saved=[...loadSave().run.items.values()].find(m=>m.denId===a.denId);
  expect('identity restored',saved.denName===a.denName&&saved.trait===a.trait&&saved.quirk===a.quirk&&saved.wish===a.wish&&saved.mood.anger===22&&saved.history38[0]==='cut'&&saved.fame===4&&denAffinity(saved,b)===3);
  const old={type:'skeleton',hp:50,max:50,x:a.x,y:a.y};ydDenInit(old);
  expect('old monster migrated',!!old.denName&&old.history38.length===0&&!!old.den);
  close();startWave();step(.05);const hero=alive()[0];fl.gateOpen=true;
  // A dead respondent must stay silent. Give this particular spider enough
  // health to deliver its line under fire, irrespective of raid composition.
  b.hp=b.max=1000;
  const before=fl.stats.paused38||0;
  fl.scene38=null;fl.breath38=0;fl.major38=0;fl.party.queueSay=[];
  expect('duet accepted',denPlay(a,b,'web',denPair(a,b),hero));
  expect('duet pending',!fl.stats.duets38&&a.bubble?.text&&fl.scene38.group.length===0);
  expect('no raid pause for a duo',ydPatience38(.05)===.05&&(fl.stats.paused38||0)===before);
  const answer=fl.scene38.lines[1];
  for(let i=0;i<90&&!fl.stats.denConvos38&&fl.ending===null;i++){step(.05);realNow+=.05}
  expect('spider gives its answer',b.bubble?.text===answer&&fl.stats.denConvos38===1&&fl.stats.duets38===1);
  const silence={a,b:{...b,hp:0},lines:['A','B'],i:1,kind:'den'};
  ydSpeak38(silence);
  expect('dead actors silent',fl.stats.denConvos38===1&&silence.i===2);
  for(let i=0;i<7000&&fl.ending===null;i++){step(.05);realNow+=.05}
  expect('no lock',fl.ending!==null);
  expect('reply delivered',!!fl.stats.denConvos38);
  ydDenEnd();
  expect('office report',!!run.lastDen38&&typeof run.lastDen38.winner==='string');
  const delivered=fl.stats.denConvos38;
  // Exhaust both beats of each authored thread. The first outcome
  // selects one of two returns, independently of the second outcome.
  close();newRun(false);close();run.wave=4;run.unlocked=new Set(Object.keys(ITEMS));startBuild(true);close();fl.essence=500;
  const room=fl.rooms.find(r=>r.kind==='room'),x=place(room,'goblin'),y=place(room,'hound');
  startWave();step(.05);fl.gateOpen=true;
  const guest=alive()[0];
  const reset=()=>{fl.scene38=null;fl.breath38=0;fl.major38=0;fl.party.queueSay=[];guest.bubble=x.bubble=y.bubble=null;guest.mood.anger=0;x.hp=y.hp=200;};
  expect('27 stories',Object.keys(DEN_STORIES).length===27);
  const escapeOffer=()=>{
    const options=[];denStoryOffer(x,y,null,true,options);
    return options.some(o=>o.pool?.some(s=>s.id==='wayHome'));
  };
  x.den.rounds=y.den.rounds=2;denRelate(x,y,4);
  expect('trust alone is not a reason to flee',!escapeOffer());
  denShift(x).hurt=x.max*.4;
  expect('wound and trust make escape possible',escapeOffer());
  denRelate(x,y,-4);expect('no plan with a stranger',!escapeOffer());
  denShift(x).hurt=0;
  const offered=id=>{
    const options=[];denStoryOffer(x,y,null,true,options);
    return options.some(o=>o.pool?.some(s=>s.id===id));
  };
  denAid38(denShift(x),{denId:9999});expect('unrelated rescue',!offered('tab'));
  denAid38(denShift(x),y);expect('thanks to actual partner',offered('tab'));
  denShift(x).thanked38={[y.denId]:denShift(x).saved};expect('same favour acknowledged',!offered('tab'));
  denAid38(denShift(x),y);expect('another rescue',offered('tab'));
  const tx=denShift(x),ty=denShift(y);
  tx.duo38={9999:1};expect('duet with other partner',!offered('encore'));
  tx.duo38[y.denId]=1;ty.duo38={[x.denId]:1};
  expect('shared duet',offered('encore'));
  tx.named38={[y.denId]:1};expect('duet already named',!offered('encore'));
  x.hp=x.max*.9;tx.hurt=x.max*.1;expect('scratch needs no stitching',!offered('needle'));
  x.hp=x.max*.8;tx.hurt=x.max*.2;expect('wounded resident',offered('needle'));
  tx.stitched38=tx.hurt;expect('same wound acknowledged',!offered('needle'));
  tx.hurt=tx.stitched38=0;
  const pickEnding=ydEnding38;
  let branch;
  ydEnding38=(id,w)=>{
    if(!id.startsWith('den.arc.'))return pickEnding(id,w);
    const rand=Math.random;
    Math.random=()=>(w.slice(0,branch).reduce((a,b)=>a+b,0)+w[branch]/2)/w.reduce((a,b)=>a+b,0);
    try{return pickEnding(id,w)}finally{Math.random=rand}
  };
  for(const [id,s] of Object.entries(DEN_STORIES)){
   const endings=new Set(),follow=new Set(),angles=new Set();
   for(let i=0;i<4;i++){
    branch=i;reset();if(!denStoryRun({a:x,b:y,h:guest,story:id}))throw Error(id+' setup');
    endings.add(fl.scene38.lines[1]);ydSpeak38(fl.scene38);denStorySettle();
    if(x.den.thread?.other!==y.denId||denReady(x,y))throw Error(id+' setup state');
    const chosen=x.den.thread.choice;
    const agreement=chosen===0||chosen===2;
    fl.time+=7;
    if(s.after==='tomorrow')x.den.thread.wave--;
    if(s.after==='contact')ydDenAttack(y,guest);
    if(s.after==='fright')denShift(x).frights+=3;
    if(s.after==='bruise')denShift(y).hurt+=2;
    if(s.after==='clear')for(const h of alive())h.room=-1;
    if(!denReady(x,y))throw Error(id+' trigger');
    reset();if(!denStoryRun({a:x,b:y,h:guest,story:id,close:true}))throw Error(id+' close');
    const sc=fl.scene38;
    if(sc.a!==y||sc.b!==x||sc.lines[0]!==s.lines[1][agreement?0:1])throw Error(id+' roles');
    angles.add(sc.lines[0]);follow.add(sc.lines[1]);
    ydSpeak38(sc);denStorySettle();
    if(x.den.thread)throw Error(id+' lingering');
   }
   expect('branches '+id,endings.size===4&&follow.size===4&&angles.size===2);
  }
  ydEnding38=pickEnding;
  expect('all resolved',fl.stats.denSettled38===108&&fl.stats.denStarted38===108);
  // Check all pair moves in isolation. Same conditional contact on wave
  // one must leave attack timers, sight, status and health alone.
  const snapshot=o=>JSON.stringify([o.hp,o.slowUntil,o.blindUntil,o.dazedUntil,o.markUntil,o.shot,o.watch38?.cover,o.watch38?.focus]);
  const actors=(kind,other)=>{
    const one={...x,type:kind,hp:40,max:100,down:false,disabled:false,walking:false,hunt:null,watch38:null,ydMob:null,homeX:null,homeY:null};
    const two={...y,type:other,hp:45,max:100,down:false,disabled:false,walking:false,hunt:null,watch38:null,ydMob:null,homeX:null,homeY:null};
    for(const z of [one,two]){z.den=JSON.parse(JSON.stringify(z.den));z.den.links={};z.history38=[];}
    fl.ydTransit=new Set();fl.ydHomes=new Set();
    return [one,two];
  };
  Object.assign(guest,{room:room.id,tx:x.x+2,ty:x.y,nx:null,ny:null,x:x.x+2,y:x.y,hp:72,max:100,fear:43,courage:50,gold:3,fleeing:false,crystal:false,boss:false,dead:false,fled:false,gone:false,foe:null});
  const party2={...guest,id:9000,tx:x.x+2,ty:x.y+1,lost:true};
  // A corner spot can have both exits blocked by furniture or a second
  // defender. Use an actual tile with a legal adjacent step for motion tests.
  fl.ydHomes=new Set();fl.ydTransit=new Set();
  const pad=room.tiles.find(([u,v])=>DIRS.some(([dx,dy])=>{
    const i=u+dx,j=v+dy;
    return roomOf(i,j)===room.id&&ydGroundStop(x,i,j)&&!ydDear(i,j)&&
      !alive().some(h=>h.x===i&&h.y===j||h.nx===i&&h.ny===j);
  }));
  expect('space to manoeuvre',!!pad);
  [x.x,x.y]=pad;x.gx=x.x+.5;x.gy=x.y+.5;
  Object.assign(guest,{tx:x.x+2,ty:x.y});
  Object.assign(party2,{tx:x.x+2,ty:x.y+1});
  const baseWave=run.wave;
  for(const [kind,other,id,ink] of DEN_DUETS){
    const [one,two]=actors(kind==='*'?'goblin':kind,other==='*'?'lich':other);
    run.wave=1;
    const before=[snapshot(one),snapshot(two),snapshot(guest)].join();
    denDuoEffect({a:one,b:two,id,ink},guest,0);
    expect('wave one '+id,before===[snapshot(one),snapshot(two),snapshot(guest)].join());
    run.wave=baseWave;
    const count=fl.stats['denTandem_'+id]||0;
    denDuoEffect({a:one,b:two,id,ink},guest,0);
    expect('tandem '+id,fl.stats['denTandem_'+id]===count+1&&guest.hp===72);
  }
  const representative={nimble:'goblin',watch:'skeleton',hunt:'hound',haunt:'ghost',heavy:'ogre',magic:'shaman'};
  const savedDoors=room.doors;
  // Exercise all 72 lessons with a deliberately crowded doorway. Their
  // triggers are independent and every learner has just one known trace.
  room.doors=[{x:x.x,y:x.y}];
  for(const [k,row] of Object.entries(DEN_LESSONS)){
    for(const move of row[1].split(' ')){
      const [m,ally]=actors('goblin','hound');
      m.hp=22;m.history38=[k];m.den.lessons={[k]:move};m.den.promise=ally.denId;
      denRelate(m,ally,3);
      Object.assign(denShift(m),{fire:true,hurt:3,frights:1,duets:1,patrol:true});
      const mage={...guest,type:'mage',bubble:null,fleeing:true,boss:true,crystal:true,winded:true,foe:m,entry:{returning:true}};
      const priest={...party2,type:'priest',tx:mage.tx,ty:mage.ty};
      const n=fl.stats.denPractice38||0;
      run.wave=1;
      denPractice(m,mage,[ally],[mage,priest]);
      if((fl.stats.denPractice38||0)!==n)throw Error('first wave learner '+k+' '+move);
      run.wave=baseWave;
      denPractice(m,mage,[ally],[mage,priest]);
      expect('learner '+k+' '+move,fl.stats.denPractice38===n+1&&denShift(m).lessons.includes(k));
      fl.time+=4;
      denPractice(m,mage,[ally],[mage,priest]);
      if(fl.stats.denPractice38!==n+1)throw Error('repeated lesson '+k+' '+move);
    }
  }
  for(const [kind,type] of Object.entries(representative)){
    const alternatives=DEN_PLAYS[kind];
    expect('eight responses '+kind,alternatives.length===8&&new Set(alternatives).size===8);
    for(const id of alternatives){
      const [one,two]=actors(type,'hound');
      const watch=denShift(one);watch.hurt=3;watch.oldHurt=[denHeroName(guest)];
      denShift(two).lastAttacker=guest.id;
      denRelate(one,two,-2);
      room.doors=[{x:x.x,y:x.y}];
      Object.assign(guest,{crystal:id==='warn',fleeing:id==='sneak'||id==='scatter',winded:true,foe:null,
        tx:x.x+(id==='bait'?3:2),ty:x.y,gold:2});
      DEN_PLAYS[kind]=[id];denRespond(one,guest,[two],[guest,party2]);DEN_PLAYS[kind]=alternatives;
      expect('event '+kind+'/'+id,watch.plays?.[0]===id);
    }
  }
  room.doors=savedDoors;
  return [Object.keys(flags).length, DEN_SCRIPT.password[0],delivered];
 }finally{Math.random=prev}
};
"""
def test():
 html=(ROOT/'index.html').read_text(encoding='utf8')
 assert html.count(HOOK)==1
 with TemporaryDirectory() as work,sync_playwright() as pw:
  fn=Path(work)/'test.html';fn.write_text(html.replace(HOOK,TEST+HOOK),encoding='utf8')
  b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox'])
  samples=[]
  for locale in ['pl-PL','en-GB']:
   p=b.new_page(locale=locale);err=[];p.on('pageerror',lambda e:err.append(str(e)))
   p.route('https://**',lambda route:route.abort());p.goto(fn.as_uri())
   result=p.evaluate('denTests()');samples.append(result[1]);assert not err,err
   print('PASS',locale,result)
   p.close()
  assert samples[0]!=samples[1]
  b.close()
if __name__=='__main__':test()
