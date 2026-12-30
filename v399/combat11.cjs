'use strict'
const edit = require('./patch.cjs')

// Apply after RC10a. All anchors must be unique in the assembled game.
module.exports = src => edit(src, ({put, before, after}) => {
  // qWin is set by quarrel(), then cleared by quarrelWon(). An unclaimed
  // pickup (or one awarded by the leader) must never be treated as theft.
  put('    if (!it.dropped) h.simStole=h.room;\n', '')
  before('    quarrelWon(h, k);if(!it.dropped)',
    '    if (!it.dropped && !repeat399 && h.qWin === k) h.simStole = h.room;\n')

  // One drum beat may have two recipients. Its card belongs to the beat,
  // not either recipient. The original owner and deadline are retained.
  put('if(bb)shield399(m,receiver,18,3);else if(!receiver.sBeat399||receiver.sBeat399.end<=now)receiver.sBeat399={owner:m,end:now+3};',
    'const beat={owner:m,end:now+3};\n        if(bb)shield399(m,receiver,18,3);else if(!receiver.sBeat399||receiver.sBeat399.end<=now)receiver.sBeat399=beat;')
  put('[0].sBeat399={owner:m,end:now+3};m.simBuffs++;simRoomProc399(m)',
    '[0].sBeat399=beat;m.simBuffs++;simRoomProc399(m)')
  put("return amt+(ii(b.owner)&&!traitA(b.owner)?9:6)+c399.power('v8_drummer',8);",
    "const card=b.claimed399?0:c399.power('v8_drummer',8);\n    b.claimed399=true;\n    return amt+(ii(b.owner)&&!traitA(b.owner)?9:6)+card;")

  // The target must be alone at wind-up even for Choir. A second wail
  // cannot extend a silence already in progress. These casts bypass fire().
  put("if(id==='banshee'&&!alone(o)&&!traitA(m))continue;", "if(id==='banshee'&&!alone(o))continue;")
  put('if(bb){h.bHush399=now+2;bc399(m)}', 'if(bb&&!(h.bHush399>now)){h.bHush399=now+2;bc399(m)}')
  before('    addFear(h,amt,m.type);',
    "    if(m.type==='banshee'&&mods.dnHowl&&ydDnLive()&&rtOf(mRoom(m))==='draft')amt*=1+mods.dnHowl;\n")

  // The same impulse protection must also cover a floor firing via a
  // separate trigger, which can bypass its normal target selection.
  after('  function ydNcPushTo(h, it) {', '\n    if (h.simPullLock > fl.time) return null;')

  // Carry the physical origin through both paths of damage(), without
  // temporary flags on a unit that can cause another hit recursively.
  for (const [prefix,suffix] of [
    ['function damage',' {'],['function damageRaw',' {'],
    ['return damageRaw',';'],['() => damageRaw',');']
  ]) {
    const start=prefix+'(h, amt, src, comboMult, struck'
    put(start+')'+suffix, start+', impact399)'+suffix)
  }
  put("function hurt(h,n,dtp='pierce'){","function hurt(h,n,dtp='pierce',impact399){")
  put('damage(h,n*D*pw,it,cpow);','damage(h,n*D*pw,it,cpow,undefined,impact399);')
  put("if(v&&hurt(v,10))bc399(it)}for(const h of ls)",
      "if(v&&hurt(v,10,'pierce','splash'))bc399(it)}for(const h of ls)")
  put('function strike(m,h,dmg,kind){arm398(m)', 'function strike(m,h,dmg,kind,impact399){arm398(m)')
  put('damage(h,dmg*monDmg(m)*(m.simPower??1),m);',
      'damage(h,dmg*monDmg(m)*(m.simPower??1),m,undefined,undefined,impact399);')
  put("strike(m,h,power,kind)&&ready", "strike(m,h,power,kind,'melee')&&ready")
  put("strike(m,v,10,'blunt');simRoomProc399(m)", "strike(m,v,10,'blunt','splash');simRoomProc399(m)")
  put("src?.sim399==='homunculus' && fl.phase==='raid'", "src?.sim399==='homunculus' && impact399!=='splash' && fl.phase==='raid'")
  put("strike(m,h,ii(m)?24:20,'blunt');s.ready", "strike(m,h,ii(m)?24:20,'blunt','melee');s.ready")
  put("strike(o,h,6,'pierce');simRoomProc399(o)", "strike(o,h,6,'pierce','melee');simRoomProc399(o)")
  put('const hit=strike(m,h,power*(1+spit)+(bb?0:div)+bonus,kind);',
    "const melee=range<=1.5||id==='toad'&&(wet||oiled);\n    const hit=strike(m,h,power*(1+spit)+(bb?0:div)+bonus,kind,melee?'melee':'ranged');")
  put("const hp39=h.hp;damage(h, d, m);", "const hp39=h.hp;damage(h, d, m,undefined,undefined,'melee');")
  put('damage(gd, d * k, m); d *= 1 - k;', "damage(gd, d * k, m,undefined,undefined,'melee'); d *= 1 - k;")
  put('damage(h, 3 * monDmg(m) * dt, m);', "damage(h, 3 * monDmg(m) * dt, m,undefined,undefined,'melee');")
  put('damage(h, 5 * monDmg(m) * dt, m);', "damage(h, 5 * monDmg(m) * dt, m,undefined,undefined,'melee');")
  put("v8Real(src.type,h,owner,'hit',real,{monster:", "v8Real(src.type,h,owner,'hit',real,{impact399,monster:")
  put("hero.hooked>t&&!['archer','scribe','salamander','banshee'].includes(id)", "hero.hooked>t&&info.impact399==='melee'")
  put("case 'press':if(h.nx!=null)once(127", "case 'press':if(info.impact399==='splash')break;if(h.nx!=null)once(127")
  put("case 'homunculus':once(4,cast+who);", "case 'homunculus':if(info.impact399==='splash')break;once(4,cast+who);")

  // A shield on the badger qualifies for the burrow counterattack. It
  // does not weaken an enemy attack for the two separate weakening jobs.
  before("if(owner.type==='drummer')v8Real('drummer',by,owner,'effect',take,",
    "if(owner.type==='badger'&&by?.id!=null)v8Real('badger',by,owner,'effect',take,{shield:true,guarded:true});")
  put("if(o)v8Real('badger',h,o,'effect');", "if(o)v8Real('badger',h,o,'effect',1,{guarded:h.foe===o});")
  put("case 'badger':hero.reducedBy=key;add(79);pair(210,key,t);break;",
    "case 'badger':if(info.guarded&&R?.rk==='burrow')hero.reducedBy=key;if(!info.shield){add(79);pair(210,key,t)}break;")

  // This is the unlock gate only. Once offered, any successful Cells
  // trigger and any damaging Mechanism meet the objective.
  put("case 2:return one('alarmplate gate cage trapdoor stocks brand')&&one('spikes arrows harpoon press');",
      "case 2:return one('alarmplate gate cage trapdoor')&&one('spikes arrows');")
})
