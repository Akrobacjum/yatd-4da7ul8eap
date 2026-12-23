  // Optional report extensions. The checkpoint graph includes arbitrary strings,
  // receipt keys and cyclic references. Project the game fields explicitly,
  // never clone the profile or the checkpoint. No network or persistent queue.
  const ydTelemetry = (() => {
    const words = s => new Set(s.split(' '));
    const kinds = words('binding workshop office construction exchange room exhibit unlock tech quest reroll claim food intro encounter seller card rune build wave end loadout bestiary medal upgrade hero trap shop album skit');
    const actions = words('frames albums forge polish buy sell swap move reroll feed eat sleep skip start guide open select finish fused stash ok intro resume choice drop take d s unlock cast daily weekly quests build place remove upgrade choose view visit research claim replace rest wake drink throw mark forge read jam inspect equip raid pause end flee scare hit kill disarm trigger fire dodge steal carry');
    const results = words('s d ok no deck hand full ess stash fused buy sell drop take win loss defeat quit end active success failed miss crit graze locked owned poor denied cancelled done accepted replaced fed expired');
    const boards = words('daily weekly quests');
    const methods = words('ad rubies crowns coins free d s');
    const rooms = words('study gallery den vault archive club');
    const sources = words('kit loot trade gift supply found guild returner');
    const phases = words('build raid summary');
    const plans = words('assault escape explore flee leave retreat');
    const cues = words('block archery attack strike cast drink steal haul carry eat throw walk idle panic dodge hit hurt sleep kneel jam free disarm smash defend help heal repair bandage');
    const scenes = words('bodies bodiesAfterNews sealTransfers counterSongs coverShots trapCoatings coatedHits starved bloodIncome bindingIncome tonicSplashes monsterMeals coinJams chalkTrails forgedTrails misreadTrails readTrails toolHits toolParries clothFound clothUsed sharedMeals alarmPlates calledMonsters returnGates gateSplits trackerAmbushes trackerPins trackerRallies gateBrands bellIntercepts alarmTransfers bellCalls bellRelays ankleSnaps monsterRetreats pursuitStrikes monsterChases wetTracks carrierHunts houndTrack carrierContacts carrierStrikes crowbarGate disarmed');
    const omens = new Set(Object.keys(OMENS));
    const chamberTypes = new Set(Object.keys(KIND_INFO));
    const statusKeys = new Set(Object.keys(STATUS)), reactionKeys = new Set(Object.keys(REACTIONS));
    const chamberEffects = new Set(Object.keys(RT_INFO));
    const projectIds = new Set([...YD_BASIC,...YD_STOCK.map(x=>x.id)]);
    const cards = new Set(Object.keys(UPG));
    const families = new Set(Object.keys(FAMILIES));
    const characters = new Set(Object.keys(HEROES));
    const beasts = new Set(Object.keys(MONSTERS));
    const gear = new Set(Object.keys(HITEMS));
    const orders = words('first kills champion panic ten win');
    const jobs = new Set([...orders,'ruby',...YD_JOBS.keys(),...YD_CAREER.map(q=>q.id)]);
    const eventCodes = new Set([...projectIds,...cards,...families,...characters,...jobs,...gear,...scenes,
      'defense','last','night','endless','tonic','ration','chalk','jam','bomb','coin']);
    const eventFields = {album:words('deck runes gifts instant'),id:eventCodes,item:projectIds,card:cards,family:families,room:rooms,hero:characters,monster:beasts,
      action:new Set([...actions,...scenes]),board:boards,method:methods,result:results,quest:jobs,previous:jobs,next:jobs,
      mode:words('auto classic'),branch:words('A B'),source:words('d s'),destination:words('d s')};
    const safeCode = (set,value) => set.has(value) ? value : undefined;
    function codes(source,dict) {
      const out={};
      for(const [key,set] of Object.entries(dict))if(set.has(source?.[key]))out[key]=source[key];
      return out;
    }
    function number(v) {
      if(!Number.isFinite(v) || Math.abs(v)>Number.MAX_SAFE_INTEGER)return undefined;
      return Number.isInteger(v)?v:Math.round(v*1000)/1000;
    }
    // Callers supply fixed field names, never keys read from a saved game.
    function values(o,fields) {
      const out={};
      if(o)for(const k of fields.split(' ')) {
        const v=o[k];
        if(typeof v==='boolean')out[k]=v;
        else if(number(v)!==undefined)out[k]=number(v);
      }
      return out;
    }
    function list(a,limit,fn) {
      const out=[];
      if(!Array.isArray(a)&&!(a instanceof Set)&&!(a instanceof Map))return out;
      let seen=0;
      for(const x of a.values()) {
        if(++seen>limit)break;
        const v=fn(x);
        if(v!==undefined)out.push(v);
      }
      return out;
    }
    function known(a,allowed,limit=128) {
      return list(a,limit,k=>safeCode(allowed,k));
    }
    const bindings=new Set([...cards,...Array.from(families,f=>'rune:'+f)]);
    function workshop(w) {
      return w?{...values(w,'forge polish social'),albums:ydAlbumLevels(w.albums),rooms:ydRoomLevels(w.rooms),levels:w.levels?ydReadRanks(w.levels):null,frames:known(w.frames,bindings,bindings.size)}:null;
    }
    function amounts(o,allowed) {
      const out={};
      for(const k of allowed)if(number(o?.[k])!==undefined)out[k]=number(o[k]);
      return out;
    }

    // Authorization is checked on observation AND on export. The epoch is
    // retained only in this closure and never crosses the serialization boundary.
    const maxEvents=160;
    let epoch='',sequence=0,events=[],totals={},dropped=0,visits={};
    function clear() {
      epoch=''; sequence=0; events=[]; totals={}; dropped=0; visits={};
    }
    function allowed() {
      let next='';
      try { if(typeof sharingSession==='function')next=sharingSession(); } catch (_) {}
      if(!next||epoch!==next) { clear(); epoch=next; }
      return !!next;
    }
    function observe(kind,data={}) {
      if(!allowed()||!kinds.has(kind))return false;
      const active=userStarted && run && !run.over && modalKind!=='start';
      if(active && (run.reportConsent!==epoch || run.ydBenchmark))return false;
      const row={n:++sequence,kind,...codes(data,eventFields),
        ...values(data,'chapter page wave level cost price amount balance before after ok owned qty x y slot index progress goal reward count free')};
      if(active && fl) {
        row.wave=number(run.wave);
        row.phase=safeCode(phases,fl.phase);
        if(fl.phase==='raid')row.t=number(fl.time);
      }
      totals[kind]=(totals[kind]||0)+1;
      if(kind==='room'&&row.room) {
        visits.room=row.room;
        visits.page=row.page;
      }
      if(kind==='exhibit'&&row.item)visits.exhibit=row.item;
      if(kind==='tech'&&row.chapter!=null)visits.chapter=row.chapter;
      if(events.length===maxEvents){events.shift();dropped++}
      events.push(row);
      return true;
    }
    function profile() {
      const demo=!!window.YD.demo;
      const p=ydReadProfile(demo);
      const owned=known(p.owned,projectIds), have=new Set(owned);
      const service=typeof ydServices==='undefined'?null:ydServices.wallet();
      // Rotation must not award anything or mutate the actual quest board.
      const copy={...p,pending:p.pending.slice()};
      ydRotateBoards(copy);
      const quests={permanent:ydQuests(p,demo).map(q=>({id:q.id,...values(q,'progress goal reward ruby difficulty done')}))};
      for(const kind of YD_PERIODS) {
        const board=ydBoard(copy,kind);
        quests[kind]={day:copy[kind].day,slots:board.quests.map((q,i)=>({
          id:safeCode(jobs,q.id),...values(q,'progress goal reward done rerolled'),
          replaced:safeCode(jobs,copy[kind].slots[i].replaced)
        }))};
      }
      const research=YD_RESEARCH.map((group,chapter)=>({
        chapter,nodes:group.nodes.map(node=>{
          const {id,parent}=node,cost=YD_STOCK.find(o=>o.id===id)?.price||0;
          const state=have.has(id)?'owned':!p.halls.includes(ydProjectHall(id).theme)?'unbuilt':!ydOfferable(id,owned)?'locked':cost>p.coins?'saving':'available';
          return {id,parent,cost,state};
        })
      }));
      const office={study:[]};
      for(const wing of rooms) {
        office[wing]=ydOfficeHalls(wing).filter(hall=>hall.theme!=='memory').map(hall=>({
          theme:hall.theme,built:p.halls.includes(hall.theme),cost:ydHallPrices[hall.theme],cases:hall.items.slice(),displayed:hall.items.filter(k=>have.has(k))
        }));
      }
      const recorded=ydReadMedals();
      const medals=ydMilestones.filter(([k])=>recorded.has(k)).map(([k])=>k);
      return {demo,crowns:number(p.coins),premium:(number(service?.rubies)||0)+(number(p.earnedRubies)||0),earnedRubies:number(p.earnedRubies)||0,
        noAds:!!service?.noAds,seasonActive:!!service?.season,cosmeticsCount:service?.cosmetics?.length||0,
        ...values(p,'runs waves bestWave wins kills fled'),owned,
        bestiary:{unlocked:known(owned,beasts),locked:[...beasts].filter(k=>!have.has(k))},
        workshop:workshop(p.workshop),
        collection:{cards:known(p.collection.cards,cards,cards.size),fused:known(p.collection.fused,cards,cards.size),
          runes:amounts(p.collection.runes,families)},
        office,research,quests,medals,lastVisited:{...visits},
        records:values(loadRecords(),'best wave wins runs')};
    }
    const heroKeys = {
      type:characters,trait:new Set(Object.keys(TRAIT_TEXT)),phys:new Set(Object.keys(PHYS)),
      phobia:new Set(Object.keys(PHOBIAS)),state:new Set(Object.keys(STATE_TEXT)),actionCue:cues,
      intent:words('explore retreat leave escape loot fight disarm scout flee attack rescue heart boss wait'),
      plan:plans
    };
    const placementKeys={ydMotion:words('patrol chase flee alarm return'),type:projectIds,branch:eventFields.branch,actionCue:cues,memRes:words('crit ok miss graze')};
    function gearItem(o) {
      if(!gear.has(o?.type))return;
      return {type:o.type,...values(o,'r lvl charges cdUntil kit wave weight worn used equipped'),
        src:safeCode(sources,o.src)};
    }
    function hero(h) {
      if(!characters.has(h?.type))return;
      return {
        ...codes(h,heroKeys),
        ...values(h,'rank lvl boss female hp max hpK x y nx ny tx ty prog room timer dur dead fled gone fleeing returning scar alone lost crystal shield gold cursed loot invCap split winded sliding hunter blocked dream raged faith faithMax fear courage mana manaMax stamina staminaMax tonics rations playerDmg trauma'),
        timers:values(h,'slowUntil burnUntil rootUntil bleedUntil oilUntil wetUntil icyUntil frostUntil swampReady blindUntil rootImm markUntil seduceUntil dazedUntil stunUntil panicUntil fallUntil cageUntil shieldUpUntil wardUntil sprintUntil shakenUntil braveUntil cueUntil rageUntil talkUntil scoutUntil wanderUntil hearUntil ydWayUntil ydWrongWay barrierCd dispelCd shareCd shieldCd dodgeCd shoutCd songCd callCd rageCd smashCd giveCd freeT disarmT lostT bombT nextSupply cast'),
        statuses:statusList(h),stacks:values(h,'poison plague'),
        fearBy:amounts(h.fearBy,projectIds),damageBy:amounts(h.dmgBy,projectIds),
        gear:list(h.inv,24,gearItem),
        target:target(h.foe),interacting:target(h.item)
      };
    }
    function target(o) {
      if(!o || (!characters.has(o.type)&&!projectIds.has(o.type)))return;
      return {type:o.type,...values(o,'x y lvl')};
    }
    function placement(it) {
      if(!projectIds.has(it?.type))return;
      return {...codes(it,placementKeys),
        ...(it.ydMob?{movement:{...values(it.ydMob,'ran rang alarm boost called index back next'),...values(it,'walking homeX homeY ydRingUntil ydFearUntil'),...values(it.hunt,'id')}}:{}),
        ...values(it,'x y lvl gx gy spent cd anim hp max power shot flash disabled dropped worn broken bent alarmed sleep detected rumored uses seenWave jamUntil skipUntil lastFire ambushUntil quick foeT down healGot raised reN furyUntil cueUntil reAt rangerHit rewound skullOff knocked memLvl temp')};
    }
    function encounters(s) {
      if(!s)return null;
      const f=s.flight;
      return {...values(s,'wave nextCheck nextMark nextAct splashed mealTried jammed mealEnd usedCloth toolThrown'),fed:target(s.fed),cloth:target(s.cloth),
        patch:s.patch?{from:target(s.patch.from),to:target(s.patch.to),...values(s.patch,'t dur hit')}:null,
        share:s.share?{from:target(s.share.from),to:target(s.share.to),...values(s.share,'t dur heal hit landed')}:null,
        rooms:list(s.rooms,8,number),mark:s.mark?values(s.mark,'x y dx dy room t forged'):null,
        flight:f?{kind:safeCode(words('ration tonic bomb jam coin wrench'),f.kind),from:target(f.from),to:target(f.to),
          trap:target(f.it),guard:target(f.blockedBy),...values(f,'x y t dur hit landed split')}:null};
    }
    function gameplay(owner) {
      const r=owner,q=fl;
      const shop=r.shop;
      const units=list(q.items,320,placement),heroes=list(q.heroes,24,hero);
      const byType={};
      for(const key of projectIds)if(q.byType?.[key])byType[key]=values(q.byType[key],
        'placed fires hits kills dmg passiveDmg fear upgrades spent sold removed disarms destroyed crit ok miss');
      return {
        run:{...codes(r.yd,{mode:eventFields.mode}),
          benefits:workshop(r.benefits),defeatCause:safeCode(new Set(['hunger','theft']),r.defeatCause),
          ...values(r,'oneHeart starved ravenous pactDebt wave total crystals maxCrystals grozaTotal greedRep freePicks shopOwed resumed essence stage continueUsed tutorial tut fires buildSec raidSec lastIncome over greedKeep greedNext won deckSize freeDigs lastInterest satiety heartLv heartLvMax regrowCount ofiaraN credit bloodHunger ydWaveCoins ydCoins'),
          deck:known(r.deck,cards),stash:known(r.stash,cards),upgrades:known(r.upgrades,cards,256),
          fused:known(r.fused,cards),heartCards:known(r.heartCards,cards),collectedFused:known(r.collectedFused,cards,cards.size),
          picksPending:Array.isArray(r.heartPicks)?r.heartPicks.length:0,
          omen:safeCode(omens,r.omens?.[r.wave]),
          unlocked:known(r.unlocked,projectIds),runes:amounts(r.famLv,families),stacks:amounts(r.stacks,cards),
          shop:shop?{...values(shop,'wave rerolls ad'),offers:list(shop.ids,16,id=>safeCode(cards,id)??null),
            rune:safeCode(families,shop.rune),runeDone:safeCode(families,shop.runeDone)}:null},
        floor:{phase:safeCode(phases,q.phase),paused:!!paused,fastForward:!!ff,
          ...values(q,'time spawnTimer essence greed base combo cclock comboWinNow fearless score fed fedAt ending checkGap heartKnown silence surprise crystalLost rerolled buildSec needNow needFor reserveAtGo famN elemN patT gateOpen quietT autoFFTime quiet heartEchoW'),
          hunger:values(q.hunger,'need fedAmt fedWave ate paid shortfall starved tookPurse'),
          comboChain:values(q.chain,'g cm greed t0 last n mx fedLive'),
          check:q.check?{...values(q.check,'dur active lethal progress'),trap:target(q.check.it),
            result:safeCode(results,q.check.result)}:null,
          itemCount:q.items?.size||0,heroCount:q.heroes?.length||0,byType,
          rooms:list(r.layout?.cells,96,c=>({...values(c,'cx cy x0 y0 x1 y1 lvl'),
            kind:safeCode(chamberTypes,c.rk),effect:safeCode(chamberEffects,c.rt)})),
          encounterTotals:amounts(q.stats,scenes),
          statusTotals:amounts(q.stats?.status,statusKeys),reactionTotals:amounts(q.stats?.reactions,reactionKeys),
          queued:list(q.queue,24,hero),stat:values(q.stats,'kills scared upgrades fearDealt maxCombo reactN antidotes flasks calls freed lootRetreat autoFires memFires disarms crystalTaken crystalSaved crystalLost handOvers chaseSeconds lastChaseSeconds pauseTime essHeart essTithe essDrained')},
        party:{plan:safeCode(plans,q.party?.plan),...values(q.party,'talkUntil waitUntil retreatLock restSince morale aheadUntil hesitated ambushT ambushN steal abandoned prepped prepCd rushUntil searchUntil detourCd')},
        heroes,items:units,encounters:encounters(q.ydEncounters),
        truncated:{heroes:(q.heroes?.length||0)>heroes.length,items:(q.items?.size||0)>units.length,
          upgrades:(r.upgrades?.length||0)>256}
      };
    }
    function take(owner) {
      if(!allowed())return null;
      if(owner!==null && (!owner || owner!==run || !fl || owner.ydBenchmark || owner.reportConsent!==epoch))return null;
      const packet={schema:1,meta:profile(),events,droppedEvents:dropped,observedTotals:{...totals}};
      if(owner)Object.assign(packet,gameplay(owner));
      // Export a batch once. Subsequent reports contain new events plus
      // aggregate counts only. Earlier packets stay independent of the queue.
      events=[];dropped=0;
      return packet;
    }
    return {clear,observe,take};
  })();
  function ydClearTelemetry(){ydTelemetry.clear()}
  function ydObserve(kind,data){return ydTelemetry.observe(kind,data)}
  function ydMetaSnapshot(){return ydTelemetry.take(null)}
  function ydGameSnapshot(owner=run){return owner?ydTelemetry.take(owner):null}
