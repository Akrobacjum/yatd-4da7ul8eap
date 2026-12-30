'use strict'
// Isolated, volatile replica of the observed /sync/v1 contract. Only listens
// on loopback. No external API, keys, real profiles, cookies or persistence.
const http=require('node:http')
module.exports=async function replica(html){
 const owners=new Map(),receipts=new Map(),events=[]
 const source=process.env.SAVE14_SITE_SOURCE
 const worker=source&&await require('../../sync/verify-sync14.cjs')(source)
 const state={events,refuse:null,dropAck:null,owners,real:!!worker}
 async function dispatch(m){
  if(['save','create'].includes(m.action)){
    const c=m.data.office.career
    if(state.refuse==='daily-raid'&&c.m_dayrun?.raid)return {result:{ok:false,error:'size'},status:413,injected:true}
    if(state.refuse==='book'&&c.m_daybook)return {result:{ok:false,error:'invalid'},status:400,injected:true}
    if(state.refuse==='size'&&c.m_daybook)return {result:{ok:false,error:'size'},status:413,injected:true}
  }
  if(!worker){const result=processLocal(m);return {result,status:result.ok?200:409}}
  const reply=await worker.process(m),r=reply.result
  // Read-only observation by the test. Only worker.process serves responses.
  if(r.ok&&['save','create'].includes(m.action)){
    const o=owners.get(r.tag)||{tag:r.tag,list:[]}
    o.list[r.revision-1]={revision:r.revision,at:r.at,op:m.op,data:m.data}
    owners.set(r.tag,o)
  }
  if(r.deleted)owners.delete(m.tag)
  return reply
 }
 function processLocal(m){
  const a=owners.get(m.tag),meta=o=>({
    ok:true,tag:o.tag,generation:o.generation,revision:o.list.length,op:o.list.at(-1).op,at:o.list.at(-1).at,
    versions:o.list.map(({revision,at})=>({revision,at})).reverse(),incomingCount:0
  })
  const fail=error=>({ok:false,error})
  if(m.op&&receipts.has(m.op))return {...receipts.get(m.op),replayed:true}
  if(m.action!=='create'&&!a)return fail('not_found')
  if(['save','create'].includes(m.action)){
    const o=a||{tag:m.nick+m.preferredSuffix,generation:'gen'+(owners.size+1),list:[]}
    if(!a&&owners.has(o.tag))return fail('nickname_taken')
    if(a&&m.base!==a.list.length)return fail('conflict')
    o.list.push({at:Date.now(),revision:o.list.length+1,op:m.op,data:m.data})
    owners.set(o.tag,o)
    const result=meta(o);receipts.set(m.op,result);return result
  }
  if(m.action==='head')return meta(a)
  if(m.action==='load'){
    const selected=m.revision?a.list[m.revision-1]:a.list.at(-1)
    if(!selected)return fail('not_found')
    return {...meta(a),loadedRevision:selected.revision,data:selected.data}
  }
  if(m.action==='friends'&&m.command==='list'){
    return {ok:true,socialNick:a.tag.slice(0,-5),incoming:[],outgoing:[],friends:[...owners.values()].filter(o=>o!==a).map((o,i)=>{
      const p=o.list.at(-1).data.office
      return {id:(i+1).toString(16).padStart(32,'0'),nick:p.identity.nick,xp:p.xp,runs:p.runs,bestWave:p.bestWave,office:{owned:p.owned,halls:p.halls}}
    })}
  }
  if(m.action==='delete'){
    owners.delete(m.tag);const result={ok:true,op:m.op,deleted:true}
    receipts.set(m.op,result);return result
  }
  return fail('invalid')
 }
 const server=http.createServer(async(req,res)=>{
  res.setHeader('Cache-Control','no-store')
  if(req.method==='GET'&&req.url==='/game/'){
    res.setHeader('Content-Type','text/html;charset=UTF-8');res.end(html);return
  }
  if(req.url!=='/sync/v1'||req.method!=='POST'){res.writeHead(404);res.end();return}
  try{
    let raw='';req.setEncoding('utf8');for await(const s of req)raw+=s
    const m=JSON.parse(raw),{result:r,status,injected}=await dispatch(m)
    const event={action:m.action,command:m.command,status,injected,revision:r.revision,hasDay:!!m.data?.office?.career?.m_daybook,error:r.error,replayed:!!r.replayed}
    events.push(event)
    if(r.ok&&state.dropAck===m.action){state.dropAck=null;event.lost=true;res.writeHead(503,{'Content-Type':'application/json'});res.end(JSON.stringify({ok:false,error:'network'}));return}
    res.writeHead(status,{'Content-Type':'application/json'});res.end(JSON.stringify(r))
  }catch{res.writeHead(400);res.end()}
 })
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 state.url='http://127.0.0.1:'+server.address().port
 state.close=()=>{server.closeAllConnections();server.close();worker?.close()}
 return state
}
