'use strict'
const fs=require('node:fs'),assert=require('node:assert/strict')
const text=fs.readFileSync(process.argv[2]||'v399/out/game.html','utf8')
const i=text.indexOf('  function dreadShare399('),j=text.indexOf('  function markFamily399(',i)
assert(i>0&&j>i)
function scenario(wave=6,legacy=false){
 const fl={time:1,stats:{},frightSources399:new Set(['eyes','imp','ghost','web','spikes','arrows'])},run={wave}
 const methods=new Function('fl','run','legacyRun399','otherMechanism399','FAMILY_OF',
 text.slice(i,j)+';return {fear:dreadShare399,grant:reactionShare399}')(fl,run,legacy,
 id=>id!=='spikes'&&id!=='arrows',{fire:'fire',spikes:'mech',arrows:'mech',imp:'demons',eyes:'demons',ghost:'haunt',web:'beast'})
 return {fl,run,...methods}
}
for(const wave of [1,2,3,4,5,6,7,8,9,10])for(const old of [true,false]){
 const {fl,run,grant,fear}=scenario(wave,old),h={},other={},late=!old&&wave>=7
 const effects=()=>[grant({yield:3},0),grant({yield:1},0),grant({yield:5},0),grant({yield:5},1),grant({yield:2.5,basic399:true},0)]
 assert.deepEqual(effects(),!old?[3,0,2,5,2.5]:[3,1,5,5,2.5])
 assert.equal(fear(h,'imp',20),20)
 assert.equal(fear(h,'eyes',10),10)
 assert.equal(fear(h,'arrows',10),10)
 assert.equal(fear(h,'spikes',10),10)
 assert.equal(fear(h,'other',80),80)
 assert.equal(fear(h,'fire',5),5,'ambient fire')
 assert.equal(fear(h,'ghost',10),late?0:10)
 assert.equal(fear(other,'ghost',10),10)
 assert.equal(fear(h,'ghost',28),late?8:28)
 fl.time=15.99
 const copy=JSON.parse(JSON.stringify(h))
 assert.equal(fear(copy,'imp',9),late?1:9)
 fl.time=16
 const long=late&&wave>=7
 assert.equal(fear(copy,'web',8),long?0:8)
 fl.time=30.99
 assert.equal(fear(copy,'web',8),long?0:8)
 fl.time=31
 assert.equal(fear(copy,'web',8),8)
 run.wave++
 fl.time=0
 assert.equal(fear(copy,'ghost',5),5)
}
const {fear}=scenario(),test={}
for(let i=0;i<2000;i++){
 const val=i/17+1e-5
 assert.equal(fear(test,i%2?'eyes':'imp',val),val)
}
assert(text.includes('const dread399=dreadShare399(h,src?.type||attr,amt)'))
assert(text.includes('power.basic399=family==='))
assert(text.includes('const grant399=reactionShare399(op,line.awards)'))
console.log('PASS family order, targets, all ten waves, 15/30-second reset, single family, legacy, starters and save')
