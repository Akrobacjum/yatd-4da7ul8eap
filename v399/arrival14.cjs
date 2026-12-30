'use strict'
module.exports=src=>require('./patch.cjs')(src,({put,before})=>{
  // The hero object exists during the wave banner, on the outside door
  // tile. h.room is already the *inside* room at that point. Only a
  // completed move onto a real interior tile counts, including side spawns.
  // Never gate returning carriers a second time on the way out.
  before('  const ydSpeechFont38=',`
  const crossed14=new WeakSet();
  const firstEntry14=new WeakSet();
  function collectArrivals14(){
    if(!fl.gateOpen)return;
    for(const h of fl.heroes){
      if(crossed14.has(h)||h.dead||h.fled||h.gone||h.hp<=0)continue;
      if(isExitTile(h.x,h.y)||roomOf(h.x,h.y)<0)continue;
      crossed14.add(h);firstEntry14.add(fl)
    }
  }
  function waitForSpeaker14(h,line,entering,unit){
    if(line.opened392)return false;
    if(h.entry&&!crossed14.has(h)||unit?.monster&&!firstEntry14.has(fl))return true;
    if(unit&&h.entry&&((unit.top+unit.feet)*.5<0||(unit.top+unit.feet)*.5>ch))return true;
    return entering&&!alarm392(line)
  }
`)
  put('    if(entering399)for(const actor of fl.heroes){',`    collectArrivals14();
    for(const actor of fl.heroes){
      if(!entering399&&crossed14.has(actor))continue;`)
  put('if(queued&&!queued.opened392&&!alarm392(queued))queued.end+=read14;',
      'if(queued&&waitForSpeaker14(actor,queued,entering399,null))queued.end+=read14;')
  put('if(entering399&&!entry.opened392&&!alarm392(entry)){',
      'if(waitForSpeaker14(actor,entry,entering399,u)){')
})
