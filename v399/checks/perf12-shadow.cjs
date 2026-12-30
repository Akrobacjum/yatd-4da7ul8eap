'use strict'
// node v399/checks/perf12-shadow.cjs out/rc11.html tmp/perf/game.html
// Apply the real WebGL texture writes to two CPU buffers. Inspect every
// channel after each edit, including stale pixels left by removed footprints.
const fs=require('node:fs'),assert=require('node:assert/strict')
function source(file){
  const html=fs.readFileSync(file,'utf8')
  const i=html.indexOf(' function level(room){')
  const j=html.indexOf(' const api={mesh,level,has:',i)
  assert(i>0&&j>i)
  return html.slice(i,j)
}
const [prior,build]=process.argv.slice(2).map(source)
function brush(code,WW,WH){
  const W=WW*8,H=WH*8,stats={textureBytes:0},pixels=new Uint8Array(W*H*4)
  const gl={deleteTexture(){},texSubImage2D(t,n,x,y,w,h,format,type,chunk){
    assert.equal(chunk.byteLength,w*h*4)
    assert(x>=0&&y>=0&&x+w<=W&&y+h<=H)
    for(let i=0;i<h;i++)pixels.set(chunk.subarray(i*w*4,(i+1)*w*4),((y+i)*W+x)*4)
  }}
  const fl={phase:'build'}
  const paint=new Function('gl','stats','WW','WH','fl',
    'let currentRoom,occlusion,shadowPage12;const releaseMap=()=>{shadowPage12=null},recycle399=()=>{},bind=()=>{},texture=()=>({});'+code+';return level')(gl,stats,WW,WH,fl)
  return {paint,fl,stats,pixels}
}
function check(WW,WH,count){
  const a=brush(prior,WW,WH),b=brush(build,WW,WH)
  let donor=null,seed=78787
  const hash=n=>((seed=Math.imul(seed,1664525)+1013904223>>>0)>>>8)%n
  const tiles=Array.from({length:WW*WH},()=>hash(4)?2:1)
  let seats=[{x:0,y:0},{x:0,y:1},{x:1,y:0},{x:WW-1,y:WH-1}]
  for(let n=0;n<count;n++){
    if(n%97===0){donor=null;tiles[hash(tiles.length)]=1}
    if(n%73===72)a.fl.phase=b.fl.phase='raid'
    else a.fl.phase=b.fl.phase='build'
    if(n%67===39)seats=[]
    if(n>0&&seats.length&&hash(3))seats.splice(hash(seats.length),1)
    if(n%4!==1)seats.push({x:hash(WW),y:hash(WH)})
    if(n%47===17)seats.push(...Array.from({length:11},()=>({x:hash(WW),y:hash(WH)})))
    const room={tiles,seats:seats.slice(),residentV3:{},donor399:donor}
    a.paint(room);b.paint(room);donor=room.residentV3
    assert(Buffer.from(a.pixels.buffer).equals(Buffer.from(b.pixels.buffer)),'mismatch at edit '+n)
  }
  console.log({WW,WH,count,priorBytes:a.stats.textureBytes,candidateBytes:b.stats.textureBytes})
  if(WW*WH>16384)assert.equal(a.stats.textureBytes,b.stats.textureBytes)
  else if(WW>8)assert(b.stats.textureBytes<a.stats.textureBytes/4)
}
check(2,3,200)
check(37,21,600)
check(56,45,200)
check(129,128,6)
