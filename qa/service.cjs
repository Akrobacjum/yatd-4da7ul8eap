const assert=require('node:assert/strict');
const fs=require('node:fs');
const filename=__dirname+'/../src/service.js';
const factory=Function('window',fs.readFileSync(filename,'utf8')+';return ydCreateServices;')({YD:{}});
(async()=>{
  let shown=0, account={rubies:0,noAds:false};
  const host={platform:'android',adConsent:()=>true,ready:()=>true,verifiedAccount:async()=>account,
    purchase:async()=>true,restore:async()=>true,interstitial:async()=>++shown};
  const s=factory(host);
  const run=()=>({id:'run',yd:{},over:true,waves:[{}]});
  assert.equal(await factory(null).purchase('rubies'),false);
  assert.equal(await s.afterRun(run(),'win'),false);
  assert(await s.sync());
  for(const result of ['win','end']){
    const r=run();assert(await s.afterRun(r,result));assert(!await s.afterRun(r,result));
  }
  assert(!await s.afterRun(run(),'quit'));
  host.platform='windows';assert(!await s.afterRun(run(),'win'));host.platform='android';
  host.adConsent=()=>false;assert(!await s.afterRun(run(),'end'));host.adConsent=()=>true;
  assert(!await s.purchase('mystery'));
  await s.purchase('no_ads');assert(!s.wallet().noAds);
  account={noAds:true,rubies:42};assert(await s.restore());
  assert.equal(s.wallet().rubies,42);assert.equal(s.wallet().noAds,true);
  assert(!await s.afterRun(run(),'win'));assert.equal(shown,2);
  host.adConsent=()=>true;host.refreshPrice=2;host.readyRewarded=()=>true;
  host.exchangeQuest=async order=>{if(order.id==='cancel')return {granted:false};
    if(order.id==='stale')return {...order,id:'other',granted:true};
    account.rubies-=order.price;return {...order,granted:true}};
  assert(await s.refreshQuest('rubies','daily:1','hunt'));assert.equal(s.wallet().rubies,40);
  assert(!await s.refreshQuest('rubies','daily:1','hunt'));
  assert(!await s.refreshQuest('ad','weekly:1','cancel'));
  assert(!await s.refreshQuest('ad','weekly:1','stale'));
  assert(await s.refreshQuest('ad','weekly:1','hunt'));assert.equal(s.wallet().rubies,40);
  assert(!await factory(null).refreshQuest('ad','daily:1','hunt'));
  console.log('PASS opt-in quest exchange, server confirmation, cancellation and duplicate handling');
  console.log('PASS account restore, purchase, one ad per Android win/loss, no ads on quit, opt-out, desktop, offline');
})().catch(err=>{console.error(err);process.exitCode=1});
