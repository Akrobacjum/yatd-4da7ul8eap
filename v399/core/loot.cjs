
'use strict';
module.exports=({put,before,after,range})=>{
 put("pathFrom(b, idx).forEach(p => { risk +=", "if(b)pathFrom(b, idx).forEach(p => { risk +=");
 put("const LOOT_KIND = { loot:","const LOOT_KIND = { purse:'gold',forgery:'gear',loot:");
 put("const LOOT_COLOR = { loot:","const LOOT_COLOR = { purse:'#efa562',forgery:'#c2be76',loot:");
 after("function noticeLoot(it, by) {",`
    if(it.type==='forgery'||it.type==='purse'){
      if(it.seenWave===run.wave||it.opened399===run.wave)return;
      it.seenWave=run.wave;it.firstBy=by?.id;
      if(by)sawAdd(by,itemTags(it));return;
    }`);
 after("function pickup(h, it, startSearch = false) {",`
    if(it.type==='forgery'||it.type==='purse')return investigate399(h,it,startSearch);`);
 before("  function pickup(h, it, startSearch = false) {",`
  // Both items remain fixtures. A spent prop can neither be investigated
  // twice nor roll real equipment. Use the regular interruptible loot state.
  function investigate399(h,it,start){
    if(it.opened399===run.wave||h.dead||h.fled||h.gone||h.crystal||h.fleeing||exiting(h)||panicking(h)||caged(h)||lootBanned(h,it))return false;
    const k=key(it.x,it.y),purse=it.type==='purse';
    if(fl.items.get(k)!==it)return false;
    if(start){
      if(!lootDecision(h,it,null,0))return false;
      h.state='loot';h.lootIt=it;h.path=[];h.timer=h.dur=purse?.8:1.2;return false;
    }
    it.opened399=run.wave;it.cursedKnown=true;it.anim=.45;
    if(!purse){
      const witness=alive().find(o=>o!==h&&o.room===h.room&&canSee(o,h));
      addFear(h,12,'forgery');
      floatHero(h,L('Falsyfikat!','A fake!'),'#c4a0de',13,-.7);
      if(typeof v8Event==='function')v8Event('forgery',h,it,'fire',1,{witness});
    }else{
      h.loot++;h.gold++;fl.stats.goldPicked++;fl.stats.loot++;
      h.simStole=h.room;
      (h.simLoot??=new Set()).add(it);
      const n=addGreed(.04*mods.greedMult*mods.pickGreed*famK('purse'));
      greedOrbs(it.x,it.y,n);
      addPts(GZ.loot*depthMult(roomOf(it.x,it.y)),'lootPts',h);
      ydLootStay38(h,it);tl('lp',h.id,1,'gold');sfx('coin');
      if(typeof v8Event==='function')v8Event('purse',h,it,'fire',1,{});
    }
    quarrelWon(h,k);replanAll();return true;
  }
`);
 after("ydNcReset(it);", "if(it.type==='forgery'||it.type==='purse'){it.cursedKnown=false;delete it.opened399}");
};

