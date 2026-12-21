  // Transactions are committed on drop only. An offer is never removed while
  // a gesture is in progress, even if a resize or another pointer interrupts it.
  const ydSoldMessage=(id,gain)=>L('Sprzedano · ','Sold · ')+UPG[id].name+'  +'+gain+L(' Esencji',' Essence');
  function ydTradeCard(k,i,id){
    if(!run||fl?.phase!=='build'||!['d','s'].includes(k)||!Number.isInteger(i)||i<0)return 0;
    if((k==='d'?run.deck:run.stash)?.[i]!==id||!UPG[id]||isGift(id))return 0;
    const gain=k==='d'?sellCard(i):sellStash(i);
    if(gain){updateTray();updateHud();updateAction();sfx('coin')}
    return gain;
  }
  function ydPriceTarget(elm,id){
    elm.classList.toggle('yd-selling',!!id);
    if(!id){delete elm.dataset.price;delete elm.dataset.verb;return}
    if(elm.id==='tile-shop')elm.dataset.verb=L('Sprzedaj','Sell');
    const price='+'+sellFor(id);
    elm.dataset.price=elm.id==='tile-shop'?price:L('Sprzedaj  ·  ','Sell  ·  ')+price+L(' Esencji',' Essence');
  }
  let ydLift=null;
  function ydCancelLift(){ydLift?.cancel()}
  function ydCardInput(b,pick,ctx){
    const {card,m,hk,rerender}=ctx,{k,i}=pick;
    const owned=k==='d'||k==='s',rune=k==='r',gift=k==='h';
    const id=rune?run.shop.rune:(k==='d'?run.deck:k==='s'?run.stash:gift?hk.ids:run.shop.ids)[i];
    const binding=rune?'rune:'+id:id;
    ydFoil(b,binding);
    const u=rune?null:UPG[id],f=rune?FAMILIES[id]:null;
    const name=rune?L('Runa · ','Rune · ')+f.name:cardName(id);
    const slots=()=>card.querySelector('.deckp .slots');
    const active=()=>b.isConnected&&modalKind==='shop'&&fl.phase==='build';
    const say=msg=>{
      const hint=card.querySelector('.shop-hint span');
      if(hint){hint.setAttribute('role','status');hint.textContent=msg}
    };
    function popup(){
      const pop=el('div','yd-pop');
      pop.setAttribute('role','tooltip');
      const badge=el('small'),text=el('span','tx');
      if(rune){
        const level=run.famLv[id]||0;
        badge.textContent=L('Runa rodu ','Family rune ')+level+' → '+(level+1)+' · '+runePrice(level)+L(' Esencji',' Essence');
        text.textContent=ydRuneBindingText(id);
        const group=f.items.filter(t=>ITEMS[t]&&onbOk(t)).map(t=>ITEMS[t].name);
        text.append(el('em','',group.join(', ')),el('em','',L('Od razu, bez miejsca w talii.','Instant. Uses no deck slot.')));
      }else{
        const cost=gift||run.freePicks>0?L('gratis','free'):priceOf(u)+L(' Esencji',' Essence');
        badge.textContent=owned?(k==='s'?L('Schowek · nieaktywna','Stash · inactive'):L('W talii','In deck')):kindShort(u)+' · '+cost;
        text.textContent=u.text;
        if(!owned&&fuses(u)||owned&&isFused(id))text.append(el('em','',fuseText(u)));
        if(owned&&!isGift(id))text.append(el('em','',L('Na sklep · sprzedaż +','Drop on shop · sell +')+sellFor(id)+L(' Esencji',' Essence')));
        if(owned&&u.grows)text.append(el('em','',L('Zebrano ','Collected ')+(run.stacks[id]||0)));
        if(k==='d'&&['copyist','soulmirror'].includes(id)){
          const t=copyTarget(id);text.append(el('em','',t?L('Kopiuje · ','Copies · ')+cardName(t):L('Nic nie kopiuje','No copy target')));
        }
        if(owned&&isGift(id))text.append(el('em','',L('Dar serca pozostaje w talii.','Heart gifts stay in the deck.')));
        if(!owned){
          const fit=cardFit(u);
          if(fit)text.append(el('em',fit.ok?'':'caution',fit.text));
          if(!gift&&!run.freePicks&&fl.essence<priceOf(u))text.append(el('em','caution',L('Za mało Esencji','Not enough Essence')));
        }
      }
      ydBindingTip(text,binding);
      pop.append(badge,el('b','',name),text);
      document.body.append(pop);
      return pop;
    }
    function commit(zone,target=-1){
      if(!active()||!zone)return false;
      const dest=zone.dataset.zone;
      if(owned){
        if((k==='d'?run.deck:run.stash)[i]!==id||isGift(id))return false;
        if(dest==='sell'){
          const gain=ydTradeCard(k,i,id);
          if(!gain)return false;
          m.msg=ydSoldMessage(id,gain);rerender();saveRun('build');buzz(14);
          return true;
        }
        if(k===dest&&i===target)return false;
        if(!moveCard(k,i,dest,target)){
          say(L('Upuść na innej karcie, by zamienić miejsca.', 'Drop on a card to swap places.'));return false;
        }
      }else{
        if(!['s','d'].includes(dest))return false;
        if(dest==='s'&&(rune||gift||u.kind!=='card'||fuses(u))){
          say(L('Upuść na talię, by użyć tej karty.', 'Drop on the deck to use this card.'));return false;
        }
        if((rune?run.shop.rune:gift?heartOffer()?.ids[i]:run.shop.ids[i])!==id)return false;
        const result=rune?runeBuy():gift?heartTake(i):shopBuy(i,dest);
        if(!['ok','stash','fused'].includes(result)){
          say(result==='ess'?L('Za mało Esencji','Not enough Essence'):result==='deck'?L('Pełna talia. Użyj schowka.', 'Deck full. Use the stash.'):L('Brak miejsca. Zwolnij miejsce w schowku.','No space. Free a stash slot.'));
          return false;
        }
        if(!rune&&u.kind==='card'&&!isGift(id)&&result!=='fused'){
          const arr=dest==='s'?run.stash:run.deck;
          const index=arr.lastIndexOf(id);
          if(index>=0&&target>=0&&index!==target)moveCard(dest,index,dest,target);
        }
        ydObserve(rune?'rune':'card',{action:gift?'take':'buy',family:rune?id:undefined,card:rune?undefined:id,result,balance:fl.essence,method:dest});
        m.msg=(result==='fused'?'★ ':result==='stash'?L('W schowku · ','Stashed · '):'✓ ')+name;
        run.shopTipDone=true;
      }
      m.pick=null;rerender();saveRun('build');buzz(14);
      return true;
    }
    const keyHint=L('Strzałki · przenieś, S · sprzedaj, Enter · zatwierdź','Arrows · move, S · sell, Enter · confirm');
    const original=b.getAttribute('aria-label')||name;
    b.setAttribute('aria-label',original+'. '+(rune?L('Wzmacnia rodzinę','Boosts family'):u.text));
    b.removeAttribute('title');
    b.addEventListener('contextmenu',e=>e.preventDefault());
    b.addEventListener('dragstart',e=>e.preventDefault());
    function lift(ev){
      if(!active()||ydLift||ev&&(ev.button!==0||!ev.isPrimary))return;
      const keyMode=!ev,rect=b.getBoundingClientRect();
      const sx=ev?.clientX??rect.left+rect.width/2,sy=ev?.clientY??rect.top+rect.height/2;
      const home=slots(),zones=[...home.querySelectorAll('[data-zone]')];
      const sale=owned&&!isGift(id)?card.querySelector('.offers.cards'):null;
      const pop=popup(),hint=card.querySelector('.shop-hint span'),oldHint=hint.textContent;
      const width=pop.offsetWidth,height=pop.offsetHeight;
      const clamp=(n,lo,hi)=>Math.max(lo,Math.min(n,hi));
      const reduced=reduceMotion||matchMedia('(prefers-reduced-motion: reduce)').matches;
      let ghost,zone,target,dragging=false,raf=0,ended=false;
      let x=sx,y=sy,gx=sx,gy=sy,tilt=0,prev=0;
      const w=clamp(Math.min(innerHeight*.241,innerWidth*.24),56,130),h=w*1.4;
      function placePopup(){
        const wide=innerWidth>innerHeight;
        let px=wide?(x>innerWidth/2?10:innerWidth-width-10):x-width*.5;
        let py=wide?(innerHeight-height)*.46:(y>height+65?y-height-56:y+46);
        if(dragging){py=12;px=x>innerWidth/2?8:innerWidth-width-8}
        pop.style.left=clamp(px,6,innerWidth-width-6)+'px';
        pop.style.top=clamp(py,6,innerHeight-height-6)+'px';
      }
      function follow(ms){
        if(ended||!ghost)return;
        const dt=prev?Math.min(48,ms-prev):16;prev=ms;
        const ease=reduced?1:1-Math.exp(-dt/38);
        const wanted=reduced?0:clamp((x-gx)*.26,-14,14);
        tilt+=(wanted-tilt)*ease;
        gx+=(x-gx)*ease;gy+=(y-gy)*ease;
        ghost.style.transform='translate3d('+clamp(gx-w/2,2,innerWidth-w-2)+'px,'+clamp(gy-h*.82-10,2,innerHeight-h-2)+'px,0) rotate('+tilt+'deg)';
        raf=Math.abs(x-gx)+Math.abs(y-gy)+Math.abs(tilt)>.12?requestAnimationFrame(follow):0;
      }
      function makeGhost(){
        if(ghost||keyMode)return;
        ghost=el('div','yd-lifted');ghost.setAttribute('aria-hidden','true');
        ghost.style.width=w+'px';ghost.style.height=h+'px';
        const img=rune?b.querySelector('img')?.cloneNode():ART.cardImg(id,false,true,owned?isFused(id):fuses(u));
        if(img)ghost.append(img);
        ydFoil(ghost,binding);
        ghost.append(el('b','',name));document.body.append(ghost);follow(performance.now());
      }
      function mark(next,slot){
        if(zone===next&&target===slot)return;
        zone?.classList.remove('is-target');target?.classList.remove('is-target');
        zone=next;target=slot;
        if(ghost&&sale){
          if(zone===sale)ghost.dataset.sale='+'+sellFor(id);
          else delete ghost.dataset.sale;
        }
        zone?.classList.add('is-target');target?.classList.add('is-target');
      }
      function locate(){
        const here=document.elementFromPoint(x,y);
        const z=here?.closest('[data-zone]');
        const on=here?.closest('.slot');
        mark(sale&&z===sale?sale:z&&home.contains(z)?z:null,on&&home.contains(on)?on:null);
      }
      function move(e){
        if(ended||e.pointerId!==ev.pointerId)return;
        x=e.clientX;y=e.clientY;
        if(!dragging&&Math.hypot(x-sx,y-sy)<7)return;
        if(!dragging){
          if(owned&&!sale)return;
          dragging=true;makeGhost();
          if(sale)ydPriceTarget(sale,id);
          pop.hidden=true;
          say(owned?L('Na oferty, by sprzedać. Na kartę, by zamienić.','Drop on offers to sell or on a card to swap.'):rune||gift||u.kind!=='card'||fuses(u)?L('Upuść na talię.','Drop on your deck.'):L('Upuść na talię lub schowek.','Drop on deck or stash.'));
        }
        if(e.cancelable)e.preventDefault();
        if(!raf)raf=requestAnimationFrame(follow);
        locate();
      }
      function finish(drop=false){
        if(ended)return;
        ended=true;clearTimeout(timer);cancelAnimationFrame(raf);
        const dest=zone,index=target?Number(target.dataset.ci):-1;
        if(sale)ydPriceTarget(sale,null);
        mark(null,null);pop.remove();b.classList.remove('is-held');
        if(hint.isConnected)hint.textContent=oldHint;
        ydLift=null;ctl.abort();
        const ok=drop&&!!dest&&commit(dest,index);
        if(ghost){
          const landing=ok?(card.querySelector('[data-zone="'+dest.dataset.zone+'"]')?.getBoundingClientRect()||rect):rect;
          const end='translate3d('+(landing.left+(landing.width-w)/2)+'px,'+(landing.top+(landing.height-h)/2)+'px,0) scale('+(ok?.4:.85)+')';
          if(!reduced&&ghost.animate){
            const anim=ghost.animate([{transform:ghost.style.transform,opacity:1},{transform:end,opacity:ok?.15:.45}],{duration:ok?160:196,easing:'cubic-bezier(.15,.83,.3,1.12)',fill:'forwards'});
            anim.onfinish=anim.oncancel=()=>ghost.remove();
          }else ghost.remove();
        }
      }
      const ctl=new AbortController(),cancel=()=>finish(false);
      const listen=(target,type,fn)=>target.addEventListener(type,fn,{capture:true,passive:false,signal:ctl.signal});
      const timer=setTimeout(()=>{b.classList.add('is-held')},210);
      ydLift={cancel};placePopup();
      listen(window,'blur',e=>{if(e.target===window)cancel()});listen(window,'resize',cancel);
      listen(document,'visibilitychange',cancel);
      listen(window,'pointerdown',cancel);
      listen(window,'keydown',e=>{
        if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();cancel();return}
        if(!keyMode)return;
        if(e.key==='Tab'){cancel();return}
        if(e.repeat)return;
        const which=zone||zones[0];
        if(sale&&e.key.toLowerCase()==='s'){
          ydPriceTarget(sale,id);pop.hidden=true;mark(sale,null);say(sale.dataset.price+L(' · Enter zatwierdza',' · Enter confirms'));
        }else if(['ArrowDown','ArrowUp'].includes(e.key)){
          if(sale&&which===sale){ydPriceTarget(sale,null);pop.hidden=false;say(keyHint)}
          mark(which===zones[0]?zones[1]:zones[0],null);
        }
        else if(which!==sale&&['ArrowRight','ArrowLeft'].includes(e.key)){
          const n=which.children.length,step=e.key==='ArrowRight'?1:-1;
          mark(which,which.children[(n+(target?Array.from(which.children).indexOf(target):step>0?-1:0)+step)%n]);
        }else if(['Enter',' '].includes(e.key)){finish(true)}
        else return;
        e.preventDefault();e.stopImmediatePropagation();
      });
      if(keyMode){
        mark(zones[0],null);
        say(sale?keyHint:L('Strzałki wybierają miejsce. Enter zatwierdza.','Arrows select a slot. Enter confirms.'));
        return;
      }
      try{b.setPointerCapture(ev.pointerId)}catch(_){}
      listen(window,'pointermove',move);
      listen(window,'pointercancel',cancel);
      listen(b,'lostpointercapture',cancel);
      listen(window,'pointerup',e=>{
        if(e.pointerId!==ev.pointerId)return;
        if(dragging){x=e.clientX;y=e.clientY;locate()}
        finish(dragging);
      });
    }
    b.addEventListener('pointerdown',lift);
    b.addEventListener('keydown',e=>{
      if(!e.repeat&&!ydLift&&['Enter',' '].includes(e.key)){
        e.preventDefault();e.stopPropagation();
        lift(null);
      }
    });
    b.addEventListener('click',e=>{
      if(e.detail===0&&!ydLift&&active()){
        lift(null);
      }
    });
  }
