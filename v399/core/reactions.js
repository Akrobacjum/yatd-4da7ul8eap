
  // A reaction belongs to its target and family for the entire wave.
  // Mixing and rebuilding do not reset either cooldowns or paid awards.
  const REACTIONS399={
    mech:{power:58,fear:22,echo:14,grow:.18,yield:2,repeat:6,carrier:1.5,late:{wave:5,yield:2.5,repeat:5,carrier:1.75,cap:3}},
    cells:{power:95,echo:27,grow:.15,yield:4,repeat:5,carrier:1.75,cap:3,late:{wave:6,power:120,echo:36,carrier:2},relay:{start:1,ranks:0,hit:155,slow:3,fear:50}},
    fire:{power:40,fear:16,echo:10,grow:.14,yield:1.75,late:{wave:4,power:46,yield:2.25,repeat:5,cap:3,carrier:1.7}},
    alch:{power:85,fear:48,echo:22,grow:.2,yield:2.5,repeat:5,carrier:2,cap:3,chain:{repeat:4,yield:3,after:42}},
    haunt:{power:10,yield:1,late:{wave:5,power:22,cap:3,repeat:5,yield:5.5,maxY:4}},
    undead:{relay:{start:8,ranks:3,hit:120,slow:3,fear:25}},
    beast:{power:38,fear:16,echo:10,grow:.12,yield:1.5,relay:{start:6,ranks:2,hit:80,slow:2,fear:12}},
    green:{power:65,fear:36,echo:28,grow:.14,yield:7.5,guard:.45,late:{wave:5,guard:.5,yield:8.5}},
    demons:{power:34,echo:10,grow:.12,yield:3,chain:{cap:2,repeat:4,yield:5.5,after:44,echo:14}}
  };
  function reactionPower399(f) {
    const base=REACTIONS399[f]; if(!base)return null;
    const c={...base};
    if(c.late&&run.wave>=c.late.wave)Object.assign(c,c.late);
    if(f==='haunt'&&run.wave>=6)c.maxY=6;
    if(c.chain||c.relay){
      const ids=new Set();
      for(const it of fl.items.values())if(!it.temp&&!it.dropped&&it.lvl>=2&&FAMILY_OF[it.type]===f)ids.add(it.type);
      if(ids.size>=3){
        if(c.chain)Object.assign(c,c.chain);
        if(f==='cells'&&run.wave>=6)Object.assign(c,{ramp:true,repeat:4,yield:5});
      }
      if(c.relay&&(run.wave<c.relay.start||ids.size<c.relay.ranks))delete c.relay;
    }
    // Opening ranks use the same triggers and cooldowns. Scale every
    // secondary effect, including healing and control, before queuing it.
    if(run.wave<6){
      const k=[0,0,0,.06,.12,.32][run.wave];
      const pay=[0,0,0,0,.10,.30][run.wave];
      for(const field of ['power','echo','fear','after','guard'])if(c[field])c[field]*=k;
      if(c.yield)c.yield*=pay;
      if(c.relay)c.relay={...c.relay,hit:c.relay.hit*k,slow:c.relay.slow*k,fear:c.relay.fear*k};
      c.duration=k;
      if(run.wave<=4){
        c.cap=1;
        c.maxY=1;
        c.echo=0;
        c.after=0;
      }
    }
    return c;
  }
  // The common starter pair can complete a reaction by itself. Keep
  // both opening raids on native attacks for all families, regardless
  // of roster. No condition on specialization or family composition.
  const otherMechanism399=t=>t!=='spikes'&&t!=='arrows';
  function markFamily399(h,id){
    if(run.wave<3)return;
    if(!id||fl.processing399||fl.phase!=='raid'||fl.ending!==null||!live397(h)||h.hp<=0)return;
    const family=FAMILY_OF[id];
    if(family==='green'||!REACTIONS399[family])return;
    if(h.familyWave399!==run.wave){h.familyWave399=run.wave;h.families399={}}
    const q=h.families399[family]??={seen:[],hits:0,next:0,before:[]};
    // A single pursuit per carrier. Contacts before the theft determine
    // strength, and each pulse requires that hero to still hold the Heart.
    if(run.wave===10&&!h.pursued399&&family==='mech'){
      if(!h.crystal){if(!q.before.includes(id))q.before.push(id)}
      else if(q.before.some(t=>t!==id&&(otherMechanism399(t)||otherMechanism399(id)))){
        h.pursued399=true;
        const pursuit=Math.min(h.max*.25,Math.min(5,q.before.length)*46);
        (fl.reactionQueue399??=[]).push({h,id,family,pursuit,ticks:Math.min(5,q.before.length),at:h.crystalAt,first:true});
      }
    }
    if(!q.chased&&REACTIONS399[family].relay){
      if(!h.crystal){if(!q.before.includes(id))q.before.push(id)}
      else if(q.before.some(t=>t!==id)){
        const relay=reactionPower399(family).relay;
        if(relay){q.chased=true;(fl.reactionQueue399??=[]).push({h,id,family,relay})}
      }
    }
    if(family==='undead'||q.next>fl.time||q.seen.includes(id))return;
    const power=reactionPower399(family);
    if(q.hits>=(power.cap||2))return;
    q.seen.push(id);
    if(q.last==null||q.last+20<fl.time){q.last=fl.time;return}
    if(power.repeat){q.next=fl.time+power.repeat;q.seen=[]}
    q.last=null;q.hits++;
    (fl.reactionQueue399??=[]).push({h,id,family,power,hits:q.hits});
  }
  function counter399(m,h,dmg){
    if(run.wave<3)return;
    if(!h||!live397(h)||h.hp<=0||dmg<=0||m.temp||fl.processing399||fl.phase!=='raid'||fl.ending!==null||FAMILY_OF[m.type]!=='green'||m.hp-dmg>.5*m.max)return;
    if(m.counterWave399===run.wave)return;
    const f='green',power=reactionPower399(f);
    m.counterWave399=run.wave;
    m.hp=Math.min(m.max,m.hp+m.max*power.guard);
    (fl.reactionQueue399??=[]).push({h,id:m.type,family:f,power});
  }
  function applyFamily399(){
    if(fl.pulses399?.length){
      let kept=0;
      for(const p of fl.pulses399){
        if(!p.h.crystal||!live397(p.h)||p.h.crystalAt!==p.at)continue;
        if(fl.time<p.next){fl.pulses399[kept++]=p;continue}
        (fl.reactionQueue399??=[]).push(p);
      }
      fl.pulses399.length=kept;
    }
    const queue=fl.reactionQueue399;
    if(!queue?.length||fl.processing399)return;
    fl.processing399=true;
    try{
      for(const {h,id,family:f,power:op,relay,hits,pursuit,ticks,at,first} of queue){
        if(!h||!live397(h)||h.hp<=0||fl.ending!==null)continue;
        const ledger=fl.stats.reactions399??={};
        const line=ledger[f]??={hits:0,awards:0,returns:0,total:0};
        const harm=(n,dtp,t=h)=>damage(t,n*S.dmg,{kind:'react',type:id,dtp});
        if(pursuit){
          if(!h.crystal||h.crystalAt!==at)continue;
          if(first){
            line.returns++;
            setStatus(h,'slow',ticks*.6,id);
          }
          harm(pursuit,'pierce');
          if(ticks>1&&h.crystal&&!h.dead&&at===h.crystalAt)(fl.pulses399??=[]).push({h,id,family:f,pursuit,ticks:ticks-1,at,next:fl.time+.42});
          continue;
        }
        if(relay){
          if(!h.crystal)continue;
          line.returns++;harm(relay.hit,'blunt');
          if(!h.dead){setStatus(h,'slow',relay.slow,id);addFear(h,relay.fear,id)}
          continue;
        }
        line.hits++;
        const n=op.power*(1+Math.min(5,run.wave-1)*(op.grow||0))*(h.crystal?op.carrier||1:1);
        if(op.yield&&run.wave>=2&&line.awards<(op.maxY||3)){
          line.awards++;line.total+=op.yield;
          addPts(op.yield,'feastPts',h,0,id);
        }
        if(op.echo)for(const o of alive()){
          if(o===h||o.room!==h.room||o.familyEcho399>fl.time)continue;
          o.familyEcho399=fl.time+5;addFear(o,op.echo,'reaction')
        }
        if(op.after){
          const e=op.after*(h.crystal?1.5:1);
          if(f==='demons')harm(e,'fire');
          if(f==='alch')for(const o of alive())if(o!==h&&o.room===h.room&&!(o.mist399>fl.time)){
            o.mist399=fl.time+5;harm(e,'poison',o);
          }
        }
        if(h.dead)continue;
        if(f==='demons'){addFear(h,n,id);if(!h.dead)setStatus(h,'marked',3*(op.duration??1),id)}
        else if(f==='haunt')addFear(h,n,id);
        else if(f==='cells'){
          if(op.ramp)harm(n*[0,.5,1,1.5][hits],'blunt');
          if(!h.dead){addFear(h,n*(op.ramp?[0,.75,.50,.25][hits]:1),id);setStatus(h,'slow',2*(op.duration??1),id)}
        }else{
          harm(n,({alch:'poison',fire:'fire',green:'blunt'})[f]||'pierce');
          if(!h.dead){
            if(f==='alch')setStatus(h,'slow',2*(op.duration??1),id);
            if(f==='beast')setStatus(h,'bleed',2*(op.duration??1),id);
            addFear(h,op.fear,id)
          }
        }
      }
    }finally{queue.length=0;fl.processing399=false}
  }

