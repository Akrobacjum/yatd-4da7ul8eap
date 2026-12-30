'use strict'
// RC11. Port the selected payout, economy and PL/EN text edits. The
// standalone trial's storage, cloud and startup code are excluded.
// Each pass resolves and verifies anchors before changing the document.
module.exports=function economy11(src){
 const html=words(playUI(playXp12(src)))
 const edits=[]
 function put(key,text){
   const at=html.indexOf(key)
   if(at<0||html.indexOf(key,at+key.length)!==-1)throw Error('Missing/ambiguous economy anchor '+key.slice(0,100))
   edits.push({at,end:at+key.length,text})
 }
 const price=html.match(/const V8_PRICES=(\{[^\n]*?\});/)
 if(!price)throw Error('Missing upgrade table')
 const old=JSON.parse(price[1])
 if(Object.keys(old).length!==91||old.spikes.join()!=='4,8,14')throw Error('Expected RC10a upgrade costs')
 const updated=Object.fromEntries(Object.entries(old).map(([id,[p,a,b]])=>[id,[p,Math.round(a*1.5),Math.round(b*1.5)]]))
 put(price[0],'const V8_PRICES='+JSON.stringify(updated)+';\n  const legacyCosts11='+price[1]+';')
 put('V8_PRICES[it.type]?.[it.lvl||1]', '(xpActive12()?V8_PRICES:legacyCosts11)[it.type]?.[it.lvl||1]')
 put("dig: { name: 'Nowy pokój', cost: 8, slot: 'dig'", "dig: { name: 'Nowy pokój', cost: 10, slot: 'dig'")
 put('Kopiesz nowy pokój, którego bohaterowie jeszcze nie znają.','Pierwsza komnata kosztuje 10 E. Każda kolejna kosztuje o 4 E więcej. Korytarze nie podnoszą ceny.')
 put('Dig a new room the heroes do not know yet.','The first chamber costs 10 E. Each additional chamber costs 4 E more. Corridors do not affect the price.')
 const priceLine="    return Math.max(0, ITEMS[t].cost + (t === 'dig' ? 3 * Math.max(0, run.layout.cells.size - 7) : 0) - (t === 'dig' || t === 'tunnel' ? mods.digDiscount : 0));"
 put(priceLine,"    if(t==='dig'&&!xpActive12())return Math.max(0,8+3*Math.max(0,run.layout.cells.size-7)-mods.digDiscount);\n"+priceLine.replace('3 * Math.max(0, run.layout.cells.size - 7)','4 * Math.max(0, run.layout.cells.size - 3)'))
 // Show the outstanding part of an open-Combo purchase using exactly
 // the end-of-wave formula. This preview must not post anything to stats.
 put('function xpPendingUI12(s){return Math.max(0,(s.xp11gain||0)-(s.xp11credited||0))}',`function xpPendingUI12(s){
    const unfed=Math.max(0,hungerNeed(run.wave)-(fl.fed||0));
    const draw=Math.max(0,(s.comboSpent392||0)-unfed-(s.xp12drawn||0));
    const extra=draw?draw*(1+(mods.titheAdd||0)+(omenK(run.wave,"tithe")||0))*(mods.satietyK??1):0;
    return Math.max(0,(s.xp11gain||0)+extra-(s.xp11credited||0));
  }`)
 // Language is chosen at startup, while saves can change rules between
 // campaigns. Switch only the affected fields, including the shop and album.
 const laws="  const ydLawMods = m => { for (const id of run?.laws || []) YD_LAWS[id]?.apply(m); };"
 put(laws,`  function ruleLabel11(obj,field,legacy){
    const modern=obj[field];
    Object.defineProperty(obj,field,{enumerable:true,configurable:true,get(){return xpActive12()?modern:legacy}});
  }
  ruleLabel11(ITEMS.dig,'desc',L('Kopanie kosztuje 8 E, a od dziewiątej komnaty cena rośnie o 3 E za komnatę.','Digging costs 8 E. Starting with the ninth chamber, the cost rises by 3 E per chamber.'));
  ruleLabel11(UPG.tithe,'tag',L('Danina 55%','Tithe 55%'));
  ruleLabel11(UPG.tithe,'text',L('Danina rośnie z 40% do 55%, a w Darze Gloomhearta wybierasz z 4 kart zamiast z 3.','The Tithe rises from 40% to 55%. Choose from 4 cards instead of 3 in the Gloomheart’s Gift.'));
  ruleLabel11(UPG.glutton,'tag',L('Głód +20%, Danina ×2 dla Serca','Hunger +20%, Tithe ×2 for the Heart'));
  ruleLabel11(UPG.glutton,'text',L('Głód rośnie o 20%. Danina daje dwa razy więcej Esencji Serca.','Hunger increases by 20%. The Tithe gives twice as much Heart Essence.'));
  ruleLabel11(UPG.stoneheart,'text',L('Po fali Gloomheart bierze z sakiewki tylko 75% brakującej Esencji. Danina daje o 25% mniej Esencji Serca.','After a wave the Gloomheart takes only 75% of the shortfall from your purse. The Tithe gives 25% less Heart Essence.'));
  ruleLabel11(UPG.pantry,'text',L('Gdy Danina pokryje co najmniej ćwierć Głodu fali, dochód wzrośnie o 2 do końca wyprawy (maks. +10).','When the Tithe covers a quarter of wave Hunger, gain +2 income for the rest of the run (max +10).'));
  ruleLabel11(YD_LAWS.feast,'good',L('Danina daje o 40% więcej Esencji Serca.','The Tithe gives 40% more Heart Essence.'));
`+laws)
 // A pre-RC11 wave settles under the old rules. Its pre-levy surplus
 // is still eligible for Feast, including a draw only if backed by earnings.
 put("series('feast',[125,225,350,500],'xp11base',",`function feastBase11(s){
      if(xpActive12())return s.xp11base||0;
      const unfed=Math.max(0,hungerNeed(run.wave)-(fl.fed||0));
      return Math.max(0,(s.essWave||0)+(s.essTithe||0)+(s.essSurplus||0)-Math.min(s.comboSpent392||0,unfed));
    }
    series('feast',[125,225,350,500],feastBase11,`)
 const ending="Earn {n} Essence from combos and Feasts after covering Hunger in a single wave.'),best);"
 put(ending,ending.replace('best);','{...best,fractional:true});'))
 // Old counters were capped at 25/60/125/225. Keep completed but
 // unclaimed tiers ready, retaining all other totals and reward IDs.
 // The marker lives in the existing career ledger. No profile write here.
 const carry='if (n) saved[q.id]=legacy&&q.legacyGoal&&n>=q.legacyGoal?q.goal:Math.min(q.goal,n);'
 put(carry,`if(n&&q.id.startsWith('c_feast_')){
        const oldCap=[25,60,125,225][q.difficulty-1];
        saved[q.id]=!raw.m_feast11&&n>=oldCap?q.goal:Math.min(q.goal,n);
        saved.m_feast11=1;
      }else `+carry)
 const post='p.career[q.id]=value+1e-8>=q.goal?q.goal:value;'
 put(post,post+"\n      if(q.id.startsWith('c_feast_'))p.career.m_feast11=1;")
 const out=[]
 let cursor=0
 for(const {at,end,text} of edits.sort((a,b)=>a.at-b.at)){
   if(at<cursor)throw Error('Overlapping economy edits')
   out.push(html.slice(cursor,at),text)
   cursor=end
 }
 out.push(html.slice(cursor))
 return out.join('')
}

