'use strict'
// Cave supports are built after the walls are cut. Reserve the same jamb
// for both detail passes, including mirrored approaches and public visits.
module.exports=html=>require('./patch.cjs')(html,({put})=>{
 put('   for(let j=-3;j<=3;j++)crag(j*.563,-.296,-.516,',`   // Set the nest back from the threshold.
   for(let j=-3;j<=3;j++)if(j!==-3*stage?.from39)crag(j*.563,-.296,-.516,`)
 put('     const u=mx+1.431*d,y=geode?',`     // seam4: anchor the full basalt brace only to the intact wall.
     if(d===-stage?.from39)continue;
     const u=mx+1.431*d,y=geode?`)
 put('       crag(x,y-.286,-.688,.504,rise+.572,.295*d,slate);',`       // Terminate the return above the solid masonry before the arch.
       if(d===-stage?.from39){
          crag(x*.493,y-.478,-.535,.464,rise+.358,.113*d,ink);
          crag(x*.548,y-.329,-.42,.253,rise+.277,.097*d,slate);
          continue
       }
       crag(x,y-.286,-.688,.504,rise+.572,.295*d,slate);`)
})
