
'use strict';
const fs=require('node:fs'),path=require('node:path');
const src=process.argv.slice(2);
if(!src.length&&fs.existsSync(path.join(__dirname,'marginal.jsonl')))src.push(path.join(__dirname,'marginal.jsonl'));
const runs=(src.length?src:[3,6,9].map(n=>path.join(__dirname,'final'+n+'.jsonl'))).flatMap(name=>fs.readFileSync(name,'utf8').trim().split('\n').filter(Boolean).map(s=>JSON.parse(s)));
const rows=runs.flatMap(r=>r.rows),ok=rows.filter(q=>q.done&&runs.find(r=>r.seed===q.seed).controls[q.hall].done);
const types=[...new Set(ok.map(r=>r.t))],round=x=>Number(x.toFixed(3)),mean=(a,key)=>a.length?round(a.reduce((s,q)=>s+(typeof key==='function'?key(q):Number(q[key])),0)/a.length):'';
const stats=(a)=>({n:a.length,entered:a.filter(q=>q.entered).length,held:a.filter(q=>q.held).length,gross:mean(a,'gross'),perE:mean(a,'perE'),fee:mean(a,'fee'),net:mean(a,'net')});
const summary={controls:runs.reduce((n,r)=>n+Object.keys(r.controls).length,0),attempts:rows.length,rejected:rows.length-ok.length,count:runs.reduce((n,r)=>n+r.rows.length+2*Object.keys(r.controls).length,0),completed:ok.length,coverage:types.length,waves:runs.map(r=>({wave:r.wave,seed:r.seed,controls:Object.keys(r.controls).length,core:r.core,skips:r.skips,...stats(r.rows.filter(q=>q.done&&r.controls[q.hall].done))})),levels:{}};
for(const l of ['I','II','A','B'])for(const kind of ['plain','hall']){
 const a=ok.filter(q=>q.level===l&&(q.hall==='plain')===(kind==='plain'));
 summary.levels[l+'/'+kind]=stats(a)
}
const compared=[];
for(const t of types){
 const all=ok.filter(q=>q.t===t);
 for(const key of ['plain','hall']){
   const list=all.filter(q=>(q.hall==='plain')===(key==='plain'));
   if(!list.length)continue;
   const byLevel={};
   for(const l of ['I','II','A','B']){
     const a=list.filter(q=>q.level===l);
     if(!a.length)continue;
     const cost=[...new Set(a.map(q=>q.cost))];
     if(cost.length>1)throw Error('varying price '+t+' '+l+': '+cost);
     byLevel[l]={...stats(a),cost:cost[0]}
   }
   for(const seed of new Set(all.map(q=>q.seed))){
     const a=all.filter(q=>q.seed===seed);
     if(new Set(a.map(q=>q.x+'/'+q.y)).size>1)throw Error('changed placement '+seed+' '+t);
   }
   compared.push({id:t,family:list[0].family,kind:key,hall:list[0].hall,slot:list[0].slot,hallCost:list[0].roomCost,count:list.length,...stats(list),byLevel});
 }
}
const ranking=[...types].map(t=>({t,...stats(ok.filter(q=>q.t===t))})).sort((a,b)=>b.perE-a.perE);
summary.top=ranking.slice(0,5);summary.low=ranking.slice(-5);console.log(JSON.stringify(summary));
const dest=path.join(__dirname,'marginal-report.json');fs.writeFileSync(dest,JSON.stringify({summary,ranking,compared},null,2));
const fields=['wave','seed','family','t','level','hall','slot','x','y','cover','cost','roomCost','base','score','gross','perE','entered','held','loss','starved','fee','purse','net','done'];
fs.writeFileSync(path.join(__dirname,'marginal-report.csv'),fields.join(',')+',eligible'+'\n'+rows.map(q=>fields.map(k=>q[k]).join(',')+','+ok.includes(q)).join('\n')+'\n')
