'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const html=fs.readFileSync(process.argv[2]||path.join(__dirname,'../out/game.html'),'utf8').replaceAll('\r\n','\n');
const body=name=>{
 const start=html.indexOf('  function '+name+'('),end=html.indexOf('\n  }',start);
 assert(start>=0&&end>start,name);
 return html.slice(start,end+4);
};
const defs=['impSteal','dropAt','noticeLoot','pickup','giveItem','ydPackGraph','ydUnpackGraph'];
const methods=defs.map(body).join('\n')+'\nreturn {'+defs.join(',')+'}';
const eye=html.match(/list\.forEach\(h => \{ const lone = h\.alone \|\| h\.lost, k = .*?'eyes'.*\}\);/)?.[0];
assert(eye,'Eyes');
function setup(legacyRun399=false){
 const fl={rooms:[{kind:'room',id:1,tiles:[[2,1]]}],heart:{room:2},items:new Map(),time:1,stats:{loot:0,lootSeen:0,itemsGot:0}},
 run={wave:1,greedKeep:0},probe={greed:0,points:0,paralysis:0,fear:0,curses:0};
 const noop=()=>{},ctx={fl,run,legacyRun399,patientGuild12:()=>!!run.guild12,DIRS8:[],pick:a=>a[0],rand:()=>0,walkable:()=>true,key:(x,y)=>x+','+y,
 roomOf:x=>x>0?1:0,L:a=>a,ITEMS:{lpotion:{rarity:1}},HITEMS:{potion:{use:'potion',name:'Potion'}},
 LOOT_GREED:{potion:[.10,.05]},LOOT_KIND:{lpotion:'potion'},mods:{greedMult:1,pickGreed:1},GZ:{loot:1},
 addGreed:q=>{probe.greed+=q;return q},addPts:q=>{probe.points+=q;return q},addFear:(h,q)=>probe.fear+=q,setStatus:(h,k,d)=>probe.paralysis=d,
 t3:it=>it.tier===3,t3B:it=>it.b,ydFloorBusy:noop,lootBanned:noop,dreamLoot:noop,refuse39:noop,curse:()=>probe.curses++,
 scenePulse39:{take:noop},floatTile:noop,floatHero:noop,ydDcSight:()=>1,famK:()=>1,isRt:noop,depthMult:()=>1,
 ydLootStay38:noop,greedOrbs:noop,tl:noop,fmt2:String,fmtE:String,plItem39:noop,itemAcc:noop,loadOf:()=>0,carryOf:()=>10,
 sawAdd:noop,itemTags:noop,sayNow:noop,say:noop,sfx:noop,v8Real:noop,updateTray:noop,replanAll:noop,vaultSnap:noop,quarrelWon:noop};
 const api=new Function(...Object.keys(ctx),methods)(...Object.values(ctx));
 const save=o=>api.ydUnpackGraph(JSON.parse(JSON.stringify(api.ydPackGraph(o))));
 const steal=(h,m={x:0,y:0})=>{
  assert(api.impSteal(m,h));assert.equal(fl.items.size,1);
  return save([...fl.items.values()][0]);
 };
 const take=(h,it)=>{
  api.noticeLoot(it,h);api.noticeLoot(it,h);
  assert(api.pickup(h,it));assert.equal(fl.items.size,0);
  h.inv=save(h.inv);
 };
 const stare=(status,tier,b=false)=>{
  probe.fear=probe.paralysis=0;
  new Function(...Object.keys(ctx),'list','it','let hit=0,pw=1,cpow=1;'+eye)(...Object.values(ctx),[status],{tier,b});
  return [probe.fear,probe.paralysis];
 };
 return {fl,run,probe,take,steal,stare};
}
const hero=(id,inv=[])=>({id,inv,loot:0,room:1});
module.exports={setup,hero,html,body};
for(const legacy of [false,true]){
 const {stare}=setup(legacy);
 assert.deepEqual(stare({},2),[10,0]);
 for(const flag of [{alone:true},{lost:true},{alone:true,lost:true}]){
   assert.deepEqual(stare(flag,2),[legacy?26:20,0]);
   assert.deepEqual(stare(flag,3),[legacy?39:30,0]);
   assert.deepEqual(stare(flag,2,true),[legacy?26:20,2]);
 }
}


for(const legacy of [false,true]){
 const {probe,fl,run,take,steal}=setup(legacy);
 const a=hero(1,[{type:'potion',r:1,cursed:true}]),b=hero(2);
 const first=steal(a);
 take(b,first);
 assert.equal(a.inv.length,0);
 assert.equal(b.inv.length,1);
 assert.equal(probe.points,1);
 assert(Math.abs(probe.greed-.15)<1e-8);
 assert.equal(fl.stats.loot,1);
 // The item changes hands, the Imp changes, and both stages survive save/load.
 const again=steal(b,{x:0,y:1});
 take(a,again);
 assert.equal(a.inv.length,1);
 assert.equal(probe.curses,2,'a repeated pickup still transfers the curse');
 assert.equal(probe.points,legacy?2:1);
 assert.equal(a.loot,legacy?1:0);
 assert.equal(a.simLoot?.size||0,legacy?1:0);
 assert.equal(fl.stats.loot,legacy?2:1);
 assert.equal(fl.stats.lootSeen,2,'another sighting keeps its normal pull');
 assert(Math.abs(probe.greed-(.15+(legacy ? .15 : .10)/1.15))<1e-8);
 // A different physical copy of the exact same item is a fresh reward.
 const other=hero(3,[{type:'potion',r:1}]);
 take(other,steal(other));
 assert.equal(probe.points,legacy?3:2);
 const remaining=steal(a);
 run.wave=2;
 take(a,remaining);
 assert.equal(probe.points,legacy?4:3,'a pile left until next wave pays again');
}
console.log('PASS Eyes, Imp, repeat thefts, multiple heroes and Imps, loot counts, transfer, curse, wave rollover, checkpoint, legacy');
