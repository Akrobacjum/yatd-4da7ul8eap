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
  let p=reset({coins:83,claimed:['first','champion'],runs:4,waves:9,bestWave:5,kills:6});
  const all=ydStore().quests,ids=all.map(q=>q.id),groups=ydCareerGroups();
  check(all.length===75&&new Set(ids).size===all.length,'unique career ids');
  check(all.every(q=>groups[q.group]&&q.goal>0&&q.reward>0&&q.name&&q.desc),'localized definitions');
  check(Object.keys(groups).every(k=>all.some(q=>q.group===k)),'empty category');
  check(p.coins===83&&all[0].done&&all[2].done&&all[1].progress===6&&!get('goblin').progress,'legacy progress');
  check(ydReadProfile(true).coins===0&&!ydQuests(ydReadProfile(true),true).some(q=>['win','c_overtime','c_hard','c_last'].includes(q.id)),'demo isolated');
  check(Object.keys(ydReadCareer({c_goblin:-1,c_tinker:'1',c_guard:-1,c_shift:NaN,bogus:100},false)).length===0,'reject malformed counters');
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
  const evidence=JSON.stringify(ydCareerCounts());
  check(ydSaveRaid()&&resumeRun()&&JSON.stringify(ydCareerCounts())===evidence,'checkpoint restored evidence');
  dismiss();ydClearRaid();
  fl.stats.ogreGuard=1.8;
  fl.stats.reactions={rise:1,shock:1};fl.stats.maxCombo=4;
  ydHeldWave();
  const paid=ydStore().coins;
  check(get('promotion').ready&&!get('promotion').done&&get('goblin').progress===2&&get('chain').progress===4,'receipt and progress');
  ydProfiles.clear();ydHeldWave();
  check(!run.ydWaveCoins&&ydStore().coins===paid&&get('goblin').progress===2,'replay after reload');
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
  fl.byType=Object.fromEntries(['goblin','archer','rats','spider','demon','spikes','arrows','powder','pendulum'].map(k=>[k,{kills:100}]));
  const keys='scared houndHunt ogreGuard ogreThrows shamanHeal skelUp lichRaise impStole ambushes falls cages cageDeaths mimicAte lullNaps bellTolls checkCrit maxCombo goblinAssists coatedHits alarmPlates bellRelays wetTracks returnGates crystalSaved sharedMeals misreadTrails coinJams hushLost counterSongs sealTransfers lanternOut slips';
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
  const done=ydStore().quests.slice(5);
  check(done.every(q=>q.ready&&!q.done&&q.progress===q.goal),'uncounted inputs: '+done.filter(q=>!q.ready).map(q=>q.id));
  const balance=p.coins;
  for(const q of done){
    const paid=ydClaimQuest(q.period,q.id);
    check(paid.ok&&paid.coins===q.reward&&!ydClaimQuest(q.period,q.id).ok,'manual claim '+q.id);
  }
  const cap=done.reduce((n,q)=>n+q.reward,0);
  check(cap===426&&p.coins===balance+cap&&p.claimed.filter(k=>k.startsWith('c_')).length===70,'bounded reward pool');
  return {checks:tests.length,groups:Object.fromEntries(Object.keys(groups).map(k=>[k,all.filter(q=>q.group===k).length])),cap,
    names:done.map(q=>q.name),desc:done.map(q=>q.desc)};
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
