  // Each key is a hand-placed palette index. Keep one square grid across
  // the wallet, buttons and room plaques; the outer ink pixel is automatic.
  const ydPixelAtlas = (() => {
    const ink = {
      '#':'#160f1c',
      a:'#683426', b:'#a76434', c:'#dc9744', d:'#ffd27b', e:'#fff2c2',
      p:'#87543b', q:'#bc8657', r:'#dfb573', s:'#f8daa1', t:'#fff3d3',
      u:'#721d3f', v:'#b9304b', w:'#e65258', x:'#ff9a79',
      h:'#3b394d', i:'#67647c', j:'#9897ab', k:'#c7c7ce', l:'#f5ebe1',
      m:'#193238', n:'#347269', o:'#58a892', z:'#b2dfb6'
    };
    const art = {
      friends: [
        '...eddd.......',
        '..eddccb..zoon',
        '..dccccc.zooon',
        '..cc#c#b.oonon',
        '..bcccca.on#n#',
        '...bbbba.nnnnm',
        '....ba....nnm.',
        '..edccbb..nm..',
        '.eddccbbbonoon',
        'edddccbbbooonn',
        'dcccccbbannnnm',
        'ccbbbbbaannmmm',
        'bbbaaaamm.....'
      ],
      study: [
        '......ed',
        '.....eddc',
        'd....dccb....d',
        'ed..edeccb..dc',
        'eddeccdccddccb',
        '.ddcdccccdbcb.',
        '.dcccbwwbbbcb.',
        '.dccbwxwvbbcb.',
        '..bcbbvvbbba..',
        '..addbbbbcca..',
        '..edddddddcb..',
        '..cbbbbbbbba..'
      ],
      gem: [
        '...wwxxxxww...',
        '..xllxwwwwvv..',
        '.xlxwvwxxwvvv.',
        'xwxwwxllllxwwv',
        'wvuvvwwwwvvuvu',
        '.wvuwwwwwvuuv.',
        '..wvuvwwwvuuv.',
        '...wvuvvvuuu..',
        '....wuvvvuu...',
        '.....wuvuu....',
        '......vuu.....',
        '.......v......'
      ],
      exchange: [
        '.........c....',
        '.........dd...',
        '.........edd..',
        '.eddddddddddc.',
        'cccccccccccba.',
        '.........cb...',
        '.........b....',
        '....j.........',
        '...lk.........',
        '..lkkjjjjjjjjj',
        '.kjjjjjjjjiii.',
        '..ji..........',
        '...i..........'
      ],
      lock: [
        '...jkkj...',
        '..klkkji..',
        '.klj..iji.',
        '.kk....hi.',
        '.kj....ih.',
        '.ji....ih.',
        'eddddddddc',
        'dcdccccccb',
        'dcdd##cbbb',
        'dcc####bbb',
        'dccb##bbbb',
        'dcbb##bbba',
        'cbbbbbbbbc',
        'abbbbbbbba'
      ],
      jobs: [
        '...qrrsssssrq.',
        '..sttssrrrsrsq',
        '.stqqqqqqqprrp',
        '.srsssssssrpp.',
        '.srpqqqqrsrp..',
        '.ssrrsrrrsrp..',
        '.srpqqrswxvp..',
        '.srsrsrwxxwv..',
        '.srpqqrwwvvu..',
        '.ssrrrsuvvup..',
        'qrrqqqrvuuup..',
        'rtssrrrvuvvp..',
        'rsqpqqquppup..',
        '.pqqqqqp......'
      ],
      store: [
        '..cqrrrqqrrc..',
        '..drawvsswvca.',
        '.wxssswwssswv.',
        '.wwstswwrssvv.',
        'xwwstswvrrrwvv',
        'wwvrrrwwqrqvvu',
        '.uu.pq.uu.puu.',
        '.ijhmmhhhhjji.',
        '.jhpzzpmphpkj.',
        '.jhooopmmhpii.',
        '.ijpnnpaahpji.',
        '.cddddddddddc.',
        '.apqqpppppqpa.',
        '.aaappppppaaa.'
      ],
      pass: [
        '.d............',
        'edc...wxxw....',
        'bcavwxxwwwwv.w',
        '.dwxxwwvvwwwwv',
        '.cwwvwvdvvvwwv',
        '.cvvvvdedvvvvu',
        '.cwvvdedcdvuvu',
        '.bvvvvcdcuvuvu',
        '.bvuvvubuuvuuu',
        '.buu..uuvvuuu.',
        '.b.......uu...',
        '.c............',
        '.b............',
        '.a............'
      ],
      play: [
        'llj........jll',
        'lkki......ikkl',
        'jlkji....ijklj',
        '.jlkji..ijklj.',
        '..jlkjiijklj..',
        '...jlkkjkli...',
        '....jklllj....',
        '..c.ijkllj.c..',
        '.edijkljlkjdd.',
        '..cdklj.jldc..',
        '...cdj...dc...',
        '..ab.cd.dc.ba.',
        '.ba...c.c...ab',
        'dc..........cd'
      ],
      tech: [
        '.....eddd.....',
        '.....domn.....',
        '.....dozn.....',
        '.....cccc.....',
        '......cb......',
        '......cb......',
        '..dddddddddd..',
        '..cbbbacbbbc..',
        '..cb......cb..',
        'edddc....edddc',
        'dwvvb....dkjib',
        'dxwvb....dlkjb',
        'dvuvb....djhib',
        'cbbba....cbbba'
      ],
      hammer: [
        '......ddj.....',
        '.....llkkj....',
        '....lkkkjji...',
        '...lkkjijhji..',
        '..jkjiihjkljj.',
        '...jihjklkijlj',
        '....#dcijkjlkj',
        '....edba.jlki.',
        '...edba...ji..',
        '..dcba........',
        '.dcba.........',
        'dcba..........',
        'cba...........',
        'ad............'
      ],
      club: [
        '....i...j.....',
        '...k...k......',
        '....j...i.....',
        '..............',
        '.kjkkkkkjj....',
        'klssrrrsrkj...',
        'ksrccccccrjjji',
        '.jkkkkkkkj..ji',
        '.jkijijihi..jj',
        '..jjijihiijji.',
        '..jjjihiih....',
        '...ijjii......',
        'kkklkkjjjjjjji',
        '..iiiihhhhhi..'
      ],
      gear: [
        '.....lkkj.....',
        '.....kkji.....',
        '..jk.jiji.jj..',
        '.klkkkjjjkkji.',
        '..jjjiiiijii..',
        '..kjih..hiji..',
        'lkki......ijji',
        'kjji......hiij',
        '..jih....hij..',
        '..kkjihhhiiih.',
        '.kkjjjjijjiii.',
        '..ij.iiii.ih..',
        '.....jjii.....',
        '.....iijh.....'
      ],
      gallery: [
        '......l.......',
        '......kj......',
        '..l...kj...l..',
        '..kj..kji..kj.',
        '..kj..lji..ki.',
        '.lkj..lji..kji',
        '.lkj.klji.jkji',
        '.kjj.kkjiijkji',
        'jkjiiwkjiijkji',
        'jkiivwkjiijkii',
        'jiiijvkiihjiii',
        'bccccbbcccbbcb',
        'djhijbdjhijbdi',
        'abbbaabbbaabba'
      ],
      den: [
        'lk..........kl',
        'ki..........ik',
        'kj..jkkkkj..jk',
        '.jhjklkkjkihj.',
        '.ijkkkjijjjii.',
        '..kjjijjijji..',
        '..ihhhjjiihh..',
        '..jwxwjiwwxj..',
        '..jivuhhuvij..',
        '...jkjhhjji...',
        '...hjjiijjh...',
        '....lhhhhk....',
        '....kijiji....',
        '.....kiki.....'
      ],
      vault: [
        '...decccccd...',
        '.edcddddddcdc.',
        '.dcbdccbccdbb.',
        'edcbccbbbbccbb',
        'dcbbcbababcbab',
        'dcbbccbbbccbab',
        'ccccdeeddcbbcb',
        'hiiidcbbddiiih',
        'cbabdc##dcbaab',
        'dbcadc##ccabcb',
        'ccbaaccbbaabcb',
        'dbbbbaaabbabcb',
        'edccddcdccddcb',
        'aba........aba'
      ],
      archive: [
        '...tr....st...',
        '..tsrp..rssp..',
        '.tssrrppssrrp.',
        'tssrqrrpsrrrqp',
        'srprqrrpsqzorp',
        'sqrprsrprsonrp',
        'srprqsrpsrsorp',
        'srrrqsrprrssqp',
        'srwrqsrpsqrrrp',
        'svvwvrrprrprqp',
        'srwrrqrpprrrqp',
        'srprpqrqrrprqp',
        'pq...prqrp..pp',
        '......qp......'
      ],
      manual: [
        '..stt....tts..',
        '.tsrss..ssrst.',
        'wssrrrspsrrrsv',
        'wspqqrsprqqpsv',
        'wssrrrsprrrssv',
        'wspqqrsprqqpsv',
        'wssrrrsprrrssv',
        'wspqrrsprrqpsv',
        'wssrrrsprrrssv',
        'vprrrrspprrrpv',
        'vuvvprspspvvuv',
        'uuuvvvwwvvvuuu',
        '......wv......',
        '......vu......'
      ],
      lesson: [
        '..........llkl',
        '.......lllkkkj',
        '......lkkkjhki',
        '.....lttkhikj.',
        '....lkkkjjkii.',
        '...lksklkkji..',
        '...tsklkjj....',
        '...sklkjiji...',
        '..tsklkjji....',
        '..qdsji.......',
        '..cc..........',
        '.eb...........',
        'd.............'
      ],
      roomArrow: [
        '.....e.......',
        '....ee.......',
        '...eed.......',
        '..eedeeeeeeee',
        '.eedddddddddd',
        'edddddddddddd',
        '.dccbbbbbbbbb',
        '..dcca.......',
        '...dca.......',
        '....ca.......',
        '.....a.......'
      ],
      back: [
        '.....c........',
        '....ed........',
        '...edd........',
        '..eeddddddc...',
        '.eedeeeeeddd..',
        'eddcccccddddd.',
        '.cccccbbbcccdb',
        '..bccb....bccb',
        '...bcb.....bcb',
        '....bb.....bb.',
        '.....a.....b..'
      ],
      resume: [
        '...dccccc.....',
        '..edrrrrrd....',
        '.edqpppppdc...',
        '.dqpjjijipb...',
        '.dqpjijddib...',
        '.dqpjijdjib...',
        '.dqpjijjiib...',
        '.dqpjijijib...',
        '.dqpji.j..d...',
        '.dqpji.j..jd..',
        '.dqpji.zjjjzd.',
        '.cqpji.j..jd..',
        'dcbbba.j..d...',
        'cbbba..i......'
      ],
      deck: [
        '......cddddddc',
        '...ccdbaaaaabc',
        '...dccbdcddcbc',
        'ddbaacbdvvvcbc',
        'cbdbacbvwwvcbc',
        'cbbbacbwddwcbc',
        'cbabacbvwwvcbc',
        'cbabacbdvvvcbc',
        'cbabacbccddcbc',
        'cbabacbaaaaabc',
        'cbababcccccccb',
        'cbaaacddcccc..',
        'cbcccccc......',
        'cccc..........'
      ],
      trophy: [
        '...eddcddcc...',
        '...ddcdcdcb...',
        '.ccdedccccbbc.',
        'db.cddddccb.bb',
        'db.cdcwwccb.bb',
        '.dbcccvvbbbcb.',
        '..abcdbcbaba..',
        '....cddcbb....',
        '.....acbb.....',
        '......cb......',
        '.....bccb.....',
        '....deddcc....',
        '...pbbccbbp...',
        '..appaapappa..'
      ],
      defense: [
        '......dc......',
        '....ddcdcb....',
        '..ddcddcccbb..',
        'deccjkkjiibccb',
        'dccjklkjhiihcb',
        'dcjkljkjhiijcb',
        'dckjijdjjihjcb',
        'dckjjdedciijcb',
        '.ccijjdcjiiic.',
        '.dcjjjkjiihcb.',
        '..ccijjjiicb..',
        '...ccijhicb...',
        '....cccbbb....',
        '......cb......'
      ],
      chase: [
        '...i......i...',
        '..kkj....jkj..',
        '..kkj....jji..',
        '..iji....hji..',
        'ki...i..i...ij',
        'kkj..jkkj..jkj',
        'jjj.jkkkjj.iji',
        '.i.jjkjijji.i.',
        '...jikwwiji...',
        '..ijwxvvwiji..',
        '..kjvwwvvhih..',
        '..jjuvvvuhi...',
        '...iihhhij....'
      ],
      combos: [
        '.........jkkj.',
        '........jlkkki',
        '.......jkki.ii',
        '...cdcjkki..ii',
        '..edddiij..jji',
        '.edd..cc..jji.',
        '.dd..jccijji..',
        '.dc.ijjccih...',
        'dcb.hjhcc.....',
        'dc..hijcb.....',
        'dc...ccb......',
        '.cdcccb.......',
        '..cbb.........'
      ],
      undo: [
        '....d.........',
        '...ed.........',
        '..edd.........',
        '.edddeeddcc...',
        'eddddddddcdc..',
        '.ddcdcccccdcc.',
        '..ccb....bcccb',
        '...cb......ccb',
        '....b......ccb',
        '...........ccb',
        '..........bcc.',
        '....bbbbbccc..',
        '.....bbbbb....'
      ],
      heart: [
        '..wwx....www..',
        '.wxllw..wxwwv.',
        'wxlxxwwxwwwwvv',
        'wxwwwwwwwwvvvv',
        'wwwwwwwwvvvuvu',
        'vwwwvwvvvvvuvu',
        '.vwwvvvvvuvuu.',
        '..vvwvvvuuuu..',
        '...vuvvvuuu...',
        '....vuvuuu....',
        '.....vuuu.....',
        '......uu......'
      ],
      rune: [
        '....jjjiki....',
        '..jkkkjiijji..',
        '.kljhhhhhihhi.',
        '.jjhzonnnnmii.',
        'ikihozzzzmnhjh',
        'ikihnzzmommhji',
        'jjihnnzznmmhi.',
        '.jihnozzoimhi.',
        '.jhhonzzoimhih',
        'jjhhzzzzzzmhih',
        'jjhmnonmmomhih',
        'kjihhhhhhhhji.',
        '.jjiijjjjiiih.',
        '...iiiiiiii...'
      ],
      // These save-era keys now show the physical Heart at home, in
      // the carrier's hands (gold arrow) and absent from its altar.
      crystal: [
        '.....v.vv.....',
        '...u.vwvv.u...',
        '...uvvuuvvu...',
        '..xxxv..xxxw..',
        '.xllwwvxwxwwv.',
        'xlxwwwvwwwwwwv',
        'xwwwvwvvvwwuvu',
        'wwvvuwwvvuuvvu',
        '.vwvwwwwvuvuu.',
        '.vwvvwvuvvvuu.',
        '..vwvvvuvvuu..',
        '...vwvvuvuu...',
        '.....vwvuu....',
        '.......vu.....'
      ],
      carried: [
        '..........ed..',
        '..........ded.',
        '.....ddddddeed',
        '.....cccccced.',
        '..xxw..xxwcd..',
        '.xlxwwxwwwv...',
        'xlxwwvwwwwvu..',
        'wwvvwwvvvwuu..',
        'vwvwwwvuvvuu..',
        '.vwvvwvvvuu...',
        '..vwvvuvuu....',
        '...vwvvuu.....',
        '....vwuu......',
        '.....vu.......'
      ],
      lost: [
        '..jjj....jjj..',
        '.kjhij..jhhij.',
        'kj..hijji..hij',
        'jh...hih....hi',
        'jh....h.....hi',
        'ih..........ih',
        '.ih........ih.',
        '.jih......hih.',
        '..jih....hih..',
        '...jih..hih...',
        '....jihhih....',
        '.....jiih.....',
        '......hh......'
      ],
      eat: [
        '.......qppp...',
        '......rqqqqp..',
        '.....srrrqqqa.',
        '....rsrwxwqbp.',
        '....qrwwwwvba.',
        '....qwwwvvcba.',
        '....bvvvvcba..',
        '....bcbbcba...',
        '...staaaba....',
        '..ttl.........',
        'tttk..........',
        'tkl...........',
        '.ltl..........',
        '..kk..........'
      ],
      sleep: [
        '.....sdd......',
        '...seec.......',
        '..seecc.....e.',
        '.seecc.....ded',
        '.seec.......d.',
        'seeecc........',
        'seeedcc.......',
        'seeedcca......',
        '.seedccba.....',
        '.seedcccbba..q',
        '..seedccccccb.',
        '...seedccbbb..',
        '.....qrrrqp...'
      ],
      skit: [
        '...ddddddd....',
        '..edcccbccc...',
        '.edcbbabbbbc..',
        '.dcbaeaabbabc.',
        'dcbaaeedaabbcb',
        'dcbaaeeedabbcb',
        'dcbaaeeeedaacb',
        'dcbaaeeeedaacb',
        'dcbaaeeedabbcb',
        'dcbaaeedaabbcb',
        '.cbaaeaabbabc.',
        '.ccabbbbbbbc..',
        '..ccbbbbbbb...',
        '...ccccccc....'
      ],
      pin: [
        '.......xwv....',
        '.......wxwv...',
        '........wxwv..',
        '.......wvwxwv.',
        '......wvvvwxwv',
        '...wxwvvuvvwvv',
        '....wxwvuvvvu.',
        '.....wxwvvu...',
        '......wxwvu...',
        '.....kjwwvu...',
        '....kj..wvu...',
        '...kj....u....',
        '..ki..........',
        '.k............'
      ],
      oddities: [
        '.....kkjj.....',
        '....kliijk....',
        '.....j..k.....',
        '.....dccc.....',
        '.....vwwv.....',
        '....ddcddb....',
        '..dcsoooocdb..',
        '.bdnommmmnodb.',
        'ddonmzllzmnocb',
        'ddonmmzzmmnocb',
        '.bdnommmmnodb.',
        '..bcnooooncb..',
        '....bdddcb....',
        '.....cccc.....'
      ],
      theme_dread: [
        '....kkkk....',
        '..kkllllkk..',
        '.klllllllki.',
        '.kllllllljk.',
        'kl##ll##lkki',
        'kl##ll##lkki',
        'klllllllljki',
        'klll##lllkki',
        'kll####llkki',
        'kll####llkki',
        'klll##lljkki',
        'klkllkljkkji',
        'k.kk.kkj.ki.',
        '..k...k...i.'
      ],
      theme_pain: [
        '......w.....',
        '.....ww.....',
        '.....xwv....',
        '....xwwv....',
        '....xwwwv...',
        '...xxwwwv...',
        '..xlxwwwvv..',
        '..xlwwwwwv..',
        '.xlxwwwwwvu.',
        '.xxwwwwwwvu.',
        '.wxwwwwwvvu.',
        '..wwwwwvvu..',
        '...vvvvuu...'
      ],
      theme_hunt: [
        '.kkk........',
        'klkjj.......',
        'kkkjj.......',
        'kkjji.......',
        '.kjj....kkk.',
        '.kjji..klkjj',
        'kkkjj..kkkjj',
        'jjjji..kkjji',
        '.......kjji.',
        '.jjj...kkjj.',
        '.jji...kkkjj',
        '.......jjjji',
        '........jjj.',
        '........jji.'
      ],
      theme_combo: [
        '...eddd.....',
        '..edccbb....',
        '.edb..bcb...',
        '.dc....cb...',
        '.dc..edddd..',
        '.dcb.dc.bcb.',
        '..dcbdb..cb.',
        '...bcdc..cb.',
        '....ddbbccb.',
        '....dc..bb..',
        '....dcb.cb..',
        '.....dccbb..',
        '......bbb...'
      ],
      theme_depth: [
        'lkkkkkkkkkkkj',
        'kjjjjjjjjjjji',
        'kj#########ji',
        'kllk#######ji',
        'kjjj#######ji',
        'kjjillk####ji',
        'kjiijjj####ji',
        'kjiijjillk#ji',
        'kjiihiijjj#ji',
        'kjiihiijjillk',
        'kjiihiihiijjj',
        'kjiihiihiijji',
        'jiiiiiiiiiiii'
      ],
      theme_control: [
        'k.....k.....k',
        '.k....k....k.',
        '..kkkkkkkkk..',
        '..kk..k..kk..',
        '..k.kkkkk.k..',
        '..k.kk.kk.k..',
        'kkkkk.l.kkkkk',
        '..k.kk.kk.k..',
        '..k.kkkkk.k..',
        '..kk..k..kk..',
        '..kkkkkkkkk..',
        '.k....k....k.',
        'k.....k.....k'
      ],
      theme_loot: [
        '..bbbbbbbb..',
        '.brrqqqqqpb.',
        'brrqqqqqqqpa',
        'brqqqqqqqqpa',
        'cddddddddccb',
        'a####ed####a',
        'cddddedddccb',
        'brqqqdbqqqpa',
        'brqqqqqqqqpa',
        'brqqqqqqqqpa',
        'bqqqqqqqqqpa',
        'aaaaaaaaaaaa'
      ],
      theme_fire: [
        '.....w......',
        '.....ww.....',
        '....wwww..w.',
        '.w..wxxw.ww.',
        '.ww.wxxxwww.',
        '.wwwxxcxxwww',
        'wwxxxccxxxww',
        'wwxccddcxxwv',
        'wxxcddddcxwv',
        'wxccdeedcxwv',
        'vwxcdeedcwwv',
        '.vwxdeedxwv.',
        '..vvwccwvv..'
      ],
      theme_venom: [
        '....rrrr....',
        '....qrqp....',
        '....zz.n....',
        '....z..n....',
        '....z..n....',
        '...zz..nn...',
        '..zz....nn..',
        '.zoozoooonn.',
        '.zoooozoonm.',
        'zozooooooonm',
        'zoooozooonnm',
        'zooooooonnnm',
        '.nnnnnnnnmm.'
      ],
      theme_pack: [
        '...cc..cc...',
        '..cddccddb..',
        '..cdcccdcb..',
        'cc.ccbcccbcc',
        'ddc.bb.bbcdb',
        'dccb.....ccb',
        '.cb.cccc.bb.',
        '...cdddcb...',
        '..cddcccbb..',
        '..cdcccccb..',
        '..cccbbcbb..',
        '...bb..bb...'
      ]
    };
    const alias={theme_craft:'hammer', theme_runes:'rune', traps:'gallery', monsters:'den', crown:'study', map:'archive'};
    const cache=new Map();
    function sprite(which) {
      const key=alias[which] || which;
      if(cache.has(key))return cache.get(key);
      const rows=art[key];
      if(!rows)throw Error('Missing button sprite '+key);
      const grid=Array.from({length:16},()=>Array(16).fill('.'));
      const dx=(16-Math.max(...rows.map(s=>s.length)))>>1, dy=(16-rows.length)>>1;
      rows.forEach((row,j)=>[...row].forEach((ch,i)=>{
        if(ch==='.')return;
        const x=i+dx,y=j+dy;
        grid[y][x]=ch;
        for(const [a,b] of [[x-1,y],[x+1,y],[x,y-1],[x,y+1]])if(grid[b][a]==='.')grid[b][a]='#';
      }));
      // Merge contiguous horizontal runs and emit one filled path per colour.
      const runs={};
      grid.forEach((row,y)=>{
        for(let x=0;x<16;){
          const c=row[x],start=x++;
          while(x<16&&row[x]===c)x++;
          if(c!=='.')runs[c]=(runs[c]||'')+'M'+start+' '+y+'h'+(x-start)+'v1H'+start+'Z';
        }
      });
      const node=document.createElementNS('http://www.w3.org/2000/svg','svg');
      node.setAttribute('viewBox','0 0 16 16');
      node.setAttribute('aria-hidden','true');
      node.setAttribute('shape-rendering','crispEdges');
      node.setAttribute('class','yd-pixel');
      node.dataset.sprite=key;
      for(const [ch,d] of Object.entries(runs)){
        const path=document.createElementNS(node.namespaceURI,'path');
        path.setAttribute('fill',ink[ch]);path.setAttribute('stroke','none');path.setAttribute('d',d);node.append(path);
      }
      cache.set(key,node);return node;
    }
    // Dolls use the same pigment layout but render in their own, lit palette.
    const heartPixels=[];
    art.crystal.forEach((row,j)=>[...row].forEach((ch,i)=>{
      if(ch!=='.')heartPixels.push([i-7,j-7,ch]);
    }));
    return {sprite, keys:Object.keys(art), heartPixels};
  })();
  function ydPixelIcon(which,cls=''){
    const node=ydPixelAtlas.sprite(which).cloneNode(true);
    if(cls)node.setAttribute('class','yd-pixel '+cls);
    return node;
  }
  function ydPixelMarkup(which,cls=''){
    return ydPixelIcon(which,cls).outerHTML;
  }
  // Inline balance sentences can contain more than one price. Preserve the
  // currency in copied text and supply its full name for screen readers.
  function ydCrownText(node) {
    if(!node.textContent.includes('♛'))return node;
    const parts=node.textContent.split('♛');
    node.replaceChildren(parts.shift());
    for(const text of parts){
      const token=el('span','yd-crown-sign','♛');
      token.setAttribute('role','img');
      token.setAttribute('aria-label',L('Korony','Crowns'));
      token.prepend(ydPixelIcon('study'));
      node.append(token,text);
    }
    return node;
  }
