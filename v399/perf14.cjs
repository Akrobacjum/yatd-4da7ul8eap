'use strict'
module.exports=src=>require('./patch.cjs')(src,({put,before,after,span})=>{
  // Reading time belongs to the displayed text. A 50 ms combat step on a
  // busy main thread used to stretch a three-second line across 20+ seconds.
  // Ignore background time. A long driver stall still cannot consume a line.
  // The simulation and all of its random draws continue using rdt.
  put('speechClock += rdt;   // time to read, independent of raid speed and frozen while paused',
      'if(!document.hidden&&!FP.parked&&!FP.pageHidden)speechClock+=Math.min(.2,Math.max(0,elapsed394));')
  put('const dt=clamp(speechClock-ydVoiceTick38,0,.05);ydVoiceTick38=speechClock;',
      'const read14=clamp(speechClock-ydVoiceTick38,0,.2),dt=Math.min(.05,read14);ydVoiceTick38=speechClock;')
  put('if(queued&&!queued.opened392&&!alarm392(queued))queued.end+=dt;',
      'if(queued&&!queued.opened392&&!alarm392(queued))queued.end+=read14;')
  put('entry.end+=dt;ydVoiceLive38.delete(actor);continue;',
      'entry.end+=read14;ydVoiceLive38.delete(actor);continue;')
  put('e.start+=dt;e.end+=dt;continue;','e.start+=read14;e.end+=read14;continue;')
  // The door's velocity and the maximum wait after the tray closes must be
  // measured on that same visual clock. Neither timer runs under a pause.
  span('  function waitForEntrance399() {','  const ydSpeechFont38=',s=>s.replaceAll('realNow','speechClock'))
  // The build tray can be opened a second time during the same raid.
  // Already readable text and urgent alarms bypass this entrance gate.
  after('  function waitForEntrance399() {',`
    if(!entryVoice399&&fl.phase==='raid'&&fl.ending==null&&
       (VIEW.t<1||VIEW.p!==PITCH_RAID||TRAY.t<1||TRAY.k!==0))
       entryVoice399={floor:fl,anchor:null};`)
  put('v.alpha=paused?1:clamp((e.end-speechClock)/.28,0,1)*clamp((speechClock-e.start)/.10,0,1);',
      'v.alpha=paused?1:clamp((e.end-speechClock)/.28,0,1)*(alarm392(e)?1:clamp((speechClock-e.start)/.10,0,1));')
  // Pan and zoom towards the door on the same display step as the pitch.
  // Keep the normal follow camera and the separate split clock untouched.
  put('const k = 1 - Math.exp(-rdt * 3.45);',
      'const pan14=entryVoice399?.floor===fl&&!reduceMotion?Math.max(rdt,lens394):rdt;\n    const k = 1 - Math.exp(-pan14 * 3.45);')
  put('Math.exp(-rdt * (ts < cam.s ? 4.8 : 2.45))','Math.exp(-pan14 * (ts < cam.s ? 4.8 : 2.45))')
  put('Math.exp(-rdt*8/Math.max(.15,1-VIEW.t))','Math.exp(-pan14*8/Math.max(.15,1-VIEW.t))')

  // Remember the affordable side of a failed quality transition. A sustained
  // increase in throughput or decrease in work can immediately reopen it.
  // On a refresh-limited display the renderer can recover without a change
  // in those counters, so keep a periodic blind retry as well.
  after('    const retry399=new Map();','\n    const failed14=new Map();let probe14=null,recovered14=0;')
  put('retry399.set(key,Math.min(48,(retry399.get(key)||3)*2))',
      'retry399.set(key,48);if(probe14)failed14.set(key,probe14)')
  before('       trial=!fresh&&l<level;',`
       probe14=!fresh&&l<level?lastSample:null;
       recovered14=0;
`)
  put('function suspend(){clear();last=null;good=bad=settled=0;pending=null}',
      'function suspend(){clear();last=null;good=bad=settled=recovered14=0;pending=null;lastSample=null;slow=false}')
  put('mode=m;level=l;slow=false;rest=1;settled=0;lastSample=null;suspend()',
      'mode=m;level=l;slow=false;rest=trial?0:1;settled=0;lastSample=null;suspend()')
  before('if(rest&&(level!==0||fps>=mode*.82))rest--;','if(!holding||busy)recovered14=0;\n          ')
  put('if(settled>=6&&trial){trial=false;retry399.delete(retryKey399(mode,level+1))}',
      'if(settled>=6&&trial){trial=false;const key=retryKey399(mode,level+1);retry399.delete(key);failed14.delete(key)}')
  put('if(level>0&&good>=delay&&!busy)pending=level-1',`if(level>0&&!busy){
                   const failed=failed14.get(retryKey399(mode,level));
                   const improved=failed&&(fps>failed.fps*1.12||
                     lastSample.medianJS+1<failed.medianJS*.8);
                   recovered14=improved?recovered14+1:0;
                   const ample=trial&&!failed&&fps>mode*1.35&&lastSample.medianJS<goal*.65;
                   if(recovered14>=2||good>=(ample?2:delay*(failed?2:1)))pending=level-1
                }`)

  // A full desktop office can have dozens of 224 x 160 sheets active. In
  // auto mode the old medium/low settings still requested every idle pose
  // on every worker tick, even during a drag with an outstanding downgrade.
  // Stagger distant idle repaints across the workers, never the positions,
  // projection, movement, dialogue or camera. Consume ready images promptly.
  after(' let running399=false,serial399=0','\n let rigBudget14=1')
  before('    const draw=[],voices=[],t=still39?0:time39;',`
    rigBudget14=1;
    if(desktop399&&running399&&GFX.auto&&!focus39&&!still39&&!source.manual39){
       const rate14=officeRate399.read();
       const level14=Math.max(officeLevel399,rate14.pending??0);
       if(level14>=2||rate14.slow)rigBudget14=level14>=3?3:2;
       // Rotate only on free slots. A worker that always takes two or
       // three frames must not keep accepting the very same actors.
       if(rigBudget14>1)for(const lane of painters5)if(!lane.sent.length)
          lane.free14=((lane.free14??-1)+1)%rigBudget14;
    }
`)
  span('          const lane=painters5[(q.key-1)%painters5.length];','             q.tick=tick;sheets399.add(q);',s=>{
    const from=s.indexOf('          if(q.next5){'),to=s.indexOf('          if(!lane.sent.length){')
    if(from<0||to<0)throw Error('Missing office bitmap handoff')
    return s.slice(0,from)+`          const resting14=far&&(opt.pose==='idle'||opt.pose==='rest');
          const due14=!resting14||rigBudget14===1||
             (lane.free14+Math.floor((q.key-1)/painters5.length))%rigBudget14===0;
          if(due14&&!lane.sent.length){
`
  })
  before('    if(changed||q.tick!==tick){',`    if(q.next5&&!changed&&running399&&!still39&&!source.manual39){
       q.bitmap?.close();q.bitmap=q.next5;q.next5=null;q.tall=q.height5;
       if(reading5)q.present5=(q.present5||0)+1;
    }
`)

  // On subsequent edits within one tray view only that tab's buttons can
  // change. Full reconciliation still runs after tab or container changes.
  before('  function updateTray() {','  let fadeRequest14=0;\n')
  after('    if (!tabs.children.length) {','\n      tray.view14=null;')
  put('    for(const t of ITEM_ORDER){\n      const hidden=!cur.items.includes(t)||!onbOk(t)||!!(cs&&!cs.items.includes(t));',
      `    const sameView14=tray.view14===view;
    for(const t of sameView14?cur.items:ITEM_ORDER){
      const hidden=!sameView14&&!cur.items.includes(t)||!onbOk(t)||!!(cs&&!cs.items.includes(t));`)
  before('    renderDeckTiles(cur.id === \'deck\' && !!run);','    tray.view14=view;\n')
  put("    trayFade();\n    if (fl && (fl.phase==='build'||fl.phase==='raid'&&paused&&trayIsOpen())) updateAction();",
      `    if(!sameView14||fl?.phase!=='build')trayFade();
    else if(!fadeRequest14)fadeRequest14=requestAnimationFrame(()=>{
       fadeRequest14=0;if(tray.isConnected)trayFade();
    });
    if (fl && (fl.phase==='build'||fl.phase==='raid'&&paused&&trayIsOpen())) updateAction();`)
})
