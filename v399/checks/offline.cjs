
'use strict'
const {chromium}=require(process.env.PW_MODULE||'playwright')
const {pathToFileURL}=require('node:url')
const path=require('node:path'),assert=require('node:assert/strict')
async function run(){
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,headless:true,args:['--disable-background-networking','--disable-sync','--mute-audio']})
 try{
  for(const name of ['game','index','demo']){
   const ctx=await browser.newContext({locale:'pl-PL',serviceWorkers:'block',offline:true,viewport:{width:1366,height:768}})
   try{
    const p=await ctx.newPage(),errors=[]
    p.setDefaultTimeout(45000)
    p.on('pageerror',err=>errors.push(err.message.slice(0,160)))
    await p.goto(pathToFileURL(path.resolve(__dirname,'../out',name+'.html')).href,{waitUntil:'domcontentloaded'})
    assert.equal(await p.locator('meta[name=version]').getAttribute('content'),'0.39.9')
    await p.locator('#yd-start:enabled').click()
    await p.waitForFunction(()=>!document.querySelector('#card[data-page="title"] #yd-start')||document.querySelector('dialog[open]'))
    await p.waitForTimeout(1200)
    const first=await p.evaluate(()=>[document.title,document.querySelector('#card')?.dataset.page,document.body.innerText.trim().slice(0,95)])
    assert.ok(first[2])
    assert.deepEqual(errors,[])
    console.log(name,first)
   }finally{await ctx.close()}
  }
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
