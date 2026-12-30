
'use strict'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {run,once,sha}=require('./harness.cjs')
const folder=path.resolve(__dirname,'../out/rc3')
fs.mkdirSync(folder,{recursive:true})
const [file,label='live3',mode='auto60']=process.argv.slice(2)
const fixture=fs.readFileSync(path.resolve(__dirname,'fixture.js'),'utf8').replace('auto60',mode)
// The real browser supplies frame times, independently of the 144 Hz replay.
async function measure(ms){
 // The player inspects the build before launching the wave. Time the
 // first full map upload separately from the raid, including the first
 // moving frame in the raid measurement.
 const cold=performance.now()
 draw()
 const initialMapMs=performance.now()-cold
 for(let j=0;j<12;j++){await wait();draw()}
 setTrayOpen(false,true);trayTick(2,2);resize()
 run.id='wave3-repeat';seed();startWave();dismiss();paused=false;resize()
 fl.battleSeed399=41581;seed()
 const gl=prepareV3().gl,ext=gl.getExtension('WEBGL_debug_renderer_info')
 const gpu=ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)
 let start=0,now=0
 const rows=[],initial=FP.drawn
 await new Promise((resolve,reject)=>{
  function tick(t){
   try{
    if(!start){lastT=t;start=t;FP.runs=true;FP.still=0;requestAnimationFrame(tick);return}
    const a=performance.now(),prev=FP.drawn
    dispatch20(frameBody(t))
    rows.push([t-start,performance.now()-a,FP.drawn-prev,fl.time,fl.heroes.length,FRAME.drw,FRAME.sim,GFX.lvl])
    check(fl.phase==='raid','wave already over')
    now=t
    if(now-start>=ms)resolve()
    else requestAnimationFrame(tick)
   }catch(e){reject(e)}
  }
  requestAnimationFrame(tick)
 })
 return {gpu,initialMapMs,items:fl.items.size,rooms:run.layout.cells.size,frames:FP.drawn-initial,ms:now-start,rows}
}
let source=fs.readFileSync(file||'v399/out/game.html','utf8'),code=once(source,'  function frame(now) {','  function frame(now) {return;')
code=once(code,'window.__yatd = new Proxy(yatd,',`window.liveWave=async ms=>{${fixture}
 return (${measure.toString()})(ms)
};window.__yatd = new Proxy(yatd,`)
run(code,async p=>p.evaluate(ms=>liveWave(ms),+process.env.SPAN||9500),{gpu:true,context:{locale:'pl-PL',viewport:{width:2560,height:1440},hasTouch:false,isMobile:false}}).then(r=>{
 const {rows,ms,frames,...rest}=r.output
 assert(rows.length>20&&rows.at(-1)[3]>3&&frames>20)
 const stats=a=>{a.sort((x,y)=>x-y);return [.5,.95,.99,1].map(q=>+a[Math.ceil(q*a.length)-1].toFixed(2))}
 const dt=rows.slice(1).map((w,i)=>w[0]-rows[i][0])
 const data={hash:sha(source),mode,browser:r.browser,...rest,frames,ms,fps:+(frames*1000/ms).toFixed(1),dt:stats(dt),cpu:stats(rows.map(a=>a[1])),over33:dt.filter(x=>x>33.34).length,over50:dt.filter(x=>x>50).length}
 console.log(JSON.stringify(data))
 fs.writeFileSync(path.join(folder,label+'.json'),JSON.stringify({...data,rows}))
 process.exit(0)
}).catch(e=>{console.error(e.stack.slice(0,830));process.exit(1)})
