'use strict';
const fs=require('node:fs'),sha=data=>require('crypto').createHash('sha256').update(data).digest('hex');
const dir=process.argv[2]||'shipping391',out=process.argv[3]||'apple391/site';
const audio=fs.readFileSync(__dirname+'/audio.js','utf8');
for(const [file,expected] of [['index.html','4f067a29911bb908426a12a920087457273042079e51bd2471e02c8ff0b59875'],['demo.html','3d21a5b321c1c181c79ba20c233862f6aac90448ce0963cbdb958490b3a7ff51']]){
 const original=fs.readFileSync(dir+'/'+file);
 if(sha(original)!==expected)throw Error('wrong base '+file);
 let s=original.toString('utf8');
 function pos(x){let i=s.indexOf(x);if(i<0||s.indexOf(x,i+x.length)!==-1)throw Error(x.slice(0,100));return i}
 function once(x,y){const i=pos(x);s=s.slice(0,i)+y+s.slice(i+x.length)}
 s=s.slice(0,pos('  function musicStart(){'))+audio+'\n'+s.slice(pos('  /* ================= Esencja'));
 s=s.slice(0,pos('    function unlock(){'))+s.slice(pos('    return audio39;'));
 once("      if(sd.k==='volume')ydEffects.volume(S.volume);","      if(sd.k==='volume')ydEffects.volume(S.volume);\n      if(sd.k==='volume'||sd.k==='music')openAudio39(true);");
 once("      if(S.music>0){\n        volume=S.music;","      if(S.music>0&&!audioLive39()){\n        openAudio39(true);sync();return;\n      }\n      if(S.music>0){\n        volume=S.music;");
 once("        S.music=volume;\n        musicStart();\n      }\n      saveSettings();","        S.music=volume;\n      }\n      openAudio39(true);\n      saveSettings();");
 once("      const active=S.music>0;\n      button.setAttribute('aria-pressed'", "      const active=S.music>0&&audioLive39();\n      button.setAttribute('aria-pressed'");
 once('    sync();\n    musicStart();\n  }\n  let ydLaunched=false;', '    button.syncAudio=sync;\n    sync();\n  }\n  let ydLaunched=false;');
 if(s.includes('musicStart(')||s.includes('function unlock(){'))throw Error('old audio handler');
 if(file==='index.html')once('<link rel="manifest" href="manifest.webmanifest">','<link rel="apple-touch-icon" href="apple-touch-icon.png"><link rel="manifest" href="manifest.webmanifest">');
 fs.writeFileSync(out+'/'+file,s); console.log(sha(s),file)
}
