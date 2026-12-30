
'use strict'
const {spawnSync}=require('node:child_process'),fs=require('node:fs'),path=require('node:path')
const root=path.join(__dirname,'..'),game='v399/out/game.html',gameDir=path.join(__dirname,'out')
// SHA-pinned construction checks verify the intermediate build.
// The RC11 balance test independently compares frozen fields in both builds.
const before11='v399/out/base10a.html'
const tests={
  trade11:['v399/checks/trade11.cjs',game],
  rest11:['v399/checks/rest11.cjs',game],
  opening11:['v399/checks/opening11.cjs',game],
  account11EN:['v399/checks/account11.cjs',game,'--en'],
  balance11:['v399/checks/balance11.cjs',game,before11],
  economy11:['v399/checks/economy11.cjs',game],
  essence11:['v399/checks/essence11.cjs',game],
  combat11:['v399/checks/combat11.cjs',game],
  conditions11:['v399/checks/conditions11.cjs',game],
  voices11:['v399/checks/voices11.cjs',game],
  ui11:['v399/checks/ui11.cjs',game],
  panels11:['v399/checks/panels11.cjs',game],
  account11:['v399/checks/account11.cjs',game],
  visual11:['v399/checks/visual11.cjs',game],
  scene11:['v399/checks/scene11.cjs',game],
  touch11:['v399/checks/scene11.cjs',game],
  searchTime:['v399/checks/search-time.cjs',before11],
  prices10:['v399/checks/prices10.cjs',before11],
  rules9:['v399/checks/rules9.cjs',before11],
  focus11:['v399/checks/rules9.cjs',game],
  hover8:['v399/checks/hover8.cjs',game],
  rules8:['v399/checks/rules8.cjs',game],
  office8:['v399/checks/office8.cjs',game],
  rules7:['v399/checks/rules7.cjs',game],
  ui7:['v399/checks/ui7.cjs',game],
  office7:['v399/checks/office7.cjs',game],
  late6:['v399/checks/rules6.cjs',game],
  staff6:['v399/checks/staff6.cjs',game],
  ui6:['v399/checks/ui6.cjs',game],
  office6:['v399/checks/office6.cjs',game],
  walls5:['v399/checks/walls5.cjs',game],
  mix5:['v399/checks/mix5.cjs',game],
  office5:['v399/checks/office5.cjs',game],
  settings4:['v399/checks/settings4.cjs',game],
  levels4:['v399/checks/levels4.cjs',game],
  siren4:['v399/checks/siren4.cjs',game],
  refresh4:['v399/checks/refresh4.cjs',game],
  arches4:['v399/checks/arches4.cjs',game,'rc5'],
  floors4:['v399/checks/floors4.cjs',game,'rc5'],
  edges4:['v399/checks/edges4.cjs',game],
  temptress:['v399/core/temptress.cjs',game],
  retain:['v399/checks/retain.cjs',game],
  districts:['v399/checks/districts.cjs',game],
  districtsEN:['v399/checks/districts.cjs',game,'--en'],
  codex3:['v399/checks/codex3.cjs',game],
  memory3:['v399/checks/memory3.cjs',game],
  codex3EN:['v399/checks/codex3.cjs',game,'--en'],
  memory3EN:['v399/checks/memory3.cjs',game,'--en'],
  wave3:['v399/checks/wave3.cjs',game],
  offline:['v399/checks/offline.cjs'],
  cadence:['v399/cadence.cjs',game],
  daily:['tests/daily-rewards.cjs',game,'v399/out/index.html','v399/out/demo.html'],
  first:['v399/checks/tutorial.cjs',game],
  draw:['v399/checks/draw.cjs',game],
  ledger:['v399/core/smoke.cjs',game],
  legacy:['v399/core/migration-test.cjs',game],
  building:['v399/core/build-ui-test.cjs',game],
  placement:['v399/checks/placement.cjs',game],
  pursuit:['v399/core/pursuit.cjs',game],
  cards:['v399/collections/smoke.cjs',game],
  english:['v399/collections/smoke.cjs',game,'--en'],
  contracts:['v399/collections/audit.cjs',game],
  specials:['v399/collections/special.cjs',game],
  office:['v399/ui-test.cjs',game],
  clock:['v399/core/clock.cjs','ios/play.html',game],
  families:['v399/core/combat.cjs',game,'{"save":true}'],
  reports:['v399/collections/combat.cjs',game,'{"branch":"B","save":true,"en":true}'],
  exits:['v399/core/exits.cjs',game],
  geometry:['v399/checks/rooms.cjs'],
  estate:['v399/checks/estate.cjs'],
  cpu:['v399/checks/estate.cjs'],
  turn11:['v399/checks/bubble.cjs',game,'turn11.json','--turn-clock'],
  turnWeb11:['v399/checks/bubble.cjs','v399/out/index.html','turnWeb11.json','--turn-clock'],
  turnDemo11:['v399/checks/bubble.cjs','v399/out/demo.html','turnDemo11.json','--turn-clock'],
  captions:['v399/checks/bubble.cjs',game,'captions.json'],
  web:['v399/checks/bubble.cjs','v399/out/index.html','web.json'],
  demo:['v399/checks/bubble.cjs','v399/out/demo.html','demo.json'],
  edits:['../checks/edit.cjs','game.html','build.json','--verify']
}
let status=0
for(const key of process.argv.length>2?process.argv.slice(2):Object.keys(tests)){
 if(!tests[key])throw Error('Unknown suite '+key)
 console.log('RUN',key)
 const r=spawnSync(process.execPath,tests[key],{env:key==='touch11'?{...process.env,SCENE_LOW:'1',SCENE_TOUCH:'1'}:key==='cpu'?{...process.env,CPU:'1'}:process.env,cwd:key==='edits'?gameDir:root,encoding:'utf8',timeout:330000,maxBuffer:16000000})
 const msg=[r.stdout,r.stderr,r.error].filter(Boolean).join('\n')
 fs.writeFileSync(path.join(gameDir,key+'.log'),msg)
 if(r.status!==0){console.error('FAIL',key,msg.slice(0,320),r.status);status=1}
 else console.log('PASS',key,msg.trim().slice(-96))
}
process.exitCode=status
