
'use strict'
const fs=require('node:fs'),path=require('node:path')
const {run,once,sha}=require('./harness.cjs')
const mode=process.env.MODE||'auto60'
const [file='v399/out/game.html',name='rc2']=process.argv.slice(2)
const fixture=fs.readFileSync(path.join(__dirname,'fixture.js'),'utf8').replace('auto60',mode)
const original=fs.readFileSync(file)
let src=original.toString('utf8').replaceAll('\r\n','\n')
src=once(src,'window.__yatd = new Proxy(yatd,',`window.testPC={
 get(){let gl=engineV3.gl,ext=gl.getExtension('WEBGL_debug_renderer_info');return [GFX.mode,GFX.lvl,canvasV3.width,canvasV3.height,ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),fl?.time,FP.drawn,FP.skipped,engineV3.stats.estateFrames,engineV3.stats.tris,SPLIT.k,fl?.heroes?.length,FP.parked,fl?.phase]},
 office(){setGfxMode('${mode}');ydOffice(document.getElementById('card'))},
 async field(){${fixture}
 setTrayOpen(false,true);trayTick(2,2);resize();kick()},
 wave(){startWave();for(let i=0;i<20&&modalKind;i++)closeModal();paused=false;resize();kick()}
};window.__yatd = new Proxy(yatd,`)
src=once(src,'const js = performance.now() - t0; perfNote(now, js);','const js = performance.now() - t0; if(window.pcs&&!FP.still&&FP.drawn>before39)pcs.push([now,js,FRAME.sim,FRAME.drw]);perfNote(now, js);')
src=once(src,'const show=now=>draw((now-state.clock39)/1000,motion.matches);',`const show=now=>{const t=performance.now();draw((now-state.clock39)/1000,motion.matches);if(window.pco)pco.push([now,performance.now()-t,0,engineV3?.stats.estateSubmit])};`)
const out={hash:sha(original),mode,quantiles:[50,95,99,100]},folder=path.resolve(__dirname,'../out/pc')
fs.mkdirSync(folder,{recursive:true})
const stats=arr=>{const a=arr.slice().sort((x,y)=>x-y);return [0.5,.95,.99,1].map(q=>+a[Math.max(0,Math.ceil(q*a.length)-1)]?.toFixed(2))}
async function measure(p,cdp,id){
 await p.waitForTimeout(id==='wave'?(+process.env.WARM||1250):720)
 if(process.env.PROFILE){await cdp.send('Profiler.enable');await cdp.send('Profiler.start')}
 const r=await p.evaluate(async ms=>{window.pcs=[];window.pco=[];const a=testPC.get();await new Promise(r=>setTimeout(r,ms));const b=testPC.get();return {a,b,field:pcs,office:pco}},+(process.env.MS||2400))
 if(process.env.PROFILE){
 const {profile}=await cdp.send('Profiler.stop')
 const map=new Map(),parents=new Map()
 for(const n of profile.nodes)for(const child of n.children||[])parents.set(child,n.callFrame.functionName+'@'+(n.callFrame.lineNumber+1))
 for(const n of profile.nodes){const f=n.callFrame.functionName+(n.callFrame.functionName==='getBoundingClientRect'?' @'+parents.get(n.id):'')+' '+(n.callFrame.lineNumber+1);map.set(f,(map.get(f)||0)+n.hitCount)}
 out[id+'CPU']=[...map.entries()].sort((a,b)=>b[1]-a[1]).slice(0,55)
 }
 const rows=id==='wave'||id==='build'?r.field:r.office,dt=rows.slice(1).map(([v],i)=>v-rows[i][0])
 if(rows.length<5)throw Error(id+' missing frames '+JSON.stringify([r.a,r.b,rows.length]))
 out[id]={start:r.a,end:r.b,n:rows.length,fps:+(dt.length*1000/(rows.at(-1)[0]-rows[0][0])).toFixed(2),dt:stats(dt),cpu:stats(rows.map(a=>a[1])),sim:stats(rows.map(a=>a[2])),draw:stats(rows.map(a=>a[3])),long:dt.filter(x=>x>=50).length}
 console.log(id,JSON.stringify(out[id]))
 fs.writeFileSync(path.join(folder,name+'.json'),JSON.stringify(out,null,2))
}
run(src,async(p,c,version)=>{
 out.browser=version
 out.viewport=p.viewportSize()
 await p.evaluate(()=>testPC.office())
 await p.waitForFunction(()=>window.v3stats?.scene==='office')
 await measure(p,c,'map')
 await p.evaluate(()=>document.querySelector('#of-study').click())
 await p.waitForTimeout(950)
 await measure(p,c,'study')
 await p.evaluate(()=>testPC.field())
 await measure(p,c,'build')
 await p.evaluate(()=>testPC.wave())
 await measure(p,c,'wave')
},{gpu:true,context:{viewport:{width:+process.env.WIDTH||2560,height:+process.env.HEIGHT||1440},isMobile:false,hasTouch:false,deviceScaleFactor:1}}).catch(e=>{console.error(e.stack.slice(0,650));process.exitCode=1})
