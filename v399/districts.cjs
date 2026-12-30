'use strict'

// Coordinates belong to the office map only. Keep the saved room keys, ledger
// order, research wings and the two physical door directions unchanged.
function officeRoutes39(plans,owned,memory,proposed=null){
 const available=new Map(plans.map(h=>[h.theme,h.wing]));
 const built=new Set(owned),nodes=[],links=[],byId=new Map(),used=new Set();
 const key=(u,v)=>100*v+u;
 function add(id,anchor,side){
   const wing=id==='study'?'study':id==='memory'?'vault':available.get(id);
   if(!wing||byId.has(id))return;
   let parent=byId.get(anchor),u=parent?parent.u+side:0,v=parent?parent.v+1:0;
   if(nodes.length&&(!parent||used.has(key(u,v)))){
     // Partial legacy or guest snapshots can omit starter halls. Keep every
     // visible room connected, without adding a locked hall to the visit.
     let cost=Infinity;
     for(const hall of nodes)for(const step of [side,-side]){
       const x=hall.u+step,y=hall.v+1;
       if(used.has(key(x,y)))continue;
       const delta=(x-u)**2+(y-v)**2+(step===side?0:1)+(hall.wing===wing?0:.5);
       if(delta<cost){cost=delta;parent=hall;u=x;v=y}
     }
   }
   const item={id,wing,u,v};
   nodes.push(item);byId.set(id,item);used.add(key(u,v));
   if(parent)links.push({parent,item})
 }
 add('study');
 // The central spine stays put as new research and staff rooms open.
 for(const [id,parent,side] of [
   ['steel','study',-1],['green','study',1],
   ['iron','steel',-1],['hoard','steel',1],['beast','green',1],
   ['cells','iron',-1],['album','hoard',-1],['lairs','beast',-1],['mirrors','beast',1]
 ])if(built.has(id))add(id,parent,side);
 if(memory)add('memory','album',1);
 if(built.has('chronicle'))add('chronicle',memory?'memory':'album',-1);

 // Fill each branch independently. Skipping a purchase never creates a gap,
 // and a different purchase order cannot move another district's entrances.
 const district=(anchor,ids,places)=>{
   let i=0;
   const rooms=[anchor];
   const order=ids.includes(proposed)?[...ids.filter(id=>id!==proposed),proposed]:ids;
   for(const id of order)if(built.has(id)){
     const [from,side]=places[i++];
     add(id,rooms[from],side);rooms.push(id)
   }
 };
 district('cells',['watch','workshop','blueprints'],[[0,-1],[1,-1],[2,1]]);
 district('cells',['armory','alchemy','grotto'],[[0,1],[1,-1],[2,1]]);
 district('lairs',['kitchen','tavern','games','lounge','sports'],[[0,1],[1,-1],[1,1],[2,-1],[3,-1]]);
 district('mirrors',['undead','tombs','relics','demons','ritual'],[[0,1],[1,1],[2,-1],[2,1],[3,1]]);
 for(const id of built)if(available.has(id)&&!byId.has(id))add(id,null,1);
 return {nodes,links}
}

// Measure the real label boxes on layout changes only. During pan and zoom,
// reuse their dimensions in CSS pixels, including the translated counters.
function arrangeDoors39(){
 if(stage39!=='ready'&&stage39!=='painting')return;
 const compact=h<=365&&w>440,tiny=String(w<360||compact);
 if(art.dataset.tiny!==tiny)art.dataset.tiny=tiny;
 if(state.hall||state.directory39){
   for(const {control:b} of doors39)if(!b.hidden)b.hidden=true;
   return
 }
 const stamp=w+'x'+h+'-'+tiny+'-'+document.fonts.status;
 if(doors39.stamp!==stamp){
   for(const d of doors39)d.control.hidden=false;
   for(const d of doors39){
     d.hw=Math.ceil(d.control.offsetWidth/2);
     d.hh=Math.ceil(d.control.offsetHeight/2)
   }
   doors39.stamp=stamp
 }
 const taken=[];
 for(const d of doors39){
   const {node,control:b,hw,hh}=d;
   const x=ox+node.X*k,y=oy+node.Y*k;
   const mid=node===desk,offset=w<h?Math.round(k*unit*(pitch===55?6.3:mid?4.7:5.85))+(mid?20:14):Math.round(k*unit*(pitch===55?4.7:3.85));
   // At the furthest phone zoom a single tab is wider than three rooms.
   // Keep the study entrance just outside the miniature footprint instead.
   const miniature=w<h&&k*run<56;
   const prefer=miniature?y-k*216-hh-5:y+offset+(compact&&mid?20:0);
   let pos=null;
   if((mid||!miniature)&&node.box&&x>=0&&x<=w&&y>=0&&y<h&&hw+3<w/2&&hh+3<h/2){
     const left=Math.round(clip(x,hw+3,w-hw-3));
     const top=Math.round(clip(prefer,hh+3,h-hh-3));
     // Keep the label local to its doorway. When zoomed far out an omitted
     // secondary label is preferable to a pointer over a different hall.
     for(const [a,b] of [[left,top],[left,top+hh],[left,top-hh],[left,top+hh*2+5],[left,top-hh*2-5]]){
       if(b<hh+2||b>h-hh-2||Math.abs(b-prefer)>Math.max(28,k*92))continue;
       if(taken.some(r=>Math.abs(a-r.x)<hw+r.hw+5&&Math.abs(b-r.y)<hh+r.hh+5))continue;
       pos={x:a,y:b,hw,hh};break
     }
   }
   if(b.hidden===!!pos)b.hidden=!pos;
   d.bounds=pos;
   if(!pos)continue;
   taken.push(pos);
   b.style.left=pos.x+'px';b.style.top=pos.y+'px'
 }
}

