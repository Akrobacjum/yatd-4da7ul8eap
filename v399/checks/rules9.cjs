'use strict'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const text=fs.readFileSync(process.argv[2]||'v399/out/game.html','utf8')
const {sha}=require('./harness.cjs')
const rc8=path.join(__dirname,'../out/rc9/RC8.html')
if(fs.existsSync(rc8)){
 const s=fs.readFileSync(rc8,'utf8')
 assert.equal(sha(s),'c5edb35452b3b05ded74db83651318301b39d071a90092fcc781724e0cec87a3')
 // No other changes to the playable RC8 game, including cost/hunger data.
 const prior=require('../rules9.cjs')(s)
 assert.equal(sha(prior),'b12fc5e8187f0ae29aae0462b22f6051ebf6eddc8ff301d6cb18a8dfb3510fc8')
 assert.equal(sha(require('../search-time.cjs')(require('../prices10.cjs')(prior))),sha(text))
}
function fn(name){
 const i=text.indexOf('  function '+name+'('),j=text.indexOf('\n  }',i)
 assert(i>=0&&j>i,name)
 return text.slice(i,j+4)
}
const t={eyes:'demons',siren:'demons',imp:'demons',arrows:'mech',spikes:'mech',press:'mech',ghost:'haunt',web:'beast',fire:'fire'}
for(let wave=1;wave<=10;wave++)for(const legacy of [false,true]){
 const active=!legacy
 const fl={phase:'raid',time:4,stats:{},frightSources399:new Set(Object.keys(t).filter(k=>k!=='fire'))}
 const run={wave}
 const ctx={fl,run,legacyRun399:legacy,FAMILY_OF:t,otherMechanism399:k=>!['spikes','arrows'].includes(k),
  tormentBonus:()=>.25,addPts:g=>g}
 const members=['dreadShare399','reactionShare399','focusDread9','addTormentPts']
 const api=new Function(...Object.keys(ctx),members.map(fn).join('\n')+'\nreturn {'+members.join(',')+'}')(...Object.values(ctx))
 const grant=api.reactionShare399
 for(const [index,amount,basic,extra] of [[0,2,false,2],[0,2.5,true,2.5],[1,1,false,1],[0,1.5,false,0],[0,3,false,1],[1,2.25,false,1.25]]){
   assert.equal(grant({yield:amount,basic399:basic},index),active?extra:amount)
 }
 const a={},b={},early=active&&wave<=6
 const hit=(target,type,n=4)=>api.addTormentPts(target,n,null,type)
 assert.equal(hit(a,'imp',0),0)
 assert.equal(hit(a,'arrows'),5)
 assert.equal(hit(a,'fire'),5)
 assert.equal(hit(a,'ghost'),5)
 assert.equal(hit(b,'imp'),5)
 assert.equal(hit(a,'web'),early?0:5)
 assert.equal(hit(a,'spikes'),5)
 assert.equal(hit(a,'ghost'),5)
 assert.equal(hit(b,'siren'),5)
 const restored=JSON.parse(JSON.stringify(a))
 fl.time+=15-.01
 assert.equal(hit(restored,'press'),early?0:5)
 assert.equal(hit(restored,'ghost'),5)
 fl.time=4+15
 assert.equal(hit(restored,'press'),5)
 assert.equal(hit(restored,'ghost'),early?0:5)
 assert.equal(hit(restored,'arrows'),5)
 run.wave++
 assert.equal(hit(restored,'ghost'),5)
 run.wave--
 fl.time=4
 const h={},o={},q=api.dreadShare399
 for(const [hero,id,n,payout] of [[h,'imp',20,20],[h,'siren',8,8],[h,'arrows',7,7],[h,'ghost',21,0],[o,'ghost',14,14],[h,'ghost',10,3],[h,'fire',5,5]]){
    assert.equal(q(hero,id,n),active&&wave>=7?payout:n)
 }
 fl.time+=wave<7?15:30
 assert.equal(q(h,'web',8),8)
}
assert(text.includes('Na falach 1–6 pierwsza rodzina')&&text.includes('On waves 1–6, the first family'))
assert(text.includes('if(!legacyRun399)fl.frightSources399=frightSources399();'))
assert.equal(text.includes('function wakeFromCall9('),false)
console.log('PASS 10 waves, payout slots, fear leaders, start traps, legacy, PL/EN',sha(text))
