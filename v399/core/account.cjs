
'use strict';
module.exports=({put,before,after,get})=>{
 // Presentation only. The existing storage transactions, profile checks,
 // daily rollover, confirmation callbacks and network layer remain in charge.
 before("  function ydAsk(card,guide,opts){",`
  let lastProfileTab399='avatar';
  function savedState399(sv,raid=false){
    if(!sv?.run)return '';
    const mode=sv.run.yd?.mode==='classic'?L('Ręczny','Manual'):L('Auto','Auto');
    const stage=raid?L('Najazd','Raid'):sv.stage==='summary'?L('Po fali','After wave'):L('Budowa','Build');
    return [mode,sv.run.wave+'/'+RUN_WAVES,stage].join(' · ');
  }
  {
    const rules=document.createElement('style');rules.id='office-audit399';
    rules.textContent=\`
     #card .ux39.study .expeditions39 #start-continue:not(:disabled){display:grid;grid-template-columns:auto minmax(0,1fr);justify-items:center;gap:2px 6px;line-height:1.04;min-height:54px}
     #card .ux39.study .expeditions39 #start-continue:not(:disabled)>:first-child{grid-row:1/3;align-self:center}
     #card .ux39.study .expeditions39 #start-continue .resume399{grid-column:2;font-size:clamp(12px,3.8vw,16px);white-space:normal;margin:0}
     #card .ux39.study .ux39-nav button.guide399{outline:2px solid #e6b066;outline-offset:-3px}
     #card .study .estate39-services .ux39-stack small{white-space:normal;line-height:1.15}
     #card .study .estate39-services .service399{font-size:.87em;color:#eac994}
     #yd-profile-window .profile-frames button[aria-pressed=true]::after,
     #yd-profile-window .profile-avatars button[aria-pressed=true]::after{content:"✓";position:absolute;top:2px;right:2px;display:grid;place-items:center;min-width:1.27em;line-height:1.27em;background:#211a24;color:#ffdc88;border-radius:4px;font-size:14px;font-weight:800;pointer-events:none}
     #yd-friends-window .yf-person .yf-bio,#yd-friends-window .yf-person .yf-bio strong,#yd-friends-window #yf-name{white-space:normal;overflow-wrap:anywhere;max-width:100%;min-width:0}
     #yd-friends-window .yf-actions button{white-space:normal;flex-shrink:0}
     #yd-friends-window .yf-actions [data-action=confirm]{min-width:4.7em}
     #yd-friends-window .yf-source399,#card #yf-office-window .guest39 .of-host small{display:block;color:#ecd1aa;font-size:.81em;line-height:1.07;font-weight:500}
     #card #yf-office-window .guest39 .of-host bdi{display:block;overflow:hidden;text-overflow:ellipsis}
     #card #yf-office-window .guest39 .ux39-top h2{font-size:clamp(16px,3vw,26px);white-space:normal}
     #card #yf-office-window .guest39 .ux39-top h2 small{display:block;font-size:.72em;line-height:1.1;color:#e3c696}
     #yd-cloud-window .yc-summary,#yd-cloud-window .yc-box,#yd-data-info p,.yd-consent .yd-consent-body{overflow-wrap:anywhere}
     #yd-consent-window footer button,.yd-consent .yd-consent-actions button,#yd-data-info footer button{white-space:normal;height:auto;line-height:1.13;min-height:42px}
     .yd-consent .yd-consent-year select{max-width:100%}
     #yd-archive-window p.archive399{padding:3px 8px;font-size:13px;text-align:center;line-height:1.08}
     @media(orientation:landscape) and (max-height:520px){#yd-profile-window .profile-lock .yd-pixel{display:none}#yd-profile-window .profile-lock{font-size:13px;padding:1px 3px}}
    \`;
    document.head.append(rules)
  }
 `);
 // A single, shared description for Continue, replacement and cloud comparisons.
 put("add(resume,'small','',(ready?T('Najazd','Raid'):sv.stage==='summary'?T('Po fali','After wave'):T('Fala','Wave'))+' '+sv.run.wave)","add(resume,'small','resume399',savedState399(sv,ready))");
 put('let saved=!!loadSave();','const previous399=loadSave();let saved=!!previous399;');
 put(`box.append(el('p','yd-copy',L('Rozpoczęcie gry zastąpi obecny zapis. Zachowasz odkrycia i rekordy.', 'Starting over replaces your current save. Your discoveries and records stay.')));`,`
    if(previous399)box.append(el('strong','yd-copy',savedState399(previous399,ydRaidAvailable(previous399))));
    box.append(el('p','yd-copy',L('Nowa wyprawa zastąpi obecny zapis kampanii. Zachowasz biuro, odkrycia, waluty i rekordy.', 'A new run will replace your campaign save. Your office, discoveries, currencies and records stay.')+(!ydDemo?L(' Wyzwanie dnia ma osobny zapis.',' The daily challenge has a separate save.') : '')));`);
 put("ydButton(box,'yd-cancel',L('Anuluj','Cancel'),()=>renderStart(card),'yd-minor');", "ydButton(box,'yd-cancel',L('Wróć bez zmian','Go back'),()=>renderStart(card),'yd-minor').focus({preventScroll:true});");
 after('    body.append(result);\n    const deck = el(\'div\',\'dy-cards\');',`
    if(sv){
      const expires=new Date(ydDayStart(day)+86400000);
      const format=new Intl.DateTimeFormat(L('pl-PL','en-GB'),{year:'numeric',month:'short',day:'numeric',hour:'2-digit',minute:'2-digit',timeZoneName:'short'});
      result.append(el('strong','',L(' Zapis wygasa ',' Save expires ')+format.format(expires)+'.'));
    }`);
 put("L('Porzuć obecne i zacznij','Drop the current one and start')","L('Porzuć próbę i zacznij od nowa','Discard attempt and restart')");
 put("if(save)box.append(el('span','',L('Fala ','Wave ')+save.run.wave+' · '+(data.raid?L('Najazd','Raid'):\n        save.stage==='summary'?L('Podsumowanie','Summary'):L('Budowa','Build'))));",`box.append(el('span','',L('Profil ','Profile ')+(p.progressVersion||1)+' · '+L('Biuro ','Office ')+(p.workshop?.office399===1?'0.39.9':L('starsze','legacy'))));
      if(save)box.append(el('span','',savedState399(save,!!data.raid)));`);
 // Welcome / identity. An existing nickname must not go into test reports.
 put("if (!WEB || (playerName || '').trim() || asked) { go(); return; }", "if (!WEB || (playerName || '').trim() || asked || ydGreeted() || ydReadProfile().identity.nick) { go(); return; }");
 put("if(previous)return proceed();\n    card.replaceChildren();card.dataset.page='welcome';","if(previous||ydReadProfile().identity.nick||ydBoundTag())return proceed();\n    card.replaceChildren();card.dataset.page='welcome';");
 put('Cyfry dodajemy automatycznie. Chmura zapisze profil i grę na serwerze.', 'Znajomym podaj sam nick. Pełny tag z cyframi służy do wczytania gry z chmury. Zachowaj go dla siebie.');
 put('We add the digits for you. Cloud saves store your profile and game on the server.', 'Share only your nickname with friends. Keep the full tag with its digits private to load your cloud save.');
 after("function selectPanel(key){", "lastProfileTab399=key;");
 put("    selectPanel('avatar');", "    selectPanel(lastProfileTab399);");
 put("T('Pamiątki z Twoich wypraw na tym urządzeniu. W czterech narożnych gablotach znajdziesz to, co stawiasz najczęściej.','Keepsakes from your runs on this device. The four corner cases show what you place most often.')", "T('Po wyprawie do gabloty trafia bohater, który wracał najczęściej. Narożne gabloty pokazują najczęściej stawiane obiekty.','After a run, the hero who returned most often joins the display. Corner cases show your most frequent placements.')");
 after("word(lines,name+'  '+lv+'/3');",`
    add(lines,'small','service399',iron?T('Stałe ulepszenie od kolejnej wyprawy · np. Kolce','Permanent from your next run · e.g. Spikes'):T('Stałe ulepszenie od kolejnej wyprawy · np. Monety','Permanent from your next run · e.g. Coins'));`);
 after("words39.setAttribute('role','status');",`words39.setAttribute('aria-live','polite');`);
 put("T('Otwieram biuro…','Opening the office…')","T('Przygotowuję sale biura…','Preparing office rooms…')");
 after("ydClaimBadge(jobs,p.readyCount);",`
   const first399=live39();
   const guide399=first399.runs>0&&!first399.workshop.rooms?.steel;
   if(guide399&&p.readyCount&&!first399.claimed?.includes('first')){
     jobs.classList.add('guide399');jobs.title=T('Odbierz pierwszą wypłatę','Claim your first payout');
   }`);
 after("}else expansion();",`
   if(guide399&&!jobs.classList.contains('guide399')){
     const next=dock.querySelector('#of-sites-list');
     next.classList.add('guide399');next.title=T('Rozbuduj Maszynownię','Expand the engine room');
     next.setAttribute('aria-label',next.title)
   }`);
 // Read-only visits and account choices. Never change service calls.
 put("tag(header,'bdi','of-host',guest.nick);",`const owner399=tag(header,'span','of-host');
 tag(owner399,'small','',T('Właściciel','Owner'));tag(owner399,'bdi','',guest.nick);owner399.title=guest.nick;`);
 put("heading.textContent=byId.get(id)?.name||(id?study:index?T('Sale','Halls'):T('Biuro','Office'));",`heading.textContent=byId.get(id)?.name||(id?study:index?T('Sale','Halls'):T('Wizyta w biurze','Office visit'));
    tag(heading,'small','',T('Tylko podgląd','Read only'));`);
 put("info.append(name,level);","info.append(el('small','yf-source399',L('Profil z listy znajomych','From your friends list')),name,level);");
 after("report.setAttribute('aria-haspopup','dialog');\n      dialog.append(view);","report.setAttribute('aria-label',L('Zgłoś nick ','Report nickname ')+contact.nick);");
 put("L('Wystarczy sam nick gracza.','You only need the player’s nickname.')","L('Do zaproszenia wpisz sam nick, bez # i cyfr tagu.','To invite someone, enter their nickname without the tag suffix.')");
 put("L('Mam już tag','I have a tag'),code,'Nick#0000'","L('Pełny tag zapisu','Full save tag'),code,'Nick#0000'");
 put("action(row,'yc-local',L('Tylko lokalnie','Local only'),()=>dialog.close());","action(row,'yc-local',L('Wróć bez zmian','Leave unchanged'),()=>dialog.close());");
 put("L('Zastąp w chmurze','Replace cloud save'),send","L('Z urządzenia do chmury','Device to cloud'),send");
 put("ask(old?L('Przywróć','Restore'):L('Wczytaj','Load'),async()=>{","ask(old?L('Przywróć kopię','Restore backup'):L('Wczytaj na urządzenie','Load onto device'),async()=>{");
 put("L('Odłącz to urządzenie','Disconnect this device')","L('Odłącz synchronizację','Disconnect sync')");
 put("L('Wyczyścić zapis?','Clear save?')","L('Wyczyścić zapis na tym urządzeniu?','Clear the save on this device?')");
 put("const cancel=ydButton(controls,'yd-reset-cancel',L('Anuluj','Cancel'),()=>dialog.close(),'btn');","const cancel=ydButton(controls,'yd-reset-cancel',L('Wróć bez zmian','Go back'),()=>dialog.close(),'btn');");
 // The archive is omitted in the demo.
 if(!get().includes("function picker(message=note){"))return;
 put("b.dataset.version=v;","b.dataset.version=v;b.title=L('Zapis tymczasowy do chwili wyjścia','Temporary save until you leave');");
 after("function picker(message=note){","status.classList.remove('archive399');");
 put("status.textContent='';shell.append(frame);","status.classList.add('archive399');status.textContent=L('Zapis tej wersji zniknie po powrocie.','This version’s save disappears when you leave.');shell.append(frame);");
};

