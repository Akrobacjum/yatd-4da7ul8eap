  // Short, hand-scored samples. The pitch envelope, pulse width and stepped
  // noise borrow from handheld sound chips. No media fetches or gameplay RNG.
  const ydEffects=(()=>{
    const rate=22050;
    // [wave, onset ms, duration ms, level, initial Hz, final Hz, attack ms].
    const tri=(f,d,g=.4,t=0,end=f,a=2)=>[0,t,d,g,f,end,a];
    const bell=(f,d,g=.4,t=0,end=f,a=2)=>[1,t,d,g,f,end,a];
    const pulse=(f,d,g=.24,t=0,end=f,a=2)=>[2,t,d,g,f,end,a];
    const air=(f,d,g=.4,t=0,end=f,a=2)=>[3,t,d,g,f,end,a];
    const thud=(f=200,t=0,d=176)=>[bell(f,d,.82,t,48),tri(f*1.72,d*.6,.34,t+3,75),air(2800,32,.34,t,700)];
    const chime=(f,t=0,d=430)=>[bell(f,d,.54,t),bell(f*2.013,d*.7,.19,t+3),bell(f*3.16,d*.3,.1,t),air(4000,18,.2,t)];
    const coin=(f,t=0)=>[tri(f,130,.4,t),bell(1.48*f,170,.26,t+9),air(5500,21,.29,t)];
    const scrape=(f,t=0,d=152)=>[air(f,d,.55,t,f*.32,12),air(f*.24,d*.66,.32,t+17,f*.85,14)];
    const click=(f=780,t=0)=>[tri(f,44,.53,t,f*.36),air(6100,28,.44,t)];
    const roll=(notes,spacing=68,d=180)=>notes.map((f,i)=>tri(f,d,.44,i*spacing));
    const bellows=(f,d)=>[tri(f,d,.42,0,f*.49,30),bell(f*1.51,d,.49,18,f*.75,55),air(730,d,.18,0,1800,50)];
    const sounds={
      // Short taps for manual timing. The cue, window and result have
      // different contours even on a mono phone speaker.
      warn:[tri(587,99,.58),tri(880,118,.5,62)],
      go:[pulse(1175,48,.25),bell(1760,62,.32)],
      crit:[...thud(244),...roll([587,880,1175],37,157),...chime(1760,110,310)],
      ok:[...click(740),tri(587,126,.38,24,659)],
      miss:[pulse(259,89,.28,0,168),tri(170,196,.5,68,73),air(740,133,.25)],
      // Material transients, springs and impacts. A second contact lives
      // inside the same sample, never a delayed timer or another live node.
      spikes:[...click(1480),...scrape(4600,14,92),tri(1420,87,.43,13,195),...thud(223,70,94)],
      web:[tri(135,154,.49,0,460),tri(302,185,.46,78,97),air(3600,95,.29,39)],
      trapdoor:[...click(432),...click(311,29),air(1500,265,.43,50,149),...thud(183,153,227)],
      cage:[...scrape(1900),...click(410,20),...chime(526,93,207),...thud(270,95,117)],
      arrows:[pulse(743,48,.21,0,216),...scrape(7200,10,122),bell(1601,81,.24,39,416),...click(307,106)],
      fire:[...scrape(5600,0,371),air(472,320,.82,8,1830,41),tri(135,227,.29,17,68)],
      portrait:[...bellows(440,334),bell(698,351,.28,24,622,37)],
      gate:[...thud(160),...scrape(1590,70,240),...thud(208,161),...click(773,180)],
      powder:[air(7900,36,.55),...thud(326,28,420),...scrape(5500,30,351),air(670,405,.55,56,123),...click(208,216)],
      mimic:[...click(673),...scrape(1860,15,104),...click(283,72),...thud(177,88,112),...coin(988,197)],
      eyes:[bell(370,337,.46,0,740,42),tri(392,320,.3,23,784,63),bell(1108,124,.2,189,1479)],
      bones:[...click(580),...click(387,46),...click(709,73),...click(402,145),...click(547,174)],
      mirror:[...chime(1397,0,300),...chime(932,43,222),...scrape(7500,46,164),tri(2300,137,.16,158,541)],
      creak:[air(890,356,.55,0,403,28),pulse(172,146,.21,12,201,23),tri(224,213,.4,119,123,18)],
      coffin:[...scrape(870,0,347),tri(141,241,.45,10,73),...thud(151,258,205)],
      musicbox:[...chime(880,0,315),...chime(1047,124,305),...chime(698,222,412)],
      pendulum:[...scrape(6200,0,214),tri(932,185,.5,0,110,49),...chime(438,132,147)],
      snare:[...click(1060),...click(640,27),pulse(386,117,.25,48,152),...chime(932,65,194)],
      miasma:[air(2800,390,.48,0,590,63),bell(298,128,.29,81,504),bell(218,160,.28,189,340)],
      oilslick:[air(1600,220,.41,0,830),bell(232,84,.58,10,498),bell(144,112,.51,98,299)],
      bolt:[pulse(1470,105,.24,0,146),air(8100,109,.42),pulse(1020,98,.37,46,108),...thud(345,94,105)],
      flood:[...scrape(3080,0,346),air(475,343,.57,9,220),bell(390,85,.28,203,862),bell(465,74,.24,262,1033)],
      bell:[...chime(440,0,714),bell(217,703,.39,15),bell(1162,363,.21,7)],
      falsedoor:[...click(219),...scrape(2260,7,166),tri(262,174,.4,60,131),tri(175,161,.3,173,110)],
      tar:[...scrape(1280,0,194),bell(114,148,.59,0,196),tri(199,109,.4,113,88)],
      alarmplate:[...click(230),...chime(740,39,281),...chime(740,196,335)],
      returngate:[...scrape(1320,0,213),...click(812,39),...click(688,84),...thud(249,125),...chime(392,138,264)],
      knobless:[...click(587),...click(505,83),...scrape(1980,0,124),...click(442,169),tri(196,142,.3,176,151)],
      weepdoll:[tri(698,214,.34,0,554,49),tri(587,247,.33,163,440,37),air(3300,133,.14,71,1900,37),...chime(1397,318,190)],
      frostbreath:[air(5200,413,.52,0,1500,57),...coin(1760,91),...chime(2093,166,297),tri(247,235,.25,24,139,41)],
      stormjar:[...coin(1175),pulse(1760,92,.26,31,196),air(8600,127,.44,37),pulse(1310,76,.3,103,122),...thud(311,118,136)],
      pushfloor:[...click(361),...scrape(1050,16,137),air(980,171,.47,38,310),...thud(236,58,143),...click(613,207)],
      boulder:[...click(289),...thud(131,37,337),...thud(163,184,190),...scrape(760,52,338),air(410,329,.51,66,168)],
      junkheap:[...click(691),...scrape(2380,8,173),...coin(831,58),...click(417,102),...thud(204,121,142),...chime(622,161,166)],
      // Monsters are heard through their equipment and movement only.
      bellkeeper:[...chime(294,0,650),...chime(587,152,470),bell(145,691,.42,2)],
      tracker:[...scrape(3070,0,93),...click(360,12),...click(550,58),...thud(278,84,119)],
      goblin:[...click(655),...chime(1320,8,110),...click(818,79),...chime(998,83,133)],
      archer:[tri(392,77,.53,0,117),...scrape(7170,35,104),...thud(307,127,99)],
      spider:[air(7500,57,.44),...click(928,42),...click(1178,65),tri(622,123,.31,90,177)],
      ogre:[...scrape(920,0,165),...thud(170,93,373),air(1230,197,.45,97,163),...click(173,226)],
      shaman:[...roll([294,440,523,659],43),bell(220,380,.45,31,293,33)],
      ghost:[bell(415,387,.48,0,830,74),bell(587,430,.39,20,311,51),air(1190,346,.18,0,360,35)],
      shade:[...bellows(311,281),...scrape(5250,15,132)],
      bats:[...scrape(3000,0,77),...scrape(4800,56,74),...scrape(1900,123,94),...scrape(2340,202,92)],
      skeleton:[...click(371),...click(550,51),tri(1244,93,.42,30,149),...click(411,132)],
      zombie:[...scrape(653,0,233),...thud(176,117,166),...scrape(1900,146,87)],
      lich:[...chime(415,0,421),...roll([740,587,494,311],49),pulse(148,264,.13,40,87,28)],
      imp:[tri(221,72,.46,0,1020),air(5230,139,.31,25),tri(813,130,.36,73,272)],
      hound:[...scrape(2326,0,104),...click(481,29),...thud(280,54,112)],
      siren:[bell(523,409,.44,0,587,47),bell(784,359,.4,30,880,38),...chime(1175,105,326)],
      demon:[air(1890,330,.7,0,511,36),...thud(178,27,294),pulse(98,239,.17,69,55)],
      sapper:[...click(440),...click(716,81),...scrape(4930,97,112),...chime(1175,142,180)],
      warlord:[...thud(267,0,150),...thud(271,112,148),pulse(293,254,.18,152,220)],
      rats:[...click(780),...scrape(4200,18,93),...click(483,63),...click(814,110),...scrape(2391,119,82)],
      jailer:[...chime(784,0,144),...coin(1175,39),...chime(622,88,175),...scrape(1910,104,133),...thud(208,166,98)],
      mourner:[bell(233,513,.44,0,220,67),tri(466,357,.24,48,415,71),bell(699,267,.17,191,622,49)],
      jelly:[bell(174,137,.6,0,415,14),air(940,189,.4,17,330),bell(261,109,.47,95,131),bell(139,151,.41,161,262)],
      slaggolem:[...thud(147,0,229),...scrape(1180,11,216),air(5900,233,.29,87,1740,31),...click(276,173)],
      hoarder:[...coin(988),...scrape(3420,28,118),...coin(1397,81),...click(501,133),...coin(784,166)],
      mara:[...bellows(247,419),bell(370,367,.31,41,185,83),tri(740,221,.16,157,392,59)],
      bridgetroll:[...thud(158,0,241),tri(123,227,.48,31,87,29),...coin(880,157),...coin(1047,228)],
      // Combinations have their own sting rather than replaying both traps.
      steam:[air(7250,326,.48,0,1210,22),bell(442,176,.3,17,1171)],
      frost:[...coin(1568),...chime(2093,55,274),...chime(1318,115,287)],
      shatter:[...scrape(8600,0,148),...coin(1865),...coin(1319,42),...coin(1568,85),...click(799,155)],
      shock:[air(8510,144,.48),pulse(1976,54,.31,0,440),pulse(1200,115,.27,48,137)],
      seep:[bell(157,93,.53,0,378),bell(191,133,.38,70,635),...scrape(1530,94,114)],
      discord:[tri(369,223,.36,0,277),tri(392,224,.37,13,196),...chime(739,113,194)],
      outbreak:[air(812,259,.65,0,1624),...roll([196,233,196,147],39,130)],
      blaze:[...scrape(5310,0,260),tri(131,171,.47,0,294),...thud(167,97,233)],
      detonate:[...thud(384,0,358),...scrape(3340,9,343),...thud(204,93,264)],
      spark:[pulse(1630,71,.3,0,618),...scrape(5120,46,231),tri(262,149,.33,58,523)],
      webfire:[air(3310,287,.44,0,690),...click(1911,37),...click(1530,83),...click(2207,136),...thud(171,102,190)],
      cornered:[bell(196,381,.42,0,587),tri(311,203,.29,64,208),...chime(622,118,171)],
      frenzy:[...thud(139,0,212),tri(178,241,.41,37,97),...scrape(1270,73,184)],
      rise:[...scrape(920,0,260),...click(338,119),...roll([110,147,220],69,203)],
      // Dungeon work, gestures, spoils and the campaign's turning points.
      build:[...click(253),...thud(216,32,115),...click(610,78)],
      enlist:[...scrape(1550,0,120),...thud(279,50,102),tri(392,158,.38,91,440)],
      improve:[...click(310),...chime(880,31,182),...chime(1319,131,256)],
      unlock:[...click(332),...click(777,79),...roll([440,587,880],62),...chime(1175,197,362)],
      construct:[...thud(225),...thud(277,138),...chime(659,203,281),...chime(880,282,312)],
      card:[...scrape(4500,0,114),...scrape(6615,47,98),...coin(1047,101)],
      coin:[...coin(1319),...coin(1760,69)],
      treasure:[...click(478),...coin(1175,62),...coin(1568,101),...coin(1760,157)],
      chain:[...roll([392,587,784],49,122),...coin(1175,125)],
      strike:[...scrape(3700,0,88),...thud(277,35,109)],
      guard:[...chime(589,7,167),...click(329),tri(116,98,.52,8,64)],
      evade:[...scrape(4610,0,132),tri(473,117,.21,0,707,17)],
      spell:[bell(392,193,.47,0,784),bell(587,219,.34,31,1175),...chime(1319,89,189)],
      toss:[...scrape(3800,0,123),tri(898,119,.21,10,271,17)],
      drink:[...click(870),bell(503,72,.43,37,901),bell(316,94,.54,124,621)],
      pick:[...click(934),...click(531,124),...click(733,181)],
      released:[...click(945),...click(460,22),...chime(659,87,140)],
      panic:[tri(440,107,.4,0,988),tri(987,202,.29,76,293),air(3800,174,.2,6)],
      fall:[...thud(177),...click(321,35),...scrape(2015,70,173),...click(522,139)],
      dust:[...thud(231,0,139),...scrape(2210,26,249),tri(302,161,.35,18,76)],
      boots:[...thud(299,0,75),air(3440,68,.4),...click(643,63)],
      march:[...thud(184),...thud(214,157),...roll([147,220,294],127,368),pulse(220,217,.16,261)],
      danger:[...thud(143,0,177),...thud(204,154,144),bell(294,401,.34,14,260,37)],
      breach:[...thud(196,0,157),...thud(239,110,123),...chime(622,111,312)],
      stolen:[...thud(165),...chime(1175,0,320),...chime(932,112,381),tri(622,536,.55,230,587),bell(147,537,.49,233)],
      relay:[...scrape(3912,0,118),...chime(1047,32,187),...chime(784,121,221)],
      saved:[bell(349,339,.51,0,698),...chime(880,98,249),...chime(1175,217,397),...chime(1760,323,295)],
      held:[...thud(175),...roll([294,349,440,587],83,248),...chime(880,260,359)],
      win:[...thud(215),...roll([294,440,587,698,880,1175],90,371),...chime(1760,488,508)],
      loss:[...scrape(2293,0,384),...roll([294,277,220,147],125,412),...thud(165,373,573)],
      hungry:[...thud(147),...thud(124,224,276),...thud(119,575,361),bell(294,971,.36,32,84,96)]
    };
    // Render on first use, then replay one mono buffer per event. The lookup
    // table is intentionally shared between percussion, glass and metal.
    const sine=Float32Array.from({length:2048},(_,n)=>Math.sin(Math.PI*n/1024));
    function bake(a,name){
      const parts=sounds[name];
      const duration=Math.max(...parts.map(p=>p[1]+p[2]))+48;
      const buffer=a.createBuffer(1,Math.ceil(rate*duration/1000),rate);
      const data=buffer.getChannelData(0);
      let seed=127;
      for(const ch of name)seed=Math.imul(seed,31)+ch.charCodeAt(0);
      for(const [wave,offset,ms,amp,hz,end,attack] of parts){
        const n=Math.floor(ms*rate/1000),start=Math.floor(offset*rate/1000);
        const rise=Math.ceil(attack*rate/1000),bend=(end/hz)**(1/n);
        let phase=1,step=hz/rate,value=0,filter=0;
        for(let i=0;i<n;i++){
          if(phase>=1){
            phase-=1;
            if(wave===3){
              seed=(Math.imul(seed,1664525)+1013904223)|0;
              value=seed/2147483648;
            }
          }
          if(wave===0)value=1-4*Math.abs(phase-.5);
          if(wave===1)value=sine[(phase*2048)|0];
          if(wave===2)value=phase<.25?1:-1/3;
          const tail=1-i/n;
          filter+=(value-filter)*(wave>=2?.56:1);
          data[start+i]+=filter*amp*(i<rise?i/rise:1)*tail*tail;
          phase+=step;step*=bend;
        }
      }
      // A restrained stone reflection, DC removal and ten-bit output. Keep
      // headroom even when several independent mechanisms land together.
      let peak=.6,dc=0;
      const delay=Math.round(rate*.043);
      for(let i=0;i<data.length;i++){
        const x=data[i]+(i>=delay?data[i-delay]*.115:0);
        dc+=(x-dc)*.014;
        data[i]=x-dc;peak=Math.max(peak,Math.abs(data[i]));
      }
      const k=.74/peak;
      for(let i=0;i<data.length;i++)data[i]=Math.round(512*data[i]*k)/512;
      return buffer;
    }
    const objectives=new Set(['stolen','saved','relay','danger','breach','march','held','win','loss','hungry']);
    const precise=new Set(['warn','go','ok','crit','miss']);
    const details=new Set(['strike','guard','evade','pick','drink','spell','panic','toss','dust','boots','coin']);
    const pitch=[1,.954,1.034,.982,1.06,.966,1.018];
    // A perfectly timed tap can share a frame with the go signal.
    const intervals=[.108,.047,.09,0,0];
    const levels=[.49,.78,.72,.90,1];
    let mixer;
    function open(a){
      if(mixer?.context===a)return mixer;
      const bus=a.createGain();bus.connect(a.destination);
      return mixer={context:a,bus,level:-1,bank:new Map(),active:[],until:new Map(),lane:[0,0,0,0,0],index:0};
    }
    function volume(amount) {
      if(!mixer||mixer.level===amount)return;
      const g=mixer.bus.gain,target=.43*amount;
      if(mixer.level<0)g.value=target;
      else g.setTargetAtTime(target,mixer.context.currentTime,.009);
      mixer.level=amount;
    }
    function play(a,name,critical=false,fast=false,at=a.currentTime){
      if(!Object.prototype.hasOwnProperty.call(sounds,name)||!(S.volume>0))return false;
      const m=open(a);
      volume(S.volume);
      const lane=objectives.has(name)?4:precise.has(name)?3:
        details.has(name)?0:ACTIVE[name]?1:2;
      if((m.until.get(name)||0)>at||m.lane[lane]>at)return false;
      // Preserve two slots for timing and the heart, even at 6x speed.
      const voices=m.active;
      for(let i=voices.length-1;i>=0;i--)if(voices[i]<=at)voices.splice(i,1);
      if(voices.length>=(lane>=3?8:lane===0?4:6))return false;
      const rush=fast&&lane<3;
      m.lane[lane]=at+intervals[lane]*(rush?2.45:1);
      const gate=name==='boots'?.32:lane===0?.285:lane===1?.108:lane===2?.165:lane===3?.052:.3;
      m.until.set(name,at+gate*(rush?1.8:1));
      let b=m.bank.get(name);
      if(!b){b=bake(a,name);m.bank.set(name,b)}
      const src=a.createBufferSource(),g=a.createGain();
      const detune=lane<2?pitch[m.index++%pitch.length]:1;
      src.playbackRate.value=critical?1.13:detune;
      src.buffer=b;
      g.gain.value=(name==='boots'?.32:levels[lane])*(rush?.58:1)*(critical?1.10:1);
      src.connect(g);g.connect(m.bus);
      src.start(at);
      voices.push(at+b.duration/src.playbackRate.value);
      return true;
    }
    // Handle a first touch even when the music slider is at zero. Never
    // spawn a separate AudioContext for a click, an animation or a preview.
    function unlock(){
      if(!(S.volume>0)||document.hidden)return;
      try{
        if(!actx)actx=new (window.AudioContext||window.webkitAudioContext)();
        if(actx.state==='suspended'||actx.state==='interrupted')actx.resume().catch(()=>{});
      }catch(_){}
    }
    document.addEventListener('pointerdown',unlock,{capture:true,passive:true});
    document.addEventListener('keydown',unlock,{capture:true});
    document.addEventListener('visibilitychange',()=>{
      if(!document.hidden&&actx&&!(S.music>0))unlock();
    });
    return {play,volume};
  })();
