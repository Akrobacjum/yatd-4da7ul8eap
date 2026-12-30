'use strict'
// A wall is not a floor lot. Keep the neutral build grid on the plinth
// under the projected wall sockets, including while moving a mechanism.
// In the existing lot texture, RGBA(255,0,0,0) identifies wall cells.
// Floor and door marks always have alpha; empty cells are all zero.
module.exports=html=>require('./patch.cjs')(html,({put,before})=>{
 before('          if(t!==FLOOR&&t!==DOOR)continue;\n          const held=hand&&x===hand.x&&y===hand.y;',`          if(t===WALL){pixels[at]=255;continue}
`)
 put('      if(editGrid==3){\n        vec2 side=abs(fract(world.xy)-.5);',`      vec4 mark=editGrid==1||editGrid==2?texelFetch(lot31,tile,0):vec4(0.);
      if(editGrid==3||(mark.r==1.&&mark.a==0.)){
        vec2 side=abs(fract(world.xy)-.5);`)
 put('        vec4 mark=texelFetch(lot31,tile,0);\n        if(mark.a>.0){','        if(mark.a>.0){')
})