module.exports=html=>{
 const start=html.indexOf('function visit39(card,restore,forceTree,goBack,guest391=null){')
 const end=html.indexOf('  function ydOffice(card,restore=null,guest=null){',start)
 if(start<0||end<0)throw Error('Missing office view')
 const view=require('./patch.cjs')(html.slice(start,end),({put,span,all})=>{
 span(' function officeRoutes39(plans,owned,memory){',' const memory=true;',' '+officeRoutes39.toString()+'\n')
 put('const plots39=JSON.stringify([pitch,p.halls,memory]);',"const plots39=JSON.stringify(['districts',pitch,nodes.map(n=>n.id),memory]);")
 put('officeRoutes39(ydHallPlans,[...p.halls,id],true)','officeRoutes39(ydHallPlans,[...p.halls,id],true,id)')
 span('function arrangeDoors39(){',' const color={gallery:',arrangeDoors39.toString()+'\n')
 put("const hits=doors39.filter(d=>!d.control.hidden).map(({control:b})=>({x:parseFloat(b.style.left)-75,y:parseFloat(b.style.top)-25,w:150,h:50}));",
     "const hits=doors39.filter(d=>!d.control.hidden&&d.bounds).map(({bounds:r})=>({x:r.x-r.hw-3,y:r.y-r.hh-3,w:2*r.hw+6,h:2*r.hh+6}));")
 put('if(X<1||X+size>w-1||Y<1||Y+22>h-1||captions.some',`if(doors39.some(({control,bounds:r})=>!control.hidden&&r&&X<r.x+r.hw+4&&X+size>r.x-r.hw-4&&Y<r.y+r.hh+4&&Y+22>r.y-r.hh-4))continue;
       if(X<1||X+size>w-1||Y<1||Y+22>h-1||captions.some`)
 // On a wide desk show the entire starter office, without shrinking late
 // offices to thumbnails or overriding an explicitly saved camera position.
 put('const startScale39=()=>Math.max(base39(),',`const whole399=()=>w>h&&base39()*run>=150;
 const homeX399=()=>whole399()?centerX39/run:0;
 const startScale39=()=>whole399()?base39():Math.max(base39(),`)
 put('const homeRow39=()=>Math.min(2.48,','const homeRow39=()=>whole399()?centerY39/rise:Math.min(2.48,')
 put('const cx=last?.cx||0,cy=last?.cy??homeRow39();','const cx=last?.cx??homeX399(),cy=last?.cy??homeRow39();')
 put('dx=(box.x0+box.x1)*.5*next;dy=', 'dx=((box.x0+box.x1)*.5-run*homeX399())*next;dy=')
 put('x:run*(old.cx||0),y:rise*(old.cy??homeRow39())','x:run*(old.cx??homeX399()),y:rise*(old.cy??homeRow39())')
 all('const h=ydHallPlans.find(h=>h.room===restore.room);',`const h=ydHallPlans.find(h=>h.room===restore.room||h.theme===restore.room);
   if(restore.room==='memory'||restore.room==='study'){state.hall=restore.room;state.directory39=false;state.tab='open'}`)
 })
 return html.slice(0,start)+view+html.slice(end)
}
module.exports.routes=officeRoutes39
