  // A rune and a card can share the same source ID (fire, haunt).
  function ydFoil(box,id,show=ydFramed(id)){
    box.classList.toggle('yd-framed',show);
    if(!show){box.querySelector('.yd-foil')?.remove();return}
    if(!box.querySelector('.yd-foil')){
      const foil=el('span','yd-foil');
      foil.setAttribute('aria-hidden','true');
      box.append(foil);
    }
  }
  const ydBindingNumber=n=>String(Math.round(n*100)/100).replace('.',L(',','.'));
  const ydBindingPercent=rate=>'+'+ydBindingNumber(rate*100)+'%';
  function ydRuneBindingText(id,boost=ydBindingBonus('rune:'+id)){
    const power=ydBindingNumber(8*(1+boost)),cd=ydBindingNumber(4*(1+boost));
    return id==='treasure'
      ? L('Każdy poziom zwiększa chciwość z łupów o '+power+'%.','Each level adds '+power+'% greed from loot.')
      : L('Każdy poziom zwiększa moc rodu o '+power+'% i skraca odnowę o '+cd+'%.',
          'Each level adds '+power+'% power and reduces cooldowns by '+cd+'% for this family.');
  }
  function ydBindingTip(box,id){
    const bonus=ydBindingBonus(id);
    if(!bonus)return;
    const gain=ydBindingEssence(id);
    const mark=!ydFramed(id)?'Album':bonus>.02?L('Oprawa i album','Frame and album'):L('Złota oprawa','Gold frame');
    box.append(el('em','yd-boost',mark+' · '+(gain?'+'+ydBindingNumber(gain)+L(' Esencji przy zdobyciu',' Essence on pickup'):
      ydBindingPercent(bonus)+L(' do siły efektu',' effect strength'))));
  }
  // The workshop cover uses the same 112 by 156 pixel grid as the card fronts.
  function ydAlbumCover(level,category) {
    const canvas=el('canvas','al-art');
    canvas.width=112;canvas.height=156;canvas.setAttribute('aria-hidden','true');
    const g=canvas.getContext('2d');
    const ink='#110e17',deep='#341a26',brass='#a86b35',gold='#e7b866',pale='#fff0b0';
    const [leather,red]={
      deck:['#4b2943','#ebac4c'],runes:['#253651','#61bfff'],
      gifts:['#622534','#ff6671'],instant:['#1e4040','#5bdeb7']
    }[category];
    function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
    function gem(x,y,r,c){
      for(let j=1-r;j<r;j++){const v=r-Math.abs(j);rect(x-v,y+j,2*v,1,c)}
    }
    function stud(x,y,r,active){
      gem(x,y,r+2,ink);gem(x,y,r+1,brass);gem(x,y,r,gold);gem(x,y,r-1,ink);
      gem(x,y,r-2,active?red:deep);
      if(active){gem(x-1,y-2,2,pale);rect(x+1,y+1,1,r-4,brass)}
    }
    // Page block, gilded leather spine and four reinforced corners.
    rect(5,8,103,143,ink);rect(6,7,100,141,brass);
    rect(12,9,94,136,'#7c503e');rect(14,10,90,134,'#c09865');
    for(let i=0;i<5;i++)rect(16,138+i*2,72+i*3,1,i%2?brass:gold);
    rect(3,5,100,136,ink);rect(4,4,97,135,brass);rect(5,5,95,133,leather);
    for(let i=1;i<950;i++){
      const x=5+i*43%94,y=5+i*51%132;
      rect(x,y,1+i%3,1,i%2?'#ffffff0d':'#06041327');
    }
    rect(7,6,2,130,'#ffb8982e');rect(13,5,2,133,ink);rect(16,6,1,131,'#ce866944');
    for(const y of [10,33,102,124]){
      rect(3,y,13,7,ink);rect(3,y+1,12,4,brass);rect(4,y+1,7,2,gold);rect(6,y+1,2,1,pale)
    }
    for(const [x,y,w,h,k] of [[19,9,78,125,brass],[21,11,74,121,deep],[23,13,70,117,brass],[24,14,68,115,leather]])rect(x,y,w,h,k);
    // Tooling in the leather changes with each binding. No moving particles.
    for(let i=0;i<620;i++){
      const x=24+(i*61)%68,y=14+(i*277)%115;
      rect(x,y,1+i%2,1,i%3?'#ffe9cf10':'#0e06162d');
    }
    for(const dx of [-1,1])for(const dy of [-1,1]){
      g.save();g.translate(58+dx*39,71+dy*62);g.scale(-dx,-dy);
      for(let j=0;j<20;j++)rect(0,j,20-j,1,j<2?gold:brass);
      rect(0,0,14,2,gold);rect(0,0,2,14,gold);rect(2,2,6,1,pale);rect(3,4,3,3,ink);
      gem(6,6,2,gold);gem(9,9,3,ink);gem(9,9,2,red);gem(6,21,2,gold);
      if(level){
        for(let i=0;i<13;i++)rect(5,16+i*4,1,2,i%3===0?gold:brass);
        gem(12,13,4,ink);gem(12,13,3,brass);gem(12,13,2,red);
      }
      if(level>1){
        rect(10,17,1,18,brass);rect(10,17,11,1,brass);
        gem(10,36,3,gold);gem(10,35,2,pale);
      }
      if(level>2){
        for(let i=0;i<11;i++){rect(13+i,28-i,1,2,brass);rect(14+i,28-i,1,1,pale)}
        gem(16,21,3,ink);gem(16,21,2,gold);
      }
      g.restore();
    }
    // Each volume has its own metalwork. Its three sockets show paid levels.
    for(const [r,c] of [[35,ink],[33,brass],[32,gold],[31,deep],[28,brass],[27,ink]])gem(58,67,r,c);
    if(category==='runes'){
      for(const d of [-1,1]){
        g.save();g.translate(58,67);g.scale(d,1);
        for(let i=0;i<17;i++){
          rect(i,-19+i,3,2,pale);rect(i,17-i,3,2,brass);
          rect(i-1,-11,2,2,gold);rect(i-1,9,2,2,gold);
        }
        gem(18,0,4,brass);gem(18,0,2,pale);g.restore();
      }
      gem(58,67,13,gold);gem(58,67,12,'#293048');gem(58,67,10,red);
      gem(58,67,6,deep);gem(58,67,3,pale);
      rect(57,44,2,14,pale);rect(57,77,2,13,gold);
    }else if(category==='gifts'){
      for(const d of [-1,1]){
        g.save();g.translate(58,67);g.scale(d,1);
        for(let i=0;i<11;i++){
          rect(10+i,-4-i,3,9-Math.floor(i/2),brass);
          rect(10+i,-4-i,2,2,pale);
        }
        for(let y=-12;y<=16;y++){
          const w=y<-8?14-(-8-y)*2:y<2?15:17-y;
          const x=y<-8?-8-y:0;
          rect(x,y,w-x,1,gold);
          if(y>-12&&w-x>2)rect(x,y,w-x-2,1,d>0?'#912039':'#dc4654');
        }
        g.restore();
      }
      rect(48,60,6,3,'#ffb075');rect(50,58,4,2,pale);
      for(let y=0;y<13;y++)rect(57-Math.floor(y/5),63+y,1+Math.floor(y/4),1,'#b52e42');
      gem(58,87,3,'#e15652');
    }else if(category==='instant'){
      rect(52,50,12,15,brass);rect(54,50,8,15,'#2a606d');
      rect(51,48,14,5,brass);rect(52,48,12,2,pale);
      for(let y=-12;y<=12;y++){
        const w=Math.round(Math.sqrt(169-y*y));
        rect(58-w,71+y,w*2,1,y<0?pale:brass);
        rect(60-w,71+y,w*2-4,1,y<-2?'#294559':y===-2?'#deffe5':y<5?'#44c4a0':'#22887d');
      }
      rect(50,65,3,6,pale);gem(62,74,2,'#b3ffd6');gem(55,78,2,'#b3ffd6');
      for(const [x,y] of [[45,57],[68,51],[76,68]])gem(x,y,2,pale);
    }else{
      for(const d of [-1,1]){
        g.save();g.translate(58,66);g.scale(d,1);
        for(let i=0;i<14;i++){
          rect(7+i,-9-i,7-Math.floor(i/3),8,ink);
          rect(7+i,-10-i,6-Math.floor(i/3),6,brass);
          rect(7+i,-10-i,4-Math.floor(i/4),2,gold);
        }
        rect(21,-26,2,6,pale);rect(21,-19,2,5,brass);
        if(level>1)for(let i=0;i<3;i++)gem(13+i*5,18-i*5,2,gold);
        g.restore();
      }
      rect(46,57,24,17,brass);rect(49,54,18,21,'#e1bd89');rect(53,53,10,7,'#f8e0b0');
      rect(47,59,19,10,'#ecd3a1');rect(51,74,14,5,brass);
      for(let x=51;x<65;x+=4)rect(x,74,2,5,'#edd19e');
      for(const d of [-1,1]){
        gem(58+6*d,67,5,ink);rect(57+6*d,67,2,2,level?red:'#9b392b');
      }
      gem(58,72,2,deep);
    }
    stud(58,31,6,level===3);
    for(let i=0;i<3;i++)stud(41+i*17,115,7,level>i);
    for(const dx of [-1,1])gem(58+dx*31,67,3,pale);
    return canvas;
  }

  // Album data lives outside the run. All cards stand on one scrolling shelf; a picture is drawn only when its card comes
  // close to the visible part, because drawing every unique illustration at once is expensive on phones.
  function ydAlbum(card,back=()=>ydOffice(card),restore=null) {
    const data=ydCardCollection(), seen=new Set(data.cards), fused=new Set(data.fused);
    const groups=[
      {key:'deck',label:L('Talia','Deck'),title:L('Album talii','Deck album'),list:[],
       effect:L('Każdy poziom wzmacnia efekty kart talii o 0,5%. Karty o stałym efekcie dają wtedy o 0,2 Esencji więcej.',
                'Each level boosts deck card effects by 0.5%. Fixed effects grant 0.2 extra Essence on pickup.')},
      {key:'runes',label:L('Runy','Runes'),title:L('Album run','Rune album'),list:[],
       effect:L('Każdy poziom wzmacnia działanie wszystkich run rodów o 0,5%.',
                'Each level boosts all family rune effects by 0.5%.')},
      {key:'gifts',label:L('Dary','Gifts'),title:L('Album darów Gloomhearta','Gloomheart gift album'),list:[],
       effect:L('Każdy poziom wzmacnia dary Gloomhearta o 0,5%. Za dar o stałym efekcie dostajesz o 0,2 Esencji więcej.',
                'Each level boosts Gloomheart gifts by 0.5%. Gifts with fixed effects grant 0.2 extra Essence on pickup.')},
      {key:'instant',label:L('Jednorazowe','Instant'),title:L('Karty jednorazowe','Instant card album'),list:[],
       effect:L('Każdy poziom dodaje 0,2 Esencji przy zdobyciu karty jednorazowej z tego albumu.',
                'Each level grants 0.2 extra Essence when you obtain an instant card from this album.')}
    ];
    const byKey=Object.fromEntries(groups.map(g=>[g.key,g]));
    for(const u of UPGRADES){
      if(u.kind!=='card'&&u.kind!=='instant')continue;
      if(YD_JOINED[u.id]&&!seen.has(u.id))continue;   // joined with another card, kept only for those who have it
      byKey[ydBindingCategory(u.id)].list.push({
        ...u,owned:seen.has(u.id),fused:fused.has(u.id),color:RAR_COLOR[u.rar]
      });
    }
    for(const [id,f] of Object.entries(FAMILIES)){
      const level=data.runes[id]||0;
      byKey.runes.list.push({id,name:f.name,level,owned:level>0,color:f.color,kind:'rune'});
    }
    let count=0,total=0;
    for(const g of groups){
      // Keep the catalogue's stable order inside each rarity, even for the
      // undiscovered backs. Detail navigation skips them without reordering.
      const rank={c:0,r:1,l:2};
      g.list.sort((a,b)=>(rank[a.rar]??0)-(rank[b.rar]??0));
      g.known=g.list.map((u,i)=>u.owned?i:-1).filter(i=>i>=0);
      g.owned=g.known.length;
      total+=g.list.length;count+=g.owned;
    }
    const title=L('Kolekcja kart','Card collection');
    const pane=ydPane(card,'album',title);
    pane.replaceChildren();pane.classList.add('album');
    const head=el('header','al-head'),tabs=el('nav','al-tabs'),field=el('div','al-field');
    const footer=el('footer','al-footer'),pager=el('span','al-pager');
    const book=el('span','al-book');
    book.append(ydPixelIcon('manual'));
    const tally=el('strong','al-tally',count+' / '+total);
    tally.style.setProperty('--collection',100*count/total+'%');
    tally.setAttribute('aria-label',L('Odkryte karty ','Discovered cards ')+tally.textContent);
    let workshop=!!restore?.workshop;
    head.append(el('h2','',title),tally);
    const bindery=ydButton(head,'album-workshop','',()=>{workshop=!workshop;draw()});
    const progress=el('span');
    bindery.append(book,progress);
    tabs.setAttribute('aria-label',L('Rodzaje kart','Card types'));
    pane.append(head,tabs,field,footer);
    let group=restore?.group||0,index=restore?.index||0,detail=false,cols=1,lazy=null;
    const places=restore?.places||{};
    if(restore?.id){
      index=groups[group].list.findIndex(u=>u.id===restore.id&&u.owned);
      detail=index>=0;
      if(!detail)index=0;
    }
    const buttons=groups.map((g,i)=>{
      const b=ydButton(tabs,'album-tab-'+i,g.label,()=>{
        if(group===i&&!detail)places[i]=0;
        group=i;index=0;detail=false;draw();
      });
      b.append(el('span','',g.owned+' / '+g.list.length));
      return b;
    });
    function leave(){
      if(workshop){workshop=false;draw();bindery.focus({preventScroll:true});return}
      if(!detail){observer.disconnect();lazy?.disconnect();back();return}
      detail=false;draw();
      field.querySelector('[data-index="'+index+'"]')?.focus({preventScroll:true});
    }
    const exit=ydButton(footer,'yd-back','‹ '+L('Wróć','Back'),leave,'yd-back');
    const prev=ydButton(footer,'album-prev','‹',()=>turn(-1));
    footer.append(pager);pager.setAttribute('role','status');
    const next=ydButton(footer,'album-next','›',()=>turn(1));
    function turn(dir){
      if(!detail||(dir<0?prev:next).disabled)return;
      const known=groups[group].known;
      index=known[known.indexOf(index)+dir];
      draw();
    }
    function art(u){
      const im=el('img','al-art');
      im.src=u.kind==='rune'?ART.runeTall(u.id,u.level):ART.cardTall(u.id,u.fused);
      im.alt='';im.draggable=false;
      return im;
    }
    function inspectFace(face,u){
      ydInspectCard(face,u.id,()=>({
        rune:u.kind==='rune',level:u.level,fused:u.fused&&!face.closest('.al-detail')?.querySelector('.al-compare[aria-pressed=false]'),
        badge:u.kind==='rune'?L('Rekord · poz. ','Best · level ')+u.level:RAR_NAME[u.rar]
      }));
    }
    function inspect(u,state,message=''){
      const stage=el('article','al-detail'),info=el('div','al-copy');
      const mount=el('div','al-frame'),body=el('div','al-story'),craft=el('section','al-craft');
      const key=u?u.kind==='rune'?'rune:'+u.id:u.id:null;
      const {category,level,coins,frames,canBuy}=state;
      const volume=byKey[category];
      const done=u?frames.includes(key):level>=3;
      const price=u?state.framePrice:state.albumPrice;
      const label=u?(u.kind==='rune'?L('Opraw runę','Add frame'):L('Opraw kartę','Add frame')):L('Ulepsz album','Upgrade album');
      const balance=L('Saldo ','Balance ')+'♛ '+coins;
      stage.style.setProperty('--tint',u?.color||'#e4bb77');
      const heading=el('div','al-heading'),details=el('div','al-description');
      info.append(heading,details);
      body.append(info,craft);stage.append(mount,body);
      const benefit=el('div','al-benefit');
      stage.dataset.album=category;
      if(u){
        const kind=u.kind==='rune'?L('Runa rodu','Family rune'):u.kind==='instant'?L('Jednorazowa','Instant'):
          u.group==='heart'?L('Dar Gloomhearta',"Gloomheart’s Gift"):L('Karta','Card');
        const sub=u.kind==='rune'?L('Rekord','Best level')+' '+u.level+' / '+RUNE_MAX:RAR_NAME[u.rar];
        const description=u.kind==='rune'?ydRuneBindingText(u.id):u.text;
        const motif=u.kind==='rune'?'':ydCardMotif(u);
        const kindLine=el('b','al-kind',kind+' · '+sub);
        if(motif)kindLine.append(' · ',ydThemeSign(ydCardTheme(u)),motif);
        heading.append(kindLine,el('h3','',u.name));
        details.append(el('p','',description));
        if(u.fused){
          const toggle=el('button','al-compare'),effect=el('p','al-fused',fuseText(u));
          toggle.type='button';
          const show=fused=>{
            toggle.setAttribute('aria-pressed',String(fused));
            toggle.textContent=fused?L('★ Fuzja · pokaż oryginał','★ Fused · show original'):L('Oryginał · pokaż fuzję','Original · show fusion');
            effect.hidden=!fused;
            const pic=mount.querySelector('.al-art');
            if(pic)pic.src=ART.cardTall(u.id,fused);
          };
          toggle.onclick=()=>show(toggle.getAttribute('aria-pressed')!=='true');
          show(true);stage.append(toggle);details.append(effect);
        }
        const essence=ydBindingEssence(key,true);
        const ratio=ydBindingPercent(level*.005+.02);
        benefit.textContent=essence?'+'+ydBindingNumber(essence)+L(' Esencji przy zdobyciu',' Essence on pickup'):
          level?L('Oprawa +2% · łącznie ','Frame +2% · total ')+ratio:
          ratio+L(' do siły efektu',' effect strength');
        mount.append(art(u));ydFoil(mount,key,done);inspectFace(mount,u);
      }else{
        mount.classList.add('al-volume');mount.append(ydAlbumCover(level,category));
        heading.append(el('b','al-kind',L('Album · poziom ','Album · level ')+level+' / 3'),el('h3','',volume.title));
        details.append(el('p','',volume.effect));
        const bonus=n=>!n?'0':category==='instant'?'+'+ydBindingNumber(.2*n):ydBindingPercent(n*.005);
        benefit.textContent=L('Premia albumu · ','Album bonus · ')+bonus(level)+(done?'':' → '+bonus(level+1))+
          (category==='instant'?L(' Esencji',' Essence'):'');
      }
      const line=el('div','al-deal'),status=el('div','al-notice');
      status.setAttribute('role','status');
      function preview(){
        if(u)ydFoil(mount,key,true);
        else mount.replaceChildren(ydAlbumCover(level+1,category));
        if(u?.kind==='rune')info.querySelector('p').textContent=ydRuneBindingText(u.id,level*.005+.02);
        const prompt=el('div','al-prompt',u?L('Kupić złotą oprawę?','Buy a gold frame?'):
          volume.label+L(' · poziom ',' · level ')+level+' → '+(level+1)+'?');
        const buttons=el('div','al-deal');
        const accept=ydButton(buttons,'album-bind-yes',L('Kup','Buy')+' · ♛ '+price,()=>{
          accept.disabled=true;
          // Never charge for a different level if the profile changed meanwhile.
          const now=ydBindery(category);
          if(!accept.isConnected||now.level!==level||now.coins!==coins||u&&now.frames.includes(key)) {
            draw(L('Saldo lub kolekcja uległy zmianie.','Balance or collection changed.'));
            return;
          }
          const result=u?ydBuyBinding(key):ydBuyBinding(null,category,level);
          draw(result.ok?L('Zakupiono. Premia działa od nowej gry.','Purchased. Active from the next run.'):result.reason);
        });
        const cancel=ydButton(buttons,'album-bind-no',L('Anuluj','Cancel'),()=>{
          draw();field.querySelector('#album-bind')?.focus({preventScroll:true});
        });
        status.textContent=balance+' → ♛ '+(coins-price);
        ydCrownText(status);
        buttons.prepend(cancel);
        status.prepend(prompt);
        craft.replaceChildren(buttons,status);
        cancel.focus({preventScroll:true});
      }
      line.append(ydCrownText(el('span','al-purse',balance)));
      if(done)line.append(el('b','al-mark','✓ '+(u?L('Złota oprawa','Gold frame'):L('Maks. poziom','Max level'))));
      else{
        const button=ydButton(line,'album-bind',label+' · ♛ '+price,preview);
        button.disabled=!canBuy||coins<price;
        button.setAttribute('aria-label',label+' · '+(u?u.name:volume.label)+' · '+price+L(' koron',' Crowns'));
      }
      const reason=done?'':!canBuy?L('Zakupy między wyprawami.','Buy between runs.'):
        coins<price?L('Brakuje ♛ ','Short by ♛ ')+(price-coins):'';
      if(u&&!done&&(!level||ydBindingEssence(key,true)))benefit.prepend(L('Po oprawieniu · ','With frame · '));
      status.append(benefit);
      if(message||reason)status.append(ydCrownText(el('span','al-feedback',message||reason)));
      craft.append(line,status);
      field.append(stage);
    }
    function draw(message=''){
      const g=groups[group];
      const state=ydBindery(g.key);
      bindery.setAttribute('aria-pressed',String(workshop));
      progress.textContent=workshop?L('Karty','Cards'):'Album '+state.level+'/3';
      bindery.setAttribute('aria-label',workshop?L('Wróć do kart','Back to cards'):g.title+' · '+state.level+'/3');
      buttons.forEach((b,i)=>{
        const current=groups[i];
        b.setAttribute('aria-pressed',String(i===group));
        b.lastChild.textContent=workshop?L('Poz. ','Lv. ')+state.albums[current.key]+'/3':current.owned+' / '+current.list.length;
      });
      lazy?.disconnect();field.replaceChildren();
      prev.hidden=next.hidden=workshop||!detail;
      if(workshop){
        prev.disabled=next.disabled=true;
        const owned=state.frames.filter(id=>ydBindingCategory(id)===g.key).length;
        pager.textContent=L('Złote oprawy · ','Gold frames · ')+owned+' / '+g.list.length;
        inspect(null,state,message);
        return;
      }
      if(detail){
        const at=g.known.indexOf(index);
        prev.disabled=at<=0;next.disabled=at+1>=g.owned;
        prev.setAttribute('aria-label',L('Poprzednia karta','Previous card'));
        next.setAttribute('aria-label',L('Następna karta','Next card'));
        pager.textContent=L('Karta ','Card ')+(at+1)+' / '+g.owned;
        inspect(g.list[index],state,message);return;
      }
      pager.textContent=L('Odkryte ','Found ')+g.owned+' / '+g.list.length;
      const shelf=el('div','al-shelf'),view=el('div','al-scroll'),here=group;
      view.append(shelf);
      shelf.style.setProperty('--columns',Math.min(cols,g.list.length));
      const paint=face=>face.prepend(art(g.list[face.dataset.index]));
      lazy=new IntersectionObserver(entries=>{
        for(const e of entries)if(e.isIntersecting){lazy.unobserve(e.target);paint(e.target)}
      },{root:view,rootMargin:'320px 0px'});
      for(let i=0;i<g.list.length;i++){
        const u=g.list[i];
        if(!u.owned){
          const cover=el('div','al-face al-locked');
          cover.setAttribute('role','img');
          cover.setAttribute('aria-label',L('Nieodkryta karta','Undiscovered card')+(u.rar?' · '+RAR_NAME[u.rar]:''));
          cover.style.setProperty('--tint',u.color);
          cover.dataset.rarity=u.rar||'rune';
          cover.append(el('i','al-seal','?'));
          shelf.append(cover);continue;
        }
        const b=ydButton(shelf,'','',()=>{index=i;detail=true;draw();exit.focus({preventScroll:true})},'al-face');
        b.dataset.index=i;b.dataset.rarity=u.rar||'rune';b.style.setProperty('--tint',u.color);
        b.append(el('span','al-name',u.name));inspectFace(b,u);lazy.observe(b);
        const key=u.kind==='rune'?'rune:'+u.id:u.id;
        if(state.frames.includes(key)){
          ydFoil(b,key,true);
          b.setAttribute('aria-label',u.name+L(' · Złota oprawa',' · Gold frame'));
        }
        if(u.fused||u.level)b.append(el('b','al-badge',u.fused?'★':L('Poz. ','Lv. ')+u.level));
      }
      field.append(view);ydScroller(view);
      view.scrollTop=places[here]||0;
      view.addEventListener('scroll',()=>{places[here]=view.scrollTop},{passive:true});
      if(!g.owned)field.append(el('div','al-empty',[
        L('Kup kartę w sklepie podczas wyprawy.','Buy a card in the shop during a run.'),
        L('Kup runę rodu podczas wyprawy.','Buy a family rune during a run.'),
        L('Nakarm Gloomheart i wybierz dar.','Feed the Gloomheart and choose a gift.'),
        L('Kup jednorazowe ulepszenie w sklepie.','Buy an instant upgrade in the shop.')
      ][group]));
    }
    pane.addEventListener('keydown',e=>{
      if(e.key==='Escape'&&field.querySelector('#album-bind-no')){
        e.preventDefault();e.stopPropagation();field.querySelector('#album-bind-no').click();return;
      }
      if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
        if(!detail)return;
        e.preventDefault();e.stopPropagation();turn(e.key==='ArrowRight'?1:-1);
      }
    });
    let press;
    field.addEventListener('pointerdown',e=>{press=e.target.closest('.al-craft')?null:[e.clientX,e.clientY]});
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
      const width=Math.floor(Math.min(165,(w-6-gap*(cols-1))/cols));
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
      ydAlbum(card,back,{group,index,workshop,places,id:detail?groups[group].list[index].id:null});
    });
  }
