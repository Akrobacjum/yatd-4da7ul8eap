'use strict';
// CHROMIUM=/path/to/chromium node checks/grid11.cjs GAME.html FPS398.html RC10a.html
// Or GH_ROOM_GAME, GH398_PATH and GH10A_PATH. Defaults match this workspace.
// --no-browser runs projection, grid, lighting and room geometry only.
// --no-room runs the shader checks and the original actor/trap probes only.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const input=path.resolve(__dirname,'../out');
const [game,fps,rc]=process.argv.slice(2).filter(s=>!s.startsWith('--'));
const files={
 game:path.resolve(game||process.env.GH_ROOM_GAME||path.join(__dirname,'../out/game.html')),
 fps:path.resolve(fps||process.env.GH398_PATH||path.join(input,'fps398.html')),
 rc:path.resolve(rc||process.env.GH10A_PATH||path.join(input,'base10a.html'))
};
const normal='vec3 N=cross(dFdy(world),dFdx(world));';
const illuminate='   vec3 rgb=illuminate399(ink,blue,h);';
const projection='vec3 project(vec3 w){';
const mark='vec4 mark=editGrid==1||editGrid==2?texelFetch(lot31,tile,0):vec4(0.);';
const hash=x=>createHash('sha256').update(x).digest('hex');
// Keep only the RC10a shader, not a third copy of the ~85 MB HTML.
// ASCII anchors are matched in raw bytes, preserving split UTF-8 characters.
function readReference(file){
 const f=fs.openSync(file,'r'),buf=Buffer.alloc(512*1024);
 let remaining=0,source='';
 try{
   for(;;){
     const n=fs.readSync(f,buf,remaining,buf.length-remaining,null);
     if(!n)break;
     const used=buf.subarray(0,n+remaining);
     const i=used.indexOf(normal);
     if(i!==-1){
       const end=used.indexOf(illuminate,i);
       if(end!==-1){
          source=used.subarray(i,end+illuminate.length).toString('utf8').replaceAll('\r\n','\n');
          break;
       }
       assert(used.length-i<16384,'Unterminated light shader in RC10a');
     }
     remaining=Math.min(16384,used.length);
     used.copy(buf,0,used.length-remaining);
   }
 }finally{fs.closeSync(f)}
 assert(source.startsWith(normal)&&source.endsWith(illuminate),'No RC10a light shader');
 return source;
}
const light=readReference(files.rc);
function compare(base,html,section,grid){
 const project=s=>section(s,projection,'\n }')+'\n }';
 const fpsProjection=project(base);
 assert.equal(project(html),fpsProjection,'Full 398 FPS projection changed');
 // Reconstruct the *only* three intentional FPS -> RC10a changes. This
 // also guards against inadvertently passing a 399 file as the FPS source.
 const expected=section(base,normal,'   vec3 rgb=ink*')
  .replace('(tile.x>>1)*12','(tile.x>>1)*lightSlots398')
  .replace('i<12;i++','i<lightSlots398;i++')
  .replace('float cosL=max(','float cosL=.5;\n      if(lightSlots398>3)cosL=max(')+illuminate;
 assert.equal(light,expected,'Unexpected difference between 398 FPS and RC10a lighting');
 assert.equal(section(html,normal,illuminate)+illuminate,light,'RC10a normal and lighting loop changed');
 assert.equal(section(html,mark,'   color=finish399(rgb);').trim(),grid,'Full placement grid changed');
 console.log('RC11 reference checks passed', {
   files:Object.fromEntries(Object.entries(files).map(([k,v])=>[k,path.basename(v)])),
   projection398:hash(fpsProjection),neutralWallGrid398:hash(grid),normalToIlluminate10a:hash(light)
 });
}
// Keep rooms.cjs untouched. Substitute only the unavailable 398 shader
// reference and its status line in memory. Every original grid, asset,
// room, vertex, triangle, model and browser check runs from that file.
let code=fs.readFileSync(path.join(__dirname,'rooms.cjs'),'utf8').replaceAll('\r\n','\n');
function replaceOne(before,after){
 const i=code.indexOf(before);
 assert(i>=0&&code.indexOf(before,i+1)<0,'rooms.cjs changed: '+before.slice(0,65));
 code=code.slice(0,i)+after+code.slice(i+before.length);
}
replaceOne("process.env.GH_ROOM_GAME?path.resolve(process.env.GH_ROOM_GAME):path.resolve(__dirname,'../out/game.html')","files11.game");
replaceOne("process.env.GH398_PATH||path.resolve(__dirname,'../../ios/play.html')","files11.fps");
replaceOne(",['vec3 N=cross(dFdy(world),dFdx(world));','   vec3 rgb=ink*']","");
replaceOne("console.log('V3 projection and lights match 398. Placement grid matches 398 with neutral low walls.');",
           'compare11(base,html,section,grid5);');
new Function('require','__dirname','compare11','files11',code)(require,__dirname,compare,files);
