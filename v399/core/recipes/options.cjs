// V8 source recipe · c399/edges/options.cjs. Compiled with the 398 runtime adapters.
'use strict';
const choices={
 eyes:[["addFear(h, 13 * k * pw * cpow, 'eyes');","addFear(h, (lone?13:10) * k * pw * cpow, 'eyes');"]],
 alarmplate:[["addFear(o, 15 * pw * cpow, 'alarmplate'); setStatus(o, 'slow', 1.5 * lvlDur(it), 'alarmplate');","addFear(o, 10 * pw * cpow, 'alarmplate'); setStatus(o, 'slow', 1 * lvlDur(it), 'alarmplate');"]],
 brand:[["const {h,door}=it.simIncoming;if(bb)","const {h,door}=it.simIncoming;scare(h,4);if(bb)"],["hurt(v,up?16:12);scare(v,6);extra()","hurt(v,up?16:12);scare(v,2);extra()"]],
 grate:[["const hit=new Set();later(.6,now=>{if(now>t+2.2)","const hit=new Set();later(.35,now=>{if(now>t+1.95)"],["if(trait399)later(2.2,","if(trait399)later(1.95,"]],
 hive:[[".some(t=>fl.time>=t+1.2-1e-8)",".some(t=>fl.time>=t+.9-1e-8)"]],
 snare:[["(basePw < 1 ? 3.5 : 5) * lvlDur(it), 'snare'","(basePw < 1 ? 3.5 : 4.25) * lvlDur(it), 'snare'"]],
 chalice:[["case 'chalice':if(a){scare(a,up?12:9);","case 'chalice':if(a){scare(a,up?14:11);"],["hurt(a,(up?16:12)+c399.power('v8_chalice',8));","hurt(a,(up?14:10)+c399.power('v8_chalice',8));"]]
};
module.exports={choices,patch(s,once,ids,conditional=false){
 for(let k of ids)for(let [x,y] of choices[k]){
 if(conditional){
 if(k==='eyes')y=y.replace('lone?13:10','lone||!fl.opt399.edge?13:10');
 if(k==='alarmplate')y=y.replace('10 * pw','(fl.opt399.edge?10:15) * pw').replace('1 * lvlDur','(fl.opt399.edge?1:1.5) * lvlDur');
 if(k==='brand')y=y.replace('scare(h,4);','if(fl.opt399.edge)scare(h,4);').replace('scare(v,2);','scare(v,fl.opt399.edge?2:6);');
 if(k==='grate')y=y.replace('later(.35,','later(fl.opt399.edge?.35:.6,').replace('t+1.95','t+(fl.opt399.edge?1.95:2.2)').replace('later(1.95,','later(fl.opt399.edge?1.95:2.2,');
 if(k==='hive')y=y.replace('t+.9','t+(fl.opt399.edge?.9:1.2)');
 if(k==='snare')y=y.replace(': 4.25',': fl.opt399.edge?4.25:5');
 if(k==='chalice')y=y.replace('up?14:11','(up?12:9)+(fl.opt399.edge?2:0)').replace('up?14:10','(up?16:12)-(fl.opt399.edge?2:0)');
 }
 s=once(s,x,y)
 }
 return s
}}
