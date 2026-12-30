'use strict'
// Replay identical fixed ticks at a synthetic 144 Hz on both builds. CPU
// timings here are per render submission, never a measurement of display FPS.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {run,once,sha}=require('./harness.cjs')
const folder=path.resolve(__dirname,'../out/wave3')
fs.mkdirSync(folder,{recursive:true})
const fixture=fs.readFileSync(path.resolve(__dirname,'fixture.js'),'utf8')
function setup(){
  let now=performance.now(),ts=0
  setTrayOpen(false,true);trayTick(2,2);resize()
  run.id='wave3-repeat';seed();startWave();dismiss();paused=false;resize()
  fl.battleSeed399=41581;seed()
  lastT=now;FP.runs=true;FP.still=0
  const screen=[],cost=[],draws=[],sim=[],shots=[],speech=[],reads={},trace=[]
  const rect=Element.prototype.getBoundingClientRect
  Element.prototype.getBoundingClientRect=function(){
    const id=this.id||this.parentElement?.id||'-';reads[id]=(reads[id]||0)+1
    return rect.call(this)
  }
  function frame(n){
    for(let i=0;i<n;i++){
      const count=FP.drawn
      const t=performance.now()
      dispatch20(frameBody(now+(++ts)*1000/144))
      const js=performance.now()-t
      if(ts>20){cost.push(js);draws.push(FRAME.drw);sim.push(FRAME.sim)}
      check(FP.drawn>count,'dropped render '+ts)
      check(fl.phase==='raid','wave already over')
      check(Number.isFinite(cam.ox+cam.oy+cam.s),'invalid camera')
      if(ydSpeechBounds.length)speech.push(ts)
      if(ts%72===0)trace.push([ts,fl.time,fl.fed,fl.essence,fl.stats.essWave,
        fl.battleSeed399,...fl.heroes.map(h=>[h.id,h.type,h.hp,h.fear,h.x,h.y,h.prog,h.dead,h.state])])
      const d=spawnPt()
      const [x,y]=W2S(d.x+.5,d.y+.5,0)
      screen.push([cam.ox-OX,cam.oy-OY,cam.s,SPLIT.k,VIEW.p,cw,ch,fl.heroes.length,x+OX,y+OY])
    }
    return {ts,credits:fl.stepCredit399,t:fl.time,heroes:fl.heroes.length,labels:speech.length,split:SPLIT.k}
  }
  // With the top edge of the frame tracking a single hero, progress
  // should include the sub-frame position, even on a 144 Hz display.
  function motion(){
    const h=fl.heroes.find(h=>!h.dead&&!h.fled&&!h.gone)
    check(!!h,'no hero')
    const body=[...fl.items.values()].find(x=>x.type==='goblin'&&!x.down)
    check(!!body,'no glider substitute')
    const rows=[],credit=fl.stepCredit399,prior=fl.heroes
    fl.heroes=[h];fl.check=null;paused=false
    const start=h.x
    Object.assign(h,{nx:start+1,ny:h.y,prog:.1})
    Object.assign(body,{gx:body.x+.5,gy:body.y+.5})
    recordWalk399(fl)
    if(typeof recordGlide399==='function')recordGlide399(fl)
    fl.time+=1/60
    h.prog=.2;body.gx+=.1
    window.waveProbe={actor:body}
    for(const k of [.1,.45,.8]){
       const saved={...cam}
       fl.stepCredit399=k;cam.manualUntil=0
       autoCam(1/144,1/144)
       draw()
       rows.push([cam.ox,cam.oy,cam.s,waveProbe.x])
       Object.assign(cam,saved)
    }
    fl.stepCredit399=credit;fl.heroes=prior
    return rows
  }
  function result(){
    const stats=a=>{a.sort((x,y)=>x-y);return [.5,.95,.99,1].map(q=>a[Math.ceil(q*a.length)-1])}
    const speed=screen.slice(1).map((b,i)=>Math.hypot(b[0]-screen[i][0],b[1]-screen[i][1]))
    const jerk=speed.slice(1).map((v,i)=>Math.abs(v-speed[i]))
    const gl=prepareV3().gl
    check(gl.getError()===gl.NO_ERROR,'webgl')
    const largest=speed.indexOf(Math.max(...speed)),maxStep=Math.max(...speed)
    const world=screen.slice(1).map((b,i)=>Math.hypot(b[8]-screen[i][8],b[9]-screen[i][9]))
    const worldStep=Math.max(...world)
    const hudShift=Math.max(0,...world.filter((v,i)=>screen[i][6]!==screen[i+1][6]&&screen[i][4]===30))
    const j=jerk.indexOf(Math.max(...jerk))
    const sample=screen.slice(Math.max(0,j-2),j+4)
    return {ts,trace,speech:speech.length,reads,totalReads:Object.values(reads).reduce((a,b)=>a+b,0),largest,sample,maxStep,worldStep,hudShift,j,
      cpu:stats(cost),draw:stats(draws),sim:stats(sim),camera:stats(jerk),motion:motion(),mode:GFX.mode,lvl:GFX.lvl,
      reused:window.mapReused399||0}
  }
  return {frame,result}
}
async function inspect(file,baseline){
 const mode=process.env.MODE||'auto60'
 const name=(baseline?'before':'after')+'-'+mode
 let html=fs.readFileSync(file,'utf8').replaceAll('\r\n','\n')
 const hash=sha(html)
 html=once(html,'  function frame(now) {','  function frame(now) {return;')
 html=once(html,'  function add(a,x,y,id,fx){','  function add(a,x,y,id,fx){if(window.waveProbe?.actor===a)waveProbe.x=x;')
 if(!baseline)html=once(html,'       return {...prev.scene,tick:reduceMotion?0:realNow}',`       window.mapReused399=(window.mapReused399||0)+1;
       if(window.mapReused399%35===1){
          const current=layer.capture(state());
          const signature=x=>JSON.stringify(x.list.map(p=>[p.id,p.x,p.y,p.z,p.turn,p.scale,p.L,p.variant,p.cell,p.wallHeight,p.event?.progress,p.event?.contact]));
          if(signature(current)!==signature(prev.scene))throw Error('reused a stale prop');
       }
       return {...prev.scene,tick:reduceMotion?0:realNow}`)
 html=once(html,'window.__yatd = new Proxy(yatd,',`window.setupWave3=async()=>{
 ${fixture.replace('auto60',mode)}
 window.testWave3=(${setup.toString()})()
 };window.__yatd = new Proxy(yatd,`)
 const res=await run(html,async p=>{
   await p.evaluate(()=>setupWave3())
   for(const count of [144,144,144,144,144]){
      const r=await p.evaluate(n=>testWave3.frame(n),count)
      if(r.ts===288||r.ts===576)await p.screenshot({path:path.join(folder,name+'-'+r.ts+'.png'),type:'png'})
   }
   return p.evaluate(()=>testWave3.result())
 },{gpu:true,context:{locale:'pl-PL',viewport:{width:+process.env.WIDTH||1920,height:+process.env.HEIGHT||1080},hasTouch:false,isMobile:false}})
 fs.writeFileSync(path.join(folder,name+'.json'),JSON.stringify({hash,...res},null,2))
 const {trace,reads,sample,...summary}=res.output
 console.log(name,JSON.stringify(summary))
 assert.equal(summary.mode,mode)
 assert.ok(summary.speech>0)
 return res.output
}
;(async()=>{
 const candidate=process.argv[2]||'v399/out/game.html',base=process.argv[3]
 const prev=base?await inspect(base,true):null
 const actual=await inspect(candidate,false)
 assert.ok(actual.reused>0)
 assert.notEqual(actual.motion[0][0],actual.motion[2][0])
 assert.ok(Math.abs((actual.motion[2][3]-actual.motion[0][3])-.07)<1e-8)
 if(prev){
    assert.deepEqual(actual.trace,prev.trace)
    assert.ok(actual.totalReads<prev.totalReads)
    assert.ok(actual.maxStep<prev.maxStep)
    assert.ok(actual.worldStep<prev.worldStep)
    if(prev.hudShift>10)assert.ok(actual.hudShift<prev.hudShift)
 }
 console.log('PASS wave3')
})().catch(err=>{console.error(err.stack?.slice(0,1250));process.exitCode=1})
