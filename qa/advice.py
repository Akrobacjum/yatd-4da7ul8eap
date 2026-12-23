"""Every advice condition and every wording (0.37.0). A real raid is settled once, then each case changes only what its tip looks at."""
from pathlib import Path
import os, tempfile
from playwright.sync_api import sync_playwright
from local_play import local_welcome

ROOT=Path(__file__).resolve().parents[1]
MARKER='  // An example dungeon sits behind'
FIXTURE=r"""window.adviceQA=(()=>{
  function settle(){
    for(const [x,y] of shortestPath().slice(1)){
      const t=fl.items.size%3?'spikes':'goblin';
      if(fl.essence>=costOf(t)&&canPlace(t,x,y))tryPlace(t,x,y);
    }
    startWave();
    for(let i=0;i<9000&&fl.ending===null;i++){realNow+=.05;step(.05);const c=carrierOf();if(c)dropCrystal(c)}
    finishWave();
    if(PERF.errs.length)throw Error(JSON.stringify(PERF.errs));
    return run.waves.at(-1).tips.length;
  }
  const add=(type,x,y,more={})=>{const it={type,x,y,lvl:1,cd:0,lf:0,lh:0,lp:0,...more};fl.items.set(key(x,y),it);return it};
  const clear=f=>{for(const [k,it] of [...fl.items])if(!f||f(it))fl.items.delete(k)};
  // Everything a case may touch comes back afterwards.
  function trial(change){
    const w=run.waves.at(-1),keep={stats:fl.stats,items:new Map([...fl.items].map(([k,v])=>[k,{...v}])),raid:fl.raid,fl:{},run:{},heroes:fl.heroes.map(h=>({...h})),list:fl.heroes,rooms:fl.rooms.map(r=>({...r}))};
    for(const k of ['time','essence','greed','base','hunger','crystalLost','breach','secretFound','fedAt','essW0','phase'])keep.fl[k]=fl[k];
    for(const k of ['wave','deck','ydOffers','famLv','guild','rumor','unlocked'])keep.run[k]=run[k];
    const born=run.layout.breach;
    fl.stats={...fl.stats};fl.raid=structuredClone(fl.raid);
    const c={...w,raid:structuredClone(w.raid),items:structuredClone(w.items)};
    const rooms=c.raid.rooms;
    // By default the party walked through everything and somebody did the work.
    try{
      change({w:c,s:fl.stats,raid:c.raid,rooms,log:fl.raid,h:fl.heroes,add,clear,heart:rooms.findIndex(r=>!r[0]&&c.raid.heart[0]>=r[1][0]&&c.raid.heart[0]<=r[1][2]&&c.raid.heart[1]>=r[1][1]&&c.raid.heart[1]<=r[1][3])});
      return ydWaveTips(c).map(t=>t[0]);
    }finally{
      fl.stats=keep.stats;fl.raid=keep.raid;Object.assign(fl,keep.fl);Object.assign(run,keep.run);
      fl.items.clear();keep.items.forEach((v,k)=>fl.items.set(k,v));
      fl.heroes=keep.list;fl.heroes.forEach((h,i)=>{for(const k in h)delete h[k];Object.assign(h,keep.heroes[i])});
      fl.rooms.forEach((r,i)=>{delete r.rt;delete r.rk;Object.assign(r,keep.rooms[i])});
      if(born)run.layout.breach=born;else delete run.layout.breach;
    }
  }
  const lose=x=>{fl.crystalLost=x.w.crystalLost=true;const h=x.h[0];h.carriedOut=true;h.dead=false;h.fled=true;x.s.crystalTaken=1;return h};
  const starve=(x,short)=>{fl.hunger={need:50,fedAmt:50-short,shortfall:short,starved:true}};
  const item=(x,room,type='spikes',more={})=>{const r=x.rooms[room][1];x.raid.items.push([type,r[0],r[1],1,more.lf||0,more.pts||0,room])};
  const omen=(x,id)=>{x.w.omen=id;lose(x)};
  const far=x=>x.rooms.map((r,i)=>i).filter(i=>!x.rooms[i][0]).at(-1);
  const walk=x=>x.rooms.forEach(r=>{r[7]=20});
  const all=x=>{const inside=fl.rooms.find(r=>r.kind==='room');return inside.tiles.filter(([a,b])=>!fl.items.has(key(a,b)))};
  const put=(x,...types)=>{const free=all(x);types.forEach((t,i)=>x.add(t,...free[i]))};
  const CASES={
    A1:x=>{const e=x.raid.ent,r=x.rooms[0][1];x.raid.ev=[['d',0,r[0],r[1],5,0],['d',1,r[0],r[1],6,0]]},
    A2:x=>{run.wave=3;x.rooms.forEach((r,i)=>r[7]=i?0:9);while(x.rooms.filter(r=>!r[0]).length<4)x.rooms.push([0,[60,60,64,64],240,0,0,0,0,0,0,0])},
    A3:x=>{walk(x);const low=x.rooms.filter(r=>!r[0]).sort((a,b)=>a[2]-b[2])[0];x.rooms.forEach(r=>{r[3]=r===low?200:0;r[4]=0})}, A4:x=>{x.raid.items=[];for(let i=0;i<4;i++)item(x,x.heart)},
    A5:x=>{walk(x);x.raid.items=[];x.rooms.push([0,[60,60,64,64],140,0,0,0,0,9,0,0])}, A6:x=>{x.rooms.forEach((r,i)=>r[7]=i===x.heart?9:0);x.raid.items=[];for(let i=0;i<4;i++)item(x,0)},
    A7:x=>{run.wave=2}, A8:x=>{x.s.breach=2;x.rooms.forEach(r=>r[7]=0);x.raid.items=[];item(x,0);item(x,far(x))},
    A9:x=>{run.wave=5;run.layout.breach={born:3}}, A10:()=>{fl.secretFound=new Set(['x'])},
    A11:x=>{walk(x);x.rooms.forEach((r,i)=>{r[3]=i?1:300;r[4]=0});for(let i=0;i<4;i++)item(x,0)}, A12:x=>{x.rooms.forEach(r=>r[7]=r[0]?30:10);x.raid.items=[]},
    A13:x=>{walk(x);fl.essence=60;for(const R of fl.rooms)if(R.kind==='room')R.tiles.slice(0,12).forEach(([a,b])=>x.add('spikes',a,b))},
    B1:x=>x.h.slice(0,2).forEach(h=>{h.dead=true;h.tormentTime=4}), B2:x=>{run.wave=2;fl.time=40},
    B3:x=>{x.h[0].dead=true;x.log.heroes[x.h[0].id].blow=.9;x.raid.ev=[['d',0,1,1,5,'boulder']]}, B4:x=>{x.log.heroes[x.h[0].id].rests=5},
    B5:x=>{fl.time=120;x.h.forEach(h=>Object.assign(h,{dead:false,fled:true,fleeing:false,carriedOut:false}))},
    B6:x=>{Object.assign(x.h[0],{dead:false,fleeing:false,hp:x.h[0].max})}, B7:x=>{x.log.heroes[x.h[0].id].gap=30}, B8:x=>{run.wave=2;x.h.forEach(h=>h.tormentTime=9)},
    C1:x=>{put(x,'portrait');Object.assign(x.s,{dmgPts:40,killPts:0,fearPts:1,scarePts:0})}, C2:x=>{run.wave=2},
    C3:x=>{x.s.scared=0;x.h.slice(0,2).forEach(h=>{h.dead=h.fleeing=false;x.log.heroes[h.id].top=.8})},
    C4:x=>{put(x,'portrait');x.s.scared=0;x.log.heroes[x.h[0].id].calm=4}, C5:x=>{put(x,'portrait');x.s.scared=0;x.h[0].type='bard';x.h.forEach((h,i)=>{h.dead=h.fleeing=false;x.log.heroes[h.id].top=i?.1:.8})},
    C6:x=>x.h.forEach(h=>h.inv=[{type:'amulet'}]), C7:x=>{x.s.fearSrc={portrait:90,dmg:200}}, C8:x=>{x.s.kills=4;x.s.scared=0}, C9:x=>{x.s.loneTime=30},
    C10:x=>{x.h[0].phobia=Object.keys(PHOBIAS)[0];x.h[0].known=new Set(['phobia']);x.s.phobiaFear=0}, C11:x=>{x.s.scared=4}, C12:x=>{x.s.scared=2;x.w.rumorRooms=6},
    D1:x=>{lose(x);x.log.atHeart=3}, D2:x=>{lose(x);x.raid.items=[];item(x,x.heart)}, D3:x=>{lose(x);x.raid.items=[]}, D4:x=>{x.log.heroes[lose(x).id].carry=0},
    D5:x=>{const h=lose(x);fl.breach={x:30,y:30};x.log.heroes[h.id].way=[30,29]}, D6:x=>{x.s.crystalTaken=3}, D7:x=>{lose(x).hp=5},
    D8:x=>{lose(x);put(x,'spikes','spikes','spikes');x.log.steal={near:1,cooling:.7,left:2}}, D9:x=>{lose(x);x.h.forEach(h=>x.log.heroes[h.id].heartHp=.95)},
    D10:x=>{const c=lose(x);c.boss='champion';x.h.slice(1).forEach(h=>{h.dead=true;h.carriedOut=false})},
    D11:x=>{lose(x);clear();put(x,'goblin','goblin')}, D12:x=>{lose(x);run.ydOffers={secondheart:1};run.deck=[]},
    E1:x=>starve(x,3), E2:x=>starve(x,30), E3:x=>{starve(x,9);fl.essW0=2}, E5:()=>{fl.time=100;fl.fedAt=95;fl.hunger={need:20}}, E6:x=>{x.s.essSurplus=60}, E7:x=>{lose(x);fl.essence=80},
    E8:x=>{x.w.items.demon={pts:2};fl.hunger={need:50,needDemon:12}}, E9:x=>{x.s.essDrained=20},
    F1:x=>{run.wave=5;put(x,'loot');fl.greed=1.1}, F2:x=>{run.wave=3;clear(it=>LOOT_KIND[it.type]);x.s.loot=0}, F3:x=>put(x,'loot3'), F4:x=>{x.s.loot=3;x.s.lootRisked=0},
    F5:x=>{x.s.swaps=3;x.h.forEach(h=>h.dead=false)}, F6:x=>{x.s.detours=3;x.rooms.forEach(r=>r[7]=0);x.raid.items=[];item(x,0);item(x,0)}, F7:()=>{fl.greed=2.8;fl.base=1},
    F8:x=>{x.s.loot=4;x.h.forEach(h=>h.inv=[]);x.h[0].inv=[1,2,3].map(()=>({src:'loot',type:'potion'}))}, F9:x=>put(x,'loot','loot','loot2'),
    G1:x=>{x.s.disarmed=4}, G2:x=>{x.s.disarmed=2;clear(it=>MONSTERS[it.type]);put(x,'spikes')}, G3:x=>{x.s.jams=4}, G4:x=>{x.s.dodges=5}, G5:x=>{run.wave=9;x.s.guildBlocks=8},
    G6:x=>{run.wave=9;clear(it=>MONSTERS[it.type]);put(x,'spikes','spikes','spikes')}, G7:x=>{walk(x);clear();const it=all(x)[0];x.add('trapdoor',...it);x.raid.items=[['trapdoor',...it,1,0,0,0]]},
    G8:x=>{run.wave=3;clear();put(x,'spikes');x.w.items={spikes:{pts:50}}}, G9:x=>{run.wave=5;clear();put(x,...Array(9).fill('spikes'))}, G10:x=>{x.w.items={spikes:{pts:90},goblin:{pts:9},arrows:{pts:3}}},
    G11:x=>{put(x,'spikes','spikes','spikes','spikes');x.s.maxCombo=2}, G12:x=>put(x,'pendulum'), G13:x=>{walk(x);put(x,'arrows');[...fl.items.values()].at(-1).lf=3;x.rooms.push([0,[60,60,68,64],140,0,0,0,0,9,0,0])},
    G14:x=>{put(x,'powder');[...fl.items.values()].at(-1).lf=1}, G15:x=>{x.s.rumorTraps=4},
    H1:x=>{run.wave=5;clear();put(x,'spikes','spikes','spikes')}, H2:x=>{clear();put(x,'goblin','ogre');fl.items.forEach(m=>m.down=true)}, H3:x=>{clear();put(x,'goblin','ogre');fl.items.forEach(m=>m.down=true);x.h[0].type='ranger'},
    H4:x=>{clear();put(x,'shaman')}, H5:x=>{clear();const q=all(x);x.add('goblin',...q[0]);x.add('spikes',...q.at(-1))}, H6:x=>{clear();put(x,'goblin','archer','ogre')},
    H7:x=>{clear();for(const R of fl.rooms.filter(r=>r.kind==='room').slice(0,3))x.add('goblin',...R.tiles[0])}, H8:x=>{clear();put(x,'archer');fl.items.forEach(m=>m.down=true)}, H9:x=>{clear();put(x,'slaggolem','flood')},
    H10:x=>{put(x,'cage');x.s.rescues=4}, H11:x=>{clear();put(x,'zombie','skeleton','imp','imp');x.h[0].type='paladin'}, H12:x=>{run.wave=2;put(x,'rats');[...fl.items.values()].at(-1).down=true}, H13:x=>{clear();put(x,'ogre');fl.items.forEach(m=>m.down=true)},
    I1:x=>{run.wave=4;clear()}, I2:x=>put(x,'fire'), I3:x=>put(x,'oilslick'), I4:x=>put(x,'bolt'), I5:x=>put(x,'flood'), I6:x=>put(x,'flood','fire'), I7:x=>{x.s.cleanses=4;x.h[0].type='alchemist'}, I8:x=>{clear();put(x,'stormjar')},
    I9:x=>{run.wave=4;run.famLv={};clear();put(x,'spikes','arrows','gate')}, I10:x=>{clear();put(x,'spikes','fire','bolt','ghost','bones')}, I11:x=>{clear();put(x,'spikes','arrows','pendulum')}, I12:x=>{clear();put(x,'alarmplate')},
    J1:x=>{x.s.healed=999}, J2:x=>{x.s.shields=8}, J3:x=>{x.s.smashes=4;x.h[0].type='barbarian'}, J4:x=>{x.s.detected=7;x.h[0].type='ranger'}, J5:x=>{x.s.potions=6}, J6:x=>{x.s.bombs=3},
    J7:x=>{fl.time=90;x.s.splits=x.s.gotLost=x.s.loneTime=0}, J8:x=>{x.s.bardCalls=3}, J9:x=>{Object.assign(x.h[0],{times:3,dead:false,nemesis:null})}, J10:x=>{lose(x).nemesis={}}, J11:()=>{run.wave=5;run.guild={kind:'fear'}},
    J12:x=>{const c=lose(x);c.boss=null;c.fleeing=false;x.h.slice(1).forEach(h=>{h.dead=true;h.carriedOut=false})},
    K1:x=>omen(x,'siege'), K2:x=>omen(x,'elite'), K3:x=>omen(x,'inquisition'), K4:x=>{omen(x,'sappers');x.s.disarmed=5}, K5:x=>omen(x,'haste'), K6:x=>omen(x,'bloodmoon'), K7:x=>omen(x,'goldrush'), K8:x=>omen(x,'warfog'),
    K9:x=>omen(x,'pilgrimage'), K10:x=>omen(x,'fearnight'), K11:x=>{lose(x).boss='champion'}, K12:x=>{lose(x).boss='final';put(x,'portrait');Object.assign(x.s,{dmgPts:50,fearPts:1,scarePts:0,killPts:0})}, K13:x=>{const h=lose(x);h.boss='final';h.hp=h.max*.3},
    K14:x=>omen(x,'banquet'), K15:x=>omen(x,'loudheart'), K16:x=>omen(x,'storm'), K17:x=>omen(x,'darkness'), K18:x=>omen(x,'family'), K19:x=>omen(x,'apprentices'), K20:x=>omen(x,'inspection'), K21:x=>omen(x,'hush'), K22:x=>omen(x,'twoparties'), K23:x=>omen(x,'debtday'),
    ...Object.fromEntries([['K24','bailiff'],['K25','tamer'],['K26','breaker'],['K27','exlord']].map(([id,k])=>[id,x=>{const h=lose(x);h.boss=k==='exlord'?'final':'champion';h.bossKind=k;h.hp=h.max;h.dead=false;if(k==='tamer')put(x,'goblin')}]))
  };
  const RUN={
    D13:()=>{run.waves=[1,2].map(n=>({...run.waves.at(-1),wave:n,stats:{crystalSaved:1}}));run.waves.push({...run.waves[0],wave:3,crystalLost:true,defeatCause:'theft'})},
    E4:()=>{run.waves=[1,2].map(n=>({...run.waves.at(-1),wave:n,hunger:{need:9,tookPurse:4}}))}, E10:()=>{run.ydRerolls=40}, E11:()=>{run.waves.at(-1).items={dig:{spent:40},spikes:{spent:9}}},
    L1:()=>{run.waves=[1,2,3].map(n=>({...run.waves.at(-1),wave:n}));run.deck=[]}, L2:()=>{run.waves.at(-1).crystalLost=true;run.heartPicks=[{}]},
    L3:()=>{run.deck=['web']}, L4:()=>{run.deck=['web','cage','ghost']}, L5:()=>{run.waves=[1,2,3,4,5,6].map(n=>({...run.waves.at(-1),wave:n}));run.fused=[]},
    L6:()=>{run.deck=['spikes'];run.fused=[];run.ydOffers={spikes:3}}, L7:()=>{run.famLv={};run.waves=[1,2,3,4,5].map(n=>({...run.waves.at(-1),wave:n,items:{spikes:{pts:30}}}))},
    L9:()=>{const c=UPGRADES.filter(u=>u.kind==='card'&&u.rar==='c'&&!isGift(u.id)).slice(0,run.deckSize).map(u=>u.id);run.deck=c;run.ydCardWave=Object.fromEntries(c.map(id=>[id,1]));run.waves=[1,2,3,4,5,6,7].map(n=>({...run.waves.at(-1),wave:n}))},
    M1:()=>{}, M2:()=>{}, M3:()=>{}, M4:(s,past)=>{lost('theft');past.push({end:'theft',held:3},{end:'theft',held:3})}, M5:(s,past)=>{lost('hunger');past.push({end:'hunger',held:3})},
    M6:(s,past)=>{lost('theft');run.waves.at(-1).heroes=[{type:'priest',out:'crystal'}];past.push({cls:'priest'},{cls:'priest'})}, M7:s=>{s.owned=[...s.owned,'web'];ydReadProfile().collection.placements={web:9}},
    M9:s=>{s.coins=90}, M10:s=>{s.quests=[{ready:true,reward:9,name:'x'}]}, M11:s=>{s.quests=[{progress:9,goal:10,name:'x'}]}, M12:(s,past)=>{for(let i=0;i<5;i++)past.push({held:2})},
    M13:s=>{s.owned=[...s.owned,'ghost'];ydReadProfile().collection.placements={}}, M14:()=>{run.waves=[1,2,3,4].map(n=>({...run.waves.at(-1),wave:n,items:{goblin:{fires:4,placed:1}}}))},
    M15:(s,past)=>{lost('theft');for(let i=0;i<4;i++)past.push({held:1})}
  };
  const lost=why=>{run.waves=run.waves.map(w=>({...w}));Object.assign(run.waves.at(-1),{defeatCause:why,crystalLost:why==='theft'})};
  function runTrial(change){
    const keep={...run},p=ydReadProfile(),c=p.collection.placements,store={...ydStore()},past=[];
    run.waves=run.waves.map(w=>({...w}));
    try{change(store,past);return ydRunTips(store,past).map(t=>t[0])}
    finally{for(const k in run)if(!(k in keep))delete run[k];Object.assign(run,keep);p.collection.placements=c}
  }
  return {settle,
    missing(){
      const bad=[];
      for(const [set,go] of [[CASES,trial],[RUN,runTrial]])for(const id in set){
        let got;try{got=go(set[id])}catch(e){bad.push([id,e.message]);continue}
        if(!got.includes(id))bad.push([id,got.join(' ')]);
      }
      return {bad,untested:Object.keys(YD_TIPS).filter(id=>!CASES[id]&&!RUN[id])};
    },
    words(){
      const bad=[],p={n:3,m:1.5,e:12.5,a:'spikes',b:'web'};
      for(const [texts,count] of [[YD_TIP_TEXT,3],[YD_PRAISE_TEXT,2]])for(const id in texts){
        if(texts[id].length!==2||texts[id].some(l=>l.length!==count))bad.push([id,'wordings']);
        for(const lang of texts[id])for(const t of lang)for(const n of [1,3,12,22]){
          const s=ydTipFill(t,{...p,n});
          if(/[{}|]|undefined|NaN|—|[Nn]emez|[Nn]emes/.test(s)||s.length>170)bad.push([id,s]);
        }
      }
      for(const id in YD_TIPS)for(const x of YD_TIPS[id][1]||[])if(!ITEMS[x]||!ydResearch.has(x))bad.push([id,x]);
      return bad;
    },
    plural:()=>[1,2,4,5,12,22,25].map(n=>ydPlural(n,['pokój','pokoje','pokoi'])).join()
  };
})();
"""
with tempfile.TemporaryDirectory() as work,sync_playwright() as pw:
    path=Path(work)/'advice.html'
    html=(ROOT/'index.html').read_text(encoding='utf8')
    assert MARKER in html
    path.write_text(html.replace(MARKER,FIXTURE+MARKER),encoding='utf8')
    b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    p=b.new_page(viewport=dict(width=390,height=844),is_mobile=True,has_touch=True,locale='pl')
    p.set_default_timeout(15000)
    failures=[]
    p.on('pageerror',lambda e:failures.append(e.stack or str(e)))
    p.add_init_script("Element.prototype.requestFullscreen=Element.prototype.webkitRequestFullscreen=undefined;let seed=29; Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)")
    p.goto(path.as_uri())
    p.locator('#yd-start').click();local_welcome(p)
    if p.locator('#yd-skip-intro').is_visible():p.locator('#yd-skip-intro').click()
    for q in ['#of-study','#yd-setup','#yd-begin']:p.locator(q).click()
    print('tips of a real wave:',p.evaluate('adviceQA.settle()'))
    result=p.evaluate('adviceQA.missing()')
    for row in result['bad']:print('NOT FOUND',row)
    words=p.evaluate('adviceQA.words()')
    for row in words:print('WORDS',row)
    assert p.evaluate('adviceQA.plural()')=='pokój,pokoje,pokoje,pokoi,pokoi,pokoje,pokoi'
    b.close()
    assert not result['bad'] and not result['untested'] and not words and not failures,(result['untested'],failures)
    print('advice OK')
