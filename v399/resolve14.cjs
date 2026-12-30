'use strict'
// Use the actual post-modifier scare. Never award Dread or an achievement
// for the part resisted. Related effects (e.g. Shriek and the wound) use
// the same record. A different project can still finish a prepared combo.
module.exports=src=>require('./patch.cjs')(src,({put,before,after})=>{
 before('  function addFear(h, amt, attr, src, dtp) {',`  function openingShock14(h,amount,attr){
    if(!run?.ledger13||run.wave>3||!attr||!(MONSTERS[attr]||TRAPS[attr])||!patientGuild12()||!(amount>0))return amount;
    const cap=fearCap399(h), max=.50*cap;
    let book=h.shock14;
    if(!book||book.wave!==run.wave)book=h.shock14={wave:run.wave,hits:{}};
    const last=book.hits[attr];
    const left=last&&fl.time>=last.at?Math.min(max,last.left+(fl.time-last.at)*max):max;
    // Keep upgrades, critical timing and phobias useful even on a fresh hero.
    // Normal hits keep their original value through 35% of full courage.
    const soft=.35*cap;
    if(amount>soft)amount=soft+(max-soft)*(1-Math.exp(-(amount-soft)/(max-soft)));
    const applied=Math.min(left,amount);
    if(last){last.at=fl.time;last.left=left-applied}
    else book.hits[attr]={at:fl.time,left:left-applied};
    return applied;
  }
`)
 before('    if (attr) h.fearBy[attr] = (h.fearBy[attr] || 0) + amt;',`    if(amt>0){
      amt=openingShock14(h,amt,attr==='rattle'?'bones':attr);
      if(amt<=0)return;
    }
`)
 // Rattle is a phobia tag of Bones III B. Keep that tag for phobias,
 // mission counters and echoes, but credit the actual project for Dread.
 put('let dread399=dreadShare399(h,src?.type||attr,earnedFear12);',`const fearProject14=attr==='rattle'&&run.ledger13&&patientGuild12()?'bones':attr;
    let dread399=dreadShare399(h,src?.type||fearProject14,earnedFear12);`)
 put("'fearPts',attr&&ITEMS[attr]?attr:","'fearPts',fearProject14&&ITEMS[fearProject14]?fearProject14:")
 // Reduce extreme direct hits only, after resistances. Use maximum HP,
 // so already wounded heroes can die, including to a second explosion.
 before('    // Apply the duel floor after every modifier, including vulnerability.',`    if(run.ledger13&&run.wave<=3&&(kind==='trap'||kind==='monster')&&amt>.65*h.max&&patientGuild12()){
      const span=.20*h.max;
      amt=.65*h.max+span*(1-Math.exp(-((amt-.65*h.max)/span)));
    }
`)
 before("        card.appendChild(el('p','note',Object.entries(sourceValue13)",`        card.appendChild(el('p','note',L(
          'Fale 1–3. Jeden rodzaj pułapki lub potwora może od razu zapełnić do połowy paska strachu. Po sekundzie znów straszy z pełną siłą. Różne źródła działają niezależnie. Pojedynczy cios pułapki lub potwora odbiera najwyżej 85% maksymalnych PŻ.',
          'Waves 1–3. One type of trap or monster can instantly fill up to half the fear bar. Its full effect returns within a second. Different sources work independently. One direct hit from a trap or monster takes at most 85% of maximum HP.')));
`)
 after('  function itemDetails11(type,base,it){',`
    if(type==='ghost'&&run?.ledger13&&run.wave<=3&&patientGuild12())base+=L(' Na falach 1–3 Wrzask zapełnia najwyżej połowę paska strachu. Przytrzymaj bohatera w zasięgu aury.',' On waves 1–3 Shriek fills at most half the fear bar. Keep the hero in range of the aura.');`)
 // Retune relay and control, while keeping reaction triggers and prices.
 put('const k=(opening12||',`const response14=run.ledger13&&campaign12&&run.wave>=2&&run.wave<=4&&{
        cells:[0,0,.60,.65,.59],mech:[0,0,.72,.63,.54]
      }[f];
      const k=response14?response14[run.wave]:(opening12||`)
 before("      if(campaign12&&run.wave>=2&&f==='alch')c.carrier=2.3;",`      if(run.ledger13&&campaign12&&run.wave>=2&&f==='haunt')c.yield=4;
`)
})
