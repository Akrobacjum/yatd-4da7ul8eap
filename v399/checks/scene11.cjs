'use strict'
// CHROMIUM=/path/to/chromium node scene11.cjs /path/to/game.html
// Set SCENE_TOUCH=1 to emulate a 411 x 692 touch viewport, SCENE_LOW=1 for level 1 rooms.
// Readbacks, forced camera keys and synthetic transfer states are test-only.
// They intentionally synchronise the GPU. Do not use this test to measure FPS.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {run,once,sha}=require('./harness.cjs')
const touch=process.env.SCENE_TOUCH==='1',rank=process.env.SCENE_LOW==='1'?1:3
const viewport=touch?{width:411,height:692}:{width:880,height:584}
const file=process.argv[2]||path.join(__dirname,'../out/game.html')
const src=fs.readFileSync(file,'utf8').replaceAll('\r\n','\n')
const fixture=fs.readFileSync(path.join(__dirname,'fixture.js'),'utf8').replaceAll('\r\n','\n')
 .replace('rows=5,columns=5','rows=2,columns=2')
 .replace("quality='auto60'","quality='ultra'")
 .replace('startBuild(true);',`for(const c of cells.values()){c.rk='forge';c.rt=null;c.lvl=3}
 const selected=cells.get(run.layout.heartKey);selected.rk='prison';selected.lvl=6;
 startBuild(true);`)
 .replace('for(const [x,y] of coords)for','for(const [x,y] of coords.slice(1,-1))for')