function playXp12(html){
 const edits=[]
 function put(key,text){
   const at=html.indexOf(key)
   if(at<0||html.indexOf(key,at+1)!==-1)throw Error('XP12 anchor '+key)
   edits.push({at,end:at+key.length,text})
 }
 function insertAfter(key,text){put(key,key+text)}
 // Persist a rules marker on a new run, not a save-version bump. An
 // unmarked checkpoint is settled by its original code.
 put('run = { familyRules399:true, wave: 1, total: 0, waves: [],','run = { familyRules399:true, heartXp12:true, wave: 1, total: 0, waves: [],')
 put('const heartLvAt = k => k < HEART_LV.length ? HEART_LV[k] : HEART_LV[HEART_LV.length - 1] + 230 * (k - HEART_LV.length + 1);',[
   'function xpActive12(){return !run||run.heartXp12===true}',
   'const XP_LV12=[0,100,240,430,670,960,1300,1690];',
   'const heartLvAt=k=>{const t=xpActive12()?XP_LV12:HEART_LV;return k<t.length?t[k]:t[t.length-1]+(t===XP_LV12?390:230)*(k-t.length+1)};',
   'function xpFromPayout12(amount){',
   '  if(!(amount>0))return;',
   '  const s=fl.stats;',
   '  s.xp11raw=(s.xp11raw||0)+amount;',
   '  s.xp11base=(s.xp11base||0)+amount;',
   '  s.xp11gain=(s.xp11gain||0)+amount*(1+(mods.titheAdd||0)+(omenK(run.wave,"tithe")||0))*(mods.satietyK??1);',
   '}'
 ].join('\n'))
 put('return { dmgPts: 0, fearPts: 0, scarePts: 0, killPts: 0,','return { xp11raw:0,xp11base:0,xp11gain:0,xp11credited:0,xp12drawn:0,dmgPts: 0, fearPts: 0, scarePts: 0, killPts: 0,')
 // Keep the existing journal for open-combo spending. Available credit
 // and draw price must be inverse; no levy to reverse on a refund. No XP
 // is booked at draw time, so undo, snapshot and resale need no XP edits.
 insertAfter('const gross=pending+live;', '\n    if(xpActive12())return gross;')
 insertAfter('function drawCost392(net){','\n    if(xpActive12())return {gross:net,over:0,tithe:0,extra:0};')
 const over='const over = Math.max(0, rest - Math.max(0, surplusStart(run.wave) - (fl.stats.essWave || 0)));'
 put(over,'if(xpActive12())xpFromPayout12(rest);else{\n    '+over)
 insertAfter('fl.stats.essSurplus = (fl.stats.essSurplus || 0) + extra;', '\n    }')
 // Pay only the part of a draw which became genuine surplus. A shortfall
 // filled from savings never produces XP; nor do fixed income, sales,
 // offerings and direct drops. comboSpent392 already accounts for returns.
 insertAfter('function collectTithe() {',[
   '',
   '    if(xpActive12()){',
   '      const s=fl.stats;',
   '      const unfed=Math.max(0,hungerNeed(run.wave)-(fl.fed||0));',
   '      const draw=Math.max(0,(s.comboSpent392||0)-unfed);',
   '      if(draw>(s.xp12drawn||0)){xpFromPayout12(draw-(s.xp12drawn||0));s.xp12drawn=draw}',
   '      const due=(s.xp11gain||0)-(s.xp11credited||0);',
   '      if(due>0){s.xp11credited=s.xp11gain;satietyAdd(due,"tithe")}',
   '      if(fl.hunger)Object.assign(fl.hunger,{tithe:0,satiety:Math.round(run.satiety||0),heartLv:run.heartLv||0});',
   '      return;',
   '    }'
 ].join('\n'))
 insertAfter('tithePts: Math.round(fl.stats.essTithe || 0),',' heartXpPaid12:Math.round(fl.stats.xp11credited||0),')
 // Retain every quest identifier. The cumulative goals stay unchanged.
 put("series('feast',[25,60,125,225],'essTithe',","series('feast',[125,225,350,500],'xp11base',")
 put("'satietyGain','essTithe','healed'", "'satietyGain','essTithe','xp11base','healed'")
 put('W jednej fali oddaj Gloomheartowi {n} Esencji w ramach Daniny po zaspokojeniu głodu.', 'W jednej fali zarób {n} Esencji z Combo i Uczt po pokryciu Głodu.')
 put('Pay the Gloomheart {n} Essence in tribute after feeding it in a single wave.', 'Earn {n} Essence from combos and Feasts after covering Hunger in a single wave.')
 // Card text is also used by the album and the shop. Keep the cap and
 // bonus combinators on the actual cards, not in presentation code.
 const words=[
   ['Danina 55%','XP z Esencji +15%'],
   ['Tithe 55%','Essence XP +15%'],
   ['Danina rośnie z 40% do 55%, a w Darze Gloomhearta wybierasz z 4 kart zamiast z 3.','Każda Esencja zarobiona po pokryciu Głodu daje o 0,15 XP więcej. W Darze Gloomhearta wybierasz z 4 kart zamiast z 3.'],
   ["The Tithe goes from 40% to 55%, and the Gloomheart\\'s Gift offers 4 cards instead of 3.","Each Essence earned after Hunger gives 0.15 extra XP. Choose from 4 cards instead of 3 in the Gloomheart\\'s Gift."],
   ['Za to Nasycenie rośnie o 25% wolniej.','XP z zarobionej Esencji spada o 25%.'],
   ['But Satiety grows 25% slower.','Earn 25% less XP from Essence.'],
   ['głód +20%, Nasycenie ×2','Głód +20%, XP z Esencji ×2'],
   ['Hunger +20%, Satiety ×2','Hunger +20%, Essence XP ×2'],
   ['Gloomheart chce o 20% więcej, ale Danina daje 2 razy więcej Nasycenia.','Głód rośnie o 20%. Zarobiona Esencja daje dwa razy więcej XP.'],
   ['The Gloomheart wants 20% more, but the Tithe gives twice the Satiety.','Hunger increases by 20%. Earn double XP from Essence.'],
   ['Fala, w której Danina pokryła co najmniej ćwierć głodu (bez Ofiary): dochód +2 do końca runu (najwyżej +10).','Gdy XP z zarobionej Esencji wyniesie co najmniej ćwierć Głodu fali, dochód wzrośnie o 2 do końca wyprawy (maks. +10).'],
   ['A wave where the Tithe covers at least a quarter of the Hunger (no Offering): income +2 for the run (max +10).','When XP from earned Essence reaches a quarter of wave Hunger, gain +2 income for the rest of the run (max +10).'],
   ['Pierwszy łańcuch o wartości co najmniej 10 Esencji w fali przed odliczeniem Głodu i Daniny daje 4 Nasycenia.','Pierwsze Combo w fali warte co najmniej 10 Esencji przed odliczeniem Głodu daje 4 XP.'],
   ['The first chain worth at least 10 Essence before Hunger and Tithe each wave grants 4 Satiety.','The first combo worth at least 10 Essence before Hunger each wave grants 4 XP.'],
   ['Danina daje o 40% więcej Nasycenia.','Zarobiona Esencja daje o 40% więcej XP.'],
   ['The Tithe gives 40% more Satiety.','Earn 40% more XP from Essence.']
 ]
 for(const [a,b] of words)put(a,b)
 const chunks=[]
 let n=0
 for(const {at,end,text} of edits.sort((a,b)=>a.at-b.at)){
   if(at<n)throw Error('Overlapping XP12 edits')
   chunks.push(html.slice(n,at),text)
   n=end
 }
 chunks.push(html.slice(n))
 return chunks.join('')
}


