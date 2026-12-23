  // Bindings and workshop purchases are permanent. Their effects are frozen at run creation.
  const ydWorkshopPrices = {forge:[50,95,150],polish:[40,80,130]};
  const ydAlbumPrices={deck:[60,100,160],runes:[30,50,80],gifts:[40,65,95],instant:[15,25,40]};
  const ydFramePrice=20;
  // Every office room can be improved three times, like an album. The bonus
  // is small on purpose: rate per level, by the kind of the room.
  const ydRoomRates={gallery:.003,den:.002,vault:.005,archive:.003,club:.004};
  const ydRoomPrices={gallery:[30,55,90],den:[30,55,90],vault:[30,55,90],archive:[30,55,90],club:[40,70,110]};
  const ydRoomWing=theme=>ydHallPlans.find(h=>h.theme===theme&&h.theme!=='album')?.wing||'';
  function ydRoomLevels(raw){
    const out={};
    if(raw&&typeof raw==='object')for(const {theme} of ydHallPlans){
      const level=Math.min(3,ydNat(raw[theme]));
      if(level&&ydRoomWing(theme))out[theme]=level;
    }
    return out;
  }
  function ydRoomBonus(rooms,wing){
    return Object.entries(rooms||{}).reduce((n,[theme,level])=>n+(ydRoomWing(theme)===wing?level:0),0)*ydRoomRates[wing];
  }
  // What the room gives, as shown on its card.
  function ydRoomEffect(wing){
    return wing==='gallery'?L('Moc pułapek','Trap power'):wing==='vault'?L('Chciwość z łupów','Loot Greed'):
      wing==='archive'?L('Groza bohaterów','Heroes’ Dread'):L('Moc potworów','Monster power');
  }
  function ydBuyRoom(theme,expected){
    const fail=(pl,en)=>({ok:false,reason:L(pl,en)});
    if(ydInExpedition())return fail('Kupuj między wyprawami.','Buy between runs.');
    const demo=!!window.YD.demo,p=ydAlbumOwner(demo),wing=ydRoomWing(theme),old=p.workshop;
    const level=old.rooms?.[theme]||0,cost=ydRoomPrices[wing]?.[level];
    if(theme==='chronicle'||!cost||level!==expected||!p.halls.includes(theme))return fail('Zakup niedostępny.','Purchase unavailable.');
    if(p.coins<cost)return fail('Za mało koron.','Not enough Crowns.');
    p.workshop={...old,rooms:{...old.rooms,[theme]:level+1}};
    p.coins-=cost;
    ydSaveProfile(p,demo);
    if(!p.persistent){
      p.workshop=old;p.coins+=cost;
      return fail('Nie udało się zapisać. Korony zostały w skarbcu.','Could not save. No Crowns spent.');
    }
    sfx('improve');sfx('unlock');
    ydObserve('workshop',{action:'room',price:cost,balance:p.coins,level:level+1});
    return {ok:true,reason:'',level:level+1};
  }
  // 1.34.0 used a single numeric level. A saved expedition may still contain
  // that number even after the office profile has acquired four volumes.
  function ydAlbumLevel(value,category){
    if(!Object.hasOwn(ydAlbumPrices,category))return 0;
    const level=typeof value==='number'?value:value?.[category];
    return Math.min(ydAlbumPrices[category].length,ydNat(level));
  }
  function ydAlbumLevels(value){
    return Object.fromEntries(Object.keys(ydAlbumPrices).map(key=>[key,ydAlbumLevel(value,key)]));
  }
  function ydBindingCategory(id){
    if(typeof id!=='string')return null;
    if(id.startsWith('rune:'))return Object.hasOwn(FAMILIES,id.slice(5))?'runes':null;
    if(!YD_COLLECTIBLE.has(id))return null;
    const u=UPG[id];
    return u.group==='heart'?'gifts':u.kind==='instant'?'instant':'deck';
  }
  const ydSocialRooms=['kitchen','games','sports','tavern','lounge'];
  function ydDiscovered(c,id){
    if(typeof id!=='string')return false;
    if(id.startsWith('rune:')){
      const f=id.slice(5);
      return Object.hasOwn(FAMILIES,f)&&c.runes[f]>0;
    }
    return YD_COLLECTIBLE.has(id)&&c.cards.includes(id);
  }
  function ydReadBenefits(data,c){
    const w={frames:[...new Set(Array.isArray(data?.frames)?data.frames:[])].filter(id=>ydDiscovered(c,id))};
    w.albums=ydAlbumLevels(data?.albums);
    w.rooms=ydRoomLevels(data?.rooms);
    w.levels=ydReadRanks(data?.levels);
    for(const k of Object.keys(ydWorkshopPrices))w[k]=Math.min(ydWorkshopPrices[k].length,ydNat(data?.[k]));
    return w;
  }
  function ydBonusOf(w,id,previewFrame=false){
    const category=ydBindingCategory(id);
    return w&&category?ydAlbumLevel(w.albums,category)*.005+(previewFrame||w.frames?.includes(id) ? .02 : 0):0;
  }
  function ydStartBenefits(p){
    const w=ydReadBenefits(p.workshop,p.collection);
    w.social=ydSocialRooms.filter(id=>p.halls.includes(id)).length;
    w.runes=Object.fromEntries(Object.keys(FAMILIES).map(f=>[f,ydBonusOf(w,'rune:'+f)]));
    return w;
  }
  const ydInExpedition=()=>!!(userStarted&&run&&!run.over);
  function ydCurrentBenefits(){return ydInExpedition()?run.benefits:ydReadProfile().workshop;}
  function ydBindery(category='deck'){
    const p=ydAlbumOwner(!!window.YD.demo),w=p.workshop;
    const albums=ydAlbumLevels(w.albums),level=ydAlbumLevel(albums,category);
    const albumPrice=Object.hasOwn(ydAlbumPrices,category)?ydAlbumPrices[category][level]||0:0;
    return {coins:p.coins,frames:w.frames.slice(),category,albums,level,framePrice:ydFramePrice,
      albumPrice,canBuy:!ydInExpedition()};
  }
  function ydBuyBinding(id,category,expected){
    return id===null?ydCraft('albums',null,expected,category):ydCraft('frames',id);
  }
  function ydBuyWorkshop(k,expected){
    return ydCraft(k==='forge'||k==='polish'?k:'',null,expected);
  }
  function ydCraft(k,id,expected,category){
    const fail=(pl,en)=>({ok:false,reason:L(pl,en)});
    if(ydInExpedition())return fail('Kupuj między wyprawami.','Buy between runs.');
    const demo=!!window.YD.demo,p=ydAlbumOwner(demo),old=p.workshop,frame=k==='frames';
    const album=k==='albums';
    if(album&&(typeof category!=='string'||!Object.hasOwn(ydAlbumPrices,category)))
      return fail('Wybierz album.','Choose an album.');
    const level=album?ydAlbumLevel(old.albums,category):old[k];
    const cost=frame?ydFramePrice:album?ydAlbumPrices[category][level]:ydWorkshopPrices[k]?.[level];
    if(!cost || (expected!=null && expected!==level) || (frame&&(!ydDiscovered(p.collection,id)||old.frames.includes(id))))
      return fail('Zakup niedostępny.','Purchase unavailable.');
    if(p.coins<cost)return fail('Za mało koron.','Not enough Crowns.');
    p.workshop={...old};
    if(frame)p.workshop.frames=[...old.frames,id];
    else if(album)p.workshop.albums={...ydAlbumLevels(old.albums),[category]:level+1};
    else p.workshop[k]++;
    p.coins-=cost;
    ydSaveProfile(p,demo);
    if(!p.persistent){
      p.workshop=old;p.coins+=cost;
      return fail('Nie udało się zapisać. Korony zostały w skarbcu.','Could not save. No Crowns spent.');
    }
    sfx(frame||k==='albums'?'card':'improve');
    sfx('unlock');
    ydObserve(frame||k==='albums'?'binding':'workshop',{action:k,price:cost,balance:p.coins,
      level:frame?1:level+1,...(album?{album:category}:{}),...(frame?(id.startsWith('rune:')?{family:id.slice(5)}:{card:id}):{})});
    return {ok:true,reason:''};
  }
  function ydFramed(id){return !!ydCurrentBenefits()?.frames?.includes(id);}
  function ydBindingBonus(id){return ydBonusOf(ydCurrentBenefits(),id);}
  function ydOfficePower(t){
    const b=run?.benefits;
    if(!b)return 1;
    return 1+(MONSTERS[t]?b.social*.006+ydRoomBonus(b.rooms,'club')+ydRoomBonus(b.rooms,'den'):
      LOOT_KIND[t]?b.polish*.01+ydRoomBonus(b.rooms,'vault'):TRAPS[t]?b.forge*.0075+ydRoomBonus(b.rooms,'gallery'):0);
  }
  function ydRunePower(t){
    const n=famLv(t);
    return n?n*(1+(run.benefits?.runes?.[FAMILY_OF[t]]||0))*ydDcRune(t,n):0;
  }
  // Only fractional benefits may scale. Do not amplify penalties, counts, flags or slot limits.
  const ydScales={
    ...ydCardScales,
    spikes:'spikeDmg',cooldown:'cooldown',walls:'wallCd',gate:'gateCrush',web:'webDur',fire:'fireDmg',
    mimic:'mimicDmg',trapdoor:'fallDmg',cage:'cageFear',portrait:'portraitFear',ghost:'ghostAura',
    monster:'monster',loottrap:'lootTrap',disarm:'disarm',suicide:'suicideMech',essence:'regen',income:'income',
    usurer:'usurer',harvest:'fearHarvest',soul:'soulMult',greed:'greedMult',fever:'greedStart',depth:'depthBonus',
    infamous:'crystalPts',collector:'collector',miser:'miser',lonely:'loneMult',maze:'lostMult',haunt:'fearMult',
    echo:'scareMult',panic:'panic',curse:'carrierSlow',deaf:'rumorKeep',cursed:'itemPower',
    nopick:'pickGreed',gambler:'critPw',bloodpact:'pactPower',overload:'cooldown',
    cageghost:'cageHaunt',monsterroar:'monsterFear',sharp:'pierce',heavy:'blunt',oil:'fire',venom:'poison',
    weakspot:'weakK',arsenal:'arsenal',nightmares:'phobiaK',scars:'traumaK',memories:'badMemories',
    survivors:'returnGreed',dread:'calmK',screams:'fleeShock',heavyair:'heavyAir',
    lastgasp:'lastGasp',hoard:'stashGreed',wager:'greedFlat',gluttony:'storeK',fasting:'hungerK',
    heartbeat:'heartbeat',gilded:'gilded',golddust:'goldDust',pack:'pack',heartcry:'heartCry',
    heavycrystal:'heavyCrystal',warden:'warden',tithe:'titheAdd',glutton:'satietyK',bloodflow:'bloodflow',
    kingsfeast:'feastK',lastbreath:'lastBreath',fearcrown:'fearCrown',lonewolf:'lonewolf',palette:'palette',
    minimalist:'minimalist',cursedcrown:'cursedCrown',doubleedge:'doubleEdge',tarsulfur:'tarSulfur',
    toxicfume:'toxicDet',heartguide:'pactPower',heartdread:'fearMult',heartgreed:'greedStart',
    heartpatience:'patience',heartcore:'heartCore',heartpulse:'heartPulse'
  };
  function ydApplyBound(u,m,fused){
    const k=ydScales[u.id],b=k?ydBonusOf(run.benefits,u.id):0;
    const target=['sharp','heavy','oil','venom'].includes(u.id)?m.dmgType:m;
    const before=b?target[k]:0;
    if(fused)fuseApply(u,m);else u.apply(m);
    if(b&&Number.isFinite(before)&&Number.isFinite(target[k]))target[k]+=(target[k]-before)*b;
  }
  function ydBindingEssence(id,previewFrame=false){
    if(!YD_COLLECTIBLE.has(id)||ydScales[id])return 0;
    const w=ydCurrentBenefits();
    return Math.round(400*ydBonusOf(w,id,previewFrame))/10;
  }
  function ydBindingReward(id){
    if(!run?.benefits||!fl)return;
    const n=ydBindingEssence(id);
    if(n){fl.essence+=n;run.essence=fl.essence;fl.stats.bindingIncome=(fl.stats.bindingIncome||0)+n;}
  }
  // Older saves still have hearts to spare. Preserve their original rules and translated text.
  function ydHeartCopy(id,text,en,tag,enTag){
    const u=UPG[id];
    for(const [key,value] of [['text',L(text,en)],['tag',L(tag,enTag)]]){
      if(!value)continue;
      const original=u[key];
      Object.defineProperty(u,key,{enumerable:true,configurable:true,get(){
        return ydInExpedition()&&!run.oneHeart?original:value;
      }});
    }
  }
  ydHeartCopy('crystal','Głód Gloomhearta spada o 8% do końca wyprawy.','Gloomheart hunger falls by 8% for the rest of the run.');
  ydHeartCopy('pact','Zyskujesz miejsce w talii. Głód Gloomhearta rośnie o 5% do końca wyprawy.','Gain one deck slot. Gloomheart hunger rises by 5% for the rest of the run.');
  ydHeartCopy('regrow','Głód Gloomhearta w tej fali spada o 15, do minimum 1.','Reduce hunger by 15 this wave, to a minimum of 1.');
  ydHeartCopy('bloodcredit','Każdy zabity bohater daje dodatkowo 1 Esencję do sakiewki.','Gain 1 extra Essence in your purse for each hero killed.','+1 za zabójstwo','+1 per kill');
  ydHeartCopy('secondheart','Pierwszy nosiciel Gloomhearta w każdej fali stoi w miejscu przez 2,5 s. Odporny nosiciel zostaje spowolniony.','Root the first carrier each wave for 2.5 s. Slow them if immune.','więzy na 2,5 s','root for 2.5 s');
  ydHeartCopy('infamous','Na początku fali zyskujesz 0,15 chciwości.','Gain 0.15 Greed at the start of each wave.','+0,15 chciwości','+0.15 Greed');