const labels='steel iron alchemy mirrors relics green beast undead demons watch hoard armory ritual album lairs workshop tombs grotto blueprints chronicle kitchen tavern games sports lounge'.split(' ')
const body=fn=>String(fn).slice(String(fn).indexOf('{')+1,-1)
function officeAPI(){
 const main11=canvas.id==='office-map39'
 if(main11)window.rooms11={
   list:()=>nodes.map(n=>n.id),
   aim(id){
     const resumePending=!state.map39
     // Reproduce the transient ResizeObserver state even on a fast machine.
     if(id==='study'&&!resumePending)state.map39=null
     state.hall=id;aim39(id!=='study')
     if(flight39){flight39.duration=0;project39()}
     return {id:focus39?.id,k,ox,oy,resumePending}
   },
   pan(x){
     manual39();ratio=1;dx=x;dy=0;refresh()
     return {k,ox,oy,frames:engineV3?.stats.estateFrames}
   }
 }
}
function api(){
 let context11,canvas11,initial11,uploads11
 const ensure=(t,m)=>{if(!t)throw Error(m)}
 function buffer11(role,full=false){
    const engine=engineV3,gl=engine.gl
    context11??=gl
    ensure(gl===context11&&!gl.isContextLost(),'Different or lost GL context')
    ensure(engine.stats.scene===role,'Unexpected scene '+engine.stats.scene)
    ensure(!gl.getContextAttributes().antialias,'Unexpected multisampling')
    const W=gl.drawingBufferWidth,H=gl.drawingBufferHeight
    const w=full?W:Math.min(W,152),h=full?H:Math.min(H,128)
    const p=new Uint8Array(w*h*4)
    gl.readPixels((W-w)>>1,(H-h)>>1,w,h,gl.RGBA,gl.UNSIGNED_BYTE,p)
    const error=gl.getError();ensure(!error,'GL '+error+' in '+role)
    let low=255,high=0,hash=1
    for(let i=0;i<p.length;i+=16){
      const a=p[i],b=p[i+1],c=p[i+2]
      const tone=(3*a+6*b+c)/10
      low=Math.min(low,tone);high=Math.max(high,tone)
      hash=Math.imul(hash^(a+256*b+65536*c),16777619)>>>0
    }
    ensure(high-low>8,'Empty '+role+' frame, range '+(high-low))
    return {hash,p,w,h,range:Math.round(high-low)}
 }
 window.scene11={
   open(){
     const p=ydReadProfile(false)
     ydLaunched=true;ydNoticeShown=true;ydTourOffered=true
     p.halls=ydHallPlans.map(h=>h.theme)
     p.owned=[...new Set([...YD_BASIC,...YD_STOCK.map(v=>v.id)])]
     p.workshop.levels=Object.fromEntries(p.owned.map(t=>[t,window.rank11]))
     p.workshop.rooms=Object.fromEntries(p.halls.filter(t=>!ydSocialRooms.includes(t)&&t!=='album').map(t=>[t,window.rank11]))
     p.coins=2500;ydSaveProfile(p,false);setGfxMode('ultra');ydOffice(document.getElementById('card'))
   },
   remember(){
     canvas11=document.getElementById('office-map39')
     initial11=canvas11.getCamera39()
     uploads11=engineV3.stats.estateUploads
     return {renderer:canvas11.dataset.renderer,backend:canvas11.dataset.backend,rooms:rooms11.list(),uploads11,stage:window.scenePops11}
   },
   resume(){
     const c=document.getElementById('office-map39')
     const q=c.getCamera39()
     ensure(c===canvas11&&focusV3.valid()&&window.scenePops11===1,'Office canvas rebuilt')
     for(const a of ['k','x','y'])ensure(Math.abs(initial11[a]-q[a])<.001,'Camera changed on return: '+a)
     return {sameMap:true,stage:window.scenePops11,uploadDelta:engineV3.stats.estateUploads-uploads11,error:engineV3.gl.getError()}
   },
   room(id){
     const n=engineV3.stats.estateFrames
     const cam=rooms11.aim(id)
     ensure(cam.id===id,'Missing hall '+id);ensure(engineV3.stats.estateFrames>n,'No new GL frame for '+id)
     const {hash,range}=buffer11('office')
     return {id,hash,range,resumePending:cam.resumePending,forcedClear:id==='study'&&!cam.resumePending}
   },
   overview(){
     rooms11.aim(null)
     const out=[]
     for(const i of [0,-15,21,0]){
       const view=rooms11.pan(i)
       out.push({...view,hash:buffer11('office',true).hash})
     }
     return out
   },
   async field(){
     window.pauseQA399=true
     // FIXTURE11
     setTrayOpen(false,true);trayTick(2,2);resize()
     S.split=0;SPLIT.k=0;SPLIT.want=false
     const room=fl.rooms[fl.heart.room],x=fl.heart.x,y=fl.heart.y
     const camera=pitch=>{
       setPitchNow(pitch);VIEW.from=VIEW.to=pitch;VIEW.t=1
       cam.s=60;centerOn(x-.5,y-.5);shake=0;updateHud()
     }
     function shot(tag){
       draw()
       const {p,w,h,hash}=buffer11('dungeon',true)
       const view=heartSample11()
       const tiles=[]
       for(const [a,b] of room.tiles){
         const [u,v]=W2S(a+.5,b+.5,.06)
         const X=Math.round(u*w/FW),Y=h-1-Math.round(v*h/FH)
         if(X<5||Y<5||X+5>=w||Y+5>=h)continue
         let red=0,green=0,blue=0,count=0
         for(let j=Y-4;j<=Y+4;j++)for(let i=X-4;i<=X+4;i++){
           const o=(i+j*w)*4
           red+=p[o];green+=p[o+1];blue+=p[o+2];count++
         }
         tiles.push([a,b,...[red,green,blue].map(n=>Math.round(n/count))])
       }
       ensure(tiles.length>=9,'Insufficient in-frame floor samples')
       return {tag,phase:fl.phase,pitch:VIEW.p,hash,tiles,heart:view&&[view.x,view.y,view.z,view.beat]}
     }
     const frames=[]
     camera(55);draw();await wait();frames.push(shot('build55'))
     camera(30);frames.push(shot('build30'))
     const available=room.tiles.filter(q=>canPlace('spikes',...q))
     ensure(available.length>1,'Not enough free tiles in heart chamber')
     const at=available[0]
     ensure(tryPlace('spikes',...at),'Could not install spikes')
     await GHField39.prepare()
     const trap=fl.items.get(key(...at))
     const dest=available.slice(1).find(([u,v])=>{
       const p=moveTarget(trap,u+.5,v+.5)
       return p&&u===p[0]&&v===p[1]
     })
     ensure(dest&&moveItem(trap,...dest),'Move failed')
     await GHField39.prepare();camera(30);frames.push(shot('moved'))
     startWave();dismiss();paused=false
     for(let i=0;i<240&&fl.heroes.length<3;i++){realNow+=1/60;speechClock+=1/60;advance399(1/60);dismiss()}
     await GHField39.prepare();resize();camera(30);draw();await wait()
     frames.push(shot('wave30'))
     const [a,b]=fl.heroes
     ensure(a&&b&&fl.phase==='raid','No live actors in wave')
     const near=room.tiles.filter(([i,j])=>Math.abs(i-x)+Math.abs(j-y)===1)
     for(const [i,actor] of [a,b].entries()){
       const [u,v]=near[i]
       Object.assign(actor,{x:u,y:v,tx:u,ty:v,nx:null,ny:null,room:room.id,face:i?1:-1})
     }
     frames.push(shot('actors'))
     const split=[]
     function both(tag){
       const r=heartSample11()
       const v=[0,1].map(i=>{
         const s=i?26:64,x=i*FW/2,x1=x+FW/2
         return {s,ox:vX(r.x,r.y)*s-(x+x1)/2,oy:vY(r.x,r.y,r.z)*s-FH/2,
           poly:[[x,0],[x1,0],[x1,FH],[x,FH]],e:1}
       })
       window.samples11=[]
       engineV3.frame3(v)
       const {hash}=buffer11('dungeon',true),s=window.samples11
       ensure(s.length===2&&s[0]===s[1]&&s[0].beat===r.beat,'Split heart state mismatch '+tag)
       window.samples11=null
       split.push({tag,hash,position:[r.x,r.y,r.z].map(x=>+x.toFixed(3)),phase:r.beat})
     }
     realNow=7*14/9;both('home');a.crystal=true;fl.party.carrierId=a.id;realNow+=.12;both('palm')
     ydSendCrystal(a,b);a.crystal=false;b.crystal=true;b.crystalFrom=a.id;fl.party.carrierId=b.id
     for(const t of [.15,.50,.92,1]){realNow+=.08;fl.gemFlight.age=t*fl.gemFlight.duration;both('flight'+t)}
     b.crystal=false;fl.party.carrierId=-1
     fl.gem={x:b.x,y:b.y,at:fl.time};both('drop')
     fl.gemFlight={x:b.x+.5,y:b.y+.5,floor:true,duration:.72,age:.31,to:-1};fl.gem=null;both('return')
     fl.gemFlight=null;both('home2')
     return {frames,split,room:room.rk,level:room.lvl,move:[at,dest],errors:engineV3.gl.getError()}
   }
 }
}
let code=once(src,'  function frame(now) {','  function frame(now) {if(window.pauseQA399)return;')
code=once(code,' canvas.getCamera39=()=>',body(officeAPI)+'\n canvas.getCamera39=()=>')
code=once(code,'async function populate(){\n    startPainter399();','async function populate(){window.scenePops11=(window.scenePops11||0)+1;\n    startPainter399();')
code=once(code,'function submit(v,ready31,ruby){','function submit(v,ready31,ruby){window.samples11?.push(ruby);')
code=once(code,'window.__yatd = new Proxy(yatd,','window.rank11='+rank+';'+body(api).replace('// FIXTURE11',()=>fixture)+'\nwindow.__yatd = new Proxy(yatd,')
function redCheck(frames){
 const before=frames.find(f=>f.tag==='moved')
 for(const f of frames){
   const cold=f.tiles.filter(t=>Math.hypot(t[0]+.5-f.heart[0],t[1]+.5-f.heart[1])>1.65)
   const extra=([x,y,r,g,b])=>r-(g+b)/2
   const deltas=cold.map(t=>{
     const prior=before.tiles.find(q=>q[0]===t[0]&&q[1]===t[1])
     return prior?extra(t)-extra(prior):0
   })
   const red=deltas.filter(delta=>delta>30).length
   const {tiles,...summary}=f
   if(f.tag==='actors'){
     const wave=frames.find(z=>z.tag==='wave30')
     const changed=f.tiles.map(t=>[t,wave.tiles.find(q=>q[0]===t[0]&&q[1]===t[1])])
       .filter(([t,b])=>b).map(([t,b])=>extra(t)-extra(b))
     const red=changed.filter(delta=>delta>30).length
     console.log('actor overlay',JSON.stringify({samples:changed.length,redShiftOver30:red}))
     assert(changed.length>=9&&red<changed.length/2,'Large red shift beneath actors')
   }
   console.log('frame',JSON.stringify({...summary,sampled:tiles.length,outer:cold.length,redShiftOver30:red}))
   if(f.phase==='raid'){
     assert(cold.length>=6)
     assert(red<cold.length/2,'Large red shift in outer tiles '+f.tag)
   }
 }
}
console.log('scene11',JSON.stringify({sha256:sha(src),viewport,touch,rank,readback:true}))
run(code,async (p,cdp,browser)=>{
 p.setDefaultTimeout(120000)
 console.log('Chromium',browser)
 const ready=()=>p.waitForFunction(()=>window.rooms11&&document.querySelector('#office-map39:not([aria-busy])')?.getCamera39&&window.v3stats?.scene==='office')
 await p.evaluate(()=>scene11.open());await ready()
 const info=await p.evaluate(()=>scene11.remember())
 console.log('office',JSON.stringify(info))
 assert.equal(info.renderer,'webgl2');assert.equal(info.stage,1)
 for(const id of ['yd-book','yd-store','yd-contracts','yd-pass']){
   await p.evaluate(id=>document.getElementById(id).click(),id)
   await p.waitForSelector('#yd-back:visible')
   await p.evaluate(()=>document.querySelector('#yd-back').click());await ready()
   const r=await p.evaluate(()=>scene11.resume())
   console.log('return',id,JSON.stringify(r))
   assert.equal(r.error,0)
 }
 const halls=[]
 for(const id of info.rooms){
   const sample=await p.evaluate(id=>scene11.room(id),id)
   halls.push(sample);console.log('hall',JSON.stringify(sample))
 }
 for(const id of labels)assert(info.rooms.includes(id),'Missing '+id)
 assert(new Set(halls.map(q=>q.hash)).size>=labels.length,'Repeated room views')
 const overview=await p.evaluate(()=>scene11.overview())
 console.log('overview',JSON.stringify(overview))
 assert(new Set(overview.map(a=>a.ox)).size===3)
 assert(new Set(overview.map(a=>a.hash)).size>=3)
 const result=await p.evaluate(()=>scene11.field())
 console.log('heart room',result.room,result.level,'move',result.move)
 redCheck(result.frames)
 console.log('split',JSON.stringify(result.split))
 assert.equal(result.split.length,9);assert.equal(result.errors,0)
 const intensity=result.split.map(x=>x.phase)
 assert(Math.max(...intensity)>.8&&Math.min(...intensity)<.25,'Heartbeat phases were not exercised')
}, {gpu:true,context:{viewport,hasTouch:touch,isMobile:touch,deviceScaleFactor:1}})
.then(r=>console.log('PASS scene11',JSON.stringify({errors:r.errors,blocked:r.blocks,requiredRooms:labels.length})))
.catch(e=>{console.error(e.stack?.slice(0,1250));process.exitCode=1})
