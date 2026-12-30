
'use strict';
// Compile the V8 attack recipes into typed, checkpointable events. Closures
// stay in the code, only ids, targets and numerical snapshots go in the raid.
module.exports=({put,get,set,before,after,range})=>{
 put("Object.defineProperty(target,'bShield399',{value:{health,until:fl.time+seconds,owner},writable:true,configurable:true});", "target.bShield399={health,until:fl.time+seconds,owner};");
 put("if(z.fn(t))keep.push(z)","if(resolve399(it,z))keep.push(z)");
 put("h.simSeal.voluntary(h)","h.nx!==null&&!h.sliding&&h.simPulledAt!==fl.time");
 put("h.simSeal.pay(h);h.simSeal=null","resolve399(it,h.simSeal);h.simSeal=null");
 put("const c=h.simInk;h.simInk=null;c.pay(h)","const c=h.simInk;h.simInk=null;if(c.it)resolve399(c.it,c)");
 before(" function fire399(it,list,pw,cpow,D,cdBase){",`
 function resolve399(it,job){
    if(!job||!it||it.type!==job.type)return false;
    return fire399(it,[],job.pw,job.cpow,job.D,0,job)
 }
 `);
 put('function fire399(it,list,pw,cpow,D,cdBase){','function fire399(it,list,pw,cpow,D,cdBase,job){');
 put("const k=it.sim399,t=fl.time,up=ii(it);const bb=labB399(it);const trait399=inKind(it)||(it.lvl>=3&&it.branch!=='B');","const k=it.type,t=job?.t??fl.time,up=job?.up??ii(it),bb=job?.bb??labB399(it),trait399=job?.trait399??t3(it);");
 put("arm398(it).cd=cd[k]*cdBase/ITEMS[it.type].cd;it.anim=.4;plus(it,'simFires');","if(!job){arm398(it).cd=cd[k]*cdBase/ITEMS[it.type].cd;it.anim=.4;plus(it,'simFires')}");
 put("const later=(sec,fn)=>(it.simQ??=[]).push({time:t+sec,fn});",`const snapshot=(event,extras)=>({type:k,t,event,pw,cpow,D,up,bb,trait399,...extras});
  const later=(sec,event,extras)=>(it.simQ??=[]).push({...snapshot(event,extras),time:t+sec});`);
 const captures={harpoon:'last',press:'',knocker:'a',briar:'a,travel',stocks:'h',hive:'bee',maw:'a',grate:'hit',ampoule:'h',still:'h,x,y',inkwell:'a',brand:'h'};
 // Shared mutable state of the three strikes belongs to one hive volley.
 const hiveStart=get().indexOf('let first399=null,count399=0,stung=false;const sting=()=>{');
 const hiveEnd=get().indexOf('   }break;',hiveStart);
 if(hiveStart<0||hiveEnd<0)throw Error('Missing swarm');
 const hive=get().slice(hiveStart,hiveEnd);
 const helper=hive.slice(hive.indexOf('const sting='),hive.indexOf('\n')).replaceAll(/\b(first399|count399|stung)\b/g,'bee.$1').replace('const sting=()=>','const sting=bee=>');
 set(get().slice(0,hiveStart)+`const bee={first399:null,count399:0,stung:false,active:true};
    if(sting(bee))for(const dt of [.35,.7])later(dt,()=>{if(bee.active){bee.active=sting(bee);if(bee.active)extra()}})
`+get().slice(hiveEnd));
 const begin=get().indexOf('  switch(k){',get().indexOf('function fire399('));
 const end=get().indexOf('  return deferred+',begin);
 const blocks=get().slice(begin,end).split(/(?=   case ')/),actions=[];
 const cases=blocks.map(block=>{
  if(!block.includes('later('))return block;
  const id=block.match(/case '(\w+)'/)[1];
  if(!Object.hasOwn(captures,id))throw Error('Missing capture '+id);
  let count=0;
  let next=block.replace(/later\(([^,]+),(?:\(\)|now)=>\{([\s\S]*?)\}\)(?=;|\n)/g,(_,sec,body)=>{
    const event=id+(++count);
    actions.push(`case '${event}':{${body}}return false;`);
    return `later(${sec},'${event}',{${captures[id]}})`;
  });
  if(next.includes('=>{if(ready(h)&&!statusOn')||!count)throw Error('Missing callback '+id);
  if(id==='inkwell'){
   const i=next.indexOf('a.simInk={until:t+4,pay:h=>{'),j=next.indexOf('}}}break;',i);
   if(i<0||j<0)throw Error('Ink');
   actions.push(`case 'ink':{${next.slice(i+'a.simInk={until:t+4,pay:h=>{'.length,j)}}return false;`);
   next=next.slice(0,i)+`a.simInk={until:t+4,it,...snapshot('ink',{h:a})}}break;\n`;
  }
  if(id==='brand'){
   const i=next.indexOf("h.simSeal={it,door"),j=next.indexOf('pay:v=>{',i),k=next.indexOf('}};deferred++',j);
   if(i<0||j<0||k<0)throw Error('Brand');
   actions.push(`case 'toll':{const v=h;${next.slice(j+'pay:v=>{'.length,k)}}return false;`);
   next=next.slice(0,i)+`h.simSeal={it,door,until:t+(up?6:5),...snapshot('toll',{h})};deferred++\n   }break;\n`;
  }
  return next;
 });
 if(actions.length!==19)throw Error('Unexpected queued events '+actions.length+' '+actions.map(x=>x.slice(0,19)).join(' '));
 set(get().slice(0,begin)+`  ${helper}
  if(job){
    const {event,last,a,h,travel,hit,x,y,bee}=job,now=fl.time;
    switch(event){\n    ${actions.join('\n    ')}\n    }
    return false;
  }
`+cases.join('')+get().slice(end));
};

