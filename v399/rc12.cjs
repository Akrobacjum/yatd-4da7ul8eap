'use strict'
// Standalone incremental path for the verified RC11 file. The normal
// source build uses this same list after rc11 on all three targets.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm')
const steps=['strength12','families12','resolve12','start12','trade12','perf12','visual12','intercept12','undead12']
const sha=html=>crypto.createHash('sha256').update(html).digest('hex')
module.exports=function rc12(html){
 for(const step of steps)html=require('./'+step+'.cjs')(html)
 return html
}
if(require.main===module){
 const input=fs.readFileSync(process.argv[2],'utf8').replaceAll('\r\n','\n')
 if(sha(input)!=='efb6db453b690313a2e37494bc1239b11794953375765a26f05b470c56eb5524')throw Error('Use original standalone 0.39.9 RC11')
 const output=module.exports(input)
 for(const m of output.matchAll(/<script>([\s\S]*?)<\/script>/g))new vm.Script(m[1])
 const dest=process.argv[3]||path.join(__dirname,'out/game.html')
 if(path.resolve(process.argv[2])===path.resolve(dest))throw Error('Choose a separate output')
 fs.mkdirSync(path.dirname(dest),{recursive:true})
 const snapshot=path.join(path.dirname(dest),'rc11.html')
 if(!fs.existsSync(snapshot))fs.writeFileSync(snapshot,input)
 else if(sha(fs.readFileSync(snapshot))!==sha(input))throw Error('Different RC11 snapshot')
 fs.writeFileSync(dest,output)
 console.log('RC12',sha(output))
}
