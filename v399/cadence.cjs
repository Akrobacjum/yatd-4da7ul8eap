const assert=require("node:assert/strict"),text=require('node:fs').readFileSync(process.argv[2]||"v399/out/game.html","utf8");
const span=(l,r)=>text.slice(text.indexOf(l),text.indexOf(r,text.indexOf(l)));
const pace=span("function pace398(","  const FP = {");
const ctl=span("function qualityPolicy39(){","  const policy39=qualityPolicy39()");
const fp={};
const {pace398,qualityPolicy39}=new Function('FP',pace+ctl+";return {pace398,qualityPolicy39}")(fp);
let n=0;
function run(mode,hz,level,seconds,cost){
 const iv=1000/mode,ctrl=qualityPolicy39().controller();ctrl.select(mode,level);
 let frames=0;fp.due=0;
 for(let i=0;i<seconds*hz;i++){
    const t=i*1000/hz;
    if(!pace398(fp,t,iv))continue;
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
console.log("PASS",n,"traces. 59.94-165 Hz, 30/60, missed frames, stable 13.6/27 ms, protected gesture, pause, recovery and backoff, manual.")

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

