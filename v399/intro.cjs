
'use strict'
module.exports=html=>require('./patch.cjs')(html,({put,before,after,span,all})=>{
 span("     [T('Pierwszy projekt','First project')","   ];",`     [T('Maszynownia','Engine room'),T('Po pierwszej fali odbierz w Karierze Pierwszą wypłatę (+3 K). Za 4 K rozbudujesz Maszynownię. Obok Kolców i Strzał pojawią się Wnyki i Wahadło. Zbadasz je, kiedy zechcesz.','After wave one, collect First payday (+3 Crowns) in Career. Spend 4 Crowns to expand the Engine room. Snare and Pendulum join Spikes and Arrows. Research them whenever you like.')]
`)
 span("    const web=YD_STOCK.find(i=>i.id==='web');","    return {",`    const office=!window.YD.demo?L('Po wyprawie sprawdź Zlecenia i Maszynownię w biurze.','After your run, check Contracts and the Engine room in your office.'):'';
`)
 // This coach only navigates. The existing claim and upgrade actions remain
 // authoritative, including when a second tab has already completed a step.
 after('    if (!receipt) p.runs++;',`
    if(!receipt&&p.runs===1&&run.tutorial&&!run.daily&&run.guided&&run.wave===1&&!run.tutLog?.ended?.startsWith?.('quit')){
      try{localStorage.setItem(ydTourKey+'-pay399','pending')}catch{}
    }`)
 after('   root.showGuide39=guide;',`
   if(!state.hall&&!state.directory39)requestAnimationFrame(()=>{
    if(ydInExpedition()||!root.isConnected||root.querySelector('dialog')||!root.querySelector('#yd-contracts'))return;
    const key=ydTourKey+'-pay399';let status;
    try{status=localStorage.getItem(key)}catch{return}
    if(!status||status==='done'||ydTourStage()==='skip')return;
    const store=ydReadProfile(),ready=(store.workshop?.rooms?.steel||0)>=1;
    const need=!store.claimed.includes('first'),gap=Math.max(0,4-store.coins);
    if(!store.runs)return;
    const stamp=need?'claim':ready?'done':gap?'gap-'+store.coins:'upgrade';
    if(status===stamp&&stamp.startsWith('gap'))return;
    const d=add(root,'dialog','ux39-dialog tour39');
    const exit=next=>{try{localStorage.setItem(key,next)}catch{}d.close();d.remove()};
    d.oncancel=e=>{e.preventDefault();exit('pending')};
    add(d,'h3','',need?T('Pierwsza wypłata','First payday'):T('Maszynownia','Engine room'));
    add(d,'p','',need?T('Za pierwszą falę czekają na Ciebie 3 korony. Odbierz je w Karierze.','You earned 3 Crowns for your first wave. Collect them in Career.'):
      ready?T('Poziom 1 jest gotowy. Obok Kolców i Strzał masz teraz Wnyki i Wahadło. Badania są opcjonalne.','Level 1 is ready. Snare and Pendulum join Spikes and Arrows. Research is optional.'):
      gap?T('Poziom 1 kosztuje 4 K. Brakuje Ci ','Level 1 costs 4 Crowns. You need another ')+gap+T(' K. Wróć po następnej wypłacie.',' Crowns. Return after your next payout.'):
      T('Rozbuduj Maszynownię za 4 K. Do Kolców i Strzał dołączą Wnyki i Wahadło. Nie musisz kupować projektu.','Expand the Engine room for 4 Crowns. Snare and Pendulum join Spikes and Arrows. Buying a project is optional.'));
    const a=add(d,'div','ux39-actions');
    button(a,'later399',T('Pomiń','Skip'),()=>exit('done'));
    button(a,'lesson399',need||!ready&&gap?T('Kariera','Career'):T('Zobacz rząd','View row'),()=>{
      exit(stamp);
      if(need||!ready&&gap)ydContracts(card,'quests');else tree('snare')
    },'ux39-major');
    d.onclose=()=>d.remove();d.showModal()
   });`)
 put('n = P.length, k0 = Math.floor(n * 0.25);','n = P.length, k0 = 0;')
 put("tutPathTile(0.25, 'spikes')","tutPathTile(0, 'spikes')")
 before("    const pulse = reduceMotion ? 1 : .81 + .19 * Math.sin(realNow * 6);",`    if(selected==='spikes'&&tutTarget()){
      const st=TUT[run.tut],path=st.route399||=shortestPath();
      for(const [x,y] of path)if(x!==t[0]||y!==t[1])markRing(x,y,T,.105,'rgba(244,214,145,.65)',1.5)
    }
`)
 put('tutLast = realNow; st.cached = undefined;', 'tutLast = realNow; st.cached = undefined;st.route399=null;')
 put('Postaw kolce w złotym kręgu. Tędy przejdą bohaterowie.', 'Postaw Kolce przy wejściu. Złoty ślad pokazuje drogę do Serca. Wybierz Kolce ponownie, by anulować.')
 put('Place the spikes in the gold ring. Heroes will walk right over them.','Place Spikes by the entrance. The gold trail leads to the Heart. Select Spikes again to cancel.')
 put("    if(st.id==='go')box.append(guidePayout());",`    if(st.id==='go'){
      const d=el('details','guide-payout'),summary=el('summary','',L('Skąd Esencja?','How do I earn Essence?'));
      d.append(summary,guidePayout());d.ontoggle=coachSync;box.append(d)
    }`)
 put(' z Combo jest od razu do wydania.',' z Combo najpierw zaspokaja głód Serca. Reszta trafia do sakiewki.')
 put(' from Combo is spendable right away.',' from combos feeds the Heart first. The rest goes into your purse.')
 put('Wypuść falę i stuknij wzór u góry.', 'Wypuść falę. Pierwsza rana pomoże Ci zdobyć Esencję.')
 put('Start the wave, then tap the formula.', 'Start the wave. The first wound will help you earn Essence.')
 all('Postaw goblina przy kolcach.', 'Goblin zatrzyma bohatera przy Kolcach.')
 all('Put a goblin near spikes.', 'A Goblin can hold heroes on the Spikes.')
 before('    real += ydGather.get(h) || 0;', `    if(run?.tutorial&&run.wave===1&&!run.wound399)run.wound399={name:h.nm?.[0]||className(h),damage:real,t:fl.time};
`)
 after('    fl.lastPay = { g: C.g, greed: C.greed, cm: C.cm, e, t: fl.time, n: ++payN };',`
    if(run?.tutorial&&run.wave===1&&run.wound399&&!run.lesson399&&e>0){
      run.lesson399={...run.wound399,dread:C.g,greed:greedE(C.greed),combo:C.cm,total:e};
      if(run.tut>=0&&TUT[run.tut]?.id==='novice'&&!fl.check){
        const node=$('#coach');node.replaceChildren(el('div','',example399()));node.hidden=false;tutT=0;coachSync()
      }
    }`)
 before('  function guidePowerTip() {',`  function example399(){
    const a=run?.lesson399;if(!a)return '';
    return a.name+' · −'+fmt2(a.damage)+L(' PŻ. Wypłata za serię ',' HP. Chain payout ')+fmt2(a.total)+' E'
  }
`)
 before("    for(const id of run.guideNotes||[])",`    if(run?.lesson399){
      const v=run.lesson399;
      block(L('Twoja pierwsza rana','Your first wound'),example399()+' · '+L('Groza ','Dread ')+fmt2(v.dread)+L(' · Chciwość ×',' · Greed ×')+fmt2(v.greed)+' · Combo ×'+fmt2(v.combo));
    }
    if(run?.tutorial)block(L('Jak przetrwać falę','Surviving a wave'),L('Zatrzymaj Serce w lochu. Nakarm je Esencją z fali lub z sakiewki. Pełny pierścień oznacza próg strachu bohatera. Blokada ucieczki może go zatrzymać. W trybie ręcznym jasne pole daje trafienie krytyczne, obwódka zwykłe, a poza nią cios jest słabszy.','Keep the Heart in the dungeon. Feed it from this wave or your purse. A full ring marks a hero’s fear threshold. Flight can still be blocked. On manual checks, the bright zone gives a critical hit, the outline a normal hit and the outside a weaker one.'));
`)
})
