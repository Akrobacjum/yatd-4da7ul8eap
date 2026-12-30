'use strict'
// Match scan392. The office camera is orthographic and always looks down
// at the same angle, so world.z orders every fragment along a viewing ray.
// Unlike a dot product involving world.xy, this produces bit-identical depth
// for all vertices of a horizontal slab. LEQUAL then places authored inlays
// on top of the backing slab, independent of triangulation or camera offset.
// +/-32 covers the entire signed Int16 / 2048 range at study scale (1.21).
module.exports=html=>require('./patch.cjs')(html,({after})=>{
 after('vec3 world=vec3(origin.xy,0.)+position*vec3(1.,-1.,1.)*origin.z;\n      gl_Position=vec4(project(world),1.);',
   '\n      gl_Position.z=-world.z*(1./32.);')
})
