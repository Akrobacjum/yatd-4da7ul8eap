  // A pose is the clock for its effects. No emitters advance between draws:
  // a paused, resumed or split view samples exactly the same particle paths.
  const ydActionColors={
    frost:['#4773c2','#80e4ff','#eaffff'],holy:['#cf8249','#ffda6d','#fffbd7'],
    life:['#269e82','#70efa1','#edffe3'],charm:['#b93068','#ff74b9','#ffe4f2'],
    fire:['#bf3438','#ff8b38','#fff397'],spirit:['#763796','#bf83ff','#fff1ff'],
    iron:['#7c7b9f','#bbd3f0','#ffffff'],toxin:['#579145','#c1ec5a','#f7ffbf']
  };
  const ydSpellInk={siren:'charm',imp:'fire',demon:'fire',warlord:'fire',barbarian:'fire',
    priest:'holy',paladin:'holy',bard:'holy',bellkeeper:'holy',shaman:'life',alchemist:'toxin',
    zombie:'toxin',lich:'spirit',cultist:'charm',shade:'spirit',ghost:'life',skeleton:'spirit',
    spider:'iron',mage:'frost',mourner:'life',mara:'spirit',jailer:'iron',slaggolem:'fire',
    bridgetroll:'fire',jelly:'toxin',hoarder:'holy'};
  const ydVfxGestures=new Set(['cast','aura','rally','rejoin','blink','help','bandage','drink','tonic','eat',
    'equip','throw','repair','disarm','fuse','archery','block','dodge','attack','chalk']);
  function ydActionPixels(g,type,x,y,h,face,o,progress,quality,density){
    const pose=o.pose;
    if(!ydVfxGestures.has(pose)||o.crystal||!Number.isFinite(progress)||progress<=0||progress>=1)return;
    const aura=pose==='aura',hit=pose==='attack',tiny=type==='bat'||type==='rat';
    if((aura||tiny||hit)&&quality>=2)return;
    const magic=pose==='cast'||pose==='rally'||aura||pose==='rejoin'||pose==='blink';
    const heal=pose==='drink'||pose==='bandage'||pose==='help';
    const metal=pose==='equip'||pose==='repair'||pose==='fuse'||pose==='disarm';
    const item=o.cueItem;
    let key=ydSpellInk[type]||'frost';
    if(heal)key='life';
    else if(pose==='block')key=item==='amulet'?'spirit':item==='charm'?'frost':'iron';
    else if(pose==='tonic'||pose==='dodge')key='frost';
    else if(metal||pose==='eat'||pose==='throw')key=pose==='fuse'||item==='bomb'?'fire':item==='tonic'?'frost':'holy';
    else if(!magic && !ydSpellInk[type])key='iron';
    if(magic&&o.cueInk)key=o.cueInk;
    const ink=ydActionColors[key],p=progress,tau=2*Math.PI;
    const burst=pose==='throw'||hit||pose==='archery';
    // A thrown item leaves the hand at 45%. Don't play the release twice.
    const start=burst?.42:metal?.26:heal?.24:.04;
    const u=(p-start)/(1-start);
    if(u<=0 || (hit && u>.72))return;
    const px=Math.max(1,Math.round(h*density/66))/density;
    const unit=h/(66*px),dir=(o.actionFace||face)<0?-1:1;
    const budget=tiny||aura?3:quality>=2?4:quality===1?7:11;
    const {sin,cos,round}=Math;
    const seed=(Number(o.seed)||0)*.781;
    const originX=round(x*density)/density,originY=round((y+(o.dy||0))*density)/density;
    const dot=(dx,dy,color,size=1,width=size)=>{
      g.fillStyle=color;
      g.fillRect(originX+(dir>0?round(dx*unit):1-width-round(dx*unit))*px,originY+round(dy*unit)*px,width*px,size*px);
    };
    const glyph=(x,y,n)=>{
      const ax=round(x*unit),ay=round(y*unit);
      const r=(dx,dy,w,t,c)=>{g.fillStyle=c;g.fillRect(originX+(ax*dir+dx)*px,originY+(ay+dy)*px,w*px,t*px)};
      if(n==='heart'){
        r(-3,-2,2,3,ink[1]);r(1,-2,2,3,ink[1]);r(-2,-1,5,3,ink[1]);r(-1,2,3,1,ink[1]);r(0,3,1,1,ink[0]);r(-2,-2,1,1,ink[2]);
      }else if(n==='note'){
        r(-2,1,3,2,ink[1]);r(0,-3,1,5,ink[2]);r(1,-3,2,2,ink[1]);
      }else{
        const cross=n==='heal';
        r(-2,-1,5,cross?3:1,ink[1]);r(cross?-1:0,-3,cross?3:1,5,ink[1]);r(0,-1,1,1,ink[2]);
      }
    };
    g.save();
    // Discrete brightness steps keep the silhouettes hard at low resolution.
    g.globalAlpha*=Math.min(1,u*7,(1-u)*5)*(tiny?.5:aura?.68:1);
    if(magic){
      const orbit=pose==='blink'||pose==='rejoin';
      const center=type==='imp'? -25:type==='spider'?-18:-42;
      const symbol=type==='siren'?'heart':type==='bard'?'note':type==='shaman'||type==='priest'?'heal':'star';
      const r=14+u*24;
      // Broken elliptical sigil at the caster's feet, drawn as square inlays.
      if(!aura&&!tiny&&quality<2){
        const steps=quality?14:28;
        for(let i=0;i<steps;i++){
          const a=tau*i/steps+u*1.35;
          if(sin(a)<0&&Math.abs(cos(a))<.5)continue;
          dot(cos(a)*r,-2+sin(a)*r*.29,ink[i%4?0:2],1,2);
        }
      }
      for(let i=0;i<budget;i++){
        const s=(u+i*.618)%1,theta=i*2.4+seed+u*(orbit?5:1.75);
        const radial=(orbit?30:16)+10*sin(s*Math.PI);
        const xx=(orbit?0:12)+cos(theta)*radial;
        const yy=orbit?-s*56:center+sin(theta)*11-s*17;
        if(!aura&&quality<2)dot(xx-sin(theta)*3,yy+4,ink[0],2);
        dot(xx,yy,ink[i%3?1:2],s>.7?1:2);
      }
      // The spell gathers in the raised hand: light runs in, the ball swells
      // until it is let go. The glow is drawn first, so the ball stays crisp.
      if(!aura&&!tiny&&!orbit&&quality<3){
        const hx=20,hy=center-10,grow=Math.min(1,u*1.7)*(u>.8?(1-u)*5:1),r=Math.max(1,6*grow);
        if(quality<2){
          const R=h*.42*grow,op=g.globalCompositeOperation;
          g.globalCompositeOperation='lighter';
          g.drawImage(ydHalo(ink[1]),originX+dir*hx*unit*px-R,originY+hy*unit*px-R,R*2,R*2);
          g.globalCompositeOperation=op;
          for(let i=0;i<budget;i++){
            const v=(u*2.2+i*.382)%1,a=i*2.4+seed+v*2,d=24*(1-v);
            dot(hx+cos(a)*d,hy+sin(a)*d,ink[v>.6?2:1],v>.5?1:2);
          }
        }
        for(let y=-6;y<=6;y++){
          const half=Math.floor(Math.sqrt(Math.max(0,r*r-y*y)));
          if(Math.abs(y)>r)continue;
          for(let xx=-half;xx<=half;xx++){
            const d=Math.hypot(xx+1.2,y+1.2)/r+.22*sin(xx*1.7+y*2.3+u*22);
            dot(hx+xx/unit,hy+y/unit,ink[d<.55?2:d<1.02?1:0]);
          }
        }
      }
      if(!tiny && u>.18 && (!aura||type==='siren')){
        glyph(31+u*9+4*sin(6*u),center-3-u*20,symbol);
        if(quality===0&&!aura&&u>.44)glyph(-24+4*cos(9*u),center+16-u*26,symbol);
      }
    }else if(pose==='dodge'||pose==='archery'){
      const sign=pose==='dodge'?-1:1;
      for(let i=0;i<budget;i++){
        const v=(u+i*.379)%1;
        const dx=sign*(13+34*v),dy=(sign<0?-5:-30)-i%4*4;
        dot(dx,dy,ink[i%2+1],1,1+round((1-v)*6*unit));
      }
    }else if(pose==='block'||pose==='equip'){
      const radius=18+14*sin(Math.PI*u);
      const n=budget*2;
      for(let i=0;i<n;i++){
        const a=(i/(n-1)-.5)*2.65;
        dot(4+radius*cos(a),-32+radius*sin(a),ink[(i+Math.floor(u*12))%5?1:2],i%3?1:2,2);
      }
      glyph(radius+4,-32+11*sin(u*tau),'star');
    }else if(heal||pose==='tonic'){
      // Staggered restorative motes rise on either side of the silhouette.
      for(let i=0;i<budget;i++){
        const v=(u+i*.314)%1;
        const dx=(i%2?1:-1)*(13+5*sin(seed+7*v+i));
        const y=-13-46*v;
        if(i<2 && quality<2)glyph(dx,y,pose==='tonic'?'star':'heal');
        else dot(dx,y,ink[i%2+1],2);
      }
    }else{
      // Metal filings, sparks from a lit fuse, crumbs, or a short impact arc.
      const ax=type==='rat'||type==='bat'?10:pose==='eat'?9:22;
      const ay=pose==='eat'?-45:metal?-19:tiny?-15:-31;
      const n=hit?Math.ceil(budget*.6):budget;
      for(let i=0;i<n;i++){
        const a=i*2.399+seed,age=u*(.68+.3*(i%3)/2);
        const vx=cos(a)*22+(burst?16:0),vy=sin(a)*18-20;
        const dx=ax+age*vx,dy=ay+age*vy+29*age*age;
        if(quality===0&&!hit)dot(dx-vx*.09,dy-(vy+58*age)*.09,ink[0]);
        dot(dx,dy,ink[1+i%2],i%3?1:2);
      }
      if(hit&&!tiny&&quality<2){
        // The blow leaves a crescent that thins out from its tail.
        const v=u/.72,head=Math.min(1,v*2.2),tail=Math.max(0,v*1.6-.6),wide=type==='ogre'||type==='bridgetroll'||type==='demon'?27:22;
        for(let i=0;i<=34;i++){
          const s=i/34;if(s<tail||s>head)continue;
          const a=-1.9+s*2.7,w=Math.max(1,Math.round(5*sin(Math.PI*Math.min(1,(s-tail)/(head-tail+.01)*.8+.12))));
          for(let j=0;j<w;j++){
            if((head-s)>.5&&(i+j)%2)continue;
            dot(8+cos(a)*(wide-j),-31+sin(a)*(wide-j)*.95,ink[j===0?2:j<3?1:0]);
          }
        }
      }
      if(!tiny&&u<.55)glyph(ax,ay,'star');
    }
    g.restore();
  }
