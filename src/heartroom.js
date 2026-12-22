  // Visual variations of the same chamber. Geometry uses the run's stable
  // room coordinates, with no calls to the combat random number generator.
  const ydVeinThemes=[
    ['#2b1320','#6c3044','#cf5062','#ff947e'], // blood vessels
    ['#271b1e','#573747','#a65856','#ff9d67'], // thorn briars
    ['#261725','#6d4550','#cbab91','#ff735a'], // ribs
    ['#25142b','#593152','#a0507b','#f081b3']  // crystalline lattice
  ];
  function ydPulse(offset=0){
    if(reduceMotion)return .44;
    const t=(realNow*1.03-offset+8)%1.55;
    const p=Math.exp(-(((t-.28)*10)**2))+.60*Math.exp(-(((t-.56)*13)**2));
    return Math.min(1,p+(fl.heartHit>0?.25:0));
  }
  function ydVeinStyle(R){
    const id=String(run.id||'');
    let n=tileHash(R.x0+R.x1*7,R.y0*13+R.y1);
    for(let i=0;i<id.length;i++)n=Math.imul(n^id.charCodeAt(i),16777619);
    return (n>>>12)%4;
  }
  let ydMycelium;
  function ydVeins(R){
    const h=fl.heart,theme=ydVeinStyle(R),C=ydVeinThemes[theme];
    const W=R.x1+1-R.x0,H=R.y1+1-R.y0,x=h.x+.5-R.x0,y=h.y+.5-R.y0;
    const growth=run.heartLv||0;
    const sig=[W,H,x,y,theme,growth].join('/');
    if(ydMycelium?.sig===sig)return ydMycelium;
    const S=96, c=document.createElement('canvas'),points=[],lines=[];
    c.width=W*S;c.height=H*S;
    const g=c.getContext('2d');g.scale(S,S);g.lineCap=g.lineJoin='round';
    let seed=90317+theme*110+W*127+H;
    const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    const line=(p,col,width)=>{
      g.lineWidth=width;g.strokeStyle=col;g.beginPath();for(const a of p)g.lineTo(...a);g.stroke();
    };
    const cone=(p,q,side,thick)=>{
      const [a,b]=p,u=q[0]-a,v=q[1]-b,n=Math.hypot(u,v)||1;
      const tip=[a+u*.36-v*side/n,b+v*.36+u*side/n];
      g.fillStyle=theme===2?'#a58270':C[1];
      g.beginPath();g.moveTo(a,b);g.lineTo(...tip);g.lineTo(q[0],q[1]);g.fill();
      line([p,tip],C[2],thick);
    };
    function strand(a,b,d,width,sign) {
      const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);
      if(len<.2)return;
      const count=Math.max(6,Math.ceil(len*8)),path=[];
      const phase=rnd()*6.28, swing=Math.min(len*.19,.22);
      for(let j=0;j<=count;j++) {
        const f=j/count,m=Math.sin(f*Math.PI);
        const q=m*swing*(sign*.52+.48*Math.sin(f*9+phase)+.35*(rnd()-.5));
        path.push([a[0]+dx*f-dy*q/len,a[1]+dy*f+dx*q/len]);
      }
      if(d){
        for(let k=0;k<(d===2?3:2);k++){
          const idx=Math.floor(count*(.28+k*.21+rnd()*.12)),p=path[idx];
          const side=(k%2?1:-1)*sign,l=Math.min(.91,len*.68)*(.67+rnd()*.7);
          strand(p,[p[0]+(.55*dx-side*.72*dy)/len*l,p[1]+(.55*dy+side*.72*dx)/len*l],d-1,width*.45,-sign);
        }
      }
      g.save();g.translate(.024,.033);line(path,'#070711b0',width*1.45);g.restore();
      line(path,'#120d15',width*1.15);
      for(let j=1;j<=count;j++){
        const w=width*(1-.76*j/count), seg=[path[j-1],path[j]];
        line(seg,C[1],w);
        g.save();g.translate(-w*.18,-w*.16);line(seg,C[2],w*.25);g.restore();
        if(d>0 && j%3===1 && theme===1)cone(...seg,.17*sign,.015);
        if(d===2 && j%3===2 && theme===2)cone(...seg,sign*(.29-.1*j/count),.027);
      }
      if(d>0)lines.push(path);
      if(d===2){
        const p=path[Math.floor(count*.61)];
        points.push(p);
        if(theme===3)for(let k=-1;k<=1;k++){
          g.save();g.translate(...p);g.rotate(k*.76+.4);
          const z=k===0?.19:.12;
          g.beginPath();g.moveTo(-.07,0);g.lineTo(0,-z);g.lineTo(.07,0);g.lineTo(0,z*.45);g.closePath();
          g.fillStyle='#622245';g.fill();line([[-.06,0],[0,-z],[.02,0]],'#dc82a5',.022);g.restore();
        }
      }
    }
    const shade=g.createRadialGradient(x,y,.28,x,y,Math.max(W,H)*.8);
    shade.addColorStop(0,'#65152377');shade.addColorStop(1,'#130d1f4a');g.fillStyle=shade;g.fillRect(0,0,W,H);
    const n=theme===0?13:theme===3?8:10;
    for(let i=0;i<n;i++) {
      const a=i*Math.PI*2/n+.14+(theme===3?0:rnd()*.23),u=Math.cos(a),v=Math.sin(a);
      const len=Math.min((u>0?W-x:-x)/u,(v>0?H-y:-y)/v);
      strand([x,y],[x+len*u,y+len*v],2,.105+rnd()*.10,i%2?1:-1);
    }
    if(theme===3){
      const ps=points.slice();ps.push(points[0]);
      line(ps,'#260f21',.06);line(ps,'#b06184',.019);
      for(let i=0;i<8;i+=2)line([ps[i],ps[i+2]],'#ee748888',.013);
    }
    if(growth>0){
      const arms=Math.min(12,growth+1), phase=growth*2.399963;
      for(let j=0;j<arms;j++){
        const a=phase+j*Math.PI*2/arms,u=Math.cos(a),v=Math.sin(a);
        const r=Math.min(W,H)*(.24+.09*Math.sin(j+growth*.81));
        const start=[x+u*.44,y+v*.44],end=[x+u*r,y+v*r];
        const bend=[x+u*r*.77-v*.19,y+v*r*.77+u*.19];
        const q=[start,bend,end];
        line(q,'#150c17',.127);line(q,C[1],.094);line(q,C[2],.018);
        lines.push(q);points.push(end);
        if(growth>=2){
          g.save();g.translate(...end);g.rotate(a);
          const z=.128+.038*Math.cos(a*3);
          g.fillStyle='#160f17';g.fillRect(-z,-z,2*z,2*z);
          g.fillStyle=growth<4?'#745451':'#ab7653';g.fillRect(-z*.83,-z*.83,z*1.66,z*1.66);
          g.fillStyle=C[0];g.fillRect(-z*.62,-z*.62,z*1.24,z*1.24);
          g.restore();
        }
      }
    }
    ydMycelium={sig,c,points,lines,C,W,H};return ydMycelium;
  }
  function ydLivingFloor(T){
    const R=fl.rooms[fl.heart?.room];if(!R||!roomSeen(R,T))return;
    const a=ydVeins(R);
    ctx.save();ctx.scale(T,T);if(R.form)ctx.clip(rfxTilePath(R));ctx.translate(R.x0,R.y0);
    ctx.drawImage(a.c,0,0,a.W,a.H);
    if(!ydHeartAway() && !ydDefeated() && detT(T)>13){
      ctx.beginPath();ctx.rect(0,0,a.W,a.H);ctx.clip();
      const p=ydPulse(0);
      ctx.lineCap=ctx.lineJoin='round';ctx.strokeStyle=a.C[3];
      ctx.globalCompositeOperation='lighter';
      ctx.setLineDash([.21,.92]);
      ctx.lineDashOffset=reduceMotion?0:-realNow*1.55;
      ctx.globalAlpha=.16+p*.38;
      ctx.lineWidth=.016+.017*p;
      ctx.beginPath();
      for(const path of a.lines){
        ctx.moveTo(...path[0]);
        for(let j=1;j<path.length;j++)ctx.lineTo(...path[j]);
      }
      ctx.stroke();ctx.setLineDash([]);
      for(let i=0;i<a.points.length;i++){
        const [x,y]=a.points[i],b=ydPulse(.22+.03*(i%4));
        ctx.globalAlpha=.25+.42*b;ctx.fillStyle=a.C[3];
        ctx.beginPath();ctx.arc(x,y,.038+.029*b,0,Math.PI*2);ctx.fill();
        if(b>.05){const gr=ctx.createRadialGradient(x,y,0,x,y,.3);gr.addColorStop(0,a.C[3]);gr.addColorStop(1,'transparent');ctx.fillStyle=gr;ctx.globalAlpha=.29*b;ctx.fillRect(x-.3,y-.3,.6,.6)}
      }
    }
    ctx.restore();
  }
  function ydLivingWall(i,x,y,h,T){if(!gfxHas.decor())return;
    if(!fl.heart||h<WALL_H*.6||wdT(T)<14)return;
    const r=fl.rooms[fl.heart.room];if(!r || !(x===r.x0-1||y===r.y0-1))return;
    for(const face of ['E','S']){
      if(roomOf(x+(face==='E'?1:0),y+(face==='S'?1:0))!==r.id)continue;
      const F=wallFrame(x,y,face),seed=tileHash(x,y),dir=seed%2?1:-1;
      const t=ydVeinStyle(r),C=ydVeinThemes[t],edge=dir===1?.07:.93;
      const live=ydArchitecture.faces.get(ydFaceKey(i,face));
      const len=live?.role==='window'?.47:.64+((seed>>>4)%4)*.10;
      if(wS()){
        ctx.save();F.plane(.032,0,h);ctx.lineJoin=ctx.lineCap='round';
        for(let k=0;k<4;k++){
          const d=k===0?len:len*(1-k*.19);
          const end=edge+dir*(k*.208+.06),p=new Path2D();
          p.moveTo(edge+.28*dir,1);p.bezierCurveTo(edge,.92,edge+dir*.22,.8,edge+dir*.09,1-d*.56);
          p.bezierCurveTo(edge+dir*.04,1-d*.75,end+dir*.04,1-d*.78,end,1-d);
          for(const [color,w] of [['#120911',.081],[C[1],.058],[C[2],.013]]){
            ctx.lineWidth=w/(1+k*.59);ctx.strokeStyle=color;ctx.stroke(p);
          }
        }
        ctx.restore();
      }
      if(!ydHeartAway() && !ydDefeated())wL(()=>{
        const p=ydPulse(.33+((seed>>>8)%5)*.045);
        if(p<.08)return;
        ctx.save();F.plane(.04,0,h);ctx.globalAlpha=.7*p;ctx.fillStyle=C[3];ctx.beginPath();
        ctx.ellipse(edge+dir*.09,1-len*.56,.038+.012*p,.032,0,0,2*Math.PI);ctx.fill();ctx.restore();
      });
    }
  }
  // The heart grows indefinitely. The first six beats change the silhouette,
  // then new ribs, individual thorns and bloodstones grow on a spiral.
  function ydHeartRank(x,y,T,p,hs,live){
    const n=run.heartLv||0;if(!n)return;
    const pulse=live?ydPulse(.09):0, trim=n>2?ydGiltTrim:ydIronTrim;
    for(const s of [-1,1]){
      const a=x+s*.28,b=y-s*.28;
      isoBox(a,b,.164,.164,.26,...trim,.03);
      if(n>1)ydFinial(a,b,.27,.078,n>4?.43:.22,n>=3);
    }
    ctx.save();ctx.translate(...p);ctx.scale(hs,hs);
    const c=ydVeinThemes[ydVeinStyle(fl.rooms[fl.heart.room])];
    const arc=(r,from,to,w,color)=>{
      ctx.beginPath();ctx.arc(0,0,r,from,to);ctx.lineWidth=w;ctx.strokeStyle=color;ctx.stroke();
    };
    if(n>=2){
      const theta=Math.min(1.95,.25*n+.1);
      arc(.82,-1.571-theta,-1.571+theta,.126,'#170f19');
      arc(.82,-1.571-theta,-1.571+theta,.082,trim[1]);
      arc(.866,-1.571-theta,-1.571+theta,.025,trim[0]);
    }
    if(n>=3){
      const count=Math.min(9,n-2),phase=n>10?Math.sin(n*2.399963)*.095:0;
      for(let j=0;j<count;j++){
        const a=(j-(count-1)*.5)*.394+phase;
        ctx.save();ctx.rotate(a);
        const length=1.09+.19*Math.cos(a*4)+.04*Math.sin(n+j);
        poly([[-.137,-.79],[0,-length],[.137,-.79],[0,-.7]],'#231527');
        poly([[-.1,-.817],[0,.04-length],[0,-.745]],trim[0]);
        poly([[.1,-.817],[0,.04-length],[0,-.745]],trim[1]);
        if(n>=4)poly([[-.044,-.847],[0,-.946],[.044,-.847],[0,-.78]],pulse>.33?c[3]:c[2]);
        ctx.restore();
      }
    }
    if(n>=5){
      for(const s of [-1,1]){
        ctx.save();ctx.scale(s,1);
        for(let j=0;j<Math.min(n-4,5);j++){
          ctx.beginPath();ctx.moveTo(.23,.48);
          ctx.bezierCurveTo(.8,.71,.99,.47-j*.125,1.02+j*.042,.17-j*.169);
          ctx.quadraticCurveTo(.66,.38-j*.086,.23,.48);
          ctx.fillStyle=j%2?c[1]:'#632534';ctx.fill();
          ctx.strokeStyle=j%2?c[2]:trim[1];ctx.lineWidth=.024;ctx.stroke();
        }
        ctx.restore();
      }
    }
    ctx.restore();
  }
