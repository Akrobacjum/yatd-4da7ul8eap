'use strict'
// Build-time schedules only. The game receives one table, fixed for every family and run.
// RC9's bespoke coffin III price is already equal to its 0.39.8 price.
const bands={mild:[1.75,3.5],classic:[2,4],early:[2,3],late:[1.5,4],split:[2,3.5],premium:[2,4,1],flat:[1.5,3,2,3]}
function schedule(table,tag){
 const [second,third,add2=0,add3=0]=bands[tag]
 return Object.fromEntries(Object.entries(table).map(([k,[base,a,b]])=>[k,[
   base,Math.max(a,Math.ceil(base*second)+add2),k==='coffin'?b:Math.max(b,Math.ceil(base*third)+add3)
 ]]))
}
module.exports={schedule,bands}
