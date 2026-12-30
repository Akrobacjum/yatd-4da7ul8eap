'use strict'
// A message slot can be beside a moving hero. Protect both its frame and
// the line drawn on top of combat text, using one source for the endpoints.
module.exports=html=>require('./patch.cjs')(html,({put,before,span})=>{
 const old='const tx=v.sx,ty=v.sy,u=max(x+10,min(tx,x+w-10)),z=max(y+5,min(ty,y+h-5));'
 put('const {x,y,w,h}=v.entry.slot;\n      '+old,'const {tx,ty,u,z}=tail12(v);')
 before(' function paint399(){',` function tail12(v){
   const {x,y,w,h}=v.entry.slot;
   ${old}
   return {tx,ty,u,z};
 }
 function reserveSpeech12(occupied,v){
   const {x,y,w,h}=v.entry.slot;
   occupied.push({x:x*UIZ-2,y:y*UIZ-2,w:w*UIZ+4,h:h*UIZ+4});
   if(!v.visible)return;
   const {tx,ty,u,z}=tail12(v),pad=4*UIZ;
   const a=min(tx,u)*UIZ-pad,b=min(ty,z)*UIZ-pad;
   // Rectangles are already checked along X and Y. Testing the line normal
   // too leaves space for text on either side of a long diagonal pointer.
   const nx=ty-z,ny=u-tx,d=(nx*u+ny*z)*UIZ;
   occupied.push({x:a,y:b,w:abs(tx-u)*UIZ+2*pad,h:abs(ty-z)*UIZ+2*pad,
      crosses12:nx&&ny?(x,y,w,h)=>abs((x+w/2)*nx+(y+h/2)*ny-d)
          <=(w/2+pad+2)*abs(nx)+(h/2+pad+2)*abs(ny):null});
 }
`)
 put('for(const v of placed||[]){const {x,y,w,h}=v.entry.slot;occupied.push({x:x*UIZ-2,y:y*UIZ-2,w:w*UIZ+4,h:h*UIZ+4})}',
 `for(const v of placed||[])reserveSpeech12(occupied,v);
    // Pause and speed plates can clear a strip of the HUD after this pass.
    if(fl.phase==='raid')occupied.push({x:cw/2-67*UIZ,y:6*UIZ,w:134*UIZ,h:28*UIZ});`)
 put('boxes.some(b=>x<b.x+b.w+2&&x+w+2>b.x&&y<b.y+b.h+2&&y+h+2>b.y)',
     'boxes.some(b=>x<b.x+b.w+2&&x+w+2>b.x&&y<b.y+b.h+2&&y+h+2>b.y&&(!b.crosses12||b.crosses12(x,y,w,h)))')

 span("const exhibits39=(function officeExhibits39(","function officeMeshData39(id){",local=>require("./patch.cjs")(local,({put})=>{
 // Restore V8 furnishings for the three split halls. Use local scene
 // functions and keep RC11 doorway, projection and seam corrections.
 put(` const paint={steel:red,iron:smoke,alchemy:sea,mirrors:lilac,relics:copper,green,beast:green,undead:smoke,demons:red,watch:sea,hoard:red,armory:smoke,ritual:lilac,`,
     ` const paint={cells:lilac,steel:red,iron:red,alchemy:sea,mirrors:lilac,relics:copper,green,beast:green,undead:smoke,demons:red,watch:sea,hoard:red,armory:copper,ritual:lilac,`)
 put(` const cool=['undead','grotto','iron','blueprints','steel','tombs','ritual','mirrors','memory'].includes(id);`,
     ` const cool=['cells','undead','grotto','blueprints','steel','tombs','ritual','mirrors','memory'].includes(id);`)
 put(`    demons:0xa2273d,watch:0x307077,hoard:0xbc5e23,armory:0x424c82,`,
     `    demons:0xa2273d,watch:0x307077,hoard:0xbc5e23,armory:0x99432a,`)
 put(`    const blanket=[green,smoke,lilac,copper,sea,red,stone][i],w=i>=4?1.654:1.526,d=.944;`,
     `    const blanket=[green,smoke,lilac,copper,sea,red,stone,slate,chestnut,green][i],w=i>=4?1.654:1.526,d=.944;`)
 put(`   const spots=plans[ids.length];`,
     `   const spots=id==='iron'?[[ -1.623,-1.034],[1.623,-1.034],[-1.312,1.363],[1.312,1.363]]:plans[ids.length];`)
 put(`      const pos=xy(u,v),scale=roomScale*(ids.length===10?.857:id==='green'?1:ids.length>=8?.952:1);`,
     `      const pos=xy(u,v),scale=roomScale*(ids.length===10?(id==='green'?.847:.9):id==='green'?1:ids.length>=8?.952:1);`)
 put(`   armory:{0:'flame',1:'tools',2:'grind',3:'forge',4:'coals',6:'light'},`,
     `   armory:{0:'flame',1:'tools',2:'coals',3:'forge',4:'grind',5:'boiler',6:'flame'},`)
 put(`       if(['iron','steel','armory','watch'].includes(id)){`,
     `       if(['cells','iron','steel','armory','watch'].includes(id)){`)
 put(`   green:pine,beast:pine,undead:blue,demons:wine,watch:ocean,hoard:wine,armory:blue,ritual:violet,`,
     `   green:pine,beast:pine,undead:blue,demons:wine,watch:ocean,hoard:wine,armory:copper,ritual:violet,`)
 put(`      watch:ocean,hoard:wine,armory:blue,ritual:violet,album:wine,workshop:copper,`,
     `      watch:ocean,hoard:wine,armory:copper,ritual:violet,album:wine,workshop:copper,`)
 put(`     armory:[1.773,1.471,.822,'pike'],ritual:[1.741,1.127,.661,'mirror'],`,
     `     armory:[1.773,1.471,.822,'works'],ritual:[1.741,1.127,.661,'mirror'],`)
 put(`cells:0xac5543,
steel:0xb04c35,iron:0x526fa1,alchemy:0x208771,mirrors:0x925c9e,`,
     `    cells:0x735887,steel:0xb04c35,iron:0x952e44,alchemy:0x208771,mirrors:0x925c9e,`)
 put(`   steel:{0:'salvo',1:'cold',2:'steel',3:'flame',4:'grind',5:'bolts',6:'shield'},
   
cells:{0:'keys',1:'traps',2:'chain',3:'cold',4:'coals',5:'flame',6:'chain',7:'traps',8:'keys'},
iron:{1:'keys',2:'flame',3:'traps',4:'coals',5:'cold',6:'chain'},`,
     `   cells:{0:'chain',1:'cold',2:'keys',3:'flame',4:'warden399',5:'flame',6:'chain',7:'cold',8:'keys'},steel:{0:'salvo',1:'cold',2:'steel',3:'flame',4:'grind',5:'bolts',6:'shield'},
   iron:{0:'rose',1:'wardrobe399',2:'torch',3:'playhouse399',4:'flame',5:'cold',6:'wardrobe399'},`)
 put(`   const cargo={
    steel:[[-3.74,-.591,'crate'],[3.243,-1.92,'barrel']],
    
cells:[[-3.42,-1.32,'bone'],[3.41,-1.24,'coals']],
iron:[[-3.418,-1.48,'crate'],[3.323,-1.308,'barrel']],`,
     `   const cargo={cells:[[-3.39,-1.082,'crate'],[3.533,-.81,'coals']],
    steel:[[-3.74,-.591,'crate'],[3.243,-1.92,'barrel']],
    iron:[[-3.418,-1.48,'crate'],[3.323,-1.308,'barrel']],`)
 put(`plans[10]=[[-1.631,-1.647],[0,-2.059],[1.631,-1.647],[-2.405,.08],[-.794,.08],[.794,.08],[2.405,.08],[-1.612,1.64],[0,2.035],[1.612,1.64]];`,
     `plans[10]=[[-1.74,-1.656],[0,-2.059],[1.74,-1.656],[-2.534,.04],[-.84,.016],[.84,.016],[2.534,.04],[-1.671,1.663],[0,2.035],[1.671,1.663]];`)
 put(` if(tier23){
    if(id==='green'){
       const w=i>=4?1.654:1.526;
       box(0,.348,w-.086,.034,H+.32,H+.371,metal23);`,
     ` if(tier23){
    if(id==='green'&&den){
       const w=i>=4?1.654:1.526;
       box(0,.348,w-.086,.034,H+.32,H+.371,metal23);`)
 put(` if(tier23===3){
    if(id==='green'){
       const w=i>=4?1.654:1.526;
       box(0,.439,w-.062,.105,H+.361,H+.524,enamel23,brass);`,
     ` if(tier23===3){
    if(id==='green'&&den){
       const w=i>=4?1.654:1.526;
       box(0,.439,w-.062,.105,H+.361,H+.524,enamel23,brass);`)

 // The theatre, wardrobe, jailer's crest and false footprints are the
 // authored V8 meshes. The gallery callback supplies their local basis.
 put(`   if(!cave&&w>1.17){`,
     `   if(kind==='wardrobe399'){
      cupboard39(0,-.389,.031,w*.953,H-.376,i===1?'seal':'bottles');
      const s=.45*w;
      stack39(-s*.415,-.387,H-.364,2,.334);
      candle(s*.453,-.405,H-.31,.992);
      if(tier23>=2){
        for(let j=0;j<4;j++)box((j-1.5)*.216,-.209,.181,.258,H-.117,H+.017+j*.054,chestnut,oak);
        lamp(0,-.99,1.311,'aura',.366,.615)
      }
      return
   }
   if(kind==='playhouse399'){
      // A stage arch. Local extrusions face the audience. All reliefs are closed solids.
      const [x0,y0]=route(...rear[i]),[x1,y1]=route(...rear[i+1]),dx=(x1-x0)/L,dy=(y1-y0)/L;
      const front=(x,y,z)=>[(x1+x0)*.5+dx*x-dy*y,(y1+y0)*.5+dy*x+dx*y,z];
      const cast=(path,y,depth,m,c=m)=>{
          set((x,z,d)=>front(x,-d,z));solid(path,y,y+depth,m,c);set(front)
      }
      function bar(x,z,u,h,y,d,m,c,r){
        const l=hypot(u-x,h-z),a=(h-z)*r*.5/l,b=(x-u)*r*.5/l;
        cast([[x+a,z+b],[u+a,h+b],[u-a,h-b],[x-a,z-b]],y,d,m,c)
      }
      const stud=(x,y,z,r,m,c=m,n=8)=>cast(Array.from({length:n},(_,j)=>[x+r*cos(j*2*PI/n),z+r*sin(j*2*PI/n)]),y,r*.61,m,c);
      const velvet=swatch('1c0c14 380e1d 591129 8c1f34 ae3444 d05659'),plum=swatch('130d17 211021 340e22 551229 7d2330 983945');
      const dusk=swatch('0b0a15 151325 241f38 332e53 423870 584d8c');
      const ochre=swatch('211017 49201c 77422c ad673c da924f f6c268');
      const chalk=swatch('241820 4a3129 795740 a87953 d9b886 f4d5a5');
      const amethyst=swatch('20192a 32243e 574575 8b74bf dbb7f9'),light=swatch('ffe3b2');
      const e=tier23,gold=e>=2?brass:copper,peak=H+.423+e*.29;
      // The planked door is a painted set. Smaller arches separated in depth
      // suggest a long corridor between heavy drapes.
      cap(0,-.33,4.783,.309,.034,peak-.043,chestnut,oak,.037);
      cap(0,-.354,4.719,.442,peak-.13,peak+.046,ink,gold);
      for(let j=0;j<3;j++)cap(0,-.33,4.901-.153*j,.53-.09*j,peak-.031+.075*j,peak+.049+.075*j,j===1?chestnut:ink,j===1?gold:oak,.051);
      for(let j=-9;j<=9;j++)box(j*.239,-.51,.226,.083,.074,peak-.09,j%2?dusk:ink);
      const rise=1.945+e*.186;
      for(let j=3;j>=0;j--){
        const w=.358+j*.218,t=rise-.319*(3-j),off=.703-.046*j;
        if(j===3)cap(0,-off,2*w,.058,.168,t-.039,ink,dusk39);
        for(let s of sides39)bar(w*s,t-.067,0,t+.443,off+.066,.032,dusk39,j%2?smoke:sea,.081);
        for(let s of sides39)bar(w*s,.19,w*s,t-.071,off+.035,.062,dusk39,j%2?smoke:sea,.086)
      }
      // The last slit catches cold air. Doorjamb, latch and doorknob read as one false exit.
      for(let j=-3;j<=3;j++)box(j*.094,-.803,.089,.074,.196,1.285-.073*abs(j),j<2?dusk39:smoke);
      for(let d of [-1,1])bar(.336*d,1.046,0,1.312,.846,.022,smoke,dusk39,.063);
      box(.28,-.864,.028,.017,.217,1.024,ice39);
      box(-.006,-.853,.603,.041,.19,.228,cold);
      stud(-.166,.831,.662,.043,brass,cream);
      for(let j=0;j<3;j++){
        box(0,-.986+.163*j,1.984-.142*j,.322,.016,.063+j*.072,ink,j%2?dusk39:smoke);
        box(0,-1.147+.163*j,1.841-.142*j,.042,.032+j*.072,.049+j*.072,copper,brass)
      }
      lamp(.173,-1.06,1.141,'cold',.78,.917);
      // The tall stage frame and a pair of fluted wings grow with the room.
      for(let s of sides39){
        const x=2.329*s;
        for(let [wid,z,t,m,c] of [[.35,.034,peak+.161,chestnut,oak],[.476,.131,.371,ink,gold],[.469,peak-.251,peak-.062,ink,gold],[.514,peak+.089,peak+.211,ink,brass]]){
          cap(x,-.369,wid,wid,z,t,m,c,.066)
        }
        for(let j=-1;j<=1;j++)box(x+j*.084,-.556,.029,.035,.347,peak-.22,j?oak:copper);
        if(e>=1){
          post(x,-.364,.152,.162,peak+.182,peak+.285,oak,brass,7);
          candle(x,-.359,peak+.29,1.21);
          if(e>=2){
            for(let d of sides39)bar(x+.149*d,peak+.231,x+.171*d,peak+.566,.462,.043,oak,gold,.045);
            post(x,-.364,.21,.23,peak+.563,peak+.614,ink,brass,6);
            post(x,-.364,.141,.15,peak+.609,peak+.747,copper,brass,5);
            post(x,-.364,.052,.054,peak+.742,peak+.852,brass,light,4)
          }
        }
        // Each pleat narrows at its tie. The gold edging casts a real shadow.
        const tie=1.073+.102*e;
        for(let j=0;j<8;j++){
          const px=(z,n)=>{
            if(z<tie)return 1.721+(n-4)*(.16-.088*z/tie);
            const q=(z-tie)/(peak-tie);return 1.721+(n-4)*(.072+.174*q)-q*.523
          };
          const piece=(a,b,y,material)=>{
            const f=(z,q)=>[s*px(z,q),z];
            cast([f(a,j),f(a,j+1),f(b,j+1),f(b,j)],y,.178,plum,material)
          };
          const low=.095+(j%2)*.083,y=.703+(j%2?.052:.138)+.025*cos(j*1.46);
          piece(low,tie,y,j%2?plum:velvet);piece(tie,peak-.009,y,j%2?plum:velvet);
          if(e>=1)piece(low+.072,low+.103,y+.009,gold);
          if(j===0||j===7)for(const [a,b] of [[low,tie],[tie,peak-.008]])bar(px(a,j)*s,a,px(b,j)*s,b,y+.186,.033,gilt39,gold,.042)
        }
        for(let k=0;k<2;k++)bar(1.361*s,tie-.077+.067*k,2.053*s,tie+.093+.067*k,1.071,.058,copper,brass,.075);
        for(let k=0;k<2;k++){
           let xx=(1.376+k*.153)*s;
           bar(1.415*s,tie+.028,xx,tie-.29-k*.116,1.143,.053,oak,gold,.042);
           stud(xx,1.177,tie-.291-k*.116,.064,copper,brass);
           cast([[xx-.081,tie-.527-k*.116],[xx+.081,tie-.527-k*.116],[xx+.037,tie-.373-k*.116],[xx-.037,tie-.373-k*.116]],1.139,.048,copper,ochre)
        }
        // Scalloped valance and thick gathered seams.
        for(let j=0;j<10;j++){
           const p=u=>[s*(u*2.347),peak-.154-(.334+.083*e)*sin(PI*u)];
           const [a,b]=p(j/10),[k,t]=p((j+1)/10);
           cast([[a,b],[k,t],[k,peak+.025],[a,peak+.025]],.962,.121,plum,j%2?plum:velvet);
           bar(a,b,k,t,1.092,.043,copper,gold,.049);
           if(e>=1&&j%2===1){
             bar(a,b,a,b-.128,1.126,.023,oak,gold,.028);
             stud(a,1.15,b-.149,.034,gilt39,gold,6)
           }
        }
        if(e===3)for(let j=0;j<3;j++){
          const xx=(.58+j*.315)*s,t=peak+.486+.193*(2-j);
          cast([[xx-.15,peak+.174],[xx+.147,peak+.174],[xx+.209*s+.045,t-.136],[xx+.162*s,t]],.093,.138,ink,j===1?ochre:oak);
          bar(xx,peak+.284,xx+.162*s,t-.019,.243,.047,gilt39,brass,.041)
        }
        lamp(1.423*s,-1.357,tie+.45,'aura',.53,.653)
      }
      // Half gilt and half carved wood. Negative spaces in the expression are deep
      // umber inlays. Offset levels keep the smile and stepped brows legible.
      const k=.687+.094*e,base=peak+.262;
      const P=(u,v)=>[u*k,base+v*k];
      const panel=(a,y,m,c,h=.076)=>cast(a.map(([u,v])=>P(u,v)),y,h,m,c);
      for(let s of sides39){
        const cheek=s<0?chalk:ochre;
        const mask=[[0,-.899],[s*.269,-.796],[s*.642,-.371],[s*.744,.538],[s*.407,.731],[0,.543]];
        panel(mask.map(([u,v])=>[u*1.134,v*1.13]),.421,ink,e>=2?oak:chestnut,.741);
        panel(mask,1.164,copper,cheek,.132);
        panel([[s*.151,-.013],[s*.199,-.163],[s*.527,-.268],[s*.634,.013],[s*.432,.094]],1.31,cheek,s>0?oak:cloth);
        panel([[s*.078,.186],[s*.157,.027],[s*.397,.031],[s*.591,.275],[s*.341,.197]],1.402,copper,ink,.043);
        bar(...P(s*.153,.284),...P(s*.557,.397),1.313,.054,chestnut,oak,.063);
        if(e>=1)bar(...P(s*.183,.32),...P(s*.469,.398),1.368,.031,gilt39,brass,.036);
        panel([[0,-.244],[s*.132,-.161],[s*.037,.263],[0,.319]],1.361,oak,s<0?parchment:ochre,.112);
        panel([[0,-.562],[s*.228,-.508],[s*.491,-.241],[s*.16,-.34],[0,-.34]],1.473,chestnut,ink,.026);
        if(e>=1){
          const a=P(.626*s,.477);
          stud(a[0],1.317,a[1],.049,copper,brass,6)
        }
        if(e>=2){
          const a=P(s*.279,.118);
          stud(a[0],1.456,a[1],.057,amethyst,s>0?cream:ice39,4)
        }
        if(e===3){
          panel([[s*.03,.548],[s*.445,.647],[s*.631,.997],[s*.297,.862],[0,1.117]],.987,oak,gold,.297);
          const a=P(s*.498,.883);
          stud(a[0],1.33,a[1],.058,copper,cream,6)
        }
      }
      if(e===3){
        panel([[-.153,.732],[0,.561],[.153,.732],[0,1.149]],1.336,ink,brass);
        panel([[-.09,.75],[0,.65],[.09,.75],[0,1.004]],1.414,oak,amethyst);
      }
      lamp(-.413,-1.866,base+.43,'aura',.425,.574);
      if(e>=2)lamp(.751,-1.513,base-.274,'cold',.346,.457);
      return
   }

   if(kind==='warden399'){
      // Family crest, cast entirely in its wall's basis. Extrusions use local X, Z and depth.
      const [x0,y0]=route(...rear[i]),[x1,y1]=route(...rear[i+1]),dx=(x1-x0)/L,dy=(y1-y0)/L;
      const front=(x,y,z)=>[(x1+x0)*.5+dx*x-dy*y,(y1+y0)*.5+dy*x+dx*y,z];
      const cast=(path,y,depth,m,c=m)=>{
          set((x,z,d)=>front(x,-d,z));solid(path,y,y+depth,m,c);set(front)
      };
      function plate(x,y,z,w,h,m,c,depth=.084,cut=.05){
        let X=w/2,Z=h/2,b=min(cut,min(X,Z)*.62);
        cast([[x-X+b,z-Z],[x+X-b,z-Z],[x+X,z-Z+b],[x+X,z+Z-b],[x+X-b,z+Z],[x-X+b,z+Z],[x-X,z+Z-b],[x-X,z-Z+b]],y,depth,m,c)
      }
      function bar(x,z,u,h,y,d,m,c,r){
        const l=hypot(u-x,h-z),a=(h-z)*r*.5/l,b=(x-u)*r*.5/l;
        cast([[x+a,z+b],[u+a,h+b],[u-a,h-b],[x-a,z-b]],y,d,m,c)
      }
      const stud=(x,y,z,r,m,c=m,n=8)=>cast(Array.from({length:n},(_,j)=>[x+r*cos(j*2*PI/n),z+r*sin(j*2*PI/n)]),y,r*.61,m,c);
      const h=H+(.288+.184*tier23),bronze=tier23>=2?brass:copper,mount=tier23===3?brass:silver;
      const purple=swatch('0f0d17 211728 332342 503360 77457d 9868a8');
      const dusk=swatch('0d0e18 161423 231d30 35304b 4a405e 765e82');
      const facet=swatch('1d1239 311d5f 513584 7754bb ad8cd8 dcc0f4');
      const star=swatch('d0aaff');
      // Keep the grate visible between the two tall pedestals.
      window39(0,min(w*.48,1.42),H,2,0);
      for(const d of sides39){
        const x=d*1.418,t=h+.394+.187*tier23;
        for(const [w,z,z2,m,top] of [[.44,.115,t+.083,slate,stone],[.501,H-.159,H+.059,ink,bronze],[.477,h+.052,h+.129,bronze,brass],[.52,t-.115,t+.071,ink,bronze],[.369,t+.069,t+.186,slate,stone]]){
          cap(x,-.195,w,w,z,z2,m,top,.048)
        }
        plate(x,.419,h+.061,.196,.413,ink,purple,.042,.071);stud(x,.468,h+.082,.071,bronze,brass,6);
        for(let j=0;j<3;j++)box(x+(j-1)*.077,-.434,.036,.035,H-.204,h-.155,j===1?bronze:ink);
        for(let j=0;j<5;j++)box(x+(j-2)*.066,-.076,.042,.309,t+.123,t+.287-.047*abs(j-2),slate,mount);
        if(tier23){
          post(x,-.21,.203,.203,t+.183,t+.289,ink,mount,7);
          post(x,-.21,.16,.16,t+.292,t+.426,gilt39,brass,7);
          for(const s of [-1,1])bar(x+.156*s,t+.277,x+.192*s,t+.64,.326,.081,ink,mount,.066);
          candle(x,-.249,t+.412,1.17);
        }
        if(tier23>=2)for(let j=0;j<2;j++){
          const x2=x+d*(.436+j*.136),z=h+.711-j*.325;
          const path=[[x+.114*d,h-.074],[x2-.03*d,z+.162],[x2+.128*d,z+.186],[x2+.109*d,z-.024],[x+.143*d,h-.37]];
          cast(path,.182,.169,ink,dusk);bar(x+.143*d,h-.164,x2,z+.091,.359,.053,slate,mount,.067)
        }
      }
      box(0,-.118,2.553,.448,H-.028,h+.114,ink,dusk);
      for(let j=-5;j<=5;j++)plate(.216*j,.323,.5*(H+h),.198,h-H+.155,ink,j%2?purple:dusk,.073);
      for(const q of [-1,1])box(0,-.149,2.7,.548,q>0?h+.019:H-.114,q>0?h+.103:H-.034,ink,bronze);
      // A three-dimensional U shackle with a bright outer catch.
      const Z=h+.153,sz=.64+tier23*.109;
      const xy=(x,z)=>[x*sz,Z+z*sz];
      for(const d of sides39){
        const curve=a=>xy(d*.759*cos(a),1.054+.791*sin(a));
        const arc=(ro,depth,y,m,c)=>{
            bar(...xy(d*.759,.364),...curve(.04),y,depth,m,c,ro);
            for(let j=0;j<6;j++)bar(...curve((j-.133)*PI/12),...curve((j+1.12)*PI/12),y,depth,m,c,ro)
        };
        arc(.358,.276,.077,ink,slate);
        arc(.202,.063,.355,slate,silver);
        arc(.041,.032,.419,silver,pearl39);
        const [x,z]=curve(.273);
        if(tier23===3)for(let j=0;j<2;j++)plate(x,.429,z-.214*j,.382,.099,ink,brass,.049,.021);
      }
      const W=2.363*sz,B=1.521*sz;
      const outer=[[-1.107,-.201],[-.834,-.58],[0,-.787],[.834,-.58],[1.107,-.201],[1.107,.561],[.859,.773],[-.859,.773],[-1.107,.561]];
      for(const [m,c,y,width,depth] of [[ink,bronze,.179,1.079,.321],[gilt39,brass,.51,1.021,.096],[ink,dusk,.614,.915,.118],[dusk,purple,.735,.837,.031]]){
        cast(outer.map(([x,z])=>xy(x*width,z*width)),y,depth,m,c)
      }
      // Split face, brass bezels, cold inset and actual keyhole.
      for(const d of sides39){
        const x=d*sz;
        cast([[.077,-.498],[.714,-.352],[.871,-.126],[.871,.33],[.077,.39]].map(([x,z])=>xy(x*d,z)),.767,.025,dusk,slate);
        for(const k of [-1,1])stud(x*.853,.798,Z+sz*(.126+k*.342),.073,bronze,brass,7);
        bar(x*.543,Z+.557*sz,x*.796,Z+.364*sz,.773,.037,copper,brass,.043);
        bar(x*.543,Z-.391*sz,x*.782,Z-.187*sz,.79,.023,copper,brass,.046);
        if(tier23>=1){
           // Traversing chain over each wall return.
           const end=(l)=>[d*(.974*sz+(1.408-.974*sz)*l),Z+sz*.277+.477*l-.204*sin(l*PI)];
           for(let j=0;j<5;j++){
             const [a,b]=end(j/5),[c,e]=end((j+1)/5);
             bar(a,b,c,e,.642,.077,ink,silver,.102);
             stud(a,.721,b,.078,ink,j%2?brass:slate,6);stud(a,.769,b,.036,ink)
           }
        }
      }
      stud(0,.801,Z+.175*sz,.505*sz,ink,brass,10);
      stud(0,.891,Z+.175*sz,.42*sz,gilt39,brass,10);
      stud(0,1.107,Z+.175*sz,.263*sz,ink,ink,10);
      cast([[-.185,-.366],[.185,-.366],[.103,.116],[-.103,.116]].map(([x,z])=>xy(x,z)),1.12,.071,ink,ink);
      cast([[-.103,-.301],[.103,-.301],[.067,-.051],[-.067,-.051]].map(([x,z])=>xy(x,z)),1.193,.009,ink,facet);
      stud(0,1.247,Z+.194*sz,.087*sz,facet,tier23>=2?star:cold,6);
      if(tier23===3){
        const [,peak]=xy(0,1.849);
        plate(0,.375,peak,.508,.337,ink,brass,.129);
        for(const d of sides39)bar(d*.105,peak,d*.427,peak+.242,.387,.058,slate,mount,.057);
        cast([[-.264,peak],[0,peak-.336],[.264,peak],[0,peak+.419]],.504,.061,gilt39,brass);
        cast([[-.169,peak],[0,peak-.223],[.169,peak],[0,peak+.282]],.571,.084,ink,facet);
        stud(0,.678,peak,.066,star,star,4);
        lamp(0,-.742,peak+.126,'cold',.334,.561);
      }
      for(const d of sides39)lamp(d*1.034,-1.053,Z+.53*sz,'aura',.365,.355);
      lamp(0,-1.199,Z+.52,'aura',.486,.244);
      return;
   }

   if(!cave&&w>1.17){`)
 put(` function floorArt39(){`,
     ` function floorArt39(){
   if(id==='iron'){
      // Painted boot soles lead both ways. A heel leaves a square print before the rounded toe.
      if(tier23>=1){
        const trail=(x,y,a,m)=>{
          const foot=(u,v)=>[x+u*cos(a)-v*sin(a),y+u*sin(a)+v*cos(a)];
          solid([[-.069,.131],[.064,.131],[.069,.048],[-.069,.048]].map(p=>foot(...p)),.014,.028,ink,m);
          solid([[-.073,.022],[.067,.022],[.081,-.106],[.041,-.168],[-.047,-.15],[-.092,-.069]].map(p=>foot(...p)),.014,.03,ink,m);
          if(tier23===3)for(let k=0;k<2;k++)rail(...foot(-.069,-.047-k*.046),...foot(.062,-.058-k*.046),.03,.034,.02,oak)
        };
        for(let z=0;z<6;z++)trail(z%2?-.15:.138,1.786-z*.42,z%2?-.153:.128,tier23===1?oak:brass);
        if(tier23===3)for(let d of [-1,1])for(let n=0;n<3;n++)trail(d*(.199+n*.157),-.781-n*.427,d*.373,n===2?oak:brass)
      }
      // A low chest full of scenic bolts of fabric and a stand with a roll of canvas.
      const sx=-3.127,sy=.624;
      crate39(sx,sy,1.05,.739,.017,.552);
      cap(sx,sy,1.147,.796,.443,.557,ink,gilt39,.055);
      cap(sx,sy,1.063,.697,.555,.585,ink,ink);
      for(let j=0;j<4;j++){
        const d=j%2?1:-1,u=sx+(j<2?-.217:.212),v=sy+d*.146,b=.729+.187*(1+sin(j*3.85));
        post(u,v,.161,.152,.54,b,[red,cloth,sea,lilac][j],parchment,9);
        post(u,v,.064,.057,b,b+.004,ink,chestnut,7);
        post(u,v,.17,.161,b-.104,b-.05,bronze,gilt39,9);
      }
      if(tier23>=1){
        const bx=3.155,by=.464;
        counter39(bx,by,1.112,.022,.618);
        for(let j=0;j<4;j++){
          box(bx-.216+.063*cos(j*2.149),by+.053,.454,.342,.645+j*.061,.709+j*.061,chestnut,j%2?parchment:cloth);
        }
        jar39(bx+.23,by-.1,.719,.081,.217,sea,gilt39);
        candle(bx+.336,by+.191,.708,1.45);
        if(tier23>=2){
          const x=bx+.051;
          for(let d of [-1,1]){
            box(x+d*.371,by-.286,.061,.092,.742,1.402,chestnut,brass);
            post(x+d*.371,by-.286,.057,.058,1.398,1.485,brass,cream,6)
          }
          box(x,by-.286,.837,.09,1.341,1.412,oak,gilt39);
          for(let j=-2;j<=2;j++){
            let dz=.875+.097*(j%3);
            box(x+j*.117,by-.253,.123,.064,dz,1.37,j%2?red:sea,brass);
            box(x+j*.117,by-.259,.134,.078,dz,dz+.046,gilt39,brass)
          }
        }
      }
      return
   }
`)
 put(` const additions=ornaments392(original,state).concat(architecture394(original,state));`,
     ` const additions=id==='iron'?architecture394(original,state):ornaments392(original,state).concat(architecture394(original,state));`)
 put(` case 'armory':{
   apron(3.622,slate);
   for(const d of d2){
     beam(1.352*d,-.134,.148,1.486,.29,wood);
     brace(-1.148*d,.141,1.681*d,2.229,-.196,.177,wood,.184);
     tube([1.51*d,-.196,2.087],[2.106*d,-.195,2.496],.178,.009,steel,pearl,4);
     bar(1.26*d,.883,1.538*d,.883,.457,.054,copper);
     if(i)ribbon(d*1.418,.207,1.317,.683,1.365,keyed)
   }
   ridge(0,.004,.191,[[0,.644,ink],[.294,1.041,steel],[1.061,1.141,slate],[1.572,.921,steel],[1.891,.625,ink],[2.028,.24,accent]],12);
   for(const d of d2){
     face([[.182*d,.302],[.923*d,.592],[1.026*d,1.394],[.157*d,1.014]],.852,.439,ink,steel);
     brace(.2*d,.359,.846*d,.606,1.091,.082,copper,.074);
     brace(.109*d,1.341,1.087*d,1.599,.883,.622,slate,.185);
     brace(.143*d,1.145,.871*d,1.376,.974,.372,ink,.194);
     if(ii)for(let j=0;j<3;j++)block((.29+j*.139)*d,1.082,.555+j*.049,.055,.049,.309,ink)
   }
   block(0,1.097,.419,.207,.28,1.519,slate,brass);
   ridge(0,-.15,2.056,[[0,.216,copper],[.293,.398,keyed],[.674,.363,wine,-.138,.283],[.827,.183,wine,-.198,.643],[.618,.041,keyed,-.241,1.095]],9);
   if(cap)cab(0,1.238,1.574,.171,wine);
   emit('helm',-.699,1.766,1.484,1,.901);break
 }`,
     ` case 'armory':{
   // Ladle, lip and spillway share the workshop's west-wall beam.
   apron(3.622,slate);
   const furnace=(x,y,z,kind,size,power)=>model.lights.push([cx+(x+y)*M*scale,cy+(x-y)*M*scale,cz+z*scale,kind,size,power,0]);
   for(const d of d2){
     const u=d*1.351,t=1.328+rank*.296;
     ridge(u,-.151,.126,[[0,.312,ink],[.254,.319,steel],[.301,.281,slate],[t-.154,.262,ink],[t,.317,copper],[t+.101,.297,accent]],8);
     for(const z of [.61,t-.223,t+.106])pin(u,-.151,z,.329,.096,ink,accent);
     for(const s of [-1,0,1])block(u+.115*s,.134,.369,.057,.091,t-.585,ink,slate);
     tube([u,-.031,.921],[d*.835,.11,1.119],.172,.142,steel,copper,7);
     if(i)brace(.881*d,.337,u,.816,.075,.148,copper,.111);
     if(ii)for(const e of [-1,1])bar(u+e*.271,t+.115,u+e*.251,t+.496,.041,.067,slate);
     furnace(u,-.151,t+.251,cap?'fire':'sparks',.625,.689)
   }
   for(const d of d2){
     tube([d*.788,0,1.403],[d*1.121,.124,1.612],.148,.173,copper,brass);
     tube([d*1.121,.124,1.612],[d*1.071,.124,1.138],.168,.131,slate,mountMetal());
     tube([d*1.071,.124,1.138],[d*.733,.062,.882],.122,.141,copper,slate)
   }
   function mountMetal(){return ii?brass:copper}
   // A beveled cast-iron body, its hollowed rim filled with incandescent ore.
   ridge(0,.141,.174,[[0,.568,ink],[.129,.646,copper],[.275,.613,slate],[.964,.829,ink],[1.041,.891,steel],[1.179,.939,copper],[1.279,.953,ink],[1.383,.979,accent],[1.463,.963,steel],[1.466,.724,wine],[1.37,.681,flame]],16);
   pin(0,.141,1.546,.666,.026,wine,flame,16);
   for(let j=0;j<12;j++){
     const a=j*PI/6,x=cos(a),y=sin(a);
     pin(.481*x,.141+.481*y,1.581,.119,.024,flame,j%3===0?keyed:gold,6);
     if(j===3)continue;
     tube([x*.576,.141+y*.576,.432],[x*.86,.141+y*.86,1.245],.056,.074,ink,accent,5);
     pin(.906*x,.141+.906*y,1.422,.061,.116,ink,accent,6)
   }
   // The triangular nose is lined in refractory brick. An open trough continues onto the apron.
   for(const d of d2){
     tube([d*.243,.826,1.559],[d*.157,1.365,1.334],.093,.092,slate,accent,5);
     tube([d*.483,.965,.164],[d*.453,1.47,.144],.114,.122,ink,steel,4)
   }
   tube([0,.813,1.538],[0,1.353,1.314],.168,.112,flame,gold,6);
   tube([0,1.354,1.32],[.021,1.399,.198],.109,.063,flame,gold,6);
   tube([-.057,1.423,1.311],[-.021,1.44,.201],.035,.023,gold,gold,4);
   block(0,1.327,.026,1.094,.668,.136,ink,copper);
   block(0,1.336,.168,.782,.401,.067,wine,flame);
   for(const d of d2)pin(.279*d,1.226,.202,.094,.084,flame,gold,7);
   furnace(0,.14,1.637,'fire',1.125,.827);
   furnace(.092,1.399,.319,'sparks',.617,1.086);
   if(cap)furnace(-.362,.347,1.628,'fire',.763,.475);
   emit('pour',-.535,1.386,.694,0,1.068);break
 }`)
 put(`   steel:[1.11,.69,.97,0,'x',.83,1.96,1.11,'steps'],
   
cells:[.96,.97,.99,.14,'x',.06,2.37,1.02,'bars'],
iron:[.64,.86,.89,.16,'y',.18,2.38,.69,'bars'],`,
     `   cells:[.99,.99,1,.13,'y',.15,2.54,.84,'bars'],steel:[1.11,.69,.97,0,'x',.83,1.96,1.11,'steps'],
   iron:[.877,.827,1,.04,'y',.14,2.327,.773,'round'],`)
 put(`cells:[1.27,1.16],
steel:[1.29,1.08],iron:[1.114,1.22],alchemy:[1.108,1.22],`,
     `   cells:[1.235,1.17],steel:[1.29,1.08],iron:[1.192,1.116],alchemy:[1.108,1.22],`)
 put(`   steel:['gallery','długa galeria z bocznym arsenałem',-24,
     [[-4.58,-.12],[-4.58,-1.47],[-3.38,-2.61],[.24,-2.61],[1.16,-3.62],[3.32,-3.62],[4.42,-2.48],[4.42,-.33]],
     [[4.42,1.52],[2.67,1.52],[2.18,2.95],[-2.25,2.95],[-2.84,1.68],[-4.58,1.68]]],
   
cells:['stockade','galeria narzędzi kaźni',-9,
     [[-4.29,-.31],[-4.29,-2.02],[-3.01,-3.04],[-1.39,-3.04],[-.96,-3.94],[.96,-3.94],[1.39,-3.04],[3.01,-3.04],[4.29,-2.02],[4.29,-.31]],
     [[4.29,1.62],[3.27,2.24],[1.91,2.24],[1.34,3.54],[-1.34,3.54],[-1.91,2.24],[-3.27,2.24],[-4.29,1.62]]],
iron:['stockade','zębaty dziedziniec',10,
     [[-4.1,-.28],[-4.1,-2.32],[-2.37,-2.32],[-2.37,-3.38],[2.37,-3.38],[2.37,-2.32],[4.1,-2.32],[4.1,-.28]],
     [[4.1,1.42],[2.34,1.63],[1.94,3.2],[.76,3.2],[.76,3.94],[-.76,3.94],[-.76,3.2],[-1.94,3.2],[-2.34,1.63],[-4.1,1.42]]],`,
     `   cells:['stockade','cela ze śluzą rygli',-8,[[-4.09,.28],[-4.09,-1.62],[-3.13,-2.62],[-1.85,-2.62],[-1.54,-3.62],[1.54,-3.62],[1.85,-2.62],[3.13,-2.62],[4.09,-1.62],[4.09,.28]],[[4.09,1.5],[2.67,1.94],[1.75,3.21],[-1.75,3.21],[-2.67,1.94],[-4.09,1.5]]],steel:['gallery','długa galeria z bocznym arsenałem',-24,
     [[-4.58,-.12],[-4.58,-1.47],[-3.38,-2.61],[.24,-2.61],[1.16,-3.62],[3.32,-3.62],[4.42,-2.48],[4.42,-.33]],
     [[4.42,1.52],[2.67,1.52],[2.18,2.95],[-2.25,2.95],[-2.84,1.68],[-4.58,1.68]]],
   iron:['gallery','wrota fałszywych tropów',-4,[[-4.102,.1],[-4.102,-1.631],[-2.755,-2.374],[-2.431,-3.355],[2.431,-3.355],[2.755,-2.374],[4.102,-1.631],[4.102,.1]],[[4.102,1.51],[2.638,1.836],[1.969,3.027],[.969,3.209],[.862,3.76],[-.862,3.76],[-.969,3.209],[-1.969,3.027],[-2.638,1.836],[-4.102,1.51]]],`)
 }))
 // A return gate rises from the sill. The matching marks above and
 // below the opening remain readable when the carrier hides the sill.
 before(" if(id==='returngate'&&(A||B)){",` if(id==='returngate'){
   const trim12=r?10:9;
   // The front sill already has inlaid arrows in the base model.
   block(0,.104,.043,.764,.194,.075,1);
   block(0,0,1.204,.356,.428,.206,trim12);
   for(const side of ss){
     block(0,side*.219,1.204,.326,.032,.172,8);
     for(const edge of ss){
       rod([edge*.112,side*.241,1.166],[0,side*.241,1.249],.029,33,.029,5);
       if(side>0)rod([edge*.136,.159,.084],[0,.058,.084],.024,trim12,.024,5)
     }
   }
 }
`)
 // Rank III A uses two extra runners outside the clipped grille.
 // Keep those rods inside its lintel through the entire closure.
 put('block(i*.303,-.03,1.762-1.092*fall,.089,.129,1.014,9)',
     `const low12=1.255-1.092*fall,high12=Math.min(1.30,low12+1.014);
     block(i*.303,-.03,(low12+high12)/2,.089,.129,high12-low12,9)`)
 // The field clips moving bars to the aperture. A static office case has
 // no floor clip, so pose the bars inside their runners before sizing.
 before('        spec[id]={pal:source.m,items,trap}',`        if(id==='returngate'||id==='gate'){
          const models={}
          for(const [rank,key] of [[1,'I'],[2,'II'],[3,'IIIA']]){
            const parts=items[rank]
            for(const p of parts)if(p.rig?.name==='grille')
              p.v=TrapMotion39.transform(p.v,p.rig,.895)
            models[id+'-'+key]=Object.fromEntries(parts.map((p,i)=>[i,p]))
          }
          const pack=GHArt399.extend({models,m:source.m})
          for(const [rank,key] of [[1,'I'],[2,'II'],[3,'IIIA']])
            items[rank]=Object.values(pack.models[id+'-'+key])
          spec[id]={pal:pack.m,items,trap}
          continue
        }
`)
 // Short, narrow wave reports need enough space for the map link after
 // translating the title and the amount withdrawn by a hungry Heart.
 before('#card.ws .ws-tale .ws-link{color:#ffc86d;font-weight:700}',`
@container (max-width:400px) and (max-height:250px) {
  #card.ws button.ws-event .ws-tale{gap:1px;padding:0 2%}
  #card.ws button.ws-event .ws-tale b{font-size:16px}
  #card.ws button.ws-event .ws-tale span{line-height:1.04}
  #card.ws button.ws-event>:is(img,canvas){width:26%}
}
`)
 // Keep the existing per-pixel lookup after the last locked case is
 // unlocked as well. Nearest-centre selection remains the fallback for
 // an actor, a shelf edge or any uncovered pixel of the stand.
 put('const choose8=view.base.parts.some(q=>q.panes8)?',
     'const choose8=view.exhibits?.length?')
 put('q.project?view.exhibits.findIndex(o=>o.id===q.project)+2:1',
     '(q.project||q.level)?view.exhibits.findIndex(o=>o.id===(q.project||q.level))+2:1')
})