function playUI(html) {
  const changes=[]
  function patch(key,replace,wholeLine=false){
    let pos=html.indexOf(key)
    if(pos<0 || html.indexOf(key,pos+key.length)>=0)throw Error('Missing/ambiguous RC10a UI anchor '+key)
    let end=pos+key.length
    if(wholeLine){
      pos=html.lastIndexOf('\n',pos)+1
      end=html.indexOf('\n',end)
      if(html[end-1]==='\r')end--
    }
    const before=html.slice(pos,end)
    const value=typeof replace==='function'?replace(before):replace
    if(!value||value===before)throw Error('Bad RC10a UI replacement '+key)
    changes.push({pos,end,value})
  }
  const line=(key,fn)=>patch(key,fn,true)
  const rule='  function surplusRule(n) {'
  patch(rule,[
    '  function xpPendingUI12(s){return Math.max(0,(s.xp11gain||0)-(s.xp11credited||0))}',
    '  function xpThresholdsUI12(){',
    "    return L('Progi poziomów Serca w XP · ','Heart level thresholds in XP · ')+[1,2,3,4,5,6,7].map(heartLvAt).join(' / ')+L('. Potem co ','. Then every ')+(heartLvAt(8)-heartLvAt(7))+' XP.'",
    '  }',
    '  function xpSummaryUI12(s){',
    '    const total=s.satietyGain||0, combat=s.xp11credited||0, other=Math.max(0,total-combat)',
    "    return L('Nasycenie +','Satiety +')+preciseEssence(total)+' XP'+(combat>0?' · '+preciseEssence(s.xp11base||0)+L(' E z walki → ',' E from combat → ')+preciseEssence(combat)+' XP':'')+(other>1e-6?L(' · inne źródła +',' · other sources +')+preciseEssence(other)+' XP':'')",
    '  }',
    rule,
    "    if(xpActive12())return L('Nasycenie to doświadczenie Serca (XP). Po zaspokojeniu Głodu zachowujesz całą nadwyżkę Esencji z walki. Przed modyfikatorami 1 E = 1 XP. W pierwszej fali XP liczy się od pierwszej E. Nie ma Daniny ani progu potrąceń.',",
    "      'Satiety is Heart experience (XP). Once Hunger is covered, you keep all extra Essence from combat. Before modifiers, 1 E = 1 XP. In wave 1, every E counts. There is no Tithe or surplus deduction.')"
  ].join('\n'))
  // Accessible static labels describe both rule sets.
  patch('aria-label="Gloomheart: głód, Danina, poziom i Ofiara"', 'aria-label="Gloomheart · Głód, Nasycenie, poziom i Ofiara"')
  line("['#h-hrow', 'aria-label'", "    ['#h-hrow', 'aria-label', 'Gloomheart · Głód, Nasycenie, poziom i Ofiara', 'Gloomheart · Hunger, Satiety, level and Offering'],")
  patch('SLIDERS.forEach(sd => card.appendChild(sliderRow(sd)));',
        "SLIDERS.forEach(sd => {if(sd.k!=='tithe'||!xpActive12())card.appendChild(sliderRow(sd))});")
  // The gold bar previews only the combat XP still waiting to be posted.
  line('const HL = run.heartLv || 0, s0 = heartLvAt(HL)', before=>
    "      const xpMode12=xpActive12(), xpDue12=xpMode12&&fl.phase==='raid'?Math.floor(xpPendingUI12(fl.stats)):0;\n"+
    before.replace('(run.satiety || 0) - s0','(run.satiety || 0) + xpDue12 - s0'))
  patch("const held = fl.phase === 'raid' ? Math.floor(fl.stats.titheHeld || 0) : 0;",
        "const held = xpMode12 ? xpDue12 : fl.phase === 'raid' ? Math.floor(fl.stats.titheHeld || 0) : 0;")
  patch("row.classList.toggle('off', !need); row.classList.toggle('fed', ok);",
        "row.classList.toggle('off', !need && !xpDue12); row.classList.toggle('fed', ok || !need && !!xpDue12);")
  patch("$('#h-hfill').style.width = (need ? (ok ? sf : Math.min(1, fed / need)) * 100 : 0).toFixed(1)",
        "$('#h-hfill').style.width = (need ? (ok ? sf : Math.min(1, fed / need)) * 100 : xpDue12 ? sf*100 : 0).toFixed(1)")
  line("hudText395($('#h-hlabel'),!need ?", before=>[
    "        if(xpMode12 && (ok||!need&&inW)){",
    "          hudText395($('#h-hlabel'),(ok?L('Syte · ','Full · '):'')+(xpDue12?'+'+xpDue12+' XP':Math.floor(run.satiety||0)+'/'+s1+' XP'));",
    '        }else '+before.trim(),
    "        if(xpMode12)row.title+=' '+L('Nasycenie ','Satiety ')+Math.floor(run.satiety||0)+' / '+s1+' XP'+(xpDue12?L(' · po fali +',' · after wave +')+xpDue12+' XP':'');"
  ].join('\n'))
  patch("if(paused&&fl.phase==='raid')hudText395($('#h-hlabel'),forecast399(run.wave));",
        "if(paused&&fl.phase==='raid'&&!(xpMode12&&(ok||!need)))hudText395($('#h-hlabel'),forecast399(run.wave));")
  // Compact summary and its detailed ledger. XP is never a purse debit.
  line("bits.push(L('Nasycenie +', 'Satiety +')",before=>
    "    if(xpActive12()){if(s.satietyGain>0)bits.push(xpSummaryUI12(s))}else "+before.trim())
  patch("entry(s.essSurplus > 0 ? L('Dla Gloomhearta łącznie'", "entry(xpActive12()?L('Głód','Hunger'):s.essSurplus > 0 ? L('Dla Gloomhearta łącznie'")
  patch("entry(L('Twój udział','Your share'),", "entry(xpActive12()?L('Dla Ciebie','Yours'):L('Twój udział','Your share'),")
  line("const meter = el('div','ws-heart'",before=>[
    "    if(xpActive12()){",
    "      entry(L('Nasycenie','Satiety'),'+'+fmtE(s.satietyGain||0)+' XP','ws-xp12','wave-xp12');",
    "      book.lastElementChild.title=xpSummaryUI12(s);",
    "      book.style.setProperty('--rows12',book.childElementCount)",
    '    }',
    before
  ].join('\n'))
  patch('#card.ws .ws-book .ws-income b { color:#ade0c9 }',before=>before+'\n'+
    '#card.ws .ws-book .ws-xp12 b{color:#ffd27a}\n'+
    '#card.ws .ws-book:has(.ws-xp12)>div{font-size:clamp(11px,calc(46cqh / var(--rows12)),18px)}\n'+
    '#card.ws .ws-book:has(.ws-xp12)>div b{font-size:clamp(12px,calc(51cqh / var(--rows12)),23px)}')
  line("else if (H) frow(list, L('Gloomheart wziął pierwsze '",before=>
    "      else if(H&&xpActive12())frow(list,L('Z fali na Głód przeznaczono ','Wave earnings used for Hunger ')+H.need+' E'+(H.fedAt!=null?L(' · syte od ',' · fed at ')+mmss(H.fedAt):''),'heart');\n"+before)
  patch("if (s.essSurplus > 0) frow(list, surplusRule(run.wave), 'heart');",
        "if(xpActive12())frow(list,xpSummaryUI12(s),'heart');else if (s.essSurplus > 0) frow(list, surplusRule(run.wave), 'heart');")
  // Open Combo purchases are advances, not another source of XP.
  patch("const net=price-fl.essence,gross=drawCost392(net).gross;",before=>before+
    "\n    if(xpActive12())return L('Z Combo wydasz ','Spend ')+preciseEssence(net)+L(' E. Uzupełnij Głód do końca fali.',' E from Combo. Cover Hunger by the end of the wave.');")
  line('Po przekroczeniu progu fali kwota uwzględnia Daninę',before=>[
    "    if(xpActive12())card.appendChild(el('p',null,L('Najpierw płacisz z sakiewki. Złoty plus pokazuje dostępne środki z trwającego Combo. Zakup może uszczuplić zapas na Głód. Pokryj go przed końcem fali. Za sam zakup nie dostajesz XP.',",
    "      'Spend from your purse first. The gold plus shows how much you can draw from your active Combo. This can leave the Heart short of food. Cover Hunger before the wave ends. The purchase itself grants no XP.')));",
    '    else '+before.trim()
  ].join('\n'))
  line("card.appendChild(el('p','note',tormentRule()));",before=>before+
    "\n    if(xpActive12()&&!campaignPressure())card.appendChild(el('p','note',surplusRule(run.wave)));")
  // The rule is visible in the Heart panel on wave one as well.
  patch("if (campaignPressure(n)) ul.appendChild(el('li', null, surplusRule(n)));",
        "if (xpActive12()||campaignPressure(n)) ul.appendChild(el('li', null, surplusRule(n)));")
  line('Po fali syty Gloomheart zbiera Daninę',before=>[
    '    if(xpActive12()){',
    "      ul.appendChild(el('li', null, L('Złoty pasek pokazuje postęp do kolejnego poziomu. XP z walki dopisujemy po fali. Dochód, sprzedaż i oszczędności nie dają XP. Ofiara zamienia 1 E w 1 XP.',",
    "        'The gold bar tracks the next level. Combat XP is credited after the wave. Income, sales and savings grant no XP. An Offering converts 1 E to 1 XP.')));",
    "      ul.appendChild(el('li',null,xpThresholdsUI12()));",
    '    }else '+before.trim()
  ].join('\n'))
  line("const sb = el('div', 'satbar');",before=>before.replace("L('Nasycenie ', 'Satiety ')","(xpActive12()?L('Nasycenie · XP ','Satiety · XP '):L('Nasycenie ', 'Satiety '))"))
  patch("card.appendChild(sb);\n    const nx = hl + 1",before=>before.replace('    const nx',[
    "    if(xpActive12()&&fl.phase==='raid')card.appendChild(el('p','note',L('Po fali z walki +','Combat XP after wave +')+preciseEssence(xpPendingUI12(fl.stats))+' XP'));",
    "    const nx"
  ].join('\n')))
  patch("L('Nasycenie ','Satiety ')+sat+' → '+(sat+gift)", "(xpActive12()?'XP ':L('Nasycenie ','Satiety '))+sat+' → '+(sat+gift)")
  // Keep the expandable equation. The fourth term includes the XP rule, too.
  line("L(' z Combo najpierw zaspokaja głód Serca.",before=>
    "      [L('Esencja','Essence'),xpActive12()?L(' najpierw pokrywa Głód. Pozostałe E zachowujesz. Każda daje też 1 XP Serca przed premiami.', ' covers Hunger first. You keep the rest. Each extra E also grants 1 Heart XP before bonuses.'):"+before.slice(before.indexOf("L(' z Combo")))
  line("heartLv: L('Gloomheart rośnie!",before=>
    "    get heartLv(){return xpActive12()?L('Złoty pasek to Nasycenie, czyli XP Serca. Zachowujesz całą Esencję z walki ponad Głód. Przed modyfikatorami 1 E = 1 XP. Serce może awansować raz na falę. Darmowy Dar czeka w sklepie.', 'The gold bar shows Satiety, the Heart’s XP. You keep all combat Essence earned beyond Hunger. Before modifiers, 1 E = 1 XP. The Heart can level up once per wave. Claim a free Gift in the shop.'):"+before.trim().slice('heartLv: '.length,-1)+'},')
  line("tithe:v => [v.waves.reduce(",before=>
    "    tithe:v => xpActive12()?[v.waves.reduce((n,w)=>n+(w.heartXpPaid12||0),0),1,L('Ostatnie fale · {n} XP z walki','Recent waves · {n} combat XP'),L('ostatnio bez XP z walki','no recent combat XP'),1]:"+before.trim().slice('tithe:v => '.length))
  patch("tip('E6', s.essSurplus > 40, {e:s.essSurplus});","if(!xpActive12())tip('E6', s.essSurplus > 40, {e:s.essSurplus});")
  line("row.plate89('tithe',L('Udział Gloomhearta'",before=>
    "          if(xpActive12())row.plate89('tithe',L('Nasycenie · XP Serca','Satiety · Heart XP'),surplusRule()+' '+xpThresholdsUI12()+' '+L('Złoty pasek rośnie po fali. Zdobywasz najwyżej jeden poziom na falę. Nadmiar XP przechodzi dalej. Za każdy poziom w sklepie czeka darmowy Dar.', 'Combat XP is credited after the wave. Gain at most one level per wave. Extra XP carries over. Each level grants a free Gift in the shop.'));else "+before.trim())
  const output=[]
  let cursor=0
  for(const {pos,end,value} of changes.sort((a,b)=>a.pos-b.pos)){
    if(pos<cursor)throw Error('Overlapping UI patch')
    output.push(html.slice(cursor,pos),value)
    cursor=end
  }
  output.push(html.slice(cursor))
  return output.join('')
}


