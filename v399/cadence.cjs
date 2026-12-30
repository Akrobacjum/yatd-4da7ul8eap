const assert=require("node:assert/strict"),text=require('node:fs').readFileSync(process.argv[2]||"v399/out/game.html","utf8");
const span=(l,r)=>text.slice(text.indexOf(l),text.indexOf(r,text.indexOf(l)));
const pace=span("function pace398(","  const FP = {");
const ctl=span("function qualityPolicy39(){","  const policy39=qualityPolicy39()");
const fp={};
const {pace398,qualityPolicy39}=new Function('FP',pace+ctl+";return {pace398,qualityPolicy39}")(fp);
let n=0;
function run(mode,hz,level,seconds,cost,automatic=false){
 const iv=1000/mode,ctrl=qualityPolicy39().controller();ctrl.select(mode,level);
 let frames=0;fp.due=0;
 for(let i=0;i<seconds*hz;i++){
    const t=i*1000/hz;
    if(!automatic&&!pace398(fp,t,iv))continue;
    frames++;ctrl.note(t,cost,true,true)
 }
 n++;return {...ctrl.read(),frames};
}
for(const mode of [30,60]){
 for(const hz of [59.94,60,72,75,90,120,144,165]){
    const a=run(mode,hz,0,16,mode===30?27:13.6);
    assert.equal(a.level,0,JSON.stringify({hz,mode,a}));
    assert(Math.abs(a.frames-mode*16)<3);
    const b=run(mode,hz,3,18,mode===30?27:13.6);assert.equal(b.level,0,JSON.stringify({hz,mode,b}));
 }
 assert.equal(run(mode,mode*.93,0,12,5).level,3);
 assert.equal(run(mode,mode*.54,0,10,5).level,3);
 const c=qualityPolicy39().controller();c.select(mode,0);
 let ms=0;
 function interval(f,secs,protect=false){
    for(let i=0;i<f*secs;i++){ms+=1000/f;c.note(ms,5,true,!protect)}
 }
 interval(mode,3);ms+=370;interval(mode,3);assert.equal(c.read().level,0);
 interval(mode/2,4,true);assert.equal(c.read().level,0);assert.equal(c.read().pending,1);
 c.suspend();ms+=35000;interval(mode,2);assert.equal(c.read().level,0);
 interval(mode/2,2);assert.equal(c.read().level,1);
 interval(mode,5);assert.equal(c.read().level,0);
 interval(mode/2,3);assert(c.read().delay>=6);
 c.select(0,2);interval(7,50);assert.equal(c.read().level,2);
 n+=6;
}
assert(text.includes('if (!GFX.auto && !pace398(FP,now,iv))'))
assert(text.includes('GFX.auto||pace398(tick,now,dt)'))
assert(text.includes('if(!GFX.auto&&!still&&!pace398(frame,ms,'))
for(const mode of [30,60]){
 for(const hz of [60,90,120,144,165,240]){
  const a=run(mode,hz,0,8,2,true);
  assert.equal(a.frames,8*hz);assert.equal(a.level,0)
 }
 assert.equal(run(mode,45,0,12,10,true).level,mode===30?0:3);
 assert.equal(run(mode,mode,0,12,960/mode,true).level,3);
 assert.equal(run(mode,mode,3,18,630/mode,true).level,0);
}
console.log("PASS",n,"traces. 59.94-240 Hz, uncapped targets 30/60, missed frames, stable 13.6/27 ms, protected gesture, pause, recovery and backoff, manual.")

for(let hz of [59.94,60,72,75,90,120,144,165]){
 const dt=1000/60,p={due:0},seq=[]
 for(let i=0;i<Math.round(60*hz);i++){
  const t=i*1000/hz+Math.sin(i*.735)*.16
  if(pace398(p,t,dt))seq.push(i)
 }
 const lost=seq.slice(1).filter((v,j)=>v-seq[j]>1).length
 if(hz<61)assert.equal(lost,0)
 console.log(hz,seq.length)
 assert(Math.abs(seq.length-60*Math.min(60,hz))<3)
}

// Interpolate across a tile boundary without modifying the simulation.
const walk=span('const beforeWalk399=new WeakMap();','  function advance399(dt){');
const a={x:1,y:2,nx:2,ny:2,prog:.96},fl={time:1,heroes:[a],stepCredit399:.5};
const raw=a=>({x:a.x+.5+((a.nx??a.x)-a.x)*a.prog,y:a.y+.5+((a.ny??a.y)-a.y)*a.prog});
const trace=new Function('heroPos','fl','reduceMotion','paused','modalOpen',walk+';return [recordWalk399,displayPos399]')(raw,fl,false,false,false);
const slide=(patch,x,y)=>{
 trace[0](fl);
 Object.assign(a,patch);fl.time+=1/60;
 const original={...a},pos=trace[1](a);
 assert.deepEqual(original,a);
 assert(Math.abs(pos.x-x)<1e-8&&Math.abs(pos.y-y)<1e-8,JSON.stringify({pos,x,y}))
};
slide({x:2,nx:null,ny:null,prog:0},2.48,2.50);
slide({nx:2,ny:3,prog:.04},2.50,2.52);
slide({prog:.08},2.50,2.56);
slide({x:6,nx:null,ny:null,prog:0},6.50,2.50);
console.log('PASS interpolation, turning, teleport, simulation fields')
