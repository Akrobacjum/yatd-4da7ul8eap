'use strict'
// node v399/checks/perf12.cjs out/rc11.html tmp/perf/game.html
// Deterministic stress of the controller from each build. These are synthetic
// display intervals, NOT measurements of graphics throughput or temperature.
const fs=require('node:fs'),assert=require('node:assert/strict')
function policy(file){
  const text=fs.readFileSync(file,'utf8')
  function part(first,last){
    const i=text.indexOf(first),j=text.indexOf(last,i)
    assert(i>=0&&j>i)
    return text.slice(i,j)
  }
  const control=new Function('FP',part('function pace398(','  const FP = {')+
    part('function qualityPolicy39(){','  const policy39=qualityPolicy39()')+
    ';return qualityPolicy39()')({})
  // Use the game's own dt, tray and pitch calculations. Stub the canvas
  // outputs only. This is separate from the real RAF caption regression.
  control.lens=new Function('wide','reduceMotion',`
    const FP={},fl={phase:'raid'},document={documentElement:{classList:{contains:()=>wide}}},
        paused=false,modalOpen=false,clamp=(x,l,h)=>Math.max(l,Math.min(x,h)),
        wantPitch=()=>30,trayIsOpen=()=>false,cw=0,PITCH_BUILD=55,
        turn83=()=>false,setPitchNow=p=>VIEW.p=p,trayPaint=k=>TRAY.k=k,
        VIEW={p:55,t:1,dur:.45,to:55},TRAY={t:1,k:1,to:1};
    ${part('  function viewTick(rdt,','  const viewSettling')}
    ${part('  function trayTick(rdt,','  function trayPaint(')}
    return (now,hidden=false)=>{
      document.hidden=hidden;const lastT=0;
      ${part('    const rdt = clamp((now - lastT)','    const continueWall12=')}
      trayTick(rdt,lens394);viewTick(rdt,lens394)
      return {p:VIEW.p,t:VIEW.t,k:TRAY.k,rdt}
    }
  `)
  return control
}
function sample(controller,mode){
  const c=controller(); c.select(mode,0)
  let t=0,frames=0,changes=0,promotions=0,last=0,level=0,maxDelay=0
  function section(duration,load,protectedMove=false){
    const end=t+duration*1000
    while(t<end){
      t+=1000/(mode*load(level))
      const q=c.note(t,3,true,!protectedMove)
      frames++
      if(q!==null){
        assert(!protectedMove)
        assert.equal(Math.abs(q-level),1)
        if(q<level)promotions++
        changes++;level=q;last=t
        maxDelay=Math.max(maxDelay,c.read().delay)
      }
    }
  }
  section(30,()=>2)
  assert.equal(level,0)
  section(10,()=>.5,true)
  assert.equal(level,0);assert.equal(c.read().pending,1)
  c.suspend();t+=180000 // background time must not trigger a level change
  section(30,()=>2)
  assert.equal(level,0)
  // 25 minutes under a load for which High is sustainable but Ultra isn't.
  section(1500,l=>l===0?.73:1)
  const failedTrials=promotions
  const recovery=t
  section(60,()=>2)
  assert.equal(level,0)
  const recoveredIn=+(Math.max(0,last-recovery)/1000).toFixed(2)
  section(180,()=>.73)
  assert.equal(level,3)
  section(90,()=>1)
  assert.equal(level,0)
  return {mode,frames,changes,failedTrials,recoveredIn,maxDelay}
}
const [prior,build]=process.argv.slice(2)
const a=policy(prior),b=policy(build)
for(const wide of [false,true]){
  for(const ms of [1000/240,1000/120,1000/90,1000/60,1000/30,100,200,600,2000]){
    const left=a.lens(wide,false),right=b.lens(wide,false)
    let turns=0,pitch=55
    for(let i=0;i<200;i++){
      const before=left(ms),now=right(ms)
      assert.equal(now.rdt,before.rdt)
      if(ms<=100)assert.deepEqual(now,before)
      assert(now.p<=pitch);pitch=now.p
      if(!wide)assert(Math.abs(now.p-(30+25*now.k))<1e-8)
      if(now.t===1)break
      if(now.p>30&&now.p<55)turns++
    }
    assert(turns>=3&&pitch===30)
  }
  assert.equal(b.lens(wide,true)(250).p,30)
  const paused=b.lens(wide,false),p=paused(40).p
  assert.equal(paused(2500,true).p,p)
}
console.log('PASS pitch and tray formulas, normal and stalled intervals, reduced motion and hidden page')
for(const mode of [30,60]){
  const baseline=sample(a.controller,mode),candidate=sample(b.controller,mode)
  console.log(JSON.stringify({baseline,candidate}))
  assert(candidate.failedTrials*2<baseline.failedTrials)
  assert.equal(candidate.maxDelay,48)
  assert(candidate.recoveredIn<=50)
}
