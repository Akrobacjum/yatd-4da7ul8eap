'use strict'
// Exercise the assembled game, with no DOM, external packages or build inputs.
// Run with node v399/checks/combat11.cjs path/to/index.html
const assert=require('node:assert/strict')
const vm=require('node:vm')
const fs=require('node:fs')
const html=fs.readFileSync(process.argv[2],'utf8')
function part(a,b){
  const i=html.indexOf(a), j=html.indexOf(b,i+a.length)
  assert.ok(i>=0&&j>i,'Missing game code '+a)
  return html.slice(i,j)
}

// Take the actual combat routines, counters and card methods. Strip UI
// narration following the damage ledger and skip deck registration.
const code=[
  part('const c399=(function support399(specs){', '\n})([')+'\n})([]);',
  part('const labB399=o=>','  function areaOf(it)'),
  part('const simM399=','  function monstersTick(dt)'),
  part('function simNext399(h,r=','function simRange399(h,r)'),
  part('function v8Book(){','function v8Step('),
  part('function score399(i){','function v8Event('),
  part('function damage(h, amt, src, comboMult, struck','  // The guild starts drilling'),
  part('function damageRaw(h, amt, src, comboMult, struck','if(real>0&&(kind===\'monster\'||kind===\'trap\'))markFamily399')+'}',
  part('function pickup(h, it, startSearch','  // 1.18 Zatrzask sezamu: loot taken'),
  part('function quarrelWon(h, k) {','  // 1.21 "Nie'),
  part('function ydNcPushTo(h, it) {','function ydNcLanded('),
  'function shield(m,by,dmg){'+part('if(m.bShield399?.until>fl.time&&m.bShield399.health>0&&dmg>0){','if(!(dmg>0))return;counter399')+'return dmg}',
  'const rotating=[{},{},{idx:2,targets:[]}];',
  part('function enabled(i,{owned,bestWave},demo){','function board(){'),
  '({M:simM399,T:simT399,enabled,pickup,shield,damage,v8Real,score399,ydNcPushTo})'
].join('\n')
const testCode=new vm.Script(code,{filename:'combat-from-game.js'})
const noop=()=>{}, zero=()=>0, no=()=>false, yes=()=>true, one=()=>1
const sameAmount=(h,n)=>n, key=(x,y)=>x+','+y
function fixture(){
  const fl={phase:'raid',time:1,ending:null,items:new Map(),heroes:[],doors:new Map(),
    rooms:[{}],party:{queueSay:[]},heart:{x:-1,y:-1},stats:{loot:0,goldPicked:0}}
  const run={wave:1,greedKeep:0},mods={greedMult:1,pickGreed:1}
  const TRAPS={press:1,chalice:1,harpoon:1},MONSTERS={badger:1,homunculus:1,banshee:1,vulture:1,drummer:1,goblin:1,ogre:1,toad:1}
  const scope={
    fl,run,mods,TRAPS,MONSTERS,key,ITEMS:{loot:{},chalice:{cd:8},press:{cd:9},harpoon:{cd:8}},
    FAMILY_OF:{press:'mech',badger:'beast',banshee:'haunt',vulture:'undead',toad:'alch',drummer:'green'},
    KIND_OF:{badger:'burrow'},DMG_OF:{},GZ:{loot:1},LOOT_GREED:{gold:[1,1]},LOOT_KIND:{loot:'gold'},
    roomOf:zero,slotRoom:zero,inB:no,rtOf:()=>fl.rooms[0].rt, rkOf:()=>fl.rooms[0].rk,servedRooms:()=>[0],
    inKind:o=>o.type==='badger'&&fl.rooms[0].rk==='burrow',
    passable:yes,heroBlock:no,isExitTile:no,DRIFT:{},FLOOR:1,tileAt:one,walkable:yes,held:no,
    heroPos:h=>({x:h.tx+.5,y:h.ty+.5}),hdist:(a,b)=>Math.hypot(a.tx-b.tx,a.ty-b.ty),
    live397:o=>o.hp>0,arm398:o=>o,ydDnCd:one,ydDnLive:yes,cdOf:()=>5,simRoomProc399:noop,
    lootBanned:no,dreamLoot:no,refuse39:no,noticeLoot:noop,scenePulse39:{take:noop},
    greedOrbs:noop,addGreed:zero,tl:noop,addPts:zero,depthMult:one,sfx:noop,ydLootStay38:no,
    fmtE:String,L:a=>a,floatTile:noop,sawAdd:noop,itemTags:noop,pick:noop,SAY:{},sayNow:(x,f)=>f(),say:noop,
    vaultSnap:noop,updateTray:noop,replanAll:noop,monDmg:one,statusOn:(h,k)=>!!h[k],t3:o=>o.lvl===3&&o.branch!=='B',
    alive:()=>fl.heroes.filter(h=>h.hp>0),heroesInArea:()=>fl.heroes,chatter399:{cue:noop},tacticalCue:noop,
    addFear:(h,n)=>{h.fear+=n},srcKind:o=>TRAPS[o.type]?'trap':'monster',hurtTags:()=>['hit'],markOuch:noop,
    ydCoProtector:one,guildGuardPower:zero,trapMult:one,guildTrapGuard:one,gearR:zero,caged:no,ydOmenHit:one,
    ydLawHit:one,ydDqHit:one,typeMult:one,ydDnHit:sameAmount,ydDbHit:sameAmount,vanguard:zero,
    ydDhDamage:sameAmount,ydDfDamage:sameAmount,ydDefeated:no,warlordK:one,
    ydBluntHit:(h,n)=>{if(h.frostUntil>fl.time){h.shatteredUntil=h.frostUntil;return n*1.5}return n}
  }
  const game=testCode.runInNewContext(scope)
  function hero(x=1,y=0){
    const h={type:'knight',id:fl.heroes.length+1,hp:100,max:100,shield:0,fear:0,gold:0,loot:0,room:0,tx:x,ty:y}
    fl.heroes.push(h)
    return h
  }
  function unit(type,x=0,y=0,lvl=1,branch='A'){
    const it={hp:100,x,y,type,lvl,branch,denId:fl.items.size+1}
    fl.items.set(key(x,y),it)
    return it
  }
  function trap(type,lvl=1,branch='A'){
    const o={type,sim399:type,x:1,y:0,lvl,branch}
    game.T.fire399(o,fl.heroes,1,1,1,8)
    return o
  }
  function advance(o,dt){fl.time+=dt;game.T.advance(o)}
  return {...game,fl,mods,hero,unit,trap,advance}
}
let passed=0, failed=0
function test(label,fn){
  try{fn(fixture());passed++}
  catch(e){failed++;console.error('FAIL',label,e.stack)}
}

