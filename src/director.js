  // 0.38. The director keeps only plain data so an interrupted raid can resume mid-sentence.
  const ydWishes38 = {
    fame:L('sława','fame'), peace:L('święty spokój','peace and quiet'),friend:L('przyjaźń','friendship'),
    treasure:L('skarb','treasure'),meal:L('dobry obiad','a hot meal'),praise:L('uznanie','recognition'),
    revenge:L('zemsta','revenge'),story:L('przygoda','adventure'),home:L('powrót do domu','home'),
    glory:L('chwała','glory'),secret:L('sekrety','secrets'),safety:L('bezpieczeństwo','safety')
  };
  const ydHabits38=L(
    'liczy kroki|zagaduje meble|boi się kur|zbiera guziki|nazywa broń|słucha ścian|nuci przez sen|gryzie monety|pozdrawia czaszki|boi się echa|kłania się drzwiom|liczy zęby|hoduje pleśń|daje łapówki losowi|kicha ze strachu|kolekcjonuje klucze|mówi wierszem|unika szczelin|wącha książki|wierzy w sny|szuka bliźniaka|mruga do luster|wycenia wszystko|kradnie łyżki|nosi szczęśliwy kamień|dzieli się plotkami|pisze skargi|nadaje imiona szczurom|boi się ciszy|przeprasza za hałas',
    'counts steps|chats with chairs|fears chickens|collects buttons|names weapons|listens to walls|hums in dreams|bites coins|greets skulls|fears echoes|bows to doors|counts teeth|grows mould|bribes fate|sneezes when scared|hoards keys|speaks in verse|avoids cracks|sniffs books|believes dreams|seeks a lost twin|winks at mirrors|appraises everything|steals spoons|carries a lucky stone|trades gossip|files complaints|names rats|fears silence|apologises for noise'
  ).split('|');
  function ydPersona(a) {
    if(!a)return a;
    if(!HERO_TRAITS[a.trait])a.trait=pick(Object.keys(HERO_TRAITS));
    if(a.quirk==null)a.quirk=Math.floor(Math.random()*ydHabits38.length);
    if(!ydWishes38[a.wish])a.wish=pick(Object.keys(ydWishes38));
    a.mood ||= {anger:0,pride:0,fatigue:0};
    return a;
  }
  const ydTrait=a=>HERO_TRAITS[ydPersona(a).trait].name[a.female?1:0],
    ydWish=a=>ydWishes38[ydPersona(a).wish], ydQuirk=a=>ydHabits38[ydPersona(a).quirk];
  function ydPick38(arr,weight) {
    if(!arr.length)return;
    const weights=arr.map((x,i)=>Math.max(0,+weight(x,i)||0));
    let r=Math.random()*weights.reduce((a,b)=>a+b,0);
    for(let i=0;i<arr.length;i++) if((r-=weights[i])<0)return arr[i];
    return pick(arr);
  }
  function ydFresh38(pool) {
    if(!pool?.length)return;
    const mem=run?.spoken38||[], fresh=pool.filter(x=>!mem.includes(x));
    if(fresh.length)return pick(fresh);
    return pool.reduce((a,b)=>mem.lastIndexOf(a)<mem.lastIndexOf(b)?a:b);
  }
  function ydRemember38(text){
    if(!run||!text)return;
    const m=run.spoken38||=[];
    m.push(text); if(m.length>640)m.shift();
  }
  function ydEnding38(key,weights) {
    const seen=run.finals38?.[key]||{};
    const possible=weights.map((w,i)=>i).filter(i=>weights[i]>0);
    const fresh=possible.filter(i=>seen[i]==null||run.wave-seen[i]>=10);
    // Repertoire history may rotate wording. It must not choose a character's
    // action, force a refusal or substitute for the state of this expedition.
    const action=/^(thread_|den\.arc\.|terms\.|echo\.|vigil$|pyre$|trade_|world\.trap|mission\.)/.test(key);
    if(action&&key!=='vigil'&&!key.startsWith('terms.'))return ydPick38(possible,i=>weights[i])??-1;
    const pool=action&&!fresh.length?possible:fresh;
    return ydPick38(pool,i=>weights[i]*ydVariety38(key+'#'+i))??-1;
  }
  // Logging never feeds back into the simulation.
  function ydHighlight38(id,label,note){
    const list=fl.highlights38||=[];
    if(!list.includes(id)){
      list.push(id);run.highlights38=(run.highlights38||0)+1;
    }
    if(note){note.fact38=label;note.score=6;note.story38=id}
    fl.highlight38={label,until:fl.time+2.4};
  }
  function ydNote38(title,detail,icon,score=1) {
    if(!fl||!title)return;
    const a=fl.chronicle38||=[];
    const note={title,detail,icon,score,time:Math.floor(fl.time)};a.push(note);
    if(a.length>50)a.splice(a.findIndex(x=>x.score===Math.min(...a.map(e=>e.score))),1);
    return note;
  }
  function ydGesture38(a,icon,b) {
    if(!a||!fl)return;
    a.gesture38={icon,t:fl.time,until:fl.time+1.6};
    if(b&&a.nx===null)lookAt(a,b.x,b.y);
    if(b&&b.nx===null)lookAt(b,a.x,a.y);
  }
  function ydSafe38(h) {
    if(!h||h.dead||h.fled||h.gone||h.crystal||h.fleeing||h.goHome||h.homeRun||h.state==='fight'||
       h.state==='disarm'||h.state==='boss'||h.hurtAt>fl.time-.8||panicking(h)||caged(h)||goingOut())return false;
    for(const it of fl.items.values()){
      if(!(MONSTERS[it.type]&&it.hp>0)&&!(TRAPS[it.type]&&it.anim>0))continue;
      if(Math.abs(it.x-h.tx)+Math.abs(it.y-h.ty)<=4)return false;
    }
    return true;
  }
  function ydSpeak38(s){
    const who=s.i%2?s.b:s.a,t=s.lines[s.i],mon=MONSTERS[who?.type];
    if(!who||who.dead||who.gone||who.fled||who.hp<=0||!t){s.i=s.lines.length;return;}
    const len=readT(t);
    if(mon){
      if(typeof ydDenLine==='function')ydDenLine(who,t,len);
    }else{
      const text=isRt(who.room,'hush')?'…':gtext(t,who.female);
      who.bubble={text,prio:3,at:fl.time,until:fl.time+len,loud:false};
      who.saidUntil=fl.time+len;fl.stats.lines++;
      if(sayHook)sayHook(who,t,null);
    }
    ydRemember38(t); s.next=fl.time+len+.15;
    if(s.i===1){
      if(s.thread38)ydPendingBeat38(s,true);
      if(s.repay38)ydSettleHelp38(s);
      if(!s.archived38)ydArchiveScene38(s);
      const note=ydNote38(s.title,gtext(t,who.female),s.icon,s.focus38?6:s.major?4:2);
      if(note&&s.focus38)note.fact38=s.focus38;
      if(s.story38)ydHighlight38(s.story38,s.focus38,note);
      if(note){note.open=gtext(s.lines[0],s.a.female);note.said=who.denName||who.nm?.[0];note.art=MONSTERS[s.a.type]?s.a.type:mon?who.type:null}
      let field=s.kind==='mixed'||s.kind==='den'?'denConvos38':'partyConvos38';
      fl.stats[field]=(fl.stats[field]||0)+1;
    }
    s.i++;
  }
  function ydScene38(opt){
    const {a,b,key,kind,calm,title,lines,icon,major,ending}=opt;
    if(!a||!lines?.length||!fl.gateOpen||fl.ending!=null||fl.scene38||fl.time<fl.breath38||
       (!b&&lines.length>1)||ending===-1)return false;
    const combat=fl.banter38;
    if(combat&&[a,b].some(x=>x===combat.a||x===combat.b))return false;
    const group=[a,b].filter(x=>x&&!MONSTERS[x.type]);
    if(b&&!ydLocal38(a,b))return false;
    if(a===b||[a,b].some(h=>h&&(h.dead||h.fled||h.gone||h.hp<=0||h.down)))return false;
    if(group.some(h=>hushAt(h)||h.bubble?.until>fl.time))return false;
    if([a,b].some(m=>m&&MONSTERS[m.type]&&(m.bubble?.until>fl.time||hiddenAmbush(m)||isRt(roomOf(m.x,m.y),'hush'))))return false;
    if(calm&&group.some(h=>!ydSafe38(h)))return false;
    if((fl.party.queueSay||[]).some(q=>q.cv&&q.at<fl.time+1))return false;
    const span=opt.duration||lines.reduce((t,l)=>t+readT(l)+.15,0);
    const s=fl.scene38={a,b,key,kind,calm,group,title,lines,icon,major,ending,i:0,next:0,end:fl.time+span};
    if(calm)for(const h of group)h.talkUntil=s.end;
    if(ending!=null)((run.finals38||={})[key]||={})[ending]=run.wave;
    (run.seen38||={})[key]=run.wave;
    const counts=fl.stats.directed38||={};counts[kind]=(counts[kind]||0)+1;
    ydGesture38(a,icon||'!',b);
    if(b)ydGesture38(b,icon||'!',a);
    for(const h of alive())if(h!==a&&h!==b&&ydLocal38(h,a))lookAt(h,a.x,a.y);
    if(lines.length===1){
      const note=ydNote38(title,lines[0],icon,major?4:2);
      if(opt.story38){
        s.focus38=opt.focus38;ydHighlight38(opt.story38,s.focus38,note);
        ydArchiveScene38(s);
      }
    }
    ydSpeak38(s);
    return true;
  }
  function ydDirect38(dt){
    const s=fl.scene38;
    if(s){
      const abort=s.i<s.lines.length&&s.b&&!ydLocal38(s.a,s.b)||
        s.i===1&&s.thread38&&!ydPendingBeat38(s)||
        s.repay38&&s.i<2&&(!canHear(s.a,s.b)||!canSee(s.b,s.a)||hdist(s.a,s.b)>2.6||
        s.a.hp>=s.a.max||[s.a,s.b].some(h=>caged(h)||h.crystal||h.fleeing||panicking(h)||h.stunUntil>fl.time))||
        s.calm&&s.group.some(h=>!ydSafe38(h))||
        s.i<s.lines.length&&(s.group.some(hushAt)||[s.a,s.b].some(h=>h&&MONSTERS[h.type]&&(hiddenAmbush(h)||isRt(roomOf(h.x,h.y),'hush')))||[s.a,s.b].some(h=>h&&(h.dead||h.fled||h.gone||h.hp<=0||h.down)));
      if(abort||fl.time>=s.end&&s.i>=s.lines.length){
        for(const h of s.group)if(h.talkUntil===s.end)h.talkUntil=0;
        fl.scene38=null; fl.breath38=fl.time+(s.major?2:.55);
      }else if(fl.time>=s.next&&s.i<s.lines.length)ydSpeak38(s);
    }
    if(!fl.gateOpen)return;
    if((fl.emotion38||0)<=fl.time){
      fl.emotion38=fl.time+1;
      for(const h of alive()){
        const m=ydPersona(h).mood;
        m.anger=clamp(m.anger+(h.hurtAt>fl.time-1?9:-1.6),0,100);
        m.fatigue=clamp(m.fatigue+(h.state==='rest'?-7:h.winded?6:h.state==='fight'?2:-.5),0,100);
        m.pride=clamp(m.pride+(h.crystal?3:h.hurtAt>fl.time-1?-3:-.7),0,100);
      }
    }
    // A safe moment beside a fallen companion is usually short.
    if(fl.deaths?.length&&!run.tutorial&&!run.daily&&!(fl.farewellAt38>fl.time)&&!fl.scene38&&!fl.party.duel38){
      fl.farewellAt38=fl.time+.45;ydPyre38(alive().filter(h=>h.room>=0));
    }
    ydCombatTalk38();
    ydArcTick38();
    if(typeof ydCompanyTick==='function')ydCompanyTick(dt);
    if(typeof ydDenTick==='function')ydDenTick(dt);
    if(typeof ydWorldTick==='function')ydWorldTick(dt);
    if(typeof ydClassTick==='function')ydClassTick(dt);
  }
  function ydPatience38(dt){
    fl.pauseReason38='';
    if(fl.fearless||goingOut()||fl.ending!=null)return dt;
    const party=alive(),s=fl.scene38,rest=fl.party.plan==='retreat'&&fl.party.restSince>0;
    const speaking=s?.calm&&s.group.length&&s.group.every(ydSafe38);
    const council=fl.party.council?.stage==='talk';
    const duel=fl.party.duel38;
    const involved=h=>duel&&(h.id===duel.left||h.id===duel.right||duel.battle&&canSee(h,byId(duel.left)));
    if(!(speaking||rest||council||duel)){fl.pauseScene38=0;return dt;}
    const count=party.filter(h=>ydSafe38(h)&&((rest&&h.state==='rest')||involved(h)||talking(h)&&((speaking&&s.group.includes(h))||council))).length;
    if(!count||2*count<party.length)return dt;
    const paused=Math.max(0,Math.min(dt,(fl.limit38??45)-(fl.stats.paused38||0),26-(fl.pauseScene38||0)));
    if(paused){
      fl.pauseReason38=duel?(duel.battle?L('bitwa','battle'):L('pojedynek','duel')):speaking&&(s?.key==='pyre'||s?.key==='vigil')?L('pogrzeb','funeral'):rest?L('postój','rest'):council?L('rada','vote'):L('scena','scene');
      fl.stats.paused38=(fl.stats.paused38||0)+paused;fl.pauseScene38=(fl.pauseScene38||0)+paused;
    }
    return dt-paused;
  }
  function ydEnd38(){
    if(typeof ydCompanyEnd==='function')ydCompanyEnd();
    if(typeof ydDenEnd==='function')ydDenEnd();
    if(typeof ydWorldEnd==='function')ydWorldEnd();
    if(run.lastDen38)try{localStorage.setItem('yd_lastDen38',JSON.stringify(run.lastDen38))}catch{}
  }
  function ydDossier38(card,h){
    const sheet=el('section','gh-dossier'), mood=ydPersona(h).mood;
    card.style.setProperty('--coat38',HEROES[h.type].color);
    const info=el('div','gh-bio');
    info.append(el('b','',ydTrait(h)),el('span','',TRAIT_TEXT[h.trait]||''),el('span','',L('Nawyk · ','Habit · ')+ydQuirk(h)),el('span','',L('Pragnienie · ','Wants · ')+ydWish(h)));
    sheet.append(info);
    const links=typeof ydCompanyCard==='function'?ydCompanyCard(h):'';
    if(links){ const box=el('div','gh-links');box.innerHTML=links;sheet.append(box); }
    const bars=el('div','gh-moods');
    for(const [k,t] of [['anger',L('Złość','Anger')],['pride',L('Duma','Pride')],['fatigue',L('Znużenie','Fatigue')]]){
      const row=el('span',k,t+' · '+Math.round(mood[k])),fill=el('i');
      fill.style.width=clamp(mood[k],0,100)+'%';row.append(fill);bars.append(row);
    }
    sheet.append(bars);card.append(sheet);
  }
