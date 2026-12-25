  // Visual punctuation. No animation clock or RNG outside the raid. The
  // silhouettes and little faces use the same whole-pixel grid as status art.
  const YD_FEEL38 = {
    '♥':['#ff7197','..##...##../.####.####./#++#######./#+#########/##########-/.#######--./..######-../...####-.../....##-..../.....-.....'],
    '💔':['#ff8395','.###...###./####..#####/#++..######/####...####/.####...##./..##..###../...#.###.../.....##..../....#......'],
    '⚔':['#ffb273','#.........#/##.......##/.##.....##./..##...##../...##.##.../....###..../..#.###.#../...##.##.../..##...##../.#..#.#..#./#.........#'],
    '🤝':['#92e2b9','.........../..###.###../.#...#...#./##..#....##/##.##.#..##/.###...##../..##.#.#.../...##.#..../....##.....'],
    '☁':['#c1a8da','...####..../..##++##.../.#####.###./##.###..###/#..#.###..#/###########/.---###---./.....#...../....#....../....##...../...#.......'],
    '⇆':['#93cdff','.......#.../........#../.#########./........#../.......#.../...#......./..#......../.#########./..#......../...#.......'],
    '$':['#f3bf52','...#####.../..##+++##../.##..#..##./.#..###..#./.#.##....#./.#..###..#./.#....##.#./.#.####..#./.##..#..##./..##---##../...#####...'],
    '+':['#81e1b4','....###..../....###..../....###..../.#########./.#########./.#########./....###..../....###..../....###....'],
    '✦':['#fcce68','.....+...../.....#...../....###..../....###..../..#######../+####+####+/..#######../....###..../....###..../.....#...../.....+.....'],
    '!':['#ff905c','....##...../#...##....#/.#..##...#./..#.##..#../....##...../....##...../....##...../.........../....##...../....##.....'],
    '?':['#f4d18c','...####..../..##++##.../..#....##../.......##../......##.../....###..../....##...../.........../....##...../....##.....'],
    '…':['#d0cbde','.........../.........../.........../.........../.##.##.##../.##.##.##../.........../.........../...........'],
    anger:['#f77751','#.........#/.##.....##./...#...#.../.++##.##++./..++...++../.........../....###..../...#...#.../..#.....#..'],
    tears:['#8fcdf9','..#.....#../.#.......#./..##...##../..+.....+../.#+..#..+#./.#..#.#..#./.....#...../.#.......#./...........'],
    laugh:['#fbd678','..#.....#../.#.#...#.#./.........../..#######../..#+++++#../..#.....#../...#---#.../....###..../...........'],
    pain:['#ffa678','.#.......#./..#.....#../...#...#.../..#.....#../.#.......#./.........../..#######../..#+++++#../..#######..'],
    fear:['#b8b2f6','..##...##../.#..#.#..#./.#++#.#++#./..##...##../.........../....###..../...#...#.../...#...#.../....###....']
  };
  const ydFeelingArt38=new Map();
  function ydTinyFeeling38(icon) {
    if(ydFeelingArt38.has(icon))return ydFeelingArt38.get(icon);
    if(!Object.hasOwn(YD_FEEL38,icon))icon='✦';
    const [main,image]=YD_FEEL38[icon],rows=image.split('/').map(s=>s.trim());
    const c=document.createElement('canvas');c.width=c.height=17;
    const g=c.getContext('2d');
    for(let i=0;i<17;i++){
      const n=i<3?3-i:i>13?i-13:0;
      g.fillStyle='#100e19';g.fillRect(n,i,17-n*2,1);
      if(i&&i<16){g.fillStyle='#786247';g.fillRect(n+1,i,15-n*2,1);}
      if(i>1&&i<15){g.fillStyle='#282031';g.fillRect(n+2,i,13-n*2,1);}
    }
    rows.forEach((row,y)=>[...row].forEach((p,x)=>{
      if(p==='.')return;
      g.fillStyle=p==='+'?'#fff5ce':p==='-'?'#9c4855':main;
      g.fillRect(x+3,y+Math.floor((17-rows.length)/2),1,1);
    }));
    ydFeelingArt38.set(icon,c);return c;
  }
  function ydFeeling38(actor) {
    const s=fl.scene38,g=actor.gesture38,part=s&&(s.a===actor||s.b===actor);
    if(!part&&!(g?.until>fl.time))return;
    const icon=part?s.icon:g.icon;
    const t=part?s.end-s.lines.reduce((a,b)=>a+readT(b)+.15,0):g.t;
    const u=clamp((fl.time-t)/Math.max(.4,(part?s.end:g.until)-t),0,1);
    const angry=actor.mood?.anger>45, scared=actor.fleeing||actor.ydFearUntil>fl.time||actor.fear>actor.courage*.6;
    let expression=icon,action='shrug';
    switch(icon){
      case '♥':action='bow';break;
      case '💔':action='weep';break;
      case '🤝':case '+':action='shake';break;
      case '☁':action=angry?'stamp':'turn';break;
      case '⚔':action='shove';break;
      case '✦':case '$':action='laugh';break;
      case '!':action=angry?'stamp':'shrug';break;
      case '⇆':case '…':action='turn';break;
      default: if(actor.trait==='tearful')action='weep';
    }
    if(part&&(s.key==='pyre'||s.key==='vigil'))return {action:'weep',icon:u>.5?'tears':'✦',u,part:true,other:actor===s.a?s.b:s.a};
    if(!part&&icon==='!'&&actor.hurtAt>=g.t-.2)expression='pain';
    else if(!part&&scared)expression='fear';
    else if(u>.49){
      if(angry||action==='stamp')expression='anger';
      else if(action==='weep'||actor.trait==='tearful')expression='tears';
      else if(action==='laugh')expression='laugh';
      else if(scared)expression='fear';
    }
    return {action,icon:expression,u,part:!!part,other:part?(actor===s.a?s.b:s.a):null};
  }
  function ydScenePose38(actor,o,H){
    if(fl?.phase!=='raid'||!o||actor.dead||actor.down||actor.crystal||actor.fleeing||o.flash||
      (o.pose&&!['talk','idle','walk','rest'].includes(o.pose)))return;
    const g=ydFeeling38(actor);if(!g)return;
    const {action,other,u}=g;
    const walking=o.walk||actor.walking||o.pose==='walk';
    let face=o.actionFace||actor.face||1;
    if(other){
      const dx=(other.gx??other.x+.5)-(actor.gx??actor.x+.5),dy=(other.gy??other.y+.5)-(actor.gy??actor.y+.5);
      if(Math.abs(dx-dy)>.1)face=Math.sign(dx-dy);
      o.actionFace=face;
    }
    if(reduceMotion)return;
    const t= Math.min(1,u*2),wave=Math.sin(Math.PI*t),twice=Math.abs(Math.sin(Math.PI*t*2));
    if(!walking&&g.part)o.pose='talk';
    switch(action){
      case 'shrug': if(!walking)o.dy=-H*.035*twice; break;
      case 'turn': if(t>.28&&t<.92&&!walking)o.actionFace=-face;break;
      case 'shake': if(!walking&&t<1){o.pose='work';o.rot=face*.06*twice;}break;
      case 'shove': if(!walking&&t<1){o.pose='block';o.rot=face*.15*wave;}break;
      case 'stamp': if(!walking){o.dy=-H*.06*Math.max(0,Math.sin(t*7));o.rot=face*.085*wave;}break;
      case 'bow':o.rot=face*.24*wave;break;
      case 'weep':o.rot=face*(.09*wave+.045*twice);break;
      case 'laugh':if(!walking){o.pose=t<.8?'cheer':'talk';o.dy=-H*.055*twice;}break;
    }
  }
  function ydSceneMonster38(art,it,bx,by,T){
    // Calling the original painter keeps the monster-specific ground,
    // height, group offsets, skill poses and lighting intact.
    if(fl.phase!=='raid'||!(it.gesture38?.until>fl.time||fl.scene38?.a===it||fl.scene38?.b===it))
      return ydMonsterGroup(art,it,bx,by,T);
    return ydMonsterGroup((m,x,y,t)=>{ydScenePose38(m,ydMonsterGroup.current,t);art(m,x,y,t);},it,bx,by,T);
  }
  // The cut follows the same clock as the damage. No screen coordinates
  // or references to actors are stored in the save.
  function ydClashFlash382(side){
    const fx=fl.clashFx382;
    if(!fx||fl.time<fx.at||fl.time>=fx.at+.48)return;
    const tag=id=>ydCombatTags.find(t=>!t.monster&&t.actor.id===id&&
      (side===undefined||(SPLIT.gid.get(id)||0)===side));
    const a=tag(fx.from),b=tag(fx.to);
    if(!a||!b)return;
    const v=(fl.time-fx.at)/.48,size=clamp((a.H+b.H)*.16,7,28);
    const x=b.x+(a.x-b.x)*(fx.parry?.5:.23),y=b.feet-b.H*.47;
    const face=a.x>b.x?-1:1,ink=fx.parry?'#a1edff':'#ffb34e';
    ctx.save();ctx.translate(Math.round(x),Math.round(y));
    ctx.scale(face*size,size);ctx.globalAlpha=Math.min(1,(1-v)*2);
    ctx.beginPath();ctx.moveTo(-1.35,.86);ctx.quadraticCurveTo(-.08,.38,.55,-1.03);
    ctx.quadraticCurveTo(.29,.13,-1.35,.86);
    ctx.lineWidth=.11;ctx.strokeStyle='#37202b';ctx.stroke();ctx.fillStyle=ink;ctx.fill();
    if(!reduceMotion){
      for(let i=0;i<6;i++){
        const angle=i*Math.PI/3+.27,c=Math.cos(angle),s=Math.sin(angle);
        const r=.34+v*.85;ctx.fillStyle=i%2?'#fff5cd':ink;
        ctx.fillRect(c*r-.07,s*r-.07,.15,.15);
      }
    }
    const r=reduceMotion?.5:.8-.49*v;
    ctx.fillStyle='#fffee3';ctx.fillRect(-r,-.066,r*2,.132);ctx.fillRect(-.066,-r,.132,r*2);
    ctx.restore();
  }
  function ydSceneSigns38(side) {
    if(fl?.phase!=='raid')return;
    ydClashFlash382(side);
    const s=fl.scene38;
    let used=0;
    for(const unit of ydCombatTags){
      const a=unit.actor;
      if(a.dead||a.down||a.gone||a.fled||s&&a!==s.a&&a!==s.b||!unit.monster&&side!==undefined&&(SPLIT.gid.get(a.id)||0)!==side)continue;
      const g=ydFeeling38(a);if(!g)continue;
      const scale=UIZ>1.3||unit.H>105?2:1,span=scale*17;
      const direction=unit.x<cw/2?1:-1;
      const offset=unit.H*.38+span*.5;
      const y=Math.round(unit.top+Math.min(unit.H*.2,span*.7)-span*.5);
      let box=null;
      for(const sign of [direction,-direction]){
        const x=Math.round(unit.x+sign*offset-span*.5);
        if(x<2||y<2||x+span>cw-2||y+span>ch-2)continue;
        if(ydOccupied.some(q=>q.x<x+span&&q.x+q.w>x&&q.y<y+span&&q.y+q.h>y))continue;
        box={x,y,w:span,h:span};break;
      }
      if(!box)continue;
      ydOccupied.push(box);
      ctx.save();ctx.imageSmoothingEnabled=false;
      ctx.globalAlpha=reduceMotion?1:clamp((1-g.u)*10,0,1);
      ctx.drawImage(ydTinyFeeling38(g.icon),box.x,box.y,span,span);
      ctx.restore();
      if(++used>=(s?2:1))break;
    }
    if(!(s?.major||s?.focus38)||side!==undefined||!s.a||s.a.dead||s.a.down||s.a.fled||s.a.gone)return;
    if(ydCombatTags.some(u=>u.actor===s.a||u.actor===s.b))return;
    const a=s.a,p=MONSTERS[a.type]?{x:a.gx??a.x+.5,y:a.gy??a.y+.5}:heroPos(a);
    const [sx,sy]=W2S(p.x,p.y,.55);
    if(sx>=0&&sx<=cw&&sy>=0&&sy<=ch)return;
    const dx=sx-cw/2,dy=sy-ch/2,r=Math.min((cw/2-36)/Math.abs(dx),(ch/2-36)/Math.abs(dy));
    const x=Math.round(cw/2+r*dx),y=Math.round(ch/2+r*dy);
    ctx.save();ctx.translate(x,y);ctx.imageSmoothingEnabled=false;
    ctx.globalAlpha=reduceMotion?.95:.85+.12*Math.sin(fl.time*4);
    ctx.drawImage(ydTinyFeeling38(s.icon),-8,-8);
    ctx.rotate(Math.atan2(dy,dx));ctx.beginPath();
    ctx.moveTo(20,0);ctx.lineTo(13,-4);ctx.lineTo(13,4);ctx.closePath();
    ctx.strokeStyle='#16111e';ctx.lineWidth=2;ctx.stroke();ctx.fillStyle='#ffcb6b';ctx.fill();ctx.restore();
    ydOccupied.push({x:x-15,y:y-15,w:30,h:30});
  }
