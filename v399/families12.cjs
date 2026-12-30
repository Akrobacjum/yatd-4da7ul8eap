'use strict'
// The campaign keeps all earned Essence. Nothing is held
// back at settlement. Heart thresholds and construction costs stay intact.
module.exports=src=>require('./patch.cjs')(src,({put,before})=>{
 // An expired, unfinished contact must not permanently consume both IDs.
 // Preserve previous activations, paid slots and the carrier's history.
 before("    if(family==='undead'||q.next>fl.time||q.seen.includes(id))return;",`    if(run.guild12&&campaignPressure()&&run.wave<=5&&q.last!=null&&q.last+20<fl.time){
      q.last=null;q.seen.length=0;
    }
`)
 // The call that sends a hero fleeing still counts. Avoid repeated scoring
 // for fear on an already defeated target in the opening waves.
 put('const dread399=dreadShare399(h,src?.type||attr,amt);',`const earnedFear12=run.guild12&&campaignPressure()&&run.wave<=4
      ? (h.fleeing?0:h.crystal||caged(h)||nemHold(h)?amt:Math.min(amt,Math.max(0,fearCap399(h)-before)))
      : amt;
    const dread399=dreadShare399(h,src?.type||attr,earnedFear12);`)
 put("if(run.wave<3&&(!run.heartXp12||!['alch','cells','mech'].includes(FAMILY_OF[id])))return;",`if(run.wave<3&&(!run.heartXp12||!['alch','cells','mech'].includes(FAMILY_OF[id])&&!(run.guild12&&campaignPressure()&&['fire','beast'].includes(FAMILY_OF[id]))))return;`)
 put("const k=(!run.heartXp12?base11:",`const campaign12=run.guild12&&campaignPressure();
      const opening12=campaign12&&{
        alch:[0,1.30,1.12,.96,.80,.62],cells:[0,.26,.45,.52,.45,.42],
        fire:[0,.34,.33,.32,.28,.35],mech:[0,.86,.74,.63,.52,.45],beast:[0,.48,.42,.36,.34,.36]
      }[f];
      const k=(opening12||(!run.heartXp12?base11:`)
 put("const relay=family==='alch'?{hit:55,slow:1.5,fear:14}:",`const relay=family==='alch'?(run.guild12&&campaignPressure()?{hit:110,slow:2.5,fear:25}:{hit:55,slow:1.5,fear:14}):`)
 put("c.after=Math.max(c.after||0,38);","c.after=Math.max(c.after||0,campaign12?45:38);")
 put("c.guard+=.12;c.echo=Math.max(9,c.echo||0)","c.guard+=(campaign12&&run.wave>=2 ? .22 : .12);c.echo=Math.max(campaign12 ? 15 : 9,c.echo||0)")

 put('cells:[0,.23,.25,.27,.30,.40]}[f]||base11)[run.wave];','cells:[0,.23,.25,.27,.30,.40]}[f]||base11))[run.wave];')
 put('if(c.yield)c.yield*=pay;', "if(c.yield)c.yield*=campaign12&&f==='green'&&run.wave>=2?Math.max(.65,pay):pay;")
 put("if (!h.dead && !h.fled && h.state === 'fight' && h.foe === m) setStatus(h, 'infected', 1, 'zombie');", "if (!h.dead && !h.fled && h.state === 'fight' && h.foe === m && !(run.guild12&&campaignPressure()&&run.wave<=4&&!t3(m)&&!t3B(m)&&h.plague>=2)) setStatus(h, 'infected', 1, 'zombie');")
 before("    return base+L(' Fale 1–4, poniżej III poziomu",`    if(run.guild12&&run.wave<=4&&campaignPressure()){
      if(type==='zombie')text+=L(' Zombie nie dodaje zarazy przy co najmniej 2 stosach.', 'No extra infection from the Zombie at 2 or more stacks.');
    }
`)
 before("      if(run.heartXp12)card.appendChild(el('p','note',L(\n        'W pierwszych falach od razu działają kontratak",`      if(run.guild12&&!run.tutorial&&singleCampaign())card.appendChild(el('p','note',L(
        'Od pierwszej fali działają również reakcje Ognia i krwawienie Bestii. Od drugiej kontratak Zielonoskórych daje Grozę. Na falach 1–4 strach daje Grozę do progu ucieczki. Nosiciel, więzień lub Nemezis, który nie może uciec, nadal daje pełną Grozę.',
        'Fire reactions and Beast bleeding can trigger from wave one. Greenskin counters earn Dread from wave two. On waves 1–4, fear earns Dread up to the flight threshold. Carriers, caged heroes and a Nemesis unable to flee still give full Dread.')));
`)
})
