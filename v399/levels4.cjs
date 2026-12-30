'use strict'
// Use the same row depth as the permit check. Columns vary by chapter, but
// the common tile measurements and graph connections must stay untouched.
module.exports=html=>require('./patch.cjs')(html,({put,before,after})=>{
 before('</head>',`<style id="tree-hall-levels4">
 #card .tree399 .ux39-treebody{position:relative}
 #card .tree399 .hall-level4{position:absolute;display:flex;align-items:center;pointer-events:none;user-select:none;gap:7px;transform:translateY(-50%);white-space:nowrap;color:#ac9589;font:17px/1 "Jersey 10",monospace}
 #card .tree399 .hall-level4::after{content:"";flex:1;background:#493337;height:1px}
 #card .tree399 .hall-level4 b{font:inherit;font-size:21px;color:#c5ab8e}
 #card .tree399 .hall-level4.current4 b{color:#edd098}
 #card .tree399 .hall-level4.current4::after{background:#76523a}
 #card .tree399 .hall-level4.tight4{gap:4px;font-size:15px}
 #card .tree399 .hall-level4.mini4{gap:3px}
 #card .tree399 .hall-level4.mini4 b{font-size:17px}
 #card .tree399 .hall-level4.edge4{gap:0;justify-content:center;background:#10101a}
 #card .tree399 .hall-level4.edge4::after{display:none}
 #card .tree399 .hall-level4.edge4 b{font-size:14px}
 </style>`)
 before(' function measure39(){',` const levels4=(group.diagram||group.rows399).map(row=>{
   const level=ydResearch.get(row[0]).depth;
   const line=add(grid,'div','hall-level4');
   line.setAttribute('aria-hidden','true');
   line.dataset.hallLevel=level;
   line.classList.toggle('current4',level===(p.workshop?.rooms?.[group.theme]||0)&&!ledger.missing(ydProjectHall(row[0])));
   const caption=add(line,'span','');
   add(line,'b','',String(level));
   return {line,caption,first:row[0]}
 });
 function placeLevels4(available,margin,extra){
   const room=Math.max(0,Math.floor((available-edges.width)/2))+margin+extra;
   const edge=room<17,tight=room<112,mini=room<60;
   const inset4=Math.max(1,Math.min(10,room-(mini?20:tight?52:101)));
   const width=Math.min(room-inset4,116);
   for(const {line,caption,first} of levels4){
     const [x,y]=placed39.get(first);
     const where=edge?bar:grid;
     if(line.parentNode!==where)where.append(line);
     line.classList.toggle('tight4',tight);
     line.classList.toggle('mini4',mini);
     line.classList.toggle('edge4',edge);
     caption.textContent=mini?'':tight?T('Poz.','Lvl.'):T('Poz. sali','Hall lvl');
     caption.hidden=mini;
     // Only the four-column chronicle can fill a small screen edge to edge.
     // Put its digits on the empty rim, clear of the selection outline.
     const left=edge?-6:margin+extra-width;
     line.style.left=left+'px';
     line.style.top=(y+h/2+(edge?1+parseInt(grid.style.top,10):0))+'px';
     line.style.width=(edge?9:x-left-6)+'px'
   }
 }
`)
 put('   edges.width=2*margin+Math.ceil((layout.cols-1)*pitch)+w;',`   const extra4=zoom?32:0;
   edges.width=extra4+2*margin+Math.ceil((layout.cols-1)*pitch)+w;`)
 put('const x=margin+Math.round(c.x*pitch),y=margin+c.y*height;', 'const x=extra4+margin+Math.round(c.x*pitch),y=margin+c.y*height;')
 after("     if(button){button.style.left=x+'px';button.style.top=y+'px'}\n   }",`
   placeLevels4(available,margin,extra4);`)
 after('   const hallRank=p.workshop?.rooms?.[group.theme]||0;',`
   node.setAttribute('aria-description',T('Poziom sali ','Hall level ')+q.depth);`)
})
