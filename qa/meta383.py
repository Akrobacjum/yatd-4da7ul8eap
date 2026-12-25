"""0.38.2 RC3. Exercise challenge reservations, calendar, profile and demo boundaries.
Run after building index.html and demo.html. Everything stays on a simulated origin.
"""
import os
from playwright.sync_api import sync_playwright
from stories38 import ROOT, HOOK, SETUP

COMMON = r"""
const assert=(x,n)=>{if(!x)throw Error(n)};
const shut=()=>{for(let i=0;i<20&&modalKind;i++) closeModal()};
const held=n=>Array.from({length:n},(_,i)=>({wave:i+1,score:200,essence:260,time:80,heroes:[],items:{spikes:{placed:2,fires:6,dmg:90}},stats:{}}));
shut();userStarted=false;
"""
DAILY = r"""
const p=ydReadProfile(false),key=ydDayKey();p.bestWave=5;ydSaveProfile(p,false);
const today=Math.floor(Date.now()/YD_DAY),monday=today-4; // Friday afternoon, UTC.
const available=(kind,start,now=today)=>ydCandidates({...p,daily:null,weekly:null},kind,start,false,0,now).includes('challenge');
assert(available('daily',today)&&!available('weekly',monday),'3 dates cannot fit a goal of 4');
assert(available('weekly',monday,monday+3)&&available('weekly',monday+7,monday+7),'4 or 7 days left');
assert(!available('weekly',monday,monday+6),'Sunday');
const tier={...ydNewSlot(p,'weekly','challenge'),tier:2};
assert(!ydCanFinishChallenge(tier,'weekly',monday,monday+2,false)&&ydCanFinishChallenge(tier,'weekly',monday,monday+1,false),'6 dates at high tier');
ydRotateBoards(p);
p.daily.slots[0]=ydNewSlot(p,'daily','challenge');
const old=Storage.prototype.setItem;let refusals=0, permanent=true;
Storage.prototype.setItem=function(k,v){
 if(k===YD_DAILY_KEY&&(permanent||!refusals++))throw new DOMException('Quota','QuotaExceededError');
 return old.call(this,k,v);
};
try {
 assert(!ydDailyStart()&&!loadSave(true)&&!ydDailyBook().days[key]&&!userStarted,'failed reservation took a day');
 permanent=false;
 assert(ydDailyStart()&&refusals===2,'retry');shut();
} finally { Storage.prototype.setItem=old; }
assert(run.daily.scored&&loadSave(true)?.run?.id===run.id&&ydDailyBook().days[key]?.id===run.id,'matching id');
assert(available('daily',today),'saved attempt can still finish');
run.wave=4;run.waves=held(3);ydHeldWave();startBuild(true);shut();saveRun('build');
assert(p.coins===15,'wave payment');
localStorage.removeItem(YD_DAILY_KEY); // RC2 could lose the whole book but retain its scored checkpoint.
run=null;assert(resumeRun(true),'old save resumes');shut();
assert(ydDailyBook().days[key]?.id===run.id&&ydDailyBook().days[key].held===3,'recovery');
ydHeldWave();assert(p.coins===15&&run.ydWaveCoins===0,'no duplicate payout');
endRun('x','end',false);shut();
assert(p.daily.slots[0].id==='challenge'&&p.daily.slots[0].progress===1,'credit before repair');
assert(!available('daily',today)&&!available('weekly',monday),'spent day offered again');
assert(p.coins===15&&ydDailyBook().done===1&&ydDailyBook().streak===1,'completion');
p.weekly.slots[0]={...tier,progress:2};ydRotateBoards(p);
assert(p.weekly.slots[0].progress===2,'partial progress');
p.daily.slots[0]=ydNewSlot(p,'daily','challenge');ydRotateBoards(p);
assert(p.daily.slots[0].id!=='challenge','repair impossible slot');
for(let i=0;i<40;i++)for(const kind of YD_PERIODS){
 assert(ydFreeRefresh(ydStore()[kind].period).ok,'reroll');
 assert(!ydStore()[kind].quests.some(x=>x.id==='challenge'),'invalid reroll');
}
assert(ydDailyStart()&&!run.daily.scored,'new attempt is practice');
return 'calendar, recovery, payout and challenge reservation';
"""
MEMORY = r"""
const profile=ydAlbumOwner(false);profile.identity.nick='Runa';ydSaveProfile(profile,false);
localStorage.setItem(ydCloudKey,JSON.stringify({tag:'Runa#4721',revision:2}));
ydSaveNews382({demo:false,wave:4,facts:{duel:4},winner:'Aron'});
ydSaveNews382({demo:true,wave:1,facts:{},winner:'Demo'},true);
const previous=ydReadTales38();previous.wave=4;ydWriteTales38(previous);
localStorage.setItem(YD_MEMORY_KEY,JSON.stringify({bosses:{bailiff:{n:2}}}));
const data=ydCloudSnapshot();
await ydApplySnapshot(data,{tag:'Runa#4721',revision:3});
assert(ydOfficeNews38(false).w==='Aron'&&ydReadTales38().wave===4&&ydMemory().bosses.bailiff.n===2,'same owner');
const next=ydCloudSnapshot();next.office.identity.nick='Berta';
await ydApplySnapshot(next,{tag:'Berta#4721',revision:4});
ydWriteTales38(previous); // stale drawing callback before page reload
assert(!ydOfficeNews38(false).w&&!ydReadTales38().wave&&!ydMemory().bosses.bailiff,'previous owner leaked');
assert(JSON.parse(localStorage.getItem(ydNewsKey382(true))).winner==='Demo','demo stories');
return 'cloud import, same and changed owner';
"""
FULL = r"""
const p=ydReadProfile(false);p.coins=37;p.bestWave=5;ydSaveProfile(p,false);
saveBest(330);saveRecords({best:330,wave:4,wins:1,runs:6});
localStorage.setItem(YD_MEDALS_KEY,'["defense"]');
localStorage.setItem(YD_HISTORY_KEY,'[{"id":"full-test"}]');
setOnb(5);localStorage.setItem(COACH_KEY,'1');localStorage.setItem(POPS_KEY,'{"test":1}');
localStorage.setItem(YD_MEMORY_KEY,JSON.stringify({bosses:{bailiff:{n:2}}}));
assert(ydDailyStart(),'reserve');shut();return run.id;
"""
DEMO = r"""
assert(!ydDailyBook().days[ydDayKey()]&&!coachDone()&&!popsSeen().test&&!ydMemory().bosses.bailiff,'shared keys');
assert(!ydReadMedals().size&&!loadRecords().runs&&!loadBest()&&!localStorage.getItem(YD_HISTORY_KEY),'demo saw full records');
const p=ydReadProfile(true);p.coins=100;ydSaveProfile(p,true);
assert(ydBuyHall('chronicle').ok&&ydBuy('g_calendar').ok&&p.coins===39,'demo purchases');
userStarted=true;newRun(false,ONB_FULL);shut();
assert(run.yd.demo&&ydKnows('g_calendar'),'demo calendar');
const notes=ydGuildNotes(4).map(n=>n.textContent).join(' ');
assert(notes.includes(ITEMS.g_calendar.name)&&notes.includes('Fala 5')&&!notes.includes('Fala 6'),'demo forecast');
assert(!ydGuildNotes(5).some(n=>n.textContent.includes(ITEMS.g_calendar.name)),'demo end');
return 'demo scouting';
"""
AFTER = r"""
assert(ydReadMedals().has('defense')&&loadRecords().runs===6&&loadBest()===330&&localStorage.getItem(YD_HISTORY_KEY).includes('full-test'),'full records');
assert(onbStage()===5&&coachDone()&&popsSeen().test&&ydMemory().bosses.bailiff.n===2,'demo reset crossed over');
userStarted=true;assert(resumeRun(true)&&run.daily.scored&&ydDailyBook().days[ydDayKey()]?.id===run.id,'daily lost');
run.wave=4;run.waves=held(3);ydHeldWave();
assert(ydReadProfile(false).coins===52,'payment after demo reset');
return run.id;
"""

