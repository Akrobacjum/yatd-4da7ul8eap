'use strict'
// Save fallbacks are specific to one upload. A temporary refusal must not
// erase completed days on the next device or permanently downgrade a session.
module.exports=src=>require('./patch.cjs')(src,({put,span})=>{
 span("  let ydDailyCloudPart = 'raid';","  const ydDailyHash =",`  // A scored attempt reserves the day even before the first reward.
  const protectedDays14=career=>!!career.m_daylast||Object.keys(career).some(k=>/^m_day_\\d{8}$/.test(k));
`)
 put("level = Math.min(order.indexOf(part),order.indexOf(ydDailyCloudPart))","level = order.indexOf(part)")
 put('    return ydCheckSnapshot({...data,office:{...data.office,career:base}});',`    // At the local size limit, a pre-wave campaign save can still carry
    // the daily receipt. Never detach the wallet from its completion record.
    if(protectedDays14(ydDailyCloud('book',day,base))){
      if(data.raid)return ydCloudSnapshot(day,{...data,raid:null,fallback:true});
      throw Error('size')
    }
    return ydCheckSnapshot({...data,office:{...data.office,career:base}});`)
 span("  // The server's own checks are not known here.",'  function ydCloudSchedule(ms=1200,check=false){',`  // Preserve the campaign first and keep the best daily checkpoint that
  // fits. A backend can accept the pre-wave build yet reject the raid graph.
  async function ydCloudSend(message){
    for(;;){
      const current=message.data.office.career;
      if(current[YD_DAILY_RUN]&&!ydToday398(current[YD_DAILY_RUN].save?.run)){
        const career={...current};delete career[YD_DAILY_RUN];
        message={...message,data:{...message.data,office:{...message.data.office,career}}}
      }
      try{return await ydCloudRequest(message)}
      catch(e){
        if(!['invalid','size'].includes(e.message))throw e;
        const career={...message.data.office.career},part=career[YD_DAILY_RUN];
        if(part?.raid)career[YD_DAILY_RUN]={...part,raid:null};
        else if(part)delete career[YD_DAILY_RUN];
        else{
          // An acknowledged upload without this marker would give another
          // device both the Crowns and a fresh scored attempt on the same day.
          if(protectedDays14(career)||!career.m_daybook)throw e;
          for(const k of Object.keys(career))if(ydDailyCloudKey(k))delete career[k]
        }
        message={...message,data:{...message.data,office:{...message.data.office,career}}}
      }
    }
  }
`)
})
