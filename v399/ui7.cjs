'use strict'
// All three periods share the rows, scrolling viewport and action slots.
// Only the two lines above the list change. Weekly progress is a summary
// with its own existing ruby receipt, never a fourth quest in the list.
module.exports=html=>require('./patch.cjs')(html,({put,span,before})=>{
 put('    function careerTabs(groups){','    function careerTabs(groups,page){')
 put('      panel.append(nav);\n      const mark=()=>{left.disabled=rail.scrollLeft<2;',`      page.append(nav);
      const mark=()=>{left.disabled=rail.scrollLeft<2;`)
 put("      const interval=cycle==='quests'?null:store[cycle];",`      const interval=cycle==='quests'?null:store[cycle];
      const page=el('div',interval?'of-page of-board':'of-page');
      panel.append(page);`)
 put('        showGroups=careerTabs(ydCareerGroups());','        showGroups=careerTabs(ydCareerGroups(),page);')
 put('        helpHost=bar;panel.append(bar);','        helpHost=bar;page.append(bar);')
 put("      if(cycle==='weekly')rows[store.bonusReady?'unshift':'push'](weeklyBonus());\n",'')
 put("        if(q.bonus||q.old){\n          line.classList.add('of-brief',q.bonus?'vault-week':'of-previous');",`        if(q.old){
          line.classList.add('of-brief','of-previous');`)
 span("        const strip=el('div','of-row of-renewal');","        updateClock();",`        const bonus=cycle==='weekly'?weeklyBonus():null;
        const finished=bonus&&(bonus.ready||bonus.done)?3:interval.quests.filter(q=>q.done||q.ready).length;
        const summary=el('div','of-set'+(bonus?' vault-week':'')+(bonus?.done?' of-done':''));
        const caption=el('div'),ticks=el('span','of-set-progress');
        ticks.setAttribute('aria-hidden','true');
        for(let i=0;i<3;i++)ticks.append(el('i',i<finished?'complete':''));
        caption.append(el('strong','',bonus?bonus.name:L('Zlecenia dzienne','Daily contracts')+' · '+finished+'/3'),ticks);
        summary.append(ydPixelIcon(bonus?'vault':'jobs'),caption);
        if(bonus)payment(summary,summary,bonus);
        const strip=el('div','of-renewal');
        const time=el('span','of-countdown');
        clock=el('strong');time.append(el('span','',L('Nowe za','Renew in')),clock);strip.append(time);
        if(free)freeSwap(strip,interval);
        helpHost=strip;page.append(summary,strip);
`)
 put("      panel.append(list);\n      list.classList.toggle('of-board',!!interval);","      page.append(list);")
 put("    let layout,fitted='',level='',airborneCrowns=0,airborneGems=0;","    let layout,level='',airborneCrowns=0,airborneGems=0;")
 span('        // Daily and weekly boards always fit on one page:', '      }\n      resize?.observe(list);',`        list.append(...rows.map(article));
        layout=ydScroller(list);
        list.scrollTop=place;
`)
 // Remove the board-only squeeze and two-column fallback. Allow the same
 // vertical scrolling as Career for long localized instructions or rewards.
 span('/* The board of three contracts: one page, never a scroll. */','#card .of-contracts .of-rail button{','')
 span(' #card .of-frame.of-contracts .of-panel:has(.of-rail){','@media (min-width:480px) and (max-width:550px) and (max-height:400px){',` #card .of-contracts .of-periods button{min-height:36px}
}
`)
 put('.of-contracts article[data-career]{position:relative;padding-left:44px}','')
 put('.of-contracts article[data-career]:not(.of-done) .of-strip>div{background:linear-gradient(to right,#97662d,#f9c571)}',
     '.of-contracts article:is([data-career],[data-contract]):not(.of-done) .of-strip>div{background:linear-gradient(to right,#97662d,#f9c571)}')
 put('.of-contracts article[data-career].of-done{opacity:.83}', '.of-contracts article:is([data-career],[data-contract]).of-done{opacity:.83}')
 put('  .of-contracts article[data-career]{padding-left:34px}','')
 put('#card .of-contracts .of-career-icon{position:absolute;top:21px;left:2px;display:grid;place-items:center;width:36px;height:36px}',
     '#card .of-contracts .of-career-icon{display:grid;place-items:center;width:36px;height:36px}')
 span('#card .of-contracts .of-board [data-contract]{','#card .of-contracts #of-page-help .yd-pixel{',`
#card .of-contracts .of-page{
 display:grid;flex:1;min-width:0;min-height:0;gap:inherit;
 grid-template-columns:minmax(0,1fr);grid-template-rows:49px 40px minmax(0,1fr)
}
#card .of-contracts .of-page>.of-scroll{min-width:0;grid-column:1/-1;scrollbar-gutter:stable}
#card .of-contracts .of-page>:is(.of-renewal,.of-career-bar){
 display:grid;grid-template-columns:repeat(2,minmax(0,1fr)) 40px;gap:6px;min-width:0;padding:0;align-items:stretch
}
#card .of-contracts .of-page #of-page-help{grid-column:3}
#card .of-contracts .of-page :is(.of-new-set,.of-career-bar select){min-width:0;width:100%;height:40px;font-size:15px}
#card .of-contracts .of-page .of-countdown{
 display:flex;align-items:center;justify-content:center;flex-wrap:wrap;align-content:center;
 gap:1px 5px;margin:0;line-height:1.04;background:#181721;border:1px solid #6b523b;border-radius:3px;
 font-size:15px;color:#ceb99b;font-variant-numeric:tabular-nums
}
#card .of-contracts .of-page .of-countdown strong{color:#ffe0a6}
#card .of-contracts .of-set{
 display:flex;align-items:center;gap:9px;min-width:0;padding:0 6px 0 10px;
 background:linear-gradient(90deg,#33261f,#1e1b21);border:1px solid #72553a;
 border-radius:3px;color:#ffe1a3;font-size:1em;line-height:1.06
}
#card .of-contracts .of-set>svg.yd-pixel{width:26px;height:26px;flex:none}
#card .of-contracts .of-set>div{min-width:0;flex:1}
#card .of-contracts .of-set.vault-week{background:linear-gradient(90deg,#342029,#1f171f);color:#ffc4b7;border-color:#82434a}
#card .of-contracts .of-set-progress{display:flex;gap:4px;margin-top:5px}
#card .of-contracts .of-set-progress i{height:4px;flex:1;background:#0b0a10}
#card .of-contracts .of-set-progress .complete{background:#e8ae60}
#card .of-contracts .vault-week .of-set-progress .complete{background:#ef8299}
#card .of-contracts .of-set .of-claim{min-height:36px;padding:4px 9px}
#card .of-contracts .of-page .of-quest:is([data-career],[data-contract]){
 grid-template-columns:36px minmax(0,1fr);column-gap:8px;
 align-content:start;padding-block:9px
}
#card .of-contracts .of-page .of-career-icon{grid-column:1;grid-row:1/3;align-self:center;justify-self:center}
#card .of-contracts .of-page :is([data-career],[data-contract])>:not(.of-career-icon){grid-column:2;min-width:0}
#card .of-contracts .of-page .of-rank>span,#card .of-contracts .of-page .of-swap-actions{flex:none}
#card .of-contracts .of-page .of-rank{margin-bottom:2px}
#card .of-contracts .of-page .of-quest .of-row+.of-row{min-height:2.26em;margin-block:2px 6px}
#card .of-contracts .of-page .of-quest .of-row{padding-right:4px}
#card .of-contracts .of-page .of-previous{padding-block:3px}
@media(max-height:430px),(max-width:390px){
 #card .of-contracts .of-page{grid-template-rows:41px 40px minmax(0,1fr)}
 #card .of-contracts .of-set{gap:6px;padding:0 5px;font-size:14px}
 #card .of-contracts .of-set .of-claim{min-height:33px;padding:4px 6px}
 #card .of-contracts .of-page :is(.of-countdown,.of-new-set,.of-career-bar select){font-size:14px}
 #card .of-contracts .of-page .of-new-set{padding-inline:3px}
 #card .of-contracts .of-page .of-quest:is([data-career],[data-contract]){
    grid-template-columns:29px minmax(0,1fr);column-gap:5px;padding-block:6px
 }
 #card .of-contracts .of-page .of-career-icon{width:29px;height:29px}
 #card .of-contracts .of-page .of-quest .of-row+.of-row{margin-block:2px 4px}
}
@media(max-height:500px) and (min-width:580px){
 #card .of-contracts .of-page{grid-template-columns:repeat(2,minmax(0,1fr));grid-template-rows:41px minmax(0,1fr)}
 #card .of-contracts .of-page :is(.of-rail,.of-rail button){min-height:41px}
 #card .of-contracts .of-page .of-rail button{font-size:14px;padding-block:2px}
 #card .of-contracts .of-page .of-set{font-size:14px;gap:6px;padding-inline:5px}
 #card .of-contracts .of-page .of-set .of-claim{padding:3px 5px;min-height:34px;font-size:14px}
 #card .of-contracts .of-page .of-new-set{padding-inline:3px;font-size:14px}
}
`)
})
