
'use strict'
module.exports=html=>require('./patch.cjs')(html,({put,before,after,span})=>{
 // Hold the original fractional deadline at high refresh, phase-lock schedules
 // within 2.5% of the requested rate. Real hitches still enter the controller.
 before(' const slot=Math.floor((now-s.epoch398+.45)/iv);',` if(s.hz398&&Math.abs(s.hz398-iv)<iv*.025&&Math.abs(d-iv)<iv*.10){
   s.epoch398=now;s.slot398=1;s.due=now+iv;return true
 }
`)
 put("['auto30',L('Jakość','Quality'),'30 FPS']","['auto30',L('Jakość','Quality'),L('Bez limitu FPS','Uncapped FPS')]")
 put("['auto60',L('Wydajny','Performance'),'60 FPS']","['auto60',L('Wydajność','Performance'),L('Cel 60 FPS','Target 60 FPS')]")
 put('if (!pace398(FP,now,iv))','if (GFX.auto!==30 && !pace398(FP,now,iv))')
 before('if (GFX.auto!==30 && !pace398(FP,now,iv))','if(GFX.auto===30){FP.due=0;FP.late398=0;FP.hz398=0}\n      ')
 put('const fast392=canvas.moving392?.()&&GFX.auto!==30;', 'const fast392=canvas.moving392?.()||GFX.auto===60;')
 put('}else if(now-prev>=(motion.matches?160:dt-.25)){',`}else if(motion.matches?now-prev>=160:GFX.auto===30||pace398(tick,now,dt)){`)
 put('prev=now-Math.max(0,now-prev-dt)%dt;', 'prev=now;')
 put('if(prev>=0&&ms-prev<(GFX.mode==="low"||GFX.auto===60?15.6:GFX.auto===30?32.4:39))return;',`if(document.hidden){prev=-1;frame.due=0;return}
      if(GFX.auto!==30&&!still&&!pace398(frame,ms,GFX.mode==="low"||GFX.auto===60?1000/60:40))return;`)
 before('    let pending=null,good=0,bad=0,rest=0,delay=3,trial=false,slow=false,settled=0;',`    const retry399=new Map();
    const retryKey399=(mode,level)=>mode+'@'+level;
`)
 span('       const fresh=mode!==m;', '       mode=m;level=l;slow=false;',`       const fresh=mode!==m;
       if(!fresh&&l>level&&trial){
         const key=retryKey399(m,l);
         retry399.set(key,Math.min(48,(retry399.get(key)||3)*2))
       }
       trial=!fresh&&l<level;
       delay=retry399.get(retryKey399(m,l))||3;
`)
 put('if(settled>=6&&trial){trial=false;delay=3}',`if(settled>=6&&trial){trial=false;retry399.delete(retryKey399(mode,level+1))}
                if(settled%8===0&&delay>3){delay=Math.max(3,delay>>1);retry399.set(retryKey399(mode,level),delay)}`)
 put('if(level<3&&(bad>=2||fps<mode*.70))pending=level+1','if(level<3&&(bad>=2||fps<mode*.70&&!single))pending=level+1')
 put("const active=runs&&document.visibilityState==='visible'&&!fl?.check&&!modalOpen&&!paused&&","const active=runs&&document.visibilityState==='visible'&&!fl?.check&&!modalOpen&&!paused&&!pointers.size&&now-FP.touch>250&&")
 // V3.1 draws the overlay above actors. Mark the outer edge only, on clear tiles.
 span('      const a = Math.min(0.22, d * 0.05), ink = DANGER_INK.get(a)', '\n    }\n  }',`      if(fl.items.has(key(x,y))||fl.objects?.has?.(key(x,y))||fl.heroes.some(h=>!h.dead&&!h.fled&&!h.gone&&Math.abs(h.tx-x)<=.7&&Math.abs(h.ty-y)<=.7))continue;
      const left=x*T,top=y*T,r=T*.12,line=Math.max(1,T*.033),len=T*.76;
      const quiet=(u,v)=>u<0||u>=WW||v<0||v>=WH||!(fl.danger[v*WW+u]>=.4);
      ctx.fillStyle=d>=2?'rgba(234,106,82,.61)':'rgba(226,144,90,.45)';
      if(quiet(x,y-1))ctx.fillRect(left+r,top+r,len,line);
      if(quiet(x,y+1))ctx.fillRect(left+r,top+T-r-line,len,line);
      if(quiet(x-1,y))ctx.fillRect(left+r,top+r,line,len);
      if(quiet(x+1,y))ctx.fillRect(left+T-r-line,top+r,line,len);`)
})

