'use strict'
// A fixed guild curve, never a lookup of a player's inventory or earnings.
// The second wave faces the largest relative jump in purchasing power.
// Keep boss health, hunger, the exploration timer and upgrades unchanged.
module.exports=src=>require('./patch.cjs')(src,({put,before})=>{
 put('{hp:.90,courage:1,resolve:82}', '{hp:.96,courage:1,resolve:82}')
 put('{hp:.98,courage:1,resolve:86}', '{hp:1,courage:1,resolve:86}')
 put('const raidEndurance = n => campaignPressure(n) ? ENDURANCE[clamp(n, 0, RUN_WAVES)] : 1;',`const guildEndurance12=[1.25,1.25,1.25,1.25,1.25,1.35,1.5,1.56,1.56,1.48,1.25];
  const raidEndurance = n => campaignPressure(n) ?
    (run.guild12&&!run.tutorial?guildEndurance12:ENDURANCE)[clamp(n,0,RUN_WAVES)] : 1;`)
 // Count time spent wounded or afraid. Lock the value at the decision,
 // not at the exit. A long route home must not increase the departure award.
 before('  function tormentRule() {',`  function patientGuild12(){
    return !!(run?.guild12&&!run.tutorial&&singleCampaign());
  }
  function finishDread12(h,scare){
    const base=scare?GZ.scare:GZ.kill;
    if(!patientGuild12())return base;
    const age=h.fleeing&&h.breakTime12!=null?h.breakTime12:h.tormentTime||0;
    const progress=Math.min(1,Math.max(0,age/TORMENT_GOAL_SECONDS));
    return base*(.5+progress*(scare ? .5 : 1));
  }
`)
 before('    h.scare399=why;',`    if(patientGuild12())h.breakTime12=h.tormentTime||0;
`)
 put('GZ.scare * (h.boss ? 2 : 1) * mods.scareMult', 'finishDread12(h,true) * (h.boss ? 2 : 1) * mods.scareMult')
 put('GZ.kill * (h.boss ? 2 : 1)', 'finishDread12(h,false) * (h.boss ? 2 : 1)')
 put("addPts(GZ.scare * mods.scareMult, 'scarePts', h)","addPts(finishDread12(h,true) * mods.scareMult, 'scarePts', h)")
 put("fmtE(GZ.scare) + L(' (boss 2 razy tyle)'","(patientGuild12()?fmtE(GZ.scare*.5)+'–'+fmtE(GZ.scare):fmtE(GZ.scare)) + L(' (boss 2 razy tyle)'")
 put("fmtE(GZ.kill) + L(' (boss 2 razy tyle)'","(patientGuild12()?fmtE(GZ.kill*.5)+'–'+fmtE(GZ.kill*1.5):fmtE(GZ.kill)) + L(' (boss 2 razy tyle)'")
 put("    card.appendChild(el('p','note',tormentRule()));",`    card.appendChild(el('p','note',tormentRule()));
    if(patientGuild12())card.appendChild(el('p','note',L(
      'Przez pierwsze 15 s ran lub strachu rośnie też Groza za śmierć lub ucieczkę bohatera. Liczy się czas do chwili śmierci albo decyzji o ucieczce. Droga powrotna nic do tej nagrody nie dodaje.',
      'Dread for a death or a retreat also grows over the first 15 s spent wounded or frightened. It stops growing when the hero dies or decides to flee. The trip back adds nothing to this reward.')));`)
})
