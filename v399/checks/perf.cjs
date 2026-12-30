
'use strict'
const fs=require('node:fs'),path=require('node:path')
const {run:probe,once}=require('./harness.cjs')
const fixture=fs.readFileSync(path.join(__dirname,'fixture.js'),'utf8')
function stats(list){
 const seq=list.slice().sort((a,b)=>a-b)
 const p=q=>+seq[Math.min(seq.length-1,Math.ceil(q*seq.length)-1)].toFixed(2)
 return {n:seq.length,p50:p(.5),p95:p(.95),p99:p(.99),over100:seq.filter(x=>x>=100).length}
}
async function replay(){
 const engine=prepareV3(),rid=engine.gl.getParameter(engine.gl.VERSION)
 const frame=()=>new Promise(r=>requestAnimationFrame(r))
 const times=[],actions=[],idle=[],moving=[]
 for(let i=0;i<20;i++){await frame();draw()}
 for(let i=0;i<120;i++){
    const t=await frame(),x=15+Math.sin(i*.091)*7
    if(i>0)times.push(t-lastFrame)
    var lastFrame=t
    if(i>=60)centerOn(x,13+Math.cos(i*.091)*5)
    let stamp=performance.now();draw()
    ;(i<60?idle:moving).push(performance.now()-stamp)
 }
 const loc=skip=>{
   const loads=roomLoads()
   for(const c of cells.values())for(let x=c.x0;x<=c.x1;x++)for(let y=c.y0;y<=c.y1;y++)if(roomOf(x,y)!==skip&&canPlace('spikes',x,y,loads))return [x,y]
 }
 const a=loc(-1),b=loc(roomOf(...a))
 if(!tryPlace('spikes',...a))throw Error('spike')
 const it=fl.items.get(key(...a))
 draw()
 for(let j=0;j<25;j++){
   await frame();pickUp(it);draw();const [x,y]=j%2?a:b
   const p=moveTarget(it,x+.5,y+.5)
   if(!p||p[0]!==x||p[1]!==y)throw Error('unexpected path')
   dropCarry()
   const t=performance.now()
   if(!moveItem(it,...p))throw Error('move')
   draw()
   actions.push(performance.now()-t)
 }
 return {times,idle,moving,actions,first:actions[0],rid,level:GFX.lvl,buffer:[engine.gl.drawingBufferWidth,engine.gl.drawingBufferHeight],heap:performance.memory?.usedJSHeapSize}
}
;(async()=>{
 const result={}
 for(const [name,file] of [['baseline','../../ios/play.html'],['candidate','../out/game.html']]){
   let html=fs.readFileSync(path.join(__dirname,file),'utf8').replaceAll('\r\n','\n')
   const fn=fixture+'\n'+replay.toString().slice(replay.toString().indexOf('{')+1,-1)
   html=once(html,'  function frame(now) {','  function frame(now) {return;')
   html=once(html,'window.__yatd = new Proxy(yatd,','window.perf399=async()=>{\n'+fn+'\n};window.__yatd = new Proxy(yatd,')
   const {output:v,browser}=await probe(html,p=>p.evaluate(()=>perf399()),{gpu:true,context:{deviceScaleFactor:2.625,viewport:{width:411,height:692}}})
   for(const k of ['times','idle','moving','actions'])v[k]=stats(v[k])
   result[name]={...v,browser}
   console.log(name,JSON.stringify(result[name]))
 }
 fs.writeFileSync(path.join(__dirname,'../out/perf.json'),JSON.stringify(result,null,2))
})().catch(err=>{console.error(err.stack?.slice(0,600));process.exitCode=1})
