  // Spread the two packs in shallow arcs. Keep at least 66% of each
  // card's width visible so its centre is always a drop target.
  function ydFanCards(slots) {
    const packs=[...slots.querySelectorAll('[data-zone]')];
    if(!packs.length)return;
    const sizes=packs.map(zone=>zone.querySelectorAll('.slot').length);
    const sum=sizes.reduce((a,b)=>a+b,0);
    const share=Math.max(.56,Math.min(.73,sizes[0]/Math.max(1,sum)));
    slots.style.gridTemplateColumns='minmax(0,'+share+'fr) minmax(0,'+(1-share)+'fr)';
    const bounds=packs.map(zone=>[zone.clientWidth,zone.clientHeight]);
    packs.forEach((zone,idx)=>{
      const cards=[...zone.querySelectorAll('.slot')],n=cards.length;
      const W=bounds[idx][0]-10,H=bounds[idx][1]-9;
      if(!n||W<=0||H<=0)return;
      // Split only if the extra row materially increases card visibility.
      let best;
      for(let rows=1;rows<=Math.min(3,n);rows++){
        const cols=Math.ceil(n/rows);
        const w=Math.min(116,W/(1.17+.66*(cols-1)),(H/rows-3)/1.62);
        if(!best||w>best.w*1.08)best={rows,cols,w};
      }
      const {rows,cols,w}=best,h=1.4*w,rowH=Math.min(H/rows,h*1.16+4);
      cards.forEach((card,i)=>{
        const big=n%rows||rows;
        const row=i<big*cols?Math.floor(i/cols):big+Math.floor((i-big*cols)/(cols-1));
        const count=row<big?cols:cols-1;
        const col=i-row*cols+Math.max(0,row-big);
        const offset=col-(count-1)/2;
        const t=count<2?0:offset*2/(count-1);
        const angle=t*Math.min(6,(count-1)*1.5);
        const step=count<2?0:Math.min(w*.92,(W-w*1.17)/(count-1));
        const sag=.079*w*t*t;
        card.style.width=w+'px';card.style.height=h+'px';
        card.style.left=((W+10-w)*.5+offset*step)+'px';
        card.style.top=((H+9-h)*.5+rowH*(row-(rows-1)/2)+sag-w*.045-1)+'px';
        card.style.setProperty('--tilt',angle+'deg');
      });
    });
  }
