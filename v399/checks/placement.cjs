
'use strict'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {run,once,sha}=require('./harness.cjs')
const folder=path.resolve(__dirname,'../out/grid2')
fs.mkdirSync(folder,{recursive:true})
const fixture=fs.readFileSync(path.resolve(__dirname,'fixture.js'),'utf8')
  .replace('rows=5,columns=5','rows=3,columns=3')
  .replace('fl.essence=8000;', 'fl.essence=800;')
  .replace('let z=0;for(const c of cells.values())','let z=0;for(const c of [])')
  .replace('for(const [x,y] of coords)for','for(const [x,y] of [])for')
  .replace('startBuild(true);',`cells.get('2,1').objs.push([19,11,'crate',1]);startBuild(true);`)
function testView(){
 const row=fl.rooms[roomOf(20,12)]
 const aim=(x,y,z,kind='mouse')=>{
   const [sx,sy]=z==='wall'?globalThis.Mount39.spot({fl,WW,WH,WA:wallSetup(),FLOOR},x,y,'arrows',W2S).point:W2S(x+.5,y+.5,z)
   const rect=cv.getBoundingClientRect()
   cv.dispatchEvent(new PointerEvent(kind==='touch'?'pointerdown':'pointermove',{clientX:rect.left+OX+sx,clientY:rect.top+OY+sy,pointerId:999,pointerType:kind,isPrimary:true,button:kind==='touch'?0:-1,bubbles:true}))
   return [sx,sy]
 }
 const clear=()=>{cv.dispatchEvent(new PointerEvent('pointercancel',{pointerId:999,pointerType:'touch',isPrimary:true}))}
 const camera=(pitch,x=20.5,y=12.5)=>{
   setPitchNow(pitch);VIEW.from=VIEW.to=pitch;VIEW.t=1
   S.split=0;SPLIT.k=0;SPLIT.want=false
   cam.s=innerWidth<600?39:65;centerOn(x,y);wallTick();realNow+=3;wallTick()
 }
 const same=()=>JSON.stringify([run.wave,fl.phase,fl.essence,[...fl.items.keys()],[...fl.objects.keys()],row.id,run.layout.cells.get('2,1').objs])
 const scene=({type,x=20,y=12,z=0,pitch=55,kind='mouse',carry=false,split=false})=>{
   clear()
   if(!carry){dropCarry();selected=type||null;const tb=TABS.find(t=>t.items.includes(type));if(tb)pickTab(tb.id,type)}
   updateTray();updateHud();resize();camera(pitch)
   if(split){
      S.split=1;SPLIT.k=1;SPLIT.ang=.333;SPLIT.want=true
      SPLIT.gid=new Map(fl.heroes.map((a,i)=>[a.id,i%2]))
      SPLIT.polys=splitPolys(SPLIT.ang);SPLIT.fullPolys=splitPolys(SPLIT.ang,true)
      SPLIT.cams=[0,1].map(n=>({...cam,ax:0,ay:0,wx:(cam.ox+n*60)/cam.s,wy:cam.oy/cam.s}))
      check(splitViews()?.length===2,'split')
   }
   draw()
   const current=same(),ptr=aim(x,y,z,kind)
   window.gridHits=[]
   draw()
   const hits=window.gridHits
   if(kind==='touch')clear()
   check(current===same(),'preview changed state')
   check(prepareV3().gl.getError()===0,'GL')
   const tags=GHField39.world3().map.signs.flatMap(s=>s.rows[0].map(r=>r[0]))
   return {type,phase:fl.phase,edit:editing(),pitch,hits,ptr,tags,src:movingKey||movingObj,slot:slotOf(x,y)}
 }
 const legal=(type,slot,x,y)=>{
   if(canPlace(type,x,y))return {type,x,y}
   for(let v=8;v<=17;v++)for(let u=17;u<=23;u++)if(slotOf(u,v)===slot&&canPlace(type,u,v))return {type,x:u,y:v}
   throw Error('missing target '+type+' '+slot)
 }
 const events=[]
 const test=(label,p,expect)=>{
    const view=scene(p),h=view.hits
    check((h.length>0)===!!expect,'visibility '+label+' '+JSON.stringify(view))
    if(expect){
       check(h.length===1&&h[0].x===p.x&&h[0].y===p.y,'projected '+label+' '+JSON.stringify(view))
       check(h[0].tiles.length>=expect,'extent '+label+' '+JSON.stringify(view))
    }
    events.push({label,phase:fl.phase,n:h[0]?.tiles.length||0})
 }
 return {
    scene,
    catalog(){
       clear();dropCarry();camera(55)
       const coverage={}
       for(const [type,def] of Object.entries(ITEMS)){
          if(!(ACTIVE[type]||BUILDINGS[type]||isLoot(type)))continue
          if(def.slot==='wall'){
             const {x,y}=legal(type,'wall',20,15)
             selected=type
             const hand=WallGrid39.hand()
             coverage[type]=WallGrid39.reach(hand,x,y,WallGrid39.state(hand,x,y)).length
             check(coverage[type]>0,'wall reach '+type)
             continue
          }
          const mount=def.slot==='object'
          const {x,y}=legal(type,def.slot,mount?19:20,mount?11:12)
          selected=type
          const res=WallGrid39.groundReach399(...W2S(x+.5,y+.5,mount?.4:0))
          coverage[type]=res?.tiles.length||0
          check(res?.x===x&&res?.y===y&&coverage[type]>0,'catalog target '+[type,def.slot,x,y,coverage[type]])
       }
       selected=null
       return coverage
    },
    fields(){
       test('web touch',{type:'web',x:20,y:12,kind:'touch'},9)
       test('arrows wall',{...legal('arrows','wall',20,15),z:'wall'},1)
       for(const pitch of [30,43,55]){
          for(const [type,span] of [['goblin',9],['archer',18],['salamander',12],['rune',20],['loot',15],['spikes',1]]){
             test(type+' '+pitch,{type,pitch,x:20,y:12},span)
          }
       }
       test('powder',{type:'powder',x:19,y:11,z:.4},6)
       test('blocking support',{type:'web',x:19,y:11,z:.4},0)
       test('door',legal('creak','door',17,12),2)
       test('bare crate',{type:'crate',x:20,y:12},0)
       test('tool',{type:'dig',x:20,y:12},0)
       const before=fl.essence;fl.essence=0;test('too expensive',{type:'web',x:20,y:12},0);fl.essence=before
       return events
    },
    async moving(){
       clear();selected=null
       check(tryPlace('bats',12,12),'place bats')
       const src=fl.items.get(key(12,12))
       src.lvl=3;src.branch='A';src.gx=12.5;src.gy=12.5
       await GHField39.prepare();pickUp(src)
       test('carry bats III A',{type:'bats',x:20,y:12,carry:true},20)
       dropCarry();check(tryPlace('powder',19,11),'place powder')
       await GHField39.prepare();pickUpObj(fl.objects.get(key(19,11)))
       test('move support with powder',{type:'powder',x:20,y:12,carry:true},6)
       return events.slice(-2)
    },
    async workshop(){
       clear();dropCarry();selected=null
       startWave();dismiss();paused=false
       for(let j=0;j<360&&fl.heroes.length<2;j++){realNow+=1/60;speechClock+=1/60;advance399(1/60);dismiss()}
       paused=true;setTrayOpen(true,true);trayTick(2,2);resize();await GHField39.prepare()
       check(raidWorkshop(),'not in workshop')
       test('web paused',{type:'web',x:20,y:12,pitch:55},9)
       test('drummer paused',{type:'drummer',x:20,y:12,pitch:30},8)
       test('split view',{type:'web',x:19,y:13,pitch:55,split:true},9)
       const obj=fl.items.get(key(19,11))
       pickUp(obj)
       test('blocked object slot',{type:'powder',x:20,y:12,carry:true},0)
       dropCarry()
       return events.slice(-4)
    }
 }
}
async function inspect(file,baseline,small){
 let html=fs.readFileSync(file,'utf8')
 const hash=sha(html),name=(baseline?'before':'after')+(small?'-mobile':'-pc')
 const shot=(p,id)=>p.screenshot({path:path.join(folder,name+'-'+id+'.png'),type:'png',animations:'disabled'})
 if(!baseline)html=once(html,'return {watch,pick,draw,hand,state,reach}', 'return {watch,pick,draw,hand,state,reach,groundReach399}')
 html=once(html,'  function frame(now) {','  function frame(now) {return;')
 html=once(html,'       if(!tiles.length)return;\n       const color=mode===',`       if(!tiles.length)return;
       window.gridHits?.push({x,y,mode,tiles});
       const color=mode===`)
 html=once(html,'window.__yatd = new Proxy(yatd,',`window.checkSetup399=async()=>{
 ${fixture}
 window.placement=(${testView.toString()})()
 };window.__yatd = new Proxy(yatd,`)
 const res=await run(html,async p=>{
   await p.evaluate(()=>checkSetup399())
   const record={}
   for(const [id,pick] of [['walls',{}],['web',{type:'web'}],['archer',{type:'archer'}]]){
      const r=await p.evaluate(q=>placement.scene(q),pick)
      console.log(name,id,r.tags[0],r.edit,r.hits[0]?.tiles.length||0)
      assert(r.tags.includes(small?'Komnata':(baseline?'Room':'Chamber')),JSON.stringify(r.tags))
      assert.equal(r.hits[0]?.tiles.length||0,baseline||!pick.type?0:pick.type==='archer'?25:9)
      record[id]=r
      await shot(p,id)
   }
   if(!baseline){
      record.fields=await p.evaluate(()=>placement.fields())
      record.catalog=await p.evaluate(()=>placement.catalog())
      console.log(name,'catalog',Object.keys(record.catalog).length)
      record.moving=await p.evaluate(()=>placement.moving())
      await shot(p,'carry')
      record.workshop=await p.evaluate(()=>placement.workshop())
      await p.evaluate(()=>placement.scene({type:'toad',x:20,y:12,pitch:30}))
      await shot(p,'raid')
   }
   return record
 },{gpu:true,init:small?()=>{localStorage.setItem('yatd-lang','pl')}:()=>{localStorage.setItem('yatd-lang','en')},context:{locale:small?'pl-PL':'en-US',viewport:small?{width:411,height:692}:{width:1210,height:755},hasTouch:small,isMobile:small}})
 fs.writeFileSync(path.join(folder,name+'.json'),JSON.stringify({hash,...res},null,2))
}
;(async()=>{
 const candidate=process.argv[2]||'v399/out/game.html',base=process.argv[3]
 for(const small of [false,true]){
    if(base)await inspect(base,true,small)
    await inspect(candidate,false,small)
 }
 console.log('PASS placement')
})().catch(err=>{console.error(err.stack?.slice(0,1250));process.exitCode=1})
