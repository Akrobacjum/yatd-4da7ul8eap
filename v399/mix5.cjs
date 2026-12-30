'use strict';
module.exports=html=>require('./patch.cjs')(html,({put,after,before})=>{
 // The documented multiplier applies once, to the same base as a normal hit.
 put("(lone?13:10) * k * pw * cpow, 'eyes'","(legacyRun399 && lone ? 13 : 10) * k * pw * cpow, 'eyes'");
 // Mark the physical item, not the hero, type, room or individual Imp.
 // dropAt and pickup copy item fields and the checkpoint graph preserves them.
 // Only the new pile from a repeat theft is affected, never a body or a swap.
 put("dropAt(t[0], t[1], x, 0, false, { from: h })",
     "dropAt(t[0], t[1], x, 0, false, { from: h, pilfer399: !legacyRun399 })");
 before("    fl.items.set(key(s[0], s[1]), pile);",[
   "    if (opt?.pilfer399 && pile.item) {",
   "      if (pile.item.pilferWave399 === run.wave) pile.recovered399 = run.wave;",
   "      pile.item.pilferWave399 = run.wave;",
   "    }",""
 ].join('\n'));
 // The dropped item can still tempt heroes on sight. Recovering it again
 // in the same wave cannot pay another loot bonus. Keep all contact effects.
 put("    if(kind!=='bait')(h.simLoot??=new Set()).add(it);\n    h.loot++;",[
   "    const repeat399 = it.recovered399 === run.wave;",
   "    if (!repeat399) {",
   "      if (kind !== 'bait') (h.simLoot ??= new Set()).add(it);",
   "      h.loot++;",
   "    }"
 ].join('\n'));
 put("    greedOrbs(it.x, it.y, addGreed(kg[1]","    if (!repeat399) greedOrbs(it.x, it.y, addGreed(kg[1]");
 put("    const pts = addPts(GZ.loot * r * depthMult(roomOf(it.x, it.y)), 'lootPts', h,0,it.type); fl.stats.loot++;if(!it.dropped)h.simStole=h.room;",[
   "    const pts = repeat399 ? 0 : addPts(GZ.loot * r * depthMult(roomOf(it.x, it.y)), 'lootPts', h,0,it.type);",
   "    if (!repeat399) fl.stats.loot++;",
   "    if (!it.dropped) h.simStole=h.room;"
 ].join('\n'));
 put("    floatTile(it.x, it.y, '+' + fmtE(pts) + L(' łup', ' loot')",
     "    if (!repeat399) floatTile(it.x, it.y, '+' + fmtE(pts) + L(' łup', ' loot')");
 put("Latający. Skill check: Zwędzenie, zabiera przedmiot i upuszcza go w innym pokoju jako łup (chciwość), +20 strachu. Trafiony czasem się teleportuje.",
     "Lata i czasem unika ciosu teleportacją. Zwędzenie dodaje 20 strachu i przenosi przedmiot do innej komnaty. Widok łupu zwiększa chciwość. Podniesienie tego samego przedmiotu daje premię raz na falę.");
 put("Flying. Skill check: Pilfer, takes an item and drops it in another room as loot (Greed), +20 fear. Sometimes teleports when hit.",
     "Flies and sometimes teleports to dodge a hit. Pilfer adds 20 fear and drops an item in another chamber. Seeing it raises Greed. Picking up the same item gives a bonus once per wave.");
});
