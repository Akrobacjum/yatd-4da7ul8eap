
'use strict'
module.exports=html=>require('./patch.cjs')(html,({put,before,after})=>{
 // The same build save must pick the same entrance even after the player
 // spent several frames moving the camera. Daily runs share the day key.
 put('  function startWave() {',`  function startWave(){
    if(!fl||fl.phase!=='build')return;
    const prev=Math.random;
    Math.random=ydDayRandom('v399|'+(run.daily?.day||run.id)+'|raid|'+run.wave);
    try{return startWave399()}finally{Math.random=prev}
  }
  function startWave399() {`)
 put("P.steal = 0.85 * stealNeed(); fl.stats.repelled = 1;","P.steal = 0.85 * stealNeed(); fl.stats.repelled = 1;P.decision399='repelled';")
 put("fl.stats.forcedOut = (fl.stats.forcedOut || 0) + 1;", "h.forced399=true;fl.stats.forcedOut = (fl.stats.forcedOut || 0) + 1;")
 before("    if(h.crystal)return 'heart';", "    if(h.forced399)return 'timeout';\n")
 put('    h.scare399=why;',`    h.scare399=why;
    h.fearTrigger399={at:fl.time,value:h.fear,threshold:fearCap399(h),trait:h.trait,source:h.fearSource399};`)
 put('    h.fear += amt; if(MONSTERS[attr])','    h.fearSource399=attr||src||null;h.fear += amt; if(MONSTERS[attr])')
 put('leader:fl.party.leaderId,id:h.id};','leader:fl.party.leaderId,id:h.id,trigger:h.fearTrigger399||null};')
 put('const restT = P.restSince > 0 ? fl.time - P.restSince : 0;', 'const restT = P.restSince >= 0 ? fl.time - P.restSince : 0;')
 put('const n=Math.min(12,(high.fear-low.fear)*.5,low.courage-low.fear);','const n=Math.min(12,(high.fear-low.fear)*.5,fearCap399(low)-low.fear);')
 after('        high.fear-=n;low.fear+=n;',`
        if(!low.crystal&&!caged(low)&&low.fear>=fearCap399(low))startFlee(low);`)
 put('b.fear / b.courage) - (a.fear / a.courage))[0];','fearRatio399(b)-fearRatio399(a)))[0];')
 // A later heal or fear modifier must not rewrite the recorded decision.
 before('  const fate = h =>',`  function exitText399(ex){
    if(!ex)return '';
    const words={
      heart:L('Wyniesienie Serca','Heart carried out'),fear:L('Strach','Fear'),
      escort:L('Eskorta','Escort'),timeout:L('Koniec czasu','Time limit'),
      patience:L('Koniec cierpliwości','Patience expired'),withdrawal:L('Wycofanie','Withdrawal'),
      decision:L('Decyzja bohatera','Personal choice'),loot:L('Powrót z łupem','Returning with loot'),
      council:L('Narada','Council vote'),repelled:L('Odepchnięcie przez Serce','Repelled by Heart')
    };
    const f=ex.trigger;
    return (words[ex.cause]||words.decision)+' · '+fmt2(f?.value??ex.fear)+' / '+fmt2(f?.threshold??ex.threshold)
  }
`)
 put("out: h.captive38 ? 'captive'", "exit399:h.exit399||null,fearCap399:fearCap399(h),out: h.captive38 ? 'captive'")
 put("return {v:3, W:WW, plan:ydRaidPlan(run.layout), heat, rooms, by, items,","return {v:3, W:WW, exits399:fl.heroes.map(h=>h.exit399||null),plan:ydRaidPlan(run.layout), heat, rooms, by, items,")
 put("ydRaidEnd[h[5]][h[1]]));",`ydRaidEnd[h[5]][h[1]]));
        const meta399=R.exits399?.[j];if(meta399){b.title=exitText399(meta399);b.setAttribute('aria-label',h[0]+' · '+role+' · '+b.title)}`)
 before(" const sums=add(slot,'div','rr-totals');",` if(m.selected39!=null&&R.exits399?.[m.selected39]){
   const info=R.exits399[m.selected39];
   text(slot,hero(m.selected39)+' · '+exitText399(info)+' · '+Math.floor(info.at)+' s · '+(info.x+1)+', '+(info.y+1))
 }
`)
 before("        r.appendChild(l); r.appendChild(el('span', 'f-' + (h.dead ?",`        if(h.exit399)l.appendChild(el('small','', ' · '+exitText399(h.exit399)));
`)
 // A miss consumes no power. Keep tutorial and the real meter consistent.
 put('obwódka zwykłe, a poza nią cios jest słabszy.','obwódka draśnięcie, a poza nią pudłujesz.')
 put('the outline a normal hit and the outside a weaker one.','the outline a graze and the outside a miss.')
})
