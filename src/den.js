  // 0.38: dungeon residents. Permanent traits are attached to a placement,
  // never to a coordinate. A move, an upgrade or a trip home keeps the owner.
  const DEN_NAMES = L(
    'Zgrzyt Szelma Pisk Gniew Gulgot Trzask Pętelka Figa Nędza Bzik Guzik Cierń Kruszyna Popiół Mruk Świst Kłaczek Skwarek Ciemka Błysk Kleks Łoskot Szpilka Szept Sadza Szrama Czkawka Fuks Połysk Drzazga Zmora Skra Rzęsa Kłos Chrypka Łata Raban Grzmot Pech Marchew Chrobot Klops Guz Popłoch Mrok Wrzask Flinta Łapka',
    'Gnash Knave Pip Spite Gurgle Snap Loop Fig Misery Whim Button Thorn Crumb Ash Grump Whistle Fluff Bacon Dusk Flash Ink Clatter Pin Whisper Soot Scar Hiccup Chance Gleam Splint Nightmare Spark Lash Rye Wheeze Patch Racket Thunder Jinx Carrot Crunch Dumpling Lump Panic Gloom Shriek Flint Paw'
  ).split(' ');
  const DEN_BODIES = {
    nimble:'goblin sapper imp hoarder rats',watch:'skeleton zombie jailer bellkeeper warlord',
    hunt:'hound tracker spider archer',haunt:'ghost shade bats mara mourner siren',
    heavy:'ogre slaggolem bridgetroll demon jelly',magic:'shaman lich'
  };
  const DEN_BODY = Object.fromEntries(Object.entries(DEN_BODIES).flatMap(([kind,list])=>list.split(' ').map(type=>[type,kind])));
  const DEN_DUETS = [
    ['hound','spider','web','web'],['siren','archer','song','charm'],['goblin','bridgetroll','bridge','gold'],
    ['ghost','shade','nightfall','shade'],['bellkeeper','tracker','bell','steel'],['shaman','ogre','heal','life'],
    ['lich','skeleton','bones','ecto'],['jailer','imp','key','gold'],['sapper','hoarder','bait','gold'],
    ['mourner','mara','dream','hex'],['jelly','rats','rats','toxin'],['slaggolem','demon','furnace','fire'],
    ['bats','zombie','swarm','plague'],['warlord','archer','volley','steel'],['mara','ghost','terror','ecto'],
    ['*','*','rivals','blood']
  ];
  const DEN_CALM=new Set(('watch lesson claw spot list lunch promotion quiet clean anniversary rookie chair secret return glory split pet envy night '+
    'password pension toll lost prisoner hire truce hungry address shoes caught complaint scar habit memory fame').split(' '));
  const DEN_SCARS = {
    ember:['Osmalony','Cinder', 'ogień w komnacie','fire in the room'],
    coal:['Czarny Kieł','Coal Fang','wiele pożarów','repeated fires'],
    cut:['Szrama','Notch','rany po ostrzach','blade wounds'],
    iron:['Żelazny Bok','Ironhide','kolejne ciężkie rany','survived heavy blows'],
    sun:['Mrużek','Squint','blask zaklęcia','a flash of magic'],
    ears:['Nasłuch','Keen Ear','walka po ciemku','fighting blind'],
    boast:['Zadarta Głowa','Chin Up','przepłoszony bohater','drove a hero off'],
    chase:['Postrach','Scourge','kolejne ucieczki','repeated routs'],
    trophy:['Kolekcjoner','Collector','pokonany weteran','defeated a veteran'],
    buckle:['Złota Klamra','Gold Clasp','drugi znany rywal','defeated another veteran'],
    home:['Stróż','Warden','obrona tego samego pokoju','guarded the same room'],
    post:['Ostoja','Anchor','wiele wart w jednym pokoju','held the same post'],
    howl:['Wyjec','Howler','przerażeni goście','terrified the guests'],
    chill:['Lodowaty','Frostbite','kolejne krzyki','heard more screams'],
    aid:['Opiekun','Keeper','pomoc rannym','aided the wounded'],
    balm:['Balsam','Balm','kolejni ocaleni','helped more friends'],
    pack:['Wataha','Packmate','wspólne polowanie','hunted in a pair'],
    twin:['Bliźniak','Twin','kolejne duety','more combined attacks'],
    guard:['Żywa Tarcza','Shield','obrona przed złodziejem','faced the thief'],
    lock:['Rygiel','Bolt','kolejne starcie o serce','defended the Heart again'],
    grit:['Uparty','Last Stand','przeżycie o włos','survived by a hair'],
    dent:['Wgniecenie','Dent','drugi raz o włos','escaped death twice'],
    scout:['Wędrowiec','Rover','walka z dala od posterunku','fought away from home'],
    trail:['Tropiciel','Pathfinder','walka podczas kolejnych patroli','fought on patrol again']
  };
  // A trace still takes up one of two slots. Its lesson is chosen once
  // and saved by action name so adding a new habit cannot reroll old saves.
  const DEN_LESSONS={
    ember:['mage','brace focus warn','na widok maga','on seeing a mage'],
    coal:['fire','back shield warn','przy ogniu','near fire'],
    cut:['cut','brace counter back','po zranieniu','after a wound'],
    iron:['siege','brace counter pair','w zwarciu','in melee'],
    sun:['light','back focus distract','przy świetle kapłana','in holy light'],
    ears:['quiet','warn pair brace','w cichej komnacie','in a quiet room'],
    boast:['fear','focus warn pair','gdy widzi strach','on sensing fear'],
    chase:['flee','focus distract warn','na widok ucieczki','against a runner'],
    trophy:['return','counter focus warn','na widok znajomej twarzy','against a familiar face'],
    buckle:['boss','brace pair distract','przy dowódcy','near a commander'],
    home:['home','brace shield warn','na własnej warcie','at the home post'],
    post:['exit','counter brace back','przy drzwiach','at a doorway'],
    howl:['cry','pair focus distract','po pierwszym krzyku','after the first scream'],
    chill:['group','distract shield back','w tłumie','in a crowd'],
    aid:['wound','shield pair mend','przy rannym sojuszniku','near an injured ally'],
    balm:['promise','mend shield warn','pamiętając obietnicę','remembering a promise'],
    pack:['duet','pair focus mend','po wspólnej akcji','after teaming up'],
    twin:['friend','shield pair warn','przy przyjacielu','with a friend'],
    guard:['carrier','focus warn counter','gdy widzi Gloomheart','against a carrier'],
    lock:['gold','purse counter distract','na dźwięk monet','at the sound of coins'],
    grit:['weak','brace back warn','w ostatniej chwili','at death’s door'],
    dent:['tired','focus brace back','przy zdyszanym intruzie','against a tired raider'],
    scout:['roam','back warn pair','poza posterunkiem','away from the post'],
    trail:['lone','focus distract counter','gdy ktoś zabłądzi','against a lost soul']
  };
  const DEN_MOVES={
    brace:L('kryje słaby bok','protects a weak side'),
    focus:L('wybiera cel','picks a target'),
    warn:L('wzywa posiłki','calls a patrol'),
    back:L('cofa się','steps away'),
    counter:L('odpowiada na cios','prepares a counter'),
    pair:L('zgrywa atak','times a joint attack'),
    shield:L('osłania kompana','covers a partner'),
    distract:L('myli intruza','misdirects the intruder'),
    mend:L('godzi się z sąsiadem','makes peace with a neighbour'),
    purse:L('śledzi sakwę','follows a purse')
  };
  function denLesson(m,key){
    const row=DEN_LESSONS[key];if(!row)return;
    const learned=m.den.lessons||={},options=row[1].split(' ');
    if(!options.includes(learned[key])){
      const bias=denWant(denMotive(m)),favour={glory:'focus',friend:'shield',shelter:'brace',trade:'purse',watch:'warn'}[bias];
      const index=(m.denId+(m.quirk||0)+(m.den.rounds||0))%3;
      learned[key]=options[(index+Math.max(0,options.indexOf(favour)))%3];
    }
    return learned[key];
  }
  function denLessonText(m,key){
    return DEN_MOVES[denLesson(m,key)]+' '+denWord(DEN_LESSONS[key],2);
  }
  function denPractice(m,h,near,group){
    if(!m.history38.length||run.wave<=1)return;
    const t=denShift(m),used=t.lessons||=[];
    if(t.practiceAt>fl.time||used.length>=m.history38.length)return;
    const friend=near.find(o=>denAffinity(m,o)>1),hurt=near.find(o=>o.hp<o.max*.65);
    const signal={
      mage:group.find(q=>q.type==='mage'),fire:group.find(q=>statusOn(q,'burn'))||t.fire,
      cut:t.hurt,siege:h.foe===m,light:group.find(q=>q.type==='priest'||q.type==='paladin'),
      quiet:isRt(h.room,'hush')||!h.bubble,fear:group.find(q=>q.fear>q.courage*.5),
      flee:group.find(q=>q.fleeing),return:group.find(q=>q.entry?.returning||t.oldHurt?.includes(denHeroName(q))),
      boss:group.find(q=>q.boss||q.id===fl.party.leaderId),
      home:m.homeX==null||m.homeX===m.x&&m.homeY===m.y,
      exit:fl.rooms[h.room]?.doors?.some(o=>Math.abs(o.x-h.tx)+Math.abs(o.y-h.ty)<3),
      cry:t.frights,group:group.length>1,wound:!!hurt,promise:near.some(q=>m.den.promise===q.denId),
      duet:t.duets,friend:!!friend,carrier:group.find(q=>q.crystal),gold:group.find(q=>q.gold>0),
      weak:m.hp<m.max*.3,tired:group.find(q=>q.winded||q.hp<q.max*.4),
      roam:t.patrol||m.homeX!=null&&(m.x!==m.homeX||m.y!==m.homeY),lone:group.find(q=>q.lost||q.alone)
    };
    for(const key of m.history38){
      if(used.includes(key)||!denKnown(key))continue;
      const event=signal[DEN_LESSONS[key][0]];if(!event)continue;
      const target=typeof event==='object'?event:h,move=denLesson(m,key),until=fl.time+1.6;
      const mate=near.find(q=>m.den.promise===q.denId)||hurt||friend||near[0];
      if(['pair','mend','shield'].includes(move)&&!mate)continue;
      let icon='!',partner=target;
      if(move==='brace'){t.sulk=t.cover=until;icon='+';}
      else if(move==='back'){
        if(!denStep(m,{x:2*m.x-target.tx,y:2*m.y-target.ty})){t.cover=t.sulk=until;}
        else t.ran=true;
        icon='⇆';
      }else if(move==='warn'){
        const guard=near.find(q=>YD_PATROL[q.type]||YD_HUNTER[q.type]);
        if(!guard)continue;
        denCall(guard,target,2.4);partner=guard;
      }else if(move==='shield'){
        denShift(mate).cover=until;t.sulk=until;denAid38(t,mate);partner=mate;icon='+';
      }else if(move==='mend'){
        denRelate(m,mate,1);denRelate(mate,m,1);
        m.mood.anger=Math.max(0,m.mood.anger-8);m.den.promise=mate.denId;
        partner=mate;icon='♥';
      }else if(move==='distract'){
        if(Math.hypot((m.gx??m.x+.5)-target.tx-.5,(m.gy??m.y+.5)-target.ty-.5)>2.5)continue;
        target.blindUntil=Math.max(target.blindUntil||0,fl.time+.45);t.sulk=until;icon='?';
      }else{
        t.focus=until;t.mark=move==='counter'?(t.lastAttacker??target.id):target.id;
        t.sulk=until+1;icon='⚔';
        if(move==='pair'){const u=denShift(mate);u.mark=t.mark;u.focus=until;u.sulk=until+1;partner=mate;}
        if(move==='purse'){t.goldTarget=target.id;t.snatch=true;icon='$';}
      }
      if(!(m.gesture38?.until>fl.time))ydGesture38(m,icon,partner);
      used.push(key);t.practiceAt=until+1;denCount('denPractice38');
      return;
    }
  }
  const denWord=(s,i=0)=>s&&L(s[i],s[i+1]);
  const denNature=a=>typeof ydNature38==='function'?ydNature38(a):a.trait;
  const denCardLevel=id=>typeof ydCard38==='function'?ydCard38(id)||0:0;
  const denKnown=t=>Object.hasOwn(DEN_SCARS,t);
  const denHeroName=h=>[].concat(h.nm||HEROES[h.type]?.name?.[+!!h.female]||'?')[0];
  const denMon=m=>m&&MONSTERS[m.type]&&!m.temp;
  const denOff=m=>m.off38===run.wave||m.muted38===run.wave;
  const denCount=k=>fl.stats[k]=(fl.stats[k]||0)+1;
  function ydDenInit(m) {
    if(!denMon(m))return;
    if(!m.denId){
      m.denId=run.denSerial=(run.denSerial||0)+1;
      const used=new Set([...fl.items.values()].map(q=>q.denName));
      m.denName=pick(DEN_NAMES.filter(n=>!used.has(n)))||DEN_NAMES[m.denId%DEN_NAMES.length]+' '+m.denId;
      m.denBorn=run.wave;
    }
    ydPersona(m);
    m.history38 ||= [];
    m.fame ??=0;
    m.den ||= {scares:0,rounds:0,links:{},records:{},routed:[],hitBy:[],duets:0};
    return m;
  }
  function denShift(m) {
    if(m.watch38?.wave===run.wave)return m.watch38;
    ydDenInit(m);
    return m.watch38={wave:run.wave,hits:0,frights:0,scares:0,duets:0,saved:0,hurt:0,
      oldHurt:m.den.hitBy.slice(),warmup:denNature(m)==='lazy'?1:0,slain:m.slain||0,posts:{},active:false};
  }
  function denAid38(t,mate){
    t.saved++;
    (t.aided38||={})[mate.denId]=t.saved;
  }
  const denAffinity=(a,b)=>a.den?.links?.[b?.denId]||0;
  function denRelate(a,b,n) {
    if(!a?.den||!b?.den||a===b)return;
    const old=denAffinity(a,b);
    a.den.links[b.denId]=clamp(old+n,-8,8);
    if(Math.sign(old)!==Math.sign(a.den.links[b.denId]))a.den.comrade=b.denName;
  }
  function denMemo(pool,who) {
    const n=denHeroName(who),i=pool.indexOf(n); if(i>=0)pool.splice(i,1);
    pool.unshift(n);if(pool.length>4)pool.pop();
  }
  function ydDenLine(m,text,duration){
    if(m.hp<=0||m.down||hiddenAmbush(m))return;
    m.bubble={text,prio:3,at:fl.time,until:fl.time+duration};
    m.saidUntil=m.bubble.until;
    denCount('denLines38');
  }
  function ydDenMark(m,x,feet,top){
    if(!m.history38?.length||hiddenAmbush(m))return;
    const h=feet-top, px=Math.max(1,Math.round(h/44));
    ctx.save();
    ctx.translate(Math.round(x),Math.round(feet-h*.39));
    ctx.scale((m.face||1)*px,px);
    m.history38.forEach((v,i)=>{
      if(!denKnown(v))return;
      ctx.save();ctx.translate(i?4:-5,0);
      if(['cut','iron','grit','dent'].includes(v)){
        for(let j=0;j<5;j++){
          ctx.fillStyle='#45172b';ctx.fillRect(-Math.floor(j/2),j-5,2,2);
          ctx.fillStyle='#ed9876';ctx.fillRect(-Math.floor(j/2),j-5,1,1);
        }
      } else if(['ember','coal'].includes(v)){
        ctx.fillStyle='#211726';ctx.fillRect(-1,-4,4,5);ctx.fillStyle='#b35730';ctx.fillRect(0,-3,2,1);
      }else{
        const ribbon=['aid','balm','pack','twin'].includes(v)?'#4daf94':['sun','ears','scout','trail'].includes(v)?'#849dd6':'#ad4057';
        ctx.fillStyle='#24152b';ctx.fillRect(-2,-3,5,6);
        ctx.fillStyle=ribbon;ctx.fillRect(-1,-1,3,4);
        ctx.fillStyle='#efbe65';ctx.fillRect(-1,-2,3,2);
        ctx.fillStyle='#fff0b0';ctx.fillRect(0,-2,1,1);
      }
      ctx.restore();
    });
    ctx.restore();
  }
  function ydDenCard(m){
    if(!ydDenInit(m))return '';
    const p=m.den, traces=m.history38.filter(denKnown), known=typeof ydIntel38==='function'&&ydIntel38('veteran');
    const text=x=>{const s=document.createElement('span');s.textContent=String(x);return s.innerHTML};
    const names=traces.map(k=>denWord(DEN_SCARS[k])+' · '+denLessonText(m,k)+(known?' ('+denWord(DEN_SCARS[k],2)+')':'')).join(' · ');
    const mates=[...fl.items.values()].filter(x=>denMon(x)&&x!==m&&Math.abs(denAffinity(m,x))>=2);
    const friend=mates.sort((a,b)=>Math.abs(denAffinity(m,b))-Math.abs(denAffinity(m,a)))[0];
    const records=[L('Spłoszeni ','Routed ')+p.scares,L('Pokonani ','Defeated ')+(m.slain||0), L('Duety ','Duets ')+p.duets];
    const heard=ydCryLabel38(m.watch38?.cry38);
    if(heard)records.push(heard);
    if(DEN_DECISIONS[p.lastAction])records.push(DEN_DECISIONS[p.lastAction]);
    if(denOff(m))records.push(L('Poza walką w tej fali','Out of action this wave'));
    if(p.hitBy.length)records.push(L('Rany od ','Hurt by ')+p.hitBy[0]);
    if(p.routed.length)records.push(L('Ucieka przed nim ','Fears them ')+p.routed[0]);
    if(friend)records.push((denAffinity(m,friend)>0?L('Kumpel ','Ally '):L('Rywal ','Rival '))+friend.denName);
    return '<div style="border-left:3px solid #bc9456;padding:4px 9px;background:#1f1b23;color:#eddfc9;line-height:1.24">'+
      '<strong style="color:#ffda8f">'+text(m.denName)+' · '+text(ydTrait(m))+'</strong> · '+L('Sława ','Fame ')+Math.round(m.fame)+'<br>'+
      text(ydQuirk(m))+' · '+L('Marzenie: ','Wants ')+text(ydWish(m))+'<br>'+
      '<span style="color:#bec6ca">'+text(records.join(' · '))+'</span>'+
      (names?'<br><b style="color:#dcb586">'+text(names)+'</b>':'')+'</div>';
  }

  // Keep the distinction between proximity and contact. Standing in a room
  // with an intruder is not a qualifying wave. Record the actual blow or fear.
  function ydDenHit(m,dmg,by){
    if(!denMon(m)||!m.denId||dmg<=0)return dmg;
    const s=denShift(m);
    s.active=true;
    ydContact38(m,by,s);
    const burn=by?.type==='mage', light=!by&&DRIFT[m.type];
    if(burn)s.fire=true;
    if(light)s.light=true;
    if(by&&s.lastAttacker!==by.id){s.lastAttacker=by.id;denMemo(m.den.hitBy,by);}
    if(s.hurt<=0)m.mood.anger=Math.min(100,m.mood.anger+18);
    s.hurt+=dmg;

    if(run.wave<=1)return dmg;
    const marks=m.history38;
    let k=(marks.includes('cut')||marks.includes('iron')) ? .975 : 1;
    if(burn&&(marks.includes('ember')||marks.includes('coal')))k-=.025;
    if(m.hp<m.max*.25&&(marks.includes('grit')||marks.includes('dent')))k-=.025;
    if(s.cover>fl.time)k-=.035;
    return dmg*Math.max(.95,k);
  }
  function ydDenAttack(m,h){
    if(!denMon(m)||!m.denId)return;
    const s=denShift(m);s.active=true;
    ydContact38(m,h,s);
    if(h.crystal)s.guard=true;
    if(s.target!==h.id){s.target=h.id;s.hits++;s.struck=fl.time;}
    if(m.homeX!=null&&(m.homeX!==m.x||m.homeY!==m.y))s.patrol=true;
    ydStoryVeteran38(m,h,s);
  }
  function ydDenScare(h,type,amount){
    if(!MONSTERS[type]||!(amount>0))return;
    const now=fl.time;
    let m=h.denScary38;
    if(m?.type!==type||m.hp<=0||m.down||h.denCheck38<now){
      m=null;let best=Infinity;
      for(const q of fl.items.values())if(q.type===type&&q.hp>0&&!q.down&&!q.temp&&q.denId){
        const d=Math.hypot((q.gx??q.x+.5)-h.tx-.5,(q.gy??q.y+.5)-h.ty-.5);
        if(d<best&&ydLocal38(q,h,3,false)){best=d;m=q;}
      }
      h.denScary38=m;h.denCheck38=now+.65;
    }
    if(!m)return;
    const s=denShift(m);s.frights+=amount;s.active=true;
    h.denScareAt38=now;
    if(h.crystal)s.guard=true;
  }
  function ydDenFlee(h){
    const m=h.denScary38;
    if(!m||m.hp<=0||h.denScareAt38<fl.time-.5||h.denRouted38===m.denId)return;
    h.denRouted38=m.denId;
    denMemo(m.den.routed,h);
    denShift(m).scares++;m.den.scares++;
    m.fame+=2+denCardLevel('veteran1');
    m.mood.pride=Math.min(100,m.mood.pride+24);
  }
  function ydDenDown(m,by){
    if(!denMon(m)||!m.denId)return;
    denShift(m).fell=true;
    if(!by||run.wave<=1)return;
    for(const o of fl.items.values()){
      if(!denMon(o)||!o.den||o.hp<=0||o.down||denAffinity(o,m)<2||!ydLocal38(m,o,7,false))continue;
      const s=denShift(o);
      if(['coward','tearful','careful'].includes(denNature(o))){
        o.ydFearUntil=fl.time+2.25;s.ran=true;
        ydGesture38(o,'!',m);
      }else{
        s.mark=by.id;s.focus=fl.time+6;o.mood.anger=Math.min(100,o.mood.anger+30);
        if(YD_HUNTER[o.type]||YD_PATROL[o.type])denCall(o,by,5);
        ydGesture38(o,'⚔',m);
      }
      denCount('denWitness38');break;
    }
  }
  function denCall(m,h,seconds) {
    const s=m.ydMob||={};
    if(s.alarm>fl.time&&s.called!==h.id)return;
    s.alarm=fl.time+seconds;s.called=h.id;
    if(!s.step)s.next=0;
  }
  function ydDenPower(m){
    if(run.wave<=1||!m.watch38)return 1;
    const s=m.watch38;
    let k=s.focus>fl.time?.025:s.sulk>fl.time?-.025:0;
    if(denNature(m)==='lazy'&&s.struck!=null)k+=fl.time<s.struck+.6?-.04:fl.time<s.struck+1.2?.04:0;
    if(m.hp>m.max*.85&&m.history38.some(k=>k==='grit'||k==='dent'))k-=.015;
    return 1+clamp(k,-.05,.05);
  }
  function ydDenPace(m){
    if(run.wave<=1||!m.history38)return 1;
    const marks=m.history38;
    let k=marks.includes('iron')||marks.includes('cut')?-.025:0;
    if(marks.includes('home')||marks.includes('post'))k+=m.ydMotion==='return'?.03:-.02;
    if(marks.includes('scout')||marks.includes('trail'))k+=m.ydMotion==='patrol'?.03:-.015;
    if(marks.includes('chase')||marks.includes('boast'))k+=m.hunt?.025:-.025;
    return 1+clamp(k,-.05,.05);
  }
  function ydDenAim(m,h){
    if(run.wave<=1||!m.watch38)return 0;
    const s=m.watch38;
    return (s.mark===h.id&&s.focus>fl.time?6:0)+(denNature(m)==='spiteful'&&s.lastAttacker===h.id?3:0)+
      (s.goldTarget===h.id&&h.gold?4:denNature(m)==='greedy'&&h.gold?2:0)+(denNature(m)==='coward'&&h.hp<h.max*.3?2:0);
  }
  function ydDenMagic(m,other){
    if(run.wave<=1||!m.den||!other.den||m===other)return 1;
    const v=denAffinity(m,other);
    return 1+clamp(v*(m.history38.includes('aid')||m.history38.includes('balm')?.02:.01),-.05,.05);
  }
  function denPair(a,b) {
    for(const [x,y,id,ink] of DEN_DUETS){
      if(x==='*')return denAffinity(a,b)<-1?{a,b,id,ink}:null;
      if(a.type===x&&b.type===y)return {a,b,id,ink};
      if(b.type===x&&a.type===y)return {a:b,b:a,id,ink};
    }
  }
  // Draw from real nearby allies. A duet never brings a unit from another
  // part of the dungeon. Do not steal a target from a current melee.
  function denDuoEffect({a,b,id,ink},h,end){
    const x=denShift(a),y=denShift(b),until=fl.time+3;
    x.duets++;y.duets++;a.den.duets++;b.den.duets++;
    denCount('duets38');
    for(const m of [a,b])ydBurst(m.gx??m.x+.5,m.gy??m.y+.5,ink,8,'ring',{glyph:'star',r:.65});
    fxLine(a.gx??a.x+.5,a.gy??a.y+.5,b.gx??b.x+.5,b.gy??b.y+.5,.55,'236,182,105');
    if(run.wave<=1||!h||h.dead||h.fled||h.gone||end===1||end===3)return;
    // Each partnership trades something different. One hero in reach,
    // a specific ally, a temporary state. No direct damage or extra shot.
    const crew=alive().filter(q=>q.room===h.room), close=(m,q,range)=>
      Math.hypot((m.gx??m.x+.5)-q.tx-.5,(m.gy??m.y+.5)-q.ty-.5)<=range;
    const aim=(t,q)=>{t.mark=q.id;t.focus=until;};
    const dazzle=(q,n)=>{q.blindUntil=Math.max(q.blindUntil||0,fl.time+n)};
    (x.duo38||={})[b.denId]=x.duets;
    (y.duo38||={})[a.denId]=y.duets;
    denCount('denTandem_'+id);
    switch(id){
      case 'web':
        // Hound drives the runner into the spider's actual reach.
        denCall(a,h,3);aim(x,h);
        if(close(b,h,2.7))setStatus(h,'slow',1.25,b.type);
        break;
      case 'song': {
        // The archer singles out the listener nearest the singer.
        const listener=crew.find(q=>q.seducer===a)||crew.find(q=>close(a,q,2))||h;
        aim(y,listener);x.sulk=until;
        if(close(a,listener,2))setStatus(listener,'marked',1.5,a.type);
        break;
      }
      case 'bridge':
        // Leave the troll in place. The goblin returns behind its cover.
        if(denStep(a,b))x.ran=true;
        y.cover=until;
        if(close(b,h,2))setStatus(h,'slow',.65,b.type);
        break;
      case 'nightfall': {
        // Turn off the lead scout's sight. The shade takes the rear.
        const last=crew.find(q=>q!==h&&(q.lost||q.alone))||crew.at(-1)||h;
        aim(x,h);aim(y,last);
        if(close(a,h,2.6))dazzle(h,1);
        break;
      }
      case 'bell': {
        // A genuine tracker alarm picks out a carrier before a noisy raider.
        const quarry=crew.find(q=>q.crystal)||crew.find(q=>q.gold>0)||h;
        denCall(b,quarry,4);aim(y,quarry);a.face=Math.sign(quarry.tx-a.x)||a.face;
        break;
      }
      case 'bones':
        // The skeleton backs into the lich's ward, sacrificing reach.
        denStep(b,a);y.cover=until;y.sulk=until;
        x.cover=fl.time+1.3;
        break;
      case 'heal':
        // Close the distance for the existing healer tick, never add HP here.
        if(b.hp<b.max&&Math.max(Math.abs(a.x-b.x),Math.abs(a.y-b.y))>2)denStep(a,b);
        y.cover=until;denAid38(x,b);a.den.promise=b.denId;
        break;
      case 'key': {
        // An imp intercepts the rescuer while the jailer defends the cell.
        const rescuer=crew.find(q=>q.id===fl.party.rescuerId)||crew.find(q=>q.type==='rogue')||h;
        aim(y,rescuer);x.cover=until;
        if(close(b,rescuer,1.8))dazzle(rescuer,.65);
        break;
      }
      case 'bait': {
        // One partner eyes the purse. The other prepares to intercept a thief.
        const rich=crew.reduce((rich,q)=>q.gold>rich.gold?q:rich,h);
        y.goldTarget=rich.id;y.snatch=true;aim(x,rich);
        if(rich.gold>0)denStep(a,{x:rich.tx,y:rich.ty});
        break;
      }
      case 'dream': {
        // A lullaby works on an exhausted listener, not every passing hero.
        const sleeper=crew.find(q=>q.winded||q.state==='rest')||h;
        aim(x,sleeper);aim(y,sleeper);
        if(close(b,sleeper,2)&&(sleeper.winded||sleeper.fear>sleeper.courage*.5))setStatus(sleeper,'dazed',.55,b.type);
        break;
      }
      case 'rats':
        // The rats pile on to an already glued boot or circle toward the jelly.
        if(close(a,h,2)&&close(b,h,2)&&statusOn(h,'slow'))setStatus(h,'marked',2,b.type);
        else if(close(a,h,2))setStatus(h,'slow',.8,a.type);
        else denStep(b,a);
        y.snatch=true;
        break;
      case 'furnace':
        // The golem braces and loses tempo, the demon presses the attack.
        x.cover=until;x.sulk=until;aim(y,h);
        if(close(a,h,1.6)&&!h.boss)dazzle(h,.45);
        break;
      case 'swarm': {
        // Bats screen eyes at close range. The zombie moves in from the side.
        const eyes=crew.find(q=>close(a,q,1.7));
        if(eyes){aim(x,eyes);dazzle(eyes,.8);}
        denStep(b,{x:h.tx+Math.sign(b.y-h.ty),y:h.ty-Math.sign(b.x-h.tx)});
        break;
      }
      case 'volley': {
        // The warlord draws a bead on an exposed backliner and then covers
        // the archer. Existing attack speed and interception rules still apply.
        const back=crew.find(q=>q.type==='priest'&&close(b,q,4))||crew.find(q=>q!==h&&close(b,q,4))||h;
        aim(y,back);y.cover=until;x.sulk=until;
        break;
      }
      case 'terror': {
        // The pair chooses the most shaken witness and redirects both drifts.
        const shaken=crew.reduce((p,q)=>p.fear/p.courage>q.fear/q.courage?p:q,h);
        aim(x,shaken);aim(y,shaken);
        if(close(b,shaken,2)&&shaken.fear>0)shaken.mood.anger=Math.min(100,shaken.mood.anger+6);
        break;
      }
      case 'rivals':
        // One truce, two memories. Future aid is possible even if they lose.
        denRelate(a,b,2);denRelate(b,a,2);
        b.den.promise=a.denId;a.den.promise=b.denId;
        a.mood.anger=Math.max(0,a.mood.anger-14);b.mood.anger=Math.max(0,b.mood.anger-14);
        x.cover=y.cover=fl.time+1.5;
        break;
    }
  }
  // One short sidestep on free floor for a post-bound guard, never a new
  // chasing AI. The existing reservation grid still owns every movement.
  function denStep(m,destination) {
    if(!ydOnDuty(m)||m.walking||m.ydMob?.step||m.hunt||fl.check?.lock?.has(m)||
       alive().some(h=>h.foe===m)||!fl.ydTransit||!fl.ydHomes)return false;
    const r=roomOf(m.x,m.y),hx=m.homeX??m.x,hy=m.homeY??m.y;
    const target=DIRS.map(([dx,dy])=>[m.x+dx,m.y+dy]).filter(([x,y])=>
      roomOf(x,y)===r&&Math.abs(hx-x)+Math.abs(hy-y)<=1&&ydGroundStop(m,x,y)&&!fl.ydTransit.has(key(x,y))&&
      !ydDear(x,y)&&!alive().some(h=>(h.x===x&&h.y===y)||(h.nx===x&&h.ny===y)))
      .sort(([x,y],[u,v])=>Math.hypot(x-destination.x,y-destination.y)-Math.hypot(u-destination.x,v-destination.y))[0];
    if(!target)return false;
    (m.ydMob||={}).quirk??=.4;
    return ydBeginStep(m,m.ydMob,[target],'patrol');
  }
  // Habits decide what a resident pays attention to. A private wish and
  // an actual memory can turn the same trigger into different tactics.
  const DEN_INSTINCT=('watch friend shelter trade glory watch friend trade friend shelter watch glory trade shelter shelter '+
    'watch glory shelter watch shelter friend glory trade trade shelter friend glory friend shelter friend '+
    // Doors, coins, lucky knocks, corks, stones, maps, breaths, hiccups, handles, torches.
    'friend trade shelter trade friend watch shelter shelter watch glory '+
    'watch watch watch trade friend glory shelter watch watch trade '+
    'trade friend watch trade friend shelter glory watch shelter glory '+
    'watch trade trade shelter shelter watch shelter watch glory friend '+
    'friend watch shelter friend watch watch glory shelter trade shelter '+
    'watch glory glory friend shelter shelter watch glory trade friend').split(' ');
  const DEN_MOTIVE={revenge:'glory',glory:'glory',fame:'glory',peace:'shelter',home:'shelter',safety:'shelter',
    meal:'trade',treasure:'trade',friend:'friend',praise:'friend',story:'watch',secret:'watch'};
  const denInstinct=i=>DEN_INSTINCT[i%DEN_INSTINCT.length]||'watch';
  const denMotive=a=>typeof ydMotive38==='function'?ydMotive38(a):a.wish;
  const denWant=w=>DEN_MOTIVE[w]||'watch';
  function denHabitRow(i){
    if(DEN_HABITS[i])return DEN_HABITS[i];
    const row=typeof ydHabitTalk38!=='undefined'&&ydHabitTalk38[i];
    if(!row||row.length!==6)return null;
    // The party book lists a bargain before a refusal. Residents use
    // support, challenge, barter, retreat in that order.
    return [ydFresh38(row.slice(0,2)),row[2],row[4],row[3],row[5]];
  }
  const DEN_DECISIONS={
    revenge:L('poluje na dawnego wroga','hunting a former foe'),
    brace:L('osłania dawną ranę','protecting an old wound'),
    shield:L('osłania towarzysza','covering an ally'),
    share:L('dzieli się tropem','sharing a trail'),
    pick:L('wypatruje sakiewki','eyeing a purse'),
    watch:L('obserwuje intruza','watching an intruder'),
    boast:L('popisuje się na warcie','showing off on duty')
  };
  function denDecision(m,h,near){
    const t=denShift(m),p=m.den,what=denInstinct(m.quirk),want=denWant(denMotive(m));
    const name=denHeroName(h),remember=t.oldHurt?.includes(name)||p.rival===name;
    const wary=want==='shelter'||what==='shelter'||denNature(m)==='careful';
    const ally=near.find(q=>q.denId===p.promise&&denAffinity(m,q)>0)||near.find(q=>denAffinity(m,q)>1)
      ||near.find(q=>denAffinity(m,q)>=0);
    if(remember){
      if(denMotive(m)==='revenge'||!wary&&what==='glory')return ['revenge',h];
      if(ally&&(want==='friend'||what==='friend'))return ['share',ally];
      if(wary||p.fellWave===run.wave-1)return ['brace',h];
    }
    if(ally&&(ally.hp<ally.max*.65||ally.denId===p.promise)&&(what==='friend'||want==='friend'||denAffinity(m,ally)>2))return ['shield',ally];
    if(h.gold&&(what==='trade'||want==='trade')&&!h.boss&&!h.crystal)return ['pick',h];
    if(ally&&(what==='friend'||want==='friend')&&(p.duets||p.rounds||denMotive(m)==='friend'))return ['share',ally];
    if(wary&&(m.hp<m.max*.6||p.fellWave===run.wave-1||m.history38.includes('cut')))return ['brace',h];
    if((what==='glory'||want==='glory')&&(p.routed.includes(name)||m.fame||m.mood.pride>20))return ['boast',h];
    return ['watch',h];
  }
  function denResolve(m,h,near){
    const s=denShift(m),[action,target]=denDecision(m,h,near),until=fl.time+2.2;
    s.action=action;
    m.den.lastAction=action;
    if(action==='watch')return;
    if(action==='pick'){
      s.snatch=true;
      s.goldTarget=h.id;
      ydGesture38(m,'$',h);
    }else if(action==='shield'){
      denShift(target).cover=until;
      denAid38(s,target);m.den.promise=0;
      ydGesture38(m,'+',target);
    }else if(action==='share'){
      const other=denShift(target);
      other.mark=h.id;other.focus=until;
      s.mark=h.id;s.focus=until;
      ydGesture38(m,'!',target);
    }else if(action==='brace'){
      s.cover=until;s.sulk=until;
      ydGesture38(m,'?',h);
    }else{
      s.mark=h.id;s.focus=until;
      if(action==='boast')s.sulk=until+1;
      ydGesture38(m,'⚔',h);
    }
    denCount('denChoices38');
  }
  // Body-specific choices share only the movement/aim primitives. Every
  // option has a required event, a bounded cost and a real actor to affect.
  const DEN_PLAYS={
    nimble:'dodge decoy coin shift mend screen warn sneak',
    watch:'dodge gate shield handoff mend warn flank hold',
    hunt:'dodge bait pounce handoff screen mend scatter flank',
    haunt:'veer panic mislead scatter mend veil witness haunt',
    heavy:'dodge gate hold shield flank mend screen decoy',
    magic:'dodge veil warn shield mend handoff ward decoy'
  };
  for(const key of Object.keys(DEN_PLAYS))DEN_PLAYS[key]=DEN_PLAYS[key].split(' ');
  function denRespond(m,h,near,group){
    const t=denShift(m),kind=DEN_BODY[m.type],now=fl.time;
    if(run.wave<=1||!kind||t.reactAt>now)return;
    const next=now+1.8,ally=near.find(q=>denAffinity(m,q)>0)||near[0];
    const wounded=near.find(q=>q.hp<q.max*.64&&!q.down&&!(q.watch38?.cover>now));
    const foe=near.find(q=>denAffinity(m,q)<0&&(q.hp<q.max*.6||m.hp<m.max*.6||q.watch38?.lastAttacker===h.id));
    const loose=group.find(q=>q!==h&&(q.lost||q.alone||q.winded))||group.find(q=>q!==h);
    const ready=near.find(q=>YD_PATROL[q.type]||YD_HUNTER[q.type]);
    const purse=group.find(q=>q.gold>0&&!q.boss&&!q.crystal);
    const weak=group.find(q=>q.fear>.45*q.courage||q.winded||q.lost);
    const d=Math.hypot((m.gx??m.x+.5)-h.tx-.5,(m.gy??m.y+.5)-h.ty-.5);
    const home=fl.rooms[h.room],door=home?.doors?.find(o=>Math.abs(o.x-m.x)+Math.abs(o.y-m.y)<=2);
    const condition={
      dodge:m.hp<m.max*.5&&!t.ran&&!h.crystal,decoy:ally&&d>1.5&&d<4,coin:purse&&!t.stole,
      shift:loose&&d<3,mend:foe,screen:wounded&&d<4,warn:ready&&h.crystal,sneak:!m.walking&&h.fleeing,
      gate:door&&!t.block,shield:wounded,handoff:ally&&ally.watch38?.lastAttacker!=null,flank:loose&&d>1.7,
      hold:h.foe===m||m.hp<m.max*.55,bait:ally&&d>2,pounce:h.winded||h.slowUntil>now||h.crystal,
      scatter:loose&&(h.fleeing||h.crystal||h.foe),veer:loose&&t.hurt,panic:weak,
      mislead:loose&&d<2.2,veil:wounded||ally&&ally.ydFearUntil>now,witness:group.find(q=>t.oldHurt?.includes(denHeroName(q))),
      haunt:group.find(q=>q.alone||q.lost),ward:ally&&t.hurt
    };
    const seen=t.plays||=[];
    const choices=DEN_PLAYS[kind].filter(k=>condition[k]&&!seen.includes(k));
    if(!choices.length)return;
    const play=ydPick38(choices,k=>k==='mend'?6:k==='dodge'||k==='shield'?4:1);
    const aim=(s,q)=>{s.mark=q.id;s.focus=next;};
    const away={x:2*m.x-h.tx,y:2*m.y-h.ty};
    const toward={x:h.tx,y:h.ty};
    let icon='!',target=h;
    switch(play){
      case 'dodge':
        if(denStep(m,away)){t.ran=true;m.ydFearUntil=next;}
        else{t.sulk=t.cover=next;}
        icon='?';break;
      case 'decoy':
        if(!denStep(m,away))return;
        t.sulk=next;denShift(ally).cover=next;target=ally;icon='⇆';break;
      case 'coin':
        t.snatch=true;t.goldTarget=purse.id;aim(t,purse);target=purse;icon='$';break;
      case 'shift':
        if(!denStep(m,{x:loose.tx,y:loose.ty}))return;
        target=loose;icon='⇆';break;
      case 'mend':
        denRelate(m,foe,2);denRelate(foe,m,1);m.den.promise=foe.denId;
        m.mood.anger=Math.max(0,m.mood.anger-15);foe.mood.anger=Math.max(0,foe.mood.anger-9);
        target=foe;icon='♥';break;
      case 'screen':
        if(!denStep(m,{x:(wounded.x+h.tx)/2,y:(wounded.y+h.ty)/2}))return;
        target=wounded;denShift(wounded).cover=next;denAid38(t,wounded);t.sulk=next;icon='+';break;
      case 'warn':
        denCall(ready,h,3.8);target=ready;t.call=true;break;
      case 'sneak':
        if(!denStep(m,toward))return;
        if(h.gold)t.snatch=true;
        icon='⇆';break;
      case 'gate':
        if(!denStep(m,door))return;
        t.block=true;t.cover=next;denCount('denBlock38');break;
      case 'shield':
        denShift(wounded).cover=next;denAid38(t,wounded);t.sulk=next;
        target=wounded;icon='+';break;
      case 'handoff': {
        const q=group.find(o=>o.id===ally.watch38.lastAttacker);
        if(!q)return;
        aim(t,q);target=q;
        if(YD_HUNTER[m.type]||YD_PATROL[m.type])denCall(m,q,2);
        else if(!DRIFT[m.type])denStep(m,ally);
        icon='⚔';break;
      }
      case 'flank':
        if(!denStep(m,{x:h.tx+Math.sign(h.ty-loose.ty),y:h.ty-Math.sign(h.tx-loose.tx)}))return;
        icon='⇆';break;
      case 'hold':
        t.sulk=t.cover=next;
        if(m.ydMob&&!m.walking)m.ydMob.next=next;
        icon='+';break;
      case 'bait':
        if(!denStep(m,ally))return;
        denShift(ally).mark=h.id;denShift(ally).focus=next;t.sulk=next;
        target=ally;icon='?';break;
      case 'pounce':
        aim(t,h);if(YD_HUNTER[m.type])denCall(m,h,2.4);
        t.sulk=next+1.3;icon='⚔';break;
      case 'scatter':
        aim(t,loose);target=loose;
        if(ally){aim(denShift(ally),h);denShift(ally).sulk=next+1;}
        icon='⇆';break;
      case 'veer':
        aim(t,loose);t.cover=next;target=loose;icon='?';break;
      case 'panic':
        aim(t,weak);target=weak;icon='⚔';break;
      case 'mislead':
        aim(t,loose);h.blindUntil=Math.max(h.blindUntil||0,now+.4);target=loose;icon='⇆';break;
      case 'veil':
        target=wounded||ally;denShift(target).cover=next;t.sulk=next;
        if(target.ydFearUntil>now)target.ydFearUntil=Math.max(now,target.ydFearUntil-.7);
        icon='+';break;
      case 'witness':
        aim(t,condition.witness);target=condition.witness;m.den.rival=denHeroName(target);icon='⚔';break;
      case 'haunt':
        aim(t,condition.haunt);target=condition.haunt;t.sulk=next+1;icon='?';break;
      case 'ward':
        target=ally;denShift(ally).cover=t.cover=next;t.sulk=next+1;icon='+';break;
    }
    t.reactAt=now+6;seen.push(play);
    denCount('denResponse_'+play);
    if(!(m.gesture38?.until>now))ydGesture38(m,icon,target);
  }
  function denTactic(m,h,near,group) {
    const t=denShift(m),body=DEN_BODY[m.type];
    if(t.next>fl.time||!h||h.dead||m.hp<=0||m.down||hiddenAmbush(m))return;
    t.next=fl.time+5+(denNature(m)==='lazy'?2:0);
    if(run.wave<=1)return;
    if(!t.action)denResolve(m,h,near);
    else denRespond(m,h,near,group);
    const f=near.find(q=>denAffinity(m,q)>1),r=near.find(q=>denAffinity(m,q)<-1);
    if(f&&f.hp<f.max*.5&&!(f.watch38?.cover>fl.time)){
      denShift(f).cover=fl.time+2.3;denAid38(t,f);denCount('denHelp38');
      ydGesture38(m,'+',f);
    }else if(r&&r.watch38?.scares>t.scares&&denNature(m)!=='caring'){
      t.mark=h.id;t.focus=fl.time+2;t.sulk=fl.time+4;
      denCount('denRace38');
    }
    const d=Math.hypot((m.gx??m.x+.5)-h.tx-.5,(m.gy??m.y+.5)-h.ty-.5);
    switch(body){
      case 'nimble': {
        if(d<1.8&&!t.stole&&h.gold>0&&!h.crystal&&!h.boss&&!h.denPick38&&(t.snatch||denNature(m)==='greedy'||denMotive(m)==='treasure')){
          if(!dropItem(h,null,1,true))return;
          h.gold--;t.stole=true;h.denPick38=true;

          ydGesture38(m,'$',h);denCount('denPick38');
        }else if(m.type==='goblin'&&m.hp<m.max*.6&&denNature(m)==='coward'){
          const trap=[...fl.items.values()].find(i=>TRAPS[i.type]&&roomOf(i.x,i.y)===h.room&&!i.disabled);
          if(trap&&denStep(m,trap))t.ran=true;
        }
        break;
      }
      case 'watch': {
        if(!t.call){
          const q=near.find(q=>YD_PATROL[q.type]||YD_HUNTER[q.type]);
          if(q&&m.type!=='bellkeeper'){
            denCall(q,h,denAffinity(m,q)>0?4:2);t.call=true;denCount('denCall38');ydGesture38(m,'!',q);
          }
        }
        if(!t.shifted&&(h.fleeing||h.crystal)&&d>1.5)t.shifted=denStep(m,h);
        break;
      }
      case 'hunt': {
        const partner=near.find(q=>DEN_BODY[q.type]==='hunt');
        if(partner){const s=denShift(partner);s.mark=t.mark=h.id;s.focus=t.focus=fl.time+2.2;}
        else if(denNature(m)==='careful'&&!t.wait&&d>3&&!h.crystal&&!m.walking){t.wait=true;(m.ydMob||={}).next=fl.time+.5;}
        break;
      }
      case 'haunt': {
        const victim=group.find(o=>o.alone||o.lost||denNature(o)==='superstitious')||h;
        if(!t.focus||t.focus<=fl.time){t.mark=victim.id;t.focus=fl.time+2;}
        break;
      }
      case 'heavy': {
        if(!t.block&&d>2&&d<4&&m.type!=='bridgetroll'&&m.type!=='jelly'){
          const door=fl.rooms[h.room]?.doors?.find(o=>Math.abs(o.x-m.x)+Math.abs(o.y-m.y)<=2);
          if(door&&denStep(m,door)){t.block=true;denCount('denBlock38');}
        }
        break;
      }
      case 'magic': {
        const wounded=near.filter(q=>q.hp<q.max).sort((a,b)=>denAffinity(m,b)-denAffinity(m,a))[0];
        if(wounded&&denAffinity(m,wounded)>=0){
          denShift(wounded).cover=fl.time+2;denAid38(t,wounded);ydGesture38(m,'+',wounded);
        }
        break;
      }
    }
  }

  function denScenePool(a,b,mixed,calm){
    const t=denShift(a), bond=denAffinity(a,b),old=a.history38.length;
    const pool=[];
    function add(list,weight=1){
      for(const id of list.split(' ')){
        if(DEN_CALM.has(id)!==calm)continue;
        if(fl.denSeen38?.[id])continue;
        const age=run.wave-(run.seen38?.['den.'+id]??-10);
        pool.push({id,weight:weight*ydVariety38('den.'+id)*(age>=6?3:age>=2?1:.25)});
      }
    }
    if(mixed){
      const voice='voice.'+a.trait;
      if(!calm&&ydTraitTalk38[a.trait]&&!fl.denSeen38?.[voice]){
        const last=run.seen38?.['den.'+voice]??-10;
        if(run.wave-last>=2)pool.push({id:voice,weight:ydVariety38('den.'+voice)*(b.trait===a.trait?64:31)});
      }
      add('password toll weakness manners hush truce address');
      if(!calm)add('insult',.7);
      if(b.fear>b.courage*.25)add('badscare');
      if(a.den.rounds)add('pension hire review complaint',.55);
      if(b.returning||b.fame>2)add('fan');
      if(['spider','bats','rats','zombie','jelly','tracker'].includes(a.type))add('bite');
      if(!b.fleeing&&!b.crystal){
        if(['ghost','zombie','skeleton','lich','mourner'].includes(a.type))add('corpse');
        if(a.trait==='lazy'||a.trait==='dramatic')add('furniture',.4);
      }
      if(b.returning||b.nemesis)add('again',5);
      if(b.fear>b.courage*.5)add('sorry',5);
      if(b.lost||a.homeX!=null&&(a.x!==a.homeX||a.y!==a.homeY))add('lost',4);
      if(caged(b))add('bars',12);
      if(alive().some(caged))add('prisoner',5);
      if(a.den.hitBy.includes(denHeroName(b)))add('grudge',5);
      if(b.saidUntil>0&&b.saidUntil>fl.time-6)add('echo',2);
      if(denMotive(a)==='meal'||denMotive(b)==='meal'||b.winded)add('hungry',5);
      if(a.trait===b.trait||a.wish===b.wish)add('alike',8);
      if(denNature(a)==='proud'||denNature(b)==='proud')add('pride',5);
      if(b.fleeing||b.goHome||b.crystal)add('bye',8);
      if(a.hp<a.max*.25)add('last',8);
      if(t.stole||denMotive(a)==='treasure')add('shoes',5);
      if(alive().some(h=>h!==b&&h.room===b.room&&h.hp<h.max*.8))add('caught',4);
      if((b.mood?.anger||0)>20&&alive().some(h=>h!==b&&h.room===b.room))add('witness',6);
      if(old||a.fame>4)add('recognition',6);
    }else{
      add('watch first bet lesson claw spot whisper sneeze list lunch quiet alarm speech chorus clean chair pet pass night');
      if(a.denBorn<run.wave&&b.denBorn<run.wave)add('anniversary',4);
      if(!a.den.rounds)add('rookie',4);
      if(bond>1)add('secret help',5);
      if(bond<0)add('peace wrong',5);
      if(a.hp<a.max*.7)add('help',6);
      if(a.fame>b.fame)add('glory promotion',5);
      if(b.fame>a.fame)add('envy',5);
      if(a.den.fellWave===run.wave-1)add('return',12);
      if(t.stole||a.slain||denMotive(a)==='treasure')add('split',4);
      if(old){
        add('scar habit mistaken memory fame',6);
        if(t.hurt)add('ache',7);
        if(a.history38.includes('trophy')||a.history38.includes('buckle'))add('trophy',10);
      }
      if(b.history38.length)add('student jealous',5);
      if(calm&&a.quirk>=0&&a.quirk<ydHabits38.length){
        const id='habit.'+a.quirk;
        if(!fl.denSeen38?.[id]&&run.wave-(run.seen38?.['den.'+id]??-10)>=4){
          const shared=a.quirk===b.quirk||denInstinct(a.quirk)===denWant(denMotive(b));
          pool.push({id,weight:(shared?100:38)*ydVariety38('den.'+id)});
        }
      }
    }
    return pool;
  }
  function denPlay(a,b,id,duet=null,victim=null) {
    const mixed=!MONSTERS[b.type], affinity=mixed?0:denAffinity(a,b);
    const personal=id==='habit.'+a.quirk;
    const voice=mixed&&id==='voice.'+a.trait&&ydTraitTalk38[a.trait];
    const script=voice?[ydFresh38(voice.slice(0,2)),voice[2],voice[4],voice[3],voice[5]]:personal?denHabitRow(a.quirk):DEN_SCRIPT[id],key='den.'+id;
    if(!script)return false;
    const tendency={
      caring:0,loyal:0,sentimental:0,brave:0,proud:1,hothead:1,spiteful:1,vain:1,
      greedy:2,curious:2,careful:2,dramatic:1,coward:3,lazy:3,tearful:3,superstitious:3
    };
    const weights=[3+affinity,2-affinity,1,1];
    if(duet)weights[0]+=4;
    weights[tendency[denNature(b)]??0]+=3;
    const instinct=denInstinct(b.quirk),motive=denWant(denMotive(b));
    for(const cue of [instinct,motive])weights[{friend:0,watch:0,glory:1,trade:2,shelter:3}[cue]??0]+=1;
    if(!mixed&&b.den.promise===a.denId)weights[0]+=4;
    if(mixed&&a.den.rival===denHeroName(b))weights[b.mood?.anger>20?1:3]+=4;
    if(b.mood?.anger>25)weights[1]+=3;
    if(denMotive(b)==='treasure')weights[2]+=3;
    if(b.mood?.fatigue>30||b.fear>b.courage*.65)weights[3]+=3;
    if((fl.party.strain38||fl.tension38||0)>55)weights[1]+=2;
    if(alive().some(h=>h!==b&&h.room===roomOf(a.x,a.y)))weights[tendency[denNature(a)]??0]+=2;
    const ending=ydEnding38(key,weights.map(v=>Math.max(.15,v)));
    if(ending===-1)return false;
    const alt=DEN_ALT[id],openers=personal||voice?[script[0]]:[script[0],script[1],alt[0],alt[5]];
    const opener=ydFresh38(openers),beat=openers.indexOf(opener);
    const lines=[opener,personal||voice?script[1+ending]:beat<2?script[2+ending]:alt[(beat-2)*5+1+ending]];
    const callback=personal||voice?null:beat<2&&ending<2 ? alt[10+ending] : DEN_VOICE[denNature(a)]?.[ending];
    if(beat===0&&id==='password'&&ending===1)lines.push(L('Tylko nie mów, że znasz.','Don’t tell them you got it.'));
    else if(beat===0&&id==='pension'&&ending===0)lines.push(L('Emerytura.','Retirement.'));
    else if(!mixed&&callback&&beat<2&&ending<2&&!run.spoken38?.includes(callback)&&Math.random()<(denNature(a)==='dramatic'?.28:.12))lines.push(callback);
    const calm=personal||DEN_CALM.has(id),icon=duet?'✦':['♥','!','$','?'][ending];
    const title=duet?a.denName+' + '+b.denName:mixed?a.denName+' · '+denHeroName(b):a.denName+' · '+b.denName;
    if(!ydScene38({key,a,b,kind:mixed?'mixed':'den',calm,title,lines,icon,major:!!duet,ending}))return false;
    a.face=Math.sign(b.x-a.x-b.y+a.y)||a.face;
    if(!mixed)b.face=-a.face;
    fl.scene38.denTalk382={id,mixed,personal,duet:!!duet,victim:victim?.id};
    return true;
  }
  function ydDenReply382(s){
    const {a,b,ending,denTalk382:{id,mixed,personal,duet,victim}}=s;
    (fl.denSeen38||={})[id]=true;
    const x=denShift(a);
    if(mixed){
      b.mood.anger=clamp(b.mood.anger+[ -5,7,0,1 ][ending],0,100);
      b.mood.pride=clamp(b.mood.pride+[2,4,0,-4][ending],0,100);
      if(ending===1){x.mark=b.id;x.focus=fl.time+3;}
      if(ending===2)x.snatch=true;
      if(ending===3)x.sulk=fl.time+2;
      if(id==='again'||id==='grudge')a.den.rival=denHeroName(b);
    }else{
      denRelate(a,b,[2,-2,1,-1][ending]);
      denRelate(b,a,[1,-1,1,0][ending]);
      if(ending===0&&(personal||['help','watch','secret','peace','return','student'].includes(id)))b.den.promise=a.denId;
      if(ending===1&&b.den.promise===a.denId)b.den.promise=0;
      if(duet){
        const pair=denPair(a,b),h=byId(victim);
        if(pair?.id===id)denDuoEffect(pair,h&&ydLocal38(a,h,7,false)&&ydLocal38(b,h,7,false)?h:null,ending);
      }
      if(ending===0&&id==='watch'&&run.wave>1)denStep(a,b);
    }
    a.mood.anger=clamp(a.mood.anger+[ -6,8,1,0 ][ending],0,100);
    a.mood.pride=clamp(a.mood.pride+[5,-3,2,-1][ending],0,100);
    return true;
  }
  // A thread lives on a placed monster, and references another placement
  // by identity. No circular references, live actors or dialogue in a save.
  // Resolution swaps the two monsters' roles. A visitor can be the first
  // respondent, but the resident who witnessed it gets to call them out.
  function denReady(a,b){
    const arc=a.den.thread;
    if(!arc||arc.other!==b.denId||!Object.hasOwn(DEN_STORIES,arc.id))return false;
    const same=arc.wave===run.wave;
    if(same&&fl.time<arc.at+6)return false;
    const now=denShift(a),mate=denShift(b),after=DEN_STORIES[arc.id].after;
    if(after==='contact')return [now,mate].some(t=>t.active&&(!same||t.contactAt>arc.at||t.struck>arc.at))||
      now.hurt+mate.hurt>(same?arc.hurt:0)||now.frights+mate.frights>(same?arc.fear:0);
    if(after==='bruise')return now.hurt+mate.hurt>(same?arc.hurt:0);
    if(after==='fright')return now.frights+mate.frights>(same?arc.fear:0);
    if(after==='clear')return !alive().some(h=>h.room===roomOf(a.x,a.y)||h.room===roomOf(b.x,b.y));
    if(after==='tomorrow')return !same;
    return true;
  }
  function denStoryOffer(a,b,h,calm,options){
    const arc=a.den.thread;
    if(arc){
      if(denReady(a,b))options.push({a,b,h,story:arc.id,close:true,w:28});
      return;
    }
    if(b.den.thread||!ydLocal38(a,b))return;
    // A witness already involved in a pending conversation cannot take
    // part in two unrelated arcs at once. Other pairs remain independent.
    if([...fl.items.values()].some(m=>m.den?.thread&&(m.den.thread.other===a.denId||m.den.thread.other===b.denId)))return;
    const t=denShift(a),bond=denAffinity(a,b),visitor=h&&ydLocal38(a,h)&&ydLocal38(b,h)&&h.hp>h.max*.25&&!h.fleeing&&!isRt(h.room,'hush')&&
      Math.abs(h.tx-b.x)+Math.abs(h.ty-b.y)<=8;
    const u=denShift(b),shared=t.active&&u.active,stress=t.hurt+u.hurt+t.frights+u.frights;
    const familiar=Math.abs(bond)>=2&&a.den.rounds&&b.den.rounds;
    // Friends need a reason to consider running away together.
    const shaken=(m,s)=>m.den.fellWave===run.wave-1||s.hurt>=m.max*.35||s.ran;
    const escape=shaken(a,t)||shaken(b,u);
    const visitKey=visitor?h.id:'';
    const evidence=s=>[s.hits,s.scares,s.saved,s.duets,Math.floor(s.hurt),!!s.ran].join('/');
    const cue=[visitKey,!!escape,...(a.denId<b.denId?[evidence(t),evidence(u)]:[evidence(u),evidence(t)])].join('/');
    if(t.lastStory38?.[b.denId]===cue||!visitor&&!shared&&!familiar&&!stress&&!t.aided38?.[b.denId]&&!t.duo38?.[b.denId]&&a.den.fellWave!==run.wave-1)return;
    const helped=t.aided38?.[b.denId],duo=t.duo38?.[b.denId];
    const triggers={
      quiet:calm,visit:visitor,coin:visitor&&h.gold>0,afraid:visitor&&h.fear>h.courage*.4,
      repeat:visitor&&(h.returning||t.oldHurt?.includes(denHeroName(h))),
      old:a.history38.length>0,help:helped&&helped!==t.thanked38?.[b.denId],
      blood:t.hurt>=(t.stitched38||0)+a.max*.15&&a.hp<a.max,
      pair:duo&&duo!==t.named38?.[b.denId],feud:bond<0,trust:bond>1&&escape,loss:a.den.fellWave===run.wave-1,scared:t.scares>0,
      boast:a.fame>b.fame+2
    };
    const pool=[];
    for(const [id,s] of Object.entries(DEN_STORIES)){
      if(!triggers[s.on])continue;
      const personal=s.want===denMotive(a)||denInstinct(a.quirk)===denWant(s.want);
      const rare=s.on!=='quiet'&&s.on!=='visit';
      pool.push({id,w:(personal?4:1)*(rare?7:1),rare});
    }
    if(pool.length){
      const relevance=(visitor ? .05 : 0)+(shared ? .1 : 0)+(familiar ? .03 : 0)+Math.min(.16,stress/400);
      options.push({a,b,h,pool,cue,w:(.035+relevance)*(pool.some(x=>x.rare)?1.5:1)});
    }
  }
  function denStoryRun({a,b,h,pool,story,close=false,cue}){
    if(!ydLocal38(a,b))return false;
    // Choose from witnessed events and the motivations of this pair.
    const id=story||ydPick38(pool,q=>q.w).id,s=DEN_STORIES[id];
    const mixed=!close&&['visit','coin','afraid','repeat'].includes(s.on);
    const first=close?b:a,second=mixed?h:close?a:b;
    const key='den.arc.'+id+'.'+Number(close);
    const accord=close&&(a.den.thread.choice===0||a.den.thread.choice===2);
    const bond=mixed?0:denAffinity(second,first),temper=denWant(denMotive(second));
    const k=ydEnding38(key,[Math.max(.25,4+bond+(accord?3:0)+(temper==='friend'?3:0)),
      Math.max(.25,2-bond+(second.mood?.anger>20?4:0)+(close&&!accord?2:0)),
      temper==='trade'||denNature(second)==='greedy'?6:2,
      temper==='shelter'||second.mood?.fatigue>30?5:1]);
    if(k<0)return false;
    const row=s.lines[Number(close)],lines=[row[close&&!accord?1:0],row[(close?2:1)+k]];
    const title=first.denName+' · '+(mixed?denHeroName(second):second.denName);
    if(!ydScene38({key,a:first,b:second,kind:mixed?'mixed':'den',title,lines,icon:['♥','!','$','?'][k],ending:k,calm:!close&&s.on==='quiet'}))return false;
    if(close)fl.scene38.focus38=L('Sprawy potworów','Monster business');
    fl.scene38.denBeat={id,k,close,cue,owner:a.denId,other:b.denId,guest:mixed?h.id:null,before:fl.stats.denConvos38||0};
    return true;
  }
  function denStorySettle(){
    const scene=fl.scene38,x=scene?.denBeat;
    // A reply can be cut short by death. Never grant a result for a line
    // nobody delivered, even when the director advances the scene index.
    if(!x||scene.i<2)return;
    delete scene.denBeat;
    if(!(fl.stats.denConvos38>x.before))return;
    const residents=[...fl.items.values()].filter(denMon);
    const a=residents.find(m=>m.denId===x.owner),b=residents.find(m=>m.denId===x.other);
    if(!a||!b)return;
    const t=denShift(a),u=denShift(b),s=DEN_STORIES[x.id],k=x.k;
    if(!x.close){
      const guest=x.guest!=null?fl.heroes.find(h=>h.id===x.guest):null;
      a.den.thread={id:x.id,other:b.denId,choice:k,at:fl.time,wave:run.wave,hurt:t.hurt+u.hurt,
        fear:t.frights+u.frights,guest:guest?denHeroName(guest):''};
      if(x.cue!=null){
        (t.lastStory38||={})[b.denId]=x.cue;
        (u.lastStory38||={})[a.denId]=x.cue;
      }
      // Consume only the act that was acknowledged, and only for this partner.
      if(s.on==='help'&&t.aided38)(t.thanked38||={})[b.denId]=t.aided38[b.denId];
      if(s.on==='blood')t.stitched38=t.hurt;
      if(s.on==='pair'&&t.duo38){
        (t.named38||={})[b.denId]=t.duo38[b.denId];
        (u.named38||={})[a.denId]=u.duo38?.[a.denId];
      }
      denCount('denStarted38');
      if(guest){
        guest.mood.anger=clamp(guest.mood.anger+[-4,7,0,2][k],0,100);
        if(k===1)a.den.rival=denHeroName(guest);
        if(k===2)t.snatch=true;
      }else{
        denRelate(a,b,[1,-1,0,0][k]);
        if(k===0)b.den.promise=a.denId;
      }
      return;
    }
    const thread=a.den.thread;
    if(!thread||thread.id!==x.id)return;
    delete a.den.thread;
    denCount('denSettled38');
    const note=fl.chronicle38?.at(-1);
    ydHighlight38('den.'+x.id+'.'+a.denId+'.'+Math.round(fl.time*100),scene.focus38||L('Sprawy potworów','Monster business'),note?.title===scene.title?note:null);
    const met=thread.choice===0||thread.choice===2,until=fl.time+2.5;
    denRelate(a,b,[2,-1,1,-1][k]);denRelate(b,a,[met?2:1,-2,1,0][k]);
    if(k===0){
      if(s.gain==='shield'){u.cover=until;a.den.promise=b.denId;}
      if(s.gain==='track'){
        const h=alive().find(q=>denHeroName(q)===thread.guest);
        if(h&&ydLocal38(b,h)){u.mark=h.id;u.focus=until;}
        else a.den.promise=b.denId;
      }
      if(s.gain==='peace'){a.mood.anger=Math.max(0,a.mood.anger-14);b.mood.anger=Math.max(0,b.mood.anger-14);}
      if(s.gain==='pace'){t.focus=u.focus=until;t.sulk=u.sulk=until+1.5;}
    }else if(k===1){
      a.mood.anger=Math.min(100,a.mood.anger+(met?15:8));u.sulk=until;
      if(b.den.promise===a.denId)b.den.promise=0;
    }else if(k===2){
      t.snatch=true;b.den.promise=a.denId;
    }else{
      t.cover=until;t.sulk=until;
      a.mood.fatigue=Math.max(0,a.mood.fatigue-6);
    }
    ydGesture38(a,['♥','!','$','?'][k],b);
  }
  function ydDenTick(dt){
    denStorySettle();
    if(run.tutorial||!fl.gateOpen||fl.ending!=null||fl.denTick38>fl.time)return;
    const heroes=alive(); if(!heroes.length)return;
    const inBattle=heroes.some(h=>h.state==='fight');
    fl.denTick38=fl.time+(inBattle ? .45 : .88);
    const mobs=[], rooms=new Map(), people=new Map(), choices=[];
    for(const h of heroes){if(!people.has(h.room))people.set(h.room,[]);people.get(h.room).push(h);}
    for(const m of fl.items.values())if(denMon(m)&&!denOff(m)&&m.hp>0&&!m.down&&!m.disabled&&!hiddenAmbush(m)){
      if(!m.denId)ydDenInit(m);
      denShift(m);
      const r=ydVoiceZone38(Math.floor(m.gx??m.x),Math.floor(m.gy??m.y));
      if(!rooms.has(r))rooms.set(r,[]);
      rooms.get(r).push(m);mobs.push(m);
    }
    if(!mobs.length)return;
    const talk=!(fl.scene38||fl.breath38>fl.time);
    // Space idle banter for readability. A real story can still start or resume.
    const chat=!(fl.denTalk38>fl.time);

    for(const [r,members] of rooms){
      const group=people.get(r)||[];
      const around=[r,...(fl.rooms[r]?.doors||[]).filter(d=>!doorClosed(d)&&!secretShut(d)).map(d=>r===d.a?d.b:d.a).filter(u=>u>=0)];
      const friends=around.flatMap(u=>rooms.get(u)||[]);
      const guests=around.flatMap(u=>people.get(u)||[]);
      for(const m of members){
        const near=friends.filter(q=>q!==m&&ydLocal38(m,q)&&Math.abs(q.x-m.x)+Math.abs(q.y-m.y)<=10);

        const t=m.watch38;
        const listeners=guests.filter(h=>ydLocal38(m,h));
        ydHandoff38(m,near,group,listeners);
        const span=inBattle ? .5 : 1;
        m.mood.anger=Math.max(0,m.mood.anger-.6*span);
        m.mood.fatigue=clamp(m.mood.fatigue+(group.length ? .9 : -.7)*span,0,100);
        if(group.length){
          const h=group.find(h=>h.foe===m)||group.reduce((a,b)=>Math.hypot(a.tx-m.x,a.ty-m.y)<Math.hypot(b.tx-m.x,b.ty-m.y)?a:b);
          denTactic(m,h,near,group);
          denPractice(m,h,near,group);
        }
        if(!talk)continue;
        if(chat&&group.length){
          for(const q of near)if(q.denId>m.denId&&roomOf(q.x,q.y)===r){
            const pair=denPair(m,q);
            if(pair&&!fl.denSeen38?.[pair.id])choices.push({...pair,pair,h:group[0],
              w:run.wave-(run.seen38?.['den.'+pair.id]??-10)<=2?1.5:12});
          }
        }
        const b=listeners.find(h=>(!h.bubble||h.bubble.until<=fl.time)&&Math.abs(h.tx-m.x)+Math.abs(h.ty-m.y)<=8&&h.hp>h.max*.15&&!h.fleeing)
          ||listeners.find(h=>(!h.bubble||h.bubble.until<=fl.time)&&Math.abs(h.tx-m.x)+Math.abs(h.ty-m.y)<=8);
        if(chat&&b&&m.type!=='hound'&&b.state!=='fight'&&!(t.contactAt>fl.time-3)&&Math.abs(b.tx-m.x)+Math.abs(b.ty-m.y)<=8){
          const calm=ydSafe38(b);
          choices.push({a:m,b,mixed:true,calm,w:group.length?3:2});
        }
        if(near.length){
          const q=near[(m.denId+Math.floor(fl.time))%near.length];
          const calm=!group.length&&!people.has(roomOf(q.x,q.y));
          const partner=near.find(v=>v.denId===m.den.thread?.other)||q;
          if(partner.hp>partner.max*.2)denStoryOffer(m,partner,b,!group.length&&!people.has(roomOf(partner.x,partner.y)),choices);
          if(chat&&(calm||q.hp>q.max*.3))choices.push({a:m,b:q,mixed:false,calm,w:calm?2:1.6});
        }
        // Single reports are a fallback for lone guards. Give an actual
        // conversation priority and avoid consuming the opening exchange.
        if(chat&&!fl.denBoss38&&fl.time>12&&(t.scares||t.hurt||m.ydMob?.ran||!near.length))choices.push({a:m,report:true,w:.12});
      }
    }
    if(!talk)return;
    // Continuing the patrol or the fight remains possible even when the
    // only available conversation is an invitation to start a new story.
    if(choices.length&&choices.every(c=>c.pool))choices.push({duty:true,w:choices.reduce((sum,c)=>sum+(c.h?3:1.6),0)});
    for(let i=0;i<4&&choices.length;i++){
      const opt=ydPick38(choices,q=>q.w);choices.splice(choices.indexOf(opt),1);
      if(opt.duty)break;
      const {a,b,pair,h,report,mixed,calm}=opt;
      if(opt.pool||opt.story){
        if(!denStoryRun(opt))continue;
      }else if(report){
        const s=a.watch38,why=s.ran||a.ydMob?.ran?'flee':s.scares?'scare':s.hurt?'pain':'duty';
        const reportLine=DEN_PERSONAL[denNature(a)]?.[['duty','scare','pain','flee'].indexOf(why)];
        const line=reportLine&&!run.spoken38?.includes(reportLine)&&Math.random()<.66
          ?reportLine:ydFresh38(DEN_BOSS[why].split('|'));
        if(!ydScene38({key:'den.report.'+why,a,kind:'den',lines:[line],title:a.denName,icon:'!',calm:false}))continue;
        fl.denBoss38=true;
      }else if(pair){
        if(!denPlay(a,b,pair.id,pair,h))continue;
      }else{
        const list=denScenePool(a,b,mixed,false);
        if(calm)list.push(...denScenePool(a,b,mixed,true));
        const script=ydPick38(list,x=>x.weight);
        if(!script||!denPlay(a,b,script.id))continue;
      }
      if(!opt.pool&&!opt.story)fl.denTalk38=fl.time+(report?6:inBattle?4.8:8);
      break;
    }
  }

  function denAward(m,s) {
    const p=m.den;
    if(!s.active||denOff(m))return;
    const reprieve=(s.fell||m.down||m.hp<=0)&&denCardLevel('veteran2')>0&&Math.random()<.2*denCardLevel('veteran2');
    if((s.fell||m.down||m.hp<=0)&&!reprieve){p.fellWave=run.wave;return;}
    if(reprieve)denCount('denReprieves38');
    p.rounds++;m.fame++;
    const defeated=(m.slain||0)>s.slain;
    if(defeated)m.fame+=2;
    const lastRoom=fl.rooms[roomOf(m.homeX??m.x,m.homeY??m.y)]?.key;
    p.guardRoom=p.lastRoom===lastRoom?(p.guardRoom||0)+1:1;p.lastRoom=lastRoom;
    const evidence=[
      [s.fire,'ember','coal'],[s.light,'sun','ears'],[s.knownKill,'trophy','buckle'],
      [s.scares,'boast','chase'],[s.guard,'guard','lock'],[s.saved,'aid','balm'],
      [s.duets,'pack','twin'],[m.hp<m.max*.17,'grit','dent'],[s.patrol,'scout','trail'],
      [s.hurt,'cut','iron'],[s.frights,'howl','chill'],[p.guardRoom>=2,'home','post']
    ];
    for(const [test,key] of evidence)if(test)p.records[key]=(p.records[key]||0)+1;
    if(p.rounds%3||m.history38.length>=2)return;
    const keys=evidence.filter(([,key])=>p.records[key]).sort((a,b)=>p.records[b[1]]-p.records[a[1]]);
    const [,first,second]=keys[0]||[1,'home','post'];
    m.history38.push(m.history38.includes(first)?second:first);
    denLesson(m,m.history38.at(-1));
    p.records={};
    m.fame+=2;
    denCount('denVeterans38');
  }
  function ydDenEnd(){
    denStorySettle();
    const roster=[...fl.items.values()].filter(denMon);
    const members=new Set(roster.map(m=>String(m.denId)));
    let winner='',best=0,fled='';
    const avenger=fl.heroes.find(h=>h.nemesis);
    for(const m of roster){
      const s=denShift(m);
      if(m.denLast38===run.wave||denOff(m))continue;
      m.denLast38=run.wave;
      if(s.scares>best){winner=m.denName;best=s.scares;}
      if(s.ran||m.ydMob?.ran)fled=m.denName;
      denAward(m,s);
      if(m.den.thread){
        const mate=roster.find(q=>q.denId===m.den.thread.other);
        // Selling or moving the partner out of contact can leave the story unfinished.
        if(!mate||!ydLocal38({x:m.homeX??m.x,y:m.homeY??m.y},{x:mate.homeX??mate.x,y:mate.homeY??mate.y},7,false))delete m.den.thread;
      }
      for(const id of Object.keys(m.den.links))if(!members.has(id))delete m.den.links[id];
      const post={x:m.homeX??m.x,y:m.homeY??m.y};
      for(const q of roster){
        if(q===m||denOff(q)||!q.denId||!ydLocal38(post,{x:q.homeX??q.x,y:q.homeY??q.y},7,false))continue;
        const affinity=denAffinity(m,q);
        const match=q.trait===m.trait||q.wish===m.wish||['loyal','caring','sentimental'].includes(denNature(m));
        const clash=denNature(m)==='spiteful'||(denNature(m)==='vain'&&q.fame>m.fame)||denMotive(m)==='peace'&&denNature(q)==='dramatic';
        denRelate(m,q,clash?-1:match?1:affinity?Math.sign(affinity):((m.denId*7+q.denId*3)%5<2?-1:1));
      }
    }
    // Keep language-independent facts, not the cast, the save ID or sentences.
    const tales=run.officeFacts38||={};
    for(const id of fl.highlights38||[]){
      const [kind,subject]=id.split('.');
      const key=kind==='thread'||kind==='den'?subject:kind;
      if(Object.hasOwn(ydOfficeRaid38,key))tales[key]=run.wave;
    }
    // A captain's duel and the meeting share one highlight. Only the
    // resolved fight earns a memory, including when a brawl became a duel.
    for(const key of ['duel','battle'])if(fl.completedFights382?.[key])tales[key]=run.wave;
    for(const key of fl.helpResults38||[])if(Object.hasOwn(ydOfficeRaid38,key))tales[key]=run.wave;
    run.lastDen38={facts:{...tales},demo:!!ydDemo,wave:run.wave,winner,fled,avenger:avenger?denHeroName(avenger):'',lost:!!(fl.crystalLost||ydDefeated())};
  }
  function ydDenRecord(m){
    if(!m.denId)return {};
    return {denName:m.denName,history38:m.history38?.slice()||[],fame:m.fame||0,scares:m.den?.scares||0};
  }
  function ydDenLegacy(m){
    const traces=(Array.isArray(m.history38)?m.history38:[]).filter(denKnown).map(key=>denWord(DEN_SCARS[key]));
    return [m.denName+' · '+ITEMS[m.type].name+' · '+L('Sława ','Fame ')+Math.round(m.fame||0),
      (traces.length?traces.join(' · ')+' · ':'')+L('Spłoszeni ','Routed ')+(m.scares||0)+' · '+L('Pokonani ','Defeated ')+m.n];
  }
