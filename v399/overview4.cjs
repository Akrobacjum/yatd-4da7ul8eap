'use strict'
module.exports=html=>require('./patch.cjs')(html,({put,after})=>{
 // The clock and pointer must present the same view. Manual presets used
 // to repaint on every drag, but advance the scene at just 30 Hz.
 after(" const desktop399=matchMedia('(pointer:fine)').matches&&innerWidth>=900;",`
 source.desktop4=desktop399;`)
 put('if(!GFX.auto||source.manual39||motion39.matches)requestAnimationFrame(',`if((!desktop399&&!GFX.auto)||source.manual39||motion39.matches)requestAnimationFrame(`)
 put('}else if(motion.matches?now-prev>=160:GFX.auto||pace398(tick,now,dt)){','}else if(motion.matches?now-prev>=160:canvas.desktop4||GFX.auto||pace398(tick,now,dt)){')
})
