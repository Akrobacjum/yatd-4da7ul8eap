'use strict'
const fs=require('node:fs'),assert=require('node:assert/strict')
const text=require('../search-time.cjs').undo(fs.readFileSync(process.argv[2]||'v399/out/game.html','utf8'))
const {sha}=require('./harness.cjs')
const rc9=Object.fromEntries(Object.values(require('../data.json').p).filter(x=>['T','M'].includes(x.kind)).map(x=>[x.id,x.ES]))
const [whole,body]=text.match(/const V8_PRICES=(\{[^\n]+?\});/)
const table=JSON.parse(body),prior=text.replace(whole,'const V8_PRICES='+JSON.stringify(rc9)+';')
assert.equal(sha(prior),'b12fc5e8187f0ae29aae0462b22f6051ebf6eddc8ff301d6cb18a8dfb3510fc8')
assert.equal(sha(require('../prices10.cjs')(prior)),sha(text))
assert.deepEqual(Object.keys(table),Object.keys(rc9))
assert.equal(Object.keys(table).length,91)
let tests=0
for(const upgDisc of [0,.15,.25]){
 const cost=new Function('V8_PRICES','ITEMS','UPG_COST','mods',text.match(/const upgCost = it => [^;\n]+;/)[0]+';return upgCost')(table,{},[],{upgDisc})
 for(const [type,[base,a,b]] of Object.entries(rc9)){
  const next=[base,base*2,type==='coffin'?17:Math.ceil(3.5*base)]
  assert.deepEqual(table[type],next,type)
  assert.ok(next[1]>=a&&next[2]>=b)
  for(const lvl of [1,2])for(const branch of ['A','B']){
   assert.equal(cost({type,lvl,branch}),Math.ceil(next[lvl]*(1-upgDisc)),type)
   tests++
  }
 }
}
console.log(JSON.stringify({tests,prior:sha(prior),html:sha(text)}))