function words(html) {
  const changes=[]
  function replace(a,b,expect=1){
    let n=0,i=0
    while((i=html.indexOf(a,i))!==-1){
      changes.push({i,end:i+a.length,b})
      i+=a.length
      n++
    }
    if(n!==expect)throw Error('words.cjs expected '+expect+' occurrence(s), got '+n+' for '+a.slice(0,100))
  }
  // Combat and Heart progress. The two values are not additive income.
  replace('Nasycenie to doświadczenie Serca (XP). Po zaspokojeniu Głodu zachowujesz całą nadwyżkę Esencji z walki. Przed modyfikatorami 1 E = 1 XP. W pierwszej fali XP liczy się od pierwszej E. Nie ma Daniny ani progu potrąceń.',
          'Po zaspokojeniu Głodu cała pozostała Esencja z walki trafia do sakiewki. Tyle samo Esencji liczy się do awansu Serca przed uwzględnieniem premii i kar. Na pierwszej fali Serce rośnie od pierwszej zdobytej Esencji.')
  replace('Satiety is Heart experience (XP). Once Hunger is covered, you keep all extra Essence from combat. Before modifiers, 1 E = 1 XP. In wave 1, every E counts. There is no Tithe or surplus deduction.',
          'Once Hunger is covered, all remaining combat Essence goes into your purse. The same amount counts toward the next Heart level before bonuses and penalties. On wave 1, every point of Essence counts.')
  replace('Progi poziomów Serca w XP · ','Esencja potrzebna do kolejnych poziomów Serca · ')
  replace('Heart level thresholds in XP · ','Total Essence needed for each Heart level · ')
  replace("+(heartLvAt(8)-heartLvAt(7))+' XP.'","+(heartLvAt(8)-heartLvAt(7))+' E.'")
  replace("L('Nasycenie +','Satiety +')+preciseEssence(total)+' XP'","L('Esencja Serca +','Heart Essence +')+preciseEssence(total)+' E'")
  replace("L(' E z walki → ',' E from combat → ')+preciseEssence(combat)+' XP'",
          "L(' E ponad Głód → ',' E beyond Hunger → ')+preciseEssence(combat)+L(' E dla Serca',' E for the Heart')")
  replace("preciseEssence(other)+' XP'","preciseEssence(other)+' E'")
  replace('Za sam zakup nie dostajesz XP.','Sam zakup nie zwiększa Esencji Serca.')
  replace('The purchase itself grants no XP.','The purchase itself adds no Heart Essence.')
  replace('Złoty pasek pokazuje postęp do kolejnego poziomu. XP z walki dopisujemy po fali. Dochód, sprzedaż i oszczędności nie dają XP. Ofiara zamienia 1 E w 1 XP.',
          'Złoty pasek pokazuje Esencję Serca. Wynik walki dolicza się po fali. Dochód, sprzedaż i oszczędności nie zwiększają postępu. Ofiara przenosi Esencję z sakiewki na pasek Serca w stosunku 1 do 1.')
  replace('The gold bar tracks the next level. Combat XP is credited after the wave. Income, sales and savings grant no XP. An Offering converts 1 E to 1 XP.',
          'The gold bar tracks Heart Essence. Combat progress is credited after the wave. Income, sales and savings do not count. An Offering transfers Essence from your purse to the Heart at a one-to-one rate.')
  replace("L('Nasycenie · XP ','Satiety · XP '):L('Nasycenie ', 'Satiety ')) + sat + ' / ' + s1 +",
          "L('Serce ','Heart '):L('Postęp ', 'Progress ')) + sat + ' / ' + s1 + ' E' +")
  replace("L('Po fali z walki +','Combat XP after wave +')+preciseEssence(xpPendingUI12(fl.stats))+' XP'",
          "L('Serce po fali +','Heart after wave +')+preciseEssence(xpPendingUI12(fl.stats))+' E'")
  replace("(xpActive12()?'XP ':L('Nasycenie ','Satiety '))+sat+' → '+(sat+gift)+' / '+s1",
          "(xpActive12()?L('Serce ','Heart '):L('Postęp ','Progress '))+sat+' → '+(sat+gift)+' / '+s1+' E'")
  replace('Esencja z sakiewki w Nasycenie 1:1 (do ','Esencja z sakiewki dla Serca (do ')
  replace('purse Essence to Satiety 1:1 (up to ','Essence from your purse to the Heart (up to ')
  replace("L('Ofiaruj ', 'Offer ') + Math.min(left, 10),","L('Ofiaruj ', 'Offer ') + Math.min(left, 10) + ' E',")
  replace("L('Ofiaruj ', 'Offer ') + left,","L('Ofiaruj ', 'Offer ') + left + ' E',")
  replace("L('Ofiara +' + n + ' Nasycenia', 'Offering +' + n + ' Satiety')","L('Serce +' + n + ' E', 'Heart +' + n + ' E')")
  // Short readouts and the wave ledger.
  replace("setText('h-best', L('Esencja', 'Essence'))","setText('h-best', L('Sakiewka', 'Purse'))")
  replace("L('Syte · ','Full · '):'')+(xpDue12?'+'+xpDue12+' XP':Math.floor(run.satiety||0)+'/'+s1+' XP')",
          "L('Syte · ','Full · '):L('Serce ','Heart '))+(xpDue12?'+'+xpDue12+' E':Math.floor(run.satiety||0)+'/'+s1+' E')")
  replace("L('Nasycenie ','Satiety ')+Math.floor(run.satiety||0)+' / '+s1+' XP'+(xpDue12?L(' · po fali +',' · after wave +')+xpDue12+' XP':'')",
          "L('Esencja Serca ','Heart Essence ')+Math.floor(run.satiety||0)+' / '+s1+' E'+(xpDue12?L(' · po fali +',' · after wave +')+xpDue12+' E':'')")
  replace("entry(L('Nasycenie','Satiety'),'+'+fmtE(s.satietyGain||0)+' XP'","entry(L('Esencja Serca','Heart Essence'),'+'+fmtE(s.satietyGain||0)+' E'")
  replace("entry(xpActive12()?L('Dla Ciebie','Yours')","entry(xpActive12()?L('Do sakiewki','To purse')")
  replace("total.append(liveHud39.balanceArt(), el('span','',L('Esencja w sakiewce','Essence in purse')), balance);",
          "total.title=L('Esencja w sakiewce','Essence in purse'); total.append(liveHud39.balanceArt(), el('span','',L('Sakiewka','Purse')), balance);")
  replace("String(Math.floor(run.essence))); balance.id = 'wave-balance'", "String(Math.floor(run.essence))+' E'); balance.id = 'wave-balance'")
  replace("const row = el('div',cls), number = el('b',null,amount);",
    "const row = el('div',cls), number = el('b',null,(key==='wave-combo-spent'||key==='wave-score'||key==='wave-share'||key==='wave-mine'||cls==='ws-income'||cls==='ws-cost')?amount+' E':amount);")
  replace("amountText(fed) + ' / ' + H.need), fill","amountText(fed) + ' / ' + H.need + ' E'), fill")
  replace('Głód, Nasycenie, poziom i Ofiara','Głód, Esencja Serca, poziom i Ofiara',2)
  replace('Hunger, Satiety, level and Offering','Hunger, Heart Essence, level and Offering')
  replace('głód, Nasycenie i Ofiarę','głód, Esencję Serca i Ofiarę',2)
  replace('Głód, Nasycenie i Ofiarę','Głód, Esencję Serca i Ofiarę')
  replace('Hunger, Satiety and Offering','Hunger, Heart Essence and Offering',2)
  replace('Nasycenie pełne: następny poziom w kolejnej fali','Serce ma dość Esencji. Awansuje w kolejnej fali.')
  replace('Satiety full: next level next wave','The Heart has enough Essence. It will level up next wave.')
  replace('Nasycenie pełne: poziom Gloomhearta wejdzie na początku budowy','Serce ma dość Esencji na awans na początku budowy')
  replace('Satiety full: the Gloomheart levels up when the build starts','The Heart has enough Essence to level up when building starts')
  // Tutorial, Codex, contracts and recommendations.
  replace(' najpierw pokrywa Głód. Pozostałe E zachowujesz. Każda daje też 1 XP Serca przed premiami.',
          ' najpierw pokrywa Głód. Resztę zachowujesz w sakiewce. Ta sama ilość liczy się do awansu Serca przed modyfikatorami.')
  replace(' covers Hunger first. You keep the rest. Each extra E also grants 1 Heart XP before bonuses.',
          ' covers Hunger first. You keep the rest in your purse. The same amount counts toward the next Heart level before modifiers.')
  replace('Złoty pasek to Nasycenie, czyli XP Serca. Zachowujesz całą Esencję z walki ponad Głód. Przed modyfikatorami 1 E = 1 XP.',
          'Złoty pasek pokazuje Esencję Serca. Po nakarmieniu Serca Esencja z walki trafia do sakiewki i w tej samej ilości liczy się do awansu przed premiami i karami.')
  replace('The gold bar shows Satiety, the Heart’s XP. You keep all combat Essence earned beyond Hunger. Before modifiers, 1 E = 1 XP.',
          'The gold bar shows Heart Essence. After feeding the Heart, you keep the remaining combat Essence. That amount counts toward the next level before modifiers.')
  replace("L('Nasycenie · XP Serca','Satiety · Heart XP')","L('Esencja Serca','Heart Essence')")
  replace('Nadmiar XP przechodzi dalej.','Nadmiar Esencji Serca liczy się do kolejnego poziomu.')
  replace('Combat XP is credited after the wave. Gain at most','The Heart gains Essence from combat after the wave. Gain at most')
  replace('Extra XP carries over.','Extra Heart Essence carries over.')
  replace('Zdobądź łącznie {n} pkt Nasycenia.','Zdobądź łącznie {n} Esencji Serca.')
  replace('Gain {n} Satiety in total.','Gain {n} Heart Essence in total.')
  replace('Ostatnie fale · {n} XP z walki','Ostatnie fale · {n} Esencji Serca z walki')
  replace('Recent waves · {n} combat XP','Recent waves · {n} Heart Essence from combat')
  replace('ostatnio bez XP z walki','ostatnio bez Esencji Serca z walki')
  replace('no recent combat XP','no recent Heart Essence from combat')
  replace('Zostaw w Sytości zapas przed taką falą.','Zostaw więcej Esencji w sakiewce przed taką falą.')
  replace('Keep some spare Satiety before such a wave.','Save extra Essence in your purse before this wave.')
  replace('Do nasycenia brakowało {e} Esencji.','Do pokrycia Głodu zabrakło {e} Esencji.')
  replace('Nasycenie przyszło w ostatniej chwili ({n} s).','Głód udało się zaspokoić w ostatniej chwili ({n} s).')
  // Cards and omens. A bonus to the Heart never increases the purse.
  replace('XP z Esencji +15%','Esencja Serca +15%')
  replace('Essence XP +15%','Heart Essence +15%')
  replace('Każda Esencja zarobiona po pokryciu Głodu daje o 0,15 XP więcej.','Każdy punkt Esencji z walki ponad Głód daje dodatkowe 0,15 Esencji Serca.')
  replace('Each Essence earned after Hunger gives 0.15 extra XP.','Each point of combat Essence beyond Hunger grants 0.15 extra Heart Essence.')
  replace('XP z zarobionej Esencji spada o 25%.','Z walki zdobywasz o 25% mniej Esencji Serca.')
  replace('Earn 25% less XP from Essence.','Earn 25% less Heart Essence from combat.')
  replace('Głód +20%, XP z Esencji ×2','Głód +20%, Esencja Serca ×2')
  replace('Hunger +20%, Essence XP ×2','Hunger +20%, Heart Essence ×2')
  replace('Zarobiona Esencja daje dwa razy więcej XP.','Z walki zdobywasz dwa razy więcej Esencji Serca.')
  replace('Earn double XP from Essence.','Earn double Heart Essence from combat.')
  replace('Gdy XP z zarobionej Esencji wyniesie co najmniej ćwierć Głodu fali,','Gdy przyrost Esencji Serca z walki wyniesie co najmniej 25% Głodu fali,')
  replace('When XP from earned Essence reaches a quarter of wave Hunger,','When Heart Essence from combat reaches a quarter of wave Hunger,')
  replace('Głodu daje 4 XP.','Głodu daje 4 pkt Esencji Serca.')
  replace('Hunger each wave grants 4 XP.','Hunger each wave grants 4 Heart Essence.')
  replace('Zarobiona Esencja daje o 40% więcej XP.','Z walki zdobywasz o 40% więcej Esencji Serca.')
  replace('Earn 40% more XP from Essence.','Earn 40% more Heart Essence from combat.')
  replace('combo 5+: +3 Nasycenia','syte Serce · Combo ×2 · +3 E')
  replace('combo 5+: +3 Satiety','fed Heart · Combo ×2 · +3 E')
  replace('Każda wypłata combo ×2 lub więcej (5 różnych pułapek z rzędu) daje Gloomheartowi +3 Nasycenia.',
          'Po zaspokojeniu Głodu każda wypłata Combo ×2 lub więcej daje 3 pkt Esencji Serca. Wymaga fali z Głodem.')
  replace('Every Combo payout of ×2 or more (5 different traps in a row) gives the Gloomheart +3 Satiety.',
          'Once Hunger is satisfied, each Combo payout of ×2 or more grants 3 Heart Essence. Requires a wave with Hunger.')
  replace('+10 Nasycenia Gloomhearta po fali','+10 Esencji Serca po fali')
  replace('+10 Satiety after the wave','+10 Heart Essence after the wave')
  const compact=[
    ['sytość po 15 s','Serce po 15 s','satiety at 15 s','Heart at 15 s'],
    ['sytość za ucieczki','Serce za powroty','satiety per survivor','Heart per returner'],
    ['sytość za schowek','Serce za schowek','satiety from storage','Heart from storage'],
    ['sytość za motywy','Serce za motywy','satiety per theme','Heart per theme'],
    ['sytość z połknięcia','Serce za połknięcie','satiety from swallowing','Heart per swallow'],
    ['sytość od lalki','Serce za lalkę','satiety from the doll','Heart from the doll'],
    ['sytość z myta','Serce za myto','satiety from tolls','Heart from tolls'],
    ['sytość z żałoby','Serce za żałobę','satiety of mourning','Heart from mourning'],
    ['sytość z ucieczki','Serce za ucieczkę','satiety from flight','Heart from flight'],
    ['sytość z bomb','Serce za bomby','satiety from bombs','Heart from bombs'],
    ['sytość z niepamięci','Serce za niepamięć','satiety from forgetting','Heart from forgetting'],
    ['sytość i mróz','po nakarmieniu','satiety and frost','on feeding'],
    ['sytość i pułapki','po nakarmieniu','satiety recharge','on feeding']
  ]
  for(const [a,b,c,d] of compact){replace(a,b);replace(c,d)}
  // Only reward text inside the gift and trap definitions, including the two
  // fresh cards embedded in a JSON literal. Don't rename the internal field.
  const start=html.indexOf("'Wahadło głodu','Hunger Pendulum'")
  const stop=html.indexOf("warfog: { name: 'Mgła wojny'")
  if(start<0||stop<start)throw Error('Missing gift section')
  const gifts=html.slice(start,stop)
  const pattern=/(\d+(?:[,.]\d+)?) (Nasycenia|Satiety)\b/g
  let pl=0,en=0
  for(const m of gifts.matchAll(pattern)){
    const i=start+m.index
    const unit=m[2]==='Satiety'?(en++,'Heart Essence'):(pl++,'pkt Esencji Serca')
    changes.push({i,end:i+m[0].length,b:m[1]+' '+unit})
  }
  if(pl!==17||en!==17)throw Error('Unexpected counts of direct Heart bonuses '+pl+'/'+en)
  // Older saves continue to pay their original Tithe.
  replace('Danina zwiększa Nasycenie','Danina zwiększa Esencję Serca')
  replace('the Tithe part adds Satiety','the Tithe part adds Heart Essence')
  replace("L('Nasycenie +', 'Satiety +')","L('Esencja Serca +', 'Heart Essence +')")
  replace(' do Nasycenia.',' do Esencji Serca.')
  replace(' for Satiety.',' for Heart Essence.')
  replace('idzie w Nasycenie (złoty pasek).','zwiększa Esencję Serca (złoty pasek).')
  replace('goes to Satiety (gold bar).','becomes Heart Essence (gold bar).')
  replace('Pełne Nasycenie to nowy poziom Gloomhearta.','Pełny pasek daje nowy poziom Gloomhearta.')
  replace('Złoty pasek to Nasycenie: napełnia go Danina,','Złoty pasek pokazuje Esencję Serca. Napełnia go Danina,')
  replace('The gold bar is Satiety: the Tithe fills it with part of your surplus,','The gold bar tracks Heart Essence. The Tithe fills it with part of your surplus,')
  // Account progress is neither a spendable currency nor combat overflow.
  replace("'+'+run.ydXP+' EXP'","L('Postęp konta +','Account progress +')+run.ydXP")
  replace("+' · +'+run.ydXP+' EXP'","+L(' · postęp +',' · progress +')+run.ydXP")
  replace("'+'+run.ydWaveXP+' EXP'+","L('Konto +','Account +')+run.ydWaveXP+")
  replace("'+'+run.ydWaveXP+' EXP · '+","L('Postęp konta +','Account progress +')+run.ydWaveXP+' · '+")
  replace("account.current+' / '+account.required+' EXP'","L('Postęp konta ','Account progress ')+account.current+' / '+account.required")
  replace('Po fali zyskujesz 1 EXP za każdą Esencję z walki, także wydaną.',
          'Postęp konta rośnie po fali o 1 za każdy punkt Esencji z walki, także wydany. Liczy się cały wynik, również część przeznaczona na Głód.')
  replace('After each wave, earn 1 EXP per Essence gained in combat, even if spent.',
          'After each wave, account progress increases by 1 for every point of combat Essence, including what you spent or used to cover Hunger.')
  replace("progress.current+' / '+progress.required+' EXP'","L('Postęp ','Progress ')+progress.current+' / '+progress.required")
  replace("L('Łącznie ','Total ')+progress.total+' EXP'","L('Postęp konta łącznie ','Total account progress ')+progress.total")
  replace("metric(ydAccountXP(p),'EXP')","L('Postęp konta ','Account progress ')+ydAccountXP(p)")
  replace('EXP nie ma, ale liczą się zlecenia za ukończone wyzwania.','Wyzwanie nie zwiększa postępu konta. Ukończenie go liczy się do zleceń.')
  replace('There is no EXP, but contracts for finished challenges count.','This challenge does not increase account progress. Finishing it counts toward contracts.')
  replace('Korony i doświadczenie zostają.','Zachowujesz Korony i postęp konta.')
  replace('You keep the Crowns.','You keep the Crowns and your account progress.')
  replace('PD sezonu · EXP konta w profilu','Punkty sezonowe · Postęp konta znajdziesz w profilu')
  replace('Season XP · account EXP in profile','Season points · Check your profile for account progress')
  replace("tier.xp+L(' PD',' XP')","tier.xp+L(' pkt',' pts')")
  replace("level+' '+tier.level,xp,free","level+' '+tier.level,L('Punkty sezonowe ','Season points ')+tier.xp,free")
  const out=[]
  let cursor=0
  for(const {i,end,b} of changes.sort((a,b)=>a.i-b.i)){
    if(i<cursor)throw Error('Overlapping UI edits '+b)
    out.push(html.slice(cursor,i),b)
    cursor=end
  }
  out.push(html.slice(cursor))
  return out.join('')
}

