
'use strict';
const fs=require('fs'),path=require('path');

const {run:probe,once}=require('../checks/harness.cjs');
async function collect(){
 const check=(v,m)=>{if(!v)throw Error(m)};
 const p=ydReadProfile(false), q=YD_CAREER.filter(x=>x.id.startsWith('c_o399')), cards=UPGRADES.filter(u=>u.new399);
 const total=q.reduce((n,x)=>n+x.reward,0),goals=[...YD_JOBS].filter(([id])=>id.startsWith('o399'));
 check(q.length===208&&total===528,'career mismatch '+q.length+'/'+total);
 check(goals.length===120,'weekly pool '+goals.length);
 check(cards.length===43,'cards '+cards.length);
 if(!PL){
   check(UPG.v8Crosswind.name==='Forge Draft','missing English '+UPG.v8Crosswind.name);
   check(YD_JOBS.get('o399_d_hinge').name==='Creak and whistle','English job '+JSON.stringify(YD_JOBS.get('o399_d_hinge')));
 }
 const tests=[];
 for(const n of [0,9,10,29,30,166]){
   const owner={...p,bestWave:10,owned:[...new Set([...YD_KIT,...YD_STOCK.map(v=>v.id).filter(id=>!YD_KIT.includes(id)).slice(0,n)])],daily:null,weekly:null};
   ydRotateBoards(owner,Date.now(),false);
   const ids=[...owner.daily.slots,...owner.weekly.slots].map(x=>x.id);
   check(new Set(ids).size===6,'duplicate slots '+n);
   tests.push({n,ids});
   for(const [id,job] of goals){
     if(n===166)check(ydJobAvailable(job,owner,false),'unavailable '+id);
     const slot=ydNewSlot(owner,'weekly',id),goal=ydSlotGoal(slot,'weekly'),tier=owner.owned.length-YD_KIT.length;
     check(goal===Math.ceil(job.weekly*(tier>=30?1.5:tier>=10?1.25:1)),'goal '+id)
   }
 }
 let count=0;
 for(const u of cards){
   check(u.group==='heart'||u.rar==='l'||u.rar==='c'||u.rar==='r','bad rarity '+u.id);
   const g=ART.cardCanvas(u.id,true,false);
   check(g?.width===172&&g?.height===258,'plate '+u.id);
   const small=ART.cardCanvas(u.id,false,false);
   check(small?.width===172&&small?.height===114,'wide '+u.id);
   if(u.unique)continue;
   const im=new Image();im.src=ART.cardTall(u.id,true);await im.decode();
   check(im.width===172&&im.height===258,'bad animation '+u.id);
   ++count
 }
 for(let i=1;i<=5;i++){
   const im=new Image();im.src=ART.runeTall('cells',i);await im.decode();
   check(im.width===172,'rune '+i);++count
 }
 return {PL,career:q.length,total,periodic:goals.length,cards:cards.length,animations:count,duels:Object.values(ydCombatLines38).flat().filter(x=>x.key.startsWith('399.')).length,tests}
}
(async()=>{
 let html=fs.readFileSync(process.argv[2]||path.join(__dirname,'result.html'),'utf8');
 html=once(html,'  const yatd = { longDoc:','window.testColl399='+collect.toString()+';\n  const yatd = { longDoc:');
 const p=await probe(html,async p=>await p.evaluate(()=>testColl399()),{context:{reducedMotion:'no-preference'},init:process.argv.includes('--en')?()=>localStorage.setItem('yatd-lang','en'):undefined});
 console.log(p.output)
})().catch(err=>{console.error(err.stack?.slice(0,2000));process.exitCode=1});
