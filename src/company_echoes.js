  // Returning adventurers carry a record of shared choices through this run.
  // Two readings of the remembered incident, then trust, refusal, humour
  // and a conditional offer. An offer is only settled by a later event.
  const ydEchoBook38 = {
    friends:[
      'Ten sam loch. Dobrze cię widzieć!|Pamiętasz, jak stąd uciekliśmy?|I tym razem wrócimy razem.|Przyjaźń zostaje za bramą.|A ja znów bez czystych skarpet.|Osłona za osłonę. Zgoda?',
      'Same dungeon. Good to see you!|Remember how we got out?|We’ll both make it back again.|Friendship stays outside the gate.|And I forgot clean socks again.|Cover for cover. Deal?'],
    rivals:[
      'Znowu mam cię za konkurencję!|Znów będziemy sobie przeszkadzać?|Spróbujmy raz grać do jednej bramki.|Przysięgam, tym razem cię pokonam.|Kto pierwszy westchnie, przegrywa.|Rozstrzygnie to pierwsza moneta.',
      'My competition is back!|In each other’s way again?|Let’s work together for once.|I swear I’ll beat you this time.|First sigh loses.|First coin settles it.'],
    twins:[
      'Dwie kołyski, dziś znów jedna droga!|Bliźnięta podobno czują ten sam ból…|Dlatego pilnujemy się nawzajem.|Mam dość dzielenia z tobą życia!|Mamie powiemy, że to ten trzeci.|Przy pierwszej ranie zmieniamy szyk.',
      'Two cradles, one road again!|They say twins feel each other’s pain…|That’s why we watch each other.|I’m sick of sharing my life with you!|Tell Mum it was the third one.|Switch positions at the first wound.'],
    sibling:[
      'Mama zabroniła nam tu wracać.|Powiemy w domu, że tu jesteśmy?|Napiszemy z drogi. Razem.|Nie mieszaj mnie w rodzinne sprawy.|Mama też kiedyś tu była.|Do pierwszego rozwidlenia idziesz za mną.',
      'Mum told us never to come back.|Should we tell our family we’re here?|We’ll write home together.|Leave me out of family business.|Mum was here once too.|Follow me to the first fork.'],
    pupil:[
      'Pamiętam twoje lekcje z tego lochu!|Jeszcze raz pokażesz mi ten unik?|Patrz na moje stopy. Raz, dwa.|Od dawna już niczego cię nie uczę.|Najważniejsza lekcja? Wygodne buty.|Przy pierwszej pułapce sprawdzę, co umiesz.',
      'I remember your lessons here!|Show me that dodge again?|Watch my feet. One, two.|I stopped teaching you long ago.|Biggest lesson? Comfortable boots.|First trap is your test.'],
    teacher:[
      'Twój dawny nauczyciel patrzy.|Pamiętasz naszą pierwszą lekcję?|Teraz ja ci pokażę nowy ruch.|Tamte nauki prawie mnie zabiły.|Wciąż czekam na dyplom.|W następnej walce zamieniamy się rolami.',
      'Your old teacher is watching.|Remember our first lesson?|My turn to teach you a new move.|Those lessons nearly killed me.|Still waiting for my diploma.|Next fight, we swap roles.'],
    flame:[
      'Twoje słowa pamiętam do dziś.|Tamto wyznanie jeszcze coś znaczy?|Dla mnie nic się nie zmieniło.|To był strach. Już minął.|Ciągle ćwiczę odpowiedź przed lustrem.|Jeśli mnie osłonisz, spróbujmy od nowa.',
      'I remember your words to this day.|Did that confession mean anything?|Nothing has changed for me.|I was scared then. It’s passed.|Still rehearsing my reply in the mirror.|Cover me and we’ll try again.'],
    parting:[
      'Znów razem po tamtym rozstaniu.|Potrafimy być tylko drużyną?|Tu cię nie zostawię. To mogę obiecać.|Nawet na ciebie nie spojrzę.|Kto w końcu zatrzymał mapę?|Pierwszy postój. Wtedy pogadamy.',
      'Together again after that breakup.|Can we just be teammates?|I won’t leave you here. That I promise.|I won’t even look at you.|Who kept the map in the end?|First rest stop. We’ll talk then.'],
    cage:[
      'Nie zapomnę, kto wygiął tamte kraty.|Jak mam ci spłacić życie za klatką?|Już sam powrót ze mną wystarczy.|Długów za życie się nie spłaca.|Masz może zapasowy klucz?|Dopilnuj mnie przy następnej pułapce.',
      'I remember who bent those bars.|How do I repay a life behind bars?|Coming back with me is enough.|A life debt can’t be repaid.|Got a spare key?|Watch me around the next trap.'],
    potion:[
      'Tamta mikstura uratowała mi skórę.|Pamiętasz tę butelkę dla mnie?|Każdą kroplę warto było oddać.|Dziś zachowam leki dla siebie.|A butelka wciąż do zwrotu.|Oddasz przysługę, gdy zabraknie mi sił.',
      'That potion saved my skin.|Remember the bottle you gave me?|Worth every drop.|Today I’m keeping my medicine.|You still owe me the bottle.|Return the favour when I’m exhausted.'],
    soup:[
      'Wracam po dokładkę tamtej zupy!|Został ci przepis na tamten rosół?|Tobie ugotuję nawet w hełmie.|Dość darmowych posiłków.|Przepis? Woda i niespodzianka.|Ty dostarczasz prowiant przy postoju.',
      'Back for more of that soup!|Still have the recipe for that broth?|For you I’d cook in a helmet.|No more free meals.|Recipe? Water and a surprise.|You bring provisions at the next stop.'],
    first:[
      'Pamiętam, kto mnie pchał na kolce!|Znów chcesz mnie posłać przodem?|Teraz ja sprawdzę drogę.|Zadziałało, prawda?|Zróbmy dwa kroki w tył na zgodę.|Pierwsza pułapka będzie moim problemem.',
      'Last time you pushed me into danger!|Sending me first again?|I’ll check the path this time.|Worked, didn’t it?|Let’s both take two steps back.|First trap is my problem.'],
    purse:[
      'Nie zapomnę sporu o tamten łup.|Tym razem też wszystko zgarniesz?|Dziś dzielimy po równo.|Moje palce są wciąż szybsze.|Weź skrzynię. Zostaw zawartość.|Oddam pierwszą monetę, jeśli znajdę.',
      'Remember our fight over the loot?|Keeping it all this time too?|Today we split evenly.|My fingers are still quicker.|Take the chest. Leave the contents.|First coin I find is yours.'],
    corpse:[
      'Pamiętam ręce w kieszeniach poległych.|Znowu sięgniesz po cudzy dobytek?|Od tamtej pory tego żałuję.|Zmarłym już się nie przyda.|Chociaż buty zostawię w spokoju.|Ustalmy zasady, gdy znajdziemy pierwszy łup.',
      'I saw those hands in the pockets of the dead.|Taking other people’s things again?|I’ve regretted it ever since.|The dead won’t need them.|At least I’ll leave the boots.|Set rules when we find our first loot.'],
    wager:[
      'Czas na rewanż za stary zakład!|Jeszcze raz się założymy?|Zagramy, ale bez stawki.|Nie gram z kimś, kto nie umie przegrać.|Ostatni zakład spłacam po grosiku.|Stawiam na ciebie w pierwszej walce.',
      'Rematch for that old bet!|Fancy another wager?|We’ll play for no stakes.|I don’t bet with bad losers.|Still paying the last bet in pennies.|I back you in the first fight.'],
    duel:[
      'Pamiętam każdy cios naszego pojedynku.|Znowu sięgniemy po broń przeciw sobie?|Dziś tylko ramię w ramię.|Rewanż. Tutaj, zaraz!|Najpierw sprawdzę ubezpieczenie.|Trzymamy rozejm do pierwszego wroga.',
      'I remember every blow of our duel.|Drawing on each other again?|Only side by side today.|Rematch. Here and now!|Let me check my insurance first.|Truce till our first enemy.'],
    flight:[
      'Dobrze pamiętam twoje zniknięcie z walki.|Tym razem zostaniesz przy mnie?|Choćby mi zabrakło sił.|Nadal mam życie do stracenia.|Kupuję krótsze buty do ucieczki.|Sprawdź mnie, gdy następnym razem oberwiesz.',
      'I remember you running from that fight.|Will you stay with me this time?|Even if it takes my last breath.|Still have a life to lose.|Buying smaller running shoes.|Test me next time you take a hit.'],
    split:[
      'Tu się ostatnio rozeszły nasze drogi.|Znowu chcesz osobnej wyprawy?|Wracamy pod jeden sztandar.|Im dalej od ciebie, tym lepiej.|Mam już dwie kopie mapy.|Zdecydujemy po pierwszym zakręcie.',
      'Our paths parted here last time.|Want a separate expedition again?|One banner for us again.|Further away from you is better.|Got two copies of the map now.|Decide after the first turn.'],
    secret:[
      'Nasz sekret przetrwał do dziś.|O tamtym dalej milczymy?|Zawsze dotrzymuję słowa.|Za późno. Gildia wie.|Przypomnij. Który sekret?|Za pierwszą monetę mam krótką pamięć.',
      'Our secret is still safe.|Still quiet about that business?|I always keep my word.|Too late. The guild knows.|Remind me. Which secret?|First coin buys me a short memory.'],
    lie:[
      'Tamto kłamstwo kosztowało nas sporo.|Skąd mam wiedzieć, że mówisz prawdę?|Tym razem zobaczysz wszystko na własne oczy.|Może przestań mi wierzyć na słowo.|Nowa wersja ma nawet obrazki.|Zweryfikuj moje słowa w następnej sali.',
      'That lie cost us dearly.|How do I know you’re telling the truth?|This time you’ll see for yourself.|Maybe stop taking my word for it.|The new version even has pictures.|Test my word in the next room.'],
    vial:[
      'Odtąd patrzę ci na rękawy.|Odtrutka znowu gdzieś się schowa?|Nic już przed tobą nie ukryję.|Pamięć masz zdecydowanie za dobrą.|Dziś mam krótkie rękawy.|Przy pierwszej truciźnie sprawdzisz moje słowo.',
      'I watch your sleeves now.|Is the antidote hiding again?|I’ll hide nothing from you.|Your memory is far too good.|Short sleeves today.|First poison tests my word.'],
    truce:[
      'Nasz dawny rozejm wciąż obowiązuje.|Dobrze, że wtedy skończyliśmy kłótnię?|Lepiej mieć cię przy sobie niż naprzeciw.|Nie licz na drugą taką szansę.|Zapomnijmy, kto kogo przepraszał.|Dajmy sobie czas do pierwszego postoju.',
      'That old truce still stands.|Glad we ended our quarrel?|Better beside me than against me.|Don’t expect another chance.|Let’s forget who apologised to whom.|Give it until our first rest.'],
    gift:[
      'Dalej pamiętam twój prezent.|Poznajesz mnie? Z tamtej wymiany?|Dobrze było móc się czymś podzielić.|Jeszcze czekam na coś w zamian.|Bez zwrotów po wyjściu z lochu.|Oddasz mi pierwszą znalezioną monetę.',
      'I still remember your gift.|Recognise me from that exchange?|It felt good to share.|Still waiting for my present in return.|No returns after leaving the dungeon.|Give me the first coin you find.'],
    lost:[
      'Znam cenę zgubienia drogi w tym lochu.|A jeśli znów zostanę tu bez mapy?|Będę zostawiać znaki na zakrętach.|Pilnuj się, nie będę cię szukać.|Zawiążmy sznurek na kostce.|Pokaż mi, jak znajdziesz następną salę.',
      'I know the price of getting lost here.|What if I lose the way again?|I’ll mark the turns.|Keep up. I won’t search for you.|Tie string around your ankle.|Show me how you find the next room.'],
    shame:[
      'Wtedy była ucieczka. Dziś walczę!|Jeśli znów stracę głowę ze strachu…|Złapiesz mnie za rękę i policzymy do pięciu.|Nie zgłaszam się na niańkę.|Przynajmniej wiesz, którędy uciekać.|Ustalmy znak na pierwsze spotkanie z bestią.',
      'I ran last time. Today I fight!|If I lose my nerve again…|Take my hand and we’ll count to five.|I’m no babysitter.|At least you know the escape route.|Agree on a signal for the first beast.'],
    grief:[
      'Wracam tu dla kogoś, kogo już nie ma.|Mogę ci powiedzieć, kogo tu brakuje?|Opowiedz mi o wspólnej drodze.|Oszczędź mi opowieści o zmarłych.|Zostawmy w torbie miejsce na wspomnienia.|Na postoju wypijemy za tę osobę.',
      'I came back for someone we lost.|May I tell you who’s missing?|Tell me about your journey together.|Spare me tales of the dead.|Leave room in your bag for memories.|We’ll raise a cup to them when we rest.'],
    scar:[
      'Oto pamiątka z poprzedniej wyprawy!|Widać jeszcze tamte ślady walki?|Dla mnie to dowód odwagi.|Dowód, że nie umiesz unikać ciosów.|Wygląda trochę jak królik.|Gdy oberwiesz, pokażę ci nowy chwyt.',
      'A souvenir of my last expedition!|Can you still see the marks of that fight?|Proof of courage to me.|Proof you can’t dodge.|Looks a bit like a rabbit.|I’ll show you a new trick when you get hit.'],
    veteran:[
      'Już kolejny raz wracam po zwycięstwo.|Pamiętam dwie poprzednie wyprawy…|Poprowadź nas. Znasz drogę.|Dwa powroty i wciąż bez nauczki.|Przy trzecim wejściu dostaje się kubek?|Pokaż pierwsze sidła, wtedy ci zaufam.',
      'Back once more for victory!|I remember my last two expeditions…|Lead us. You know the way.|Two returns and still no wiser.|Free mug on the third visit?|Spot the first trap and I’ll trust you.'],
    home:[
      'Wiem, gdzie ostatnio czekało wyjście.|Kiedyś udało mi się stąd wrócić.|Będę zapamiętywać drogę razem z tobą.|Nie dam się prowadzić po starych śladach.|To dobrze. Mam plany na jutro.|Zobaczymy, jak pójdzie w następnej sali.',
      'I know where the exit used to be.|I made it home from here once.|I’ll remember the route with you.|I won’t follow old tracks.|Good. I have plans tomorrow.|We’ll see how the next room goes.'],
    shield:[
      'Krew! Pora spełnić obietnicę!|Pamiętasz umowę o osłonie?|Stań za mną, zatrzymam cios.|Nie narażę się dla ciebie.|Chowaj się za szerszą połową tarczy.|Zmieniamy się przy następnym ciosie.',
      'Blood! Time to keep our promise!|Remember the cover deal?|Behind me. I’ll take the hit.|Won’t risk my neck for you.|Hide behind the wider half of the shield.|Swap on the next hit.'],
    lesson:[
      'Są sidła! Pora na sprawdzian!|Teraz trzeba pokazać, czego nas uczą?|Zwolnijmy i przyjrzyjmy się płytom.|Samodzielnie sprawdzaj swoje teorie.|Przeskoczyć z zamkniętymi oczami?|Ty obserwuj podłogę, ja ściany.',
      'A trap! Time for our test!|Show what we’ve learned now?|Slow down and study the tiles.|Test your theories alone.|Jump with our eyes shut?|Watch the floor. I’ll take the walls.'],
    payment:[
      'Moneta! Mamy umowę.|A co z tym pierwszym groszem?|Weź. Zgodnie z umową.|Chyba się nie rozumiemy. To moje.|Policzmy, ile nas kosztował ten grosz.|Zostawmy to na wspólny posiłek.',
      'A coin! We had a deal.|What about that first copper?|Take it, as agreed.|You misunderstood. It’s mine.|Let’s count the cost of that copper.|Save it for a shared meal.'],
    combat:[
      'Wróg! Pokaż, ile warte jest słowo.|Pamiętasz naszą umowę na czas walki?|Razem. Na mój znak!|Nie dam się wciągnąć w ten bój.|Zaczynamy od złowrogich spojrzeń.|Jeden cios dla ciebie, jeden dla mnie.',
      'An enemy! Show what your word is worth.|Remember our battle pact?|Together. On my mark!|I won’t get dragged into this fight.|Start with menacing looks.|One blow for you, one for me.'],
    rest:[
      'Postój. Mamy zaległą rozmowę.|Znajdziesz chwilę, skoro odpoczywamy?|Tak. Odłóż torbę, usiądź obok.|Teraz chcę świętego spokoju.|Obiecuję słuchać przez sen.|Po jednym łyku i ruszamy.',
      'At rest. We owe each other a talk.|A moment while we rest?|Yes. Put down your pack. Sit with me.|All I want now is quiet.|I promise to listen in my sleep.|One sip each and we move.'],
    path:[
      'Kolejna sala. Czas na decyzję.|Widzisz już, dokąd pójść dalej?|Pójdziemy twoim śladem.|Tu kończy się nasza wspólna droga.|Mapa ma teraz dwa początki.|Ty przodem. Ja sprawdzę pobocze.',
      'Another room. Decision time.|Know where to go from here?|We’ll follow your tracks.|Our shared road ends here.|The map has two beginnings now.|You lead. I’ll check the sides.'],
    remedy:[
      'Trucizna! Pamiętasz umowę?|Masz teraz dla mnie odtrutkę?|Podaj rękę. Już pomagam.|Przecież wiesz, że dbam o siebie.|Pora podwinąć rękawy.|Tobie lek, mnie twoja osłona.',
      'Poison! Remember our pact?|Got an antidote for me now?|Give me your hand. I’ll help.|You know I look after myself.|Time to roll up my sleeves.|A cure for you, cover for me.']
  };
  // Each record concerns one person. Facts on a directed edge identify
  // who was helped or wronged even if the party order changes completely.
  function ydEchoKeep38(survivors,living) {
    if(run.tutorial||run.daily)return;
    const book=run.legacy38||={};
    for(const id of Object.keys(book))if(!living.has(id))delete book[id];
    for(const h of survivors) {
      const id=ydCoKey(h), old=book[id];
      const missed=(fl.deaths||[]).find(d=>d.knows?.has(h.id)&&
        (h.bond?.id===d.id||ydRelation38(h,byId(d.id)).like>35));
      const pact=h.echoVow38;
      book[id]={wave:run.wave,returns:(old?.returns||0)+1,
        lost:!!h.lostEver, ran:!!h.fleeing, hurt:h.hp<h.max*.6, grief:!!missed,
        vow:pact && living.has(pact.to)?{to:pact.to,key:pact.key,origin:pact.origin}:null};
      for(const b of survivors)if(h!==b){
        const r=ydRelation38(h,b);
        r.together=run.wave;
        if(h.bond?.id===b.id){
          r.origin=h.bond.type;r.role=h.bond.role;
          if(r.origin==='sibling'){
            r.kin=true;
            r.twin??=h.quirk===20||b.quirk===20||(h.id+b.id+run.wave)%3===0;
          }
        }
        if(!r.kin && ydCoLove(r))r.beloved=run.wave;
      }
    }
  }
  function ydEchoEnter38(crew) {
    const history=run.legacy38;
    if(!history)return;
    for(const a of crew)if(a.returning){
      const m=history[ydCoKey(a)];
      if(!m||m.wave>=run.wave)continue;
      if(!a.echoKnown38){
        a.echoKnown38=true;
        if(m.vow)a.echoVow38={...m.vow,room:a.room,after:fl.time+3};
      }
      for(const b of crew)if(b!==a&&b.returning&&!a.bond&&!b.bond){
        const r=run.relations38?.[ydCoEdge(a,b)],s=run.relations38?.[ydCoEdge(b,a)];
        if(!r?.origin||!s||r.together>=run.wave)continue;
        // Recreate with this wave's local IDs. Never reuse a previous
        // formation index and never break an existing nemesis bond.
        a.bond={id:b.id,type:r.origin,role:r.role};
        b.bond={id:a.id,type:r.origin,role:s.role};
      }
    }
  }
  const ydEchoPlans38={
    shield:'friends twins flame flight scar'.split(' '),
    lesson:'pupil cage first veteran'.split(' '),
    payment:'rivals purse corpse secret gift'.split(' '),
    combat:'teacher wager duel shame'.split(' '),
    rest:'parting potion soup truce grief'.split(' '),
    path:'sibling split lie lost home'.split(' '),
    remedy:['vial']
  };
  function ydEchoPaths38(a,b) {
    const previous=run.legacy38?.[ydCoKey(a)], now=run.wave;
    if(!a.returning||!previous||previous.wave>=now)return [];
    const r=ydRelation38(a,b), s=ydRelation38(b,a), past=r.together<now;
    const paths=[], add=(key,w=1)=>paths.push({a,b,key,w});
    if(past){
      if(r.kin)add(r.twin?'twins':'sibling',9);
      if(!r.kin&&(s.beloved||r.beloved))add(r.broken||s.broken?'parting':'flame',8);
      if(r.origin==='mentor')add(r.role==='mentor'?'teacher':'pupil',9);
      if(r.origin==='friend'||r.like>=35&&!r.kin)add('friends',4);
      if(r.origin==='rival'||r.like<=-25)add('rivals',4);
      for(const [cause,key] of Object.entries({rescue:'cage',aid:'potion',meal:'soup',first:'first',theft:'purse',body:'corpse',
        bet:'wager',fight:'duel',fled:'flight',split:'split',secret:'secret',lie:'lie',vial:'vial',peace:'truce',gift:'gift'})){
        const when=r.facts?.[cause];
        if(when&&when<now)add(key,cause==='vial'||cause==='rescue'?11:6);
      }
    }
    if(!paths.length){
      if(previous.lost)add('lost',3);
      if(previous.ran)add('shame',3);
      if(previous.hurt)add('scar',3);
      if(previous.grief)add('grief',6);
      if(previous.returns>=2)add('veteran',2);
      add('home');
    }
    return paths;
  }
  function ydEchoDue38(a,b) {
    const pact=a.echoVow38;
    if(!pact||pact.to!==ydCoKey(b)||fl.time<pact.after)return false;
    switch(pact.key) {
      case 'shield':return a.hurtAt>=pact.after||b.hurtAt>=pact.after||a.hp<a.max*.5||b.hp<b.max*.5;
      case 'lesson':return a.state==='disarm'||b.state==='disarm'||[...a.saw].some(t=>TRAPS[t])||a.felt?.size>0;
      case 'payment':return b.gold>0;
      case 'combat':return !!a.foe||!!b.foe;
      case 'rest':return a.state==='rest'||b.state==='rest'||fl.party.plan==='retreat'&&ydSafe38(a)&&ydSafe38(b);
      case 'path':return a.room!==pact.room&&a.room>=0&&fl.rooms[a.room]?.kind==='room';
      case 'remedy':return statusOn(a,'poison')&&b.type==='alchemist'&&b.mana>=18;
      default:return false;
    }
  }
  function ydEchoEffect38(a,b,key,k) {
    const good=k===0, bad=k===1, comic=k===2, deal=k===3, P=fl.party;
    const task=Object.keys(ydEchoPlans38).find(id=>ydEchoPlans38[id].includes(key));
    const category=task||key, r=ydRelation38(a,b), s=ydRelation38(b,a);
    const caring=good||deal;
    if(!task)a.echoVow38=null;
    if(deal&&task){
      const reverse=['gift','pupil','potion','soup','cage','teacher','wager'].includes(key);
      const giver=reverse?b:a, other=reverse?a:b;
      giver.echoVow38={key:task,to:ydCoKey(other),origin:key,room:giver.room,after:fl.time+5};
      ydCoStats('echoOffers38');
    }
    const shield=(target,by)=>{target.guard38={id:by.id,until:fl.time+10};};
    const plan=(h,goal)=>{h.echoPlan38={goal,until:fl.time+18};h.rethink38=true;};
    if(category==='shield'&&caring){
      if(key==='flame'&&!r.kin){s.broken=r.broken=false;r.beloved=s.beloved=run.wave;}
      if(!task||good){shield(a,b);if(key==='twins'||key==='friends'||deal)shield(b,a);}
      if(key==='scar')a.fear=Math.max(0,a.fear-5);
      if(key==='flight')s.debt=true;
    }
    if(category==='lesson'){
      if(caring){plan(b,'careful');if(key==='pupil'||key==='veteran'||!task)plan(a,'careful');}
      if(key==='cage'&&good)r.debt=false;
      if(key==='first'&&bad)a.revenge38=b.id;
      if(!task&&caring)for(const t of a.saw)if(TRAPS[t])b.saw.add(t);
    }
    if(category==='payment'){
      if(key==='payment'&&good&&b.gold>0){b.gold--;a.gold++;tacticalCue(b,'help');ydGesture38(a,'$',b);}
      if(key==='rivals'&&bad){b.rematch38=a.id;plan(b,'loot');}
      if(key==='purse'&&good)s.debt=true;
      if(key==='corpse'&&bad)P.strain38=clamp((P.strain38||0)+8,0,100);
      if(key==='secret'&&bad)(run.doubt38||={})[ydCoKey(b)]=run.wave+2;
      if(key==='gift'&&good){b.cover38={id:a.id,room:a.room,until:fl.time+24};}
    }
    if(category==='combat'){
      if(key==='duel'&&bad&&ydSafe38(a)&&ydSafe38(b))ydCoChallenge(a,b,false,false,true);
      if(key==='wager'&&good)a.rematch38=b.id;
      if(key==='teacher'&&good)b.mood.pride=Math.min(100,b.mood.pride+16);
      if(key==='shame'&&good)a.fear=Math.max(0,a.fear-10);
      if(!task&&caring){a.inspired38=fl.time+5;if(deal)b.inspired38=fl.time+5;}
    }
    if(category==='rest'){
      if(key==='parting'&&good){shield(a,b);r.broken=s.broken=false;}
      if(key==='potion'&&good)r.debt=true;
      if(key==='soup'&&good)plan(b,'rest');
      if(key==='grief'&&good){a.shakenUntil=0;b.cover38={id:a.id,room:b.room,until:fl.time+24};}
      if(key==='truce'&&good)P.strain38=Math.max(0,(P.strain38||0)-12);
      if(!task&&caring){for(const o of [a,b])o.stamina=Math.min(o.staminaMax,o.stamina+6);}
    }
    if(category==='path'){
      if(key==='sibling'&&good){a.fear=Math.max(0,a.fear-5);b.fear=Math.max(0,b.fear-5);}
      if(key==='lost'&&good)plan(b,'scout');
      if(key==='home'&&good)plan(a,'scout');
      if(key==='lie'&&good)s.trust=Math.max(s.trust,0);
      if((key==='split'||!task)&&bad)plan(b,'flank');
      if(!task&&caring){
        for(const t of a.saw)b.saw.add(t);
        if(a.course38)plan(b,a.course38.plan);
      }
    }
    if(category==='remedy'&&caring){
      if(!task&&b.mana>=18&&spendMana(b,18,'help')){
        ydNcAntidote(a);b.antT=10;
        if(deal)shield(b,a);
      }else if(good)b.cureHidden38=true;
    }
    if(comic){P.strain38=Math.max(0,(P.strain38||0)-7);a.mood.anger=Math.max(0,a.mood.anger-8);}
    if(good && ['rivals','first','lie','duel','vial','split','truce'].includes(key)){
      if(a.offended38?.id===b.id)a.offended38=null;
      if(b.offended38?.id===a.id)b.offended38=null;
    }
    const why=bad?'insult':comic?'joke':good?'peace':'pact';
    ydCoShift(a,b,[12,-13,5,3][k],[17,-16,3,7][k],why,true);
    ydCoShift(b,a,[9,-4,4,3][k],[7,-6,2,4][k],why,true);
    if(!task)ydCoStats('echoSettled38');
  }
  function ydEchoReady382(a,b,key,k){
    if(fl.party.duel38||fl.party.council||fl.fearless||a.crystal||b.crystal||a.fleeing||b.fleeing||
       panicking(a)||panicking(b)||caged(a)||caged(b)||!canHear(a,b)||hdist(a,b)>4)return false;
    if(key==='payment'&&k===0)return ydEchoDue38(a,b)&&ydGive382(b,a);
    if(key==='remedy'&&(k===0||k===3))return ydEchoDue38(a,b)&&ydHands382(a,b);
    return true;
  }
  function ydEchoReply382(s){
    const {a,b,echo382:key,ending:k}=s;
    a.echoSaid38=true;
    if(b.echoKnown38&&ydRelation38(a,b).together<run.wave)b.echoSaid38=true;
    ydEchoEffect38(a,b,key,k);
    fl.party.echoAt38=fl.time+7;fl.party.chatAt38=fl.time+8;ydCoStats('echoScenes38');
  }
  function ydEchoTick38(crew) {
    const P=fl.party;
    if(fl.scene38||fl.time<2.5||fl.time<fl.breath38||fl.fearless||P.council||P.duel38||P.echoAt38>fl.time||!run.legacy38)return;
    const options=[], follow=[];
    for(const a of crew){
      if(!a.echoKnown38||a.crystal||a.fleeing||panicking(a)||caged(a)||a.bubble?.until>fl.time)continue;
      const pairExpected=run.next?.some(o=>o.returning&&o.person38!==ydCoKey(a)&&
        run.relations38?.[ydCoKey(a)+':'+o.person38]?.together<run.wave);
      for(const b of crew)if(a!==b&&!b.crystal&&!panicking(b)&&!caged(b)&&canHear(a,b)&&hdist(a,b)<=4&&!(b.bubble?.until>fl.time)){
        if(ydEchoDue38(a,b))follow.push({a,b,key:a.echoVow38.key,w:20});
        if(!a.echoSaid38&&!a.echoVow38&&(!pairExpected||ydRelation38(a,b).together<run.wave||fl.time>18)){
          options.push(...ydEchoPaths38(a,b));
        }
      }
    }
    const pool=follow.length?follow:options;
    while(pool.length){
      const row=ydPick38(pool,x=>x.w);
      pool.splice(pool.indexOf(row),1);
      const {a,b,key}=row, id='echo.'+key, r=ydRelation38(b,a), lines=L(...ydEchoBook38[key]).split('|');
      const tilt=(r.like+r.trust)/24;
      const k=ydEnding38(id,[Math.max(.5,4+tilt+(ydCoNature(b)==='loyal'?4:0)),Math.max(.4,2-tilt+b.mood.anger/16),
        ydCoNature(b)==='dramatic'?5:2,['greedy','careful'].includes(ydCoNature(b))?8:5]);
      if(k<0||!ydEchoReady382(a,b,key,k))continue;
      const start=a.fear>.25*a.courage||['coward','careful','tearful'].includes(ydCoNature(a))?1:0;
      const first=run.spoken38?.includes(lines[start])?lines[1-start]:lines[start];
      const wave=run.legacy38[ydCoKey(a)].wave;
      if(!ydScene38({a,b,key:id,kind:'party',title:a.nm[0]+L(' · wspomnienie z fali ',' · memory of wave ')+wave,
        icon:['🤝','☁','?','✦'][k],lines:[first,lines[2+k]],ending:k,calm:false,major:false}))return;
      if(follow.length){
        fl.scene38.focus38=L('Dawna obietnica','An old promise');
        fl.scene38.story38='echo.'+key+'.'+a.id+'.'+b.id;
      }
      fl.scene38.echo382=key;
      if(key==='payment'||key==='remedy')ydPauseHands382(fl.scene38);
      break;
    }
  }
