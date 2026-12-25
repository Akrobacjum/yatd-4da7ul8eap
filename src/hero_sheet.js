  // Raid and scout use the same read-only projection of the actual inventory.
  // Never rearrange h.inv: that would change the next consumable the AI uses.
  function ydSheetGear38(h,live) {
    const box=el('section','hs-gear hs-box'), title=el('div','hs-heading',L('Ekwipunek','Equipment'));
    const weight=loadOf(h),limit=carryOf(h),slow=burden(h)<1,kg=n=>dec(n.toFixed(1));
    title.prepend(ydPixelIcon('defense'));
    const load=el('span',slow?'hs-warning':'',kg(weight)+' / '+kg(limit)+' kg');
    load.title=L('Udźwig','Load');title.append(load);box.append(title);
    const stage=el('div','hs-stage'),figure=el('div','hs-figure');
    // Keep an idle pose so the figure remains aligned with the six stations.
    const portrait=ydPortrait({...h,cueUntil:0});
    portrait.setAttribute('aria-hidden','true');
    const dial=el('div','hs-dial');
    dial.innerHTML='<svg viewBox="0 0 200 200" fill="none" stroke="currentColor" aria-hidden="true">'+
      '<circle cx="100" cy="100" r="95"/><circle cx="100" cy="100" r="87" stroke-dasharray="1 5" stroke-width="4"/>'+
      '<circle cx="100" cy="100" r="80"/><path d="M100 6 169 139H31Z M100 194 31 61H169Z" opacity=".52"/>'+
      Array.from({length:8},(_,i)=>'<path d="M100 0l4 6-4 6-4-6Z" fill="#352a25" transform="rotate('+45*i+' 100 100)"/>').join('')+'</svg>';
    figure.append(dial,portrait);stage.append(figure);
    const details=el('div','hs-item');details.setAttribute('aria-live','polite');details.setAttribute('aria-atomic','true');
    const slots=[],used=new Set();
    function slot(parent,it,type,pos){
      const H=HITEMS[type],name=capFirst(H.name),r=it?.r||1;
      const color=!it?'#68636a':it.cursed?'#d297fc':H.tool?'#c5b590':r>=3?'#ffc169':r===2?'#7dbaf7':'#d7cdb5';
      const cell=el('div','hs-cell '+(pos||'bag'));
      const tile=el(it?'button':'div','hs-slot'+(!it?' vacant':''));
      tile.style.setProperty('--item',color);
      const pic=el('canvas');pic.width=pic.height=40;pic.setAttribute('aria-hidden','true');
      pic.getContext('2d').drawImage(ydSolidPic(type),0,0);
      tile.append(pic);cell.append(tile);
      const label=pos==='tool'&&!it?L('Narzędzie','Tool'):name;
      if(pos)cell.append(el('span','hs-slot-label',label));
      parent.append(cell);
      if(!it){cell.setAttribute('aria-label',label+' · '+L('brak','empty'));return}
      used.add(it);
      const heading=H.tool?name:capFirst(adj(H.g,r)+' '+H.name);
      const info=[kg(H.kg)+' kg',srcText(it,h).replace(/^ - /,'')];
      const cd=live?Math.ceil((it.cdUntil||0)-fl.time):0;
      const out=live&&type==='lantern'?Math.ceil((it.outUntil||0)-fl.time):0;
      if(!H.tool)info.unshift(L('Moc ','Power ')+r);
      if(it.cursed)info.unshift(L('Klątwa','Cursed'));
      if(it.charges!=null)info.push(L('Użycia ','Uses ')+it.charges);
      if(cd>0)info.push(L('Odnowienie ','Cooldown ')+cd+' s');
      if(out>0)info.push(L('Zgaszona na ','Out for ')+out+' s');
      const action={
        weapon:L('Zwiększa obrażenia zadawane potworom.','Increases damage to monsters.'),
        armor:L('Osłabia ciosy pułapek, ale przyciąga pioruny.','Reduces trap damage but attracts lightning.'),
        charm:L('Przez 3 s chroni przed obrażeniami od pułapek.','Wards against trap damage for 3 s.'),
        amulet:L('Obniża strach i chwilowo tłumi jego przyrost.','Reduces fear and briefly slows its growth.'),
        boots:L('Pozwalają biec sprintem przez 3 s.','Allow a 3 s sprint.'),
        potion:L('Przywraca zdrowie po wypiciu.','Restores health when consumed.'),
        bomb:L('Może zniszczyć wykrytą pułapkę.','Can destroy a spotted trap.'),
        lantern:L('Rozprasza mgłę wokół nosiciela.','Dispels fog around its bearer.'),
        crowbar:L('Pomaga wyważyć bramę lub otworzyć klatkę.','Helps force a gate or open a cage.')
      }[type];
      const meta=info.join(' · ');
      tile.type='button';tile.dataset.gear=type;tile.setAttribute('aria-label',heading+' · '+meta);
      tile.setAttribute('aria-pressed','false');
      if(!H.tool)tile.append(el('span','hs-rank',r));
      if(it.cursed||cd>0||out>0||it.charges===0){
        const flag=el('span','hs-flag',it.cursed?'!':out>0||cd>0?Math.max(out,cd)+'s':'0');
        tile.append(flag);
      }
      const select=()=>{
        for(const x of slots)x.tile.setAttribute('aria-pressed',String(x.tile===tile));
        details.style.setProperty('--item',color);
        details.replaceChildren(el('strong','',heading),el('span','',meta),el('div','',action||''));
      };
      tile.addEventListener('click',()=>{
        select();
        const host=tile.closest('.hs-list');
        if(host && details.getBoundingClientRect().bottom>host.getBoundingClientRect().bottom-12)
          details.scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
      });
      slots.push({tile,select,it});
    }
    const pack=el('div','hs-pack'),contents=el('div','hs-contents');
    for(const [pos,type] of [['neck','amulet'],['ward','charm'],['hand','weapon'],['chest','armor'],['feet','boots'],['tool','lantern']]){
      const matches=h.inv.filter(it=>!used.has(it)&&(pos==='tool'?HITEMS[it.type].tool:it.type===type));
      const it=matches.sort((a,b)=>(b.r||1)-(a.r||1))[0];
      slot(stage,it,it?.type||type,pos);
    }
    for(const it of h.inv)if(!used.has(it))slot(contents,it,it.type);
    pack.append(el('span','',L('Plecak','Pack')),contents);
    if(!contents.children.length)contents.append(el('span','hs-muted',L('Pusty','Empty')));
    const money=el('span','hs-gold',String(h.gold||0));
    const coins=el('canvas');coins.width=coins.height=40;coins.setAttribute('aria-hidden','true');
    coins.getContext('2d').drawImage(ydSolidPic('stack4'),11,18,18,18,0,0,40,40);
    money.prepend(coins);money.setAttribute('aria-label',L('Monety ','Coins ')+(h.gold||0));
    money.title=L('Monety w sakwie','Coins in pouch');pack.append(money);
    const supplies=el('div','hs-supply');
    if(h.manaMax||h.tonics)supplies.append(el('span','',L('Tonik many','Mana tonic')+' × '+(h.tonics||0)));
    if(!h.manaMax||h.rations)supplies.append(el('span','',L('Racja żywnościowa','Rations')+' × '+(h.rations||0)));
    supplies.append(el('span',slow||h.gold?'hs-warning':'',slow||h.gold?L('Spowolnienie','Slowed'):L('Lekki bagaż','Light load')));
    const capacity=h.invCap??3+Math.floor(h.lvl/3);
    supplies.prepend(el('span','',L('Przedmioty ','Items ')+h.inv.length+'/'+capacity));
    box.append(stage,pack,supplies);
    if(slots.length){
      const initial=slots.find(x=>x.it.cursed)||slots.find(x=>x.it.type==='weapon')||slots[0];
      initial.select();box.append(details);
    }else box.append(el('div','hs-empty',L('Brak przedmiotów w ekwipunku.','No items equipped or in the pack.')));
    return box;
  }
  function ydSheetMeters38(hero){
    const meters=el('div','hs-meters');
    function meter(key,label,n,max){
      if(!(max>0))return;
      const v=Math.max(0,Math.ceil(n||0)),row=el('div','hs-meter '+key);
      const track=el('div','hs-track'),fill=el('i');
      fill.style.width=clamp(100*(n||0)/max,0,100)+'%';track.append(fill);
      row.append(el('span','',label),el('b','',v+' / '+Math.round(max)),track);
      meters.append(row);
    }
    meter('hp',L('Zdrowie','Health'),hero.hp,hero.max);
    meter('fear',L('Strach','Fear'),hero.fear,hero.courage);
    meter('vig',hero.winded?L('Bez tchu','Winded'):L('Kondycja','Stamina'),hero.stamina,hero.staminaMax);
    meter('mana','Mana',hero.mana,hero.manaMax);
    meter('faith',L('Wiara','Faith'),hero.faith,hero.faithMax);
    return meters;
  }

  function renderHero(card, m) {
    tutFlags.heroCard = true;
    const live = m.id != null ? fl.heroes[m.id] : null, e = live ? live.entry : m.entry;
    if (!e) { card.appendChild(el('p', null, L('Tego bohatera już nie ma.', 'This hero is gone.'))); card.appendChild(btn('primary', L('Zamknij', 'Close'), null, () => { closeModal(); if (m.unpause) setPaused(false); })); return; }
    const h = live || e, T = HEROES[e.type], R = levelStats(e.lvl), fem = e.female, known = live ? live.known : new Set(e.known || []);
    const all = mods.revealAll;
    card.dataset.page='hero';
    card.style.setProperty('--coat38',T.color);
    const hero=live||{...e};
    if(!hero.staminaMax)initHeroResources(hero);
    if(!live&&e.type==='priest')hero.faith=hero.faithMax=6+Math.floor(e.lvl/2);
    const head=el('div','hs-head'),badge=el('div','hs-emblem'),names=el('div','hs-name');
    badge.innerHTML=classIconSvg(e.type,T.color);
    const hh=el('h2','',nemName(e));
    names.append(hh,el('div','hs-role',T.name[fem ? 1 : 0] + L(' · poz. ', ' · lvl ') + e.lvl + ' · ' + (e.boss ? bossName(e) : R.name[fem ? 1 : 0]) + [e.returning ? (e.nemesis ? L(fem ? ' · zawzięta' : ' · zawzięty', ' · vengeful') : L(fem ? ' · powracająca' : ' · powracający', ' · returning')) : '', e.hunter ? L(fem ? ' · łowczyni skarbów' : ' · łowca skarbów', ' · treasure hunter') : '', e.recruit ? L(' · rekrut', ' · recruit') : ''].join('')));
    head.append(badge,names);card.append(head);
    const exit=ydButton(card,'yd-hero-close','×',()=>window.yatdBack(),'yd-x');exit.setAttribute('aria-label',L('Zamknij','Close'));
    const list=el('div','hs-list'),side=el('div','hs-side'),facts=el('div','hs-facts');
    const active=el('section','hs-state hs-box'),badges=el('div','hs-badges'),effects=el('div','hs-effects');
    const section=(host,name,icon)=>{
      const part=el('section','hs-box hs-info'),title=el('div','hs-heading',name);
      title.prepend(ydPixelIcon(icon));part.append(title);host.append(part);return part;
    };
    const field=(root,name,value)=>{
      const row=el('div','hs-field');row.append(el('strong','',name),el('span','',value));root.append(row);
    };
    const line=(root,text)=>{if(text)root.append(el('div','hs-line',text))};
    const chip=(text,color,desc)=>{
      const tag=el('span','hs-tag',text);tag.style.setProperty('--tone',color);
      badges.append(tag);
      if(desc)field(effects,text,desc);
    };
    const fold=(root,name,body)=>{
      if(!body.children.length)return;
      const d=el('details','hs-fold');d.append(el('summary','',name),body);root.append(d);
    };
    let state=L('W następnej fali','Next wave');
    if(live){
      const st = live.dead ? L(fem ? 'Zginęła.' : 'Zginął.', 'Dead.') : live.fled ? (live.carriedOut ? L((fem ? 'Wyniosła' : 'Wyniósł') + ' Gloomheart.', 'Carried out the Gloomheart.') : live.fleeing ? L((fem ? 'Uciekła' : 'Uciekł') + ' ze strachu.', 'Fled in fear.') : L((fem ? 'Wyszła' : 'Wyszedł') + ' z lochu.', 'Left the dungeon.')) :
        [live.fleeing ? L('UCIEKA', 'FLEEING') : '', live.crystal ? L('NIESIE GLOOMHEART', 'CARRYING THE GLOOMHEART') : '', caged(live) ? L('w klatce', 'caged') : '', live.lost ? L(fem ? 'zgubiona' : 'zgubiony', 'lost') : live.goHome ? L(live.female ? 'wraca sama do domu' : 'wraca sam do domu', 'going home alone') : inG2(live) ? (fl.party.g2.leaderId === live.id ? L('prowadzi drugą grupę', 'leads the second group') : L('w drugiej grupie', 'in the second group')) : live.split ? L('na zwiadzie', 'scouting') : live.look && !live.look.done ? L('rozgląda się', 'looking around') : live.alone ? L(fem ? 'sama' : 'sam', 'alone') : '', live.cursed ? L(fem ? 'przeklęta' : 'przeklęty', 'cursed') : '', fl.time < live.shakenUntil ? L(fem ? 'wstrząśnięta śmiercią' : 'wstrząśnięty śmiercią', 'shaken by a death') : '', STATE_TEXT[live.state] || ''].filter(Boolean).join(', ');
    const cue=fl.time<hero.cueUntil?hero.actionCue:'';
    const verbs={cast:L('Rzuca zaklęcie','Casting'),strike:L('Atakuje','Striking'),dodge:L('Robi unik','Dodging'),block:L('Blokuje cios','Blocking'),drink:L('Uzupełnia siły','Replenishing'),equip:L('Zmienia ekwipunek','Equipping'),help:L('Pomaga kompanowi','Helping'),rally:L('Zagrzewa do walki','Rallying'),archery:L('Strzela','Shooting'),repair:hero.state==='disarm'?L('Rozbraja pułapkę','Disarming'):L('Naprawia','Repairing'),rest:L('Odpoczywa','Resting')};

      state=capFirst(st||L('W lochu','In the dungeon')).replace(/\.+$/,'');
      if(!live.dead&&!live.fled){
        if(verbs[cue]&&!state.toLowerCase().includes(verbs[cue].toLowerCase()))chip(verbs[cue],'#f6d69d');
        if(live.shield>0)chip(L('Osłona ','Shield ')+Math.ceil(live.shield),'#92d1f6');
        if(live.winded)chip(L('Bez tchu','Winded'),'#f7b478',L('Porusza się wolniej i słabiej walczy wręcz do odzyskania 30% kondycji.','Moves slower and fights less effectively until stamina recovers to 30%.'));
        if(live.crystal)active.classList.add('carrying');
        const elapsed=Math.floor((live.tormentTime||0)+1e-8),boost=Math.floor(100*tormentBonus(live)+1e-6);
        field(effects,L('Ból i strach','Pain and fear'),elapsed+' s · +'+boost+L('% Grozy za kolejne rany i strach.','% Dread from further wounds and scares.'));
        if(boost)chip(L('Groza +','Dread +')+boost+'%','#d2acf5');
        const remaining = t => dec((Math.ceil((t - fl.time) * 10) / 10).toFixed(1)) + ' s';
        const expiry = {slow:live.slowUntil, root:Math.max(live.rootUntil || -1, live.stunUntil || -1),
          burn:live.burnUntil, bleed:live.bleedUntil, oiled:live.oilUntil, wet:live.wetUntil, marked:live.markUntil,
          seduced:live.seduceUntil, dazed:live.dazedUntil};
        for (const k of statusList(live)) {
          const s = STATUS[k], stacks = k === 'poison' ? live.poison : k === 'infected' ? live.plague : 0;
          const name = k === 'root' && live.frostUntil > fl.time ? REACTIONS.frost.name : fem ? L(s.name.replace(/y$/,'a'),s.name) : s.name;
          chip(name+(stacks?' ×'+stacks:' · '+remaining(expiry[k])),s.color,s.desc+'.');
        }
        if(live.blindUntil>fl.time)chip(L('Oślepienie','Blinded')+' · '+remaining(live.blindUntil),'#cdc4ec',L('Nie wykrywa nowych pułapek.','Cannot spot new traps.'));
      }
    }
    const now=el('div','hs-now',state);
    now.prepend(ydPixelIcon(live?.crystal?'carried':live?.dead?'lost':live?'chase':'map'));
    active.append(now,ydSheetMeters38(hero));
    if(badges.children.length)active.append(badges);
    fold(active,L('Efekty i Groza','Effects and Dread'),effects);
    side.append(active);
    const weak=weakOf(e,all||known.has('phys')),bodyKnown=known.has('phys')||all,phobiaKnown=known.has('phobia')||all;
    const tech=section(facts,L('W walce','In combat'),'gallery');
    if(e.boss){
      const boss=ydBossDef(e);
      if(boss?.weak)field(tech,L('Słaby punkt','Weak point'),boss.weak);
      if(boss?.rule)line(tech,boss.rule);
    }
    if(weak.length)field(tech,L('Podatność','Weak to'),weak.join(', '));
    if(phobiaKnown)field(tech,L('Fobia','Phobia'),e.phobia?PHOBIAS[e.phobia].name+L(' · strach ×2',' · fear ×2'):L('Brak','None'));
    field(tech,L('Umiejętności','Skills'),CLASS_SKILL[e.type]+'.');
    field(tech,L('Odporności','Resistances'),CLASS_RES_TEXT[e.type]+'.');
    if(bodyKnown)field(tech,L('Ciało','Body'),e.phys?PHYS[e.phys].name[+!!fem]+' · '+PHYS[e.phys].text:L('Bez cech szczególnych','No special traits'));
    if(!bodyKnown||!phobiaKnown){
      const u=el('div','hs-unknown');
      u.append(ydPixelIcon('lock'),el('span','',(!bodyKnown&&!phobiaKnown?L('Ciało i fobia','Body and phobia'):!bodyKnown?L('Ciało','Body'):L('Fobia','Phobia'))+L(' · brak danych',' · unknown')));
      tech.append(u);
    }
    const more=el('div');
    let add=t=>line(more,t);
    if(!bodyKnown||!phobiaKnown)add(L('Ciało i fobię zdradzają reakcje bohatera, plotki z karczmy i blizny.','Body and phobia are revealed through reactions, tavern rumours and scars.'));
    if(live&&!live.dead&&!live.fled&&campaignPressure()){
      field(more,L('Szyk','Formation'),vanguardStats(vanguard(live)));add(vanguardRule());
    }
    if (e.hunter) add(L((fem ? 'Łowczyni' : 'Łowca') + ' skarbów: idzie po łup, nawet gdy to groźne (znak sakiewki).', 'Treasure hunter: goes for loot even when it is dangerous (bag icon).'));
    { const n = live ? (live.tdFalls || 0) : 0, cap = tdCap(h); if (n || [...fl.items.values()].some(it => it.type === 'trapdoor')) add(L('Zapadnie: ', 'Trapdoors: ') + n + '/' + cap + (n >= cap ? L(fem ? ' (już jej nie grożą)' : ' (już mu nie grożą)', ' (no longer a threat)') : cap === 1 ? L(' (elita albo poz. 12+: spada raz)', ' (elite or lvl 12+: falls only once)') : '') + '.'); }   // 1.24
    if (live && live.trauma && Object.keys(live.trauma).length) add(L('Trauma w tej fali: ', 'Trauma this wave: ') + Object.keys(live.trauma).map(k => DMG_TYPES[k]).join(', ') + L(' (straszy 1,5 raza mocniej).', ' (scares 1.5× more).'));
    fold(tech,L('Szczegóły obrony','Defence details'),more);
    const bio=section(facts,L('Charakter i relacje','Personality and bonds'),'friends');
    ydDossier38(bio,h);
    add=t=>line(bio,t);
    { const bm = bondMate(e, live); if (bm) add(bondLabel(e.bond, bm) + (bm.dead ? L(bm.female ? ' (zginęła)' : ' (zginął)', ' (dead)') : '') + '.'); }   // 1.21: his bond
    const past=el('div','hs-past');
    add=t=>line(past,t);
    if (e.scar) add(L('Blizna: ', 'Scar: ') + e.scar + (e.times > 1 && !e.nemesis ? L(' (wraca już po raz ' + e.times + '.)', ' (back for the ' + ordEn(e.times) + ' time)') : '') + '.');
    if (e.nemesis) {   // 1.23: what makes him a Nemezis
      const g = e.nemesis.grudge;
      add(L((fem ? 'Zawzięta' : 'Zawzięty') + ': wraca ' + (e.times || 1) + '. raz (od fali ' + e.nemesis.since + '). Zna pokoje, w których był' + (fem ? 'a' : '') + ', i nie ucieka ze strachu, póki ma ponad 15% życia.', 'Vengeful: back for the ' + ordEn(e.times || 1) + ' time (since wave ' + e.nemesis.since + '). Knows the rooms they have seen and won\'t flee in fear above 15% HP.'));
      if (g && ITEMS[g.type]) add(L('Uraza: ', 'Grudge: ') + ITEMS[g.type].name + (g.x != null ? '' : L(' (gdziekolwiek)', ' (anywhere)')) + '.');
      add(L('Nagroda za głowę: ', 'Bounty: ') + bountyOf(e) + L(' Esencji', ' Essence') + (e.bountyPaid ? L(' (wypłacona)', ' (paid)') : '') + '.');
    }
    fold(bio,L('Historia postaci','Hero history'),past);
    const report=el('div');add=t=>line(report,t);
    if(live){
      if (live.type === 'cultist' && live.drank > 0) add(L('Wypił' + (fem ? 'a' : '') + ' z Gloomhearta ' + fmtE(live.drank) + ' Esencji (' + (fem ? 'zabita' : 'zabity') + ' odda połowę).', 'Drank ' + fmtE(live.drank) + ' Essence from the Gloomheart (gives back half if killed).'));
    }
    if (live && live.fled && !live.dead && (live.loot || live.gold)) add(L((fem ? 'Zabrała' : 'Zabrał') + ' z lochu: ' + (live.loot || 0) + ' łupu, ' + (live.gold || 0) + ' monet.', 'Took from the dungeon: ' + (live.loot || 0) + ' loot, ' + (live.gold || 0) + ' coins.'));
    if (live && !live.queued) {
      const db = Object.entries(live.dmgBy || {}).filter(x => x[1] >= 1).map(x => DMG_TYPES[x[0]] + ' ' + Math.round(x[1])).join(', ');
      const fb = Object.entries(live.fearBy || {}).filter(x => x[1] >= 1).sort((a, b) => b[1] - a[1]).slice(0, 4).map(x => fearSrcName(x[0]) + ' ' + Math.round(x[1])).join(', ');
      const sw = sawNames(live);   // 1.17.1: what he has seen (what he can talk about)

      if(db)field(report,L('Rany','Wounds'),db);
      if(fb)field(report,L('Strach','Fear'),fb);
      if(sw)field(report,L('Odkrycia','Sightings'),sw);
    }
    if(report.children.length)fold(facts,L('Przebieg fali','Wave history'),report);
    list.append(side,ydSheetGear38(hero,live),facts);
    card.append(list);
    card.appendChild(btn('primary', m.back ? L('Wróć', 'Back') : L('Zamknij', 'Close'), null, () => { closeModal(); if (m.back) { openModal(m.back); $('#card').classList.remove('enter'); } else if (m.unpause) setPaused(false); }));
    ydReportPages(list,'hero-report',hh.textContent,m);
  }
