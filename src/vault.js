  // Catalogues in this build are previews only. No activation by URL, local
  // save, clock or native adapter. A future host must own XP and redemptions.
  const ydSeasonPlan = (() => {
    const week = 7 * 86400000;
    // Six steps from 5 to 500. The first sets the rate, 5 rubies for a dollar,
    // and every later one gives more for the same money (bonus, in percent).
    // Planned prices in US cents, see ydPlannedPrice. Nothing can be bought in this build.
    const packs = [[5,99],[28,499],[60,999],[130,1999],[280,3999],[500,5999]].map(([rubies,cents],i)=>
      Object.freeze({sku:'rubies_'+rubies,rubies,cents,size:i,bonus:i?Math.round((rubies/(cents+1)*20-1)*100):0}));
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
    // Ads are removed for money, never for rubies. No local entitlement or debit.
    return Object.freeze({noAdsCents:399,packs:Object.freeze(packs),tiers:Object.freeze(tiers),events:Object.freeze(events),project});
  })();

  // Players see prices in their own currency: zloty in Poland, euro where it is
  // used, dollars elsewhere. The planned zloty price is five times the dollars,
  // rounded to an ending of 99. Google Play supplies the final amounts.
  const ydCurrency=(()=>{
    let region='',zone='';
    try{region=new Intl.Locale(navigator.language).region||''}catch(_){}
    try{zone=Intl.DateTimeFormat().resolvedOptions().timeZone||''}catch(_){}
    if(region==='PL'||zone==='Europe/Warsaw'||(!region&&/^pl/i.test(navigator.language)))return 'PLN';
    return 'AT BE BG CY DE EE ES FI FR GR HR IE IT LT LU LV MT NL PT SI SK'.split(' ').includes(region)?'EUR':'USD';
  })();
  const ydLocalCents=cents=>ydCurrency==='PLN'?(cents+1)*5-1:cents;
  const ydMoney=cents=>(cents/100).toLocaleString(LANG==='en'?'en':'pl',{style:'currency',currency:ydCurrency});
  const ydPlannedPrice=(sku,cents)=>ydServices.priceOf(sku)||ydMoney(ydLocalCents(cents));
  // What a price in rubies means in money, by the smallest pack, which has the
  // dearest rubies. Rounded up, so the real cost is never higher.
  function ydRubyValue(count){
    const [pack]=ydSeasonPlan.packs;
    return ydMoney(Math.ceil(count*(ydLocalCents(pack.cents)+1)/pack.rubies/10)*10);
  }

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
  // Pixel illustrations share the same undercroft. Draw once per tab change.
  function ydMintArt() {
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
    haze(90,64,78,'#ff9a4f3d');
    {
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
    }
    pile(32,85,2);pile(41,88,1);pile(135,85,3);pile(144,87,1);
    for(const x of [0,180]){
      const grad=g.createLinearGradient(x,0,x===0?30:150,0);
      grad.addColorStop(0,'#080910fa');grad.addColorStop(1,'#08091000');
      rect(x===0?0:150,0,30,96,grad);
    }
    return canvas;
  }
  // Painted at native pixel scale once, when a catalogue tab opens. Art is
  // decorative. The accessible names, price and tier number are in the DOM.
  function ydVaultPicture(id) {
    const offer=['handful','purse','chest','strongbox','reliquary','hoard','no_ads'].includes(id);
    const canvas=el('canvas',offer?'vault-casket':'vault-token');
    canvas.width=offer?96:48;canvas.height=offer?104:48;
    canvas.setAttribute('aria-hidden','true');
    const g=canvas.getContext('2d');
    const ink='#0b0a15',gold=['#452333','#824829','#bf8040','#e4b56d','#fff3bd'],
      steel=['#161224','#302f48','#535a74','#9caac2','#e1e9e9'],
      cloth=['#290e22','#5c1a2e','#91313c','#c75447','#ffa673'],
      ice=['#111d36','#203c5a','#33728b','#6cc1c6','#bdf9eb'],
      leather=['#2a141e','#4c2423','#7c3b29','#a8643d','#cb9055'];
    const r=(x,y,w,h,k)=>{g.fillStyle=k;g.fillRect(x,y,w,h)};
    const dot=(x,y,k)=>r(x,y,1,1,k);
    // Flat-colour facets, including mirrored sides, with hard stepped edges.
    function shape(k,...a) {
      let lo=a[1],hi=lo;
      for(let i=3;i<a.length;i+=2){lo=Math.min(lo,a[i]);hi=Math.max(hi,a[i])}
      for(let y=lo;y<hi;y++){
        const xs=[];
        for(let i=0,j=a.length-2;i<a.length;j=i,i+=2){
          const y0=a[i+1],y1=a[j+1];
          if((y0<=y)===(y1<=y))continue;
          xs.push(Math.round(a[i]+(a[j]-a[i])*(y-y0)/(y1-y0)));
        }
        xs.sort((x,z)=>x-z);
        for(let i=0;i<xs.length-1;i+=2)r(xs[i],y,xs[i+1]-xs[i],1,k);
      }
    }
    function both(draw,cx=24){
      for(const mirror of [false,true]){
        g.save();
        if(mirror){g.translate(2*cx,0);g.scale(-1,1)}
        draw(mirror);g.restore();
      }
    }
    function gem(x,y,w,h,p){
      shape(p[0],x,y-h-1,x+w+1,y,x,y+h+1,x-w-1,y);
      shape(p[1],x,y-h,x+w,y,x,y+h,x-w,y);
      shape(p[3],x,y-h,x,y+h,x-w,y);
      shape(p[2],x,y-h,x+w,y,x,y);
      shape(p[4],x,y-h,x,y,x-w,y);
      r(x-1,y-1,2,2,p[4]);
    }
    function bar(x,y,w,h,p=gold){
      r(x-1,y-1,w+2,h+2,ink);r(x,y,w,h,p[1]);r(x,y,w-1,h-1,p[2]);
      r(x,y,w-1,1,p[3]);r(x+1,y,Math.ceil(w/3),1,p[4]);r(x,y+1,1,h-2,p[3]);
    }
    function haze(x,y,rad,rgba) {
      const grad=g.createRadialGradient(x,y,0,x,y,rad);
      grad.addColorStop(0,rgba);grad.addColorStop(1,'#130d1e00');
      r(x-rad,y-rad,2*rad,2*rad,grad);
    }
    function star(x,y,s){
      r(x-s,y,s*2+1,1,'#ffdea7');r(x,y-s-1,1,s*2+3,'#fff5cd');
      r(x-1,y-1,3,3,'#fffce7ad');
    }
    function wings(x,y){
      both(m=>{
        for(let j=0;j<3;j++){
          const a=x+j*2,b=y+j*5;
          shape(ink,a-2,b-2,24,b+4,24,b+11,a,b+4);
          shape(gold[m?1:2],a,b,24,b+5,24,b+9,a,b+4);
          shape(gold[m?3:4],a,b,24,b+5,a,b+2);
        }
      });
    }
    function banner(standard) {
      const p=standard?ice:cloth;
      if(standard){
        bar(22,4,4,39);gem(24,5,3,4,gold);
        both(m=>{bar(6,10,4,26);gem(8,38,2,4,steel)});
      }
      for(let x=10;x<38;x++){
        const edge=Math.abs(x-23.5),d=standard?Math.round(edge*.63):Math.floor(edge*.45);
        const h=32-d;
        const shade=[12,13,16,24,29,30,31,34].includes(x)?1:x<18?3:2;
        r(x,10,1,h,edge>12?gold[2]:p[shade]);
        r(x,8+h,1,2,gold[3]);r(x,5+h,1,1,gold[1]);
      }
      bar(5,7,38,3);bar(3,5,4,7);bar(41,5,4,7);
      both(m=>{bar(12,6,3,7);bar(19,6,2,5)});
      if(standard)gem(24,23,7,9,gold);else wings(12,17);
      gem(24,23,4,6,p);
    }
    function ruby(x,y,k=1) {
      g.save();g.translate(x,y);g.scale(k,k);
      shape('#290e20',-10,0,-6,-6,6,-6,10,0,0,10);
      shape('#a91d40',-9,0,-5,-5,5,-5,9,0,0,9);
      shape('#fa5a63',-9,0,-5,-5,5,-5,2,0);
      shape('#ffb38f',-9,0,-5,-5,-2,-5,-5,0);
      shape('#b52b4e',-5,0,-2,-5,2,0);
      shape('#ec3457',-4,0,3,0,0,9);
      shape('#631532',3,0,9,0,0,9);
      shape('#ff8b79',-4,0,-1,0,0,9);
      r(-6,-3,3,1,'#fff7dd');r(-5,-4,1,3,'#fff7dd');r(4,-2,2,1,'#ff947b');
      g.restore();
    }
    if(offer){
      shape(ink,6,87,33,79,82,80,92,87,54,94,20,91);
      if(id==='no_ads'){
        // A brass mute seal on a parchment decree.
        shape(leather[0],14,25,83,25,76,45,82,77,16,77,20,61);
        for(let x=18;x<78;x++){
          const h=46-(x*17%3);
          r(x,27,1,h,x<23?gold[2]:x>65?'#a87247':x<48?'#e4be84':'#c9995d');
          r(x,28,1,3,'#7d4729');r(x,32,1,3,'#87512b44');
          if(x%7===1)r(x,31,1,40,'#76401c33');
        }
        bar(13,19,70,9,leather);bar(14,72,68,8,leather);
        for(const y of [16,69])both(()=>{bar(11,y,6,15);bar(19,y+1,3,13)},48);
        r(29,40,37,2,'#9b6036');r(31,44,33,1,'#9b6036');
        r(26,62,41,2,'#9b6036');r(31,67,34,1,'#9b6036');
        shape(ink,48,24,69,32,68,57,62,70,48,82,34,70,28,57,27,32);
        shape(gold[3],48,27,66,34,65,56,60,68,48,79,36,68,31,56,30,34);
        shape(ice[1],48,30,63,36,62,55,58,66,48,75,38,66,34,55,33,36);
        shape(ice[2],48,31,48,74,38,65,35,55,34,36);
        shape(steel[4],42,39,57,50,42,61);
        shape(ink,29,70,64,32,69,37,34,75);
        shape(cloth[3],30,70,64,33,67,36,34,74);
        shape(cloth[4],30,70,64,33,65,34,31,71);
        star(65,35,3);star(28,26,2);
      }else if(id==='handful'){
        // A shallow brass dish with the first few stones.
        shape(ink,12,66,24,60,72,60,84,66,74,82,60,88,36,88,22,82);
        shape(gold[1],15,67,26,62,70,62,81,67,71,80,58,85,38,85,25,80);
        shape(gold[2],15,67,26,62,70,62,81,67,70,72,26,72);
        shape(leather[0],22,67,30,64,66,64,74,67,66,70,30,70);
        for(let i=0;i<7;i++)r(28+i*6,75+(i%2),3,2,gold[4]);
        ruby(36,57,1.25);ruby(58,58,1.25);ruby(47,45,1.35);ruby(29,65);ruby(66,65);
        ruby(19,86);star(44,34,4);star(68,50,2);
      }else if(id==='strongbox'){
        // Steel bands, a round lock and stones past the brim.
        bar(12,26,72,26,steel);bar(17,30,62,20,cloth);r(20,34,56,14,cloth[0]);
        for(const x of [15,45,75])bar(x,22,6,30,gold);
        for(let i=0;i<20;i++)ruby(18+(i*23)%61,38+(i*61)%14);
        ruby(48,28,1.3);ruby(32,33,1.1);ruby(65,33,1.1);
        bar(9,52,78,34,steel);
        for(let j=0;j<4;j++)r(11,57+j*7,74,1,steel[0]);
        bar(7,51,82,5);bar(7,80,82,6);
        for(const x of [12,29,62,79]){bar(x,50,6,37);for(const y of [55,66,78])dot(x+2,y,ink)}
        gem(48,67,14,16,gold);gem(48,67,10,12,ink);star(48,67,5);
        ruby(9,89);ruby(26,90);ruby(70,89);ruby(87,87);star(40,20,3);star(74,28,2);
      }else if(id==='hoard'){
        // A whole slope of stones with a crown on top.
        shape(ink,2,92,14,66,30,46,48,34,66,46,82,66,94,92);
        shape(cloth[0],5,91,16,68,32,48,48,37,64,48,80,68,91,91);
        for(let j=0;j<7;j++)for(let i=0;i<=j+1;i++)ruby(48+(i-(j+1)/2)*13+(j%2)*2,43+j*8,j<2?1.05:1.15);
        both(m=>{bar(7,70,8,20,gold);bar(4,67,14,5,gold);gem(11,62,5,7,gold)},48);
        shape(ink,24,32,20,8,33,17,48,2,63,17,76,8,72,32);
        shape(gold[2],27,30,23,13,34,21,48,7,62,21,73,13,69,30);
        shape(gold[4],27,30,23,13,34,21,48,7,48,14,35,25,31,30);
        bar(25,28,46,7,gold);ruby(48,31);gem(33,31,3,3,ice);gem(63,31,3,3,ice);
        gem(48,14,4,6,cloth);star(48,3,3);star(16,52,3);star(82,55,3);star(30,40,2);
      }else if(id==='purse'){
        shape(ink,29,28,67,28,61,44,81,65,76,83,54,90,25,86,16,78,15,62,32,43);
        shape(leather[1],31,29,66,28,58,44,79,65,74,81,55,88,26,84,18,76,17,63,35,43);
        shape(leather[2],19,64,34,45,56,45,64,60,62,76,48,84,26,81,18,76);
        shape(leather[3],20,62,34,46,40,46,30,68,39,81,24,79,20,74);
        shape(leather[1],35,43,43,44,37,70);shape(leather[0],51,44,64,51,70,72,64,62);
        shape(leather[3],30,29,43,28,48,45,36,41);
        for(let i=0;i<13;i++)r(28+i*3,33+(i%3),2,8,[leather[1],leather[3],leather[2]][i%3]);
        ruby(42,27);ruby(56,30);ruby(34,34);ruby(47,34);
        shape(leather[2],29,35,43,38,67,35,59,44,36,44);
        bar(31,41,34,4);bar(39,44,6,5);bar(47,44,6,5);
        for(let j=0;j<16;j++){r(40-(j>>1),49+j,2,1,gold[3]);r(49+(j>>2),49+j,2,1,gold[2])}
        gem(45,64,10,12,gold);ruby(45,63);
        ruby(21,83);ruby(62,85);ruby(75,78);star(38,23,3);
      }else if(id==='chest'){
        bar(18,30,60,28,leather);bar(21,24,54,9,leather);bar(27,21,42,7,leather);
        bar(23,31,50,21,cloth);r(26,35,44,14,cloth[0]);
        for(const x of [18,70])bar(x,27,7,29);
        bar(15,51,66,32,leather);
        for(let j=0;j<4;j++)r(17,58+j*6,62,1,leather[0]);
        for(let i=0;i<13;i++)ruby(23+(i*19)%53,40+(i*67)%14);
        ruby(47,37);ruby(31,47);ruby(55,45);
        bar(13,52,70,5);bar(13,76,70,5);
        for(const x of [16,27,63,74]){bar(x,50,5,34);for(const y of [53,62,72,79])dot(x+2,y,ink)}
        gem(48,65,12,14,gold);ruby(48,64);
        ruby(28,81);ruby(16,87);ruby(69,84);star(43,33,3);star(72,40,2);
      }else{
        // A crowned reliquary, flanked by horns and loose ruby shards.
        both(m=>{
          bar(13,28,9,45,steel);bar(11,31,13,5);bar(10,61,15,10);
          gem(17,25,6,8,gold);gem(17,25,3,5,cloth);
          shape(ink,2,28,15,51,36,57,34,74,11,63,5,48);
          shape(gold[2],4,33,15,53,36,58,33,71,12,61,6,48);
          shape(gold[4],4,33,15,53,36,58,12,56);
        },48);
        bar(14,68,68,10,steel);bar(9,77,78,7);bar(23,62,50,9);
        for(let i=0;i<18;i++)ruby(18+(i*37)%65,55+(i*71)%13);
        gem(48,38,24,28,gold);gem(48,38,22,26,cloth);ruby(48,35,2);
        for(const x of [18,33,48,63,78]){gem(x,73,6,9,gold);gem(x,73,4,6,cloth)}
        for(const x of [14,26,37,56,71,85])ruby(x,81+x%8);
        star(38,26,4);star(74,49,2);star(21,67,2);
      }
      for(let i=0;i<13;i++)dot(3+(i*47)%87,11+(i*13)%70,i%2?gold[2]:gold[4]);
      return canvas;
    }
    const dark=steel[0];
    if(id==='seal'){
      both(m=>{
        shape(ink,14,21,24,25,18,45,13,39,5,40);
        shape(cloth[m?1:2],15,23,23,25,17,42,14,37,8,38);
        shape(gold[2],13,31,21,34,20,36,12,33);
      });
      for(const [w,p] of [[17,ink],[15,cloth[3]],[13,cloth[1]],[11,cloth[2]]]){
        shape(p,24,19-w,24+w,11,24+w,27,24,19+w,24-w,27,24-w,11);
      }
      gem(24,18,7,10,gold);gem(24,18,4,6,cloth);
    }else if(id==='crest'){
      both(m=>{
        shape(ink,24,3,44,9,41,28,34,39,24,46);
        shape(gold[m?2:4],24,5,42,10,39,28,33,37,24,44);
        shape(ice[m?1:2],24,8,39,12,36,27,31,35,24,40);
        for(let i=0;i<4;i++)r(32+i,14,1,7+i,gold[1]);
      });
      wings(9,12);gem(24,24,7,11,gold);gem(24,22,4,6,ice);
    }else if(id==='torch'){
      haze(24,19,21,'#61dbfd9c');
      shape(ice[1],11,23,12,8,17,15,20,4,28,2,27,11,36,6,35,16,39,13,35,25,24,31);
      shape(ice[3],15,19,19,21,23,8,28,18,33,11,32,23,24,28,17,24);
      shape('#e7fffc',20,23,24,15,26,22,30,18,28,25,23,29);
      bar(21,29,6,14,leather);bar(16,28,16,4);bar(11,24,26,4);
      for(let y=33;y<=39;y+=3)bar(21,y,6,2,gold);
      gem(24,28,3,5,ice);star(12,5,1);
    }else if(id==='frame'){
      for(const x of [9,35])bar(x,6,4,36,steel);
      for(const y of [6,38])bar(10,y,28,4,steel);
      r(14,11,20,26,'#1b2435');r(15,12,18,24,'#0c1524');
      both(m=>{
        for(const y of [9,39])gem(10,y,6,6,gold);
        gem(11,24,4,8,ice);bar(17,7,4,2);bar(17,39,4,2);
      });
      gem(24,7,6,5,gold);gem(24,7,3,4,ice);star(30,18,2);
    }else if(id==='standard'||id==='banner')banner(id==='standard');
    else if(id==='medal'){
      both(m=>{
        shape(ink,5,4,21,3,28,18,20,28);
        shape(ice[m?1:2],8,5,20,5,26,21,20,25);
        shape(gold[3],10,5,13,5,24,24,22,25);
      });
      for(const [w,p] of [[17,ink],[16,gold[2]],[14,gold[4]],[12,gold[1]],[10,ice[1]]]){
        shape(p,24,28-w,24+w,24,24+w-4,38,24,28+w,28-w,38,24-w,24);
      }
      gem(24,28,7,10,gold);gem(24,27,4,5,ice);star(13,20,2);
    }else if(id==='armour'){
      both(m=>{
        shape(ink,24,10,13,6,5,23,12,27,14,40,24,44);
        shape(steel[m?1:2],24,14,15,10,9,21,15,25,16,38,24,41);
        for(let j=0;j<3;j++){
          const y=18+j*6;
          shape(gold[m?1:3],12+j,y,24,y+4,24,y+7,13+j,y+3);
          shape(steel[m?2:3],14+j,y+3,24,y+7,24,y+9,15+j,y+5);
        }
        shape(ink,2,25,3,11,12,3,18,11,17,20);
        shape(gold[2],4,22,5,12,12,5,16,12,15,18);
        shape(steel[m?1:3],5,19,6,13,12,8,16,14);
        gem(10,16,3,5,cloth);
      });
      gem(24,20,5,8,gold);gem(24,20,3,5,cloth);
    }else if(id==='trap'){
      shape(ink,2,30,22,21,46,29,45,39,27,45,3,38);
      shape(gold[2],4,30,23,23,44,30,44,37,27,43,4,36);
      shape(steel[1],4,30,23,22,44,30,27,37);
      for(const [x,y,h] of [[16,27,21],[32,27,22],[9,31,17],[38,31,15],[24,34,30]]){
        shape(ink,x-6,y,x,y-h,x+6,y,x,y+3);
        shape(steel[3],x-4,y,x,y-h+3,x+4,y,x,y+1);
        shape(cloth[2],x,y,x,y-h+5,x+4,y);
        r(x-1,y-h+10,1,5,steel[4]);gem(x,y,3,3,cloth);
      }
      gem(26,39,4,4,gold);
    }else if(id==='room'){
      shape(ink,3,13,24,3,45,13,45,35,24,46,3,35);
      shape(steel[1],4,14,24,5,44,14,44,34,24,44,4,34);
      shape(steel[2],24,6,43,15,43,33,24,24);
      for(let i=0;i<5;i++){
        const d=4*i;
        shape(steel[3],5,14+d,24,5+d,24,6+d,5,15+d);
        shape(steel[1],24,5+d,43,14+d,43,15+d,24,6+d);
      }
      for(const x of [3,22,41])bar(x,x===22?6:14,4,19);
      shape(steel[2],4,34,24,24,44,34,24,44);
      shape(cloth[2],11,34,24,27,37,34,24,41);gem(24,34,7,4,gold);
      for(const x of [13,35]){r(x-2,15,4,9,ink);haze(x,19,11,'#ff9344cc');gem(x,18,2,4,gold)}
    }else if(id==='monster'){
      // An imp in a tiny judge's wig.
      both(m=>{
        shape(ink,2,8,15,13,24,12,24,44,9,37,8,23);
        shape(cloth[m?1:2],4,11,20,18,24,16,24,41,11,35,10,23);
        shape(cloth[3],5,13,13,19,12,23);
        for(let j=0;j<4;j++)bar(9-j%2,11+j*5,7,5,steel);
        shape(ink,14,21,23,24,21,30,16,28);
        r(17,24,4,3,gold[4]);r(20,25,1,2,ink);
        shape(steel[4],15,35,18,38,17,31);
      });
      for(let j=0;j<6;j++)bar(9+j*5,10-Math.round(Math.sin(j*.63)*4),6,9,steel);
      r(18,34,12,2,ink);gem(24,14,4,5,gold);
    }else if(id==='overlord'){
      both(m=>{
        shape(ink,24,9,11,12,2,4,3,22,9,31,5,40,24,45);
        shape(cloth[m?1:2],24,24,10,31,6,38,24,43);
        shape(steel[m?1:2],24,12,12,14,13,28,24,39);
        shape(gold[m?1:3],3,6,12,16,20,20,23,29,8,23);
        shape(gold[m?3:4],3,6,8,18,20,20,10,15);
        shape(ink,12,22,24,26,24,36,16,30);
        shape(cloth[4],14,24,22,27,21,29,17,27);
        shape(gold[3],9,34,18,35,24,41,23,43,14,38);
        shape(gold[2],14,6,23,17,23,25,17,18);
      });
      gem(24,13,6,12,gold);gem(24,14,4,7,cloth);bar(23,24,2,11);
      star(35,17,2);
    }
    return canvas;
  }

  // Paint the background across the whole button, keeping the foreground
  // inside the empty grid cell. The cell follows the labels when rotating.
  function ydVaultOffer(tile,id,label,price) {
    const item=ydVaultPicture(id),cool=id==='no_ads';
    const stage=el('i','vault-stage'),canvas=el('canvas','vault-casket');
    stage.setAttribute('aria-hidden','true');
    canvas.setAttribute('aria-hidden','true');
    tile.append(canvas,stage,label,price);
    function paint(){
      if(!tile.isConnected){resize?.disconnect();return}
      const cell=stage.getBoundingClientRect(),box=tile.getBoundingClientRect();
      if(cell.width<1||cell.height<1)return;
      const scale=Math.max(.2,Math.min(cell.width/98,cell.height/100));
      const w=canvas.width=Math.round(tile.clientWidth/scale);
      const h=canvas.height=Math.round(tile.clientHeight/scale);
      const x=Math.round((cell.x-box.x-1+cell.width/2)/scale);
      const y=Math.round((cell.y-box.y-1+cell.height/2)/scale);
      const left=x-48,top=y-52,ground=top+80;
      const g=canvas.getContext('2d');
      const r=(a,b,c,d,color)=>{g.fillStyle=color;g.fillRect(a,b,c,d)};
      const tint=cool?'#b3d5eb':'#ffce87';
      const wall=cool?['#1c2938','#212e3f','#1a2636']:['#301923','#38202a','#2c1923'];
      r(0,0,w,h,cool?'#131a27':'#21121d');
      for(let j=0;j*10<ground;j++)for(let i=0;i*22<w+22;i++){
        const a=i*22-11*(j%2),b=j*10;
        r(a,b,21,9,wall[(i+j*2)%3]);
        r(a,b,20,1,tint+'10');
      }
      // The arch and its two columns adapt to the width of the display bay.
      const side=x<w*.4;
      const peak=Math.max(3,Math.round(top*.4));
      const span=side?Math.max(33,Math.round((cell.width/2-8)/scale)-4):Math.min(x-5,w-x-5);
      const spring=peak+Math.min(31,Math.round(span*.48));
      for(const dir of [-1,1]){
        const post=x+dir*span;
        r(post-3,spring,7,ground-spring,'#100e19');
        r(post-2,spring,5,ground-spring,tint+'29');
        r(post-dir*2,spring,1,ground-spring,tint+'33');
        for(let b=spring+9;b<ground-6;b+=18)r(post-3,b,7,1,'#130e1d');
        for(const b of [spring,ground-6]){
          r(post-4,b,9,6,'#160f19');r(post-4,b,9,1,tint+'8c');r(post-3,b+1,7,3,tint+'38');
        }
        for(let i=0;i<=span;i++){
          const a=x+dir*i,b=peak+Math.round((spring-peak)*(i/span)**1.55);
          r(a,b,1,5,'#100b16');r(a,b,1,2,tint+'66');r(a,b+2,1,1,tint+'24');
          if(i%11===5)r(a,b+2,1,1,tint);
        }
      }
      r(x-1,peak-2,3,7,'#ad7543');r(x-2,peak,5,3,tint);r(x,peak-1,1,5,'#fffce1');
      r(0,ground,w,h-ground,'#15121d');
      r(0,ground,w,1,tint+'52');r(0,ground+1,w,1,'#090915');
      for(let i=0;i<w*.57;i++){
        const a=Math.floor((i*.618034%1)*w),b=ground+2+(i*13+i*i)%23;
        r(a,b,3+i%6,1,tint+(i%5?'13':'26'));
      }
      const glow=g.createRadialGradient(x,y,0,x,y,69);
      glow.addColorStop(0,cool?'#6ac5f970':'#fa385374');glow.addColorStop(1,'#25132100');
      r(0,0,w,h,glow);
      const shade=g.createLinearGradient(x,y,side?Math.min(w,x*2.7):x,side?y:h);
      shade.addColorStop(0,'#090a1200');shade.addColorStop(.8,'#0c0b15a8');shade.addColorStop(1,'#090a12ba');
      r(0,0,w,h,shade);
      g.drawImage(item,left,top);
    }
    // The whole catalogue is mounted synchronously. Paint before the first
    // frame, then keep the same composition as the viewport changes.
    const resize=typeof ResizeObserver==='function'?new ResizeObserver(paint):null;
    queueMicrotask(()=>{
      if(!tile.isConnected)return;
      paint();
      resize?.observe(stage);resize?.observe(tile);
    });
  }

  function ydVaultCatalogue(main,shop,money) {
    const intro=el('div','vault-heading');
    const heading=el('h3','',shop?L('Sklep z rubinami','Ruby shop'):L('Przepustka sezonowa','Season pass'));
    const info=el('div','vault-kicker',shop?L('Podgląd','Preview'):L('Podgląd · 4 tygodnie','Preview · 4 weeks'));
    intro.append(heading,info);
    main.replaceChildren(intro);
    if(shop){
      const offers=el('div','vault-offers');
      const labels=L(['Garść','Sakwa','Kufer','Skrzynia','Relikwiarz','Skarbiec'],['Handful','Pouch','Chest','Strongbox','Reliquary','Treasury']);
      for(const pack of ydSeasonPlan.packs){
        const id=['handful','purse','chest','strongbox','reliquary','hoard'][pack.size];
        const tile=el('button','vault-pack');
        tile.type='button';tile.disabled=true;
        ydVaultOffer(tile,id,el('span','',labels[pack.size]),money(String(pack.rubies),true));
        const price=ydPlannedPrice(pack.sku,pack.cents),cost=el('span','vault-cost',price);
        if(pack.bonus)cost.append(el('em','','+'+pack.bonus+'%'));
        tile.append(cost);
        tile.setAttribute('aria-label',labels[pack.size]+' · '+pack.rubies+L(' rubinów',' rubies')+' · '+price+
          (pack.bonus?L(' · o '+pack.bonus+'% korzystniej',' · '+pack.bonus+'% better value'):'')+L(' · Zablokowane',' · Locked'));
        offers.append(tile);
      }
      const mute=el('button','vault-pack');
      mute.type='button';mute.id='vault-no-ads';mute.disabled=true;
      const title=L('Bez reklam','Ad removal');
      const desc=el('span','',title);
      desc.append(el('small','',L('Na stałe','Permanent')));
      const quiet=ydPlannedPrice('no_ads',ydSeasonPlan.noAdsCents);
      ydVaultOffer(mute,'no_ads',desc,el('span','vault-cost',quiet));
      mute.setAttribute('aria-label',L('Wyłączenie reklam na stałe','Permanent ad removal')+
        ' · '+quiet+L(' · Zablokowane',' · Locked'));
      offers.append(mute);
      main.append(offers,el('div','vault-note',L(
        'Zakupy są wyłączone, ceny mogą się zmienić. Nic tu nie jest losowe. Rubiny zdobędziesz też za darmo w zleceniach.',
        'Purchases are disabled and prices may change. Nothing here is random. You also earn free rubies from contracts.')));
      return;
    }
    const slots={
      seal:L('Pieczęć','Seal'),banner:L('Proporzec','Pennant'),
      crest:L('Herb','Crest'),armour:L('Zbroja bohatera','Hero armour'),
      torch:L('Pochodnia','Torch'),trap:L('Skórka pułapki','Trap skin'),
      frame:L('Ramka','Frame'),monster:L('Skórka potwora','Monster skin'),
      standard:L('Sztandar','Standard'),room:L('Wystrój sali','Hall decor'),
      medal:L('Odznaka','Badge'),overlord:L('Strój Złodupca','Overlord outfit')
    };
    const grid=el('div','vault-tiers'),rail=el('div','vault-rail'),rewards=el('div','vault-rewards');
    const free=L('Bezpłatnie','Free'),plus='Premium',level=L('Poziom','Tier');
    const xp=t=>t.xp+L(' PD',' XP');
    rail.append(el('strong','',free),el('small','',level),el('strong','',plus));
    grid.append(rail);
    rewards.setAttribute('role','status');
    function preview(tier){
      for(const [i,button] of tierButtons.entries())button.setAttribute('aria-pressed',String(i===tier.level-1));
      rewards.replaceChildren(el('strong','',slots[tier.free]),el('span','',level+' '+tier.level+' · '+xp(tier)),el('strong','',slots[tier.plus]));
    }
    function reward(slot,track){
      const art=el('span','vault-reward '+track);
      art.append(ydVaultPicture(slot),el('span','',slots[slot]));
      return art;
    }
    const tierButtons=ydSeasonPlan.tiers.map(tier=>{
      const b=ydButton(grid,'vault-tier-'+tier.level,'',()=>preview(tier),'vault-tier');
      const rank=el('span','vault-rank');rank.append(el('b','',tier.level));
      b.append(reward(tier.free,'free'),rank,reward(tier.plus,'plus'));
      b.setAttribute('aria-label',[level+' '+tier.level,xp(tier),free,slots[tier.free],plus,slots[tier.plus]].join(' · '));
      return b;
    });
    main.append(grid,rewards);
    preview(ydSeasonPlan.tiers[0]);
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
      wallet.replaceChildren(money(store.premium,true),money(store.coins));
      for(const [key,b] of Object.entries(buttons)){
        b.setAttribute('aria-pressed',String(key===page));b.disabled=busy;
      }
      pane.dataset.catalogue=page;
      const body=el('div','vault-copy'), status=el('div','vault-status');
      status.setAttribute('role','status');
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
      if(page==='exchange'){
        // Keep a single slot below the rate and amount for the balance,
        // confirmation or result. None of those messages moves the controls.
        const feedback=el('div','vault-feedback');
        const note=text=>feedback.append(el('div','vault-note',text));
        main.replaceChildren(ydMintArt(),body);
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
          after.append(el('span','',L('Po wymianie','After exchange')),money(store.premium-review.count,true),money(review.coins+review.reward));
          feedback.append(after);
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
            minus.disabled=count<=1;plus.disabled=all.disabled=count>=available;
            slider.value=count;
            slider.style.setProperty('--part',(available>1?(count-1)/(available-1)*100:0)+'%');
            slider.setAttribute('aria-valuetext',count+L(' rub. na ',' rubies for ')+count*YD_CROWNS_PER_RUBY+L(' kor.',' Crowns'));
            update();
          };
          const minus=ydButton(stepper,'vault-less','−',()=>set(count-1));
          stepper.append(amounts);
          const plus=ydButton(stepper,'vault-more','+',()=>set(count+1));
          minus.setAttribute('aria-label',L('O jeden rubin mniej','Remove one ruby'));
          plus.setAttribute('aria-label',L('Dodaj rubin','Add one ruby'));
          // The slider picks any amount at once, the buttons correct it by one.
          const pick=el('div','vault-pick'),slider=el('input','vault-slider');
          Object.assign(slider,{type:'range',id:'vault-count',min:1,max:Math.max(1,available),step:1});
          slider.setAttribute('aria-label',L('Liczba rubinów do wymiany','Rubies to exchange'));
          slider.addEventListener('input',()=>set(Number(slider.value)));
          pick.append(slider);
          const all=ydButton(pick,'vault-all',L('Wszystkie','All'),()=>set(available));
          set(count);
          const choice=available>1;
          if(choice)body.append(stepper);
          else body.append(amounts);
          if(choice&&store.persistent)feedback.append(pick);
          if(store.premium>available&&!(choice&&message))note(L('Rubiny ze zleceń do wymiany','Earned rubies available')+' · '+available);
          if(!store.persistent) {
            message=L('Do wymiany potrzebny jest działający zapis.','Saving must be available to exchange.');
            failure=true;
          }
          if(!message&&!choice)note(store.bonusClaimed?
            L('Tygodniowa premia odebrana. Kolejna w poniedziałek.','Weekly bonus collected. A new set arrives on Monday.'):
            L('Wykonaj trzy zlecenia tygodniowe i odbierz 1 rubin na tablicy.','Complete all three weekly contracts and claim 1 ruby on the board.'));
          if(available && store.persistent){
            ydButton(footer,'vault-review',L('Sprawdź wymianę','Review exchange'),()=>{
              review=ydReviewExchange(count);
              if(!review || review.rubies!==available || review.coins!==store.coins) {
                review=null;draw(L('Sprawdź aktualne saldo.','Check your latest balance.'),true);
              }else draw();
            },'yd-major');
          }else{
            ydButton(footer,'vault-jobs',L('Zlecenia tygodniowe','Weekly contracts'),()=>{
              ydContracts(card,'weekly');
            },'yd-minor');
          }
        }
        if(message) {
          status.classList.toggle('warn',failure);
          feedback.append(status);status.textContent=message;
        }
        body.append(feedback);
      }else{
        ydVaultCatalogue(main,page==='store',money);
        const lock=el('span','vault-locked',L('Zablokowane','Locked'));
        lock.prepend(glyph('lock'));footer.append(lock);
      }
    }
    draw();
  }
