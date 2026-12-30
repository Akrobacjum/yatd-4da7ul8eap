'use strict'
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const zlib=require('node:zlib')
const html=fs.readFileSync(process.argv[2],'utf8')
function span(a,b) {
 const i=html.indexOf(a), j=html.indexOf(b,i+a.length)
 assert(i>=0&&j>i,'Missing code: '+a+' to '+b)
 return html.slice(i,j)
}
const context=vm.createContext({})
const run=code=>vm.runInContext(code,context,{timeout:8000})
const near=(x,y)=>assert(Math.abs(x-y)<1e-6,`${x} differs from ${y}`)
const present=s=>assert(html.includes(s),s)
const blank=()=>{}
for(const key of ['antialias:false','dungeonPixel4(v.s)','officePixel4(k,unit)',
   'detailContrast11(v.s*SP)','detailContrast11(v.k*24*Math.SQRT1_2)',
   'rgb+=(grain.g-.5)*.043*grainStrength11','rgb*=1.-.1*markStrength11',
   'sample=heartSample11()','v3actors(api,ruby11)','submit(v,ready31,ruby11)',
   'v3overlay(T,side,ruby11)','delta11=world-heart11.xyz','ruby.beat',
   'accepted(p.id,p.variant','const pad=.16,corners=[]'])present(key)
assert(!html.includes('if(dr<2.5)R+=56'))
// Run original V9 rasterizer in a private VM, exposing only a probe for its
// CPU pixel surface. No game code is written back, no browser or canvas shim.
run(`(function(){`+span('const W=168,H=136,CENTER=84,BASE=124,MAX=72,N=12;',' globalThis.GHActors39=Object.freeze({draw,drawTransition,')+`
globalThis.sample11=(name,tier,sex,f,gesture)=>inRole(name,id=>{
  paint(id,'disarm',f,false,null,0,1,false,costume(id,{tier,sex}));
  return pixels.slice();
},gesture)
})()`)
let poses=0
for(const [id,act] of [['cultist','siphon11'],['barbarian','eat']]){
 for(const sex of ['f','m'])for(let tier=0;tier<6;tier++){
   let moving=0
   for(let f=0;f<12;f++){
     const a=context.sample11(id,tier,sex,f,act)
     const b=context.sample11(id,tier,sex,f,'')
     assert(a.some(v=>v!==0));poses++
     if(a.some((v,i)=>v!==b[i]))moving++
   }
   assert(moving>=8,id+' needs a visible gesture: '+moving)
 }
}
const fl={phase:'raid',time:0,rooms:[{id:0,rt:'swamp',x0:1,y0:1,x1:5,y1:5,doors:[{x:1,y:0},{x:6,y:4}]}],
 heart:{x:4,y:5,room:0},heroes:[],items:new Map(),party:{carrierId:-1}}
const byId=id=>fl.heroes.find(a=>a.id===id),heroPos=h=>({x:h.x+.5,y:h.y+.5})
const key=(x,y)=>x>=0&&y>=0?x+100*y:-1
Object.assign(context,{fl,key,run:{wave:1,crystals:1},byId,heroPos,displayPos399:heroPos,
  carrierOf:()=>byId(fl.party.carrierId),ydStarved:()=>false,roomStage23:()=>1,
  ydLandingDX395:()=>0,reduceMotion:false,realNow:0,slotRoom:()=>0,
  CP:Math.cos(Math.PI/6),R2:Math.SQRT1_2,nativeX4:78.43925142*.55,
  roster:{ranks:[1]},heroes39:new Set(['cultist','barbarian','cook','warrior']),bosses39:new Map(),
  clocks39:context.GHHeroes39.clocks,events39:new WeakMap(),supports39:()=>true,type39:a=>a,
  num39:(n,v=0)=>Number.isFinite(n)?n:v,sat39:n=>Math.min(1,Math.max(0,n))})
run(span('const meals11=new WeakMap();','function switch39(a,s,o)'))
context.GHCast39={describe:context.scene39,receiveMeal11:context.receiveMeal11}
Object.assign(context,{ydCoNature:()=>'',ydHearing:()=>new Set(),ydCoStats:blank,ydCoThread:blank,
 ydCoShift:blank,tacticalCue:(a,c)=>a.actionCue=c,heroFx:(fx,a)=>a.fx=fx})
