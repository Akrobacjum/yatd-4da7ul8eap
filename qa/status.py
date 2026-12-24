"""Combat ordering, terrain, chain lightning and the bilingual status codex."""
import os
from pathlib import Path
import tempfile
from playwright.sync_api import sync_playwright
from local_play import local_welcome

ROOT = Path(__file__).resolve().parents[1]
HOOK = '  // An example dungeon sits behind'
FIXTURE = """
  window.checkElements = () => {
    window.checkingElements = true;
    const dismiss=()=>{ for(let i=0;i<16&&modalKind;i++) closeModal(); };
    dismiss(); userStarted=true; newRun(false); dismiss(); startWave(); dismiss();
    for(let i=0;i<90;i++) step(.05);
    const checks=[];
    const ok=(test,id)=>{ if(!test) throw Error(id); checks.push(id); };
    const close=(a,b)=>Math.abs(a-b)<.00001;
    ok(fl.phase==='raid'&&fl.heroes.length>=2,'live raid');
    fl.items.clear(); fl.objects.clear(); fl.ending=null; fl.gateOpen=true;
    const [a,b]=fl.heroes;
    const room=fl.rooms.find(r=>r.kind==='room'&&r.tiles.length>=9);
    const r=room.id;
    const [x,y]=room.tiles.find(([x,y])=>roomOf(x+1,y)===r&&roomOf(x,y+1)===r);
    const reset=()=>{
      fl.time+=15;
      room.rt=null;
      fl.items.clear();
      fl.heroes.slice(2).forEach(h=>h.fled=true);
      for(const [h,i] of [[a,0],[b,1]]) {
        Object.assign(h,{x:x+i,y,tx:x+i,ty:y,room:r,nx:null,ny:null,prog:0,foe:null,state:'walk',
          dead:false,fled:false,sliding:false,lost:false,crystal:false,fleeing:false,fear:0,
          gone:false,panicUntil:0,trait:null,hp:500,max:500,shield:0,wardUntil:-1,
          bleedUntil:-1,oilUntil:-1,wetUntil:-1,slowUntil:-1,burnUntil:-1,
          blindUntil:-1,stunUntil:0,rootUntil:0,rootImm:-1,swampRoom:-1,poison:0,plague:0,
          boss:null,stamina:60,winded:false,tonics:0,rations:0,nextSupply:0});
      }
      mods.conduct=false;mods.wildfire=false;
      fl.stats.reactions={};
    };
    reset();
    setStatus(a,'oiled',8,'oilslick');a.oilA=true;a.oilSlipK=.5;
    setStatus(a,'wet',8,'flood');setStatus(a,'wet',3.5);
    ok(close(a.wetUntil,fl.time+8)&&!statusOn(a,'oiled')&&!a.oilA&&!a.oilSlipK,'water washes oil and keeps longer timer');
    ok(!setStatus(a,'oiled',8,'tar')&&!setStatus(a,'burn',3,'fire')&&!ignite(a,'arrows'),'water blocks direct ignite and tar');
    mods.wildfire=1;ignite(b,'arrows');
    ok(!statusOn(a,'burn')&&statusOn(b,'burn'),'wildfire cannot cross wet hero');
    setStatus(a,'poison',2);
    ok(reactHit(a,10,'fire','trap')===5&&a.poison===2&&!fl.stats.reactions.steam,'wet then fire halves damage, keeps poison');
    clearStatus(a,'wet');
    reactHit(a,10,'fire','trap');
    ok(!a.poison&&fl.stats.reactions.detonate===1,'dry poison detonates');
    reset();
    setStatus(a,'oiled',8,'oilslick');
    ok(reactHit(a,10,'fire','trap')===19&&fl.stats.reactions.blaze===1,'blaze');
    ydLandThrow({}, {kind:'tonic',from:b,to:a});
    gameLaterRun();
    ok(!statusOn(a,'burn')&&close(a.wetUntil,fl.time+3.5)&&fl.stats.reactions.steam===1,'thrown tonic creates steam and cancels queued burn');
    ok(close(b.blindUntil,fl.time+3)&&b.fear>0,'nearby ally sees steam');
    reset();
    b.room=fl.rooms.find(o=>o.id!==r).id;
    ignite(a,'fire');setStatus(a,'wet',4);
    ok(!statusOn(b,'wet')&&b.blindUntil<fl.time,'no steam through walls');
    reset();
    room.rt='swamp';terrainStatus(a,r);
    ok(close(a.wetUntil,fl.time+4),'swamp soaks');
    const tracker={type:'tracker',x:x+1,y,lvl:1};
    ok(ydHuntTarget(tracker,{},[a,b])?.h===a,'tracker picks wet scent over a closer dry hero');
    setStatus(b,'bleed',4);
    ok(ydHuntTarget(tracker,{},[a,b])?.h===b,'bleeding outranks wet');
    clearStatus(b,'bleed');
    clearStatus(a,'wet');
    ok(ydHuntTarget(tracker,{},[a,b])?.h===b,'cleansing removes the scent');
    clearStatus(a,'wet');terrainStatus(a,r);terrainStatus(a,-1);terrainStatus(a,r);
    ok(!statusOn(a,'wet'),'no instant swamp reapplication');
    fl.time+=6.1;terrainStatus(a,r);
    ok(!statusOn(a,'wet'),'no passive swamp loop');
    terrainStatus(a,-1);terrainStatus(a,r);
    ok(statusOn(a,'wet'),'soaks on return');
    room.rt='ice';terrainStatus(a,r);
    ok(rooted(a)&&close(a.rootUntil,fl.time+1.25)&&a.stamina===54&&!statusOn(a,'wet')&&fl.stats.reactions.frost===1,'wet plus ice consumes water and roots');
    const saved=ydUnpackGraph(ydPackGraph(a));
    ok(saved.frostUntil===a.rootUntil&&saved.swampReady===a.swampReady,'terrain checkpoint');
    draw();
    clearStatus(a,'root');setStatus(a,'wet',3);terrainStatus(a,r);
    b.boss='final';setStatus(b,'wet',3);terrainStatus(b,r);
    ok(!rooted(a)&&!rooted(b)&&fl.stats.reactions.frost===1,'freeze respects root immunity and boss');
    const oldType=a.type;
    reset();
    a.type='alchemist';a.mana=a.manaMax=60;a.antT=0;a.flaskT=9;
    setStatus(b,'wet',4);newClassTick(a,.05);
    ok(a.mana===60&&statusOn(b,'wet'),'conserve antidote on harmless damp');
    setStatus(b,'slow',1);b.icyUntil=b.wetUntil;newClassTick(a,.26);
    ok(a.mana===42&&!statusOn(b,'wet')&&!statusOn(b,'slow')&&b.icyUntil<fl.time,'antidote removes cold water');
    a.type=oldType;
    reset();
    setStatus(a,'wet',8);setStatus(b,'wet',4);
    a.icyUntil=a.wetUntil;b.icyUntil=b.wetUntil;
    ok(reactHit(a,10,'shock','trap')===19&&b.hp<500&&fl.stats.reactions.shock===1,'shock jumps once');
    ok([a,b].every(h=>close(h.stunUntil,fl.time+.5)&&h.icyUntil<fl.time&&!statusOn(h,'wet')),'shock consumes wet and cold');
    reset();
    setStatus(a,'wet',8);setStatus(b,'slow',2);mods.conduct=true;
    reactHit(a,10,'shock','trap');
    ok(b.hp<500&&statusOn(b,'slow'),'conduction reaches dry slowed ally without consuming slow');
    reset();
    b.room=fl.rooms.find(o=>o.id!==r).id;
    setStatus(a,'wet',4);setStatus(b,'wet',4);reactHit(a,10,'shock','trap');
    ok(b.hp===500&&statusOn(b,'wet'),'no shock through walls');
    reset();
    const flood={type:'flood',x,y,lvl:3,branch:'B',cd:0,detected:true};
    fl.items.set(key(x,y),flood);ignite(a,'fire');fire(flood,1);
    ok([a,b].every(h=>statusOn(h,'wet')&&h.icyUntil===h.wetUntil)&&fl.stats.reactions.steam===1,'flood makes exactly one steam reaction');
    const bolt={type:'bolt',x:x-1,y,lvl:3,branch:'A',cd:0,detected:true};
    const rand=Math.random,orig=damageRaw,visits=[];
    try {
      damageRaw=function(h,...args){visits.push(h);return orig(h,...args)};
      Math.random=()=>.01;
      fire(bolt,1,{lock:[a,b]});
    } finally { Math.random=rand; damageRaw=orig; }
    ok([a,b].every(h=>visits.filter(o=>o===h).length===1)&&fl.stats.reactions.shock===1,'Storm cannot hit wet heroes twice');
    reset();
    room.rt='ice';fl.combo=1;fl.lastTrapC=fl.cclock;
    for(const h of [a,b]){setStatus(h,'wet',8);terrainStatus(h,r)}
    ok(fl.combo===2&&fl.stats.reactions.frost===2,'mass frost counts each victim but only one combo step');
    reset();
    setStatus(a,'dazed',3);a.acidWebUntil=fl.time+3;
    ok(statusOn(a,'slow')&&a.stamina===50,'daze slows and spends stamina');
    clearStatus(a,'slow');
    ok(!statusOn(a,'dazed')&&a.acidWebUntil<fl.time,'no stale daze or acid after cleansing');
    setStatus(a,'slow',9);
    const web={type:'web',x,y,lvl:3,branch:'A',cd:0,detected:true};
    fl.items.set(key(x,y),web);fire(web,1,{lock:[a]});
    ok(close(a.slowUntil,fl.time+9)&&a.acidWebUntil<a.slowUntil,'short acid web keeps long slow but not its acid damage');
    reset();
    setStatus(a,'infected',1);mods.plagueAir=1;plagueAirTick(3);mods.plagueAir=false;
    ok(b.plague===1,'airborne infection spreads to an adjacent ally');
    statusTick(a,.1);
    ok(a.hp<500,'infection damages the target');
    reset();
    addFear(b,1,'steam','steam');const fear=b.fear;b.fear=0;
    setStatus(b,'marked',5);addFear(b,1,'steam','steam');
    ok(close(b.fear,fear*1.3)&&driftTarget({type:'ghost',x,y,lvl:1},r)===b,'marked amplifies steam fear and attracts flying monsters');
    reset();
    a.type='paladin';
    ok(!setStatus(a,'seduced',2,{type:'siren'}),'paladin resists seduction');
    a.type=oldType;
    setStatus(a,'seduced',2,{type:'siren'});fl.time+=2.1;statusTick(a,.1);
    ok(a.fear>0&&a.cutUntil>fl.time&&!setStatus(a,'seduced',2,{type:'siren'}),'seduction causes fear and temporary immunity');
    reset();
    setStatus(a,'wet',3.5);setStatus(a,'poison',2);
    const info=el('div');renderHero(info,{id:a.id});
    ok(info.textContent.includes(STATUS.wet.name+' · '+dec('3.5')+' s')&&info.textContent.includes(STATUS.poison.name+' ×2'),'hero timer and stacks');
    const fresh=()=>{
      reset();room.rk=null;
      // Compare the same two warriors, without random phobias or earlier traumas.
      for(const h of [a,b])Object.assign(h,{type:'warrior',phobia:null,trauma:{},dream:false,cueUntil:0,markUntil:-1,
        seduceUntil:-1,seduceImm:0,seducer:null,noItemUntil:0,mana:48,manaMax:48,
        goHome:false,show:null,ydWayUntil:-1,winded:false,stamina:60,staminaMax:60});
      return fl.ydEncounters={wave:run.wave,nextCheck:fl.time,nextMark:Infinity,nextAct:0,rooms:[]};
    };
    const put=(type,x,y)=>{
      const it={x,y,type,max:100,hp:100,power:1,cd:3,anim:0,lvl:1,shot:0,flash:0};
      fl.items.set(key(x,y),it);return it;
    };
    fresh();setStatus(a,'bleed',4);setStatus(a,'poison',1);
    ok(a.poison===3&&close(a.bleedUntil,fl.time+3)&&fl.stats.reactions.seep===1,'bleeding primes poison');
    setStatus(a,'poison',1);
    ok(a.poison===4&&fl.stats.reactions.seep===1,'seep cooldown');
    fresh();setStatus(a,'poison',1);setStatus(a,'bleed',4);
    ok(a.poison===3,'poison primes bleeding');
    fresh();setStatus(a,'poison',POISON_CAP());setStatus(a,'bleed',4);
    ok(!fl.stats.reactions.seep&&close(a.bleedUntil,fl.time+4),'no charge at poison cap');
    fresh();setStatus(a,'marked',8);setStatus(a,'seduced',4,{type:'siren'});
    ok(!statusOn(a,'marked')&&b.fear>0&&fl.stats.reactions.discord===1,'siren consumes mark to scare allies');
    fresh();room.rt='hush';setStatus(a,'seduced',4,{type:'siren'});setStatus(a,'marked',8);
    ok(statusOn(a,'marked')&&!fl.stats.reactions.discord,'silence protects the party');
    fresh();setStatus(a,'dazed',3);setStatus(a,'infected',1);
    const ogre=put('ogre',x,y+1);ogre.cd=0;
    damage(a,2,ogre);
    ok(!fl.stats.reactions.shatter&&!b.plague,'passive ticks cannot trigger blunt reactions');
    fire(ogre,1,{lock:[a,b]});
    ok(fl.stats.reactions.shatter===1&&fl.stats.reactions.outbreak===1&&b.plague===2,'ogre triggers shatter and outbreak');
    clearStatus(b,'infected');
    ok(ydBluntHit(a,10)===10&&!b.plague,'no double shatter or new infection from same hero');
    fresh();room.rt='ice';setStatus(a,'wet',4);terrainStatus(a,r);
    ok(ydBluntHit(a,10)===15&&ydBluntHit(a,10)===10,'frost shatters once');
    fresh();setStatus(b,'infected',1);a.room=-1;
    ok(ydBluntHit(b,10)===10&&!a.plague,'outbreak cannot cross walls');
    // Reactions between families.
    fresh();setStatus(a,'oiled',8,'oilslick');setStatus(b,'oiled',8,'oilslick');
    ok(reactHit(a,10,'shock','trap')===15&&fl.stats.reactions.spark===1&&!fl.stats.reactions.shock,'spark');
    ok(!statusOn(a,'oiled')&&!statusOn(b,'oiled')&&statusOn(a,'burn')&&statusOn(b,'burn'),'spark burns every oiled hero');
    fresh();const net=put('web',x,y);net.cd=0;fire(net,1,{lock:[a,b]});
    ok(statusOn(a,'slow')&&a.webUntil>fl.time&&fl.zones.length>0,'web holds');
    const held0=a.slowUntil;
    ok(reactHit(a,10,'fire','trap')===15&&fl.stats.reactions.webfire===1,'webfire');
    ok(statusOn(a,'burn')&&statusOn(b,'burn')&&a.slowUntil===held0&&!(a.webUntil>fl.time)&&!fl.zones.some(z=>z.src===net&&z.until>fl.time),'the web burns, the slow stays');
    ok(reactHit(a,10,'fire','trap')===10&&fl.stats.reactions.webfire===1,'one fire per web');
    fresh();const net2=put('web',x,y);net2.cd=0;fire(net2,1,{lock:[a]});setStatus(a,'poison',3);reactHit(a,10,'fire','trap');
    ok(fl.stats.reactions.detonate===1&&!fl.stats.reactions.webfire,'poison goes before the web');
    fresh();a.courage=b.courage=900;const pic=put('portrait',x,y+1);pic.cd=0;fire(pic,1,{lock:[a,b]});
    ok(!fl.stats.reactions.cornered&&a.fear>0,'a scare alone corners nobody');
    setStatus(a,'root',4,'snare');const f0=a.fear,g0=b.fear;pic.cd=0;fire(pic,1,{lock:[a,b]});
    ok(fl.stats.reactions.cornered===1&&statusOn(a,'marked')&&!statusOn(b,'marked')&&a.fear-f0>b.fear-g0+11,'cornered');
    pic.cd=0;fire(pic,1,{lock:[a,b]});ok(fl.stats.reactions.cornered===1,'cornered cooldown');
    fresh();const rat=put('rats',x,y+1);rat.cd=0;
    ok(ydFrenzy(rat,a)===1&&!fl.stats.reactions.frenzy,'no wound, no frenzy');
    setStatus(a,'bleed',5);ok(ydFrenzy(rat,a)===1.6&&fl.stats.reactions.frenzy===1&&ydFrenzy(rat,b)===1.6,'frenzy');
    fl.time+=5.1;ok(ydFrenzy(rat,b)===1&&fl.stats.reactions.frenzy===1,'frenzy ends');
    ok(ydFrenzy(put('ogre',x+1,y+1),a)===1,'only beasts and hounds');
    // Level III traits: a den joins the swarm once a wave, an ogre hurls one hero a blow.
    fresh();const den=Object.assign(put('rats',x,y+1),{lvl:3,branch:'B'});
    newMonsterTick(den,r,.05);newMonsterTick(den,r,.05);
    const nest=[...fl.items.values()].filter(i=>i.nest);
    ok(nest.length>0&&nest.length<=3&&nest.every(i=>i.temp&&i.hp===50),'den once a wave '+nest.length);
    den.cd=0;fire(den,1,{lock:[a,b]});ok(statusOn(a,'slow')&&!statusOn(a,'infected'),'den slows');
    fresh();const brute=Object.assign(put('ogre',x,y+1),{lvl:3,branch:'B',cd:0}),thrown0=fl.stats.ogreThrows||0;
    fire(brute,1,{lock:[a,b]});ok((fl.stats.ogreThrows||0)-thrown0<=1&&[a,b].filter(h=>h.hurledUntil>fl.time).length<=1,'one hero hurled a blow');
    // What works with what: the same table feeds the descriptions and the marks.
    for(const [id,sides] of Object.entries(YD_REACT_RECIPES))ok(REACTIONS[id]&&sides.every(s=>ydReactWho[s].size),'recipe '+id);
    ok(Object.keys(REACTIONS).every(id=>id==='rise'||YD_REACT_RECIPES[id]),'every reaction has a recipe');
    ok(ydReactLinks('fire').map(l=>l[0]).join()==='blaze,detonate,webfire,steam','fire links '+ydReactLinks('fire').map(l=>l[0]));
    const oil1={type:'oilslick',x,y,lvl:1},sp1={type:'spikes',x,y,lvl:1},rt1={type:'rats',x,y,lvl:1};
    ok(ydReactPair(oil1,{type:'fire',x,y,lvl:1})==='blaze'&&!ydReactPair(oil1,rt1),'pairs');
    ok(!ydReactPair(sp1,rt1)&&ydReactPair({...sp1,lvl:3,branch:'A'},rt1)==='frenzy'&&!ydReactPair({...sp1,lvl:3,branch:'B'},rt1),'a trait has to be there');
    let s=fresh();a.type='paladin';setStatus(b,'marked',6);
    const expiry=b.markUntil;
    tickEncounters();fl.time+=.36;drawEncounters(38);
    ok(s.vow&&a.mana===40&&statusOn(b,'marked'),'oath costs mana before transfer');
    const copy=ydUnpackGraph(ydPackGraph({s,heroes:[a,b]}));
    ok(copy.s.vow.to===copy.heroes[1],'oath survives a checkpoint');
    fl.time+=.4;tickEncounters();
    ok(!s.vow&&close(a.markUntil,expiry)&&!statusOn(b,'marked')&&fl.stats.sealTransfers===1,'oath keeps original expiry');
    s=fresh();a.type='bard';setStatus(b,'seduced',4,{type:'siren'});
    tickEncounters();fl.time+=.36;drawEncounters(38);
    ok(s.vow&&a.mana===36,'bard starts countersong');
    room.rt='hush';tickEncounters();
    ok(!s.vow&&statusOn(b,'seduced'),'silence interrupts countersong');
    s=fresh();a.type='bard';a.songs=2;a.courage=160;b.courage=70;
    const siren=put('siren',x,y+1);siren.cd=0;
    fire(siren,1,{lock:[a,b]});
    ok(statusOn(b,'seduced'),'a bard in the room must actually break the call');
    tickEncounters();fl.time+=.8;tickEncounters();
    ok(!statusOn(b,'seduced')&&!b.seducer&&b.seduceImm>fl.time&&fl.stats.counterSongs===1,'countersong cancels lure without fear');
    s=fresh();room.rk='lab';
    const g=put('goblin',x,y+1),sp=put('spikes',x,y);
    goblinAssist(sp);fl.time+=.35;drawEncounters(38);
    ok(s.coatings?.length===1&&!sp.ydCoat,'goblin winds up');
    g.down=true;fl.time+=.45;tickEncounters();
    ok(!sp.ydCoat,'fallen goblin cannot finish job');
    g.down=false;fl.time+=7;sp.cd=3;goblinAssist(sp);fl.time+=.8;tickEncounters();
    ok(sp.ydCoat?.kind==='poison'&&fl.stats.trapCoatings===1,'lab supplies venom');
    damage(a,8,sp);damage(a,8,sp);
    ok(a.poison===1&&!sp.ydCoat&&fl.stats.coatedHits===1,'one charge on a real hit');
    fl.time+=7;room.rk='forge';sp.cd=3;goblinAssist(sp);fl.time+=.8;tickEncounters();
    ok(sp.ydCoat?.kind==='burn','forge supplies embers');
    setStatus(a,'wet',4);damage(a,8,sp);
    ok(!statusOn(a,'burn')&&!sp.ydCoat,'wet consumes embers without ignition');
    fl.time+=7;room.rk=null;sp.cd=3;
    const mist=put('miasma',x+1,y);
    goblinAssist(sp);fl.time+=.8;tickEncounters();
    ok(sp.ydCoat?.kind==='poison','miasma provides venom outside a lab');
    sp.ydCoat.wave=run.wave-1;damage(b,8,sp);
    ok(!b.poison&&!sp.ydCoat,'coatings expire before a later wave');
    fresh();a.type='ranger';a.shotT=0;a.trackT=1;
    const dog=put('tracker',x+1,y),decoy=put('goblin',x,y);
    setStatus(b,'marked',5);
    ok(ydHuntTarget(dog,{},[a,b]).h===b,'marked trail attracts tracker');
    dog.ydMotion='flee';dog.hunt={id:b.id};
    ok(!ydCovering(a,dog),'no covering fire against a retreating tracker');
    dog.ydMotion='chase';newClassTick(a,.05);
    ok(dog.hp<100&&decoy.hp===100&&a.stamina===52&&fl.stats.coverShots===1,'ranger prioritises an active pursuit for the cost of one arrow');
    ok(!ydCovering(a,dog),'one intervention per ranger per wave');
    return checks;
  };
"""

