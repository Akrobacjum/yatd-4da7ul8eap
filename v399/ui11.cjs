'use strict'
// RC11. Rendering and navigation only. No change to hunger, rewards, prices or save version.
module.exports=src=>require('./patch.cjs')(src,({put,before,after,get})=>{
 // Isolate scoped replacements. A changed or duplicated anchor must stop the build.
 const edit=(start,end,fn)=>{
   const s=get(),i=s.indexOf(start),j=s.indexOf(end,i+start.length);
   if(i<0||j<0||s.indexOf(start,i+start.length)>=0)throw Error('UI11 unexpected range '+start)
   const prev=s.slice(i,j),next=fn(prev)
   if(prev===next)throw Error('UI11 stale edit '+start)
   put(prev,next)
 }
 // Old saves may have only the one-decimal fields. New reports use the same
 // underlying amounts for the wave summary, the detailed ledger and raid map.
 put('fedAmt: Math.round(fl.fed * 10) / 10, fedAt:', 'fedAmt: fl.fed, exactFed399:fl.fed, fedAt:')
 put('purse0: Math.round(fl.essence), tithe:', 'purse0: fl.essence, tithe:')
 put('h.tookPurse = Math.round(pay * 10) / 10;', 'h.tookPurse = pay;')
 put('fed:h.fedAmt,paid:h.tookPurse||0,short:', 'fed:h.exactFed399??h.fedAmt,paid:h.exactPaid399??h.tookPurse??0,short:')
 put('purse: s.heartTook ?? H?.tookPurse ?? 0','purse: H?.exactPaid399 ?? s.heartTook ?? H?.tookPurse ?? 0')
 put('const amountText = H?.starved ? preciseEssence : fmtE;', 'const amountText = H ? preciseEssence : fmtE;')
 put('H.starved ? fl.fed : H.fedAmt ?? fl.fed ?? 0', 'H.exactFed399 ?? fl.fed ?? H.fedAmt ?? 0')
 put('crystalWhy(body, H, H?.fedAmt ?? fl.fed ?? 0);','crystalWhy(body, H, H?.exactFed399 ?? fl.fed ?? H?.fedAmt ?? 0);')
 edit('  function heartLines(body, H) {','    const bits = [];',v=>v
   .replace('const s = fl.stats, box', 'const paid11=H?.exactPaid399??fl.stats.heartTook??H?.tookPurse??0;\n    const s = fl.stats, box')
   .replaceAll('(H.tookPurse || 0)','paid11')
   .replace('Math.max(1, H.purse0 || 0)','H.purseAfter399!=null?H.purseAfter399+paid11:Math.max(paid11,H.purse0||0)')
   .replaceAll('Math.round(p0)','preciseEssence(p0)')
   .replace('Math.round(Math.max(0, p1))','preciseEssence(Math.max(0, p1))')
   .replaceAll('fmtE(H.tookPurse)','preciseEssence(paid11)'))
 edit("    else if (H) part('h', H.fedWave ?",'\n',v=>v.replaceAll('fmtE(heart)','preciseEssence(heart)').replaceAll('fmtE(H.tookPurse || 0)','preciseEssence(H.exactPaid399??s.heartTook??H.tookPurse??0)'))
 for(const start of ['      else if (H && H.ate) frow(list,','      else if (H && !H.fedWave) frow(list,','    if (H && H.ate) lines.push(']){
   edit(start,'\n',v=>v.replaceAll('fmtE(H.tookPurse || 0)','preciseEssence(H.exactPaid399??fl.stats.heartTook??H.tookPurse??0)').replaceAll('fmtE(fl.score)','preciseEssence(fl.score)').replaceAll('fmtE(heart)','preciseEssence(heart)'))
 }
 // First render of the map is not a wave change. An entry from the
 // chronicle or an advice button already has a selected person and tile.
 put('if(m.wave39!==m.wave){m.wave39=m.wave;clear()}',`if(m.wave39!==m.wave){
   if(m.wave39!=null||m.focus39&&m.focus39.wave!==m.wave)clear();
   m.wave39=m.wave
 }`)
 put('facts.push({title,detail,code,who:h.id,x:at[0],y:at[1],time:fl.time});','facts.push({title,detail,code,who:h.id,index11:fl.heroes.indexOf(h),x:at[0],y:at[1],time:fl.time});')
 put('const who=e.focus399?R.heroes.findIndex(t=>t[0]===e.title):-1;',`const who=e.focus399?(R.heroes[e.index11]?e.index11:heroIndex11(R,e.title)):-1;`)
 // Record event coordinates alongside the state. R.ev is capped at 60 and
 // older saves can only recover positions from the separate event list.
 put('function rrMark39(code,h,by){','function rrMark39(code,h,by,point11){')
 put('by||null,h.hp,h.max,fl.fed||0];','by||null,h.hp,h.max,fl.fed||0,...(point11||[])];')
 put('const at = ydRaidAt(h); rrMark39(code,h,by);','const at = ydRaidAt(h); rrMark39(code,h,by,at);')
 before('function rrFocus39(R,m){',`function heroIndex11(R,name){
 const first=R.heroes.findIndex(row=>row[0]===name);
 return first>=0&&!R.heroes.slice(first+1).some(row=>row[0]===name)?first:-1
}
function raidChoice11(w,id,p={},view='time'){
 const R=w?.raid,r=R?.report39;
 const choice={view};
 if(!R||!Array.isArray(R.heroes)||!r||r.v!==1)return choice;
 const carrier=id[0]==='D'||id==='J12',named=typeof p.a==='string'&&p.a[0]==='@';
 const mark=carrier?(r.carrier||r.stolen):null;
 let who=mark?.[1]??(named?heroIndex11(R,p.a.slice(1)):-1);
 if(!R.heroes[who])who=-1;
 let pos;
 if(mark){
   const evt=[...(R.ev||[])].reverse().find(e=>e[0]===mark[0]&&e[1]===who&&Math.abs(e[4]-mark[3])<=.51);
   if(Number.isFinite(mark[8])&&Number.isFinite(mark[9]))pos=mark.slice(8,10);
   else if(evt)pos=evt.slice(2,4)
 }else if(who>=0){
   const evt=[...(R.ev||[])].reverse().find(e=>e[1]===who);
   if(evt)pos=evt.slice(2,4);
   else if(R.heroes[who][6]?.length>=2)pos=R.heroes[who][6].slice(-2)
 }else if(p.a&&!named){
   const matches=(R.items||[]).filter(o=>o[0]===p.a);
   if(matches.length===1)pos=matches[0].slice(1,3)
 }
 // General advice without a specific subject opens the requested heat map.
 if(!pos&&who<0)return choice;
 const target={...choice,panel39:true,ways:true};
 if(who>=0){
   target.selected39=who;
   target.off=R.heroes.map((_,j)=>j).filter(j=>j!==who)
 }
 if(pos)target.focus39={code:mark?.[0]||'tip',who,x:pos[0],y:pos[1],wave:w.wave};
 return target
}
`)
 put("function openMap(wave,view){","function openMap(wave,view,selection11={}){")
 put("ydOpenRaidMap(waves,wave,()=>openModal(m),{...(view&&{view}),next:{","ydOpenRaidMap(waves,wave,()=>openModal(m),{...(view&&{view}),...selection11,next:{")
 put("function tipAction({id,help}){","function tipAction({id,p,help}){")
 put("()=>openMap(wave,g==='C'?'fear':g==='B'?'time':'pain')",`()=>openMap(wave,null,raidChoice11(maps.find(w=>w.wave===wave),id,p,g==='C'?'fear':g==='B'?'time':'pain'))`)
 put("const theft399=last?.raid?.report39?.stolen,carrier399=theft399&&last.raid.heroes[theft399[1]]?.[0];",`const theft399=last?.raid?.report39?.stolen,carrier399=theft399&&last.raid.heroes[theft399[1]]?.[0];
    const take11=last?.raid?.report39?.carrier;
    const canTrace11=carrier399&&take11&&take11[1]===theft399[1]&&Number.isFinite(take11[3])&&take11[3]<=theft399[3];`)
 put("theft:carrier399?carrier399+L(' · wyjście z Sercem '",`theft:canTrace11?carrier399+L(' · przejęcie ',' · taken ')+preciseEssence(take11[3])+' s':carrier399?carrier399+L(' · wyjście z Sercem '`)
 after("el('div','rf-reason',detail?title+' · '+total+L(' Esencji',' Essence'):reason));",`
      if(!detail&&!endless&&outcome==='theft'&&canTrace11){
        const line=copy.querySelector('.rf-reason'),link=el('button','rf-link take11',line.textContent+' ›');
        link.type='button';
        link.setAttribute('aria-label',L('Pokaż na mapie ','Show on map ')+line.textContent);
        link.addEventListener('click',()=>openMap(last.wave,null,raidChoice11(last,'D')));
        line.replaceChildren(link)
      }`)
 put("if(a)text(box,L('Przejęcie','Taken')+' · '+hero(a[1])+' · '+when(a[3])", "if(a)text(box,L('Przejęcie','Taken')+' · '+hero(a[1])+' · '+val(a[3])+' s'")
 put("+' · '+when(b[3])+sec);","+' · '+val(b[3])+' s'+sec);")

 // A held wave also offers advice. Home in on the recorded wave, not
 // necessarily the most recent one. Preserve the active report on return.
 put('box.append(heading,ydTipRow(tip,store,wave.wave));',`const adviceRow11=t=>ydTipRow(t,store,wave.wave,({id,p})=>{
        const w=run.waves.find(x=>x.wave===t.wave);
        if(!w?.raid||!m.details)return null;
        return [L('Na mapie','On the map'),()=>{
          m.lastScroll399=card.querySelector('.flist')?.scrollTop||0;
          ydOpenRaidMap(run.waves,w.wave,()=>openModal(m),raidChoice11(w,id,p,id[0]==='C'?'fear':id[0]==='B'?'time':'pain'))
        }]
      });
      box.append(heading,adviceRow11(tip));`)
 put('more.append(ydTipRow(extra,store,wave.wave));','more.append(adviceRow11(extra));')
 put("const k=el('small','',value);\n            if(!isResult)",`const filter11=isResult&&m.selected39!=null?raid().heroes[m.selected39]?.[0]:null;
            const k=el('small','',filter11?filter11+' · '+value:value);
            if(!isResult)`)
 // An opt-out is reversible in Play settings, without clearing the profile.
 before("    const data = group('data',L('Dane','Data'));",`    {
      const row11=el('label','toggle reminder11'), input=el('input');
      input.id='yd-remind-essence'; input.type='checkbox';
      try{input.checked=!localStorage.getItem(NOASK_KEY)}catch{input.disabled=true}
      row11.append(input,el('span','',L('Przypominaj o niewydanej Esencji','Remind me about unspent Essence')));
      input.onchange=()=>{
        try{if(input.checked)localStorage.removeItem(NOASK_KEY);else localStorage.setItem(NOASK_KEY,'1')}
        catch{input.checked=!input.checked;row11.append(el('small','',L('Błąd zapisu','Save failed')))}
      };
      game.append(row11)
    }
`)
 put("F.glyph + ' ' + F.name + '</b>';",`F.glyph + ' ' + F.name + (placed[f]?' · '+placed[f]:'') + '</b>';`)
 put(" + (placed[f] ? L(' · w lochu: ', ' · in the dungeon: ') + placed[f] : '')","")
 // Preserve badges and their accessible names. Provide visible text as well.
 put("b.append(icon('lock'));b.setAttribute('aria-label',name+T(' · Podgląd',' · Preview'))",`b.append(icon('lock'));add(b.querySelector('span'),'small','office-note11',T('Podgląd','Preview'));b.setAttribute('aria-label',name+T(' · Podgląd',' · Preview'))`)
 after("   ydClaimBadge(jobs,p.readyCount);",`
   if(p.readyCount)add(jobs.querySelector('span'),'small','office-note11',T('Do odbioru','Ready to claim'));`)
 // Store the local run key on new keepsakes. Old unkeyed keepsakes only
 // link to the general history and must not imply a match by date alone.
 edit('  function ydMemoryWave() {','    if (!news) return;',v=>v.replaceAll('wave:run.wave, at}; news = true;', 'wave:run.wave, at,runKey11:run.startedAt||null}; news = true;'))
 put("if (m.open === r.key) show();",`if (m.open === r.key) {
          show();
          if(m.fromMemory11)requestAnimationFrame(()=>{
            if(open.isConnected){open.scrollIntoView({block:'start'});open.focus({preventScroll:true})}
          })
        }`)
 put("L('Gablota jest jeszcze pusta.','This case is still empty.')",`({
      mem_return:L('Zakończ wyprawę z powracającym bohaterem.','Finish a run with a returning hero.'),
      mem_thief:L('Tu trafi bohater, który wyniesie Serce.','A hero who escapes with the Heart will appear here.'),
      mem_monster:L('Pokonaj bohatera przy pomocy potwora.','Have a monster defeat a hero.'),
      mem_trophies:L('Pokonaj pierwszego bossa.','Defeat your first boss.')
    })[id]||L('Gablota jest jeszcze pusta.','This case is still empty.')`)
 before("   if(id==='mem_trophies'&&filled)action(",`   if(filled&&!guest391&&ydHistory().length){
     const key=({mem_return:m.back,mem_thief:m.thief,mem_monster:m.monster})[id]?.runKey11;
     const found=key!=null&&ydHistory().some(r=>r.key===key);
     const target='mem-history-'+id;
     const link=button(tile,target,found?T('Pokaż wyprawę','Show run'):T('Historia wypraw','Run history'),()=>{
       const origin=curModal;
       park399();
       openModal({type:'runs',fromMemory11:true,open:found?key:null,back:()=>{
         openModal(origin?.type==='start'?origin:{type:'start'});
         const active=card.querySelector('#'+target);
         active?.scrollIntoView({block:'nearest'});active?.focus({preventScroll:true})
       }})
     });
     link.prepend(icon('archive'))
   }
`)
 // Display source and destination explicitly. Compare only information
 // already visible on this screen, never tags, identifiers or hidden fields.
 before('    function summary(label,data,at){',`    function compare11(source,target){
      if(!source||!target)return;
      const keys=new Set([...Object.keys(source),...Object.keys(target)]);
      for(const key of keys){
        const a=source[key],b=target[key];
        if(a?.textContent===b?.textContent)continue;
        for(const node of [a,b])if(node){
          node.classList.add('yc-different11');
          node.prepend(el('b','yc-marker11','≠ '))
        }
      }
    }
`)
 edit("      const p=data.office,box=el('section','yc-summary');","    async function idle(){",()=>`      const p=data.office,box=el('section','yc-summary'),rows=Object.create(null);
      const add=(id,value)=>{const span=el('span','',value);rows[id]=span;box.append(span)};
      box.append(el('strong','',label+(at?' · '+date(at):'')));
      add('level',ydLevelLabel(ydAccountProgress(ydAccountXP(p)).level)+L(' · postęp konta ',' · account progress ')+ydAccountXP(p));
      add('coins',L('Korony ','Crowns ')+p.coins);
      add('rubies',L('Rubiny ','Rubies ')+p.earnedRubies);
      add('version',L('Profil ','Profile ')+(p.progressVersion||1)+' · '+L('Biuro ','Office ')+(p.workshop?.office399===1?'0.39.9':L('starsze','legacy')));
      const save=data.save;
      add('campaign',save?savedState399(save,!!data.raid):L('Brak zapisu kampanii','No campaign save'));
      const day=p.career?.[YD_DAILY_RUN]?.save?.run;
      if(ydToday398(day))add('daily',L('Wyzwanie dnia · fala ','Daily challenge · wave ')+day.wave);
      if(data.fallback)box.append(el('span','yc-alert',L('Duży najazd. Wrócisz do początku fali.','Large raid. Resume at wave start.')));
      details.append(box);
      return rows
    }
`)
 put("summary(old?L('Kopia','Backup'):L('Chmura','Cloud'),r.data,",`const from11=summary(old?L('Źródło · kopia','Source · backup'):L('Źródło · chmura','Source · cloud'),r.data,`)
 put("try{summary(L('To urządzenie','This device'),ydCloudSnapshot())}catch(_){}",`try{compare11(from11,summary(L('Cel · to urządzenie','Target · this device'),ydCloudSnapshot()))}catch(_){}`)
 put("summary(L('Chmura','Cloud'),r.data,r.at);\n      summary(L('To urządzenie','This device'),data);",`const destination11=summary(L('Cel · chmura','Target · cloud'),r.data,r.at);
      compare11(summary(L('Źródło · to urządzenie','Source · this device'),data),destination11);`)
 before('     #yd-cloud-window .yc-summary,#yd-cloud-window .yc-box,',`     #yd-cloud-window .yc-different11{background:#463033;color:#ffe1a6;padding:1px 5px;border-inline-start:2px solid #e8ba70}
     #yd-cloud-window .yc-marker11{color:#ffe1a6}
     #yd-options-game{max-height:100cqh;min-height:0;overflow-y:auto;overscroll-behavior:contain;touch-action:pan-y}
     #yd-options-game .reminder11{display:flex;gap:8px;line-height:1.13}
     #yd-options-game .reminder11 input{flex:none}
     #card .ux39.study .ux39-nav button .office-note11{display:block;color:#ffce83;font-size:clamp(11px,.82em,15px);line-height:1.04;white-space:normal}
     #card .ux39.study .ux39-nav button:has(.office-note11)>span{white-space:normal;line-height:1.02;min-width:0}
     #card .rf-reason .take11{white-space:normal;min-height:26px;padding:3px 6px;max-width:100%;text-align:left}
     @media(max-width:900px),(max-height:520px){
       #card .ux39.study .ux39-nav button:has(.office-note11) .yd-pixel:not(:first-child){display:none}
       #card .ux39.study .ux39-nav button .office-note11{font-size:11px}
     }
`)
})

