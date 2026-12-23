  // Cabinet of curiosities. Each commission specifies pigment, location and
  // subject. '+' layers the scenery. The final optional prop is in the foreground.
  // Keep the entire action in the middle 90 x 90 for the landscape codex crop.
  (() => {
    const plates = {
      crystal:'rose roots+seal heart teeth', infusion:'soul cave potion', gift:'gold vault bard bag', pact:'rose nave+chains parchment',
      spikes:'steel forge spikes blood', cooldown:'steel gears clock', walls:'ash tower arrows', powder:'fire forge powder',
      arrows:'fire blaze arrows', gate:'steel nave+chains bars', web:'ice web skull spider', fire:'fire blaze demon flame',
      mimic:'ash cave mimic', trapdoor:'violet cave abyss', cage:'ash chains cage', portrait:'violet nave frame',
      spider:'violet web spider', ghost:'ice frost ghost', monster:'gold tower warlord', loottrap:'toxic vault chest potion',
      disarm:'ash chains lock', suicide:'rose gears skull spikes',
      essence:'soul cave shards', income:'soul nave coins', usurer:'violet vault balance', dig:'steel cave pick',
      mole:'gold cave goblin pick', harvest:'soul grave scythe', soul:'soul moon+grave lich scythe',
      greed:'gold forest fleece', fever:'fire blaze coins', depth:'violet tower stairs', infamous:'gold tower heart coins',
      collector:'gold vault book', miser:'gold cave bag', lonely:'ice moon+grave wanderer', maze:'steel tower maze',
      haunt:'violet moon+grave ghost', echo:'ice cave scream', panic:'violet forest panic', hgallery:'soul grave frame skull',
      curse:'violet roots heart skull', deaf:'steel tower bars chains', trails:'toxic forest thief', cursed:'ash chains shield',
      sticky:'violet web spikes', wildfire:'fire forest+blaze flame', blood:'rose seal chalice', calm:'ice storm clock',
      well:'ice moon whirlpool', echofire:'fire gears spikes', glass:'ice frost heart', nopick:'gold chains coins lock',
      gambler:'rose vault dice', choir:'violet nave chorus', hunger:'rose roots spikes teeth', chronicle:'violet grave book',
      granary:'soul grave bag', bank:'soul tower chest', tempered:'ash forge gear', bloodpact:'rose roots parchment blood',
      overload:'ice storm gear', cheapwalls:'ash tower pick', firepit:'fire forge+blaze abyss', cageghost:'soul grave cage',
      monsterroar:'ash cave ogre', sharp:'steel forge sword', heavy:'steel gears hammer', oil:'fire forge potion',
      venom:'toxic web spider potion', weakspot:'rose forest target', anatomy:'ash nave book skull', arsenal:'gold forge swords',
      nightmares:'violet moon+forest shade', oddbodies:'ash vault barbarian mug', scars:'rose forest skull slash',
      memories:'soul forest portal', survivors:'steel moon party', dread:'soul grave swarm', screams:'violet tower scream chains',
      isolation:'ice tower+chains cage', heavyair:'toxic grave shade', lastgasp:'ice grave skull', broker:'ash tower thief bag',
      luckydraw:'gold seal fate', pawnshop:'gold cave balance', deepstash:'violet cave chest', patron:'gold nave parchment',
      hoard:'gold vault chest crown', wager:'gold seal heart coins', gluttony:'ash blaze ogre mug', fasting:'violet chains heart',
      heartbeat:'rose seal heart pulse', gilded:'gold vault spikes', golddust:'gold storm coins', reliquary:'gold nave chalice',
      pack:'toxic forest gang', quickarm:'ash forge hammer gear', drawers:'gold tower drawers', lure:'gold forest bell',
      onemore:'gold nave clock', thickwalls:'steel cave tower', risen:'soul grave zombie', cell:'violet chains abyss bars',
      vaultsnap:'gold storm chest', wisps:'soul forest lights', body:'ash forest corpse', falsecall:'violet moon ghost bell',
      frames:'rose nave frame gaze', restock:'ash forge sapper powder', lullsleep:'violet moon bard', ambush:'toxic cave archer',
      cocoons:'soul web cocoons', cauldron:'toxic cave kettle', batscatter:'violet moon+tower bats',
      skullwall:'ash tower skulls', strip:'steel forge shield slash', mire:'toxic forest+roots whirlpool', farecho:'soul cave bell',
      deepsleep:'ice moon+forest priest', gearlink:'steel chains gears', blackice:'ice frost shards skull', badnews:'violet grave parchment',
      coins:'gold nave coins', tainted:'toxic grave potion skull', rhythm:'violet seal clock',
      regrow:'soul roots heart', heartcry:'rose seal scream heart', heavycrystal:'rose chains heart chains', heartroom:'rose nave altar',
      warden:'rose tower warlord heart', darkforge:'rose forge hammer', darklore:'rose seal book', heartmem:'rose forest frame heart',
      tithe:'rose vault balance', stoneheart:'steel cave+chains heart chains', bloodcredit:'rose cave parchment coins', glutton:'rose blaze ogre teeth',
      bloodflow:'rose roots chalice blood', kingsfeast:'gold blaze chalice crown', lastbreath:'rose grave skull flame',
      fearcrown:'violet grave crown', bloodbath:'rose forge sword blood', lonewolf:'steel forest ranger', palette:'soul seal mage shards',
      minimalist:'steel moon spike', cursedcrown:'rose roots skull crown', skulls:'violet grave skulls', execdiary:'ash forge book blood',
      risinglegend:'gold storm paladin', pantry:'toxic cave bag mug', copyist:'violet nave mirrors', soulmirror:'ice seal frame ghost',
      doubleedge:'ash forge swords', sharedmech:'gold gears lock', chainreact:'soul storm gears', heartecho:'violet seal twins',
      tarsulfur:'fire chains kettle', conduct:'ice storm bolt', toxicfume:'toxic cave alchemist', plague:'toxic forest zombie',
      hellpack:'fire blaze pack', bonesunbroken:'steel grave skeleton', undyingarmy:'soul grave army', abysspact:'fire seal demon parchment',
      goldendream:'gold moon chest', croesus:'gold vault skull crown',
      heartguide:'rose storm heart wings', heartdread:'rose nave shade heart', heartgreed:'rose vault heart crown',
      heartpatience:'rose roots clock', heartgrowth:'rose roots altar', heartcore:'rose cave+seal heart',
      secondheart:'rose nave twins', resonance:'soul chains book', heartpulse:'rose roots heart pulse'
    };
    const runes = {
      mech:'steel gears gear', fire:'fire forge flame', alch:'toxic seal potion', haunt:'ice moon ghost',
      undead:'soul grave skull', beast:'violet web spider', green:'toxic forest warlord',
      demons:'rose blaze demon', treasure:'gold vault crown'
    };
    const pigments = {
      rose:['#391126','#96233f','#fa5360','#ffc49e'], fire:['#421325','#b43c28','#ff8939','#ffeda9'],
      ash:['#342133','#8b4937','#e28750','#ffdfa0'], gold:['#402431','#99613d','#edac43','#fff2ab'],
      ice:['#18203c','#32558e','#70c6f5','#d6ffff'], steel:['#1c2035','#445572','#8baac4','#e0f6ff'],
      soul:['#132839','#21616b','#55cbbb','#dcffdf'], toxic:['#20253a','#426149','#91c75b','#efffba'],
      violet:['#271835','#673d88','#b184e3','#f6d8ff']
    };
    const ink='#0b0914', night='#171624', umber='#5b3131', bronze='#ac6537', gilt='#efb64f', leaf='#fff4ac';
    const steel='#53617a', silver='#adbdca', ivory='#fff3db', ruby='#dd2c43';
    function paint(id,tall,rune,fused=false) {
      // The new cards carry their own illustration brief alongside the effect.
      // Keep the rune namespace separate, even when a card has the same id.
      const entry=rune?runes[id]:UPG[id]?.plate||plates[id];
      if(!entry)return null;
      const [color,scene,focus,prop]=entry.split(' '), [dark,mid,hot,light]=pigments[color];
      const seed=ART.hash((rune?'rune:':'plate:')+id),R=ART.rnd(seed);
      const canvas=document.createElement('canvas'), w=canvas.width=tall?112:rune?64:144,h=canvas.height=tall?156:rune?64:96;
      const g=canvas.getContext('2d',{willReadFrequently:true});
      const pi=Math.PI,sides=[-1,1];
      function rect(c,x,y,a,b){g.fillStyle=c;g.fillRect(x,y,a,b)}
      function path(pts){g.beginPath();for(let i=0;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1])}
      function poly(c,...p){path(p);g.fillStyle=c;g.fill()}
      function line(c,width,...p){path(p);g.strokeStyle=c;g.lineWidth=width;g.stroke()}
      function oval(c,x,y,a,b=a,edge=0){
        g.beginPath();g.ellipse(x,y,a,b,0,0,2*pi);
        if(edge){g.lineWidth=edge;g.strokeStyle=c;g.stroke()}else{g.fillStyle=c;g.fill()}
      }
      function at(x,y,s,fn,angle=0,mirror=1){
        g.save();g.translate(x,y);g.rotate(angle);g.scale(s*mirror,s);fn();g.restore()
      }
      function twin(fn){for(const i of sides)at(0,0,1,fn,0,i)}
      function wheel(n,fn){for(let i=0;i<n;i++)at(0,0,1,()=>fn(i),i*2*pi/n)}
      function glow(x,y,r,c){
        const d=g.createRadialGradient(x,y,0,x,y,r);d.addColorStop(0,c);d.addColorStop(1,c.slice(0,7)+'00');
        rect(d,x-r,y-r,2*r,2*r)
      }
      function star(x,y,r,c=ivory){poly(c,x-r,y,x-.75,y-1,x,y-r*1.6,x+.75,y-1,x+r,y,x+.75,y+1,x,y+r*1.6,x-.75,y+1)}
      function facet(x,y,r,c=hot,b=light){
        poly(ink,x-r-1,y,x,y-r*1.4-1,x+r+1,y,x,y+r*1.4+1);
        poly(c,x-r,y,x,y-r*1.4,x+r,y,x,y+r*1.4);poly(b,x-r,y,x,y-r*1.4,x,y+.5);
        poly('#24092386',x,y,x+r,y,x,y+r*1.4);rect(ivory,x-1,y-2,1.5,1.5)
      }
      function brass(x,y,width,height){
        const ramp=g.createLinearGradient(x,y,x+width,y);
        for(const [t,col] of [[0,umber],[.09,bronze],[.23,leaf],[.29,gilt],[.47,bronze],[.76,umber],[.93,bronze],[1,gilt]])
          ramp.addColorStop(t,col);
        rect(ramp,x,y,width,height)
      }
      function rivet(x,y,r=1.5){
        oval(ink,x,y+.8,r+.5);oval(gilt,x,y,r);oval(leaf,x-r*.4,y-r*.4,r*.48)
      }
      function gear(){
        wheel(12,()=>{rect(ink,-5,-34,10,7);rect(bronze,-4,-33,8,7);rect(gilt,-4,-33,7,2)});
        oval(ink,0,0,29);oval(gilt,0,0,27);oval(umber,0,2,26);oval(bronze,0,0,24);
        oval(night,0,0,20);wheel(6,()=>{rect(bronze,-3,-21,6,20);rect(gilt,-3,-21,1,16);oval(leaf,0,-23,1.5)});
        oval(ink,0,0,12);oval(gilt,0,0,10);oval(umber,0,0,8);facet(0,0,5)
      }
      function actor(type,x,feet,size,face=1,pose='idle',variant=0){
        ydActor(g,type,x,feet,size,face,{level:3,pose,progress:.48,seed:seed+variant,t:.2,
          light:{color:light,strength:1,dx:-1},female:!!(seed%2),inv:[{type:'weapon',r:4},{type:'armor',r:4}]})
      }
      function fire(x,y,r){
        glow(x,y-r*.6,r*1.4,hot+'96');
        at(x,y,r/30,()=>{
          poly(mid,-12,-4,-14,-24,-8,-17,-1,-42,3,-23,11,-31,14,-10,6,1,-7,2);
          poly(hot,-9,-3,-10,-15,-5,-11,0,-32,4,-13,10,-19,8,-4,1,2);
          poly(light,-5,-1,-5,-8,0,-19,1,-7,5,-11,4,0,0,2)
        },R()*.38-.19)
      }
      function seal(){
        for(const z of [35,36,43])oval(light+'a0',0,0,z,z,.8);
        wheel(24,i=>{line(light+'c9',1,-2,-41,0,-38,2,-41);if(i%3===0)facet(0,-43,2.4)})
      }
      function towers(){
        for(let i=-5;i<=5;i++){
          const x=i*17,y=-23-R()*34+22*(1-Math.abs(i)/4);
          rect(ink,x-8,y,16,112);rect(night,x-6,y,9,90);
          poly(ink,x-9,y+2,x,y-24,x+9,y+2);
          for(let j=0;j<5;j++)rect(R()<.5?mid:hot,x-3,y+6+j*10,1.5,5)
        }
      }
      function scenery(s){
        switch(s){
          case 'seal':seal();break;
          case 'vitrail':
            // Stained glass rose, dark lead seams and a pointed arcade.
            at(0,-16,1,()=>{
              glow(0,0,66,light+'dc');oval(ink,0,0,43);
              wheel(12,i=>{
                poly(i%2?hot:mid,0,-38,-8,-32,-5,-22,0,-10,5,-22,8,-32);
                poly(i%2?light:hot,0,-36,-4,-31,0,-16,4,-31);
                line(ink,1,-7,-28,7,-28);facet(0,-39,2,gilt);
              });
              for (const z of [10,23,41])oval(bronze,0,0,z,z,1.3);
              oval(gilt,0,0,9);oval(light,0,0,7);
            });
            twin(()=>{
              for(let i=0;i<4;i++)at(9+i*18,23-i*i*3,1,()=>{
                poly(ink,-10,80,-10,4,0,-14,10,4,10,80);
                poly(mid,-7,80,-7,4,0,-10,7,4,7,80);
                for(let j=0;j<7;j++)poly(j%2?light:hot,0,-5+j*12,5,j*12,0,5+j*12,-5,j*12);
              });
            });break;
          case 'thorns':
            twin(()=>{
              for(let i=0;i<3;i++)at(15+i*19,0,1,()=>{
                let x=0,y=78;
                for(let j=0;j<12;j++){
                  const dir=j%2?1:-1,nx=dir*(3+R()*7),ny=y-13;
                  line(ink,7,x,y,nx,ny);line(mid,3,x-1,y,nx-1,ny);
                  poly(ink,nx,ny-4,nx+dir*13,ny-9,nx,ny+6);
                  line(hot,1,nx-1,ny+1,nx+dir*12,ny-9);
                  x=nx;y=ny;
                }
              },-.18+i*.15);
            });break;
          case 'eclipse':
            at(0,-11,1,()=>{
              glow(0,0,62,hot);
              wheel(36,i=>{
                const r=38+R()*(i%3?8:27);
                poly(hot+'bf',-4,-28,0,-r,4,-28);
                line(light,1,0,-29,0,-r+4);
              });
              oval(light,0,0,32);oval(ink,1,-2,31);
              oval(night,0,-3,27);star(-24,21,6);
            });break;
          case 'catacomb':
            for(let j=-2;j<3;j++)for(let i=-3;i<=3;i++)
              at(i*25+(j%2)*12,j*32,1,()=>{
                oval(steel,0,-2,12,13);rect(steel,-12,-2,24,17);
                oval(ink,0,-2,10,11);rect(ink,-10,-2,20,16);
                if(R()>.22)at(0,2,.29,skull,R()*.55-.28);
                else fire(0,10,11);
                rect(ink,-13,13,26,4);rect(silver,-11,13,22,1);
              });
            rect(night+'77',-90,-89,180,190);break;
          case 'storm':
            twin(()=>{const p=[47,-85,24,-47,34,-42,8,-14,24,-18,-9,21,6,18,-20,53,-7,49,-29,90];
              line(hot+'79',6,...p);line(light,1.4,...p);line(hot,1,24,-47,12,-43,22,-40,1,-34)});break;
          case 'blaze':for(let i=0;i<28;i++)fire(156*R()-78,R()*51+19,22+R()*45);break;
          case 'moon':
            glow(0,-19,53,light+'bb');oval(light,0,-19,26);oval(mid+'30',8,-20,20);
            for(let i=0;i<26;i++)rect(mid+'52',R()*94-62,-40+R()*53,3+R()*38,.5+R()*2);break;
          case 'tower':towers();break;
          case 'chains':
            twin(()=>{for(let i=0;i<24;i++)at(45-i*.94,-80+8*i,1,()=>{
              oval(ink,0,0,i%2?1:3.5,5.4,3.8);oval(i%2?bronze:steel,0,0,i%2?.6:3.5,5.4,1.6);
              rect(silver,-3,-4,2,1)
            },.12)});break;
          case 'web':
            wheel(11,()=>{line(silver,1,0,0,0,-84);for(let i=8;i<95;i+=15)line(silver+'bb',1,0,-i,i*.21,-i*.78,i*.54,-i*.84)});
            for(let i=0;i<28;i++)oval(light,92*R()-46,110*R()-55,R()+.4);break;
          case 'nave':
            for(let i=-3;i<=3;i++)at(i*27,-20,1,()=>{
              poly(mid,-11,55,-11,-16,0,-39,11,-16,11,55);oval(hot,0,-14,8,8,1.4);
              for(let j=-1;j<2;j++){rect(hot,j*6-1,-5,2,52);rect(light,j*6-1,-4,1,17)}
              rect(ink,11,-74,5,158);rect(steel,11,-14,1,79);rect(ink,8,-16,11,4)
            });break;
          case 'forest':case 'roots':
            twin(()=>{for(let j=0;j<6;j++){
              let x=32+R()*40,y=s==='roots'?82:68;
              for(let i=0;i<10;i++){
                let x2=x-8+R()*15,y2=y-17;
                line(ink,9-j,x,y,x2,y2,x2-16,y2-12);line(mid,1,x-3,y,x2-2,y2,x2-21,y2-19);
                if(s==='roots')line(hot,1.5,x,y,x2,y2,x2-15,y2-8);
                x=x2;y=y2
              }
            }});break;
          case 'grave':
            for(let i=0;i<16;i++)at(i*10-72,R()*26+39,.6+R()*.75,()=>{
              rect(ink,-3,-49,6,60);rect(ink,-10,-41,20,5);rect(mid,-3,-49,1,48);rect(hot,-10,-41,19,1)
            },R()*.6-.3);break;
          case 'cave':case 'frost':
            for(let i=0;i<25;i++){
              const x=R()*172-86,y=R()*32+53,a=19+R()*48;
              for(const d of sides){poly(ink,x-14,y*d,x,d*(y-a),x+10,d*y);
                poly(s==='cave'?mid:hot,x-11,y*d,x,d*(y-a),x-5,d*y)}
            }break;
          case 'gears':case 'forge':
            twin(()=>{at(37,-34,.82,gear,.3);at(52,12,.64,gear);at(33,54,.9,gear,-.1)});
            if(s==='forge')for(let i=0;i<15;i++)fire(140*R()-70,55+R()*18,R()*42+9);break;
          case 'vault':
            for(let i=-6;i<=6;i++)for(let j=0,n=2+R()*11+Math.abs(i)*2;j<n;j++){
              const x=i*12+R()*2,y=62-j*4;rect(umber,x-6,y,14,4);rect(bronze,x-5,y,9,3);rect(gilt,x-4,y,3,2);oval(gilt,x+1,y-1,6,1)
            }break;
          default:throw new Error('Unpainted card scene '+s+' ('+id+')');
        }
      }
      // The light always comes from above left. Coloured reflections from the
      // setting cut into the shadows of brass, bone and iron.
      function band(x,y,w,b=5){
        rect(ink,x-1,y-1,w+2,b+2);rect(umber,x,y,w,b);brass(x,y,w,b-1);
        rect(gilt,x,y,w*.9,1);rect(leaf,x+w*.16,y,Math.min(w*.8,5),1);
        if(w>=30&&b>=5){rivet(x+3,y+b*.42,1);rivet(x+w-4,y+b*.42,1)}
      }
      function skull(){
        oval(ink,0,-6,25,24);oval(steel,0,-6,23,22);oval('#b59b83',-4,-8,19,20);
        oval('#efdbac',-6,-10,17,17);
        poly(ink,-20,-2,20,-2,17,11,13,13,12,24,7,28,-10,27,-14,14,-20,11);
        poly(silver,-18,-3,20,0,16,10,9,13,10,23,-10,22,-11,11,-18,8);
        poly('#ebd4aa',-17,-3,4,-3,4,22,-9,22,-11,11,-18,8);
        for(let i=-9;i<10;i+=4){rect(ink,i,15,2,9);rect(ivory,i+1,14,2,5)}
        twin(()=>{
          poly(ink,3,-4,18,-11,18,0,15,5,5,4);glow(11,-1,8,hot);oval(light,10,-1,2.4,1.3);
          poly(ink,1,4,5,11,1,10);line(ivory,2,3,-6,17,-12)
        });
        line(steel,1,2,-28,-2,-19,3,-17,0,-9);line(ivory,2,-19,-14,-13,-22,-9,-23)
      }
      function heart(){
        const red=color==='ice'||id==='stoneheart'?[dark,mid,hot,light]:['#49132b','#ab1935','#f03a4f','#ffbe98'];
        twin(()=>{
          for(let i=0;i<4;i++){
            let x=9,y=19-i*10,p=[x,y];
            for(let j=0;j<7;j++){
              x+=R()*7+1;y+=(R()-.37)*10-i*1.6;
              p.push(x,y);
              if(j===4)line(red[1],1,x,y,x+5,y+5,x+9,y+3,x+14,y+11)
            }
            line(ink,4,...p);line(red[1],2.2,...p);line(red[2],.7,...p)
          }
        });
        glow(0,-6,32,red[2]+'90');
        ydLivingHeart(g,0,0,64,.55,id==='stoneheart');
      }
      function crystal(){
        poly(ink,0,-40,21,-16,17,15,0,38,-19,13,-21,-14);
        poly(mid,0,-37,19,-16,15,14,0,35,-17,12,-19,-14);
        poly(hot,0,-37,6,-13,0,35,-10,-10);poly(light,0,-37,-10,-10,-19,-14);
        poly(ivory,-8,-24,-10,-10,-15,-12);poly(light,-10,-10,6,-13,1,-7);
        poly(dark,15,14,6,-13,0,35);poly(light,19,-16,17,2,11,-18);
        line(hot,1,-17,12,0,35,15,14);star(-9,-12,7);glow(-7,-8,19,hot+'96')
      }
      function crown(){
        poly(ink,-34,-20,-20,-8,-16,-25,-7,-9,0,-31,9,-10,19,-24,21,-8,35,-20,26,17,11,22,-11,22,-27,17);
        poly(bronze,-31,-16,-18,-5,-15,-22,-7,-5,0,-27,8,-7,18,-20,19,-5,32,-15,24,15,11,19,-10,19,-25,14);
        poly(gilt,-30,-15,-14,1,-15,-17,-5,4,0,-26,5,5,26,-10,15,13,-21,14);
        twin(()=>{line(leaf,1,0,-26,6,1,18,-18);line(umber,4,0,13,22,10,30,-12);
          line(leaf,2,0,16,22,12,32,-15);facet(19,5,4,ruby);facet(30,-16,2,gilt,leaf)});
        facet(0,5,9,ruby);star(-12,-7,6);star(28,-16,4)
      }
      function spikes(n){
        for(let i=-n;i<=n;i++)at(i*14,Math.abs(i)*9,1,()=>{
          poly(ink,-10,37,-9,-5,0,-38,9,-6,10,37);
          poly(id==='gilded'?bronze:steel,-8,34,-7,-4,0,-34,7,-4,8,34);
          poly(id==='gilded'?gilt:silver,-8,34,-7,-4,0,-34,0,13);
          line(ivory,1,-7,-4,0,-33,0,5);poly(dark,1,19,6,8,8,34);band(-8,24,16);
          star(-2,-24,5)
        },i*.15)
      }
      function weapon(type){
        rect(ink,-4,-27,8,68);rect(umber,-2,-22,5,60);rect(bronze,-2,-22,2,60);
        for(let i=0;i<5;i++)line(gilt,1,-3,13+i*5,3,10+i*5);
        facet(0,38,5,gilt,ivory);
        if(type==='sword'){
          poly(ink,-9,13,-9,-23,0,-45,9,-23,9,13);poly(steel,-7,12,-7,-23,0,-42,7,-23,7,12);
          poly(silver,-7,12,-7,-23,0,-42,0,7);line(ivory,2,-6,8,-6,-22,0,-41);
          line(light,1,5,7,6,-22);line(ink,7,-20,3,-15,10,15,10,20,3);line(gilt,4,-20,3,-15,10,15,10,20,3);
          facet(0,9,7)
        }else if(type==='hammer'){
          rect(ink,-26,-33,52,24);rect(steel,-24,-31,48,20);rect(silver,-24,-31,44,6);
          for(let j=-22;j<=22;j+=11)band(j-3,-33,6,24);
          facet(0,-22,7)
        }else{
          poly(ink,-30,3,-23,-22,-8,-33,11,-32,23,-19,31,6,18,-12,3,-16,-19,-11);
          poly(steel,-28,-2,-22,-21,-8,-30,10,-29,22,-18,28,1,18,-14,3,-18,-19,-13);
          poly(silver,-28,-2,-20,-21,-6,-28,12,-26,0,-23,-18,-18);line(ivory,2,-28,-3,-19,-21,-7,-29);
          facet(0,-23,6)
        }
        star(-7,-28,7)
      }
      function chest(mimic){
        oval(ink,0,27,42,7);rect(ink,-34,-22,68,48);
        for(let i=0;i<5;i++)band(-31,-22+10*i,62,9);
        if(mimic){
          rect(ink,-35,-16,70,26);
          poly(ruby,-19,8,-4,2,15,-2,18,20,35,27,29,34,7,25,2,10);line('#ff8590',2,14,1,12,19,29,30);
          for(let i=-31;i<35;i+=7){
            poly(ivory,i,-16,i+6,-16,i+3,-5+R()*7);poly(silver,i,10,i+2,1-R()*6,i+5,10)
          }
          band(-34,-28,68);
          twin(()=>{poly(ink,1,-19,23,-25,19,-16);poly(light,5,-19,20,-23,15,-17);rect(ink,12,-22,2,5)});
          facet(0,-24,5,ruby)
        }else{
          for(const i of [-25,0,25])band(i-4,-21,8,47);
          band(-33,-4,66);
          twin(()=>{line(umber,1,7,9,15,15,23,9);rivet(25,-16);rivet(25,18)});
          facet(0,2,10)
        }
        band(-33,23,66);star(-24,-21,5)
      }
      function chalice(type){
        const kettle=type==='kettle';
        if(type==='mug'){oval(bronze,21,1,11,17,6);for(let i=-22;i<22;i+=9)band(i,-24,9,50)}
        else{
          band(-4,3,8,25);band(-17,25,34);oval(ink,0,0,29,23);
          oval(umber,-1,0,26,20);oval(bronze,-5,0,21,19);oval(gilt,-14,-3,8,12);facet(0,5,8)
        }
        const y=kettle?-9:-19;band(-28,y,56,7);oval(ink,0,y,30,8);oval(hot,0,y,26,6);oval(light,-7,y-1,15,3);
        for(let i=0;i<12;i++){
          let x=R()*46-23;oval(type==='mug'?ivory:hot,x,y-R()*14,1+R()*4);rect(hot,x,y,2,R()*15)
        }
        glow(-4,y,31,hot+'90');star(-21,y,6)
      }
      // 0.36.0: the emblems of the new traps, objects, moods and the guardroom.
      function fresh(name){
        switch(name){
          case 'knobless':
            poly(ink,-27,37,-27,-16,-17,-33,0,-41,17,-33,27,-16,27,37);
            poly(steel,-25,35,-25,-15,-15,-31,0,-38,15,-31,25,-15,25,35);
            poly(silver,-25,35,-25,-15,-15,-31,0,-38,0,-35,-13,-29,-22,-14,-22,35);
            poly(ink,-20,35,-20,-13,-12,-26,0,-32,12,-26,20,-13,20,35);
            for(let i=0;i<5;i++){
              const x=-18+i*7.4,top=[-13,-24,-29,-24,-13][i];
              rect(umber,x,top,6.6,35-top);rect(bronze,x,top+1,4,34-top);rect(gilt,x,top+2,1,31-top);
              for(let j=0;j<4;j++)rect(umber,x+1+R()*3,top+7+R()*38,1,4)
            }
            for(const y of [-10,20]){rect(ink,-20,y,40,7);rect(steel,-19,y+1,38,5);rect(silver,-19,y+1,36,1);for(let i=-15;i<18;i+=10)rivet(i,y+3,1.2)}
            // The torn plate, two empty screw holes and the scratches below.
            poly(ink,3,-1,17,-3,18,17,11,20,3,16);poly(bronze,5,1,15,-1,16,15,11,18,5,14);poly(leaf,5,1,15,-1,15,0,6,3);
            oval(ink,10,6,3.4);poly(ink,9,7,8,13,13,13,11,7);oval(light,10,6,1);
            for(let i=0;i<4;i++)line(ivory,1,-13+i*4,3,-16+i*4,16);
            star(-15,-20,5);break;
          case 'doll':
            // Porcelain, one eye gone, black tears.
            poly(ink,-13,8,-31,37,31,37,13,8);poly(mid,-11,9,-28,35,28,35,11,9);poly(hot,-9,10,-22,35,-6,35,-2,10);
            for(let i=-3;i<=3;i++){oval(ink,i*9,36,6);oval(ivory,i*9,35,4.6);oval(silver,i*9+1,36,2)}
            band(-12,6,24,5);
            twin(()=>{line(ink,8,12,11,24,22,15,28);line(hot,5,12,11,24,22,15,28);oval(ink,14,29,4.5);oval(ivory,14,29,3.4)});
            twin(()=>{for(let i=0;i<4;i++){oval(ink,21+i%2*2,-15+i*7,7);oval(umber,21+i%2*2,-15+i*7,5.6);oval(bronze,19+i%2*2,-17+i*7,3)}});
            oval(ink,0,-12,23,22);oval(silver,0,-12,21,20);oval(ivory,-2,-13,18,18);
            poly(ink,-22,-14,-20,-30,0,-38,20,-30,22,-14,12,-24,0,-20,-10,-25);
            poly(umber,-20,-17,-18,-29,0,-36,18,-29,20,-17,12,-26,0,-22,-10,-27);line(bronze,2,-15,-27,0,-33,12,-28);
            oval(ink,8,-10,6,7);glow(8,-10,9,light);oval(light,8,-10,2);
            oval(ink,-8,-10,6,7);oval(mid,-8,-10,4.4,5.4);oval(ink,-8,-10,2.2,3);rect(ivory,-10,-13,2,2);
            for(const x of [-9,8])line(ink,2.2,x,-3,x+(x<0?-1:2),3,x,8);
            for(const x of [-13,13])oval('#e88f86',x,-2,3.4,2);
            poly(ink,-3,1,3,1,2,6,-2,6);poly(ruby,-3,1,0,2,3,1,0,4);line(steel,1,2,-21,5,-17,3,-15,9,-17);
            poly(ink,0,-33,-13,-42,-12,-27);poly(ink,0,-33,13,-42,12,-27);poly(ruby,-2,-34,-11,-39,-10,-29);poly(ruby,2,-34,11,-39,10,-29);facet(0,-34,3.4,gilt,leaf);
            star(-13,-24,4);break;
          case 'frostjaw':
            // A stone mouth in the wall, its breath already ice.
            poly(ink,-32,-19,-22,-36,0,-41,22,-36,32,-19,28,8,16,17,-16,17,-28,8);
            poly(steel,-29,-18,-20,-33,0,-38,20,-33,29,-18,25,6,15,14,-15,14,-25,6);
            poly(silver,-29,-18,-20,-33,0,-38,0,-32,-15,-27,-22,-15,-19,7);
            twin(()=>{
              poly(ink,4,-20,23,-29,25,-21,17,-11,5,-13);glow(14,-18,10,light);poly(light,8,-17,20,-24,16,-15);
              poly(ink,20,-34,38,-43,31,-22);poly(silver,22,-32,35,-40,30,-25);line(ivory,1,23,-31,35,-40)
            });
            poly(ink,-4,-16,4,-16,7,-6,-7,-6);poly(silver,-3,-15,0,-15,-1,-8,-5,-8);
            poly(ink,-20,-4,20,-4,15,12,-15,12);poly(mid,-17,-2,17,-2,12,10,-12,10);
            for(let i=0;i<7;i++){const x=(i-3)*7,z=16+R()*15+9*(3-Math.abs(i-3));
              poly(ink,x-5,4,x+5,4,x+(i-3)*2,z+6);poly(hot,x-4,4,x+4,4,x+(i-3)*2,z+3);poly(light,x-4,4,x,4,x+(i-3)*2,z);line(ivory,1,x-3,5,x+(i-3)*2-1,z-4)}
            for(let i=-2;i<=2;i++)poly(ivory,i*6-3,-4,i*6+3,-4,i*6,3);
            for(let i=0;i<9;i++)star(R()*66-33,12+R()*28,1.5+R()*2.5,ivory);facet(0,-30,5);break;
          case 'jar':
            oval(ink,0,32,27,8);oval(ink,0,8,26,29);rect(ink,-15,-25,30,18);
            oval(steel,0,8,24,27);oval(dark,0,8,22,25);rect(steel,-12,-23,24,15);rect(dark,-10,-23,20,18);
            glow(0,7,29,hot+'e0');
            for(let i=0;i<4;i++){let x=0,y=-16,p=[x,y];for(let j=0;j<5;j++){x+=(i-1.5)*2.6+R()*9-4.5;y+=8;p.push(x,y)}line(hot,3,...p);line(ivory,1.2,...p)}
            oval(light,0,17,8,6);oval(ivory,0,17,4,3);
            band(-17,-29,34,8);band(-13,-34,26,6);rect(ink,-3,-46,6,14);rect(gilt,-2,-45,3,13);oval(ink,0,-46,6);oval(gilt,0,-46,4.6);oval(leaf,-1,-47,2);
            twin(()=>{band(19,-4,6,28);line(gilt,2,14,-25,23,-14,23,-4);facet(22,10,3.4)});band(-24,26,48,8);
            line(ivory,2.2,-17,20,-20,8,-16,-5);line(ivory,1.2,-13,22,-15,13);star(-14,-10,6);break;
          case 'pushfloor':
            // Slabs in perspective with brass arrows, running backwards.
            for(let j=0;j<4;j++){
              const y=33-j*17,k=1-j*.15;
              for(const i of [-1,0,1]){
                const x=i*24*k;
                poly(ink,x-13*k,y,x-11*k,y-15,x+11*k,y-15,x+13*k,y,x+13*k,y+5,x-13*k,y+5);
                poly(steel,x-11*k,y,x-10*k,y-13,x+10*k,y-13,x+11*k,y);poly(silver,x-11*k,y,x-10*k,y-13,x+10*k,y-13,x+9*k,y-11,x-8*k,y-11,x-9*k,y);
                rect(umber,x-11*k,y+1,22*k,3);if(R()<.6)line(ink,1,x-6*k,y-10,x-1,y-6,x-3*k,y-1)
              }
            }
            for(let j=0;j<3;j++){const y=26-j*21,k=1-j*.17;
              glow(0,y-6,17,hot+'a0');
              poly(ink,0,y+9*k,-17*k,y-6*k,-8*k,y-6*k,-8*k,y-16*k,8*k,y-16*k,8*k,y-6*k,17*k,y-6*k);
              poly(bronze,0,y+6*k,-12*k,y-4*k,-6*k,y-4*k,-6*k,y-14*k,6*k,y-14*k,6*k,y-4*k,12*k,y-4*k);
              poly(leaf,0,y+6*k,-12*k,y-4*k,-6*k,y-4*k,-6*k,y-14*k,-3*k,y-14*k,-3*k,y-2*k)}
            star(-25,-24,5);break;
          case 'boulder':
            oval(ink,0,35,34,7);oval(ink,0,0,36,35);oval(umber,0,0,34,33);oval(steel,-2,-2,31,30);oval(silver,-9,-9,20,19);
            oval(steel,-4,-3,19,18);
            for(let i=0;i<26;i++){const a=R()*6.3,r=R()*28,x=Math.cos(a)*r-1,y=Math.sin(a)*r-1;oval(i%3?umber+'aa':silver,x,y,1+R()*3.4,1+R()*2)}
            line(ink,2.4,-8,-32,-3,-20,-12,-11,-6,0,-15,9);line(ink,1.6,-3,-20,9,-15,13,-4);line(ink,1.6,-6,0,5,8,3,20,12,27);line(ivory,1,-9,-31,-5,-20,-14,-11);
            poly(ink,5,-13,19,-20,20,-7,10,-3);poly(light,8,-11,17,-16,17,-9,11,-6);poly(ink,-17,-14,-4,-11,-6,-1,-16,-3);poly(light,-14,-11,-6,-9,-8,-4,-14,-5);
            poly(ink,-15,9,16,5,12,21,-9,23);for(let i=0;i<5;i++){poly(ivory,-12+i*5.5,9-i*.7,-7+i*5.5,8-i*.7,-9+i*5.5,14);poly(silver,-8+i*4.4,21,-4+i*4.4,21,-6+i*4.4,16)}
            twin(()=>{for(let i=0;i<3;i++){const x=28+i*6,y=31-i*8;poly(ink,x-5,y+3,x-2,y-5,x+4,y-3,x+5,y+3);poly(silver,x-3,y+2,x-1,y-3,x+2,y-2,x+3,y+2)}});
            star(-20,-20,7);break;
          case 'heap':
            // Nothing here was ever thrown away.
            oval(ink,0,35,37,7);
            at(-17,18,.55,()=>chest(false),-.2);at(18,20,.62,gear,.3);
            at(1,8,.58,()=>image('drawers'),.14);at(-15,-7,.5,()=>image('clock'),-.2);
            at(17,-6,.62,()=>chalice('kettle'),.36);
            at(-1,-23,.52,skull,-.16);at(-1,-40,.42,crown,-.1);
            line(ink,5,-32,33,-24,-21);line(bronze,3,-32,33,-24,-21);line(gilt,1,-33,33,-25,-21);
            poly(ink,-31,-19,-15,-24,-17,-34,-29,-31);for(let i=0;i<5;i++)line(leaf,1,-29+i*3,-21-i*.6,-30+i*3.4,-32);
            for(let i=0;i<14;i++)oval(silver+'88',R()*76-38,30-R()*18,1+R()*2.4);star(-26,8,5);break;
          case 'coffer':
            // Too heavy for one: two locks and two keys.
            oval(ink,0,33,45,7);rect(ink,-41,-9,82,41);poly(ink,-41,-8,-37,-27,-24,-35,24,-35,37,-27,41,-8);
            poly(umber,-38,-9,-34,-26,-22,-32,22,-32,34,-26,38,-9);poly(bronze,-37,-10,-33,-26,-22,-31,10,-31,4,-10);
            for(let i=0;i<4;i++){rect(umber,-38,-6+i*9,76,8);rect(bronze,-38,-6+i*9,62,5);rect(gilt,-37,-6+i*9,46,1)}
            for(const x of [-39,-4,31]){band(x,-7,8,38);poly(ink,x-1,-8,x+1,-32,x+7,-32,x+9,-8);poly(steel,x,-9,x+2,-30,x+6,-30,x+8,-9);line(silver,1,x+1,-10,x+3,-30)}
            band(-41,-10,82,7);band(-41,27,82,7);
            twin(()=>{
              rect(ink,11,-8,17,21);rect(gilt,12,-7,15,18);rect(leaf,12,-7,15,2);oval(ink,19.5,0,3.4);poly(ink,18.5,1,16.5,8,22.5,8,20.5,1);
              line(ink,6,19,1,35,-17);line(gilt,3.4,19,1,35,-17);oval(ink,37,-20,7.5,7.5,6);oval(gilt,37,-20,7.5,7.5,3);line(leaf,1,20,-1,34,-17)
            });
            facet(0,-20,8);star(-28,-24,6);break;
          case 'signpost':
            rect(ink,-5,-42,10,80);band(-3,-40,6,77);poly(ink,-14,40,-6,29,7,29,15,40);poly(steel,-11,38,-5,31,5,31,11,38);
            for(const [y,d,a,l] of [[-29,1,-.13,34],[-9,-1,.12,38],[10,1,.17,31]])at(0,y,1,()=>{
              poly(ink,-15,-9,l-8,-9,l+3,0,l-8,9,-15,9,-11,0);poly(umber,-12,-7,l-9,-7,l,0,l-9,7,-12,7,-8,0);
              poly(bronze,-12,-7,l-9,-7,l,0,-8,0);line(gilt,1.2,-11,-6,l-9,-6,l-1,0);
              for(let i=0;i<5;i++)rect(ink,-4+i*5.6,-3+(i%2),3.6,5-(i%2)*2);rivet(0,-4,1.3)
            },a,d);
            at(0,-42,.36,skull,.12);facet(0,24,4);star(-18,-14,5);break;
          case 'tombstone':
            for(let i=0;i<9;i++){const x=i*9-36;poly(ink,x-6,39,x,29-R()*7,x+7,39)}
            poly(ink,-26,37,-26,-18,-19,-32,0,-39,19,-32,26,-18,26,37);poly(steel,-23,35,-23,-17,-17,-29,0,-36,17,-29,23,-17,23,35);
            poly(silver,-23,35,-23,-17,-17,-29,0,-36,0,-32,-14,-26,-19,-15,-19,35);poly(night,-15,30,-15,-14,-10,-23,0,-27,10,-23,15,-14,15,30);
            at(0,-10,.47,skull);for(let i=0;i<4;i++)rect(silver,-10+(i%2)*2,10+i*4.6,20-(i%2)*4-i,1.6);
            line(ink,2,12,-34,7,-22,14,-12,9,-2);line(ivory,1,-21,-14,-15,-27,-2,-34);
            band(-31,33,62,7);
            for(const [x,y] of [[-22,28],[-15,32],[23,30]]){line('#58733d',2,x,y+4,x+3,y-9);for(let i=0;i<5;i++)oval(i%2?ruby:'#ff8a7a',x+3+Math.cos(i*1.26)*3,y-11+Math.sin(i*1.26)*3,2.4);oval(leaf,x+3,y-11,1.4)}
            star(-18,-26,5);break;
          case 'banner':
            // Its staff is snapped and the oath is torn down the middle.
            at(0,0,1,()=>{rect(ink,-4,-41,8,48);band(-2,-40,5,46);poly(ink,-5,6,6,2,1,14)},.24);
            at(-3,20,1,()=>{rect(ink,-4,-6,8,27);band(-2,-4,5,24)},-.32);facet(10,-43,5,gilt,leaf);
            poly(ink,9,-37,-34,-28,-31,24,-22,15,-16,30,-9,12,-3,24,4,4);
            const flag=id==='dnWhiteFlag'?['#a99c94',ivory]:['#7f1d33',ruby];
            poly(flag[0],7,-34,-31,-26,-28,18,-22,10,-16,24,-9,7,-4,17,2,3);poly(flag[1],7,-34,-31,-26,-30,2,-18,-6,-12,6,-5,-4,4,-6);
            line(gilt,2,6,-32,-29,-24,-27,14);line(leaf,1,5,-33,-29,-25);
            if(id==='dnWhiteFlag'){line(silver,2,-26,-16,-10,-20,2,-17);line(silver,2,-25,-3,-14,-6,-4,-4)}
            else at(-14,-9,.44,()=>{poly(ink,-9,-34,9,-34,9,-12,29,-12,29,6,9,6,9,36,-9,36,-9,6,-29,6,-29,-12,-9,-12);poly(gilt,-6,-31,6,-31,6,-9,26,-9,26,3,6,3,6,33,-6,33,-6,3,-26,3,-26,-9,-6,-9);line(leaf,3,-5,-30,-5,32)});
            line(ink,3,-16,-27,-10,-14,-18,-4,-11,9,-15,22);oval(ink,2,37,29,5);star(-25,-20,5);break;
          case 'tracks':
            // Prints which lead back to where they began.
            for(let i=0;i<7;i++){const a=i*.82-2.2,r=27;at(Math.cos(a)*r,Math.sin(a)*r*.92+3,.78,()=>{
              for(const [x,y,q] of [[-5,0,0],[5,-9,1]]){oval(ink,x,y,5.4,8);oval(ink,x,y+10,4.4,4);oval(q?hot:light,x,y,3.8,6.4);oval(q?hot:light,x,y+10,3,2.8);line(ink,1,x-3,y+1,x+3,y+1);line(ink,1,x-3,y-3,x+3,y-3)}
            },a+pi/2+.2)}
            at(0,3,.62,()=>{twin(()=>{poly(ink,2,20,22,13,33,-6,27,-10,18,4,2,9);poly(steel,3,17,20,11,29,-6,18,7,3,12);for(let i=0;i<4;i++)poly(ivory,8+i*6,8-i*4.6,14+i*5,5-i*5,7+i*4.6,-3-i*4)});oval(ink,0,14,8);oval(gilt,0,14,6);facet(0,14,3)});break;
          case 'alembic':
            line(ink,10,8,-24,25,-27,33,-10,33,12);line(silver,6,8,-24,25,-27,33,-10,33,12);line(ivory,1.6,8,-26,25,-29,35,-11);
            oval(ink,-6,8,25);oval(silver,-6,8,23);oval(dark,-6,8,21);rect(ink,-15,-31,19,24);rect(silver,-13,-30,15,23);rect(dark,-11,-28,11,24);
            poly(mid,-26,7,15,4,13,17,4,26,-15,27,-24,18);oval(hot,-6,6,19,5);
            for(let i=0;i<8;i++)oval(light,R()*26-19,10+R()*13,R()*2+.6);at(-6,14,.32,skull);
            band(-17,-35,23,7);oval(ink,33,24,11);oval(silver,33,24,9);oval(hot,33,26,7,6);oval(light,31,23,3,1.6);
            band(-25,31,38,6);fire(-6,33,8);
            for(let i=0;i<4;i++){const x=-7+i*5,y=-39-i*3;oval(light+'9a',x,y,5+R()*3)}
            line(ivory,2,-24,12,-24,1,-17,-7);star(-19,-2,5);break;
          case 'idol':
            // Close enough to the Gloomheart for somebody in a hurry.
            band(-26,30,52,8);band(-19,23,38,7);
            ydLivingHeart(g,0,-8,53,.4,true);
            twin(()=>{poly(ink,2,-13,17,-19,16,-8,5,-6);poly(leaf,5,-12,14,-16,13,-10,7,-8);oval(ink,10,-12,1.6,2.6);line(gilt,2,24,-31,31,-15,26,5);facet(29,-13,4,ruby,leaf)});
            poly(ink,-13,1,13,1,8,12,-8,12);for(let i=-2;i<=2;i++)poly(ivory,i*4.6-2,1,i*4.6+2,1,i*4.6,6);
            line(ink,2,-3,-31,3,-20,-3,-15);
            for(const x of [-32,32]){band(x-4,16,8,21);fire(x,16,11)}
            facet(0,27,4);star(-15,-24,5);break;
          case 'gargoyle':
            // It has already swallowed one and would like another.
            oval(ink,0,36,33,6);
            twin(()=>{poly(ink,12,-20,17,-38,31,-42,28,-32,27,-17);poly(ivory,15,-21,19,-35,27,-39,24,-31,23,-19);poly(ink,24,-14,40,-22,37,-4,25,2);poly(steel,25,-12,36,-18,34,-5,25,-1)});
            poly(ink,-29,-14,-22,-27,-10,-31,10,-31,22,-27,29,-14,29,14,19,31,8,37,-8,37,-19,31,-29,14);
            poly(steel,-26,-13,-20,-25,-9,-28,9,-28,20,-25,26,-13,26,13,17,28,7,34,-7,34,-17,28,-26,13);
            poly(silver,-26,-13,-20,-25,-9,-28,3,-28,-12,-20,-19,-9,-20,12,-26,13);
            for(let i=0;i<16;i++)oval(i%2?umber+'88':silver+'88',R()*46-23,R()*20-26,.8+R()*1.8,.7+R());
            twin(()=>{poly(ink,3,-13,24,-24,23,-13,5,-6);oval(ink,13,-10,7,5.4);oval(gilt,13,-10,4.8,3.6);oval(ink,12,-10,1.5,3.2)});
            oval(ink,-3,-3,1.6,1.3);oval(ink,3,-3,1.6,1.3);
            poly(ink,-24,2,24,2,23,17,13,30,-13,30,-23,17);glow(0,15,20,hot+'90');
            oval(ink,-1,16,15,13.5);oval('#46506f',-1,16,13,11.6);oval(steel,-4,13,8,7);oval(silver,-6,10.5,4,3);oval(ivory,-7,9.5,1.7,1.3);
            line(ink,5.5,8,9,15,5,24,10,33,5);line(gilt,2.6,8,9,15,5,24,10,33,5);fire(35,4,9);
            for(const x of [-20,-12,-4,13,20]){const l=x===-12||x===13?13:7;poly(ivory,x-3.4,2,x+3.4,2,x,2+l)}
            for(const x of [-14,-5,5,14])poly(ivory,x-3.4,30,x+3.4,30,x,22);
            star(-20,-22,5);break;
          case 'gust':
            // The candle has just gone out.
            band(-17,31,34,8);rect(ink,-10,-5,20,38);rect(silver,-8,-4,16,36);rect(ivory,-8,-4,8,36);
            for(const [x,z] of [[-9,13],[-2,20],[6,9]]){rect(ivory,x,-4,4,z);oval(ivory,x+2,-4+z,2.4)}
            oval(ink,0,-5,9,3.6);oval(silver,0,-5,7.4,2.4);line(ink,2.6,0,-6,3,-14);oval('#ff8a45',3,-15,1.7);
            for(const [k,c] of [[6,ink],[3.4,steel],[1.4,ivory]])line(c,k,5,-18,12,-22,10,-28,17,-32,27,-30,31,-36);
            for(const [y,l] of [[-25,28],[-3,24],[18,20]])for(const [k,c] of [[6,ink],[3.6,hot],[1.4,ivory]]){
              g.beginPath();g.moveTo(-46,y+7);g.quadraticCurveTo(-46+l*.5,y+9,-46+l*.8,y+4);g.arc(-46+l*.8,y-2,6,pi/2,-pi*.8,true);g.strokeStyle=c;g.lineWidth=k;g.stroke();
              line(c,k*.8,18,y+12,30,y+10,43,y+13)
            }
            star(-26,-37,4);break;
          case 'oblivion':
            // A stone head with a hole in it. The thoughts leave as moths.
            poly(ink,-27,39,-22,24,-11,19,-11,10,-23,-3,-24,-20,-13,-33,4,-35,17,-26,20,-10,14,6,10,11,11,20,22,25,27,39);
            poly(steel,-24,37,-20,26,-8,21,-8,9,-20,-4,-21,-19,-12,-30,4,-32,15,-24,17,-10,11,5,7,10,8,22,20,27,24,37);
            poly(silver,-24,37,-20,26,-8,21,-8,9,-20,-4,-21,-19,-12,-30,0,-31,-5,-20,-6,-2,0,9,-3,37);
            poly(ink,1,-37,22,-32,21,-10,13,-14,8,-10,5,-18,-1,-21,4,-27);poly(mid,5,-32,19,-28,18,-15,12,-17,9,-15,8,-20,3,-22,7,-27);glow(13,-23,17,hot);
            poly(ink,-19,-14,-9,-15,-8,-10,-18,-9);line(light,1.6,-17,-12,-10,-12);poly(ink,-2,-14,5,-13,4,-9,-3,-10);line(light,1.4,-1,-12,3,-11);
            poly(steel,-9,-13,-5,-13,-3,-1,-11,-1);line(ink,1.4,-11,0,-4,0);poly(ink,-13,5,-1,5,-2,8,-11,8);line(ink,1.4,-16,-3,-12,3);
            for(const [x,y,z,a] of [[23,-37,.95,.35],[36,-17,.72,-.3],[8,-46,.6,-.1]])at(x,y,z,()=>{
              twin(()=>{poly(ink,0,2,4,-8,16,-13,18,-1,10,3,12,12,3,9);poly(hot,2,1,5,-6,14,-10,15,-2,8,2);poly(light,2,4,8,4,9,9,4,7);oval(ink,11,-5,2.4);oval(ivory,11,-5,1)});
              rect(ink,-2,-7,4,17);rect(ivory,-1,-5,2,12)},a);
            band(-31,33,62,6);star(-15,-24,4);break;
          case 'sun':
            glow(0,0,52,hot);
            wheel(16,i=>{const r=i%2?33:43;poly(ink,-7,-21,1,-r-3,7,-21);poly(i%2?hot:gilt,-5,-21,1,-r,5,-21);line(leaf,1,-3,-22,1,-r+3)});
            oval(ink,0,0,26);oval(bronze,0,0,24);oval(gilt,0,0,22);oval(leaf,-5,-6,14);oval(gilt,-1,-1,15);
            twin(()=>{poly(ink,3,-7,16,-12,15,-3,6,-1);poly(ivory,6,-6,14,-9,12,-4);line(umber,2,3,-11,16,-16);oval(ruby,14,4,3.4,2)});
            poly(ink,-12,7,12,7,8,16,-8,16);poly(ruby,-6,11,7,11,5,20,-1,22,-4,17);for(let i=-2;i<=2;i++)rect(ivory,i*4.6-2,7,3.6,3.4);
            for(const [x,y] of [[-20,-17],[21,-9],[17,21]]){oval(ink,x,y+3,3.4,5);oval('#83d1ef',x,y+3,2.2,3.8);poly('#83d1ef',x-2,y+1,x,y-4,x+2,y+1)}
            star(-9,-15,5);break;
          case 'gloom':
            // Eyes, and one small lamp among them.
            for(const [x,y,z] of [[-27,-25,1],[25,-31,.8],[-34,2,.8],[32,-5,1.1],[-23,27,.9],[27,24,.75],[1,-38,.7]])at(x,y,z,()=>twin(()=>{
              poly(ink,1,0,11,-7,14,1,6,5);poly(light,3,0,10,-4,11,1,6,3);rect(ink,7,-3,1.6,5)}),R()*.4-.2);
            glow(0,4,31,'#ffc968');at(0,3,.62,()=>{
              oval(ink,0,-33,9,9,7);oval(gilt,0,-33,9,9,3);poly(ink,-20,-23,20,-23,17,28,-17,28);rect('#5a2a22',-14,-18,28,42);
              glow(0,5,24,'#ffd873');fire(0,20,20);for(const x of [-15,0,13])band(x-1,-20,4,46);band(-21,-26,42,8);band(-21,24,42,9)});break;
          case 'watch':
            twin(()=>at(0,0,1,()=>{rect(ink,-3,-29,7,72);band(-2,-28,4,70);poly(ink,-5,-27,1,-50,7,-27);poly(silver,-3,-28,1,-47,1,-28);
              poly(ink,5,-26,20,-33,21,-13,5,-15);poly(steel,5,-25,18,-30,18,-15,5,-17);line(ivory,1.4,18,-30,18,-15);poly(ink,-3,-24,-14,-19,-3,-15)},.62));
            at(0,7,.84,()=>image('shieldeye'));star(-22,-24,5);break;
          case 'shieldeye':
            poly(ink,-29,-25,0,-33,29,-25,25,14,0,37,-25,14);poly(gilt,-27,-23,0,-30,27,-23,23,12,0,34,-23,12);
            poly(dark,-23,-20,0,-26,23,-20,19,10,0,28,-19,10);poly(mid,-23,-20,0,-26,0,28,-19,10);
            poly(ink,-19,-2,0,-14,19,-2,0,10);poly(ivory,-16,-2,0,-12,16,-2,0,8);oval(hot,0,-2,7);oval(ink,0,-2,3,5);rect(ivory,-3,-6,2,2);
            line(gilt,2,-15,-9,0,-19,15,-9);rivet(0,-24);rivet(0,20);twin(()=>rivet(19,-16));break;
          case 'frosted':
            // Somebody was in the wrong place when the wall breathed.
            poly(ink,-24,39,-31,8,-26,-26,-7,-43,16,-38,29,-18,31,12,24,39);poly(mid,-22,37,-28,8,-23,-25,-6,-40,15,-35,26,-17,28,12,22,37);
            actor('warrior',0,33,64,1,'idle');
            poly(hot+'5c',-22,37,-28,8,-23,-25,-6,-40,15,-35,26,-17,28,12,22,37);
            poly(light+'8a',-28,8,-23,-25,-6,-40,-11,-14,-18,4);poly(ivory+'70',12,-31,20,-20,9,24,4,26);
            line(ivory,1.4,-28,8,-23,-25,-6,-40,15,-35);line(light,1.2,-11,-14,-6,-40);line(light,1.2,28,12,14,17,22,37);
            twin(()=>{poly(ink,14,40,23,11,35,40);poly(hot,16,39,23,15,32,39);poly(light,16,39,23,15,22,39)});
            star(-17,-20,6);star(17,8,4);break;
          case 'keys':
            for(const [a,z] of [[-.75,.62],[.05,.78],[.8,.62]])at(0,-18,z,()=>at(0,31,1,()=>{
              rect(ink,-5,-17,10,49);band(-3,-16,6,46);rect(ink,2,16,14,6);rect(gilt,3,17,11,3);rect(ink,2,25,11,6);rect(gilt,3,26,8,3);
              oval(ink,0,-24,10,10,9);oval(gilt,0,-24,10,10,5);oval(leaf,0,-25,10,10,1);facet(0,-12,4)}),a);
            oval(ink,0,-24,16,14,8);oval(steel,0,-24,16,14,5);oval(ivory,-1,-25,16,14,1);facet(0,-38,5);break;
          case 'tollcoin':
            at(0,0,1,()=>{oval(ink,0,0,31);oval(bronze,0,0,29);oval(gilt,-1,-1,27);oval(umber,0,0,22);
              wheel(16,()=>rect(leaf,-1,-26,2,3));
              poly(ink,-10,17,-10,1,-15,-5,-14,-15,-9,-15,-8,-8,-6,-8,-6,-18,-1,-18,0,-9,2,-18,7,-17,6,-8,9,-14,14,-12,12,2,8,8,9,17);
              poly(gilt,-8,15,-8,0,-12,-6,-11,-12,-6,-5,-4,-15,-1,-6,4,-15,4,-5,11,-10,9,1,6,7,7,15);line(leaf,1,-7,14,-7,0,-11,-6);star(-17,-19,7)},-.15);break;
          default:return false
        }
        return true
      }
      function image(name){
        if(fresh(name))return;
        switch(name){
          case 'reliquary':
            // A chapel in miniature with the living Heart suspended inside.
            poly(ink,-31,30,-31,-10,-14,-24,0,-41,14,-24,31,-10,31,30);
            poly(umber,-26,24,-26,-9,0,-35,26,-9,26,24);
            poly(night,-22,24,-22,-9,0,-30,22,-9,22,24);
            glow(0,-2,31,hot+'de');
            twin(()=>{
              line(gilt,2,0,-35,13,-21,28,-10);
              line(leaf,1,1,-29,22,-9);
              band(23,-10,7,38);band(21,-12,11,5);band(21,19,11,5);
              poly(ink,20,-11,27,-32,33,-11);poly(gilt,22,-12,27,-27,30,-12);
              facet(26,-10,5);rivet(26,3);rivet(26,11);
            });
            facet(0,-31,7,ruby,leaf);star(-2,-33,4);
            ydLivingHeart(g,0,2,39,.63);
            band(-29,21,58);band(-34,27,68);band(-37,33,74);
            twin(()=>{line(gilt,2,0,25,11,18,16,19,21,14);facet(17,26,3)});
            facet(0,27,9);star(-26,23,4);break;
          case 'hourglass':
            at(0,0,.98,()=>{
              twin(()=>{
                for(const dy of [-1,1])at(0,0,1,()=>{
                  g.scale(1,dy);
                  poly(ink,-1,0,19,16,21,29,-1,29);
                  poly(dark,-1,0,17,17,19,27,-1,27);
                  line(silver,1.2,2,0,18,17,19,27);
                  line(ivory,1,11,12,16,18,16,22);
                });
                band(22,-30,4,60);facet(24,0,4,ruby,leaf);
              });
              poly(ruby,-16,-18,16,-18,1,-1,-1,-1);
              oval('#ff9164',0,-18,16,2);line('#ffe0a2',1,-12,-18,-3,-18);
              poly(ruby,-18,27,-16,23,0,17,16,23,18,27);
              line('#ff8c77',1.8,-16,23,0,17,15,23);
              rect(ruby,-1,-2,2,13);oval('#ff8766',0,13,1.7,2);
              for(const y of [-34,27]){band(-30,y,60,7);facet(0,y+3,4,ruby,ivory)}
              star(-23,-28,5);star(0,15,4)
            },.16);break;
          case 'lantern':
            oval(ink,0,-29,9,12,7);oval(gilt,0,-29,9,12,3);
            poly(ink,-25,-14,-6,-32,6,-32,25,-14,19,28,-19,28);
            poly(bronze,-22,-14,-6,-29,6,-29,22,-14,16,25,-16,25);
            poly(gilt,-18,-14,-5,-28,0,-28,-5,-14);
            poly(night,-19,-12,19,-12,13,25,-13,25);
            glow(0,5,39,hot);
            poly(light,-12,3,-7,-4,-1,-9,-2,-1,5,-4,12,4,12,13,8,19,4,15,0,21,-4,17,-8,20,-12,13);
            twin(()=>{
              poly(ink,2,7,9,3,7,10,3,11);
              line(leaf,1,20,-10,15,23);
              line(gilt,2,23,-14,26,-7,22,8,19,21);
              facet(21,-13,3);
            });
            band(-23,-16,46);band(-19,22,38);band(-23,28,46);
            facet(0,-13,5);facet(0,28,6);star(-16,14,4);break;
          case 'thornheart':
            wheel(14,i=>{
              const h=i%2?40:48;
              poly(ink,-6,-23,6,-h,5,-16);
              poly(gilt,-4,-23,5,-h+4,0,-21);
              line(leaf,1,-3,-25,4,-h+6)
            });
            ydLivingHeart(g,0,1,61,.81);
            for(let i=0;i<2;i++)at(0,3,.98,()=>{
              line(ink,7,-34,-10,-17,-2,4,1,18,0,34,-8);
              line(bronze,4,-34,-10,-17,-2,4,1,18,0,34,-8);
              line(gilt,1,-33,-11,-17,-3,4,0,18,-1,33,-9);
              for(let j=-2;j<=2;j++){
                const x=j*13,y=1-j*j*1.35,d=j%2?1:-1;
                poly(ink,x-5,y,x+7,y-14*d,x+2,y);
                poly(gilt,x-3,y,x+6,y-12*d,x,y)
              }
            },i?.43:-.43);
            star(-18,-5,4);break;
          case 'wingheart':
            twin(()=>{
              poly(ink,7,-6,26,-30,31,-39,31,-29,48,-34,43,-17,50,5,38,1,32,12,21,10,16,24,7,14);
              poly(dark,12,-5,27,-26,45,-31,40,-16,46,0,37,-2,31,8,21,7,17,18,9,11);
              poly(mid,17,-8,28,-24,43,-29,38,-21,38,-5,32,2,31,-14,27,-20,25,1);
              line(hot,1.7,10,-4,28,-27,43,-31);line(light,1,11,-5,27,-27,30,-36);
              line(hot,1.5,31,9,31,-11,28,-26,36,-20,47,1);
              facet(28,-26,3);
            });
            glow(0,3,23,'#ec314d');ydLivingHeart(g,0,5,44,.7);
            star(-11,-5,4);break;
          case 'key':
            at(0,0,1,()=>{
              for(const y of [-20,9,16,24])band(0,y,16,5);
              rect(ink,-5,-11,10,49);band(-3,-8,6,43);
              for(const y of [-6,0,29])band(-7,y,14,4);
              twin(()=>{
                oval(ink,8,-22,10,10,9);oval(gilt,8,-22,10,10,5);
                oval(leaf,8,-23,10,10,1);facet(17,-23,4)
              });
              facet(0,-22,8,ruby,leaf);facet(0,-37,4);
              star(-14,-29,6);star(10,26,3)
            },.7);break;
          case 'mask':
            oval(ink,0,-5,25,28);oval(steel,0,-5,23,26);
            twin(()=>{
              poly(ink,0,-30,18,-18,36,-33,27,0,14,14,10,26,0,35);
              poly(ivory,0,-27,18,-14,33,-28,24,-1,12,13,9,25,0,31);
              poly(silver,0,-27,9,-19,15,-14,20,-14,26,-17,19,-8,6,-7);
              poly(steel,2,30,3,9,12,3,21,0,8,16,8,24);
              poly(ink,2,-4,22,-12,15,0,6,2);
              glow(11,-4,10,hot);poly(light,5,-4,18,-9,11,-2,6,0);
              line(ink,1,13,1,9,9,12,8,8,19);line(bronze,2,0,-10,11,-20,14,-27);
            });
            poly(ink,-4,13,0,10,4,13,0,25);
            facet(0,-21,7);star(-1,-23,4);break;
          case 'compass':
            oval(ink,0,-32,8,10,6);oval(gilt,0,-32,8,10,3);
            for(const [r,c] of [[35,ink],[32,bronze],[30,gilt],[28,ink],[24,dark]])oval(c,0,0,r);
            wheel(32,i=>rect(i%4?gilt:ivory,-.6,-29,1.2,i%4?4:6));
            wheel(8,i=>{
              const reach=i%2?16:24;
              poly(bronze,-5,-4,0,-reach,5,-4);
              poly(leaf,-5,-4,0,-reach,0,-4)
            });
            at(0,0,1,()=>{
              poly(ink,-7,0,0,-32,7,0,0,32);
              poly(ruby,-5,0,0,-29,5,0);poly(ivory,-5,0,0,29,5,0);
              line('#ff9164',1,-4,-1,0,-26)
            },.58);
            facet(0,0,6);star(-22,-22,6);break;
          case 'chains':
            for(let i=-5;i<=5;i++)at(i*7,8-i*i*.6,.72,()=>{
              oval(ink,0,0,7,i%2?4:2,5);oval(silver,0,0,7,i%2?4:2,2);
              rect(ivory,-5,-3,3,1)
            },-i*.17);
            facet(0,7,6);break;
          case 'wings':
            twin(()=>{
              for(let i=0;i<5;i++){
                const y=i*6;
                poly(ink,18,8,34,-23+y,48,-47+y*2,42,-20+y*1.6,22,17);
                poly(silver,21,8,36,-21+y,47,-42+y*2,39,-17+y*1.6,22,14);
                line(leaf,1.2,21,8,35,-19+y,47,-42+y*2)
              }
              facet(22,5,5)
            });break;
          case 'fleece':
            oval(umber,0,9,23,26);
            for(let j=0;j<4;j++)for(let i=-2;i<=2;i++){
              let x=i*(6+j)+R()*4-2,y=26-j*8-Math.abs(i)*2;
              oval(umber,x,y,9);oval(bronze,x,y,8);oval(gilt,x-1,y-2,6);
              oval(bronze,x,y-1,3,3,1);line(leaf,1.5,x-5,y-3,x-3,y-6,x+2,y-7)
            }
            twin(()=>{
              oval(ink,22,-16,13,16,8);oval(gilt,22,-16,13,16,5);
              oval(umber,22,-14,8,10,5);line(leaf,1.5,10,-22,14,-31,26,-32,33,-24);
              poly(ink,10,-20,33,-13,28,-6,9,-8);poly(bronze,10,-18,31,-12,28,-8,9,-10)
            });
            poly(ink,-18,-16,-10,-29,10,-29,18,-16,9,9,0,14,-9,9);
            poly(umber,-15,-16,-9,-26,9,-26,15,-16,7,8,0,12,-7,8);
            poly(bronze,0,-18,-3,2,12,-17,9,-26,0,-26);
            twin(()=>{
              poly(ink,2,-7,14,-13,9,-4,4,-5);poly(leaf,4,-7,11,-10,8,-6);
              line(ink,1.5,5,3,0,7,0,10)
            });
            facet(0,-19,7);star(-24,-31,7);break;
          case 'drawers':
            for(let i=-1;i<=1;i++)at(i*3,i*20,1,()=>{
              band(-29,-9,58,18);rect(umber,-23,-6,46,12);
              if(i===0){rect(ink,-25,-7,50,14);at(0,0,.72,()=>image('teeth'))}
              else{oval(gilt,0,1,5,5,2);rivet(0,-2,2)}
            });
            break;
          case 'shards':twin(()=>at(22,5,.67,crystal,.47));crystal();break;
          case 'heart':heart();break;
          case 'twins':at(-13,6,.75,heart,-.22);at(13,-6,.77,heart,.3);break;
          case 'skull':skull();break;
          case 'skulls':twin(()=>at(23,9,.72,skull,.3));at(0,-6,.94,skull);break;
          case 'crown':at(0,0,1.1,crown,-.13);break;
          case 'altar':
            for(let i=0;i<3;i++)band(-22-i*6,12+i*7,44+i*12,6);
            twin(()=>{rect(steel,27,-16,5,31);fire(29,-16,14)});
            at(0,-9,.69,heart);break;
          case 'bell':
            oval(gilt,0,-26,7,10,4);oval(gilt,0,19,8);
            poly(ink,-35,19,-20,0,-17,-21,0,-30,17,-21,22,5,35,19);
            poly(bronze,-31,17,-18,1,-15,-20,0,-27,15,-20,19,6,31,17);
            poly(gilt,-22,17,-16,2,-11,-19,1,-24,-5,-4,-1,19);
            line(leaf,1,-17,-9,-13,-18,-4,-23);
            band(-32,14,64);band(-18,-14,36);band(-24,7,48);
            twin(()=>{facet(15,-1,3,gilt);line(light,1,23,-12,28,-7,30,-1);line(hot,1,29,-18,36,-11,39,-2)});
            facet(0,-4,8);star(-10,-19,6);break;
          case 'potion':
            oval(ink,0,9,26);oval(silver,0,9,24);oval(dark,0,9,22);
            rect(steel,-10,-28,20,26);rect(dark,-7,-28,14,25);band(-8,-34,16,9);band(-13,-24,26,4);
            poly(mid,-21,6,19,-1,21,11,17,23,5,30,-8,29,-17,22);
            oval(hot,0,4,20,6);oval(light,-5,4,12,2);
            for(let i=0;i<10;i++)oval(light,R()*21-10,9+R()*15,R()*2);
            line(ivory,2,-17,16,-19,6,-15,-1,-7,-8,-7,-18);star(-15,1,6);glow(0,8,26,hot+'90');break;
          case 'book':case 'parchment':
            if(id==='dcTriptych'){
              for(const i of [-1,1,0])at(i*24,16-Math.abs(i)*4,1,()=>{
                const tint=[silver,'#bc8ae8',gilt][i+1];
                rect(ink,-15,-24,30,48);rect(tint,-14,-23,28,46);rect(night,-12,-21,24,42);
                for(const y of [-15,15])line(tint,1,-9,y,-6,y+2,6,y+2,9,y);
                facet(0,0,8,tint,leaf);star(-5,-6,3)
              },i*.22);
              break
            }
            at(0,0,1,()=>{
              const paper=name==='parchment';
              rect(ink,-26,-33,52,66);rect(umber,-24,-31,48,62);rect('#e3ba84',-22,-29,41,57);
              for(let j=0;j<4;j++)rect(umber,-22,23+j*1.6,42,.7);
              if(paper){
                if(id==='dcBlackMap'){
                  line(umber,2,-14,17,-12,7,-4,4,-8,-6,5,-12,8,-17);
                  for(const [x,y] of [[-13,17],[-4,4],[-8,-7]]){
                    rect(umber,x-4,y-4,9,8);rect('#f4d492',x-2,y-2,5,4)
                  }
                  line(ruby,3,2,-22,13,-12);line(ruby,3,2,-12,13,-22);
                }else if(id!=='dcBlank'){
                  for(let j=0;j<11;j++)rect(umber,-19,-24+j*4,14+R()*18,1);
                  line(umber,1,-14,20,-9,14,-11,22,1,16,-1,21,9,18)
                }
                band(-28,-33,55,7);band(-28,23,55,7);
                oval(ruby,16,16,9);facet(16,16,5,umber,gilt);
                if(id==='dcBlank'){
                  poly(ink,-9,17,14,-14,22,-18,24,-29,41,-37,38,-21,31,-12,30,-8,17,-5,12,2,2,5);
                  poly(silver,1,4,22,-23,39,-35,35,-20,26,-11,16,-8,10,1);
                  line(ivory,1,-4,9,21,-17,33,-29);star(-8,15,4)
                }
              }else{
                rect(dark,-22,-30,46,54);rect(mid,-20,-27,40,47);rect(dark,-18,-25,36,43);
                twin(()=>{band(-23,-31,13);band(-23,19,13)});band(-25,-30,6,58);
                line(ruby,4,13,24,13,35);at(2,-4,.56,seal);facet(2,-4,9)
              }
              star(-16,-24,6)
            },-.23);break;
          case 'balance':
            band(-3,-32,6,57);band(-21,25,42);band(-33,-19,66,4);facet(0,-20,6);
            twin(()=>{line(gilt,1,-38,8,-24,-20,-9,8);oval(bronze,-24,8,15,7);
              oval(gilt,-24,6,15,3);facet(-24,-2,6)});break;
          case 'bag':
            oval(ink,0,8,29,24);oval(umber,0,8,27,22);oval(bronze,-6,5,20,20);
            poly(umber,-13,-12,-21,-31,20,-27,11,-10);
            twin(()=>{
              line(bronze,3,14,-28,8,-17);line(gilt,1,9,-27,7,-19);
              line(umber,2,6,-13,15,-2,13,12);line(gilt,1,8,-13,17,-2,15,12);
              line(ink,3,10,-16,25,-20,30,-14,20,-6,9,-15,29,1,30,6);
              line(gilt,1.5,10,-16,25,-20,30,-14,20,-6,9,-15,29,1,30,6)
            });
            band(-15,-18,30);band(-14,-14,28,3);at(0,8,.6,()=>image('coin'));break;
          case 'coins':
            for(let i=0;i<10;i++)at(R()*62-31,R()*54-27,.32+R()*.38,()=>image('coin'));
            image('coin');break;
          case 'coin':
            if(focus==='coin'){
              oval(ink,0,0,32);oval(bronze,0,0,30);oval(gilt,0,-1,28);oval(umber,0,-1,25);
              wheel(20,i=>{line(leaf,1.2,0,-26,0,-23);if(i%2===0)facet(0,-22,2,gilt,leaf)});
              star(-19,-20,8);star(28,6,5)
            }
            oval(umber,0,2,18);oval(gilt,0,0,17);oval(bronze,0,0,14);oval(leaf,0,0,13,13,1);
            facet(0,0,8,gilt,leaf);star(-9,-12,5);break;
          case 'chest':case 'mimic':chest(name==='mimic');break;
          case 'gear':gear();break;
          case 'gears':
            if(prop==='crown'){
              at(0,0,.68,gear);twin(()=>at(23,21,.49,gear,.3));
            }else{at(12,-10,.81,gear);at(-17,15,.63,gear,.3)}
            break;
          case 'clock':
            oval(ink,0,0,30);oval(gilt,0,0,28);oval(dark,0,0,25);oval(mid,0,0,18,18,1);
            wheel(12,i=>rect(i%3?gilt:leaf,-1,-24,2,i%3?3:6));
            line(ivory,2,-7,-13,0,0,16,-6);facet(0,0,5);star(-21,-19,6);break;
          case 'fate':case 'dice':
            for(const i of sides)at(i*14,i*8,.82,()=>{
              const bone=name==='dice';
              poly(ink,-22,-19,10,-23,25,-10,25,15,-7,26,-24,15);
              poly(bone?silver:umber,10,-21,23,-9,23,14,12,22,10,10);
              poly(bone?steel:bronze,-21,12,13,10,23,14,-7,24,-21,14);
              poly(bone?ivory:night,-20,-17,9,-21,13,10,-21,13);
              line(gilt,1,-20,-17,9,-21,13,10,-21,13,-20,-17);
              for(const x of sides)for(const y of sides)oval(bone?umber:gilt,-4+x*9,-4+y*9,3);
              if(i>0)facet(-4,-4,3.2,bone?ruby:hot);
              for(let j=0;j<3;j++)oval(ink,-14+j*9,16,2.7,1.4);
              oval(ink,17,-4,1.7,3);star(-19,-16,5)
            },i*.37);break;
          case 'powder':
            for(let i=-27;i<27;i+=9)band(i,-23,8,51);
            for(const j of [-22,17]){rect(ink,-28,j,56,9);rect(steel,-28,j,56,6);rect(silver,-28,j,56,2)}
            oval(ink,0,-22,27,6);line(leaf,2,0,-21,4,-32,12,-37);fire(12,-35,13);at(0,0,.52,skull);break;
          case 'chalice':case 'kettle':case 'mug':chalice(name);break;
          case 'pick':case 'sword':case 'hammer':at(0,0,1,()=>weapon(name),.52);break;
          case 'swords':twin(()=>at(0,0,1,()=>weapon('sword'),.62));break;
          case 'spikes':spikes(2);break;
          case 'spike':spikes(0);break;
          case 'arrows':for(let i=-1;i<=1;i++)at(i*14,i*9,.91,()=>{
            band(-2,-16,4,68);poly(silver,-9,-12,0,-38,9,-12,0,-15);poly(ivory,-9,-12,0,-38,0,-15);
            if(id==='arrows')fire(0,-22,19)
          },.57);break;
          case 'scythe':
            at(-15,0,1,()=>{
              band(-3,-34,6,84);
              poly(ink,-6,-36,23,-33,43,-17,47,8,34,-11,12,-18,-7,-18);
              poly(steel,-4,-34,22,-31,41,-16,46,5,35,-12,12,-20,-5,-20);
              poly(silver,-4,-22,18,-24,34,-16,46,5,33,-11,11,-19,-5,-19);
              facet(0,-26,7)
            },-.2);break;
          case 'shield':
            poly(ink,-32,-26,0,-34,32,-26,27,15,0,37,-27,15);
            poly(gilt,-30,-24,0,-32,30,-24,25,13,0,34,-25,13);
            poly(steel,-27,-22,0,-28,27,-22,23,11,0,30,-23,11);
            poly(night,0,-28,27,-22,23,11,0,30);at(0,-4,.65,skull);break;
          case 'target':
            for(let i=5;i>0;i--)oval(i%2?ruby:ivory,0,0,i*6);
            at(-8,-8,.6,()=>image('arrows'),-1.3);break;
          case 'tower':towers();actor('warrior',0,35,66,1,'block');break;
          case 'cage':case 'bars':
            if(name==='cage')actor(id==='cageghost'?'ghost':'thief',0,29,56,-1,'panic');
            for(let i=-3;i<=3;i++){
              const x=i*10;rect(ink,x-2,-30,6,60);rect(steel,x-2,-30,4,60);rect(silver,x-2,-30,1,59);
              poly(steel,x-2,28,x+2,28,x,37)
            }
            band(-35,-31,70);band(-35,25,70);if(name==='bars')at(0,4,.43,()=>image('lock'));break;
          case 'lock':
            oval(ink,0,-10,17,21,12);oval(steel,0,-10,17,21,8);oval(silver,-2,-12,17,21,2);
            band(-26,-6,52,34);oval(umber,0,10,15,14,2);oval(gilt,0,10,13,13,1);
            twin(()=>{rivet(21,22);facet(20,11,3);band(12,-11,10)});
            oval(ink,0,6,6);poly(ink,-2,7,-6,21,6,21,2,7);star(-18,-20,5);break;
          case 'whirlpool':case 'abyss':
            for(let i=8;i>0;i--)at(0,20-i*2,i/8,()=>{
              oval(ink,0,0,42,19);oval(i===8?silver:mid,0,0,42,19,3);oval(hot,0,0,42,19,1)
            });
            if(name==='abyss')at(0,-10,1,()=>actor('thief',0,17,40,1,'panic'),1.8);
            else{
              if(id==='well')ydLivingHeart(g,0,-11,32,.5);
              else{actor('warrior',0,37,56,-1,'panic');oval(dark,0,22,29,11);oval(hot,0,20,27,6,2)}
              for(let i=0;i<16;i++)oval(light,60*R()-30,21-56*R(),R()*1.8+.2)
            }break;
          case 'stairs':
            at(0,-17,.61,()=>image('portal'));
            for(let i=0;i<11;i++){rect(ink,-18-i*2,4+i*4,36+i*4,7);rect(i%2?steel:mid,-18-i*2,4+i*4,36+i*4,1.7)}
            actor('cultist',8,27,42,-1,'walk');break;
          case 'maze':
            if(id==='dcCircle'){
              // Ouroboros encircles the route. Scales run from the tail to the jaw.
              oval(ink,0,0,36,36,19);
              wheel(32,i=>{
                const r=2+i*.2;
                poly(hot,-6,-36-r,7,-36-r,11,-36,7,-36+r,-6,-36+r,-2,-36);
                poly(mid,-6,-35-r,6,-35-r,9,-36,6,-37+r,-6,-37+r,-1,-36);
                line(light,1,1,-37-r,5,-36-r,9,-36)
              });
              poly(ink,-18,-47,0,-45,15,-37,10,-33,1,-33,11,-30,4,-25,-14,-26);
              poly(mid,-15,-44,0,-42,10,-37,2,-36,-4,-34,6,-29,-12,-28);
              poly(hot,-16,-44,-1,-41,10,-37,-4,-39,-9,-38);
              poly(ink,-12,-39,-2,-36,-6,-33,-9,-33);
              oval(leaf,-7,-36.5,2,1.2);poly(ivory,2,-36,6,-36,3,-32);
              star(-13,-42,4);g.scale(.52,.52)
            }
            for(let i=0;i<4;i++){const a=35-i*8;line(ink,6,-a,5,-a,-a,a,-a,a,a,-a,a,-a,13);
              line(light,1,-a,5,-a,-a,a,-a,a,a,-a,a,-a,13)}
            actor('thief',5,18,37,1,'panic');break;
          case 'portal':
            poly(ink,-29,36,-29,-12,-15,-32,0,-41,15,-32,29,-12,29,36);
            poly(mid,-23,34,-23,-10,0,-36,23,-10,23,34);glow(0,7,28,light);
            twin(()=>{band(-31,-12,8,47);line(gilt,2,-27,-12,0,-40);facet(-27,-13,5)});
            actor('mage',0,34,41,-1,'walk');break;
          case 'mirrors':twin(()=>at(16,0,.69,()=>image('frame'),.27));break;
          case 'frame':
            if(id==='dcTapestry'){
              for(let i=-1;i<=1;i++)at(i*28,i?1:8,1,()=>{
                const tint=[silver,gilt,'#9b69e6'][i+1];
                poly(ink,-14,-30,14,-30,14,24,0,37,-14,24);
                poly(tint,-12,-30,12,-30,12,23,0,34,-12,23);
                poly(dark,-10,-28,10,-28,10,21,0,31,-10,21);
                for(const y of [-18,16])line(tint,1,-9,y,0,y+3,9,y);
                at(0,0,.34,()=>image(['gear','skull','flame'][i+1]));
                facet(0,24,3,tint,leaf)
              });
              band(-43,-32,86,6);twin(()=>facet(41,-29,5));break
            }
            oval(ink,0,0,30,39);oval(bronze,0,0,28,37);oval(gilt,0,0,26,34,.9);
            oval(dark,0,0,23,31);glow(-4,-6,25,mid);
            at(0,0,1,()=>{
              oval(ink,0,0,22,30,1);g.clip();
              if(id==='frames')return;
              if(id==='dhGlass'){
                at(0,7,.6,()=>scenery('vitrail'));star(0,-2,12,leaf);return
              }
              const model=({soulmirror:'shade',portrait:'siren',dhEchoes:'warrior',dhMirror:'ghost'})[id]||'cultist';
              actor(model,0,49,72,1,'idle')
            });
            wheel(4,i=>facet(0,i%2?-26:-34,5));line(leaf,1,-21,-19,-25,-7,-24,0);break;
          case 'gaze':
            if(focus==='gaze'){
              // A single, gilded eye watches the second act.
              wheel(16,i=>{
                const y=i%2?-23:-30;
                poly(ink,-6,-12,0,y-3,6,-12);
                poly(gilt,-4,-13,0,y,4,-13);line(leaf,1,0,y+1,-2,-13)
              });
              twin(()=>{
                poly(ink,-2,-20,15,-18,36,0,16,15,-2,19);
                poly(bronze,-2,-16,14,-14,31,0,14,12,-2,16);
                line(leaf,1,1,-17,14,-15,29,-2);
                facet(31,0,5);facet(0,-24,5,ruby,leaf);
              });
              g.scale(1.34,1.34)
            }
            oval(ink,0,0,20,11);oval(ivory,0,0,18,9);oval(mid,0,0,9);oval(ink,0,0,5);oval(ivory,-4,-4,2);break;
          case 'scream':
            at(0,-7,1,skull);oval(umber,0,17,13,18);oval(ink,0,17,11,15);
            for(let i=-1;i<=1;i++)poly(ivory,i*6-3,5,i*6+3,5,i*6,11);
            twin(()=>line(light,2,20,-7,29,1,29,16,24,21));break;
          case 'cocoons':
            twin(()=>at(15,0,.86,()=>{
              line(silver,1,0,-85,0,-13);oval(silver,0,0,17,36);oval(steel,5,0,11,33);at(0,-11,.5,skull);
              for(let i=0;i<15;i++)line(ivory,1,-13,i*2,14,i*2-6*R())
            },.3));break;
          case 'flame':fire(0,28,52);at(0,11,.45,skull);break;
          case 'pulse':line(light,2,-39,0,-15,0,-10,-14,-4,12,4,-21,13,5,16,0,38,0);break;
          case 'bolt':
            poly(hot,0,-43,26,-43,3,-7,23,-7,-21,43,-6,5,-24,6);
            poly(ivory,2,-41,16,-41,-5,-4,17,-4,-16,33,1,1,-19,1);star(0,0,8);break;
          case 'blood':
            for(let i=0;i<7;i++){const x=i*7-20,y=R()*20;rect(ruby,x,0,3,y);oval(ruby,x+1,y,2,3);rect('#ff8c77',x,y-3,1,2)}break;
          case 'teeth':
            oval(ink,0,0,31,11);for(let i=-4;i<=4;i++)for(const d of sides)
              poly(ivory,i*6-3,d*10,i*6+2,d*10,i*6,d*R()*6);break;
          case 'slash':
            for(let i=-1;i<=1;i++){poly(ruby,i*9+20,-28,i*9-5,10,i*9-22,27);line(ivory,1,i*9+20,-28,i*9-21,26)}break;
          case 'lights':
            for(const [x,y,z] of [[-25,10,19],[15,15,27],[0,-17,24],[29,-24,13]]){
              glow(x,y,23,hot);fire(x,y,z);oval(light,x,y-5,5)
            }break;
          case 'corpse':at(0,14,1,()=>actor('warrior',0,29,58,-1,'hurt'),1.55);actor('thief',12,6,46,-1,'steal');break;
          case 'wanderer':actor('warrior',0,30,57,-1,'walk');break;
          case 'swarm':case 'bats':
            for(const i of [-1,1])actor('bats',i*25,-10,30,i,'walk',i);
            actor('bats',0,46,76,1,'walk');break;
          case 'pack':case 'party':case 'panic':case 'army':case 'gang':case 'chorus':{
            if(!tall&&name==='chorus')g.translate(0,8);
            const trio={
              pack:['hound','hound','hound'],party:prop==='crown'?['goblin','skeleton','imp']:['mage','barbarian','paladin'],panic:['bard','priest','thief'],
              army:['skeleton','skeleton','lich'],gang:['archer','shaman','goblin'],chorus:['ghost','ghost','shade']
            }[name];
            for(let i=0;i<3;i++)actor(trio[i],[25,-25,0][i],i===2?39:19,i===2?70:53,i===1?-1:1,
              name==='panic'?'panic':i===2?'attack':'walk',i);
            if(id==='dcDrum'){
              for(let i=0;i<5;i++)line(gilt+'b0',.85,-44,22+3*i,2,16+3*i,43,4+3*i);
              for(let i=-1;i<=1;i++)at(i*24-2,24-i*8,1,()=>{
                oval(ink,0,0,7,5);oval(gilt,0,0,5,3);line(ink,5,4,0,4,-16,11,-12);
                line(leaf,2,4,1,4,-16,11,-12)
              },-.2)
            }
            break
          }
          default:{
            if(!HEROES[name]&&!MONSTERS[name])throw new Error('Unpainted card subject '+name);
            const spider=name==='spider',pose=({archer:'archery',mage:'cast',barbarian:'drink',alchemist:'drink',
              ghost:'cast',goblin:'attack',demon:'attack',paladin:'block',ranger:'archery'})[name]||'idle';
            // The wide newcomers need air around their antlers, packs and wings.
            const span={jailer:80,slaggolem:75,jelly:68,mara:76,mourner:82,bridgetroll:75,hoarder:75}[name];
            actor(name,0,spider?38:span?56:61,spider?74:span||94,seed%2?-1:1,pose)
          }
        }
      }
      // Some gifts tell their story through two or more related emblems.
      // All their layers share the same crop and shrink together on fusion.
      function subject(){
        const put=(name,x=0,y=0,z=1,a=0)=>at(x,y,z,()=>image(name),a);
        switch(id){
          case 'dnSnowball':
            // Rolled through the frost caves until the snow stuck.
            put('boulder');
            for(let i=0;i<9;i++){const a=-2.75+i*.29,x=Math.cos(a)*29,y=Math.sin(a)*28;oval(ink,x,y,8.5,7);oval(silver,x,y,7.5,6);oval(ivory,x-1,y-2,6,4)}
            twin(()=>{for(const [x,y,z] of [[33,27,8],[23,35,6],[41,36,5]]){oval(ink,x,y,z+1,z);oval(silver,x,y,z,z-1);oval(ivory,x-z*.3,y-z*.3,z*.55,z*.45)}});
            break;
          case 'dnMoss':
            put('boulder');
            for(let i=0;i<13;i++){
              const a=-3+i*.23,x=Math.cos(a)*30,y=Math.sin(a)*29;
              oval('#182c1c',x,y,8,7);oval('#426b32',x,y-1,7,5.5);oval('#8fb95b',x-1,y-3,4,2.4);
              if(i%3===1){line('#426b32',2,x,y,x*1.12,y+15);oval('#8fb95b',x*1.12,y+16,1.8)}
            }
            for(const x of [-13,14]){line(ivory,2.4,x,-28,x+1,-38);oval(ink,x+1,-39,7,5);oval(ruby,x+1,-40,6,4);oval(ivory,x-1,-41,1.4);oval(ivory,x+3,-39,1.2)}
            break;
          case 'dnFlowers':
            put('tombstone',0,-5,.9);
            for(const [x,y,c] of [[-31,24,ruby],[-20,31,'#efc35a'],[-8,27,ivory],[5,32,ruby],[17,27,'#efc35a'],[29,24,ivory],[-25,14,ivory],[24,15,ruby]]){
              line('#182c1c',4,x*.6,41,x,y);line('#58933d',2,x*.6,41,x,y);
              for(let i=0;i<6;i++){const a=i*pi/3;oval(ink,x+Math.cos(a)*4,y+Math.sin(a)*4,3.7)}
              for(let i=0;i<6;i++){const a=i*pi/3;oval(c,x+Math.cos(a)*4,y+Math.sin(a)*4,2.7)}
              oval(gilt,x,y,2.6);oval(leaf,x-1,y-1,1)
            }
            band(-17,38,34,5);break;
          case 'dhLantern':
            put('stairs',-4,-9,1.08);put('lantern',11,-4,.71,-.11);break;
          case 'dhTorch':
            twin(()=>{fire(21,8,35);fire(15,-9,25)});
            put('lantern',0,-2,.94);at(0,27,.56,skull);break;
          case 'dhScent':
            // A poisoned drop with a skull refracted in the liquid.
            poly(ink,0,-41,-21,-9,-28,9,-23,27,-11,36,9,36,23,26,28,8,22,-9);
            poly('#84162d',0,-36,-19,-7,-24,8,-20,24,-10,32,8,33,20,24,24,9,18,-7);
            poly(ruby,0,-33,-17,-5,-22,8,-18,20,-7,26,7,23,17,7,13,-8);
            line('#ffac84',2,-3,-23,-17,0,-18,10);star(-16,-1,6);
            at(2,8,.56,skull);twin(()=>{oval(hot,31,-13,3);oval(light,28,-22,1)});
            break;
          case 'dhVow':
            put('mask');put('chains',0,7,.91);break;
          case 'dhRibs':case 'dhScream':
            put(focus,0,-5,.92);
            twin(()=>{
              for(let i=0;i<5;i++){
                const y=i*13-28,x=38-i*2;
                const path=[x-6,y-9,x+5,y-3,x+6,y+3,x,y+11,x-13,y+15];
                line(ink,8,...path);line('#b59782',5,...path);
                line(ivory,2,x-6,y-10,x+5,y-4,x+5,y+3,x-1,y+10,x-14,y+14)
              }
            });break;
          case 'dhNurse':
            put('potion');ydLivingHeart(g,0,11,29,.48);break;
          case 'dhWinding':
            put('key',16,-17,.75,-.08);put('clock',-4,5);break;
          case 'dhHour':
            put('hourglass',-11,-3,.96);actor('hound',16,41,57,-1,'attack');break;
          case 'dhRitual':
            put('chalice',0,9,.95);
            for(let i=-1;i<=1;i++)fire(17*i,-8,24-7*Math.abs(i));
            break;
          case 'dhFarewell':
            put('wanderer',7,-4,1.24);put('mug',-15,11,.66,-.13);break;
          case 'dhToll':
            put('wingheart',0,-10,.9);put('bell',0,23,.59);break;
          case 'dhConduct':
            put('gear',0,0,.9);
            at(0,0,1,()=>{
              line(ink,5,0,33,0,-40);line(leaf,2.4,0,33,0,-40);
              band(-4,12,8,23);facet(0,11,5,ruby);facet(0,35,5);star(0,-38,5)
            },.68);
            put('pulse',0,0,1);break;
          case 'dhArtery':
            actor('hound',0,41,81,-1,'attack');ydLivingHeart(g,9,2,43,.63);put('pulse',0,12);break;
          case 'dhResonance':
            twin(()=>{for(let i=0;i<4;i++){const y=-36+i*6;band(i*9+1,y,8,29-y);band(i*9,y,10,5)}});
            band(-36,27,72);ydLivingHeart(g,0,0,41,.68);put('pulse',0,5);break;
          case 'dhChain':
            put('thornheart');put('chains',0,13,.95,.18);break;
          case 'dhTuning':
            put('fate');
            for(let i=0;i<2;i++)at(0,0,1,()=>{
              const thread=[-40,-23,-21,-8,0,2,20,7,41,11];
              line(ink,4,...thread);line(ruby,2,...thread);
              for(const x of [-35,36])facet(x,x<0?-19:10,4,ruby,leaf)
            },i?-.65:.08);
            star(-2,2,5);break;
          default:put(focus)
        }
      }
      // The fusion property is the same one used by fuseApply. Its motif
      // sits behind the subject and returns in the foreground, so it remains
      // recognisable after cropping a wide shop tile. Never roll gameplay RNG.
      const fusion=!fused||rune?'':fuseGroup(UPG[id]);
      const tones={
        fear:['#7660ab','#d3c4ff'],greed:['#dd872a','#fff3ad'],ess:['#159b99','#adfff4'],
        hero:['#be2945','#ffe6ab'],named:['#ac6125','#ffd58a'],power:['#c84428','#ffdd8e'],shop:['#369b81','#fff0ad']
      };
      function fusionScene(front){
        const [tone,shine]=tones[fusion];
        const high=tall?-43:-31,low=tall?41:29;
        function sovereign(){
          oval(ink,0,1,7,8);oval(bronze,0,1,6,7);oval(gilt,0,0,6,6);
          oval(umber,0,0,4,4,1);poly(leaf,-2,-1,0,-4,2,-1,0,3);rect(ivory,-4,-4,3,1)
        }
        function spirit(){
          for(let i=3;i>=0;i--){
            const v=i*2;
            poly(i===3?ink:i===2?tone:i===1?shine:ivory,-4-v,4,-3-v,-2,3-v,-7,4-v,-14,
              9,-3,9+v,4,4,11,-4,9);
          }
          poly(ink,-7,1,-1,4,-2,7,-6,5);poly(ink,7,1,1,4,2,7,6,5)
        }
        if(!front){
          // Backlight on the masonry, leaving the central silhouette intact.
          glow(0,-5,67,tone+'ad');
          if(fusion==='named'){
            twin(()=>{
              at(35,-13,.64,gear,-.28);
              at(30,-3,.96,()=>weapon('sword'),.39);
            });
          }else if(fusion==='fear'){
            twin(()=>{
              poly(ink,3,-10,5,high-8,20,high-4,38,-24,52,-41,45,-8,31,9);
              poly(tone,13,high,38,-20,51,-37,43,-9,36,1);
              for(let i=0;i<4;i++)line(shine,1,45-i,-17+i*3,40-i,-13+i*3);
            });
            at(0,high+5,.67,skull);
          }else if(fusion==='hero'){
            twin(()=>{
              poly(ink,21,-40,47,-50,43,-4,48,17,29,5,25,11);
              poly('#88233b',24,-40,45,-47,40,-5,44,12,30,1,25,8);
              line(gilt,1.8,27,-37,43,-43,39,-6,43,9);
              facet(35,-26,5,tone,shine)
            });
            oval(ink,0,0,38,38,5);oval(shine,0,0,38,38,2);oval(tone,0,0,32,32,2);
          }else if(fusion==='ess'){
            twin(()=>{
              line('#10212e',10,16,low,39,12,43,-19,25,high,0,high-6);
              line(tone,6,16,low,39,12,43,-19,25,high,0,high-6);
              line(shine,1.5,16,low,39,12,43,-19,25,high,0,high-6);
              facet(29,high+3,7,tone,shine);
            });
          }else if(fusion==='shop'){
            for(let i=-1;i<=1;i++)at(i*23,high+8,1,()=>{
              rect(ink,-13,-18,26,38);rect(gilt,-11,-16,22,34);
              rect('#163a3e',-9,-14,18,30);facet(0,-5,6,tone,shine);rect(leaf,-7,-13,4,1)
            },i*.44);
          }else if(fusion==='greed'){
            at(0,high+10,.89,crown);
            twin(()=>{for(let i=0;i<5;i++)at(33+(i%2)*6,low-i*5,.9,sovereign,i*.18)});
          }else{
            wheel(14,i=>{
              const reach=43+(i%3)*8;
              poly('#431d2b',-10,-24,2,-reach,7,-27);
              poly(tone,-7,-26,2,-reach,3,-26);line(shine,1,1,-reach+4,-5,-26)
            });
          }
          return;
        }
        twin(()=>{
          if(fusion==='fear'){
            at(33,low-10,.9,spirit,.23);
            line(shine,1,22,low,14,low+4,2,low+1)
          }else if(fusion==='hero'){
            line(ink,5,48,-1,28,0,37,-4);line(shine,2,48,-1,28,0,37,-4);
            at(32,low-5,.38,()=>weapon('sword'),-.66);
          }else if(fusion==='named'){
            poly(ink,15,low+7,35,low-17,43,low,29,low+6);
            poly(gilt,18,low+5,35,low-14,41,low-2,28,low+3);
            poly(leaf,18,low+5,35,low-14,30,low-4);
            facet(34,low-4,4,ruby,ivory)
          }else if(fusion==='ess'){
            at(30,low-3,.93,spirit,-.32);
            for(let i=0;i<3;i++)star(38-i*2,-i*7+6,3-i*.5,shine)
          }else if(fusion==='greed'){
            for(let i=0;i<3;i++)at(18+10*i,low+2-i*6,1.25-i*.13,sovereign,-.25+i*.3);
            star(31,low-13,5)
          }else if(fusion==='shop'){
            line(ink,7,18,low+4,34,low-7,41,9,38,-12);
            line(tone,4,18,low+4,34,low-7,41,9,38,-12);
            line(shine,1,18,low+3,33,low-8,40,9,37,-12);
            poly(gilt,31,-6,43,-12,35,-20);star(35,-18,4,shine)
          }else{
            line(ink,6,48,-21,32,3,41,2,14,low+4);
            line(tone,4,48,-21,32,3,41,2,14,low+4);
            line(shine,1.5,48,-21,32,3,41,2,14,low+4)
          }
          glow(35,12,17,tone+'99');star(39,-10,3,shine)
        });
        // Paired cut stones and a two-tone star distinguish the fusion
        // from the permanent gold frame the player can buy in the album.
        const cy=low+5;
        twin(()=>{line(bronze,3,0,cy,17,cy+3,26,cy-2);line(leaf,1,0,cy-1,17,cy+2,26,cy-3);facet(15,cy+2,3,tone,shine)});
        at(0,cy,1,()=>{
          for(const [r,c] of [[12,ink],[10,shine],[8,tone]]){
            const pts=[];
            for(let i=0;i<10;i++){const a=i*pi/5-pi/2,k=i%2?r*.48:r;pts.push(Math.cos(a)*k,Math.sin(a)*k)}
            poly(c,...pts)
          }
          star(0,-1,3.8,ivory);
        });
      }
      // Family runes stack up to RUNE_MAX. Every level keeps the ornaments of
      // the one below, adds its own, and counts itself in stars.
      const level=rune&&fused||1;
      function ascentScene(front){
        const low=tall?41:29;
        if(!front){
          glow(0,-5,60+level*3,hot+'99');
          if(level>4){
            wheel(18,i=>{
              const reach=i%2?53:62;
              poly(ink,-7,-30,0,-reach-3,7,-30);poly(bronze,-5,-30,0,-reach,5,-30);
              poly(gilt,-3,-30,0,-reach+3,1,-30);
            });
            oval(ink,0,0,41);oval(gilt,0,0,40,40,2);oval(mid,0,0,38);glow(0,0,38,hot+'99');
          }
          if(level>3)twin(()=>{
            poly(ink,20,-45,49,-56,46,-6,51,20,32,7,23,14);
            poly(mid,23,-43,46,-52,43,-7,47,15,32,3,25,9);
            poly(hot,37,-48,46,-52,43,-7,47,15,38,8);
            line(gilt,1.8,25,-39,44,-46);line(gilt,1.2,27,3,32,-1,44,8);
            facet(35,-29,5,hot,ivory);
          });
          twin(()=>at(36,-10,.6,gear,-.28));
          if(level>2)twin(()=>at(30,-3,.96,()=>weapon('sword'),.39));
          return;
        }
        twin(()=>{
          poly(ink,15,low+7,35,low-17,43,low,29,low+6);
          poly(gilt,18,low+5,35,low-14,41,low-2,28,low+3);
          poly(leaf,18,low+5,35,low-14,30,low-4);
          facet(34,low-4,4,hot,ivory);
          if(level>3){line(ink,5,44,low-6,49,17,43,2);line(gilt,2.4,44,low-6,49,17,43,2);facet(49,17,4,hot,ivory)}
        });
        if(level>4)at(0,tall?-52:-39,tall?.6:.5,crown);
        line(bronze,3,-40,low+3,0,low+9,40,low+3);line(leaf,1,-40,low+2,0,low+8,40,low+2);
        const step=level>4?16:18;
        for(let i=0;i<level;i++){
          const x=(i-(level-1)/2)*step;
          at(x,low+8-Math.abs(x)/7,1,()=>{
            for(const [r,c] of [[11,ink],[9,bronze],[7.8,gilt],[4.6,leaf]]){
              const pts=[];
              for(let k=0;k<10;k++){const a=k*pi/5-pi/2,q=k%2?r*.48:r;pts.push(Math.cos(a)*q,Math.sin(a)*q)}
              poly(c,...pts)
            }
            rect(ivory,-1,-4,2,3);
          });
        }
      }
      rect(ink,0,0,w,h);
      at(w/2,tall?68:h/2,tall?1:rune?.69:.96,()=>{
        glow(0,-10,95,mid);glow(0,-12,58,hot+'b9');
        for(const z of scene.split('+'))scenery(z);
        rect('#05031152',-90,-89,180,190);
        for(let i=0;i<5;i++){
          const x=R()*97-62;poly(light+'16',x,-86,x+3+R()*11,-86,x+60,64,x+38,64)
        }
        glow(-4,-8,44,hot+'ae');
        if(rune){oval(ink,0,0,36);seal();glow(0,0,36,mid)}
        if(fusion)fusionScene(false);
        if(level>1)ascentScene(false);
        if(id==='dfBleak')at(15,-3,1.4,()=>image(focus));
        else if(id==='dbShepherd')at(-3,-13,.86,()=>image(focus));
        else at(0,prop?-5:0,rune?.78:fusion?.91:1,subject);
        if(prop){
          // Keep the eyes, faces and silhouettes clear in busy two-subject scenes.
          const position={
            dbCoalition:[0,tall?-39:-32,.5],dbTriad:[0,-24,.64],
            dbFleas:[22,20,.62],dbAsh:[0,-19,.61],dbShepherd:[19,19,.65],
            dcFermata:[-24,13,.63],dcRansom:[-19,12,.64],
            dhToken:[0,-5,.5],dhCoin:[0,-12,.57],dhToast:[-6,-20,.52],
            dnGravel:[24,27,.46],dnIndigestion:[27,-27,.44],dnStopThief:[0,34,.62],dnWrongTurn:[0,1,.6],
            dnDejaVu:[0,32,.42],dnHotHeart:[0,3,.4],dnCompress:[2,2,.47],dnStormfront:[0,11,.4],dnTwoStomachs:[0,24,.46],
            dnHush:[0,30,.44],dnSandman:[27,-29,.38],dnLastWill:[0,17,.36],dnTip:[-25,20,.4],dnEnvy:[0,-31,.44],dnShiny:[0,28,.42],
            dnAllRoads:[0,36,.42],dnMemorial:[0,28,.4],dnWhiteFlag:[-13,-9,.42],dnOffering:[0,31,.4],dnBuffet:[0,16,.5],dnRefund:[25,-27,.44],dnScorch:[-26,20,.55],dnSweet:[7,-15,.38],
            dnFever:[0,32,.42],dnEmber:[0,2,.36],dnReveille:[0,33,.4],dnSweat:[-25,27,.5],
            dfBleak:[-19,4,.93],dfHounds:[18,-29,.75],dfOperaGlass:[0,26,.88]
          }[id]||{
            crown:[0,-22,.69],slash:[0,0,1],teeth:[0,2,.75],gaze:[0,0,1],skull:[2,4,.48],
            wings:[0,0,1],chains:[0,5,1],gear:[-15,16,.47],
            bars:[0,0,.97],spikes:[0,31,.7],scythe:[11,0,1],pulse:[0,14,1],
            ghost:[4,-4,.56],coins:[13,21,.58],blood:[0,9,.69],heart:[10,13,.57]
          }[prop]||[15,16,.62];
          at(...position,()=>image(prop))
        }
        if(fusion)fusionScene(true);
        if(level>1)ascentScene(true);
        for(let i=0;i<95;i++){
          const x=R()*160-80,y=R()*164-70;
          if(x*x+y*y>725){if(i%15===0)star(x,y,2+R()*3,light);else rect(i%3?hot:light,x,y,1,1+R()*2)}
        }
        const shade=g.createRadialGradient(0,-4,24,0,0,76);shade.addColorStop(0,'#06061300');shade.addColorStop(1,'#040511ef');
        rect(shade,-90,-90,180,188)
      });
      if(!rune||tall){
        for(const i of sides)for(const d of sides)at(i===1?2:w-2,d===1?2:h-2,1,()=>{
          g.scale(i,d);line(bronze,.8,0,h/2,0,0,w/2,0);line(gilt,1,3,22,3,13,13,3,27,3);
          poly(gilt,2,3,9,3,3,9);facet(6,7,2.4);rect(leaf,12,3,3,1);rect(leaf,3,12,1,3)
        });
        if(tall)at(56,135,1,()=>{
          twin(()=>{line(bronze,1,0,0,10,0,16,-4,36,-4);line(gilt,1,0,2,21,2,25,-1);facet(19,2,2)});
          if(!rune&&UPG[id]?.group==='heart'){
            oval(ink,0,0,10);oval(bronze,0,0,9);oval(night,0,0,8);
            ydLivingHeart(g,0,0,13,.5)
          }else{facet(0,0,6);star(0,-2,3)}
        })
      }
      // A restrained six-bit finish keeps the small canvases in the world palette.
      const pix=g.getImageData(0,0,w,h),a=pix.data;
      for(let j=0;j<a.length;j+=4){a[j]&=252;a[j+1]&=252;a[j+2]&=252}
      g.putImageData(pix,0,0);return canvas
    }
    function install(kind,isRune){
      function picture(id,tall,fused,canvas=false){
        // For a rune the argument is the family's level, 1 to RUNE_MAX.
        const upgrade=isRune?Math.max(1,Math.min(RUNE_MAX,+fused||1)):!!fused&&UPG[id]?.kind==='card'&&!UPG[id].unique;
        const key='cabinet:'+kind+(tall?'T:':':')+(isRune?upgrade+':':upgrade?'fusion:':'')+id;
        const draw=()=>paint(id,tall,isRune,upgrade);
        return canvas?ART.keep(key,draw):ART.url(key,draw);
      }
      ART[kind]=(id,fused=false)=>picture(id,false,fused);
      ART[kind+'Tall']=(id,fused=false)=>picture(id,true,fused);
      ART[kind+'Canvas']=(id,tall=false,fused=false)=>picture(id,tall,fused,true);
    }
    install('card',false);install('rune',true)
  })();
