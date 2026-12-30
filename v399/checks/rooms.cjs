
'use strict';
// Run after composing the standalone game. Requires Node >=18, and Playwright
// with Chromium unless --no-browser. No planner, art exports or network.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {createHash}=require('node:crypto'),{pathToFileURL}=require('node:url');
const t0=Date.now();
const file=process.env.GH_ROOM_GAME?path.resolve(process.env.GH_ROOM_GAME):path.resolve(__dirname,'../out/game.html');
const read=f=>fs.readFileSync(f,'utf8').replaceAll('\r\n','\n');
const html=read(file),base=read(process.env.GH398_PATH||path.resolve(__dirname,'../../ios/play.html'));
function section(s,a,b){
 const i=s.indexOf(a),j=s.indexOf(b,i);
 assert(i>=0&&j>i,'Missing code '+a);
 return s.slice(i,j);
}
for(const [a,b] of [['vec3 project(vec3 w){','\n }'],['vec3 N=cross(dFdy(world),dFdx(world));','   vec3 rgb=ink*']]){
 assert(html.includes(section(base,a,b).trim()),'Divergence from 398: '+a);
}
// RC5 reuses the neutral 398 grid on low walls in both placement modes.
// Verify the entire branch including held lots, colour, dashes and edges.
const grid398=section(base,'if(editGrid==3){','   float grey=dot').trim();
const grid5=grid398.replace('        vec4 mark=texelFetch(lot31,tile,0);\n','')
 .replace('if(editGrid==3){',`vec4 mark=editGrid==1||editGrid==2?texelFetch(lot31,tile,0):vec4(0.);
      if(editGrid==3||(mark.r==1.&&mark.a==0.)){`);
assert(html.includes(grid5),'Unexpected change to the 398 placement grid');
assert(html.includes('if(t===WALL){pixels[at]=255;continue}\n          if(t!==FLOOR&&t!==DOOR)continue;'));
assert(html.includes('vec3 rgb=illuminate399(ink,blue,h);'));
assert(html.includes('return base*(1.+cold*vec3(.16,.37,.61)+heat*vec3(.78,.29,.063))+vec3(.063,.0235,0.)*heat;'));
assert(html.includes('if(active)model=GHArt399.sample(model,p.id,p.variant,t,kit);'));
console.log('V3 projection and lights match 398. Placement grid matches 398 with neutral low walls.');

