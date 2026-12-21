  // Catalogues in this build are previews only. No activation by URL, local
  // save, clock or native adapter. A future host must own XP and redemptions.
  const ydSeasonPlan = (() => {
    const week = 7 * 86400000;
    const packs = [5,15,40].map((rubies,i)=>Object.freeze({sku:'rubies_'+rubies,rubies,size:i}));
    // Weekly objective, target and XP. Events share one 28-day pass.
    const events = [
      ['spikes',25,150], ['guard',9,150], ['combo',7,150], ['clean',6,150]
    ].map(([objective,goal,xp])=>Object.freeze({objective,goal,xp}));
    const tiers = [
      ['seal','banner'], ['crest','armour'], ['torch','trap'],
      ['frame','monster'], ['standard','room'], ['medal','overlord']
    ].map(([free,plus],i)=>Object.freeze({level:i+1,xp:100*(i+1),free,plus}));
    // Only read an explicit, time-stamped server season. End is exclusive.
    function project(season,profile,now) {
      if(typeof season?.id!=='string' || !/^[a-z0-9_-]{1,48}$/.test(season.id) ||
         !Number.isSafeInteger(season.start) || season.start<0 || !Number.isSafeInteger(now))return null;
      const end=season.start+events.length*week;
      if(!Number.isSafeInteger(end) || now<season.start || now>=end)return null;
      const i=Math.floor((now-season.start)/week);
      const data=profile?.season===season.id ? profile : {};
      const xp=Number.isSafeInteger(data.xp)&&data.xp>0 ? Math.min(data.xp,tiers.at(-1).xp) : 0;
      const receipts=new Set(Array.isArray(data.claimed)?data.claimed:[]);
      const id=season.id+'/week/'+(i+1);
      const progress=data.eventId===id && Number.isSafeInteger(data.progress) ?
        Math.min(events[i].goal,Math.max(0,data.progress)) : 0;
      return {id:season.id,xp,end,event:{...events[i],id,progress,until:season.start+(i+1)*week},
        rewards:tiers.flatMap(t=>['free','plus'].map(track=>{
          const key=season.id+'/'+track+'/'+t.level;
          return {key,slot:t[track],ready:xp>=t.xp&&(track==='free'||data.plus===true)&&!receipts.has(key)};
        }))};
    }
    return Object.freeze({packs:Object.freeze(packs),tiers:Object.freeze(tiers),events:Object.freeze(events),project});
  })();

  const YD_CROWNS_PER_RUBY = 10;
  // A review is bound to the exact profile the player saw. Debit and credit
  // live in the same JSON write, with no call to an external payment provider.
  function ydReviewExchange(count) {
    const demo=!!window.YD.demo, p=ydReadProfile(demo), reward=count*YD_CROWNS_PER_RUBY;
    if(!Number.isSafeInteger(count) || count<=0 || count>p.earnedRubies ||
      !Number.isSafeInteger(p.coins+reward) || !p.persistent || (userStarted && run && !run.over))return null;
    return Object.freeze({demo,p,count,reward,coins:p.coins,rubies:p.earnedRubies});
  }
  async function ydCommitExchange(review) {
    if(!review)return 'invalid';
    const key=ydOfficeKey(review.demo);
    function commit(){
      const fresh=ydReviewExchange(review.count);
      if(!fresh || fresh.demo!==review.demo || fresh.p!==review.p || fresh.reward!==review.reward ||
         fresh.coins!==review.coins || fresh.rubies!==review.rubies)return 'stale';
      if(localStorage.getItem(key)!==ydProfileSource.get(fresh.p)) {
        ydProfiles.delete(key);
        return 'stale';
      }
      const next={...fresh.p, coins:fresh.coins+fresh.reward, earnedRubies:fresh.rubies-fresh.count};
      ydSaveProfile(next,fresh.demo);
      if(!next.persistent)return 'storage';
      ydProfiles.set(key,next);
      ydObserve('exchange',{amount:fresh.count,cost:fresh.count,reward:fresh.reward,balance:next.coins,method:'rubies'});
      return 'ok';
    }
    try {
      return navigator.locks?.request ? await navigator.locks.request(key,commit) : commit();
    } catch(_) { return 'storage'; }
  }
  function ydWeeklyBonus(parent,store) {
    const completed=store.weekly.quests.filter(q=>q.done).length;
    const row=el('div','of-row vault-week');
    row.append(el('strong','',store.bonusClaimed?L('Premia odebrana','Bonus received'):
      completed===3?L('Premia po następnej fali','Bonus after the next wave'):
      L('Premia tygodniowa','Weekly bonus')+' · '+completed+'/3'),
      ydOfficeIcons().money('+1',true));
    parent.append(row);
  }

  // Pixel illustrations share the same undercroft. Draw once per tab change.
  function ydMintArt(page) {
    const canvas=el('canvas','vault-art');
    canvas.width=180;canvas.height=96;canvas.setAttribute('aria-hidden','true');
    const g=canvas.getContext('2d');
    const rect=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h)};
    const dot=(x,y,color)=>rect(Math.round(x),Math.round(y),1,1,color);
    const gold=['#35222a','#6e422b','#ac7140','#dfaa5b','#ffe39b'];
    const red=['#2a101c','#681d2d','#ac3440','#e45850','#ffaca2'];
    function block(x,y,w,h,p=gold){
      rect(x-1,y-1,w+2,h+2,'#0c0b15');
      rect(x,y,w,h,p[1]);rect(x,y,w-1,h-1,p[2]);rect(x,y,w-1,1,p[4]);rect(x,y+1,1,h-2,p[3]);
    }
    function haze(x,y,r,color) {
      const grad=g.createRadialGradient(x,y,0,x,y,r);grad.addColorStop(0,color);grad.addColorStop(1,'#130d1e00');
      rect(x-r,y-r,2*r,2*r,grad);
    }
    function gem(x,y,s=1){
      for(const [j,row] of ['  3444332  ',' 341433312 ','44443233321',' 312412221 ','  3132221  ','   31221   ','    321    ','     2     '].entries())
        for(let i=0;i<row.length;i++)if(row[i]!==' ')rect(x+(i-5)*s,y+j*s,s,s,red[+row[i]]);
    }
    function pile(x,y,k){
      for(let j=0;j<k;j++){
        const a=x+(j%3===0?1:0),b=y-j*3;
        rect(a,b,10,3,gold[1]);rect(a+1,b-1,8,2,gold[3]);rect(a+3,b,2,2,gold[4]);rect(a+3,b+1,1,1,gold[3]);
      }
    }
    rect(0,0,180,96,'#080a11');
    for(let y=0;y<8;y++)for(let x=0;x<11;x++){
      const a=x*19-y%2*9,b=y*11;
      rect(a,b,18,10,['#171824','#131420','#161723'][(x+2*y)%3]);
      rect(a,b,17,1,'#21232d');
      rect(a+2+(x+y)%8,b+5,4,1,'#10121c');
    }
    for(const mirror of [false,true]) {
      g.save(); if(mirror){g.translate(180,0);g.scale(-1,1)}
      rect(19,0,11,83,'#080a10');rect(22,0,5,83,'#1f2027');
      rect(27,0,2,83,'#38303a');
      rect(17,15,15,4,'#352f36');rect(16,12,17,4,'#433740');
      for(let i=0;i<5;i++){
        rect(26+i*7,12-i*4,7,9,'#292734');
        rect(26+i*7,20-i*4,7,2,'#54404a');
      }
      const x=34;rect(x-2,49,4,17,'#513024');rect(x-6,45,12,5,'#40272b');
      rect(x-4,50,8,2,'#846040');rect(x-5,45,10,1,'#e58c47');
      haze(x,40,34,'#e870248a');
      rect(x-3,36,6,9,'#c24c24');rect(x-2,33,3,7,'#e5812e');
      rect(x-3,40,5,5,'#ffd174');rect(x+1,39,3,5,'#eca33e');rect(x-1,41,2,4,'#fff6b8');
      dot(x-2,30,'#ffa33f');dot(x+4,35,'#ffd194');
      g.restore();
    }
    rect(0,81,180,15,'#2a1a1d');rect(0,82,180,2,'#684033');
    for(let i=0;i<44;i++)rect((i*73)%180,84+(i*7)%13,3+i%8,1,i%3?'#3e2525':'#693b2c');
    haze(90,64,78,page==='exchange'?'#ff9a4f3d':'#eb513331');
    if(page==='exchange'){
      block(74,76,32,5);block(80,71,20,5);block(87,18,6,52);
      block(85,62,10,4);block(85,33,10,5);
      block(52,23,76,4);block(84,17,12,14);
      gem(90,20);
      for(const x of [56,124]){
        block(x-3,21,6,7);
        for(let i=0;i<32;i++)for(const d of [-1,1]){
          const a=Math.round(x+d*i*.51),b=29+i;
          rect(a,b,2,2,gold[i%3===2?1:3]);
        }
        rect(x-17,60,35,3,gold[4]);rect(x-15,63,31,3,gold[2]);rect(x-9,66,19,3,gold[1]);
      }
      haze(56,53,24,'#ed334972');gem(56,44,2);
      pile(114,57,3);pile(125,57,5);
    }else if(page==='store'){
      const wood=['#2e1822','#401823','#74242d','#a43835','#d15138'];
      block(55,40,70,37,wood);block(59,34,62,6,wood);block(64,31,52,4);
      for(const x of [56,118]){block(x,38,6,43);block(x-2,73,10,6)}
      for(const y of [51,70])block(55,y,69,4);
      block(81,48,18,17);gem(90,51);
      rect(89,57,3,5,'#170f11');
      haze(72,73,30,'#d225454a');gem(66,67,2);gem(76,73);gem(48,76);
      gem(118,72);pile(126,79,4);
    }else{
      for(let i=0;i<48;i++){
        const h=57-Math.floor(Math.abs(24-i)*.54)+(i%5===1?2:0);
        rect(66+i,25,1,h,i<2||i>45?gold[2]:i<5||i>42?red[1]:i%7===0?red[1]:'#80222e');
      }
      block(56,18,68,6);block(52,16,6,10);block(122,16,6,10);
      block(72,16,4,12);block(104,16,4,12);
      for(const [y,row] of ['2   3  3   2','43 242242 34',' 3443333443 ','  23344332  ','  21111112  ','  34444443  ',' 3434444343 ',' 3411441143 ','  31444413  ','   341143   ','   433334   ','   242242   '].entries()){
        for(let x=0;x<row.length;x++)if(+row[x])rect(78+x*2,36+y*2,2,2,gold[+row[x]]);
      }
      gem(90,65);pile(57,80,3);
    }
    pile(32,85,2);pile(41,88,1);pile(135,85,3);pile(144,87,1);
    for(const x of [0,180]){
      const grad=g.createLinearGradient(x,0,x===0?30:150,0);
      grad.addColorStop(0,'#080910fa');grad.addColorStop(1,'#08091000');
      rect(x===0?0:150,0,30,96,grad);
    }
    return canvas;
  }
  function ydVault(card, initial='exchange', onBack=()=>ydOffice(card)){
    const pane=ydPane(card,'treasury',L('Mennica','Mint'));
    pane.classList.add('vault');
    const header=pane.querySelector('header'),{money,glyph}=ydOfficeIcons();
    const wallet=el('div','vault-wallet'), tabs=el('nav','vault-tabs');
    const main=el('div','vault-main'), footer=el('footer','vault-footer');
    header.append(wallet);
    pane.replaceChildren(header,tabs,main,footer);
    const labels={exchange:L('Wymiana','Exchange'),store:L('Sklep','Shop'),pass:L('Przepustka','Battle pass')};
    let page=Object.hasOwn(labels,initial)?initial:'exchange', count=1, review=null, busy=false;
    const buttons={};
    tabs.setAttribute('aria-label',L('Działy mennicy','Mint sections'));
    for(const [key,label] of Object.entries(labels)){
      const b=buttons[key]=ydButton(tabs,'vault-'+key,label,()=>{
        if(busy||key===page)return;
        page=key;review=null;count=1;draw();
      });
      if(key!=='exchange'){
        b.prepend(glyph('lock'));
        b.setAttribute('aria-label',label+L(' · Zablokowane',' · Locked'));
      }
    }
    function draw(message='',failure=false) {
      const store=ydStore();
      const available=store.earnedRubies;
      wallet.replaceChildren(money(store.coins),money(store.premium,true));
      for(const [key,b] of Object.entries(buttons)){
        b.setAttribute('aria-pressed',String(key===page));b.disabled=busy;
      }
      const art=ydMintArt(page), body=el('div','vault-copy'), status=el('div','vault-status');
      status.setAttribute('role','status');
      main.replaceChildren(art,body);
      footer.replaceChildren();
      function cancel(){
        if(busy)return;
        if(!review)return onBack();
        review=null;draw();pane.querySelector('#vault-review')?.focus({preventScroll:true});
      }
      const back=ydButton(footer,'yd-back',review?L('Anuluj','Cancel'):'‹ '+L('Wróć','Back'),cancel,'yd-back');
      const heading=(name,detail)=>{
        body.append(el('div','vault-kicker',detail),el('h3','',name));
      };
      const note=text=>body.append(el('div','vault-note',text));
      if(page==='exchange'){
        heading(review?L('Potwierdzasz wymianę?','Confirm exchange?'):L('Rubiny na korony','Rubies for Crowns'),
          review?L('Szczegóły wymiany','Exchange details'):L('1 rubin = ','1 ruby = ')+YD_CROWNS_PER_RUBY+L(' koron',' Crowns'));
        const amounts=el('div','vault-amounts');
        const update=()=>{
          amounts.replaceChildren(money(count,true),el('span','','→'),money(count*YD_CROWNS_PER_RUBY));
        };
        update();
        body.append(amounts);
        if(review) {
          const after=el('div','vault-after');
          after.append(el('span','',L('Po wymianie','After exchange')),money(review.coins+review.reward),money(store.premium-review.count,true));
          body.append(after);
          note(L('Tej wymiany nie można cofnąć.','This exchange cannot be undone.'));
          const confirm=ydButton(footer,'vault-confirm',L('Wymień','Exchange'),async()=>{
            if(busy||!review||!confirm.isConnected)return;
            busy=true;
            confirm.disabled=back.disabled=true;
            for(const b of Object.values(buttons))b.disabled=true;
            const result=await ydCommitExchange(review);
            busy=false;review=null;
            if(!pane.isConnected)return;
            const reward=count*YD_CROWNS_PER_RUBY;
            count=1;
            if(result==='ok')draw(L('Wymiana udana. Korony +','Exchanged. Crowns +')+reward);
            else draw(result==='storage'?L('Błąd zapisu. Saldo bez zmian.','Save failed. Balance unchanged.'):
              L('Saldo się zmieniło. Sprawdź je ponownie.','Balance changed. Check again.'),true);
          },'yd-major');
          // A fast double tap on “Review” must never spend a ruby.
          confirm.disabled=true;
          setTimeout(()=>{if(confirm.isConnected)confirm.disabled=false},350);
          back.focus({preventScroll:true});
        }else{
          const stepper=el('div','vault-stepper');
          const set=n=>{
            count=Math.max(1,Math.min(n,available));
            minus.disabled=count<=1;plus.disabled=count>=available;update();
          };
          const minus=ydButton(stepper,'vault-less','−',()=>set(count-1));
          stepper.append(amounts);
          const plus=ydButton(stepper,'vault-more','+',()=>set(count+1));
          minus.setAttribute('aria-label',L('O jeden rubin mniej','Remove one ruby'));
          plus.setAttribute('aria-label',L('Dodaj rubin','Add one ruby'));
          set(count);
          if(available>1)body.append(stepper);
          else body.append(amounts);
          if(store.premium>available)note(L('Rubiny ze zleceń do wymiany','Earned rubies available')+' · '+available);
          if(!store.persistent) {
            message=L('Do wymiany potrzebny jest działający zapis.','Saving must be available to exchange.');
            failure=true;
          }
          if(!message)note(store.bonusClaimed?
            L('Tygodniowa premia odebrana. Kolejna w poniedziałek.','Weekly bonus collected. A new set arrives on Monday.'):
            L('Wykonaj trzy zlecenia tygodniowe, by zdobyć 1 rubin.','Complete all three weekly contracts to earn 1 ruby.'));
          if(available && store.persistent){
            ydButton(footer,'vault-review',L('Sprawdź wymianę','Review exchange'),()=>{
              review=ydReviewExchange(count);
              if(!review || review.rubies!==available || review.coins!==store.coins) {
                review=null;draw(L('Sprawdź aktualne saldo.','Check your latest balance.'),true);
              }else draw();
            },'yd-major');
          }else{
            ydButton(footer,'vault-jobs',L('Zlecenia tygodniowe','Weekly contracts'),()=>{
              ydContracts(card);
              card.querySelector('#of-weekly')?.click();
            },'yd-minor');
          }
        }
        if(message) {
          status.classList.toggle('warn',failure);
          body.append(status);status.textContent=message;
        }
      }else{
        const shop=page==='store';
        const line=el('div','vault-track');
        if(shop){
          heading(L('Sklep z rubinami','Ruby shop'),L('Podgląd','Preview'));
          for(const pack of ydSeasonPlan.packs)line.append(money(pack.rubies,true));
          body.append(line);
          note(L('Zakupy są wyłączone. Rubiny zdobędziesz za komplet zleceń tygodniowych.',
            'Purchases are disabled. Earn rubies by finishing all weekly contracts.'));
        }else{
          const slots={
            seal:L('Pieczęć','Seal'),banner:L('Proporzec','Pennant'),
            crest:L('Herb','Crest'),armour:L('Zbroja bohatera','Hero armour'),
            torch:L('Pochodnia','Torch'),trap:L('Skórka pułapki','Trap skin'),
            frame:L('Ramka','Frame'),monster:L('Skórka potwora','Monster skin'),
            standard:L('Sztandar','Standard'),room:L('Wystrój sali','Hall decor'),
            medal:L('Odznaka','Badge'),overlord:L('Strój Złodupca','Overlord outfit')
          };
          heading(L('Przepustka sezonowa','Season pass'),L('Podgląd · 4 tygodnie','Preview · 4 weeks'));
          line.classList.add('vault-tiers');
          const rewards=el('div','vault-rewards');
          rewards.setAttribute('aria-live','polite');
          const tierButtons=ydSeasonPlan.tiers.map(tier=>{
            const b=ydButton(line,'vault-tier-'+tier.level,tier.level,()=>preview(tier));
            b.setAttribute('aria-label',L('Podejrzyj poziom ','Preview tier ')+tier.level);
            return b;
          });
          function preview(tier){
            tierButtons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===tier.level-1)));
            rewards.replaceChildren(el('span','',L('Bezpłatnie','Free')),el('strong','',slots[tier.free]),
              el('span','','Premium'),el('strong','',slots[tier.plus]));
            body.querySelector('.vault-kicker').textContent=L('Podgląd · 4 tygodnie · ','Preview · 4 weeks · ')+tier.xp+L(' PD',' XP');
          }
          body.append(line,rewards);
          preview(ydSeasonPlan.tiers[0]);
        }
        const lock=el('span','vault-locked',L('Zablokowane','Locked'));
        lock.prepend(glyph('lock'));footer.append(lock);
      }
    }
    draw();
  }
