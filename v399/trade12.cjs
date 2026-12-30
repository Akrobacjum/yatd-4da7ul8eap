'use strict'
// A merchant cannot apply its own multiplier to its liquidation. A copier
// keeps the other cards' bonuses. All ordinary stock keeps the full bonus.
module.exports=src=>require('./patch.cjs')(src,({put})=>{
 put('const sellOf = u => Math.round(RAR_SELL[u.rar] * (mods.sellK || 1));',`const sellOf = u => {
    let k=mods.sellK||1;
    if(run?.guild12 && k!==1){
      if(u.id==='pawnshop') k=1;
      else if((u.id==='copyist'||u.id==='soulmirror') && run.deck.includes(u.id) && copyTarget(u.id)==='pawnshop') k/=2;
    }
    return Math.round(RAR_SELL[u.rar]*k);
  };`)
 put('Sprzedaż kart daje dwa razy więcej Esencji. Do następnej fali', 'Sprzedaż innych kart daje dwa razy więcej Esencji. Lombard i jego kopie nie podnoszą własnej ceny. Do następnej fali')
 put('Cards sell for twice the Essence. Until the next wave', 'Other cards sell for twice the Essence. The Pawnshop and its copies do not boost their own price. Until the next wave')
})