DEMO_SAVE = r"""
const p=ydReadProfile(true);p.coins=18;ydSaveProfile(p,true);
setOnb(3);saveBest(121);saveRecords({best:121,wave:2,wins:0,runs:3});
localStorage.setItem(YD_MEDALS_KEY,'["panic"]');
localStorage.setItem(YD_HISTORY_KEY,'[{"id":"demo-test"}]');
localStorage.setItem(COACH_KEY,'1');localStorage.setItem(POPS_KEY,'{"test":2}');
ydSaveNews382({demo:true,wave:1,facts:{},winner:'Demo'},true);
userStarted=true;newRun(false,ONB_FULL);shut();
assert(saveRun('build'),'demo save');return run.id;
"""
DEMO_AFTER = r"""
assert(ydReadMedals().has('panic')&&loadRecords().runs===3&&loadBest()===121&&localStorage.getItem(YD_HISTORY_KEY).includes('demo-test'),'demo records');
assert(onbStage()===3&&coachDone()&&popsSeen().test===2&&ydReadProfile(true).coins===18&&ydOfficeNews38(false).w==='Demo','full reset crossed over');
userStarted=true;assert(resumeRun()&&run.yd.demo,'demo resume');
return run.id;
"""

def main():
    pages={}
    for name in ('index','demo'):
        text=(ROOT/(name+'.html')).read_text(encoding='utf-8')
        assert text.count(HOOK)==1
        pages['https://test.invalid/'+name]=text.replace(HOOK,SETUP+HOOK)
    def route(r):
        if r.request.url in pages:
            return r.fulfill(status=200,content_type='text/html',body=pages[r.request.url])
        r.abort()
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
        for code in (DAILY,MEMORY,FULL):
            page=browser.new_page(locale='pl-PL',service_workers='block')
            errors=[]
            page.on('pageerror',lambda e: errors.append(str(e)))
            page.route('**/*',route)
            page.add_init_script('Date.now=()=>Date.parse("2026-12-25T12:00:00Z")')
            def run(slug,prog):
                page.goto('https://test.invalid/'+slug)
                page.evaluate('async()=>await probe38("ydCardCollectionReady")')
                return page.evaluate('p=>probe38(p)','(async()=>{'+COMMON+prog+'})()')
            value=run('index',code)
            if code==FULL:
                print(run('demo',DEMO))
                with page.expect_navigation(timeout=20000):
                    page.evaluate('()=>{probe38("ydEraseProgress()")}')
                assert run('index',AFTER)==value
                print('demo reset and full-game continuation')
                other=run('demo',DEMO_SAVE)
                run('index',"assert(!ydReadMedals().has('panic')&&loadBest()===330,'mixed editions')")
                with page.expect_navigation(timeout=20000):
                    page.evaluate('()=>{probe38("ydEraseProgress()")}')
                assert run('demo',DEMO_AFTER)==other
                print('full reset and demo continuation')
            else:
                print(value)
            assert not errors,errors
            page.close()
        browser.close()
    print('PASS 0.38.2 RC3 meta')

if __name__=='__main__':
    main()
