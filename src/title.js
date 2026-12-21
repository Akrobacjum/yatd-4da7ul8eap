  // Key art is a static plate. The gem is made of projected triangles, cloth
  // is a constrained mesh with a fixed neckline, fire is drawn in pixel cells.
  function ydStageTitle(card){
    const scene=el('div','yd-scene');
    const cv=el('canvas');cv.width=380;cv.height=470;
    scene.setAttribute('aria-hidden','true');scene.append(cv);const clip=el('div','yd-clip');clip.append(scene);card.prepend(clip);
    const c=cv.getContext('2d'), {sin,cos,max,min,exp,abs,round}=Math;
    const poly=(ps,fill,line,width=1)=>{
      c.beginPath();for(const [x,y] of ps)c.lineTo(x,y);c.closePath();c.fillStyle=fill;c.fill();
      if(line){c.lineWidth=width;c.strokeStyle=line;c.stroke()}
    };
    function light(x,y,r,col,a){
      if(a<=0)return;
      c.save();c.globalAlpha=min(1,a);const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'transparent');
      c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore();
    }
    function heart(t){
      const f=t%1.62,beat=exp(-(((f-.28)*12)**2))+.63*exp(-(((f-.56)*14)**2));
      const size=1+.055*beat+.009*sin(t*3),a=sin(t*.72)*.107,ca=cos(a),sa=sin(a);
      const project=([x,y,z])=>[(ca*x+sa*z)*size,y*size+.035*(ca*z-sa*x)*sin(t*1.35)];
      light(272,296,210,'#cf211d',.13+.19*beat);
      light(270,419,99,'#ee2819',.18+.36*beat);
      c.save();c.translate(269,262+6*sin(1.65*t)-2*beat);
      const rim=[[3,-65,0],[44,-103,2],[80,-102,3],[114,-73,-4],[125,-29,0],[101,22,0],[62,60,0],[0,117,0]];
      const ring=[[0,-40,38],[27,-70,33],[61,-83,30],[88,-62,26],[77,-24,42],[61,12,39],[37,53,30],[0,74,24]];
      const shades=['#462331','#84434a','#392832','#251523','#160e19','#3f181e','#641b1b','#2d141b'];
      for(const s of [-1,1]){
        const side=ps=>ps.map(([x,y,z])=>project([s*x,y,z]));
        const A=side(rim),B=side(ring),C=side([[0,-8,64],[0,20,59],[0,58,39]]);
        for(let i=0;i<7;i++){
          const [u,v,w,q]=[A[i],A[i+1],B[i+1],B[i]];
          poly([u,v,w],shades[i],i<3?'#a16c68':'#581f22',1.45);
          poly([u,w,q],['#28141a','#482b35','#281928','#351720','#281118','#5b171e','#be3327'][i],'#5d2229',1.15);
          if(i<3)poly([u,v,[q[0],q[1]-3]],i===1?'#643d48':'#3e252f',s===1?'#b8897e':'#825956',1);
        }
        for(let i=0;i<7;i++)poly([B[i],B[i+1],C[i>4?2:0]],['#1f131d','#381b24','#160f18','#21121c','#1d0f18','#42141b','#802121'][i],'#431920',1);
        poly([B[5],C[0],C[2]],'#2a1118','#591e21',1);
        poly([C[0],B[4],B[5],C[1]],'#180e15','#40141d',1);
        poly([C[2],B[7],A[7],B[6]],s===1?'#751915':'#a9241a','#cb3021',1.1);
        poly([A[1],A[2],[A[1][0]+s*6,A[1][1]+3]],'#ebc2a1');
        poly([A[2],A[3],[A[2][0]+s*2,A[2][1]+5]],s===1?'#c29886':'#7e4952');
      }
      light(0,92,77,'#ff4322',.34+.42*beat);
      light(0,113,18,'#ffaf72',.43+.4*beat);c.restore();
    }
    // Verlet integration with fixed timesteps, stretch constraints and
    // aerodynamic pressure strongest on the trailing corners of the hem.
    const cols=16,rows=11,P=[];
    const cloth=(x,y)=>P[y*(cols+1)+x];
    for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
      const u=i/cols,v=j/rows,x=289+77*u-86*v+45*u*v,y=675-7*u+v*(151-22*u),z=5*cos(16*u);
      P.push({x,y,z,ox:x,oy:y,oz:z,u,v});
    }
    function relax(a,b,len,fixed){
      const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z;
      const h=(1-len/(Math.hypot(dx,dy,dz)||1))*(fixed?1:.5);
      if(!fixed){a.x+=dx*h;a.y+=dy*h;a.z+=dz*h}
      b.x-=dx*h;b.y-=dy*h;b.z-=dz*h;
    }
    function wind(t){
      for(const p of P){
        const {x,y,z,u,v}=p;if(!v)continue;
        const gust=sin(t*3.3-v*4)+.48*cos(t*5.7-v*6);
        p.x+=.906*(x-p.ox)-.33+v*.32*gust;
        p.y+=.915*(y-p.oy)+.68-.23*v*gust;
        p.z+=.88*(z-p.oz)+.44*sin(17*u+v*1.8+t*2)+.32*sin(t*4.5-v*7+u*2);
        p.ox=x;p.oy=y;p.oz=z;
      }
      for(let k=0;k<4;k++)for(let j=1;j<=rows;j++)for(let i=0;i<=cols;i++){
        const p=cloth(i,j);relax(cloth(i,j-1),p,(164-p.u*31)/rows,j===1);
        if(i)relax(cloth(i-1,j),p,(84+46*p.v)/cols,false);
      }
    }
    function cape(t,glow){
      const hem=[10,1,16,10,3,19,9,22,4,11,15,7,5,14,2,13,8];
      const pt=(i,j)=>{const p=cloth(i,j);return [round(p.x+.21*p.z),round(p.y-.34*p.z-(j===rows?hem[i]:0))]};
      const contour=[];for(let j=0;j<rows;j++)contour.push(pt(0,j));for(let i=0;i<=cols;i++)contour.push(pt(i,rows));for(let j=rows-1;j>=0;j--)contour.push(pt(cols,j));
      poly(contour,'#382318','#211718',5);
      for(let j=1;j<=rows;j++)for(let i=1;i<=cols;i++){
        const p=cloth(i,j),q=cloth(i-1,j),f=(p.z-q.z)/7;
        const lum=min(1,max(.04,.44+.32*f+.21*p.u-.19*p.v+.16*cos(p.u*17+p.v*2)+glow*.07));
        const col='rgb('+round(65+105*lum)+','+round(21+43*lum)+','+round(35+26*lum)+')';
        poly([pt(i-1,j-1),pt(i,j-1),pt(i,j),pt(i-1,j)],col,col,1.3);
      }
      poly([[280,681],[313,671],[352,662],[372,667],[347,688],[312,696],[275,694]],'#733036','#301f1b',3);
      poly([[278,690],[312,674],[357,665],[329,679]],'#d4944b');
      poly([[281,694],[323,689],[357,675],[339,691],[294,706],[271,706]],'#50212b','#412516',1.2);
      poly([[282,695],[314,691],[341,684],[308,698]],'#9c5235');
    }
    function flame(t,v){
      light(428,590,154,'#ff8728',.22+.12*v);
      light(374,623,55,'#ffab40',.07+v*.16);light(549,587,109,'#fda138',.10+.15*v);
      light(404,813,163,'#ee7829',.06+.075*v);
      light(427,593,52,'#ff5b12',.42+.2*v);
      const ht=65+v*18;
      for(let j=0;j<ht;j+=4){
        const u=j/ht,x=424+u*(8+10*sin(t*6-j*.096)+7*cos(t*10-j*.19));
        const r=max(1,(1-u)*(16+9*sin(4*u)+3*sin(15*t+u*14)));
        for(let k=0;k<3;k++){
          const d=r*(1-k*.26)-k*u*6;if(d<1)continue;
          c.fillStyle=['#d95922','#ff9b37','#ffe18b'][k];c.fillRect(4*round((x-d)/4),614-j,4*round(d/2),5);
        }
      }
      for(let i=0;i<14;i++){
        const p=(t*(.55+(i%3)*.1)+i*.381)%1;
        c.fillStyle='rgba(255,176,77,'+(1-p)+')';
        c.fillRect(round(424+sin(i*4+p*7)*23+27*p),round(598-p*(80+i*4)),i%3+2,i%4+3);
      }
    }
    let prev=-1,acc=0;
    const still=matchMedia('(prefers-reduced-motion: reduce)').matches||UI.calmTitle;
    const frame=ms=>{
      if(!scene.isConnected||!$('#overlay').classList.contains('home'))return;
      if(!still)requestAnimationFrame(frame);
      if(prev>=0&&ms-prev<(GFX.mode==='eco'?78:39))return;
      const t=still?.39:ms*.001;
      acc+=prev<0?.3:min(.1,(ms-prev)*.001);prev=ms;
      while(acc>=1/40){wind(t-acc);acc-=1/40}
      c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,380,470);c.setTransform(.5,0,0,.5,34,0);
      const flicker=.52+.21*sin(t*11)+.13*sin(t*17)+.14*sin(t*7.7);
      heart(t);
      c.save();c.translate(313,501);c.scale(.79,1.36);c.translate(-327,-673);
      cape(t,flicker);c.restore();
      c.save();c.translate(31,-180);flame(t,flicker);c.restore();
      light(361,494,120,'#ffb555',.12*flicker);
      light(380,840,164,'#ee7829',.04+.06*flicker);
    };
    frame(performance.now());
  }
