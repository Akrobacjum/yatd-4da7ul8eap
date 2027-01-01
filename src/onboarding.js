  // Capture this before a nickname or cloud save can create an office ledger.
  // The first launch asks for a nickname or a save, then opens the dungeon
  // tutorial. The office tour follows the first time the player leaves that
  // run. States of the marker:
  // 'pending' - the first dungeon is under way, 'office' - the office waits,
  // then 'started', 'done', 'skip' or 'imported'.
  // A player with an older save and no marker sees the office tour once, too.
  const ydTourKey='yatd-office-tour-v1'+(window.YD.demo?'-demo':'');
  const ydNoticeKey='yatd-notice-v1'+(window.YD.demo?'-demo':'');
  let ydTourOffered=false;
  function ydTourStage(){try{return localStorage.getItem(ydTourKey)}catch(_){return null}}
  const ydNewVisitor=(()=>{
    try {
      const visit=ydTourStage();
      if(visit==='pending'||visit==='office')return true;
      if(visit!==null)return false;
      if(localStorage.getItem(ydOfficeKey(!!window.YD.demo))!==null)return false;
      return ![SAVE_KEY,COACH_KEY,ONB_KEY,ydNoticeKey,...(!window.YD.demo?['yatd-origins-v1']:[])]
        .some(key=>localStorage.getItem(key)!=null) && !loadRecords().runs;
    } catch(_) { return true; }
  })();
  // Without storage the first visit still starts with the dungeon once.
  let ydFirstDungeon=ydNewVisitor&&ydTourStage()!=='office';
  function ydMarkTour(stage){try{localStorage.setItem(ydTourKey,stage)}catch(_){}}
  function ydEnterOffice(card){
    if(!ydFirstDungeon)return ydArriveOffice(card);
    const save=loadSave();
    if(!save&&ydTourStage()==='pending'&&loadRecords().runs){ydFirstDungeon=false;return ydArriveOffice(card)}
    ydMarkTour('pending');
    if(save||ydGreeted())return ydOpenDungeon(save);
    ydWelcome(card,()=>{ydMet=true;ydOpenDungeon(null)});
  }
  // The welcome form is shown once: before the tutorial, or on the first
  // arrival in the office for players who started before it moved there.
  let ydMet=false;
  function ydGreeted(){
    try{return ydMet||localStorage.getItem(ydNoticeKey)!==null}catch(_){return ydMet}
  }
  function ydOpenDungeon(save){
    ydFirstDungeon=false;
    Object.assign(window.YD,ydRead());
    if(save){
      closeModal();userStarted=true;
      if(resumeRun())return;
      openModal({type:'start'});return;
    }
    ydPlay(true);
  }
  // Every way back from the dungeon leads here. Only the first arrival
  // shows the office.
  function ydArriveOffice(card){
    if(ydNewVisitor&&!ydTourOffered&&['pending','office',null].includes(ydTourStage())){
      ydMarkTour('office');
      const tour=()=>{ydMet=true;ydOffice(card);ydGuideOffice(card)};
      return ydGreeted()?tour():ydWelcome(card,tour);
    }
    if(!ydNewVisitor&&!ydNoticeShown){
      ydNoticeShown=true;
      // Players from before the office tour have no marker yet, so they get
      // the tour once, after the release notes. Their save is not touched.
      return ydWelcome(card,()=>{ydOffice(card);ydGuideOffice(card)});
    }
    ydOffice(card);
  }
  let ydNoticeShown=false;
  function ydGuideOffice(card,replay=false){
    if(document.getElementById('yd-intro')||card.dataset.page!=='office')return;
    if(!replay){
      if(ydTourOffered)return;
      try{
        // A second tab may have started the lesson or imported a campaign.
        const visit=localStorage.getItem(ydTourKey);
        if(visit!==null&&visit!=='pending'&&visit!=='office')return;
        localStorage.setItem(ydTourKey,'started');
      }catch(_){}
    }
    ydTourOffered=true;
    const steps=[
      ['of-den',L('Samouczek biura','Office tutorial'),
       L('Tu zarządzasz lochem między najazdami. Zajrzyj do bestiariusza. Pierwszy pracownik już czeka.',
         'Manage your dungeon here between runs. Visit the bestiary to meet your first employee.'),
       L('Otwórz bestiariusz','Visit bestiary')],
      ['of-item-goblin',L('Pierwszy podwładny','Your first minion'),
       L('Goblin broni lochu już od pierwszej gry. Stuknij kafelek goblina, by zobaczyć, co potrafi.',
         'The goblin guards your dungeon from your very first run. Select the goblin tile to see what it can do.'),
       L('Wybierz goblina','Select goblin')],
      ['yd-back',L('Wydatki służbowe','Business expenses'),
       L('W każdej sali z eksponatami kupisz za korony stałe ulepszenia. Skorzystasz z nich od następnej wyprawy.',
         'Spend Crowns in any exhibit hall to unlock permanent upgrades. They take effect on your next run.'),
       L('Wróć do sali','Back to the hall')],
      ['of-research',L('Kogo zatrudnimy?','Who should we hire?'),
       L('W drzewie znajdziesz nowych pracowników, pułapki, łupy i plany komnat.',
         'Find new minions, traps, loot and room plans in the tree.'),
       L('Otwórz drzewo','Open the tree')],
      ['yd-back',L('Od góry do dołu','From top to bottom'),
       L('Kłódka oznacza brak sali lub wcześniejszego projektu. Wróć do sali, by zobaczyć, gdzie można rozpocząć budowę.',
         'A lock means you need a hall or an earlier project. Go back to the hall to see where to start building.'),
       L('Wróć do sali','Back to the hall')],
      ['yd-back',L('Pora się rozejrzeć','Take a look around'),
       L('Pokój z kłódką zbudujesz, wchodząc do niego z mapy biura. W pokojach załogi znajdziesz też spis wszystkich sal.',
         'Enter a locked room from the office map to build it. Staff rooms also hold a list of all halls.'),
       L('Wróć do biura','Back to office')],
      ['yd-contracts',L('Skąd brać korony?','How to earn Crowns'),
       L('Odpieraj najazdy i realizuj zlecenia. Korony zostają z Tobą także po porażce.',
         'Defend against raids and complete contracts. You keep your Crowns even after a defeat.'),
       L('Zobacz zlecenia','View contracts')],
      ['yd-back',L('Lista obowiązków','The to-do list'),
       L('Przy gotowym zleceniu stuknij „Odbierz”. Za komplet trzech tygodniowych zleceń odbierz też rubin.',
         'Tap “Claim” on completed contracts. Finish the three weekly contracts to claim a ruby too.'),
       L('Wróć do biura','Back to office')],
      ['of-study',L('Środek biura','Middle of the office'),
       L('Stuknij „Graj”, aby wrócić do zapisanej wyprawy albo zacząć nową. Tu też powtórzysz samouczek.',
         'Tap Play to continue your saved run or start a new one. You can replay the tutorial here too.'),
       L('Otwórz gabinet','Visit the study')]
    ];
    const tour=el('div','yd-tour'),ring=el('div','yd-tour-ring'),note=el('section','yd-tour-note');
    tour.id='yd-intro';ring.setAttribute('aria-hidden','true');
    const strip=el('header'),title=el('strong'),text=el('p'),actions=el('footer'),count=el('span');
    const portrait=el('canvas');
    portrait.width=portrait.height=96;
    ydActor(portrait.getContext('2d'),'goblin',48,89,76,-1,{pose:'idle',seed:12,t:.8,light:1});
    strip.append(portrait,title,count);
    note.append(strip,text,actions);
    note.setAttribute('role','dialog');note.setAttribute('aria-live','polite');
    title.id='yd-guide-heading';note.setAttribute('aria-labelledby',title.id);
    tour.append(ring,note);document.body.append(tour);
    const skip=ydButton(actions,'yd-skip-intro',L('Pomiń','Skip'),()=>finish(false));
    const direct=ydButton(actions,'yd-guide-dungeon',L('Tylko loch','Dungeon only'),()=>finish(true));
    const next=ydButton(actions,'yd-intro-next','',()=>target.click());
    let index=0,target,frame,transition;
    // The camera can move a label after track() in the same animation frame.
    // Follow both the map pan and the label's own zoom transform before paint.
    const motion=new MutationObserver(place);
    function finish(guide,stage){
      ydObserve('intro',{action:stage||(guide?'guide':'skip'),page:index+1});
      cancelAnimationFrame(frame);cancelAnimationFrame(transition);
      motion.disconnect();
      document.removeEventListener('click',guard,true);
      document.removeEventListener('pointerdown',guard,true);
      document.removeEventListener('keydown',cycle,true);
      target?.removeEventListener('click',advance,true);
      tour.remove();
      ydMarkTour(stage||(guide?'done':'skip'));
      if(guide)ydSetup(card,true);
      else {
        if(!card.querySelector('.of-overview'))ydOffice(card);
        if(!stage)card.querySelector('#of-study')?.focus({preventScroll:true});
      }
    }
    function guard(e){
      if(e.target.closest?.('#yd-cloud-window'))return;
      if(!tour.contains(e.target)&&!target.contains(e.target)){
        e.preventDefault();e.stopImmediatePropagation();
      }
    }
    function cycle(e){
      if(e.key!=='Tab'||e.target.closest?.('#yd-cloud-window'))return;
      e.preventDefault();
      const options=[target,skip,...(direct.hidden?[]:[direct]),next];
      const i=options.indexOf(document.activeElement);
      options[(i+options.length+(e.shiftKey?-1:1))%options.length].focus({preventScroll:true});
    }
    function advance(e){
      motion.disconnect();
      target.removeEventListener('click',advance,true);
      if(index===steps.length-1){
        // Close the overlay first. The click then opens the study as usual.
        finish(false,'done');
      }else {
        index++;
        // Keep the office's actual click handlers and native room animations.
        next.disabled=true;
        transition=requestAnimationFrame(show);
      }
    }
    function show(){
      next.disabled=false;
      const [id,heading,body,cta]=steps[index];
      target=card.querySelector('#'+id);
      if(!target){finish(false);return}
      const labels=target.closest('.of-labels');
      if(labels){
        const changes={attributeFilter:['style']};
        motion.observe(labels,changes);
        motion.observe(target,changes);
      }
      target.addEventListener('click',advance,true);
      tour.dataset.step=String(index+1);
      tour.dataset.target=id;
      title.textContent=heading;text.textContent=body;next.textContent=cta;
      count.textContent=(index+1)+' / '+steps.length;
      // New players have just had the dungeon lesson. Everyone else may pick it.
      direct.hidden=index>0||!replay&&ydNewVisitor;
      next.focus({preventScroll:true});
      place();
    }
    function place(){
      if(!tour.isConnected||!target.isConnected)return;
      const r=target.getBoundingClientRect(),width=tour.clientWidth,height=tour.clientHeight;
      const w=note.offsetWidth,h=note.offsetHeight;
      const x=r.left+r.width/2,y=r.top+r.height/2;
      const bound=(a,max)=>Math.max(7,Math.min(a,max-7));
      let nx=bound(x-w/2,width-w),ny=bound(y-h/2,height-h);
      if(r.top>=h+22 && (y>height/2 || height-r.bottom<h+20))ny=r.top-13-h;
      else if(height-r.bottom>=h+22)ny=r.bottom+13;
      else if(r.left>w+18)nx=r.left-12-w;
      else if(width-r.right>w+18)nx=r.right+12;
      else ny=y<height/2?height-h-6:6;
      note.style.transform='translate('+Math.round(nx)+'px,'+Math.round(ny)+'px)';
      ring.style.cssText='left:'+(r.left-3)+'px;top:'+(r.top-3)+'px;width:'+(r.width+6)+'px;height:'+(r.height+6)+'px';
    }
    function track(){
      if(!tour.isConnected)return;
      if(target?.isConnected)place();
      frame=requestAnimationFrame(track);
    }
    document.addEventListener('click',guard,true);
    document.addEventListener('pointerdown',guard,true);
    document.addEventListener('keydown',cycle,true);
    show();frame=requestAnimationFrame(track);
  }
