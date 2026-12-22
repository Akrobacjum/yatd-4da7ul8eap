  // Preserve the actual rows (including listeners, canvases and inspection
  // targets). Only split at a complete record. Group headings repeat when
  // their records span pages. Layout is measured after fonts/rotation too.
  function ydReportPages(list,key,label,state) {
    const book=el('div','report-book'),pager=ydPageNav(show),nav=pager.node;
    book.dataset.book=key;
    nav.classList.add('report-nav');
    nav.setAttribute('aria-label',label);
    list.replaceWith(book);
    book.append(list,nav);
    const rows=[],groups=[];
    for(const node of list.children) {
      if(!node.matches('.rf-box,.ws-unclaimed,.fun,.report-section')){rows.push(node);continue}
      const content=node.querySelector('.rf-grid,ul')||node;
      const start=rows.length;
      for(const row of content.children)if(!row.matches('h2,h3,b'))rows.push(row);
      groups.push({node,start,end:rows.length});
    }
    const ranges=[];
    let from=0,to=rows.length;
    function display(a,b) {
      for(let i=from;i<to;i++)if(i<a||i>=b)rows[i].classList.add('report-off');
      for(let i=a;i<b;i++)if(i<from||i>=to)rows[i].classList.remove('report-off');
      for(const group of groups)group.node.classList.toggle('report-off',group.start>=b||group.end<=a);
      from=a;to=b;
    }
    function show(i) {
      if(i<0||i>=ranges.length)return;
      pager.update(i,ranges.length);
      display(...ranges[i]);
      state[key]=from;
    }
    function measure(){
      if(!book.isConnected||!book.clientHeight)return;
      ranges.length=0;
      nav.hidden=true;
      display(0,rows.length);
      const fits=()=>list.scrollHeight<=list.clientHeight+1;
      if(fits()){ranges.push([0,rows.length]);show(0);return}
      nav.hidden=false;
      // Find each page end by doubling and narrowing. No assumptions about
      // how many columns fit, word wrapping or the height of a portrait.
      let selected=0;
      for(let a=0;a<rows.length;){
        if(a<=(state[key]||0))selected=ranges.length;
        let low=a+1,high=low;
        while(high<rows.length){
          high=Math.min(rows.length,a+2*(low-a));
          display(a,high);
          if(!fits())break;
          low=high;
        }
        while(high-low>1){
          const mid=(low+high)>>1;
          display(a,mid);
          if(fits())low=mid;else high=mid;
        }
        ranges.push([a,low]);a=low;
      }
      show(selected);
    }
    const observer=new ResizeObserver(()=>book.isConnected?measure():observer.disconnect());
    observer.observe(book);
    document.fonts.ready.then(measure);
    return measure;
  }

  function ydShopCta(){return L('Do sklepu  ›','Shop  ›')}
  // The number in the HUD is the single scouting control. During the raid
  // the existing live health and fear display takes over on the map.
  function ydWaveButton() {
    const button=$('#h-wave'), available=fl.phase==='build' && run.nextFor===run.wave;
    const label=button.textContent+' · '+L('Zwiad','Scout');
    if(available) {
      if(button.getAttribute('aria-label')===label)return;
      button.setAttribute('role','button');
      button.setAttribute('aria-label',label);
      button.setAttribute('aria-haspopup','dialog');
      button.tabIndex=0;
      button.title=L('Sprawdź, kto nadchodzi','Inspect the incoming party');
    } else if(button.hasAttribute('role')) {
      for(const key of ['role','aria-label','tabindex','aria-haspopup','title'])button.removeAttribute(key);
    }
  }

  // A party is rolled once at settlement. Suppress its automatic boss/omen
  // report only when the player has already inspected this exact roster.
  const ydScoutedParties=new WeakSet();
  function ydNextParty(){
    return !fl.victory&&!run.demoDone&&!ydDefeated()&&run.nextFor===run.wave+1 ? run.next||[] : [];
  }
  function ydSummaryScout(summary){
    const party=ydNextParty();
    if(!party.length)return;
    ydScoutedParties.add(party);
    openModal({type:'news',back:summary});
  }
  function renderNews(card,m) {
    const summary=m.back?.type==='wave';
    const wave=summary ? run.wave+1 : run.wave;
    const party=run.nextFor===wave ? run.next||[] : [];
    const hidden=e=>e.fog&&!mods.revealAll;
    const fog=party.some(hidden);
    const omen=run.omens?.[wave];
    const boss=party.find(e=>e.boss&&!hidden(e));
    const need=hungerNeed(wave);
    const title=L('Nadchodząca fala','Incoming wave');
    const page=el('section','scout');
    page.setAttribute('aria-label',title);
    card.dataset.page='scout';
    card.append(page);
    const header=el('header','scout-head'), intro=el('div'), stats=el('div','scout-summary');
    intro.append(el('span','',L('Raport zwiadu','Scout report')),el('h2','',waveName(wave)));
    const stat=(value,label)=>{
      const s=el('div');
      s.append(el('b','',value),el('span','',label));
      stats.append(s);
    };
    stat(party.length,L('Drużyna','Party'));
    const levels=party.map(e=>e.lvl);
    const low=Math.min(...levels), high=Math.max(...levels);
    stat(fog||!levels.length?'?':low===high?low:low+'–'+high,L('Poziom','Level'));
    stat(need,L('Głód serca','Hunger'));
    header.append(intro,stats);
    const tabs=el('nav','scout-tabs'),body=el('div','scout-body');
    const list=el('section','scout-list guide-list'), notes=el('aside','scout-notes');
    const footer=el('footer','scout-footer');
    list.setAttribute('aria-label',L('Drużyna','Party'));
    notes.setAttribute('aria-label',L('Sytuacja w lochu','Dungeon intel'));
    body.append(list,notes);
    page.append(header,tabs,body,footer);
    const rosterTab=ydButton(tabs,'scout-roster',L('Bohaterowie','Heroes'),()=>switchTab(false));
    const infoTab=ydButton(tabs,'scout-intel',L('Zagrożenia','Threats')+(omen||boss||fl.breach?'  ◆':''),()=>switchTab(true));
    function switchTab(info) {
      body.classList.toggle('show-notes',info);
      rosterTab.setAttribute('aria-pressed',String(!info));
      infoTab.setAttribute('aria-pressed',String(info));
    }
    switchTab(false);
    const capitals=s=>s.charAt(0).toUpperCase()+s.slice(1);
    function detail(e,index){
      openModal({type:'hero',entry:e,back:{...m,focusIndex:index}});
    }
    if(fog) {
      const blank=el('div','scout-unknown');
      blank.append(el('b','','?'),el('strong','',L('Mgła wojny','Fog of War')),
        el('span','',L('Klasy, poziomy i ekwipunek poznasz dopiero podczas najazdu.','Classes, levels and gear will be revealed during the raid.')));
      list.append(blank);
    }
    party.forEach((e,i)=>{
      if(hidden(e))return;
      const T=HEROES[e.type],sex=e.female?1:0;
      const b=ydButton(list,'scout-hero-'+i,'',()=>detail(e,i),'scout-unit np');
      const art=el('span','scout-art'),text=el('span','scout-copy');
      const portrait=ydPortrait(e);
      portrait.setAttribute('aria-hidden','true');
      art.append(portrait);
      b.style.setProperty('--s-tint',T.color);
      const badges=[];
      if(e.boss)badges.push(BOSS_NAME[e.boss][sex]);
      if(e.nemesis)badges.push(L('Nemezis','Nemesis')+' · '+bountyOf(e)+' '+L('Esencji','Essence'));
      if(e.hunter)badges.push(L(sex?'Łowczyni skarbów':'Łowca skarbów','Treasure hunter'));
      if(e.recruit)badges.push(L('Rekrut','Recruit'));
      if(e.returning)badges.push(L('Powrót','Returning'));
      if(e.trait && HERO_TRAITS[e.trait])badges.push(HERO_TRAITS[e.trait].name[sex]);
      const top=el('span','scout-title');
      top.append(el('strong','',nemName(e)),el('span','',L('poz. ','lv. ')+e.lvl));
      const role=el('span','scout-class',T.name[sex]+'  ·  '+Math.round(e.hp)+' HP');
      text.append(top,role);
      if(badges.length)text.append(el('span','scout-badges',badges.join('  ·  ')));
      const skill=CLASS_SKILL[e.type];
      if(skill)text.append(el('span','scout-skill',capitals(skill)+'.'));
      const known=new Set(e.known||[]);
      const weak=weakOf(e,known.has('phys')||mods.revealAll);
      if(weak.length)text.append(el('span','scout-weak',L('Słabość','Weak to')+' · '+weak.join(', ')));
      if(e.phobia&&(known.has('phobia')||mods.revealAll))
        text.append(el('span','scout-weak',L('Fobia','Phobia')+' · '+PHOBIAS[e.phobia].name));
      const more=el('span','scout-arrow','›');
      more.setAttribute('aria-hidden','true');
      b.setAttribute('aria-haspopup','dialog');
      b.append(art,text,more);
    });

    function block(heading,copy) {
      const note=el('section','scout-note');
      note.append(el('h3','',heading),el('div','',copy));
      notes.append(note);
    }
    if(wave === RUN_WAVES && !run.yd?.demo)block(L('Ostatnia obrona','Last stand'),
      run.oneHeart ? L('Nakarm Serce i obroń je. Jeśli nikt nawet go nie wyrwie, dostaniesz dodatkowe ' + YD_KEEP_BONUS + ' koron.',
        'Feed and protect the Heart. If nobody even manages to tear it free, earn ' + YD_KEEP_BONUS + ' extra Crowns.') :
      L('Do zwycięstwa wystarczy, że Serce zachowa 1 PŻ. Jeśli wygrasz i udaremnisz wszystkie kradzieże w tej fali, dostaniesz dodatkowe ' + YD_KEEP_BONUS + ' koron.',
        'Win with at least 1 HP left on the Heart. Prevent all thefts this wave and win for ' + YD_KEEP_BONUS + ' extra Crowns.'));
    if (campaignPressure(wave) && !run.layout.breach?.fresh) block(L('Szyk przy wejściu','Entrance guard'),
      L('Osłona słabnie w kolejnych komnatach i korytarzach. Zmieniaj rodzaj ataku i podnieś strach do 60%, żeby rozbić szyk.',
        'Guard weakens with each deeper room or hall. Vary your attacks and raise fear to 60% to break the guard.'));
    const guard = Math.round(guildGuardPower(wave) * 100);
    if(guard) {
      const {stamina, repeatSeconds, disruptionSeconds, extraBlock}=GUILD_DRILL;
      const repeat=guard+Math.round(extraBlock*100);
      block(L('Czujność gildii','Guild training'),
        L(`Za ${stamina} wytrzymałości bohater w ruchu blokuje ${guard}% obrażeń od rozpoznanej pułapki. Dwa trafienia z rzędu tym samym typem w ciągu ${repeatSeconds} s? Blok rośnie do ${repeat}%. Cios potwora wyłącza blok na ${disruptionSeconds} s.`,
          `A mobile hero can spend ${stamina} stamina to block ${guard}% damage from a known trap. Two consecutive hits of the same type within ${repeatSeconds} s raise the block to ${repeat}%. Monster hits disable it for ${disruptionSeconds} s.`));
    }
    if(fl.breach) {
      const fresh=run.layout.breach?.fresh, price=breachPatchCost(wave);
      block(L('Otwarty wyłom','Open breach'),
        (fresh?L('Gildia wprowadzi drużynę przez wyłom. ','The guild will enter through the breach. '):
          L('Drużyna może wybrać wyłom lub drzwi. ','The party can take the breach or the door. '))+
        L('W fazie budowy możesz załatać wyłom za '+price+' Esencji.','You can patch the breach for '+price+' Essence during construction.'));
    }
    if(OMENS[omen]) {
      notes.append(omenBox(omen));
      const seen=popsSeen();
      if(!seen.omenNews) {
        block(L('Czym jest omen?','What is an omen?'),
          L('Omen zmienia zasady na jedną falę. Sprawdź nagrodę lub koszt, zanim wydasz Esencję.',
            'An omen changes one wave. Check its reward or cost before spending Essence.'));
        seen.omenNews=1;
        try{localStorage.setItem(POPS_KEY,JSON.stringify(seen))}catch(_){}
      }
    }
    if(boss)notes.append(bossBox(boss));
    if(!fog) {
      const classes=new Set(party.map(e=>e.type));
      let advice;
      if(classes.has('cultist'))advice=L('Kultysta kradnie Esencję sercu. Zatrzymaj go przed ostatnią komnatą.','Cultists drain the heart. Stop them before the last room.');
      else if(classes.has('priest'))advice=L('Kapłan leczy rannych. Zatrzymaj go z tyłu, żeby reszta wyszła poza zasięg leczenia.','Priests heal the wounded. Hold them back so the front line moves out of range.');
      else if(classes.has('ranger'))advice=L('Tropiciel wypatruje pułapek podłogowych. Uzupełnij je ostrzałem ze ścian.','Rangers spot floor traps. Add fire from the walls.');
      else if(classes.has('thief'))advice=L('Złodziej potrafi rozbroić pułapkę. Osłoń ją potworem lub drugą pułapką.','Thieves disarm traps. Cover one with a monster or a second trap.');
      else advice=L('Skup obronę na wspólnej trasie do serca. Łącz pułapki z potworami, które zatrzymają drużynę.','Focus your defence on the shared route to the heart. Pair traps with monsters to hold the party in place.');
      block(L('Plan obrony','Defence plan'),advice);
    }
    if(need)block(L('Żądanie serca','Heart’s demand'),
      run.oneHeart ? L('Serce potrzebuje '+need+' Esencji. Brak pobierze z sakiewki po fali. Jeśli i to nie wystarczy, Serce umrze z głodu.',
        'The heart needs '+need+' Essence. It takes any shortfall from your purse after the wave. If that is not enough, the Heart will starve to death.') :
      L('Zdobądź '+need+' Esencji. Brakującą część serce pobierze z rezerwy. Jeśli jej zabraknie, Serce straci 1 PŻ.',
        'Earn '+need+' Essence. The heart takes any shortfall from your reserve. If it runs out, the Heart loses 1 HP.'));
    const rt=rumorView();
    if(run.guild?.text)block(L('Gildia','Guild'),run.guild.text);
    block(L('Co wiedzą o lochu?','What do they know?'),rt.rooms||rt.traps?
      L('Rozpoznane pokoje · '+rt.rooms+'   /   Pułapki · '+rt.traps,'Known rooms · '+rt.rooms+'   /   Traps · '+rt.traps):
      L('Nie znają jeszcze Twoich pokoi ani pułapek.','They have no intel on your rooms or traps.'));
    for(const id of run.guideNotes||[])if(TUT_POP[id])block(L('Wydarzenia w lochu','Dungeon events'),TUT_POP[id]);
    // Automatic scouting between waves already has a shop in the modal
    // queue. Manual scouting can visit the shop or return to the dungeon.
    if(!m.omen&&!run.tutorial){
      const x=ydButton(header,'scout-dismiss','×',()=>window.yatdBack());
      x.setAttribute('aria-label',L('Zamknij zwiad','Close scout report'));
    }
    const next=btn('primary',run.tutorial?L('Wróć','Back'):ydShopCta(),null,()=>{
      if(modalKind!=='news'||!page.isConnected)return;
      if(summary && run.tutorial)return window.yatdBack();
      closeModal();
      if(summary)return afterSummary();
      if(!run.tutorial&&!modalOpen&&fl.phase==='build')openModal({type:'shop'});
    });
    next.id='news-close';footer.append(next);
    const measureRoster=ydReportPages(list,'roster',list.getAttribute('aria-label'),m);
    ydReportPages(notes,'intel',notes.getAttribute('aria-label'),m);
    // Keep Tab inside this dialog. Escape follows the normal game back stack.
    page.addEventListener('keydown',e=>{
      if(e.key!=='Tab')return;
      const focusable=[...page.querySelectorAll('button,summary,[tabindex="0"]')].filter(n=>n.getClientRects().length);
      const first=focusable[0],last=focusable[focusable.length-1];
      if(e.shiftKey&&e.target===first){e.preventDefault();last.focus()}
      if(!e.shiftKey&&e.target===last){e.preventDefault();first.focus()}
    });
    requestAnimationFrame(()=>{
      if(!page.isConnected || modalKind!=='news')return;
      measureRoster();
      const last=document.getElementById('scout-hero-'+m.focusIndex);
      (last?.offsetHeight?last:list.querySelector('button:not(.report-off)')||$('#news-close')).focus({preventScroll:true});
    });
  }
