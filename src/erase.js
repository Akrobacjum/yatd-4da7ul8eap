  // Deleting a cloud account. Shared by the game and usun-konto.html, so it
  // talks to the server only through the request function it is given.
  function ydBlankSnapshot(nick,progressVersion){
    return {v:1,office:{coins:0,xp:0,identity:{nick,avatar:0,frame:0},collection:{cards:[],fused:[],runes:{}},
      earnedRubies:0,bonusDay:0,daily:null,weekly:null,owned:[],bestWave:0,wins:0,runs:0,waves:0,kills:0,fled:0,
      tormentProgress:0,career:{},claimed:[],receipts:[],pending:[],halls:[],goal:'',workshop:{},progressVersion},
      medals:[],records:{best:0,wave:0,wins:0,runs:0},best:0,save:null,raid:null};
  }
  // A server that knows "delete" removes everything at once. An older one keeps
  // the current save and three previous versions, so four empty saves push all
  // of them out. Only the tag with an empty save is left there.
  // begun() runs once the server copy has changed for the first time.
  async function ydEraseAccount(request,tag,makeOp,progressVersion,begun=()=>{}){
    try{
      const r=await request({action:'delete',tag,op:makeOp()});
      if(r.deleted===true){begun();return {state:'deleted',left:0}}
    }catch(e){
      if(e.message==='not_found')return {state:'missing',left:0};
      if(e.message==='limited')throw e;
    }
    const nick=tag.slice(0,-5);
    let head;
    try{head=await request({action:'head',tag})}
    catch(e){
      // The answer to "delete" was lost on the way.
      if(e.message==='not_found'){begun();return {state:'deleted',left:0}}
      throw e;
    }
    let first=head.revision,done=0,retries=0;
    while(done<4){
      try{
        const r=await request({action:'save',tag,base:head.revision,op:makeOp(),data:ydBlankSnapshot(nick,progressVersion)});
        head=r;done++;begun();
      }catch(e){
        // Another device saved in between. Start over from its version.
        if(e.message!=='conflict'||++retries>3)throw e;
        head=await request({action:'head',tag});first=head.revision;done=0;
      }
    }
    head=await request({action:'head',tag});
    if([head,...(head.versions||[])].some(v=>v.revision<=first))throw Error('left');
    let left=0;
    const list=await request({action:'friends',tag,command:'list'}).catch(()=>null);
    if(!list)return {state:'emptied',left:-1};
    for(const [key,command] of [['friends','remove'],['incoming','decline'],['outgoing','cancel']])
      for(const {id} of list[key]||[])
        try{await request({action:'friends',tag,command,id})}catch(_){left++}
    return {state:'emptied',left};
  }
