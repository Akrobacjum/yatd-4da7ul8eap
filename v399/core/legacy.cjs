
'use strict';
module.exports=({put,before,after})=>{
 before(`  FAMILIES.cells={name:'Kaźnie'`,`
  const ORIGINAL_FAMILIES398=Object.fromEntries(Object.entries(FAMILIES).map(([id,f])=>[id,f.items.slice()]));
 `);
 after('Object.keys(FAMILIES).forEach(f => FAMILIES[f].items.forEach(t => { FAMILY_OF[t] = f; }));',`
  const FAMILY_ITEMS399=Object.fromEntries(Object.entries(FAMILIES).map(([id,f])=>[id,f.items.slice()]));
  let legacyRun399=false;
  // Old saves lack the explicit familyRules399 marker. Keep it absent even
  // if the raid is checkpointed by this build and resumed again.
  function useLegacyFamilies399(old){
    if(old===legacyRun399)return;
    const items=old?ORIGINAL_FAMILIES398:FAMILY_ITEMS399;
    for(const id of Object.keys(FAMILY_OF))delete FAMILY_OF[id];
    for(const [id,f] of Object.entries(FAMILIES)){
      f.items=items[id]||[];
      for(const t of f.items)FAMILY_OF[t]=id;
    }
    legacyRun399=old;
  }
 `);
 after('    run = sv.run;','\n    useLegacyFamilies399(!run.familyRules399);');
 after('  function newRun(tutorial, stage, daily) {','\n    useLegacyFamilies399(false);');
 put('run = { wave: 1, total: 0, waves: [], oneHeart:true,','run = { familyRules399:true, wave: 1, total: 0, waves: [], oneHeart:true,');
 before("    if(!id||fl.processing399||fl.phase!=='raid'",'    if(legacyRun399)return;\n');
 before("    if(!h||!live397(h)||h.hp<=0||dmg<=0||m.temp||fl.processing399||fl.phase!=='raid'",'    if(legacyRun399)return;\n');
 put('ydRoomWing(theme)===wing?level:0',`(legacyRun399&&rooms===run?.benefits?.rooms?({iron:'gallery',armory:'vault',watch:'den',relics:'gallery'}[theme]||ydRoomWing(theme)):ydRoomWing(theme))===wing?level:0`);
};

