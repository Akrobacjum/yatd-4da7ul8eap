
'use strict'
module.exports=html=>require('./patch.cjs')(html,({put,before,span,after})=>{
 require('./placement.cjs')({put,before})
 // Resolve captions after the two passes and the dialogue layout. World scale
 // only affects the projected anchor, never the glyph texture.
 before(' function speech(entries){placed=entries}',` const pending399=[],measures399=new Map();
 document.fonts?.addEventListener('loadingdone',()=>measures399.clear());
 function labels399(rows,boxes,side,T,limit){
   if(visible&&rows.length)pending399.push({rows,boxes,side,T,limit});
 }
 function paint399(){
   if(!pending399.length)return;
   g.save();
   try{
    g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.imageSmoothingEnabled=false;
    const occupied=[];
    for(const v of placed||[]){const {x,y,w,h}=v.entry.slot;occupied.push({x:x*UIZ-2,y:y*UIZ-2,w:w*UIZ+4,h:h*UIZ+4})}
    if(fl.check?.box)occupied.push(fl.check.box);
    for(const {rows,boxes,side,T,limit} of pending399){
     boxes.push(...occupied);let drawn=0;
     for(const {f,px,py,n} of rows){
      if(drawn>=limit)break;
      const text=n>1?f.text+' ×'+n:f.text,combo=f.tag==='combo';
      const pop=combo&&!reduceMotion?Math.round(4*Math.sin(Math.PI*clamp((1.2-f.life)*4,0,1))):0;
      const size=Math.round(clamp(f.size*T/52,combo?14:12,combo?23:18)*(combo?1.12:1));
      const key=size+'|'+text;
      g.font='700 '+size+'px "Alegreya Sans",system-ui,sans-serif';
      let plain=measures399.get(key);
      if(!plain){plain=ceil(g.measureText(text).width)+9;if(measures399.size>=768)measures399.clear();measures399.set(key,plain)}
      const h=ceil(size*1.25)+5,sign=globalThis.GHFaces39?.label(f),icon=h>=24?20:10;
      let extra=sign&&plain+icon+3<=cw-8?icon+3:0,w=plain+extra;
      if(w>cw-8)continue;
      const slotFor=(reach,count)=>ydCaptionSlot(boxes,f,px,py-h*.5-pop,w,h,reach,count,side);
      let slot=slotFor(max(14,.56*T),combo||n>1?11:7);
      if(!slot&&(n>1||combo))slot=slotFor(max(20,cw*.35),17);
      if(!slot&&extra){extra=0;w=plain;slot=slotFor(max(14,.56*T),7)}
      if(!slot)continue;
      const x=Math.round((OX+slot.x+(w+extra)*.5)*dx)/dx-OX,y=Math.round((OY+slot.y+h*.5)*dy)/dy-OY;
      g.globalAlpha=clamp(f.life/.5,0,1);
      if(extra)g.drawImage(sign,Math.round((OX+slot.x+2)*dx)/dx-OX,y-icon/2,icon,icon);
      g.strokeStyle='#09090e';g.lineWidth=3;g.strokeText(text,x,y);
      g.fillStyle=combo&&fl.combo>=5?'#ffdb91':f.color;g.fillText(text,x,y);
      track(slot.x-3,slot.y-3,w+6,h+6);drawn++
     }
    }
   }finally{g.restore();pending399.length=0}
 }
`)
 put('masks.length=0;placed=null;', 'masks.length=0;placed=null;pending399.length=0;')
 before('   if(!placed?.length)return;', '   paint399();\n')
 put('return {mount20:()=>cv.after(plane)','return {labels399,mount20:()=>cv.after(plane)')
 span('    let drawn=0;\n    ctx.save();ctx.textAlign=\'center\';ctx.textBaseline=\'middle\';\n    for(const {f,px,py,n} of rows){','    ctx.restore();\n  }',`    nativeHud39.labels399(rows,boxes,side,T,maxRows);\n`)
 put('    nativeHud39.labels399(rows,boxes,side,T,maxRows);\n    ctx.restore();','    nativeHud39.labels399(rows,boxes,side,T,maxRows);')
 after("ctx.strokeStyle = '#1d1f24'; ctx.lineWidth = 4; line();",`
    const side399=SPLIT.gid?.get(alive().find(h=>h.crystal&&!h.gone)?.id);
    if(side399===0||side399===1){
      ctx.save();
      const push=side399?2.45:-2.45;
      ctx.translate(n[0]*push,n[1]*push);
      ctx.strokeStyle='#d54555';ctx.lineWidth=2;line();
      ctx.strokeStyle='#ffe0b9';ctx.lineWidth=1;ctx.setLineDash([3,24]);line();
      ctx.restore()
    }`)
})
