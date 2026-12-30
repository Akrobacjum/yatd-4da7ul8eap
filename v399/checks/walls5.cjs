'use strict'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {run,once,sha}=require('./harness.cjs')
const folder=path.resolve(__dirname,'../out/walls5')
fs.mkdirSync(folder,{recursive:true})
const fixture=fs.readFileSync(path.resolve(__dirname,'fixture.js'),'utf8')
  .replace('rows=5,columns=5','rows=3,columns=3')
  .replace('fl.essence=8000;', 'fl.essence=800;')
  .replace('let z=0;for(const c of cells.values())','let z=0;for(const c of [])')
  .replace('for(const [x,y] of coords)for','for(const [x,y] of [])for')
function probe(){
 function reset(pitch){
   setPitchNow(pitch);VIEW.from=VIEW.to=pitch;VIEW.t=1
   S.split=0;SPLIT.k=0;SPLIT.want=false
   cam.s=innerWidth<600?39:65;centerOn(20.5,12.5);wallTick();realNow+=3;wallTick()
 }
 const pose=(x,y,type)=>Mount39.spot({fl,WW,WH,WA:wallSetup(),FLOOR},x,y,type,W2S)
 const coords=()=>{
   const p=[]
   for(let y=8;y<=16;y++)for(let x=16;x<=24;x++)if(slotOf(x,y)==='wall'&&canPlace('arrows',x,y)){
     const q=pose(x,y,'arrows')
     if(q.low)p.push({x,y})
   }
   return p
 }
 // Read only opaque stone in WebGL. The separate HUD on the 2D canvas
 // should change as a mechanism is hovered, the material beneath should not.
 function sample(gl,x,y,rx=.22,ry=.15,z=.06){
   const W=gl.drawingBufferWidth,H=gl.drawingBufferHeight
   const [u,v]=W2S(x+.5,y+.5,z)
   const a=Math.floor((u+OX)*W/FW),b=H-1-Math.floor((v+OY)*H/FH)
   const dx=Math.round(rx*cam.s*W/FW),dy=Math.round(ry*SP*cam.s*H/FH)
   check(a>dx&&a+dx<W&&b>dy&&b+dy<H,'outside '+[x,y,a,b,W,H])
   const pixels=new Uint8Array((dx*2+1)*(dy*2+1)*4)
   gl.readPixels(a-dx,b-dy,dx*2+1,dy*2+1,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
   return Array.from(new Uint32Array(pixels.buffer))
 }
 function scene({type='',pitch=55,hover=true,carry=false}){
   cv.dispatchEvent(new PointerEvent('pointerleave',{isPrimary:true,pointerType:'mouse'}))
   if(!carry){
     dropCarry()
     const tb=TABS.find(t=>t.items.includes(type))
     if(tb)pickTab(tb.id,type)
     selected=type||null
   }
   updateTray();updateHud();resize();reset(pitch)
   draw()
   const gl=prepareV3().gl,spots=coords()
   const {x,y}=spots.find(p=>p.x===20&&p.y===15)||spots[0]
   const [u,v]=pose(x,y,type||'arrows').point
   const rect=cv.getBoundingClientRect()
   const touch=matchMedia('(pointer:coarse)').matches
   if(hover)cv.dispatchEvent(new PointerEvent(touch?'pointerdown':'pointermove',{clientX:rect.left+OX+u,clientY:rect.top+OY+v,pointerId:999,pointerType:touch?'touch':'mouse',isPrimary:true,button:touch?0:-1,bubbles:true}))
   window.hits5=[];window.dots5=[];cosmeticState39=8188;realNow=18;draw()
   const stone=sample(gl,21,15)
   const floorGrid=sample(gl,20,12,.48,.46,0)
   if(touch&&hover)cv.dispatchEvent(new PointerEvent('pointercancel',{pointerId:999,pointerType:'touch',isPrimary:true}))
   check(gl.getError()===0,'GL')
   const W=gl.drawingBufferWidth,H=gl.drawingBufferHeight
   return {type,pitch,phase:fl.phase,x,y,sp:spots.length,point:[u+OX,v+OY],DPR,FW,FH,W,H,hits:hits5,low:dots5.filter(q=>q.low).length,high:dots5.filter(q=>!q.low).length,stone,floorGrid}
 }
 async function move(){
   dropCarry();selected=null
   check(tryPlace('arrows',19,15),'place arrows')
   await GHField39.prepare()
   pickUp(fl.items.get(key(19,15)))
   const result=scene({type:'arrows',carry:true})
   dropCarry()
   return result
 }
 async function workshop(){
   dropCarry();selected=null
   startWave();dismiss();paused=false
   for(let j=0;j<360&&fl.heroes.length<2;j++){realNow+=1/60;speechClock+=1/60;advance399(1/60);dismiss()}
   paused=true;setTrayOpen(true,true);trayTick(2,2);resize();await GHField39.prepare()
   check(raidWorkshop(),'not in workshop')
 }
 return {scene,move,workshop}
}
async function inspect(file,tag,small=false){
 const raw=fs.readFileSync(file,'utf8').replaceAll('\r\n','\n')
 let html=once(raw,'  function frame(now) {','  function frame(now) {return;')
 html=once(html,'       if(!tiles.length)return;\n       const color=mode===',`       if(!tiles.length)return;
       window.hits5?.push({x,y,mode,tiles});
       const color=mode===`)
 html=once(html,'       const hover=cell===hot,mode=state(h,x,y);',`       const hover=cell===hot,mode=state(h,x,y);
       window.dots5?.push({x,y,low:q.low,mode,hover})`)
 html=once(html,'window.__yatd = new Proxy(yatd,',`window.setup5=async()=>{
 ${fixture}
 window.wall5=(${probe.toString()})()
 };window.__yatd = new Proxy(yatd,`)
 const out=await run(html,async p=>{
   await p.evaluate(()=>setup5())
   const record={}
   for(const [name,type] of [['normal',''],['web','web'],['goblin','goblin'],['wall','arrows'],['bellows','bellows'],['carry','arrows'],['paused',''],['pausedWall','arrows']]){
     if(name==='paused')await p.evaluate(()=>wall5.workshop())
     const q=await p.evaluate(({type,name})=>name==='carry'?wall5.move():wall5.scene({type}),{type,name})
     const {stone,floorGrid,...meta}=q
     const luminance=stone.reduce((s,n)=>s+(n&255)*.299+((n>>8)&255)*.587+((n>>16)&255)*.114,0)/stone.length
     record[name]={...meta,count:stone.length,luminance,stone:sha(JSON.stringify(stone)),floorGrid:sha(JSON.stringify(floorGrid))}
     console.log(tag,name,stone.length,+luminance.toFixed(2),record[name].stone.slice(0,8),q.hits[0]?.mode,q.hits[0]?.tiles.length)
     await p.screenshot({path:path.join(folder,tag+'-'+name+'.png'),animations:'disabled'})
   }
   return record
 },{gpu:true,context:{locale:'pl-PL',viewport:small?{width:411,height:692}:{width:1210,height:755},hasTouch:small,isMobile:small}})
 fs.writeFileSync(path.join(folder,tag+'.json'),JSON.stringify({hash:sha(raw),...out},null,2))
 return out.output
}
;(async()=>{
 const [file='v399/out/game.html',base]=process.argv.slice(2)
 for(const small of [false,true]){
   const suffix=small?'-mobile':'-pc'
   const before=base?await inspect(base,'before'+suffix,small):null
   const rows=await inspect(file,'after'+suffix,small)
   assert(rows.normal.luminance>5&&rows.normal.luminance<80)
   assert.notEqual(rows.wall.floorGrid,rows.normal.floorGrid)
   assert.equal(rows.web.hits[0].tiles.length,6)
   assert.equal(rows.wall.hits[0].tiles.length,5)
   assert.equal(rows.bellows.hits[0].tiles.length,3)
   assert.equal(rows.carry.hits[0].mode,'carry')
   assert.equal(rows.pausedWall.phase,'raid')
   assert(rows.wall.low>0&&rows.wall.high>0)
   for(const [name,value] of Object.entries(rows)){
     const ref=value.phase==='raid'?rows.paused:rows.normal
     assert.equal(value.stone,ref.stone,name+' low-wall colour')
     if(!before)continue
     assert.equal(value.floorGrid,before[name].floorGrid,name+' floor overlay')
     assert.deepEqual(value.hits,before[name].hits,name+' reach')
     assert.equal(value.low,before[name].low,name+' low sockets')
     assert.equal(value.high,before[name].high,name+' raised sockets')
   }
   if(before){
      assert.equal(rows.normal.stone,before.normal.stone)
      assert(before.wall.luminance<rows.wall.luminance)
   }
 }
 console.log('PASS walls5')
})().catch(err=>{console.error(err.stack?.slice(0,1250));process.exitCode=1})
