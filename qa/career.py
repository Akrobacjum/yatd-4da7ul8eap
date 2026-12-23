"""Career ledger and actual combat attribution. Build with python build.py first.
Runs entirely inside a disposable browser profile. No network or player data.
"""
import os
import tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
HOOK='  // An example dungeon sits behind'
CHECK=r"""
function sharingSession(){return 'qa-career'}
window.checkCareer=()=>{
  const tests=[];
  function check(v,label){if(!v)throw Error(label);tests.push(label)}
  const get=id=>ydStore().quests.find(q=>q.id==='c_'+id);
  const dismiss=()=>{for(let i=0;i<20&&modalKind;i++) closeModal()};
  const reset=raw=>{
    localStorage.setItem(ydOfficeKey(false),JSON.stringify({collectionImported:true,...raw}));
    ydProfiles.clear();
    return ydReadProfile();
  };
  const raised=YD_CAREER.filter(q=>q.goal>q.legacyGoal);
  check(raised.length===291&&raised.every(q=>q.difficulty>1&&!q.best&&q.legacyGoal>=7&&
    q.goal>=q.legacyGoal*1.08&&q.goal<=q.legacyGoal*1.15+1e-8),'moderate cumulative increases only '+raised.length);
  check(YD_CAREER.every(q=>!q.legacyGoal||q.goal>=q.legacyGoal),'no easier targets');
  const old=Object.fromEntries(raised.map(q=>[q.id,q.legacyGoal]));
  const upgraded=ydReadCareer(old,false),current=ydReadCareer(old,false,2);
  check(raised.every(q=>upgraded[q.id]===q.goal&&current[q.id]===q.legacyGoal),'all old completions protected exactly once');
  const partial=ydReadCareer(Object.fromEntries(raised.map(q=>[q.id,q.legacyGoal-(q.fractional ? .25 : 1)])),false);
  check(raised.every(q=>partial[q.id]===q.legacyGoal-(q.fractional ? .25 : 1)),'partial counts and fractions retained');
  let p=reset({coins:7,claimed:['c_dread_3'],career:{c_holdout_3:30,c_dread_3:200,c_seconds_2:599.75,c_mercy_4:60}});
  check(p.progressVersion===2&&get('holdout_3').ready&&get('dread_3').done&&get('mercy_4').ready&&
    p.career.c_seconds_2===599.75&&!get('seconds_2').ready&&p.coins===7&&!p.earnedRubies,'legacy office before claim');
  check(!ydClaimQuest('quests','c_dread_3').ok&&ydClaimQuest('quests','c_holdout_3').coins===2,
    'legacy claimed and pending crowns');
  p.career.c_seconds_2=600;
  ydSaveProfile(p,false);ydProfiles.clear();p=ydReadProfile();
  check(get('seconds_2').progress===600&&!get('seconds_2').ready&&get('holdout_3').done&&
    get('mercy_4').ready&&ydClaimQuest('quests','c_mercy_4').rubies===1&&!ydClaimQuest('quests','c_mercy_4').ok,
    'reloading at old target does not complete it again, pending ruby paid once');
  p=reset({coins:83,claimed:['first','champion'],runs:4,waves:9,bestWave:5,kills:6});
  const all=ydStore().quests,ids=all.map(q=>q.id),groups=ydCareerGroups();
  check(all.length===630&&new Set(ids).size===all.length,'unique career ids '+all.length);
  check(all.every(q=>groups[q.group]&&q.goal>0&&q.name&&q.desc&&![q.name,q.desc].some(t=>/[{}]|undefined|kryształ|crystal/i.test(t))),'localized definitions');
  check(new Set(all.map(q=>q.name)).size===all.length,'unique career names');
  const odd=all.filter(q=>!([1,2,3,4].includes(q.difficulty)&&(q.ruby?q.difficulty===4&&q.reward===0:q.reward>0)));check(!odd.length,'ranks and currencies '+odd.map(q=>q.id));
  check(all.slice(75,451).every((q,i)=>q.difficulty===i%4+1&&q.reward<=3&&(i%4===0||q.goal>all[75+i-1].goal)),'graduated awards');
  check(Object.keys(groups).length===13&&Object.keys(groups).filter(g=>g!=="account").every(g=>[1,2,3,4].every(n=>all.some(q=>q.group===g&&q.difficulty===n))),'category ranks');
  check(Object.keys(groups).every(k=>all.some(q=>q.group===k)),'empty category');
  check(p.coins===83&&all[0].done&&all[2].done&&all[1].progress===6&&!get('goblin').progress,'legacy progress');
  check(ydReadProfile(true).coins===0&&!ydQuests(ydReadProfile(true),true).some(q=>['win','c_overtime','c_hard','c_last','c_return_ticket_1'].includes(q.id)),'demo isolated');
  check(Object.keys(ydReadCareer({c_goblin:-1,c_tinker:'1',c_swing:1.5,c_seconds_1:Infinity,c_guard:-1,c_shift:NaN,bogus:100},false)).length===0,'reject malformed counters');
  dismiss();userStarted=true;newRun(false);dismiss();startWave();dismiss();
  for(let i=0;i<42;i++)step(.05);
  const key=ydOfficeKey(false);
  const before=localStorage.getItem(key);
  const spawn=type=>{
    const i=fl.heroes.length;
    spawnHero(makeHero(type,3,3,new Set()));
    const h=fl.heroes[i];
    Object.assign(h,{boss:null,hp:3,shield:0,wardUntil:-1,dodgeCd:1e6});
    return h;
  };
  const g={type:'goblin',x:fl.ent.x,y:fl.ent.y,hp:50,max:50,power:1,lvl:1};
  const h=spawn('warrior');
  damageRaw(h,1,g);
  check(!ydCareerCounts().c_goblin,'no credit for nonfatal hit');
  damageRaw(h,500,actSrc('arrows'));
  check(ydCareerCounts().c_arrows===1&&!ydCareerCounts().c_goblin,'only final blow credited');
  damageRaw(spawn('warrior'),500,g);
  const boss=spawn('warrior');boss.boss='champion';boss.gold=3;
  fl.firing=g;damageRaw(boss,500,actSrc('goblin'));fl.firing=null;
  check(ydCareerCounts().c_goblin===2&&ydCareerCounts().c_promotion===1&&ydCareerCounts().c_purse===1,'melee, attack, boss and dropped purse');
  const thief=spawn('thief');thief.rootUntil=fl.time+5;
  damageRaw(thief,500,actSrc('spikes'));
  check(ydCareerCounts().c_pinned===1&&ydCareerCounts().c_burglar===1,'rooted thief on spikes');
  const carrier=spawn('warrior');
  Object.assign(carrier,{crystal:true,crystalSource:'handoff',crystalAt:fl.time,tx:fl.ent.x+2,ty:fl.ent.y,
    returnCut:{until:fl.time+3,door:{closedUntil:fl.time+3}}});
  fl.party.carrierId=carrier.id;
  damageRaw(carrier,500,{...g,type:'tracker'});
  let c=ydCareerCounts();
  check(c.c_relay&&c.c_doorstep&&c.c_cut&&c.c_fetch&&c.c_save&&!c.c_bars,'same carrier before crystal return');
  const late=spawn('warrior');
  Object.assign(late,{crystal:true,crystalSource:'heart',crystalAt:fl.time,tx:fl.ent.x+4,ty:fl.ent.y,
    returnCut:{until:fl.time+3,door:{closedUntil:fl.time}}});
  fl.party.carrierId=late.id;
  damageRaw(late,500,actSrc('returngate'));
  check(fl.careerScene.cut===1&&fl.careerScene.doorstep===1&&ydCareerCounts().c_bars===1,'early pry and distance threshold');
  check(localStorage.getItem(key)===before,'wave not committed mid-combat');
  const guest=spawn('warrior');
  tormentTick(guest,15);tormentTick(guest,45);
  addFear(guest,5,'portrait');
  setStatus(guest,'bleed',4,'spikes');
  c=ydCareerCounts();
  check(c.c_patience_4===60&&c.c_cut_deep_1>0&&c.c_gallery_1>0&&!c.c_release_1,'real clock, status, fear, no exit yet');
  const evidence=JSON.stringify(c);
  check(ydSaveRaid()&&resumeRun()&&JSON.stringify(ydCareerCounts())===evidence,'checkpoint restored evidence');
  dismiss();ydClearRaid();
  fl.stats.ogreGuard=1.8;
  fl.stats.reactions={rise:1,shock:1};fl.stats.maxCombo=4;
  ydHeldWave();
  const paid=ydStore().coins;
  check(get('patience_4').ruby&&get('patience_4').ready&&!ydReadProfile().earnedRubies,'master reward waits');
  const ruby=ydClaimQuest('quests','c_patience_4');
  check(ruby.ok&&ruby.rubies===1&&!ruby.coins&&ydReadProfile().earnedRubies===1&&ydStore().coins===paid,'ruby only');
  check(get('promotion').ready&&!get('promotion').done&&get('goblin').progress===2&&get('chain').progress===4,'receipt and progress');
  ydProfiles.clear();ydHeldWave();
  check(!run.ydWaveCoins&&ydStore().coins===paid&&get('goblin').progress===2,'replay after reload');
  check(get('patience_4').done&&!ydClaimQuest('quests','c_patience_4').ok&&ydReadProfile().earnedRubies===1,'ruby replay blocked');
  run.wave++;fl.stats=newStats();fl.careerScene={};fl.byType={goblin:{kills:8}};
  Object.assign(fl.stats,{ogreGuard:1.6,reactions:{rise:1,steam:1},maxCombo:5,goblinAssists:1});
  ydHeldWave();
  check(get('goblin').ready&&!get('goblin').done&&get('goblin').progress===10&&get('tinker').progress===1,'kills and assists independent');
  check(get('guard').progress===3,'fractional HP survives reload');
  check(get('variety').progress===2&&get('chain').progress===5&&get('rise').progress===1,'best wave cannot sum');
  run.wave++;fl.stats.reactions={steam:5,rise:2,blaze:1};fl.stats.maxCombo=7;
  ydHeldWave();
  check(get('variety').ready&&get('chain').ready&&get('rise').ready&&!run.ydQuests.length&&
    !run.ydReadyQuests.includes(get('goblin').name),'only new contracts');
  check(ydClaimQuest('quests','c_goblin').ok&&!ydClaimQuest('quests','c_goblin').ok,'single manual claim');
  const packet=ydMetaSnapshot().meta.quests.permanent;
  check(packet.length===all.length&&packet.some(q=>q.id==='c_goblin'&&q.done&&q.progress===10),'test report carries career');
  // Exercise all 70 definitions with synthetic *input* events, not direct
  // assignments to progression. Opposing win conditions use separate waves.
  p=reset({});
  fl.byType=Object.fromEntries(['goblin','archer','rats','spider','demon','spikes','arrows','powder','pendulum','boulder'].map(k=>[k,{kills:100}]));
  const keys='ncPushed swallowed tolls slagHeal maraRests chests graves scared houndHunt ogreGuard ogreThrows shamanHeal skelUp lichRaise impStole ambushes falls cages cageDeaths mimicAte lullNaps bellTolls checkCrit maxCombo goblinAssists coatedHits alarmPlates bellRelays wetTracks returnGates crystalSaved sharedMeals misreadTrails coinJams hushLost counterSongs sealTransfers lanternOut slips';
  fl.stats={...newStats(),...Object.fromEntries(keys.split(' ').map(k=>[k,999])),
    reactions:Object.fromEntries(Object.keys(REACTIONS).map(k=>[k,999]))};
  fl.hunger={fedWave:true};
  fl.careerScene=Object.fromEntries('boss nemesis purse burglar promotion pinned refund fetch bars relay cut doorstep'.split(' ').map(k=>[k,999]));
  run.won=true;run.crystals=1;run.starved=false;
  for(let i=0;i<40;i++){
    run.id='coverage-'+i;run.wave=i<2?10:15;
    fl.stats.crystalTaken=fl.stats.crystalSaved=i?1:0;
    ydHeldWave();
  }
  const done=ydStore().quests.slice(5,75);
  check(done.every(q=>q.ready&&!q.done&&q.progress===q.goal),'uncounted inputs: '+done.filter(q=>!q.ready).map(q=>q.id));
  const balance=p.coins;
  for(const q of done){
    const paid=ydClaimQuest(q.period,q.id);
    check(paid.ok&&paid.coins===q.reward&&!ydClaimQuest(q.period,q.id).ok,'manual claim '+q.id);
  }
  const cap=done.reduce((n,q)=>n+q.reward,0);
  check(cap===426&&p.coins===balance+cap&&p.claimed.filter(k=>k.startsWith('c_')).length===70,'bounded reward pool');
  // Drive the expanded ledger from counters and hero/room facts. Use a
  // separate ledger so none of the 70 original awards can mask a regression.
  p=reset({});
  const original=fl,fields=`ncPushed ncLocks quenched blownOut hoards ncLured signposts forgot falseTracks ncIdols bombsEaten lanternOut swallowed tolls slagHeal maraRests chests graves tormented tormentG loneTime fearDealt panics partyFlees phobiaFear traumas
    heartUp satietyGain ofiara essTithe gotLost lostTime splitTime gateSplits secretFound patched disarmFails
    rescues plagueJumps houndTrack reactN maxCombo crystalDropped chaseSeconds carrierStrikes ankleSnaps
    gateBrands calledMonsters trackerPins goldPicked baits lootRisked cursed itemsGot potions treasureTale
    retreats regroups searches healed shields faithOut songs suppliesGiven rivalMock runeBlocks altarHeals
    rages shackleBlocks panicExits scared`;
  const many=keys=>Object.fromEntries(keys.map(k=>[k,999]));
  const survivor={fled:true,fleeing:true,dead:false,tormentTime:60,max:100,hp:45,gold:3,
    dmgBy:{pierce:4,blunt:5},fearBy:{mirror:32,portrait:8,shade:29},entry:{times:1}};
  run.wave=5;
  fl={...original,stats:{...newStats(),kills:1,scared:1,chaseSeconds:10,crystalSaved:1,tormented:2},
    hunger:{fedWave:false},careerScene:{},byType:{goblin:{fires:2},spikes:{fires:2},shaman:{hits:1}},
    rooms:[{kind:'room',visited:false,rt:'ice'},{kind:'hall',visited:true,rt:'fog'}],
    heroes:[{...survivor,dead:true},{...survivor,carriedOut:true},{...survivor,tormentTime:14.98,gold:1,fleeing:false}]};
  c=ydCareerCounts();
  check(!c.c_mercy_1&&!c.c_release_1&&!c.c_all_home_1&&!c.c_nightmares_1&&!c.c_return_ticket_1,'no survival awards for deaths, theft or too little time');
  check(!c.c_pack_1&&!c.c_mixed_1&&!c.c_toolbox_1&&!c.c_tour_1&&!c.c_decor_1,'no credit for misses, healing, unseen rooms or halls');
  check(!c.c_chef_1&&!c.c_seconds_helping_1&&!c.c_vegetarian_1&&!c.c_purse_home_1,'no top-up or poor escape awards');
  run.starved=true;
  c=ydCareerCounts();
  check(!c.c_safe_return_1&&!c.c_oath_1&&!c.c_holdout_1,'saving a starving Heart still loses');
  run.starved=false;
  fl.heroes=[{...survivor,tormentTime:14.999999999}];
  fl.stats.fearDealt=20.25;
  ydCreditCareer(p);
  ydSaveProfile(p,false);ydProfiles.clear();p=ydReadProfile();
  check(get('patience_1').ready&&get('release_1').progress===1,'simulation clock tolerance');
  check(p.career.c_terror_1===20.25&&get('terror_1').progress===20,'fractional fear survives reload');
  p=reset({});
  fl={...original,time:60,hunger:{fedWave:true},careerScene:{debtor:1,bowled:1,struck:1},
    rooms:Array.from({length:8},(_,i)=>({kind:'room',visited:true,rk:i?null:'guard',rt:['fog','ice','vault','crypt','draft','oblivion','heat','dark'][i]})),
    heroes:Array.from({length:5},(_,i)=>({...survivor,fearBy:{...survivor.fearBy,brokenbanner:9,falseidol:9},boss:i===0?'champion':null})),
    stats:{...newStats(),...many(fields.split(/\s+/)),fearSrc:{echo:600},reactions:{shock:1,spark:1,webfire:1,cornered:1,frenzy:1},status:many(Object.keys(STATUS))},
    byType:Object.fromEntries([...Object.keys(MONSTERS),...Object.keys(TRAPS),'gargoyle'].map(k=>[k,{hits:10,fear:100,kills:2,dmg:100}]))};
  for(let i=0;i<300;i++){
    fl.stats.crystalTaken=fl.stats.crystalSaved=i%2;
    // 0.37.0: bosses, omens, waves 20 and 25, laws of the deep and the first new rank
    const kinds=Object.keys(YD_BOSSES),kind=kinds[i%kinds.length],omens=Object.keys(OMENS),laws=Object.keys(YD_LAWS);
    if(!i){Object.assign(run,{total:12000});Object.assign(p.career,{m_daily:30,m_streak:7,m_daywave:10})}   // daily.js writes the challenge counters
    run.wave=[5,20,25][i%3];run.omens={[run.wave]:omens[i%omens.length]};run.lawTaken={[run.wave]:laws[i%laws.length]};
    fl.careerScene['boss_'+kind]=1;Object.assign(fl.heroes[0],{boss:YD_BOSSES[kind].of,bossKind:kind,dead:i<60});
    fl.items=new Map([1,2,3].map(k=>[k,{type:'goblin',hp:5}]));
    ydCreditCareer(p);
  }
  fl=original;run.wave=5;run.omens={};run.lawTaken={};
  for(let goal=5;goal<=50;goal+=5){
    const milestone=()=>ydQuests(p,false).find(q=>q.id==='account_'+goal);
    p.xp=300*goal*(goal-1)/2-1;
    check(!milestone().ready&&milestone().progress===goal-1,'below level '+goal);
    p.xp++;
    const q=milestone();
    check(q.ready&&q.goal===goal&&q.ruby===(goal%10===0)&&
      q.reward===(goal%10?5+3*Math.floor(goal/10):0),'account payout '+goal);
    check(q.desc.includes(ydAvatarName(9+goal/5))&&q.desc.includes(ydFrameName(goal/5)),'cosmetic names '+goal);
  }
  const expanded=ydQuests(p,false).slice(75);
  check(expanded.slice(-10).every(q=>q.group==='account'&&q.ready),'account milestones');
  check(expanded.every(q=>q.ready&&!q.done&&q.progress===q.goal),'missing new goals '+expanded.filter(q=>!q.ready).map(q=>q.id));
  check(!p.coins&&!p.earnedRubies,'no automatic payout');
  ydSaveProfile(p,false);ydProfiles.clear();p=ydReadProfile();
  const sums={coins:0,rubies:0};
  for(const q of expanded){
    const paid=ydClaimQuest(q.period,q.id);
    check(paid.ok&&paid.coins===q.reward&&paid.rubies===Number(q.ruby),'manual tier claim '+q.id);
    sums.coins+=paid.coins;sums.rubies+=paid.rubies;
  }
  ydProfiles.clear();p=ydReadProfile();
  check(sums.coins===1219&&sums.rubies===23&&p.coins===1219&&p.earnedRubies===23,'expanded totals after reload '+JSON.stringify(sums));
  check(!ydClaimQuest('quests','account_50').ok&&!ydClaimQuest('quests','account_45').ok,'account replay after reload');
  check(ydStore().quests.slice(75).every(q=>q.done&&!q.ready)&&!ydClaimQuest('quests','c_patience_4').ok,'no repeat after reload');
  return {checks:tests.length,total:all.length,groups:Object.fromEntries(Object.keys(groups).map(k=>[k,all.filter(q=>q.group===k).length])),cap,sums,
    names:all.map(q=>q.name),desc:all.map(q=>q.desc)};

};
"""
def test():
    game=(ROOT/'index.html').read_text(encoding='utf8')
    assert game.count(HOOK)==1
    with tempfile.TemporaryDirectory() as work,sync_playwright() as pw:
        file=Path(work)/'index.html'
        file.write_text(game.replace(HOOK,CHECK+HOOK),encoding='utf8')
        b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
        prev=None
        for lang in ['pl-PL','en-US']:
            errs=[]
            page=b.new_page(locale=lang,viewport={'width':390,'height':844})
            page.on('pageerror',lambda e: errs.append(e.stack))
            page.goto(file.as_uri())
            assert not errs,errs
            got=page.evaluate('checkCareer()')
            assert not errs,errs
            page.close()
            texts=[*got.pop('names'),*got.pop('desc')]
            if prev:
                assert all(a!=b for a,b in zip(prev,texts))
            prev=texts
            print(lang,got)
        b.close()

if __name__=='__main__':test()
