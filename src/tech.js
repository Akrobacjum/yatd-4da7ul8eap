  // The workshop and office inventory use the same portrait, pose and pixel grid.
  function ydProjectIcon(id) {
    const canvas=el('canvas');
    canvas.width=canvas.height=YD_PORTRAIT_SIDE;
    ydExhibit(canvas.getContext('2d'),id,canvas.width/2,canvas.height/2,canvas.width);
    return canvas;
  }
  function ydGoalName(id){
    return (ydResearchKits.get(id)||ydResearchStock.get(id))?.name||'';
  }
  // Selecting a project here never buys it. Only the original buttons in the
  // tree and the room have permission to change the wallet.
  function ydGoalSheet(pane,selected,onClose){
    const p=ydAlbumOwner(!!window.YD.demo), {glyph,money}=ydOfficeIcons();
    const shade=el('div','goal-shade'), sheet=el('section','goal-sheet');
    const title=L('Cel badań','Research goal');
    sheet.setAttribute('role','dialog');
    sheet.setAttribute('aria-modal','true');
    sheet.setAttribute('aria-label',title);
    const head=el('header'), choices=el('nav','goal-choices'), body=el('div','goal-body');
    head.append(el('h2','',title),money(p.coins));
    const note=el('div','goal-note'), cost=el('div','goal-cost'), bar=el('div','goal-progress');
    bar.append(el('div'));
    bar.setAttribute('role','progressbar');
    bar.setAttribute('aria-label',L('Odblokowane kroki i zebrane korony','Unlocked steps and available crowns'));
    const list=el('ol','goal-steps yd-scroll'), footer=el('footer'), message=el('div','goal-help');
    body.append(note,cost,bar,list);
    list.tabIndex=0;
    list.setAttribute('aria-label',L('Pozostałe zakupy','Remaining purchases'));
    cost.setAttribute('aria-live','polite');
    const controls=el('div','goal-buttons');
    const exit=ydButton(controls,'goal-close',L('Wróć','Back'),()=>close());
    const save=ydButton(controls,'goal-save','',()=>{
      const id=choice===p.goal?'':choice;
      if(!ydPinResearch(id)){
        message.textContent=L('Odśwież drzewo, aby sprawdzić dostępność.','Reopen the tree to check availability.');
        return;
      }
      close(id);
    });
    footer.append(message,controls);
    sheet.append(head,choices,body,footer);
    pane.inert=true;
    shade.append(sheet);
    pane.after(shade);
    function close(id){
      shade.remove();
      pane.inert=false;
      onClose(id);
    }
    shade.addEventListener('click',e=>{if(e.target===shade)close()});
    let choice;
    const buttons=new Map();
    // Keep an earlier single-project goal reachable after browsing away.
    const add=(id,name,icon)=>{
      const b=ydButton(choices,'goal-'+id.replace(':','-'),'',()=>show(id));
      b.append(ydProjectIcon(icon),el('span','',name));
      b.setAttribute('aria-label',name+(ydResearchKits.has(id)?'':' · '+ydGoalName(id)));
      if(id===p.goal)b.dataset.pinned='true';
      buttons.set(id,b);
    };
    add(selected,L('Kafelek','Tile'),selected);
    if(p.goal&&p.goal!==selected&&!ydResearchKits.has(p.goal))
      add(p.goal,L('Cel','Goal'),p.goal);
    for(const [id,kit] of ydResearchKits)add(id,kit.name,kit.ids[0]);
    function show(id){
      choice=id;
      const kit=ydResearchKits.get(id), budget=ydResearchBudget(p,id);
      const route=ydResearchRoute(p,id), current=p.goal===id;
      for(const [key,b] of buttons)b.setAttribute('aria-pressed',String(key===id));
      note.replaceChildren(el('strong','',ydGoalName(id)),el('span','',kit?.tip||ydResearchStock.get(id).desc));
      cost.replaceChildren();
      bar.hidden=!budget;
      list.replaceChildren();
      if(budget){
        const {cost:total,missing}=budget;
        const amount=el('span','',L('Koszt','Cost'));
        amount.append(money(total));
        const gap=el('span','',missing?L('Brakuje','Short by'):L('Masz komplet koron','Fully funded'));
        if(missing)gap.append(money(missing));
        cost.append(amount,gap);
        // Spending on a planned step should not make the progress bar regress.
        const starter={owned:YD_KIT,halls:ydBuiltHalls([],YD_KIT),coins:0};
        const base=ydResearchBudget(starter,id)?.cost||total;
        bar.firstChild.style.width=(100*(1-missing/base))+'%';
        bar.setAttribute('aria-valuenow',String(Math.round(100*(1-missing/base))));
        bar.dataset.ready=String(!missing);
        for(const row of route){
          const item=el('li');
          const room=row.type==='hall';
          if(!room&&(kit?.ids||[id]).includes(row.id))item.dataset.key='true';
          item.append(room?glyph('hammer'):ydProjectIcon(row.id),
            el('span','',(room?L('Sala · ','Hall · '):'')+row.name),money(row.price));
          list.append(item);
        }
      }else cost.append(el('span','',L('✓ Wszystko odblokowane','✓ All unlocked')));
      list.scrollTop=0;
      save.disabled=!budget;
      save.dataset.pinned=String(current);
      save.textContent=current?L('Odepnij cel','Unpin goal'):!budget?L('Gotowe','Complete'):
        p.goal?L('Zmień cel','Replace goal'):L('Przypnij cel','Pin goal');
      if(!save.disabled)save.prepend(glyph('pin'));
      message.textContent=p.goal?L('Przypięty cel · ','Pinned goal · ')+ydGoalName(p.goal)
        :L('Przypięcie celu nie wydaje koron.','Pinning a goal spends no crowns.');
    }
    show(p.goal||selected);
    buttons.get(choice).focus({preventScroll:true});
    return ()=>exit.click();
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
    let selected, chapter, layout, closeSheet, state=ydStore();
    // A permit from an older save stays usable even without its exhibition hall.
    function missingHall(id) {
      const {hall}=items.get(id);
      return state.owned.includes(id)||state.halls.includes(hall.theme)?null:hall;
    }
    const last=[], buttons=new Map();
    const tabButtons=YD_RESEARCH.map((group,i)=>{
      const b=ydButton(tabs,'tech-tab-'+i,group.label,()=>open(i));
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
      if(closeSheet)return closeSheet();
      observer.disconnect();
      stopHold();
      onBack();
    },'yd-back');
    function nextProject(){
      const p=ydReadProfile();
      return p.goal?ydResearchRoute(p,p.goal)[0]?.project:null;
    }
    function goTo(id){
      open(ydResearch.get(id).chapter,id);
      buttons.get(id)?.focus({preventScroll:true});
    }
    const plan=ydButton(footer,'tech-goal',L('Cel badań','Set goal'),()=>{
      stopHold();
      closeSheet=ydGoalSheet(pane,selected,id=>{
        closeSheet=null;
        state=ydStore();
        if(id&&nextProject())goTo(nextProject());
        else {refresh();plan.focus({preventScroll:true})}
        if(id!==undefined&&!state.persistent)
          status.textContent=L('Brak zapisu. Cel tylko na tę sesję.','Storage unavailable. Goal kept this session only.');
      });
    });
    plan.setAttribute('aria-haspopup','dialog');
    const action=ydButton(footer,'tech-action','',()=>{
      if(state.owned.includes(selected)){
        const id=nextProject();
        if(id)goTo(id);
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
      const prior=ydReadProfile().goal,result=ydBuy(selected);
      state=ydStore();
      refresh();
      if(!result.ok) status.textContent=result.reason;
      else {
        status.textContent=state.persistent
          ? prior&&!ydReadProfile().goal?L('Cel osiągnięty!','Goal complete!'):L('Odblokowano na kolejne rozgrywki.','Unlocked for future runs.')
          : L('Brak zapisu. Projekt dostępny w tej sesji.','Save failed. Available this session only.');
        buttons.get(selected).focus({preventScroll:true});
      }
    });
    function open(index,id) {
      chapter=index;
      const nodes=YD_RESEARCH[index].nodes;
      const available=nodes.filter(n=>!state.owned.includes(n.id)&&ydOfferable(n.id,state.owned));
      selected=id || last[index] || available.find(n=>!missingHall(n.id))?.id || available[0]?.id || nodes[0].id;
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
        if(!consumed || !e.detail)select(id);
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
        ? [[0,1],[0,2,2],[0,0,0,0],[0,1],[0,0,1]]
        : [[0,2],height>=426?[0,3,4]:[0,2,3],[0,0,1,2],[0,3],[0,0,2]])[index];
      let root=-1;
      for(const node of YD_RESEARCH[index].nodes) {
        if(!node.parent)root++;
        const row=(starts[root]||0)+node.depth;
        (shelves[row]??=[]).push(node);
      }
      return shelves;
    }
    function draw() {
      const width=field.clientWidth,height=field.clientHeight;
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

          Object.assign(b.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});
          const cost=el('span','tech-cost');
          const label=items.get(id).name;
          // Optional syllable breaks keep the last letter from wrapping on its own.
          const narrow=label.replace('Laboratorium','Labora\u00adtorium').replace('Sanktuarium','Sanktu\u00adarium').replace('Nawiedzona','Nawie\u00addzona');
          b.append(ydProjectIcon(id),el('span','tech-name',w<84?narrow:label),cost);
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
      const p=ydReadProfile(),budget=ydResearchBudget(p);
      const planned=new Set(budget?ydResearchRoute(p,p.goal).map(row=>row.project):[]);
      plan.dataset.active=String(!!budget);
      plan.textContent=budget?L('Mój cel','My goal'):L('Cel badań','Set goal');
      hint.textContent=!budget?(ydTouchTips()?L('Przytrzymaj kafelek, aby zobaczyć opis.','Hold a tile for details.'):L('Najedź na kafelek, aby zobaczyć opis.','Hover over a tile for details.')):
        ydGoalName(p.goal)+' · '+(budget.missing?L('brakuje ','short by ')+budget.missing:L('wystarczy koron','fully funded'));
      hint.classList.toggle('tech-progress',!!budget);
      for(let k=selected;k;k=ydResearch.get(k).parent)path.add(k);
      for(const [id,b] of buttons) {
        const item=items.get(id), {edge,cost}=layout.get(id);
        const hall=missingHall(id);
        const mode=have(id)?'owned':!hall&&ydOfferable(id,owned)?'open':'locked';
        b.setAttribute('aria-pressed',String(selected===id));
        b.dataset.state=mode;
        b.dataset.hall=String(!!hall);
        b.dataset.route=String(path.has(id));
        b.dataset.planned=String(planned.has(id));
        const large=b.dataset.shape==='wide';
        cost.textContent=have(id)?(large?'✓ '+L('Masz','Owned'):'✓'):(large?'♛ ':'')+item.price;
        if(large&&!have(id))ydCrownText(cost);
        b.setAttribute('aria-label',item.name+', '+(have(id)?L('Odblokowano','Owned'):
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
      preview.replaceChildren(ydProjectIcon(selected));
      children.replaceChildren();
      const next=YD_RESEARCH[chapter].nodes.filter(n=>n.parent===selected);
      if(next.length)children.append(el('span','',L('Następne projekty','Next projects')));
      for(const {id} of next) {
        ydButton(children,'',items.get(id).name+' ›',()=>select(id,true));
      }
      name.textContent=item.name;

      info.scrollTop=0;
      const got=have(selected), hall=missingHall(selected), gate=!ydOfferable(selected,owned);
      action.dataset.jump=String(!hall&&gate);
      action.dataset.hall=status.dataset.hall=String(!!hall);
      action.disabled=got||(!hall&&!gate&&coins<item.price);
      if(got) {
        action.disabled=!budget;
        action.textContent=budget?L('Kolejny krok','Next step'):'✓ '+L('Odblokowano','Unlocked');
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
    const start=ydResearch.get(startItemId||nextProject());
    open(start?.chapter||0,start?.id);
    observer.observe(field);
  }
