'use strict'
// node v399/checks/perf14-place.cjs perf/game.html perf/placement.json
// Chromium compositor evidence is not a sensor on a physical display.
// Keep the original eight coordinates, input dispatch, renderer and schedule.
// Only the test can time out. No sample is retried or discarded as an outlier.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {run,once,sha}=require('./harness.cjs')
const [file,out]=process.argv.slice(2)
const fixture=fs.readFileSync(path.join(__dirname,'fixture.js'),'utf8')
let source=fs.readFileSync(file,'utf8')
const report={sha:sha(source),kind:'desktop Chromium, software WebGL2 requested',actions:[],requested:8,status:'loading'}
const save=()=>fs.writeFileSync(out,JSON.stringify(report,null,2))
let html=once(source,'window.__yatd = new Proxy(yatd,',`window.prepare14=async()=>{
 ${fixture}
 await wait();await wait();await wait();
 const targets=[];
 for(const cell of cells.values()){
   const p={};
   for(let x=cell.x0;x<=cell.x1&&!p.x;x++)for(let y=cell.y0;y<=cell.y1;y++)if(canPlace('spikes',x,y)){
       p.x=x;p.y=y;break
   }
   if(p.x)targets.push(p)
 }
 selected='spikes';pickTab('traps','spikes');updateTray();
 let job;
 const current=()=>fl.items.get(key(job.x,job.y))?.type;
 const state=()=>({...job,target:current()||null,items:fl.items.size,selected,modal:modalKind,
     phase:fl.phase,hidden:document.hidden,drawn:FP.drawn,now:performance.now()});
 function finish(error){
    if(job.sent)return;
    job.sent=true;
    if(error)job.error=error;
    window.receivedPlacement14(state());
 }
 window.track14={
    async point(index){
      const p=targets.shift();check(p,'no valid target')
      selected='spikes';updateTray();resize();cam.s=44;centerOn(p.x+.5,p.y+.5);wallTick();
      await wait();await wait();
      const [x,y]=W2S(p.x+.5,p.y+.5,0),b=cv.getBoundingClientRect();
      job={index,x:p.x,y:p.y,prior:fl.items.size};
      return {...job,sx:b.left+OX+x,sy:b.top+OY+y,canvas:document.elementFromPoint(b.left+OX+x,b.top+OY+y)===cv,
          valid:canPlace('spikes',p.x,p.y),priorType:current()||null};
    },
    up(e){if(job&&!job.release){
       job.release=performance.now();job.stamp=e.timeStamp;performance.mark('release14');
       job.gesture=gesture?.type||null;job.handled=!!gesture?.handled;job.moved=!!gesture?.moved;
       job.tracked=pointers.has(e.pointerId)
    }},
    hit(wx,wy){if(job?.release&&!job.sent)job.hit=[Math.floor(wx),Math.floor(wy)]},
    begin(){if(job?.release&&!job.sent&&current()==='spikes')job.paint=performance.now()},
    composed(){if(job?.paint&&!job.sent&&current()==='spikes'){
       job.count=fl.items.size;job.done=performance.now();performance.mark('submitted14');
       finish()
    }},state
 }
 cv.addEventListener('pointerup',()=>{
   // The game handles the tap synchronously in its earlier pointerup listener.
   if(!job||job.sent)return;
   job.afterTap=performance.now();
   if(current()!=='spikes')finish('pointerup returned without placing spikes on the target')
 });
 cv.addEventListener('pointercancel',()=>{if(job&&!job.sent)finish('pointercancel')});
 return {rooms:cells.size,items:fl.items.size,available:targets.length}
};window.__yatd = new Proxy(yatd,`)
source=null
html=once(html,'  function endPointer(e) {',"  function endPointer(e) {if(e.type==='pointerup')window.track14?.up(e);")
html=once(html,'  function handleTap(wx, wy, mouse=false) {','  function handleTap(wx, wy, mouse=false) {window.track14?.hit(wx,wy);')
html=once(html,'      e.frame3(V);','      window.track14?.begin();e.frame3(V);')
html=once(html,'        FP.drawn++;','        FP.drawn++;window.track14?.composed();')
const round=x=>+x.toFixed(2)
async function bounded(promise,ms,name){
 let timer
 try{
   return await Promise.race([promise,new Promise((_,reject)=>{
      timer=setTimeout(()=>reject(Error(name+' collection timeout after '+ms+' ms')),ms)
   })])
 }finally{clearTimeout(timer)}
}
function summarize(events){
 const ordered=name=>events.filter(t=>t.name===name).sort((a,b)=>a.ts-b.ts)
 const releases=ordered('release14'),submits=ordered('submitted14'),display=ordered('Display::FrameDisplayed')
 const ups=ordered('InputLatency::MouseUp'),pairs=[]
 // Event ordering alone cannot tie a display tick to the new item. Attach
 // durations only to matching input IDs from this same one-click trace.
 const id=t=>t.id2?.global!=null?'g'+t.id2.global:t.id2?.local!=null?t.pid+'l'+t.id2.local:
      t.id!=null?'i'+t.id:null
 for(const e of ups){
    let duration=e.ph==='X'?e.dur:null
    if(e.ph==='b'&&id(e)!=null){
       const end=ups.find(t=>t.ph==='e'&&t.ts>=e.ts&&id(t)===id(e))
       if(end)duration=end.ts-e.ts
    }
    if(duration!=null)pairs.push({durationMs:round(duration*.001),
        components:e.args?.chrome_latency_info?.component_info?.map(x=>x.component_type)})
 }
 const submit=submits[0],frame=submit&&display.find(t=>t.ts>=submit.ts)
 return {releases:releases.length,submits:submits.length,displays:display.length,
    mouseUpEvents:ups.length,mouseUpLatency:pairs,
    nextDisplayAfterSubmissionMs:frame?round((frame.ts-submit.ts)*.001):null}
}
async function measure(p,c,i){
 const target=await bounded(p.evaluate(index=>track14.point(index),i),75000,'fixture')
 report.inFlight={target,stage:'target'};save()
 assert(target.canvas&&target.valid&&!target.priorType,JSON.stringify(target))
 const events=[]
 const collect=({value})=>{for(const t of value)if(/^(release14|submitted14|Display::FrameDisplayed|InputLatency::MouseUp)$/.test(t.name))events.push(t)}
 // The former trace also recorded up to minutes of fixture movement, which
 // could fill the trace buffer. Finalise each click, even when it fails.
 c.on('Tracing.dataCollected',collect)
 let tracing=false,error,action,trace
 try{
   await c.send('Tracing.start',{categories:'cc,benchmark,viz,input,latencyInfo,blink.user_timing',options:'record-as-much-as-possible',transferMode:'ReportEvents'})
   tracing=true
   report.inFlight.stage='click';save()
   const result=new Promise(resolve=>{receive=resolve})
   // A slow RAF used to time out the polling loop even after the draw.
   // Notify at submission, then stop the watchdog without another RAF.
   const [,a]=await bounded(Promise.all([p.mouse.click(target.sx,target.sy),result]),75000,'click and submission')
   report.inFlight.observed=a
   assert.equal(a.index,i);assert(!a.error,JSON.stringify(a));assert.equal(a.count,a.prior+1)
   assert.equal(a.target,'spikes');assert(a.done>=a.paint&&a.paint>=a.release&&a.release>=a.stamp)
   action={...a,eventToSubmitMs:round(a.done-a.stamp),eventToHandlerMs:round(a.release-a.stamp),
     handlerToSubmitMs:round(a.done-a.release),tapMs:round(a.afterTap-a.release),
     waitBeforeWorldMs:round(a.paint-a.afterTap),worldToSubmitMs:round(a.done-a.paint)}
   report.actions.push(action);report.inFlight.stage='trace';save()
   await p.waitForTimeout(500)
 }catch(e){
   error=e
   try{report.inFlight.state=await bounded(p.evaluate(()=>track14.state()),3500,'diagnostics')}
   catch(err){report.inFlight.diagnosticError=err.message}
   save()
 }finally{
   receive=null
   if(tracing)try{
      const end=new Promise(r=>c.once('Tracing.tracingComplete',r))
      const [,done]=await bounded(Promise.all([c.send('Tracing.end'),end]),25000,'trace')
      trace={...summarize(events),dataLoss:!!done.dataLossOccurred}
      report.inFlight.trace=trace
      if(action){action.trace=trace;action.nextDisplayAfterSubmissionMs=trace.nextDisplayAfterSubmissionMs}
      save()
      assert(!trace.dataLoss);assert.equal(trace.releases,1);assert.equal(trace.submits,1)
   }catch(e){report.inFlight.traceError=e.message;error??=e;save()}
   c.off('Tracing.dataCollected',collect)
 }
 if(error)throw error
 delete report.inFlight
 console.log(i,action.x,action.y,action.count,action.eventToSubmitMs,action.eventToHandlerMs,action.handlerToSubmitMs)
 report.displays=report.actions.reduce((n,a)=>n+a.trace.displays,0)
 report.mouseUpEvents=report.actions.reduce((n,a)=>n+a.trace.mouseUpEvents,0)
 report.mouseUpLatency=report.actions.flatMap(a=>a.trace.mouseUpLatency)
 save()
}
let receive=null
run(html,async(p,c,version)=>{
 report.version=version
 await p.exposeFunction('receivedPlacement14',a=>{if(a.index===report.inFlight?.target.index)receive?.(a)})
 report.scene=await p.evaluate(()=>prepare14());report.status='running';save();console.log(report.scene)
 assert.equal(report.scene.rooms,26);assert.equal(report.scene.items,71);assert(report.scene.available>=report.requested)
 for(let i=0;i<report.requested;i++)await measure(p,c,i)
 assert.equal(report.actions.length,report.requested)
 const p95=k=>report.actions.map(a=>a[k]).sort((a,b)=>a-b)[Math.ceil(.95*report.actions.length)-1]
 report.p95=Object.fromEntries(['eventToSubmitMs','eventToHandlerMs','handlerToSubmitMs','tapMs','waitBeforeWorldMs','worldToSubmitMs'].map(k=>[k,p95(k)]))
 report.presentation='Physical presentation not measured. Next compositor event may belong to a frame already in flight.'
 report.graphicsError=await p.evaluate(()=>document.querySelector('[data-scene="dungeon"]').getContext('webgl2').getError())
 save();assert.equal(report.graphicsError,0)
},{gpu:true,context:{viewport:{width:1280,height:720},hasTouch:false,isMobile:false,deviceScaleFactor:1}}).then(()=>{
 report.status='complete';save()
 console.log('PASS',report.actions.length,'actions',report.displays,'display events',report.mouseUpLatency.length,'input latencies',report.p95)
}).catch(e=>{report.status='failed';report.error=e.stack.slice(0,800);save();console.error(report.error);process.exitCode=1})
