'use strict'
// Test the actual published rate functions, not a reconstruction of battle.
const assert=require('node:assert/strict'),fs=require('node:fs'),{sha}=require('./harness.cjs')
const [game,old]=process.argv.slice(2).map(p=>fs.readFileSync(p,'utf8'))
assert.equal(sha(old),'efb6db453b690313a2e37494bc1239b11794953375765a26f05b470c56eb5524')
function chunk(s,a,b='\n'){
 const i=s.indexOf(a),j=s.indexOf(b,i+a.length)
 assert(i>=0&&j>i,a);return s.slice(i,j)
}
function sample(s,run){
 const source=[chunk(s,'const singleCampaign ='),chunk(s,'const campaignPressure ='),
 chunk(s,'const TORMENT_CAP =','  function tormentRule('),
 chunk(s,'const GZ = {'),chunk(s,'const ENDURANCE =','  function partyHeroHp('),
 chunk(s,'  // The preview and combat use the same health total','  // Extra HP does not inflate'),
 chunk(s,'const BASE_STATS =','  const EARLY_HP ='),
 'return {hp:n=>raidEndurance(n)*openingStats(n).hp,resolve:n=>openingStats(n),base:GZ,bonus:tormentBonus,rate:typeof finishDread12==="function"?finishDread12:null}']
 return new Function('run','clamp','RUN_WAVES',source.join('\n'))(run,(v,m,M)=>Math.min(M,Math.max(m,v)),10)
}
const ideal=[.70/.58,.96/.82,1/.93,1,1,1.50/1.45,1.56/1.50,1.56/1.5,1.48/1.45,1]
const check=(x,y)=>assert(Math.abs(x-y)<1e-8,JSON.stringify([x,y]))
for(const r of [{},{guild12:true,tutorial:true},{guild12:true,yd:{demo:true}},{guild12:true}]){
 const run={oneHeart:true,...r},a=sample(old,run),b=sample(game,run),normal=run.guild12&&!run.tutorial&&!run.yd?.demo
 const d=[]
 for(let n=1;n<=10;n++){
  run.wave=n
  const factor=b.hp(n)/a.hp(n);d.push(Math.round(1000*factor)/10)
  check(factor,normal?ideal[n-1]:1)
  for(const fear of [false,true]){
   const g=fear?a.base.scare:a.base.kill
   let prior=0
   for(const time of [0,1,7.5,14.999,15,29,30,120]){
    const h={tormentTime:time},v=b.rate(h,fear)
    assert(v>=prior);prior=v
    check(v,normal?g*(.5+Math.min(time,15)/15*(fear ? .5 : 1)):g)
    check(b.rate({...h,breakTime12:0,fleeing:true},fear),normal?g/2:g)
    check(b.rate({...h,breakTime12:0,fleeing:false},fear),v)
    check(b.bonus(h),a.bonus(h))
   }
  }
 }
 if(normal)console.log('Relative HP by wave, RC11=100',d)
}
for(const token of ['finishDread12(h,false) * (h.boss','finishDread12(h,true) * (h.boss','finishDread12(h,true) * mods.scareMult','if(patientGuild12())h.breakTime12=h.tormentTime||0;'])assert(game.includes(token))
console.log('PASS duration, impact of wounds, frozen decision, death, hound, boss, 10 waves, previous saves, demo and tutorial.',sha(game))
