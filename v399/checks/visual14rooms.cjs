'use strict'
// Capture the game's GL framebuffer immediately after a real camera draw.
// Optional JPEG contact sheets for review: SHOTS12=path . No assets replaced.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {run:probe,once,sha}=require('./harness.cjs')
const read=file=>fs.readFileSync(file,'utf8').replaceAll('\r\n','\n')
const viewport={width:590,height:442}
const source=read(process.argv[2]||path.resolve(__dirname,'../out/game.html'))
const shots=process.env.SHOTS12
if(shots)fs.mkdirSync(shots,{recursive:true})
const rank=+(process.env.RANK12||3)
const labels='steel iron alchemy mirrors relics green beast undead demons watch hoard armory ritual album lairs workshop tombs grotto blueprints chronicle kitchen tavern games sports lounge cells study memory'.split(' ')
const fixture=read(path.join(__dirname,'fixture.js')).replace('rows=5,columns=5','rows=4,columns=4').replace("quality='auto60'","quality='ultra'")
 .replace(/let z=0;for\(const c of cells.values\(\)\).*?\n/,`
 const sites=[];
 const rts=Object.keys(RT_INFO);
 if(rts.length!==15)throw Error('Climates '+rts);
 for(let i=0;i<15;i++){
   const [u,v]=coords[i+1],c=cells.get(u+','+v),x=u*8+4,y=v*8+4;
   c.rt=rts[i];c.lvl=3;
   c.objs=[[x-1,y+1,'crate',1],[x+1,y-1,'barrel',1]]
   sites.push({x,y,rt:c.rt})
 }
`)
 .replace(/for\(const \[x,y\] of coords\)for.*?\n/,`for(const {x,y,rt} of sites){
  check(fl.rooms[roomOf(x,y)].rt===rt,'Missing climate '+rt)
  check(tryPlace('loot',x,y),rt+' coin')
  check(tryPlace('powder',x+1,y-1),rt+' powder')
  check(!canPlace('loot',x-1,y+1),'Coin on crate')
 }
`)
function roomApi(){
 if(canvas.id==='office-map39')window.roomVis12={
   ids:()=>nodes.map(n=>n.id),aim(id){
     state.hall=id;aim39(true)
     if(flight39){flight39.duration=0;project39()}
     const m=focus39?.image,targets=m?.targets||[],counts=new Map()
     if(m?.mask)for(const v of m.mask)counts.set(v,(counts.get(v)||0)+1)
     const items=targets.map((q,i)=>({id:q.id,pixels:counts.get(i+2)||0,x:q.x,y:q.y}))
     return {id:focus39?.id,k,ox,oy,items}
   },
   visits(ids){
     const result={halls:0,opened:0,inspected:0,links:0,arrows:0,cases:0}
     const expect=(value,msg)=>{if(!value)throw Error(msg)}
     for(const id of ids){
       const n=nodes.find(q=>q.id===id)
       open(n)
       console.log("[probe] opening",id)
       expect(root.isConnected&&state.hall===id,'open '+id)
       if(flight39){flight39.duration=0;project39()}
       expect(focus39===n,'focus '+id)
       result.halls++
       const panel=root.querySelector('.room-tabs39')
       const projects=[...root.querySelectorAll('button[data-project]')]
       const targets=n.image?.targets||[]
       for(const [index,t] of targets.entries()){
         const id=t.id,button=projects.find(b=>b.dataset.project===id)
         if(!button)continue
         result.links++
         const pressed=()=>button.getAttribute('aria-pressed')==='true'
         if(pressed())button.click()
         button.click()
         expect(pressed()&&root.querySelector('.exhibit-detail39'),'detail '+id)
         result.opened++
         const s=n.image.mask.indexOf(index+2)
         expect(s>=0,'no hit '+id)
         if(n.id==='chronicle')continue // owned records navigate to the full book
         const x=n.box.x+(s%440*2+1)*n.box.w/880,y=n.box.y+((s/440|0)*2+1)*n.box.h/660
         inspect39(n,x,y)
         expect(pressed()&&document.activeElement===button,'second click closed '+id)
         button.click()
         expect(!pressed(),'toggle '+id)
         inspect39(n,x,y)
         expect(pressed()&&document.activeElement===button,'hit connected to '+id)
         result.inspected++
       }
       if(projects.length>1){
         const press=key=>document.activeElement.dispatchEvent(new KeyboardEvent('keydown',{key,bubbles:true,cancelable:true}))
         projects[0].focus();press('End');expect(document.activeElement===projects.at(-1),'end '+id)
         press('Home');press('ArrowRight');expect(document.activeElement===projects[1],'right '+id)
         result.arrows++
       }
       result.cases+=targets.length
       root.querySelector('#yd-back').click()
       if(flight39){flight39.duration=0;project39()}
       expect(canvas===document.getElementById('office-map39')&&!state.hall,'return '+id)
     }
     return result
   }
 }
}
function visualApi(){
 function check12(ok,key){if(!ok)throw Error(String(key))}
 function board(n,w,h,cols){
   const el=document.createElement('canvas')
   el.width=cols*w;el.height=Math.ceil(n/cols)*(h+18)
   const g=el.getContext('2d');g.imageSmoothingEnabled=false
   const frame=document.createElement('canvas'),src=frame.getContext('2d')
   const records=[]
   return {
     add(id,where,px,py){
       const engine=engineV3,gl=engine.gl,W=gl.drawingBufferWidth,H=gl.drawingBufferHeight
       check12(engine.stats.scene===where&&!gl.isContextLost(),'scene '+where)
       check12(!gl.getContextAttributes().antialias,'Unexpected multisampling')
       const pixels=new Uint8Array(W*H*4)
       gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
       check12(!gl.getError(),'readPixels')
       frame.width=W;frame.height=H
       src.putImageData(new ImageData(new Uint8ClampedArray(pixels.buffer),W,H),0,0)
       const i=records.length,x=i%cols*w,y=Math.floor(i/cols)*(h+18)
       const ww=where==='office'?W:Math.min(W,Math.round(296*W/FW)),hh=where==='office'?H:Math.min(H,Math.round(220*H/FH))
       const u=px==null?0:Math.min(W-ww,Math.max(0,Math.round(px*W/FW-ww/2)))
       const v=py==null?0:Math.min(H-hh,Math.max(0,Math.round(H-py*H/FH-hh/2)))
       g.save();g.translate(x,y+h);g.scale(1,-1)
       g.drawImage(frame,u,v,ww,hh,0,0,w,h);g.restore()
       g.fillStyle='#ffedcd';g.font='13px monospace';g.fillText(id,x+4,y+h+14)
       let low=255,high=0,hash=1,gold=0
       for(let j=v;j<v+hh;j++)for(let k=u;k<u+ww;k++){
         const a=(j*W+k)*4,r=pixels[a],b=pixels[a+2],z=pixels[a+1]
         low=Math.min(low,r);high=Math.max(high,r);hash=Math.imul(hash^(r+256*z+65536*b),16777619)>>>0
         if(r>118&&z>73&&r>z*1.1&&z>b*1.24&&Math.abs(k-u-ww/2)<ww*.132&&Math.abs(j-v-hh/2)<hh*.18)gold++
       }
       check12(high-low>19,'Empty frame '+id)
       records.push({id,hash,gold,W,H})
     },
     finish(){return {records,jpeg:el.toDataURL('image/jpeg',.93)}}
   }
 }
 window.vis12={
  office(){
    const p=ydReadProfile(false)
    ydLaunched=true;ydNoticeShown=true;ydTourOffered=true
    p.halls=ydHallPlans.map(h=>h.theme)
    p.owned=[...new Set([...YD_BASIC,...YD_STOCK.map(v=>v.id)])]
    p.workshop.levels=Object.fromEntries(p.owned.map(t=>[t,window.rank12]))
    p.workshop.rooms=Object.fromEntries(p.halls.filter(t=>!ydSocialRooms.includes(t)&&t!=='album').map(t=>[t,window.rank12]))
    p.coins=2500;ydSaveProfile(p,false);setGfxMode('ultra');ydOffice(document.getElementById('card'))
  },
  halls(ids){
    const sheet=board(ids.length,316,236,5),coverage={}
    for(const id of ids){
       check12(roomVis12.ids().includes(id),'Missing hall '+id)
       const n=engineV3.stats.estateFrames
       const view=roomVis12.aim(id)
       check12(view.id===id&&engineV3.stats.estateFrames>n,'Camera did not reach '+id)
       sheet.add(id,'office')
       const room=ydHallPlans.find(h=>h.theme===id)
       if(room?.items.length){
         coverage[id]={wanted:room.items,seen:view.items}
         for(const key of room.items)check12(ydProjectHall(key).theme===id,'Bad route '+key)
       }
    }
    return {...sheet.finish(),coverage}
  },
  async field(){
    window.pauseQA399=true
    // FIXTURE12
    setTrayOpen(false,true);trayTick(2,2);resize();S.split=0;SPLIT.k=0;SPLIT.want=false
    const stage=PlaceScene39.capture({WW,WH,fl}),at=(id,x,y)=>stage.list.find(p=>p.id===id&&p.cell===y*WW+x)
    for(const {x,y,rt} of sites){
      check12(at('loot',x,y)?.z===0,rt+' coin not on floor')
      check12(at('crate',x-1,y+1)?.z===0,rt+' missing crate')
      check12(at('barrel',x+1,y-1)?.z===0,rt+' missing barrel')
      check12(at('powder',x+1,y-1)?.z===.62,rt+' wrong powder height')
    }
    const results=[]
    for(const pitch of [55,30]){
     if(pitch===30){
       // The low angle belongs to the raid. Let actual occupants lower
       // the foreground walls before reading the framebuffer.
       startWave();dismiss();paused=false
       for(let step=0;step<180&&!fl.heroes.length;step++){realNow+=1/60;speechClock+=1/60;advance399(1/60)}
       check12(fl.heroes.length,'no party')
       S.split=0;SPLIT.k=0;SPLIT.want=false
     }
     const sheet=board(sites.length,256,190,5)
     setPitchNow(pitch);VIEW.from=VIEW.to=pitch;VIEW.t=1
     cam.s=60;shake=0;updateHud()
     for(const {x,y,rt} of sites){
       if(pitch===30){
          const h=fl.heroes[0];Object.assign(h,{x:x-1,y:y-1,tx:x-1,ty:y-1,nx:null,ny:null,room:roomOf(x,y)})
       }
       centerOn(x+.5,y+.5);wallTick();realNow+=2;wallTick();draw()
       const [px,py]=W2S(x+.5,y+.5,.18)
       sheet.add(rt+' '+pitch,'dungeon',px+OX,py+OY)
     }
     results.push(sheet.finish())
    }
    return results
  }
 }
}
const body=f=>String(f).slice(String(f).indexOf('{')+1,-1)
let html=once(source,'  function frame(now) {','  function frame(now) {if(window.pauseQA399)return;')
html=once(html,'}catch(error){failed39()}','}catch(error){console.log("[probe] "+error.stack);failed39()}')
html=once(html,' canvas.getCamera39=()=>',body(roomApi)+'\n canvas.getCamera39=()=>')
html=once(html,'window.__yatd = new Proxy(yatd,','window.rank12='+rank+';'+body(visualApi).replace('// FIXTURE12',()=>fixture)+'\nwindow.__yatd = new Proxy(yatd,')
function check(sheet,name){
 const {records,jpeg}=sheet
 if(shots)fs.writeFileSync(path.join(shots,name+'.jpg'),Buffer.from(jpeg.split(',')[1],'base64'))
 if(sheet.coverage){
   const wanted=Object.values(sheet.coverage).flatMap(r=>r.wanted)
   const seen=Object.values(sheet.coverage).flatMap(r=>r.seen)
   const missing=wanted.filter(id=>!seen.some(q=>q.id===id&&q.pixels))
   if(shots)fs.writeFileSync(path.join(shots,name+'.json'),JSON.stringify(sheet.coverage,null,2))
   console.log(name,records.length,wanted.length,seen.length,missing)
   assert.equal(records.length,28)
   assert.equal(new Set(wanted).size,166)
   assert.equal(seen.length,166)
   assert.deepEqual(missing,[])
 }else{
   console.log(name,records.length,JSON.stringify(records.map(t=>[t.id,t.gold])))
   for(const t of records)assert(t.gold>24,t.id+' missing gold')
 }
 assert.equal(new Set(records.map(t=>t.hash)).size,records.length)
}
console.log('Visual14',sha(source),rank)
probe(html,async p=>{
 p.setDefaultTimeout(155000)
 if(!process.env.NO_OFFICE12){
   await p.evaluate(()=>vis12.office())
   await p.waitForFunction(()=>window.roomVis12&&document.querySelector('#office-map39:not([aria-busy])')?.getCamera39&&window.v3stats?.scene==='office')
   check(await p.evaluate(ids=>vis12.halls(ids),labels),'halls'+rank)
   const turns=await p.evaluate(ids=>roomVis12.visits(ids),labels)
   console.log('verified direct selections',turns)
   assert.equal(turns.halls,28);assert.equal(turns.opened,166);assert.equal(turns.links,166)
   assert.equal(turns.arrows,20);assert(turns.inspected>145)
 }
 if(!process.env.NO_FIELD12){
   const rooms=await p.evaluate(()=>vis12.field())
   for(const [i,sheet] of rooms.entries())check(sheet,'coins'+[55,30][i])
 }
}, {gpu:true,context:{viewport,hasTouch:false,isMobile:false,deviceScaleFactor:1}})
.then(r=>console.log('PASS Visual14Frames',r.errors,r.blocks)).catch(e=>{console.error(e.stack.slice(0,700));process.exitCode=1})

