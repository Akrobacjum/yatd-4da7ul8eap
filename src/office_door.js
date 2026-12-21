  // Portal geometry in the office grid. U runs along the wall, V through
  // its thickness, Z up. Both floor axes gain half a pixel of depth per unit.
  // Cache the small cutaway layers, never a separate canvas per walker.
  const ydOfficeDoor=(()=>{
    const stamps=new Map();
    function make(front,side,layer,target){
      const canvas=target?.canvas||document.createElement('canvas');
      if(!target){canvas.width=208;canvas.height=202}
      const g=target||canvas.getContext('2d'),sg=front?side:-side;
      const point=([u,v,z])=>[104+Math.round(sg*(v-u)),148+Math.round((u+v)/2-z)];
      const ink='#0b0c16',gold='#c18d54',rim='#98817a',edge='#e3ba77';
      const slate=['#777181','#413e51','#262737'],dark=['#4d4a5a','#242333','#191923'];
      const lip=['#aa927a','#5a5057','#38303d'],bronze=['#c49661','#724636','#442931'];
      const iron=['#9894a0','#454356','#292737'];
      function path(pts){g.beginPath();for(const p of pts)g.lineTo(...point(p));g.closePath()}
      function pane(color,...pts){path(pts);g.fillStyle=color;g.fill()}
      function line(color,a,b,w=1){
        const [x,y]=point(a),[X,Y]=point(b),n=Math.max(Math.abs(x-X),Math.abs(y-Y),1);
        g.fillStyle=color;
        for(let i=0;i<=n;i++)g.fillRect(Math.round(x+(X-x)*i/n),Math.round(y+(Y-y)*i/n),w,w);
      }
      function block(u,v,w,d,z,h,p){
        const l=u-w/2,r=u+w/2,a=v-d/2,b=v+d/2,k=z+h;
        pane(p[2],[r,a,z],[r,b,z],[r,b,k],[r,a,k]);
        pane(p[1],[l,b,z],[r,b,z],[r,b,k],[l,b,k]);
        pane(p[0],[l,a,k],[r,a,k],[r,b,k],[l,b,k]);
        line('#120e1b99',[l,b,z],[r,b,z]);line('#121020a0',[r,a,z],[r,b,z]);
        line('#ffe6ae58',[l,b,k],[r,b,k]);
      }
      function threshold(back){
        const a=back?-9:-23,b=back?16:16;
        pane(ink,[-43,a,0],[43,a,0],[43,b,0],[-43,b,0]);
        for(let i=-2;i<=2;i++){
          block(i*16,(a+b)/2,15,b-a-1,0,1.3,i%2?dark:slate);
        }
        for(const s of [-1,1]){
          line(gold,[s*14,a,2],[s*14,b,2]);line(ink,[s*16,a,2],[s*16,b,2]);
        }
        pane('#512d35',[-13,a,2],[13,a,2],[13,b,2],[-13,b,2]);
        for(let v=a+3;v<b-2;v+=5)line('#825343',[-13,v,2],[-11,v,2]);
        const y=back?8:1;
        pane(gold,[-5,y,2],[0,y-6,2],[5,y,2],[0,y+6,2]);
        pane('#421e2a',[-3,y,2],[0,y-4,2],[3,y,2],[0,y+4,2]);
      }
      // A leaf consists of separate vertical boards. The thickness of the
      // top rail, straps, ring bolt and outer edge follows its opening angle.
      function oak(u,v,dir,len,height,slant){
        const A=(t,z,d=0)=>[u+slant*t+d,v+dir*t,z];
        const panel=(a,b,z,h,k,d=0)=>pane(k,A(a,z,d),A(b,z,d),A(b,h,d),A(a,h,d));
        panel(0,len,1,height,ink);
        for(let i=0;i<5;i++){
          const a=1+i*(len-2)/5,b=a+(len-2)/5-.6;
          panel(a,b,3,height-1,i%2?'#60342b':'#753f30');
          line('#ac6841',A(a,4),A(a,height-3));
          line('#392025',A(b-1,9+i*2),A(b-1,height-12));
        }
        const t=dir>0?len:0;
        pane('#35232b',A(t,1),A(t,1,-4),A(t,height,-4),A(t,height));
        pane('#bd8955',A(0,height),A(len,height),A(len,height,-4),A(0,height,-4));
        for(const z of [6,height-9]){
          panel(0,len,z,z+5,'#1c1c29',1);
          line('#797786',A(0,z+5,1),A(len,z+5,1));
          for(const j of [3,len-4])line(gold,A(j,z+2,1),A(j,z+3,1),2);
        }
        const d=height*.51,l=len-7;
        panel(l-3,l+3,d-6,d+6,ink,1);
        line(edge,A(l-2,d,2),A(l,d+3,2));line(gold,A(l,d+3,2),A(l+2,d,2));
        line(gold,A(l-2,d,2),A(l,d-4,2));line('#a56a45',A(l+2,d,2),A(l,d-4,2));
      }
      function post(u){
        block(u,4,16,19,0,5,dark);block(u,4,15,18,5,4,lip);
        for(let i=0;i<4;i++)block(u,4,12,14,9+i*9,8.8,i%2?dark:slate);
        block(u,4,2,16,10,35,bronze);
        block(u,4,15,17,45,3,bronze);block(u,4,16,18,48,5,slate);
        block(u,4,11,13,53,2,dark);block(u,4,7,8,55,2,bronze);
        block(u,4,4,5,57,3,['#ffde98','#e39254','#9b4c37']);
      }
      // A closed path shared by the recessed passage and the walkers' stencil.
      function mouth(n){
        return [[-18,n,0],[-18,n,62],[-16,n,72],[-11,n,80],[-5,n,86],[0,n,90],
          [5,n,86],[11,n,80],[16,n,72],[18,n,62],[18,n,0]];
      }
      if(front){
        if(layer==='sill'){
          threshold(false);
          pane('#09071196',[-50,0,1],[-29,-16,1],[9,-19,1],[7,4,1],[-38,11,1]);
        }else if(layer==='far'){
          post(-37);oak(-34,10,1,29,44,.12);
        }else{
          post(37);oak(35,12,1,29,44,-.12);
        }
      }else if(layer==='mask'){
        // A traveller recedes into the cut in the wall and then reappears
        // above the parapet. Nothing can show through the stone on either side.
        pane('#000',[-135,4,0],[135,4,0],[135,4,118],[-135,4,118]);
        g.globalCompositeOperation='destination-out';pane('#000',...mouth(4));
      }else{
        pane('#10111d',...mouth(0));
        threshold(true);
        // Intrados, recessed threshold and a sliver of light from the corridor.
        const near=mouth(5),far=mouth(-13);
        g.save();path(near);g.clip();
        pane('#0a0a13',...near);
        for(let i=0;i<near.length-1;i++)
          pane(i<4?'#323344':'#1c1c2a',near[i],near[i+1],far[i+1],far[i]);
        for(let i=0;i<4;i++)block(0,-18+i*6,39,6,0,i+1,i%2?dark:slate);
        for(const d of [4,10,16])line('#617887',[d,-12,4],[d,-12,58]);
        oak(-18,-1,-1,22,63,.18);
        g.restore();
        for(const s of [-1,1]){
          const u=s*24;
          for(let j=0;j<7;j++)block(u,1,11,14,j*9,8.9,j%2?dark:slate);
          block(u,2,6,14,9,47,slate);block(u-2,9,1,1,10,44,lip);
          for(const z of [1,55]){block(u,1,14,17,z,5,dark);block(u,1,13,16,z+5,2,lip)}
          const ring=(j,inset,n)=>{
            const [a,,z]=near[s<0?j:10-j];
            return [a+s*inset*(1-(j-1)/4),n,z+inset*((j-1)/4)];
          };
          for(let j=1;j<=4;j++){
            const a=ring(j,0,8),b=ring(j+1,0,8),d=ring(j,10,8),e=ring(j+1,10,8);
            pane(dark[2],ring(j,0,-1),ring(j+1,0,-1),b,a);
            pane(j%2?'#595461':'#474452',a,b,e,d);
            line(ink,a,d);line('#b59672',a,b);line('#73677a',d,e);
          }
        }
        pane(ink,[-5,10,101],[5,10,101],[4,10,89],[0,10,85],[-4,10,89]);
        pane(gold,[-4,10,99],[4,10,99],[0,10,87]);line(edge,[-4,10,99],[4,10,99]);
      }
      return canvas;
    }
    return (front,s,part,target)=>{
      // Zoomed rooms project the mesh straight onto their own pixel grid.
      // Keep native stamps for the walkers' occlusion masks and distant views.
      if(target)return make(front,s,part,target);
      const key=[front,s,part].join(':');
      if(!stamps.has(key))stamps.set(key,make(front,s,part));
      return stamps.get(key);
    };
  })();
