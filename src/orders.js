  // Orders are drawn once, while the next party is built. No hidden map scan
  // is used to choose a specialist or a plan. The preview reads the same order.
  const ydIntel38=id=>ydKnows('g_'+id), ydCard38=id=>run?.wave>=2?(mods?.['story'+id]||0):0;
  const ydOrderNames38={
    hunt:L('Łowcy potworów','Monster hunters'),breach:L('Saperzy','Sappers'),rescue:L('Ekipa ratunkowa','Rescue party'),
    gold:L('Łupieżcy','Plunderers'),holy:L('Egzorcyści','Exorcists'),scout:L('Zwiadowcy','Scouts')
  };
  const ydGoalNames38={captive:L('Uwolnić więźnia','Free the prisoner'),room:L('Zniszczyć komnatę','Wreck the chamber'),
    veteran:L('Pokonać weterana','Slay the veteran'),treasure:L('Zrabować skarbiec','Empty the vault')};
  function ydReadOrder38(n){
    if(n<3||run.daily||run.tutorial||stageOf()<3)return null;
    const active=run.plan38, end=n<=5?5:n<=7?7:n<=10?10:n+1+(n%5>1?1:0);
    if(active?.last>=n&&active.step===n)return active;
    const fresh=!active||n>active.last;
    const reports=run.lastSurvivors38?(run.rumors38||[]).filter(x=>!x.disproved&&x.wave<n&&n-x.wave<=2&&(x.trust??30)>0):[];
    const weights={},truth={},sources={};
    for(const x of reports){
      const t=x.type, kind=t==='loot'?'loot':t==='fear'?'fear':n>=4&&['ghost','skeleton','demon','lich','zombie'].includes(t)?'holy':
        n>=4&&['bats','shade','mara'].includes(t)?'flyers':MONSTERS[t]?'monsters':n>=6&&['fire','oil','miasma'].includes(t)?'reactions':
        ['gate','returngate','crate'].includes(t)?'block':TRAPS[t]?'traps':['kill','lost','block'].includes(t)?t:null;
      if(!kind)continue;
      const w=(x.trust??30)*Math.min(x.n||1,3)/(n-x.wave||1);
      weights[kind]=(weights[kind]||0)+w;if(!x.false)truth[kind]=(truth[kind]||0)+w;
      (sources[kind]||=[]).push(x);
    }
    const best=w=>Object.keys(w).sort((a,b)=>w[b]-w[a])[0]||'scout';
    const rescue=run.prison38?.until>=n&&run.lastSurvivors38;
    const known=best(truth),suspect=best(weights);
    // Keep an ongoing order while its premise still holds. A correction,
    // a dead agent or a new prisoner can change the next step, never a preview.
    const adjust=!!(!fresh&&(active.failed||active.lied||
      (active.origin==='scout'?known!=='scout':!truth[active.origin])||
      (rescue&&active.origin!=='lost')));
    const deciding=fresh||adjust||active.origin==='scout';
    const misled=!!(!rescue&&deciding&&known!==suspect&&n>=(run.nextLie38||0)&&Math.random()<.20);
    const kind=rescue?'lost':!deciding?active.origin:misled?suspect:known;
    const families={monsters:'hunt',flyers:'hunt',traps:'breach',block:'breach',reactions:'breach',kill:'hunt',fear:'holy',holy:'holy',lost:'rescue',loot:'gold',scout:'scout'};
    const plan=fresh?{first:n,last:end,family:families[kind],origin:kind,holds:0}:active;
    plan.family=families[kind];plan.origin=kind;
    if(fresh||!plan.method||plan.methodFamily!==plan.family)ydDoctrine38(plan,n);
    const party=kind==='loot'?'thief':kind==='scout'?null:GUILD_WANT[kind];
    const source=sources[kind]?.find(x=>!!x.false===misled);
    if(misled)run.nextLie38=n+5;
    Object.assign(plan,{step:n,kind,party,adjust,lied:misled,failed:false,source:source?.name||''});
    run.plan38=plan;
    const window=ydMissionWave38(n);
    run.goal38=window&&!omenOf(n)&&kind!=='scout'?ydGoalPick38(plan,n):null;
    return plan;
  }
  function ydGuildOrder38(n){
    const p=ydReadOrder38(n); if(!p)return null;
    const klass=p.party?HEROES[p.party].name[0]:L('zwiad','scouting');
    const tools=({fear:['altar'],kill:['acid'],traps:['decoy'],monsters:['rune'],lost:['howl'],block:['shackles'],
      reactions:['k_lab','flood','stalealembic'],holy:['altar','siren','brokenbanner','falseidol'],flyers:['veil','r_fog','falsetracks'],loot:['decoy']})[p.kind]||[];
    const usable=tools.filter(onbOk).map(id=>ITEMS[id].name);
    const text=ydOrderNames38[p.family]+' · '+ydMethods38[p.family][p.method][0]+' · '+L('fale ','waves ')+p.first+'–'+p.last+' · '+L('krok ','step ')+(n-p.first+1)+'/'+(p.last-p.first+1)+
      (p.adjust?L(' · zmiana rozkazu',' · revised orders'):'')+' · '+klass+'. '+
      (run.goal38?L('Cel · ','Objective · ')+ydGoalNames38[run.goal38.id]+' ('+run.goal38.label+'). ':'')+
      (usable.length?L('Pomogą ','Useful defenses · ')+usable.join(', ')+'.':'');
    return {text,kind:p.kind,party:p.party};
  }
  function ydOrdersRoster38(list,g,n,used){
    for(const e of list){ydPersona(e);e.natural38 ||=e.trait;if(omenK(n,'greedAll')&&!e.boss)e.trait='greedy'}
    ydMissionKit38(list,n);
    if(!g)return;
    const p=run.plan38;
    let agent=list.find(e=>e.type===g.party);
    if(g.party&&!agent){
      const j=list.findIndex((e,i)=>i>0&&!e.boss&&!e.returning&&e.type!=='cultist'&&!(OMENS[omenOf(n)]?.force||[]).includes(e.type));
      if(j>=0)agent=list[j]=ydPersona(makeHero(g.party,list[j].lvl,n,used));
      else {g.text=g.text.replace(HEROES[g.party].name[0],L('bez specjalisty','no specialist'));p.party=g.party=null;}
    }
    if(!agent){ydAgentKit38(p,list[0]);for(const e of list)e.scout38=true;return}
    agent.agent38=true;
    if(g.kind==='loot')agent.hunter=true;
    const tool=({traps:'crowbar',lost:'lantern',holy:'amulet'})[g.kind];
    if(tool&&!list.some(e=>e.inv.some(i=>i.type===tool)))agent.inv.push({type:tool,r:1,src:'guild'});
    ydAgentKit38(p,agent);
    if(n===p.last)agent.courage=Math.round(agent.courage*1.08);
  }
  function ydBrief38(add,p,wave){
    const order=run.plan38;
    if(order&&ydIntel38('order'))add(ITEMS.g_order.name,p(L('Finał w fali ','Final step on wave ')+order.last+
      (order.party?' · '+HEROES[order.party].name[0]+L(' · specjalista ma o 8% więcej odwagi.',' · specialist gains 8% courage.'):L(' · bez specjalisty.',' · no specialist.'))));
    const current=(run.rumors38||[]).filter(x=>!x.disproved&&wave-x.wave<=2);
    if(ydIntel38('rumor')&&current.length)add(ITEMS.g_rumor.name,...current.slice(-4).map(x=>p(x.name+' · '+(ITEMS[x.type]?.name||({discovery:L('odkrycie','discovery'),fear:L('strach','fear'),loot:L('skarb','treasure'),kill:L('śmierć','death'),lost:L('zaginięcie','lost')})[x.type]||x.type)+' × '+x.n)));
    if(ydIntel38('goal')&&order&&ydMissionWave38(wave+1)&&!omenOf(wave+1)){
      const estimate=order.kind!=='scout'&&ydGoalPick38(order,wave+1);
      add(ITEMS.g_goal.name,p(L('Przewidywany cel następnej fali · ','Likely next target · ')+(estimate?ydGoalNames38[estimate.id]:'Gloomheart')));
    }
    if(ydIntel38('find')){
      const place=Object.keys(run.finds38||{}).find(k=>!run.finds38[k].seen);
      if(place){
        const [x,y]=parseCell(place),[u,v]=parseCell(run.layout.entrance),dx=x-u,dy=y-v;
        add(ITEMS.g_find.name,p(L('Od wejścia ','From the entrance ')+(dx?Math.abs(dx)+(dx>0?L(' w prawo',' right'):L(' w lewo',' left')):'')+(dy?' · '+dy+L(' w dół',' down'):'')));
      }
    }
  }
  function ydHold38(h){
    if(run.wave<2||run.tutorial||run.prison38||fl.queue.length||fl.heroes.some(o=>o!==h&&!o.dead&&!o.fled)||h.boss||h.crystal)return false;
    const R=fl.rooms[h.room];if(!R||R.kind!=='room')return false;
    run.prison38={name:h.nm[0],room:R.key,until:run.wave+2,story:[...(h.saw||[])].filter(t=>MONSTERS[t]||TRAPS[t]).slice(0,6)};
    h.captive38=true;h.gone=true;h.state='prisoner';h.fled=true;h.cageIt=null;
    ydNote38(h.nm[0],L('Pozostaje w lochu przez dwie fale.','Held for two waves.'),'⚿',5);
    floatHero(h,L('Jeniec','Prisoner'),'#f7cb76',15,-1);
    return true;
  }
  function ydGoalPick38(p,n){
    const rooms=Object.values(run.intel38||{}).filter(x=>x.deep&&run.layout.cells.has(x.room));
    const picks=[];
    for(const r of rooms){
      const add=(id,w,extra={})=>picks.push({id,room:r.room,label:r.label,w,...extra});
      if(run.prison38?.room===r.room&&run.prison38.until>=n)add('captive',30,{label:run.prison38.name});
      ydOffer38(p,r,add,n);
      if(r.gold>=1&&p.family==='gold')add('treasure',18);
      if(r.power>10&&['breach','holy','hunt'].includes(p.family))add('room',Math.min(14,r.power/5));
      if(r.veteran&&p.family==='hunt')add('veteran',20+r.fame,{denId:r.veteran,label:r.name});
    }
    for(const x of picks){
      const recent=(run.priorGoals38||[]).includes(x.id);
      if(x.id==='captive')x.w+=100;
      else x.w+=((Object.keys(ydGoalNames38).indexOf(x.id)*17+n*23+(run.missionSalt38||0))%29)*.62-(recent?28:0);
    }
    return picks.sort((a,b)=>b.w-a.w)[0]||null;
  }
  function ydGoalHero38(h){
    const g=run.goal38;
    if(!g||g.done||g.vacant382||h.crystal||h.fleeing||h.goHome||h.lost||panicking(h)||goingOut()||fl.fearless||h.boss||h.state==='fight')return false;
    return h.orders38||!h.reject38&&(h.entry.agent38||ydNature38(h)!=='brave'&&(ydNature38(h)==='greedy'&&g.id==='treasure'||ydNature38(h)==='caring'&&g.id==='captive'||ydTasks38[g.id]?.motives.includes(ydMotive38(h))||h.id%2===1));
  }
  function ydGoalPath38(h,b){
    const g=run.goal38,R=fl.rooms.find(r=>r.key===g.room);
    if(!R||h.room===R.id)return -1;
    const known=R.tiles.filter(([x,y])=>fl.known[y*WW+x]).map(([x,y])=>y*WW+x);
    return nearestOf(b,known);
  }
  // A route to a job is not time spent doing it. Re-check the current
  // worker at every work tick so a ready ally can take over in this room.
  function ydWorker382(h){
    const d=fl.party?.duel38;
    return ydCoLive(h)&&h.hp>0&&h.nx===null&&(h.state==='walk'||h.state==='wait')&&
      !rooted(h)&&!caged(h)&&!h.captive38&&!h.crystal&&!h.homeRun&&!h.toSafe&&!exiting(h)&&
      !panicking(h)&&!talking(h)&&!fl.party.council&&!fl.fearless&&!fl.exhausted&&
      !(d&&[d.left,d.right,d.swing?.from,d.swing?.to].includes(h.id))&&
      !(h.actionCue==='drink'&&h.cueUntil>fl.time);
  }
  function ydJobTarget382(g,r){
    if(g.id==='captive')return run.prison38?.room===g.room&&run.prison38.name===g.label;
    if(g.id==='seal'){
      const site=run.finds38?.[g.room];
      return site?.seen&&!site.buried;
    }
    const loot=g.id==='treasure'||g.id==='cache';
    if(!loot&&g.id!=='sketch'&&g.id!=='lure')return true;
    for(const it of fl.items.values()){
      if(loot?!isLoot(it.type):it.type!==g.type)continue;
      if(slotRoom(it.type,it.homeX??it.x,it.homeY??it.y)===r.id)return true;
    }
    return false;
  }
  function ydGoalTick38(crew,dt){
    const g=run.goal38;if(!g||g.done)return;
    const party=crew.filter(ydGoalHero38);
    for(const h of party)if(!h.goalSign38){
      h.goalSign38=true;ydGesture38(h,'⚑');floatHero(h,ydGoalNames38[g.id],'#f4cf89',12,-1);
    }
    const room=fl.rooms.find(r=>r.key===g.room);
    if(!room)return;
    const here=party.filter(h=>h.room===room.id&&!caged(h));
    const veteran=g.id==='veteran'&&[...fl.items.values()].find(m=>m.denId===g.denId);
    if(g.id==='veteran'){
      if(!veteran||veteran.hp>0||!veteran.watch38)return;
      veteran.off38=run.wave+1;
    }else{
      const h=here.find(ydWorker382);
      if(!h)return;
      // Only a worker on site can discover that the target has gone.
      if(!ydJobTarget382(g,room)){
        g.vacant382=true;
        for(const o of party)o.needPlan=true;
        return;
      }
      h.job382=fl.time;
      ydStoryGoal38(g,h);
      if(!g.work)ydNote38(ydGoalNames38[g.id],h.nm[0]+' · '+g.label,'⚑',3);
      g.work=(g.work||0)+dt;
      if(g.work<(ydTasks38[g.id]?.seconds||3)+ydCard38('goal1')){
        h.state='wait';h.timer=.55;h.needPlan=true;tacticalCue(h,'repair',.5);
        return;
      }
      if(ydTasks38[g.id])ydMissionWin38(g,here,room);
      else if(g.id==='captive'){
        if(!run.prison38)return;
        run.saved38=run.prison38;delete run.prison38;
      }else if(g.id==='room')run.sacked38={wave:run.wave+1,room:g.room};
      else if(g.id==='treasure'){
        for(const [k,it] of fl.items)if(isLoot(it.type)&&roomOf(it.x,it.y)===room.id)fl.items.delete(k);
        const loss=Math.floor(fl.essence*Math.max(0,.15-.04*ydCard38('goal2')));
        fl.essence-=loss;g.stolen=loss;
      }
    }
    g.done=true;
    ydHighlight38('order',L('Cel gildii','Guild objective'),ydNote38(ydGoalNames38[g.id],L('Cel osiągnięty. ','Objective complete. ')+g.label,'⚑',6));
    for(const h of here){
      ydGesture38(h,'✓');
      if(h!==leader()&&fl.patT>S.waveTime*.5&&h.hp<h.max*.65)h.goHome=true;
      h.needPlan=true;
    }
  }
  function ydWorldEnd(){
    const n=run.wave,p=run.plan38,g=run.goal38,stats=fl.stats;
    for(const a of fl.heroes)if(a.fled&&!a.dead&&!a.captive38&&a.claim38){
      if(a.claim38.exaggerate)run.rumors38.push({type:'demon',n:1,name:a.nm[0],wave:n,false:true,trust:28});
      else if(a.claim38.honest)run.rumors38.push({type:a.claim38.fallen?'kill':'discovery',n:1,name:a.nm[0]+' + '+a.claim38.with,wave:n,false:false,trust:70});
    }
    if(run.saved38){
      run.lastSurvivors38++;
      for(const type of run.saved38.story)run.rumors38.push({type,wave:n,name:run.saved38.name,trust:90,n:1,false:false});
      delete run.saved38;
    }
    if(run.prison38?.until<=n)delete run.prison38;
    const survivors=fl.heroes.filter(h=>h.fled&&!h.captive38&&!h.dead);
    run.intel38={};
    const rooms=fl.rooms.filter(r=>r.kind==='room'),score=r=>Math.abs(fl.ent.x-r.tiles[0][0])+Math.abs(fl.ent.y-r.tiles[0][1]);
    const depth=Math.max(...rooms.map(score),1);
    for(const r of rooms){
      if(inB('veil',r.id)||!survivors.some(h=>h.rooms.has(r.key)||h.rooms.has(r.id)))continue;
      const items=[...fl.items.values()].filter(m=>slotRoom(m.type,m.homeX??m.x,m.homeY??m.y)===r.id);
      const famous=items.filter(m=>m.history38?.length).sort((a,b)=>b.fame-a.fame)[0];
      const power=items.reduce((s,m)=>s+(m.w?.p||0)+(m.lt||0),0);
      run.intel38[r.key]={...ydRoomFacts38(r,items,survivors),room:r.key,label:L('Pokój ','Room ')+(r.id+1),deep:score(r)>=.48*depth,power,
        veteran:famous?.denId,fame:famous?.fame,name:famous?.denName,gold:items.filter(i=>isLoot(i.type)).length};
    }
    if(!p||p.step!==n)return;
    const agent=fl.heroes.find(h=>h.entry.agent38);
    p.failed=!!agent?.dead;
    if(p.lied)stats.falseOrder38=1;
    if(!fl.crystalLost&&(!g||!g.done))p.holds++;
    if(p.last===n&&p.holds===p.last-p.first+1){stats.stopped38=1;fl.essence+=5*ydCard38('order1')}
    if(agent?.dead&&ydCard38('order2'))fl.essence+=2*ydCard38('order2');
    if(g)run.priorGoals38=[...(run.priorGoals38||[]),g.id].slice(-4);
    if(!g||g.done)return;
    if(ydTasks38[g.id])ydMissionStop38(g);
    stats['prevent38'+g.id]=1;
    if(g.id==='captive')fl.essence+=8;
    if(g.id==='treasure')stats.treasureTale=(stats.treasureTale||0)+.2;
    for(const m of fl.items.values())if(MONSTERS[m.type]&&(g.id==='veteran'?m.denId===g.denId:g.id==='room'&&fl.rooms[roomOf(m.x,m.y)]?.key===g.room))m.fame=(m.fame||0)+2;
    ydNote38(ydGoalNames38[g.id],L('Rozkaz udaremniony.','Orders foiled.'),'⚑',5);
  }
