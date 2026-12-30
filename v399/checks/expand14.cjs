'use strict'
// Usage: node checks/expand14.cjs out/game.html logs/expand14 [normal|low|reduce|observe]
// Only use observe for old baselines. It preserves recordings even when assertions fail.
// Real build action -> room upgrade -> application clock -> renderer -> WebGL framebuffer.
// No surgery on camera math, props, wall data, room upgrade or effects.
// Test callbacks expose queue state; rAF is stopped during the scripted sequence.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {run,once,sha}=require('./harness.cjs')
const [file=path.join(__dirname,'../out/game.html'),dir='logs/expand14',opt='normal']=process.argv.slice(2)
const source=fs.readFileSync(file,'utf8').replaceAll('\r\n','\n')
const viewport={width:624,height:468}
fs.mkdirSync(dir,{recursive:true})
const fixture=fs.readFileSync(path.join(__dirname,'fixture.js'),'utf8').replaceAll('\r\n','\n')
 .replace('rows=5,columns=5','rows=2,columns=3')
 .replace("quality='auto60'","quality='ultra'")
 .replace(/let z=0;for\(const c of cells.values\(\)\).*?\n/,"for(const c of cells.values()){c.base23=3;c.lvl=0;}\n")
 .replace(/for\(const \[x,y\] of coords\)for.*?\n/,'')