// Run the game's own lossless decoder, provider and assets. Only the DOM's
// textContent accessor is stubbed for the embedded octet-stream scripts.
const payload=new Map(Array.from(html.matchAll(/<script type="application\/octet-stream" id="(gh394-\d+)">([^<]+)<\/script>/g),m=>[m[1],{textContent:m[2]}]));
assert(payload.size>10,'No asset bank');
const provider=new Function('document',[
 'let sharedOfficeStock39;',
 section(html,'function exhibitBanks39()','\n'),
 section(html,'function bytes398(text){','function modelCoords398('),
 'return (async()=>{',
 section(html,'function read39Mesh(raw){','})(read39Mesh,bank)})()'),
 '})(read39Mesh,bank)})();'
].join('\n'));
function runtime(s,updated){
 const rank=updated?'function materialFamily399(':'function stoneRank23(';
 return new Function([
 'const GHLux396={byName:{}};',
 section(s,rank,'function paint402('),
 section(s,'function roomAssetsV3(','function drawKit39('),
 'return {roomAssetsV3,stoneRank23'+(updated?',materialFamily399':'')+'};'
 ].join('\n'))();
}
const now=runtime(html,true),old=runtime(base,false);
const rooms=[null,'goblin','bats','spider','guard','ogre','nursery','armory','forge','junk','prison','lab','ossuary','gallery','graveyard','haunt','abyssgate','burrow','kiln','vivarium','court'];
const signatures=new Map(),plain=new Map();
let cases=0,triangles=0;
function buildMap(rk,lvl,heart,rt,x0,y0,dx,dy){
 const WW=30,WH=31,tiles=new Uint8Array(WW*WH),roomAt=new Int32Array(WW*WH).fill(-1);
 const x1=x0+dx-1,y1=y0+dy-1;
 const zone={id:0,kind:'room',dist:1,rk,rt,x0,y0,x1,y1,lvl};
 for(let y=y0-1;y<=y1+1;y++)for(let x=x0-1;x<=x1+1;x++){
   const k=x+WW*y;tiles[k]=x>=x0&&x<=x1&&y>=y0&&y<=y1?2:1;
   if(tiles[k]===2)roomAt[k]=0
 }
 return {WW,WH,tiles,roomAt,zones:[zone],doors:[],heart:{room:heart?0:-1,x:x0+Math.floor(dx/2),y:y0+Math.floor(dy/2)},signs:[],items:[],form39:{pieces39:{rooms:new Map(),accents:new Map(),offsets:new Map()}}};
}
function xyz(g,set){
 for(let j=0;j<g.v.length;j+=3)set.add([g.v[j],g.v[j+1],g.v[j+2]].map(n=>n.toFixed(3)).join('/'));
}
function retained(ref,got){let n=0;for(const x of ref)if(got.has(x))n++;return n/ref.size}
async function geometry(){
 const bank=await provider({getElementById:id=>payload.get(id)});
 const library=new Map();
 for(const heart of [false,true])for(const rk of rooms)for(let lvl=1;lvl<8;lvl++){
   const type=heart?'heart':now.materialFamily399(rk),rank=now.stoneRank23(lvl,type),key=type+'-'+rank;
   if(!library.has(key))library.set(key,await bank.rooms(type,rank));
   const lib=library.get(key);
   const shapes=[[11,12,5,5]];
   if(lvl===4)shapes.push([3,4,3,7],[9,9,7,3],[6,2,6,6]);
   for(const pos of shapes){
     const rt=pos[2]===5?[null,'ash','vertigo','fog'][lvl%4]:'vertigo';
     const args=[rk,lvl,heart,rt,...pos],map=buildMap(...args);
     if(heart&&!rk&&pos[2]===5){
       const ref=buildMap(...args),vertices=new Set();
       const {PassageKit,populate39}=old.roomAssetsV3(ref,lib,bank.kit);
       populate39(ref,name=>xyz(PassageKit.meshes[name],vertices),[],[]);
       plain.set(lvl,{vertices,lowest:1,neutral:1});
       signatures.set(lvl,new Map());
     }
     for(let round=0;round<2;round++){
       if(round)map.items.push({x:map.zones[0].x1,y:pos[1]});
       const {PassageKit,populate39}=now.roomAssetsV3(map,lib,bank.kit);
       const compare=heart&&!round&&pos[2]===5;
       const digest=compare?createHash('sha256'):null,points=new Set();
       let count=0;
       populate39(map,name=>{
         const g=PassageKit.meshes[name];
         assert(g&&g.t.length%4===0&&g.v.length%3===0,name);
         for(let j=0;j<g.v.length;j++)if(!Number.isFinite(g.v[j]))throw Error('Vertex '+name+' '+rk);
         for(let j=0;j<g.t.length;j++)if(g.t[j]<0||g.t[j]>=(j%4===3?PassageKit.m.length:g.v.length/3))throw Error('Triangle '+name+' '+rk);
         count+=g.t.length/4;
         if(compare){digest.update(new Float32Array(g.v));xyz(g,points)}
       },[],[]);
       assert(count>0);triangles+=count;cases++;
       if(compare){
          const seen=signatures.get(lvl),hash=digest.digest('hex');
          assert(!seen.has(hash),rk+' duplicates '+seen.get(hash)+' at rank '+lvl);
          seen.set(hash,rk);
          const ref=plain.get(lvl);
          if(!rk){
            ref.neutral=retained(ref.vertices,points);
            ref.core=points;
          }else ref.lowest=Math.min(ref.lowest,retained(ref.core,points));
       }
     }
   }
 }
 assert.equal(cases,840);
 for(const seen of signatures.values())assert.equal(seen.size,21);
 for(const r of plain.values()){
   assert(r.neutral>.89,'Heart 398 structure');
   assert(r.lowest>.90,'Heart 399 specialization structure');
 }
 console.log({cases,triangles,distinctHearts:signatures.size*20,assets:library.size,
  retainedAgainst398:[...plain.values()].map(q=>Math.round(q.neutral*100)),
  minimumAgainst399:[...plain.values()].map(q=>Math.round(q.lowest*100))});
}
async function browserChecks(){
 const {chromium}=require(process.env.PW_MODULE||'playwright');
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,headless:true,args:['--enable-unsafe-swiftshader','--mute-audio']});
 try{
   const p=await b.newPage({viewport:{width:1170,height:890}});
   const errors=[];
   p.on('pageerror',err=>errors.push(err.message));
   await p.route(/^https?:/,r=>r.abort());
   await p.goto(pathToFileURL(file).href);
   const result=await p.evaluate(async()=>{
     const ids=['hound','salamander','toad','homunculus','armadillo','scribe','charcoal','badger','banshee','vulture','drummer'];
     const c=document.createElement('canvas');c.width=192;c.height=148;
     const g=c.getContext('2d',{willReadFrequently:true});
     let poses=0,states=0;
     for(const id of ids)for(let j=0;j<4;j++)for(const action of ['walk','attack','idle','hurt','fall']){
        const phases=action==='attack'?21:5;
        for(let i=0;i<phases;i++){
          g.clearRect(0,0,192,148);
          const res=GHCast39.draw(g,{type:id,lvl:Math.min(3,j+1),branch:j===3?'B':'A'},96,126,{pose:action,time:i/12,face:i%2?1:-1,progress:i/(phases-1),hit:true});
          if(!res||action==='idle'&&!g.getImageData(0,0,192,148).data.some(v=>v))throw Error('Missing actor '+id);
          poses++;
        }
     }
     const types=Object.keys(GHArt399.slots),layer=Place39.create({load:()=>{throw Error('Unexpected base load')}});
     const items=types.map((type,i)=>({x:i+1,y:2,type,lvl:3,branch:'B'}));
     const snapshot=await layer.prepare({fl:{items,phase:'raid',time:4},WW:32,WH:6});
     for(const id of types){
       const kit=GHArt399.kit(id),counts=new Set();
       for(const suffix of ['I','II','IIIA','IIIB'])for(let j=0;j<=12;j++){
         const pose=GHArt399.sample(kit.models[id+'-'+suffix],id,suffix,j/12,kit);
         let count=0,a=Infinity,b=-Infinity;
         for(const {v,t} of Object.values(pose)){
           if(!v.length||v.length%3||!t.length||t.length%4)throw Error('Missing mesh '+id);
           for(let i=0;i<v.length;i++){
             if(!Number.isFinite(v[i]))throw Error('Coordinate '+id);
             if(i%3===2){a=Math.min(a,v[i]);b=Math.max(b,v[i])}
           }
           for(let i=0;i<t.length;i++)if(t[i]<0||t[i]>=(i%4===3?kit.m.length:v.length/3))throw Error('Facet '+id);
           count+=t.length/4;
         }
         if(!count||!(b>a))throw Error('Flat mesh '+id);
         if(!j)counts.add(count);
         states++;
       }
       if(!['purse','forgery'].includes(id)&&counts.size!==4)throw Error('Repeated grade '+id);
     }
     return {poses,states,active:snapshot.list.length,ignored:snapshot.ignored};
   });
   assert.deepEqual(errors,[]);
   assert.equal(result.poses,1804);assert.equal(result.states,1144);
   assert.equal(result.active,22);assert.deepEqual(result.ignored,[]);
   console.log(result);
 }finally{await b.close()}
}
void (async()=>{
 if(!process.argv.includes('--no-room'))await geometry();
 if(!process.argv.includes('--no-browser'))await browserChecks();
 console.log('Room and model checks passed in '+(Date.now()-t0)+'ms');
})().catch(err=>{console.error(err);process.exitCode=1});
