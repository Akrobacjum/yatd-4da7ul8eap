'use strict';
// node tests/daily-rewards.cjs [index.html ios/play.html mobile/game.dat ...]
// Test the actual daily module from source or trusted local game builds.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const {gunzipSync} = require('node:zlib');

function dailyCode(file) {
  let text = fs.readFileSync(file, 'utf8');
  // The active JS in 0.39.7/8 is in gh39-text, separate from archived games.
  const packed = text.match(/id="gh39-text">([^<]+)</);
  if (packed) text = gunzipSync(Buffer.from(packed[1], 'base64')).toString('utf8');
  const start = text.indexOf('const YD_DAILY_WAVE');
  const end = text.indexOf('function ydDailyCredit(', start);
  assert(start >= 0 && end > start, file + ' missing daily module');
  assert.equal(text.lastIndexOf('const YD_DAILY_WAVE'), start, file + ' ambiguous module');
  const code = text.slice(start, end);
  assert(!code.includes('\0'), file + ' unsupported packed token');
  return new vm.Script(code + '\n;({pay:ydDailyPay,score:ydDailyScore,payout:ydDailyPayout,book:ydDailyBook,' +
    'eligible:typeof ydDailyScorable === "function" && ydDailyScorable})', {filename:file});
}

function check(file) {
  const script = dailyCode(file);
  const day = '2026-12-28';
  function fixture(scored=true) {
    const store = new Map(), wallet = {coins:17, receipts:[], pending:[], career:{}};
    const run = {id:'attempt', daily:{day,scored}, yd:{demo:false}, wave:0, waves:[],
      ydCoins:0, won:false, crystals:1};
    const context = {
      run, RUN_WAVES:10, YD_KIT:[], ydEditionKey:k=>k, ydCloudMark(){},
      SLIDERS:[{k:'power'}], S:{power:1}, DEFAULTS:{power:1},
      localStorage:{getItem:k=>store.get(k) ?? null, setItem:(k,v)=>store.set(k,v)},
      ydNat:v=>Number.isSafeInteger(v) && v>=0 ? v : 0,
      ydWaveLost:w=>!!(w.crystalLost || w.hunger?.starved || w.hunger?.ate || w.defeatCause),
      ydDefeated:()=>run.starved || run.crystals<=0,
      ydAlbumOwner:()=>wallet, ydAddReceipt:(p,r)=>p.receipts.push(r),
      // Mirror the isolated office transaction used by RC11. The browser
      // suite also exercises the actual writer, quota rollback and retry.
      ydProfileSource:new WeakMap(), ydOfficeKey:()=> 'office', YD_PERIODS:['daily','weekly'],
      ydStoreSnapshot(writes){for(const [key,value] of writes)store.set(key,value)},
      ydSaveProfile(){}, ydDailyCredit(){}
    };
    const api = script.runInNewContext(context);
    function hold(n) {
      run.wave=n;
      run.waves=Array.from({length:n}, (_,i)=>({wave:i+1}));
      run.won=n===10;
    }
    return {api,run,wallet,hold,earned:()=>wallet.coins-17};
  }

  const a = fixture();
  for (let n=1; n<=10; n++) {
    a.hold(n);
    a.api.score();
    assert.equal(a.earned(), n===10 ? 80 : 5*n, file+' wallet after wave '+n);
  }
  assert.equal(a.run.ydWaveCoins,35);
  assert.equal(a.api.pay(10),80); // preview
  assert.equal(a.api.pay(10,false),50);
  assert.equal(a.api.pay(9,true),45);
  // A stale checkpoint still has the ninth wave balance. The receipt is newer.
  a.run.ydCoins=45;
  a.api.score();
  assert.equal(a.run.ydCoins,80);
  a.api.score('win');
  a.api.score('win');
  assert.equal(a.earned(),80);
  assert.equal(a.wallet.receipts.length,1);
  assert.equal(a.wallet.receipts[0].total,80);
  assert.equal(a.wallet.receipts[0].xp,0);
  const book = a.api.book(null);
  assert.equal(book.done,1);
  assert.equal(a.api.eligible(book,day),false);
  assert.equal(a.api.eligible(book,'2026-12-29'),true);
  assert.equal(a.api.eligible({...book,days:{}},day),false);

  const practice = fixture(false);
  practice.hold(10);
  practice.api.score();
  practice.api.score('win');
  practice.api.payout(10,true);
  assert.equal(practice.earned(),0);
  assert.equal(practice.wallet.receipts.length,0);

  for (const failed of [{partial:true},{crystalLost:true},{hunger:{starved:true}}]) {
    const b = fixture();
    b.hold(10);
    Object.assign(b.run.waves[9],failed);
    b.api.score('end');
    assert.equal(b.earned(),45);
  }
  for (const [state,end] of [[{won:false},'win'],[{crystals:0},'win'],[{starved:true},'win'],
    [{wave:9},'win'],[{},'quit'],[{},'end']]) {
    const b = fixture();
    b.hold(10);
    Object.assign(b.run,state);
    b.api.score(end);
    assert.equal(b.earned(),50); // ten held records alone never trigger either bonus
  }
  const direct = fixture();
  direct.hold(10);
  direct.api.score('win');
  assert.equal(direct.earned(),80);
  console.log('PASS',file,'9 waves 45, final +35, win 80, replay +0, practice 0');
}
const paths = process.argv.slice(2);
for (const path of paths.length ? paths : ['src/daily.js']) check(path);
