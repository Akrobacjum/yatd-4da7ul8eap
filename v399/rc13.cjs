'use strict'
// A local change to the value of wounds and fear. No inspection of the
// wallet, the chosen family, the value of the build, or the map seed.
module.exports=src=>require('./patch.cjs')(src,({put,before,after})=>{
 put('heartXp12:true, guild12:true, wave: 1','heartXp12:true, guild12:true, ledger13:true, wave: 1')
 before('  function addTormentPts(h, g, stat, source39) {',`  const sourceValue13=Object.freeze({
    mech:1.04,cells:1.15,alch:1.02,haunt:1.29,beast:.83,
    undead:.84,fire:1,green:1.14,demons:.78
  });
  const early13=Object.freeze({undead:.73,mech:.92,haunt:1.55,green:1.36,beast:.78,cells:1.25});
  function valueAt13(f){
    return (run.wave>=2&&run.wave<=4?early13[f]:undefined)??sourceValue13[f]??1;
  }
  function lateWound13(h,id){
    if(!h||run.wave<7||!patientGuild12()||!otherMechanism399(id)||!fl.frightSources399?.has(id))return true;
    const family=FAMILY_OF[id];
    if(!family)return true;
    if(h.wound13?.wave!==run.wave||fl.time>=h.wound13.until)h.wound13={wave:run.wave,until:fl.time+15,family};
    return h.wound13.family===family;
  }
  function woundValue13(id){
    if(!run?.ledger13||!patientGuild12()||!otherMechanism399(id)||!fl.frightSources399?.has(id))return 1;
    return valueAt13(FAMILY_OF[id]);
  }
`)
 after('    if(g>0&&!focusDread9(h,source39))return 0;',`
    if(g>0&&run?.ledger13&&stat===null&&!lateWound13(h,source39))return 0;
    if(g>0&&run?.ledger13)g*=woundValue13(source39);`)
 // A first evasive movement, not immunity or a second attack. Reset each wave.
 put("if (it.type === 'imp') it.blinkCd = 0;", "if (it.type === 'imp') {it.blinkCd = 0;it.played13=false;it.tried13=false;}")
 before('          const repeat11=run.heartXp12','          it.played13=true;\n')
 put("if (m.type === 'imp' && fl.time > (m.blinkCd || 0) && Math.random() < 0.5) {",`if (m.type === 'imp' && fl.time > (m.blinkCd || 0) && blink13(m)) {`)
 before('  function hurtMonster(m, dmg, by, powerApplied=false, redirected399=false) {',`  function blink13(m){
    const first=run.ledger13&&patientGuild12()&&!m.played13&&!m.tried13;
    m.tried13=true;
    return Math.random()<(first ? 1 : .50);
  }
`)
 after('  function itemDetails11(type,base,it){',`
    if(type==='imp'&&run?.ledger13&&patientGuild12())base+=L(' Jeśli nie zdążył jeszcze użyć Zwędzenia, pierwszy atak w fali omija teleportacją. Potem ma 50% szans na unik co 2 s. Ten sam przedmiot zwiększa chciwość za dostrzeżenie raz na falę.',' If hit before using Pilfer, dodges the first strike of the wave by teleporting. Further dodges have a 50% chance and a 2 s cooldown. Seeing the same item adds Greed once per wave.');`)
 // The same pilfered object must not pay the sight reward on every drop.
 before('    const dg = addGreed(g * ydDcSight(it,by,kind)',`    if(run.ledger13&&patientGuild12()&&it.recovered399===run.wave&&it.item?.pilferWave399===run.wave){
      fl.stats.pilferRepeat13=(fl.stats.pilferRepeat13||0)+1;
      tl('ls',it.x,it.y,r);
      return;
    }
`)
 // From wave five, repeated fear on one captive is valuable for control
 // but yields less Dread. Track actual paid fear, not discarded contacts.
 put('const dread399=dreadShare399(h,src?.type||attr,earnedFear12);',`let dread399=dreadShare399(h,src?.type||attr,earnedFear12);
    let paidTerror13=null,usedTerror13=0;
    if(run.ledger13&&patientGuild12()&&run.wave>=5&&dread399>0){
      const book=h.terror13?.wave===run.wave?h.terror13:(h.terror13={wave:run.wave,credited:0});
      const counted=Math.min(dread399,Math.max(0,fearCap399(h)-book.credited));
      paidTerror13=book;usedTerror13=counted;
      dread399=counted+.2*(dread399-counted);
    }`)
 before('fl.stats.fearDealt += amt; h.acc += pts;', 'if(paidTerror13&&pts>0)paidTerror13.credited+=usedTerror13; ')
 // All normal campaign waves use a resolved fear event. Fear beyond a
 // decision to leave is never sold again. Restrained heroes still count.
 put('const earnedFear12=run.guild12&&campaignPressure()&&run.wave<=4', 'const earnedFear12=run.guild12&&campaignPressure()&&(run.wave<=4||patientGuild12()&&run.ledger13)')
 put('Na falach 1–4 strach daje Grozę do progu ucieczki.',"'+(run.ledger13?'Strach daje Grozę do progu ucieczki.':'Na falach 1–4 strach daje Grozę do progu ucieczki.')+'")
 put('On waves 1–4, fear earns Dread up to the flight threshold.',"'+(run.ledger13?'Fear earns Dread up to the flight threshold.':'On waves 1–4, fear earns Dread up to the flight threshold.')+'")
 after("      const family=FAMILY_OF[t],level=famLv(t);",`
      if(run?.ledger13&&patientGuild12()&&otherMechanism399(t)&&sourceValue13[family]&&valueAt13(family)!==1){
        fine.push(L('Groza z ran i strachu · ','Dread from wounds and fear · ')+Math.round(100*valueAt13(family))+'%.');
      }`)
 before("      if(run.guild12&&!run.tutorial&&singleCampaign())card.appendChild(el('p','note',L(",`      if(run.ledger13&&patientGuild12()){
        card.appendChild(el('p','note',L(
          'Groza z ran i strachu zależy od źródła. Wyjątki to Kolce, Strzały i nagrody za śmierć lub ucieczkę. Na falach 7–10 również obowiązuje okno 15 s dla Grozy z ran jednej rodziny na tym samym bohaterze. Od fali 5 po naliczeniu pełnego paska strachu tej samej osobie dalszy strach daje 20% Grozy do końca fali.',
          'Dread from wounds and fear depends on the source. Spikes, Arrows and rewards for death or flight are unchanged. On waves 7–10, only one family earns Dread from wounds to a given hero per 15 s window, as in earlier waves. From wave 5, after one full fear bar is scored on a hero, further fear on that hero earns 20% Dread for the rest of the wave.')));
        card.appendChild(el('p','note',Object.entries(sourceValue13).map(([k,v])=>FAMILIES[k].name+' '+Math.round(v*100)+'%'+(early13[k]?L(' (fale 2–4: ',' (waves 2–4: ')+Math.round(early13[k]*100)+'%)':'')).join(' · ')));
      }
`)
})

