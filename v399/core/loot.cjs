
'use strict';
module.exports=({put,before,after,range})=>{
 put("const LOOT_KIND = { loot:","const LOOT_KIND = { purse:'gold',forgery:'gear',loot:");
 put("const LOOT_COLOR = { loot:","const LOOT_COLOR = { purse:'#efa562',forgery:'#c2be76',loot:");
 after("function noticeLoot(it, by) {",`
    if(it.type==='forgery'||it.type==='purse'){
      if(it.seenWave===run.wave||it.opened399===run.wave)return;
      it.seenWave=run.wave;it.firstBy=by?.id;
      if(by)sawAdd(by,itemTags(it));return;
    }`);
 after("function lootSeen(it) {","if(occupiedLure399(it))return false;");
 after("function lootDecision(h, it, b, idx) {","if(occupiedLure399(it))return false;");
 after("function pickup(h, it, startSearch = false) {",`
    if(it.type==='forgery'||it.type==='purse')return investigate399(h,it,startSearch);`);
 before("  function pickup(h, it, startSearch = false) {",`
  // Both items remain fixtures. A spent prop can neither be investigated
  // twice nor roll real equipment. Use the regular interruptible loot state.
  function occupiedLure399(it){
    if(it.type!=='purse'&&it.type!=='forgery')return false;
    return it.opened399===run.wave||it.attempt399===run.wave||fl.heroes.some(h=>h.state==='loot'&&h.lootIt===it&&!h.dead&&!h.fled&&!h.gone);
  }
  function investigate399(h,it,start){
    if(it.opened399===run.wave||h.dead||h.fled||h.gone||h.crystal||h.fleeing||exiting(h)||panicking(h)||caged(h)||lootBanned(h,it))return false;
    const k=key(it.x,it.y),purse=it.type==='purse';
    if(fl.items.get(k)!==it)return false;
    if(start){
      if(h.homeRun||occupiedLure399(it)||refuse39(h,it,'contact')||!lootDecision(h,it,bfs(h.x,h.y,{known:true}),it.y*WW+it.x))return false;
      noticeLoot(it,h);
      it.seek399=h.id;it.seenWave=0;
      if(purse)it.attempt399=run.wave;
      h.state='loot';h.lootIt=it;h.path=[];h.timer=h.dur=purse?.8:1.2;return false;
    }
    if(it.seek399!==h.id||h.x!==it.x||h.y!==it.y||h.timer>1e-8)return false;
    h.lootMemo.set(k,{go:false,t:fl.time+120});h.lootKey=null;
    it.opened399=run.wave;it.cursedKnown=true;it.anim=.45;
    if(!purse){
      const witness=alive().find(o=>o!==h&&o.room===h.room&&canSee(o,h));
      addFear(h,12,'forgery');
      floatHero(h,L('Falsyfikat!','A fake!'),'#c4a0de',13,-.7);
      if(typeof v8Event==='function')v8Event('forgery',h,it,'fire',1,{witness});
    }else{
      // Count once towards the Scale. No coin, inventory item or loot payout.
      (h.simLoot??=new Set()).add(it);
      const n=addGreed(.04*mods.greedMult);
      greedOrbs(it.x,it.y,n);
      sfx('coin');
      if(typeof v8Event==='function')v8Event('purse',h,it,'fire',1,{});
    }
    quarrelWon(h,k);replanAll();return true;
  }
`);
 after("ydNcReset(it);", "if(it.type==='forgery'||it.type==='purse'){it.cursedKnown=false;delete it.opened399;delete it.attempt399;delete it.seek399}");
};

