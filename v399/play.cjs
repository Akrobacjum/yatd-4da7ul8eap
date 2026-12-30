
'use strict'
module.exports=html=>require('./patch.cjs')(html,({put,span,after,before,all})=>{
 // Use a serialized clock on the floor, isolate random draws in each synchronous
 // simulation step from the canvas and UI. In-progress 398 battles keep old timing.
 before('  function step(dt) {',`  function advance399(dt){
    if(fl.battleSeed399==null){const n=Math.ceil(dt/.05);for(let i=0;i<n&&fl.phase==='raid';i++)step(dt/n);return n}
    const floor=fl,base=Math.random;
    let n=0,credit=(floor.stepCredit399||0)+dt*60;
    Math.random=()=>{
      let v=floor.battleSeed399=(floor.battleSeed399+0x6d2b79f5)>>>0;
      v=Math.imul(v^v>>>15,v|1);v^=v+Math.imul(v^v>>>7,v|61);
      return ((v^v>>>14)>>>0)/4294967296
    };
    try{
      while(credit>=1-1e-8&&fl===floor&&floor.phase==='raid'&&floor.ending==null){
        credit--;floor.stepCredit399=Math.max(0,credit);step(1/60);n++;
        if(paused||modalOpen)break
      }
    }finally{Math.random=base;floor.stepCredit399=Math.max(0,credit%1)}
    return n
  }
`)
 after(`entryVoice399 = {floor:fl,anchor:null};`,`fl.battleSeed399=(Math.random()*4294967296)>>>0;fl.stepCredit399=0;`)
 span('const n = Math.ceil(dt / 0.05), s0 = performance.now();','FRAME.sim = performance.now() - s0;',`const s0 = performance.now(),n=advance399(dt);
        `)
 before('  function heroExit(h) {',`  function fearCap399(h){
    return Math.max(1,(h.courage||1)*(fl?.fearless?130:100)*(h.trait==='hothead'?110:100)/10000)
  }
  function fearRatio399(h){ return clamp((h.fear||0)/fearCap399(h),0,1) }
  function fearStep399(f){return f>=1?YD_RING_STEPS:Math.min(YD_RING_STEPS-1,ydRingStep(f))}
  function why399(h){
    if(h.crystal)return 'heart';
    if(h.fleeing)return h.scare399||'fear';
    if(fl.exhausted||h.homeRun)return 'timeout';
    if(h.goHome)return h.intent399||'decision';
    if(h.escort||planOf(h)==='escape')return 'escort';
    if(planOf(h)==='leave')return fl.party.decision399||'patience';
    if(planOf(h)==='flee')return 'withdrawal';
    return null
  }
`)
 put("const lim = h.courage * (fl.fearless ? 1.3 : 1) * (h.trait === 'hothead' ? 1.1 : 1);","const lim = fearCap399(h);")
 put("Math.round(100 * clamp(h.fear / h.courage, 0, 1))","Math.floor(100 * fearRatio399(h))")
 put("clamp(a.fear / (a.courage * (fl.fearless ? 1.3 : 1)), 0, 1)","fearRatio399(a)")
 put("H.top = Math.max(H.top, h.fear / h.courage);","H.top = Math.max(H.top,fearRatio399(h));")
 put("meter('fear',L('Strach','Fear'),hero.fear,hero.courage);",`meter('fear',L('Strach','Fear'),hero.fear,fearCap399(hero));
    if(fearRatio399(hero)>=1&&!hero.fleeing)meters.lastChild.title=L('Próg osiągnięty, ucieczka wstrzymana','Threshold reached, flight blocked');`)
 put("const v=Math.max(0,Math.ceil(n||0)),row=el('div','hs-meter '+key);","const v=Math.max(0,key==='fear'?Math.floor(n||0):Math.ceil(n||0)),row=el('div','hs-meter '+key);")
 put("v+' / '+Math.round(max)),track);","v+' / '+(key==='fear'?Math.ceil(max):Math.round(max))),track);")
 put('if (h.fear >= h.courage && !h.fleeing && !h.crystal) startFlee(h);','if (h.fear >= fearCap399(h) && !h.fleeing && !h.crystal) startFlee(h);')
 put("const fear=clamp(a.fear/max(1,a.courage||1),0,1);",`const fear=clamp(a.fear/max(1,a.fearCap399||(a.courage||1)*(a.trait==='hothead'?110:100)/100),0,1);`)
 put("ydRingStep(fear), 2]]","fearStep399(fear), 2]]")
 put("ydRingStep(fear),2]);","fear>=1?YD_RING_STEPS:Math.min(YD_RING_STEPS-1,ydRingStep(fear)),2]);")
 span("    if (!h.crystal && fl.time < h.panicUntil) { h.fleeing = true;", "    h.fled = true; h.bubble = null;",`    const reason399=why399(h);
    if(!reason399){h.intent=null;h.needPlan=true;h.path=[];return}
    const ex=h.exit399={cause:reason399,route:h.intent,plan:planOf(h),at:fl.time,x:h.x,y:h.y,threshold:fearCap399(h),fear:h.fear,leader:fl.party.leaderId,id:h.id};
    (fl.stats.exits399??=[]).push(ex);
    tl('exit399',h.id,reason399,Math.floor(h.fear),ex.threshold);
`)
 put("function startFlee(h) {",`function startFlee(h,why='fear') {
    if(h.dead||h.fled||h.fleeing||nemHold(h))return;
    if(why==='fear'&&h.fear<fearCap399(h))return;
    h.scare399=why;`)
 put("if (!h.fleeing) startFlee(h);","if (!h.fleeing&&h.fear>=fearCap399(h)) startFlee(h);")
 put("if (!h.fleeing && !h.dead) startFlee(h);","if (!h.fleeing && !h.dead&&h.fear>=fearCap399(h)) startFlee(h);")
 // A gathering order cannot promote a group to individually scared heroes.
 span('  function partyFlee() {','  function crystalReturns(h) {',`  function rally399(L,room){
    const P=fl.party;
    P.plan='retreat';P.retreatRoom=room;P.restSince=-1;P.restScouted=false;P.detour=null;
    P.rally399={leader:L.id,best:1e9,at:fl.time,retries:0};
    for(const o of groupOf(L))if(!o.fleeing&&!o.crystal&&!o.goHome&&!o.lost){
      o.plan='retreat';o.needPlan=true;
    }
  }
  function resumeMarch399(P){
    P.rally399=null;P.plan=heartP()?'assault':'explore';P.retreatLock=fl.time+15;P.restSince=-1;P.restScouted=false;
    for(const h of alive())if(h.plan==='retreat'||h.intent==='retreat'){
      if(h.state==='rest')h.state='walk';
      h.plan=P.plan;h.restAt=-1;h.needPlan=true;h.path=[]
    }
  }
  function checkRest399(L,P){
    const r=fl.rooms[P.retreatRoom],state=P.rally399??={leader:L.id,best:1e9,at:fl.time,retries:0};
    if(L.fleeing||L.goHome||L.crystal||P.council||fl.exhausted||!r||state.leader!==L.id||!safeRoom399(r,L)){
      resumeMarch399(P);return false
    }
    const distance=Math.min(...r.tiles.map(([x,y])=>Math.abs(x-L.tx)+Math.abs(y-L.ty)));
    if(distance<state.best){state.best=distance;state.at=fl.time}
    if(P.restSince<0&&fl.time-state.at>=8){
      if(state.retries++>=1){resumeMarch399(P);return false}
      state.at=fl.time;state.best=1e9;const room=safestRoom(L);
      if(room<0){resumeMarch399(P);return false}
      P.retreatRoom=room;replanAll()
    }
    return true
  }
  function safeRoom399(r,L){
    if(!r||!r.seen||r.kind!=='room'||r.id===fl.heart.room||['swamp','ice','heat'].includes(r.rt))return false;
    for(const [x,y] of r.tiles){
      const it=fl.items.get(key(x,y));
      if(it&&!it.disabled&&((MONSTERS[it.type]&&it.hp>0)||(LOOKS_TRAP(it.type)&&it.detected)))return false;
    }
    return r.tiles.some(([x,y])=>!isExitTile(x,y)&&fl.danger[y*WW+x]<.4&&standOk(L,x,y))
  }
  function partyFlee() {
    const P=fl.party,L=leader();
    if(!L||goingOut()||P.plan==='retreat'||P.council||fl.exhausted||fl.fearless||fl.time<(P.retreatLock||0)||omenK(run.wave,'noRest'))return;
    if(L.fleeing||L.goHome||L.crystal)return;
    const room=safestRoom(L);
    if(room<0){P.retreatLock=fl.time+15;return}
    rally399(L,room);fl.stats.retreats++;partySay('retreat',3,L);replanAll()
  }
`)
 put("if (r.kind !== 'room' || !r.seen || r.id === fl.heart.room || r.rt === 'swamp' || r.rt === 'ice' || r.rt === 'heat') return;","if (!safeRoom399(r,from)) return;")
 put("P.plan = 'retreat'; P.retreatRoom = room; P.restSince = -1; P.restScouted = false; fl.stats.retreats++;","rally399(L,room); fl.stats.retreats++;")
 put("if (P.restSince < 0 && crew.some(h => h.state === 'rest'))",`if(!checkRest399(L,P))return;
      if (P.restSince < 0 && L.state==='rest' && roomOf(L.tx,L.ty)===P.retreatRoom && crew.filter(o=>!o.fleeing&&!o.lost&&!o.goHome&&o.state==='rest'&&roomOf(o.tx,o.ty)===P.retreatRoom).length>=Math.ceil(grp.filter(o=>!o.fleeing&&!o.goHome).length/2))`)
 put("if ((avgHp >= 0.7 && (restT >= 10 || (P.restSince < 0 && avgHp >= 0.85))) || restT > 26) {","if ((avgHp >= 0.7 && restT >= 10) || restT >= 26) {")
 put("P.plan = heartP() ? 'assault' : 'explore'; P.retreatLock = fl.time + 15; P.restSince = -1; P.restScouted = false;","resumeMarch399(P);")
 before("partySay('restDone', 2, L);","fl.simResumed=true; ")
 put("spots = R.tiles.filter(t => standOk(h, t[0], t[1]) && !heroBlock(h, t[0], t[1]))","spots = R.tiles.filter(t => !isExitTile(...t)&&fl.danger[t[1]*WW+t[0]]<.4&&standOk(h, t[0], t[1]) && !heroBlock(h, t[0], t[1]))")
 put("roomOf(h.tx, h.ty) === P.retreatRoom && (standOk(h, h.x, h.y) || !spots.length)","roomOf(h.tx, h.ty) === P.retreatRoom && !isExitTile(h.x,h.y)&&standOk(h,h.x,h.y)&&fl.danger[h.y*WW+h.x]<.4")
 put("(spots.length ? spots : R.tiles.filter(t => walkable(t[0], t[1])))","(spots.length ? spots : R.tiles.filter(t => !isExitTile(...t)&&fl.danger[t[1]*WW+t[0]]<.4&&walkable(t[0], t[1])))")
 after("h.crystal = false; P.carrierId = -1; fl.stats.crystalSaved++;",`
    P.plan='explore';P.steal=0;
    for(const o of alive()){
      if(o.escort||o.plan==='escape'||o.intent==='escort'||o.intent==='carry'){
        o.escort=false;o.plan=null;o.intent=null;o.needPlan=true;o.path=[]
      }
    }`)
 put("goHome(leader()); fl.stats.mutinyHomes", "partyFlee(); fl.stats.mutinyHomes")
 put("goHome(null); setHint(LL('Narada:", "P.decision399='council';goHome(null); setHint(LL('Narada:")
 after("let res = votes.get(L); opts.forEach(k => { if ((tally[k] || 0) > (tally[res] || 0)) res = k; });",`
      if(res==='home'&&alive().length>1&&g.filter(o=>votes.get(o)==='home').length<2){
        if(opts.includes('more'))res='more';
        else if(opts.includes('storm'))res='storm';
        else{P.decision399='patience';goHome(L);return}
      }`)
 put('o.goHome = true; o.split = false;',`o.intent399='council';o.goHome = true; o.split = false;`)
 put('h.goHome = true; h.split = false;',`h.intent399='loot';h.goHome = true; h.split = false;`)
 put('h.goHome=true; h.needPlan=true; P.sentHome38=h.id+1; chatter39.note(h,plan);',`if(P.plan!=='retreat'&&fl.time>(P.retreatLock||0))partyFlee();`)
 before("  function feedHeart() {",`  function balance399(n,expense=0){
    const need=hungerNeed(n),fed=fl.phase!=='build'&&run.wave===n?Math.min(need,fl.fed||0):0;
    const purse=Math.max(0,fl.essence-expense),rate=mods.stoneHeart?.75:1;
    const want=Math.max(0,need-fed)*rate,pay=Math.min(want,purse),missing=want-pay;
    return {need,fed,want,purse,pay,missing,earn:Math.max(0,Math.ceil((missing/rate-1e-9)*100)/100),remaining:purse-pay}
  }
  function forecast399(n,expense=0){
    const a=balance399(n,expense);
    return L('Sakiewka ','Purse ')+Math.floor(a.purse*100+1e-7)/100+' E · '+(a.earn?L('Do zdobycia ','Earn ')+a.earn+' E':L('Głód pokryty','Hunger covered'))
  }
`)
 put('const short = need - fl.fed, want = short * (mods.stoneHeart ? 0.75 : 1), pay = Math.min(Math.max(0, fl.essence), want);','const {want,pay,remaining}=balance399(run.wave);h.purseAfter399=remaining;h.exactPaid399=pay;h.exactFed399=fl.fed;')
 put('h.fedWave = fl.fed >= need - 0.001;', 'h.fedWave = fl.fed >= need - 1e-9;')
 put('if (pay >= want - 1e-6) {','if (pay >= want - 1e-9) {')
 put("ok = !!need && fed >= need - 0.001;",`ok = !!need && (fed >= need - 1e-9||fl.phase==='summary'&&!!fl.hunger?.fed);`)
 put("const row = $('#h-hrow'), k = (run.oneHeart ?",`const budget399=balance399(run.wave);
      const row = $('#h-hrow'), k = budget399.earn+'|'+(run.oneHeart ?`)
 put("(risk&&!inW?'⚠ ':'')+L('Głód ','Hunger ')+(inW?Math.floor(fed)+'/':'')+need);",`(risk&&!inW?'⚠ ':'')+L('Głód ','Hunger ')+(inW?Math.floor(fed)+'/':'')+need+(!inW&&budget399.earn?L(' · brak ',' · short ')+budget399.earn:''));
        if(need&&fl.phase!=='summary')row.title+=' '+forecast399(run.wave);`)
 after("const n = build ? run.wave : fl.phase === 'summary' ? run.wave + 1 : run.wave, P = hungerParts(n), need = hungerNeed(n);",`
    card.appendChild(el('div','note',forecast399(n)));`)
 after(`const left = ofiaraLeft(), done = run.ofiaraW === run.wave ? run.ofiaraN : 0;`,`
      for(const gift of new Set([Math.min(left,10),left]))if(gift>0)
        card.appendChild(el('div','note',L('Po Ofierze ','After offering ')+gift+' E · '+forecast399(n,gift)+' · '+L('Nasycenie ','Satiety ')+sat+' → '+(sat+gift)+' / '+s1));`)
})

