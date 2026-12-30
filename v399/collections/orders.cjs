
'use strict';
const data=require('../data.json');
const rows=data.orders.items;
const nums=t=>(t.match(/\d+/g)||[]).map(Number);
const compact=x=>({en:require('./english.cjs').order(rows.filter(y=>y.period!=='W').indexOf(x.period==='W'?rows.find(y=>y.period==='D'&&y.name===x.name):x)),idx:rows.filter(y=>y.period!=='W').indexOf(x),id:x.id,name:x.name,desc:x.goal,targets:x.targets,goals:nums(x.threshold.split('·').pop()),coins:nums(x.reward)});
function periodic(){
  const q=rows.filter(x=>x.period==='D').map(compact),w=rows.filter(x=>x.period==='W').map(compact);
  if(q.length!==120||q.length!==w.length)throw Error('Incomplete period table');
  q.forEach((v,i)=>{
    const y=w[i];
    if(y.name!==v.name||v.coins[0]*3!==y.coins[0])throw Error('Board mismatch '+i);
    if(y.goals.some((g,n)=>g!==Math.ceil(y.goals[0]*(4+n)/4)))throw Error('Tier mismatch '+i);
    v.weekly=y.goals[0];v.rank=v.targets.map(t=>data.p[t]?.r);
  });
  return q
}
function career(){
  const q=rows.filter(x=>x.period==='C').map(compact);
  if(q.length!==94)throw Error('Missing career goals');
  let total=0,n=0;
  q.forEach((v,i)=>{
    if(v.goals.length===4)v.coins=[1,1,2,3];
    if(v.coins.length!==v.goals.length)throw Error('Missing threshold '+v.id);
    v.coins.forEach(c=>{total+=c;n++});
    const p=data.p[v.targets[0]];
    v.group=v.targets.length>1?'combos':p?.kind==='M'?'monsters':p?.kind==='T'?'traps':p?.r===9?'supplies':p?'rooms':'defense';
  });
  if(n!==208||total!==528)throw Error('Invalid career balance '+n+' payouts '+total+' crowns');
  return q
}
function register399(rotating,permanent){
  for(const row of rotating.concat(permanent)){
    row.name=L(row.name,row.en[0]);row.desc=L(row.desc,row.en[1]);
  }
  function enabled(i,{owned,bestWave},demo){
    if(demo)return false;
    const knows=t=>owned.includes(t),one=k=>k.split(' ').some(knows);
    if(i>1&&!(bestWave>=2))return false;
    const row=rotating[i],ts=row.targets;i=row.idx;
    switch(i){
      case 2:return one('alarmplate gate cage trapdoor stocks brand')&&one('spikes arrows harpoon press');
      case 3:return knows('fire')&&one('bellows salamander charcoal');
      case 4:return one('toad homunculus');
      case 6:return one('leeches hive');
      case 8:return knows('maw')&&owned.some(t=>MONSTERS[t]);
      case 9:return knows('scale')&&knows('loot')||knows('scribe')&&knows('lpotion');
      
      case 61:return knows('stormjar')&&knows('flood')&&owned.some(t=>t!=='stormjar'&&TRAPS[t]);
      case 70:case 80:case 71:case 88:return knows(ts[0])&&owned.some(t=>t!==ts[0]&&MONSTERS[t]);
      case 83:return knows('warlord')&&one('goblin ogre archer bridgetroll sapper drummer bellkeeper');
      case 101:return knows('crate')&&one('powder mimic musicbox');
      case 102:case 110:return knows(ts[0])&&owned.some(t=>t!==ts[0]&&TRAPS[t]);
      case 112:return knows(ts[0])&&one('miasma ampoule toad spider');
      case 24:case 59:return knows('still')&&one('flood toad');
      case 32:return knows('drummer')&&one('goblin ogre archer bridgetroll sapper warlord bellkeeper');
      case 116:return knows(ts[0])&&owned.filter(t=>KIND_OF[t]===ts[0].slice(2)).length>=2;
      case 114:return knows(ts[0])&&one('bats rats');
      case 117:return knows(ts[0])&&one('flood miasma frostbreath');
      case 118:return knows(ts[0])&&one('bones coffin censer');
      case 37:case 38:case 39:case 40:case 115:case 119:case 120:case 121:return knows(ts[0])&&owned.some(t=>KIND_OF[t]===ts[0].slice(2));
      case 54:return knows('wick')&&one('fire salamander slaggolem tar');
    }
    return ts.every(knows)
  }
  function board(){
    return rotating.map((q,i)=>[q.id,q.name,q.desc,q.goals[0],q.weekly,q.coins[0],()=>score399(q.idx), (p,d)=>enabled(i,p,d)]);
  }
  function career(jobs){
    for(const [j,q] of permanent.entries()){
      const idx=q.idx;
      q.goals.forEach((goal,k)=>{
        const id='c_'+q.id+(q.goals.length===1?'':'_'+(k+1)),name=q.name+(q.goals.length===1?'':' '+['I','II','III','IV'][k]);
        const reward=q.coins[k],difficulty=q.goals.length===1?Math.max(1,Math.min(4,Math.ceil(reward/2))):k+1;
        jobs.push({id,group:q.group,goal,reward,name,desc:q.desc,count:()=>score399(idx),best:idx===176,full:true,difficulty,ruby:false,fractional:true})
      })
    }
  }
  const byID=new Map(rotating.map(x=>[x.id,x]));
  function priority(ids,p,kind,seed){
    const generic=[],families=new Map(),legacy=[];
    function random(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed*n/4294967296)}
    const used=new Set();
    function rank(t){return FAMILY_OF[t]??(KINDS[t]?'halls':ROOMTYPES[t]?'climates':'objects')}
    for(const period of ['daily','weekly'])for(const q of p[period]?.slots||[]){
      const ts=byID.get(q.id)?.targets||[];ts.forEach(t=>used.add(rank(t)));
    }
    for(const id of ids){
      const ts=byID.get(id)?.targets;
      if(!ts){
        if(!YD_JOBS.get(id).eligible)generic.push(id);else legacy.push(id);
        continue
      }
      if(!ts.length){generic.push(id);continue}
      const targets=ts.filter(t=>p.owned.includes(t));
      const t=targets[random(targets.length)];
      if(!t)continue;
      const key=rank(t);
      if(!families.has(key))families.set(key,new Map());
      const g=families.get(key);if(!g.has(t))g.set(t,[]);g.get(t).push(id)
    }
    if(legacy.length)families.set('legacy',new Map([['legacy',legacy]]));
    const hasGeneral=p[kind]?.slots?.some(q=>!byID.has(q.id)&&!YD_JOBS.get(q.id)?.eligible);
    const ordered=hasGeneral?[]:generic.splice(0,1);
    while(families.size){
      const keys=[...families.keys()],fresh=keys.filter(k=>!used.has(k));
      const pool=fresh.length?fresh:keys,k=pool[random(pool.length)],g=families.get(k);
      const project=[...g.keys()][random(g.size)],candidates=g.get(project);
      ordered.push(candidates.shift());used.add(k);
      if(!candidates.length)g.delete(project);
      if(!g.size)families.delete(k);
    }
    return ordered.concat(generic)
  }
  return {board,career,priority}
}
module.exports=({before,after,fix})=>{
  // A weekly bonus is one per calendar week, even after changing the set.
  before("    ydRotateBoards(next);\n    let coins=0,rubies=0,count=0;",`    if(only?.id==='ruby'&&only.period===ydPeriod('weekly',p.weekly.day,p.weekly.round)&&Math.floor(Date.now()/YD_DAY)>=p.weekly.day+7)
      only={...only,period:ydPeriod('weekly',p.weekly.day)};
`);
  before('  const YD_CAREER = (()=>{',`  const additions399=(${register399.toString()})(${JSON.stringify(periodic())},${JSON.stringify(career())});\n`);
  before('    return jobs;\n  })();\n\n  function ydReadCareer','    additions399.career(jobs);\n');
  before('    ...ydExtraContracts()','    ...additions399.board(),\n');
  fix('    return ids;\n  }\n  // Store only the identities of completed rewards','    return additions399.priority(ids,p,kind,seed);\n  }\n  // Store only the identities of completed rewards');
};
module.exports.periodic=periodic;
module.exports.career=career;




