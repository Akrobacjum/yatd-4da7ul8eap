'use strict'
const fs=require('node:fs'),assert=require('node:assert/strict')
const {sha}=require('./harness.cjs')
const search=require('../search-time.cjs')
const game=fs.readFileSync(process.argv[2]||'v399/out/game.html','utf8')
const base=search.undo(game)
assert.equal(sha(base),'e099b8013245b71b4e7fb7681eef7aac786adf703fb6c6480bd500cb66950687')
assert.equal(sha(search(base)),sha(game))
const cutoff=src=>new Function('S','roomsAll','ydLootTime38',src.match(/const tLimit = ydLootTime38\(\)[^;]+;/)[0]+'return tLimit')
const old=cutoff(base),now=cutoff(game)
let cases=0
for(const waveTime of [60,120,300])for(let length=1;length<=64;length++)for(const loot of [0,2,4,6,8,10]){
  const args=[{waveTime},{length},()=>loot]
  const bonus=Math.min(15,Math.max(0,length-6))
  assert.ok(Math.abs(now(...args)-(waveTime*(.45+.0125*bonus)+loot))<1e-8)
  assert.ok(Math.abs(now(...args)-old(...args)-.0025*waveTime*bonus)<1e-8)
  cases++
}
console.log('PASS',cases,'search budgets, RC10 unchanged outside exploration',sha(game))
