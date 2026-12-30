'use strict'
// Test the actual published JS in the supplied HTML. No browser or user save.
// node v399/checks/ui11.cjs v399/out/index.html
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const text=fs.readFileSync(process.argv[2],'utf8')
function part(a,b){
  const i=text.indexOf(a),j=text.indexOf(b,i+a.length)
  assert(i>=0&&j>=0,'missing '+a+' or '+b)
  return text.slice(i,j)
}
let scripts=0
for(const [,tag,code] of text.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/gi)){
  if(tag.includes('type=')&&!tag.includes('javascript'))continue
  new vm.Script(code,{filename:'ui11-'+scripts++})
}
assert(scripts)
function node(tag='',cls='',value=''){
  return {tag,cls,textContent:String(value),kids:[],attrs:{},classList:{add(x){this[x]=true}},
    append(...children){this.kids.push(...children)},prepend(...children){this.kids.unshift(...children)},
    setAttribute(k,v){this.attrs[k]=v},replaceChildren(...a){this.kids=a}}
}
const code=[
  part('function balance399(n,expense=0){','  // 1.26 Ofiara'),
  part('const fmtE = v =>','\n'),part('const preciseEssence = value =>','\n'),
  part('function rrMark39(code,h,by,point11){','  const YD_RAID_WAVES ='),
  part('const ydRaidMaps = waves =>','/* One event belongs'),
  part('function heroIndex11(R,name){','function rrFocus39(R,m){'),
  part('function rrPaint39(slot,w,m,draw,side){'," side.classList.toggle('rr-open'")+'\n}',
  part("function compare11(source,target){","    async function idle(){"),
  part("const NOASK_KEY = ","  function askUnspent()"),
  'function play11(){'+part("const row11=el('label','toggle reminder11')","      game.append(row11)")+'return input}',
  'function openFact(wave,e){const R=wave.raid;'+part('const who=e.focus399?', '        };')+'}',
  'function advice11(last,id,p){const waves=[last],maps=waves,m={advice:{top:[{id,p,wave:last.wave}],rest:[]}},card={classList:{contains:()=>false}};'+part('function openMap(wave,view,selection11={}){','    const mapLink=()=>')+'return tipAction({id,p})[1]()}',
  'function label11(last){'+part('const theft399=last?.raid?.report39?.stolen','    const cause=run.defeatCause')+'return '+part("theft:canTrace11?","      quit:run.daily").trim().slice(6,-1)+'}'
].join('\n')
const noop=()=>{},local=new Map(),ctx={
  tl:noop,sfx:noop,buzz:noop,floatTile:noop,dec:String,el:node,LANG:'pl',L:(p,en)=>ctx.LANG==='pl'?p:en,mmss:String,
  run:{wave:2,oneHeart:true,crystals:1},mods:{},hungerNeed:()=>36,rrLive39:()=>ctx.rec,openModal:m=>{ctx.open=m},
  localStorage:{getItem:k=>local.get(k),setItem:(k,v)=>local.set(k,v),removeItem:k=>local.delete(k)}
}
vm.runInNewContext(code,ctx,{timeout:1500})
function init(fed,purse){
  ctx.fl={phase:'raid',stats:{},rooms:[],items:new Map(),heroes:[],heart:{},fed,score:fed,essence:purse}
  ctx.rec={rows:[],states:[],chains:[],olderBonus:0}
  delete ctx.run.defeatCause;ctx.run.starved=false
}
for(const [fed,purse,short,pay] of [[29.99,6,.01,6],[30,6,null,6],[30.01,6,null,5.99],[35.99,6,null,.01],[36,6,null,0]]){
  init(fed,purse)
  const w={raid:{}}
  ctx.feedHeart();ctx.rrCommit39(w)
  const h=w.raid.report39.heart
  assert.equal(h.short,short);assert.equal(h.fed,fed)
  assert(Math.abs(h.paid-pay)<1e-8)
  assert(Math.abs(ctx.fl.essence-(purse-pay))<1e-8)
  assert.equal(!!ctx.fl.hunger.starved,short!=null)
}
init(9,8)
const old={raid:{},hunger:{need:15,tookPurse:6,fedAmt:9}}
ctx.rrCommit39(old)
assert.equal(old.raid.report39.heart.paid,6)
assert.equal(old.raid.report39.heart.fed,9)
const wave={wave:8,raid:{v:3,heroes:[['Finn'],['Ian']],ev:[],items:[['arrows',2,1]]}}
ctx.run.waves=[wave]
ctx.fl.heroes=[{id:52},{id:18}]
ctx.fl.time=37.1;ctx.rrMark39('c',ctx.fl.heroes[1],null,[3,7])
ctx.fl.time=64.75;ctx.rrMark39('w',ctx.fl.heroes[1],null,[15,2])
ctx.rrCommit39(wave)
const checkMap=()=>{
 const m=ctx.open
 ctx.rrPaint39(node(),wave,m)
 assert.equal(m.wave39,8);assert.equal(m.selected39,1)
 assert.equal(m.focus39.x,3);assert.equal(m.focus39.y,7);assert.equal(m.off.join(','),'0')
 m.wave=9;ctx.rrPaint39(node(),wave,m)
 assert.equal(m.focus39,null);assert.equal(m.selected39,null);assert.equal(m.off.length,0)
}
ctx.openFact(wave,{focus399:true,title:'Ian',x:3,y:7,code:'c'});checkMap()
ctx.advice11(wave,'D1',{});checkMap()
assert.equal(ctx.raidChoice11(wave,'G7',{a:'arrows'}).focus39.x,2)
assert.equal(ctx.raidChoice11(wave,'B2',{}).panel39,undefined)
assert.equal(ctx.raidChoice11(old,'D1',{}).focus39,undefined)
assert.equal(ctx.heroIndex11({heroes:[['Ian'],['Ian']]},'Ian'),-1)
for(const lang of ['pl','en']){
  ctx.LANG=lang
  const label=ctx.label11(wave)
  assert(label.includes('Ian')&&label.includes('37.1')&&!label.includes('64.75'),label)
  const key='yatd-noask-ess'
  local.set(key,'1')
  const box=ctx.play11()
  assert(!box.checked)
  box.checked=true;box.onchange();assert(!local.has(key))
  box.checked=false;box.onchange();assert.equal(local.get(key),'1')
}
const a={coins:node('span','',42),rubies:node('span','',2)},b={coins:node('span','',43),rubies:node('span','',2)}
ctx.compare11(a,b)
assert(a.coins.classList['yc-different11']&&b.coins.classList['yc-different11'])
assert(!a.rubies.classList['yc-different11'])
for(const s of ['mem-history-','if(filled&&!guest391&&ydHistory().length)','Show run','Pokaż wyprawę','Do odbioru','Ready to claim','office-note11','Source · backup','Target · this device',"F.name + (placed[f]?' · '+placed[f]:'')"])assert(text.includes(s),s)
console.log('PASS ui11',JSON.stringify({scripts,accountingCases:6,chronicle:true,advice:true,mapReset:true,theft:true,restoreHints:true,backupDiff:true,languages:['pl','en']}))

