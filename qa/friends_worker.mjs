// Test transport for friends_cloud.py. Run the same worker against temporary SQLite.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import { createInterface } from 'node:readline';
const src = process.argv[2];
const {handleSync} = await import(pathToFileURL(join(src,'worker','sync.ts')));
const sql = new DatabaseSync(':memory:');
const migrations=join(src,'drizzle');
for(const file of readdirSync(migrations).filter(name=>name.endsWith('.sql')).sort())
  sql.exec(readFileSync(join(migrations,file),'utf8'));
const db = {
  prepare(query) {
    const statement=sql.prepare(query);
    return {bind(...args){return {
      first:()=>statement.get(...args),run:()=>({meta:statement.run(...args)}),all:()=>({results:statement.all(...args)}),
      execute:()=>statement.columns().length?{results:statement.all(...args)}:{meta:statement.run(...args)}
    }}};
  },
  batch(queries) { return queries.map(q=>q.execute()); }
};
let seeded=false;
for await (const line of createInterface({input:process.stdin})) {
  const {origin,body}=JSON.parse(line);
  const request=new Request('https://test.example/sync/v1',{method:'POST',headers:{Origin:origin},body});
  const res=await handleSync(request,db);
  const message=JSON.parse(body);
  if(!seeded&&message.action==='create'&&res.ok){
    seeded=true;
    // Simulate two profiles created before nicknames were unique.
    const data=message.data;
    data.office.identity.nick='Goblin';
    for(const n of ['1','2']){
      const tag='Goblin#'+n.repeat(4);
      sql.prepare('INSERT INTO saves VALUES(?,1,?,?,?,?)')
        .run(tag.toLowerCase(),tag,n.repeat(32),Date.now(),JSON.stringify(data));
    }
  }
  console.log(JSON.stringify({status:res.status,headers:Object.fromEntries(res.headers),body:await res.text()}));
}
