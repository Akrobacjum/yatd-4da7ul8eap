
'use strict';
module.exports=({fix,before,after})=>{
 // Preserve pending claims when a draw expires, including while its dialog is open.
 fix("if(q&&!q.progress)return apply();",`const deadline=cycle==='weekly'?L('poniedziałek','Monday'):L('jutro','tomorrow');
        const reset=L(' Zmiana zestawu ',' Next set ')+deadline+' 00:00 UTC.';`);
 fix("notice(b,q?q.name:label,text,buttons=>{",`notice(b,q?L('Wymienić 1 zlecenie?','Swap 1 contract?'):L('Wymienić 3 zlecenia?','Swap 3 contracts?'),
          text+(q?L(' Dwa pozostałe bez zmian.',' The other two stay.'):'')+reset,buttons=>{`);
 fix("L('Odśwież za darmo','Refresh for free'),apply",`(q?L('Wymień 1','Swap 1'):L('Wymień 3','Swap 3'))+L(' · 0 rubinów',' · 0 rubies'),apply`);
 fix("L(' Cena w rubinach to około ',' The price in rubies is about ')","L(' Koszt w rubinach ',' Cost in rubies ')");
 fix("L('Trudność lub nagroda','Difficulty or reward')","L('Trudność zleceń lub nagroda','Contract difficulty or reward')");
 fix("L('Każda trudność','Any difficulty')","L('Trudność zleceń','Contract difficulty')");
 fix("el('span','',q.progress+'/'+q.goal)","el('span','',q.progress+'/'+q.goal+(q.id==='hours'?' s ('+dec(String(q.goal/60))+' min)':''))");
 after("paid.append(money('✓',ruby));b.replaceWith(paid);",`
          if(cycle==='quests'){
            const next=panel.querySelector('article.of-ready:not(.of-done) .of-claim:not(:disabled)');
            if(next&&!panel.querySelector('.of-refresh-note')&&filter!=='ready'){
              next.scrollIntoView({block:'nearest',inline:'nearest'});
              next.focus({preventScroll:true})
            }
          }`);
 // The quote on the review screen remains the only source of truth for a transaction.
 fix("shop?L('Podgląd','Preview'):L('Podgląd · 4 tygodnie','Preview · 4 weeks')",
 `shop?L('Podgląd · zakupy wyłączone','Preview · purchases disabled'):L('PD sezonu · EXP konta w profilu','Season XP · account EXP in profile')`);
 fix("const lock=el('span','vault-locked',L('Zablokowane','Locked'));","const lock=el('span','vault-locked',L('Podgląd','Preview'));");
 after("amounts.replaceChildren(money(count,true),el('span','','→'),money(count*YD_CROWNS_PER_RUBY));",`
          if(!review&&available){
            const after=L('Po wymianie ','After exchange ')+(store.premium-count)+L(' rub. · ',' rubies · ')+(store.coins+count*YD_CROWNS_PER_RUBY)+L(' kor.',' crowns');
            body.querySelector('.vault-kicker').textContent=after;
          }`);
 // Codex text and archive copy.
 fix("Zatrzymaj bohaterów w lochu jak najdłużej. Zadawaj im jak najwięcej bólu i strachu, póki żyją.","Jeśli ktoś wyniesie Gloomheart, przegrasz. Po ucieczce z pustymi rękami nadal trzeba nakarmić Serce.");
 fix("Keep heroes alive in your dungeon for as long as you can. Inflict as much pain and fear as possible.","A hero who leaves with the Gloomheart ends your run. If they flee empty-handed you still need to feed the Heart.");
 fix("Połóż monety przed pułapkami, żeby od razu zarabiać więcej Esencji.","W rachunku bieżącej fali sprawdzisz wynik bazowy i premię za aktywację w wybranym trybie.");
 fix("Place coins before your traps to earn more Essence from the first hit.","The wave ledger shows base earnings and the activation bonus for your mode.");
 before(`        Object.entries(HEROES).forEach(([k,h])=>{
          const im=ydPortrait({type:k});`,`
        row(L('Statystyki bazowe','Base stats'),L('Poziom zmienia wytrzymałość i obrażenia. Sprawdź ekwipunek, cechy i premie konkretnej osoby w zwiadzie.','Level affects health and damage. Scout the party to see individual gear, traits and bonuses.'));`);
 fix("im,h.hp+' HP · '+h.dps+' DPS'","im,L('Baza · ','Base · ')+h.hp+' HP · '+h.dps+' DPS'");
 before(`        row.plate89('dbBoiler',L('Kolejność ma znaczenie','Order matters')`,`
        row(L('Najpierw ogień, potem woda','Fire, then water'),L('Woda gasi płomienie i tworzy Parę.','Water extinguishes the flames and creates Steam.'));
        row(L('Najpierw woda, potem ogień','Water, then fire'),L('Mokry bohater dostaje połowę obrażeń od ognia.','A wet hero takes half fire damage.'));
`);
 fix("Woda po ogniu tworzy Parę. Ogień po wodzie zadaje połowę obrażeń. Bagno","Bagno");
 fix("Water after fire creates Steam. Fire after water deals half damage. A swamp","A swamp");
 before("        ydButton(body,'codex-runs',",`        row(L('Na tym urządzeniu','On this device'),L('Historia obejmuje ostatnie 30 wypraw. Osobno Kronika przechowuje raporty techniczne z 12 ostatnich rozgrywek.','History holds your last 30 runs. Records separately stores technical reports from the last 12 games.'));
`);
 fix("L('Zagraj pierwszy run, a pojawi się tutaj.','Play your first run and it will show up here.')",`L('Po pierwszej wyprawie zobaczysz wynik, fale i talię. Trasa najazdu wymaga zapisanej mapy.','After your first run, see results, waves and final deck here. Raid paths require a saved map.')`);
 after("() => ydOpenRaidMap(r.maps,r.maps.at(-1).wave,() => openModal(m)),'rf-link');",`
          else more.append(el('p','rh-empty',L('Ten zapis nie zawiera mapy najazdu. Wyniki pozostają dostępne.','This save contains no raid map. Results remain available.')));`);
 // The hero sheet can show a specific status directly, without navigating to the office.
 after("if(key){const tile=GHFaces39.tile(key);if(tile)tag.prepend(tile)}",`
      if(key?.startsWith('status:')&&desc){
        const id=key.slice(7);
        tag.setAttribute('role','button');tag.tabIndex=0;
        tag.style.cursor='pointer';tag.setAttribute('aria-expanded','false');
        const entry=el('div','hs-line');entry.hidden=true;
        const toggle=()=>{
          entry.replaceChildren(el('strong','',STATUS[id]?.name||text),el('div','',desc));
          if(id==='burn'||id==='wet')entry.append(el('div','',L('Ogień i potem woda tworzą Parę. Po zmoczeniu ogień zadaje połowę obrażeń.','Fire then water creates Steam. A wet target takes half fire damage.')));
          entry.hidden=!entry.hidden;tag.setAttribute('aria-expanded',String(!entry.hidden))
        };
        tag.addEventListener('click',toggle);
        tag.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();toggle()}});
        badges.append(tag,entry);return
      }`);
}

