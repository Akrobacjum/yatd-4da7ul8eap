'use strict'
const fs=require('node:fs')
const {run:probe,once}=require('./harness.cjs')

// In Chromium, use the actual card registry and buildMods. Give the
// combat code isolated rooms with deterministic hit/defence modifiers.
function checks(){
  const failures=[], counts={cards:0,fusions:0,offers:0,board:0,career:0,events:0}
  const check=(v,m)=>{if(!v)failures.push(m)}
  const dismiss=()=>{for(let i=0;i<30&&modalKind;i++)closeModal()}
  dismiss();realNow=600;speechClock=0;paused=false;userStarted=true
  newRun(false,ONB_FULL);dismiss();run.wave=6;startBuild(true);dismiss();run.tut=-1
  const cards=UPGRADES.filter(u=>u.new399)
  check(cards.length===43,'43 card entries')
  const amps={}
  for(const u of cards){
    run.deck=[u.id];run.fused=[]
    const base=buildMods()
    run.fused=[u.id]
    const star=buildMods()
    check(base[u.id]===1,'base '+u.id)
    check(Math.abs(star[u.id]-(u.unique?1:u.new399.fusion==='power'?2.75:2.5))<1e-8,'fusion '+u.id)
    if(u.new399.fusion==='fear')check(star.fearMult>base.fearMult,'global fear '+u.id)
    amps[u.id]=u.unique?[base[u.id]]:[base[u.id],star[u.id]]
    if(!u.unique)counts.fusions++
  }
  const fresh=YD_CAREER.filter(j=>j.id.startsWith('c_o399'))
  check(fresh.length===208&&new Set(fresh.map(j=>j.id)).size===208,'unique career rewards')
  check(fresh.reduce((s,j)=>s+j.reward,0)===528,'career reward budget')
  for(const name of ['charcoal','armadillo','vulture']){
    const series='c_o399_16_c_'+name+'_2',solo=series+'_solo'
    const old=ydReadCareer({[series]:1},false,2),both=ydReadCareer({[series]:2,[solo]:1},false,2)
    check(old[series]===1&&old[solo]==null&&both[series]===2&&both[solo]===1,'isolated progress '+name)
    check(fresh.find(q=>q.id===series)?.reward===1&&fresh.find(q=>q.id===solo)?.reward>1,'payout '+name)
  }
  const projects=YD_STOCK.map(v=>v.id)
  const owner={owned:projects,bestWave:10}
  const boards=[...YD_JOBS].filter(([id])=>id.startsWith('o399'))
  for(const [id,q] of boards){
    check(ydJobAvailable(q,owner,false),'unavailable '+id)
    check(!ydJobAvailable(q,owner,true),'demo '+id)
    check(!ydJobAvailable(q,{owned:[],bestWave:10},false),'no projects '+id)
    for(const period of ['daily','weekly']){
      check(ydSlotGoal(ydNewSlot(owner,period,id),period)>0,'goal '+id)
    }
    counts.board++
  }
  const cells=YD_JOBS.get('o399_d_cells')
  check(ydJobAvailable(cells,{owned:['gate','arrows'],bestWave:2},false),'positive cells')
  check(!ydJobAvailable(cells,{owned:['stocks','press'],bestWave:2},false),'negative cells')
  check(!ydJobAvailable(cells,{owned:['gate','arrows'],bestWave:1},false),'early cells')
  function world(){
    const fl={phase:'raid',time:4,ending:null,items:new Map(),heroes:[],rooms:[{}],doors:new Map(),
       objects:new Map(),heart:{room:28},stats:{},sCards399:{},party:{}}
    const run={wave:6,unlocked:new Set(projects)}
    const mods={}, enabled=new Set(), ignored=()=>{}, yes=()=>true, one=()=>1, same=(m,n)=>n
    const ydDefeated=()=>!!fl.failed, roomOf=()=>0, slotRoom=()=>0, rkOf=i=>fl.rooms[i]?.rk, servedRooms=()=>[0]
    const inB=k=>enabled.has(k),passable=yes, arm398=o=>o, t3=o=>o.lvl===3&&o.branch!=='B',inKind=()=>false
    const held=()=>false,walkable=yes,tileAt=(x,y)=>fl.door&&x===2?DOOR:FLOOR,heroBlock=()=>false,panicking=()=>false
    const live397=o=>!!o&&o.hp>0&&!o.dead, alive=()=>fl.heroes.filter(live397),heroesInArea=alive, heroPos=h=>({x:h.tx+.5,y:h.ty+.5})
    const hdist=(a,b)=>Math.hypot(a.tx-b.tx,a.ty-b.ty), webbed=h=>!!h.webbed, ydDnCd=one,cdOf=()=>5,monDmg=one
    const ydHurtable382=yes,vanguardAttack=one,ydNcHurt=same,ydDnGuard=same,ydDbGuard=same,ydDenHit=same,counter399=ignored
    const ydDnLive=yes,rtOf=i=>fl.rooms[i]?.rt,simRoomProc399=ignored,tacticalCue=ignored,sfx=ignored,fxLine=ignored,floatTile=ignored
    const areaKeys=()=>new Set(fl.heroes.map(h=>h.ty*WW+h.tx)),areaOfRaw=()=>[],chatter399={cue:ignored},warlordK=m=>m.warlord||1,satietyAdd=n=>fl.gift=(fl.gift||0)+n
    const statusOn=(h,k)=>h[k+'Until']>fl.time
    const setStatus=(h,k,d,s)=>{
      if(!live397(h))return false
      const had=statusOn(h,k)
      h[k+'Until']=fl.time+d
      v8Real(s.type||s,h,s.type?s:fl.firing,'state:'+k,1,{had})
      return true
    }
    function addFear(h,amt,attr,src){
      /*INK_BONUS*/
      if(!live397(h)||!amt)return
      h.fear+=amt
      if(src==='echo')v8Add(122);else if(attr)v8Real(attr,h,src?.type?src:null,'fear',amt,{debt:attr==='scribe'})
    }
    function damage(h,amt,o,cpow,struck,impact399){
      if(!live397(h)||h.immune)return
      const kind=MONSTERS[o.type]?'monster':'trap'
      amt=amt*(1+c399.before(h,o,kind))+c399.wet(h,o)
      const before=h.hp
      h.hp-=amt
      v8Real(o.type,h,o,'hit',amt,{impact399,monster:kind==='monster',before,loss:Math.min(amt,before)})
      c399.hit(h,o,kind)
      if(o.type==='homunculus'&&h.frostUntil>fl.time)h.shatteredUntil=h.frostUntil
    }
    const hero=(x=1,y=0)=>{
      const h={id:fl.heroes.length+1,room:0,tx:x,ty:y,type:'knight',fear:0,hp:500,max:500,shield:0,inv:[]}
      fl.heroes.push(h);return h
    }
    const unit=(type,x=0,y=0,lvl=1,branch='A')=>{
      const o={type,x,y,lvl,branch,hp:100,max:100,denId:MONSTERS[type]?fl.items.size+1:undefined}
      if(TRAPS[type])o.sim399=type
      fl.items.set(key(x,y),o)
      return o
    }
    /*GAME_RULES*/
    function fireT(it,hh=fl.heroes){
      if(typeof it==='string')it=unit(it,1,0)
      fl.firing=it
      simT399.fire399(it,hh,1,1,1,ITEMS[it.type].cd)
      fl.firing=null;return it
    }
    function advance(it,dt){fl.time+=dt;simT399.advance(it)}
    return {fl,run,mods,hero,unit,fireT,advance,enabled,hurtMonster,damage,addFear,setStatus,
      C:c399,T:simT399,M:simM399,ev:v8Real,leave,rows:additions399.rows,score:score399,book:v8Book,step:v8Step,watch:v8Monitor,
      settle:v8Settle,trap:v8Trap,signal:v8Event,board:additions399.board(),career:additions399.career}
  }

  for(const u of cards){
    const w=world(), desc=u.new399
    w.run.unlocked.clear()
    check(!w.C.canOffer(desc),'offer without permit '+u.id)
    w.run.unlocked=new Set(projects)
    const target=desc.targets[0]
    if(!u.id.startsWith('v8_r_'))check(!w.C.canOffer(desc),'offer on empty floor '+u.id)
    if(target.startsWith('k_'))w.fl.rooms[0].rk=target.slice(2)
    projects.forEach((k,i)=>w.unit(k,i))
    check(w.C.canOffer(desc),'rejected valid offer '+u.id)
    counts.offers++
  }
  const tested=new Set()
  function card(id,body){
    for(const amp of amps[id])for(const active of [false,true]){
      const w=world()
      w.mods[id]=amp
      try{
        body(w,active,amp)
        const n=w.fl.sCards399[id]||0
        check(n===(active?1:0),id+' x'+amp+' expected activation '+active+' got '+n)
      }catch(e){failures.push([id,active,e.stack.slice(0,200)].join(' '))}
    }
    tested.add(id)
  }
  const eq=(got,want,name)=>check(Math.abs(got-want)<1e-6,name+' got '+got+' expected '+want)
  card('v8Crosswind',({hero,unit,fireT},on,n)=>{
    const h=hero(), k=hero(2)
    if(on)h.burnUntil=7
    fireT(unit('bellows'))
    eq(h.fear,on?8*n:0,'first target');eq(k.fear,0,'second target')
  })
  card('v8Spit',({hero,unit,M},on,n)=>{
    const h=hero(), m=unit('salamander')
    if(!on)h.oiledUntil=7
    M.setup();M.tick(m);m.sMob399.ready=0;M.tick(m)
    eq(500-h.hp,24+(on?12*.16*n:0),'spit')
  })
  card('v8Coal',({hero,unit,M,fl},on,n)=>{
    const h=hero(),m=unit('charcoal'), ally=unit('rats',1)
    ally.hp=50;M.setup();h.burnUntil=5;M.burns()
    if(!on)h.burnUntil=-1
    fl.time=6;M.burns();M.burns()
    eq(ally.hp,50+(on?8*n:0),'coal heal')
  })
  card('v8Dew',({hero,unit,M},on,n)=>{
    const h=hero(), m=unit('toad'), a=unit('bolt',1)
    a.cd=5;if(!on)h.wetUntil=9
    M.setup();M.tick(m)
    eq(a.cd,5-(on?.4*n:0),'dew cooldown')
  })
  card('v8Porcelain',({hero,unit,M,fl,C},on,n)=>{
    const h=hero(), m=unit('homunculus')
    if(on)h.frostUntil=9
    M.setup();M.tick(m);fl.time+=.4;M.tick(m)
    eq(C.before(h,{type:'spikes'},'trap'),on?.08*n:0,'porcelain')
    fl.time+=3.1;eq(C.before(h,{type:'spikes'},'trap'),0,'porcelain expiry')
  })
  card('v8Pall',({hero,unit,fireT,C},on,n)=>{
    const h=hero(),a=unit('threshold')
    a.simLoaded=on;fireT(a);C.hit(h,a,'trap')
    C.hit(h,{type:'bones'},'trap');C.hit(h,{type:'bones'},'trap')
    eq(h.fear,on?12*n:0,'pall')
  })
  card('v8Blood',({hero,unit,fireT,C,fl},on,n)=>{
    const a=hero(), b=hero(2), beast=unit('rats',4)
    a.wetUntil=b.wetUntil=9;beast.hp=50;fireT('leeches')
    check(b.bleedUntil>fl.time,'second wet victim')
    if(!on)fl.time+=4
    C.hit(b,beast,'monster');C.hit(a,beast,'monster')
    eq(beast.hp,50+(on?4*n:0),'blood')
  })
  card('v8Hive',({hero,unit,fireT,advance},on,n)=>{
    const h=hero(),it=unit('hive');h.webbed=on
    fireT(it);advance(it,.36);advance(it,.36)
    eq(500-h.hp,21+(on?8*n:0),'hive')
  })
  card('v8Carapace',({hero,unit,M},on,n)=>{
    const h=hero(),m=unit('armadillo')
    M.setup();eq(M.arrow(m,12,h),12,'opening arrow')
    if(on){eq(M.arrow(m,12,h),6,'blocked arrow');M.arrow(m,12,h)}
    eq(h.fear,on?8*n:0,'carapace')
  })
  card('v8Bite',({hero,unit,fireT,fl,T,C},on,n)=>{
    const h=hero(),m=unit('goblin')
    fireT('maw');fl.time+=on?.89:.91
    eq(T.protect(m,21,h),on?3:21,'maw reduction')
    eq(C.before(h,m,'monster'),on?.16*n:0,'maw counter');eq(C.before(h,m,'monster'),0,'second counter')
  })
  card('v8Duty',({hero,unit,fireT,score},on,n)=>{
    const h=hero();if(on)h.simLoot=new Set([1,2,3])
    fireT('scale');fireT('scale')
    eq(500-h.hp,on?48:16,'scale cap');eq(h.fear,on?8*n:0,'duty');eq(score(174),on?1:0,'full load')
  })
  card('v8Ink',({hero,unit,M,addFear,score},on,n)=>{
    const h=hero();unit('scribe');unit('scribe',2)
    M.setup();M.heal(h,on?50:0);M.heal(h,on?20:0)
    eq(h.fear,on?18:0,'one shared healing charge')
    addFear(h,10,'bones');addFear(h,10,'bones')
    eq(h.fear,on?38+2*n:20,'ink');eq(score(156),on?18:0,'healing only')
  })
  card('v8Bolt',({hero,unit,C,fl},on,n)=>{
    const a=unit('archer'),h=hero();h.cBolt399=fl.time+(on?1:-1)
    eq(C.before(h,a,'monster'),.2*n*(+on),'bolt');eq(C.before(h,a,'monster'),0,'spent bolt')
  })
  card('v8Parole',({hero,unit,C},on,n)=>{
    const h=hero(),friend=hero(2);unit('gate');C.rescue(h,on?friend:h);eq(friend.fear,12*n*(+on),'rescue')
  })
  card('v8Watch',({unit,C},on)=>{
    const a=unit('gate'),b=unit('spikes',1),c=unit('arrows',2)
    if(on){b.cd=4;c.cd=7}
    C.opened(a);eq(c.cd||0,0,'longest');b.cd=4;C.opened(a);eq(b.cd,4,'second watch')
  })
  card('v8Mercy',({unit,C,fl},on,n)=>{
    fl.simResumed=on;const o=unit('gate')
    C.opened(o);C.opened(o);eq(fl.gift||0,2*n*(+on),'mercy')
  })
  card('v8Concord',({hero,C,fl},on)=>{
    const h=hero()
    for(const type of ['gate','spikes',on?'fire':'gate'])C.hit(h,{type},'trap')
    eq(fl.gift||0,on?5:0,'concord')
  })
  card('v8_harpoon',({hero,unit,fireT,advance},on,n)=>{
    const h=hero(3);Object.assign(h,{x:3,y:0,nx:null,ny:null,state:on?'walk':'fight'})
    advance(fireT(unit('harpoon')),.36)
    eq(500-h.hp,10+(on?4*n:0),'pull')
  })
  card('v8_press',({hero,fireT,advance},on,n)=>{
    const a=hero(),b=hero(on?1:2)
    advance(fireT('press'),.81)
    eq(a.fear,0,'first stamp');eq(b.fear,on?8*n:0,'second stamp')
  })
  card('v8_stocks',({hero,fireT,advance},on,n)=>{
    const h=hero();h.nx=2;h.fleeing=!on
    const it=fireT('stocks');advance(it,.6);advance(it,.81)
    eq(h.fear,on?4*n:0,'stocks')
  })
  card('v8_brand',({hero,unit,fireT,advance,fl},on,n)=>{
    const h=hero(),it=unit('brand',1)
    it.simIncoming={h,door:key(2,0)}
    fireT(it);it.simLast=new Map([[h,{room:0,pos:key(1,0)}]])
    h.tx=2;h.nx=2;h.sliding=!on;fl.door=true;advance(it,.2)
    eq(h.fear,on?6+8*n:4,'brand')
  })
  card('v8_wick',({hero,fireT},on,n)=>{
    const h=hero();if(on)h.burnUntil=7
    fireT('wick');eq(500-h.hp,7+(on?4*n:0),'wick')
  })
  card('v8_grate',({hero,fireT,advance},on,n)=>{
    hero();const b=hero(on?1:2);advance(fireT('grate'),.61)
    eq(500-b.hp,on?14+4*n:0,'grate')
  })
  card('v8_ampoule',({hero,fireT,advance},on,n)=>{
    const h=hero();const a=fireT('ampoule');if(!on)h.wetUntil=9
    advance(a,2.1);eq(h.fear,on?4*n:0,'ampoule')
  })
  card('v8_still',({hero,unit,fireT,advance,T,score},on,n)=>{
    const h=hero(),it=unit('still')
    h.wetUntil=5;T.advance(it);advance(it,1.02)
    check(T.wanted(it),'natural expiration');fireT(it)
    if(!on)h.tx=2;advance(it,.41)
    eq(500-h.hp,on?18+8*n:0,'still');eq(score(24),1,'still trigger');eq(score(59),+on,'still hit')
  })
  card('v8_knocker',({hero,fireT,advance},on,n)=>{
    const h=hero();if(!on)hero(2)
    advance(fireT('knocker'),1.1);eq(h.fear,on?10+4*n:0,'knocker')
  })
  card('v8_banshee',({hero,unit,M,fl},on,n)=>{
    const h=hero(),m=unit('banshee',0,0,3)
    M.setup();M.tick(m);if(!on)hero(2)
    fl.time+=.7;M.tick(m);eq(h.fear,on?16+8*n:6,'solo wail')
  })
  card('v8_censer',({hero,unit,fireT},on,n)=>{
    const h=hero(),it=unit('censer');it.simLoaded=on
    fireT(it);eq(h.fear,on?15+4*n:8,'censer')
  })
  card('v8_vulture',({hero,unit,M},on,n)=>{
    const h=hero(),m=unit('vulture')
    const hp=h.hp=on?200:300;M.setup();M.tick(m);eq(hp-h.hp,12+(on?8*n:0),'vulture')
  })
  card('v8_briar',({hero,fireT,advance},on,n)=>{
    const h=hero(),a=fireT('briar');h.simTravel=on?1:0;advance(a,1)
    eq(500-h.hp,on?15+4*n:8,'briar')
  })
  card('v8_badger',({hero,unit,M},on,n)=>{
    const h=hero(),m=unit('badger')
    M.setup();M.tick(m);if(on){m.sMob399.ready=0;M.tick(m)}
    eq(h.fear,on?4*n:0,'badger')
  })
  card('v8_sling',({hero,unit,fireT},on,n)=>{
    if(on)hero()
    const h=hero(2);fireT(unit('sling'));eq(500-h.hp,on?14+4*n:8,'sling')
  })
  card('v8_drummer',({hero,unit,M},on,n)=>{
    const h=hero(),m=unit('drummer',0,0,3,on?'A':'B'),g=unit('goblin',1),a=unit('ogre',2)
    h.state='fight';h.foe=g;M.setup();M.tick(m)
    eq(M.buff(g,10,h)+M.buff(a,10,h),on?32+8*n:20,'drummer')
  })
  card('v8_inkwell',({hero,fireT,T,fl},on,n)=>{
    const h=hero();fireT('inkwell')
    fl.time+=on?3.9:4.1;T.sip(h);T.sip(h);eq(h.fear,on?10+8*n:0,'inkwell')
  })
  card('v8_chalice',({hero,fireT},on,n)=>{
    const h=hero();if(on)h.simStole=0;fireT('chalice');fireT('chalice')
    eq(500-h.hp,on?12+8*n:0,'chalice')
  })
  card('v8_purse',({hero,signal},on,n)=>{
    const h=hero();if(!on)hero(2);signal('purse',h,{x:1,y:0},'effect')
    eq(h.fear,on?4*n:0,'purse')
  })
  card('v8_forgery',({hero,signal},on,n)=>{
    const h=hero(),v=hero(on?3:4);signal('forgery',h,{x:1,y:0},'effect')
    eq(v.fear,on?8*n:0,'fake witness')
  })
  card('v8_k_burrow',({hero,C,fl},on,n)=>{
    const h=hero();fl.rooms[0].rk='burrow';const a={type:'badger'}
    C.roomHit(h,a,on);C.roomHit(h,a,on);eq(h.fear,on?4*n:0,'burrow')
  })
  card('v8_k_kiln',({hero,C,fl},on,n)=>{
    const h=hero();fl.rooms[0].rk='kiln'
    C.roomHit(h,{type:'bellows'},true);fl.time+=on?3.9:4.1;C.roomHit(h,{type:'banshee'},false)
    eq(h.fear,on?8*n:0,'kiln')
  })
  card('v8_k_court',({hero,C,fl},on,n)=>{
    const h=hero();fl.rooms[0].rk='court'
    C.roomHit(h,{type:'scale'},true);C.roomHit(h,{type:on?'scribe':'scale'},true)
    eq(h.fear,on?8*n:0,'court')
  })
  card('v8_k_vivarium',({hero,C,fl,unit},on,n)=>{
    const h=hero();fl.rooms[0].rk='vivarium'
    if(on)h.wetUntil=8
    const o=unit('toad')
    eq(C.wet(h,o),on?8*n:0,'wet');eq(C.wet(h,o),0,'second wet')
  })
  card('v8_r_ash',({hero,C},on,n)=>{
    const h=hero();C.active(h,'ash');h.nx=2;h.sliding=!on;C.step(h);C.step(h)
    eq(h.fear,on?4*n:0,'ash')
  })
  card('v8_r_vertigo',({hero,C},on,n)=>{
    const h=hero();C.active(h,on?'vertigo':'ash');C.active(h,on?'vertigo':'ash')
    eq(h.fear,on?8*n:0,'vertigo')
  })
  // The actual guard and hurtMonster path runs up to the HP change.
  {
    const {hero,unit,hurtMonster,fireT,score,fl}=world()
    const h=hero(), m=unit('goblin',1,1), g=unit('ogre',0,1)
    const maw=fireT('maw')
    hurtMonster(m,40,h)
    eq(g.hp,86,'ogre 35%');eq(maw.simBlock,18,'maw after ogre');eq(m.hp,92,'residual damage')
    eq(score(8),1,'one direct hit');eq(score(173),18,'prevented damage')
    hurtMonster(m,10,h);eq(score(8),1,'spent jaws')
  }
  {
    const {hero,unit,fireT,advance,T,score}=world()
    const h=hero(),m=unit('goblin',1,1),maw=unit('maw',1,0,3,'B')
    fireT(maw);eq(T.protect(m,8,h),0,'split one');eq(T.protect(m,19,h),3,'split two')
    eq(T.protect(m,1,h),1,'split spent');eq(score(173),24,'split limit')
    h.tx=4;advance(maw,.91);eq(score(88),0,'left before bite')
  }
  {
    const {hero,unit,fireT,advance,T,score}=world()
    const h=hero(),m=unit('goblin',1,1),maw=unit('maw',1,0,3,'A')
    fireT(maw);m.temp=true
    eq(T.protect(m,9,h),9,'temporary target')
    advance(maw,.91);eq(score(88),1,'maw bite');check(h.bleedUntil>0,'maw bleed')
  }
  {
    const {hero,unit,fireT,T,score}=world()
    const h=hero(), n=hero(2), a=unit('scale',1,0,3)
    h.simLoot=new Set([1,1,2,3])
    fireT(a);eq(500-h.hp,30,'scale cap III A');eq(500-n.hp,15,'scale wave')
    h.immune=true;fireT(a);eq(score(89),1,'immune no toll')
    const b=unit('scale',1,0,3,'B');b.simEntrant=n
    check(!T.wanted(b)&&T.wanted(b),'first empty crossing')
    n.simLoot=new Set([1]);fireT(b);eq(n.fear,12,'charged III B')
  }
  {
    const {hero,unit,M,T,score,fl}=world()
    const h=hero(), caster=hero(2), m=unit('scribe',0,0,3)
    M.setup();M.heal(h,0,caster);m.down=true;M.heal(h,30,caster)
    eq(score(9),0,'unavailable scribe');m.down=false;M.heal(h,80,caster)
    eq(h.fear,24,'scribe cap');eq(caster.fear,12,'witness');eq(score(156),36,'witness totals')
    fl.time+=5.99;M.heal(h,50,caster);eq(score(9),1,'blocked during cooldown')
    fl.time+=.02;M.heal(h,8);eq(score(9),2,'cooldown ended')
    m.branch='B';m.disabled=true;T.sip(h);check(!h.markedUntil,'disabled mark')
    m.disabled=false;T.sip(h);eq(h.markedUntil,fl.time+3,'potion mark')
  }
  {
    const {hero,unit,fireT,T,advance}=world()
    const h=hero(), n=hero(2), a=unit('still',1,0,3)
    h.wetUntil=6;T.advance(a);h.wetUntil=-1;advance(a,.2);advance(a,2)
    check(!T.wanted(a),'consumed wet cannot vaporise')
    h.wetUntil=8;advance(a,.1);advance(a,2);fireT(a);h.tx=3;advance(a,.41)
    eq(a.cd,5,'miss shortens cooldown')
    a.branch='B';h.tx=1;a.simVapor=h;fireT(a);advance(a,.41)
    eq(500-h.hp,23,'still target');eq(500-n.hp,10,'still neighbour')
  }
  // Check counters through both registration paths. Each scenario starts
  // with no credit for a neutral event, then supplies a qualifying signal.
  const covered=new Set()
  function exercise(indices,sequence){
    const w=world(),h=w.hero(), b=w.hero(2)
    const {fl,ev,book,score,step,settle,watch,unit,enabled}=w
    const hits=(type,o=h,it={},info={})=>ev(type,o,it,'hit',1,{loss:1,before:10,monster:!!MONSTERS[type],...info})
    const fear=(type,o=h,it={},info={})=>ev(type,o,it,'fear',1,info)
    const effect=(type,o=h,it={},info={})=>ev(type,o,it,'effect',1,info)
    const state=(type,s,o=h,it={})=>ev(type,o,it,'state:'+s)
    const loot=type=>ev(type,h,{},'loot')
    const enter=(o=h,r=0)=>{fl.rooms[r]??={};o.room=r;step(o,r,true)}
    const room=fl.rooms[0], tick=()=>{fl.time+=1}
    const jobs=[];w.career(jobs)
    const tests=indices.map(i=>{
      const row=w.rows.find(r=>r.idx===i)
      const board=w.board.find(a=>a[0]===row.id)
      const counters=board?[board[6]]:row.goals.map((_,k)=>jobs.find(j=>j.id==='c_'+row.id+(row.goals.length===1?([148,150,153].includes(i)?'_solo':''):'_'+(k+1)))?.count).filter(Boolean)
      check(counters.length===row.goals.length,'registered stages '+i)
      return {i,counters,career:!board}
    })
    ev('spikes',h,{},'hit',0)
    for(const {i,counters} of tests)check(!score(i)&&counters.every(f=>!f()),'false credit '+i)
    sequence({w,h,b,fl,room,hits,fear,effect,state,loot,ev,enter,step,settle,watch,unit,enabled,tick,book})
    for(const {i,counters,career} of tests){
      const counted=score(i)>0&&counters.every(f=>f()===score(i))
      check(counted,'missing signal '+i)
      if(!covered.has(i)&&counted){
        counts.events++;if(career)counts.career++
        covered.add(i)
      }
    }
  }
  for(const [type,indices] of Object.entries({
    threshold:[5],hive:[6,170],armadillo:[7,77],press:[18],wick:[21],grate:[22,163],ampoule:[23],vulture:[28],
    briar:[29],badger:[30],sling:[31],mimic:[44],salamander:[52],still:[59],maw:[88],scribe:[90],drummer:[85]
  }))exercise(indices,({hits})=>hits(type))
  for(const [type,indices] of Object.entries({
    maw:[8,173],scale:[9,89,133],bellows:[12],threshold:[14],harpoon:[17,127],stocks:[19],brand:[20],
    still:[24],drummer:[32],inkwell:[33],purse:[35],forgery:[36],r_vertigo:[42],knobless:[46],wick:[54],
    ampoule:[58],jelly:[60],censer:[71],spider:[74],briar:[78],badger:[79],bellkeeper:[82],charcoal:[147],
    armadillo:[149],vulture:[152]
  }))exercise(indices,({effect})=>effect(type))
  for(const [type,indices] of Object.entries({knocker:[25],banshee:[26,151],censer:[27],chalice:[34,176]}))
    exercise(indices,({fear})=>fear(type))
  exercise([0,1,2,3,10,11],({fear,hits,effect})=>{fear('creak');hits('archer');hits('goblin');effect('gate');effect('cage');hits('spikes');hits('fire');effect('bellows')})
  exercise([4,56,144],({state,effect})=>{state('toad','wet');effect('toad')})
  exercise([13],({h,unit,w,fl})=>{const m=unit('homunculus');h.frostUntil=9;w.M.setup();w.M.tick(m);fl.time+=.4;w.M.tick(m)})
  exercise([15],({hits})=>{hits('rats');hits('hive')})
  exercise([16],({h,effect})=>{effect('maw',h,{},{ally:'m8'});effect('imp',h,{denId:8})})
  exercise([37,38,39,40,114,115,116,117,118,120,121,138,139,140,184,185,186,189],({hits,fear,state,effect,room,b})=>{
    room.rk='burrow';hits('badger');room.rk='kiln';hits('bellows');room.rk='vivarium';hits('toad')
    room.rk='court';effect('scale');room.rk='bats';hits('rats');room.rk='spider';state('web','slow')
    room.rk='nursery';fear('creak');room.rk='lab';state('flood','wet');room.rk='forge';hits('fire');hits('grate')
    room.rk='ossuary';fear('bones');room.rk='graveyard';fear('bell');room.rk='haunt';fear('ghost')
    room.rk='abyssgate';hits('demon');hits('demon',b);room.rk='armory';hits('spikes');room.rk='prison';effect('cage')
  })
  exercise([41,47,103,141],({enabled,h,room,enter,step})=>{
    enabled.add('falsetracks');room.rt='ash';h.lost=true;h.fdLostUntil=7
    enter();step(h,0,false);step(h,0,false);room.rt='fog';enter();step(h,0,false)
  })
  exercise([43,49,55,57,81,91,194],({hits,b})=>{
    for(const type of ['pendulum','powder','grate','homunculus','sapper','demon','press']){hits(type);hits(type,b)}
  })
  exercise([45],({h,hits,enter})=>{h.x=1;h.y=0;hits('pushfloor',h,{x:1,y:0});enter()})
  exercise([48,213],({hits,fl,h})=>{h.crystal=true;fl.stats.crystalSaved=true;hits('returngate');hits('archer')})
  exercise([50,168],({hits,enter,fear})=>{enter();hits('tar');fear('censer')})
  exercise([51,161],({hits,h})=>hits('bellows',h,{x:4,y:0}))
  exercise([53,65,165,210],({hits,fear,effect,tick})=>{
    for(let i=0;i<2;i++){hits('charcoal');fear('banshee');hits('still');effect('badger');tick()}
  })
  exercise([61,69,169],({hits,fear,state,h,b})=>{h.wetUntil=b.wetUntil=8;hits('stormjar');hits('stormjar',b);fear('bell');fear('bell',b);state('leeches','bleed')})
  exercise([62,63,67,68,73,86,92,206],({fear,hits,effect,state,h})=>{
    h.state='rest';for(const t of ['ghost','mirror','shade','mara','eyes','bones','mourner','bats','chalice'])fear(t)
    state('zombie','infected');hits('spider');state('siren','seduced');effect('inkwell')
  })
  exercise([64,192],({effect,fear,h})=>{effect('sling');fear('knocker',h,{},{delayed:true})})
  exercise([66],({unit,w})=>{const it=unit('threshold');it.simLoaded=true;it.loadedBy399='skeleton';w.fireT(it)})
  exercise([70,100,119],({unit,enter,room,settle})=>{room.rk='graveyard';enter();const m=unit('skeleton');m.v8Raised399=m.brought399=6;settle()})
  exercise([72,153],({h,hits})=>{h.hp=0;h.foe={};hits('vulture')})
  exercise([75],({state})=>state('leeches','bleed'))
  exercise([76],({hits,tick,h})=>{const it={v8Fire399:1};for(let k=0;k<3;k++){hits('hive',h,it);tick()}})
  exercise([80,83,132],({hits,effect,h})=>{effect('shaman',h,{denId:1});effect('shaman',h,{denId:2});hits('sapper',h,{warlord:1.2})})
  exercise([84,172],({effect,h})=>{effect('sling',h,{},{multiple:true});effect('sling',h,{},{multiple:false})})
  exercise([87],({h,hits})=>{h.fleeing=true;hits('hound')})
  exercise([93,94,96,97,98,99,126,134],({h,loot,effect,hits})=>{
    h.hp=100;for(const t of ['lpotion','loot2','loot3','bait','heavychest','lcursed'])loot(t)
    effect('purse');effect('forgery');hits('scribe')
  })
  exercise([95,104,109,124,135],({room,enabled,enter,h,b})=>{
    h.relicRoom399=0;room.doors=[{secret:true},{a:undefined}];for(const k of ['fortify','decoy','falseidol'])enabled.add(k)
    enter();enter(b)
  })
  exercise([101,102],({w,fl,enabled})=>{enabled.add('decoy');fl.objects.set(key(0,0),{kind:'crate'});w.trap({type:'spikes',x:0,y:0},[])})
  exercise([105,110,111,112,137],({enabled,fear,hits,state})=>{
    for(const t of ['brokenbanner','rune','acid','stalealembic'])enabled.add(t)
    fear('bones');hits('spikes');hits('arrows');state('miasma','poison')
  })
  exercise([106,107,108,113,123,136],({w,room,enabled,enter,h,fl,watch})=>{
    for(const t of ['shackles','veil','altar','howl'])enabled.add(t)
    h.hp=100;room.rt='haven';enter();fl.time+=7;watch(.2);enter(h,1);w.leave(h)
  })
  exercise([122],({w,h})=>w.addFear(h,8,null,'echo'))
  exercise([125,128,131],({effect,hits,fear})=>{effect('stocks');effect('brand');hits('wick');hits('grate');hits('vulture');fear('censer')})
  exercise([129,130],({state,fear,h,b,fl,watch,hits})=>{
    b.tx=9;state('flood','wet');watch(.1);hits('ampoule');fear('banshee');fl.time+=2.1;watch(.2)
  })
  exercise([142,143,178],({room,loot,enter,effect,fear})=>{
    room.rt='vault';loot('loot');room.rt='gears';enter();effect('r_ash');effect('r_vertigo');fear('r_vertigo')
  })
  exercise([145,146,158,164,171],({h,hits,effect})=>{h.hp=0;hits('salamander');hits('homunculus');hits('press');effect('ampoule');effect('briar')})
  exercise([148,154,187,212],({hits,room,unit,h,b,settle,tick})=>{
    const coal=unit('charcoal'),badger=unit('badger',1),rats=unit('rats',2),gob=unit('goblin',3),og=unit('ogre',4)
    h.hp=0;hits('charcoal',h,coal);h.hp=100;for(let i=0;i<3;i++){hits('badger',h,badger);tick()}
    hits('rats',h,rats);hits('rats',b,rats);room.rk='goblin';hits('goblin',h,gob);room.rk='ogre';hits('ogre',h,og);settle()
  })
  exercise([150,211],({h,hits})=>{hits('armadillo',h,{unrolled399:6});hits('skeleton',h,{reN:1})})
  exercise([155,209],({h,effect})=>{effect('drummer',h,{},{ally:1});effect('drummer',h,{},{ally:2,fatal:true})})
  exercise([156,182],({h,room,fear,hits})=>{room.rk='court';hits('scribe');fear('scribe',h,{},{debt:true})})
  exercise([157],({h,hits,effect})=>{effect('harpoon');hits('goblin',h,{},{impact399:'melee'})})
  exercise([159],({h,enter,watch})=>{enter();h.simBrace=8;h.nx=2;watch(.2)})
  exercise([160,175,193,195],({h,effect,fear})=>{
    fear('chalice');effect('brand',h,{},{returned:true});effect('inkwell');effect('inkwell',h,{},{drank:true,had:true});effect('scale',h,{},{charged:true})
  })
  exercise([162,174,177],({h,b,effect})=>{effect('wick');effect('wick',b);effect('scale',h,{},{items:2,charged:true});effect('purse');effect('forgery')})
  exercise([166,180,188],({room,ev,fear,h})=>{room.rk='gallery';fear('portrait');room.rk='haunt';ev('knocker',h,{},'panic');room.rk='kiln';ev('banshee',h,{},'panic')})
  exercise([167],({h,hits})=>{h.enteredRoom=0;hits('threshold');h.enteredRoom=1;hits('threshold')})
  exercise([179,181],({room,h,b,hits,state,effect})=>{
    room.rk='burrow';effect('badger',h,{},{guarded:true});hits('badger')
    room.rk='vivarium';state('toad','wet');state('toad','wet',b)
  })
  exercise([183,201,205],({h,enter,fear})=>{enter();h.inv=[{found399:h.id,wave:6}];fear('creak',h,{x:1,y:0});fear('creak',h,{x:2,y:0});fear('portrait')})
  exercise([190],({h,unit,hits,tick,w})=>{
    const it=unit('hive');it.v8Fire399=3;h.simBrace=5
    w.T.advance(it);hits('hive',h,it);tick();hits('hive',h,it)
  })
  exercise([191,196,197],({h,effect,hits,enter})=>{
    effect('ampoule');effect('briar');hits('grate');hits('still')
    enter();h.burnBy='fire';h.burnUntil=8;enter(h,1)
  })
  exercise([198,199,200,202,203,204],({h,b,state,fear,effect,hits})=>{
    for(const x of [h,b]){state('oilslick','oiled',x);effect('fire',x);state('flood','wet',x);fear('bones',x)}
    b.wetUntil=8;hits('bolt',b,{},{primary:false});h.hp=0;hits('bolt',h,{},{primary:true})
  })
  exercise([207,208],({h,hits,state,effect})=>{state('snare','root');h.rootUntil=8;hits('arrows');effect('gate');effect('alarmplate')})
  check(covered.size===214,'uncovered counters '+Array.from({length:214},(_,i)=>i).filter(i=>!covered.has(i)))
  /*MORE_TESTS*/
  counts.cards=tested.size
  check(counts.cards===43,'missing '+cards.filter(c=>!tested.has(c.id)).map(c=>c.id))
  return {counts,failures}
}
async function main(){
  let html=fs.readFileSync(process.argv[2],'utf8')
  if(process.argv.includes('--patch'))html=require('../conditions11.cjs')(html)
  function part(a,b){
    const i=html.indexOf(a), j=html.indexOf(b,i+a.length)
    if(i<0||j<i)throw Error('Missing '+a)
    return html.slice(i,j)
  }
  const game=[
    part('const c399=(function support399(specs){','\n})([').replace('return {available,id,fear,','return {canOffer,available,id,fear,')+'\n})([]);',
    part('const labB399=o=>','  function areaOf(it)'),
    part('const simM399=','  function monstersTick(dt)'),
    part('function simNext399(h,r=','function simRange399(h,r)'),
    part('const additions399=(function register399','  const YD_CAREER = (').replace('return {board,career,priority}', 'return {board,career,priority,rows:rotating.concat(permanent)}'),
    'function leave(h){'+part('if(!h.crystal){const old=v8Book().heroes[h.id];','h.fled = true; h.bubble = null; fl.stats.escaped++;')+'}',
    part('function guardMonster(m, dmg, by) {','function archerTarget('),
    part('function hurtMonster(m, dmg, by, powerApplied=false',' ydMonsterHit(m, dmg, by);')+'}'
  ].join('\n')
  const ink=part('function addFear(h, amt, attr, src, dtp) {','    if (h.dead || h.fled || amt <= 0').split('dtp) {')[1]
  const source=checks.toString().replace('/*GAME_RULES*/',()=>game).replace('/*INK_BONUS*/',()=>ink)
  html=once(html,'  const yatd = { longDoc:','window.conditions11='+source+';\n  const yatd = { longDoc:')
  html=once(html,'  function frame(now) {','  function frame(now) {return;')
  const {output}=await probe(html,p=>p.evaluate(()=>window.conditions11()))
  console.log(JSON.stringify(output,null,2))
  if(output.failures.length)process.exitCode=1
}
main().catch(e=>{console.error(e.stack.slice(0,1200));process.exitCode=1})
