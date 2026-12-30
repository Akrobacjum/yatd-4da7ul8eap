
'use strict'
module.exports=function research(html){
 let start=html.indexOf('function officeLedger39('),end=html.indexOf('function upgrade39(to,q,id)',start);
 if(start<0||end<0)throw Error('Missing 398 office')
 let t=html.slice(start,end)
 function rep(a,b){
   if(!t.includes(a))throw Error('Missing research hook '+a.slice(0,100))
   t=t.replace(a,()=>b)
 }
 function block(a,b,v){
   const i=t.indexOf(a),j=t.indexOf(b,i);if(i<0||j<0)throw Error('Missing range '+a)
   t=t.slice(0,i)+v+t.slice(j)
 }
 block('let k=id;\n   while(k){','if(item.owned&&item.rankPrice)',`const stack=new Set(),ranks={...state.workshop?.rooms};
   function visit(k){
     if(visited.has(k))return;
     if(stack.has(k)||!research.has(k))throw Error('Invalid parent '+k);
     const permit=items.get(k),q=research.get(k);
     if(!permit.owned){
       stack.add(k);
       for(const need of q.parents||[q.parent])if(need)visit(need);
       stack.delete(k);
       const h=rooms.get(k);
       if(missing(h)&&!paid.has(h.theme)){steps.push(hallOrder(h));paid.add(h.theme)}
       let l=ranks[h.theme]||0;
       while(l<q.depth){
         const cost=ydRoomPrices[ydRoomWing(h.theme)][l++];
         steps.push({op:'room',cost,level:l,id:h.theme,name:h.name});
       }
       ranks[h.theme]=l;
       steps.push({op:'permit',id:k,name:permit.name,cost:permit.price});
     }
     path.push(permit);visited.add(k);
   }
   visit(id);
   `)
 rep("const tabs=add(root,'nav','ux39-branches');",`const tabs=add(root,'nav','switch399');
 root.classList.add('tree399');`)
 block('YD_RESEARCH.forEach((g,i)=>{','let pitch=0,height=0',`state.wings399??=[0,10];
 state.recent399=[chapter,...(state.recent399||[]).filter(n=>n!==chapter)].slice(0,4);
 const wing=chapter<10?0:1;
 state.wings399[wing]=chapter;
 const labels=[T('Rodziny','Families'),T('Loch','Dungeon')];
 const openHall=i=>enter(state.locations.get(i)?.id||YD_RESEARCH[i].nodes[0].id);
 const count=g=>g.nodes.filter(n=>ledger.items.get(n.id).owned).length+'/'+g.nodes.length;
 const choose=(which)=>{
   const d=add(root,'dialog','rooms399');
   d.setAttribute('aria-label',T('Zmień salę','Change hall'));
   const top=add(d,'div','search399'),search=add(top,'input','');
   search.type='search';search.placeholder=T('Sala, rodzina lub projekt','Hall, family or project');
   search.setAttribute('aria-label',search.placeholder);
   button(top,'close-rooms399',T('Wróć','Back'),()=>d.close());
   const row=add(d,'div','wings399'),list=add(d,'div','hallList399');
   const wings=labels.map((v,i)=>button(row,'wing399-'+i,v,()=>{which=i;search.value='';show()}));
   const norm=s=>String(s||'').trim().toLowerCase().replace(/ł/g,'l').normalize('NFD').replace(/[\\u0300-\\u036f]/g,'');
   const go=k=>{d.close();enter(k);requestAnimationFrame(()=>document.querySelector('[data-node="'+k+'"]')?.focus({preventScroll:true}))};
   function show(){
     list.replaceChildren();list.scrollTop=0;const term=norm(search.value);
     wings.forEach((b,i)=>mark(b,!term&&which===i));
     const hall=i=>{
       const g=YD_RESEARCH[i],key=state.locations.get(i)?.id||g.nodes[0].id;
       const b=button(list,'',g.label,()=>go(key));
       b.prepend(ydProjectIcon(key));add(b,'small','',count(g));mark(b,i===chapter);
     };
     if(!term&&state.recent399.length>1){
       add(list,'h3','',T('Ostatnie sale','Recent halls'));
       state.recent399.filter(i=>i!==chapter).forEach(hall);
       add(list,'h3','',labels[which]);
     }
     YD_RESEARCH.forEach((g,i)=>{
       const room=ydProjectHall(g.nodes[0].id);
       if(!term){if((i<10?0:1)===which)hall(i);return}
       if(norm(g.label+' '+room.name).includes(term))hall(i);
       for(const n of g.nodes){
         const item=ledger.items.get(n.id);if(!norm(item.name).includes(term))continue;
         const b=button(list,'',item.name,()=>go(n.id));b.dataset.match=norm(item.name);b.prepend(ydProjectIcon(n.id));add(b,'small','',g.label)
       }
     });
     if(term){const best=Array.from(list.children).find(b=>b.dataset.match===term);if(best)list.prepend(best)}
     if(!list.children.length)add(list,'p','',T('Brak wyników','No matches'));
   }
   d.addEventListener('close',()=>d.remove(),{once:true});
   search.oninput=show;search.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter'){e.preventDefault();list.querySelector('button')?.click()}};
   show();d.showModal();if(matchMedia('(pointer:coarse)').matches)row.firstChild.focus();else search.focus()
 };
 labels.forEach((label,i)=>mark(button(tabs,'tree-wing399-'+i,label,()=>wing===i?choose(i):openHall(state.wings399[i])),i===wing));
 const switcher=button(tabs,'change-hall399',group.label,()=>choose(wing));
 add(switcher,'small','',T('Zmień salę','Change hall')+' · '+count(group));
 switcher.setAttribute('aria-haspopup','dialog');
 `)
 block('function branchLayouts39(group){','const branches39=',`function branchLayouts39(group){
   const rows=group.diagram||group.rows399,cols=Math.max(...rows.map(r=>r.length));
   const cells=rows.flatMap((r,y)=>r.map((id,x)=>({id,y,x:x+(cols-r.length)/2})));
   return [{cells,cols,rows:rows.length,parts:1}]
 }
 `)
 rep(`const bar=add(root,'div','ux39-treebody');`,`const bar=add(root,'div','ux39-treebody');
 root.append(tabs);`)
 rep('for(const hit of [false,true])for(const q of group.nodes){',`for(const hit of [false,true])for(const child of group.nodes)for(const parent399 of (child.parents||[child.parent])){
     if(!parent399||!placed39.has(parent399))continue;
     const q={id:child.id,parent:parent399};`)
 rep("const title39=add(dock39,'div','research-title39');title39.setAttribute('aria-live','polite');",`const title39=add(dock39,'div','a11y399');title39.setAttribute('aria-live','polite');`)
 rep("else add(end39,'div','ux39-have',T('Projekt gotowy','Project ready'));",`else add(end39,'div','ux39-have',q.item.name+' · '+T('Projekt gotowy','Project ready'));
 const b=end39.querySelector('button');
 if(b&&q.next){
   const step=q.next, txt=b.querySelector('.ux39-label');
   if(txt&&step.op==='permit'&&step.id===id)txt.textContent=T('Zbadaj projekt','Research project');
   if(txt&&step.op==='room')txt.textContent=T('Rozbuduj','Upgrade')+' · '+step.name+' '+ydRoman(step.level);
   b.setAttribute('aria-label',q.item.name+' · '+b.textContent);
   b.title=q.item.name+' · '+T('Łącznie ','Total ')+q.total+' K'
 }`)
 t=t.replaceAll('!ydOfferable(q.id,p.owned)||ledger.missing(ydProjectHall(q.id))','!ydAccess399(p,q.id)')
 rep("rank=3;visible=hall39(id).items.filter","visible=hall39(id).items.filter")
 rep("if(!id||id==='album'||id==='chronicle'||!live39()", "if(!id||id==='album'||!live39()")
 rep("if(h.theme==='album'||h.theme==='chronicle')return;", "if(h.theme==='album')return;")
 rep("add(line,'b','',pct(rank)+(q?' → '+pct(rank+1):''));",`const power=ydPowerRooms399(live39())[h.theme]||0;
 add(line,'b','',pct(power));
 if(h.items.length)add(box,'small','',T('Dostęp do rzędów 0–','Rows unlocked 0–')+rank+' · '+T('Premia ','Bonus ')+power+'/3');`)
 const css=`<style id="tree399">
 #card .ux39.tree.tree399{grid-template-rows:auto minmax(0,1fr) auto minmax(45px,56px);gap:5px}
 #card .ux39.tree.tree399 .research-dock39{grid-template-columns:100%;width:min(100%,720px)}
 #card .ux39.tree.tree399 .a11y399{position:absolute;overflow:hidden;clip-path:inset(100%);height:1px;width:1px}
 #card .tree399 .switch399,#card .tree399 .wings399,#card .tree399 .search399{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr) minmax(0,2fr);gap:4px;justify-self:center;width:min(100%,720px)}
 #card .tree399 .switch399 button,#card .tree399 .wings399 button,#card .tree399 .rooms399 button{min-width:0;padding:4px;line-height:1.04;min-height:42px;font-size:clamp(14px,1.8vw,19px);white-space:normal;overflow-wrap:anywhere}
 #card .tree399 #change-hall399{display:grid;place-items:center;gap:2px}
 #card .tree399 .switch399 small,#card .tree399 .rooms399 small{font-size:13px;font-weight:400;color:#d4be9e}
 #card .tree399 .rooms399{box-sizing:border-box;position:fixed;inset:0;margin:auto;padding:12px;width:min(650px,96vw);height:min(600px,90dvh);max-height:calc(100dvh - 24px);background:#12121b;color:#f6e1bb;border:1px solid #97714c;border-radius:10px;overflow:hidden}
 #card .tree399 .rooms399[open]{display:grid;grid-template-rows:auto auto 1fr;gap:7px}
 #card .tree399 .rooms399::backdrop{background:#030408c0}
 #card .tree399 .search399{grid-template-columns:1fr auto}
 #card .tree399 .rooms399 input{background:#090b12;border:1px solid #746452;padding:6px;color:#ffe5bb;min-width:0;font:17px var(--font-body)}
 #card .tree399 .wings399{grid-template-columns:1fr 1fr}
 #card .tree399 .hallList399{min-height:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px;align-content:start;overflow:auto;touch-action:pan-y}
 #card .tree399 .hallList399 button{display:grid;grid-template-columns:32px 1fr;align-items:center;text-align:left;gap:3px;min-height:56px}
 #card .tree399 .hallList399 canvas{grid-row:span 2;width:32px;height:32px;image-rendering:pixelated}
 #card .tree399 .hallList399 h3{grid-column:1/-1;margin:4px 0;font-size:17px}
 #card .tree399 .hallList399 small{grid-column:2}
 #card .tree399 :is(.switch399,.rooms399) button[aria-pressed=true]{border-color:#e8bc78;background:#39281e;color:#ffe6bc}
 @media(max-height:460px){#card .ux39.tree.tree399{gap:2px;grid-template-rows:auto minmax(0,1fr) auto 42px}#card .tree399 .switch399 button{min-height:34px}}
 </style>`
 return (html.slice(0,start)+t+html.slice(end)).replace('</head>',()=>css+'</head>')
}

