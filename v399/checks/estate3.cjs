'use strict'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {run,once,sha}=require('./harness.cjs')
const args=process.argv.slice(2),label=args[1]||'trial',folder=path.join(__dirname,process.env.OVERVIEW?'../out/rc4':'../out/rc3')
fs.mkdirSync(folder,{recursive:true})
const opt=process.env,ms=+opt.SPAN||2200
const code=fs.readFileSync(args[0]||'v399/out/game.html','utf8')
let s=once(code,'window.__yatd = new Proxy(yatd,',`window.startDesk3=full=>{
 const p=ydReadProfile(false)
 if(full){
   p.halls=ydHallPlans.map(h=>h.theme)
   p.owned=[...new Set([...YD_BASIC,...YD_STOCK.map(v=>v.id)])]
   p.workshop.levels=Object.fromEntries(p.owned.map(t=>[t,3]))
   p.workshop.rooms=Object.fromEntries(p.halls.filter(t=>!ydSocialRooms.includes(t)&&t!=='album').map(t=>[t,3]))
   ydSaveProfile(p,false)
 }
 setGfxMode('${opt.MODE||"auto60"}');ydOffice(document.getElementById('card'))
};window.__yatd = new Proxy(yatd,`)
s=once(s,' canvas.getCamera39=()=>',` window.desk3={
    frame:frameOffice39,zoom,cam:()=>canvas.getCamera39(),
    info:()=>[nodes.length,resident39.length,workers39.length,frame392?.visible?.length,canvas.width,canvas.height,officeLevel399,canvas.dataset.renderer,canvas.dataset.rig399,window.v3stats?.displayPixel4||1,engineV3?.gl.getError()],
    move(t){manual39();dx+=Math.sin(t*5)*3;dy+=Math.cos(t*4)*2;pan392()},
    drag(x,y){manual39();dx=x;dy=y;pan392()},
    home:()=>[dx,dy]
 };canvas.getCamera39=()=>`)
s=once(s,'    const draw=[],voices=[],t=still39?0:time39;',`    const draw=[],voices=[],t=still39?0:time39;
    const mark3=performance.now();`)
s=once(s,'    captionLayer39(voices,w,h,t)',`    captionLayer39(voices,w,h,t)
    if(window.frames3)frames3.push([mark3,performance.now()-mark3,t,draw.length,ox,oy,k,engineV3?.stats.estateFrames]);`)
const out={hash:sha(code),mode:opt.MODE||'auto60',ms,profile:!!opt.PROF}
function stats(arr){
 let a=arr.slice().sort((x,y)=>x-y)
 return [.5,.95,.99,1].map(q=>+a[Math.max(0,Math.ceil(q*a.length)-1)].toFixed(2))
}
async function measure(p,cdp,id,duration){
 const prof=opt.PROF?.split(',').includes(id)
 if(prof){await cdp.send('Profiler.enable');await cdp.send('Profiler.start')}
 const {rows,info,walk}=await p.evaluate(async ({id,duration})=>{
  const [x,y]=desk3.home(),t0=performance.now()
  window.frames3=[]
  if(id==='flight')document.querySelector('#of-study').click()
  let walk=0
  await new Promise(resolve=>{
    function f(t){
      const d=(t-t0)/1000
      if(d*1000>=duration){resolve();return}
      if(id==='pan'||id==='panAll')desk3.drag(x+255*Math.sin(d*3),y+111*Math.sin(d*2))
      if(id==='hover'){
        const el=document.querySelector('#office-map39')
        el.dispatchEvent(new PointerEvent('pointermove',{pointerType:'mouse',clientX:innerWidth*.5+Math.cos(d*7)*300,clientY:innerHeight*.47+Math.sin(d*6)*180}))
      }
      walk++
      requestAnimationFrame(f)
    }requestAnimationFrame(f)
  })
  const rows=frames3;window.frames3=null;return {rows,info:desk3.info(),walk}
 },{id,duration})
 if(prof){
  let {profile}=await cdp.send('Profiler.stop'),counts=new Map()
  for(let n of profile.nodes){
    const f=n.callFrame.functionName+'@'+(n.callFrame.lineNumber+1);counts.set(f,(counts.get(f)||0)+n.hitCount)
  }
  out[id+'CPU']=[...counts].sort((a,b)=>b[1]-a[1]).slice(0,40)
 }
 assert(rows.length>1,JSON.stringify(info))
 assert(!info.at(-1),'WebGL error '+info.at(-1))
 const delta=rows.slice(1).map(([v],i)=>v-rows[i][0])
 let r=out[id]={info,n:rows.length,step:new Set(rows.map(r=>r[2])).size,walk,draws:rows.at(-1)[7]-rows[0][7],actors:stats(rows.map(v=>v[3])),fps:+(delta.length*1000/(rows.at(-1)[0]-rows[0][0])).toFixed(1),dt:stats(delta),js:stats(rows.map(r=>r[1])),over33:delta.filter(x=>x>33.34).length,over50:delta.filter(x=>x>50).length,duplicates:delta.filter(x=>x<1).length}
 console.log(id,JSON.stringify(r))
 fs.writeFileSync(path.join(folder,label+'.json'),JSON.stringify(out,null,2))
 if(opt.SHOTS)await p.screenshot({path:path.join(folder,label+'-'+id+'.png')})
}
run(s,async(p,c,v)=>{
 out.browser=v
 const start=Date.now()
 await p.evaluate(full=>startDesk3(full),!opt.BARE)
 await p.waitForFunction(()=>window.desk3&&window.v3stats?.scene==='office')
 out.readyMs=Date.now()-start
 await p.waitForTimeout(1000)
 if(opt.OVERVIEW){
    await p.evaluate(()=>desk3.frame(true));await p.waitForTimeout(700)
    await measure(p,c,'all',ms)
    await measure(p,c,'panAll',ms)
    await p.evaluate(()=>desk3.frame(true));await p.waitForTimeout(600)
    await measure(p,c,'allAgain',ms)
    return
 }
 await measure(p,c,'still',ms)
 if(!opt.SHORT)await measure(p,c,'hover',ms)
 await measure(p,c,'pan',ms)
 await p.evaluate(()=>desk3.frame(true));await p.waitForTimeout(450)
 await measure(p,c,'all',ms)
 await measure(p,c,'flight',850)
 await measure(p,c,'study',ms)
},{gpu:true,context:{viewport:{width:+opt.WIDTH||2560,height:+opt.HEIGHT||1440},isMobile:false,hasTouch:false,deviceScaleFactor:+opt.DPR||1}}).then(()=>process.exit(0),e=>{console.error(e.stack.slice(0,820));process.exit(1)})
