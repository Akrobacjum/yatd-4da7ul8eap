'use strict'
// Condition on both strategies reaching wave 7 on the same board. Also
// count survival from the start to avoid selecting only strong survivors.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const root=path.resolve(process.argv[2]||path.join(__dirname,'../out/rc8/validation'))
const dest=path.resolve(process.argv[3]||path.join(root,'wave8.json'))
const round=x=>+x.toFixed(3)
const key=x=>[x.seed,x.family].join('/')
const output={}
const read=file=>JSON.parse(fs.readFileSync(path.join(root,file),'utf8')).results
const count=(a,f)=>a.reduce((s,x)=>s+Number(f(x)),0)
function summary(a){
 const all=a.map(t=>t.history[6])
 const money=all.map(t=>t.wallet-t.reserveLeft)
 const n=a.length,total=count(all,t=>t.earned),cost=count(money,t=>t)
 return {n,passed:count(a,t=>t.held>=7),won:count(a,t=>t.won),
  hunger:count(all,t=>t.reason==='hunger'),theft:count(all,t=>t.reason==='theft'),
  wallet:n?round(count(all,t=>t.wallet)/n):null,greed:n?round(count(all,t=>t.greed)/n):null,return:cost?round(total/cost):null}
}
for(const v of ['398','RC7','RC8']){
 const base=read('fresh-'+v+'.json'),shop=read('shop-'+v+'.json')
 const out=output[v]={}
 for(const [k,a] of Object.entries({fresh:base,shop,all:[...base,...shop]})){
    const mixed=a.filter(t=>t.mode!=='family'),only=a.filter(t=>t.mode==='family')
    const m=new Map(only.map(t=>[key(t),t]))
    const pairs=mixed.map(t=>[m.get(key(t)),t])
    for(const [x,y] of pairs)assert.equal(x.shape,y.shape)
    const both=pairs.filter(p=>p.every(t=>t.reached>=7))
    out[k]={starts:[only,mixed].map(rows=>Array.from({length:10},(_,i)=>count(rows,t=>t.reached>i))),
      reached:[only,mixed].map(rows=>summary(rows.filter(t=>t.reached>=7))),
      both:[0,1].map(i=>summary(both.map(p=>p[i]))),
      pairedResults:[0,1,2,3].map(z=>count(both,([x,y])=>2*Number(x.held>=7)+Number(y.held>=7)===z))}
 }
 console.log(v,out.all.starts,out.all.both,out.all.pairedResults)
}
assert.deepEqual(output.RC7.all.starts.map(t=>t.slice(0,7)),output.RC8.all.starts.map(t=>t.slice(0,7)))
fs.writeFileSync(dest,JSON.stringify(output,null,2))
