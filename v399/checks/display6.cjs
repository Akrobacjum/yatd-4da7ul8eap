'use strict'
// A high-rate input source crosses the browser input pipeline instead of
// injecting exactly one pointer event from inside each animation callback.
const {run,once,sha}=require('./harness.cjs')
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const folder=path.join(__dirname,'../out/office6'),opt=process.env
fs.mkdirSync(folder,{recursive:true})
const file=process.argv[2]||path.join(__dirname,'../out/game.html')
const mode=opt.MODE||'ultra'
assert(['ultra','auto60','auto30'].includes(mode))
function fixture(s){
 s=once(s,'window.__yatd = new Proxy(yatd,',`window.startDesk6=()=>{
   const p=ydReadProfile(false)
   ydLaunched=true;ydNoticeShown=true;ydTourOffered=true;
   p.halls=ydHallPlans.map(h=>h.theme)
   p.owned=[...new Set([...YD_BASIC,...YD_STOCK.map(v=>v.id)])]
   p.workshop.levels=Object.fromEntries(p.owned.map(t=>[t,3]))
   p.workshop.rooms=Object.fromEntries(p.halls.filter(t=>!ydSocialRooms.includes(t)&&t!=='album').map(t=>[t,3]))
   ydSaveProfile(p,false);setGfxMode('${mode}');ydOffice(document.getElementById('card'))
 };window.__yatd = new Proxy(yatd,`)
 return once(s,' canvas.getCamera39=()=>',` window.office6={
    frame:frameOffice39,cam:()=>canvas.getCamera39(),
    info:()=>({rooms:nodes.length,roomsWithActors:resident39.length,couriers:workers39.length,width:canvas.width,height:canvas.height,
       level:officeLevel399,renderer:canvas.dataset.renderer,rig:canvas.dataset.rig399,err:engineV3?.gl.getError(),k,ox,oy,pitch,
       stats:{...engineV3.stats}})
 };canvas.getCamera39=()=>`)
}
const stats=arr=>{
 const v=arr.slice().sort((a,b)=>a-b)
 return [.5,.95,.99,1].map(q=>+(v[Math.max(0,Math.ceil(q*v.length)-1)]||0).toFixed(2))
}
const spacing=a=>stats(a.slice(1).map((v,i)=>v-a[i]))
const snap=x=>+x.toFixed(2)
module.exports={folder,file,fixture}
async function bench(){
 const code=fs.readFileSync(file,'utf8')
 let s=fixture(code)
 s=once(s,'    const pending=officeRate399.note(t*1000,performance.now()-stamp,',`
    if(window.rows6)rows6.push([stamp,performance.now()-stamp,ox,oy,engineV3.stats.estateFrames,office6.event,office6.stamp,performance.now()]);
    const pending=officeRate399.note(t*1000,performance.now()-stamp,`)
 s=once(s,'fingers.set(e.pointerId,p)\n };\n canvas.onpointermove=e=>{',`fingers.set(e.pointerId,p)
 };
 canvas.onpointermove=e=>{
   if(window.rows6){office6.event++;office6.stamp=e.timeStamp;office6.raw+=Math.max(1,e.getCoalescedEvents?.().length||0)}
 `)
 const [width,height,dpr]=[+opt.WIDTH||2560,+opt.HEIGHT||1440,+opt.DPR||1]
 const span=+opt.SPAN||3500
 const result={sha:sha(code),mode,width,height,dpr,span,quantiles:[50,95,99,100]}
 const tag=path.basename(process.argv[3]||'pan6')
 await run(s,async(p,c,version)=>{
   result.version=version
   await p.evaluate(()=>startDesk6())
   await p.waitForFunction(()=>window.office6&&window.v3stats?.scene==='office')
   await p.waitForTimeout(1000)
   await p.evaluate(()=>office6.frame(true));await p.waitForTimeout(870)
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
   for(const kind of (opt.PHASES||'mouse,raf').split(',')){
     await p.evaluate(()=>office6.frame(true))
     await p.mouse.move(x,y)
     await p.evaluate(()=>document.getElementById('office-map39').addEventListener('pointerdown',e=>office6.id=e.pointerId,{once:true}))
     await p.mouse.down()
     await p.mouse.move(x+8,y)
     await p.waitForTimeout(320)
     const metrics=async()=>Object.fromEntries((await c.send('Performance.getMetrics')).metrics.map(m=>[m.name,m.value]))
     const traces=[],collect=({value})=>{for(const e of value)if(e.name==='PipelineReporter'&&e.ph==='b'||e.name==='panStart6'||e.name==='panEnd6')traces.push(e)}
     c.on('Tracing.dataCollected',collect)
     await c.send('Tracing.start',{categories:'benchmark,blink.user_timing,cc',options:'record-as-much-as-possible',transferMode:'ReportEvents'})
     const m0=await metrics()
     const before=await p.evaluate(()=>{
       office6.event=office6.raw=0;office6.stamp=0
       const a=office6.info();window.rows6=[];performance.mark('panStart6');return a
     })
     let sent=0
     if(kind==='mouse'){
       const start=performance.now(),pending=[]
       // PC mouse path, nominal 1 ms polling, no blocking on individual ACKs.
       // Actual event count and input coalescing are reported separately.
       for(let d=0;d<span;d=performance.now()-start){
          pending.push(c.send('Input.dispatchMouseEvent',{type:'mouseMoved',button:'left',buttons:1,
             x:x+8+240*Math.sin(.004*d),y:y+150*Math.sin(.005*d),pointerType:'mouse'}))
          sent++
          await new Promise(resolve=>setTimeout(resolve,1))
       }
       await Promise.all(pending)
     }else{
       sent=await p.evaluate(({x,y,span})=>new Promise(resolve=>{
          const map=document.getElementById('office-map39'),a=performance.now()
          let n=0
          function update(){
             const d=performance.now()-a
             if(d>=span){resolve(n);return}
             map.dispatchEvent(new PointerEvent('pointermove',{pointerId:office6.id,pointerType:'mouse',buttons:1,bubbles:true,
               clientX:x+8+240*Math.sin(.004*d),clientY:y+150*Math.sin(.005*d)}))
             n++;requestAnimationFrame(update)
          }
          update()
       }),{x,y,span})
     }
     const {rows,events,raw,after}=await p.evaluate(()=>{
        performance.mark('panEnd6')
        const rows=rows6;window.rows6=null
        return {rows,events:office6.event,raw:office6.raw,after:office6.info()}
     })
     const m1=await metrics()
     const end=new Promise(resolve=>c.once('Tracing.tracingComplete',resolve))
     await c.send('Tracing.end');assert(!(await end).dataLossOccurred)
     c.off('Tracing.dataCollected',collect)
     await p.mouse.up()
     const t0=traces.find(e=>e.name==='panStart6').ts,t1=traces.find(e=>e.name==='panEnd6').ts
     const seen=new Set(),present=[],states={}
     for(const e of traces)if(e.ts>=t0&&e.ts<t1){
       const r=e.args?.frame_reporter
       if(!r||r.frame_type==='FORKED')continue
       const key=[r.layer_tree_host_id,r.frame_source,r.frame_sequence].join('/')
       if(seen.has(key))continue
       seen.add(key);states[r.state]=(states[r.state]||0)+1
       if(r.state==='STATE_PRESENTED_ALL')present.push(e.ts*.001)
     }
     const dt=(t1-t0)*.000001,hz=n=>snap(n/dt)
     const motion=rows.filter((r,i)=>i>0&&(r[2]!==rows[i-1][2]||r[3]!==rows[i-1][3]))
     const active=motion.filter(r=>r[6]>0)
     const delta=k=>(after.stats[k]||0)-(before.stats[k]||0)
     const views=delta('estateFrames')
     assert(views>10&&motion.length>10&&present.length>10);assert.equal(after.err,0);assert.equal(before.k,after.k)
     const r=result[kind]={dt:snap(dt),input:hz(sent),coalesced:hz(raw),moves:hz(events),ticks:hz(rows.length),motion:hz(motion.length),
       drawMs:stats(rows.map(v=>v[1])),motionSpacing:spacing(motion.map(v=>v[0])),eventToDrawMs:stats(active.map(v=>v[7]-v[6])),
       presentHz:hz(present.length),presentSpacing:spacing(present.sort((a,b)=>a-b)),states,views,
       trianglesPerView:Math.round(delta('tris')/views),callsPerView:snap(delta('calls')/views),
       bakes:delta('bakes6'),slides:delta('slides6'),layouts:m1.LayoutCount-m0.LayoutCount,
       styleMs:snap(1000*(m1.RecalcStyleDuration-m0.RecalcStyleDuration)),
       scriptMs:snap(1000*(m1.ScriptDuration-m0.ScriptDuration))}
     console.log(kind,r)
     fs.writeFileSync(path.join(folder,tag+'.json'),JSON.stringify(result,null,2))
   }
 },{gpu:true,context:{viewport:{width,height},hasTouch:false,isMobile:false,deviceScaleFactor:dpr}})
}
if(require.main===module)bench().then(()=>process.exit(0),e=>{console.error(e.stack.slice(0,970));process.exit(1)})
