
'use strict'
// Share the existing painters with an optional worker. It receives only
// character poses and timestamps, never the simulation or player profile.
function raster399(){
 const sheet=new OffscreenCanvas(224,160),ctx=sheet.getContext('2d',{willReadFrequently:true})
 const actors=new Map()
 self.onmessage=({data})=>{
   const images=[],height=[]
   for(const {key,person,options} of data){
     let a=actors.get(key)
     if(!a){a=person;actors.set(key,a)}
     else Object.assign(a,person)
     ctx.clearRect(0,0,224,160)
     height.push(GHCast39.draw(ctx,a,112,135,{...options,office6:true,scale:1,events:false,vfx:false,reduceMotion:false}))
     images.push(sheet.transferToImageBitmap())
   }
   self.postMessage({images,height},images)
 }
 self.postMessage('ready')
}
module.exports=html=>require('./patch.cjs')(html,({put,before,after,span})=>{
 before(';(()=>{\n"use strict";\n;\n/* Gloomheart 0.39 · The Toll',';function makeDeskCast399(){\n')
 before('  function ydDolls() {',`}\nmakeDeskCast399();\n${raster399}\n`)
 before(' function animate392(a,opt,scale){',` let painter399=null,busy399=false,running399=false,sent399=[],serial399=0;
 const jobs399=[],waiting399=[],sheets399=new Set();
 function closePainter399(){
    painter399?.terminate();painter399=null;running399=busy399=false;
    for(const q of sheets399){q.bitmap?.close();q.bitmap=null;q.tick=null}
    sheets399.clear();jobs399.length=waiting399.length=sent399.length=0
 }
 function startPainter399(){
    if(!desktop399||motion39.matches||navigator.hardwareConcurrency<4||
       typeof Worker!=='function'||typeof OffscreenCanvas!=='function'||
       !OffscreenCanvas.prototype.transferToImageBitmap)return;
    const fail=e=>{e?.preventDefault?.();canvas.dataset.rig399='local';closePainter399()};
    let url;
    try{
       const src=['"use strict";globalThis.GHRender13={on:',String(!!globalThis.GHRender13?.on),'};(',makeDeskCast399.toString(),')();(',raster399.toString(),')()'];
       url=URL.createObjectURL(new Blob(src,{type:'text/javascript'}));
       painter399=new Worker(url);
       painter399.onerror=painter399.onmessageerror=fail;
       painter399.onmessage=({data})=>{
          if(data==='ready'){if(painter399)running399=true;return}
          for(let i=0;i<data.images.length;i++){
             const u=sent399[i],pic=data.images[i];
             if(!u||u.q.rev!==u.rev||u.q.still||!painter399){pic.close();continue}
             const q=u.q;
             q.bitmap?.close();q.bitmap=pic;q.tall=data.height[i];
          }
          sent399.length=0;busy399=false;
          if(painter399&&canvas.dataset.rig399!=='worker')canvas.dataset.rig399='worker'
       }
    }catch{fail()}
    finally{if(url)URL.revokeObjectURL(url)}
 }
 function send399(){
    if(!jobs399.length||busy399||!painter399)return;
    busy399=true;sent399=waiting399.splice(0);
    try{painter399.postMessage(jobs399)}
    catch{closePainter399()}
    jobs399.length=0
 }
`)
 put("q={sheet,c:sheet.getContext('2d'),tick:null,phase:",`q={sheet,c:sheet.getContext('2d'),key:++serial399,rev:0,tick:null,phase:`)
 span('    if(q.tick!==tick||q.pose!==opt.pose||q.face!==face||q.still!==still39){','    return q.tall',`    const changed=q.pose!==opt.pose||q.face!==face||q.still!==still39;
    if(changed||q.tick!==tick){
       if(!running399||changed||still39||source.manual39){
          q.rev++;q.bitmap?.close();q.bitmap=null;
          q.tick=tick;q.face=face;q.pose=opt.pose;q.still=still39;
          q.c.clearRect(0,0,224,160);
          q.tall=GHCast39.draw(q.c,a,112,135,{...opt,office6:true,scale:1,events:false,vfx:false,reduceMotion:still39})
       }else if(!busy399){
          q.tick=tick;
          sheets399.add(q);
          jobs399.push({key:q.key,person:{type:a.type,id:a.id,lvl:a.lvl,face:a.face},options:opt});
          waiting399.push({q,rev:++q.rev})
       }
    }
    pen.drawImage(q.bitmap||q.sheet,-112,-135+Math.round((opt.hop||0)/scale));
`)
 put('    for(const o of draw)o.paint();\n    if(foreground393)','    for(const o of draw)o.paint();\n    send399();\n    if(foreground393)')
 before("    const valid=()=>current()&&stage39==='waiting';",'    startPainter399();\n')
 after('function abortUpload39(){','\n    closePainter399();')
 before("    stage39='failed';watch.disconnect();cancelAnimationFrame(watchdog39);","    closePainter399();\n")
 before('       n.signature399=sig;n.choice=choice;n.image=image;',`       for(const o of n.actors||[]){
          const q=planes392.get(o.actorObj);
          if(q){q.rev++;q.bitmap?.close();q.bitmap=null;sheets399.delete(q)}
       }
`)
})
