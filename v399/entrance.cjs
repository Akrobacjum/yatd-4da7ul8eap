
'use strict'
const fs=require('node:fs')
module.exports=html=>require('./patch.cjs')(html,({after})=>{
 const add=(a,b)=>after(a,'\n'+b)
 add("  let ydVoiceRaid38, ydVoiceTick38=0;",fs.readFileSync(__dirname+'/entry399.js','utf8').trimEnd().replaceAll('\r\n','\n'))
 add("    fl.phase = 'raid'; fl.time = 0;ledger399.start();","    entryVoice399 = {floor:fl,anchor:null};")
 add("    ydMagic.wave=ydWounds.wave=ydVoiceRaid38=null;",'    entryVoice399=null;')
 add("    if(fl.phase!=='raid'||cw<64||ch<48)return;",`    const entering399 = waitForEntrance399();
    if(entering399)for(const actor of fl.heroes){
      if(!actor.bubble||actor.dead||actor.fled||actor.gone||actor.down||actor.hp<=0||ydVoiceUnits38.has(actor))continue;
      const queued=speechFor(actor);
      if(queued&&!queued.opened392&&!alarm392(queued))queued.end+=dt;
    }`)
 add('      if(!entry){ydVoiceLive38.delete(actor);continue}',`      if(entering399&&!entry.opened392&&!alarm392(entry)){
        entry.end+=dt;ydVoiceLive38.delete(actor);continue;
      }`)
})

