'use strict'
// A hero remembers the current family sequence separately from the other
// heroes. An interruption can only discard an unfinished setup. Never reset
// earned hits, cooldowns, pre-theft contacts, or a queued chase.
module.exports=html=>require('./patch.cjs')(html,({put,before,after})=>{
 before("    if(family==='undead'||q.next>fl.time||q.seen.includes(id))return;",`    if(run.wave>=7&&otherMechanism399(id)&&fl.frightSources399?.has(id)){
      const a=h.lastContact8;
      if(a?.wave===run.wave&&a.family!==family){
        const old=h.families399[a.family];
        if(old?.last!=null){
          old.seen.length=0;
          old.last=null;
        }
      }
      if(!a||a.wave!==run.wave||a.family!==family)h.lastContact8={wave:run.wave,family};
    }
`)
 before('  function applyFamily399(){',`  function reactionContested8(h,id,f,op){
    if(legacyRun399||run.wave<7||op.basic399||!fl.frightSources399?.has(id))return false;
    const a=h.fright399;
    return a?.wave===run.wave&&fl.time<a.until&&a.best>(a.sums[f]||0);
  }
`)
 put('        if(op.yield&&run.wave>=2&&line.awards<(op.maxY||3)){',
     '        if(op.yield&&run.wave>=2&&line.awards<(op.maxY||3)&&!reactionContested8(h,id,f,op)){')
 after('    card.appendChild(gt);',`
    if(!legacyRun399)card.appendChild(el('p','note',L(
      'Od 7. fali kolejność trafień ma znaczenie. Gdy przygotowujesz reakcję dwóch różnych typów obrońców, trafienie tego bohatera przez inną rodzinę może przerwać serię. Kolce i Strzały jej nie przerywają. Jeśli w bieżącym oknie 30 s inna rodzina wywołała u celu więcej strachu, reakcja działa bez premii do Grozy. Niewykorzystana premia zostaje na później.',
      'From wave 7, another family hitting the same hero can interrupt a reaction that needs two different defender types. Spikes and Arrows do not break a sequence. If another family leads in fear on that hero in the 30 s window, the reaction still works but earns no bonus Dread. The unused bonus stays available.')));`)
})
