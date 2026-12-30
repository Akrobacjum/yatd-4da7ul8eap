'use strict'
// Pacing for early rank I/II undead. A shorter second life should
// still be useful, but a reassembled skeleton cannot replace another tank.
module.exports=src=>require('./patch.cjs')(src,({put,before})=>{
 put('m.plT >= (run.heartXp12&&run.wave<=4&&!t3(m)&&!t3B(m)?3:1.5)', 'm.plT >= (run.heartXp12&&run.wave<=4&&!t3(m)&&!t3B(m)?(run.guild12&&campaignPressure()?4.5:3):1.5)')
 before('    dmg = guardMonster(m, dmg, by);', `    if(run.guild12&&campaignPressure()&&run.wave<=4&&!t3(m)&&!t3B(m)&&m.type==='skeleton'&&m.reN)dmg*=1.5;
`)
 put("if(type==='zombie')text+=L(' Zombie nie zwiększa aktywnej zarazy.', 'The Zombie cannot increase an active infection.');",`if(type==='zombie')text=L('Zaraża co 4,5 s. Nie zwiększa aktywnej Zarazy i pomija wtedy truciznę. Przyjmuje o 40% więcej obrażeń.', 'Infects every 4.5 s. Cannot stack an active infection and skips poison while it lasts. Takes 40% more damage.');
      if(type==='skeleton')text+=L(' Po złożeniu przyjmuje o 50% więcej obrażeń.', ' Takes 50% more damage after reassembly.');`)
})
