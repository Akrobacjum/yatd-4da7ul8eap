
'use strict';
module.exports=({put,before,after,range})=>{
 put('const ydRoomPrices={gallery:[30,55,90],den:[30,55,90],vault:[30,55,90],archive:[30,55,90],club:[40,70,110]};','const ydRoomPrices={gallery:[4,8,12],den:[4,8,12],vault:[4,8,12],archive:[4,8,12],club:[40,70,110]};');
 put("if(theme==='chronicle'||!cost||level!==expected||!p.halls.includes(theme))","if(!cost||level!==expected||!p.halls.includes(theme))");
 put("if(data&&!raw.workshop?.levels)\n      p.workshop.levels=ydReadRanks(Object.fromEntries(p.owned.map(id=>[id,YD_RANK_MAX])));",`if(data&&!raw.workshop?.levels)
      p.workshop.levels=ydReadRanks(Object.fromEntries(owned.map(id=>[id,YD_RANK_MAX])));
    migrateOffice399(p,raw);`);
 before("  function ydReadProfile(demo",`

  // Access and power are separate. A split can grant several rows, never
  // several copies of a paid bonus or several credits for the same project.
  function migrateOffice399(p,raw){
    const w=p.workshop,old=raw.workshop;
    if(old?.office399!==1){
      const built=new Set(p.halls),levels=w.rooms,untouched=new Set(Array.isArray(raw.halls)?raw.halls:[]);
      const legacy=Array.isArray(raw.owned)&&old&&typeof old==='object';
      if(legacy&&!untouched.has('cells')){
        // Catchers occupied the iron slot. The old armoury used armory.
        // Old permits that were free do not pay for the new foundry.
        if(!untouched.has('alchemy')&&!p.owned.some(id=>ydProjectHall(id)?.theme==='armory'))built.delete('armory');
        else built.add('armory');
        if(untouched.has('iron'))built.add('cells');
        if(untouched.has('armory'))built.add('iron');
        w.rooms=ydRoomLevels({...levels,cells:levels.iron,iron:levels.armory,armory:0});
      }
      w.grants399=ydRoomLevels(w.rooms);
      if(legacy){
        if(built.has('cells'))w.rooms.cells=Math.max(levels.steel||0,w.rooms.cells||0);
        if(built.has('armory'))w.rooms.armory=Math.max(levels.alchemy||0,w.rooms.armory||0);
        if(built.has('chronicle'))w.rooms.chronicle=3;
      }
      for(const id of p.owned){
        const q=ydResearch.get(id);if(!q)continue;
        const t=YD_RESEARCH[q.chapter].theme;
        built.add(t);
        if(q.depth)w.rooms[t]=Math.max(q.depth,w.rooms[t]||0);
      }
      w.access399=ydRoomLevels(w.rooms);
      p.halls=[...built];
      // In an intact 398 ledger the only source of these two permits was
      // ydBuy. A fragment, pre-rank save or an already split office is not proof.
      const paid=legacy&&raw.progressVersion===2&&Number.isSafeInteger(raw.coins)&&raw.coins>=0&&
        old.levels&&typeof old.levels==='object'&&!Array.isArray(old.levels)&&
        !untouched.has('cells')&&untouched.has('steel')&&untouched.has('iron')&&
        untouched.has('green')&&untouched.has('armory')&&
        new Set(raw.owned).size===raw.owned.length&&
        [...YD_BASIC,'spikes','arrows','goblin','loot','crate'].every(id=>raw.owned.includes(id));
      w.credit399=paid?(raw.owned.includes('archer')?15:0)+(raw.owned.includes('creak')?12:0):0;
      p.coins=Math.min(Number.MAX_SAFE_INTEGER,p.coins+w.credit399);
    }
    w.office399=1;
  }
  function ydPowerRooms399(p){
    const w=p.workshop,rooms={...w.rooms};
    for(const g of YD_RESEARCH){
      const hall=g.theme,old=w.grants399?.[hall]||0;
      if(hall==='chronicle'||!p.halls.includes(hall)){delete rooms[hall];continue}
      const access=[0,4,12,24],credited=w.access399?.[hall]||0;
      const paidLevels=[0,30,85,175][old]+Math.max(0,access[w.rooms?.[hall]||0]-access[credited]);
      let total=24,paid=paidLevels;
      for(const id of g.items){
        const costs=YD_COSTS399[id];
        total+=costs.reduce((sum,c)=>sum+c,0);
        if(p.owned.includes(id))paid+=costs.slice(0,ydRankOf(p,id)||1).reduce((sum,c)=>sum+c,0);
      }
      const tiers=total<175?[Math.ceil(.25*total),Math.ceil(.60*total),total]:[30,85,175];
      rooms[hall]=Math.max(old,tiers.filter(n=>paid>=n).length);
      // Retain paid levels in their original wing. Extra levels confer the
      // current wing's benefit, without adding the legacy amount twice.
      if(old&&(hall==='watch'||hall==='relics')){
        rooms[hall]-=old;
        rooms[hall==='watch'?'watch398':'relics398']=old;
      }
    }
    return rooms;
  }
`);
 after("w.rooms=ydRoomLevels(data?.rooms);", "w.office399=1;w.grants399=ydRoomLevels(data?.grants399);w.access399=ydRoomLevels(data?.access399);w.credit399=[12,15,27].includes(data?.credit399)?data.credit399:0;");
 put('const ydRoomWing=theme=>ydHallPlans.find', "const ydRoomWing=theme=>theme==='watch398'?'den':theme==='relics398'?'gallery':ydHallPlans.find");
 after("const w=ydReadBenefits(p.workshop,p.collection);","w.rooms=ydPowerRooms399(p);");
};
