  // Spread the two packs in shallow arcs. Keep at least 66% of each
  // card's width visible so its centre is always a drop target.
  function ydFanCards(slots) {
    const packs=[...slots.querySelectorAll('[data-zone]')];
    if(!packs.length)return;
    const sizes=packs.map(zone=>zone.querySelectorAll('.slot').length);
    const sum=sizes.reduce((a,b)=>a+b,0);
    const share=Math.max(.56,Math.min(.73,sizes[0]/Math.max(1,sum)));
    const vertical=slots.classList.contains('yd-stacked')&&packs.length>1;
    const tracks='minmax(0,'+share+'fr) minmax(0,'+(1-share)+'fr)';
    slots.style.gridTemplateColumns=vertical||packs.length===1?'minmax(0,1fr)':tracks;
    slots.style.gridTemplateRows=vertical?tracks:'minmax(0,1fr)';
    // The dungeon uses the same fixed strip as the other build tabs.
    // Spend less of its height on the corners and arc, keeping usable faces.
    const compact=slots.parentElement.classList.contains('yd-rack')&&slots.clientHeight<=80;
    const bounds=packs.map(zone=>[zone.clientWidth,zone.clientHeight]);
    packs.forEach((zone,idx)=>{
      const cards=[...zone.querySelectorAll('.slot')],n=cards.length;
      const W=bounds[idx][0]-10,H=bounds[idx][1]-(compact?4:9);
      if(!n||W<=0||H<=0)return;
      // Split only if the extra row materially increases card visibility.
      let best;
      for(let rows=1;rows<=Math.min(3,n);rows++){
        const cols=Math.ceil(n/rows);
        const w=Math.min(112,W/(1.17+.66*(cols-1)),compact?(H/rows-1)/1.5:(H/rows-3)/1.62);
        if(!best||w>best.w*1.08)best={rows,cols,w};
      }
      const {rows,cols,w}=best,h=w*156/112,rowH=Math.min(H/rows,h*1.16+4);
      cards.forEach((card,i)=>{
        const big=n%rows||rows;
        const row=i<big*cols?Math.floor(i/cols):big+Math.floor((i-big*cols)/(cols-1));
        const count=row<big?cols:cols-1;
        const col=i-row*cols+Math.max(0,row-big);
        const offset=col-(count-1)/2;
        const t=count<2?0:offset*2/(count-1);
        const angle=t*Math.min(compact?3.5:6,(count-1)*1.5);
        const step=count<2?0:Math.min(w*.92,(W-w*1.17)/(count-1));
        const sag=(compact?.042:.079)*w*t*t;
        card.style.width=w+'px';card.style.height=h+'px';
        card.style.left=((W+10-w)*.5+offset*step)+'px';
        card.style.top=((bounds[idx][1]-h)*.5+rowH*(row-(rows-1)/2)+sag-w*.045-1)+'px';
        card.style.setProperty('--tilt',angle+'deg');
      });
    });
  }

  // Carry the same illustrations, leather backs and fan geometry into the
  // dungeon. Each physical card remains a button and a distinct drop target.
  function ydDeckTab(tab) {
    tab.prepend(ydPixelIcon('deck'));
  }
  // The same small sign marks a theme on every card, in the counter and in
  // the description. The number of cards per theme sits above the deck.
  function ydThemeSign(theme,cls='yd-theme'){
    const sign=el('i',cls);
    sign.dataset.theme=theme;
    sign.setAttribute('aria-hidden','true');
    sign.append(ydPixelIcon('theme_'+theme));
    return sign;
  }
  function ydThemeCounter(max=4){
    const counts=[...ydThemeCounts()];
    if(!counts.length)return null;
    const b=el('button','yd-themes');b.type='button';
    const best=counts[0][1];
    counts.slice(0,max).forEach(([theme,n])=>{
      const chip=ydThemeSign(theme,'yd-theme-count');
      chip.classList.toggle('lead',n===best&&best>1);
      chip.append(el('span','',n));b.append(chip);
    });
    if(counts.length>max)b.append(el('span','yd-theme-more','+'+(counts.length-max)));
    b.setAttribute('aria-label',L('Motywy w talii: ','Themes in the deck: ')+counts.map(([t,n])=>ydThemes[t]+' '+n).join(', '));
    const show=()=>{
      const tip=el('div','yd-pop yd-hand-tip yd-theme-tip');
      tip.setAttribute('role','tooltip');
      tip.append(el('b','',L('Motywy w talii','Themes in the deck')));
      for(const [theme,n] of counts){
        const row=el('span','yd-theme-row');
        row.append(ydThemeSign(theme),el('span','',ydThemes[theme]),el('span','n',n));tip.append(row);
      }
      const lead=[...ydAffinities()],names=lead.filter(([,n])=>n===lead[0][1]).map(([t])=>ydThemes[t]);
      tip.append(el('em','',L('Sklep i Dar najchętniej podsuwają: ','The shop and Gifts favour: ')+names.join(', ')+'.'));
      document.body.append(tip);ydPlaceCardTip(tip,b);
      return tip;
    };
    ydHoverTip(b,show);
    b.addEventListener('click',()=>{
      const open=document.querySelector('.yd-theme-tip');
      if(open)return open.remove();
      const tip=show(),ctl=new AbortController();
      const stop=()=>{tip.remove();ctl.abort()};
      // The press that opened it is over, so any later one closes it.
      setTimeout(()=>{for(const type of ['pointerdown','keydown','resize','scroll'])window.addEventListener(type,stop,{capture:true,signal:ctl.signal})});
    });
    return b;
  }
  function ydDeckSlot(zone,b,u) {
    b.classList.add('slot');
    const storage=b.dataset.ck==='s';
    if(storage)b.classList.add('st');
    if(u) {
      if(storage){
        const art=ART.cardImg(u.id,false,true,isFused(u.id));if(art)b.prepend(art);
        b.setAttribute('aria-label',L('Schowek · ','Stash · ')+cardName(u.id)+'. '+u.text);
      }
      ydFoil(b,u.id);
      if(ydCardTheme(u))b.append(ydThemeSign(ydCardTheme(u)));
      if(isGift(u.id)||isFused(u.id)){
        b.classList.toggle('giftslot',isGift(u.id));
        b.classList.toggle('fused',isFused(u.id));
        b.append(el('i','seal',isGift(u.id)?'♥':'★'));
      }
    } else {
      b.setAttribute('aria-label',storage?L('Wolny schowek','Empty stash slot'):L('Wolne miejsce','Empty slot'));
      b.append(el('span','vacant'));
    }
    zone.append(b);
  }
  function ydArrangeHand(tray,hand,stash,slots,raid) {
    const n=deckUsed(),g=run.deck.length-n;
    function zone(elm,key,label){
      elm.dataset.zone=key;elm.dataset.count=label;
      elm.setAttribute('role','group');elm.setAttribute('aria-label',label);
    }
    zone(hand,'d',L('Talia ','Deck ')+n+'/'+run.deckSize+(g?'  ♥ '+g:''));
    const themes=ydThemeCounter();
    if(themes){hand.append(themes);hand.classList.add('has-themes')}
    if(!raid)zone(stash,'s',L('Schowek ','Stash ')+run.stash.length+'/'+stashCap());
    const shop=$('#tile-shop'),fam=$('#tile-families');
    for(const btn of [shop,fam])if(btn){
      btn.prepend(ydPixelIcon(btn===shop?'store':'rune'));
      if(btn===shop&&!shop.classList.contains('gift'))shop.querySelector('.dtag').hidden=true;
      else {
        const description=btn.querySelector('.dnm').textContent+' · '+btn.querySelector('.dtag').textContent;
        btn.title=description;
        btn.setAttribute('aria-label',description);
      }
    }
    // A single observer on the permanent strip, even after tab changes or
    // save reloads. Desktop panels use the vertical space for a second pack.
    function fit(){
      const rack=tray.querySelector('.yd-rack .slots');
      if(!rack||!rack.clientWidth||!rack.clientHeight)return;
      rack.classList.toggle('yd-stacked',rack.clientHeight>rack.clientWidth*.76);
      ydFanCards(rack);
    }
    if(!tray.ydPackObserver){
      tray.ydPackObserver=new ResizeObserver(fit);
      tray.ydPackObserver.observe(tray);
    }
    fit();
  }
  // Measure from the press, not the last move. Small tremors are harmless,
  // but a deliberate drag still works after reading the description.
  function ydReadSlop(e,reading){
    return e.pointerType==='mouse'?(reading?23:14):(reading?32:20);
  }
  function ydKeepReading(anchor,active){
    // Let a quick swipe scroll normally. Once a tip is open, a touch scroll
    // would cancel the pointer before the movement threshold is reached.
    anchor.addEventListener('touchmove',e=>{
      if(e.cancelable&&e.touches.length===1&&active())e.preventDefault();
    },{passive:false});
  }
  // A mouse must rest on the same target. Hover never starts a purchase,
  // captures the pointer, or consumes the next tap.
  function ydHoverTip(anchor,show,hide=tip=>tip.remove()){
    let timer,tip,ctl,observer;
    function stop(){
      clearTimeout(timer);
      if(tip)hide(tip);
      observer?.disconnect();ctl?.abort();
      timer=tip=ctl=observer=null;
    }
    function rest(e){
      if(e.pointerType!=='mouse'||e.buttons||tip||!matchMedia('(any-hover:hover)').matches)return;
      if(!ctl){
        ctl=new AbortController();
        const opt={capture:true,signal:ctl.signal};
        for(const name of ['pointerdown','keydown','resize','scroll','pagehide'])window.addEventListener(name,stop,opt);
        window.addEventListener('blur',stop,{signal:ctl.signal});
        document.addEventListener('visibilitychange',stop,opt);
      }
      clearTimeout(timer);
      timer=setTimeout(()=>{
        if(!anchor.isConnected||!anchor.matches(':hover')||ydLift||document.querySelector('.yd-hand-tip'))return stop();
        tip=show();
        if(!tip)return stop();
        observer=new IntersectionObserver(([entry])=>{if(!entry.isIntersecting)stop()});
        observer.observe(anchor);
      },420);
    }
    anchor.addEventListener('pointerenter',rest);
    anchor.addEventListener('pointermove',rest);
    anchor.addEventListener('pointerleave',stop);
  }
  function ydTouchTips(){return coarsePointer?.matches||!PC()}
  function ydPlaceTouchTip(tip,anchor,zoom=1){
    const r=anchor.getBoundingClientRect(),edge=7,gap=15;
    const W=innerWidth-edge*2,H=innerHeight-edge*2;
    const card=tip.classList.contains('yd-hand-tip');
    const fit=({width,compact})=>{
      tip.classList.toggle('yd-narrow',width<236);
      tip.classList.toggle('yd-compact',compact);
      tip.style.width=width+'px';
    };
    const clamp=(n,max)=>Math.max(edge,Math.min(n,max-edge));
    // Try the space above first, then a shallower layout and the left.
    // At the top-left corner keep the text outside the finger and legible.
    let best;
    const trySide=(side,roomW,roomH,compact=false)=>{
      if(roomW<60||roomH<40)return false;
      const max=compact?460:card?315:440;
      const width=Math.floor(Math.max(card?166:228,Math.min(max,roomW/zoom)));
      const option={side,width,compact};
      fit(option);
      option.scale=Math.min(1,roomW/(tip.offsetWidth*zoom),roomH/(tip.offsetHeight*zoom));
      if(!best||option.scale>best.scale)best=option;
      return option.scale>=.82;
    };
    const above=r.top-edge-gap;
    trySide('top',W,above)||trySide('top',W,above,true)||
      trySide('left',r.left-edge-gap,H)||trySide('right',innerWidth-r.right-edge-gap,H)||
      trySide('bottom',W,innerHeight-r.bottom-edge-gap,true);
    if(!best)trySide('top',W,H,true);
    fit(best);
    const {side,scale}=best;
    const w=tip.offsetWidth*zoom*scale,h=tip.offsetHeight*zoom*scale;
    const x=side==='left'?r.left-gap-w:side==='right'?r.right+gap:r.left+r.width*.65-w;
    const y=side==='top'?r.top-gap-h:side==='bottom'?r.bottom+gap:r.top+r.height*.4-h;
    tip.dataset.side=side;
    tip.style.animation='none';
    tip.style.transformOrigin='top left';
    tip.style.transform='scale('+scale+')';
    tip.style.left=clamp(x,innerWidth-w)/zoom+'px';
    tip.style.top=clamp(y,innerHeight-h)/zoom+'px';
  }
  // A card's window has two fixed shapes (0.37.0): upright, and lying down where there is little height. Anchor it to the
  // physical card, including a rotated hand. It is scaled to the free space, the places inside never move.
  function ydPlaceCardTip(tip,anchor){
    const r=anchor.getBoundingClientRect(),edge=7,touch=ydTouchTips(),gap=touch?15:13;
    const W=innerWidth-edge*2,H=innerHeight-edge*2;
    const clamp=(n,max)=>Math.max(edge,Math.min(n,max-edge));
    const room={top:[W,r.top-edge-gap],bottom:[W,innerHeight-r.bottom-edge-gap],left:[r.left-edge-gap,H],right:[innerWidth-r.right-edge-gap,H]};
    const near=r.left>innerWidth-r.right?['left','right']:['right','left'],high=r.top>innerHeight-r.bottom?['top','bottom']:['bottom','top'];
    const order=touch?[['top'],['top',1],['left'],['right'],['left',1],['right',1],['bottom'],['bottom',1]]:
      [[near[0]],[near[1]],[high[0]],[high[0],1],[near[0],1],[high[1]],[high[1],1]];
    const size=[0,1].map(wide=>{tip.classList.toggle('yd-wide',!!wide);ydFitTipText(tip);return [tip.offsetWidth,tip.offsetHeight]});
    let best;
    for(const [side,wide=0] of order){
      const [w,h]=size[wide],scale=Math.min(1,room[side][0]/w,room[side][1]/h);
      if(scale>0&&(!best||scale>best.scale+.001))best={side,wide,scale};
      if(scale>=.86)break;
    }
    const {side,wide,scale}=best;
    tip.classList.toggle('yd-wide',!!wide);ydFitTipText(tip);
    const w=tip.offsetWidth*scale,h=tip.offsetHeight*scale,flat=side==='top'||side==='bottom';
    tip.dataset.side=side;
    tip.style.transform=scale===1?'':'scale('+scale+')';
    tip.style.left=clamp(flat?touch?r.left+r.width*.65-w:r.x+(r.width-w)/2:side==='left'?r.left-gap-w:r.right+gap,innerWidth-w)+'px';
    tip.style.top=clamp(side==='top'?r.top-gap-h:side==='bottom'?r.bottom+gap:touch?r.top+r.height*.4-h:r.y+(r.height-h)/2,innerHeight-h)+'px';
  }
  // The text takes the size that fits its place. Only a text longer than any card has makes the window taller.
  function ydFitTipText(tip){
    const tx=tip.querySelector('.tx');
    tip.style.height='';
    for(let n=17;n>=13;n-=.5){tx.style.fontSize=n+'px';if(tx.scrollHeight<=tx.clientHeight+1)return}
    tip.style.height=tip.offsetHeight+tx.scrollHeight-tx.clientHeight+'px';
  }
  // Outside a dungeon (album, finished run) the window says what the card works with, in the same place.
  function ydCardWorks(u){
    if(u.kind!=='card')return {state:'any',text:L('Działa od razu po zakupie.','Works at once when bought.')};
    const ids=[...new Set(ydFitGroups(u).flatMap(g=>g.ids))];
    return {state:'any',text:ids.length?L('Działa z: ','Works with: ')+ids.slice(0,3).map(t=>ITEMS[t].name).join(', ')+(ids.length>3?L(' i inne',' and others'):'')+'.':L('Działa w każdym lochu.','Works in any dungeon.')};
  }
  function ydCardTip(anchor,id,{rune=false,level=1,fused=false,badge='',cost='',warn='',sale=false,inDeck=false,extra=null}={}){
    const tip=el('div','yd-pop yd-hand-tip'),mount=el('span','yd-tip-card');
    const key=rune?'rune:'+id:id,u=rune?FAMILIES[id]:UPG[id],inShop=!!cost,live=(inShop||inDeck||sale)&&!!fl&&!!run;
    tip.dataset.card=key;
    tip.setAttribute('role','tooltip');
    const picture=rune?el('img','cardart tall runeart'):ART.cardImg(id,false,true,fused);
    if(rune){picture.alt='';picture.draggable=false;picture.src=ART.runeTall(id,level)}
    mount.append(picture);ydFoil(mount,key,anchor.classList.contains('yd-framed')||ydFramed(key));
    const head=el('div','ct-head'),motif=!rune&&ydCardMotif(u);
    head.append(el('b','',(rune?L('Runa · ','Rune · '):fused?'★ ':'')+u.name),
      el('small','',rune?L('Runa rodu','Family rune')+' · '+(inShop?level-1+' → ':L('poz. ','level '))+level:live&&inShop?kindShort(u):RAR_NAME[u.rar]+(u.unique?L(' · unikat',' · unique'):'')));
    if(motif){const line=el('span','ct-motif');line.append(ydThemeSign(ydCardTheme(u)),L('Motyw · ','Theme · ')+motif);head.append(line)}
    const tx=el('div','tx',rune?ydRuneBindingText(id):u.text);
    if(fused)tx.append(el('em','',fuseText(u)));
    if((inDeck||sale)&&u.grows)tx.append(el('em','',L('Zebrano ','Collected ')+(run.stacks[id]||0)));
    if(inDeck&&['copyist','soulmirror'].includes(id)){
      const t=copyTarget(id);tx.append(el('em','',t?L('Kopiuje · ','Copies · ')+cardName(t):L('Nic nie kopiuje','No copy target')));
    }
    if(sale&&shopReceipts38(id)?.length)tx.append(el('em','',L('Do następnej fali za każdą nową kopię odzyskasz najwyżej jej koszt po premiach.','Until the next wave, each new copy sells for at most its cost after bonuses.')));
    if(inDeck&&isGift(id))tx.append(el('em','',L('Dar Gloomhearta pozostaje w talii.','Gloomheart gifts stay in the deck.')));
    if(extra)extra(tx);
    ydBindingTip(tx,key);
    const fit=rune?ydRuneFit(id,live):live&&cardFit(u)||ydCardWorks(u),box=el('div','ct-fit '+fit.state),best=!rune&&live&&inShop&&fit.state==='ok'&&ydBestOffer()===id;
    box.append(el('i','',{ok:'✓',part:'●',any:'●',no:'!'}[fit.state]),el('span','',best?fit.text.replace(L('Pasuje: ','Fits: '),L('Najlepsza dla Ciebie: ','Best for you: ')):fit.text));
    const foot=el('div','ct-foot');
    if(inShop)foot.append(el('span',warn?'caution':'',warn||L('Koszt','Cost')),el('strong','',cost));
    else foot.append(el('span','',badge),el('strong','',sale?L('Na Sklep: +','To Shop: +')+ydBindingNumber(sellFor(id))+L(' Esencji',' Essence'):''));
    tip.append(mount,head,tx,box,foot);
    document.body.append(tip);
    ydPlaceCardTip(tip,anchor);
    return tip;
  }
  function ydRuneFit(f,live){
    const n=live?[...fl.items.values()].filter(it=>!it.temp&&FAMILY_OF[it.type]===f).length:0;
    const names=FAMILIES[f].items.filter(t=>ITEMS[t]&&(!live||onbOk(t))).map(t=>ITEMS[t].name);
    return !live?{state:'any',text:L('Działa z: ','Works with: ')+names.slice(0,3).join(', ')+(names.length>3?L(' i inne.',' and others.'):'.')}:
      n?{state:'ok',text:L('Pasuje: elementy tego rodu w lochu: ','Fits: elements of this family in the dungeon: ')+n+'.'}:
      {state:'no',text:L('Na razie nic nie da: brak elementów tego rodu w lochu.','No use yet: no elements of this family in the dungeon.')};
  }
  function ydDeckTip(button,id,k){
    return ydCardTip(button,id,{fused:isFused(id),inDeck:k==='d',sale:fl.phase==='build'&&!isGift(id),
      badge:k==='s'?L('Schowek · nieaktywna','Stash · inactive'):L('W talii','In deck')});
  }
  // The album and run history have no drag transactions. Preserve the
  // album's short tap, swipe and vertical scrolling after a long press.
  function ydInspectCard(anchor,id,options){
    let consumed=false,reading=false;
    ydKeepReading(anchor,()=>reading);
    ydHoverTip(anchor,()=>ydCardTip(anchor,id,options()));
    const button=anchor.tagName==='BUTTON';
    if(!button){
      anchor.tabIndex=0;
      const item=options().rune?FAMILIES[id]:UPG[id];
      anchor.setAttribute('aria-label',item.name);
    }
    anchor.classList.add('yd-inspect-card');
    anchor.addEventListener('contextmenu',e=>e.preventDefault());
    anchor.addEventListener('click',e=>{
      if(consumed&&e.detail){e.preventDefault();e.stopImmediatePropagation()}
      consumed=false;
    },true);
    function begin(ev){
      const key=ev.type==='keydown';
      if(key?ev.repeat||!['Enter',' '].includes(ev.key):!ev.isPrimary||ev.button!==0)return;
      if(key)ev.preventDefault();
      consumed=false;
      const ctl=new AbortController(),listen=(obj,type,fn)=>obj.addEventListener(type,fn,{capture:true,signal:ctl.signal});
      let tip;
      const timer=setTimeout(()=>{
        if(!anchor.isConnected){stop();return}
        consumed=reading=true;
        tip=ydCardTip(anchor,id,options());
      },240);
      function stop(){
        reading=false;clearTimeout(timer);tip?.remove();ctl.abort();
      }
      for(const action of ['pointerdown','pointerup','pointercancel','resize','scroll'])listen(window,action,stop);
      listen(window,'blur',e=>{if(e.target===window||key&&e.target===anchor)stop()});
      listen(document,'visibilitychange',stop);
      if(key)listen(window,'keyup',e=>{
        if(e.key!==ev.key)return;
        stop();
        if(button&&!consumed&&anchor.isConnected)anchor.click();
      });
      listen(window,'keydown',e=>{if(!e.repeat)stop()});
      if(!key)listen(window,'pointermove',e=>{
        if(e.pointerId===ev.pointerId&&Math.hypot(e.clientX-ev.clientX,e.clientY-ev.clientY)>ydReadSlop(ev,reading))stop();
      });
    }
    anchor.addEventListener('pointerdown',begin);
    anchor.addEventListener('keydown',begin);
  }
