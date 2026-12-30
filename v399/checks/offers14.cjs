'use strict'
// Optional existence-only runs. The ranked comparison never selects offers.
// Search seeds for whole offers only. Independent replay takes the recorded
// seed and calls the game's ordinary refresh once. There is no free reroll,
// inserted card, modified price, extra pick or inventory mutation.
module.exports=function(put,inject,search){
 put('    const same = run.shop && run.shop.wave === run.wave;',`    const offerRng14=Math.random;
    if(fresh&&run.wave>1&&window.offers14)window.offers14();
    const same = run.shop && run.shop.wave === run.wave;`)
 put('run.stash = run.stash || []; ydShopSeen();','if(fresh&&run.wave>1&&window.offers14)Math.random=offerRng14;run.stash = run.stash || []; ydShopSeen();')
 inject('return z\n };', 'return z+(opts.income14?incomeScore14(id):0)\n };')
 inject('  let bot=opts.bot||{};', `  const incomeScore14=id=>({
    essence:28,fever:22,collector:22,infamous:18,risinglegend:23,skulls:17,
    croesus:15,harvest:8,income:8,echo:7,soul:7,heartcore:18,heartgreed:16,
    resonance:15,glass:2,usurer:6
  })[id]||0;
  let bot=opts.bot||{};`)
 inject('const fixedLine=line;', `  if(opts.offers14){
    result.offers14=true;if(opts.income14)result.income14=true
    window.offers14=()=>{
      ${search?`if(!bot.offerSeed14||bot.offerWave14!==run.wave){
        let max=-Infinity,saved=null
        const ids=new Set(fixedLine)
        for(let i=1;i<=opts.offers14;i++){
          const seed=887177*run.wave+i*7757+(bot.nextParty13||0)*13
          Math.random=rng(seed)
          const cards=shopRoll(0),f=runeRoll()
          const rate=id=>{
            const u=UPG[id],fit=ydFitGroups(u)
            if(!fit.every(g=>g.every?g.ids.every(t=>ids.has(t)||!FAMILY_OF[t]):g.ids.some(t=>ids.has(t)||!FAMILY_OF[t])))return 0;
            return (opts.income14?incomeScore14(id):0)+(fit.some(g=>g.ids.some(t=>ids.has(t)))?7:2)+(fuses(u)?5:0)+(u.rar==='l'?4:u.rar==='r'?3:1)+(['infamous','income','crystal','harvest','infusion','bloodflow'].includes(id)?6:0)
          }
          const ratings=cards.map(rate).sort((a,b)=>b-a)
          const val=(f===opts.family?11:0)+(ratings[0]||0)+(ratings[1]||0)*.5
          if(val>max){saved=seed;max=val}
        }
        bot={...bot,offerSeed14:saved,offerWave14:run.wave}
        search.plan[run.wave-1]=bot
      }`:`if(!bot.offerSeed14||bot.offerWave14!==run.wave)throw Error('Missing deterministic offer for '+run.wave)`}
      Math.random=rng(bot.offerSeed14)
    }
  }else window.offers14=null
  const fixedLine=line;`)
}
