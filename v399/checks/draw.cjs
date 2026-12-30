
'use strict'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {run:probe,once}=require('./harness.cjs')
async function check399(){
 let seed=414
 const ok=(x,m)=>{if(!x)throw Error(m)}
 const dismiss=()=>{for(let i=0;i<20&&modalKind;i++)closeModal()}
 Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 userStarted=true;realNow=4;paused=false;dismiss();setOnb(5);newRun(false,ONB_FULL);dismiss()
 run.tut=-1;run.wave=6;startBuild(true);dismiss();fl.essence=10;resize()
 const need=hungerNeed(6),rate=mods.stoneHeart?.75:1
 fl.essence=need*rate
 ok(balance399(6).earn===0,'exact')
 ok(balance399(6,.01).earn>0,'short')
 fl.essence=0;startWave();dismiss();paused=false
 for(let i=0;i<360&&fl.heroes.length<2;i++){realNow+=1/60;speechClock+=1/60;advance399(1/60);dismiss()}
 await entry39.load();await GHField39.prepare();resize()
 const heroes=fl.heroes,h=heroes[0],r=heroes[1]
 ok(h&&r,'two heroes '+fl.phase+' '+fl.time+' '+fl.heroes.length)
 const fearless=fl.fearless;fl.fearless=false
 const thresholds=[]
 for(const [trait,cap,threshold] of [['hothead',100,110],['coward',80,80],['',100,100]]){
   const a={...h,courage:cap,trait}
   for(const v of [threshold-1,threshold,threshold+1]){
     a.fear=v
     const band=ydRingState(a,false).bands[1][1]
     ok(fearCap399(a)===threshold&&(band===28)===(v>=threshold),'ring '+trait+' '+v)
     thresholds.push([v,band])
   }
 }
 fl.fearless=true;ok(fearCap399({...h,courage:100,trait:'hothead'})===143,'fearless')
 fl.fearless=fearless
 const path=shortestPath(),[x,y]=path[2]||path[0]
 for(let i=0;i<heroes.length;i++){
   const a=heroes[i],p=path[Math.min(2+i,path.length-1)]
   Object.assign(a,{x:p[0],y:p[1],nx:null,ny:null,dead:false,fled:false,gone:false,delay:0,face:i%2?1:-1})
 }
 const engine=prepareV3(),canvas=document.getElementById('native-hud39')
 const orig=CanvasRenderingContext2D.prototype.strokeText
 let labels=0,pixelMiss=0
 CanvasRenderingContext2D.prototype.strokeText=function(s,x,y,...a){
   if(s==='Groza'||s==='−18'){
    if(this.canvas!==canvas)throw Error('wrong layer')
    const m=this.getTransform()
    labels++
    if(Math.abs(x*m.a+m.e-Math.round(x*m.a+m.e))>.001||Math.abs(y*m.d+m.f-Math.round(y*m.d+m.f))>.001)pixelMiss++
   }
   return orig.call(this,s,x,y,...a)
 }
 const show=(pitch=30)=>{
    setPitchNow(pitch);VIEW.from=VIEW.to=pitch;VIEW.t=1
    cam.s=60;centerOn(x+.5,y+.5)
    floatTile(x,y,'Groza','#edc8ff',15,-1.7)
    floatTile(x,y,'−18','#ff9090',15,-2)
    draw()
    ok(engine.gl.getError()===0,'GL')
 }
 for(const pitch of [30,55]){
   show(pitch)
   h.crystal=true;fl.party.carrierId=h.id
   for(const field of ['wetUntil','burnUntil','rootUntil','poisonUntil'])h[field]=fl.time+5
   show(pitch)
   fl.time+=.28;show(pitch)
   ydSendCrystal(h,r);h.crystal=false;r.crystal=true;r.crystalFrom=h.id;fl.party.carrierId=r.id
   if(fl.gemFlight){fl.gemFlight.age=.18;show(pitch);fl.gemFlight.age=.42}
   show(pitch)
   fl.gemFlight=null;r.crystal=false;fl.party.carrierId=-1
   fl.gem={x,y,at:fl.time-.24,by:h.id,last:fl.time,since:fl.time-.21}
   show(pitch)
   fl.gem=null
 }
 ok(labels>0&&!pixelMiss,'labels '+labels+' '+pixelMiss)
 const dpr=window.devicePixelRatio
 ok(Math.abs(canvas.width-FW*dpr)<=1,'native pixels')
 S.split=1;SPLIT.k=1;SPLIT.ang=.333;SPLIT.want=true
 SPLIT.gid=new Map(heroes.map((a,i)=>[a.id,i%2]))
 SPLIT.polys=splitPolys(SPLIT.ang);SPLIT.fullPolys=splitPolys(SPLIT.ang,true)
 SPLIT.cams=[0,1].map((n)=>({...cam,ax:0,ay:0,s:55,ox:cam.ox+n*60,oy:cam.oy}))
 h.crystal=true;fl.party.carrierId=h.id;show(30);ok(splitViews()?.length===2,'split')
 CanvasRenderingContext2D.prototype.strokeText=orig
 fl.fed=need-.01;fl.essence=.01*rate;feedHeart()
 ok(fl.hunger?.fed&&fl.essence<1e-6,'settlement')
 return {dpr,labels,pixelMiss,thresholds,frames:engine.stats.frames}
}
;(async()=>{
 let html=fs.readFileSync(process.argv[2]||'v399/out/game.html','utf8')
 html=once(html,'  function frame(now) {','  function frame(now) {return;')
 html=once(html,'  const yatd = { longDoc:','window.check399='+check399.toString()+';\n  const yatd = { longDoc:')
 for(const dpr of [1,2,2.625]){
   const result=await probe(html,p=>p.evaluate(()=>check399()),{gpu:true,context:{deviceScaleFactor:dpr,viewport:{width:411,height:692}}})
   assert.equal(result.output.dpr,dpr);console.log('PASS',JSON.stringify(result.output))
 }
})().catch(err=>{console.error(err.stack?.slice(0,770));process.exitCode=1})
