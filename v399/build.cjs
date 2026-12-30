
'use strict'
const fs=require('node:fs'),path=require('node:path'),{spawnSync}=require('node:child_process'),crypto=require('node:crypto')
const files={game:'ios/play.html',index:'index.html',demo:'demo.html'}
let keys=process.argv.slice(2)
if(!keys.length)keys=['game']
if(keys.includes('--all'))keys=Object.keys(files)
for(const name of keys){
 if(!Object.hasOwn(files,name))throw Error('Use node v399/build.cjs [game|index|demo|--all]')
 const src=path.resolve(__dirname,'..',files[name]),out=path.join(__dirname,'out',name+'.html')
 const r=spawnSync(process.execPath,['--max-old-space-size=4096',path.join(__dirname,'compose.cjs'),src,out],{stdio:'inherit'})
 if(r.error)throw r.error
 if(r.status!==0)process.exit(r.status||1)
 console.log('Built',name,fs.statSync(out).size,crypto.createHash('sha256').update(fs.readFileSync(out)).digest('hex'))
}

