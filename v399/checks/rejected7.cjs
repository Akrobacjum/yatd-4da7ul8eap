'use strict'
// A recovered item can still tempt the current party. The limits here
// concern stories carried out of the dungeon to subsequent raids only.
module.exports=html=>require('../patch.cjs')(html,({put,before,after})=>{
 put('undead:{relay:{start:8,ranks:3,hit:120,slow:3,fear:25}}','undead:{relay:{start:7,ranks:3,hit:120,slow:3,fear:25}}')
 put("fl.stats.lootSeen++; tl('ls',",`fl.stats.lootSeen++;
    if(!legacyRun399&&run.wave>=6&&it.recovered399===run.wave&&it.item?.pilferWave399===run.wave){
      fl.stats.seenAgain399=(fl.stats.seenAgain399||0)+1;
    }
    tl('ls',`)
 put('      h.loot++;\n    }',`      h.loot++;
      if(!legacyRun399&&run.wave>=6&&it.item?.pilferWave399===run.wave){
        if(h.pilferRaid399!==run.wave){h.pilferRaid399=run.wave;h.pilferLoot399=0}
        h.pilferLoot399++;
      }
    }`)
 before("  function noticeLoot(it, by) {",`  function taleSightings399(){
    const repeats=!legacyRun399&&run.wave>=6?(fl.stats.seenAgain399||0):0;
    return Math.max(0,fl.stats.lootSeen-repeats);
  }
  function carriedLoot399(h){
    const fromImp=!legacyRun399&&run.wave>=6&&h.pilferRaid399===run.wave?(h.pilferLoot399||0):0;
    return Math.max(0,h.loot-Math.max(0,fromImp-2));
  }
`)
 put('if (fl.stats.lootSeen > 0) {','const sightings399=taleSightings399();\n      if (sightings399 > 0) {')
 put('Math.min(TALE_LOOT, fl.stats.lootSeen)','Math.min(TALE_LOOT, sightings399)')
 put('0.05 * h.loot + 0.02','0.05 * carriedLoot399(h) + 0.02')
 put("Podniesienie tego samego przedmiotu daje premi� raz na fal�.","Podniesienie tego samego przedmiotu daje premi� raz na fal�. Od fali 6 ten sam �up nie powiela opowie�ci, a ka�dy bohater mo�e rozs�awi� loch najwy�ej dwoma odzyskanymi przedmiotami na fal�.")
 put("Picking up the same item gives a bonus once per wave.","Picking up the same item gives a bonus once per wave. From wave 6, repeat thefts add no new treasure tales. Each hero can spread lasting rumors about up to two recovered items per wave.")
 after("    card.appendChild(gt);",`
    if(!legacyRun399)card.appendChild(el('p','note',L(
      'Od fali 7 Nieumarli mog� zatrzyma� nosiciela Serca. Rozwi� trzy r��ne rodzaje Nieumar�ych do poziomu II lub wy�ej. Traf tego samego bohatera przed kradzie�� i po niej dwoma r��nymi rodzajami Nieumar�ych, aby raz zada� dodatkowe obra�enia, spowolni� go i przestraszy�.',
      'From wave 7, Undead can intercept the Heart carrier. Upgrade three different Undead types to level II or higher. Hit the same hero before and after the theft with two different Undead types to deal extra damage, slow and scare that hero once.')));`)
})
if(require.main===module){
 const fs=require('node:fs')
 fs.writeFileSync(process.argv[3],module.exports(fs.readFileSync(process.argv[2],'utf8').replaceAll('\r\n','\n')))
}
