'use strict'
// Inspect slots accepted by the live renderer and compare against the
// lines actually stroked by the speech layer on the same frame.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {run:probe,once,sha}=require('./harness.cjs')
async function stress(){
 let seed=414
 const ok=(x,m)=>{if(!x)throw Error(m)}
 const dismiss=()=>{for(let i=0;i<20&&modalKind;i++)closeModal()}
 Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 userStarted=true;realNow=4;paused=false;dismiss();setOnb(5);newRun(false,ONB_FULL);dismiss()
 run.tut=-1;run.wave=6;startBuild(true);dismiss();fl.essence=10;resize()
 startWave();dismiss();paused=false
 for(let i=0;i<360&&fl.heroes.length<3;i++){realNow+=1/60;speechClock+=1/60;advance399(1/60);dismiss()}
 await entry39.load();await GHField39.prepare();await document.fonts.ready
 setTrayOpen(false,true);trayTick(2,2);resize();entryVoice399=null
 const heroes=fl.heroes
 ok(heroes.length>1,'need two actors')
 const tile=shortestPath()[2]
 for(let i=0;i<heroes.length;i++){
   const h=heroes[i]
   Object.assign(h,{x:tile[0]+i,y:tile[1],nx:null,ny:null,dead:false,fled:false,gone:false,delay:0,face:i%2?1:-1})
   h.bubble=i<2?{text:i?'Watch your step!':'Uważajcie na pułapki!',prio:4,at:fl.time,until:fl.time+10,loud:true}:null
 }
 const stats={dpr:devicePixelRatio,zoom:UIZ,frames:0,labels:[0,0,0],clashes:0,miss:0,lines:0,cuts:0,split:0,edge:0}
 const clashes=(a,b)=>a.x+a.w>b.x&&a.x<b.x+b.w&&a.y+a.h>b.y&&a.y<b.y+b.h
 const incr=(line,b)=>{
   const [u,v,x,y]=line,n=Math.ceil(Math.hypot(u-x,v-y))+1
   for(let i=0;i<=n;i++)if(clashes(b,{x:u+(x-u)*i/n-1,y:v+(y-v)*i/n-1,w:2,h:2}))return true
   return false
 }
 const engine=prepareV3()
 for(const pitch of [30,55])for(const ang of [null,.23,1.42,-.75]){
   setPitchNow(pitch);VIEW.from=VIEW.to=pitch;VIEW.t=1
   cam.s=60;centerOn(tile[0]+1,tile[1]+.5)
   S.split=SPLIT.k=ang==null?0:1;SPLIT.want=!!S.split;SPLIT.ang=ang||0
   SPLIT.gid=new Map(heroes.map((a,i)=>[a.id,i%2]))
   SPLIT.polys=splitPolys(SPLIT.ang);SPLIT.fullPolys=splitPolys(SPLIT.ang,true)
   const nx=Math.cos(ang||0),ny=Math.sin(ang||0)
   for(let frame=0;frame<3;frame++){
    window.hud12={texts:[],lines:[],bubbles:[]}
    const shift=frame*16
    SPLIT.cams=[0,1].map(n=>{
     const h=heroes[n],ix=h.x+.5,iy=h.y+.5
     return {s:55,wx:vX(ix,iy),wy:vY(ix,iy,0),ax:cw*(.5+(n?.232:-.232)*nx)+shift,ay:ch*(.58+(n?.222:-.222)*ny)+shift}
    })
    floats.length=0
    for(const h of heroes){
     for(const [i,t] of ['Groza','−18','−18','−18','Combo!','+31','Chciwość','+8','−20','+2','+12','+3'].entries()){
       floatTile(h.x,h.y,t,'#fff',15,-.43-i*.07,t==='Combo!'?'combo':undefined)
     }
    }
    cam.ox-=shift;cam.oy+=shift
    speechClock+=.05;realNow+=.05;draw()
    ok(engine.gl.getError()===0,'GL')
    const {texts,lines,bubbles}=hud12
    stats.frames++;stats.lines+=lines.length
    for(let i=0;i<texts.length;i++){
     const a=texts[i]
     stats.labels[a.side??2]++
     if(a.off>.0001)stats.miss++
     if(a.x<0||a.x+a.w>cw||a.y<0||a.y+a.h>ch)stats.edge++
     if(a.side!=null){
      const cross=(a.x+(nx>0?a.side?0:a.w:a.side?a.w:0)-cw/2)*nx+(a.y+(ny>0?a.side?0:a.h:a.side?a.h:0)-ch/2)*ny
      if(cross*(a.side?1:-1)<5.9)stats.split++
     }
     if(texts.slice(i+1).some(b=>clashes(a,b))||bubbles.some(b=>clashes(a,b)))stats.clashes++
     if(lines.some(l=>incr(l,a)))stats.cuts++
    }
   }
 }
 return stats
}
;(async()=>{
 let html=fs.readFileSync(process.argv[2]||path.resolve(__dirname,'../out/game.html'),'utf8').replaceAll('\r\n','\n')
 console.log('Visual14Labels',sha(html))
 html=once(html,'  function frame(now) {','  function frame(now) {return;')
 html=once(html,'  const yatd = { longDoc:','window.stress12='+stress.toString()+';\n  const yatd = { longDoc:')
 const label='track(slot.x-3,slot.y-3,w+6,h+6);drawn++'
 const line='g.beginPath();g.moveTo(u,z);g.lineTo(tx,ty);'
 const box='const image=bubble399(v);'
 html=once(html,label,label+';window.hud12?.texts.push({...slot,side,off:Math.max(Math.abs(Math.round((OX+x)*dx)-(OX+x)*dx),Math.abs(Math.round((OY+y)*dy)-(OY+y)*dy))})')
 html=once(html,line,line+'window.hud12?.lines.push([u*UIZ,z*UIZ,tx*UIZ,ty*UIZ]);')
 html=once(html,box,box+'window.hud12?.bubbles.push({x:x*UIZ,y:y*UIZ,w:w*UIZ,h:h*UIZ});')
 const results=[]
 for(const [width,height,dpr] of [[320,568,1.75],[768,390,1.25]]){
   const {output:r,errors,blocks}=await probe(html,p=>p.evaluate(()=>stress12()),{gpu:true,context:{deviceScaleFactor:dpr,viewport:{width,height},isMobile:dpr>1,hasTouch:dpr>1}})
   console.log(r,errors,blocks)
   results.push(r)
 }
 for(const r of results){
   assert(r.labels.every(n=>n>0)&&r.lines>0)
   assert.equal(r.miss+r.clashes+r.cuts+r.split+r.edge,0)
 }
 console.log('PASS Visual14Labels')
})().catch(err=>{console.error(err.stack?.slice(0,770));process.exitCode=1})
