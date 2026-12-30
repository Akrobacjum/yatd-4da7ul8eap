'use strict'
const {schedule}=require('./rates10.cjs')
const variant='split'
module.exports=function prices(html){
 return require('./patch.cjs')(html,({put})=>{
  const [whole,body]=html.match(/const V8_PRICES=(\{[^\n]+?\});/)
  const table=schedule(JSON.parse(body),variant)
  put(whole,'const V8_PRICES='+JSON.stringify(table)+';')
 })
}
module.exports.variant=variant
