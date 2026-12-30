
'use strict';
const fs=require('fs'),path=require('path');
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8');

module.exports=function addV8Models(html){
  const patch=(source,code)=>{
    const i=html.indexOf(source);
    if(i===-1)throw Error('Missing 0.39.8 art hook: '+source.slice(0,98));
    html=html.slice(0,i)+code+html.slice(i+source.length);
  };
  const after=(s,v)=>patch(s,s+'\n'+v+'\n'),before=(s,v)=>patch(s,'\n'+v+'\n'+s);
  // Real combat, inspection, memorials and office visitors all resolve the
  // same actor and tier. Keep GHCast's own clocks and simulation cues.
  before('const tools39=Object.fromEntries(roster.files.map',read('creatures.js'));
  before('const bosses39=new Map(roster.bosses.map','Object.assign(tools39,V8creatures399.actors);');
  before('function note39(actor,kind,time,count){','Object.assign(nominal39,V8creatures399.dimensions);');
  after("const knell39={",`salamander:[.19,.47],toad:[.21,.55],homunculus:[.37,.68],armadillo:[.18,.52],scribe:[.24,.63],charcoal:[.39,.68],badger:[.16,.45],banshee:[.19,.79],vulture:[.17,.65],drummer:[.22,.62],`);
  before("case 'goblin': // slips, flings the keyring",`case 'salamander': case 'charcoal':case 'scribe':
      x=-13*f(.1,q);roll=-1.24*f(p,q)+.15*crash;debris(q-.14,9,24,16,12,s.id==='scribe'?scarlet:ember);break;
   case 'banshee':case 'vulture':
      y=-9*j;roll=-1.21*f(p,q);x=-16*j;debris(.36,12,24,23,22,s.id==='banshee'?cyan:bone);break;
   case 'toad':case 'homunculus':
      y=-6*wave(p,q);roll=-1.33*f(p,q)+.29*crash;debris(q-.21,11,30,15,12,mint);break;
   case 'drummer':case 'badger':case 'armadillo':
      x=-12*f(.05,q);roll=-1.29*f(p,q)+.166*crash;debris(q-.136,6,25,11,13,s.id==='drummer'?gold:'#865748');break;`);
  before("const exhibits39=(function officeExhibits39(groups,gallery,actors,shell){",read('fixtures.js'));
  before("const all=Object.freeze(Object.keys(PlaceRegistry39));",'Object.assign(PlaceRegistry39,GHArt399.registry);');
  before('const p=Promise.resolve().then(()=>options.load(group)).then(unpack)',`if(group.startsWith("trap-v8-")){
     const pack=GHArt399.kit(group.slice(8));
     if(!pack)throw Error('Missing V8 item '+group);
     loaded.set(group,pack);return pack
  }`);
  patch("const pack={m:kit.m,models};loaded.set(group,pack);return pack","const pack=GHArt399.extend({m:kit.m,models});loaded.set(group,pack);return pack");
  // Only transient vertices go to the streamed buffer. Frozen components
  // retain the same keys as the base scene, including the native boulder.
  before("const base=modelPose(p),mount=p.mount39,m=mount?.m;",`if(active)model=GHArt399.sample(model,p.id,p.variant,t,kit);`);
  patch("submit(api,p,piece,kit,base,animate(parent,r,k),profile);","submit(api,p,piece,kit,base,animate(parent,r,k),profile,!!piece.k);");
  patch("const model=kit.models[spec.id+'-'+variant];if(!model)throw Error('Missing '","let model=kit.models[spec.id+'-'+variant];if(!model)throw Error('Missing '");
  before("if(e&&!known39){","if(firing)model=GHArt399.sample(model,p.id,variant,t,kit);");
  // Nonlinear folding follows the old wall motor. Distinct seats and emission
  // sockets keep the wall footprint unchanged when the camera drops to 30°.
  after('const schema={\n   arrows:[.005,.728,.66,.28,0,-.311,.729],',`
    hive:[.09,.69,.66,1.08,0,-.218,.71],bellows:[.046,.66,.7,.62,0,-.416,.62],
    harpoon:[.038,.69,.68,.59,0,-.389,.71],brand:[.083,.69,.67,1.06,0,-.251,.714],
    wick:[.078,.72,.69,.86,0,-.213,.789],ampoule:[.046,.622,.74,.92,0,-.204,.547],
    sling:[.061,.692,.68,.83,0,-.24,.767],chalice:[.063,.68,.73,.75,0,-.201,.899],`);
  after('const down=new Map();\n function shape39(id,h){',`if(!seat[id]&&Object.hasOwn(schema,id))seat[id]=[.03,.39];`);
  // Curated display cases are generated from the same three-dimensional
  // pieces as the dungeon, with the original middle rank case for guests.
  before("return id.startsWith('k_')?id.slice(2)+'-1':sample6[id]?.[0]||groups[id]",`if(Object.hasOwn(GHArt399.slots,id)||['r_ash','r_vertigo','k_kiln'].includes(id))return null;
     if(['k_burrow','k_court','k_vivarium'].includes(id))return ({k_burrow:'ogre-1',k_court:'gallery-1',k_vivarium:'lab-1'})[id];`);
  after('const ids=exhibits(data.id),spec={};',`for(const id of ids){const sample=GHArt399.specimen(id);if(sample)spec[id]=sample}`);
  before('const polished6=new Map(),pewter6=new Map();',`plans[10]=[[-1.631,-1.647],[0,-2.059],[1.631,-1.647],[-2.405,.08],[-.794,.08],[.794,.08],[2.405,.08],[-1.612,1.64],[0,2.035],[1.612,1.64]];`);
  // The added gallery uses the prison material stock. Its octagonal rear
  // alcove, gates, anchors, display contents and colour scheme are independent.
  patch('const code=officeMeshData39(id);', "const code=officeMeshData39(id==='cells'?'iron':id);");
  before("if(mesh.id!==id||!Array.isArray(mesh.parts)", "if(id==='cells'&&mesh.id==='iron')mesh.id=id;");
  before("iron:[.64,.86,.89,.16,'y',.18,2.38,.69,'bars'],", "cells:[.96,.97,.99,.14,'x',.06,2.37,1.02,'bars'],");
  before('steel:[1.29,1.08],iron:[1.114,1.22]',"cells:[1.27,1.16],");
  before("iron:['stockade','zębaty dziedziniec',10,",`cells:['stockade','galeria narzędzi kaźni',-9,
     [[-4.29,-.31],[-4.29,-2.02],[-3.01,-3.04],[-1.39,-3.04],[-.96,-3.94],[.96,-3.94],[1.39,-3.04],[3.01,-3.04],[4.29,-2.02],[4.29,-.31]],
     [[4.29,1.62],[3.27,2.24],[1.91,2.24],[1.34,3.54],[-1.34,3.54],[-1.91,2.24],[-3.27,2.24],[-4.29,1.62]]],`);
  before('steel:0xb04c35,iron:0x526fa1,alchemy:0x208771,','cells:0xac5543,');
  before("iron:[[-3.418,-1.48,'crate'],[3.323,-1.308,'barrel']],","cells:[[-3.42,-1.32,'bone'],[3.41,-1.24,'coals']],");
  before("steel:[3.53,1.128,1.36,'tools'],iron:","cells:[3.32,1.128,1.12,'tools'],");
  before("iron:{1:'keys',2:'flame',3:'traps',4:'coals',5:'cold',6:'chain'},", "cells:{0:'keys',1:'traps',2:'chain',3:'cold',4:'coals',5:'flame',6:'chain',7:'traps',8:'keys'},");
  patch("armory:{0:'light',1:'arms',2:'shield',3:'cold',4:'armour',6:'light'},","armory:{0:'flame',1:'tools',2:'grind',3:'forge',4:'coals',6:'light'},");
  after('for(const [i,project] of ids.entries()){\n      const [u,v]=spots[i],mid=abs(v)<.6,own=ranks[project]>0;',`const den=GHCast39.monster(project);`);
  patch("scale=roomScale*(id==='green'?1:ids.length>=8?.952:1)","scale=roomScale*(ids.length===10?.857:id==='green'?1:ids.length>=8?.952:1)");
  // Retain original room geometry keys in save files and map labels. Only
  // the source library is shared with the closest masonry family.
  before('function stoneRank23(level,family){',`function materialFamily399(id){return ({burrow:'ogre',kiln:'organ',vivarium:'lab',court:'gallery'})[id]||id||'toll'}`);
  for(const [a,b] of [['r','map'],['r','fl'],['z','PassageMap']]){
    const anchor=`${a}.id===${b}.heart.room?'heart':${a}.rk||'toll'`;
    patch(anchor,`${a}.id===${b}.heart.room?'heart':materialFamily399(${a}.rk)`);
  }
  after('async function rooms(id,rank=1){\n    const name=id+\'-\'+rank;',`if(id==='organ')return {[name]:{model:{v:new Float64Array(),t:new Uint32Array(),lights:[],top:0},m:[],sections:[],windows:[]}};`);
  const inlay399=html.includes(' first399??=G.t.length;\n ornament39.border();');
  const prepare399=s=>!inlay399?s:s
    .replace(' const unit=min(1,rx/2.5,ry/2.5);\n if(burrow39',' const unit=min(1,rx/2.5,ry/2.5);\n let first399;\n if(burrow39')
    .replace(/^ \}\n ornament39\.border\(\);/,' }\n first399??=G.t.length;\n ornament39.border();')
    .replace('\n\n ornament39.border();if(guest8)guest8.border();\n // Permanent imprints','\n\n first399??=G.t.length;\n ornament39.border();if(guest8)guest8.border();\n // Permanent imprints');
  for(const [src,change] of require('./sculpture.json'))patch(prepare399(src),prepare399(change));
  patch("const id=zone.id,at=id===map.heart.room?'heart':zone.rk||'toll';",
    `const id=zone.id,at=id===map.heart.room?'heart':materialFamily399(zone.rk);
    const graft399=at==='heart'&&zone.rk&&zone.rk!=='toll'?zone.rk:null;
    const motif399=at==='heart'?'ll':zone.rk||'toll';`);
  patch("const family8=at==='heart'&&Object.hasOwn(recipes,zone.rk)&&zone.rk!=='heart'?zone.rk:null;","const family8=null;");
  const i=html.indexOf('function roomAssetsV3('),j=html.indexOf('function drawKit39(',i);
  if(i<0||j<=i)throw Error('Room geometry order');
  const rooms=html.slice(i,j).replaceAll('map.graft25','graft399').replaceAll('map.motif23','motif399').replaceAll('map.old23','false').replaceAll('map.previous26','false');
  html=html.slice(0,i)+rooms+html.slice(j);
  patch("const bank=pieces39&&(pieces39.stories4??=new Map());","const bank=!graft399&&pieces39&&(pieces39.stories4??=new Map());");
  patch('let parts=bank?.get(key);','let parts=bank?bank.get(key+\'/\'+motif399):null;');
  patch('if(!reuse395&&!parts){','if((!reuse395||graft399)&&!parts){');
  patch('if(bank&&bank.size<32)bank.set(key,parts)','if(bank&&bank.size<32)bank.set(key+\'/\'+motif399,parts)');
  before('// Make the side relief in the same frame','if(reuse395)return;');
  patch('const start=j?6.23:4.021,len=j?1.616:1.858;',`const span399=(sideWall?ry:rx)*.4;
      const start=(sideWall?zone.y0:zone.x0)+(j?3.23:1.021)*span399,len=(j?1.616:1.858)*span399;`);
  patch('if(!dest||dest.profile4||dest.top<.5||b>7)continue;','if(!dest||dest.profile4||dest.top<.5||b>(sideWall?zone.y1:zone.x1)||doorBuffer.has(k)||seat398(k))continue;');
  patch('const u=right?cx+shift:cx-2.038,w=right?cy-2.038:cy+shift;',`const u=right?cx+rx-.498:cx-rx+.462,w=right?cy-ry+.462:cy+ry-.512;
    if(min(rx,ry)<1.5||key(u,w)===key(map.heart.x,map.heart.y))continue;`);
  patch('block(0,0,-.12,5,5,.122,stone);','block(0,0,-.12,2*rx,2*ry,.122,stone);');
  patch('for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){\n      const d=max(abs(i),abs(j));','for(let i=.5-rx;i<rx;i++)for(let j=.5-ry;j<ry;j++){\n      const d=max(abs(i),abs(j));');
  patch("if(!family8&&at!=='heart'&&at!=='toll'){","if(!family8&&at!=='heart'&&at!=='toll'&&['burrow','court','vivarium','kiln'].includes(motif399)&&min(rx,ry)>=2.5){");
  patch("const dust=zone.rt==='r_ash',v=zone.rt==='r_vertigo';","const dust=zone.rt==='ash',v=zone.rt==='vertigo';");
  patch('x=1.89*c,y=1.89*s;', 'x=1.89*c*unit,y=1.89*s*unit;');
  patch("if(zone.rt){\n   const f=zone.rt,x=rx*.37","if(zone.rt&&zone.rt!=='ash'&&zone.rt!=='vertigo'){\n   const f=zone.rt,x=rx*.37");
  // Hue and motion share V3's existing weather stream. No new lights or
  // image passes. The software renderer also uses the same floor occlusion.
  patch("const shades={fog:[173,184,184,96]",`const shades={ash:[202,143,97,36],vertigo:[165,102,197,39],gears:[182,107,39,26],haven:[218,173,116,27],fog:[173,184,184,96]`);
  before("const phase=seed+now*.36,drop=(phase-Math.floor(phase)),f=rt==='ice'?1-drop:drop;",`if(rt==='ash'||rt==='vertigo'){
        const dust=rt==='ash',a=seed*.5789+now*(dust?.31:.49),f=a-Math.floor(a),q=6.283*a;
        if(dust)write(x+.197*Math.sin(q),y+.173*Math.cos(q),1.46-1.304*f,Math.max(1.7,k*.064),.86,.641,.396,.61*Math.sin(Math.PI*f));
        else for(let j=0;j<3;j++)write(x+.228*Math.sin(q-j*.245),y+.228*Math.cos(q-j*.245),.21+.487*f,Math.max(1.5,k*.062),.716,.434,.87,(.569-j*.136)*Math.sin(Math.PI*f));
        continue
      }`);
  patch("const veil={swamp:'#29462364'","const veil={ash:'#7e4f3627',vertigo:'#7335802c',swamp:'#29462364'");
  after("ctx.globalAlpha=front?e*.81:.8;",`if(key==='ash'){mark(x+3*sin(an+u*tau),y,2,1,front?'#deb485a5':'#9b795991');continue}
    if(key==='vertigo'){if(!front&&i<7)arc(x,y,7+7*u,4+4*u,'#cd85e884',an+t,an+t+4.23);else if(front&&!(i%2))mark(x,y,1,1,'#e7bbf0a3');continue}`);
  return require('./gesture.cjs')(require('./events.cjs')(html));
};