run(span('function ydCookResult382(a,b,mates,num,k){','function ydClassChronicler('))
const cook={id:1,type:'cook',state:'idle',soup38:3,hp:50,max:100,staminaMax:100,stamina:50}
const diner={...cook,id:2,type:'barbarian'},skipped={...diner,id:3}
context.ydCookResult382(cook,diner,[diner],3,0)
const pose=(a,t,overrides={})=>context.scene39(a,{time:t,footX399:3,footY399:4,...overrides})
assert.equal(diner.hp,61);assert.equal(diner.fx,'heal');assert.equal(diner.actionCue,undefined)
assert.equal(pose(diner,.5).gesture399,'eat');assert.equal(pose(diner,1.1).gesture399,'')
assert.equal(pose(diner,.5,{reduceMotion:true}).gesture399,'')
assert.equal(pose(diner,.5,{pose:'attack'}).pose,'attack')
context.ydCookResult382(cook,skipped,[skipped],3,1)
assert.equal(pose(skipped,.5).gesture399,'')
const cult={type:'cultist',state:'drink'}
assert.equal(pose(cult,.5).gesture399,'siphon11')
assert.notEqual(pose({...cult,stunUntil:.9},.5).gesture399,'siphon11')
assert.notEqual(pose(cult,.5,{reduceMotion:true}).gesture399,'siphon11')
const pulse=run('(()=>{const {exp,min}=Math,fract=x=>x-Math.floor(x);'+
 span('const pulse=t=>{const x=fract(t*9/14)','function tools(ctx){')+'return pulse})()')
context.GHEcho39={pulse,focus11:()=>.36}
run(span('const palms11=new WeakMap();','function v3actors(api,ruby){')+
    span('function ydHeartAway() {','\n  }')+'\n}\n'+
    span('function ydGemMoving() {','function ydDrawGem('))
const sample=context.heartSample11
const home=sample()
near(home.x,4.5);near(home.y,5.5);assert.equal(home.body,fl.heart)
context.realNow=.28/1.55*14/9;near(sample().beat,1)
context.reduceMotion=true;near(sample().beat,pulse(0));context.reduceMotion=false
const contrast=context.detailContrast11
assert(contrast(7)<contrast(18)&&contrast(18)<contrast(31)&&contrast(31)<contrast(50))
const carrier={type:'warrior',id:1,x:8,y:5,face:1,state:'walk',nx:null,ny:null,crystal:true}
const receiver={...carrier,id:2,x:11,y:7,crystal:false}
fl.heroes.push(carrier,receiver);fl.party.carrierId=1
const held=sample()
assert(held.x>8.5&&held.z>0&&!held.body)
fl.gemFlight={from:1,to:2,age:0,duration:.4,x:8.5,y:5.5}
carrier.crystal=false;receiver.crystal=true;receiver.crystalFrom=1;fl.party.carrierId=2
const launch=sample()
near(launch.x,held.x);near(launch.z,held.z)
fl.gemFlight.age=.2;const mid=sample()
fl.gemFlight.age=.4;const caught=sample()
near(mid.x,(held.x+caught.x)/2);near(mid.z,(held.z+caught.z)/2+.58)
assert(!mid.body&&mid.trail&&caught.trail)
fl.gemFlight.age=.3;receiver.crystal=false;fl.party.carrierId=-1
fl.gem={x:10,y:12,at:0}
const high=sample();fl.time=.3;const low=sample()
assert(high.z>low.z&&!low.trail&&low.body===fl.gem);near(low.z,.25)
fl.gem=null;fl.gemFlight={from:-1,to:-1,x:10.5,y:12.5,floor:true,duration:.8,age:.4}
near(sample().x,7.5);assert(!sample().body)
fl.gemFlight.age=.8;assert.equal(sample().body,fl.heart)
fl.gemFlight=null;context.run.crystals=0;assert.equal(sample(),null);context.run.crystals=1
const signs=run(span('const climateSigns399=(()=>{','const palms11=new WeakMap();')
 .replace('return {event,gear,step,draw,face}','return {event,gear,step,draw,face,state,wavePosition11}')+';climateSigns399')
const h={x:1,y:1,room:0}
for(let i=0;i<5;i++){fl.time=.4*i;h.x=i+1;signs.step(h,0,0)}
const list=id=>signs.state().list.filter(e=>e.id===id)
assert.equal(list('swamp').length,5)
fl.time=2;fl.rooms[0].rt='grotto';signs.event('grotto',h)
const wave=list('grotto')[0],door=wave.path11
const start=signs.wavePosition11(wave,0),end=signs.wavePosition11(wave,1)
near(start.x,wave.x);near(start.y,wave.y)
assert(end.x>6.5&&end.y>4.5)
const crossing=signs.wavePosition11(wave,.09+.85*door.dist/(door.dist+.65))
near(crossing.x,6.5);near(crossing.y,4.5)
fl.time=4;fl.rooms[0].rt='gears'
signs.gear({type:'spikes',x:1,y:1});signs.gear({type:'spikes',x:4,y:3})
assert.equal(list('gears').length,2)
assert.notEqual(list('gears')[0].rot,list('gears')[1].rot)
for(const id of ['fog','crypt','haven']){
 signs.event(id,h);signs.event(id,h);assert.equal(list(id).length,1)
}
const inlay={v:[0,0,.09,3,0,.09,3,-3,.09,0,-3,.09],t:[0,1,2,7,0,2,3,7]}
Object.assign(context,{G:inlay,first399:0,recess399:false,seat398:k=>k===101})
run(span('(function reserveInlay399(mesh,firstFace,seat,key){','})(G,first399,seat398,key);')+'})(G,first399,seat398,key);')
let area=0
for(let i=0;i<inlay.t.length;i+=4){
 const {t,v}=inlay,a=t[i]*3,b=t[i+1]*3,c=t[i+2]*3
 area+=Math.abs((v[b]-v[a])*(v[c+1]-v[a+1])-(v[b+1]-v[a+1])*(v[c]-v[a]))/2
}
near(area,7.2576)
console.log('PASS RC11 heart, actor gestures, climate cues, inlay', {poses,area})

