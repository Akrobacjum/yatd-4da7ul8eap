'use strict'
// Keep the six native buttons interactive and keyboard focusable. The
// generic home hover filter would re-rasterize their layers over WebGL.
// Use the existing border/text highlight without a new filter surface.
const anchor=' source.desktop4=desktop399;'
const addition=`
 if(desktop399)for(const {control} of doors39){
    control.style.setProperty('filter','none','important')
    control.style.transition='none'
    control.style.willChange='transform'
 }`
module.exports=html=>require('./patch.cjs')(html,({after})=>after(anchor,addition))
module.exports.before=html=>require('./patch.cjs')(html,({put})=>put(anchor+addition,anchor))
