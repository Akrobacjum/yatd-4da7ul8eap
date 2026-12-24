  // Scene captions refer to facts recorded by the simulation. The eyewitness
  // account can exaggerate, but the adjacent time and all rewards stay factual.
  function ydMoments38(){
    const narrator=fl.heroes.find(h=>h.type==='chronicler');
    const moments=(fl.chronicle38||[]).map(e=>({...e})), names=fl.heroes.map(h=>h.nm[0]);
    const add=(title,detail,art,time,score)=>moments.push({title,detail,art,time:Math.floor(time),score});
    const first=names[0];
    if(first)add(first,L('Pierwszy krok w ciemność.','The first step into darkness.'),'falsedoor',0,1);
    const carrier=fl.heroes.find(h=>h.crystalAt>0);
    if(carrier)add(carrier.nm[0],L('Gloomheart zmienia właściciela.','The Gloomheart changes hands.'),'heavychest',carrier.crystalAt,5);
    for(const h of fl.heroes)if(h.dead&&h.pyre38==null&&h.outKind==='dead'){
      const d=(fl.deaths||[]).find(d=>d.id===h.id);
      add(h.nm[0],L('Tu kończy się wyprawa.','The road ends here.'),'bones',d?.t??fl.time,2);
    }
    add(L('Koniec najazdu','The raid ends'),fl.crystalLost?L('Gloomheart znika za bramą.','The Gloomheart vanishes beyond the gate.'):
      fl.hunger?.ate?L('Głód bierze górę.','Hunger takes its toll.'):L('Gloomheart zostaje w lochu.','The Gloomheart stays in the dungeon.'),'gate',fl.time,7);
    // The first hero can also be the carrier. Deduplicate before deciding
    // how many factual fallback frames are needed.
    add(L('Wyprawa','The expedition'),names.join(', ')||L('Pusta brama','Empty gate'),'torch',0,0);
    const seen=new Set(), details=new Set(), frames=moments.sort((a,b)=>b.score-a.score).filter(e=>!seen.has(e.title)&&!details.has(e.detail)&&seen.add(e.title)&&details.add(e.detail)).slice(0,5);
    if(frames.length>3&&frames.at(-1).score===0)frames.pop();
    frames.sort((a,b)=>a.time-b.time);
    for(const e of frames){
      e.art ||=e.icon==='✦'&&e.title.includes(' · ')&&!e.title.startsWith(L('Ostatni ogień','A final flame'))?'portrait':e.title?.includes(L('Ostatni ogień','A final flame'))?'fire':
        ({'♥':'portrait','!':'alarmplate','⚔':'pendulum','☁':'miasma','⚑':'gate','+':'flood','?':'mirror','✦':'coffin','$':'heavychest','🤝':'goblin'})[e.icon]||'bones';
      if(e.fact38&&!e.title.startsWith(e.fact38))e.title=e.fact38+' · '+e.title;
      if(e.said)e.detail=e.open?(e.open+'  /  '+e.detail):(e.said+' · „'+e.detail+'”');
      if(e.art==='heavychest'&&e.title===carrier?.nm[0])e.art='altar';
    }
    if(narrator&&frames.length){
      const voice=({dramatic:L('A za nimi szło sto smoków.','And a hundred dragons followed.'),loyal:L('O potknięciach zmilczę.','I shall omit the stumbles.'),
        spiteful:L('Naocznych świadków było aż nadto.','Too many witnesses to deny it.'),greedy:L('Za drugi egzemplarz liczę podwójnie.','Copies cost extra.'),
        coward:L('Piszę zza tarczy.','Written from behind a shield.'),sentimental:L('Pamiętam każde imię.','I remember every name.')})[ydNature38(narrator)]||L('Tak to zapamiętam.','This is how I will remember it.');
      frames[0].by=narrator.nm[0]+' · '+voice;
    }
    return frames;
  }
  function ydReadMoments38(list,events){
    list.classList.add('gh-scenes38');
    if(events[0]?.by)list.append(el('div','gh-by38',events[0].by));
    for(const e of events){
      const row=el('div','gh-row38'),copy=el('div'),image=el('div');
      image.innerHTML=ydIllustrate38(e.art);
      copy.append(el('strong','',e.title),el('div','',e.detail));
      row.append(image,el('time','',mmss(e.time)),copy);list.append(row);
    }
  }
  // An explorer may make one detour per visited room towards a visible
  // feature. It must still be reachable and never takes priority over danger.
  function ydErrand38(h,B,intent,goal){
    if(!ydCoOn()||!['follow','lead','explore','heart'].includes(intent)||h.room<0||fl.patT>S.waveTime*.68||
      h.fleeing||h.goHome||h.crystal||fl.gem||fl.fearless||h.lost||goingOut()||panicking(h)||fl.party.plan==='retreat'||h.state==='fight')return -1;
    const r=fl.rooms[h.room];
    if(r?.kind!=='room'||r.id===fl.heart.room)return -1;
    let e=h.errand38;
    if(e&&e.room===r.id&&e.until>fl.time&&tIdx(h)!==e.to&&B().dist[e.to]>0)return e.to;
    h.errand38=null;
    const done=h.searched38||={};
    if(done[r.key]||fl.time<4||h.errandAt38>fl.time||!ydSafe38(h))return -1;
    done[r.key]=true;
    const avid=['curious','careful','greedy','superstitious','vain'].includes(ydNature38(h));
    const pair=alive().find(o=>o!==h&&o.room===h.room&&ydRelation38(h,o).trust>20);
    const plan=h.course38?.plan, search=['secret','treasure','story','safety'].includes(ydMotive38(h));
    if(Math.random()>(avid?.83:search?.74:plan==='assault'?.14:.43))return -1;
    const b=B(),roomItems=[...fl.items.values()].filter(it=>roomOf(it.x,it.y)===h.room);
    const objects=roomItems.filter(it=>isLoot(it.type)||it.type==='mirror'||it.type==='portrait'||it.type==='bones');
    const focus=(ydMotive38(h)==='friend'||ydNature38(h)==='loyal')&&pair?pair:search&&objects[0]||r.tiles[h.quirk%r.tiles.length];
    const x=focus.tx??focus.x??focus[0],y=focus.ty??focus.y??focus[1];
    let best=-1,max=-Infinity;
    for(const [u,v] of r.tiles){
      const i=v*WW+u,d=b.dist[i];if(d<2||d>8||i===goal||!fl.known[i]||!walkable(u,v)||fl.items.has(key(u,v))||ydFloorBusy(u,v))continue;
      const score=-Math.abs(u-x)-Math.abs(v-y)+(fl.visited?.[i]?0:2)+Math.min(d,4)*.26;
      if(score>max){best=i;max=score}
    }
    if(best>=0){
      h.errand38={room:r.id,to:best,until:fl.time+5};h.errandAt38=fl.time+12;
      ydGesture38(h,ydMotive38(h)==='friend'&&pair?'♥':'?');
      if(!fl.quirkAt38||fl.time>=fl.quirkAt38){
        fl.quirkAt38=fl.time+12;floatHero(h,ydQuirk(h),'#ead5ac',11,-1);
      }
      fl.stats.detours38=(fl.stats.detours38||0)+1;
    }
    return best;
  }