test('loose gold is not theft',({hero,pickup,trap,mods,score399})=>{
  const h=hero()
  mods.v8_chalice=1
  pickup(h,{type:'loot',x:1,y:0})
  trap('chalice')
  assert.deepEqual([h.gold,h.hp,h.fear,score399(133)],[1,100,9,0])
})
test('contested loot triggers the Chalice once',({hero,pickup,trap,mods,score399})=>{
  const h=hero()
  mods.v8_chalice=1
  h.qWin='1,0'
  pickup(h,{type:'loot',x:1,y:0})
  trap('chalice');trap('chalice')
  assert.deepEqual([h.gold,h.hp,h.fear,score399(133)],[1,80,18,1])
})
test('Drummer A, first strike on either ally claims the card',({M,fl,hero,unit,mods})=>{
  const h=hero(), d=unit('drummer',0,0,3), g=unit('goblin',1,0), o=unit('ogre',0,1)
  h.state='fight';h.foe=g;mods.v8_drummer=1
  M.setup();M.tick(d)
  assert.equal(M.buff(o,10,h),24)
  assert.equal(M.buff(g,10,h),16)
  fl.time+=6;M.tick(d)
  assert.equal(M.buff(g,10,h),24)
  assert.equal(M.buff(o,10,h),16)
})
test('Choir cannot start against a pair',({M,fl,hero,unit})=>{
  const a=hero(), b=hero(2), m=unit('banshee',0,0,3)
  M.setup();M.tick(m);fl.time+=.7;M.tick(m)
  assert.deepEqual([a.fear,b.fear,m.simFires],[0,0,0])
})
test('Choir allows joining during wind-up and respects Howl',({M,fl,hero,unit,mods})=>{
  const a=hero(),m=unit('banshee',0,0,3)
  fl.rooms[0].rt='draft';mods.dnHowl=.18
  M.setup();M.tick(m)
  const b=hero(2)
  fl.time+=.7;M.tick(m)
  assert.deepEqual([a.fear,b.fear],[6*1.18,6*1.18])
})
test('Banshee B does not extend an existing silence',({M,fl,hero,unit})=>{
  const h=hero(), m=unit('banshee',0,0,3,'B')
  h.bHush399=2
  M.setup();M.tick(m);fl.time+=.7;M.tick(m)
  assert.deepEqual([h.fear,h.bHush399],[16,2])
})
test('Press B shrapnel gives no main-plate credit',({hero,trap,advance,score399})=>{
  const a=hero(), b=hero(2)
  b.hp=8
  advance(trap('press',3,'B'),.81)
  assert.deepEqual([a.hp,b.hp,score399(158),score399(194)],[72,-2,0,0])
})
test('Press credits two main targets and each lethal main hit',({hero,trap,advance,score399})=>{
  hero().hp=20;hero().hp=20
  advance(trap('press',3,'B'),.81)
  assert.deepEqual([score399(158),score399(194)],[2,1])
})
test('Harpoon rejects ranged damage then accepts a bite once',({M,hero,unit,v8Real,score399,fl})=>{
  const h=hero(), bird=unit('vulture',4), beast=unit('badger')
  M.setup()
  v8Real('harpoon',h,{x:1,y:3},'effect')
  M.tick(bird)
  assert.deepEqual([h.hp,score399(157)],[88,0])
  M.tick(beast)
  assert.equal(score399(157),1)
  fl.time+=.1;beast.sMob399.ready=0;M.tick(beast)
  assert.equal(score399(157),1)
})
test('Harpoon blocks a push floor for three seconds',({hero,trap,advance,fl,ydNcPushTo})=>{
  const h=hero(3)
  Object.assign(h,{x:3,y:0,nx:null,ny:null,ldx:1,state:'walk'})
  advance(trap('harpoon'),.36)
  const plate={x:h.tx,y:h.ty}
  assert.equal(h.simPullLock,fl.time+3)
  assert.equal(ydNcPushTo(h,plate),null)
  fl.time+=3
  assert.ok(ydNcPushTo(h,plate))
})
test('Burrow shield earns counter credit only against the attacker',({hero,unit,fl,M,shield,score399})=>{
  const badger=unit('badger',0,0,3,'B'), h=hero()
  fl.rooms[0].rk='burrow'
  M.setup()
  badger.bShield399={health:15,until:fl.time+2,owner:badger}
  assert.equal(shield(badger,h,5),0)
  assert.equal(score399(179),0)
  const other=hero(0,0)
  M.tick(badger)
  assert.equal(score399(179),0)
  other.hp=0;badger.sMob399.ready=0;M.tick(badger)
  assert.deepEqual([score399(179),score399(79),score399(210)],[1,0,0])
})
test('Homunculus A splash cannot shatter or count as a killing fist',({hero,unit,fl,M,score399})=>{
  const a=hero(), b=hero(2), m=unit('homunculus',0,0,3)
  a.frostUntil=b.frostUntil=5;b.hp=10
  M.setup();M.tick(m);fl.time+=.4;M.tick(m)
  assert.deepEqual([a.hp,b.hp,b.shatteredUntil,score399(146)],[65.5,0,undefined,0])
})
test('Cells board eligibility uses the V8 introductory gate',({enabled})=>{
  const offered=(owned,bestWave=2,demo=false)=>enabled(2,{owned,bestWave},demo)
  assert.ok(offered(['gate','arrows']))
  assert.ok(offered(['trapdoor','spikes']))
  assert.ok(!offered(['cage','arrows'],1))
  assert.ok(!offered(['gate','arrows'],2,true))
  assert.ok(!offered(['stocks','arrows']))
  assert.ok(!offered(['gate','harpoon']))
})
console.log('Combat11 tests', {passed,failed})
if(failed)process.exitCode=1
