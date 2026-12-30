'use strict'
// A new expedition enters with working build controls, even after a raid,
// a folded drawer or the deck tab. Preserve manual choices on continuation.
module.exports=src=>require('./patch.cjs')(src,({put})=>{
  put("    clearUndo(); setTrayOpen(UI.trayBuild || run.tut >= 0);",`    clearUndo();
    const firstBuild12=userStarted&&!resume&&run.wave===1;
    if(firstBuild12&&tab==='deck')tab='traps';
    setTrayOpen(firstBuild12||UI.trayBuild||run.tut>=0);
    if(firstBuild12){
      // Resolve an interrupted fold and the linked pitch before sizing the
      // stage or showing the first frame. Do not advance play or spend time.
      trayTick(0,VIEW.dur);
      viewTick(0,VIEW.dur);
    }`)
})
