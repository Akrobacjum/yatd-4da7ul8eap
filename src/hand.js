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
        const w=Math.min(116,W/(1.17+.66*(cols-1)),compact?(H/rows-1)/1.5:(H/rows-3)/1.62);
        if(!best||w>best.w*1.08)best={rows,cols,w};
      }
      const {rows,cols,w}=best,h=1.4*w,rowH=Math.min(H/rows,h*1.16+4);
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
    if(!raid)zone(stash,'s',L('Schowek ','Stash ')+run.stash.length+'/'+stashCap());
    const shop=tray.querySelector('.shoptile'),fam=tray.querySelector('.famtile');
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
  // Anchor to the physical card, including a rotated hand, rather than to
  // the pointer. Touch, mouse and keyboard therefore reveal the same view.
  function ydPlaceCardTip(tip,anchor){
    const r=anchor.getBoundingClientRect(),edge=7,gap=9;
    const W=innerWidth-edge*2,H=innerHeight-edge*2;
    const left=r.left>innerWidth-r.right,above=r.top>innerHeight-r.bottom;
    const side=(left?r.left:innerWidth-r.right)-edge-gap;
    const end=(above?r.top:innerHeight-r.bottom)-edge-gap;
    const clamp=(n,max)=>Math.max(edge,Math.min(n,max-edge));
    const measure=width=>{
      tip.classList.toggle('yd-narrow',width<236);
      tip.style.width=Math.floor(width)+'px';
      return tip.offsetHeight;
    };
    const full=Math.min(315,W),width=Math.min(full,side);
    let horiz=width>=166,scale=1;
    if(horiz)scale=Math.min(1,H/measure(width));
    if(!horiz||scale<1){
      // A central card on a narrow phone can have too little space on
      // either side. Use the adjacent edge with enough room for all text.
      const h=measure(full),verticalScale=Math.min(1,end/h);
      if(horiz&&scale>verticalScale)measure(width);
      else if(verticalScale>=.85||verticalScale>=side/full){
        horiz=false;scale=verticalScale;
      }else{
        horiz=true;scale=Math.min(side/full,H/h);
      }
    }
    const w=tip.offsetWidth*scale,h=tip.offsetHeight*scale;
    tip.dataset.side=horiz?(left?'left':'right'):(above?'top':'bottom');
    tip.style.transform=scale===1?'':'scale('+scale+')';
    tip.style.left=clamp(horiz?(left?r.left-gap-w:r.right+gap):r.x+(r.width-w)/2,innerWidth-w)+'px';
    tip.style.top=clamp(horiz?r.y+(r.height-h)/2:(above?r.top-gap-h:r.bottom+gap),innerHeight-h)+'px';
  }
  function ydCardTip(anchor,id,{rune=false,fused=false,badge='',sale=false,inDeck=false,extra=null}={}){
    const tip=el('div','yd-pop yd-hand-tip'),mount=el('span','yd-tip-card');
    const key=rune?'rune:'+id:id,u=rune?FAMILIES[id]:UPG[id];
    tip.dataset.card=key;
    tip.setAttribute('role','tooltip');
    const picture=rune?el('img','cardart tall runeart'):ART.cardImg(id,false,true,fused);
    if(rune){picture.alt='';picture.draggable=false;picture.src=ART.runeTall(id)}
    mount.append(picture);ydFoil(mount,key,anchor.classList.contains('yd-framed')||ydFramed(key));
    const name=(rune?L('Runa · ','Rune · '):fused?'★ ':'')+u.name;
    const tx=el('span','tx',rune?ydRuneBindingText(id):u.text);
    if(!rune&&ydCardMotif(u))tx.append(el('em','',L('Motyw · ','Theme · ')+ydCardMotif(u)));
    if(fused)tx.append(el('em','',fuseText(u)));
    if(sale)tx.append(el('em','',L('Przeciągnij na Sklep · +','Drop on Shop · +')+sellFor(id)+L(' Esencji',' Essence')));
    if((inDeck||sale)&&u.grows)tx.append(el('em','',L('Zebrano ','Collected ')+(run.stacks[id]||0)));
    if(inDeck&&['copyist','soulmirror'].includes(id)){
      const t=copyTarget(id);tx.append(el('em','',t?L('Kopiuje · ','Copies · ')+cardName(t):L('Nic nie kopiuje','No copy target')));
    }
    if(inDeck&&isGift(id))tx.append(el('em','',L('Dar serca pozostaje w talii.','Heart gifts stay in the deck.')));
    if(extra)extra(tx);
    ydBindingTip(tx,key);
    tip.append(mount,el('small','',badge),el('b','',name),tx);
    document.body.append(tip);
    ydPlaceCardTip(tip,anchor);
    return tip;
  }
  function ydDeckTip(button,id,k){
    return ydCardTip(button,id,{fused:isFused(id),inDeck:k==='d',sale:fl.phase==='build'&&!isGift(id),
      badge:k==='s'?L('Schowek · nieaktywna','Stash · inactive'):L('W talii','In deck')});
  }
  // The album and run history have no drag transactions. Preserve the
  // album's short tap, swipe and vertical scrolling after a long press.
  function ydInspectCard(anchor,id,options){
    let consumed=false;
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
        consumed=true;
        tip=ydCardTip(anchor,id,options());
      },240);
      function stop(){
        clearTimeout(timer);tip?.remove();ctl.abort();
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
        if(Math.hypot(e.clientX-ev.clientX,e.clientY-ev.clientY)>9)stop();
      });
    }
    anchor.addEventListener('pointerdown',begin);
    anchor.addEventListener('keydown',begin);
  }
