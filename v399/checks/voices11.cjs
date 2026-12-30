'use strict'
const fs=require('fs'),assert=require('node:assert/strict')
const code=fs.readFileSync(process.argv[2]||'v399/out/game.html','utf8')
function extract(a,b){const x=code.indexOf(a),y=code.indexOf(b,x);assert(x>0&&y>x);return code.slice(x,y)}
const mock=()=>false,PL=true,MONSTERS={},ydCombatLines38={},DEN_BODY={},run={wave:1},fl={time:1,gateOpen:true,breath38:0},HEROES={warrior:true,thief:true},ydVariety38=()=>1,hushAt=mock,caged=mock,denHeroName=h=>h.type,heroes=['warrior','thief'].map(type=>({type,hp:100,room:1})),alive=()=>heroes
const scenes=[],ydScene38=q=>{scenes.push(q);return true},timePair39={get:x=>x}
const chatter=eval(extract('const chatter399=(function voices399(rows)','function ydCombatPair38(')+'\nchatter399')
const cases={
 bellows:'transfer',leeches:'secondWet',hive:'warning',press:'warning',grate:'warning',
 threshold:'effect',maw:'effect',scale:'effect',harpoon:'effect',stocks:'effect',brand:'effect',wick:'effect',
 ampoule:'effect',still:'effect',knocker:'fear',censer:'fear',briar:'effect',sling:'effect',inkwell:'effect',
 chalice:'theft',purse:'effect',forgery:'effect',k_burrow:'enter',k_kiln:'enter',k_vivarium:'enter',k_court:'enter',
 r_ash:'shortRange',r_vertigo:'effect'
}
let rejected=0
for(const [id,event] of Object.entries(cases)){
 const h=heroes[0],info={multiple:true,charged:true,items:1}
 const no=(name,meta={})=>{
   const n=scenes.length;chatter.cue(id,h,name,meta)
   assert.equal(scenes.length,n,id+'/'+name);assert(!(fl.v8Tried399?.[id]>fl.time));rejected++
 }
 no('hit')
 if(event!=='enter')no('enter')
 if(['scale','sling','leeches','bellows','hive','press','grate','chalice'].includes(id))no('effect')
 if(id==='brand')no('effect',{returned:true})
 if(id==='inkwell')no('effect',{drank:true})
 for(const step of ['first','again']){
   chatter.cue(id,h,event,info)
   assert.equal(scenes.at(-1)?.key,'399.'+id+'.'+step)
   const n=scenes.length;chatter.cue(id,h,event,info);assert.equal(scenes.length,n)
   fl.time+=10
 }
}
assert.equal(scenes.length,56)
for(const [i,event] of ['enter','inspect','return'].entries()){
 chatter.cue('k_burrow',heroes[0],event)
 assert.equal(scenes.at(-1).key,'399.s15.k_burrow.'+[278,287,294][i]);fl.time+=10
}
for(const token of ["chatter399.cue('leeches',h,'secondWet')","chatter399.cue('bellows',v,'transfer')","chatter399.cue('bellows',h,'transfer')","chatter399.cue('chalice',a,'theft')","chatter399.cue('hive',h,'warning')","chatter399.cue('r_ash',h,'shortRange')"])assert(code.includes(token),token)
console.log('PASS',56,'primary scenes,',rejected,'negative triggers, room entry, inspection and return')
