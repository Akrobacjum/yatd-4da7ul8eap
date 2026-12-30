'use strict'
// node v399/checks/perf14.cjs perf/game.html
// Deterministic controller and caption checks using the generated source.
// These tests do not emulate compositor throughput or device temperature.
const fs=require('node:fs'),assert=require('node:assert/strict')
let text=fs.readFileSync(process.argv[2],'utf8')
if(process.argv.includes('--apply'))text=require('../perf14.cjs')(text)
function part(a,b){
  const i=text.indexOf(a),j=text.indexOf(b,i+a.length)
  assert(i>=0&&j>i,a)
  return text.slice(i,j)
}
const choose=part('    rigBudget14=1;','    const draw=[],voices=[],t=still39?0:time39;')
const select=part('          const resting14=far','          if(due14&&!lane.sent.length){')
const update=new Function('painters5','officeLevel399','auto','slow','pending','focus39','still39','manual39',`
  const GFX={auto},officeRate399={read:()=>({slow,pending})};
  const source={manual39},desktop399=true,running399=true;
  let rigBudget14;
  ${choose}
  return {budget:rigBudget14,due:(key,pose,far=true)=>{
    const lane=painters5[(key-1)%painters5.length],q={key},opt={pose};
    ${select}
    return due14&&!lane.sent.length
  }}
`)
let scenarios=0
for(const workers of [1,2,3,4])for(const frequency of [1,2,3,4,5,6]){
  for(const [level,slow,pending,budget] of [[0,false,null,1],[0,true,1,2],[1,true,2,2],[2,false,null,2],[3,true,null,3]]){
    const lanes=Array.from({length:workers},()=>({sent:[]}))
    const hits=new Array(72).fill(0)
    for(let i=0;i<60*frequency;i++){
      for(const lane of lanes)lane.sent.length=i%frequency?1:0
      const {due,budget:current}=update(lanes,level,60,slow,pending,false,false,false)
      assert.equal(current,budget)
      for(let j=1;j<=hits.length;j++){
        if(due(j,'idle'))hits[j-1]++
        for(const pose of ['walk','speak','hurt'])assert.equal(due(j,pose),!(i%frequency))
        assert.equal(due(j,'idle',false),!(i%frequency))
      }
    }
    assert(hits.every(x=>x===60/budget),'worker starvation '+hits.join(','))
    scenarios++
  }
}
for(const [auto,focus,still,manual] of [[0,false,false,false],[60,true,false,false],[30,false,true,false],[30,false,false,true]]){
  assert.equal(update([],3,auto,true,3,focus,still,manual).budget,1)
}
const clock=part('if(!document.hidden&&!FP.parked&&!FP.pageHidden)speechClock+=','        const s0 = performance.now(),n=advance399(dt);')
const advance=new Function('elapsed394','hidden','parked','pageHidden',`
  const document={hidden},FP={parked,pageHidden};let speechClock=0;
  ${clock}
  return speechClock
`)
for(const step of [0,.001,.012,.05,.1,.2,.7,3,3600]){
  assert.equal(advance(step,false,false,false),Math.min(.2,step))
  for(const state of [[true,false,false],[false,true,false],[false,false,true]])assert.equal(advance(step,...state),0)
}
const gate=part('  function waitForEntrance399() {','  const ydSpeechFont38=')
const check=new Function(`
  const fl={phase:'raid'},VIEW={t:.5,p:46},TRAY={t:.5,k:.5},PITCH_RAID=30,UIZ=1;
  let speechClock=0,entryVoice399={floor:fl,anchor:null},x=0;
  const spawnPt=()=>({x:0,y:0}),W2S=()=>[x,0];
  ${gate}
  return (dt,motion,settled,drawer)=>{
    speechClock+=dt;x+=motion;VIEW.t=settled?1:.5;VIEW.p=settled?30:46;
    TRAY.t=drawer?1:.5;TRAY.k=drawer?0:.5;
    return waitForEntrance399()
  }
`)
for(const step of [.016,.05,.1,.2]){
  const wait=check()
  for(let i=0;i<36;i++)assert(wait(step,40,false,true))
  for(let i=0;i<36;i++)assert(wait(step,40,true,false))
  assert(wait(step,40,true,true))
  for(let i=0;i<20;i++)assert(wait(0,0,true,true))
  assert(wait(step,0,true,true));assert(!wait(step,0,true,true))
}
// Exercise the real speech queue and show path. Replace only the drawing
// surface and geometry so a free slot is guaranteed for both lines.
const speech=new Function('mode',`
const GFX={auto:mode},fl={phase:'raid',time:0,heroes:[]},VIEW={t:.5,p:44},
 TRAY={t:.5,k:.5},PITCH_RAID=30,UIZ=1,cw=480,ch=600,paused=false,
 ydSpeechBounds=[],ydVoiceUnits38=new Map(),ydVoiceLive38=new Map(),
 spawnPt=()=>({x:0,y:0}),W2S=()=>[0,0],clamp=(n,a,b)=>Math.max(a,Math.min(n,b)),
 ctx={save(){},restore(){},measureText:()=>({width:50})},ydSpeechFont38='a',
 visibleTime39=()=>2,chatter39={waiting:()=>false,line:(a,l)=>l,relevant392:()=>true,shown(){},placed(){}},
 turns391=a=>a,speechLayout=()=>({width:100,lines:['x']}),uiBack=b=>b,
 ydVoicePlace38=()=>({}),liveHud39={speech(_,placed){shown=placed.map(v=>[v.actor.id,v.alpha])}};
let speechClock=0,ydVoiceTick38=0,entryVoice399={floor:fl,anchor:null},ydVoiceRaid38,shown;
${gate}
${part('  const speechShown = new WeakMap();','  // Wrap the full line,')}
${part('  function drawBubblesIn(){','  function drawPause()')}
return (fresh,settled,alarm)=>{
 if(fresh){
   for(const prev of fl.heroes)prev.gone=true;fl.heroes=[];ydVoiceUnits38.clear();
   const h={id:1,nm:['h'],T:{color:'red'},hp:10,bubble:{text:'line',at:0,until:20,prio:3}};
   fl.heroes.push(h);ydVoiceUnits38.set(h,{actor:h,H:32,x:20,feet:75,top:43})
 }
 const h=fl.heroes[0];if(alarm)h.bubble={text:'alarm',at:0,until:20,prio:4};
 VIEW.t=TRAY.t=settled?1:.5;VIEW.p=settled?30:44;TRAY.k=settled?0:.5;
 speechClock+=1/mode;shown=[];drawBubblesIn();
 const line=ydVoiceLive38.get(h)?.entry;
 return [line?.line.text||'',shown[0]?.[1]||0]
}`)
for(const mode of [30,60])for(const alarm of [false,true]){
 const tick=speech(mode)
 for(let entry=0;entry<2;entry++){
   assert.deepEqual(tick(true,false,false),['',0])
   assert.deepEqual(tick(false,false,alarm),alarm?['alarm',1]:['',0])
   for(let i=0;i<8;i++)tick(false,true,false)
   const [line,alpha]=tick(false,true,false)
   assert.equal(line,alarm?'alarm':'line');assert(alpha>0)
 }
}
console.log('PASS new raid and build re-entry, priorities 3 and 4, drawn alpha on first alarm frame in both modes')
console.log('PASS',scenarios,'worker schedules, manual and focused rooms, visible/hidden reading clock, pitch and tray gates')
if(process.argv[3]){
  const prior=fs.readFileSync(process.argv[3],'utf8')
  const compact=(src,from,to)=>{
    const a=src.indexOf(from),b=src.indexOf(to,a)
    assert(a>=0&&b>a,from)
    return src.slice(a,b)
  }
  const span=s=>compact(s,'  function advance399(dt){','  function step(dt) {')
  const samples=s=>compact(s,'    const rdt = clamp((now - lastT)','    const continueWall12=')
  assert(span(prior)===span(text))
  assert(samples(prior)===samples(text))
  const compare=new Function('lastT','now','moving','fast',`
    const FP={},fl={phase:'raid'},document={hidden:false},paused=false,modalOpen=false,
      VIEW={t:moving?.2:1,dur:.45,to:30},TRAY={t:1,to:0},wantPitch=()=>30,
      trayIsOpen=()=>false,clamp=(n,a,b)=>Math.max(a,Math.min(n,b)),entryVoice399={floor:fl},reduceMotion=false;
    ${samples(text)}
    const dt=rdt*fast;let speechClock=0;
    ${clock}
    ${part('const pan14=entryVoice399','    const k = 1 - Math.exp(-pan14 * 3.45);')}
    return speechClock===rdt&&pan14===rdt&&dt===rdt*fast
  `)
  for(let i=1;i<=108000;i++)assert(compare((i-1)*1000/60,i*1000/60,i%60<27,1+i%4))
  console.log('PASS the RC12 and candidate fixed-step functions and dt expressions are identical. 108000 active 60 Hz intervals yield exactly the previous reading and pan step.')
}
