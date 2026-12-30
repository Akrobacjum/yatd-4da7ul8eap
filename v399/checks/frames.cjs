
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {run,once,sha}=require('./harness.cjs');
const file=process.argv[2]||path.resolve(__dirname,'../out/game.html');
let html=fs.readFileSync(file,'utf8');
const out=path.resolve(__dirname,'../out/frames');fs.mkdirSync(out,{recursive:true});
const hash=sha(html);
function probe(){
 const ctxs=new Set(),tex=new Set(),buf=new Set(),frames={},lights={},bad=[];
 const gl=WebGL2RenderingContext.prototype;
 for(const [kind,set] of [['Texture',tex],['Buffer',buf]]){
   const make=gl['create'+kind],del=gl['delete'+kind];
   gl['create'+kind]=function(){const r=make.call(this);if(r)set.add(r);ctxs.add(this);return r};
   gl['delete'+kind]=function(r){set.delete(r);return del.call(this,r)};
 }
 const c=document.createElement('canvas');c.width=32;c.height=24;
 const g=c.getContext('2d',{willReadFrequently:true});
 window.measure399=(canvas,scene)=>{
   frames[scene]=(frames[scene]||0)+1;
   g.drawImage(canvas,0,0,32,24);
   const px=g.getImageData(0,0,32,24).data;
   let sum=0,min=255,max=0;
   for(let j=0;j<px.length;j+=4){
     const n=(px[j]*3+px[j+1]*6+px[j+2])/10;
     sum+=n;min=Math.min(min,n);max=Math.max(max,n);
   }
   const avg=Math.round(sum/768);
   (lights[scene]??=[]).push(avg);
   if(avg>170||max-min<3)bad.push([scene,avg,min,max]);
 };
 window.audit399=()=>({contexts:ctxs.size,textures:tex.size,buffers:buf.size,frames,bad,exposure:Object.fromEntries(Object.entries(lights).map(([k,v])=>[k,[Math.min(...v),Math.max(...v)]]))});
}
const fixture=fs.readFileSync(path.resolve(__dirname,'fixture.js'),'utf8')
 .replace('rows=5,columns=5','rows=2,columns=2')
 .replace('startBuild(true);',`for(const c of cells.values()){c.rk='forge';c.rt=null;c.lvl=3}
 const selected=cells.get(run.layout.heartKey);selected.rk=id;selected.lvl=6;
 startBuild(true);`)
 .replace('for(const [x,y] of coords)for','for(const [x,y] of coords.slice(1,-1))for');
const api=`window.capture399={
 office(){ydOffice(document.getElementById('card'))},
 visit(){
  const d=document.createElement('dialog');d.id='yf-office-window';
  document.getElementById('card').append(d);d.showModal();
  ydOffice(d,null,{nick:'Gloomheart',office:{owned:YD_STOCK.map(v=>v.id),halls:ydHallPlans.map(v=>v.theme)},topUses:[]})
 },
 async field(id,near,small){
  window.pauseQA399=true;
  ${fixture}
  setTrayOpen(false,true);trayTick(2,2);resize();
  startWave();dismiss();paused=false;
  for(let i=0;i<240&&fl.heroes.length<3;i++){realNow+=1/60;speechClock+=1/60;advance399(1/60);dismiss()}
  await GHField39.prepare();resize();
  const r=fl.rooms[fl.heart.room],x=near?fl.heart.x:12,y=near?fl.heart.y:12;
  S.split=0;SPLIT.k=0;SPLIT.want=false;
  setPitchNow(30);VIEW.from=VIEW.to=30;VIEW.t=1;
  cam.s=near?(small?46:80):(small?37:57);
  const yShift=near?2.9:1;
  centerOn(x+.5-yShift,y+.5-yShift);
  updateHud();
  draw();await wait();draw();
  return {id:r.rk,lvl:r.lvl,pos:[x,y],pitch:VIEW.p,scale:cam.s,phase:fl.phase};
 },
 drain(){for(let i=0;i<124;i++)draw()},
 report(){return {scene:engineV3?.stats.scene,error:engineV3?.gl.getError(),estate:engineV3?.stats.estateBytes,sheets:engineV3?.resource31().sheets,...audit399()}}
};`;
html=once(html,'  function frame(now) {','  function frame(now) {if(window.pauseQA399)return;');
html=once(html,'window.__yatd = new Proxy(yatd,',api+'\nwindow.__yatd = new Proxy(yatd,');
html=once(html,' function endScene399(){',' function endScene399(){window.measure399(canvas,stats.scene);');
async function captures(small){
 const prefix=small?'mobile':'desktop';
 const logs=[];
 await run(html,async p=>{
   if(process.env.CACHE){
      for(const id of ['kiln','kiln','prison']){
        await p.evaluate(id=>capture399.field(id,true,true),id);
        logs.push({label:id,...await p.evaluate(()=>capture399.report())});
      }
      await p.evaluate(()=>capture399.drain());
      logs.push({label:'124-more',...await p.evaluate(()=>capture399.report())});
      console.log(JSON.stringify(logs));
      return;
   }
   const snap=async label=>{
     const status=await p.evaluate(()=>capture399.report());
     logs.push({label,...status});console.log(prefix,label,JSON.stringify(status));
     await p.screenshot({path:path.join(out,prefix+'-'+label+'.jpg'),type:'jpeg',quality:92,timeout:14000});
     assert.equal(status.error,0);
   };
   const show=async (guest,focus)=>{
     await p.waitForFunction(([guest,focus])=>{
       const c=document.querySelector(guest?'#yf-office-map39':'#office-map39');
       const camera=c?.getCamera39?.();
       return c&&!c.hasAttribute('aria-busy')&&camera&&!camera.moving&&(!focus||camera.focus===focus)&&window.v3stats?.scene===(guest?'visit':'office')
     },[guest,focus],{timeout:18000});
     await p.waitForTimeout(270);
   };
   await p.evaluate(()=>capture399.office());
   await show(false);await snap('01-mapa');
   await p.evaluate(()=>document.querySelector('#of-study').click());
   await show(false,'study');await snap('02-gabinet');
   await p.evaluate(()=>document.querySelector('#yd-back').click());await show(false);
   for(let i=0;i<2;i++){
      await p.evaluate(()=>capture399.visit());await show(true);
      if(!i){
        await snap('03-wizyta');
        await p.evaluate(()=>document.querySelector('#yf-of-gallery')?.click());
        await p.waitForTimeout(1350);await show(true);await snap('04-sala');
      }
      await p.evaluate(()=>{const d=document.querySelector('#yf-office-window');d.close();setTimeout(()=>d.remove(),50)});
      await show(false);await p.waitForTimeout(300);
      logs.push({label:'powrot-'+i,...await p.evaluate(()=>capture399.report())});
   }
   for(const [id,near,label] of [['kiln',false,'05-loch'],['kiln',true,'06-serce-organy'],['prison',true,'07-serce-wiezienie']]){
     const room=await p.evaluate(args=>capture399.field(...args),[id,near,small]);
     console.log(room);
     await snap(label);assert.equal(room.id,id);
   }
 },{init:probe,gpu:true,context:{viewport:small?{width:411,height:692}:{width:1190,height:765},hasTouch:small,isMobile:small}});
 fs.writeFileSync(path.join(out,prefix+(process.env.CACHE?'-cache':'')+'.json'),JSON.stringify({hash,logs},null,2));
}
void (async()=>{if(!process.env.PHONE)await captures(false);if(!process.env.PC)await captures(true)})().catch(err=>{console.error(err.stack?.slice(0,1250));process.exitCode=1});
