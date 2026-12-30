
'use strict';
const data=require('../data.json'),{p,rooms,props}=data;
const text={
 harpoon:['Harpoon','Drags the last hero closer.'],press:['Crusher','Hits up to two intruders on the plate.'],stocks:['Stocks','Hold a hero on the spot.'],brand:['Brand','Marks a door and punishes a retreat through it.'],
 wick:['Fuse','Extends an existing fire.'],grate:['Hot grate','Burns heroes who walk over it.'],ampoule:['Ampoule','Sprays a hero with glass.'],still:['Still','Steam strikes when a wet hero dries.'],knocker:['Knocker','The noise startles a hero.'],
 banshee:['Banshee','Terrifies an isolated intruder.'],censer:['Censer','Scares the first hero entering its room.'],vulture:['Vulture','Dives at an intruder.'],briar:['Bramble','Causes bleeding.'],badger:['Badger','Weakens a hero in melee.'],
 sling:['Sling','A stronger strike against a group.'],drummer:['Drummer','Speeds up a nearby greenskin.'],inkwell:['Inkwell','Marks an intruder with ink.'],chalice:['Chalice','Punishes looters.'],
 bellows:['Bellows','A gust spreads fire to the hero behind a burning target.'],salamander:['Salamander','Spits flames at oil-soaked intruders.'],charcoal:['Charcoal golem','Spends stored heat on the next hit.'],
 toad:['Toad','Soaks a target for a short time.'],homunculus:['Homunculus','Breaks frozen targets.'],threshold:['Threshold','Punishes a slow escape.'],leeches:['Leeches','Reduces incoming damage to a nearby defender.'],hive:['Hive','Stings lingering visitors.'],armadillo:['Armadillo','Curls up to stop arrows.'],maw:['Maw','Infects a hero stepping inside.'],scale:['Scale of greed','Judges the loot a hero has collected.'],scribe:['Scribe','Turns healing into fear.'],
 purse:['Purse','A hero spends 0.8 s gathering coins for 4 greed. Once per wave.'],forgery:['Forgery','A 1.2 s inspection causes 12 fear once per wave. No real relic.'],
 k_burrow:['Den','Beasts guard their young.'],k_kiln:['Organ hall','Bellows, knockers, drums and wails.'],k_vivarium:['Vivarium','A laboratory of living specimens.'],k_court:['Debtors’ court','A trial by greed.'],
 r_ash:['Bone dust','After two tiles, ranged attacks lose one tile of range for 3 seconds. Once per hero per room.'],r_vertigo:['Encirclement','After 1.5 s without visible allies, gain 8 fear. Once per hero per room.']
};
const chamberColors={k_burrow:['✳','#bb9b69'],k_kiln:['♬','#db9455'],k_vivarium:['⚗','#75cfa5'],k_court:['⚖','#d484a3'],r_ash:['⁙','#cebfa7'],r_vertigo:['◉','#b7a0ce']};
const trapTypes={harpoon:'hold',press:'dmg',stocks:'hold',brand:'dmg',wick:'weak',grate:'dmg',ampoule:'dmg',still:'dmg',knocker:'fear',censer:'fear',briar:'weak',sling:'dmg',inkwell:'weak',chalice:'fear',bellows:'dmg',threshold:'dmg',leeches:'weak',hive:'dmg',maw:'weak',scale:'fear'};
const damage={harpoon:'pierce',press:'blunt',brand:'fire',grate:'fire',ampoule:'pierce',still:'blunt',briar:'pierce',sling:'blunt',inkwell:'pierce',chalice:'blunt',bellows:'fire',threshold:'pierce',hive:'pierce',maw:'poison',scale:'blunt',salamander:'fire',homunculus:'blunt',banshee:null,toad:'poison',armadillo:'blunt',vulture:'pierce',badger:'pierce',charcoal:'blunt'};
const mobTypes={banshee:'fear',scribe:'fear',drummer:'sup',toad:'sup'};
const hp={drummer:80,banshee:70,toad:75,homunculus:100,salamander:70,charcoal:105,badger:115,armadillo:110,scribe:80,vulture:85};
const en=require('./en.cjs');
const catalog={};
const keep={
 bellows:[[0],[1],[1,2]],salamander:[[0],[0],[0]],charcoal:[[0],[1],[1,2]],
 toad:[[0,1],[0],[0]],homunculus:[[0],[1],[1]],threshold:[[0],[1],[1]],
 leeches:[[0],[1],[1,2]],hive:[[0],[0],[0]],armadillo:[[0],[0],[0,1,2]],
 maw:[[0],[0],[0,2]],scale:[[0],[0],[0,1]],scribe:[[0],[0],[0]],press:[[0],[0],[0]]
};
function polish(id,a){
 const out={...a};
 if(id==='brand')out.base='Co 8 s oznacza wchodzącego na 5 s i budzi 4 strachu. Dobrowolny odwrót tym samym przejściem kosztuje 12 PŻ i jeszcze 2 strachu.';
 if(keep[id])for(const [i,key] of ['ii','a','b'].entries()){
   const [label,body]=key==='ii'?['',a[key]]:a[key].split(' · ');
   const sentences=body.split(/(?<=\.)\s+/);
   out[key]=(label?label+' · ':'')+keep[id][i].map(j=>sentences[j]).join(' ');
 }
 return out;
}
for(const [id,[name,desc]] of Object.entries(text)){
 const x=p[id],a=polish(id,props[id]||{}),kind=x.kind,room=id.startsWith('k_'),mood=id.startsWith('r_'),loot=kind==='L',mob=kind==='M';
 const cost=x.ES?.[0]||x.E||(room?10:mood?8:id==='purse'?3:5);
 const cd=id==='hive'?7:loot?0:Number((a.base||'').match(/(?:\bco|odnowienie|przerwa)\s*(\d+(?:[,.]\d+)?)\s*s\b/i)?.[1]?.replace(',','.'))||6;
 const hitpoints=Number((a.base||'').match(/(\d+) (?:PŻ|PW|HP)/i)?.[1])||hp[id];
 const slot=room?'roomkind':mood?'roomtype':/ścian/i.test(x.slot)?'wall':/próg|drzwi|przejście/i.test(x.slot)?'door':'floor';
 const tag=rooms[x.r].label;
 const item={name:x.n,tag,cost,desc:x.d,more:[a.base,a.ii?'II · '+a.ii:''].filter(Boolean).join(' ')||x.d,en:{name,tag:tag==='Skarby'?'Treasure':name,desc:en[id]?.[0]||desc,more:en[id]?en[id][0]+' II · '+en[id][1]:desc},slot,cd};
 if(mob){item.hp=hitpoints;item.melee=0}
 if(loot){item.rarity=id==='purse'?1:3}
 if(mood||room){item.tool=true;item[room?'rk':'rt']=id.slice(2)}
 catalog[id]={item,kind,tab:room||mood?'dungeon':loot?'loot':mob?'monster':'traps',sub:room?'kind':mood?'effect':loot?'':mob?(mobTypes[id]||'dmg'):trapTypes[id],a:a.a,b:a.b,enA:en[id]?.[2],enB:en[id]?.[3],ii:a.ii,enII:en[id]?.[1],color:chamberColors[id],members:x.members};
}
const essence=Object.fromEntries(Object.values(p).filter(x=>['T','M'].includes(x.kind)).map(x=>[x.id,x.ES]));
const families=Object.fromEntries(rooms.filter(x=>x.fam).map(x=>[x.fam,x.rows.flat()]));
module.exports=({put,before,after,range})=>{
 before("  const ITEM_ORDER =",`
  const V8_CATALOG=${JSON.stringify(catalog)};
  const V8_PRICES=${JSON.stringify(essence)};
  const V8_DEFENDER=id=>V8_CATALOG[id]?.kind==='T'||V8_CATALOG[id]?.kind==='M';
  for(const [id,c] of Object.entries(V8_CATALOG)){
    const tab=TABS.find(t=>t.id===c.tab);
    tab.items.push(id);
    if(c.sub)tab.subs.find(s=>s.id===c.sub).items.push(id);
    ITEMS[id]=c.item;
  }
  for(const [id,prices] of Object.entries(V8_PRICES))ITEMS[id].cost=prices[0];
`);
 before('  const ACTIVE = Object.assign({}, TRAPS, MONSTERS);',`
  for(const [id,c] of Object.entries(V8_CATALOG)){
    ONB_ITEM[id]=c.tab==='dungeon'?3:2;
    if(c.tab==='traps')TRAPS[id]=1;
    if(c.tab==='monster')MONSTERS[id]=1;
    if(c.sub==='fear'&&c.tab==='traps')SCARE[id]=1;
    if(c.sub==='effect'){
      const key=id.slice(2),[glyph,color]=c.color;
      ROOMTYPES[id]=key;TOOLS[id]=1;
      RT_INFO[key]={name:c.item.name,item:id,glyph,color,en:{name:c.item.en.name}};
    }
  }
`);
 before('  const KINDS = {};',`
  for(const [id,c] of Object.entries(V8_CATALOG)){
    if(c.sub==='kind'){
      const [glyph,color]=c.color;
      KIND_INFO[id.slice(2)]={name:c.item.name,item:id,items:c.members,tag:c.item.name,glyph,color,en:{name:c.item.en.name,tag:c.item.en.name}};
    }else if(ACTIVE[id]){
      const make=(key,t)=>{
        const bits=String(L(c[key]||c.item.desc,(key==='a'?c.enA:c.enB)||c.item.en.desc)).split(/\\s+·\\s+/);
        return bits.length===1?[t,bits[0]]:[bits.shift(),bits.join(' · ')];
      };
      c.ii=L(c.ii,c.enII);TRAITS[id]=make('a','III A');TRAITS_B[id]=make('b','III B');
    }
  }
  for(const [id,room] of Object.entries(${JSON.stringify(Object.fromEntries(Object.values(p).filter(x=>x.chamber&&props[x.id]).map(x=>[x.id,x.chamber.slice(2)])))})){
     const list=KIND_INFO[room].items;
     if(!list.includes(id))list.push(id);
  }
`);
 before("  const FAMILY_OF = {};",`
  FAMILIES.cells={name:'Kaźnie',items:[],glyph:'⚿',color:'#cc8e80',en:{name:'Torture'}};
  for(const [id,items] of Object.entries(${JSON.stringify(families)}))FAMILIES[id].items=items;
`);
 before("  const CLASS_RES =",`  Object.assign(DMG_OF,${JSON.stringify(damage)});\n`);
 before("  const cdOf = type =>",`  for(const id of Object.keys(V8_CATALOG))if(ITEMS[id].slot==='wall')WALL_TRAP[id]=1;\n`);
 put("Math.ceil((ITEMS[it.type].cost * UPG_COST[(it.lvl || 1) + 1] - (it.lvl===2?({\"ghost\":0,\"coffin\":3}[it.type]||0):0)) * (1 - (mods.upgDisc || 0)))","Math.ceil((V8_PRICES[it.type]?.[it.lvl||1]??(ITEMS[it.type].cost * UPG_COST[(it.lvl||1)+1]))*(1-(mods.upgDisc||0)))");
};

