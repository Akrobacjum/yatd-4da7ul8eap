  // One Web Audio graph for music and effects. Start in the user gesture,
  // including touch release on iOS. Never require audio for gameplay.
  let audioStarted39=false, audioPaused39=false, audioProbe39=0, audioStalled39=false;
  const audioWanted39=()=>S.music>0||S.volume>0;
  const audioLive39=()=>actx?.state==='running'&&!audioStalled39;
  const appleAudio39=/iP(hone|ad|od)/.test(navigator.userAgent)||
    (/Mac/.test(navigator.platform||'')&&navigator.maxTouchPoints>1);
  let mediaSession39=false, checkResume39=false;
  function routeAudio39(on){
    try{
      if(!appleAudio39||!navigator.audioSession)return;
      if(on&&navigator.audioSession.type==='auto'){
        navigator.audioSession.type='playback';
        mediaSession39=true;
      }else if(!on&&mediaSession39){
        if(navigator.audioSession.type==='playback')navigator.audioSession.type='auto';
        mediaSession39=false;
      }
    }catch(_){} // Session categories are optional.
  }
  function titleAudio39(){
    const b=document.getElementById('yd-title-music');
    if(b&&b.syncAudio)b.syncAudio();
  }
  function stopClock39(){
    clearInterval(MUS.timer);MUS.timer=0;
  }
  function runMusic39(a){
    if(a!==actx||document.hidden||audioPaused39||!audioLive39())return;
    if(!(S.music>0)){
      stopClock39();
      if(MUS.bus&&MUS.gain!==0)musicTick();
      return;
    }
    if(MUS.timer)return;
    try{
      musicInit();musicTick();
      MUS.timer=setInterval(()=>{
        if(document.hidden||audioPaused39||actx!==a||a.state!=='running')return stopClock39();
        musicTick();
        if(!(S.music>0))stopClock39();
      },60);
    }catch(_){stopClock39()}
  }
  function audioRunning39(a){
    if(a!==actx||a.state!=='running')return;
    if(document.hidden||audioPaused39||!audioWanted39()){
      a.suspend().catch(()=>{});return;
    }
    audioStalled39=false;
    runMusic39(a);titleAudio39();
    if(appleAudio39&&checkResume39&&!audioProbe39){
      checkResume39=false;
      const time=a.currentTime;
      audioProbe39=setTimeout(()=>{
        audioProbe39=0;
        if(a===actx&&!document.hidden&&!audioPaused39&&audioWanted39()&&a.state==='running'&&a.currentTime===time){
          // Some resumed iOS tabs claim "running" while the clock is stopped.
          // Re-arm the graph once. A gesture can still wake a blocked resume.
          audioStalled39=true;stopClock39();titleAudio39();
          a.suspend().then(()=>{
            if(actx===a&&!document.hidden&&!audioPaused39&&audioWanted39())return a.resume();
          }).catch(()=>{});
        }
      },3200);
    }
  }
  function pauseAudio39(){
    if(actx&&audioStarted39&&(document.hidden||audioPaused39))checkResume39=true;
    stopClock39();clearTimeout(audioProbe39);audioProbe39=0;
    try{if(actx&&actx.state!=='closed')actx.suspend().catch(()=>{})}catch(_){}
    routeAudio39(false);
  }
  function openAudio39(gesture){
    if(document.hidden||audioPaused39)return;
    if(!audioWanted39()){pauseAudio39();return}
    if(!gesture&&!audioStarted39)return;
    try{
      if(gesture)audioStarted39=true;
      routeAudio39(true);
      if(!actx||actx.state==='closed'){
        if(!gesture)return;
        stopClock39();
        clearTimeout(audioProbe39);audioProbe39=0;audioStalled39=false;
        Object.assign(MUS,{bus:null,g:{},step:0,bpm:120,next:0,want:null,clock:null,gain:-1});
        MUS.cache.clear();
        const a=actx=new (window.AudioContext||window.webkitAudioContext)();
        a.addEventListener('statechange',()=>{
          if(a!==actx)return;
          if(a.state==='running')audioRunning39(a);
          else{stopClock39();clearTimeout(audioProbe39);audioProbe39=0;titleAudio39()}
        });
      }
      const a=actx;
      if(a.state!=='running'||audioStalled39){
        // A pending resume from a background event must not swallow a tap.
        a.resume().then(()=>audioRunning39(a)).catch(()=>titleAudio39());
        if(gesture){
          const pulse=a.createBufferSource();
          pulse.buffer=a.createBuffer(1,1,a.sampleRate);
          pulse.connect(a.destination);pulse.onended=()=>pulse.disconnect();pulse.start(0);
        }
      }
      if(a.state==='running')audioRunning39(a);
    }catch(_){routeAudio39(false);titleAudio39()}
  }
  function wakeAudio39(e){
    if(!e.isTrusted||e.target?.closest?.('#yd-title-music'))return;
    if(e.type==='pointerdown'&&e.pointerType==='touch')return;
    if(!audioLive39()||(!MUS.timer&&S.music>0))openAudio39(true);
  }
  for(const name of ['pointerdown','pointerup','touchend','click','keydown']){
    document.addEventListener(name,wakeAudio39,{capture:true,passive:true});
  }
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)pauseAudio39();
    else openAudio39(false);
  });
  window.addEventListener('pagehide',()=>{audioPaused39=true;pauseAudio39()});
  window.addEventListener('pageshow',()=>{audioPaused39=false;openAudio39(false)});
  window.addEventListener('focus',()=>{if(audioStarted39&&!audioLive39())openAudio39(false)});
