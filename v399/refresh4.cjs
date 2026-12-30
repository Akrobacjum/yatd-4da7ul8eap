'use strict';
module.exports=html=>require('./patch.cjs')(html,({put,before,after})=>{
 // One release switch for manual contract exchanges only. Calendar rotation,
 // pending rewards and the shop's independent reroll stay available.
 before('  let ydRerollBusy = false;',[
   '  const manualContracts399 = false;',
   "  const swapLater399 = () => L('Ręczna wymiana zleceń będzie dostępna później.', 'Manual contract swaps will be available later.');",
   ''
 ].join('\n'));
 after("    const off = {ad:false,rubies:false,cost:0};","\n    if (!manualContracts399) return off;");
 after("  function ydFreeRefresh(period, id='') {","\n    if (!manualContracts399) return {ok:false,reason:swapLater399()};");
 after("  async function ydReroll(method, period, id, shown='') {","\n    if (!manualContracts399) return {ok:false,reason:swapLater399()};");
 // Do not poll an ad or wallet provider even if the native host is ready.
 after("    function refreshOptions(){","\n      if (!manualContracts399) return {ad:false,rubies:false,cost:0};");
 before("        if(busy||!b.isConnected||panel.querySelector('.of-refresh-note'))return;",
        "        if(!manualContracts399)return;\n");
 after("      b.title=label+(q?' · '+q.name:'');",[
   '',
   '      if(!manualContracts399){',
   "        b.disabled=true;b.setAttribute('aria-disabled','true');",
   "        b.title+=' · '+swapLater399();",
   '      }'
 ].join('\n'));
 put("        if(free)help.push(L(",[
   '        if(!manualContracts399)help.push(swapLater399()+L(',
   "          ' Po upływie czasu zestaw zmieni się automatycznie. Gotowe nagrody nadal będzie można odebrać.',",
   "          ' The set renews automatically when the timer runs out. Unclaimed rewards stay available.'));",
   '        else if(free)help.push(L('
 ].join('\n'));
 after('#card .of-contracts .of-new-set{background:#33251e;color:#ffe1a3}',[
   '',
   '#card .of-contracts :is(.of-swap,.of-new-set):disabled{',
   ' color:#aaa;background:#242424;border-color:#595959;box-shadow:none;',
   ' opacity:1;filter:grayscale(1);cursor:not-allowed;transform:none',
   '}'
 ].join('\n'));
});
