  // Page controls keep their space even when a filter leaves only one page.
  function ydPageNav(onChange){
    const node=el('nav','yd-pages'), label=el('span','');
    node.setAttribute('aria-label',L('Strony','Pages'));
    label.setAttribute('aria-live','polite');
    let index=0;
    const prev=ydButton(node,'','‹',()=>onChange(index-1));
    node.append(label);
    const next=ydButton(node,'','›',()=>onChange(index+1));
    prev.setAttribute('aria-label',L('Poprzednia strona','Previous page'));
    next.setAttribute('aria-label',L('Następna strona','Next page'));
    function update(page,count){
      count=Math.max(1,count);
      index=Math.max(0,Math.min(page,count-1));
      prev.disabled=!index;next.disabled=index>=count-1;
      label.textContent=(index+1)+' / '+count;
      return index;
    }
    update(0,1);
    return {node,update};
  }
  function ydPageRanges(list,items){
    const css=getComputedStyle(list),gap=parseFloat(css.rowGap)||0;
    const limit=list.clientHeight-parseFloat(css.paddingTop)-parseFloat(css.paddingBottom);
    let used=0,group=[];
    const pages=[group];
    for(const row of items){
      const size=Math.ceil(row.getBoundingClientRect().height/(row.currentCSSZoom||1));
      if(group.length && used+gap+size>limit){group=[];pages.push(group);used=0}
      used+=size+(group.length?gap:0);
      group.push(row);
    }
    return pages;
  }
  // Measure whole entries using the actual game font and available space. The
  // same paginator serves the book, report history and in-run help sheets.
  function ydReadPages(body,navHost,filter=null){
    let page=0,groups=[],rows=[],dead=false;
    const nav=ydPageNav(show);
    navHost.append(nav.node);
    function show(i){
      page=nav.update(i,groups.length);
      const visible=new Set(groups[page]);
      rows.forEach(r=>r.hidden=!visible.has(r));
      body.scrollTop=0;
    }
    function measure(reset=false){
      if(dead||!body.isConnected||!body.clientHeight)return;
      const q=filter?.value.trim().toLowerCase();
      rows=[...body.children].flatMap(row=>row.matches('.yd-group')?[...row.children]:[row]);
      const matching=rows.filter(r=>!q||r.textContent.toLowerCase().includes(q));
      for(const row of matching)row.hidden=false;
      groups=ydPageRanges(body,matching);
      body.classList.toggle('yd-no-matches',!matching.length);
      show(reset?0:page);
    }
    const size=new ResizeObserver(()=>measure());
    size.observe(body);
    const entries=new MutationObserver(()=>measure());
    entries.observe(body,{childList:true,subtree:true,characterData:true});
    const owner=new MutationObserver(()=>{if(!body.isConnected)dispose()});
    owner.observe($('#card'),{childList:true,subtree:true});
    function dispose(){dead=true;size.disconnect();entries.disconnect();owner.disconnect()}
    document.fonts.ready.then(()=>measure());
    if(filter)filter.oninput=()=>measure(true);
    measure(true);
    return {measure,dispose,nav:nav.node};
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
