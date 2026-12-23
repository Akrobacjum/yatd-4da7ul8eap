  // The workshop and office inventory use the same portrait, pose and pixel grid.
  function ydProjectIcon(id) {
    const canvas=el('canvas');
    canvas.width=canvas.height=YD_PORTRAIT_SIDE;
    ydExhibit(canvas.getContext('2d'),id,canvas.width/2,canvas.height/2,canvas.width);
    return canvas;
  }
  // Research is always outside the active run. Nothing here changes the run's
  // snapshot. Entering through a display case focuses its actual project.
  function ydTech(card, startItemId=null, onBack=()=>ydOffice(card)) {
    const title=L('Drzewo rozwoju','Research tree');
    const pane=ydPane(card,'tech',title);
    pane.replaceChildren();
    pane.classList.add('tech');
    const heading=el('header','tech-heading'), tally=el('span'), wallet=el('span','tech-coins');
    heading.append(el('h2','',title),tally,wallet);
    const tabs=el('nav','tech-tabs'), field=el('div','tech-field'), map=el('div','tech-map');
    const detail=el('aside','tech-detail'), info=el('div','tech-copy'), footer=el('footer','tech-footer');
    const name=el('strong'), hint=el('div','tech-hint'), status=el('span','tech-status');
    const preview=el('div','tech-preview'), children=el('div','tech-children');
    info.append(name,hint);
    detail.append(preview,info,children,status);
    field.append(map);
    pane.append(heading,tabs,field,detail,footer);
    tabs.setAttribute('aria-label',L('Gałęzie rozwoju','Research branches'));
    field.setAttribute('role','group');
    field.setAttribute('aria-label',title);
    status.setAttribute('role','status');
    const items=new Map(YD_STOCK.map(item=>[item.id,{...item,hall:ydProjectHall(item.id)}]));
    let selected, chapter, layout, state=ydStore();
    // A permit from an older save stays usable even without its exhibition hall.
    function missingHall(id) {
      const {hall}=items.get(id);
      return state.owned.includes(id)||state.halls.includes(hall.theme)?null:hall;
    }
    // Traps and monsters: the level that is unlocked and the price of the next.
    const rankOf=id=>state.projects.find(o=>o.id===id);
    const rankPower=(id,level)=>(TRAPS[id]?L('moc ×','power ×')+fmt2(LVL_POW[level]):L('PŻ i siła ×','HP and strength ×')+fmt2(LVL_MON[level]));
    const last=[], buttons=new Map();
    // What the advice of the newest runs asked for (0.36.2). It leaves the row once it is unlocked.
    const wanted=el('div','tech-wanted');
    let missing=[];
    function pointAtMissing() {
      const list=ydWanted(state);
      if(wanted.isConnected&&list.join()===missing.join())return;
      missing=list;
      wanted.replaceChildren(el('span','',L('Czego Ci brakuje','What you are missing')));
      for(const id of missing) {
        const b=ydButton(wanted,'',' '+items.get(id).name,()=>{
          const at=ydResearch.get(id).chapter;
          if(at!==chapter)open(at,id);else select(id);
          buttons.get(id).focus({preventScroll:true});
        });
        b.dataset.item=id;b.prepend(ydProjectIcon(id));
      }
      wanted.hidden=!missing.length;
      field.dataset.wanted=String(!!missing.length);
      if(!wanted.isConnected)field.prepend(wanted);
    }
    const tabButtons=YD_RESEARCH.map((group,i)=>{
      const b=ydButton(tabs,'tech-tab-'+i,group.label,()=>{if(chapter!==i)open(i)});
      b.append(el('span'));
      return b;
    });
    const observer=new ResizeObserver(()=>{
      if(!pane.isConnected) { observer.disconnect(); return; }
      if(field.clientWidth && field.clientHeight) {
        const restore=map.contains(document.activeElement);
        draw();
        if(restore)buttons.get(selected).focus({preventScroll:true});
      }
    });
    ydButton(footer,'yd-back','‹ '+L('Wróć','Back'),()=>{
      observer.disconnect();
      stopHold();
      onBack();
    },'yd-back');
    const action=ydButton(footer,'tech-action','',()=>{
      if(state.owned.includes(selected)){
        const {rank,rankPrice}=rankOf(selected);
        if(!rankPrice)return;
        const bought=ydBuyRank(selected,rank);
        state=ydStore();
        refresh();
        if(!bought.ok)status.textContent=bought.reason;
        buttons.get(selected).focus({preventScroll:true});
        return;
      }
      const hall=missingHall(selected);
      if(hall) {
        observer.disconnect();
        stopHold();
        ydOffice(card,{room:hall.room});
        return;
      }
      if(!ydOfferable(selected,state.owned)) {
        select(ydResearch.get(selected).parent,true);
        return;
      }
      const result=ydBuy(selected);
      state=ydStore();
      refresh();
      if(!result.ok) status.textContent=result.reason;
      else {
        status.textContent=state.persistent
          ? L('Odblokowano na kolejne rozgrywki.','Unlocked for future runs.')
          : L('Brak zapisu. Projekt dostępny w tej sesji.','Save failed. Available this session only.');
        buttons.get(selected).focus({preventScroll:true});
      }
    });
    function open(index,id) {
      chapter=index;
      const nodes=YD_RESEARCH[index].nodes;
      const available=nodes.filter(n=>!state.owned.includes(n.id)&&ydOfferable(n.id,state.owned));
      selected=id || last[index] || available.find(n=>missing.includes(n.id))?.id || available.find(n=>!missingHall(n.id))?.id || available[0]?.id || nodes[0].id;
      last[index]=selected;
      draw();
    }
    function select(id,focus=false) {
      selected=last[chapter]=id;
      if(typeof ydObserve==='function')ydObserve('tech',{chapter,item:id,action:'select'});
      refresh();
      if(focus) buttons.get(id).focus({preventScroll:true});
    }
    let hold;
    function stopHold() {
      if(!hold)return;
      clearTimeout(hold.timer);
      hold.b.classList.remove('holding');
      hideTip();
      hold=null;
    }
    function tile(id) {
      let consumed=false;
      const b=ydButton(map,'tech-'+id,'',e=>{
        if((!consumed || !e.detail)&&selected!==id)select(id);
        consumed=false;
      },'tech-node');
      ydKeepReading(b,()=>hold?.b===b&&consumed);
      ydHoverTile(b,id);
      b.addEventListener('pointerdown',e=>{
        if(!e.isPrimary || e.button!==0)return;
        stopHold();
        consumed=false;
        try{b.setPointerCapture(e.pointerId)}catch(_){}
        hold={b,x:e.clientX,y:e.clientY,pid:e.pointerId,timer:setTimeout(()=>{
          if(!b.isConnected)return stopHold();
          consumed=true;
          showTip(id,b);
        },380)};
      });
      const end=()=>{if(hold?.b===b)stopHold()};
      b.addEventListener('pointermove',e=>{
        if(hold?.b===b&&hold.pid===e.pointerId&&Math.hypot(e.clientX-hold.x,e.clientY-hold.y)>ydReadSlop(e,consumed)){
          consumed=true;end();
        }
      });
      for(const type of ['pointerup','pointerleave','pointercancel','lostpointercapture','blur'])b.addEventListener(type,end);
      b.addEventListener('contextmenu',e=>e.preventDefault());
      b.addEventListener('keydown',e=>{
        if(e.key===' '&&!e.repeat){
          e.preventDefault();stopHold();hold={b};showTip(id,b);
        }
      });
      b.addEventListener('keyup',e=>{if(e.key===' '){e.preventDefault();end()}});
      return b;
    }
    // Independent trees may start on a lower tier. This keeps siblings together
    // and leaves room for fingers without changing any unlock prerequisites.
    function ranks(width,height,index) {
      const shelves=[];
      const wide=width>height*1.22;
      const starts=(wide
        ? [[0,1],[0,2,2],[0,0,0,0],[0,1,0],[0,0,1],[0,1]]
        : [[0,2],[0,3,3],[0,0,1,2],[0,3,0],[0,3,3],[0,3]])[index];
      let root=-1;
      for(const node of YD_RESEARCH[index].nodes) {
        if(!node.parent)root++;
        const row=(starts[root]||0)+node.depth;
        (shelves[row]??=[]).push(node);
      }
      return shelves;
    }
    function draw() {
      pointAtMissing();
      const width=map.clientWidth,height=map.clientHeight;
      if(!width||!height)return;
      stopHold();
      const sets=YD_RESEARCH.map((_,i)=>ranks(width,height,i));
      const shelves=sets[chapter];
      const rows=Math.max(...sets.map(s=>s.length));
      const cols=Math.max(...sets.flat().map(s=>s.length));
      const pitch=(height-6)/rows;
      const h=Math.min(94,Math.floor(pitch-Math.max(9,pitch*.24)));
      const vertical=Math.min(h*1.65,(height-6)/shelves.length);

      const pad=(height-vertical*shelves.length)/2;
      const gutter=width<500?5:10;
      const w=Math.min(184,Math.floor((width-10)/cols-gutter));
      const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
      svg.setAttribute('aria-hidden','true');
      const defs=document.createElementNS(svg.namespaceURI,'defs');
      for(const [kind,color] of Object.entries({open:'#ebb770',owned:'#86cfb6',locked:'#a5abba',trace:'#ffdb83'})){
        const marker=document.createElementNS(svg.namespaceURI,'marker');
        marker.id='tech-arrow-'+kind;
        for(const [key,val] of Object.entries({markerWidth:8,markerHeight:5,refX:4,refY:5,markerUnits:'userSpaceOnUse'}))marker.setAttribute(key,val);
        const point=document.createElementNS(svg.namespaceURI,'polygon');
        point.setAttribute('points','0,0 8,0 4,5');
        point.setAttribute('fill',color);
        marker.append(point);
        defs.append(marker);
      }
      svg.append(defs);
      map.replaceChildren(svg);
      buttons.clear();
      layout=new Map();
      // Project each row in original traversal order. Neighbours always share
      // an edge-free gap and each connector spans precisely one tier.
      for(const [row,nodes] of shelves.entries()) {
        const spacing=Math.min(210,(width-10)/Math.max(nodes.length,3));

        // Long branches that share a horizontal span run on separate tracks.
        // On a leftward sweep the left source turns first, and vice versa.
        const branches=new Map();
        for(const [col,{id,parent}] of nodes.entries()) {
          let cx=width/2+(col-(nodes.length-1)/2)*spacing;
          if(nodes.length===1 && parent){
            const from=layout.get(parent);
            cx=Math.max(w/2+6,Math.min(width-w/2-6,from.x+from.w/2));
          }
          const x=Math.round(cx-w/2),y=Math.round(pad+row*vertical+(vertical-h)/2);
          const b=tile(id);
          b.dataset.shape=w>=124 && h>=56?'wide':w>=55 && h>=55?'tall':'tile';
          if(b.dataset.shape==='wide')b.style.fontSize=Math.min(17,Math.floor(w*.106))+'px';
          else if(b.dataset.shape==='tall')b.style.fontSize=Math.max(11,Math.min(14,Math.floor(w*.16)))+'px';
          b.dataset.root=String(!parent);
          b.dataset.slim=String(w<48);

          Object.assign(b.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});
          const cost=el('span','tech-cost');
          const label=items.get(id).name;
          // Optional syllable breaks keep the last letter from wrapping on its own.
          const narrow=label.replace('Laboratorium','Labora\u00adtorium').replace('Sanktuarium','Sanktu\u00adarium').replace('Nawiedzona','Nawie\u00addzona').replace('Drogowskaz','Drogo\u00adwskaz').replace('Zapomnienie','Zapom\u00adnienie');
          b.append(ydProjectIcon(id),el('span','tech-name',w<84?narrow:label),cost);
          if(ACTIVE[id]) {
            const pips=el('span','tech-pips');
            pips.append(el('i'),el('i'),el('i'));
            b.append(pips);
          }
          buttons.set(id,b);
          let edge;
          if(parent) {
            const from=layout.get(parent),a=from.x+from.w/2,z=x+w/2;
            const y1=from.y+h-1,y2=y-1;
            if(!branches.has(parent))branches.set(parent,{a,y1,y2,left:a,right:a,level:0,ends:[]});
            const track=branches.get(parent);
            track.left=Math.min(track.left,z);
            track.right=Math.max(track.right,z);
            edge=document.createElementNS(svg.namespaceURI,'path');
            track.ends.push({edge,z});
            edge.dataset.from=parent; edge.dataset.to=id;
            svg.append(edge);
          }
          layout.set(id,{edge,cost,x,y,w,row,col});
        }
        const paths=[...branches.values()];
        for(let i=1;i<paths.length;i++){
          const left=paths[i-1],right=paths[i];
          if(left.right+6>=right.left)right.level=left.level+(left.a+6>=right.left?1:-1);
          else right.level=left.level;
        }
        const lo=Math.min(...paths.map(p=>p.level)),hi=Math.max(...paths.map(p=>p.level));
        for(const {a,y1,y2,level,ends} of paths) {
          const step=Math.min(8,(y2-y1-7)/Math.max(1,hi-lo));
          const m=Math.round((y1+y2)/2-1+(level-(hi+lo)/2)*step);
          for(const {edge,z} of ends)edge.setAttribute('d','M'+a+' '+y1+' V'+m+' H'+z+' V'+y2);
        }
      }
      // Keep genuine item names. Narrow nodes can show only the icon and price,
      // with the selected project's full name permanently visible in the panel.
      for(const b of buttons.values()) {
        const label=b.querySelector('.tech-name');
        if(b.dataset.shape==='tile')continue;
        if(label.scrollWidth>label.clientWidth+1 || b.scrollWidth>b.clientWidth+1) {
          b.style.fontSize='12px';
          if(label.scrollWidth>label.clientWidth+1 || b.scrollWidth>b.clientWidth+1)b.dataset.shape='tile';
        }
      }
      refresh();
    }
    function refresh() {
      const count=missing.length;
      pointAtMissing();
      if(count&&!missing.length&&map.clientHeight)return draw();
      const {coins,owned}=state;
      const have=id=>owned.includes(id);
      tally.textContent=YD_STOCK.filter(o=>have(o.id)).length+' / '+YD_STOCK.length;
      wallet.replaceChildren(ydOfficeIcons().money(coins));
      wallet.setAttribute('aria-label',L('Korony','Crowns')+' '+coins);
      YD_RESEARCH.forEach(({nodes},i)=>{
        const b=tabButtons[i];
        b.setAttribute('aria-pressed',String(i===chapter));
        b.lastChild.textContent=nodes.filter(n=>have(n.id)).length+'/'+nodes.length;
      });
      const path=new Set();
      hint.textContent=ydTouchTips()?L('Przytrzymaj kafelek, aby zobaczyć opis.','Hold a tile for details.'):L('Najedź na kafelek, aby zobaczyć opis.','Hover over a tile for details.');
      for(let k=selected;k;k=ydResearch.get(k).parent)path.add(k);
      for(const [id,b] of buttons) {
        const item=items.get(id), {edge,cost}=layout.get(id);
        const hall=missingHall(id);
        const mode=have(id)?'owned':!hall&&ydOfferable(id,owned)?'open':'locked';
        b.setAttribute('aria-pressed',String(selected===id));
        b.dataset.state=mode;
        b.dataset.hall=String(!!hall);
        b.dataset.route=String(path.has(id));
        b.dataset.wanted=String(missing.includes(id));
        const large=b.dataset.shape==='wide';
        const {rank,rankPrice}=rankOf(id);
        b.dataset.next=String(rankPrice>0);
        b.querySelectorAll('.tech-pips i').forEach((pip,i)=>pip.classList.toggle('on',i<rank));
        cost.textContent=rankPrice?ydRoman(rank+1)+(large?' ♛ ':' ')+rankPrice:have(id)?(large?'✓ '+L('Masz','Owned'):'✓'):(large?'♛ ':'')+item.price;
        if(large&&(rankPrice||!have(id)))ydCrownText(cost);
        b.setAttribute('aria-label',item.name+', '+(have(id)?L('Odblokowano','Owned')+(rank?L(', poziom ',', level ')+rank+L(' z 3',' of 3'):'')+(rankPrice?L(', następny za ',', next for ')+rankPrice+L(' koron',' crowns'):''):
          item.price+L(' koron',' crowns')+(hall?L(', wymagana sala ', ', requires hall ')+hall.name:
            mode==='locked'?L(', zablokowane',', locked'):'')));
        if(edge) {
          const style=path.has(id)?'trace':mode;
          edge.setAttribute('class',style);
          edge.setAttribute('marker-end','url(#tech-arrow-'+style+')');
          if(path.has(id))edge.parentNode.append(edge);
        }
      }
      const item=items.get(selected), parent=ydResearch.get(selected).parent;
      preview.replaceChildren();
      preview.dataset.ranks=String(!!ACTIVE[selected]);
      if(!ACTIVE[selected])preview.append(ydProjectIcon(selected));
      else for(const level of [1,2,3]) {
        const {rank}=rankOf(selected),box=el('div','tech-rank'),price=ydRankPrice(selected,level);
        box.dataset.on=String(level<=rank);
        box.append(ydLevelPreview({type:selected,x:0,y:0},level,'A')||ydProjectIcon(selected),el('b','',ydRoman(level)),
          el('span','','×'+fmt2((TRAPS[selected]?LVL_POW:LVL_MON)[level])),
          level<=rank?el('span','','✓'):ydCrownText(el('span','','♛ '+(level===1?item.price:price))));
        preview.append(box);
      }
      children.replaceChildren();
      const next=YD_RESEARCH[chapter].nodes.filter(n=>n.parent===selected);
      if(next.length)children.append(el('span','',L('Następne projekty','Next projects')));
      for(const {id} of next) {
        ydButton(children,'',items.get(id).name+' ›',()=>select(id,true));
      }
      name.textContent=item.name;

      const got=have(selected), hall=missingHall(selected), gate=!ydOfferable(selected,owned);
      action.dataset.jump=String(!hall&&gate);
      action.dataset.hall=status.dataset.hall=String(!!hall);
      const {rank,rankPrice}=rankOf(selected);
      action.disabled=got?!rankPrice||coins<rankPrice:!hall&&!gate&&coins<item.price;
      if(rankPrice) {
        action.textContent=L('Poziom ','Level ')+ydRoman(rank+1)+'  ·  ♛ '+rankPrice;
        status.textContent=coins<rankPrice?L('Brakuje','Missing')+' ♛ '+(rankPrice-coins)
          :L('Poziom ','Level ')+ydRoman(rank+1)+': '+rankPower(selected,rank+1)+(rank===2&&TRAITS[selected]?L(' i cecha A lub B',' and trait A or B'):'')+'.';
      } else if(got) {
        action.textContent='✓ '+L('Odblokowano','Unlocked');
        status.textContent=item.price?L('Dostępne od początku nowej gry.','Available from the start of a new run.')
          :L('Wyposażenie początkowe.','Starting equipment.');
      } else if(hall) {
        action.textContent=L('Zbuduj salę','Build hall')+'  ·  ♛ '+hall.price;
        status.textContent=L('Wymagana sala','Required hall')+' · '+hall.name;
      } else if(gate) {
        action.textContent='‹ '+items.get(parent).name;
        status.textContent=L('Najpierw odblokuj','First unlock')+' · '+items.get(parent).name;
      } else {
        action.textContent=L('Odblokuj','Unlock')+'  ·  ♛ '+item.price;
        status.textContent=coins<item.price?L('Brakuje','Missing')+' ♛ '+(item.price-coins)
          :L('Na stałe w Twoim lochu.','Permanent unlock.');
      }
      ydCrownText(action);ydCrownText(status);
    }
    // Up and down follow a prerequisite. Left and right keep their existing
    // shortcuts and can also reach the neighbouring siblings at a branch tip.
    field.addEventListener('keydown',e=>{
      if(e.altKey||e.ctrlKey||e.metaKey||!e.key.startsWith('Arrow'))return;
      const here=e.target.closest('.tech-node')?.id.slice(5) || selected;
      const current=ydResearch.get(here),pos=layout.get(here);
      const {nodes}=YD_RESEARCH[chapter];
      const child=nodes.find(n=>n.parent===here)?.id;
      const back=e.key==='ArrowLeft'||e.key==='ArrowUp';
      const adjacent=nodes.find(n=>{
        const p=layout.get(n.id);
        return p.row===pos.row && p.col===pos.col+(back?-1:1);
      })?.id;
      const next=e.key==='ArrowUp'?current.parent:e.key==='ArrowDown'?child:
        (back?current.parent:child)||adjacent;
      if(!next)return;
      e.preventDefault();
      select(next,true);
    });
    pointAtMissing();
    const start=ydResearch.get(startItemId||missing[0]);
    open(start?.chapter||0,start?.id);
    observer.observe(field);
  }
