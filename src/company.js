  const ydCoNature=h=>h&&typeof ydNature38==='function'?ydNature38(h):h?.trait;
  const ydCoMotive=h=>h&&typeof ydMotive38==='function'?ydMotive38(h):h?.wish;
  // 0.38. A directed social graph, scoped to this run. Scores and identifiers of
  // remembered events travel between waves. Never serialize a hero, room or item pointer.
  // The first regular expedition can make promises and witness events.
  // Keep the later tactical AI, rival camps and class abilities on wave 2+.
  const ydCoSocial38=()=>!!(run&&(run.wave>1||!run.daily)&&!run.tutorial&&fl?.phase==='raid'&&fl.party);
  const ydCoOn=()=>ydCoSocial38()&&run.wave>1;
  const ydCoLive = a => !!a && !a.dead && !a.fled && !a.gone;
  const ydCoKey = a => a.person38 || a.entry?.person38 || ('w' + run.wave + 'h' + a.id);
  const ydCoKin = (a,b) => a.bond?.id === b.id && a.bond.type === 'sibling' || b.bond?.id === a.id && b.bond.type === 'sibling';
  const ydCoStats = key => { fl.stats[key] = (fl.stats[key] || 0) + 1; };
  const ydCoEdge = (a,b) => ydCoKey(a) + ':' + ydCoKey(b);
  function ydRelation38(a,b) {
    if (!a || !b || a === b || !run || a.id == null || b.id == null) return {like:0, trust:0};
    const key = ydCoEdge(a,b), map = run.relations38 ||= {};
    if (!map[key]) {
      const pair = a.bond?.id === b.id ? a.bond.type : null;
      const [like,trust] = ({sibling:[56,53], friend:[43,39], rival:[-37,-24], mentor:[27,46]})[pair] || [0,0];
      map[key] = {like,trust, kin:ydCoKin(a,b),why:pair||'', last:run.wave};
    }
    return map[key];
  }
  const ydCoLove = r => r.like >= 63 && r.trust >= 25 && !r.kin;
  const ydCoSpite = r => r.like <= -50 && r.trust < -20;
  const ydCoReason = {
    pact:['umowa po powrocie','a return pact'], meal:['wspólny posiłek','a shared meal'], record:['wpis w kronice','a chronicle entry'],
    sibling:['rodzeństwo','siblings'], friend:['przyjaźń','friendship'], rival:['rywalizacja','rivalry'], mentor:['nauka','training'],
    rescue:['ratunek z klatki','cage rescue'], aid:['podana mikstura','a shared potion'], first:['pchnięcie w pułapkę','sent into a trap'],
    theft:['spór o łup','contested loot'], body:['ograbienie zwłok','grave robbery'], bet:['przegrany zakład','a lost bet'],
    gift:['prezent','a gift'], fled:['ucieczka z walki','desertion'], fight:['pojedynek','a duel'], lie:['kłamstwo','a lie'],
    split:['spór o drogę','a fork in the road'], peace:['rozejm','a truce'], joke:['wspólny żart','a shared joke'],
    guard:['osłona','cover'], insult:['zniewaga','an insult'], love:['wyznanie','a confession'], secret:['wspólny sekret','a secret']
  };
  function ydCoShift(a,b,like,trust,why,quiet=false) {
    if (!ydCoSocial38() || !a || !b || a===b) return;
    const r = ydRelation38(a,b), start = r.like, P = fl.party;
    r.like = clamp(r.like + like,-100,100);
    r.trust = clamp(r.trust + trust,-100,100);
    r.why = why; r.last = run.wave;
    if(r.kin!==undefined)(r.facts||={})[why]=run.wave;
    if (why === 'rescue') r.debt = true;
    if (why === 'aid' || why === 'gift') a.cover38 = {id:b.id,room:a.room,until:fl.time+25};
    if (why === 'first') a.revenge38 = b.id;
    if (why === 'bet') a.rematch38 = b.id;
    if (like < -8) {
      P.strain38 = clamp((P.strain38 || 0) + 5 - like / 2,0,100);
      a.offended38 = {id:b.id,at:fl.time,why,room:a.room};
      if (a.mood) a.mood.anger = Math.min(100,a.mood.anger + 12);
    } else if (like >= 10) P.strain38 = Math.max(0,(P.strain38 || 0) - 5);
    if (why === 'peace' && a.offended38?.id === b.id) a.offended38 = null;
    if(why==='rescue'||why==='aid'&&like>=20)ydOweHelp38(a,b);
    ydCoStats('relationChanges38');
    if (!quiet && ydCoLive(a) && fl.time >= (a.affectAt38||0) && Math.abs(r.like-start) >= 8) {
      a.affectAt38 = fl.time + 4;
      ydGesture38(a,like < 0 ? (start>=35?'💔':'☁') : ydCoLove(r)?'♥':'🤝',b);
    }
    a.rethink38 = true;
  }
  function ydCoCanHelp(a,b) {
    if(a.refuse38===b.id&&caged(b))return false;
    if (!ydCoSocial38()) return true;
    const r = ydRelation38(a,b);
    return !ydCoSpite(r) && (r.like > -24 || b.hp < .18*b.max || !!r.debt);
  }
  function ydCoProtector(h) {
    if (!ydCoSocial38() || h.crystal || !ydCoLive(h) || !h.guard38) return 1;
    const friend = byId(h.guard38.id);
    if (fl.time > h.guard38.until || !ydCoLive(friend) || caged(friend) || !canSee(friend,h) || hdist(friend,h)>2.6) return 1;
    for(const x of fl.party.threads38||[])if(x.kind==='meal' && x.a===h.id && x.b===friend.id && x.stage===2 && x.promise) x.paid=true;
    if(!h.guard38.repayment)ydOweHelp38(h,friend);
    tacticalCue(friend,'block'); h.guard38 = null; ydCoShift(h,friend,12,16,'guard');
    return .82;
  }
  function ydCoClosest(h,leader) {
    if (!ydCoOn() || !leader) return null;
    let best = null, max = 32;
    for (const o of alive()) {
      if (o===h || o.split || inG2(h)!==inG2(o) || !canSee(h,o) || hdist(o,leader)>5 || hdist(o,h)>6 || !calmFor(o)) continue;
      const r=ydRelation38(h,o);
      // A chain always points to the leader or a lower ID. Friends cannot
      // decide to follow each other in circles while the rest move on.
      if ((o===leader || o.id<h.id) && r.like>max) { best=o; max=r.like; }
    }
    return best;
  }
  function ydCoPanic(h,B) {
    if (ydCoOn() && !h.crystal && !h.homeRun) {
      const love = alive().find(o=>o!==h && !exiting(o) && ydCryTile38(h,o)>=0 && ydCoLove(ydRelation38(h,o)) && !panicking(o));
      if (love && B().dist[ydCryTile38(h,love)]>1) return ydCryTile38(h,love);
    }
    return h.fleeing ? null : randomKnownFar(h);
  }
  const ydCoPlans = {
    rush:['Szturm','Assault'], flank:['Okrążenie','Flank'], careful:['Rozbrajanie','Disarm'], loot:['Najpierw łup','Loot first'],
    scout:['Zwiad','Scout'], bait:['Przynęta','Decoy'], rest:['Odpoczynek','Rest'], cover:['Osłona','Cover'],
    keep:['Wynoszę łup','Secure loot'], leave:['Odwrót','Retreat']
  };
  const ydCoReasons = {
    wounds:['ledwo stoję','barely standing'], fear:['boję się','too scared'], company:['jest nas dość','enough allies'],
    route:['znam drogę','I know the way'], rival:['idę osobno','going alone'], time:['mało czasu','time is short'],
    traps:['znam pułapki','known traps'], friend:['ktoś mnie potrzebuje','they need me'], prize:['pełna torba','a full bag'],
    seek:['szukam skarbu','after treasure'], dark:['nie znam drogi','unknown route'], pride:['dam radę','I can do this'],
    stamina:['brak mi sił','too tired'], trust:['ufam przewodnikowi','I trust the leader']
  };
  const ydCoLabel = h => h.course38 ? L(...ydCoPlans[h.course38.plan])+' · '+L(...ydCoReasons[h.course38.why]) : '';
  function ydCompanyCard(h) {
    if (!h || !fl?.heroes || h.id==null) return '';
    const lines = [], names = fl.heroes.filter(o=>o!==h && o.id!==h.id).map(o=>({o,r:ydRelation38(h,o)}));
    const label = ydCoLabel(h);
    if (label) lines.push(label);
    const heard=ydCryLabel38(Object.values(h.cries38||{}).sort((a,b)=>b.t-a.t)[0]);
    if(heard)lines.push(heard);
    if(h.course38?.mode&&typeof ydCoModeLabels!=='undefined')lines.push(L('Taktyka · ','Tactic · ')+ydCoModeLabels[h.course38.mode]);
    const add = ({o,r},title) => lines.push(o.nm[0]+' · '+title+(ydCoReason[r.why]?' ('+L(...ydCoReason[r.why])+')':''));
    const best = names.filter(x=>x.r.trust>0 || x.r.like>0).sort((a,b)=>(b.r.like+b.r.trust)-(a.r.like+a.r.trust))[0];
    const worst = names.filter(x=>x.r.trust<0 || x.r.like<0).sort((a,b)=>(a.r.like+a.r.trust)-(b.r.like+b.r.trust))[0];
    if (best) add(best,ydCoLove(best.r)?L('miłość','love'):best.r.trust>best.r.like?L('zaufanie','trust'):L('sympatia','fondness'));
    if (worst && worst!==best) add(worst,ydCoSpite(worst.r)?L('nienawiść','hatred'):L('brak zaufania','distrust'));
    return lines.map(s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')).join('<br>');
  }
  function ydCoAssess(h,crew) {
    const P=fl.party, old=h.course38, now=fl.time;
    const team = crew.filter(o=>o!==h && !caged(o) && (canSee(h,o)||canHear(h,o)) && (P.allied38 || h.banner38===o.banner38));
    const hp=h.hp/h.max, fear=h.fear/Math.max(1,h.courage), strength=h.stamina/Math.max(1,h.staminaMax||100);
    const heard=(h.saw||new Set()), known=heard.has('heartSeen') || h.rooms.has(fl.rooms[fl.heart.room]?.key) || (heartP() && (fl.heartBy==null || team.some(o=>o.id===fl.heartBy) || h.id===fl.heartBy));
    const traps = [...heard].filter(k=>TRAPS[k]).length, monsters=[...heard].filter(k=>MONSTERS[k]).length;
    const fallen=(fl.deaths||[]).filter(d=>d.knows?.has(h.id)).length, loaded=h.gold>=2 || h.inv.some(x=>x.r>=2 && (x.src==='loot'||x.src==='relic'));
    const danger=team.reduce((v,o)=>Math.max(v,(1-o.hp/o.max)*(ydCoLove(ydRelation38(h,o))?2:ydRelation38(h,o).like>30?1:0)),0);
    const t= ydCoNature(h), m=h.mood, time=fl.patT/Math.max(1,ydPatienceLimit38());
    const chances=clamp(35+27*hp+5*strength-34*fear+6*team.length-3*traps-3*monsters-6*fallen+(known?12:0)-time*17-(loaded?6:0)-danger*12+
      (t==='brave'?14:t==='coward'?-18:t==='hothead'?9:0)+(m.pride+m.anger-m.fatigue)*.08+(now-h.hurtAt<4?-6:0),0,100);
    const mayLeave=time>.5 || hp<.21 || fallen>0 || chances<8;
    const choices = [
      ['rush',known && chances>=45?6+(t==='brave'?6:0):0,'route'],
      ['flank',team.length>1 && chances>50?2+(t==='proud'?5:0):0,'company'],
      ['careful',1+traps+(t==='careful'||ydCoMotive(h)==='safety'?7:0),traps?'traps':'dark'],
      ['loot',!loaded && time<.8?2+(t==='greedy'||ydCoMotive(h)==='treasure'?9:0):0,'seek'],
      ['scout',known?1:4+(t==='curious'?6:0),'dark'],
      ['bait',team.length && hp>.6 && fear<.35?1+(t==='brave'||t==='hothead'||ydCoMotive(h)==='glory'?5:0):0,'pride'],
      ['rest',!omenK(run.wave,'noRest') && (hp<.53 || strength<.25 || m.fatigue>60)?6+(t==='lazy'?4:0):0,hp<.53?'wounds':'stamina'],
      ['cover',team.some(o=>exiting(o))||danger>.5?6+(t==='loyal'||t==='caring'?8:0):0,'friend'],
      ['keep',mayLeave && loaded && (hp<.4 || time>.8)?7:0,'prize'],
      ['leave',mayLeave && chances<28?10:0,hp<.35?'wounds':fear>.4?'fear':'time']
    ].filter(x=>x[1]>0);
    const captain=team.find(o=>o.id===P.leaderId || o.id===P.g2?.leaderId), stake=captain && ydRelation38(h,captain);
    const common=captain?.course38 && choices.find(x=>x[0]===captain.course38.plan);
    if (common && stake.trust>0 && Math.abs(chances-captain.course38.chances)<18) { common[1]+=stake.trust/4; common[2]='trust'; }
    const echo=choices.find(x=>h.echoPlan38?.until>now&&h.echoPlan38.goal===x[0]);
    if(echo){echo[1]+=18;echo[2]='trust';}
    const [plan,,why]=ydPick38(choices,x=>x[1]);
    h.course38={plan,why,chances,at:now,room:h.room,hp,fear,fallen,loaded,known,strength};
    if(typeof ydCoChooseMode38==='function')ydCoChooseMode38(h,team,h.course38);
    h.rethink38=false;
    if (old?.plan!==plan && h.id===P.leaderId && now>2 && now>=(P.sign38||0)) {
      floatHero(h,ydCoLabel(h),'#efd5a1',12,-1); P.sign38=now+15;
    }
    if (!h.boss && !h.fleeing && !h.crystal && !h.homeRun && !fl.fearless && !goingOut() && h.type!=='cultist') {
      if (['keep','leave'].includes(plan) && h.id!==P.leaderId && !inG2(h) && !onScout(h) && team.length && hp<.45 && !h.goHome && !P.sentHome38) {
        h.goHome=true; h.needPlan=true; P.sentHome38=h.id+1; floatHero(h,ydCoLabel(h),'#efc891',12,-.8);
      } else if (h.goHome && P.sentHome38===h.id+1 && hp>.32 && (danger>.4 || (plan==='loot' && ydCoMotive(h)==='treasure'))) {
        h.goHome=false; h.needPlan=true; ydCoStats('changedMind38');
      }
    }
  }
  function ydCoVote(h,sc) {
    if (!ydCoOn() || !h.course38) return;
    const {plan,chances}=h.course38;
    sc.home+=['leave','keep','cover'].includes(plan)?2.4:chances<30?.7:0;
    sc.storm+=['rush','flank','bait'].includes(plan)?1.9:0;
    sc.more+=['loot','scout','careful','rest'].includes(plan)?1.2:0;
  }
  function ydCoThird(h,B) {
    const C=fl.party.g3;
    if (!C || C.until<fl.time || !C.ids.includes(h.id) || inG2(h) || onScout(h) || h.lost || h.crystal || exiting(h) || fl.fearless || fl.party.plan!=='explore') return null;
    const cap=byId(C.ids[0]), goal=cap===h ? C.target : cap && tIdx(cap);
    if (!ydCoLive(cap) || caged(cap) || tIdx(cap)===C.target || !isFrontierTile(C.target)) { fl.party.g3=null; return null; }
    return B().dist[goal]>0 ? {intent:'scout',goal}:null;
  }
  function ydCoParties(crew) {
    const P=fl.party, captain=byId(P.leaderId);
    if (!ydCoLive(captain) || fl.fearless || goingOut() || fl.exhausted || P.council || fl.time<10) return;
    if (omenK(run.wave,'split') && !P.allied38) {
      const first=crew.filter(o=>!o.banner38), second=crew.filter(o=>o.banner38);
      if (!first.length || !second.length) return;
      if(captain.banner38){
        for(const o of crew)o.banner38=1-o.banner38;
        return;
      }
      if (!P.g2 && P.leaderId===captain.id && !captain.banner38) {
        const d=second.find(o=>!o.lost && !caged(o) && o.type!=='cultist');
        if(d)g2Start(d,second.filter(o=>o!==d),P.plan==='assault'?'assault':'explore',g2Target(d,captain),'banner');
      }
      if (P.g2?.why==='banner') {
        for (const o of second) P.g2.ids.add(o.id);
        const v=byId(P.g2.leaderId);
        if (!ydCoLive(v)) return;
        const meet=canSee(captain,v)&&canHear(captain,v)&&hdist(captain,v)<=5;
        if (!meet) { P.together38=false; return; }
        if (!P.together38 && (!P.visit38 || fl.time-P.visit38>16) && !(P.duel38 || P.chosen38)) {
          P.visit38=fl.time; P.together38=true;
          ydCoMeeting(captain,v,first,second);
        }
      }
      return;
    }
    if (P.plan!=='explore' || crew.length<3 || P.scoutId>=0 || P.branch38 || fl.time<14 || !captain.course38) return;
    const free=crew.filter(o=>o!==captain && !o.lost && !exiting(o) && !caged(o) && !panicking(o) && !o.split && !inG2(o) && o.type!=='cultist' && o.course38);
    const dissent=free.filter(o=>o.course38.plan!==captain.course38.plan && (['scout','flank','bait','loot'].includes(o.course38.plan)||ydRelation38(o,captain).like < -26));
    if (!dissent.length) return;
    if (!P.consider38) {
      P.consider38=fl.time;
      ydCoSuggest(dissent[0],captain,'d1');
      return;
    }
    if (fl.time-P.consider38<5) return;
    if (!P.g2) {
      const d=dissent[0], target=g2Target(d,captain);
      if (target<0 || target===P.target) return;
      const friend=free.find(o=>o!==d && o.course38.plan===d.course38.plan && ydRelation38(o,d).trust>=0);
      if (g2Start(d,friend&&crew.length>=4?[friend]:[],'explore',target,'strategy')) {
        ydCoStats('differentPlans38'); floatHero(d,ydCoLabel(d),'#f2ce90',12,-.9);
      }
    } else if (crew.length>=4 && !P.g3 && P.g2.plan==='explore') {
      const d=dissent.find(o=>o.course38.plan!==byId(P.g2.leaderId)?.course38?.plan);
      if (d) {
        const target=nearestOf(bfs(d.x,d.y,{known:true}),frontier().filter(x=>x!==P.target && x!==P.g2.target));
        if (target>=0) {
          P.g3={ids:dissent.filter(o=>o.course38.plan===d.course38.plan).map(o=>o.id),target,until:fl.time+15};
          d.needPlan=true; ydCoStats('thirdGroup38');
        }
      }
      P.branch38=true;
    }
  }
  // An omen agreement requires two signatures. One side can force a fight.
  function ydCoStance(a,b,n,other) {
    const r=ydRelation38(a,b), edge=n>other?1:0, same=a.course38?.plan===b.course38?.plan;
    const anger=(fl.party.strain38||0)/180 + (ydCoNature(a)==='greedy'?.45:0)+edge*.35+Math.max(0,-r.like/60);
    const fear=1-a.hp/a.max+a.fear/a.courage;
    return ydPick38(['fight','apart','join'],x=>x==='fight'?.51+anger:x==='apart'?1.65+(same?0:.34)+Math.max(0,-r.trust/65):2.25+fear+(same?.42:0)+Math.max(0,r.like/40));
  }
  function ydCoMeeting(a,b,left,right) {
    const P=fl.party, vote=ydCoStance(a,b,left.length,right.length), answer=ydCoStance(b,a,right.length,left.length);
    const key=[vote,answer].includes('fight')?'fight':vote==='join'&&answer==='join'?'join':'apart';
    return ydCoNegotiate38(a,b,left,right,key);
  }
  function ydGrievance38(a,b){
    const r=ydRelation38(a,b),cause=a.offended38?.id===b.id?a.offended38.why:r.why;
    const betrayed=['theft','lie','body','first'].includes(cause);
    const provocative=['spiteful','proud','hothead'].includes(ydCoNature(a));
    const anger=a.mood?.anger||0,stress=fl.party.strain38||0;
    // Anger and a betrayal favour a confrontation. Fear favours escape.
    if(ydCoKin(a,b)||cause==='fight'||a.winded||b.winded)return false;
    const pressure=stress*.45+anger*.42-r.like*.52-r.trust*.26+
        (betrayed?20:0)+(provocative?9:0)-22*a.fear/a.courage;
    // Stress alone cannot turn an ordinary irritation into a duel.
    const resentment=r.like<=-25&&r.trust<=-15;
    const provoked=['insult','bet','fled','split'].includes(cause)&&(provocative||anger>=32);
    return (betrayed||resentment||provoked)&&pressure>=60;
  }
  function ydCoChallenge(a,b,battle,omen=false,explicit=false) {
    const P=fl.party;
    if (!ydCoSocial38() || P.duel38 || P.council || fl.fearless || fl.exhausted ||
        a===b || !ydClashReady382(a) || !ydClashReady382(b) || !canSee(a,b)) return;
    if(!omen){
      // A settled grievance does not re-trigger on every AI tick. New
      // harm, a breach of trust or a new casualty can reopen the conflict.
      if(!explicit&&!ydGrievance38(a,b))return;
      if(a.hp<.35*a.max||b.hp<.35*b.max||a.fear>.8*a.courage||b.fear>.8*b.courage)return;
      const r=ydRelation38(a,b),q=ydRelation38(b,a);
      const old=r.clash38;
      if(old&&old.wave===run.wave&&old.fallen===ydSharedLoss38(a,b)&&
          r.like>=old.like&&r.trust>=old.trust&&q.like>=old.otherLike&&q.trust>=old.otherTrust)return;
    }
    const stalled=P.stalled382;
    if(stalled&&[stalled.left,stalled.right].includes(a.id)&&[stalled.left,stalled.right].includes(b.id)&&
       !ydRoute382(a,b))return;
    P.stalled382=null;
    P.duel38={left:a.id,right:b.id,at:fl.time,battle,omen,explicit,hits:0};
    ydCoStats('challenges38');
    if (!omen) {
      const cause=ydCoReason[ydRelation38(a,b).why] || ydCoReason.insult;
      floatHero(a,'⚔ '+L(...cause),'#fa8d71',14,-1); ydCoSuggest(a,b,'c3',true);
    }
    for (const o of [a,b]) { tacticalCue(o,'block',1.25); ydGesture38(o,'!',o===a?b:a); }
  }
  const ydSharedLoss38=(a,b)=>(fl.deaths||[]).filter(d=>d.knows?.has(a.id)&&d.knows.has(b.id)).length;
  function ydRememberClash38(a,b){
    for(const [x,y] of [[a,b],[b,a]]){
      const r=ydRelation38(x,y),q=ydRelation38(y,x);
      r.clash38={wave:run.wave,fallen:ydSharedLoss38(a,b),like:r.like,trust:r.trust,otherLike:q.like,otherTrust:q.trust};
    }
  }
  // Visibility can cover a whole room. A physical action needs two
  // settled, orthogonally adjacent tiles, including at an open threshold.
  function ydTouch382(a,b){
    return ydCoLive(a)&&ydCoLive(b)&&a.nx===null&&b.nx===null&&
      Math.abs(a.x-b.x)+Math.abs(a.y-b.y)===1&&canSee(a,b)&&
      passable(a.x,a.y)&&passable(b.x,b.y);
  }
  function ydClashReady382(h){
    return ydCoLive(h)&&!exiting(h)&&!h.toSafe&&!(h.stunUntil>fl.time)&&
      ['walk','wait','talk'].includes(h.state)&&!unsafeAt(h,h.x,h.y)&&ydSafe38(h);
  }
  // Close the distance by ordinary steps. Never replace a rescue, an escape
  // route or a step already in progress. One fighter moves, the other waits.
  function ydApproach382(h,other){
    if(rooted(h)||other.nx!==null)return;
    const queue=[[h.x,h.y,null]],seen=new Set([key(h.x,h.y)]);
    for(const [x,y,first] of queue){
      if(Math.abs(x-other.x)+Math.abs(y-other.y)===1)return first;
      for(const [dx,dy] of DIRS){
        const i=x+dx,j=y+dy,k=key(i,j);
        if(seen.has(k))continue;
        seen.add(k);
        if(!passable(i,j)||!standOk(h,i,j)||isExitTile(i,j)||heroBlock(h,i,j)||
           fl.ydTransit?.has(k)||!canSee({tx:i,ty:j},other))continue;
        queue.push([i,j,first||[i,j]]);
      }
    }
  }
  const ydRoute382=(a,b)=>ydTouch382(a,b)||a.nx===null&&b.nx===null&&
    (ydApproach382(a,b)||ydApproach382(b,a));
  // A blocked aisle can clear before tempers cool. Retry the same challenge
  // on the social tick without a second announcement or a new story count.
  function ydRetryClash382(P){
    const d=P.stalled382,a=byId(d.left),b=byId(d.right);
    if(fl.time-d.at>12||!ydCoLive(a)||!ydCoLive(b)||exiting(a)||exiting(b)||!canSee(a,b)||
       P.allied38&&d.omen||fl.fearless||fl.exhausted||a.crystal||b.crystal){
      P.stalled382=null;return;
    }
    if(P.council||fl.scene38||!ydClashReady382(a)||!ydClashReady382(b)||
       !d.omen&&!d.explicit&&!ydGrievance38(a,b)||!ydRoute382(a,b))return;
    P.stalled382=null;P.duel38=d;
  }
  // Estimate the chance of winning the opening exchange symmetrically.
  // Both captains can riposte. The first HP wound, not a shield loss, wins.
  function ydInitiative382(h){
    const nerve=clamp(1-h.fear/Math.max(1,h.courage),0,1);
    const strength=clamp(h.stamina/Math.max(1,h.staminaMax),0,1);
    const bold=['hothead','brave'].includes(ydCoNature(h));
    return .35+.45*h.hp/h.max+.4*strength+.25*nerve+(bold?.18:0)+(h.rank||0)*.05;
  }
  function ydClashStep382(h,d){
    const sw=d.swing;
    const id=h.id===sw?.from?sw.to:h.id===sw?.to?sw.from:
      h.id===d.left?d.right:h.id===d.right?d.left:null;
    if(id==null||h.nx!==null||!['walk','talk','wait'].includes(h.state))return false;
    const other=byId(id);
    if(!ydCoLive(other)||!canSee(h,other)||exiting(other)||exiting(h)||h.toSafe||unsafeAt(h,h.x,h.y))return false;
    // Do not resume the old route during the reaction to a rival's own hit.
    if(!ydClashReady382(h)&&!(h.id===d.struck&&h.hurtAt===d.impact&&fl.time<d.impact+.81))return false;
    lookAt(h,other.x,other.y);h.needPlan=true;
    if(sw||ydTouch382(h,other)||other.nx!==null||!ydClashReady382(other))return true;
    if(h.id!==d.left&&ydApproach382(other,h))return true;
    const step=ydApproach382(h,other);
    if(!step){
      // An idle witness can make a clear space, but will not move onto
      // a known trap or displace someone who is escaping.
      if(h.id===d.left&&!(d.yieldAt>fl.time)){
        d.yieldAt=fl.time+.66;
        for(const [dx,dy] of DIRS){
          const x=h.x+dx,y=h.y+dy;
          if(Math.abs(x-other.x)+Math.abs(y-other.y)>=Math.abs(h.x-other.x)+Math.abs(h.y-other.y))continue;
          const o=heroBlock(h,x,y);
          if(o&&o!==other&&o.nx===null&&ydClashReady382(o)&&standOk(h,x,y)&&makeWay(o,h,0))break;
        }
      }
      return true;
    }
    h.state='walk';h.path=[];h.nx=step[0];h.ny=step[1];h.prog=0;
    return false;
  }
  // The focus banner and the patience clock must describe the same phase.
  const ydClashLabel382=d=>!d.hits&&!d.parried?L('Wyzwanie','Challenge'):
    d.battle?L('Bitwa obozów','Party battle'):L('Pojedynek','Duel');
  function ydCoDuel(P,crew) {
    const D=P.duel38, a=byId(D.left), b=byId(D.right);
    if (!ydCoLive(a) || !ydCoLive(b) || fl.fearless || fl.exhausted || exiting(a) || exiting(b) || P.council || fl.time-(D.started??D.at)>12 || !canSee(a,b) || a.crystal || b.crystal) {
      P.duel38=null;return;
    }
    if(fl.time<D.at+1.6||fl.time<D.next)return;
    if(a.nx===null&&b.nx===null&&!ydTouch382(a,b)&&
       !ydApproach382(a,b)&&!ydApproach382(b,a)){
      if(!D.hits&&!D.parried){
        D.swing=null;delete D.started;P.stalled382=D;
      }
      floatHero(a,L('Brak przejścia','Path blocked'),'#efc891',12,-.9);
      P.duel38=null;return;
    }
    if(!ydSafe38(a)||!ydSafe38(b)){
      P.duel38=null;return;
    }
    if(!ydTouch382(a,b)||!ydClashReady382(a)||!ydClashReady382(b)){
      D.swing=null;
      if(a.nx===null&&b.nx===null&&(!ydClashReady382(a)||!ydClashReady382(b)))P.duel38=null;
      return;
    }
    if(!D.swing){
      const witness=[];
      for(const o of crew)if(o!==a&&o!==b&&canSee(o,a)&&canSee(o,b)&&ydSafe38(o)&&!exiting(o)&&
        witness.every(w=>canSee(o,w)))witness.push(o);
      if(D.battle&&!D.hits&&witness.length<2)D.battle=false;
      if(!D.hits&&!D.started){
        const peace=witness.find(o=>ydCoNature(o)==='caring'||o.type==='bard');
        if(peace&&Math.random()<.3&&!D.omen){
          ydCoShift(a,b,20,20,'peace');ydCoShift(b,a,20,20,'peace',true);ydCoSuggest(peace,b,'b14',true);
          ydRememberClash38(a,b);
          floatHero(peace,L('Rozejm','Truce'),'#efd5a1',12,-.9);
          P.duel38=null;return;
        }
        D.started=fl.time;
      }
      const sides=[[a],[b]];
      if(D.battle)for(const o of witness){
        if(!ydClashReady382(o))continue;
        const l=ydRelation38(o,a),r=ydRelation38(o,b);
        const side=D.omen?o.banner38===a.banner38:l.like+l.trust>r.like+r.trust||l.like===r.like&&o.id%2;
        sides[side?0:1].push(o);
      }
      // A captain's duel is to first blood. Open with a parry so both
      // characters act, without adding a second wound or extra Essence.
      const steel=D.omen&&!D.wager&&!D.battle,parry=steel&&!D.parried;
      if(steel&&D.riposte382==null){
        const left=ydInitiative382(a),right=ydInitiative382(b);
        D.riposte382=Math.random()*(left+right)<left?0:1;
      }
      const turn=steel?(parry?1-D.riposte382:(D.riposte382+D.hits)%2):D.hits%2;
      const pairs=sides[turn].flatMap(x=>sides[1-turn].filter(y=>ydTouch382(x,y)).map(y=>[x,y]));
      const [from,to]=pairs.length===1?pairs[0]:pick(pairs);
      D.swing={from:from.id,to:to.id,at:fl.time,due:fl.time+.32,parry};
      lookAt(from,to.x,to.y);lookAt(to,from.x,from.y);
      tacticalCue(from,'strike',.64);tacticalCue(to,'block',.46);
      return;
    }
    const sw=D.swing;
    if(fl.time<sw.due)return;
    D.swing=null;
    const attacker=byId(sw.from),target=byId(sw.to),turn=D.hits%2;
    if(!ydTouch382(attacker,target)||!ydClashReady382(attacker)||!ydClashReady382(target))return;
    if(!D.hits&&!D.parried){
      ydRememberClash38(a,b);
      ydCoStats(D.battle?'battle38':'duel38');
      P.clashPair38=[a.id,b.id];
      ydCoSuggest(a,b,D.battle?'c8':'c4',true);
    }
    ydGesture38(attacker,'⚔',target);
    fl.clashFx382={from:attacker.id,to:target.id,at:fl.time,parry:sw.parry};
    if(sw.parry){D.parried=true;D.next=fl.time+.3;return}
    D.impact=fl.time;D.struck=target.id;
    // Friendly wounds pay half the usual pain. A near-defeat normally ends
    // with surrender, except for a rare lethal hit in a full battle.
    const wound=target.max*(.035+Math.random()*.04), fatal=D.battle && !target.boss && Math.random()<.03;
    const hp=target.hp,firstBlood=D.omen&&!D.wager&&!D.battle;
    damage(target,wound,{kind:'clash',fatal});
    D.hits++; D.next=fl.time+.8;
    if(firstBlood&&target.hp>=hp){
      fl.clashFx382.parry=true;
      return;
    }
    if(!firstBlood&&D.hits<(D.battle?6:3)&&target.hp>target.max*.25)return;
    P.duel38=null; P.strain38=Math.max(0,(P.strain38||0)-35);ydCoStats('finishedClashes38');
    (fl.completedFights382||={})[D.battle?'battle':'duel']=true;
    const winner=firstBlood?attacker:target.dead?(turn===0?a:b):a.hp/a.max<b.hp/b.max?b:a, loser=winner===a?b:a;
    if (!loser.dead) {
      ydCoShift(loser,winner,-10,-3,'fight',true);
      if(D.wager&&loser.gold>0){loser.gold--;winner.gold++;ydCoShift(loser,winner,-6,-2,'bet');ydGesture38(winner,'$',loser);}
      if (D.omen && P.g2) {
        if (loser===b) P.g2.target=g2Target(b,a);
        else P.target=g2Target(a,b);
        loser.needPlan=true;
      } else if (loser.hp<.21*loser.max && !loser.boss && !loser.crystal) { loser.goHome=true; loser.needPlan=true; }
      else if (loser.id===P.leaderId && !inG2(winner) && winner.type!=='cultist') { P.leaderId=winner.id; replanAll(); }
      ydCoSuggest(loser,winner,'c16',true);
    }
    const title=D.battle?L('Bitwa obozów','A divided party'):L('Pojedynek','Duel');
    const note=ydNote38(title+' · '+a.nm[0]+' / '+b.nm[0],winner.nm[0]+L(' wygrywa starcie.',' won the fight.'),'⚔',6);
    ydRememberClash38(a,b);
    ydHighlight38(D.omen?(P.meetingId38||'meeting'):(D.battle?'battle.':'duel.')+Math.round(D.at*100),title,note);
    fl.highlight38.label=L('Wygrywa ','Winner · ')+winner.nm[0];
  }
  function ydCoSuggest(a,b,key,priority=false) {
    if (!a || !b || a===b || !ydCoOn()) return;
    const q=fl.party.ideas38 ||= [];
    if (!q.some(o=>o.key===key)) {
      const row={key,a:a.id,b:b.id};
      if (priority) q.unshift(row); else q.push(row);
      if (q.length>18) q.pop();
    }
  }
  // Check again when a queued line finally gets a turn. A challenge, the
  // exchange of blows and the aftermath are different windows.
  function ydCoTimely38(P,k,a,b){
    const d=P.duel38;
    if(k==='c3'||k==='c4')return !!d&&d.left===a.id&&d.right===b.id&&(k==='c3'?!d.started:!!d.started);
    if(['c8','c9','c10','c11'].includes(k))return !!d?.battle;
    if(k==='d14')return !!d?.omen;
    if(k==='c16')return !d&&!!P.clashPair38?.includes(a.id)&&P.clashPair38.includes(b.id);
    return true;
  }
  // In the food and drink exchanges the respondent offers a share.
  // Snoring (a11) is a conversation about keeping watch, never a meal.
  const ydRationReply382=key=>['a15','a21','d9'].includes(key);
  function ydCoReplyReady382(s){
    const {a,b,company382:{key}}=s;
    return s.ending!==0||!ydRationReply382(key)||b.rations>0&&a.stamina<a.staminaMax&&ydGive382(b,a);
  }
  function ydCoScene(a,b,key,important) {
    const scene=ydCompanyText[key], P=fl.party, id='company_'+key;
    if (!scene || !ydCoTimely38(P,key,a,b) || !ydCoLive(a) || !ydCoLive(b) || !canHear(a,b) || fl.fearless || scene.quiet && (!ydSafe38(a)||!ydSafe38(b))) return false;
    const r=ydRelation38(b,a), s=ydRelation38(a,b);
    const romantic=key[0]==='b' && key!=='b11' && parseInt(key.slice(1))<=12;
    if (romantic && (r.kin || s.kin || ydCoKin(a,b))) return false;
    const friends=r.like+r.trust, tension=(P.strain38||0), witness=alive().some(o=>o!==a && o!==b && canSee(o,a));
    const k=ydEnding38(id,[Math.max(.15,4+friends/20+(ydCoNature(b)==='loyal'||ydCoNature(b)==='caring'?4:0)-(tension+b.mood.anger)/28),
      Math.max(.15,1-friends/20+(ydCoNature(b)==='spiteful'||ydCoNature(b)==='hothead'?4:0)+(tension+b.mood.anger)/25),witness?5:2]);
    if (k<0) return false;
    if(k===0&&ydRationReply382(key)&&!(b.rations>0&&a.stamina<a.staminaMax&&ydGive382(b,a)))return false;
    const [open,answer]=ydCoLines(scene,a,b,k);
    const icon=romantic && k===0?'♥':k===1?'☁':k===0?'🤝':'?';
    if (!ydScene38({a,b,key:id,kind:'party',title:a.nm[0]+' '+L('i','and')+' '+b.nm[0],icon,lines:[open,answer],ending:k,major:!!important||scene.quiet,calm:scene.quiet})) return false;
    fl.scene38.company382={key,romantic};
    return true;
  }
  function ydCoReply382(dialogue){
    const {a,b,ending:k,company382:{key,romantic}}=dialogue;
    const P=fl.party,r=ydRelation38(b,a),s=ydRelation38(a,b);
    const peace=['b13','b14','b18','b20','c12','c16','d19'].includes(key);
    if (k===0) {
      ydCoShift(a,b,romantic?24:peace?23:12,peace?19:10,romantic?'love':peace?'peace':'joke',true);
      ydCoShift(b,a,romantic?18:peace?17:7,9,romantic?'love':peace?'peace':'joke',true);
      if (romantic || peace) b.cover38={id:a.id,room:a.room,until:fl.time+18};
      if(ydRationReply382(key)){
        ydShareSupply382(b,a);a.stamina=Math.min(a.staminaMax,a.stamina+12);tacticalCue(a,'drink');
      }
    } else if (k===1) {
      ydCoShift(a,b,-18,-13,key[0]==='e'?'lie':key[0]==='d'?'split':'insult',true);
      if (key[0]==='d' && !inG2(a) && P.leaderId!==a.id && !P.g2 && !a.crystal && !a.lost && !exiting(a)) P.sulkAfter={id:a.id,at:fl.time+4};
    } else {
      const other=alive().find(o=>o!==a&&o!==b&&canSee(o,a)&&canHear(o,b));
      if (other) { ydCoShift(other,b,9,6,'joke',true); ydGesture38(other,'!',b); }
      a.mood.pride=Math.min(100,a.mood.pride+6);
      if (romantic) ydCoShift(a,b,17,0,'love',true);
      if (key==='a2' || key==='a3') a.dispute38={id:b.id,rooms:a.rooms.size+2};
    }
    if(key==='b9'&&k===1){r.broken=s.broken=true;r.beloved=s.beloved=run.wave;}
    if(key==='b10'&&k===0&&!r.kin)r.beloved=s.beloved=run.wave;
    (P.told38 ||= {})[key]=true;
    (run.companySeen38 ||= {})[key]=run.wave;
    ydCoStats('dialogues38');
    return true;
  }
  function ydCoIdeas(a,b) {
    const P=fl.party, r=ydRelation38(a,b), s=ydRelation38(b,a), bag=['a2','a10','a16','a22','a23','a26','a27','a28','a30','a32','a33','a36','a38','a39'];
    if (ydCoNature(a)==='proud' || ydCoNature(a)==='vain') bag.push('a31','a4');
    if (ydCoMotive(a)==='meal' || !a.rations) bag.push('a21','a15');
    if (a.hp<.72*a.max) bag.push('a5','a7','a24');
    if (a.fear>a.courage*.25) bag.push('a8','a29','e1');
    if (a.lost || b.lost || inG2(a)) bag.push('a9','d7');
    if (a.state==='rest' || b.state==='rest') bag.push('a11','a12','a15','d9');
    if (a.returning || a.nemesis) bag.push('a40','a12','e10');
    if (a.rank===0 && !a.returning) bag.push('a14');
    if (a.rematch38===b.id || a.saw.has('monster')) bag.push('a19','a37','e10');
    if (a.bond?.id===b.id && a.bond.type==='mentor') bag.push('a25');
    if (a.saw.has('gold') || a.loot || b.loot) bag.push('a3','a20','a35','e4');
    if (P.gifts?.length) bag.push('a17','a13');
    if (fl.stats.monstersLost) bag.push('a1','a34');
    if (fl.deaths?.some(d=>d.knows?.has(a.id))) bag.push('a6','a7','a29');
    if (r.kin) bag.push('b19');
    else if (r.like>=28 || ydCoNature(a)==='sentimental' || ydCoMotive(a)==='friend') {
      bag.push('b1','b4','b6','b10');
      if (a.hp<a.max) bag.push('b2');
      if (a.felt?.size) bag.push('b5');
      if (a.seducer || b.seducer) bag.push('b7');
      if (fl.stats.potionsGiven) bag.push('b8');
      if (alive().some(o=>o!==a && o!==b && ydCoLove(ydRelation38(o,b)))) bag.push('b3');
      if (ydCoLove(r) && s.like<0) bag.push('b9','b12');
    }
    if (r.like<0) {
      bag.push('b13','b14','b15','b18','b20','c1','c2','c5','c15');
      if (a.saw.has('trap') || a.felt?.size) bag.push('b16');
      if (P.blockSaid) bag.push('b17');
    }
    if(P.duel38)bag.push('c3','c10','c11');
    if(P.clashPair38)bag.push('c13','c14','c16');
    if (P.duel38?.battle) bag.push('c8','c9');
    if (fl.gem) bag.push('c6');
    if (P.mutinyDone) bag.push('c7');
    if (a.course38?.plan!==b.course38?.plan) bag.push('d1','d2','d3','d4','d12');
    if (a.course38?.plan==='bait') bag.push('d8');
    if (P.plan==='assault') bag.push('d5','d11');
    if (exiting(a) || P.sentHome38) bag.push('d6');
    if (a.hurtAt>fl.time-4) bag.push('d10');
    if (P.meeting38) bag.push('d13','d17','d20');
    if (P.meeting38==='fight' && P.duel38) bag.push('d14');
    if (run.rumors38?.length) bag.push('a18','e3','e5','e6','e8','e9');
    if (fl.stats.rumorFalse) bag.push('e2','e7');
    return bag.filter(k=>ydCompanyText[k] && ydCoTimely38(P,k,a,b) && !P.told38?.[k]);
  }
  function ydCoTry(crew) {
    const P=fl.party;
    if (fl.scene38 || fl.time<fl.breath38 || fl.time<(P.chatAt38||4) || fl.fearless || fl.exhausted || fl.ending!=null) return;
    P.chatAt38=fl.time+1.1;
    const queue=P.ideas38||[];
    for (let i=0;i<queue.length;i++) {
      const row=queue[i], a=byId(row.a), b=byId(row.b);
      if (P.told38?.[row.key] || !ydCoLive(a) || !ydCoLive(b) || !ydCoTimely38(P,row.key,a,b)) { queue.splice(i--,1); continue; }
      if (ydCoScene(a,b,row.key,true)) { queue.splice(i,1); P.chatAt38=fl.time+12; return; }
    }
    const pairs=[];
    for (const a of crew) for (const b of crew) if (a!==b && canHear(a,b) && hdist(a,b)<5 && !a.crystal && !b.crystal &&
        !panicking(a) && !panicking(b) && !(a.bubble?.until>fl.time || b.bubble?.until>fl.time) && (P.allied38 || a.banner38===b.banner38)) pairs.push([a,b]);
    if (!pairs.length) return;
    const [a,b]=ydPick38(pairs,([a,b])=>1+Math.abs(ydRelation38(a,b).like)/40+(a.offended38?.id===b.id?2:0));
    const safe=ydSafe38(a)&&ydSafe38(b);
    const ideas=ydCoIdeas(a,b), pickKey=list=>ydPick38(list,k=>ydVariety38('company_'+k)*(run.companySeen38?.[k]?1:4));
    if (!safe && !queue.length) {
      const deferred=pickKey(ideas.filter(k=>ydCompanyText[k].quiet));
      if (deferred) ydCoSuggest(a,b,deferred);
    }
    const key=pickKey(ideas.filter(k=>!ydCompanyText[k].quiet||safe));
    if (key && ydCoScene(a,b,key,false)) P.chatAt38=fl.time+13;
  }
  function ydCoWatch(P,crew) {
    for (const [field,action] of [
      ['gifts',v=>ydCoShift(byId(v.to),byId(v.from),14,17,'gift')],
      ['lootRivals',v=>ydCoShift(byId(v.b),byId(v.a),-13,-15,'theft')],
      ['lootedDead',v=>{
        if (!v.n || v.wave!==run.wave) return;
        const dead=byId(v.dead), by=byId(v.by);
        if (!by || !dead) return;
        for (const o of crew) if (o!==by && canSee(o,by) && ydRelation38(o,dead).like>25) {
          ydCoShift(o,by,-26,-25,'body'); ydCoSuggest(o,by,'a7',true);
        }
      }]
    ]) {
      const list=P[field]; if (!list) continue;
      const n=field+'Read38';
      for (let i=P[n]||0;i<list.length;i++) action(list[i]);
      P[n]=list.length;
    }
    const fallen=(fl.deaths||[]).length, wins=fl.stats.monstersLost||0;
    const stress=crew.reduce((n,h)=>n+h.fear/h.courage+(!h.rations && h.winded?.4:0),0)/Math.max(1,crew.length);
    P.strain38=clamp((P.strain38||0)+(fallen-(P.fallen38||0))*16-(wins-(P.wins38||0))*5+
      (P.plan==='retreat'?-1.5:stress*.8+(fl.time-(fl.newKnowAt||0)>20?.16:-.06)),0,100);
    P.fallen38=fallen; P.wins38=wins;
    for (const a of crew) {
      if (a.dispute38 && a.rooms.size>=a.dispute38.rooms) {
        const b=byId(a.dispute38.id); a.dispute38=null;
        if (ydCoLive(b)) { ydCoShift(a,b,-18,-22,'theft'); ydCoSuggest(a,b,'e7',true); }
      }
      if (a.offended38 && fl.time-a.offended38.at>6) {
        const b=byId(a.offended38.id);
        if (ydCoLive(b) && canHear(a,b) && P.strain38>=32 && canSee(a,b) && ydRelation38(a,b).like<-24 && ydSafe38(a) && ydSafe38(b)) ydCoChallenge(a,b,P.strain38>=32 && crew.length>=4);
        else if (ydCoLive(b) && canHear(a,b)) ydCoSuggest(a,b,crew.some(o=>o.type==='bard')?'b14':ydCoNature(a)==='spiteful'?'b15':'b13',true);
        a.offended38=null;
      }
      for (const b of fl.heroes) {
        if (a===b) continue;
        const r=ydRelation38(a,b);
        if (b.dead && ydCoLove(r) && !a.grief38 && (fl.deaths||[]).some(d=>d.id===b.id && d.knows?.has(a.id))) {
          a.grief38=true;
          if (ydCoNature(a)==='brave'||a.mood.anger>40) { a.rageUntil=fl.time+7; a.mood.anger=100; }
          else { a.shakenUntil=fl.time+9; a.fear=Math.min(a.courage*.98,a.fear+.18*a.courage); }
          ydGesture38(a,'💔',b); ydCoSuggest(a,crew.find(o=>o!==a),'b11',true);
        }
        if (!ydCoLive(b) || !canSee(a,b)) continue;
        if (b.fleeing && b.hurtAt>fl.time-6 && !r.fled38) { r.fled38=run.wave; ydCoShift(a,b,-10,-24,'fled'); }
        if ((r.debt && (b.stand || b.crystal || b.hp<.25*b.max) || ydCoLove(r) || a.cover38?.id===b.id && a.cover38.until>fl.time && a.room!==a.cover38.room)
            && !b.guard38 && !a.fleeing && !caged(a) && !panicking(a) && !exiting(a) && hdist(a,b)<=2.6 && fl.time>=(a.coverAt38||0)) {
          b.guard38={id:a.id,until:fl.time+4}; a.coverAt38=fl.time+12; r.debt=false; a.cover38=null;
        }
        if (b.guard38 && b.guard38.until<fl.time) b.guard38=null;
        if (a.foe && a.foe===b.foe && r.like<0 && !a.truce38) { a.truce38=true; ydCoShift(a,b,15,12,'peace'); ydCoSuggest(a,b,'b20'); }
        if ((r.like<0||r.trust<-8) && P.strain38>=(r.like<=-25?14:23) && !P.duel38 && !P.council && !goingOut() && ydSafe38(a)&&ydSafe38(b) && hdist(a,b)<=3 && Math.random()<(r.like<-20?.32:.14)) ydCoChallenge(a,b,P.strain38>=32 && crew.length>=4);
      }
    }
  }
  function ydCompanyTick(dt) {
    if (!ydCoSocial38() || fl.ending!=null) return;
    const P=fl.party;
    // Contact follows the swing, independently of the slower social AI.
    if(P.duel38?.swing&&fl.time>=P.duel38.swing.due)ydCoDuel(P,alive());
    if (fl.time<(P.nextCompany38||0)) return;
    P.nextCompany38=fl.time+.66;
    if(P.stalled382&&!P.duel38)ydRetryClash382(P);
    const crew=alive();
    // Give an actual grievance a chance to become a duel while both
    // actors can still see each other. Preserve exits and peacemakers.
    if(!P.duel38&&!P.council&&!fl.scene38&&!goingOut()&&P.strain38>=14){
      for(const a of crew){
        const issue=a.offended38;
        if(!issue||fl.time-issue.at<2||fl.time-issue.at>9)continue;
        const b=byId(issue.id);
        if(!ydCoLive(b)||hdist(a,b)>3||!canHear(a,b)||ydCoKin(a,b))continue;
        const r=ydRelation38(a,b);
        if(r.like>-14||r.trust>=0||!['theft','insult','first','lie','body'].includes(issue.why))continue;
        ydCoChallenge(a,b,P.strain38>=32&&crew.length>=4);
        if(P.duel38){a.offended38=null;break}
      }
    }
    ydReturnHelp38(P);
    if(run.wave===1){
      if(P.duel38)ydCoDuel(P,crew);
      if(crew.length>=2){ydCoEvidence(P,crew);ydCoThreads(P)}
      return;
    }
    ydEchoEnter38(crew);
    for (const h of crew) {
      ydPersona(h);
      if (h.banner38==null) h.banner38=omenK(run.wave,'split') && h.id>=Math.ceil(run.next.length/2)?1:0;
      const old=h.course38;
      if (!old || fl.time-old.at>=15 && (h.rethink38 || h.room!==old.room || Math.abs(h.hp/h.max-old.hp)>.18 || Math.abs(h.fear/h.courage-old.fear)>.2 || Math.abs(h.stamina/h.staminaMax-old.strength)>.24 ||
          old.fallen!==(fl.deaths||[]).filter(d=>d.knows?.has(h.id)).length || fl.patT>S.waveTime*.85)) ydCoAssess(h,crew);
    }
    if(typeof ydCoTacticalTick38==='function')for(const h of crew)ydCoTacticalTick38(h,crew);
    ydCoWatch(P,crew);
    if (P.duel38) ydCoDuel(P,crew);
    if (crew.length<2) return;
    ydCoEvidence(P,crew); ydCoThreads(P); ydEchoTick38(crew);
    ydCoParties(crew); ydCoTry(crew);
  }
  function ydCoDisprove(h,g) {
    if (!ydCoOn() || !h) return;
    const k=key(g.x,g.y), reports=(run.rumors38||[]).filter(v=>!v.disproved && v.tile===k && v.type===g.type);
    // A map rumour can predate the named witnesses. The discovery still
    // triggers both map cards, but only real witnesses can lose credibility.
    for (const report of reports) {
      report.trust=Math.max(0,report.trust-35); report.disproved=true;
      if(!report.person)continue;
      (run.doubt38 ||= {})[report.person]=run.wave+2;
      const liar=fl.heroes.find(o=>ydCoKey(o)===report.person);
      if (liar && liar!==h) ydCoShift(h,liar,-20,-30,'lie');
    }
    ydStoryLie38(h);
    const reward=typeof ydCard38==='function'?ydCard38('rumor2'):0;
    if (reward && !fl.party.falseReward38) { fl.party.falseReward38=true; gainEssence(null,2*reward,'essBounty'); }
    ydCoSuggest(h,alive().find(o=>o!==h && canHear(o,h)),'e2',true);
  }
  function ydCompanyEnd() {
    const survivors=fl.heroes.filter(h=>h.fled && !h.dead && !h.captive38), wave=run.wave;
    const keep=mods.rumorKeep??1, distortion=typeof ydCard38==='function'?ydCard38('rumor1'):0;
    run.rumors38=(run.rumors38||[]).filter(x=>wave-x.wave<2);
    // Only places the individual actually visited can reach the guild.
    const entries=[];
    for (const a of survivors) {
      const person=ydCoKey(a), name=a.nm[0], evidence=[];
      const trust=(run.doubt38?.[person]||0)>=wave?22:ydCoNature(a)==='loyal'?75:55;
      const hasRoom=r=>r>=0 && a.rooms?.has(fl.rooms[r]?.key) && !inB('veil',r);
      const add=(type,tile=null,lie=false,n=1)=>{ if (Math.random()<keep) evidence.push({name,person,type,tile,false:lie,wave,trust,n}); };
      for (const [k] of [...(a.felt||[])].sort((a,b)=>b[1]-a[1]).slice(0,3)) {
        const it=fl.items.get(k); if (it && LOOKS_TRAP(it.type) && !inB('veil',slotRoom(it.type,it.x,it.y))) add(it.type,k);
      }
      const monsters=new Map();
      for (const it of fl.items.values()) if (MONSTERS[it.type] && a.saw?.has(it.type) && hasRoom(roomOf(it.x,it.y))) monsters.set(it.type,(monsters.get(it.type)||0)+1);
      const scared=a.fear>.7*a.courage || a.fleeing, invented= Math.random()<Math.min(.55,(mods.falseTrails?.18:.025)+distortion*.03+(ydCoNature(a)==='dramatic'?.14:0)+(scared?.07:0));
      for (const [type,n] of monsters) add(type,null,scared && invented,scared && invented?Math.max(5,n*3):n);
      if (a.roarReport38) add(a.roarReport38,null,true,4);
      if (invented && (!monsters.size || ydCoNature(a)==='dramatic')) add(ydCoNature(a)==='dramatic'?'demon':'spikes',null,true);
      if (scared && ydCoNature(a)!=='proud') add('fear');
      if (a.lostEver && ydCoNature(a)!=='proud') add('lost');
      if (fl.deaths?.some(d=>d.knows?.has(a.id))) add('kill');
      if ((a.loot || a.saw?.has('gold')) && ydCoNature(a)!=='greedy' && [...fl.items.values()].some(it=>isLoot(it.type)&&hasRoom(roomOf(it.x,it.y)))) add('loot');
      const friend=survivors.find(o=>o!==a && ydRelation38(a,o).like>35);
      if (friend) for (const x of evidence) x.with=friend.nm[0];
      entries.push(...evidence);
    }
    for (const e of entries) e.trust=Math.min(100,e.trust+entries.filter(x=>x.type===e.type && x.person!==e.person).length*12);
    ydStoryReport38(entries);
    run.rumors38.push(...entries.sort((a,b)=>b.trust-a.trust).slice(0,28));
    run.lastSurvivors38=survivors.length;
    // Keep only edges for a pair that might return together. No cross-run memory.
    const living=new Set([...survivors.map(ydCoKey),...(run.returners||[]).map(r=>r.person38)]);
    ydEchoKeep38(survivors,living);
    for (const key of Object.keys(run.relations38||{})) if (!key.split(':').every(k=>living.has(k))) delete run.relations38[key];
    for (const key of Object.keys(run.doubt38||{})) if (run.doubt38[key]<wave) delete run.doubt38[key];
    if (wave<2 || run.daily || run.tutorial) return;
    let top=30, pair=null;
    for (const a of survivors) for (const b of survivors) if (a!==b && !a.boss && !b.boss && a.type!=='cultist' && b.type!=='cultist') {
      const r=ydRelation38(a,b), score=Math.abs(r.like)+Math.abs(r.trust)*.4;
      if (score>top) { top=score; pair=[a,b]; }
    }
    if (pair && Math.random()<.72) for (const [i,h] of pair.entries()) h.partner38=ydCoKey(pair[1-i]);
  }
  // Only an alchemist with enough mana and something worth treating can
  // withhold a dose. The short delay is a real cost, once per alchemist.
  function ydCoHideCure(h,near) {
    if (!ydCoOn() || h.cureHidden38 || h.mana<18 || h.fleeing || h.crystal ||
        near.includes(h) || fl.fearless || fl.ending!=null) return false;
    const hurt=near.find(o=>o!==h && canSee(h,o) && o.hp>.22*o.max && needsAntidote(o));
    if (!hurt || near.some(o=>o.hp<=.22*o.max)) return false;
    const witness=alive().find(o=>o!==h && o!==hurt && !caged(o) && canSee(o,h) && canSee(o,hurt));
    if (!witness) return false;
    const offended=ydRelation38(h,hurt).trust<-15;
    if (!offended && !['greedy','spiteful','coward','lazy'].includes(ydCoNature(h))) return false;
    h.cureHidden38=true; h.antT=3.5;
    ydCoShift(witness,h,-8,-24,'lie');
    ydRelation38(witness,h).facts.vial=run.wave;
    ydGesture38(witness,'!',h);
    ydCoThread('dose',h,witness,{patient:hurt.id});
    return true;
  }
  // The benefactor must suffer a *new* wound, and the same debtor must
  // be there to answer. Only IDs and observations survive a checkpoint.
  function ydOweHelp38(patient,helper){
    if(!ydCoSocial38()||!ydCoLive(patient)||!ydCoLive(helper)||patient===helper)return;
    const P=fl.party;
    const debts=P.debts38||=[];
    // Returning the favour clears the original obligation.
    const reverse=debts.findIndex(d=>d.to===patient.id&&d.from===helper.id);
    if(reverse>=0){debts.splice(reverse,1);return}
    if(debts.some(d=>d.from===patient.id&&d.to===helper.id))return;
    debts.push({from:patient.id,to:helper.id,hp:helper.hp,at:fl.time});
  }
  function ydReturnHelp38(P){
    if(P.debt38){(P.debts38||=[]).push(P.debt38);delete P.debt38} // RC4 checkpoint
    if(!P.debts38?.length||fl.scene38||P.duel38||P.council||fl.exhausted||fl.fearless||goingOut())return;
    P.debts38=P.debts38.filter(d=>ydCoLive(byId(d.to))&&ydCoLive(byId(d.from)));
    const d=P.debts38.find(d=>{
      const a=byId(d.to),b=byId(d.from);
      return fl.time>=d.at+5&&a.hp<d.hp&&(d.hp-a.hp>=a.max*.10||a.bleedUntil>fl.time)&&a.hurtAt>d.at&&ydHands382(a,b)&&
        ![a,b].some(h=>caged(h)||h.crystal||h.fleeing||panicking(h)||h.stunUntil>fl.time||h.goHome||h.bubble?.until>fl.time);
    });
    if(!d)return;
    const a=byId(d.to),b=byId(d.from);
    const r=ydRelation38(b,a), key='thread_repay';
    const k=ydEnding38(key,[Math.max(1,5+r.trust/12),ydCoSpite(r)||ydCoNature(b)==='greedy'?6:1,3]);
    if(k<0)return;
    const title=L('Dług za pomoc','A favour owed');
    if(!ydScene38({a,b,key,kind:'party',title:a.nm[0]+' · '+b.nm[0],icon:k===1?'☁':'🤝',ending:k,
        lines:ydThreadLines38('repay',a,b,k)}))return;
    Object.assign(fl.scene38,{focus38:title,story38:'repay.'+a.id+'.'+b.id+'.'+Math.round(d.at*100),repay38:true});
    fl.scene38.debtAt382=d.at;ydPauseHands382(fl.scene38);
  }
  function ydSettleHelp38({a,b,ending:k,debtAt382}){
    const P=fl.party;
    if(debtAt382!=null)P.debts38=(P.debts38||[]).filter(d=>d.to!==a.id||d.from!==b.id||d.at!==debtAt382);
    (fl.helpResults38||=[]).push(['aid','refusal','cover'][k]);
    if(k===1){
      ydCoShift(a,b,-19,-25,'insult');
    }else{
      if(k===0){a.bleedUntil=fl.time;a.hp=Math.min(a.max,a.hp+4)}
      else a.guard38={id:b.id,until:fl.time+6,repayment:true};
      ydRelation38(b,a).debt=false;
      ydCoShift(a,b,17,20,k===0?'aid':'guard');
      tacticalCue(b,k===0?'help':'block',1.2);
    }
  }
  function ydCoThread(kind,a,b,data={}) {
    if (!ydCoSocial38() || !a || !b || a===b || !ydCoLive(a) || !ydCoLive(b)) return;
    const pool=fl.party.threads38||=[];
    if (pool.some(x=>x.stage<3 && x.kind===kind && x.a===a.id && x.b===b.id)) return;
    pool.push({kind,a:a.id,b:b.id,stage:0,at:fl.time,born:Math.round(fl.time*100),...data});
    ydCoStats('threads38');
  }
  // Only actor IDs and the original evidence go into the save. Later beats
  // check the scene again, including hearing, survival and ownership.
  function ydCoEvidence(P,crew) {
    for(const a of crew) {
      // A witnessed panic gives the party time to discuss the monster
      // before a full rout. Do not invent a speaker for an unwitnessed scare.
      const source=a.denScareAt38>=fl.time-.7&&panicking(a)?a.denScary38?.denId:a.denRouted38;
      if(source&&source!==a.roarSeen38){
        a.roarSeen38=source;
        const m=a.denScary38, b=crew.find(o=>o!==a && canSee(o,a) && canHear(o,a));
        if(b && m?.denId===source)ydCoThread('roar',a,b,{monster:m.denId,name:m.denName,type:m.type});
      }
      if(a.loot>(a.lootTally38||0) && a.gold>(a.goldTally38||0)) {
        const b=ydPick38(crew.filter(o=>o!==a&&canSee(o,a)&&canHear(o,a)),
          o=>ydRelation38(o,a).why==='theft'?12:ydCoNature(o)==='greedy'?5:1);
        if(b)ydCoThread('gold',a,b);
      }
      a.goldTally38=a.gold;
      a.lootTally38=a.loot;
    }
  }
  function ydCoBeat(x,a,b) {
    const age=fl.time-x.at, stage=x.stage, yes=x.choice===0;
    if(x.kind==='dose'){
      const patient=byId(x.patient);
      const locked=caged(a)?a:caged(b)?b:ydCoLive(patient)&&caged(patient)&&canSee(a,patient)&&canSee(b,patient)?patient:null;
      if(locked && stage<2 && !(caged(a)&&caged(b))) {
        const who=locked===a?b:a;
        return {name:locked===a?'bars':locked===b?'locked':'patient',locked,who,stage:1};
      }
      if(stage===0)return {name:'conceal'};
      if(stage===1)return age>=27 && (goingOut()||fl.patT>.7*S.waveTime)?{name:'reckoning'}:null;
      if(age>=7 && !caged(a)&&!caged(b)&&!caged(patient||{}))return {name:x.choice===1?'expose':'mend'};
    }else if(x.kind==='meal'){
      if(stage===0)return {name:'broth'};
      if(stage===1 && age>=6) {
        if(a.state==='fight'||a.hurtAt>x.at||a.hp<.7*a.max)return {name:'apron'};
        if(b.rations>0 && (age>=13||a.winded) && ydGive382(b,a))return {name:'salt'};
        if(goingOut()||age>=33)return {name:'hungry',stage:2};
      }
      if(stage===2 && age>=8)return {name:x.paid?'paid':'hungry',reverse:x.paid};
    }else if(x.kind==='gold'){
      if(stage<2 && a.gold<=0){
        if(stage===1 && age>=8)return {name:'greed',stage:2};
        return null;
      }
      if(stage===0)return {name:'count'};
      if(stage===1 && age>=7)return {name:yes?'purse':'pinch',reverse:yes};
      if(stage===2 && age>=10)return {name:x.paid?'cut':'greed'};
    }else if(x.kind==='roar'){
      if(stage===0)return {name:'roar'};
      if(stage===1 && age>=8){
        const m=[...fl.items.values()].find(o=>o.denId===x.monster);
        return {name:m?.hp>0 && !m.down && !m.disabled && roomOf(m.x,m.y)===a.room?'again':'echoes',reverse:true};
      }
      if(stage===2 && age>=14)return {name:'tale'};
    }
  }
  function ydCoSettle(x,a,b,beat,k) {
    const stage=beat.stage??x.stage, good=k===0, bad=k===1;
    const P=fl.party;
    const trust=(o,f,proof)=>ydCoShift(o,f,bad?-17:good?15:4,bad?-21:good?18:3,bad?'insult':good?proof:'joke',true);
    if(stage===0){
      trust(b,a,'secret');
    }else if(stage===1 && x.kind==='dose'){
      const {who,locked}=beat;
      if(locked&&!bad){
        // Keep the normal rescue route and traps. A truce changes who
        // volunteers, without teleporting the key or forcing a rescue.
        const r=ydRelation38(who,locked);
        r.debt=true;
        if(P.rescueId===locked.id && !ydCoSpite(r) && !who.fleeing && !who.lost && !who.crystal){
          P.rescuerId=who.id;who.needPlan=true;
        }
        locked.cageUntil+=1.2;
      }
      trust(b,a,'peace');
    }else if(stage===1 && x.kind==='gold'){
      if(a.gold>0 && (beat.name==='purse'||good)){
        a.gold--;b.gold++;x.paid=true;
        ydGesture38(b,'$',a);tacticalCue(a,'help');
        ydCoStats('shares38');
      }
      trust(b,a,'gift');
    }else if(stage===1 && x.kind==='meal'){
      if(!bad && beat.name==='salt' && b.rations>0){
        ydShareSupply382(b,a);a.rations++;x.paid=true;tacticalCue(b,'help');
      }else if(!bad && beat.name==='apron'){
        a.guard38={id:b.id,until:fl.time+9};
        x.promise=fl.time;
      }
      trust(a,b,'meal');
    }else if(stage===1 && x.kind==='roar'){
      if(!bad){a.fear=Math.max(0,a.fear-10);a.guard38={id:b.id,until:fl.time+6};}
      else b.fear=Math.min(b.courage,b.fear+6);
      trust(a,b,'guard');
    }else if(stage===2){
      const grudge=bad || k===2 && x.choice===1;
      for(const [o,f] of [[a,b],[b,a]]) {
        if(grudge){
          ydCoShift(o,f,-28,-26,x.kind==='gold'?'theft':x.kind==='dose'?'lie':'insult',true);
          o.revenge38=f.id;
        }else{
          ydCoShift(o,f,24,28,'peace',true);o.cover38={id:f.id,room:o.room,until:fl.time+25};
          if(o.revenge38===f.id)delete o.revenge38;
        }
      }
      if(x.kind==='roar' && k===2)b.roarReport38=x.type;
      ydCoStats(grudge?'threadFeuds38':'threadMended38');
    }
    x.at=fl.time;x.stage=stage+1;x.choice=k;
    ydCoStats('threadBeats38');
  }
  const ydHandBeat382=(beat,k)=>beat.name==='purse'||beat.name==='pinch'&&k===0||beat.name==='salt'&&k!==1;
  function ydPendingBeat38(s,commit=false){
    const t=s.thread38,a=byId(t.a),b=byId(t.b);
    const x=fl.party.threads38?.find(q=>q.a===t.a&&q.b===t.b&&q.kind===t.kind&&q.stage===t.stage);
    if(!x||!ydCoLive(a)||!ydCoLive(b)||!canHear(a,b)||hdist(a,b)>5||a.captive38||b.captive38)return false;
    const beat=ydCoBeat(x,a,b);
    if(!beat||beat.name!==t.name||beat.locked?.id!==t.locked||!beat.locked&&(caged(a)||caged(b)))return false;
    if(ydHandBeat382(beat,s.ending)&&!ydHands382(a,b))return false;
    if(commit){
      ydCoSettle(x,a,b,beat,s.ending);
    }
    return true;
  }
  function ydCoThreads(P) {
    if(!P.threads38?.length||fl.scene38||fl.time<fl.breath38||fl.fearless||fl.exhausted||P.duel38)return;
    const ready=[];
    for(const x of P.threads38){
      if(x.stage>=3)continue;
      const a=byId(x.a),b=byId(x.b);
      if(!ydCoLive(a)||!ydCoLive(b)||a.captive38||b.captive38||!canHear(a,b)||hdist(a,b)>5)continue;
      const beat=ydCoBeat(x,a,b);
      if(!beat || !beat.locked&&(caged(a)||caged(b)))continue;
      ready.push({x,a,b,beat,rank:beat.locked?100:x.kind==='dose'?20:3*x.stage+(fl.time-x.at)/10});
    }
    for(const {x,a,b,beat} of ready.sort((p,q)=>q.rank-p.rank)){
      const key='thread_'+beat.name, first=beat.reverse?a:b, second=beat.reverse?b:a;
      const r=ydRelation38(second,first), favour=(r.trust+r.like)/30+(x.choice===0?2:x.choice===1?-2:0);
      const k=ydEnding38(key,[Math.max(.5,5+favour+(['caring','loyal'].includes(ydCoNature(second))?5:0)),
        Math.max(.5,2-favour+(['spiteful','greedy'].includes(ydCoNature(second))?4:0)),ydCoNature(second)==='dramatic'?5:2]);
      if(k<0||ydHandBeat382(beat,k)&&!ydHands382(a,b))continue;
      const icon=x.kind==='gold'?'$':x.kind==='roar'?'!':beat.locked?'?':x.kind==='meal'?'+':'☁';
      const title=L(...({dose:['Fiolka w rękawie','Up the sleeve'],gold:['Spółka za grosz','Copper partners'],
        meal:['Dług za obiad','Supper debt'],roar:['Głos bestii','A monster’s roar']})[x.kind]);
      if(!ydScene38({a:first,b:second,key,kind:'party',title,lines:ydThreadLines38(beat.name,first,second,k,x.name),
          icon,ending:k,major:false,calm:false}))continue;
      fl.scene38.focus38=title;
      if(ydHandBeat382(beat,k))ydPauseHands382(fl.scene38);
      if((beat.stage??x.stage)>0)fl.scene38.story38='thread.'+x.kind+'.'+x.a+'.'+x.b+'.'+(x.born??0);
      // Defer transfers and friendship changes until the reply is heard.
      // Keep IDs only, so the pending beat survives a raid checkpoint.
      fl.scene38.thread38={a:a.id,b:b.id,kind:x.kind,stage:x.stage,name:beat.name,locked:beat.locked?.id};
      P.chatAt38=fl.time+10;
      break;
    }
  }
