  /* Score for the Office of the Overlord. Time is counted in sixteenth notes.
     A and B have one conductor and exactly the same written melody. */
  const M_SCENES=['title','office','A','B'];
  const MUS={timer:0,bus:null,g:{},step:0,bpm:120,next:0,want:null,clock:null,cache:new Map(),gain:-1};
  const mhz=n=>440*Math.pow(2,(n-69)/12);
  const ydParts={
    // Bass and close voicings. The raised 7th in the dominant resolves to D.
    d:[38,53,57,62,64], db:[37,52,55,57,61],f:[41,53,57,60,64],bb:[34,53,57,58,62],
    g:[31,50,53,58,62],a:[33,52,55,57,61],sus:[33,52,55,57,62],c:[36,52,55,58,60],
    e:[40,50,55,58,64],b:[35,50,53,56,59],eb:[39,51,55,58,62],da:[33,53,57,62,65],
    gm:[43,53,58,62,67],cm:[36,51,55,60,62],fa:[33,52,53,57,60],bf:[41,50,53,58,62]
  };
  // Each pair is a MIDI note (zero for a rest) and its duration. Small silences
  // separate the brass calls. The office answers the opening leap in miniature.
  const ydScores={
    title:{bpm:108,bar:16,chords:'d bb gm a d f e a bb c f da gm eb sus a d db bb a gm bb sus a',lines:[
      '62 3 0 1 69 5 70 1 69 2 65 4','62 6 65 2 69 3 67 1 65 2 62 2',
      '67 3 0 1 74 5 76 1 74 2 70 4','69 8 0 2 64 2 67 2 61 2',
      '62 3 65 1 69 4 74 6 73 2','72 4 69 3 67 1 65 4 60 2 65 2',
      '64 3 62 1 64 4 70 3 69 1 67 4','64 6 61 2 57 4 0 4',
      '0 2 65 2 70 2 72 2 74 6 69 2','67 4 64 4 60 2 62 2 64 2 67 2',
      '69 7 70 1 72 4 69 2 65 2','62 8 0 2 69 2 65 2 64 2',
      '62 4 58 2 62 2 67 4 70 2 74 2','75 6 74 2 70 4 67 4',
      '69 4 74 4 76 3 77 1 76 2 74 2','73 8 69 3 0 1 57 2 61 2',
      '62 3 0 1 69 5 70 1 69 2 77 4','76 6 73 2 69 4 67 2 64 2',
      '65 3 0 1 70 4 74 3 76 1 77 4','76 6 73 2 69 4 64 2 67 2',
      '70 4 67 2 70 2 74 4 77 2 79 2','81 6 77 2 74 4 70 4',
      '69 3 74 1 76 4 74 6 69 2','73 4 69 3 67 1 64 3 0 1 57 2 61 2'
    ]},
    office:{bpm:98,bar:12,chords:'d d e a d bb a d gm c f bb e a d a d b gm bb f e sus a d db d bb gm eb a a',lines:[
      '0 2 57 1 58 1 57 2 53 3 50 1 0 2','0 2 53 2 57 2 62 3 61 1 62 2',
      '64 3 0 1 62 2 58 2 55 2 52 2','49 3 52 1 57 2 0 2 55 1 53 1 52 2',
      '0 2 57 1 58 1 57 2 65 3 62 1 0 2','0 2 62 2 65 2 69 3 68 1 69 2',
      '67 2 64 2 61 2 57 3 61 1 64 2','62 3 0 1 50 2 0 6',
      '58 3 62 1 67 2 0 2 65 2 62 2','60 2 64 2 67 2 70 4 67 2',
      '69 3 65 1 60 2 0 2 57 2 60 2','62 4 65 2 70 2 69 2 65 2',
      '64 2 62 2 58 2 55 4 52 2','0 2 61 1 62 1 61 2 69 2 67 2 64 2',
      '65 4 62 2 57 3 53 1 50 2','0 6 0 2 52 1 53 1 55 2',
      '57 2 62 2 65 2 69 3 65 1 62 2','59 2 62 2 65 2 68 3 65 1 62 2',
      '58 2 62 2 67 2 70 3 69 1 67 2','65 4 62 2 58 4 53 2',
      '0 2 57 2 60 2 65 4 64 2','0 2 55 2 58 2 64 4 62 2',
      '57 3 62 1 64 2 67 3 64 1 62 2','61 6 0 2 49 1 50 1 52 2',
      '0 2 57 1 58 1 57 2 53 3 50 1 0 2','0 2 52 2 55 2 61 2 64 2 67 2',
      '0 2 57 1 58 1 57 2 65 3 62 1 0 2','0 2 58 2 62 2 65 2 69 2 70 2',
      '67 2 62 2 58 2 55 3 58 1 62 2','63 3 62 1 58 2 55 4 51 2',
      '52 2 57 2 61 2 64 3 67 1 70 2','69 2 64 2 61 2 57 2 0 2 49 2'
    ]},
    dungeon:{bpm:124,bar:16,chords:'d bb gm a d f e a d bb gm a bb gm sus a f c d da bb f gm a d db d bb gm eb sus a',lines:[
      '0 2 69 3 65 1 62 2 64 3 65 1 69 4','70 4 69 2 65 2 62 4 0 2 60 2',
      '58 3 62 1 67 2 69 2 70 4 67 2 62 2','61 3 64 1 69 4 0 2 67 2 65 2 64 2',
      '0 2 69 3 65 1 62 2 64 3 65 1 74 4','72 4 69 2 67 2 65 4 60 2 65 2',
      '64 3 62 1 58 2 62 2 67 3 65 1 64 2 62 2','61 6 57 2 0 4 60 1 61 1 64 2',
      '62 3 69 1 74 4 0 2 72 2 69 2 65 2','70 4 65 2 62 2 58 4 62 2 65 2',
      '67 3 69 1 70 2 74 2 77 4 74 2 70 2','69 6 67 2 64 3 61 1 57 4',
      '58 3 65 1 70 4 69 2 65 2 62 2 65 2','67 4 70 4 74 3 72 1 70 4',
      '69 2 74 2 76 3 77 1 76 4 74 2 69 2','73 6 69 2 64 4 0 4',
      '0 4 60 2 65 2 69 6 67 2','64 3 67 1 72 4 70 2 67 2 64 2 60 2',
      '62 4 65 4 69 3 70 1 69 2 65 2','62 8 0 2 57 2 62 2 65 2',
      '70 4 69 2 65 2 62 4 58 2 62 2','65 4 69 2 72 2 77 4 76 2 72 2',
      '70 3 69 1 67 4 62 3 67 1 69 2 70 2','69 8 0 2 64 2 67 2 61 2',
      '62 2 69 3 65 1 62 2 64 3 65 1 69 4','73 4 69 2 67 2 64 4 0 2 61 2',
      '62 3 69 1 74 2 76 2 77 4 76 2 74 2','70 4 65 4 62 6 65 2',
      '67 3 69 1 70 2 74 2 79 4 77 2 74 2','75 4 74 2 70 2 67 4 63 2 67 2',
      '69 2 74 2 76 3 77 1 76 4 74 2 69 2','73 4 69 3 67 1 64 3 0 1 61 2 64 2'
    ]}
  };
  for(const s of Object.values(ydScores)){
    s.chords=s.chords.split(' ');
    s.tune=s.lines.map(line=>{
      const a=line.split(' ').map(Number),notes={};let step=0;
      for(let j=0;j<a.length;j+=2){
        if(a[j])notes[step]=[a[j],a[j+1]];
        step+=a[j+1];
      }
      if(step!==s.bar)throw Error('Score meter: '+line);
      return notes;
    });
  }
  // Short, quantised instrument samples. Use one wavetable per voice and
  // octave band. No worker, network, reverb convolution or external samples.
  const ydTimbres={
    // attack, decay, sustain, release and amplitudes of the harmonic partials
    horn:[.028,.105,.76,.14,[1,.68,.39,.27,.15,.13,.09,.04,.025]],
    fiddle:[.055,.13,.83,.26,[.94,.39,.29,.12,.17,.08,.08,.045,.02]],
    bassoon:[.013,.09,.66,.07,[1,.17,.68,.34,.12,.16,.09,.015]],
    reed:[.013,.12,.65,.16,[1,.075,.39,.17,.13,.034,.045]],
    pluck:[.003,.17,.10,.08,[1,.51,.21,.08,.2,.08,.04,.045,.06]],
    lute:[.004,.34,.13,.23,[1,.62,.22,.21,.17,.07,.07,.05]],
    glass:[.005,.34,.18,.38,[1,.51,.02,.28,0,.065,.09]],
    sub:[.006,.17,.42,.089,[1,.35,.17,.07,.04]],
    pulse:[.005,.12,.56,.11,[1,.36,-.18,-.21,.05,.16,.08,-.09,-.10,.05]],
    flute:[.029,.11,.84,.16,[1,.16,.07,.1,.015]]
  };
  function mInstrument(type,n){
    const drums=!ydTimbres[type],oct=drums?0:Math.floor(n/12);
    const key=type+oct;
    if(MUS.cache.has(key))return MUS.cache.get(key);
    const sr=22050,len=drums?Math.round(sr*({kick:.34,snare:.22,tick:.08,cym:.94,wood:.14,tom:.49}[type])):1024;
    const b=actx.createBuffer(1,len,sr),x=b.getChannelData(0),tau=2*Math.PI;
    let peak=.001,seed=43514,last=0;
    for(let i=0;i<len;i++){
      const t=i/sr;
      let v=0;
      if(drums){
        seed=(Math.imul(seed,1664525)+1013904223)>>>0;
        const noise=seed/2147483648-1,hp=noise-last;last=noise;
        if(type==='kick')v=Math.sin(tau*(49*t+2.25*(1-Math.exp(-77*t))))*Math.exp(-14*t)+.25*noise*Math.exp(-350*t);
        if(type==='snare')v=(noise*.57+hp*.19)*Math.exp(-23*t)+.55*Math.sin(tau*(170*t+.67*(1-Math.exp(-83*t))))*Math.exp(-34*t);
        if(type==='wood')v=(Math.sin(tau*672*t)+.56*Math.sin(tau*1103*t)+noise*.3)*Math.exp(-56*t);
        if(type==='cym'||type==='tick')v=(.6*hp+.13*noise)*Math.exp(-(type==='cym'?6:85)*t);
        if(type==='tom')v=(Math.sin(tau*(77*t+1.5*(1-Math.exp(-42*t))))+.3*Math.sin(tau*125*t))*Math.exp(-10*t)+.3*hp*Math.exp(-96*t);
      }else{
        const h=ydTimbres[type][4],p=tau*Math.floor(i/8)/128;
        for(let j=0;j<h.length&&mhz(oct*12+11)*(j+1)<9000;j++)v+=Math.sin((j+1)*p)*h[j];
      }
      x[i]=v;peak=Math.max(peak,Math.abs(v));
    }
    for(let i=0;i<len;i++)x[i]=Math.round(100*x[i]/peak)/100;
    MUS.cache.set(key,b);return b;
  }
  function mVoice(bus,type,n,t,len,vol,pan=0){
    const a=actx,v=ydTimbres[type],src=a.createBufferSource(),env=a.createGain(),g=env.gain;
    src.buffer=mInstrument(type,n);src.connect(env);
    const side=pan<0?'left':pan>0?'right':'mid';
    env.connect(bus[side]);
    if(v){
      const [attack,decay,sustain,release]=v,atk=Math.min(len*.48,attack),end=t+len;
      src.loop=true;
      const rate=mhz(n)*src.buffer.duration;
      src.playbackRate.setValueAtTime(rate*(type==='horn'?.983:1),t);
      if(type==='horn')src.playbackRate.linearRampToValueAtTime(rate,t+.038);
      if(len>.37&&['fiddle','flute','reed','horn','bassoon'].includes(type)){
        for(let z=.23,i=1;z<len;z+=.088,i=-i)src.playbackRate.linearRampToValueAtTime(rate*(1+i*.0048),t+z);
      }
      g.setValueAtTime(0,t);g.linearRampToValueAtTime(vol,t+atk);
      g.exponentialRampToValueAtTime(vol*sustain,Math.min(end,t+atk+decay));
      g.setValueAtTime(vol*sustain,end);g.exponentialRampToValueAtTime(.00001,end+release);
      src.start(t);src.stop(end+release+.005);
    }else{
      src.playbackRate.value=n||1;g.value=vol;src.start(t);
    }
  }
  function musicInit(){
    if(!actx||MUS.bus)return;
    const a=actx,master=MUS.bus=a.createGain();
    master.gain.value=0;
    const lp=a.createBiquadFilter();lp.type='lowpass';lp.frequency.value=6900;lp.Q.value=.25;
    // One quiet reflection instead of a separate delay for each channel.
    const echo=a.createDelay(.3),wet=a.createGain();echo.delayTime.value=.173;wet.gain.value=.128;
    master.connect(lp);lp.connect(a.destination);lp.connect(echo);echo.connect(wet);wet.connect(a.destination);
    for(const key of M_SCENES){
      const input=a.createGain();input.gain.value=0;input.connect(master);
      const send=side=>{
        if(!a.createStereoPanner)return input;
        const p=a.createStereoPanner();p.pan.value=side;p.connect(input);return p;
      };
      MUS.g[key]={gain:input.gain,mid:input,left:send(-.34),right:send(.34)};
    }
  }
  function mStep(step,t,clock=MUS.clock){
    const score=ydScores[clock],beat=step%score.bar,bar=Math.floor(step/score.bar)%score.tune.length;
    const q=15/score.bpm,c=ydParts[score.chords[bar]],lead=score.tune[bar][beat];
    const [root,lo,mid,hi,top]=c;
    const b8=bar%8,dance=bar>=8&&bar<16,ending=b8===7;
    const play=(lane,type,n,dur,level,pan=0,shift=0)=>mVoice(MUS.g[lane],type,n,t+shift,dur*q,level,pan);
    const hit=(lane,type,level,rate=1,pan=0,shift=0)=>play(lane,type,rate,0,level,pan,shift);
    if(clock==='title'){
      const note=(...a)=>play('title',...a),drum=(...a)=>hit('title',...a);
      const reprise=bar>=16;
      if(lead){
        note(dance?'flute':'horn',lead[0],lead[1]*.925,dance?.158:.198);
        if(reprise||(!dance&&lead[1]>=4))note('pulse',lead[0]-12,lead[1]*.83,.061,1,.016);
        if(dance&&lead[1]>=4)note('glass',lead[0]+12,3,.047,1);
      }
      if(!beat){
        [lo,mid,hi].forEach((n,j)=>note('fiddle',n,14.4,j===1?.049:.072,j-1,.015*j));
        if(!b8)drum('cym',.085,1,-1);
        if(!dance||bar>12)drum('tom',.215,.92);
        if(!dance)note('fiddle',root+12,9.3,.085,1,.034);
      }
      if([0,6,8,12,14].includes(beat)){
        note('sub',beat===6||beat===14?root+7:root,beat===0?5.3:1.55,beat===0?.178:.116);
        if(!dance||beat===6)note('pluck',beat===6?hi:lo,1.52,.083,-1);
      }
      if(beat%2===0&&(dance||bar>=4)){
        const seq=[lo,mid,hi,top,hi,mid,hi,mid];
        note('lute',seq[beat/2]+(dance?12:0),2.3,dance?.084:.057,1,.01);
      }
      if(!dance&&[0,8,14].includes(beat))drum('kick',.141);
      if(!dance&&(beat===4||beat===12))drum('snare',.118);
      if(!dance&&beat===11)drum('snare',.053,1.3,1,.012);
      if(!dance&&[3,6,11].includes(beat))note('fiddle',beat===6?mid:lo,1.2,.085,-1);
      if(reprise&&[4,12].includes(beat))note('horn',hi,2.7,.095,1,.016);
      if(ending&&beat>=12&&beat%2===0)drum('tom',.153,beat===12?1.47:1.13,1);
      if(reprise&&beat%4===2)drum('tick',.04,1,1);
      return;
    }
    if(clock==='office'){
      const note=(...a)=>play('office',...a),drum=(...a)=>hit('office',...a);
      const skip=beat%3===2?.014:0,turn=bar>=16&&bar<24;
      if(lead){
        const high=dance||turn;
        note(high?'reed':'bassoon',lead[0]+(turn?12:0),lead[1]*(high?.84:.68),high?.130:.153,0,skip);
        if(beat===2&&bar%2===0)note('glass',lead[0]+12,1.6,.044,1,.03);
      }
      if(beat===0||beat===6){
        const n=beat===0?root:root+7;
        note('sub',n,2.4,.155);
        note('pluck',n+12,1.82,.095,-1);
        if(turn||!beat)drum('kick',.074,1.24);
      }
      if([2,4,8,10].includes(beat)&&!(ending&&beat>6)){
        const accent=beat%6===2;
        note('pluck',accent?mid:lo,1.05,accent?.085:.053,-1,skip);
        note('pluck',accent?hi:top,.92,accent?.081:.051,1,skip+.009);
        if(accent)drum('tick',.028,1.22,1,skip);
      }
      if((bar%4===1&&beat===10)||(ending&&[6,9,10].includes(beat)))
        drum('wood',.066,beat===10?.79:1.14,1);
      if(beat>=6&&bar%4===3&&beat%2===0)note('glass',[hi,top,mid][(beat-6)/2]+12,1.6,.063,1);
      if(turn&&beat===0)note('fiddle',mid,8,.048,-1);
      if(beat===10&&bar%4===0)drum('wood',.044,1.42,1);
      if(!turn&&bar%4===2&&beat===6)note('flute',hi+12,3,.047,1);
      return;
    }
    // Both dungeon layers run even while one is silent. The gain crossfade
    // can begin between any two notes, including in the middle of a sustain.
    const still=(...a)=>play('A',...a),war=(...a)=>play('B',...a);
    const breakBar=bar>=16&&bar<20,last=bar>=24;
    if(lead){
      const [n,d]=lead;
      still(dance?'flute':'reed',n,d*.88,.123);
      still('glass',n+12,d*.65,.033,1,.015);
      war(breakBar?'fiddle':'horn',n,d*.945,.204);
      war('pulse',n+(last?12:0),d*.84,last?.066:.091,1,.01);
      if(d>=4)war('fiddle',n-12,d,.093,-1,.012);
    }
    if(beat===0){
      [lo,mid,hi].forEach((n,j)=>{
        still('fiddle',n,12.4,.037,j-1);
        war('fiddle',n,14.3,.063,j-1);
      });
      if(!b8)hit('B','cym',.09,.92,-1);
    }
    if([0,3,6,8,12,14].includes(beat)){
      const n=root+([6,14].includes(beat)?7:beat===3?12:0);
      still('sub',n,beat===8?3:1.7,.105);
      war('sub',n,beat===8?3:1.7,.18);
      war('pulse',n+12,1.36,.069,-1);
    }
    if(beat%2===0){
      const n=[lo,mid,hi,top,hi,mid,lo,mid][beat/2];
      still('lute',n+((bar%4===2||breakBar)?12:0),2.25,beat%4===0?.081:.061,-1,.008);
      if(!breakBar){
        war('pluck',n+12,1.55,.085,1);
        hit('B','tick',beat%4?.049:.028,beat%4?1.08:.95,1);
      }
    }
    if(beat===0||beat===8)hit('A','kick',.067,1.16);
    if(beat===4||beat===12){
      hit('A','wood',.038,.78,-1);
      hit('B','snare',breakBar?.083:.182);
      if(!breakBar)hit('B','snare',.082,1.15,-1,.026);
    }
    if([0,6,8,14].includes(beat))hit('B','kick',.221);
    if(!breakBar){
      if(beat===7||beat===15)hit('B','snare',.066,1.34,1);
      if(beat===2||beat===10)hit('B','tom',.081,1.52,-1);
      if([0,3,6,8,11,14].includes(beat))war('fiddle',beat%8===3?mid:lo,1.45,.113,-1);
      if(dance||last){
        if([0,4,8,12].includes(beat))war('flute',[hi,top,mid,hi][beat/4]+12,3.8,.061,1,.02);
      }
    }
    if((beat===3||beat===11)&&!breakBar){
      war('horn',lo,1.5,.086,-1);
      war('horn',mid,1.5,.064,1);
      hit('B','tom',.117,beat===3?1.26:1.05);
    }
    if(ending&&beat>=12){
      hit('B',beat%2?'snare':'tom',.079+(beat-12)*.013,1.4-(beat-12)*.16,beat%2?1:-1);
      if(beat%2===0)still('glass',beat===12?top+12:hi+12,1.5,.053,1);
    }
  }
  function musicWant(){
    if(!ydLaunched&&modalKind==='start')return 'title';
    if(!userStarted||!fl||modalKind==='start')return 'office';
    return fl.phase==='raid'&&!paused&&!fl.finishing?'B':'A';
  }
  function mScene(want,now){
    const clock=want==='A'||want==='B'?'dungeon':want,different=MUS.clock!==clock;
    if(different){
      MUS.clock=clock;MUS.bpm=ydScores[clock].bpm;MUS.step=0;MUS.next=now+.04;
    }
    for(const lane of M_SCENES){
      const g=MUS.g[lane].gain;
      g.cancelScheduledValues(now);g.setValueAtTime(g.value,now);
      g.linearRampToValueAtTime(lane===want?1:0,now+(!MUS.want ? .09 : different ? .34 : 120/MUS.bpm));
    }
    MUS.want=want;
  }
  function musicTick(){
    if(!actx||!MUS.bus)return;
    const want=musicWant(),now=actx.currentTime;
    const volume=document.getElementById('yd-archive-player')?0:(S.music||0)*.71;
    if(volume!==MUS.gain){
      MUS.gain=volume;
      MUS.bus.gain.setTargetAtTime(volume,now,.038);
    }
    if(!volume)return;
    if(MUS.want!==want)mScene(want,now);
    if(MUS.next<now-.06)MUS.next=now+.04;
    const s=ydScores[MUS.clock];
    while(MUS.next<now+.22){
      mStep(MUS.step,MUS.next);
      MUS.step=(MUS.step+1)%(s.bar*s.tune.length);MUS.next+=15/MUS.bpm;
    }
  }
  function musicStart(){
    if(document.hidden||!(S.music>0))return;
    try{
      if(!actx)actx=new (window.AudioContext||window.webkitAudioContext)();
      if(actx.state==='suspended')actx.resume();
      if(MUS.timer)return;
      musicInit();musicTick();
      MUS.timer=setInterval(()=>{
        if(document.hidden)return;
        musicTick();
        if(!(S.music>0)){clearInterval(MUS.timer);MUS.timer=0}
      },60);
    }catch(_){}
  }
  for(const type of ['pointerdown','keydown'])document.addEventListener(type,musicStart,{capture:true});
  document.addEventListener('visibilitychange',()=>{
    if(!actx)return;
    if(document.hidden){
      clearInterval(MUS.timer);MUS.timer=0;
      actx.suspend().catch(()=>{});
    }else if(S.music>0)musicStart();
  });
