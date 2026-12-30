
'use strict';
module.exports=({before,fix})=>{
 // Resolve the live room, never the selected marker. Credit the existing
 // project exactly once, in the price. Removal has its own existing refund.
 before('  function heartCost81(t) {',`
  function swapCost399(t,cell){
    if(!cell)return null;
    const hall=KINDS[t],target=hall||ROOMTYPES[t],old=hall?cell.rk:cell.rt;
    if(!target||!old)return null;
    if(old===target)return 0;
    const previous=(hall?KIND_INFO:RT_INFO)[old]?.item;
    if(!ITEMS[previous])return null;
    return Math.max(0,ITEMS[t].cost-Math.floor(ITEMS[previous].cost/2))
  }
  function trayCost399(t){
    if(!run?.layout||(!KINDS[t]&&!ROOMTYPES[t]))return null;
    let low=null;
    for(const cell of run.layout.cells.values()){
      const price=swapCost399(t,cell);
      if(price!=null&&(low==null||price<low))low=price;
      if(low===0)break;
    }
    return low
  }
  `);
 fix('if(KINDS[t] && m && m.room===run?.layout?.heartKey)return heartCost81(t)??ITEMS[t].cost;',
     'if((KINDS[t]||ROOMTYPES[t])&&m?.room!=null)return swapCost399(t,run.layout.cells.get(m.room))??ITEMS[t].cost;');
 for(const a of ['function trayPrice81(t,full=costOf(t),net=heartCost81(t))','full=price??costOf(t),net=heartCost81(t);','buyingPower392() < (heartCost81(t)??costOf(t))','power<(heartCost81(selected)??costOf(selected))'])fix(a,a.replace('heartCost81','trayCost399'));
 fix("L(', w Sali Serca ', ', in the Heart room ')","L(', na planszy od ', ', on the map from ')");
 fix("const swap81 = rk && m.other && m.room===run.layout.heartKey;","const swap81 = (rt||rk) && m.other;");
 fix("const text = swap81 ? L('Serce · ','Heart · ')+cost : other", "const text = swap81 ? ((m.room===run.layout.heartKey?L('Serce · ','Heart · '):L('Zamiana · ','Swap · '))+cost) : other");
 fix("costOf(t) + L(' Esencji', ' Essence') + (heartCost81(t)===null?'':L(' · Serce ', ' · Heart ')+heartCost81(t))","trayPrice81(t) + L(' Esencji', ' Essence')");
 fix(`const special=heartCost81(t);
      return p+(special!=null&&price!==special?L('Serce ','Heart ')+special+' E':L('Bez zajmowania pola','Uses no tile'))`, `const special=trayCost399(t);
      return p+(special!=null?L('Przy zamianie zwrot połowy ceny','Swap refunds half the old price'):L('Bez zajmowania pola','Uses no tile'))`);
};
