'use strict'
// A/B samples must run sequentially after verification and gameplay tests.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {spawnSync}=require('node:child_process'),{sha}=require('./harness.cjs')
const out=path.join(__dirname,'../out'),dir=path.join(out,'rc8/perf')
fs.mkdirSync(dir,{recursive:true})
const builds={rc7:path.join(out,'rc8/RC7.html'),rc8:path.join(out,'rc8/gameBeforeHover.html'),final:path.join(out,'game.html')}
const before=require('../hover8.cjs').before(fs.readFileSync(builds.final,'utf8'))
if(!fs.existsSync(builds.rc8))fs.writeFileSync(builds.rc8,before)
assert.equal(sha(fs.readFileSync(builds.rc8,'utf8')),sha(before))
const order=['rc7','rc8','rc8','rc7','rc7','rc8','final','final','final']
const records=[]
for(const [i,name] of order.entries()){
 const which=i<6?Math.floor(i/2):i-6
 const file=builds[name],key='measure8-'+name+'-'+which
 const dpr=which<2?1:1.5
 const dest=path.join(dir,key+'.json')
 if(!fs.existsSync(dest)){
  const env={...process.env,WIDTH:'2560',HEIGHT:'1440',DPR:String(dpr),MODE:'ultra',PHASES:'idle,hover,pan',SPAN:'3000'}
  const run=spawnSync(process.execPath,[path.join(__dirname,'display7.cjs'),file,key],{env,encoding:'utf8',timeout:150000})
  if(run.status!==0)throw Error([run.stdout?.slice(-180),run.stderr?.slice(-500),run.error?.message].join('\n'))
  fs.copyFileSync(path.join(out,'office7',key+'.json'),dest)
 }
 const r=JSON.parse(fs.readFileSync(dest,'utf8'))
 assert.equal(r.sha,sha(fs.readFileSync(file,'utf8')))
 assert.equal(r.start.rooms,28);assert.equal(r.display[2],dpr)
 assert.equal(r.start.renderer,'webgl2')
 const record={name,dpr,file:key+'.json'}
 for(const kind of ['idle','hover','pan']){
    const k=r[kind]
    assert(k.duration>2.9&&k.views>0&&k.displayHz>0)
    record[kind]={hz:k.displayHz,gap95:k.displayIntervalMs[1],gap99:k.displayIntervalMs[2],gapMax:k.displayIntervalMs[3],
      draw95:k.drawMs[1],camera95:k.pointerToCameraMs[1],cInterval95:k.cameraSpacingMs[1],
      label95:k.pointerToLabelMs[1],labels:[k.labelCount,k.labelRequests],calls:+(k.calls/k.views).toFixed(2),triangles:Math.round(k.triangles/k.views)}
 }
 records.push(record);console.log(key,record.pan.hz,record.pan.camera95,record.pan.triangles,record.hover.label95)
}
fs.writeFileSync(path.join(dir,'monitor8.json'),JSON.stringify(records,null,2))
console.log('PASS',records.length,'office trials')
