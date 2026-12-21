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
    tab.insertAdjacentHTML('afterbegin','<svg viewBox="0 0 29 24" fill="#331c28" stroke="currentColor" stroke-width="1.45" aria-hidden="true"><rect x="4" y="5" width="13" height="17" rx="1.5" transform="rotate(-20 11 14)"/><rect x="12" y="5" width="13" height="17" rx="1.5" transform="rotate(20 18 14)"/><rect x="8" y="2" width="13" height="18" rx="1.5"/><path d="M14.5 6l3 5-3 5-3-5Z" fill="currentColor"/></svg>');
  }
  function ydDeckSlot(zone,b,u) {
    b.classList.add('slot');
    const storage=b.dataset.ck==='s';
    if(storage)b.classList.add('st');
    if(u) {
      if(storage){
        const art=ART.cardImg(u.id,false,true);if(art)b.prepend(art);
        b.setAttribute('aria-label',L('Schowek · ','Stash · ')+cardName(u.id)+'. '+u.text);
      }
      b.title=cardName(u.id);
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
      const path=btn===shop?'M3 9l2-6h14l2 6M3 9v1a3 3 0 006 0 3 3 0 006 0 3 3 0 006 0V9H3ZM5 13v8h14v-8M10 21v-5h4v5':'M12 2l9 10-9 10-9-10ZM12 6v12M8 11l4 4 4-4M9 8l3 3 3-3';
      btn.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-width="1.6"><path d="'+path+'"/></svg>');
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
  function ydDeckTip(button,id,k,x,y) {
    const tip=el('div','yd-pop yd-hand-tip');
    tip.setAttribute('role','tooltip');
    const picture=ART.cardImg(id,false,true);
    if(picture){
      const mount=el('span','yd-tip-card');
      mount.append(picture);
      ydFoil(mount,id);
      tip.append(mount);
    }
    const label=button.querySelector('.dtag')?.textContent;
    const tag=k==='s'?L('Schowek · nieaktywna','Stash · inactive'):label||L('W talii','In deck');
    tip.append(el('small','',tag),el('b','',cardName(id)),el('span','tx',UPG[id].text));
    if(isFused(id))tip.append(el('em','',fuseText(UPG[id])));
    ydBindingTip(tip,id);
    document.body.append(tip);
    const wide=innerWidth>innerHeight;
    const left=wide?(x>innerWidth*.5?8:innerWidth-tip.offsetWidth-8):x-tip.offsetWidth*.5;
    const top=wide?(innerHeight-tip.offsetHeight)*.46:y-tip.offsetHeight-47;
    tip.style.left=Math.max(7,Math.min(innerWidth-tip.offsetWidth-7,left))+'px';
    tip.style.top=Math.max(7,Math.min(innerHeight-tip.offsetHeight-7,top))+'px';
    return tip;
  }
