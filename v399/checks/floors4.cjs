'use strict'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {run,once,sha}=require('./harness.cjs')
const folder=path.resolve(__dirname,'../out/floors4')
fs.mkdirSync(folder,{recursive:true})
const [file='v399/out/game.html',tag='verified']=process.argv.slice(2)
const code=fs.readFileSync(file,'utf8').replaceAll('\r\n','\n')
let html=once(code,'window.__yatd = new Proxy(yatd,',`window.startDesk4=()=>{
 const p=ydReadProfile(false)
 p.halls=ydHallPlans.map(h=>h.theme)
 if(${!!process.env.MAX}){
 p.owned=[...new Set([...YD_BASIC,...YD_STOCK.map(v=>v.id)])]
 p.workshop.levels=Object.fromEntries(p.owned.map(t=>[t,3]))
 p.workshop.rooms=Object.fromEntries(p.halls.filter(t=>!ydSocialRooms.includes(t)&&t!=='album').map(t=>[t,3]))
 }
 ydSaveProfile(p,false)
 setGfxMode('ultra');ydOffice(document.getElementById('card'))
};window.__yatd = new Proxy(yatd,`)
html=once(html,' canvas.getCamera39=()=>',` window.desk4={
 info:()=>[canvas.dataset.renderer,stage39,nodes.map(n=>n.id),w,h,engineV3?.stats.estateFrames,engineV3?.stats.officeSamples4||0],
 aim(id){state.hall=id;aim39(true);if(flight39){flight39.duration=0;project39()}
    return [focus39?.id,k,ox,oy,focus39?.image?.emitters,engineV3?.gl.getError()]},
 nudge(){manual39();dx+=.7;dy+=.3;refresh()},
 cpu(){software394();frame392=null;refresh()}
 };canvas.getCamera39=()=>`)
html=once(html,'function room392(view,id){',`function room392(view,id){
 (window.rooms4||={})[id]=view.base;
`)
function report(id){
 const b=rooms4[id]
 const parts=b.parts.map(({name,v,t})=>{
    const box=[100,100,100,-100,-100,-100]
    for(let i=0;i<v.length;i++){
       let j=i%3;box[j]=Math.min(box[j],v[i]);box[j+3]=Math.max(box[j+3],v[i])
    }
    return [name,v.length/3,t.length/4,...box.map(x=>+x.toFixed(3))]
 })
 return {parts,lights:b.lights}
}
function audit(){
 const result={}
 for(const [id,b] of Object.entries(rooms4)){
   const seen=b.mask.slice(),q=new Int32Array(seen.length),islands=[],unanchored=[]
   for(let i=0;i<seen.length;i++){
     if(!seen[i])continue
     const name=b.parts[seen[i]-1]?.name
     q[0]=i;seen[i]=0;let end=1
     for(let k=0;k<end;k++)for(let d=-881;d<=881;d+=880)for(let l=0;l<=2;l++){
       const j=q[k]+d+l
       if(seen[j]){q[end++]=j;seen[j]=0}
     }
     if(end>=9)islands.push([end,name,i%880,i/880|0])
   }
   for(const [x,y,z,kind] of b.lights){
     if(kind==='aura')continue
     const [u,v]=b.view.project(x,y,z).map(Math.round)
     if(b.height[v*880+u]>z+.29)continue
     let gap=30
     for(let dy=-28;dy<=28;dy++)for(let dx=-22;dx<=22;dx++)if(b.mask[(v+dy)*880+u+dx])gap=Math.min(gap,Math.abs(dx)+Math.abs(dy))
     if(gap>8)unanchored.push([kind,u,v,gap])
   }
   result[id]={detached:islands.sort((a,b)=>b[0]-a[0]).slice(1),unanchored}
 }
 return result
}
// Compare the two areas of bare carpet around the central case, at exactly
// the same desktop framing in both builds. A seam causes a sharp red-channel
// step from one scanline to the next. Preserve genuine edges in the count.
async function carpet(p,file){
 return p.evaluate(async data=>{
   const bytes=Uint8Array.from(atob(data),c=>c.charCodeAt(0))
   const image=await createImageBitmap(new Blob([bytes],{type:'image/png'}))
   const ctx=new OffscreenCanvas(150,50).getContext('2d')
   ctx.drawImage(image,530,422,150,50,0,0,150,50)
   const n=ctx.getImageData(0,0,150,50).data
   image.close()
   let steps=0,pairs=0
   for(let j=1;j<50;j++)for(let i=0;i<150;i++){
     if(i>=36&&i<122)continue
     const k=4*(i+j*150)
     if(Math.abs(n[k]-n[k-600])>16)steps++
     pairs++
   }
   return {steps,pairs}
 },fs.readFileSync(file,'base64'))
}
run(html,async p=>{
 await p.evaluate(()=>startDesk4())
 await p.waitForFunction(()=>window.desk4&&window.v3stats?.scene==='office')
 const info=await p.evaluate(()=>desk4.info())
 console.log('office',info)
 const reports={}
 for(const id of process.env.ROOMS==='all'?info[2]:process.env.ROOMS?.split(',')||['lairs']){
    const aim=await p.evaluate(id=>desk4.aim(id),id)
    assert.equal(aim[0],id)
    assert.equal(aim[5],0)
    const screenshot=path.join(folder,tag+'-'+id+'.png')
    await p.screenshot({path:screenshot})
    const scans=[]
    if(id==='lairs'&&!process.env.MAX&&!process.env.WIDTH&&!process.env.HEIGHT){
      scans.push(await carpet(p,screenshot))
      await p.evaluate(()=>desk4.nudge())
      await p.screenshot({path:path.join(folder,tag+'-shift.png')})
      scans.push(await carpet(p,path.join(folder,tag+'-shift.png')))
      console.log('Carpet',scans)
      if(!process.env.BASELINE)for(const {steps} of scans)assert.ok(steps<390,'striped carpet')
    }
    const meta=await p.evaluate(report,id)
    reports[id]={aim,scans,...meta}
    if(process.env.DUMP){
      const parts=await p.evaluate(id=>rooms4[id].parts.map(p=>({name:p.name,v:Array.from(p.v),t:Array.from(p.t)})),id)
      fs.writeFileSync(path.join(folder,tag+'-'+id+'.json'),JSON.stringify(parts))
    }
 }
 if(process.env.CPU){
   await p.evaluate(()=>desk4.cpu())
   await p.screenshot({path:path.join(folder,tag+'-cpu.png')})
 }
 const geometry=await p.evaluate(audit)
 assert.equal(Object.keys(geometry).length,28)
 const errors=[]
 for(const [id,g] of Object.entries(geometry)){
   for(const [area,name,x,y] of g.detached){
     // Sparks fly off the upgraded workshop's anvil.
     if(name==='orn392-workshop-hall3-hammer'&&area<32)continue
     errors.push([id,name,x,y,area])
   }
   for(const emitter of g.unanchored)errors.push([id,...emitter])
 }
 assert.deepEqual(errors,[],'detached geometry or emitters '+JSON.stringify(errors))
 return {info,reports,geometry}
},{gpu:true,context:{viewport:{width:+process.env.WIDTH||1200,height:+process.env.HEIGHT||770},hasTouch:false,isMobile:false}}).then(r=>{
 fs.writeFileSync(path.join(folder,tag+'.json'),JSON.stringify({hash:sha(code),...r},null,2))
 console.log('PASS floors4')
}).catch(e=>{console.error(e.stack.slice(0,800));process.exitCode=1})
