'use strict'
// A stolen item is still attractive each time it returns. Its first sighting
// counts for the next party. Real pickups and loot carried out are unchanged.
module.exports=html=>require('./patch.cjs')(html,({put,before})=>{
 put("fl.stats.lootSeen++; tl('ls',",`fl.stats.lootSeen++;
    if(!legacyRun399&&run.wave>=6&&it.recovered399===run.wave&&it.item?.pilferWave399===run.wave){
      fl.stats.seenAgain399=(fl.stats.seenAgain399||0)+1;
    }
    tl('ls',`)
 before("  function noticeLoot(it, by) {",`  function taleSightings399(){
    const repeats=!legacyRun399&&run.wave>=6?(fl.stats.seenAgain399||0):0;
    return Math.max(0,fl.stats.lootSeen-repeats);
  }
`)
 put('if (fl.stats.lootSeen > 0) {','const sightings399=taleSightings399();\n      if (sightings399 > 0) {')
 put('Math.min(TALE_LOOT, fl.stats.lootSeen)','Math.min(TALE_LOOT, sightings399)')
 put("Podniesienie tego samego przedmiotu daje premię raz na falę.","Podniesienie tego samego przedmiotu daje premię raz na falę. Od 6. fali kolejna drużyna słyszy o danym skarbie tylko raz, nawet jeśli Chochlik ukradł go wielokrotnie.")
 put("Picking up the same item gives a bonus once per wave.","Picking up the same item gives a bonus once per wave. From wave 6, stealing that same item again adds no new treasure tale for the next party.")
 put('until:fl.time+15,best:0','until:fl.time+(run.wave>=7?30:15),best:0')
 put('Przez 15 s od pierwszego trafienia Grozę za strach danego bohatera wyznacza rodzina, która wywołała go najwięcej.', 'Groza za strach bohatera zależy od rodziny, która wywołała go najwięcej w ciągu 15 s od pierwszego trafienia. Od 7. fali ten czas wynosi 30 s.')
 put('For 15 s after the first scare, the family that scares a hero the most sets the Dread earned from that hero’s fear.', 'The family that scares each hero the most within 15 s of the first scare sets the Dread earned from that hero’s fear. From wave 7 this window lasts 30 s.')
})
