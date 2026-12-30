'use strict'
// Use the same opening data for the party forecast and the actual spawn.
// Party data rolled before the upgrade keeps its own rules for the entire run.
module.exports=src=>require('./patch.cjs')(src,({put,before})=>{
 put('run = { familyRules399:true, heartXp12:true, wave: 1,', 'run = { familyRules399:true, heartXp12:true, guild12:true, wave: 1,')
 put('  const openingStats = n => (!run?.tutorial && OPENING_STATS[n]) || BASE_STATS;',`  const guildOpening12 = [null,
    {hp:.70,courage:1,resolve:76},
    {hp:.90,courage:1,resolve:82},
    {hp:.98,courage:1,resolve:86}
  ];
  const openingStats = n => (!run?.tutorial && (run?.guild12 && campaignPressure(n) ? guildOpening12 : OPENING_STATS)[n]) || BASE_STATS;`)
 // Apply the minimum trained resolve before traits, class, gear and omens.
 // A prepared scare, phobia or pre-existing fear can still break resolve.
 put("courage: Math.round(R.courage * opening.courage * (boss", "courage: Math.round(Math.max(R.courage * opening.courage,opening.resolve||0) * (boss")
})
