'use strict'
// A short focus window for Dread from pain or fear, keyed to one hero.
// Raw wounds, fear, statuses, combo, loot and the later waves stay unchanged.
module.exports=html=>require('./patch.cjs')(html,({put,before})=>{
 put('!legacyRun399&&run.wave>=6)fl.frightSources399','!legacyRun399)fl.frightSources399')
 put('legacyRun399||run.wave<6||!(amount>0)','legacyRun399||run.wave<7||!(amount>0)')
 put('legacyRun399||run.wave<6||op.basic399','legacyRun399||op.basic399')
 before('  function addTormentPts(h, g, stat, source39) {',`  function focusDread9(h,id){
    if(legacyRun399||run.wave>6||!h||!otherMechanism399(id)||!fl.frightSources399?.has(id))return true;
    const family=FAMILY_OF[id];
    if(!family)return true;
    let a=h.opening9;
    if(!a||a.wave!==run.wave||fl.time>=a.until){
      a=h.opening9={wave:run.wave,until:fl.time+15,family};
    }
    return a.family===family;
  }
`)
 before('    const extra = g * tormentBonus(h);','    if(g>0&&!focusDread9(h,source39))return 0;\n')
 put('Od 6. fali strach ze wszystkich źródeł nadal się sumuje. Groza za strach bohatera zależy od rodziny, która wywołała go najwięcej w ciągu 15 s od pierwszego trafienia. Od 7. fali ten czas wynosi 30 s. Inna rodzina może przebić ten wynik. Rozstawiaj je w odstępach lub kieruj na różnych bohaterów.',
     'Na falach 1–6 pierwsza rodzina, która zrani lub przestraszy bohatera, przez 15 s jako jedyna zdobywa za to Grozę z tego celu. Inne rodziny nadal ranią i straszą. Kolce i Strzały liczą się osobno. Rozstawiaj obrońców w odstępach lub kieruj ich na różne cele. Od 7. fali ten czas wynosi 30 s. Wtedy ograniczenie dotyczy tylko Grozy za strach i liczy się najwyższa suma jednej rodziny.')
 put('From wave 6, all fear still stacks. The family that scares each hero the most within 15 s of the first scare sets the Dread earned from that hero’s fear. From wave 7 this window lasts 30 s. Another family can beat that total. Space out your scares or target different heroes.',
     'On waves 1–6, the first family to wound or scare a hero is the only one to earn Dread from that hero’s pain and fear for 15 s. Other families still deal damage and fear. Spikes and Arrows count separately. Space out defenders or target different heroes. From wave 7 this window lasts 30 s. Only Dread from fear is limited then, using the highest family total.')
})
