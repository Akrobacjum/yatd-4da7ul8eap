
'use strict'
module.exports=html=>require('./patch.cjs')(html,({put,before,after,span})=>{
 // Use one animation-frame owner for input and animation. In manual or
 // reduced motion mode an input still has to request its own redraw.
 put("canvas.style.cursor=n?'pointer':'grab';refresh()","canvas.style.cursor=n?'pointer':'grab';pan392()")
 put('requestAnimationFrame(()=>{queued392=false;if(current())refresh()})',`if(!GFX.auto||source.manual39||motion39.matches)requestAnimationFrame(()=>{
       if(!queued392)return;
       queued392=false;if(!source.aside399&&current())refresh()
    })`)
 put('    if(flight39)project39();\n    else if(queued392)return;',`    if(flight39){queued392=false;project39()}
    else if(queued392){queued392=false;canvas.resizeDetail399=false;refresh()}`)
 put('source.park399=officeRate399.suspend;',`source.park399=()=>{queued392=false;officeRate399.suspend()};`)
 // Avoid synchronously laying out the previous frame's door controls.
 put('const a=canvas.clientWidth,b=canvas.clientHeight;if(!a||!b)return;',`const a=inputFrame399&&w?w:canvas.clientWidth,b=inputFrame399&&h?h:canvas.clientHeight;if(!a||!b)return;`)
 put('let queued392=false;',`let queued392=false,inputFrame399=false;`)
 put('else if(queued392){queued392=false;canvas.resizeDetail399=false;refresh()}',`else if(queued392){
       queued392=false;inputFrame399=!switched&&!canvas.resizeDetail399;canvas.resizeDetail399=false;
       try{refresh()}finally{inputFrame399=false}
    }`)
 put(`const hide=()=>{plane.style.display='none';delete plane.dataset.speaker};`,`const hide=()=>{if(plane.style.display!=='none'){plane.style.display='none';delete plane.dataset.speaker}};`)
 span('     c.font=ydSpeechFont38;\n     const words=speechLayout(entry,','     if(H>height-6)',`     const label='700 13px "Alegreya Sans",system-ui,sans-serif';
     if(entry.width399!==width||entry.name399!==name||entry.fonts399!==document.fonts.status){
        c.font=ydSpeechFont38;
        const words=speechLayout(entry,Math.min(218,width-34),c);
        c.font=label;
        const W=Math.min(width-8,Math.max(98,words.width+23,Math.ceil(c.measureText(name).width)+33));
        entry.box399={words,W,H:29+words.lines.length*18};
        entry.width399=width;entry.name399=name;entry.fonts399=document.fonts.status
     }
     const {words,W,H}=entry.box399;
`)
 put(`plane.style.transform='translate('+Math.round((xx-2)*d)/d+'px,'+Math.round((Y-2)*d)/d+'px)';
     plane.style.display='block'`,`const at399='translate('+Math.round((xx-2)*d)/d+'px,'+Math.round((Y-2)*d)/d+'px)';
     if(entry.at399!==at399){plane.style.transform=at399;entry.at399=at399}
     if(plane.style.display!=='block')plane.style.display='block'`)
 // Spread unrelated idle poses across frames. Draw walking animation at
 // full rig cadence on desktop, with independent camera interpolation.
 before(' function animate392(a,opt,scale){',` const desktop399=matchMedia('(pointer:fine)').matches&&innerWidth>=900;
 let phase399=0;
`)
 put("q={sheet,c:sheet.getContext('2d'),tick:null};",`q={sheet,c:sheet.getContext('2d'),tick:null,phase:(++phase399*.61803398875)%1};`)
 put('const tick=still39?0:Math.floor(opt.time*(far?15:officeLevel399===0&&GFX.auto?60:30)+(a.id%7)/7);',`const rig399=desktop399&&officeLevel399<=1?(far&&opt.pose==='idle'?30:60):far?15:officeLevel399===0&&GFX.auto?60:30;
    const tick=still39?0:Math.floor(opt.time*rig399+q.phase);`)
 // Coalesce consecutive unfilled strips into rectangles. Every covered
 // pixel retains the same ownership, depth test and raster order.
 put('const row=ty*across395,a=ty*8,b=Math.min(H,a+8);','const row=ty*across395,a=ty*8;')
 put('const r=Math.min(W,(tx+1)*8),cut={l,r,a,b};',`const r=Math.min(W,(tx+1)*8);
          let b=Math.min(H,a+8);
          nextRow:for(let line=row+across395;b<bottom;line+=across395){
             const start=line+(l>>3),end=line+tx+1;
             for(let i=start;i<end;i++)if(valid395[i])break nextRow;
             valid395.fill(1,start,end);b=Math.min(H,b+8)
          }
          const cut={l,r,a,b};`)
 // A door cannot affect a character at the opposite end of the estate.
 // Keep a short list of changed areas per projection, then reset it.
 put('    target.epoch399={};',`    if(full||!target.epoch399||target.epoch399.length+dirty.length>32)target.epoch399=[];
    else target.epoch399.push(...dirty);`)
 before(' function mask391(n,x,y,depth,scale,owner){',` function untouched399(cache,left,right,top,bottom){
    const cuts=cache.epoch;
    for(let i=cache.count;i<cuts.length;i++){
       const q=cuts[i];
       if(q.l<right&&q.r>left&&q.a<bottom&&q.b>top)return false
    }
    cache.count=cuts.length;return true
 }
`)
 put('cache.bottom===bottom&&cache.depth===depth){','cache.bottom===bottom&&cache.depth===depth&&untouched399(cache,left,right,top,bottom)){')
 put('const holes=new Path2D(),factor=256/','let holes;const factor=256/')
 put('holes.rect(lo/rx,j/ry,(i-lo)/rx,1/ry);','(holes??=new Path2D()).rect(lo/rx,j/ry,(i-lo)/rx,1/ry);')
 put('masks399.set(owner,{epoch:frame392.epoch399,left','masks399.set(owner,{epoch:frame392.epoch399,count:frame392.epoch399.length,left')
})
