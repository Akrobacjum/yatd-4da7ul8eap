'use strict'
// Chromium checks for the selected E13 economy. Reuse its screen-size probes
// and real campaign fixture. All changes to the game occur in memory only.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {run,once,sha}=require('./harness.cjs')
const {trial}=require('../core/runs-rc.cjs')
const file=process.argv[2]||path.join(__dirname,'../out/game.html')
const src=fs.readFileSync(file,'utf8')
let html=src
const failed=[],records=[]
function scenario(q){
  if(!run.heartXp12)throw Error('Missing campaign marker')
  if(q.legacy)delete run.heartXp12
  const ids=['tithe','glutton','stoneheart','pantry','bloodflow','gluttony','v8Mercy','v8Concord']
  const all=UPGRADES.map(u=>[u.id,u.name,u.text,u.tag])
  const cards=Object.fromEntries(ids.map(k=>[k,[UPG[k].name,UPG[k].tag,UPG[k].text].join(' · ')]))
  const read=f=>{const el=document.createElement('div');f(el,{});return el.textContent}
  if(q.save){
    if(!saveRun('build'))throw Error('Saving failed')
    const expected=run.heartXp12
    if(loadSave(false)?.run?.heartXp12!==expected||!resumeRun(false)||run.heartXp12!==expected)throw Error('Restored economy marker changed')
    dismiss()
  }
  const thresholds=Array.from({length:10},(_,i)=>heartLvAt(i))
  run.deck=q.cards||[];run.stash=[];run.fused=[];run.laws=q.feast?['feast']:[];recomputeMods()
  const text=q.read?{rule:surplusRule(2),guide:guidePayout().textContent,level:TUT_POP.heartLv,
    heart:read(renderHeart),book:read(ydBook),cards:Object.values(cards).join(' | '),law:YD_LAWS.feast.good}:{}
  const hungerK=mods.hungerK
  fl.essence=run.essence=q.purse??50
  startWave();dismiss();run.omens={};run.wave=fl.needFor=q.wave||2;fl.needNow=q.need??30
  if(q.offer)satietyAdd(q.offer,'dhKeeper')
  if(q.drop)gainEssence(null,q.drop,'essDrop')
  if(q.chain){
    const cm=q.mult||1
    const C=fl.chain={g:q.chain/(cm*mods.regen*S.essK),cm,greed:1,prov:0}
    heartLive(q.chain,C)
    if(q.draw){
      if(openEssence392()+1e-8<q.draw)throw Error('fixture cannot pay from Combo')
      payEdit392(q.draw)
      if(q.plus){C.g+=q.plus/(cm*mods.regen*S.essK);heartLive(q.plus,C)}
    }
    ydCreditChain38();payChain();payChain()
  } else {essIn(q.earned,null);fl.score=q.earned}
  paused=false;updateHud()
  const pending=xpPendingUI12(fl.stats),label=$('#h-hlabel').textContent
  if(q.read)Object.assign(text,{label,purse:$('#h-best').textContent,info:read(renderEsencja),playing:read(renderHeart)})
  if(q.finish){finishWave();dismiss()}else{feedHeart();collectTithe()}
  const state=()=>[run.satiety||0,fl.essence,fl.stats.satietyGain||0,fl.stats.xp11credited||0,run.heartLv||0]
  const before=state()
  collectTithe();collectTithe()
  const after=state()
  const gain=fl.stats.xp11credited||0,net=fl.stats.essWave||0
  if(q.read){
    fl.phase='summary'
    const card=document.createElement('section')
    waveBrief(card,card,{})
    text.ledger=card.querySelector('.ws-ledger')?.textContent
    text.details=read(el=>heartLines(el,fl.hunger))
    text.summary=xpSummaryUI12(fl.stats)
  }
  if(q.carry){
    run.wave++;heartLevelCheck('build');heartLevelCheck('build')
    if(run.heartLv!==2||run.heartPicks?.length!==2)throw Error('One gift per wave, excess carries')
  }
  const offer=run.heartPicks?.length?heartOffer()?.ids.length:0
  const modeText={dig:ITEMS.dig.desc,tithe:UPG.tithe.text,stone:UPG.stoneheart.text,glutton:UPG.glutton.text,pantry:UPG.pantry.text,law:YD_LAWS.feast.good}
  return {modeText,before,after,thresholds,pending,label,gain,net,hungerK,offer,language:LANG,text,
    cards:q.read?cards:null,all:q.read?all:null,paid:fl.stats.heartTook||0,
    pantry:run.stacks.pantry||0,income:run.lastIncome||0,satTithe:fl.stats.sat_tithe||0,
    raw:fl.stats.xp11base||0,tithe:fl.stats.essTithe||0}
}
async function displayCase(){
  const settle=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r())))
  run.heartLv=6
  run.satiety=1655
  fl.essence=run.essence=1228
  run.wave=fl.needFor=9
  fl.needNow=343
  fl.fed=343
  fl.phase='raid'
  paused=false
  Object.assign(fl.stats,{xp11gain:1234,xp11credited:0})
  updateHud()
  await settle()
  const issues=[]
  function check(selector,name,limit=1){
    const t=document.querySelector(selector)
    if(!t||!t.getBoundingClientRect().width) {issues.push(name+' hidden');return null}
    const r=t.getBoundingClientRect()
    const excess=t.scrollWidth-t.clientWidth
    if(excess>limit&&t.clientWidth>0)issues.push(name+' overflow +'+excess)
    return {text:t.textContent.slice(0,55),width:Math.round(r.width),scroll:t.scrollWidth,height:Math.round(r.height),size:getComputedStyle(t).fontSize}
  }
  const hud=check('#h-hlabel','HUD'),purse=check('#h-best','purse')
  const h=$('#h-hlabel').getBoundingClientRect(),b=$('#h-hrow .hbar').getBoundingClientRect()
  if(h.right>b.left+1&&h.left<b.right-1&&h.top<b.bottom&&h.bottom>b.top)issues.push('HUD overlaps bar')
  openModal({type:'heart'})
  await settle()
  const heart=check('#card .satbar span','Heart panel')
  if(heart&&heart.height>$('#card .satbar').getBoundingClientRect().height+1)issues.push('Heart panel wraps')
  dismiss()
  fl.phase='summary'
  Object.assign(fl.stats,{essGlut:10,comboSpent392:8,heartTook:14,satietyGain:1234,xp11base:1234,xp11credited:1234})
  run.ydWaveXP=1542
  run.ydLevelBefore=10;run.ydLevelAfter=11
  openModal({type:'wave'})
  await settle()
  const book=check('#card .ws-book','summary'),account=check('#card .profile-xp','account')
  const label=check('#wave-xp12','Heart summary')
  const heights=['#card','.ws-head','.ws-ledger','.ws-total','.ws-heart','.scr-foot'].map(sel=>[sel,Math.round(document.querySelector(sel)?.getBoundingClientRect()?.height||0)])
  check('#card .ws-total','purse summary')
  if(account&&account.height>$('#card .ws-head').getBoundingClientRect().height)issues.push('account heading wraps')
  for(const row of document.querySelectorAll('#card .ws-book>div')){
    const box=row.getBoundingClientRect(),l=row.firstElementChild.getBoundingClientRect(),r=row.lastElementChild.getBoundingClientRect()
    if(row.scrollWidth>row.clientWidth+1||Math.max(l.height,r.height)>box.height+1||l.right>r.left+1)
      issues.push('row overlap '+row.textContent.slice(0,60))
  }
  dismiss()
  return {hud,purse,heart,book,account,label,heights,issues}
}
const prepare=trial.toString().split('  const common=')[0]+'const tested=('+scenario.toString()+')(opts.q); window.viewE13='+displayCase.toString()+';return tested}'
html=once(html,'  function frame(now) {','  function frame(now) {return;')
html=once(html,'  const yatd = { longDoc:','window.words13='+prepare+';\n  const yatd = { longDoc:')
html=once(html,'const LANG = (() => {','const LANG = window.name==="uiEN"?"en":(() => {')
const cases={
 first:{save:true,read:true,wave:1,need:0,earned:65},
 second:{read:true,earned:65},
 tithe:{cards:['tithe'],earned:150},
 stone:{cards:['stoneheart'],earned:150},
 shortfall:{cards:['stoneheart'],earned:10},
 glutton:{cards:['glutton'],earned:150},
 combination:{cards:['glutton','tithe','stoneheart'],earned:150},
 feast:{cards:['tithe'],earned:150,feast:true},
 store:{cards:['gluttony'],earned:150},
 other:{cards:['tithe'],earned:30,offer:13,drop:11},
 bloodstream:{cards:['bloodflow'],chain:150,mult:2},
 noHunger:{cards:['bloodflow','gluttony'],wave:1,need:0,chain:65,mult:2},
 draw:{cards:['tithe'],purse:0,chain:80,draw:30,need:100,plus:90},
 pantryBelow:{cards:['pantry'],earned:49,need:40,finish:true},
 pantryAt:{cards:['pantry'],earned:50,need:40,finish:true},
 pantryBoost:{cards:['pantry','tithe'],earned:49,need:40,finish:true},
 carry:{carry:true,earned:2030},
 legacy:{legacy:true,save:true,earned:150}
}
const close=(v,n,key)=>{if(!Number.isFinite(v)||Math.abs(v-n)>1e-6)failed.push([key,v,n])}
const forbidden=/\b(?:XP|EXP|Satiety|Nasyceni[a-z]*)\b/
function check(lang,k,q,d){
 const key=lang+' '+k+' ',has=c=>q.cards?.includes(c)
 assert.equal(d.language,lang)
 assert.deepEqual(d.before,d.after,key+'duplicate settlement')
 assert.deepEqual(d.thresholds,q.legacy?[0,40,105,195,315,465,645,855,1085,1315]:[0,100,240,430,670,960,1300,1690,2080,2470])
 const need=q.need??30,earned=q.earned??q.chain+(q.plus||0),base=Math.max(0,earned-need)*(has('gluttony')&&need?1.25:1)
 const tithe=q.legacy ? .4*Math.max(0,base-53) : 0,net=base-(q.legacy ? .9*Math.max(0,base-53) : 0)
 const gain=q.legacy?0:base*(has('tithe')?1.15:1)*(has('glutton')?2:1)*(has('stoneheart') ? .75 : 1)*(q.feast?1.4:1)
 const paid=Math.max(0,need-earned)*(has('stoneheart') ? .75 : 1),sat=gain+tithe+(q.offer||0)+(has('bloodflow')&&need?3:0)
 const level=Number(sat>=d.thresholds[1])
 for(const [name,target] of Object.entries({gain,net,paid,tithe,pending:gain,hungerK:1.2*(has('glutton')?1.2:1)*(q.feast?1.08:1),offer:level?(has('tithe')?4:3):0,
     pantry:has('pantry')&&gain>=.25*need?1:0,satTithe:gain+tithe}))close(d[name],target,key+name)
 close(d.after[0],sat,key+'Heart')
 close(d.after[1],(q.purse??50)+(q.drop||0)+net-paid-(q.draw||0)+(q.finish?d.income:0),key+'purse')
 close(d.after[4],level,key+'level')
 if(!q.legacy)close(d.raw,base,key+'combat surplus')
 if(q.draw&&!d.label.includes('+'+Math.floor(gain)+' E'))failed.push([key,'Combo HUD',d.label])
 const oldTerm=lang==='pl'?/Danin[aęy]/:/\bTithe\b/
 if(!d.modeText.dig.includes(q.legacy?'8 E':'10 E'))failed.push([key,'dig',d.modeText.dig])
 for(const [name,v] of Object.entries(d.modeText))if(name!=='dig'&&oldTerm.test(v)!==Boolean(q.legacy))failed.push([key,'stale rules',name,v])
 if(q.read){
   for(const [name,v] of Object.entries(d.text))if(!v||forbidden.test(v))failed.push([key,name,String(v).slice(0,130)])
   for(const [id,...fields] of d.all)if(forbidden.test(fields.join(' ')))failed.push([key,'card terminology',id])
   if(!d.label.includes('+'+gain+' E'))failed.push([key,'HUD',d.label])
   if(!d.text.law.includes('40%')||!d.text.law.includes(lang==='pl'?'Esencji Serca':'Heart Essence'))failed.push([key,'Feast law',d.text.law])
   if(!d.text.ledger.includes(lang==='pl'?'Esencja Serca':'Heart Essence'))failed.push([key,'summary'])
   if(!d.text.heart.includes('1690')||!d.text.heart.includes('390 E'))failed.push([key,'thresholds'])
   const localized=lang==='pl'?['Dziesięcina','Głodomór','Kamienny Gloomheart','Spiżarnia','Krwiobieg','Obżarstwo']:['Greater Tithe','Glutton','Stone Gloomheart','Pantry','Bloodstream','Gluttony']
   for(const [i,t] of localized.entries())if(!Object.values(d.cards)[i].includes(t))failed.push([key,'card translation',t,Object.values(d.cards)[i]])
   for(const [id,part] of Object.entries({tithe:'15%',glutton:'20%',stoneheart:'75%',pantry:'+10',bloodflow:'×2',gluttony:'25%'}))if(!d.cards[id].includes(part))failed.push([key,id,part])
 }
}
// Exclude comments and opaque assets. The live checks also sample all
// localized card names, tags and descriptions after their translation.
const staticBlocked=/(?<![A-Za-z0-9+/_-])(?:XP|EXP|Nasyceni[a-z]*|Satiety)(?![A-Za-z0-9+/_-])/
for(const l of src.replace(/<style[^>]*>[\s\S]*?<\/style>/gi,'').split('\n')){
 if(l.length>200000)continue
 const m=staticBlocked.exec(l)
 if(m&&!l.slice(0,m.index).includes('//')&&!l.slice(0,m.index).includes('/*'))failed.push(['stale terms',l.slice(Math.max(0,m.index-30),m.index+25)])
}
for(const label of ['Postęp konta','Account progress','Punkty sezonowe','Season points','Esencja w sakiewce','Essence in purse'])assert.ok(src.includes(label),label)
run(html,async p=>{
 for(const lang of ['pl','en']){
   if(lang==='en'){
     await p.evaluate(()=>{window.name='uiEN'})
     await p.reload({waitUntil:'domcontentloaded'});await p.waitForSelector('#yd-start:enabled')
   }
   const data={}
   for(const [k,q] of Object.entries(cases)){
     const d=await p.evaluate(q=>words13({q,version:399,seed:456}),q)
     if(process.env.DEBUG_ESSENCE)console.log(lang,k,JSON.stringify({...d,text:undefined,cards:undefined,all:undefined}))
     check(lang,k,q,d);data[k]=d
   }
   close(data.pantryAt.income-data.pantryBelow.income,2,lang+' Pantry income')
   const widths=[]
   for(const [width,height] of [[1440,900],[800,450],[640,340],[568,320],[390,840],[360,740],[320,568]]){
     await p.setViewportSize({width,height})
     await p.evaluate(()=>document.fonts.ready.then(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true))))))
     await p.evaluate(()=>words13({q:{earned:35},version:399,seed:456}))
     const view=await p.evaluate(()=>viewE13())
     if(view.issues.length)failed.push([lang,width,height,view.issues])
     widths.push(width+'x'+height)
   }
   records.push({lang,scenarios:Object.keys(data).length,localizedCards:data.first.all.length,hud:[data.first.label,data.second.label],widths})
 }
}).then(({browser})=>{
 console.log(JSON.stringify({file:path.basename(file),sha256:sha(src),browser,records,failed}))
 assert.deepEqual(failed,[]);process.exit(0)
}).catch(e=>{console.error(e.stack.slice(0,1800));process.exit(1)})
