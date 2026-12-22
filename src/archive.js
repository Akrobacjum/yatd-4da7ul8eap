  // Optional 1.34 preview module. Exclude with --no-archive.
  // This is a fixed list of published builds, never a user-supplied URL.
  const ydArchiveVersions=[
    ['1.29 – 1.35','1.35.11 1.35.10 1.35.9 1.35.8 1.35.7 1.35.6 1.35.5 1.35.4 1.35.3 1.35.2 1.35.1 1.35.0 1.34.1 1.34.0 1.33.0 1.32.0 1.31.0 1.30.0 1.29.0'],
    ['1.20 – 1.28','1.28.2 1.28.1 1.28.0 1.27.8 1.27.7 1.27.6 1.27.5 1.27.4 1.27.3 1.27.2 1.27.1 1.27 1.26.1 1.26 1.25.1 1.25 1.24 1.23 1.22 1.21 1.20'],
    ['1.0 – 1.19','1.19 1.18 1.17.1 1.17 1.16.1 1.16 1.15.1 1.15 1.14 1.13.4 1.13.3 1.13.2 1.13.1 1.13 1.12.1 1.12 1.11.1 1.11 1.10 1.09.1 1.09 1.08 1.07 1.06 1.05 1.04 1.03 1.02 1.01 1.0'],
    ['v1 – v15','v15.2 v15.1 v15 v14.1 v14 v13 v12.1 v12 v11 v10 v9 v8 v7 v6.1 v6 v5.5 v5.4 v5.3 v5.2 v5.1a v5.1 v5 v4.4 v4.3 v4.2 v4.1 v4 v3 v2.2 v2.1 v2 v1']
  ].map(([label,ids])=>[label,ids.split(' ')]);

  // This code runs inside the opaque-origin frame, before the archived game.
  // There is no storage bridge. Closing the frame discards both stores.
  function ydIsolatedBoot(lang){
    const memory=()=>{
      const values=new Map();
      return {
        get length(){return values.size},
        getItem:k=>values.get(String(k))??null,
        setItem:(k,v)=>{values.set(String(k),String(v))},
        key:i=>Array.from(values.keys())[i]??null,
        removeItem:k=>{values.delete(String(k))},
        clear:()=>values.clear()
      };
    };
    for(const key of ['localStorage','sessionStorage']){
      Object.defineProperty(window,key,{value:memory(),configurable:false});
    }
    // A previous preview may have an embedded catalogue. It may play,
    // but must never become another archive launcher inside this frame.
    Object.defineProperty(window,'ydArchiveHTML',{get:()=>undefined,set:()=>{}});
    window.YATD_LANG_DEFAULT=lang;
    localStorage.setItem('yatd-lang',lang);
    window.addEventListener('keydown',e=>{
      if(e.key==='Escape'&&!e.repeat){
        e.stopImmediatePropagation();e.preventDefault();
        parent.postMessage('yd-archive-return','*');
      }
    },true);
  }
  function ydIsolateBuild(source){
    if(typeof source!=='string'||!/<head\b[^>]*>/i.test(source)||!/<script\b/i.test(source))throw Error('Missing build');
    const policy="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; media-src data: blob:; font-src data:; connect-src 'none'; frame-src 'none'; worker-src 'none'; form-action 'none'; base-uri 'none'";
    // Drop old preconnects, manifests and inline publisher bootstraps.
    // The historical game itself, including its local art and styles, stays intact.
    const html=source.replace(/<link\b[^>]*>/gi,'')
      .replace(/<script\x3e\s*(?:window\.YATD_WEB\s*=|if\(['"]serviceWorker['"] in navigator\))[^<]*<\/script>/gi,'');
    const boot='<meta http-equiv="Content-Security-Policy" content="'+policy+'">'+
      '<scr'+'ipt>('+ydIsolatedBoot.toString()+')('+JSON.stringify(LANG)+')<\/script>';
    return html.replace(/<head\b[^>]*>/i,head=>head+boot);
  }

  function ydArchiveSettings(card){
    const bundled=typeof window.ydArchiveHTML==='function';
    const web=!!document.querySelector('link[rel="manifest"]');
    if(!web&&!bundled)return;
    const link=btn('',L('Archiwum gry','Game archive'),L('Opcja eksperymentalna. Postęp jest tymczasowy.','Experimental option. Progress is temporary.'),open);
    link.id='yd-archive';
    card.append(link);
    function open(){
      if(document.getElementById('yd-archive-window'))return;
      const shell=el('dialog'),head=el('header'),title=el('h2'),list=el('div'),status=el('p');
      shell.id='yd-archive-window';title.id='yd-archive-heading';list.id='yd-archive-list';
      shell.setAttribute('aria-labelledby',title.id);status.setAttribute('role','status');
      const style=el('style','',`
        #yd-archive-window{box-sizing:border-box;position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;overflow:hidden;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px);margin:0;border:0;color:#e3ceb0;background:radial-gradient(ellipse at 50% 0,#251e25,#0a0c15 63%,#06070c);font:400 17px/1.26 var(--font-body)}
        #yd-archive-window[open]{display:flex;flex-direction:column}
        #yd-archive-window::backdrop{background:#06070c}
        #yd-archive-window header{display:flex;align-items:center;gap:12px;padding:5px 12px;border-bottom:1px solid #73573d;background:#13121b}
        #yd-archive-window h2{color:#f6ddad;font:700 clamp(19px,5.8vw,28px)/1.4 var(--font-display);margin:0}
        #yd-archive-window button{min-width:0;cursor:pointer;min-height:44px;background:linear-gradient(#2c2730,#131521);border:1px solid #75593c;box-shadow:inset 0 0 0 2px #12111b;color:#f5dcad;padding:4px 7px;font:700 17px/1.05 var(--font-body)}
        #yd-archive-window button:is(:hover,:focus-visible,[aria-pressed=true]){background:linear-gradient(#74322e,#431c23);border-color:#e1b273;color:#fff4d8}
        #yd-archive-window #yd-archive-back{padding:4px 14px;min-height:40px}
        #yd-archive-window p{margin:0 auto;width:min(760px,100%);box-sizing:border-box;padding:9px 14px;line-height:1.13}
        #yd-archive-window p:empty{display:none}
        #yd-archive-window section{display:grid;grid-template-rows:auto minmax(0,1fr) auto;gap:clamp(7px,2vh,18px);
          align-self:center;margin:auto;width:min(760px,100%);height:min(440px,100%);min-height:0;padding:10px}
        #yd-archive-window nav{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px}
        #yd-archive-window nav button{padding-inline:1px;font-size:clamp(14px,4.2vw,18px);color:#e1b376}
        #yd-archive-list{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));grid-template-rows:repeat(3,minmax(0,1fr));gap:clamp(5px,1.4vh,10px)}
        #yd-archive-list button{min-height:0;padding:3px;font-size:clamp(16px,4.6vw,22px)}
        #yd-archive-window footer{display:grid;grid-template-columns:1fr 5em 1fr;align-items:center;text-align:center}
        #yd-archive-window button:disabled{opacity:.42;cursor:default}
        #yd-archive-window p:has(+ section:not([hidden])){min-height:4.55em}
        @media(min-width:430px){#yd-archive-window p:has(+ section:not([hidden])){min-height:3.45em}}
        @media(min-width:640px){#yd-archive-window p:has(+ section:not([hidden])){min-height:2.35em}}
        @media(min-width:470px) and (max-height:460px){
          #yd-archive-window p{font-size:15px}
          #yd-archive-list{grid-template-columns:repeat(6,minmax(0,1fr));grid-template-rows:repeat(2,minmax(0,1fr))}
          #yd-archive-list button{font-size:18px}
        }
        #yd-archive-window iframe{border:0;width:100%;min-height:0;flex:1;background:#05070d}
        @media(max-height:460px){#yd-archive-window header{padding:1px 5px}#yd-archive-window h2{font-size:19px}#yd-archive-window #yd-archive-back{min-height:36px;font-size:15px}}
      `);
      const back=ydButton(head,'yd-archive-back','',goBack);
      const pickerBody=el('section'),series=el('nav'),pages=el('footer');
      series.setAttribute('aria-label',L('Zakres wersji','Version range'));
      pickerBody.append(series,list,pages);
      head.append(title);shell.append(style,head,status,pickerBody);document.body.append(shell);
      const note=L('Wybierz wersję. Jej zapis zniknie po powrocie. Bieżąca gra pozostanie bez zmian.',
        'Choose a version. Its save disappears on return. Your current game stays intact.');
      let frame=null,active=null,controller=null;
      // The same 12 builds fit on each page in both orientations. Rotating
      // or leaving an iframe keeps the selected release in its original slot.
      const perPage=12;
      let group=0,page=0;
      const prev=ydButton(pages,'yd-archive-prev',L('‹ Poprzednia','‹ Previous'),()=>select(group,page-1));
      const counter=el('span');counter.setAttribute('aria-live','polite');pages.append(counter);
      const next=ydButton(pages,'yd-archive-next',L('Następna ›','Next ›'),()=>select(group,page+1));
      ydArchiveVersions.forEach(([label,versions],index)=>{
        ydButton(series,'',label,()=>select(index,0));
        versions.forEach((v,i)=>{
          const b=ydButton(list,'',v,()=>play(v,b));
          b.dataset.version=v;
          b.dataset.series=index;
          b.dataset.page=Math.floor(i/perPage);
        });
      });
      function select(index,number){
        group=index;
        const count=Math.ceil(ydArchiveVersions[group][1].length/perPage);
        page=Math.max(0,Math.min(number,count-1));
        Array.from(series.children).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===group)));
        for(const b of list.children)b.hidden=Number(b.dataset.series)!==group||Number(b.dataset.page)!==page;
        prev.disabled=page===0;next.disabled=page===count-1;
        counter.textContent=(page+1)+' / '+count;
      }
      select(0,0);
      function picker(message=note){
        controller?.abort();controller=null;
        frame?.remove();frame=null;
        back.textContent=L('‹ Wróć','‹ Back');
        title.textContent=L('Archiwum gry','Game archive');
        status.textContent=message;
        pickerBody.hidden=false;
        if(active)active.focus({preventScroll:true});
      }
      // One same-document history entry covers the picker. Browser Back in
      // an old build first returns to the list, as do Escape and Android Back.
      let hasEntry=false;
      function remember(){
        if(bundled||!/^https?:$/.test(location.protocol))return;
        try{
          history.pushState({ydArchivePicker:true},'');
          hasEntry=true;
        }catch{}
      }
      function popped(){
        hasEntry=false;
        if(controller){picker();remember()}
        else goBack();
      }
      function goBack(){
        if(controller){picker();return}
        window.removeEventListener('popstate',popped);
        if(hasEntry&&history.state?.ydArchivePicker)history.back();
        window.removeEventListener('message',onMessage);
        shell.close();shell.remove();link.focus({preventScroll:true});
      }
      function onMessage(e){
        if(frame&&e.source===frame.contentWindow&&e.origin==='null'&&e.data==='yd-archive-return')back.click();
      }
      async function play(version,b){
        if(controller)return;
        active?.removeAttribute('aria-pressed');
        active=b;b.setAttribute('aria-pressed','true');
        pickerBody.hidden=true;
        back.textContent=L('‹ Wersje','‹ Versions');
        title.textContent='Dungeon Overlord · '+version;
        status.textContent=L('Wczytywanie…','Loading…');back.focus();
        const job=controller=new AbortController();
        const timer=setTimeout(()=>{
          if(controller===job)picker(L('Wczytywanie trwa za długo. Spróbuj ponownie.','Loading took too long. Please try again.'));
        },30000);
        const offline=L('Do pobrania tej wersji potrzebujesz internetu.','An internet connection is required to download this version.');
        try{
          let source;
          if(bundled)source=await window.ydArchiveHTML(version);
          else{
            if(navigator.onLine===false)throw Error('offline');
            const res=await fetch('archiwum/'+version+'.html',{credentials:'omit',mode:'same-origin',redirect:'error',signal:job.signal});
            if(!res.ok)throw Error('version unavailable');
            source=await res.text();
          }
          if(controller!==job)return;
          if(job.signal.aborted)throw Error('timeout');
          const html=ydIsolateBuild(source);
          frame=el('iframe');frame.id='yd-archive-player';frame.title=title.textContent;
          frame.setAttribute('sandbox','allow-scripts');frame.referrerPolicy='no-referrer';
          frame.srcdoc=html;
          status.textContent='';shell.append(frame);
        }catch(e){
          if(controller!==job)return;
          picker(!bundled&&(e.message==='offline'||e.name==='TypeError'||!navigator.onLine)?offline:
            L('Nie udało się otworzyć tej wersji. Spróbuj ponownie.','Could not open this version. Please try again.'));
        }finally{clearTimeout(timer)}
      }
      remember();
      window.addEventListener('popstate',popped);
      window.addEventListener('message',onMessage);
      shell.addEventListener('cancel',e=>{e.preventDefault();goBack()});
      picker();shell.showModal();back.focus();
    }
  }
