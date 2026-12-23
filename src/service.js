  // Optional native adapter. Web, QA and demo ship without an ad or billing SDK.
  // Never unlock a paid feature from the return value of the purchase sheet.
  // The host verifies receipts, owns the account state and gates consent.
  function ydCreateServices(host) {
    const entitlements=new Set(['no_ads','season_pass','rubies']);
    let state=null, busy=false;
    const wallet=()=>({rubies:state?.rubies||0,noAds:!!state?.noAds,season:state?.season||null,
      cosmetics:state?.cosmetics?.slice()||[]});
    const sync=async()=>{
      try {
        const a=await host?.verifiedAccount?.();
        if(!a || !Number.isSafeInteger(a.rubies) || a.rubies<0 || typeof a.noAds!=='boolean')return false;
        state={rubies:a.rubies,noAds:a.noAds,cosmetics:Array.isArray(a.cosmetics)?a.cosmetics.filter(x=>typeof x==='string'):[],
          season:typeof a.season==='string'?a.season:null};
        return true;
      } catch(_) {return false}
    };
    async function transact(order) {
      if(!host || busy)return false;
      busy=true;
      try {return !!(await order()) && await sync()}
      catch(_) {return false}
      finally {busy=false}
    }
    const purchase=sku=>transact(()=>entitlements.has(sku)&&host.purchase(sku));
    const restore=()=>transact(()=>host.restore());
    // Seasons and cosmetic offers stay invisible until supplied by the host.
    const catalogue=()=>Array.isArray(host?.offers)?host.offers.filter(o=>
      o && ['monster','hero','room','trap'].includes(o.slot) && typeof o.id==='string' &&
      ['crowns','rubies','pass'].includes(o.currency) && Number.isSafeInteger(o.price) && o.price>=0):[];
    const redeem=id=>transact(()=>catalogue().some(x=>x.id===id) && host.redeem(id));
    // Rewarded ads are only requested by an explicit contract exchange.
    // The provider must deduplicate (account, period, id), reject expired
    // periods and confirm completion or debit on the server before granting.
    function refreshOptions(){
      const cost=Number.isSafeInteger(host?.refreshPrice)&&host.refreshPrice>0?host.refreshPrice:0;
      const available=!!state && !busy && typeof host?.exchangeQuest==='function';
      let ad=false;
      try{ad=available && host.platform==='android' && host.adConsent?.()===true && host.readyRewarded?.()===true}catch(_){}
      return {ad,rubies:available && cost>0 && state.rubies>=cost,cost};
    }
    const exchanged=new Set();
    async function refreshQuest(method,period,id){
      const o=refreshOptions(), key=period+'/'+id;
      if(!['ad','rubies'].includes(method)||!o[method]||!id||!period||exchanged.has(key))return false;
      busy=true;
      try{
        const answer=await host.exchangeQuest({method,period,id,price:method==='ad'?0:o.cost});
        if(answer?.granted!==true||answer.period!==period||answer.id!==id||answer.method!==method)return false;
        exchanged.add(key);
        if(method==='rubies')state.rubies=Math.max(0,state.rubies-o.cost);
        await sync();
        return true;
      }catch(_){return false}
      finally{busy=false}
    }
    // Without a known age of 16 or more the host may show only ads that are
    // not personalised.
    async function afterRun(r,result) {
      if(!host || host.platform!=='android' || !r?.over || r.yd?.demo || r.ydBenchmark ||
         r.adChecked || !['win','end'].includes(result) || !r.waves?.length)return false;
      r.adChecked=true;
      // Use a synchronous ready check so a delayed download can never show
      // an interstitial inside a later run. Unknown account = suppress ads.
      try {
        if(!state || busy || state.noAds || host.adConsent()!==true || host.ready()!==true)return false;
        return !!await host.interstitial({placement:'run_end',runId:r.id,
          underAge:typeof ydAgeBand!=='function'||ydAgeBand()!=='adult'});
      }catch(_){return false}
    }
    // The store's own price for an item, already written in the player's
    // currency. It always wins over the planned prices of the game.
    const priceOf=sku=>{
      try{const text=host?.prices?.[sku];return typeof text==='string'&&text.length<24?text:''}catch(_){return ''}
    };
    return Object.freeze({priceOf,sync,wallet,purchase,restore,catalogue,redeem,afterRun,refreshOptions,refreshQuest});
  }
  const ydServices=ydCreateServices(window.YD.demo?null:window.yatdNativeStore);
  if(!window.YD.demo && window.yatdNativeStore)ydServices.sync();
