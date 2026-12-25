  // An order keeps a single method through its two or three steps. Scouts
  // have no specialist; their method applies to their first explorer instead.
  const ydMissionWave38=n=>[4,7,9].includes(n)||n>10&&n%5===4;
  const ydMethods38={
    hunt:[[L('Nagonka','Drive hunt'),'boots'],[L('Stalowa przynęta','Iron bait'),'charm'],[L('Pod światło','Backlight'),'lantern']],
    breach:[[L('Podważanie','Pry loose'),'crowbar'],[L('Oględziny','Survey'),'amulet'],[L('Wyburzenie','Demolition'),'bomb']],
    rescue:[[L('Przeczesanie','Sweep'),'lantern'],[L('Nosze','Stretcher crew'),'potion'],[L('Szybka kolumna','Rapid relief'),'boots']],
    gold:[[L('Wytrych','Lockpick'),'crowbar'],[L('Kurierzy','Couriers'),'boots'],[L('Wycena klątw','Curse appraisal'),'amulet']],
    holy:[[L('Procesja','Procession'),'lantern'],[L('Błogosławieństwo','Blessing'),'charm'],[L('Egzorcyzm','Exorcism'),'amulet']],
    scout:[[L('Świetliki','Fireflies'),'lantern'],[L('Goniec','Runner'),'boots'],[L('Czujka','Lookout'),'amulet']]
  };
  function ydDoctrine38(p,n){
    run.missionSalt38??=Math.floor(Math.random()*32768);
    const book=run.methods38||={};
    p.methodFamily=p.family;
    p.method=book[p.family]=((book[p.family]??(run.missionSalt38+n))+1)%3;
  }
  function ydAgentKit38(p,agent){
    const type=ydMethods38[p.family]?.[p.method]?.[1];
    if(type&&agent&&!agent.inv.some(x=>x.type===type))agent.inv.push({type,r:1,src:'guild'});
  }
  const ydTasks38={};
  function ydTask38(id,name,trophy,art,seconds,motives,pl,en){
    ydGoalNames38[id]=name;
    ydTasks38[id]={trophy,art,seconds,motives,lines:L(pl,en).split('|')};
  }
  ydTask38('sketch',L('Odrysować mechanizm','Copy the mechanism'),L('Pęknięty cyrkiel','Broken compass'),'spikes',4,['secret','story'],
    'Przytrzymaj sprężynę.|Zaznaczę, gdzie strzela.|Palcami? Za podwójną stawkę.|Narysuj też moje palce.',
    'Hold the spring steady.|I’ll mark the firing arc.|Double pay for bare hands.|Draw my fingers while you can.');
  ydTask38('seal',L('Zapieczętować odkrycie','Seal the discovery'),L('Wosk cechowy','Guild wax'),'rune',4.5,['safety','secret'],
    'Którą stroną przyłożyć pieczęć?|Herbem do kamienia.|Ja tu tylko trzymam świecę.|Obywatelom wstęp wzbroniony!',
    'Which side of the seal goes down?|Crest against the stone.|I’m just here to hold the candle.|Closed by royal appointment!');
  ydTask38('cache',L('Opróżnić skrytkę','Raid the cache'),L('Dno sakwy','Purse lining'),'loot',3,['treasure','meal'],
    'Pod dnem jest drugie dno.|Rozdzielmy zapasy.|Masz pierwsze. Drugie moje.|Ile pięter ma ten kufer?',
    'There’s another bottom under this one.|Let’s split the supplies.|You got the top. I get the rest.|How tall is this chest?');
  ydTask38('vigil',L('Odczytać imiona poległych','Read the names of the fallen'),L('Wypalony knot','Spent wick'),'bones',5,['friend','peace'],
    'Kogo brakuje na liście?|Czytaj. Ja zapalę światło.|Wiesz, kogo tu zabrakło przez ciebie.|Ostatni to podpis skryby.',
    'Who’s missing from the roll?|Read on. I’ll light the wick.|You know whose name belongs here.|That last one signed the list.');
  ydTask38('atlas',L('Zmierzyć rozstaje','Chart the junction'),L('Sznur mierniczy','Measuring cord'),'mirror',4,['home','story'],
    'Trzy wyjścia. Zaznacz nasze.|Strzałka w stronę domu.|Mapę dostanie ten, kto zapłaci.|Narysuję nas tu mniejszych.',
    'Three ways out. Mark ours.|One arrow pointing home.|Maps cost money, friend.|We’ll fit if I draw us smaller.');
  ydTask38('recipe',L('Pobrać próbkę jadu','Collect a venom sample'),L('Zielona fiolka','Green vial'),'miasma',3.5,['secret','safety'],
    'Jedna kropla wystarczy.|Już trzymam korek.|Najpierw pokaż ręce.|Kapnęło mi do zupy.',
    'We only need one drop.|I’ve got the stopper.|Show me your hands first.|There goes my soup.');
  ydTask38('lure',L('Oznaczyć legowisko','Mark the den'),L('Trop na pergaminie','Bundle of spoor'),'goblin',4,['revenge','glory'],
    'Kreda przy wejściu do nory?|Zostawię znak na wysokości oczu.|Wejdź głębiej. Poczekam.|Mało tu już napisów?',
    'Chalk at the mouth of the den?|I’ll put it at eye level.|Crawl in. I’ll wait here.|There’s room under the graffiti.');
  ydTask38('relic',L('Oczyścić relikwię','Purify the relic'),L('Pęknięta aureola','Cracked halo'),'altar',4.5,['peace','praise'],
    'Ta rzecz zna moje imię.|Powtórz za mną modlitwę.|Mnie też sporo o tobie mówi.|Spytaj o imię mojego konia.',
    'It knows my name.|Repeat the prayer after me.|It told me plenty about you.|Ask it what I named my horse.');
  function ydRoomFacts38(r,items,heroes){
    const site=run.finds38?.[r.key],seen=heroes.filter(h=>h.rooms.has(r.key)||h.rooms.has(r.id));
    const known=items.filter(m=>seen.some(h=>h.saw?.has?.(m.type)||h.known?.has?.(m.type))||m.detected||m.watch38?.active);
    return {trap:known.find(m=>TRAPS[m.type])?.type,den:known.find(m=>MONSTERS[m.type])?.type,
      poisoned:known.some(m=>['miasma','acid','spider','poison'].includes(m.type)),
      haunted:known.some(m=>['ghost','skeleton','lich','demon','zombie','mara'].includes(m.type)),
      dead:fl.heroes.some(h=>h.dead&&h.room===r.id),fork:r.doors.length>=2,
      site:site?.seen&&!site.buried&&seen.some(h=>site.visitors?.includes(h.id))};
  }
  function ydOffer38(p,r,add,n){
    const offer=(id,fit,w,extra)=>add(id,w+(fit.includes(p.family)?8:0),extra);
    if(r.trap)offer('sketch',['breach'],6,{type:r.trap});
    if(r.site)offer('seal',['holy','breach'],9);
    if(r.gold)offer('cache',['gold'],7);
    if(r.dead)offer('vigil',['rescue','holy'],11);
    if(r.fork)offer('atlas',['rescue'],4);
    if(r.poisoned)offer('recipe',['breach','hunt'],10);
    if(r.den)offer('lure',['hunt'],6,{type:r.den});
    if(r.haunted)offer('relic',['holy'],11);
  }
  function ydMissionScene38(a,b,g){
    const id='mission.'+g.id;if(g.vacant382||!ydGoalHero38(a)||!ydWorker382(a)||fl.worldSeen38?.[id])return;
    const k=ydEnding38(id,ydTemperWeights38(b,[Math.max(.5,4+ydRelation38(b,a).trust/10),1+b.mood.anger/15,2]));
    if(k<0)return;
    const q=ydTasks38[g.id].lines;
    if(!ydScene38({a,b,key:id,kind:'world',title:ydGoalNames38[g.id],lines:[q[0],q[k+1]],icon:'⚑',ending:k}))return;
    fl.scene38.mission382=g;
  }
  function ydMissionReply382(s){
    const {a,b,ending:k,mission382:g}=s,r=fl.rooms[a.room];
    (fl.worldSeen38||={})[s.key]=true;
    ydCoShift(a,b,[6,-7,4][k],[8,-6,1][k],['gift','insult','joke'][k]);
    if(k===2)a.fear=Math.max(0,a.fear-5);
    if(run.goal38===g&&!g.done&&!g.vacant382&&r?.key===g.room&&ydGoalHero38(a)&&ydWorker382(a)&&ydJobTarget382(g,r))
      g.work=Math.max(0,(g.work||0)+[.7,-.6,0][k]);
  }
  function ydMissionWin38(g,here,room){
    run.aftermath38={id:g.id,type:g.type,wave:run.wave+1,room:g.room};
    if(g.id==='seal'&&run.finds38?.[g.room])run.finds38[g.room].blocked38=run.wave+1;
    if(g.id==='vigil')for(const h of here){h.fear=Math.max(0,h.fear-12);h.mood.anger*=.5}
    if(g.id==='cache')for(const h of here){h.stamina=Math.min(h.staminaMax,h.stamina+12)}
    if(g.id==='relic')for(const h of here)ydLiftCurse382(h);
    if(g.id==='recipe')for(const h of here)h.hp=Math.min(h.max,h.hp+3);
  }
  function ydMissionKit38(list,n){
    const a=run.aftermath38;
    if(!a||a.wave!==n||!list.length)return;
    const type=({recipe:'potion',cache:'bomb',relic:'amulet'})[a.id];
    if(type)(list.find(e=>!e.inv.some(i=>i.type===type))||list[0]).inv.push({type,r:1,src:'guild'});
    if(a.id==='vigil')for(const e of list)e.courage+=3;
  }
  function ydMissionStart38(){
    const a=run.aftermath38;if(!a||a.wave!==run.wave)return;
    const r=fl.rooms.find(r=>r.key===a.room);if(!r)return;
    if(a.id==='atlas'){for(const [x,y] of r.tiles)markKnown(x,y);for(const d of r.doors)markKnown(d.x,d.y)}
    if(a.id==='sketch'||a.id==='lure')for(const it of fl.items.values())if(it.type===a.type&&slotRoom(it.type,it.x,it.y)===r.id){
      if(a.id==='sketch')it.detected=true;
      else {it.jamUntil=6;it.cd=Math.max(it.cd||0,6);markKnown(it.x,it.y)}
    }
  }
  function ydMissionStop38(g){
    if(['lure','vigil','relic'].includes(g.id)){
      for(const m of fl.items.values())if(MONSTERS[m.type]&&fl.rooms[roomOf(m.x,m.y)]?.key===g.room)m.fame=(m.fame||0)+1;
    }else if(g.id==='atlas'||g.id==='sketch'){
      for(const x of run.rumors38||[])if(x.wave===run.wave)x.trust=Math.max(8,x.trust-8);
    }else fl.essence+=g.id==='cache'?4:2;
  }
