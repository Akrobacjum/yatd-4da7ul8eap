'use strict'
// The optional preview is the first grid item. Without one, the copy would
// otherwise be auto-placed in the 64/74 px illustration column.
module.exports=html=>require('./patch.cjs')(html,({after})=>{
 after('#card[data-page=book] .codex89 .leaf89.plate89{display:flow-root}',`
#card[data-page=book] .codex89 .leaf89>.copy89{min-width:0}
#card[data-page=book] .codex89 .leaf89>.copy89:only-child{grid-column:1/-1}`)
})
