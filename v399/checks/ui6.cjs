'use strict'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {run,once}=require('./harness.cjs')
const folder=path.resolve(__dirname,'../out/ui6')
fs.mkdirSync(folder,{recursive:true})
const fixture=fs.readFileSync(path.resolve(__dirname,'fixture.js'),'utf8')
  .replace('rows=5,columns=5','rows=3,columns=3')
  .replace('fl.essence=8000;', 'fl.essence=800;')
  .replace('let z=0;for(const c of cells.values())','let z=0;for(const c of [])')
  .replace('for(const [x,y] of coords)for','for(const [x,y] of [])for')
  .replace('startBuild(true);',"cells.get('2,1').objs.push([19,11,'crate',1]);startBuild(true);")
function boardView(){
 const check=(v,m)=>{if(!v)throw Error(m)}
 const card=document.querySelector('#card'),demo=!!window.YD.demo
 const p=ydReadProfile(demo),groups=ydCareerGroups()
 const levels=PL?['','Łatwe','Średnie','Trudne','Mistrzowskie']:['','Easy','Medium','Hard','Master']
 ydRotateBoards(p)
 for(const period of ['daily','weekly']){
   const ids=period==='daily'?['spikes','march','teeth']:['patience','combo','arrows']
   p[period].slots=ids.map((id,i)=>{const slot=ydNewSlot(p,period,id);slot.progress=i===0?ydSlotGoal(slot,period):0;return slot})
 }
 ydSaveProfile(p,demo)
 const snapshot=()=>JSON.stringify([p.daily,p.weekly,p.coins,p.pending])
 const initial=snapshot()
 ydContracts(card,'daily')
 function validate(row,id){
   const info=boardArt399[id],{group,difficulty,icon}=info
   const rank=row.querySelector('.of-rank'),pic=row.querySelector('.of-career-icon canvas')
   check(row.dataset.contract===id&&!row.dataset.career,id+' row')
   check(groups[group]&&rank.querySelector('small')?.textContent===groups[group],id+' group')
   check(pic?.dataset.source39===icon&&pic.width===32,id+' artwork')
   check(rank.textContent.startsWith(levels[difficulty])&&rank.querySelectorAll('i').length===difficulty,id+' rank')
   check(!/undefined|NaN/.test(row.textContent),id+' metadata')
 }
 const catalog=()=>{
   const ids=[...YD_JOBS.keys()]
   check(ids.length===Object.keys(boardArt399).length,'catalog size')
   for(const kind of ['daily','weekly']){
      card.querySelector('#of-'+kind).click()
      const slots=ids.map(id=>({id,progress:0,done:false,tier:2}))
      const jobs=ydBoard({[kind]:{...p[kind],slots}},kind).quests
      for(const q of jobs)validate(window.uiArticle6(q),q.id)
   }
   card.querySelector('#of-quests').click()
   card.querySelector('#of-group-monsters').click()
   check(card.querySelector('[data-career] .of-rank')&&!card.querySelector('.of-rank small'),'career filter')
   check(initial===snapshot(),'mutated profile')
   return ids.length
 }
 const show=(period,long)=>{
   if(long){
      const ids=['o399_15_d_k_abyssgate','o399_15_d_returngate','hours']
      window.uiLong6=store=>{
         for(const kind of ['daily','weekly']){
            const slots=ids.map(id=>({id,progress:0,done:false,tier:2}))
            store[kind]=ydBoard({[kind]:{...p[kind],slots}},kind)
         }
         store.pending=[{kind:'weekly',period:'weekly:old',id:'spikes',reward:12}]
      }
   }else window.uiLong6=null
   if(card.querySelector('#of-'+period).getAttribute('aria-pressed')==='true')card.querySelector('#of-quests').click()
   card.querySelector('#of-'+period).click()
   const list=card.querySelector('.of-board'),rows=[...list.querySelectorAll('[data-contract]')]
   check(rows.length===3&&!card.querySelector('.of-career-bar,.of-rail,select'),'unexpected controls')
   check(card.querySelector('#of-refresh:disabled')&&!list.querySelector('.of-swap:enabled'),'refresh state')
   check(!!list.querySelector('.vault-week')===(period==='weekly'),'bonus')
   check(!list.querySelector('.of-brief .of-rank'),'summary rank')
   for(const row of rows){
      validate(row,row.dataset.contract)
      const icon=row.querySelector('.of-career-icon').getBoundingClientRect()
      const title=row.querySelector('strong').getBoundingClientRect()
      const rank=row.querySelector('.of-rank').getBoundingClientRect()
      check(icon.width>20&&icon.right<=title.left&&rank.bottom<=title.top+1,'icon or rank overlap '+row.dataset.contract)
      check(row.scrollWidth<=row.clientWidth+1,'overflow '+row.dataset.contract+' '+row.scrollWidth+'/'+row.clientWidth)
   }
   const overflow=list.scrollHeight-list.clientHeight
   check(overflow<2||(long&&getComputedStyle(list).overflowY==='auto'),'inaccessible content '+overflow)
   check(initial===snapshot(),'profile changed')
   return {period,fit:list.dataset.fit,overflow}
 }
 return {catalog,show}
}
function gridView(){
 const touch=matchMedia('(pointer:coarse)').matches
 function scene(type,x=20,y=12,carry=false,pitch=55,z=0){
   if(!carry){dropCarry();selected=type;const tb=TABS.find(t=>t.items.includes(type));if(tb)pickTab(tb.id,type)}
   updateTray();updateHud();resize();setPitchNow(pitch);VIEW.from=VIEW.to=pitch;VIEW.t=1
   S.split=0;SPLIT.k=0;SPLIT.want=false
   cam.s=innerWidth<600?39:65;centerOn(20.5,12.5);wallTick();realNow+=3;wallTick();draw()
   const [sx,sy]=W2S(x+.5,y+.5,z),rect=cv.getBoundingClientRect()
   cv.dispatchEvent(new PointerEvent(touch?'pointerdown':'pointermove',{clientX:rect.left+OX+sx,clientY:rect.top+OY+sy,pointerId:999,pointerType:touch?'touch':'mouse',isPrimary:true,button:touch?0:-1,bubbles:true}))
   const state=()=>JSON.stringify([fl.essence,[...fl.items.keys()],[...fl.objects.keys()],movingKey,movingObj])
   const before=state()
   window.origins6=[];draw()
   check(state()===before,'preview side effect')
   cv.dispatchEvent(new PointerEvent(touch?'pointercancel':'pointerleave',{pointerId:999,pointerType:touch?'touch':'mouse',isPrimary:true}))
   check(prepareV3().gl.getError()===0,'GL')
   return window.origins6
 }
 async function move(){
   selected=null;check(tryPlace('bats',12,12),'place')
   await GHField39.prepare();pickUp(fl.items.get(key(12,12)))
   return scene('bats',20,12,true,30)
 }
 return {scene,move}
}
async function inspect(file,small){
 let html=fs.readFileSync(file,'utf8').replaceAll('\r\n','\n')
 const name=small?'PL-mobile':'EN-pc'
 const shot=(p,id)=>p.screenshot({path:path.join(folder,name+'-'+id+'.png'),type:'png',animations:'disabled'})
 html=once(html,'  function frame(now) {','  function frame(now) {return;')
 html=once(html,'store=ydStore();totals();preview();batch.inert=false;', 'store=ydStore();window.uiLong6?.(store);totals();preview();batch.inert=false;')
 html=once(html,'        list.append(...rows.map(article));','        window.uiArticle6=article;list.append(...rows.map(article));')
 html=once(html,'       socketStuds(q,tint);','       window.origins6?.push({x,y,mode,tint});socketStuds(q,tint);')
 html=once(html,'window.__yatd = new Proxy(yatd,',`window.uiBoard=()=>{window.board6=(${boardView.toString()})();return board6.catalog()};
 window.uiSetup=async()=>{${fixture}
 window.grid6=(${gridView.toString()})();};window.__yatd = new Proxy(yatd,`)
 await run(html,async p=>{
   const n=await p.evaluate(()=>uiBoard())
   await p.evaluate(()=>document.fonts.ready)
   console.log(name,n,'jobs in both periods')
   for(const period of ['daily','weekly']){
      console.log(await p.evaluate(k=>board6.show(k,false),period))
      await shot(p,period)
   }
   const current=p.viewportSize()
   await p.setViewportSize(small?{width:360,height:640}:{width:800,height:450})
   console.log(await p.evaluate(()=>board6.show('weekly',true)))
   await shot(p,'long')
   await p.setViewportSize(current)
   await p.evaluate(()=>uiSetup())
   for(const [type,x,y,z] of [['archer',20,12,0],['web',20,12,0],['powder',19,11,.4],['rune',20,12,0],['loot',20,12,0]]){
     const result=await p.evaluate(([t,x,y,z])=>grid6.scene(t,x,y,false,55,z),[type,x,y,z])
     assert.deepEqual(result,[{x,y,mode:'open',tint:'#fff5ce'}],type)
     if(type==='archer'||type==='web')await shot(p,type)
   }
   assert.deepEqual(await p.evaluate(()=>grid6.scene('web',19,11,false,55,.4)),[],'blocked')
   assert.deepEqual(await p.evaluate(()=>grid6.scene('arrows')),[],'wall')
   assert.deepEqual(await p.evaluate(()=>grid6.scene('dig')),[],'tool')
   assert.deepEqual(await p.evaluate(()=>grid6.move()),[{x:20,y:12,mode:'carry',tint:'#c1beff'}])
   await shot(p,'carry')
 },{gpu:true,init:small?()=>localStorage.setItem('yatd-lang','pl'):()=>localStorage.setItem('yatd-lang','en'),context:{locale:small?'pl-PL':'en-US',viewport:small?{width:411,height:692}:{width:1210,height:755},hasTouch:small,isMobile:small}})
}
;(async()=>{
 for(const small of [true,false])await inspect(process.argv[2]||path.join(__dirname,'../out/game.html'),small)
 console.log('PASS ui6')
})().catch(err=>{console.error(err.stack?.slice(0,1250));process.exitCode=1})
