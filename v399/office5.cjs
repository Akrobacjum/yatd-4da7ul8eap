'use strict'
// A far camera can cover all 59 rigs. Keep a character's animation state
// on one painter. Never queue a second obsolete pose behind the first one.
function painters5(){
 let running399=false,serial399=0
 const sheets399=new Set(),painters5=[]
 function closePainter399(){
    running399=false
    for(const lane of painters5){
       lane.active=false
       lane.worker.terminate()
       lane.jobs.length=0;lane.wait.length=0;lane.sent.length=0
    }
    painters5.length=0
    for(const q of sheets399){q.bitmap?.close();q.bitmap=null;q.tick=null}
    sheets399.clear()
 }
 function startPainter399(){
    const cores=navigator.hardwareConcurrency||1
    if(!desktop399||motion39.matches||cores<4||typeof Worker!=='function'||
       typeof OffscreenCanvas!=='function'||!OffscreenCanvas.prototype.transferToImageBitmap)return
    const limit=Math.min(Math.ceil(nodes.length/7),Math.max(1,Math.floor(cores/3)),4)
    function fail(e){
       e?.preventDefault?.();canvas.dataset.rig399='local';closePainter399()
    }
    let url
    try{
       const src=['"use strict";globalThis.GHRender13={on:',String(!!globalThis.GHRender13?.on),'};(',makeDeskCast399.toString(),')();(',raster399.toString(),')()']
       url=URL.createObjectURL(new Blob(src,{type:'text/javascript'}))
       for(let i=0;i<limit;i++){
          const worker=new Worker(url)
          const lane={active:true,ready:false,worker,jobs:[],wait:[],sent:[]}
          painters5.push(lane)
          worker.onmessageerror=worker.onerror=e=>{if(lane.active)fail(e)}
          worker.onmessage=({data})=>{
             if(data==='ready'){
                lane.ready=true
                if(lane.active&&painters5.every(l=>l.ready))running399=true
                return
             }
             for(let j=0;j<data.images.length;j++){
                const u=lane.sent[j],pic=data.images[j]
                if(!lane.active||!u||u.q.rev!==u.rev||u.q.still){pic.close();continue}
                const q=u.q
                q.next5?.close();q.next5=pic;q.height5=data.height[j]
             }
             lane.sent.length=0
             if(lane.active&&canvas.dataset.rig399!=='worker')canvas.dataset.rig399='worker'
          }
       }
    }catch{fail()}
    finally{if(url)URL.revokeObjectURL(url)}
 }
 function send399(){
    for(const lane of painters5)if(lane.jobs.length&&!lane.sent.length){
       const pool=lane.sent;lane.sent=lane.wait;lane.wait=pool
       try{lane.worker.postMessage(lane.jobs)}
       catch{closePainter399();canvas.dataset.rig399='local';break}
       lane.jobs.length=0
    }
 }
}
module.exports=html=>require('./patch.cjs')(html,({put,span,after,all})=>{
 span(' let painter399=null,busy399=false,running399=false,sent399=[],serial399=0;',' function animate392(a,opt,scale){',painters5.toString().slice('function painters5(){'.length,-1))
 put("const rig399=desktop399&&officeLevel399<=1?(far&&opt.pose==='idle'?30:60):far?15:officeLevel399===0&&GFX.auto?60:30;",
     "const rig399=desktop399&&running399?60:desktop399&&officeLevel399<=1?(far&&opt.pose==='idle'?30:60):far?15:officeLevel399===0&&GFX.auto?60:30;")
 span('       }else if(!busy399){\n          q.tick=tick;', '    pen.drawImage(q.bitmap||q.sheet,', `       }else{
          const lane=painters5[(q.key-1)%painters5.length];
          if(!lane.sent.length){
             q.tick=tick;sheets399.add(q);
             lane.jobs.push({key:q.key,person:{type:a.type,id:a.id,lvl:a.lvl,face:a.face},options:opt});
             lane.wait.push({q,rev:++q.rev})
          }
       }
    }
`)
 // Changes of pose and facing bypass the queue. Otherwise consume each
 // completed frame on the next animation tick. Vary the dispatch time by
 // lane; the painter still receives each actor's own animation phase.
 put("const tick=still39?0:Math.floor(opt.time*rig399+q.phase);",`const tick=still39?0:Math.floor(running399?
       time39*rig399+((q.key-1)%painters5.length)/painters5.length:opt.time*rig399+q.phase);`)
 all('q.bitmap?.close();q.bitmap=null;', 'q.next5?.close();q.next5=null;q.bitmap?.close();q.bitmap=null;')
 after("          const lane=painters5[(q.key-1)%painters5.length];",`
          if(q.next5){
             q.bitmap?.close();q.bitmap=q.next5;q.next5=null;q.tall=q.height5;
          }`)
 // Clamp input at the overview without forcing an extra synchronous render
 // for every additional wheel event. Keep moving an off-centre view home.
 put('if(state.map39.fit){dx=dy=0;refresh();return}',`if(state.map39.fit){
       if(factor!==1||dx||dy){dx=dy=0;pan392()}
       return
    }`)
})
