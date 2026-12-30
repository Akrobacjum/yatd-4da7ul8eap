'use strict'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {run,once,sha}=require('./harness.cjs')
const opt=process.env,folder=path.join(__dirname,'../out/rc5')
fs.mkdirSync(folder,{recursive:true})
const [file='v399/out/game.html',tag='display5']=process.argv.slice(2)
const code=fs.readFileSync(file,'utf8')
let s=once(code,'window.__yatd = new Proxy(yatd,',`window.startDesk5=()=>{
 const p=ydReadProfile(false)
 p.halls=ydHallPlans.map(h=>h.theme)
 p.owned=[...new Set([...YD_BASIC,...YD_STOCK.map(v=>v.id)])]
 p.workshop.levels=Object.fromEntries(p.owned.map(t=>[t,3]))
 p.workshop.rooms=Object.fromEntries(p.halls.filter(t=>!ydSocialRooms.includes(t)&&t!=='album').map(t=>[t,3]))
 ydSaveProfile(p,false);setGfxMode('${opt.MODE||"ultra"}');ydOffice(document.getElementById('card'))
};window.__yatd = new Proxy(yatd,`)
s=once(s,' canvas.getCamera39=()=>',` window.office5={
    frame:frameOffice39,cam:()=>canvas.getCamera39(),
    info:()=>[nodes.length,resident39.length,workers39.length,frame392?.visible?.length,canvas.width,canvas.height,officeLevel399,canvas.dataset.renderer,canvas.dataset.rig399,engineV3?.gl.getError()]
 };canvas.getCamera39=()=>`)
s=once(s,'    const draw=[],voices=[],t=still39?0:time39;',`    const draw=[],voices=[],t=still39?0:time39;
    const mark5=performance.now();`)
s=once(s,'    captionLayer39(voices,w,h,t)',`    captionLayer39(voices,w,h,t)
    if(window.frames5)frames5.push([mark5,performance.now()-mark5,t,draw.length,ox,oy,k,engineV3?.stats.estateFrames]);`)
if(s.includes('const lane={active:true,ready:false,worker,')){
 s=once(s,'worker.onmessage=({data})=>{',`worker.onmessage=({data})=>{
 if(window.jobs5&&data!=='ready'&&i===0)jobs5.push([performance.now(),lane.sent.length]);`)
}else s=once(s,'painter399.onmessage=({data})=>{',`painter399.onmessage=({data})=>{
 if(window.jobs5&&data!=='ready')jobs5.push([performance.now(),sent399.length]);`)
