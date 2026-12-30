'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const text=fs.readFileSync(process.argv[2]||'v399/out/game.html','utf8').replaceAll('\r\n','\n');
function body(name){
 const at=text.indexOf('  function '+name+'('),end=text.indexOf('\n  }',at);
 assert(at>=0&&end>at,name);
 return text.slice(at,end+4);
}
const alone=text.match(/h\.alone = \(others\.length > 0 .*?;/)?.[0];
assert(alone,'natural separation');
const funcs=['statusOn','setStatus','clearStatus','statusTick','seduceEnd','ydPackGraph','ydUnpackGraph'];
function game(legacyRun399=false) {
 const fl={time:1,queue:[],stats:{},phase:'raid',statusShown:true};
 const ctx={fl,run:{},legacyRun399,ITEMS:{siren:{}},famK:()=>1,ydNcOath:()=>false,inB:()=>false,L:t=>t,
   addFear:(h,n)=>h.fear+=n,ydStatusBurst(){},emitCue39(){},v8Real(){},statusProof39(){},floatHero(){}};
 const make=new Function(...Object.keys(ctx),funcs.map(body).join('\n')+'\nreturn {'+funcs.join(',')+',alone(h,nearest=1,returnCut=false){const others=[{}];'+alone+'return h.alone}}');
 const api=make(...Object.values(ctx));
 const g={h:{type:'ranger',room:0,courage:30,fear:0,hp:100,tx:2,ty:3,nx:null},s:{type:'siren'},fl,
   tick(time){fl.time=time;api.statusTick(g.h,1/30)},
   call(){assert(api.setStatus(g.h,'seduced',4,g.s))},
   stop(){api.clearStatus(g.h,'seduced')},
   alone(...args){return api.alone(g.h,...args)},
   restore(){
     const saved=JSON.stringify(api.ydPackGraph({h:g.h,s:g.s}));
     Object.assign(g,api.ydUnpackGraph(JSON.parse(saved)));
     if(g.h.seducer) assert.equal(g.h.seducer,g.s);
   }};
 g.call();return g;
}
{
 const g=game();
 g.h.nx=3;g.h.gx=2.8;g.tick(2);g.restore();g.tick(5);
 assert.equal(g.h.fear,30);
 assert.equal(g.h.seduceImm,11);
 assert(!g.h.cutUntil,'a planned or partial move is not a step');
 assert(!g.alone());assert(g.alone(5),'natural distance still counts');
 assert(g.alone(1,true),'an unrelated separation still counts');
 g.tick(6);assert.equal(g.h.fear,30);
}
for(const axis of ['tx','ty']){
 const g=game();
 g.restore();g.h[axis]++;g.tick(2);g.restore();g.h[axis]--;g.tick(3);g.restore();g.tick(5);
 assert.equal(g.h.fear,30);assert.equal(g.h.seduceImm,11);
 assert.equal(g.h.cutUntil,9);assert(g.alone(1),'even a round trip counts');
 g.tick(9);assert(!g.alone());
}
for(const moved of [false,true]){
 const g=game();if(moved)g.h.tx++;
 g.tick(2);g.restore();g.stop();g.restore();g.tick(5);
 assert(!g.h.seducer&&!g.h.callOrigin399&&!g.h.seduceImm&&!g.h.cutUntil);
 assert.equal(g.h.fear,0);
 g.call();g.tick(9);assert.equal(g.h.fear,30);assert(!g.h.cutUntil,'new Call needs its own step');
}
for(const [moved,cut] of [[false,7],[true,15]]){
 const g=game();g.h.cutUntil=cut;if(moved)g.h.tx++;
 g.tick(5);assert.equal(g.h.cutUntil,cut,'existing isolation preserved');
}
for(const legacy of [false,true]){
 const g=game(legacy);
 if(!legacy)delete g.h.callOrigin399; // checkpoint taken before this field existed
 g.restore();g.tick(5);
 assert.equal(g.h.fear,30);assert.equal(g.h.cutUntil,9);
}
assert(text.includes('Pełny Zew dodaje 30 strachu.')&&text.includes('A completed Call adds 30 fear.'));
console.log('PASS Call movement, natural separation, interruption, reapplication, checkpoint round trips, legacy, PL/EN');