// Inspect actual composited frames. A cropped OVER patch is allowed to be
// transparent: the face assembled on its opaque underplate must not be.
const plateStart=html.indexOf('})({"v8Crosswind":[')+3
const plateEnd=html.indexOf('});',plateStart)
assert(plateStart>=3&&plateEnd>plateStart,'No 399 plates')
const plates=JSON.parse(html.slice(plateStart,plateEnd+1))
const paeth=(a,b,c)=>{
 const p=a+b-c,x=Math.abs(p-a),y=Math.abs(p-b),z=Math.abs(p-c)
 return x<=y&&x<=z?a:y<=z?b:c
}
let animations=0,frames=0
function checkPNG(uri,label,wide){
 const png=Buffer.from(uri.split(',')[1],'base64')
 const W=172,H=wide?114:258
 assert.equal(png.subarray(0,8).toString('hex'),'89504e470d0a1a0a')
 assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20),...png.subarray(24,29)],[W,H,8,6,0,0,0])
 const alpha=Buffer.alloc(W*H),variations=new Set()
 let chunks=[],ctl=null,idx=0,seq=0,finished=false
 function flush(){
   if(!ctl)return
   const x0=ctl.readUInt32BE(12),y0=ctl.readUInt32BE(16),w=ctl.readUInt32BE(4),h=ctl.readUInt32BE(8)
   assert(x0+w<=W&&y0+h<=H&&w&&h)
   assert.equal(ctl[24],0,'Unexpected frame disposal')
   const overlay=ctl[25]===1
   assert.equal(overlay,idx!==0)
   const raw=zlib.inflateSync(Buffer.concat(chunks))
   assert.equal(raw.length,(4*w+1)*h)
   let pos=0,prev=new Uint8Array(w),current=new Uint8Array(w)
   // Each alpha sample uses only alpha neighbours under all 5 PNG filters.
   for(let j=0;j<h;j++){
     const filter=raw[pos++];assert(filter<=4)
     for(let i=0;i<w;i++){
       const a=current[i-1]||0,b=prev[i],c=prev[i-1]||0
       const delta=filter===0?0:filter===1?a:filter===2?b:filter===3?(a+b)>>1:paeth(a,b,c)
       const t=current[i]=(raw[pos+3]+delta)&255
       const at=(y0+j)*W+x0+i
       alpha[at]=overlay?t+Math.round((255-t)*alpha[at]/255):t
       pos+=4
     }
     const swap=current;current=prev;prev=swap
   }
   for(let y=20;y<H-20;y++)for(let x=10;x<W-10;x++){
     if(alpha[y*W+x]!==255)assert.fail(label+' transparent face at '+x+','+y+' frame '+idx)
   }
   variations.add(raw.toString('base64'))
   chunks=[];idx++;frames++
 }
 for(let p=8;p<png.length;){
   const n=png.readUInt32BE(p),type=png.toString('ascii',p+4,p+8),data=png.subarray(p+8,p+8+n)
   assert.equal(n,data.length)
   if(zlib.crc32)assert.equal(zlib.crc32(png.subarray(p+4,p+8+n)),png.readUInt32BE(p+8+n))
   switch(type){
    case 'acTL':assert.equal(data.readUInt32BE(0),16);break
    case 'fcTL':assert.equal(data.readUInt32BE(0),seq++);flush();ctl=data;break
    case 'IDAT':chunks.push(data);break
    case 'fdAT':assert.equal(data.readUInt32BE(0),seq++);chunks.push(data.subarray(4));break
    case 'IEND':flush();finished=true;break
   }
   p+=12+n
 }
 assert(finished&&idx===16&&variations.size>=3,label)
 animations++
}
assert(plates.v8Duty&&plates.v8Parole&&plates.cells.length===5)
for(const [id,variants] of Object.entries(plates)){
 for(const [i,v] of variants.entries()){
   if(id!=='cells'&&i===0)continue
   checkPNG(v.motion,id+'/'+i,false)
   if(id!=='cells')checkPNG(v.motionWide,id+'/'+i+' wide',true)
 }
}
assert.equal(animations,87)
assert.equal(frames,1392)
console.log('PASS RC11 APNG compositing and opaque face interiors',{animations,frames})
