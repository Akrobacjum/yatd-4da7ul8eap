'use strict'
// A short scare can drive a hero to flee only once. Score the strongest
// contribution in the window, without discarding any actual fear. The
// window is measured in simulation time and never extended by more hits.
module.exports=html=>require('./patch.cjs')(html,({before,after,put})=>{
 before('fl.famN = fams.size; fl.elemN = n;', "if(!legacyRun399&&run.wave>=6)fl.frightSources399=frightSources399(); ")
 before('  function markFamily399(h,id){',`  // A burning hero may report 'fire' without a Fire trap ever being
  // built. Only deployed units can contribute a competing family.
  function frightSources399(){
    const ids=new Set();
    for(const it of fl.items.values()){
      if(!it.temp&&!it.dropped&&(TRAPS[it.type]||MONSTERS[it.type]))ids.add(it.sim399||it.type);
    }
    return ids;
  }
  function dreadShare399(h,id,amount){
    if(legacyRun399||run.wave<6||!(amount>0)||!id||!otherMechanism399(id))return amount;
    const f=FAMILY_OF[id];
    if(!f||!(fl.frightSources399??=frightSources399()).has(id))return amount;
    let a=h.fright399;
    if(!a||a.wave!==run.wave||fl.time>=a.until){
      a=h.fright399={wave:run.wave,until:fl.time+15,best:0,sums:{}};
    }
    const prior=a.sums[f]||0;
    a.sums[f]=prior+amount;
    const paid=prior===a.best?amount:Math.max(0,a.sums[f]-a.best);
    a.best=Math.max(a.best,a.sums[f]);
    return paid;
  }
  // The nth bonus from another family tops up slot n, independently
  // of trigger order. The shared starting mechanisms stay independent.
  function reactionShare399(op,slot){
    if(legacyRun399||run.wave<6||op.basic399)return op.yield;
    const tab=fl.stats.reactionPay399??=[];
    const prior=tab[slot]||0;
    tab[slot]=Math.max(prior,op.yield);
    return tab[slot]-prior;
  }
`)
 before('    if(power.repeat){q.next=',"    power.basic399=family==='mech'&&q.seen.every(t=>!otherMechanism399(t));\n")
 put("          line.awards++;line.total+=op.yield;\n          addPts(op.yield,'feastPts',h,0,id);",`          const grant399=reactionShare399(op,line.awards);
          line.awards++;line.total+=grant399;
          if(grant399>0)addPts(grant399,'feastPts',h,0,id);`)
 put("const pts = addTormentPts(h, ydDnDread(h,ydDhDread(h,ydDfDread(h,amt / h.courage * GZ.fear",`const dread399=dreadShare399(h,src?.type||attr,amt);
    const pts = addTormentPts(h, ydDnDread(h,ydDhDread(h,ydDfDread(h,dread399 / h.courage * GZ.fear`)
 after("    card.appendChild(gt);",`
    if(!legacyRun399){
      card.appendChild(el('p','note',L(
        'Od 6. fali strach ze wszystkich źródeł nadal się sumuje. Przez 15 s od pierwszego trafienia Grozę za strach danego bohatera wyznacza rodzina, która wywołała go najwięcej. Inna rodzina może przebić ten wynik. Rozstawiaj je w odstępach lub kieruj na różnych bohaterów.',
        'From wave 6, all fear still stacks. For 15 s after the first scare, the family that scares a hero the most sets the Dread earned from that hero’s fear. Another family can beat that total. Space out your scares or target different heroes.')));
      card.appendChild(el('p','note',L(
        'Pierwsze reakcje rodzin w fali dzielą jedną premię. Liczy się najwyższa stawka, a mocniejsza reakcja dopłaca różnicę. Kolejne premie rozliczamy tak samo. Kolce i Strzały zachowują własną premię, gdy zadziałają w parze.',
        'The first family reactions in a wave share a bonus. The highest value counts, with stronger reactions paying the difference. Each later bonus works the same way. Spikes paired with Arrows keep their own bonus.')));
    }`)
})
