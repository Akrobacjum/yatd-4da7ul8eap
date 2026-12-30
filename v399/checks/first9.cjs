'use strict'
// Use the same non-sliding, per-hero ledger in the opening as in wave 6.
// Keeping this separate from fear itself preserves every combat trigger.
module.exports=html=>require('../patch.cjs')(html,({put,before,after})=>{
 put('!legacyRun399&&run.wave>=6)fl.frightSources399','!legacyRun399)fl.frightSources399')
 put('legacyRun399||run.wave<6||!(amount>0)','legacyRun399||!(amount>0)')
 put('legacyRun399||run.wave<6||op.basic399','legacyRun399||op.basic399')
 put('Od 6. fali strach ze wszystkich źródeł nadal się sumuje. Groza za strach bohatera zależy od rodziny, która wywołała go najwięcej w ciągu 15 s od pierwszego trafienia.',
     'Strach ze wszystkich źródeł się sumuje. Na falach 1–6 Grozę za strach danego bohatera wyznacza rodzina, która wywołała go najwięcej w ciągu 15 s od pierwszego przestraszenia.')
 put('From wave 6, all fear still stacks. The family that scares each hero the most within 15 s of the first scare sets the Dread earned from that hero’s fear.',
     'All fear stacks. On waves 1–6, the family that scares each hero the most within 15 s of the first scare sets the Dread earned from that hero’s fear.')
})
// Regenerate the first frozen build separately from the shipping one.
if(require.main===module){
 const fs=require('node:fs'),path=require('node:path'),{sha}=require('./harness.cjs')
 const dir=path.join(__dirname,'../out/rc9')
 const html=module.exports(fs.readFileSync(path.join(dir,'RC8.html'),'utf8'))
 require('node:assert/strict').equal(sha(html),'f47548348e030b60d52b7f9e3ed5e70ee86ffe7ffbfb1dd2f9240d95dab7980f')
 fs.writeFileSync(path.join(dir,'first9.html'),html)
}
