
'use strict'
module.exports=html=>require('./patch.cjs')(html,({put,before,after,span})=>{
 // The frame goal is a floor used to shed rendering work, not a gate on rAF.
 put("L('Automatyczny poziom podczas fali','Auto level during waves')","L('Bez limitu FPS · Auto','Uncapped FPS · Auto')")
 put('if(GFX.lvl>=2)cap=Math.min(cap,Math.sqrt((GFX.lvl===3?2.1e6:2.9e6)/Math.max(1,FW*FH)));',`if(GFX.lvl>=2||GFX.auto&&GFX.lvl===1)
       cap=Math.min(cap,Math.sqrt((GFX.lvl===3?2.1e6:GFX.lvl===2?2.9e6:5.25e6)/Math.max(1,FW*FH)));`)
 put('const lag=fps<mode*.975&&!single;',`const busy=percentile(cost,.90)>goal*.93&&percentile(cost,.5)>goal*.85;
          const pressure=busy&&fps<mode*1.10&&!single;
          const lag=(fps<mode*.975&&!single)||pressure;`)
 put('if(level>0&&good>=delay)pending=level-1',`if(level>0&&good>=delay&&!busy)pending=level-1`)
 put('if(rest)rest--;',`if(rest&&(level!==0||fps>=mode*.82))rest--;`)
 put('bad>=2||fps<mode*.70&&!single','bad>=2||fps<mode*.82&&!single')
 // Office and visit share the renderer, not their measured quality histories.
 before(' const leaves392=new Map(),planes392=new WeakMap();',`
 const officeRate399=policy39.controller(),masks399=new WeakMap();
 let officeMode399=GFX.mode,officeLevel399=GFX.lvl;
 function officeReset399(){
    officeMode399=GFX.mode;officeLevel399=GFX.lvl;
    officeRate399.suspend();officeRate399.select(GFX.auto,officeLevel399);
 }
 officeReset399();
`)
 put("target:canvasV3,role,width:frame.W,height:frame.H,detail:GFX.lvl,",`target:canvasV3,role,width:frame.W,height:frame.H,detail:frame.detail399??GFX.lvl,`)
 put('const target=frame392,{ink,depth,tags}=target;',`const target=frame392,{ink,depth,tags}=target;
    const changed399=target.detail399!==officeLevel399;
    target.detail399=officeLevel399;`)
 put('const full=target.ox!==ox||target.oy!==oy','const full=changed399||target.ox!==ox||target.oy!==oy')
 before('         if(parkOffice40(cover40))return',`         canvas.park399?.();
`)
 // The settings may open over the office rather than over a raid.
 before('    function showMode() {\n      const sample=GQ.measured;',`    const readOffice399=()=>document.getElementById('office-map39')?.meter399?.();
`)
 span('    function showMode() {\n      const sample=GQ.measured;', '      for(const b of rate.children)',part=>part
    .replaceAll('GFX.lvl','shown399').replace('const sample=GQ.measured;',`const view399=readOffice399(),shown399=view399?.level??GFX.lvl;
      const sample=view399?view399.lastSample:GQ.measured;`))
 put("else if(GFX.auto)setGfxMode(Object.keys(GFX_LEVELS)[GFX.lvl]);","else if(GFX.auto)setGfxMode(Object.keys(GFX_LEVELS)[readOffice399()?.level??GFX.lvl]);")
 put('const density89=Math.max(1,Math.min(devicePixelRatio||1,2.5,Math.sqrt(2359296/(a*b))));',`const px399=[Infinity,5250000,2900000,2100000][officeLevel399];
    const density89=Math.min(Math.max(1,Math.min(devicePixelRatio||1,2.5,Math.sqrt(2359296/(a*b)))),GFX.auto?Math.sqrt(px399/(a*b)):Infinity);`)
 span(' source.paintEstate39=(t,still)=>{',' function present39(){',` source.park399=officeRate399.suspend;
 canvas.meter399=()=>current()&&officeMode399===GFX.mode&&GFX.auto?officeRate399.read():null;
 source.paintEstate39=(t,still)=>{
    const stamp=performance.now();
    const switched=officeMode399!==GFX.mode;
    if(switched)officeReset399();
    live39Tick(t,still);
    if(stage39!=='ready'||document.hidden){officeRate399.suspend();return}
    const moving=!!flight39||!!fingers.size||queued392;
    if(flight39)project39();
    else if(queued392)return;
    else if(desk.box&&!switched&&!canvas.resizeDetail399)show();
    else {canvas.resizeDetail399=false;refresh()}
    const pending=officeRate399.note(t*1000,performance.now()-stamp,
      !!GFX.auto&&!still,!moving,true,true);
    if(pending!==null&&pending!==officeLevel399){
       officeLevel399=pending;canvas.resizeDetail399=true;
    }
 };
`)
 // Cache masks by resident, camera, pixel bounds and occlusion generation.
 put('if(!full&&!dirty.length){if(rendered)rendered.length=0;return}',`if(!full&&!dirty.length){if(rendered)rendered.length=0;return}
    target.epoch399={};`)
 put('function mask391(n,x,y,depth,scale){','function mask391(n,x,y,depth,scale,owner){')
 before('    if(gpu394)samples395(frame392,left,right,top,bottom);',`    const cache=owner&&!flight39&&masks399.get(owner);
    if(cache&&cache.epoch===frame392.epoch399&&
       cache.left===left&&cache.right===right&&cache.top===top&&cache.bottom===bottom&&cache.depth===depth){
       if(cache.path)pen.clip(cache.path,'evenodd');
       return
    }
`)
 put("    if(any){holes.rect(-1,-1,w+2,h+2);pen.clip(holes,'evenodd')}",`    if(any){holes.rect(-1,-1,w+2,h+2);pen.clip(holes,'evenodd')}
    if(owner&&!flight39)masks399.set(owner,{epoch:frame392.epoch399,left,right,top,bottom,depth,path:any?holes:null});`)
 put('    mask391(n,x,y,depth,scale);\n    pen.translate','    mask391(n,x,y,depth,scale,a);\n    pen.translate')
 put('pen.save();mask391(n,x,y,depth,scale);\n          officeStone6','pen.save();mask391(n,x,y,depth,scale,o);\n          officeStone6')
 put('const ready=true,near=GFX.lvl>=2;',`const ready=true,near=officeLevel399<2&&!!focus39;`)
 put('const far=scale<.40&&(GFX.lvl<3||GFX.auto)&&!focus39;',`const far=scale<.40&&!focus39;`)
 put('Math.floor(opt.time*(far?15:30)+(a.id%7)/7)',`Math.floor(opt.time*(far?15:officeLevel399===0&&GFX.auto?60:30)+(a.id%7)/7)`)
 put('stats.scene=target.dataset.scene=role;stats.frames++;',`stats.scene=role;if(target.dataset.scene!==role)target.dataset.scene=role;stats.frames++;`)
 put('overlay.dataset.meshCount=String(frame.visible.length+doors.length);\n          overlay.dataset.meshBytes=String(e.stats.estateBytes)',`const count=String(frame.visible.length+doors.length),bytes=String(e.stats.estateBytes);
          if(overlay.dataset.meshCount!==count)overlay.dataset.meshCount=count;
          if(overlay.dataset.meshBytes!==bytes)overlay.dataset.meshBytes=bytes;`)
 // Boss armor: reuse the scanlines of each unchanged polygon. Project,
 // mirror, tint and occlude them again for the current pose.
 span('    // Armor and visor consist solely','        function sides(draw){',part=>require('./patch.cjs')(part,({put,before,after})=>{
 before('        function fill(k,...xy){\n          let top=Infinity,bottom=-Infinity;',`        let polygon399=0;
        const studyScans399=draw.scans399??=[];
`)
 after('        function fill(k,...xy){\n          let top=Infinity,bottom=-Infinity;',`
          const index=polygon399++,prev=studyScans399[index];
          if(prev&&prev.xy.length===xy.length){
            let i=0;
            while(i<xy.length&&prev.xy[i]===xy[i])i++;
            if(i===xy.length){
              const s=prev.runs;
              for(let j=0;j<s.length;j+=3)rect(s[j],s[j+1],s[j+2],1,k);
              return
            }
          }
          const runs=[];
          studyScans399[index]={xy,runs};
          const run=(x,y,w)=>{runs.push(x,y,w);rect(x,y,w,1,k)};
`)
 put('rect(min(xs[0],xs[1]),y,abs(xs[0]-xs[1])+1,1,k);continue','run(min(xs[0],xs[1]),y,abs(xs[0]-xs[1])+1);continue')
 put('for(let i=0;i+1<xs.length;i+=2)rect(xs[i],y,xs[i+1]-xs[i]+1,1,k);','for(let i=0;i+1<xs.length;i+=2)run(xs[i],y,xs[i+1]-xs[i]+1);')
 }))
 require('./fluid.cjs')({put,before,after,span})
})
