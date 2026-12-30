'use strict'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {run,once}=require('./harness.cjs')
const folder=path.resolve(__dirname,'../out/ui7')
fs.mkdirSync(folder,{recursive:true})
const tabs=['daily','weekly','quests']
function setup(){
 const card=document.querySelector('#card'),demo=!!window.YD.demo
 const p=ydReadProfile(demo)
 Date.now=()=>Date.UTC(2031,3,2,14,32,8)
 ydRotateBoards(p)
 for(const period of ['daily','weekly']){
   const ids=period==='daily'?['spikes','march','teeth']:['patience','combo','arrows']
   p[period].slots=ids.map((id,i)=>{const slot=ydNewSlot(p,period,id);slot.progress=i===0?ydSlotGoal(slot,period):Math.floor(ydSlotGoal(slot,period)*.42);return slot})
 }
 p.coins=428;p.earnedRubies=7
 ydSaveProfile(p,demo)
 ydContracts(card,'daily')
 const get=s=>card.querySelector(s),check=(v,m)=>{if(!v)throw Error(m)}
 function open(period){
   if(get('#of-'+period).getAttribute('aria-pressed')==='true')get(period==='quests'?'#of-daily':'#of-quests').click()
   get('#of-'+period).click()
 }
 function long(){
   // An older receipt plus three long localized jobs and the large weekly
   // hours counter. The snapshot hook does not alter the actual profile.
   window.ui7Long=store=>{
      const ids=['o399_15_d_k_abyssgate','o399_15_d_returngate','hours']
      for(const kind of ['daily','weekly']){
         const slots=ids.map(id=>({id,progress:0,done:false,tier:2}))
         store[kind]=ydBoard({[kind]:{...p[kind],slots}},kind)
      }
      store.pending=[{kind:'weekly',period:'weekly:old',id:'spikes',reward:12}]
   }
 }
 function measure(period,stress=false){
   open(period)
   const list=get('.of-scroll'),jobs=[...list.querySelectorAll('[data-contract],[data-career]')].slice(0,3)
   const box=n=>{const b=n.getBoundingClientRect();return [b.x,b.y,b.width,b.height].map(Math.round)}
   const matches=(a,b)=>a&&b&&a.getBoundingClientRect().right<=b.getBoundingClientRect().left+1
   const header=get('.of-set,.of-categories'),actions=get('.of-renewal,.of-career-bar')
   check(jobs.length===3&&get('.of-page'),'job count')
   check(getComputedStyle(list).overflowY==='auto','scrollable list')
   check(list.scrollWidth<=list.clientWidth+1&&actions.scrollWidth<=actions.clientWidth+1,'horizontal overflow')
   if(period==='quests'){
      check(get('.of-rail')&&get('#of-level')&&get('#of-state')&&!get('.of-set'),'career filters')
   }else{
      check(!get('.of-rail,.of-career-bar,select'),'filters on timed jobs')
      check(get('#of-refresh:disabled')&&!list.querySelector('.of-swap:enabled'),'refresh state')
      check(!!get('.vault-week')===(period==='weekly')&&!list.querySelector('.vault-week'),'bonus header')
      check(header.scrollHeight<=header.clientHeight+1&&header.scrollWidth<=header.clientWidth+1,'header overflow')
      check(get('.of-countdown strong').textContent.includes('09:27:52'),'expiry')
      check(header.querySelectorAll('.complete').length===(stress?0:1),'completed count')
      if(!stress)check(list.scrollHeight<=list.clientHeight+1,'all three visible')
   }
   for(const job of jobs){
      const icon=job.querySelector('.of-career-icon'),rank=job.querySelector('.of-rank'),title=job.querySelector('strong')
      check(job.scrollWidth<=job.clientWidth+1,'row overflow '+title.textContent)
      check(matches(icon,rank)&&matches(icon,title)&&matches(title,title.nextElementSibling),'title overlaps')
   }
   const grid=[get('.of-periods'),header,actions,get('#of-page-help'),list,get('#of-claim-all')].map(box)
   if(!stress)for(const job of jobs)grid.push(...[job,job.querySelector('.of-career-icon'),job.querySelector('.of-rank'),job.querySelector('.of-strip')].map(box))
   const last=jobs.at(-1),start=box(header)
   list.scrollTop=list.scrollHeight
   check(stress&&period==='quests'||last.getBoundingClientRect().bottom<=list.getBoundingClientRect().bottom+1,'last row unreachable')
   check(String(box(header))===String(start),'header scrolled')
   list.scrollTop=0
   return grid
 }
 function ready(){
    window.ui7Long=null
    for(const slot of p.weekly.slots)slot.progress=ydSlotGoal(slot,'weekly')
    ydSaveProfile(p,demo)
    open('weekly')
    check(get('.vault-week .of-claim:enabled')&&get('.of-set').textContent.includes('3/3'),'missing weekly bonus')
    check(get('.of-set').scrollHeight<=get('.of-set').clientHeight+1,'ready header clipped')
 }
 function claim(){
    get('.vault-week .of-claim:enabled').click()
    check(p.earnedRubies===8&&p.coins===428,'weekly bonus')
    open('weekly')
    check(!get('.vault-week .of-claim')&&get('.vault-week.of-done'),'duplicate bonus')
    get('[data-contract="patience"] .of-claim:enabled').click()
    check(p.coins===440,'weekly payment')
    open('daily')
    get('[data-contract="spikes"] .of-claim:enabled').click()
    check(p.coins===444,'daily payment')
    get('#of-claim-all').click()
    check(p.coins===471&&p.earnedRubies===8,'remaining payments')
 }
 return {open,long,measure,ready,claim}
}
async function inspect(html,small,lang,baseline=false){
 const name=(baseline?'before-':'')+lang+'-'+(small?'mobile':'pc')
 const viewport=small?{width:411,height:692}:{width:1210,height:755}
 await run(html,async p=>{
   await p.evaluate(()=>{window.board7=uiSetup7()})
   await p.evaluate(()=>document.fonts.ready)
   const results=[],shots=[]
   for(const period of tabs){
      results.push(await p.evaluate(([k,base])=>base?board7.open(k):board7.measure(k),[period,baseline]))
      shots.push((await p.locator('.of-contracts').screenshot({type:'png',animations:'disabled'})).toString('base64'))
   }
   if(!baseline){
      function same(a,b){
         assert.equal(a.length,b.length)
         for(const [i,row] of a.entries())assert(row.every((v,j)=>Math.abs(v-b[i][j])<=1),name+' section '+i+' '+row+' / '+b[i])
      }
      same(results[0],results[1]);same(results[0],results[2])
      console.log(name,'list',results[0][4],'rows',results[0][6],results[0][10],results[0][14])
      await p.evaluate(()=>board7.long())
      for(const [width,height] of small?[[360,640],[320,568]]:[[800,450],[640,360]]){
         await p.setViewportSize({width,height})
         const stress=[]
         for(const period of tabs)stress.push(await p.evaluate(k=>board7.measure(k,true),period))
         same(stress[0],stress[1]);same(stress[0],stress[2])
      }
      await p.evaluate(()=>board7.ready())
      await p.locator('.of-contracts').screenshot({path:path.join(folder,name+'-ready.png'),animations:'disabled'})
      await p.evaluate(()=>board7.claim())
   }
   // Present the native screenshots side by side, with no scaling.
   await p.setViewportSize({width:small?1300:2220,height:940})
   await p.setContent('<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><style>body{display:grid;grid-auto-flow:column;align-items:start;gap:12px;padding:12px;margin:0;background:#0a090f;width:max-content}</style>'+shots.map(s=>'<img src="data:image/png;base64,'+s+'">').join(''))
   await p.locator('body').screenshot({path:path.join(folder,name+'.png')})
 },{gpu:true,init:lang==='PL'?()=>localStorage.setItem('yatd-lang','pl'):()=>localStorage.setItem('yatd-lang','en'),context:{locale:lang==='PL'?'pl-PL':'en-US',viewport,hasTouch:small,isMobile:small,reducedMotion:'reduce'}})
}
async function test(file,baseline){
 let html=fs.readFileSync(file,'utf8').replaceAll('\r\n','\n')
 html=once(html,'  function frame(now) {','  function frame(now) {return;')
 html=once(html,'store=ydStore();totals();preview();batch.inert=false;', 'store=ydStore();window.ui7Long?.(store);totals();preview();batch.inert=false;')
 html=once(html,'window.__yatd = new Proxy(yatd,','window.uiSetup7='+setup.toString()+';\n window.__yatd = new Proxy(yatd,')
 for(const [small,lang] of [[true,'PL'],[false,'EN'],[false,'PL'],[true,'EN']])await inspect(html,small,lang,baseline)
}
;(async()=>{
 const [file=path.join(__dirname,'../out/game.html'),before]=process.argv.slice(2)
 if(before)await test(before,true)
 await test(file,false)
 console.log('PASS ui7')
})().catch(err=>{console.error(err.stack?.slice(0,1250));process.exitCode=1})