async function measure(o){
 window.pauseUpgrade14=true
 // FIXTURE
 setTrayOpen(false,true);trayTick(2,2);resize();S.split=0;SPLIT.k=0;SPLIT.want=false
 setPitchNow(o.pitch);VIEW.from=VIEW.to=o.pitch;VIEW.t=1
 cam.s=47;shake=0;updateHud()
 const q=fl.rooms.find(r=>r.key==='2,1')
 const m=toolMarkers('expand').find(t=>t.room===q.key)
 check(m,'legal expansion')
 const info={phase:fl.phase,pitch:VIEW.p,motion:!reduceMotion,key:q.key,room:q.id,cost:toolCost('expand',m),stage:roomStage23(q),level:q.lvl,slots:roomSlots23(q),balance:fl.essence}
 centerOn(m.x,m.y);wallTick();realNow+=2;wallTick()
 const rec=[],shots=[],filenames=['before','start','rise','middle','settling','end']
 const page=document.createElement('canvas'),pw=480,ph=360,g=page.getContext('2d')
 page.width=3*pw;page.height=2*(ph+22);g.imageSmoothingEnabled=false
 const full=document.createElement('canvas'),ctx=full.getContext('2d')
 const raw=document.createElement('canvas'),dest=raw.getContext('2d')
 const stamps=[]
 const c0=W2S(m.x,m.y,0),cX=W2S(m.x+1,m.y,0),X=cX[0]-c0[0],Y=cX[1]-c0[1]
 info.project=[...c0,X,Y,FW,FH,OX,OY]
 const frame=(label,dt)=>{
   shake=0
   draw()
   check(!waiting391,'preflight wait '+label)
   const {gl,stats}=engineV3,W=gl.drawingBufferWidth,H=gl.drawingBufferHeight
   check(!gl.isContextLost()&&(!stats.scene||stats.scene==='dungeon'),'GL scene')
   const e=window.readRenovation14()?.get(q.id)
   const walls=[...(WA.roomWalls.get(q.id)||[])].filter(i=>{
    const x=i%WW,y=Math.floor(i/WW)
    return ((x===q.x0-1&&y>=q.y0&&y<=q.y1)||(y===q.y0-1&&x>=q.x0&&x<=q.x1))&&WA.stand[i]&&WA.to[i]===WALL_H
   })
   const heights=walls.map(i=>+WA.cur[i].toFixed(4))
   const age=e?.start==null?null:+(realNow-e.start).toFixed(4)
   const row={label,dt,W,H,realNow:+realNow.toFixed(5),age,shown:!!e?.shown,bays:e?.bays?.length||0,queued:!!e,heights,
     moving:walls.filter(i=>WA.moving.has(i)).length,stage:roomStage23(q),level:q.lvl,slots:roomSlots23(q),balance:fl.essence}
   rec.push(row)
   if(!filenames.includes(label))return
   const pixels=new Uint8Array(W*H*4)
   gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
   check(!gl.getError(),'framebuffer '+label)
   let h=1
   for(let j=0;j<pixels.length;j+=4)h=Math.imul(h^(pixels[j]+256*pixels[j+1]+65536*pixels[j+2]),16777619)>>>0
   row.hash=h
   stamps.push({label,pixels})
   raw.width=W;raw.height=H;dest.putImageData(new ImageData(new Uint8ClampedArray(pixels.buffer),W,H),0,0)
   full.width=W;full.height=H;ctx.translate(0,H);ctx.scale(1,-1);ctx.drawImage(raw,0,0)
   const j=filenames.indexOf(label),x=(j%3)*pw,y=(j/3|0)*(ph+22)
   g.drawImage(full,x,y,pw,ph)
   g.fillStyle='#ffedcd';g.font='14px monospace';g.fillText(label+' '+dt+'s   lv '+row.stage+'   '+row.moving+' walls',x+6,y+ph+16)
   shots.push({label,data:full.toDataURL('image/png')})
 }
 frame('before',-1)
 const applied=applyTool(m)
 check(applied,'expand failed')
 await GHField39.prepare()
 centerOn(m.x,m.y)
 const t0=realNow
 for(const [label,dt] of [['start',0],['step1',.08],['rise',.18],['step3',.27],['step4',.36],['middle',.45],['step6',.54],['step7',.63],['settling',.72],['step9',.81],['step10',.90],['step11',.99],['step12',1.08],['step13',1.17],['end',1.48]]){
   realNow=t0+dt;frame(label,dt)
 }
 const diff=(a,b)=>{
   const x=stamps.find(e=>e.label===a).pixels,y=stamps.find(e=>e.label===b).pixels
   let count=0,wall=0,floor=0,bright=0
   const W=rec[0].W,H=rec[0].H
   for(let i=0;i<x.length;i+=4)if(Math.abs(x[i]-y[i])+Math.abs(x[i+1]-y[i+1])+Math.abs(x[i+2]-y[i+2])>28){
    count++
    const a=(((i/4)%W+.5)/W*FW-OX-c0[0])/X,b=((H-Math.floor(i/(4*W))-.5)/H*FH-OY-c0[1])/Y
    const u=(a+b)/2,v=(b-a)/2,d=Math.max(Math.abs(u),Math.abs(v))
    if(d<=2.5){floor++;if(x[i+1]-y[i+1]>40&&x[i+2]-y[i+2]>35)bright++}
    else if(d<5&&(u<-2.5||v<-2.5)&&Math.max(u,v)<2.8)wall++
   }
   return {count,wall,floor,bright}
 }
 return {info,rec,shots,sheet:page.toDataURL('image/jpeg',.95),changedFromEnd:Object.fromEntries(filenames.map(l=>[l,diff(l,'end')]))}
}
let html=once(source,'  function frame(now) {','  function frame(now) {if(window.pauseUpgrade14)return;')
html=once(html,'function makeRenovation392(){','function makeRenovation392(){window.readRenovation14=()=>jobs.get(fl);')
html=once(html,'window.__yatd = new Proxy(yatd,','window.measure14='+String(measure).replace('// FIXTURE',()=>fixture)+';\nwindow.__yatd = new Proxy(yatd,')
const motion=!opt.includes('reduce'),pitch=opt.includes('low')?30:55
console.log('begin',sha(source),file,dir,{motion,pitch})
run(html,async p=>{
 const {info,rec,sheet,shots,changedFromEnd}=await p.evaluate(q=>measure14(q),{pitch})
 const save=(file,data)=>fs.writeFileSync(path.join(dir,file),Buffer.from(data.split(',')[1],'base64'))
 save('frames.jpg',sheet)
 for(const x of shots)save(x.label+'.png',x.data)
 const begin=rec[1],middle=rec.find(x=>x.label==='middle'),end=rec.at(-1)
 const tests={
   settings:info.phase==='build'&&info.motion===motion&&info.pitch===pitch,
   action:end.stage===info.stage+1&&end.level===info.level+1&&end.slots>info.slots&&end.balance===info.balance-info.cost,
   changedModel:changedFromEnd.before.wall>80,
   finished:!end.queued&&!end.moving&&end.heights.length>0&&end.heights.every(v=>Math.abs(v-1.7)<1e-4)
 }
 if(motion)Object.assign(tests,{
  animated:begin.bays>0&&begin.moving>0&&Math.min(...begin.heights)<1.6,
  clock:middle.shown&&middle.age>.24&&middle.age<.61,
  rise:middle.heights.some((v,i)=>v>begin.heights[i]+.10),
  pixels:changedFromEnd.start.wall>800&&changedFromEnd.middle.wall>300,
  glints:changedFromEnd.settling.bright>90
 })
 else tests.reduced=rec.every(v=>!v.queued&&!v.moving)
 const ok=Object.values(tests).every(Boolean)
 fs.writeFileSync(path.join(dir,'data.json'),JSON.stringify({hash:sha(source),info,rec,changedFromEnd,tests,ok},null,2))
 console.log(info,changedFromEnd,tests)
 for(const r of [begin,middle,end])console.log(r.label,r.age,r.shown,r.bays,r.moving,r.heights.join(','))
 if(!opt.includes('observe'))assert(ok,'see '+dir+'/data.json')
},{gpu:true,context:{viewport,hasTouch:false,isMobile:false,deviceScaleFactor:1,reducedMotion:motion?'no-preference':'reduce'}})
.then(r=>console.log('DONE',r.errors,r.blocks)).catch(e=>{console.error(e.stack.slice(0,1200));process.exitCode=1})
