
'use strict';
const data=require('../data.json');
function voices399(rows){
  const pair=(a,b)=>a<b?a+'/'+b:b+'/'+a;
  const den=new Map(),react=new Map(),calls=new Map();
  function add(map,k,q){
    if(!map.has(k))map.set(k,[]);
    map.get(k).push(q)
  }
  for(const q of rows){
    if(!PL&&q.en){
      timePair39.remember(q.key,q.lines.join('|'),q.en.join('|'));
      if(q.kind==='fight')timePair39.combat.set(q.key,q.lines);
      q.lines=L(q.lines,q.en)
    }else if(!PL)continue;
    if(q.kind==='fight'){
      const monster=MONSTERS[q.a]?q.a:q.b;
      (ydCombatLines38['mob.'+monster]??=[]).push({key:q.key,lines:q.lines,reverse399:monster!==q.a})
    }else if(q.kind==='den')add(den,pair(q.a,q.b),q);
    else for(const t of q.targets)add(q.kind==='heroes'?calls:react,t,q)
  }
  Object.assign(DEN_BODY,{charcoal:'heavy',scribe:'watch',armadillo:'heavy',toad:'nimble',badger:'hunt',salamander:'hunt',banshee:'haunt',vulture:'hunt',homunculus:'heavy',drummer:'watch'});
  const fresh=q=>run.seen38?.[q.key]==null&&!q.lines.some(x=>run.spoken38?.includes(timePair39.get(x)));
  function select(pool){
    if(!pool)return;
    const list=pool.filter(fresh);
    if(!list.length)return;
    let choice=null,weight=-1;
    for(const entry of list){
      const w=ydVariety38(entry.key)/(1+(run.exposure38?.[entry.key]||0));
      if(w>weight){choice=entry;weight=w}
    }
    return choice
  }
  function speak(first,second,peace){
    if(run.tutorial)return false;
    const q=select(den.get(pair(first.type,second.type))?.filter(t=>peace||!t.calm));
    if(!q)return false;
    const [a,b]=first.type===q.a?[first,second]:[second,first];
    const ok=ydScene38({a,b,key:q.key,kind:'den',calm:q.calm,title:a.denName+' · '+b.denName,lines:q.lines.slice(),icon:'✦'});
    if(ok)(run.seen38??={})[q.key]=run.wave;
    return ok
  }
  function cue(id,h,event){
    if(!h||!HEROES[h.type]||h.dead||h.fled||h.gone||h.hp<=0||run.tutorial||!fl.gateOpen||fl.ending!=null||fl.scene38||fl.time<fl.breath38||fl.v8SpeechAt>fl.time||hushAt(h)||h.bubble?.until>fl.time)return;
    if(!react.has(id)&&!calls.has(id))return;
    if((fl.v8Tried399??={})[id]>fl.time)return;
    fl.v8Tried399[id]=fl.time+2.5;
    const mate=alive().find(v=>v!==h&&v.room===h.room&&!v.fleeing&&!hushAt(v)&&!caged(v)&&v.hp>0&&!(v.bubble?.until>fl.time));
    const q=select(calls.get(id)?.filter(x=>x.lines.length<=1||mate))||select(react.get(id));
    if(!q)return;
    const b=q.lines.length>1?mate:undefined;
    const ok=ydScene38({a:h,b,key:q.key,kind:'party',title:denHeroName(h)+(b?' · '+denHeroName(b):''),lines:q.lines.slice(),icon:'!',calm:false});
    if(ok){fl.v8SpeechAt=fl.time+(b?6:4.5);(run.seen38??={})[q.key]=run.wave}
  }
  return {speak,cue}
}
module.exports=({before,after,fix})=>{
 const calls=data.lines14.map(({key,kind,a,b,targets,lines,calm})=>({key,kind,a,b,targets,lines,calm,en:require('./english.cjs').voice({key,lines})}));
 if(calls.length!==1279||new Set(calls.map(x=>x.key)).size!==calls.length)throw Error('Missing or duplicate 399 dialogue');
 before("  function ydCombatPair38(m,h){",`  const chatter399=(${voices399.toString()})(${JSON.stringify(calls)});\n`);
 before('        const list=denScenePool(a,b,mixed,false);',`        if(!mixed&&chatter399.speak(a,b,calm)){fl.denTalk38=fl.time+(inBattle?5:8);break}\n`);
 
 fix("const who=s.i%2?s.b:s.a,t=s.lines[s.i],mon=MONSTERS[who?.type];","const who=(s.i%2)!==Number(!!s.reverse399)?s.b:s.a,t=s.lines[s.i],mon=MONSTERS[who?.type];");
 after("const talk=fl.banter38={a:m,b:h,kind:'mixed',key:row.key,i:0,lines:row.lines.slice(),","reverse399:!!row.reverse399,");
 fix("      m.bubble.combat38=true;", "      if((talk.reverse399?h:m).bubble)(talk.reverse399?h:m).bubble.combat38=true;");
 fix("      h.bubble.combat38=true;", "      if((s.reverse399?m:h).bubble)(s.reverse399?m:h).bubble.combat38=true;");
};
