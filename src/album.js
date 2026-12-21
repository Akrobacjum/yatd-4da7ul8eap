  // Album data lives outside the run. Only render the open page, particularly
  // on phones where drawing every unique illustration at once is expensive.
  function ydAlbum(card,back=()=>ydOffice(card),restore=null) {
    const data=ydCardCollection(), seen=new Set(data.cards), fused=new Set(data.fused);
    const groups=[
      {label:L('Talia','Deck'),list:[]},
      {label:L('Runy','Runes'),list:[]},
      {label:L('Dary','Gifts'),list:[]},
      {label:L('Jednorazowe','Instant'),list:[]}
    ];
    for(const u of UPGRADES){
      if(u.kind!=='card'&&u.kind!=='instant')continue;
      groups[u.group==='heart'?2:u.kind==='instant'?3:0].list.push({
        ...u,owned:seen.has(u.id),fused:fused.has(u.id),color:RAR_COLOR[u.rar]
      });
    }
    for(const [id,f] of Object.entries(FAMILIES)){
      const level=data.runes[id]||0;
      groups[1].list.push({id,name:f.name,level,owned:level>0,color:f.color,kind:'rune',
        text:id==='treasure'?L('Każdy poziom zwiększa chciwość z łupów o 8%.','Each level adds 8% greed from loot.'):
          L('Każdy poziom zwiększa moc tego rodu o 8% i skraca czas odnowienia o 4%.',
            'Each level adds 8% power and reduces cooldowns by 4% for this family.')});
    }
    let count=0,total=0;
    for(const g of groups){
      g.list.sort((a,b)=>Number(b.owned)-Number(a.owned));
      g.owned=g.list.filter(u=>u.owned).length;
      total+=g.list.length;count+=g.owned;
    }
    const title=L('Kolekcja kart','Card collection');
    const pane=ydPane(card,'album',title);
    pane.replaceChildren();pane.classList.add('album');
    const head=el('header','al-head'),tabs=el('nav','al-tabs'),field=el('div','al-field');
    const footer=el('footer','al-footer'),pager=el('span','al-pager');
    const book=el('span','al-book');
    book.innerHTML='<svg viewBox="0 0 42 38" fill="#573337" stroke="#d7a860" stroke-width="1.5" aria-hidden="true"><path d="M3 8h36v24H3z"/><path fill="#181621" d="M5 4Q13 3 21 9Q29 3 37 4V28Q29 27 21 33Q13 27 5 28Z"/><path d="M21 9v24M8 9l8 3m-8 2 8 3m18-8-8 3m8 2-8 3"/><path d="M21 13l6 8-6 8-6-8Z" fill="#ae4d43"/><path d="M21 16l2 5-2 2-2-2Z" fill="#ffe4ac"/></svg>';
    const tally=el('strong','al-tally',count+' / '+total);
    tally.style.setProperty('--collection',100*count/total+'%');
    tally.setAttribute('aria-label',L('Odkryte karty ','Discovered cards ')+tally.textContent);
    head.append(book,el('h2','',title),tally);
    tabs.setAttribute('aria-label',L('Rodzaje kart','Card types'));
    pane.append(head,tabs,field,footer);
    let group=restore?.group||0,index=restore?.index||0,detail=false,size=1,cols=1;
    if(restore?.id){
      index=groups[group].list.findIndex(u=>u.id===restore.id&&u.owned);
      detail=index>=0;
      if(!detail)index=0;
    }
    const buttons=groups.map((g,i)=>{
      const b=ydButton(tabs,'album-tab-'+i,g.label,()=>{
        group=i;index=0;detail=false;draw();
      });
      b.append(el('span','',g.owned+' / '+g.list.length));
      return b;
    });
    function leave(){
      if(!detail){observer.disconnect();back();return}
      detail=false;draw();
      field.querySelector('[data-index="'+index+'"]')?.focus({preventScroll:true});
    }
    const exit=ydButton(footer,'yd-back','‹ '+L('Wróć','Back'),leave,'yd-back');
    const prev=ydButton(footer,'album-prev','‹',()=>turn(-1));
    footer.append(pager);pager.setAttribute('role','status');
    const next=ydButton(footer,'album-next','›',()=>turn(1));
    function turn(dir){
      const disabled=dir<0?prev.disabled:next.disabled;
      if(disabled)return;
      index=detail?index+dir:(Math.floor(index/size)+dir)*size;
      draw();
    }
    function art(u){
      const im=el('img','al-art');
      im.src=u.kind==='rune'?ART.runeTall(u.id):ART.cardTall(u.id);
      im.alt='';im.draggable=false;
      return im;
    }
    function inspect(u){
      const stage=el('article','al-detail'),info=el('div','al-copy');
      stage.style.setProperty('--tint',u.color);
      const kind=u.kind==='rune'?L('Runa rodu','Family rune'):u.kind==='instant'?L('Jednorazowa','Instant'):
        u.group==='heart'?L('Dar serca',"Heart’s Gift"):L('Karta','Card');
      const sub=u.kind==='rune'?L('Rekord','Best level')+' '+u.level+' / '+RUNE_MAX:RAR_NAME[u.rar];
      info.append(el('b','al-kind',kind+' · '+sub),el('h3','',u.name),el('p','',u.text));
      if(u.fused)info.append(el('strong','al-fused',L('★ Zdobyto także w fuzji','★ Fused version collected')));
      stage.append(art(u),info);
      field.append(stage);
    }
    function draw(){
      const g=groups[group],n=detail?g.owned:g.list.length;
      const step=detail?1:size,start=Math.floor(index/step)*step;
      buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===group)));
      field.replaceChildren();
      prev.disabled=start===0;next.disabled=start+step>=n;
      prev.setAttribute('aria-label',detail?L('Poprzednia karta','Previous card'):L('Poprzednia strona','Previous page'));
      next.setAttribute('aria-label',detail?L('Następna karta','Next card'):L('Następna strona','Next page'));
      pager.textContent=(detail?L('Karta ','Card '):L('Strona ','Page '))+(start/step+1)+' / '+Math.ceil(n/step);
      if(detail){inspect(g.list[index]);return}
      const shelf=el('div','al-shelf');
      shelf.style.setProperty('--columns',Math.min(cols,n-start));
      for(let i=start;i<Math.min(n,start+size);i++){
        const u=g.list[i];
        if(!u.owned){
          const cover=el('div','al-face al-locked');
          cover.setAttribute('role','img');cover.setAttribute('aria-label',L('Nieodkryta karta','Undiscovered card'));
          cover.append(el('i','al-seal','?'));
          shelf.append(cover);continue;
        }
        const b=ydButton(shelf,'','',()=>{index=i;detail=true;draw();exit.focus({preventScroll:true})},'al-face');
        b.dataset.index=i;b.style.setProperty('--tint',u.color);
        b.append(art(u),el('span','al-name',u.name));
        if(u.fused||u.level)b.append(el('b','al-badge',u.fused?'★':L('Poz. ','Lv. ')+u.level));
      }
      field.append(shelf);
      if(!g.owned)field.append(el('div','al-empty',[
        L('Kup kartę w sklepie podczas wyprawy.','Buy a card in the shop during a run.'),
        L('Kup runę rodu podczas wyprawy.','Buy a family rune during a run.'),
        L('Nakarm serce i wybierz dar.','Feed the heart and choose a gift.'),
        L('Kup jednorazowe ulepszenie w sklepie.','Buy an instant upgrade in the shop.')
      ][group]));
    }
    pane.addEventListener('keydown',e=>{
      if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
        e.preventDefault();e.stopPropagation();turn(e.key==='ArrowRight'?1:-1);
      }
    });
    let press;
    field.addEventListener('pointerdown',e=>{press=[e.clientX,e.clientY]});
    field.addEventListener('pointercancel',()=>press=null);
    field.addEventListener('pointerup',e=>{
      if(!press)return;
      const dx=e.clientX-press[0],dy=e.clientY-press[1];press=null;
      if(Math.abs(dx)>Math.max(45,Math.abs(dy)*1.5))turn(dx<0?1:-1);
    });
    function fit(){
      if(!pane.isConnected){observer.disconnect();return}
      const w=field.clientWidth-16,h=field.clientHeight-12,gap=w<480?9:14;
      if(w<=0||h<=0)return;
      cols=Math.max(1,Math.min(9,Math.floor((w+gap)/116)));
      const rows=Math.max(1,Math.min(5,Math.floor((h+gap)/161)));
      const width=Math.floor(Math.min(165,(w-gap*(cols-1))/cols,(h-gap*(rows-1))/rows/1.4));
      size=cols*rows;
      field.style.setProperty('--folio',width+'px');
      field.style.setProperty('--gutter',gap+'px');
      draw();
    }
    const observer=new ResizeObserver(fit);
    observer.observe(field);fit();
    // Historical reports may finish loading after the player opens the book.
    // Keep an inspected card open even if the new discoveries change its page.
    ydCardCollectionReady.then(()=>{
      if(!pane.isConnected||JSON.stringify(data)===JSON.stringify(ydCardCollection()))return;
      observer.disconnect();
      ydAlbum(card,back,{group,index,id:detail?groups[group].list[index].id:null});
    });
  }