s=once(s,'          q.c.clearRect(0,0,224,160);', '          q.local5=(q.local5||0)+1;q.c.clearRect(0,0,224,160);')
const poseAnchor=s.includes('    const y8=-135+')?'    const y8=-135+':'    pen.drawImage(q.bitmap||q.sheet,'
s=once(s,poseAnchor,`    if(window.rigs5){
    let u=rigs5.get(a);if(!u){u={pose:opt.pose,type:a.type,far,stamps:[]};rigs5.set(a,u)}
    const current5=q.bitmap||q.local5;
    if(last5.get(a)!==current5){u.stamps.push(performance.now());last5.set(a,current5)}
    }
${poseAnchor}`)
const stats=a=>{
 const s=a.slice().sort((x,y)=>x-y)
 return [.5,.95,.99,1].map(q=>+Number(s[Math.max(0,Math.ceil(q*s.length)-1)]||0).toFixed(2))
}
const step=a=>stats(a.slice(1).map((v,i)=>v-a[i]))
const result={hash:sha(code),mode:opt.MODE||'ultra',display:[+opt.WIDTH||2560,+opt.HEIGHT||1440,+opt.DPR||1]}
function dump(){fs.writeFileSync(path.join(folder,tag+'.json'),JSON.stringify(result,null,2))}
async function inspect(p,c,id){
 const el=p.locator('#office-map39')
 await p.evaluate(()=>office5.frame(true))
 if(id==='pan'){
   const b=await el.boundingBox()
   await p.mouse.move(b.x+b.width*.5,b.y+b.height*.5)
   await p.evaluate(()=>document.getElementById('office-map39').addEventListener('pointerdown',e=>window.pointer5=e.pointerId,{once:true}))
   await p.mouse.down()
 }
 await p.waitForTimeout(280)
 const cats=opt.CATS||'cc,benchmark,viz,blink.user_timing,disabled-by-default-devtools.timeline.frame'
 const canTrace=!opt.NOTRACE
 const events=[]
 const collect=({value})=>events.push(...value)
 if(canTrace){
    c.on('Tracing.dataCollected',collect)
    await c.send('Tracing.start',{categories:cats,options:'record-as-much-as-possible',transferMode:'ReportEvents'})
 }
 const {rows,jobs,rigs,info,walk,duration}=await p.evaluate(async ({id,span})=>{
   window.frames5=[];window.jobs5=[];window.rigs5=new Map();window.last5=new WeakMap()
   const walk=[],el=document.getElementById('office-map39')
   const box=el.getBoundingClientRect()
   const wheel=()=>el.dispatchEvent(new WheelEvent('wheel',{clientX:box.left+100,clientY:box.top+100,deltaY:120,bubbles:true,cancelable:true}))
   const a=performance.now()
   performance.mark('officeStart5')
   await new Promise(resolve=>{
     function draw(t){
       const d=(t-a)/1000
       if(d>=span/1000){resolve();return}
       if(id==='pan')el.dispatchEvent(new PointerEvent('pointermove',{pointerId:window.pointer5,pointerType:'mouse',buttons:1,bubbles:true,
          clientX:box.left+box.width*.5+255*Math.sin(d*3),clientY:box.top+box.height*.5+111*(Math.cos(d*2)-1)}))
       if(id==='wheel'){wheel();wheel()}
       if(id==='hover')el.dispatchEvent(new PointerEvent('pointermove',{pointerType:'mouse',clientX:box.left+box.width*.5+280*Math.sin(d*3),clientY:box.top+box.height*.5+250*Math.sin(d*6)}))
       walk.push(performance.now())
       requestAnimationFrame(draw)
     }
     requestAnimationFrame(draw)
   })
   performance.mark('officeEnd5')
   const res={duration:performance.now()-a,rows:frames5,jobs:jobs5,rigs:[...rigs5.values()],info:office5.info(),walk}
   window.frames5=window.jobs5=window.rigs5=window.last5=null;return res
 },{id,span:+opt.SPAN||2200})
 let traces={}
 if(canTrace){
   const done=new Promise(resolve=>c.once('Tracing.tracingComplete',resolve))
   await c.send('Tracing.end');const end=await done;c.off('Tracing.dataCollected',collect)
   assert(!end.dataLossOccurred)
   const start=events.find(e=>e.name==='officeStart5')?.ts
   const stop=events.find(e=>e.name==='officeEnd5')?.ts
   assert(start&&stop)
   const times=new Map()
   for(const e of events)if(e.ts>=start&&e.ts<stop){
      const k=e.name+' '+e.ph
      if(!times.has(k))times.set(k,[])
      times.get(k).push(e.ts*.001)
   }
   for(const [k,a] of times)if(/(swap|present|BeginFrame$|DrawFrame|DroppedFrame|FrameReporter|PipelineReporter|SubmitCompositorFrame|FrameDisplayed|RasterTask)/i.test(k)){
      traces[k]=[a.length,...step(a.sort((x,y)=>x-y))]
   }
   // Count each source frame once. Chromium can report the same frame
   // twice when it forks the pipeline for partial presentation.
   const seen=new Map(),swaps=[]
   const status={}
   for(const e of events)if(e.ts>=start&&e.ts<stop&&e.name==='PipelineReporter'&&e.ph==='b'){
      const r=e.args.frame_reporter
      if(!r||r.frame_type==='FORKED')continue
      const k=[r.layer_tree_host_id,r.frame_source,r.frame_sequence].join('/')
      if(seen.has(k))continue
      seen.set(k,r.state)
      status[r.state]=(status[r.state]||0)+1
      if(r.state==='STATE_PRESENTED_ALL')swaps.push(e.ts*.001)
   }
   traces.presentation={status,fullHz:+(swaps.length*1e6/(stop-start)).toFixed(1),spacing:step(swaps.sort((a,b)=>a-b))}
   if(opt.RAW)fs.writeFileSync(path.join(folder,tag+'-'+id+'.trace'),JSON.stringify(events.filter(e=>/office(Start|End)5|[pP]resent|DrawFrame|FrameReporter|PipelineReporter|DroppedFrame|[sS]wap|SubmitCompositorFrame|FrameDisplayed|^BeginFrame$/.test(e.name))))
 }
 if(id==='pan'){
   await p.mouse.up()
   assert(new Set(rows.map(r=>r[4])).size>28,'pan did not move the camera')
 }
 const hz=n=>+(n*1000/duration).toFixed(1)
 const out=result[id]={info,duration,raf:hz(walk.length),rafs:step(walk),draws:hz(rows.length),time:step(rows.map(r=>r[0])),js:stats(rows.map(r=>r[1])),batches:hz(jobs.length),wait:step(jobs.map(x=>x[0])),batchSize:stats(jobs.map(x=>x[1])),
   frames:rows.length,rigs:rigs.map(r=>({name:r.type,pose:r.pose,hz:hz(r.stamps.length),spacing:step(r.stamps)})),traces}
 const active=out.rigs.filter(r=>r.hz>5)
 out.visual={actors:active.length,medianHz:stats(active.map(r=>r.hz))[0],medianP95:stats(active.map(r=>r.spacing[1]))[0],
    artPerCallback:+(rows.length/walk.length).toFixed(2),positions:new Set(rows.map(r=>r[4]+' '+r[5])).size}
 assert.equal(info[0],28);assert.equal(info.at(-1),0);assert(active.length>=30)
 if(canTrace)assert(traces.presentation.fullHz>0)
 if(id==='wheel'&&s.includes('canvas.toggleTiming5'))assert(rows.length<=walk.length+2)
 dump()
 console.log(id,info.join('/'),out.raf,out.js,'js',out.wait,'worker',out.rigs.slice(0,2))
}
run(s,async(p,c,v)=>{
  result.browser=v
  await p.evaluate(()=>startDesk5())
  await p.waitForFunction(()=>window.office5&&window.v3stats?.scene==='office')
  await p.waitForTimeout(1200)
  await p.evaluate(()=>office5.frame(true));await p.waitForTimeout(950)
  result.cam=await p.evaluate(()=>office5.cam())
  result.device=await p.evaluate(()=>{
     const canvas=Array.from(document.querySelectorAll('canvas')).find(x=>x.dataset.scene==='office'&&x.getContext('webgl2'))
     const gl=canvas?.getContext('webgl2'),ext=gl?.getExtension('WEBGL_debug_renderer_info')
     return {hardware:navigator.hardwareConcurrency,desktop:!!window.YATD_DESKTOP,dpr:devicePixelRatio,visibility:document.visibilityState,gl:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):null}
  })
  for(const id of (opt.PHASES||'still,pan').split(','))await inspect(p,c,id)
},{gpu:true,context:{viewport:{width:result.display[0],height:result.display[1]},hasTouch:false,isMobile:false,deviceScaleFactor:result.display[2]}}).then(()=>process.exit(0),e=>{console.error(e.stack.slice(0,800));process.exit(1)})
