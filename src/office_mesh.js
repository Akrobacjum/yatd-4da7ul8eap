  // Camera basis at the dungeon's 30-degree pitch, expressed in screen
  // pixels per horizontal tile half-width. Meshes keep their Z until draw.
  function ydOfficeMesh(c,x,y,unit=1,dir=1){
    const point=(u,v,z=0)=>[x+dir*unit*(u-v),y+unit*((u+v)*.5-z)];
    const face=(vertices,color)=>{
      if(!color)return;
      c.beginPath();
      for(const vertex of vertices)c.lineTo(...point(...vertex));
      c.closePath();c.fillStyle=color;c.fill();
    };
    function line(a,b,color,width=1){
      const [x0,y0]=point(...a),[x1,y1]=point(...b);
      const n=Math.max(Math.ceil(Math.abs(x1-x0)),Math.ceil(Math.abs(y1-y0)),1);
      const k=Math.max(1,Math.round(width*unit));
      c.fillStyle=color;
      for(let i=0;i<=n;i++)c.fillRect(Math.round(x0+(x1-x0)*i/n),Math.round(y0+(y1-y0)*i/n),k,k);
    }
    function box(u,v,z,w,d,h,[top,left,right]){
      const a=u-w/2,b=u+w/2,l=v-d/2,r=v+d/2,f=z+h;
      if(h){
        face([[a,r,z],[b,r,z],[b,r,f],[a,r,f]],dir===1?left:right);
        face([[b,r,z],[b,l,z],[b,l,f],[b,r,f]],dir===1?right:left);
      }
      face([[a,l,f],[b,l,f],[b,r,f],[a,r,f]],top);
    }
    function cylinder(u,v,z,r,h,[top,left,right],n=12){
      const cap=[],base=[];
      for(let i=0;i<n;i++){
        const angle=i*2*Math.PI/n;
        const a=u+r*Math.cos(angle),b=v+r*Math.sin(angle);
        cap.push([a,b,z+h]);base.push([a,b,z]);
      }
      for(let i=0;i<n;i++){
        const j=(i+1)%n,du=base[j][1]-base[i][1],dv=base[i][0]-base[j][0];
        if(du+dv>0)face([base[i],base[j],cap[j],cap[i]],dir*(du-dv)>0?right:left);
      }
      face(cap,top);
    }
    return {box,point,face,line,cylinder};
  }
