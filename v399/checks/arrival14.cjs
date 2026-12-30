'use strict'
// node v399/checks/arrival14.cjs path/to/patched.html [--browser]
const fs=require('node:fs'),assert=require('node:assert/strict')
const text=fs.readFileSync(process.argv[2],'utf8')
function part(a,b){
 const i=text.indexOf(a),j=text.indexOf(b,i+a.length)
 assert(i>=0&&j>i,a)
 return text.slice(i,j)
}
async function live(mode){
 const {run,once}=require('./harness.cjs')
 const mobile=mode===30
 let html=once(text,'window.__yatd = new Proxy(yatd,',`
 window.a14={frames:[],lines:[],issued:[],setup(){
    userStarted=true;setOnb(5);newRun(false)
    for(let i=0;i<16&&modalKind;i++)closeModal()
    run.tut=-1;setGfxMode('${mobile?'auto30':'auto60'}')
    setTrayOpen(true,true);updateHud();resize()
 }}
 window.__yatd = new Proxy(yatd,`)
 html=once(html,'if(!hush&&cry)ydHearCry38(h,cry);',`if(!hush&&cry)ydHearCry38(h,cry);
 if(!hush&&fl.phase==='raid')window.a14.issued.push({id:h.id,t:fl.time,text:h.bubble.text,priority:h.bubble.prio});`)
 html=once(html,'uiScaled(drawBubblesIn);',`if(fl.phase==='raid')window.a14.frames.push([fl.time,!!fl.gateOpen,fl.heroes.map(h=>[h.id,h.x,h.y,isExitTile(h.x,h.y),roomOf(h.x,h.y)])]);uiScaled(drawBubblesIn);`)
 html=once(html,'liveHud39.speech(ctx,placed);',`for(const v of placed){const h=v.actor;window.a14.lines.push({id:h.id,t:fl.time,text:v.entry.line.text,hero:!!h.entry,alpha:v.alpha,read:speechClock,frame:a14.frames.length-1,prio:v.entry.line.prio})}
    liveHud39.speech(ctx,placed);`)
 await run(html,async p=>{
  await p.evaluate(()=>a14.setup())
  await p.waitForFunction(()=>window.v3stats?.frames>5&&window.__yatd?.fl?.phase==='build'&&__yatd.VIEW.p===55&&!__yatd.modalKind)
  await p.locator('#btn-action').click()
  if(await p.locator('#unspent-go').isVisible())await p.locator('#unspent-go').click()
  try{
    await p.waitForFunction(()=>{const a=a14.lines.filter(v=>v.hero&&v.alpha>0);return a.length&&a.at(-1).read-a[0].read>=1.1},null,{timeout:95000})
  }finally{
    const r=await p.evaluate(()=>JSON.parse(JSON.stringify(window.a14)))
    console.log(JSON.stringify({mode,frames:r.frames.length,issued:r.issued[0],opening:r.lines[0],last:r.frames.at(-1)}))
    assert(r.frames.some(f=>!f[1]))
    const inside=(f,id)=>f[1]&&f[2].some(h=>(id==null||h[0]===id)&&!h[3]&&h[4]>=0)
    for(const l of r.lines)assert(r.frames.slice(0,l.frame+1).some(f=>inside(f,l.hero?l.id:null)),JSON.stringify(l))
    const first=r.issued[0]
    const seen=r.lines.filter(l=>l.alpha>0&&l.text===first.text&&l.id===first.id)
    assert(seen.length&&seen.at(-1).read-seen[0].read>=1,'opening not readable for one second')
  }
 },{gpu:true,context:{viewport:mobile?{width:411,height:692}:{width:960,height:600},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1}})
}
const gate=part('  function waitForEntrance399() {','  const ydSpeechFont38=')
const speech=new Function('mode',`
const GFX={auto:mode},fl={gateOpen:false,ent:{x:1,y:0},breach:{x:4,y:0},phase:'raid',time:0,heroes:[]},VIEW={t:.5,p:44},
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
const isExitTile=(x,y)=>(x===1||x===4)&&y===0,roomOf=(x,y)=>y>=1?1:-1
const unit=h=>({actor:h,H:32,x:20,feet:75,top:43,monster:!h.entry})
function add(id,prio,x=1,y=0,monster=false){
 const h={entry:monster?null:{},id,nm:['h'],denName:'enemy',T:{color:'r'},hp:10,x,y,room:1,bubble:{text:'line'+id,at:0,until:20,prio}}
 if(!monster)fl.heroes.push(h);ydVoiceUnits38.set(h,unit(h));return h
}
function tick(turn=false,dt=1/mode){
 VIEW.t=TRAY.t=turn?.5:1;VIEW.p=turn?44:30;TRAY.k=turn?.5:0
 speechClock+=dt;shown=[];drawBubblesIn();return shown
}
return {add,tick,fl,units:ydVoiceUnits38,unit}
`)
for(const mode of [30,60])for(const door of [1,4])for(const prio of [1,2,3,4,5]){
 const {add,tick,fl,units,unit}=speech(mode),h=add(1,prio,door)
 for(let i=0;i<2*mode;i++)assert.deepEqual(tick(),[])
 fl.gateOpen=true;h.nx=door;h.ny=1;h.prog=.99
 for(let i=0;i<mode;i++)assert.deepEqual(tick(),[])
 h.y=1
 const first=tick(true)
 if(prio>=4)assert.deepEqual(first,[[1,1]])
 else assert.deepEqual(first,[])
 for(let i=0;i<mode;i++)tick()
 assert.deepEqual(tick(),[[1,1]])
 const late=add(2,4,4)
 units.delete(late)
 for(let i=0;i<4;i++)assert(!tick().some(([id])=>id===2))
 units.set(late,unit(late));assert(!tick().some(([id])=>id===2))
 late.y=1;assert(tick().some(([id,a])=>id===2&&a===1))
 const side=add(3,4,2,1);assert(tick().some(([id,a])=>id===3&&a===1))
 h.y=0;assert(tick().some(([id])=>id===1))
 const dead=add(4,4,1,1);dead.dead=true;assert(!tick().some(([id])=>id===4))
}
for(const mode of [30,60]){
 const {add,tick,fl}=speech(mode),h=add(1,3)
 add(7,4,0,2,true)
 assert.deepEqual(tick(),[])
 fl.gateOpen=true;assert.deepEqual(tick(),[])
 h.y=1;assert.deepEqual(tick(true),[[7,1]])
}
console.log('PASS 20 opening cases, two gates, late arrival, side spawn, retreat, death, alarms and den chatter')
if(process.argv.includes('--browser'))(async()=>{
 for(const mode of [30,60])await live(mode)
})().then(()=>{console.log('PASS live');process.exit(0)},e=>{console.error(e.stack.slice(0,600));process.exit(1)})
