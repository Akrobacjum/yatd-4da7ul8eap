  // Playtest update: every list scrolls. A soft edge shows that there is more above or below.
  function ydScroller(node){
    node.classList.add('yd-scrolls');
    if(!node.hasAttribute('tabindex'))node.tabIndex=-1;
    const mark=()=>{
      const rest=node.scrollHeight-node.clientHeight-node.scrollTop;
      node.classList.toggle('yd-more-up',node.scrollTop>2);
      node.classList.toggle('yd-more-down',rest>2);
    };
    node.addEventListener('scroll',mark,{passive:true});
    const size=new ResizeObserver(()=>node.isConnected?mark():stop());
    const rows=new MutationObserver(()=>node.isConnected?mark():stop());
    function stop(){size.disconnect();rows.disconnect()}
    size.observe(node);rows.observe(node,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['hidden']});
    document.fonts.ready.then(mark);mark();
    return mark;
  }
  // The book, report history and in-run help sheets: one scrolling list, with an optional search field.
  function ydReadPages(body,navHost,filter=null){
    const mark=ydScroller(body);
    function measure(reset=false){
      if(!body.isConnected)return;
      const q=filter?.value.trim().toLowerCase();
      const rows=[...body.children].flatMap(row=>row.matches('.yd-group')?[...row.children]:[row]);
      let found=0;
      for(const row of rows){
        const on=!q||row.textContent.toLowerCase().includes(q);
        if(on)found++;
        if(row.hidden===on)row.hidden=!on;
      }
      body.classList.toggle('yd-no-matches',!found);
      if(reset)body.scrollTop=0;
      mark();
    }
    if(filter)filter.oninput=()=>measure(true);
    measure(true);
    return {measure,dispose(){}};
  }
  function ydDialogPages(card,kind){
    if(!['families','heart','esencja','keys','onb','tests','hungerTip','breach','item','branch','menu','unspent','name'].includes(kind))return;
    card.dataset.dialog=kind;
    if(['menu','branch','name','unspent'].includes(kind))return;
    if(kind==='item'&&card.querySelector('.yd-item-head')){ydItemPages(card);return}
    const title=card.querySelector(':scope>h2');
    if(!title)return;
    const body=el('div','yd-reading'),footer=el('div','yd-pagebar');
    const actions=card.lastElementChild;
    const rows=[...card.children].slice([...card.children].indexOf(title)+1,-1);
    for(const row of rows){
      if(row.matches('ul,.famlist,table,details')){
        const parts=row.matches('table')?row.rows:row.querySelectorAll('li,.famrow');
        for(const entry of [...parts]){
          if(entry.matches('tr')){
            const table=el('table',row.className);table.append(entry);body.append(table);
          }else if(entry.matches('li')){
            const list=el('ul','conseq');list.append(entry);body.append(list);
          }else body.append(entry);
        }
        row.remove();
      }else body.append(row);
    }
    card.insertBefore(body,actions);card.insertBefore(footer,actions);
    const pages=ydReadPages(body,footer);
    if(actions.matches('button'))footer.append(actions);
    pages.measure();
  }
  function ydItemPages(card){
    // Description and combat log share one reading area. The actions never
    // slide out of reach, even with both single and group upgrades available.
    const head=card.querySelector('.yd-item-head'),details=card.querySelector('details');
    const rows=[...card.children].slice([...card.children].indexOf(head)+1);
    const info=el('div','yd-reading'),footer=el('div','yd-pagebar'),actions=el('div','yd-item-actions');
    const close=rows.pop();
    for(const row of rows){
      if(row===details)info.append(...row.querySelectorAll('p'));
      else if(row.classList.contains('row')){actions.append(...row.children);row.remove()}
      else info.append(row);
    }
    details?.remove();
    card.append(info,actions,footer);
    const pages=ydReadPages(info,footer);
    footer.append(close);
    pages.measure();
  }
