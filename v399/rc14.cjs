'use strict'
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),vm=require('node:vm')
const sha=html=>crypto.createHash('sha256').update(html).digest('hex')
module.exports=function rc14(html){
 for(const step of ['save14','perf14','visual14','renovation14','arrival14','resolve14'])html=require('./'+step+'.cjs')(html)
 return html
}
if(require.main===module){
 const input=fs.readFileSync(process.argv[2]||path.join(__dirname,'out/rc12.html'),'utf8').replaceAll('\r\n','\n')
 if(sha(input)!=='a56e6f09284bff849b019f3e30d55e3836af55af7a953b4af0639d3096fa9209')throw Error('Use original standalone 0.39.9 RC12')
 const interim=require('./rc13.cjs')(input)
 const output=process.argv.includes('--balance')?interim:module.exports(interim)
 for(const m of output.matchAll(/<script>([\s\S]*?)<\/script>/g))new vm.Script(m[1])
 const dest=process.argv[3]||path.join(__dirname,'out/game.html')
 if(sha(input)===sha(output))throw Error('No changes')
 fs.mkdirSync(path.dirname(dest),{recursive:true})
 fs.writeFileSync(dest,output);console.log(dest,sha(output))
}
