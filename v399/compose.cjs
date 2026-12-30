
'use strict'
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const root=__dirname,steps=['build-edit','entrance','pace','core/index','research','play','icons','collections/index','models/index','models/office','graphics','actors','intro','interface','version','smooth','office3','districts','memory3','codex3','motion3','wave3','desk-cast','siren4','arches4','floors4','refresh4','overview4','pixel4','settings4','levels4','mix5','walls5','office5','meter5']
steps.push('late6','ui6','staff6','office6')
steps.push('rules7','ui7','office7')
steps.push('rules8','office8','hover8')
steps.push('rules9')
steps.push('prices10')
steps.push('search-time','rc11','rc12','rc13','rc14')
function build(src,dest,dev=false){
 let html=fs.readFileSync(src,'utf8').replaceAll('\r\n','\n')
 if(!html.includes(`ydNoticeVersion='0.39.8'`))throw Error('Use original 0.39.8 game')
 for(const step of steps){
   const f=path.join(root,step+'.cjs')
   if(dev&&(!fs.existsSync(f)||process.env.SKIP?.split(',').includes(step))){console.log('skip',step);continue}
   if((step==='rc11'||step==='rc12'||step==='rc13')&&path.basename(dest)==='game.html'){
     fs.mkdirSync(path.dirname(dest),{recursive:true})
     fs.writeFileSync(path.join(path.dirname(dest),step==='rc11'?'base10a.html':step==='rc12'?'rc11.html':'rc12.html'),html)
   }
   html=require(f)(html)
   console.log(step,html.length)
 }
 const k=html.lastIndexOf('\n<script>\n'),end=html.indexOf('</script>',k)
 if(k<0||end<0)throw Error('Invalid script boundary')
 new vm.Script(html.slice(k+10,end),{filename:'game399.js'})
 fs.mkdirSync(path.dirname(dest),{recursive:true})
 fs.writeFileSync(dest,html)
}
if(require.main===module)build(process.argv[2]||path.join(root,'base.html'),process.argv[3]||path.join(root,'out/game.html'),process.argv.includes('--dev'))
module.exports=build
