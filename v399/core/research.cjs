
'use strict';
const data=require('../data.json'),{rooms,p,groups}=data;
const hallsEN=['Engine room','Torture chamber','Foundry','Laboratory','Hall of mirrors','Crypt of the undead','Beast nest','Goblin barracks','Demon baths','Loot and lures','Prop room','Alarm room','Relics','Sanctuary','Lairs','Workshops','Catacombs','Elements','Dungeon secrets','Guild chronicle'];
const costs=Object.fromEntries(Object.values(p).map(x=>[x.id,x.K]));
const halls=rooms.map((r,i)=>({label:r.label,theme:r.id,name:r.name,en:hallsEN[i],fam:r.fam,cue:r.cue,knowledge:r.id==='chronicle',rows399:r.rows,diagram:r.diagram||r.rows,price:r.c,items:r.rows.flat()}));
const required=Object.fromEntries(Object.values(p).map(x=>[x.id,x.requires||[]]));
const assert=require('node:assert/strict');
assert.equal(Object.keys(costs).length,166);assert.equal(Object.values(required).flat().length,155);
assert.equal(Object.values(costs).flat().reduce((s,c)=>s+c,0)+rooms.reduce((s,r)=>s+r.c+24,0),6979);
module.exports=tools=>{
 const {put,after,before,range}=tools;
 range("  const YD_KIT =","  function ydReadRanks(",`
  const YD_KIT=[...YD_BASIC,'spikes','arrows','goblin','loot','crate','archer','creak'];
  const YD_FULL_KIT=new Set(['spikes','arrows','goblin']);
  const YD_RESEARCH=researchData399();
  const YD_COSTS399=${JSON.stringify(costs)},YD_PREREQ399=${JSON.stringify(required)};
  const ydResearch=new Map();
  YD_RESEARCH.forEach((g,chapter)=>{
    g.label=g.fam?FAMILIES[g.fam].name:L(g.label,g.en);
    g.nodes=[];g.rows=Math.max(...g.diagram.map(r=>r.length));g.cols=g.diagram.length;
    g.diagram.forEach((row,depth)=>row.forEach((id,index)=>{
      const parents=YD_PREREQ399[id];
      const q={id,parents,parent:parents[0]||null,depth,need:depth,chapter,row:index+(g.rows-row.length)/2};
      ydResearch.set(id,q);g.nodes.push(q)
    }));
    const subtree=id=>[id,...g.nodes.filter(q=>q.parent===id).map(q=>subtree(q.id))];
    g.trees=g.nodes.filter(q=>!q.parent).map(q=>subtree(q.id));
  });
  const YD_STOCK=[...ydResearch].map(([id,node])=>{
    const item=ITEMS[id],t=TABS.find(tab=>tab.items.includes(id))?.id;
    const kind=id.startsWith('g_')?'guild':t==='traps'?'trap':t;
    const price=YD_COSTS399[id][0];
    return {id,kind,basePrice:price,price,name:item.name,role:item.tag,desc:item.desc};
  });
  const YD_RANK_MAX=3,ydRankPrice=(id,level)=>YD_COSTS399[id]?.[level-1]||0;
  function ydAccess399(p,id){
    const q=ydResearch.get(id),hall=YD_RESEARCH[q?.chapter];
    return !!(q&&(p.owned.includes(id)||(p.halls.includes(hall.theme)&&(p.workshop?.rooms?.[hall.theme]||0)>=q.depth&&ydOfferable(id,p.owned))));
  }
`);
 put('return {...ydProgress(), projects, catalog,','return {...ydProgress(), workshop:{...p.workshop,rooms:{...p.workshop.rooms}}, projects, catalog,');
 put("if (ACTIVE[id] && price && level > 1)", "if (ACTIVE[id] && !YD_FULL_KIT.has(id) && level > 1)");
 put("return YD_KIT.includes(id) ? YD_RANK_MAX", "return YD_FULL_KIT.has(id) ? YD_RANK_MAX");
 put("return !levels || YD_KIT.includes(id) ? YD_RANK_MAX", "return !levels || YD_FULL_KIT.has(id) ? YD_RANK_MAX");
 put("owned.includes(id) || !node.parent || owned.includes(node.parent)", "owned.includes(id) || node.parents.every(t=>owned.includes(t))");
 put("while (!ydOfferable(first,store.owned)) first = ydResearch.get(first).parent;", "while (!ydOfferable(first,store.owned)) first=ydResearch.get(first).parents.find(t=>!store.owned.includes(t));");
 put("if (!item || !ydOfferable(id, p.owned))", "if (!item || !ydAccess399(p,id))");
 put("p.halls.includes(ydProjectHall(o.id).theme) && ydOfferable(o.id, p.owned)","ydAccess399(p,o.id)");
 range("  function ydExhibitionRooms(", "  // The album has no purchasable project",`
  function researchData399(){return ${JSON.stringify(halls)}}
  function ydExhibitionRooms(wing){
    const halls=researchData399();
    return (${JSON.stringify(Object.fromEntries(groups.map(([_,ids],i)=>[['gallery','den','vault','archive'][i],ids])))}[wing]||[]).map(id=>{
      const h=halls.find(x=>x.theme===id);
      return {name:L(h.name,h.en),theme:id,items:h.items}
    })
  }
`);
 range("  const ydHallPrices = {","  const ydHallPlans=",`
  const ydHallPrices={...Object.fromEntries(YD_RESEARCH.map(h=>[h.theme,h.price])),album:0,kitchen:45,lounge:55,games:70,sports:90,tavern:110};
`);
};

