  // Bindings and workshop purchases are permanent. Their effects are frozen at run creation.
  const ydWorkshopPrices = {albums:[80,140,220],forge:[50,95,150],polish:[40,80,130]};
  const ydFramePrice=20;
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
    for(const k of Object.keys(ydWorkshopPrices))w[k]=Math.min(ydWorkshopPrices[k].length,ydNat(data?.[k]));
    return w;
  }
  const ydBonusOf=(w,id)=>w?(w.albums*.005+(w.frames.includes(id) ? .02 : 0)):0;
  function ydStartBenefits(p){
    const w=ydReadBenefits(p.workshop,p.collection);
    w.social=ydSocialRooms.filter(id=>p.halls.includes(id)).length;
    w.runes=Object.fromEntries(Object.keys(FAMILIES).map(f=>[f,ydBonusOf(w,'rune:'+f)]));
    return w;
  }
  const ydInExpedition=()=>!!(userStarted&&run&&!run.over);
  function ydCurrentBenefits(){return ydInExpedition()?run.benefits:ydReadProfile().workshop;}
  function ydBindery(){
    const p=ydAlbumOwner(!!window.YD.demo),w=p.workshop;
    return {coins:p.coins,frames:w.frames.slice(),albums:w.albums,framePrice:ydFramePrice,
      albumPrice:ydWorkshopPrices.albums[w.albums]||0,canBuy:!ydInExpedition()};
  }
  function ydBuyBinding(id){return ydCraft(id===null?'albums':'frames',id);}
  function ydBuyWorkshop(k,expected){
    return ydCraft(k==='forge'||k==='polish'?k:'',null,expected);
  }
  function ydCraft(k,id,expected){
    const fail=(pl,en)=>({ok:false,reason:L(pl,en)});
    if(ydInExpedition())return fail('Kupuj między wyprawami.','Buy between runs.');
    const demo=!!window.YD.demo,p=ydAlbumOwner(demo),old=p.workshop,frame=k==='frames';
    const cost=frame?ydFramePrice:ydWorkshopPrices[k]?.[old[k]];
    if(!cost || (expected!=null && expected!==old[k]) || (frame&&(!ydDiscovered(p.collection,id)||old.frames.includes(id))))
      return fail('Zakup niedostępny.','Purchase unavailable.');
    if(p.coins<cost)return fail('Za mało koron.','Not enough Crowns.');
    p.workshop={...old};
    if(frame)p.workshop.frames=[...old.frames,id];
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
      level:frame?1:p.workshop[k],...(frame?(id.startsWith('rune:')?{family:id.slice(5)}:{card:id}):{})});
    return {ok:true,reason:''};
  }
  function ydFramed(id){return !!ydCurrentBenefits()?.frames.includes(id);}
  function ydBindingBonus(id){return ydBonusOf(ydCurrentBenefits(),id);}
  function ydOfficePower(t){
    const b=run?.benefits;
    if(!b)return 1;
    return 1+(MONSTERS[t]?b.social*.006:LOOT_KIND[t]?b.polish*.01:TRAPS[t]?b.forge*.0075:0);
  }
  function ydRunePower(t){
    const n=famLv(t);
    return n?n*(1+(run.benefits?.runes?.[FAMILY_OF[t]]||0)):0;
  }
  // Only fractional benefits may scale. Do not amplify penalties, counts, flags or slot limits.
  const ydScales={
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
    return Math.round(40*((w?.albums||0)*.005+(previewFrame||w?.frames.includes(id) ? .02 : 0))*10)/10;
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
  ydHeartCopy('crystal','Głód Serca spada o 8% do końca wyprawy.','Heart hunger falls by 8% for the rest of the run.');
  ydHeartCopy('pact','Zyskujesz miejsce w talii. Głód Serca rośnie o 5% do końca wyprawy.','Gain one deck slot. Heart hunger rises by 5% for the rest of the run.');
  ydHeartCopy('regrow','Głód Serca w tej fali spada o 15, do minimum 1.','Reduce hunger by 15 this wave, to a minimum of 1.');
  ydHeartCopy('bloodcredit','Każdy zabity bohater daje dodatkowo 1 Esencję do sakiewki.','Gain 1 extra Essence in your purse for each hero killed.','+1 za zabójstwo','+1 per kill');
  ydHeartCopy('secondheart','Pierwszy nosiciel kryształu w każdej fali stoi w miejscu przez 2,5 s. Odporny nosiciel zostaje spowolniony.','Root the first carrier each wave for 2.5 s. Slow them if immune.','więzy na 2,5 s','root for 2.5 s');
  ydHeartCopy('infamous','Na początku fali zyskujesz 0,15 chciwości.','Gain 0.15 Greed at the start of each wave.','+0,15 chciwości','+0.15 Greed');
