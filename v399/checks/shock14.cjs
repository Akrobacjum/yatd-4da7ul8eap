'use strict'
// Test the exact functions shipped to players, including the two ends of the campaign window.
// Run: node v399/checks/shock14.cjs file.html [path-to-ghost-traces.json]
const assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto')
const html=fs.readFileSync(process.argv[2],'utf8')
function part(a,b){
  const i=html.indexOf(a), j=html.indexOf(b,i+a.length)
  assert(i>0&&j>i,a)
  return html.slice(i,j)
}
const run={wave:1,ledger13:true},fl={time:1},h={max:120,courage:96}
const patient=()=>!run.tutorial&&!run.demo
const [fear,damage]=new Function('run','fl','patientGuild12',`
const MONSTERS={ghost:1},TRAPS={bones:1,coffin:1};
const fearCap399=h=>h.courage;
${part('  function openingShock14(', '  function addFear(h, amt,')}
function damage(h,kind,amt){
${part("    if(run.ledger13&&run.wave<=3&&(kind==='trap'||kind==='monster')&&amt>",'    // Apply the duel floor')}
return amt}
return [openingShock14,damage]
`)(run,fl,patient)
let tested=0
for(const ledger13 of [true,false])for(const demo of [true,false])for(const tutorial of [true,false])
for(let wave=1;wave<=10;wave++){
  Object.assign(run,{ledger13,wave,demo,tutorial})
  const on=ledger13&&wave<=3&&!demo&&!tutorial
  for(const kind of ['trap','monster','heart','react','bleed','clash']){
    let a=0,b=0
    for(const n of [0,.001,4,19,32,49,60,78,79,91,97,135,188,270,500,5000]){
      const f=fear({...h},n,'ghost'),d=damage(h,kind,n)
      assert(f>=a&&d>=b&&f<=n&&d<=n)
      if(!on||n<=.35*h.courage)assert.equal(f,n)
      else assert(f<=h.courage*.50)
      if(!on||n<=.65*h.max||!['trap','monster'].includes(kind))assert.equal(d,n)
      else assert(d<=h.max*.85)
      assert.equal(fear({...h},n,'screams'),n)
      a=f;b=d;tested++
    }
  }
}
Object.assign(run,{ledger13:true,wave:2,demo:false,tutorial:false})
const first=fear(h,90,'ghost')
const restored=JSON.parse(JSON.stringify(h))
assert.equal(fear(restored,45,'ghost'),fear(h,45,'ghost'))
assert.equal(fear(h,20,'ghost'),0)
assert.equal(fear(h,90,'coffin'),first)
assert.equal(fear({courage:96},90,'ghost'),first)
fl.time+=.25
assert.equal(fear(h,100,'ghost'),12)
fl.time+=1
assert.equal(fear(h,90,'ghost'),first)
run.wave++
assert.equal(fear(h,90,'ghost'),first)
assert(damage(h,'trap',235)>60)
const block=part('  function addFear(h, amt,','    const pk = h.trait')
assert(block.indexOf('openingShock14(')>block.indexOf('phobiaMult('))
assert(block.indexOf('openingShock14(')<block.indexOf('h.fearBy['))
assert(block.includes("openingShock14(h,amt,attr==='rattle'?'bones':attr)"))
assert(block.includes('dreadShare399(h,src?.type||fearProject14,earnedFear12)'))
console.log('PASS',tested,'contexts, tutorial/demo, weak and severe damage, vulnerability, distinct heroes, combo, refill, restore, wave reset and Rattle')
if(process.argv[3]){
 const data=JSON.parse(fs.readFileSync(process.argv[3]))
 assert.equal(data.hash,crypto.createHash('sha256').update(html).digest('hex'))
 let count=0
 for(const s of data.sets)for(const r of s.rows)if(r.mode!=='walk'){
   assert.equal(r.casts,1)
   assert(!r.skip&&r.invocation!=='direct')
   assert.equal(r.before.fear,0)
   assert.equal(r.before.hp,r.before.max)
   assert(r.after.fear>0&&r.after.fear<=r.after.cap*.5+.0001)
   assert(!r.after.fleeing&&!r.after.dead&&!r.after.panic)
   count++
 }
 assert(count>=108)
 console.log('PASS',count,'isolated checks for Ghost and Eyes')
}
