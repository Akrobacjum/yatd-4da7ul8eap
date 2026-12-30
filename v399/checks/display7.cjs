'use strict'
// Use the browser input queue. A scheduled scene refresh, a hover label
// actually painted, and a frame leaving the compositor are distinct events.
const {file,fixture}=require('./display6.cjs')
const {once,run,sha}=require('./harness.cjs')
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const folder=path.join(__dirname,'../out/office7'),opt=process.env
fs.mkdirSync(folder,{recursive:true})
const name=path.basename(process.argv[3]||'pan7')
const source=fs.readFileSync(file,'utf8')
function instrument(){
 let s=fixture(source)
 s=once(s,'};canvas.getCamera39=()=>',`};
 window.desk7={
   reset(){
      const a={frames:[],moves:[],changes:[],labels:[],n:0,stamp:null,raw:0,blits:0,redraws:0,buttonMoves:0};
      window.q7=a;performance.mark('start7');return office6.info()
   },
   stop(){performance.mark('end7');const q=q7;window.q7=null;return {q,after:office6.info()}},
   labels:()=>[...nodes].map(n=>({id:n.id,x:ox+n.X*k,y:oy+n.Y*k,button:doors39.some(d=>d.node===n&&!d.control.hidden)})),
   hit:(x,y)=>find(x,y)?.id,
   inspect:()=>[selected?.id,selected?.label,queued392]
 }
 canvas.addEventListener('pointermove',ev=>{
   if(!window.q7)return;
   q7.raw+=Math.max(1,ev.getCoalescedEvents?.().length||0)
   q7.stamp=ev.timeStamp
   q7.moves.push([ev.timeStamp,performance.now(),ev.clientX,ev.clientY])
 },{capture:true,passive:true})
 canvas.getCamera39=()=>`)
 s=once(s,' function hover(n){',` function hover(n){
   if(window.q7&&selected!==n&&n&&q7.stamp!=null)q7.changes.push([q7.stamp,performance.now(),n.id,doors39.some(d=>d.node===n&&!d.control.hidden)]);
 `)
 s=once(s,'    const pending=officeRate399.note(t*1000,performance.now()-stamp,',`
    if(window.q7)q7.frames.push([stamp,performance.now(),ox,oy,q7.stamp])
    const pending=officeRate399.note(t*1000,performance.now()-stamp,`)
 s=once(s,'    if(foreground393)pen.drawImage(fore,0,0,w,h);',`    if(foreground393)pen.drawImage(fore,0,0,w,h);
    if(window.q7&&foreground393){
       q7.blits++
       if(selected?.label&&q7.labels.at(-1)?.[0]!==q7.changes.length)q7.labels.push([q7.changes.length,performance.now(),selected.id])
    }`)
 s=once(s,'    if(foreground393)f.clearRect(0,0,w,h);',`    if(window.q7)q7.redraws++;
    if(foreground393)f.clearRect(0,0,w,h);`)
 if(s.includes('function label7(')){
    s=once(s,'    node.label=rect7;',`    node.label=rect7;
    if(window.q7&&q7.labels.at(-1)?.[0]!==q7.changes.length)q7.labels.push([q7.changes.length,performance.now(),node.id]);`)
 }
 return s
}
const round=x=>+Number(x).toFixed(2)
function quantiles(a){
 const v=a.slice().sort((x,y)=>x-y)
 return [.5,.95,.99,1].map(q=>round(v[Math.ceil(q*v.length)-1]||0))
}
const spacing=a=>quantiles(a.slice(1).map((v,i)=>v-a[i]))
const traceKeys=new Set(['start7','end7','InputLatency::MouseMove','Display::FrameDisplayed'])
function traceStats(traces){
 const t0=traces.find(e=>e.name==='start7').ts,t1=traces.find(e=>e.name==='end7').ts
 const duration=(t1-t0)*.000001
 // Events arrive in several chunks and their short IDs can be reused.
 const pending=new Map(),lengths=[],scheduled=[],display=[]
 for(const e of traces.sort((a,b)=>a.ts-b.ts)){
    if(e.name==='Display::FrameDisplayed'&&e.ts>=t0&&e.ts<t1)display.push(e.ts*.001)
    if(e.name!=='InputLatency::MouseMove')continue
    const key=e.pid+' '+e.id
    if(e.ph==='b'){pending.set(key,e);continue}
    const start=pending.get(key);pending.delete(key)
    if(!start||start.ts<t0||start.ts>=t1)continue
    const r=start.args.chrome_latency_info
    if(r.is_coalesced)continue
    const dt=(e.ts-start.ts)*.001
    lengths.push(dt)
    if(r.component_info.some(x=>x.component_type.endsWith('RENDERING_SCHEDULED_MAIN')))scheduled.push(dt)
 }
 return {duration:round(duration),traceMoves:lengths.length,latencyMs:quantiles(lengths),renderScheduled:scheduled.length,
    scheduledMs:quantiles(scheduled),displayHz:round(display.length/duration),displayIntervalMs:spacing(display)}
}
async function bench(){
 const span=+opt.SPAN||3000
 const width=+opt.WIDTH||2560,height=+opt.HEIGHT||1440,dpr=+opt.DPR||1
 const result={sha:sha(source),mode:opt.MODE||'ultra',display:[width,height,dpr],span,quantiles:[50,95,99,100]}
 const input=(c,x,y,drag)=>c.send('Input.dispatchMouseEvent',{type:'mouseMoved',x,y,pointerType:'mouse',button:drag?'left':'none',buttons:drag?1:0})
 await run(instrument(),async(p,c,v)=>{
   result.browser=v
   await p.evaluate(()=>startDesk6())
   await p.waitForFunction(()=>window.office6&&window.v3stats?.scene==='office')
   await p.waitForTimeout(1000)
   await p.evaluate(()=>office6.frame(true));await p.waitForTimeout(840)
   const map=p.locator('#office-map39'),box=await map.boundingBox()
   result.start=await p.evaluate(()=>office6.info())
   assert.equal(result.start.rooms,28);assert.equal(result.start.err,0)
   result.device=await p.evaluate(()=>{
      const canvas=Array.from(document.querySelectorAll('canvas')).find(x=>x.dataset.scene==='office'&&x.getContext('webgl2'))
      const gl=canvas?.getContext('webgl2'),ext=gl?.getExtension('WEBGL_debug_renderer_info')
      return {ua:navigator.userAgent,threads:navigator.hardwareConcurrency,dpr:devicePixelRatio,visibility:document.visibilityState,gl:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):null}
   })
   const x=box.x+box.width*.5,y=box.y+box.height*.5
   await c.send('Performance.enable')
   const metrics=async()=>Object.fromEntries((await c.send('Performance.getMetrics')).metrics.map(m=>[m.name,m.value]))
   for(const kind of (opt.PHASES||'hover,pan').split(',')){
     await p.evaluate(()=>office6.frame(true))
     await p.mouse.move(x,y)
     const drag=kind==='pan',idle=kind==='idle'
     assert(idle||drag||kind==='hover')
     if(drag){await p.mouse.down();await p.mouse.move(x+8,y)}
     await p.waitForTimeout(340)
     const traces=[],collect=({value})=>{for(const e of value)if(traceKeys.has(e.name))traces.push(e)}
     c.on('Tracing.dataCollected',collect)
     await c.send('Tracing.start',{categories:'cc,benchmark,viz,input,latencyInfo,blink.user_timing',options:'record-as-much-as-possible',transferMode:'ReportEvents'})
     const m0=await metrics()
     const before=await p.evaluate(()=>desk7.reset())
     const start=performance.now(),pending=[]
     if(idle)await p.waitForTimeout(span)
     for(let d=0;!idle&&d<span;d=performance.now()-start){
        pending.push(drag?input(c,x+8+240*Math.sin(.004*d),y+150*Math.sin(.005*d),true)
                           :input(c,x+box.width*.32*Math.sin(.007*d),y+box.height*.16*Math.sin(.009*d),false))
        await new Promise(resolve=>setTimeout(resolve,1))
     }
     await Promise.all(pending)
     const {q,after}=await p.evaluate(()=>desk7.stop())
     const m1=await metrics()
     await p.waitForTimeout(130)
     const end=new Promise(resolve=>c.once('Tracing.tracingComplete',resolve))
     await c.send('Tracing.end');assert(!(await end).dataLossOccurred)
     c.off('Tracing.dataCollected',collect)
     if(drag)await p.mouse.up()
     const r=result[kind]=traceStats(traces)
     const hz=n=>round(n/r.duration)
     const motion=q.frames.filter((v,i,a)=>i>0&&(v[2]!==a[i-1][2]||v[3]!==a[i-1][3]))
     const labels=q.labels.filter(([id,,n])=>q.changes[id-1]?.[2]===n)
     const delta=k=>(after.stats[k]||0)-(before.stats[k]||0)
     Object.assign(r,{sent:hz(pending.length),raw:hz(q.raw),events:hz(q.moves.length),
        toHandlerMs:quantiles(q.moves.map(([a,b])=>b-a)),ticks:hz(q.frames.length),drawMs:quantiles(q.frames.map(([a,b])=>b-a)),
        camera:hz(motion.length),cameraSpacingMs:spacing(motion.map(v=>v[1])),
        pointerToCameraMs:quantiles(motion.filter(v=>v[4]!=null).map(v=>v[1]-v[4])),
        labelRequests:q.changes.filter(x=>!x[3]).length,labelCount:labels.filter(([id])=>!q.changes[id-1][3]).length,
        pointerToLabelMs:quantiles(labels.map(([id,end])=>end-q.changes[id-1][0])),
        selectionToLabelMs:quantiles(labels.map(([id,end])=>end-q.changes[id-1][1])),
        fullCopies:q.blits,redraws:q.redraws,layouts:m1.LayoutCount-m0.LayoutCount,
        styleMs:round(1000*(m1.RecalcStyleDuration-m0.RecalcStyleDuration)),scriptMs:round(1000*(m1.ScriptDuration-m0.ScriptDuration)),
        views:delta('estateFrames'),triangles:delta('tris'),calls:delta('calls'),
        leaves:delta('sillDraws8'),resolved:delta('resolves8'),pages:delta('sillBakes8')})
     assert(q.frames.length>20&&r.displayHz>0);assert.equal(after.err,0);assert.equal(before.k,after.k)
     if(drag)assert(motion.length>10)
     else if(idle)assert.equal(motion.length,0)
     else assert(labels.length>3)
     console.log(kind,r)
     fs.writeFileSync(path.join(folder,name+'.json'),JSON.stringify(result,null,2))
   }
 },{gpu:true,context:{viewport:{width,height},hasTouch:false,isMobile:false,deviceScaleFactor:dpr}})
}
module.exports={folder,file,fixture}
if(require.main===module)bench().then(()=>process.exit(0),e=>{console.error(e.stack.slice(0,900));process.exit(1)})
