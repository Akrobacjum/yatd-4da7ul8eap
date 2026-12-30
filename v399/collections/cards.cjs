
'use strict';
const fs=require("fs");

function graft399(plates){
  function get(id,i,wide,mini,stillMode){
    const row=plates[id]?.[i];if(!row)return null;
    const k='399/'+id+'/'+i+'/'+(mini?'M':wide?'W':'T')+(stillMode?'S':'');
    const entry=keep(k,()=>{
      const img=ink25(k,false,mini||!wide?row.master:row.wide);
      if(!mini&& !wide)return pane(img);
      if(mini){
        const g=context(32,32);g.drawImage(pane(img),0,43,172,172,0,0,32,32);return g.canvas
      }
      const g=context(W,short);g.putImageData(img,0,0);return g.canvas
    });
    const anim=wide?row.motionWide:row.motion;
    if(!mini&&anim&&!stillMode&&!still())entry.prebuilt399=anim;
    return entry
  }
  for(const [id,list] of Object.entries(plates)){
    if(id==='cells')continue;
    const def=UPG[id];if(!def)throw Error('Missing 399 card '+id);
    cards.set(id,{id,fuse:list.length>1,rarity:def.rar,kind:'card',album:def.group==='heart'?'gifts':'deck',v399:true})
  }
  return get
}
module.exports=({before,after,fix,maybe,get})=>{
 fix("rest.find(q => q.c <= e - a.c) || rest.find(q => q.kind !== a.kind);","rest.find(q => q.c <= e - a.c);");
 const artwork=fs.readFileSync(__dirname+'/plates.json','utf8');
 before(' function face(id,state={}){',` const paper399=(${graft399.toString()})(${artwork});\n`);
 after('   const r=cards.get(id);\n   if(!r)return null;',`\n   if(r.v399){if(state.hidden)return face(rows.find(x=>x.rarity===r.rarity).id,state);return paper399(id,+(!!state.fused&&r.fuse),!!state.wide,!!state.mini,state.dormant)}`);
 after(' function runeEntry7(id,level){',`if(id==='cells')return paper399(id,Math.max(0,Math.min(4,Math.trunc(+level||1)-1)),false,false,false);`);
 fix('const uri=entry=>motion398.get(entry);','const uri=entry=>entry?.prebuilt399&&!still()?entry.prebuilt399:motion398.get(entry);');
 before(' ART.runeTall=(id,rank=1)=>',` ART.rune=(id,rank=1)=>id==='cells'?uri(paper399(id,Math.max(0,Math.min(4,rank-1)),false,true,true)):prior.rune(id,rank);\n`);
 fix("ART.runeCanvas=(id,tall=false,rank=1)=>tall?",`ART.runeCanvas=(id,tall=false,rank=1)=>id==='cells'?paper399(id,Math.max(0,Math.min(4,rank-1)),false,!tall,!tall).bitmap:tall?`);
 before("    if (typeof u.req === 'string' && !owns(u.req)) return false;",`    if(u.new399&&!c399.available(u.new399,owns))return false;
`);
 fix("const ydDailyFree = u => ydPlaceStands(u.place)", "const ydDailyFree = u => (!u.new399||u.req()) && ydPlaceStands(u.place)");
 fix("pool.filter(id => UPG[id].kind === 'card' && UPG[id].rar === rar)", "pool.filter(id => !UPG[id].new399 && UPG[id].kind === 'card' && UPG[id].rar === rar)");
 fix("for (const id of run?.shop?.ids || []) { const s = cardFit(UPG[id],v)?.score; if (s > top) { top = s; best = id; } }",`if(!run?.shop||run.shop.wave!==run.wave||fl?.phase!=='build')return null;
    const reserve=run.oneHeart?hungerReserve(run.wave):0;
    for(const id of run.shop.ids){
      const u=UPG[id];
      if(!u||!reqOk(u)||isFused(id)||u.unique&&ownsCard(id))continue;
      if(!(run.freePicks>0)&&priceOf(u)>fl.essence-reserve)continue;
      if(u.kind==='card'&&!fuses(u)&&!isGift(id)&&deckFull())continue;
      if(fuses(u)&&run.stash.includes(id)&&deckFull())continue;
      const fit=cardFit(u,v);
      if(fit?.state==='ok'&&fit.score>top){top=fit.score;best=id}
    }`);
 const tweak=(a,b)=>{if(get().includes(a))fix(a,b);else if(!get().includes(b))throw Error('changed card anchor '+a)};
 tweak("m.dnKeyRing&&family==='mech'","m.dnKeyRing&&family==='cells'");
 tweak("naczelnik Mechanizmów','warden of Mechanisms","naczelnik Kaźni','warden of the Cells");
 tweak("Mechanizmy w komnacie Klucznika odnawiają się o 12% szybciej.","Kaźnie w komnacie Klucznika odnawiają się o 12% szybciej.");
 tweak("Mechanisms in the Jailer’s room recharge 12% faster.","Cells in the Jailer’s room recharge 12% faster.");
 tweak("'Odwrót na całej linii','Full Retreat'","'Ucieczka w popłochu','Panic flight'");
 tweak("abysspact:['imp','hound','siren','demon']","abysspact:['imp','hound','siren','demon','scribe']");
 const demons="['imp','hound','siren','demon','scribe']",fire="['fire','tar','powder','slaggolem','salamander','charcoal']";
 before('  const UPG = Object.fromEntries(UPGRADES.map(u => [u.id, u]));',`
  for(const u of UPGRADES){
    if(u.id==='abysspact')u.req=()=>${demons}.some(t=>run.unlocked.has(t));
    if(u.id==='dbPitch'){delete u.all;u.needs=${demons};u.req=()=>${demons}.some(t=>run.unlocked.has(t))&&${fire}.some(t=>run.unlocked.has(t))}
    if(u.id==='dnHowl'||u.id==='dnBadDream')u.needs=FAMILIES.haunt.items.slice();
    if(u.id==='dnFerment')u.needs=FAMILIES.alch.items.slice();
    if(u.id==='dbDynamo')u.needs=FAMILIES.mech.items.filter(t=>ITEMS[t]?.cd>0);
  }
  `);
 maybe("cd=cdOf(id);const bb=labB399(m);","cd=cdOf(id)*ydDnCd(m);const bb=labB399(m);");

 maybe("const ydDnRunning=h=>exiting(h)||panicking(h)||h.fleeing;", "const ydDnRunning=h=>!h.simRetreat&&!h.regroup399&&(exiting(h)||panicking(h)||h.fleeing);");

 maybe("function addFear(h, amt, attr, src, dtp) {if(mods.v8Ink&&h.cInk399>fl.time", "function addFear(h, amt, attr, src, dtp) {if(mods.v8Ink&&fl&&h.cInk399>fl.time");
};



