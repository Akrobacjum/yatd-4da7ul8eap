'use strict'
// A return is intercepted once per hero after a pair of different devices.
// Prior activation, NPC movement or loot alone cannot trigger the effect.
module.exports=src=>require('./patch.cjs')(src,({put,before})=>{
 put("    if(!q.chased&&(REACTIONS399[family].relay||run.heartXp12&&family==='alch'&&run.wave<=5)){",`    const intercept12=run.guild12&&campaignPressure()&&run.wave<=4&&
      (family==='mech'||family==='demons');
    if(!q.chased&&(intercept12||REACTIONS399[family].relay||run.heartXp12&&family==='alch'&&run.wave<=5)){`)
 put("else if(q.before.some(t=>t!==id)){\n        const relay=family==='alch'?",`else if(q.before.some(t=>t!==id&&(!intercept12||otherMechanism399(t)||otherMechanism399(id)))){
        const relay=intercept12?(family==='mech'?{hit:26,slow:1.5,fear:0}:{hit:35,slow:1.5,fear:0}):family==='alch'?`)
 put("line.returns++;harm(relay.hit,'blunt');", "line.returns++;harm(relay.hit,f==='demons'?'fire':'blunt');")
 put("    m.counterWave399=run.wave;",`    if(run.guild12&&campaignPressure()&&run.wave>=2&&run.wave<=5)power.carrier=1.4;
    m.counterWave399=run.wave;`)
 put("beast:[0,.48,.42,.36,.34,.36]", "beast:[0,.30,.27,.25,.25,.34]")
 put("if(run.wave<3&&(!run.heartXp12||!['alch','cells','mech'].includes(FAMILY_OF[id])&&!(run.guild12&&campaignPressure()&&['fire','beast'].includes(FAMILY_OF[id]))))return;", "if(run.wave<3&&(!run.heartXp12||!['alch','cells','mech'].includes(FAMILY_OF[id])&&!(run.guild12&&campaignPressure()&&['fire','beast','demons'].includes(FAMILY_OF[id]))))return;")
 before("    if(run.wave>=7&&otherMechanism399(id)&&fl.frightSources399?.has(id)){", "    if(run.wave<3&&family==='demons')return;\n")
 put("Od pierwszej fali działają również reakcje Ognia i krwawienie Bestii.", "Do fali 4 nosiciela można raz zranić i spowolnić dwoma różnymi Mechanizmami lub Demonami napotkanymi przed kradzieżą i po niej. Same Kolce i Strzały nie wystarczą. Ogień i Bestie reagują od pierwszej fali.")
 put("Fire reactions and Beast bleeding can trigger from wave one.", "Through wave 4, two different Mechanisms or Demons encountered before and after the theft can hurt and slow a carrier once per family. Spikes and Arrows alone do not count. Fire and Beast reactions start on wave one.")

 put('mech:[0,.86,.74,.63,.52,.45]', 'mech:[0,.86,.94,.86,.70,.50]')
 put('alch:[0,1.30,1.12,.96,.80,.62]', 'alch:[0,1.30,1.30,1.16,.94,.70]')
 put("if(run.heartXp12&&f==='alch')c.after=", "if(campaign12&&run.wave>=2&&f==='alch')c.carrier=2.3;\n      if(run.heartXp12&&f==='alch')c.after=")
 put('Math.max(.65,pay)', 'Math.max(.90,pay)')
 put("h.plague>=2)) setStatus(h, 'infected'", "h.plague>=1)) setStatus(h, 'infected'")
 put("Zombie nie dodaje zarazy przy co najmniej 2 stosach.","Zombie nie zwiększa aktywnej zarazy.")
 put("No extra infection from the Zombie at 2 or more stacks.","The Zombie cannot increase an active infection.")
})
