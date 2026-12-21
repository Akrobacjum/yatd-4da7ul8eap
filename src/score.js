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
  // Eight-bar subjects. Named variations bring back the same line in a new
  // register and key with its own accompaniment. The last bar is a pickup
  // into bar one, so no release, timer restart or silent padding at the seam.
  function ydArrange(clock,subjects,order){
    const s=ydScores[clock],themes={...subjects},source=s.chords.split(' ');
    for(let i=0;i<s.lines.length;i+=8)
      themes[i/8]=[source.slice(i,i+8).join(' '),s.lines.slice(i,i+8)];
    s.chords=[];s.lines=[];s.motions=[];
    for(const [name,move,shift=0] of order){
      const [ch,text]=themes[name],harm=ch.split(' ');
      const lines=typeof text==='string'?text.trim().split(/\s*\|\s*/):text;
      if(lines.length!==8||harm.length!==8)throw Error('Score section '+name);
      for(let i=0;i<8;i++){
        const chord=ydParts[harm[i]].map(n=>n+shift);
        if(chord[0]<29)chord[0]+=12;
        s.chords.push(chord);
        s.motions.push(move);
        s.lines.push(lines[i].split(' ').map((v,j)=>j%2||v==='0'?v:Number(v)+shift).join(' '));
      }
    }
  }
  ydArrange('title',{
    crown:['d bb gm a d c bb a',`
      62 3 62 1 69 6 0 2 74 3 72 1 | 70 6 69 2 65 4 62 4 |
      67 3 67 1 70 4 74 4 79 4 | 76 8 73 4 69 2 67 2 |
      65 3 69 1 74 8 77 3 76 1 | 76 6 72 2 67 4 64 4 |
      65 2 70 2 74 4 77 4 74 2 70 2 | 69 6 73 2 76 4 0 2 61 2`],
    procession:['d da bb f gm d eb a',`
      69 6 65 2 62 3 64 1 65 4 | 69 4 74 4 77 4 76 2 74 2 |
      70 8 69 3 70 1 74 4 | 72 6 69 2 65 6 64 2 |
      62 3 58 1 55 4 62 4 67 4 | 69 6 65 2 62 2 65 2 69 2 74 2 |
      75 4 74 3 70 1 67 4 63 4 | 64 8 57 4 61 4`],
    chapel:['bb f cm gm eb bb e a',`
      0 4 62 6 60 2 58 4 | 57 8 60 4 65 4 |
      63 8 67 6 70 2 | 69 4 67 8 0 4 |
      0 2 58 2 63 8 67 4 | 65 6 62 2 58 8 |
      55 4 58 4 62 4 64 4 | 67 6 64 2 61 6 57 2`],
    ascent:['gm d bb c d eb sus a',`
      55 4 62 4 67 6 65 2 | 62 4 65 4 69 6 67 2 |
      65 4 70 4 74 6 72 2 | 67 4 72 4 76 6 74 2 |
      69 3 74 1 77 6 76 2 74 4 | 75 3 74 1 70 4 67 2 70 2 75 2 79 2 |
      81 8 79 2 77 2 76 2 74 2 | 73 8 69 3 67 1 64 2 61 2`],
    coronation:['d f gm bb eb gm sus a',`
      74 6 69 2 77 6 76 2 | 72 3 69 1 65 4 69 4 72 4 |
      74 4 70 2 74 2 79 4 77 2 74 2 | 70 8 65 2 70 2 74 2 77 2 |
      79 6 75 2 70 4 67 4 | 70 3 74 1 79 4 82 4 81 2 79 2 |
      76 6 74 2 69 4 64 4 | 61 8 57 3 0 1 57 2 61 2`]
  },[
    ['crown','royal'],[0,'march'],['procession','arc'],[1,'quiet'],
    ['chapel','chapel'],['ascent','rise'],['crown','arc',-5],['procession','quiet',-5],
    [0,'rise'],[2,'royal'],['ascent','march',2],['coronation','final']
  ]);
  ydArrange('office',{
    stamp:['gm d gm d eb bb e a',`
      0 2 62 2 58 2 55 2 0 1 57 1 58 2 | 57 4 53 2 50 2 0 4 |
      0 2 62 2 67 2 70 2 0 1 69 1 67 2 | 65 3 64 1 62 2 57 3 0 3 |
      58 2 63 3 67 1 70 3 67 1 63 2 | 62 2 58 2 53 2 50 2 53 2 58 2 |
      55 4 52 2 58 3 57 1 55 2 | 52 2 49 2 45 2 0 2 61 2 64 2`],
    ledger:['f c d fa bb f g a',`
      65 3 67 1 69 2 72 4 69 2 | 67 2 64 2 60 2 0 3 64 1 67 2 |
      69 2 65 2 62 2 57 3 60 1 62 2 | 60 6 57 4 53 2 |
      58 2 62 2 65 2 70 3 69 1 65 2 | 60 3 57 1 60 2 65 4 60 2 |
      62 2 58 2 55 2 0 2 53 1 55 1 58 2 | 57 6 0 2 64 1 62 1 61 2`],
    lunch:['d db c b bb fa gm a',`
      50 4 57 2 53 2 0 2 57 2 | 49 4 57 2 52 2 0 2 57 2 |
      48 4 55 2 52 2 0 2 55 2 | 47 4 53 2 50 2 0 2 53 2 |
      46 2 50 2 53 2 58 4 57 2 | 53 4 48 2 45 2 0 4 |
      55 1 57 1 58 2 62 2 67 2 65 2 62 2 | 61 3 64 1 67 2 69 3 0 3`],
    overtime:['bb gm e a d bb sus a',`
      65 2 0 2 62 2 58 4 53 2 | 55 3 57 1 58 2 62 2 67 2 70 2 |
      64 2 0 2 62 2 58 4 55 2 | 52 3 55 1 57 2 61 2 64 2 67 2 |
      65 2 69 2 74 2 72 2 69 2 65 2 | 62 4 65 2 58 3 57 1 53 2 |
      52 2 57 2 62 2 64 2 67 2 62 2 | 61 4 57 2 0 3 49 1 52 2`]
  },[
    [0,'desk'],['stamp','bustle'],[1,'duet'],['ledger','books'],
    ['lunch','lunch'],[2,'bells'],['overtime','bustle'],[3,'desk'],
    ['stamp','duet',5],[0,'books',5],['ledger','lunch',-5],['lunch','bustle',5],
    [1,'bells'],['overtime','books'],[2,'duet'],[3,'last']
  ]);
  ydArrange('dungeon',{
    grid:['d d bb a gm d e a',`
      0 2 62 2 69 1 0 1 65 2 64 4 0 2 62 2 | 57 3 60 1 62 4 0 2 69 2 65 2 64 2 |
      58 2 65 2 70 3 69 1 65 4 0 2 62 2 | 61 6 57 2 0 4 52 2 57 2 |
      0 2 62 2 67 1 0 1 70 2 69 4 67 2 62 2 | 65 2 64 2 62 4 57 4 0 2 53 2 |
      52 2 55 2 58 2 62 2 64 6 62 2 | 61 3 57 1 52 4 0 4 57 2 61 2`],
    cipher:['d c bb a g f e a',`
      69 2 65 1 62 1 0 2 65 2 69 4 74 4 | 72 2 67 1 64 1 0 2 67 2 72 4 70 4 |
      70 2 65 1 62 1 0 2 65 2 70 4 69 4 | 67 3 64 1 61 2 57 2 0 4 64 4 |
      67 2 62 1 58 1 0 2 62 2 67 4 70 4 | 69 2 65 1 60 1 0 2 65 2 69 4 72 4 |
      70 2 67 1 64 1 0 2 67 2 70 2 67 2 64 2 62 2 | 61 6 57 2 69 4 67 2 64 2`],
    vault:['gm d eb bb cm gm e a',`
      62 6 58 2 55 4 0 4 | 0 2 57 2 62 2 65 2 69 6 65 2 |
      67 4 63 3 62 1 58 6 55 2 | 53 8 0 4 58 2 62 2 |
      63 6 67 2 72 4 70 4 | 67 6 65 2 62 6 58 2 |
      64 4 62 2 58 2 55 4 52 4 | 57 8 61 3 64 1 67 2 64 2`],
    chase:['d f bb gm c d eb a',`
      62 2 69 2 65 2 69 2 74 3 72 1 69 4 | 65 2 72 2 69 2 72 2 77 4 76 2 72 2 |
      70 2 74 2 77 2 74 2 70 3 69 1 65 4 | 67 4 62 2 58 2 55 6 62 2 |
      64 2 67 2 70 2 67 2 72 3 70 1 67 4 | 65 2 69 2 74 2 69 2 77 4 74 2 69 2 |
      70 2 75 2 79 2 75 2 70 2 67 2 63 2 62 2 | 61 3 64 1 69 4 73 4 76 2 73 2`],
    retreat:['bb gm d c eb gm sus a',`
      70 6 69 2 65 4 62 4 | 58 4 62 4 67 4 70 2 69 2 |
      65 2 64 2 62 4 57 6 0 2 | 0 4 60 4 64 3 67 1 70 4 |
      67 8 63 2 62 2 58 4 | 55 4 58 4 62 3 65 1 67 4 |
      69 4 64 4 62 4 57 4 | 61 8 0 2 57 2 61 2 64 2`]
  },[
    ['grid','clock'],[0,'question'],['cipher','fugue'],[1,'reeds'],
    ['vault','quiet'],[2,'arc'],['chase','gallop'],[3,'surge'],
    ['grid','quiet',5],['vault','reeds',5],['cipher','question',-5],['retreat','arc',-5],
    [0,'clock'],['chase','fugue'],[1,'surge'],['retreat','home']
  ]);
  for(const s of Object.values(ydScores)){
    if(s.chords.length!==s.lines.length)throw Error('Chord count');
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
    viol:[.038,.14,.72,.24,[1,.43,.33,.32,.28,.18,.13,.09,.08,.056,.04,.05]],
    brass:[.018,.135,.79,.17,[.86,1,.62,.44,.28,.24,.155,.14,.085,.097,.06,.04]],
    clave:[.002,.14,.035,.05,[.93,.32,.17,.13,.06,.23,.17,.04,.09,.06,.025]],
    harp:[.005,.31,.095,.12,[1,.41,.13,.09,.06,.04,.04,.02]],
    pipe:[.056,.18,.91,.32,[1,.58,.01,.28,.04,.037,.005,.028]],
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
      src.playbackRate.setValueAtTime(rate*(type==='horn' ? .983:1),t);
      if(type==='horn')src.playbackRate.linearRampToValueAtTime(rate,t+.038);
      if(len>.37&&['fiddle','flute','reed','horn','bassoon','brass','viol'].includes(type)){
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
  // Leave room for effects while reducing the level jump between planning and a raid.
  const ydMixLevel={title:1,office:1.2,A:1.46,B:.92};
  function mStep(step,t,clock=MUS.clock){
    const score=ydScores[clock],beat=step%score.bar,bar=Math.floor(step/score.bar)%score.tune.length;
    const q=15/score.bpm,c=score.chords[bar],lead=score.tune[bar][beat];
    const [root,lo,mid,hi,top]=c;
    const b8=bar%8,move=score.motions[bar],ending=b8===7;
    const play=(lane,type,n,dur,level,pan=0,shift=0)=>mVoice(MUS.g[lane],type,n,t+shift,dur*q,level*ydMixLevel[lane],pan);
    const hit=(lane,type,level,rate=1,pan=0,shift=0)=>play(lane,type,rate,0,level,pan,shift);
    if(clock==='title'){
      const note=(...a)=>play('title',...a),drum=(...a)=>hit('title',...a);
      const solemn=move==='chapel',quiet=move==='quiet'||solemn;
      const royal=move==='royal'||move==='final',rise=move==='rise',arc=move==='arc';
      const grow=rise ? .57+.06*b8:1;
      if(lead){
        const [n,d]=lead;
        if(quiet){
          note(solemn?'pipe':'flute',n,d*.94,solemn ? .125:.156);
          if(!solemn)note('harp',n-12,Math.min(3,d),.071,-1,.014);
          if(d>=6)note('glass',n+12,3,.04,1);
        }else{
          note(arc?'viol':'horn',n,d*.954,.183);
          note(royal?'brass':'fiddle',n-12,d*.94,.109,-1,.02);
          if(royal||rise&&b8>=4)note('viol',n,d*.92,.082,1,.028);
          if(d>=3&&!arc)note('pulse',n+(royal?0:-12),d*.68,.043,1,.009);
        }
      }
      if(!beat){
        [lo,mid,hi].forEach((n,j)=>note(solemn?'pipe':'fiddle',n,14.4,j===1 ? .051:.064,j-1,.015*j));
        if(!b8&&!quiet)drum('cym',.105,.94,-1);
        if(!quiet){
          drum('tom',.233*grow,.87);
          note('viol',root+12,royal?12:7.6,.083,1,.026);
          if(royal){
            note('brass',lo,5.6,.095,-1,.025);
            note('horn',mid,5.65,.094,1,.038);
          }
        }
        if(solemn||royal)note('pipe',root,15.5,.087);
      }
      if(quiet){
        if(!beat||beat===8)note('sub',beat?root+7:root,6,.109);
        if(beat%2===0&&(!solemn||beat%4===0))
          note('harp',[lo,mid,hi,top,hi,mid,hi,mid][beat/2]+(solemn?0:12),3,.086,1,.01);
        if(ending&&beat>=12&&beat%2===0)drum('tom',.087,1.08,-1);
        return;
      }
      if([0,6,8,12,14].includes(beat)){
        note('sub',beat===6||beat===14?root+7:root,beat===0?5.8:1.75,beat===0 ? .178:.132);
        note('pluck',beat===6?hi:lo,1.69,.097,-1);
      }
      if(beat%2===0&&(!royal||b8>3)){
        const seq=rise?[lo,mid,hi,top,mid,hi,top,hi]:[hi,mid,lo,mid,hi,top,hi,mid];
        note('lute',seq[beat/2]+(arc?12:0),2.3,.062,1,.01);
      }
      const march=move==='march'||move==='final';
      if([0,8,14].includes(beat))drum('kick',.16*grow,.95);
      if(beat===4||beat===12)drum('snare',(march ? .166:.105)*grow,1.03);
      if(march&&[3,7,10,11,15].includes(beat))drum('snare',.063,beat===11?1.12:.9,1,.011);
      if(royal&&(beat===7||beat===11))drum('tom',.131,beat===7?1.48:1.17,-1);
      if([3,6,11].includes(beat))note('fiddle',beat===6?mid:lo,1.49,.088,-1);
      if(royal&&[6,8,12].includes(beat)){
        const answer=beat===8;
        note('brass',answer?mid:lo,answer?3.5:1.55,.102,-1,.014);
        note('horn',answer?hi:mid,answer?3.5:1.55,.096,1);
      }
      if(ending&&beat>=12&&beat%2===0)drum('tom',.164,beat===12?1.47:1.13,1);
      if(arc&&beat%4===2)drum('tick',.04,1,1);
      return;
    }
    if(clock==='office'){
      const note=(...a)=>play('office',...a),drum=(...a)=>hit('office',...a);
      const skip=beat%3===2 ? .014:0,bells=move==='bells',books=move==='books',duet=move==='duet';
      const lunch=move==='lunch',busy=move==='bustle';
      if(lead){
        const [n,d]=lead,high=duet&&beat>=6||books||bells;
        const voice=bells?'clave':books?'flute':high?'reed':'bassoon';
        note(voice,n+(bells&&n<65?12:0),d*(high ? .85:.7),high ? .131:.151,duet?beat>=6?1:-1:0,skip);
        if(busy&&d>=3)note('pluck',n+12,d*.69,.046,1,.015);
        if(beat===2&&bar%2===0)note('glass',n+12,1.6,.042,1,.03);
      }
      if(beat===0||beat===6){
        const n=beat===0?root:root+7;
        note('sub',n,lunch?4.7:2.4,.15);
        note(lunch?'harp':'pluck',n+12,1.82,.095,-1);
        if(bells||!beat&&!lunch)drum('kick',.074,1.24);
      }
      if((lunch?[4,10]:[2,4,8,10]).includes(beat)&&!(ending&&beat>6)){
        const accent=beat%6===2;
        note(books?'harp':'pluck',accent?mid:lo,1.15,accent ? .085:.053,-1,skip);
        note(books?'harp':'pluck',accent?hi:top,.92,accent ? .081:.051,1,skip+.009);
        if(accent)drum('tick',.028,1.22,1,skip);
      }
      if((bar%4===1&&beat===10)||(ending&&[6,9,10].includes(beat)))
        drum('wood',.066,beat===10 ? .79:1.14,1);
      if(beat>=6&&bar%4===3&&beat%2===0)note('glass',[hi,top,mid][(beat-6)/2]+12,1.6,.063,1);
      if((bells||books)&&beat===0)note('fiddle',mid,8,.048,-1);
      if(busy&&[1,5,7,11].includes(beat))note('clave',beat<6?mid:lo,1,.046,-1);
      if(duet&&beat===0)note('reed',hi+12,3,.046,1);
      if(duet&&beat===6)note('bassoon',lo,2,.079,-1);
      if(beat===10&&bar%4===0)drum('wood',.044,1.42,1);
      if(!bells&&bar%4===2&&beat===6)note('flute',hi+12,3,.047,1);
      return;
    }
    // A uses clipped pairs, a ticking offbeat and a reply across the stereo
    // field. B sustains the very same pitches over heavier martial rhythms.
    const still=(...a)=>play('A',...a),war=(...a)=>play('B',...a);
    const slow=move==='quiet'||move==='arc',home=move==='home'&&b8>3;
    const clockwork=move==='clock'||move==='question',fugue=move==='fugue';
    const surge=move==='surge'||move==='gallop';
    if(lead){
      const [n,d]=lead;
      still(slow?'harp':'clave',n,Math.min(d*.85,slow?3.7:2.15),.138);
      if(d>=3)still(move==='reeds'?'reed':'flute',n,d*.81,clockwork ? .034:.061,1,.022);
      if(fugue&&d>=2)still('pluck',n-12,1.36,.06,-1,.047);
      war(slow?'viol':'horn',n,d*.945,.192);
      war('pulse',n+(surge?12:0),d*.84,surge ? .056:.081,1,.01);
      if(d>=4)war('fiddle',n-12,d,.093,-1,.012);
    }
    if(!beat){
      [lo,mid,hi].forEach((n,j)=>{
        still('fiddle',n,slow?12.4:7.6,slow ? .038:.026,j-1);
        war('fiddle',n,14.3,.063,j-1);
      });
      if(!b8)hit('B','cym',.09,.92,-1);
    }
    if([0,3,6,8,12,14].includes(beat)){
      const n=root+([6,14].includes(beat)?7:beat===3?12:0);
      if(beat===0||beat===8||beat===6&&!slow||beat===14&&b8%2)
        still('sub',n,beat===0?4.15:beat===8?3:1.7,.109);
      war('sub',n,beat===8?3:1.7,.18);
      war('pulse',n+12,1.36,.069,-1);
    }
    // A question on 0,3,6. The answer starts on 8,10,13.
    const ask=slow?[0,6,10,13]:fugue?[0,2,5,8,11,13]:[0,3,6,8,10,13];
    const index=ask.indexOf(beat);
    if(index>=0){
      const notes=slow?[lo,hi,mid,top]:b8%2?[mid,lo,hi,mid,hi,lo]:[lo,mid,hi,top,hi,mid];
      still('harp',notes[index],slow?3.8:2.15,beat%4===0 ? .094:.071,beat<8?-1:1,.009);
    }
    if(beat===2||beat===10)hit('A','wood',slow ? .014:.029,beat===2 ? .62:.87,-1);
    if(beat%4===0&&!home&&!slow)hit('A','tick',beat%8===0 ? .033:.021,.73,1);
    if((clockwork||move==='reeds')&&b8%2&&beat===12)
      still('glass',mid+12,2.4,.048,1);
    if(beat%2===0&&!slow){
      const n=[lo,mid,hi,top,hi,mid,lo,mid][beat/2];
      war('pluck',n+12,1.55,.085,1);
      hit('B','tick',beat%4 ? .049:.028,beat%4?1.08:.95,1);
    }
    if(beat===4||beat===12){
      hit('B','snare',slow ? .083:.182);
      if(!slow)hit('B','snare',.082,1.15,-1,.026);
    }
    if([0,6,8,14].includes(beat))hit('B','kick',.221);
    if(!slow&&!home){
      if(beat===7||beat===15)hit('B','snare',.066,1.34,1);
      if(beat===2||beat===10)hit('B','tom',.081,1.52,-1);
      if([0,3,6,8,11,14].includes(beat))war('fiddle',beat%8===3?mid:lo,1.45,.113,-1);
      if(surge&&[0,4,8,12].includes(beat))war('flute',[hi,top,mid,hi][beat/4]+12,3.8,.061,1,.02);
      if(fugue&&[2,6,10,14].includes(beat))war('viol',mid,2.24,.088,1);
    }
    if((beat===3||beat===11)&&!slow){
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
