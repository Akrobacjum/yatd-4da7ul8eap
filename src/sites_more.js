  // 0.38, excavations 8..23. IDs stay stable in old runs. Every exchange
  // is a pair of authored lines, in order: helpful, self-serving, eccentric.
  const ydExtraSites38=[
    {
      name:L('Mennica fałszerzy','Counterfeit mint'),art:'loot',
      rule:L('Pierwszy intruz w fali wybija 5 monet, o ile jest gdzie je upuścić. Złoty pył znaczy go na 7 s.',
        'The first intruder each wave mints five coins if there is floor space. Gold dust marks them for 7 s.'),
      act(a){
        dropAt(a.tx,a.ty,null,5,true);setStatus(a,'marked',7);
        tacticalCue(a,'work',.7);
      },
      lines:L([
        'Mam złoto na plecach.|Stań w cieniu, strzepnę.',
        'Złoto pachnie farbą.|Wydaj je przed deszczem.',
        'Kogo wybito na tej monecie?|Chyba mój lewy profil.'
      ],[
        'Gold all over my back.|Step into the shade. I’ll dust it off.',
        'This gold smells like paint.|Spend it before it rains.',
        'Whose face is on this coin?|Looks like my good side.'
      ])
    },{
      name:L('Grzybowa spiżarnia','Mushroom larder'),art:'miasma',
      rule:L('Każdy intruz raz na falę odzyskuje 18 wytrzymałości. Grzyby dodają 1 poziom zatrucia.',
        'Each intruder recovers 18 stamina once per wave. The mushrooms add one poison stack.'),
      each:true,
      act(a){
        a.stamina=Math.min(a.staminaMax,a.stamina+18);
        setStatus(a,'poison',1);tacticalCue(a,'eat',.8);
      },
      lines:L([
        'Szczypie mnie język.|Wypluj resztę. Mam wodę.',
        'Te czerwone są trujące.|Wiem. Zielone biorę dla siebie.',
        'Grzybek szepnął mi dobranoc.|To już drugi objaw.'
      ],[
        'My tongue tingles.|Spit out the rest. I’ve got water.',
        'The red ones are poison.|I know. Keeping the green ones.',
        'My mushroom whispered goodnight.|That’s the second symptom.'
      ])
    },{
      name:L('Pajęczy lazaret','Silk infirmary'),art:'web',
      rule:L('Pajęcza nić raz na falę tamuje krwawienie każdego intruza i leczy 6 PŻ, ale wiąże mu nogi na 1,6 s.',
        'Once per wave, silk stops each intruder’s bleeding and heals 6 HP, but binds their legs for 1.6 s.'),
      each:true,
      act(a){
        clearStatus(a,'bleed');a.hp=Math.min(a.max,a.hp+6);
        setStatus(a,'root',1.6);tacticalCue(a,'bandage',.95);
      },
      lines:L([
        'Szew trzyma. Nogi też.|Przetnę nitkę przy pięcie.',
        'Ktoś zaszył moją kieszeń!|Daj sakwę. Otworzę zębami.',
        'Pająk ma dyplom?|Osiem. Po jednym na łapę.'
      ],[
        'Stitches holding. So are my legs.|I’ll snip the thread at your heel.',
        'Someone sewed my pocket shut!|Pass the purse. I’ll use my teeth.',
        'Is the spider qualified?|Eight diplomas. One per leg.'
      ])
    },{
      name:L('Warsztat szewca','Cobbler’s shop'),art:'oilslick',
      rule:L('Pierwsza para butów w każdej fali daje co najmniej 20% szybszy bieg przez 5 s. Smar na nogach łatwo podpalić przez 9 s.',
        'The first visitor each wave sprints at least 20% faster for 5 s. Grease on the boots can catch fire for 9 s.'),
      act(a){
        a.sprintK=a.sprintUntil>fl.time?Math.max(1.2,a.sprintK):1.2;
        a.sprintUntil=Math.max(a.sprintUntil,fl.time+5);
        setStatus(a,'oiled',9);tacticalCue(a,'equip',.55);
      },
      lines:L([
        'Podaj rękę. Tu ślisko.|Trzymam. Omijaj pochodnie.',
        'Mogę biec bez końca!|To biegnij po mój plecak.',
        'Te buty same skręcają.|Spytaj, czy znają drogę.'
      ],[
        'A hand? It’s slippery.|Got you. Mind the torches.',
        'I could run forever!|Go fetch my pack, then.',
        'These boots steer themselves.|Ask if they know the way.'
      ])
    },{
      name:L('Studnia zwierzeń','Well of secrets'),art:'eyes',
      rule:L('Raz na falę każdy intruz traci 10 strachu. Echo zdradza ci jego fobię, jeśli taką ma.',
        'Each intruder loses 10 fear once per wave. The echo reveals their phobia to you if they have one.'),
      each:true,
      act(a){
        a.fear=Math.max(0,a.fear-10);
        if(PHOBIAS[a.phobia]&&SAY.phobia[a.phobia])revealPhobia(a);
      },
      lines:L([
        'Nie powtarzaj tego nikomu.|Zostaje między nami i studnią.',
        'Ta studnia wszystko słyszy.|Ciekawe, ile płaci gildia.',
        'Echo się ze mnie śmieje.|Mnie poprawiło wymowę.'
      ],[
        'Don’t tell a soul.|Just you, me and the well.',
        'That well hears everything.|Wonder what the guild pays.',
        'The echo’s laughing at me.|It corrected my pronunciation.'
      ])
    },{
      name:L('Bęben z oblężenia','Siege drum'),art:'bell',
      rule:L('Pierwszy huk w fali przyspiesza marsz drużyny przez 4 s. Intruzom w komnacie dodaje 8 strachu.',
        'The first beat each wave speeds up the party for 4 s and inflicts 8 fear on intruders in the room.'),
      act(a){
        fl.party.rushUntil=Math.max(fl.party.rushUntil||0,fl.time+4);
        for(const h of alive())if(h.room===a.room)addFear(h,8,'bell');
        tacticalCue(a,'rally',.7);
      },
      lines:L([
        'Nie słyszę własnych kroków!|Patrz na mnie. Raz i dwa!',
        'Chyba idziemy za szybko.|Ty tak. Ja zostaję z tyłu.',
        'Co tak dudni pod pancerzem?|Twój wkład w sekcję rytmiczną.'
      ],[
        'Can’t hear my own steps!|Watch my feet. One and two!',
        'Aren’t we going too fast?|You are. I’ll stay in the rear.',
        'What’s beating under my armour?|Your contribution to the rhythm section.'
      ])
    },{
      name:L('Sala srebrnego pyłu','Hall of silver dust'),art:'mirror',
      rule:L('Pył raz na falę usuwa z każdego intruza piętno i uwiedzenie. Na 4 s odbiera mu wzrok.',
        'Dust clears the mark and seduction from each intruder once per wave, blinding them for 4 s.'),
      each:true,
      act(a){
        clearStatus(a,'marked');clearStatus(a,'seduced');
        a.blindUntil=Math.max(a.blindUntil||0,fl.time+4);
        a.needPlan=true;
      },
      lines:L([
        'Nic nie widzę.|Trzymaj się mojego pasa.',
        'Czy to twoja ręka?|Nie. Ale to moja kieszeń!',
        'Ile palców pokazuję?|Od kiedy ściana ma palce?'
      ],[
        'I can’t see a thing.|Hold on to my belt.',
        'Is that your hand?|No. But that’s my pocket!',
        'How many fingers am I holding up?|Since when do walls have fingers?'
      ])
    },{
      name:L('Prądnica zaklinaczy','Enchanters’ dynamo'),art:'stormjar',
      rule:L('Raz na falę każdy intruz odnawia 16 many lub, jeśli jej nie używa, wytrzymałości. Ładunek spowalnia go na 3 s.',
        'Once per wave, each intruder regains 16 mana or, for noncasters, stamina. The charge slows them for 3 s.'),
      each:true,
      act(a){
        if(a.manaMax)a.mana=Math.min(a.manaMax,a.mana+16);
        else a.stamina=Math.min(a.staminaMax,a.stamina+16);
        setStatus(a,'slow',3);tacticalCue(a,'cast',.55);
      },
      lines:L([
        'Nie mogę puścić korby.|Podważę ją drewnem.',
        'Chcesz spróbować?|Najpierw pokaż mi brwi.',
        'Moje włosy świecą?|Stań na czele pochodu.'
      ],[
        'I can’t let go of the crank.|I’ll pry it loose with wood.',
        'Want a turn?|Show me your eyebrows first.',
        'Is my hair glowing?|You can lead the way.'
      ])
    },{
      name:L('Waga dwóch serc','Scales of two hearts'),art:'altar',
      rule:L('Raz na falę zdrowszy z dwóch sąsiadów oddaje do 8 PŻ rannemu. Dawcy zostaje co najmniej 1 PŻ.',
        'Once per wave the healthier of two neighbours gives up to 8 HP to the injured one, keeping at least 1 HP.'),
      pair:true,
      act(a,b){
        const [giver,taker]=a.hp/a.max>b.hp/b.max?[a,b]:[b,a];
        const n=Math.min(8,giver.hp-1,taker.max-taker.hp,
          Math.floor((giver.hp*taker.max-taker.hp*giver.max)/(giver.max+taker.max)));
        if(!(n>0))return false;
        giver.hp-=n;taker.hp+=n;
        ydCoShift(taker,giver,6,7,'aid',true);tacticalCue(giver,'help',.7);
      },
      lines:L([
        'Masz teraz mój puls.|Oddam po wyjściu. Obiecuję.',
        'Ta waga bierze, co chce.|Dobrze, że omija sakwy.',
        'Czujesz dwa uderzenia?|Jedno jest od strachu.'
      ],[
        'You have my pulse now.|I’ll give it back outside. Promise.',
        'The scales take what they want.|At least they spare our purses.',
        'Feel two heartbeats?|One’s just fear.'
      ])
    },{
      name:L('Zegar bez wskazówek','Handless clock'),art:'pendulum',
      rule:L('Pierwszy obrót w fali skraca o 3 s odnowienie przedmiotów intruzów i pułapek w tej komnacie.',
        'The first turn each wave cuts 3 s off intruder item and trap cooldowns in this room.'),
      act(a){
        for(const h of alive())if(h.room===a.room)for(const item of h.inv)
          if(item.cdUntil>fl.time)item.cdUntil=Math.max(fl.time,item.cdUntil-3);
        for(const m of fl.items.values())if(TRAPS[m.type]&&m.cd>0&&!m.disabled&&slotRoom(m.type,m.x,m.y)===a.room)
          m.cd=Math.max(0,m.cd-3);
        tacticalCue(a,'repair',.5);
      },
      lines:L([
        'Pułapki już tykają.|Chodź, odliczymy razem.',
        'Da się cofnąć czas?|Przed podział łupów? Chętnie.',
        'Zniknęły trzy sekundy.|Sprawdź za szafą.'
      ],[
        'The traps are ticking again.|Come on, count with me.',
        'Can we turn back time?|To before we split the loot? Gladly.',
        'We lost three seconds.|Check behind the cupboard.'
      ])
    },{
      name:L('Wagon skarbniczy','Bullion cart'),art:'rats',
      rule:L('Raz na falę z wagonu wypadają 4 monety, a spod kół wybiega rój szczurów. Potrzebują wolnych pól.',
        'Once per wave four coins spill out and a rat swarm crawls from under the wheels. Both need free space.'),
      act(a){
        const nest=riseZombie(a,'rats');
        if(nest){nest.hp=nest.max=ITEMS.rats.hp;ydDenInit(nest)}
        dropAt(a.tx,a.ty,null,4,true);
      },
      lines:L([
        'Pod kołem coś piszczy.|Osłonię ci kostki.',
        'Kto zabierze monety?|Niech szczury policzą pierwsze.',
        'Wagon ma ogon!|I co najmniej osiem uszu.'
      ],[
        'A squeak under the wheel!|I’ll cover your ankles.',
        'Who’s getting the coins?|Let the rats count them first.',
        'That cart has a tail!|And at least eight ears.'
      ])
    },{
      name:L('Magnetyczny próg','Lodestone threshold'),art:'shackles',
      rule:L('Raz na falę próg zdejmuje z każdego intruza klątwę, ale na 6 s blokuje korzystanie z wyposażenia.',
        'Once per wave the threshold lifts each intruder’s curse, but prevents item use for 6 s.'),
      each:true,
      act(a){
        ydLiftCurse382(a);a.noItemUntil=Math.max(a.noItemUntil||0,fl.time+6);
        tacticalCue(a,'equip',.6);
      },
      lines:L([
        'Nie mogę sięgnąć do pasa.|Pomogę. Odejdź od progu.',
        'Monety ciągnie do podłogi!|Będę zbierać. Ty idź.',
        'Mój hełm przywarł do ściany.|Z głową czy bez?'
      ],[
        'Can’t reach my belt.|Let me help. Step away from the door.',
        'The floor’s pulling my coins down!|Go on. I’ll collect them.',
        'My helmet’s stuck to the wall.|Head still inside?'
      ])
    },{
      name:L('Poczta szeptana','Whisper post'),art:'musicbox',
      rule:L('Raz na falę spokojniejszy z dwóch intruzów przejmuje do 12 strachu drugiego. Zbliża ich wspólna tajemnica.',
        'Once per wave the calmer of two intruders takes up to 12 fear from the other. The shared secret draws them closer.'),
      pair:true,
      act(a,b){
        const [high,low]=a.fear>b.fear?[a,b]:[b,a];
        const n=Math.min(12,(high.fear-low.fear)*.5,low.courage-low.fear);
        if(!(n>0))return false;
        high.fear-=n;low.fear+=n;
        ydCoShift(high,low,5,8,'secret',true);
      },
      lines:L([
        'To nie był mój koszmar.|Wiem. Dziękuję za połowę.',
        'Oddaj mój sekret.|Z odsetkami?',
        'Rura zna moje myśli.|Biedna rura.'
      ],[
        'That wasn’t my nightmare.|I know. Thanks for taking half.',
        'I want my secret back.|With interest?',
        'The pipe knows my thoughts.|Poor pipe.'
      ])
    },{
      name:L('Prasa alchemika','Alchemist’s press'),art:'lpotion',
      rule:L('Co falę po 3 s łącznej pracy intruzów otrzymujesz 3 Esencji. Na wolne pole wypada mikstura dla intruzów.',
        'Each wave, after 3 seconds of combined work by intruders you gain 3 Essence. A potion drops for intruders if there is space.'),
      work:true,
      act(a){
        fl.essence+=3;dropAt(a.tx,a.ty,{type:'potion',r:1,cdUntil:0},0,true);
        tacticalCue(a,'equip',.6);
      },
      lines:L([
        'Ostatnia kropla!|Podaj rannym. Zetrę resztę.',
        'Która część jest dla nas?|Bierz flaszkę. Nie dotykaj dymu.',
        'Z czego to wyciskamy?|Wolisz nie wiedzieć.'
      ],[
        'Last drop!|Take it to the wounded. I’ll clean up.',
        'Which part is ours?|Grab the bottle. Don’t touch the smoke.',
        'What are we squeezing?|You don’t want to know.'
      ])
    },{
      name:L('Zielnik zarazy','Plague herbarium'),art:'zombie',
      rule:L('Zioła raz na falę usuwają całe zatrucie każdego intruza, ale dodają 1 poziom zakażenia.',
        'Once per wave the herbs cleanse all poison from each intruder but add one infection stack.'),
      each:true,
      act(a){
        clearStatus(a,'poison');setStatus(a,'infected',1);tacticalCue(a,'eat',.75);
      },
      lines:L([
        'Ziele pomogło. Skąd ten kaszel?|Zasłoń usta. Dam ci chustkę.',
        'Jak ci smakuje lekarstwo?|Twój grymas wystarczy za odpowiedź.',
        'Na liściu jest data.|Przed czy po ostatniej zarazie?'
      ],[
        'It worked. Why am I coughing?|Cover your mouth. Here’s a cloth.',
        'How’s the medicine?|Your face tells me enough.',
        'There’s a date on this leaf.|Before or after the last plague?'
      ])
    },{
      name:L('Pancerz odlewnika','Foundry armour'),art:'gargoyle',
      rule:L('Pierwszy intruz w fali dostaje co najmniej 20% osłony przed obrażeniami na 4 s. Ciężkie płyty spowalniają go na 4 s.',
        'The first intruder each wave gains a ward of at least 20% for 4 s. Heavy plates slow them for 4 s.'),
      act(a){
        a.wardK=a.wardUntil>fl.time?Math.max(.2,a.wardK):.2;
        a.wardUntil=Math.max(a.wardUntil,fl.time+4);
        setStatus(a,'slow',4);tacticalCue(a,'block',.85);
      },
      lines:L([
        'Płyty uwierają w kark.|Poluzuję sprzączkę.',
        'Przytrzymasz pancerz?|Jeśli weźmiesz mój worek.',
        'Jak wyglądam?|Jak dzwon. Spróbuj podskoczyć.'
      ],[
        'The plates are pinching my neck.|I’ll loosen the buckle.',
        'Hold this armour for me?|If you take my sack.',
        'How do I look?|Like a bell. Try jumping.'
      ])
    }
  ];
  for(const entry of ydExtraSites38){
    ydSiteNames38.push(entry.name);ydSiteRules38.push(entry.rule);ydSiteArts38.push(entry.art);
  }
  function ydExtraSite38(a,b,site,dt,first){
    const e=ydExtraSites38[site.kind-8];
    if(!e||site.buried||site.fired&&!e.each||e.each&&!first)return;
    if(e.pair&&(!b||a===b||b.crystal||b.dead||b.gone||b.fled||b.fleeing||b.state==='fight'||caged(b)))return;
    if(e.work){
      if(!ydWorker382(a)||!ydSafe38(a)||a.job382===fl.time)return;
      site.progress+=dt;
      if(site.progress<3){
        if(a.state==='walk'||a.state==='wait'){
          a.state='wait';a.timer=.6;a.needPlan=true;tacticalCue(a,'work',.45);
        }
        return;
      }
    }
    const firstSuccess=!site.fired;
    if(e.act(a,b)===false)return;
    site.fired=true;
    if(firstSuccess)ydHighlight38('site.'+site.kind,L('Odkrycie','Discovery'),ydNote38(e.name,a.nm[0]+' · '+e.rule,'◆',6));
  }
  function ydExtraSiteChat38(a,b,site){
    if(!site.fired||site.buried||!b||a===b||!ydSafe38(a)||!ydSafe38(b))return false;
    const id='site'+site.kind,e=ydExtraSites38[site.kind-8];
    if(!e||fl.worldSeen38?.[id])return false;
    const key='world.'+id,r=ydRelation38(b,a);
    const nature=typeof ydNature38==='function'?ydNature38(b):b.trait;
    const motive=typeof ydMotive38==='function'?ydMotive38(b):b.wish;
    const ending=ydEnding38(key,[
      Math.max(.25,2+r.trust/15+(['loyal','caring','brave'].includes(nature)?6:0)+(motive==='friend'?3:0)),
      Math.max(.25,2-r.like/15+(['greedy','spiteful','coward'].includes(nature)?6:0)+(motive==='treasure'?3:0)),
      1+(['dramatic','vain','curious','superstitious'].includes(nature)?7:0)+(motive==='story'?3:0)
    ]);
    if(ending===-1)return false;
    const lines=e.lines[ending].split('|');
    if(!ydScene38({a,b,key,kind:'world',title:e.name,lines,icon:'◆',ending,calm:false}))return false;
    fl.scene38.site382=id;
    return true;
  }
  function ydSiteReply382(s){
    const {a,b,site382:id,ending}=s;
    (fl.worldSeen38||={})[id]=true;
    ydCoShift(a,b,...[[6,7,'aid'],[-4,-6,'insult'],[4,1,'joke']][ending]);
    return true;
  }
