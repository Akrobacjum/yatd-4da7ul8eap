'use strict'
// Increase only the party's exploration window. Its separate patience clock,
// loot bonuses, hunger, forced retreat and the exit deadline are unchanged.
const before='const tLimit = ydLootTime38() + S.waveTime * Math.min(0.6, 0.45 + 0.01 * Math.max(0, roomsAll.length - 6));'
const after='const tLimit = ydLootTime38() + S.waveTime * Math.min(0.6375, 0.45 + 0.0125 * Math.max(0, roomsAll.length - 6));'
const change=(src,a,b)=>require('./patch.cjs')(src,({put})=>put(a,b))
module.exports=src=>change(src,before,after)
module.exports.undo=src=>change(src,after,before)
