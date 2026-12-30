'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const text=fs.readFileSync(process.argv[2]||'v399/out/game.html','utf8').replaceAll('\r\n','\n');
function body(name){
  const at=text.indexOf('  function '+name+'('),end=text.indexOf('\n  }',at);
  assert(at>=0&&end>at,name);
  return text.slice(at,end+4);
}
const target=text.match(/const tgt = list\.filter\(h => \(h\.type !== 'paladin' \|\| !ydNcOath\(h\.room\)\).*?\[0\];/)?.[0];
assert(target,'Temptress target selection');
function scenario(legacyRun399=false){
  const fl={time:1,stats:{},phase:'raid',statusShown:true};
  const ctx={fl,legacyRun399,ITEMS:{siren:{}},famK:()=>1.25,ydNcOath:r=>r===1,inB:()=>false,L:t=>t,
    addFear:(h,n)=>h.fear+=n,ydStatusBurst(){},emitCue39(){},v8Real(){},statusProof39(){},floatHero(){}};
  const make=new Function(...Object.keys(ctx),body('statusOn')+'\n'+body('setStatus')+'\n'+body('seduceEnd')+
    '\nreturn {setStatus,seduceEnd,pick(list){'+target+'return tgt}}');
  const {setStatus,seduceEnd,pick}=make(...Object.values(ctx));
  const hero=(courage,options={})=>({type:'ranger',room:0,courage,fear:0,...options});
  const first=hero(30),second=hero(70),flee=hero(5,{fleeing:true}),ward=hero(10,{type:'paladin',room:1}),boss=hero(2,{boss:'final'});
  const it={type:'siren'},other={type:'siren'},list=[first,second,boss,ward];
  const call=(h,source=it)=>setStatus(h,'seduced',4,source);
  assert.equal(pick(list),first);
  assert(call(first));
  assert.equal(first.seduceUntil,6,'rune duration');
  fl.time=3;
  if(legacyRun399){
    assert.equal(pick(list),first);
    assert(call(first,other));
    assert.equal(first.seduceUntil,8);
    return;
  }
  assert.equal(pick([...list,flee]),second,'retarget');
  assert.equal(pick([first,flee,ward,boss]),undefined);
  assert(!call(flee)&&!call(boss)&&!call(ward));
  for(let i=0;i<33;i++)assert(!call(first,other));
  assert.equal(first.seducer,it);
  assert.equal(first.seduceUntil,6);
  assert.equal(fl.stats.status.seduced,1);
  fl.time=6;seduceEnd(first);
  assert.equal(first.fear,30);
  assert.equal(first.seduceImm,12);
  fl.time=11.99;
  assert.equal(pick(list),second);
  assert(!call(first));
  fl.time=12;
  assert.equal(pick(list),first);
  assert(call(first,other));
}
scenario();scenario(true);
console.log('PASS Temptress target, duplicate calls, immunity, rune, fleeing, oath, boss, legacy saves');
