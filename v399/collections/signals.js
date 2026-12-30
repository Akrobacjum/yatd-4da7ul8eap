
  // Counters scoped to the current raid. Scalar keys only, no fixture references.
  function v8Book(){
    if(fl.journal399?.wave!==run.wave)fl.journal399={wave:run.wave,n:{},facts:{},distinct:{},actions:{},heroes:{},active:{},seq:0};
    return fl.journal399;
  }
  function v8Add(i,n=1){const q=v8Book().n;if(n>0&&Number.isFinite(n))q[i]=(q[i]||0)+n}
  function v8Mark(k,value='yes',threshold=1){
    const row=(v8Book().distinct[k]??={});if(row[value])return false;
    row[value]=true;return Object.keys(row).length===threshold
  }
  function v8Once(i,key,n=1){if(v8Mark('credit/'+i+'/'+key))v8Add(i,n)}
  function v8Real(id,h,it,kind,n=1,info={}){
    if(!fl||fl.phase!=='raid'||!id||!(n>0))return;
    const q=v8Book(),{facts:f,n:counts}=q,t=fl.time,r=info.room??h?.room??(it?.x!=null?roomOf(it.x,it.y):-1),R=fl.rooms[r];
    const who=h?.id, hero=who==null?{}:q.heroes[who]??={},key=it?.denId?'m'+it.denId:it?.x!=null?it.x+','+it.y:id;
    const cast=id+'/'+key+'/'+(it?.v8Fire399??it?.lastFire??t),fam=FAMILY_OF[id],attack=kind==='hit',fear=kind==='fear',loot=kind==='loot',state=kind.startsWith('state:'),first=!info.had;
    const once=(i,k=who,v=1)=>v8Once(i,k,v),one=i=>once(i,'wave'),add=v8Add;
    const pair=(i,k,tag,count=2)=>{if(v8Mark(i+'/'+k,tag,count))once(i,k)};
    if(attack||fear||loot||state||kind==='effect'){
      if(h&&id&&h.type)chatter399.cue(id,h,kind);
      if(loot||id==='purse'||id==='forgery')pair(134,'wave',id);
      if(attack&&['fire','tar','wick','grate'].includes(id))pair(128,who,id);
      if((state||attack)&&['miasma','ampoule','still'].includes(id)&&hero.wetEnded&&t-hero.wetEnded<=3)once(129,who+'/'+hero.wetEnded);
      if(fear&&(id==='knocker'||id==='banshee')&&!alive().some(v=>v!==h&&hdist(h,v)<=1.5))hero.alone=t;
      if(attack&&['zombie','vulture'].includes(id)||fear&&['bones','censer'].includes(id))pair(131,who,attack?'damage':'fear');
      if(attack&&['sapper','sling'].includes(id))f.shards=true;
      if(attack&&fam==='green'&&MONSTERS[id]&&it&&warlordK(it)>1||kind==='effect'&&id==='drummer')f.backing=true;
      if(kind==='effect'&&['scale','scribe'].includes(id)||id==='inkwell'&&info.drank)add(133);
      if(id==='mara'&&fear&&h.state==='rest')f.nightmare=true;
      if(kind==='state:seduced'&&id==='siren')f.tempt=true;
      if(id==='mourner'&&kind==='state:marked')pair(67,who,id);
      if(id==='tar'&&attack&&q.actions['first/'+r]===who)once(50,r);
      if(id==='pushfloor'&&attack)hero.pushed=key;
      if(id==='chalice'&&fear){
        const list=run.chaliceWaves399??=[];
        if(!list.includes(run.wave))list.push(run.wave)
      }
      if(fam){
        f['fam/'+fam]=1;
        if(fam==='cells'&&!MONSTERS[id]){f.cells=1;pair(11,'wave',id)}
        if(attack)f['hurt/'+fam]=1;
        pair(10,'wave',fam,3)
      }
      f[id]=1;
      if(id==='brand')once(20);
      if(id==='inkwell'&&kind==='effect'&&first)once(33,cast);
      if(id==='knocker'||id==='chalice'||id==='censer'||id==='banshee')if(fear)once(({knocker:25,chalice:34,censer:27,banshee:26})[id],cast);
      if(id==='scale'&&info.charged||id==='inkwell')pair(193,who,id);
      if(id==='stocks'){hero.stocks=t;once(19,cast)}
      if(R?.rk&&KIND_OF[id]===R.rk){
        const k='k_'+R.rk;
        f[k]=1;
        if(k==='k_burrow'&&attack)once(37,r);
        if(k==='k_kiln'&&(id==='bellows'&&attack||['knocker','banshee'].includes(id)&&fear||id==='drummer'&&kind==='effect'))once(38,r);
        if(k==='k_vivarium'&&attack)once(39,r);
        if(k==='k_court')once(40,r);
        if(k==='k_bats'&&attack)once(114);
        if(k==='k_nursery'&&(fear||state||kind==='effect'))once(115,who+'/'+r);
        if(k==='k_forge')pair(116,r,id);
        if(k==='k_lab'&&state&&first)once(117,who+'/'+r);
        if(k==='k_ossuary'&&fear&&['bones','coffin','censer'].includes(id))once(118);
        if(k==='k_haunt'&&fear&&MONSTERS[id])once(120);
        if(k==='k_abyssgate')pair(121,r,who);
        if(k==='k_bats'&&attack||k==='k_spider'&&state)pair(184,who,k);
        if(k==='k_lab'&&kind==='state:wet'||k==='k_forge'&&attack)pair(185,who,k);
        if(k==='k_armory'&&attack||k==='k_prison'&&['cage','snare'].includes(id))pair(189,who,k);
        if(['k_goblin','k_bats','k_spider','k_guard','k_ogre','k_nursery','k_burrow'].includes(k))pair(138,'wave',k);
        if(['k_armory','k_forge','k_junk','k_prison','k_kiln','k_lab','k_vivarium'].includes(k))pair(139,r,id);
        if(fear&&['k_ossuary','k_gallery','k_graveyard','k_haunt','k_abyssgate','k_court'].includes(k)){
          const kinds=run.catacomb399??=[];
          if(!kinds.includes(k)){kinds.push(k);if(kinds.length===2)one(140)}
        }
        if((k==='k_goblin'||k==='k_ogre')&&attack&&MONSTERS[id])q.active[key]=k;
      }
    }
    if(attack){
      const fatal=h.hp<=0;
      f['hit/'+id]=1;
      if(info.monster&&hero.hooked>t&&!['archer','scribe','salamander','banshee'].includes(id)){hero.hooked=0;add(157)}
      if(info.monster&&it&&FAMILY_OF[id]==='green'&&warlordK(it)>1)once(83,cast+'/'+who);
      if(TRAPS[id]&&inB('rune',r))pair(110,r,cast);
      if(info.loss>0&&inB('acid',r))once(111,who+'/'+r);
      if(id==='grate'||id==='still')pair(196,who,id);
      if(id==='leeches'||id==='hive'||id==='briar')f.bestialTrap=true;
      if(fam==='beast'&&MONSTERS[id])f.beast=true;
      if(id==='drummer'&&!info.empowered)once(85,cast);
      if(id==='badger'&&hero.reducedBy===key&&R?.rk==='burrow')once(179,key);
      switch(id){
        case 'pendulum':pair(43,cast,who);break;
        case 'mimic':if(!hero.heart)once(44);break;
        case 'returngate':if(h.crystal)one(48);break;
        case 'powder':pair(49,cast,who);break;
        case 'bellows':if(it&&Math.hypot(h.tx-it.x,h.ty-it.y)>=2)once(51,cast+who);add(161,info.loss);break;
        case 'salamander':once(52);if(fatal)add(145);break;
        case 'charcoal':pair(53,key+'/'+who,t);if(fatal)q.active[key]='charcoal';break;
        case 'homunculus':once(4,cast+who);pair(57,'wave',who);if(fatal&&info.before>=10)add(146);break;
        case 'grate':once(22,cast+'/'+who);pair(55,cast,who);add(163,info.loss);break;
        case 'ampoule':once(23,cast);break;
        case 'still':once(59,cast);if(v8Mark('still/'+who,cast,2))once(165);break;
        case 'stormjar':if(statusOn(h,'wet'))pair(61,cast,who);break;
        case 'vulture':once(28,cast);if(info.before<h.max/2)once(72);if(fatal&&h.foe&&h.foe!==it)add(153);break;
        case 'hive':once(6,cast);pair(76,cast,t,3);if(hero.stocks>t-4)pair(190,cast+'/'+who,t);add(170,info.loss);break;
        case 'armadillo':one(7);add(77);if(it?.unrolled399===run.wave){add(150);it.unrolled399=0}break;
        case 'sapper':pair(81,'wave',who);break;
        case 'hound':if(h.fleeing&&!h.simRetreat)once(87);break;
        case 'maw':once(88,cast);break;
        case 'scribe':if(!info.debt){once(90,cast);if(R?.rk==='court')hero.writ=r}break;
        case 'demon':pair(91,cast,who);break;
        case 'threshold':once(5,cast);pair(167,who+'/'+key,h.enteredRoom);break;
        case 'press':if(h.nx!=null)once(127,cast+'/'+who);once(18,cast);pair(194,cast,who);if(fatal)once(158);break;
        case 'wick':once(21,cast);break;
        case 'briar':once(29,cast);break;
        case 'badger':once(30,cast);q.active[key]='badger';v8Mark('badger/'+key,cast);break;
        case 'sling':once(31,cast);break;
        case 'skeleton':if(it?.reN&&!it?.v8Raised399)once(211,key);break;
        case 'rats':q.active[key]='rats';v8Mark('rats/'+key,who);break;
        case 'archer':if(h.crystal)once(213);break;
        case 'arrows':if(h.rootUntil>t&&hero.snare)once(207,who+'/'+hero.snare);break;
        case 'bolt':if(info.primary&&fatal)add(199);if(info.primary===false&&hero.wetBy==='flood'&&statusOn(h,'wet'))once(204,cast+who);break;
      }
    }
    if(fear){
      f['fear/'+id]=1;
      if(R?.rk==='gallery')hero.gallery=true;
      if(['graveyard','ossuary'].includes(R?.rk))pair(186,who,R.rk);
      if(['crypt','haven','r_vertigo'].includes(id))once(142);if(inB('brokenbanner',r))once(105);
      if(id==='bones'||id==='mourner')pair(67,who,id);
      if(id==='bones'||id==='eyes')pair(206,who+'/'+hero.visit,id);
      switch(id){
        case 'ghost':case 'mirror':pair(62,who,id);break;
        case 'knocker':if(info.delayed){once(64,cast);hero.knocked=true;if(hero.soloSling)once(192)}break;
        case 'banshee':add(151,n);pair(65,who,cast);break;
        case 'bell':pair(69,t,who);break;
        case 'brokenbanner':once(105);break;
        case 'censer':if(q.actions['first/'+r]===who)once(168,r);break;
        case 'creak':if(it){hero.hinge=hero.visit;pair(201,who,key);if(h.inv?.some(i=>i.found399===who&&i.wave===run.wave))once(183)}break;
        case 'portrait':if(hero.hinge!=null&&hero.hinge===hero.visit)once(205,who+'/'+hero.visit);break;
        case 'bones':pair(202,cast,who);break;
        case 'scribe':if(info.debt){add(156,n);if(hero.writ===r&&R?.rk==='court')once(182)}break;
        case 'chalice':hero.charged=true;break;
      }
    }
    if(kind==='panic'){
      if(id==='knocker')add(166);
      if(id==='banshee'&&R?.rk==='kiln')add(180);
      if(R?.rk==='haunt'&&hero.gallery)once(188)
    }
    if(state){
      if(kind==='state:infected'&&id==='zombie')add(68);
      if(kind==='state:poison'&&inB('stalealembic',r))once(112,who+'/'+r);
      if(kind==='state:root'&&id==='snare')hero.snare=t;
      if(first&&kind==='state:wet'){
        hero.wetBy=id;
        if(id==='toad'){add(4);add(56);pair(144,key,'spit');if(R?.rk==='vivarium')pair(181,r+'/'+key,who)}
        if(id==='flood')pair(200,cast,who);
      }
      if(first&&kind==='state:bleed'&&id==='leeches'){
        once(6,cast);once(75);
        if(statusOn(h,'wet'))once(169,cast)
      }
      if(first&&kind==='state:oiled'){hero.oilBy=id;if(id==='oilslick')v8Mark('oil',who)}
    }
    if(loot){
      if(R?.rt==='vault')hero.vault=true;
      if(id==='lpotion'&&h.hp<h.max)add(93);
      if(id==='loot2')add(94);
      if(id==='loot2'||id==='loot3')pair(96,'wave',id);
      if(id==='heavychest'&&!info.helped)add(98)
    }
    if(kind==='effect')switch(id){
      case 'brand':if(info.returned){add(160);if(hero.charged)once(195)}break;
      case 'harpoon':add(17);add(127);hero.hooked=t+2;break;
      case 'wick':add(54);pair(162,'wave',who);break;
      case 'still':add(24);break;
      case 'ampoule':add(58);if(h.hp<=0)add(164);pair(191,who,id);break;
      case 'briar':add(78);if(h.hp<=0)add(171);pair(191,who,id);break;
      case 'sling':if(info.multiple)add(84);else{hero.soloSling=true;if(hero.knocked)once(192)}pair(172,who,String(info.multiple));break;
      case 'drummer':once(32,cast);pair(155,key,info.ally);if(info.fatal)add(209);break;
      case 'maw':add(8);add(173,n);if(info.ally)pair(16,info.ally,'cover');break;
      case 'imp':pair(16,key,'theft');break;
      case 'scale':add(9);add(89);if(info.items>=2)once(174);break;
      case 'scribe':add(9);break;
      case 'badger':hero.reducedBy=key;add(79);pair(210,key,t);break;
      case 'inkwell':if(info.drank)add(175);break;
      case 'censer':add(71);break;
      case 'threshold':add(14);break;
      case 'toad':pair(144,key,'bite');break;
      case 'armadillo':add(149,n);break;
      case 'vulture':add(152);break;
      case 'fire':if(hero.oilBy==='oilslick')pair(203,'wave',who);break;
      case 'r_ash':f.ash=true;break;
      case 'r_vertigo':f.vertigo=true;once(42,who+'/'+r);break;
      case 'purse':case 'forgery':once(id==='purse'?35:36,key);pair(177,who,id);break;
      case 'gate':f.split=true;break;
      case 'bellkeeper':add(82);break;
      case 'shaman':pair(80,'wave',key);break;
      case 'jelly':add(60);break;
      case 'knobless':add(46);break;
      case 'spider':add(74);break;
      case 'charcoal':f.charcoalEffect=true;case 'salamander':case 'bellows':add(12);break;
    }
  }
  function v8Step(h,r,changed){
    if(!fl||fl.phase!=='raid'||r<0||!fl.rooms[r]||h.dead||h.fled||h.gone)return;
    const q=v8Book(),hero=q.heroes[h.id]??={},R=fl.rooms[r],rt=R.rt,t=fl.time;
    if(changed){
      const old=hero.room;
      if(old>=0){
        if(inB('altar',old)&&h.hp<h.max)v8Once(113,h.id);
        if(hero.shackles&&inB('shackles',old))v8Once(106,h.id);
        if(inB('veil',old))hero.veil=true;if(inB('howl',old))hero.howl=true;
        if(h.burnBy==='fire'&&statusOn(h,'burn'))v8Once(197,h.id+'/'+h.burnUntil)
      }
      hero.visit=(hero.visit||0)+1;hero.room=r;hero.since=t;hero.steps=0;
      hero.first=v8Mark('entry/'+h.id+'/'+r);hero.shackles=inB('shackles',r);
      if(r===fl.heart?.room)hero.heart=true;
      if(rt==='gears'&&hero.vault)v8Once(143,h.id);
      if(inB('fortify',r)){
        if(v8Mark('fort/'+r+'/'+old,h.id,2))v8Once(104,'wave');
        if([...fl.objects.values()].some(o=>o.kind==='crate'&&roomOf(o.x,o.y)===r)||inB('decoy',r))v8Once(135,'wave')
      }
      q.actions['first/'+r]??=h.id;
      if(R.doors?.some(d=>d.secret)&&R.doors.some(d=>!d.secret&&(d.a===old||d.b===old)))v8Once(124,'wave');
      for(const type of Object.keys(BUILDINGS))if(inB(type,r))chatter399.cue(type,h,'enter');
      if(R.rt)chatter399.cue('r_'+R.rt,h,'enter');
      if(R.rk)chatter399.cue('k_'+R.rk,h,'enter');
      if(h.relicRoom399===r)v8Once(95,h.id);
      if(R.rk==='graveyard')q.actions['visited/'+r]=true;
      if(inB('falseidol',r)&&!hero.heart&&v8Mark('idol',h.id,2))v8Once(109,'wave')
    }
    if(!h.sliding&&h.simPulledAt!==t){
      hero.steps=(hero.steps||0)+1;
      if(hero.pushed===h.x+','+h.y){hero.pushed=null;v8Add(45)}
      if(h.fdLostUntil>t&&h.lost){if(hero.fd!==h.fdLostUntil){hero.fd=h.fdLostUntil;hero.lsteps=0}if(++hero.lsteps===2)v8Add(47)}
      if(rt==='ash'&&hero.steps>=2)v8Once(41,h.id+'/'+r);
      if(['fog','swamp','ash'].includes(rt)&&hero.steps>=2&&v8Mark('walk/'+h.id,rt,2))v8Once(141,h.id);
      if(inB('falsetracks',r)&&hero.steps>=3)v8Once(103,h.id+'/'+r);
    }
  }
  function score399(i){
    const q=v8Book(),f=q.facts,c=q.n;
    switch(i){
      case 0:return +(!!f['fear/creak']&&!!f['hit/archer']);
      case 1:return +(!!f['hit/goblin']&&!!f['hit/archer']&&!ydDefeated());
      case 2:return +(!!f.cells&&!!f['hurt/mech']);
      case 3:return +(!!f['hit/fire']&&!!(f.bellows||f.salamander||f.charcoal));
      case 7:case 10:case 44:case 80:case 100:case 102:case 104:case 111:case 116:case 119:case 124:case 135:case 138:case 168:return +(!!c[i]&&!ydDefeated());
      case 48:return +(!!c[48]&&!!fl.stats.crystalSaved);
      case 125:return +(!!f.stocks&&!!f.brand);
      case 126:return +(!!f.lpotion&&!!c[90]);
      case 132:return +(!!f.shards&&!!f.backing);
      case 137:return +(!!c[111]&&!!c[112]);
      case 15:return +(!!f.beast&&!!f.bestialTrap);
      case 63:return +(!!f['fear/shade']&&!!f.nightmare);
      case 73:return +(!!f['fear/bats']&&!!f['hit/spider']);
      case 86:return +(!!f['fear/eyes']&&!!f.tempt);
      case 92:return +(!!f.inkwell&&!!f['fear/chalice']);
      case 97:return +(!!f.bait&&!!f.purse);
      case 99:return +(!!f.lcursed&&!!f.forgery);
      case 147:return +(!!f.charcoalEffect&&!ydDefeated());
      case 176:return (run.chaliceWaves399||[]).length;
      case 178:return +(!!f.ash&&!!f.vertigo);
      case 198:return +(Object.keys(q.distinct.oil||{}).length>=2&&!ydDefeated());
      case 208:return +(!!f.split&&!!f.alarmplate);
    }
    return c[i]||0
  }

  function v8Event(id,h,it,kind,n=1,info={}){
    if(!fl||fl.phase!=='raid')return;
    if(id==='purse'||id==='forgery'){
      if(id==='purse'&&!alive().some(o=>o!==h&&hdist(o,h)<=1.5))c399.fear(h,'v8_purse',4);
      if(id==='forgery'){
        const v=alive().find(o=>o!==h&&o.room===h.room&&hdist(h,o)<=2);
        if(v)c399.fear(v,'v8_forgery',8)
      }
    }
    v8Real(id,h,it,'effect',n,info)
  }
  function v8Monitor(dt){
    if(!fl?.journal399)return;
    const q=v8Book();
    for(const h of fl.heroes){
      if(h.dead||h.fled||h.gone||h.hp<=0||h.room<0)continue;
      const x=q.heroes[h.id];if(!x)continue;
      const t=fl.time,r=h.room;
      if(h.simBrace>t&&h.nx!=null&&!h.sliding)v8Add(159,dt);
      if(x.alone!=null){
        if(alive().some(v=>v!==h&&hdist(h,v)<=1.5))x.alone=null;
        else if(t>=x.alone+2){v8Once(130,h.id);x.alone=null}
      }
      if(x.wetBy&&!(h.wetUntil>t)){x.wetEnded=t;x.wetBy=null}
      if(t>=x.since+5&&inB('howl',r))v8Once(108,r);
      if(t>=x.since+6&&fl.rooms[r]?.rt==='haven')v8Once(123,h.id+'/'+x.visit);
      if(x.hold&&x.hold<=t){if(h.fleeing)v8Add(46);x.hold=0}
    }
  }
  function v8Trap(it,list){
    const r=slotRoom(it.type,it.x,it.y);
    if(fl.objects.get(key(it.x,it.y))?.kind==='crate')v8Add(101);
    if(inB('decoy',r)&&alive().some(h=>h.room===r))v8Once(102,'wave');
    if(FAMILY_OF[it.type]==='cells')v8Real(it.type,list[0]||null,it,'effect',1,{room:r});
  }
  function v8Settle(){
    const q=v8Book();
    for(const it of fl.items.values())if(MONSTERS[it.type]&&it.hp>0&&!it.down&&!it.temp){
       const key='m'+it.denId,k=q.active[key],r=roomOf(it.x,it.y);
       if(it.v8Raised399===run.wave&&!ydDefeated())v8Once(70,'wave');
       if(it.brought399===run.wave)v8Once(100,'wave');
       if(q.actions['visited/'+r]&&KIND_OF[it.type]==='graveyard')v8Once(119,'wave');
       if(k==='charcoal')v8Once(148,key);
       if(k==='badger'&&Object.keys(q.distinct['badger/'+key]||{}).length>=3)v8Once(154,'wave');
       if(k==='rats'&&Object.keys(q.distinct['rats/'+key]||{}).length>=2&&!ydDefeated())v8Once(212,'wave');
       if((k==='k_goblin'||k==='k_ogre')&&v8Mark('hold187',k,2))v8Once(187,'wave');
    }
  }



