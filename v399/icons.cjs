
'use strict'
module.exports=html=>require('./patch.cjs')(html,({put,after})=>{
 const stamps=require('./icons.json'),names=Object.keys(stamps)
 if(names.length!==38)throw Error('Missing 399 icon')
 after('id="gh394-art-frames">{',JSON.stringify(stamps).slice(1,-1)+',')
 put('globalThis.GHIcons39=Object.freeze({add,draw,drawProject,projectFrame,compile,ids:()=>[...GHItems39.ids,...groups.keys()],',`const extraStamps399=new Set(${JSON.stringify(names)});
globalThis.GHIcons39=Object.freeze({add,draw:(g,id,...args)=>extraStamps399.has(id)?drawProject(g,id,...args):draw(g,id,...args),drawProject,projectFrame,compile,ids:()=>[...GHItems39.ids,...groups.keys(),...extraStamps399],`)
 put('size:id=>GHItems39.ids.includes(id)?32:groups.get(id)?.size,has:id=>GHItems39.ids.includes(id)||groups.has(id)',`size:id=>extraStamps399.has(id)||GHItems39.ids.includes(id)?32:groups.get(id)?.size,has:id=>extraStamps399.has(id)||GHItems39.ids.includes(id)||groups.has(id)`)
})

