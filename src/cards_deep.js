  // Twelve cards for the bosses, the omens and the endless part (0.37.0). `dq` ids. Every one can be fused.
  function ydDeepCard(id,rar,group,plate,value,theme,name,enName,tag,enTag,text,enText,req,opts={}){
    ydAddon('dq'+id,rar,group,plate,value,name,enName,tag,enTag,text,enText,{stage:4,req,...opts,theme});
  }
  const ydDqBossy=()=>run.wave>=3, ydDqOmens=()=>run.wave>=2;
  // --- Bosses
  ydDeepCard('Bounty','r','ess','gold tower parchment coin',14,'hunt',
    'Nagroda za głowę','Price on Their Head','Esencja za bossa','Essence for a boss',
    'Zabity boss daje 14 Esencji.','A killed boss grants 14 Essence.',ydDqBossy);
  ydDeepCard('Kneel','c','power','steel nave crown sword',.18,'pain',
    'Na kolana','On Your Knees','mocniej w bossa','harder on bosses',
    'Pułapki i potwory zadają bossom o 18% większe obrażenia.','Traps and monsters deal 18% more damage to bosses.',ydDqBossy);
  ydDeepCard('Example','r','fear','rose tower crown scream',14,'dread',
    'Zły przykład','Bad Example','strach po bossie','fear after the boss',
    'Gdy boss straci połowę życia, pozostali bohaterowie odczuwają 14 strachu. Raz na falę.',
    'When a boss drops to half health, the other heroes suffer 14 fear. Once per wave.',ydDqBossy);
  ydDeepCard('Wall','l','greed','gold vault crown reliquary',.25,'loot',
    'Ściana trofeów','Wall of Trophies','Chciwość za bossów','Greed per boss',
    'Każdy boss zabity w tym runie daje na początku fali +0,25 Chciwości.','Each boss killed this run adds +0.25 Greed at the start of a wave.',ydDqBossy);
  // --- Omens
  ydDeepCard('Sign','c','greed','violet moon eclipse coin',.25,'loot',
    'Znak na niebie','Sign in the Sky','Chciwość pod omenem','Greed under an omen',
    'W fali z omenem Chciwość rośnie o 0,25.','Greed rises by 0.25 in a wave with an omen.',ydDqOmens);
  ydDeepCard('Almanac','r','power','steel gears book moon',.12,'combo',
    'Almanach mechanika',"Mechanic's Almanac",'odnowienie pod omenem','recharge under an omen',
    'W fali z omenem pułapki odnawiają się o 12% szybciej.','In a wave with an omen, traps recharge 12% faster.',ydDqOmens);
  ydDeepCard('Superstition','c','fear','violet eclipse gaze',.15,'dread',
    'Przesądy','Superstition','strach pod omenem','fear under an omen',
    'W fali z omenem strach rośnie o 15% szybciej.','In a wave with an omen, fear grows 15% faster.',ydDqOmens);
  ydDeepCard('Augur','r','ess','gold moon parchment coins',10,'craft',
    'Honorarium wróżbity',"Augur's Fee",'Esencja za omen','Essence for an omen',
    'Obroniona fala z omenem daje dodatkowe 10 Esencji.','Holding a wave with an omen grants 10 extra Essence.',ydDqOmens);
  ydDeepCard('Clear','c','power','ice moon shield',.08,'pain',
    'Czyste niebo','Clear Sky','fale bez omenu','waves without an omen',
    'W fali bez omenu pułapki i potwory zadają o 8% większe obrażenia.','In a wave without an omen, traps and monsters deal 8% more damage.',ydDqOmens);
  // --- The endless part
  ydDeepCard('Deeper','r','power','violet cave abyss stairs',.03,'depth',
    'Im głębiej, tym gorzej','The Deeper, the Worse','moc z każdą falą','power every wave',
    'Od 8. fali pułapki i potwory zadają o 3% większe obrażenia za każdą kolejną falę. Liczy się do 8 fal.',
    'From wave 8 on, traps and monsters deal 3% more damage for each wave, counting up to 8 waves.',()=>run.wave>=6);
  ydDeepCard('Lawbook','l','greed','gold vault book balance',.2,'loot',
    'Kodeks głębi','Code of the Deep','Chciwość za pakty','Greed per pact',
    'Każdy pakt głębi daje na początku fali +0,2 Chciwości.','Each pact of the deep adds +0.2 Greed at the start of a wave.',()=>run.laws?.length>0);
  ydDeepCard('Veteran','c','ess','steel forge chalice coin',.5,'craft',
    'Stary wyjadacz','Old Hand','Esencja za obronione fale','Essence for held waves',
    'Po każdej obronionej fali dostajesz pół Esencji za każdą falę obronioną w tym runie. Najwyżej 8 Esencji.',
    'After every held wave you get half an Essence for each wave held this run, up to 8 Essence.',()=>run.wave>=4);

  const ydDqOmen=()=>!!OMENS[run.omens?.[run.wave]];
  function ydDqHit(h,kind){
    if(kind!=='trap'&&kind!=='monster')return 1;
    return 1+(h.boss?mods.dqKneel:0)+(mods.dqClear&&!ydDqOmen()?mods.dqClear:0)+mods.dqDeeper*Math.max(0,Math.min(8,run.wave-7));
  }
  const ydDqFear=()=>mods.dqSuperstition&&ydDqOmen()?1+mods.dqSuperstition:1;
  const ydDqCool=()=>mods.dqAlmanac&&fl?.phase==='raid'&&ydDqOmen()?Math.max(.5,1-mods.dqAlmanac):1;
  function ydDqGreedParts(parts){
    if(mods.dqWall)parts.push([UPG.dqWall.name,mods.dqWall*(run.bossDown||0)]);
    if(mods.dqSign&&ydDqOmen())parts.push([UPG.dqSign.name,mods.dqSign]);
    if(mods.dqLawbook)parts.push([UPG.dqLawbook.name,mods.dqLawbook*(run.laws?.length||0)]);
  }
  const ydDqIncome=()=>Math.round((ydDqOmen()?mods.dqAugur:0)+Math.min(8*Math.max(1,mods.dqVeteran/.5),mods.dqVeteran*run.wave));
  function ydDqBossDead(h){
    run.bossDown=(run.bossDown||0)+1;
    if(mods.dqBounty){gainEssence(null,mods.dqBounty,'essBounty');floatTile(h.x,h.y,'+'+fmtE(mods.dqBounty)+L(' Esencji',' Essence'),'#ffd27a',15,-1.2)}
  }
  function ydDqTick(){
    if(!mods.dqExample||fl.stats.dqExample||fl.phase!=='raid')return;
    const h=fl.heroes.find(o=>o.boss&&!o.fled&&!o.gone&&o.hp<=o.max/2);
    if(!h)return;
    fl.stats.dqExample=1;
    for(const o of alive())if(o!==h)addFear(o,mods.dqExample,null,'example');
    floatTile(h.x,h.y,UPG.dqExample.name+'!','#ffa7c4',15,-1.3);
  }
