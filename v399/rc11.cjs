'use strict'
// Standalone incremental path for the verified RC10a file. The normal
// source build uses this same list after search-time on all three targets.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm')
const steps=['economy11','combat11','conditions11','voices11','ui11','account11','visual11','aim11','balance11','opening11','rest11']
const sha=html=>crypto.createHash('sha256').update(html).digest('hex')
module.exports=function rc11(html){
 for(const step of steps)html=require('./'+step+'.cjs')(html)
 return html
}
if(require.main===module){
 const input=fs.readFileSync(process.argv[2],'utf8').replaceAll('\r\n','\n')
 if(sha(input)!=='499b1c87fdfe31f6e2d289cacc3b61b6d791158655e87ccf8c4e7b5fd26ed29c')throw Error('Use original standalone 0.39.9 RC10a')
 const output=module.exports(input)
 for(const m of output.matchAll(/<script>([\s\S]*?)<\/script>/g))new vm.Script(m[1])
 const dest=process.argv[3]||path.join(__dirname,'out/game.html')
 if(path.resolve(process.argv[2])===path.resolve(dest))throw Error('Choose a separate output')
 fs.mkdirSync(path.dirname(dest),{recursive:true})
 fs.writeFileSync(path.join(path.dirname(dest),'base10a.html'),input)
 fs.writeFileSync(dest,output)
 console.log('RC11',sha(output))
}