def test():
    game = (ROOT / 'index.html').read_text(encoding='utf8')
    assert game.count(HOOK) == 1
    game = game.replace('function frame(now) {', 'function frame(now) { if(window.checkingElements)return;')
    with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
        pagefile = Path(work) / 'index.html'
        pagefile.write_text(game.replace(HOOK, FIXTURE+HOOK), encoding='utf8')
        b = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--no-sandbox'])
        for lang,w,h,term in [('pl',390,844,'Szron'),('en',844,390,'Frost')]:
            errors=[]
            p=b.new_page(viewport={'width':w,'height':h},has_touch=True,is_mobile=True)
            p.set_default_timeout(5000)
            p.on('pageerror',lambda e: errors.append(e.stack))
            p.add_init_script(f"localStorage.setItem('yatd-lang','{lang}')")
            p.goto(pagefile.as_uri())
            p.evaluate('document.fonts.ready')
            p.click('#yd-start')
            local_welcome(p)
            for key in ['yd-skip-intro','yd-book','section-5']:
                p.locator('#'+key).click()
            assert p.locator('.yd-entry').count()==26
            assert p.locator('.yd-index').evaluate('e=>e.scrollWidth<=e.clientWidth')
            p.locator('.yd-query').fill(term)
            assert any(term in row for row in p.locator('.yd-entry:visible').all_inner_texts())
            checks=p.evaluate('checkElements()')
            assert not errors, errors
            print(lang,len(checks),'combat and interface checks passed')
            p.close()
        b.close()

if __name__=='__main__': test()
