'use strict'
// V3 draws the upgrade accents in world space alongside the other particles.
// Only a completed frame releases the wall motors from their initial pose.
module.exports=src=>require('./patch.cjs')(src,({put,before,after,span})=>{
 after('      e.frame3(V);','\n      renovation392.present();')
 before('    if(findings.length&&!reduceMotion)glints(api);','    renovation392.paint(api);\n')
 put('(WA.moving && WA.moving.size > 0) || (!modalOpen','(WA.moving && WA.moving.size > 0) || (fl && renovation392.busy()) || (!modalOpen')
 put('      if(q!==fl.rooms[id]||q.lvl!==event.level||event.start!==null&&','      if(reduceMotion||q!==fl.rooms[id]||q.lvl!==event.level||event.start!==null&&')
 // Retire expired strokes even off screen. Keep a single canvas in the
 // billboard atlas, with a fixed particle budget for simultaneous walls.
 span('  function shed83(g,r,cut) {','  const renovation392=',`  function shed83(api,dot,unit){
    const A=WA;
    let remaining=GFX.lvl>1?36:72;
    for(const [i,hit] of A.strokes83){
      const age=realNow-hit.time;
      if(age>.30){A.strokes83.delete(i);continue}
      if(!remaining||age<0||Math.abs(A.cur[i]-A.from[i])<.08)continue;
      const u=i%WW+.5,v=Math.floor(i/WW)+.5,z0=hit.top?A.cur[i]:.09;
      const [cx,cy]=W2S(u,v,z0);
      if(cx<-OX-cam.s||cx>FW-OX+cam.s||cy<-OY-cam.s||cy>FH-OY+cam.s)continue;
      for(let j=0;j<(hit.top?3:5)&&remaining;j++){
        const seed=Math.imul(i*57+j*223+87,2654435761)>>>0;
        const f=age/(.17+.126*(seed&255)/255);
        if(f>=1)continue;
        const dir=seed*.0000014,d=.55+.44*(1-(1-f)**3);
        const a=u+d*Math.cos(dir),b=v+d*Math.sin(dir);
        const z=z0+4*f*(1-f)*(.11+((seed>>>24)&63)*.0037);
        const [px,py]=W2S(a,b,z),size=Math.max(1,unit*(j===0?3:2)*(1-.5*f));
        api.billboard(dot,1,1,1,1,px-size*.5,py-size*.5,size,size,a,b,z,
          j===0?.92:.62,j===0?.82:.5,j===0?.65:.44,.88*(1-f*f));
        remaining--;
      }
    }
  }
`)
 span('  function paint(g,r,res,cut){','  // Synchronous build view (no background renderer)',`  function present(){
    const set=jobs.get(fl);if(!set)return;
    for(const e of set.values())if(e.start!==null)e.shown=true
  }
  let spark14;
  const colors14=[0,0,0xc4b799,0xa8c7cc,0x8ed6ff,0xb4cbe0,0xd9c1a6,0xffb74b].map(v=>[(v>>16)/255,(v>>8&255)/255,(v&255)/255]);
  function paint(api){
    const set=jobs.get(fl);if(reduceMotion||(!set&&!WA.strokes83?.size))return;
    if(!spark14){
      spark14=document.createElement('canvas');spark14.width=spark14.height=3;
      const g=spark14.getContext('2d');g.fillStyle='#fff';
      g.fillRect(1,0,1,3);g.fillRect(0,1,3,1);spark14.v3dirty=[[0,0,3,3]]
    }
    const unit=cam.s/58,budget=GFX.lvl>1?3:6;
    if(WA.strokes83?.size)shed83(api,spark14,unit);
    if(!set)return;
    for(const e of set.values()){
      if(e.start===null)continue;
      const q=e.room,age=realNow-e.start;
      if(age<.235||age>1.13)continue;
      const color=colors14[e.stage23]||colors14[3],hot=e.stage23<=4?[.88,.99,1]:[1,.957,.75];
      for(let side=0;side<4;side++){
        const along=side<2,edge=side%2;
        const count=along?q.x1-q.x0+1:q.y1-q.y0+1;
        for(let j=0;j<count;j++){
           const x=along?q.x0+j+.5:edge?q.x1+.79:q.x0+.21;
           const y=along?edge?q.y1+.79:q.y0+.21:q.y0+j+.5;
           const idx=floor(y)*WW+floor(x);
           if(fl.roomAt[idx]!==q.id||fl.tiles[idx]!==FLOOR)continue;
           const t=age-delay(q,x,y)-.235-.13*edge;
           if(t<0||t>.555)continue;
           const [u,v]=W2S(x,y,.088);
           if(u<-OX-cam.s||u>FW-OX+cam.s||v<-OY-cam.s||v>FH-OY+cam.s*2)continue;
           if(t<.29){
             const a=along?.47:.026,b=along?.026:.47,z=.088;
             api.billboard(spark14,1,1,1,1,0,0,1,1,x,y,z,...hot,.77*sin(t*Math.PI/.29),
               [x-a,y-b,z,x+a,y-b,z,x+a,y+b,z,x-a,y+b,z])
           }
           for(let k=0;k<budget;k++){
             const seed=Math.imul(idx*171+side*49+k*7919,2654435761)>>>0;
             const f=t/(.31+(seed&255)*.00096);
             if(f>=1)continue;
             const span=((seed>>>8&255)/255-.5)*.88,drift=((seed>>>16&255)/255-.5)*f*.56;
             const z=.11+(1-(1-f)**2)*(.48+(seed>>>24)/265);
             const a=x+(along?span:0)+drift*.5,b=y+(along?0:span)-drift*.5;
             const [px,py]=W2S(a,b,z),cross=k===0&&f<.69,off=cross?0:1,n=cross?3:1;
             const w=max(1,(cross?3+4*sin(4.5*f):f>.75?1:2)*unit);
             api.billboard(spark14,off,off,n,n,px-w*.5,py-w*.5,w,w,a,b,z,...(k%3?hot:color),.95*(1-f*f))
           }
        }
      }
    }
  }
`)
 put('return {queue,hold,ready,props,paint,isolated}','return {queue,hold,ready,props,paint,isolated,present,busy:()=>jobs.has(fl)}')
})
