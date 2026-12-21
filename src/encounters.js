  // Short, interruptible encounters. Their clocks, costs and outcomes are part
  // of the checkpoint graph, never callbacks tied to the rendering framerate.
  const ydWalking = h=>!h.dead&&!h.fled&&!h.gone&&!h.crystal&&!h.fleeing&&!h.lost&&
    !h.dream&&!h.sliding&&!panicking(h)&&!rooted(h)&&!caged(h);
  const ydCanThrow = h=>ydWalking(h)&&!h.winded&&canUseBelt(h)&&
    (h.state==='walk'||h.state==='fight')&&!(h.cueUntil>fl.time&&h.actionCue!=='strike');
  function ydRouteRisk(h) {
    return h.ydWayUntil>fl.time?(h.ydWrongWay?1.35:.55):1;
  }
  function ydMealPower(m) {
    const s=fl.ydEncounters;
    return s?.wave===run.wave && s.fed===m && s.mealEnd>fl.time ? .35 : 1;
  }
  function ydCountEncounter(id,h) {
    fl.stats[id]=(fl.stats[id]||0)+1;
    tl('scene',id,h.id);
  }
  function ydThrowTo(s,kind,from,to) {
    const p=heroPos(from);
    s.flight={kind,from,to,x:p.x,y:p.y,t:fl.time,dur:.56,hit:false};
    tacticalCue(from,'help',.55);
    s.nextAct=fl.time+1.85;
    if(kind!=='coin')from.nextSupply=fl.time+3;
  }
  function ydLandThrow(s,f) {
    f.hit=true;
    const target=f.to;
    if(f.kind==='tonic') {
      if(target.dead||target.gone||target.fled)return;
      f.landed=true;
      setStatus(target,'wet',3.5);
      tacticalCue(target,'block',.46);
      floatHero(target,L('Mokro!','Soaked!'),'#9adcf4',14,-.94);
      ydCountEncounter('tonicSplashes',f.from);
      return;
    }
    if(fl.items.get(key(target.x,target.y))!==target||target.disabled)return;
    if(f.kind==='ration') {
      if(target.hp<=0)return;
      s.fed=target;
      s.mealEnd=fl.time+1.1;
      target.hp=Math.min(target.max,target.hp+Math.min(6,target.max*.05));
      tacticalCue(target,'eat',1.1);
      floatTile(target.x,target.y,L('Mniam!','Yum!'),'#ffcf89',14,-1.2);
      ydCountEncounter('monsterMeals',f.from);
    } else if(target.cd>0) {
      // Only a spent mechanism. A coin can never cancel a skill check.
      target.cd+=1.35;
      fl.threatDirty=true;
      floatTile(target.x,target.y,L('Zacięcie +1,35 s','Jammed +1.35 s'),'#ffe4a0',13,-1);
      ydCountEncounter('coinJams',f.from);
    }
    f.landed=true;
  }
  function ydProvisions(s,heroes) {
    const now=fl.time;
    // A companion sacrifices their own tonic. The wet survivor is now a
    // better lightning target, so the rescue can backfire.
    if(!s.splashed)for(const h of heroes) {
      if(h.gone||!(h.burnUntil>=now+1.05)||h.burnBy==='spikes'||h.room<0)continue;
      const friend=heroes.find(a=>a!==h && a.tonics>0 && a.mana>a.manaMax*.3 &&
        a.room===h.room && ydCanThrow(a) && hdist(a,h)<2.9);
      if(!friend)continue;
      friend.tonics--;
      s.splashed=true;
      ydThrowTo(s,'tonic',friend,h);
      say(friend,L('To był ostatni tonik!','That was my last tonic!'),3,1.8);
      return;
    }
    if(!s.mealTried)for(const h of heroes) {
      const m=h.foe;
      if(h.state!=='fight'||!(h.rations>0)||!m||m.hp<=0||
        !['goblin','ogre','rats','hound'].includes(m.type)||hiddenAmbush(m)||
        !(m.hp<m.max||h.hp<h.max)||!ydCanThrow(h))continue;
      h.rations--;
      s.mealTried=true;
      ydThrowTo(s,'ration',h,m);
      say(h,L('Zjedz to. Mnie potem.','Eat this. Me later.'),3,1.8);
      return;
    }
    // A thief or a wounded adventurer may wedge a real coin in the reset
    // catch. A greedy one would rather risk another volley.
    if(!s.jammed)for(const h of heroes) {
      if(!(h.gold>0)||h.trait==='greedy'||h.room<0||!ydCanThrow(h)||
        !(h.type==='thief'||h.hp<h.max*.8))continue;
      for(const it of fl.items.values()) {
        if(!it.detected||it.disabled||it.cd<1||!['spikes','arrows','gate','pendulum'].includes(it.type)||
          slotRoom(it.type,it.x,it.y)!==h.room||Math.hypot(it.x-h.tx,it.y-h.ty)>2.35)continue;
        h.gold--;
        s.jammed=true;
        ydThrowTo(s,'coin',h,it);
        say(h,L('Grosz za święty spokój.','A penny for some peace.'),3,1.8);
        return;
      }
    }
  }
  function ydChalk(s,heroes) {
    const t=fl.time;
    let a=s.mark;
    if(a&&t-a.t>=6.5){s.mark=null;a=null}
    if(!a) {
      if(s.rooms.length>=2 || heroes.length<2 || t<s.nextMark || t<s.nextAct)return;
      const h=heroes.find(h=>h.room>=0&&!s.rooms.includes(h.room)&&h.stamina>20&&
        h.nx!==null&&h.state==='walk'&&h.cueUntil<=t&&ydWalking(h)&&
        !fl.items.has(key(h.x,h.y))&&roomOf(h.x,h.y)===h.room);
      if(!h)return;
      s.mark={x:h.x+.5,y:h.y+.5,dx:h.x-h.nx,dy:h.y-h.ny,room:h.room,t,author:h.id,read:[]};
      s.rooms.push(h.room);
      s.nextMark=t+10;
      s.nextAct=t+.6;
      spendStamina(h,3,'work');
      if(s.rooms.length===1)say(h,L('Tędy wracamy. Oby.','Our way back. I hope.'),2,1.6);
      ydCountEncounter('chalkTrails',h);
      return;
    }
    if(t-a.t<.46)return;
    // An exposed goblin can falsify the arrow from the same room. Hidden
    // ambushers are never revealed by an early gesture or by a chalk mark.
    if(!a.forged && t-a.t<1.6)for(const m of fl.items.values()) {
      if(!['goblin','sapper','warlord'].includes(m.type)||m.hp<=0||m.disabled||
        roomOf(m.x,m.y)!==a.room||Math.hypot(m.x+.5-a.x,m.y+.5-a.y)>2.6||
        hiddenAmbush(m)||ydMealPower(m)<1||m.cueUntil>t)continue;
      a.forged=t;
      a.trickster=m;
      tacticalCue(m,'cast',.65);
      ydCountEncounter('forgedTrails',{id:a.author});
      break;
    }
    if(a.forged&&t-a.forged<.4)return;
    for(const h of heroes) {
      if(h.room!==a.room||h.gone||h.id===a.author||a.read.includes(h.id)||h.state!=='walk')continue;
      const p=heroPos(h);
      if(Math.hypot(a.x-p.x,a.y-p.y)>1.65)continue;
      a.read.push(h.id);
      h.ydWayUntil=t+5.5;
      h.ydWrongWay=!!a.forged;
      if(a.forged) {
        if(!a.fooled)say(h,L('Kto dorysował rogi?!','Who drew the horns?!'),3,1.8);
        a.fooled=true;
        addFear(h,4,a.trickster.type);
        ydCountEncounter('misreadTrails',h);
      } else {
        h.ydWayRead=t;
        ydCountEncounter('readTrails',h);
      }
    }
  }
  function tickEncounters() {
    if(fl.ending!==null||!fl.gateOpen)return;
    let s=fl.ydEncounters;
    if(!s||s.wave!==run.wave)s=fl.ydEncounters={wave:run.wave,nextCheck:0,nextMark:GATE_T+1,nextAct:0,rooms:[]};
    const t=fl.time,f=s.flight;
    if(f) {
      if(!f.hit&&t-f.t>=f.dur)ydLandThrow(s,f);
      if(t-f.t>f.dur+1.05)s.flight=null;
    }
    if(t<s.nextCheck)return;
    s.nextCheck=t+.13;
    const heroes=alive();
    if(!heroes.length)return;
    if(!s.flight&&t>=s.nextAct)ydProvisions(s,heroes);
    ydChalk(s,heroes);
  }
  // Pixel silhouettes, not bitmap assets. Position is projected every frame,
  // so a pan or change of zoom cannot separate a throw from its destination.
  function ydDrawParcel(kind,x,y,size,angle) {
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(size/18,size/18);
    ctx.rotate(angle);
    const rect=(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h)};
    const ink='#170f19', light='#fff5cb';
    if(kind==='tonic') {
      rect(-4,-10,8,7,ink);rect(-6,-5,12,13,ink);rect(-8,-2,16,8,ink);
      rect(-2,-9,4,3,'#e1aa70');rect(-2,-5,4,4,'#a8e7ff');
      rect(-5,-2,10,7,'#38619e');rect(-4,1,8,5,'#4bd5f7');rect(-4,-1,3,4,light);
    } else if(kind==='coin') {
      ctx.lineWidth=2;ctx.strokeStyle=ink;
      ctx.fillStyle='#ffcb59';ctx.beginPath();ctx.ellipse(0,0,6,8,0,0,Math.PI*2);ctx.fill();ctx.stroke();
      rect(-1,-5,2,10,'#a45234');rect(-4,-3,2,3,light);rect(2,1,2,3,'#ffe9a8');
    } else {
      rect(-10,-4,12,8,ink);rect(-10,-3,5,6,light);rect(-7,-1,7,2,light);
      rect(-4,-6,12,12,ink);rect(-6,-4,16,8,ink);rect(-1,-8,7,16,ink);
      rect(-3,-4,10,8,'#9b4126');rect(-4,-2,12,5,'#ce7030');rect(0,-6,5,11,'#e08a42');
      rect(0,-4,4,2,'#ffd989');rect(4,-2,2,2,'#ffd989');
    }
    ctx.restore();
  }
  function ydDrawFlight(f,T) {
    const age=fl.time-f.t, u=clamp(age/f.dur,0,1),tgt=f.to;
    const tonic=f.kind==='tonic',coin=f.kind==='coin';
    const p=tonic?heroPos(tgt):{x:tgt.gx??tgt.x+.5,y:tgt.gy??tgt.y+.5};
    const [xa,ya]=W2S(f.x,f.y,0),[xb,yb]=W2S(p.x,p.y,0);
    if(!onScreen([xb,yb],T*5))return;
    const height=figH(T);
    const y0=ya-height*.62,y1=yb-(coin?T*.24:height*.55);
    const col=tonic?'#95e8ff':coin?'#ffe382':'#ffa95f';
    const size=clamp(T*.48,14,30);
    if(u<1) {
      const px=xa+(xb-xa)*u, arc=Math.max(T*.78,26);
      const py=y0+(y1-y0)*u-4*arc*u*(1-u);
      ctx.beginPath();ctx.moveTo(xa,y0);ctx.quadraticCurveTo((xa+xb)/2,(y0+y1)/2-arc*2,xb,y1);
      ctx.setLineDash([3,5]);ctx.globalAlpha=.72;ctx.lineWidth=1.6;ctx.strokeStyle=col;ctx.stroke();
      ctx.setLineDash([]);ctx.globalAlpha=1;
      ydDrawParcel(f.kind,px,py,size,Math.PI*(u*1.6-.48));
    } else if(f.landed) {
      const k=clamp((age-f.dur)/.8,0,1);
      if(!tonic && !coin)ydDrawParcel(f.kind,xb+size*.38,y1+Math.sin(k*14)*3,size*(1-k*.7),-.55+k*.5);
      if(coin)ydDrawParcel(f.kind,xb,y1,size*(1-k*.7),1);
      ctx.globalAlpha=1-k;
      for(let i=0;i<11;i++) {
        const a=i*2.39,c=(.55+i%3*.17)*size*(tonic?2.45:1.55);
        const dx=c*Math.cos(a)*k,dy=-c*(.85+.5*Math.sin(a))*k+size*k*k;
        ctx.fillStyle=i%3?col:'#fff2cb';ctx.fillRect(xb+dx,y1+dy,3,tonic?5:3);
      }
    }
  }
  function ydDrawChalk(a,T) {
    const [x,y]=W2S(a.x,a.y,.08);
    if(!onScreen([x,y],T*2))return;
    const t=fl.time-a.t, forged=a.forged && fl.time-a.forged>.39;
    const [xx,yy]=W2S(a.x+a.dx,a.y+a.dy,.08);
    const size=clamp(T*.53,12,32),u=reduceMotion?1:clamp(t/.5,0,1);
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(size/20,size/20);
    ctx.lineJoin='round';ctx.lineCap='round';
    ctx.globalAlpha=.91*(reduceMotion?1:clamp((6.5-t)*1.5,0,1));
    const col=forged?'#ff8b74':'#b3edec';
    ctx.fillStyle='#0c131dc7';ctx.beginPath();ctx.ellipse(0,0,19,13,0,0,2*Math.PI);ctx.fill();
    ctx.strokeStyle=col;ctx.lineWidth=1.2;
    ctx.beginPath();ctx.ellipse(0,0,18,12,0,-.8,Math.PI*2*u-.85);ctx.stroke();
    if(forged) {
      ctx.fillStyle=col;
      for(const d of [-1,1]) {
        ctx.beginPath();ctx.moveTo(6*d,-8);ctx.lineTo(13*d,-17);ctx.lineTo(12*d,-6);ctx.fill();
      }
    }
    ctx.rotate(Math.atan2(yy-y,xx-x)+(forged?Math.PI:0));
    ctx.beginPath();ctx.moveTo(-10,0);ctx.lineTo(-10+20*u,0);
    if(u>.84){ctx.moveTo(4,-6);ctx.lineTo(10,0);ctx.lineTo(4,6)}
    ctx.lineWidth=3.5;ctx.stroke();
    ctx.restore();
    if(a.forged&&!forged&&!reduceMotion) {
      const m=a.trickster,[mx,my]=W2S(m.x+.5,m.y+.5,0);
      const q=clamp((fl.time-a.forged)/.39,0,1);
      ctx.strokeStyle='#ff774f';ctx.lineWidth=2.5;
      ctx.beginPath();ctx.moveTo(mx,my-figH(T)*.62);
      ctx.lineTo(mx+(x-mx)*q,(my-figH(T)*.62)*(1-q)+y*q);ctx.stroke();
    }
    if(!reduceMotion)for(const h of fl.heroes) {
      if(h.dead||h.fled||h.gone||!(h.ydWayRead>fl.time-.64))continue;
      const p=heroPos(h),[hx,hy]=W2S(p.x,p.y,.1);
      const u=(fl.time-h.ydWayRead)/.64;
      ctx.globalAlpha=1-u;
      ctx.strokeStyle='#c2fbf1';ctx.lineWidth=1.5;
      ctx.beginPath();ctx.ellipse(hx,hy,size*(.4+u),size*(.15+.45*u),0,0,Math.PI*2);ctx.stroke();
    }
  }
  function drawEncounters(T) {
    const s=fl.ydEncounters;
    if(!s||s.wave!==run.wave||(!s.mark&&!s.flight))return;
    ctx.save();
    if(s.mark)ydDrawChalk(s.mark,T);
    if(s.flight&&!reduceMotion)ydDrawFlight(s.flight,T);
    ctx.restore();
  }
