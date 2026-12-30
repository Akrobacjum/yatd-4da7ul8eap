'use strict'
const edit=require('./patch.cjs')
module.exports=src=>edit(src,({put})=>{
  // Three standalone objectives shared a storage key with an earlier
  // series' second reward. Keep every pre-existing key on its series.
  // Never clone ambiguous progress or claim receipts into the new slots.
  put("const id='c_'+q.id+(q.goals.length===1?'':'_'+(k+1)),name=q.name",
      "const separate=idx===148||idx===150||idx===153;\n        const id='c_'+q.id+(q.goals.length===1?(separate?'_solo':''):'_'+(k+1)),name=q.name")
  // A bodyguard transfer is not a second direct hit. Keep the guard's
  // own defences but leave the Maw window for the original target.
  put('function hurtMonster(m, dmg, by, powerApplied=false) {',
      'function hurtMonster(m, dmg, by, powerApplied=false, redirected399=false) {')
  put('hurtMonster(g, absorb, by, true);','hurtMonster(g, absorb, by, true, true);')
  put('hurtMonster(o,amount*.5,shooter);','hurtMonster(o,amount*.5,shooter,false,true);')
  put('dmg=ydDenHit(m,dmg,by); dmg=simT399.protect(m,dmg,by);',
      'dmg=ydDenHit(m,dmg,by); if(!redirected399)dmg=simT399.protect(m,dmg,by);')

  // Only an actual, positive toll qualifies. The base crossing still
  // consumes its activation unless the scale has a free pass.
  put("hurt(a,(up?10:8)*(1+n),'blunt');if(n)v8Real('scale'",
      "const charged=hurt(a,(up?10:8)*(1+n),'blunt')&&n>0;if(charged)v8Real('scale'")
  put('if(n&&!a.cDuty399){a.cDuty399=true;', 'if(charged&&!a.cDuty399){a.cDuty399=true;')
  put("if(id==='scale'&&info.charged||id==='inkwell')pair(193,who,id);",
      "if(id==='scale'&&info.charged||id==='inkwell'&&kind==='effect'&&first)pair(193,who,id);")
  put("if(labB399(m)&&m.hp>0&&!m.down&&roomOf(m.x,m.y)===h.room&&setStatus(h,'marked',3,m))",
      "if(labB399(m)&&m.hp>0&&!m.down&&!m.disabled&&roomOf(m.x,m.y)===h.room&&setStatus(h,'marked',3,m))")

  // The blood token belongs to this application of Leeches. Curing a
  // wound and bleeding from another source must not revive the token.
  put("case 'bleed': h.bleedUntil = Math.max(h.bleedUntil || -1, t + dur);",
      "case 'bleed': if(!had)delete h.cBlood399; h.bleedUntil = Math.max(h.bleedUntil || -1, t + dur);")
  put("hurt(a,up?10:7);setStatus(a,'bleed',up?3:2,it.type);",
      "hurt(a,up?10:7);const marked=setStatus(a,'bleed',up?3:2,it.type);")
  put("if(mods.v8Blood&&a.bleedUntil>fl.time){a.cBlood399={done:false};if(h)h.cBlood399=a.cBlood399}if(h&&setStatus(h,'bleed',trait399?2:1,it.type)){extra();",
      "const token=mods.v8Blood?{done:false}:null;if(token&&marked)a.cBlood399=token;if(h&&setStatus(h,'bleed',trait399?2:1,it.type)){if(token)h.cBlood399=token;extra();")

  // Track actual overlap between Stocks and this particular hive.
  // Time since activation alone cannot establish that the hero was there.
  put("if(hero.stocks>t-4)pair(190,cast+'/'+who,t);",
      "if(hero.stockHive399?.[key]>t-4)pair(190,cast+'/'+who,t);")
  put("if(!it.simWait.has(h))it.simWait.set(h,t)",
      "if(!it.simWait.has(h))it.simWait.set(h,t);\n    if(h.simBrace>t){const entry=v8Book().heroes[h.id]??={};(entry.stockHive399??={})[it.x+','+it.y]=t}")
})
