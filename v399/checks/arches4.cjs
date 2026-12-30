'use strict'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {run,once}=require('./harness.cjs')
const env=process.env,out=path.join(__dirname,'../out/arch4')
fs.mkdirSync(out,{recursive:true})
const arg=process.argv.slice(2),label=arg[1]||'trial'
function plan4(guest){
 const all=ydHallPlans.map(h=>h.theme)
 const items=YD_STOCK.map(v=>v.id)
 if(guest){
   const d=document.createElement('dialog')
   d.id='yf-office-window';document.getElementById('card').append(d);d.showModal()
   ydOffice(d,null,{nick:'Office QA',office:{owned:items,halls:all},topUses:[]})
 }else{
   const profile=ydReadProfile(false)
   profile.halls=all
   profile.owned=[...new Set([...YD_BASIC,...items])]
   profile.workshop.levels=Object.fromEntries(profile.owned.map(t=>[t,3]))
   profile.workshop.rooms=Object.fromEntries(profile.halls.filter(t=>!ydSocialRooms.includes(t)&&t!=='album').map(t=>[t,3]))
   ydSaveProfile(profile,false)
   ydOffice(document.getElementById('card'))
 }
}
function inspectArches4(){
 return {
   ids:()=>links.map(l=>[l.parent.id,l.item.id,l.path.dir]),
   shot(keys,outer){
     const a=document.createElement('canvas'),sw=308,sh=286
     a.width=sw*3;a.height=sh*Math.ceil(keys.length/3)
     const ctx=a.getContext('2d')
     manual39()
     for(const [i,id] of keys.entries()){
       const l=links.find(e=>e.item.id===id)
       const {a:room,dir,gate,endGate}=l.path
       if(Math.abs(dir)!==1||endGate<=gate+4||!Number.isFinite(endGate-gate))throw Error('Broken passage '+id)
       const t=outer?gate+4:endGate
       const scale=3.25
       ratio=scale/base39()
       const gx=room.X+dir*t,gy=room.Y+sy*t
       dx=(centerX39-gx)*scale;dy=(centerY39-gy+22)*scale
       refresh()
       const view=gpu394?canvasV3:canvas
       const rx=view.width/w,ry=view.height/h
       const x=sw*(i%3),y=sh*(i/3|0)
       ctx.drawImage(view,(w-sw)/2*rx,(h-sh)/2*ry,sw*rx,sh*ry,x,y,sw,sh)
       const pixels=ctx.getImageData(x+88,y+53,132,142).data,reds=new Set()
       for(let j=0;j<pixels.length;j+=32)if(pixels[j+3])reds.add(pixels[j])
       if(reds.size<12)throw Error('Blank doorway at '+id)
       ctx.fillStyle='#0f0d18';ctx.fillRect(x,y+sh-22,sw,22)
       ctx.fillStyle='#ffecc3';ctx.font='14px sans-serif';ctx.fillText(room.id+' > '+id+' ('+dir+')',x+6,y+sh-5)
     }
     return a.toDataURL('image/png').split(',')[1]
   }
 }
}
async function main(){
 let s=fs.readFileSync(arg[0]||path.join(__dirname,'../out/game.html'),'utf8').replaceAll('\r\n','\n')
 if(!env.BASELINE&&!s.includes('seam4'))s=require('../arches4.cjs')(s)
 if(env.FLIP)s=once(s,'const {nodes,links}=officeRoutes39(ydHallPlans,p.halls,memory);','const {nodes,links}=officeRoutes39(ydHallPlans,p.halls,memory);for(const n of nodes)n.u=-n.u;')
 s=once(s,'window.__yatd = new Proxy(yatd,','window.plan4='+plan4.toString()+';\nwindow.__yatd = new Proxy(yatd,')
 s=once(s,' canvas.getCamera39=()=>',' canvas.probe4=('+inspectArches4.toString()+')();\n canvas.getCamera39=()=>')
 await run(s,async p=>{
   const visit=async guest=>{
     await p.evaluate(g=>plan4(g),guest)
     const id=guest?'#yf-office-map39':'#office-map39'
     await p.waitForFunction(id=>{const c=document.querySelector(id);return c&&!c.hasAttribute('aria-busy')&&c.probe4},id)
     const b=p.locator(id)
     const ids=await b.evaluate(el=>el.probe4.ids())
     console.log('ready',guest,ids.length);assert.equal(ids.length,27)
     assert.deepEqual([...new Set(ids.filter(([p])=>p==='study').map(x=>x[2]))].sort(),[-1,1])
     const keys=[...new Set(['album','memory','chronicle','hoard','steel','green',...ids.map(a=>a[1])])]
     for(const outer of [false,true])for(let i=0;i<keys.length;i+=9){
       const tile=await b.evaluate((el,args)=>el.probe4.shot(...args),[keys.slice(i,i+9),outer])
       fs.writeFileSync(path.join(out,label+'-'+(guest?'guest-':'')+(outer?'origin':'entry')+'-'+i+'.png'),Buffer.from(tile,'base64'))
       console.log('panel',outer,i)
     }
   }
   await visit(false)
   if(env.GUEST)await visit(true)
 },{gpu:true,context:{viewport:{width:880,height:720},hasTouch:false,isMobile:false,deviceScaleFactor:1,reducedMotion:'reduce'}})
}
main().catch(e=>{console.error(e.stack?.slice(0,830));process.exitCode=1})
