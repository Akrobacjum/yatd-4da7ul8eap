// V8 source recipe · run399/ranks.cjs. Compiled with the 398 runtime adapters.
'use strict';
// Research only. Apply after mobs, traps, rooms and any new card effects.
// Rank II prices are paid by the builder. Keep proxy.lvl untouched: each
// prototype has its own upgrade, not the archer or spike's generic multiplier.
// Rank III A uses the existing A-trait implementation from rooms.cjs once,
// whether obtained by room or by paid rank. No branch B is supplied here.
module.exports=(s,once)=>{
 function adapt(start,end,fn){
   const i=s.indexOf(start),j=s.indexOf(end,i);
   if(i<0||j<=i)throw Error('Missing prototype '+start);
   let code=s.slice(i,j);
   const patch=(a,b)=>{code=once(code,a,b)};
   fn(patch,()=>code);
   s=s.slice(0,i)+code+s.slice(j);
 }
 adapt('function simMobHooks399()','return {setup,tick,down,arrow,meleeFactor,buff,burns,heal}',(p,body)=>{
  p('const cfg={',`const hpII={drummer:100,banshee:90,toad:95,homunculus:125,salamander:90,charcoal:130,badger:145,armadillo:140,scribe:100,vulture:105};
  const powerII={banshee:16,homunculus:23,salamander:15,badger:15,vulture:16};
  const ii=o=>o?.labRank>=2;
  const traitA=item=>inKind(item)||(item?.labRank>=3&&item.labBranch!=='B');
  const cfg={`);
  // Preserve any original placement multiplier; do not compound HP every wave.
  p(`if(!m.sMax399){
        const scale=(m.postMax38??m.max)/ITEMS.archer.hp;
        m.sMax399=Math.round(hp*scale);
      }`,`if(!(m.labHPScale399>0))m.labHPScale399=m.sMax399?m.sMax399/hp:(m.postMax38??m.max)/ITEMS.archer.hp;
      m.sMax399=Math.round((ii(m)?hpII[m.sim399]:hp)*m.labHPScale399);`);
  p('const [,cd,range,power,kind]=cfg[id];','const [,cd,range,basePower,kind]=cfg[id];const power=ii(m)?powerII[id]??basePower:basePower;');
  p('Math.min(18,Math.floor(amount/2))','Math.min(ii(m)?24:18,Math.floor(amount/2))');
  p('return amt+6','return amt+(ii(b.owner)&&!traitA(b.owner)?9:6)');
  p("strike(m,h,20,'blunt')","strike(m,h,ii(m)?24:20,'blunt')");
  p("setStatus(h,'wet',2,m)","setStatus(h,'wet',ii(m)?3:2,m)");
  p("strike(m,h,16,'fire')","strike(m,h,ii(m)?20:16,'fire')");
  if(body().includes("strike(m,v,8,'fire')"))p("strike(m,v,8,'fire')","strike(m,v,ii(m)?10:8,'fire')");
  for(let o of ['m','o'])if(body().includes('inKind('+o+')')){
    const code=body();p(code,code.replaceAll('inKind('+o+')','traitA('+o+')'));
  }
 });
 adapt('function factory399()','return {yes,area,wanted,advance,fire399,protect,death,sip}',(p,body)=>{
  p('const cd={',`const ii=o=>o?.labRank>=2;
 const cd={`);
  p("const max=(k==='hive'||k==='ampoule')?2:3;",`const max=(k==='hive'||k==='ampoule')?2:ii(it)&&k==='bellows'?4:ii(it)&&k==='harpoon'?3.5:3;`);
  // The hero's centre is continuous, but the game targets on integral cells.
  // Include the end cell for the half-tile extension only while occupied
  // on its inner half. The stock wall ray still enforces obstacles.
  p('return areaOfRaw(it).filter(([x,y])=>Math.abs(it.x-x)+Math.abs(it.y-y)<=max)',`return areaOfRaw(it).filter(([x,y])=>{
    const d=Math.abs(it.x-x)+Math.abs(it.y-y);
    if(d<=max)return true;
    return max===3.5&&d===4&&fl.heroes.some(h=>{
      if(!ready(h)||h.tx!==x||h.ty!==y)return false;
      const pos=heroPos(h);
      return Math.abs(x===it.x?pos.y-it.y-.5:pos.x-it.x-.5)<=4;
    })
  })`);
  p("Math.min(n,18)","Math.min(n,ii(a.it)?24:18)");
  p("Math.max(n-18,0)","Math.max(n-(ii(a.it)?24:18),0)");
  p('const k=it.sim399,t=fl.time;','const k=it.sim399,t=fl.time,up=ii(it);');
  p('const trait399=inKind(it);',"const trait399=inKind(it)||(it.labRank>=3&&it.labBranch!=='B');");
  p('hurt(last,10)','hurt(last,up?14:10)');
  p("hurt(h,lone?34:22,'blunt')","hurt(h,(up?28:22)+(lone?12:0),'blunt')");
  p("hurt(last,list.length>1?14","hurt(last,list.length>1?(up?18:14)");p(":8,'blunt');if(trait399)",":(up?11:8),'blunt');if(trait399)");
  p("hurt(a,8,'blunt')","hurt(a,up?11:8,'blunt')");
  p("scare(a,10)","scare(a,up?14:10)");
  p("hurt(a,7);setStatus(a,'bleed',2,it.type)","hurt(a,up?10:7);setStatus(a,'bleed',up?3:2,it.type)");
  p('const travel=a.simTravel||0;hurt(a,8);','const travel=a.simTravel||0;hurt(a,up?10:8);');
  p('if(hurt(a,7))','if(hurt(a,up?10:7))');
  p('h.simBrace||0,t+1.4','h.simBrace||0,t+(up?1.8:1.4)');
  p('now>t+1.4||h.simBrace','now>t+(up?1.8:1.4)||h.simBrace');
  p("hurt(h,9,'blunt')","hurt(h,up?12:9,'blunt')");
  if(body().includes("if(mods.v8_stocks)later(1.4"))p('if(mods.v8_stocks)later(1.4,()=>{if(h.simBrace>=t+1.4)','if(mods.v8_stocks)later(up?1.8:1.4,()=>{if(h.simBrace>=t+(up?1.8:1.4))');
  p('const ok=hurt(h,7','const ok=hurt(h,(up?9:7)');
  p('hurt(a,16)','hurt(a,up?20:16)');
  p('hurt(a,12);if(it.simLoaded)','hurt(a,up?16:12);if(it.simLoaded)');
  p('scare(a,it.simLoaded?15:8)','scare(a,(up?12:8)+(it.simLoaded?7:0))');
  p("hurt(a,8*(1+n),'blunt')","hurt(a,(up?10:8)*(1+n),'blunt')");
  p("hurt(v,12,'blunt')","hurt(v,up?15:12,'blunt')");
  p("hit.add(h);hurt(h,14","hit.add(h);hurt(h,(up?18:14)");
  p("case 'wick':for(const h of list){",`case 'wick':
    if(up)list.sort((l,r)=>(statusOn(l,'burn')?l.burnUntil:Infinity)-(statusOn(r,'burn')?r.burnUntil:Infinity));
    for(const h of list){`);
  p("hurt(h,7,'fire')","hurt(h,up?11:7,'fire')");
  p("!statusOn(h,'wet')&&hurt(h,10)","!statusOn(h,'wet')&&hurt(h,up?15:10)");
  p("hurt(q,18","hurt(q,(up?23:18)");
  p("hurt(a,7);a.simInk","hurt(a,up?10:7);a.simInk");
  p("if(scare(h,10))","if(scare(h,up?13:10))");
  p("h.simSeal={it,door,until:t+5","h.simSeal={it,door,until:t+(up?6:5)");
  p("pay:v=>{hurt(v,12);scare(v,6)","pay:v=>{hurt(v,up?16:12);scare(v,6)");
  p("if(a){scare(a,9);if(a.simStole===a.room){a.simStole=null;hurt(a,12","if(a){scare(a,up?12:9);if(a.simStole===a.room){a.simStole=null;hurt(a,(up?16:12)");
 });
 if(s.includes('function simRoomProc399(it){'))s=once(s,'const rec=fl.sRooms399;',`const rec=fl.sRooms399;
 if(!inKind(it)&&it.labRank>=3&&it.labBranch!=='B'){
   const paid=rec.paidA399??={};paid[it.sim399]=(paid[it.sim399]||0)+1;return
 }`);
 return s
};
