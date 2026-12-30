'use strict'
module.exports=src=>require('./patch.cjs')(src,({put,span,before})=>{
  put('const k=[0,0,0,.06,.12,.32][run.wave];',`const base11=[0,0,0,.06,.12,.32];
      const k=(!run.heartXp12?base11:{mech:[0,.72,.65,.56,.47,.42],alch:[0,.92,.84,.74,.66,.58],green:[0,.70,.70,.68,.62,.60],cells:[0,.23,.25,.27,.30,.40]}[f]||base11)[run.wave];`)
  span('  // The common starter pair','  const otherMechanism399',`  // No opening bonus for the common starter traps. Early control follows
  // concrete contacts, with the usual per-hero cooldown. No lineup test.
`)
  put('function markFamily399(h,id){\n    if(run.wave<3)return;',`function markFamily399(h,id){
    if(run.wave<3&&(!run.heartXp12||!['alch','cells','mech'].includes(FAMILY_OF[id])))return;`)
  put('function counter399(m,h,dmg){\n    if(run.wave<3)return;', 'function counter399(m,h,dmg){\n    if(run.wave<3&&!run.heartXp12)return;')
  // Keep the original values in both rank III branches and matching chambers.
  put("1) : 18) * crypt * pw * cpow, 'coffin'", "1) : (run.heartXp12&&run.wave<=4&&!t3(it)&&!t3B(it)?10:18)) * crypt * pw * cpow, 'coffin'")
  put("12 * dt * mods.ghostAura * galleryK(m), 'ghost'", "(run.heartXp12&&run.wave<=4&&!t3(m)&&!t3B(m)?9:12) * dt * mods.ghostAura * galleryK(m), 'ghost'")
  put("20 * D * it.power * pw, actSrc(it.type), cpow); hit++; }\n        break;\n      }\n      case 'zombie'", "(run.heartXp12&&run.wave<=4&&it.reN&&!t3(it)&&!t3B(it)?12:20) * D * it.power * pw, actSrc(it.type), cpow); hit++; }\n        break;\n      }\n      case 'zombie'")
  put("setStatus(tgt, 'poison', 2, 'zombie')","setStatus(tgt, 'poison', run.heartXp12&&run.wave<=4&&!t3(it)&&!t3B(it)?1:2, 'zombie')")
  put("        c.after=0;\n      }",`        c.after=0;
      }
      if(run.heartXp12&&f==='alch')c.after=Math.max(c.after||0,38);
      if(run.heartXp12&&f==='green'){c.guard+=.12;c.echo=Math.max(9,c.echo||0)}`)
  put("if (m.plT >= 1.5) { m.plT = 0;", "if (m.plT >= (run.heartXp12&&run.wave<=4&&!t3(m)&&!t3B(m)?3:1.5)) { m.plT = 0;")
  put("h === tgt ? 40 : 10", "h === tgt ? (run.heartXp12&&run.wave<=4&&!t3(it)&&!t3B(it)?29:40) : 10")
  put("if(!q.chased&&REACTIONS399[family].relay){","if(!q.chased&&(REACTIONS399[family].relay||run.heartXp12&&family==='alch'&&run.wave<=5)){")
  put("const relay=reactionPower399(family).relay;", "const relay=family==='alch'?{hit:55,slow:1.5,fear:14}:reactionPower399(family).relay;")
  // The two free starters cannot prime one another for the new opening hit.
  before("    const power=reactionPower399(family);",`    if(run.heartXp12&&run.wave<3&&family==='mech'&&!otherMechanism399(id)&&q.seen.length&&!q.seen.some(otherMechanism399))return;
`)
  before("    dmg = guardMonster(m, dmg, by);",`    if(run.heartXp12&&run.wave<=4&&m.type==='zombie'&&!t3(m)&&!t3B(m))dmg*=1.4;
`)
  put("if (tgt) { damage(tgt, 15 * D * it.power * pw, actSrc(it.type), cpow); if (!tgt.dead) setStatus(tgt, 'poison',",
      "if (tgt) { damage(tgt, 15 * D * it.power * pw, actSrc(it.type), cpow); if (!tgt.dead&&!(run.heartXp12&&run.wave<=4&&!t3(it)&&!t3B(it)&&tgt.plague>0)) setStatus(tgt, 'poison',")
  before("      card.appendChild(el('p','note',L(\n        'Pierwsze reakcje rodzin w fali dzielą jedną premię.",`      if(run.heartXp12)card.appendChild(el('p','note',L(
        'W pierwszych falach od razu działają kontratak Zielonoskórych i reakcje Kaźni, Alchemii i Mechanizmów. Na falach 1 i 2 do reakcji Mechanizmów potrzeba pułapki spoza zestawu startowego. Do 5. fali Alchemia tworzy też trującą mgłę i może zatrzymać nosiciela przy powrocie.',
        'Greenskin counters, Punishment, Alchemy and Mechanisms can trigger from wave one. On waves 1 and 2, Mechanisms need a trap beyond the starter pair. Through wave 5, Alchemy also spreads poisonous mist and can slow the returning carrier.')));
`)
})
