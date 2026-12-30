  // "Wyzwanie dnia" (0.37.0): one run a day that starts the same for everyone. The day (UTC) is the seed of the dungeon, the
  // starting deck, the card offers, the omens, the bosses and the parties. The fights themselves stay as random as always.
  // No office bonuses or XP. The first, scored attempt can earn one
  // victory bonus for its UTC day. Practice never reaches the wallet.
  const YD_DAILY_WAVE = 5, YD_DAILY_ALL = 10, YD_DAILY_FIRST = 20;
  const ydDailyPay = (held,victory = held === RUN_WAVES) =>
    Math.min(held,RUN_WAVES) * YD_DAILY_WAVE + (victory && held === RUN_WAVES ? YD_DAILY_ALL + YD_DAILY_FIRST : 0);
  const ydDailyScorable = (book,day) => !book.days[day] && day > book.last && SLIDERS.every(s => S[s.k] === DEFAULTS[s.k]);
  const YD_DAILY_KEY = ydEditionKey('yatd15-daily'), YD_DAILY_KEEP = 60;
  const YD_DAILY_KIT = [...YD_KIT, ...('web snare cage creak trapdoor fire oilslick flood bolt portrait bones miasma ' +
    'archer shaman rats spider skeleton ogre ghost imp lpotion loot2 bait altar decoy rune secret r_fog k_goblin k_armory').split(' ')];
  const ydDayKey = (t = Date.now()) => new Date(t).toISOString().slice(0,10);
  const ydDayStart = key => Date.parse(key + 'T00:00:00Z');
  const ydValidDay = key => typeof key === 'string' && /^\d{4}-\d\d-\d\d$/.test(key) && Number.isFinite(ydDayStart(key)) && ydDayKey(ydDayStart(key)) === key;
  const ydDayBefore = key => ydDayKey(ydDayStart(key) - 86400000);
  const ydDayName = (key,long) => new Date(ydDayStart(key)).toLocaleDateString(L('pl-PL','en-GB'),{day:'numeric',month:long ? 'long' : 'short',timeZone:'UTC'});
  const ydDailyLeft = () => { const m = Math.max(1,Math.ceil((ydDayStart(ydDayKey()) + 86400000 - Date.now()) / 60000)); return (m >= 60 ? Math.floor(m / 60) + ' h ' : '') + m % 60 + ' min'; };

  /* ----- the shared chance ----- */
  // While a seeded part runs, Math.random gives the numbers of the day. A step inside it starts a fresh row of numbers, so one
  // card that changes a hero cannot shift the heroes after him.
  let ydSeedLabel = null;
  function ydDayRandom(text) {
    let h = 2166136261;
    for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i),16777619);
    return () => { h = h + 0x6D2B79F5 | 0; let t = Math.imul(h ^ h >>> 15,1 | h); t = t + Math.imul(t ^ t >>> 7,61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  function ydSeeded(label,fn) {
    if (!run?.daily) return fn();
    const random = Math.random, outer = ydSeedLabel;
    ydSeedLabel = run.daily.day + '|' + label; Math.random = ydDayRandom(ydSeedLabel);
    try { return fn(); } finally { Math.random = random; ydSeedLabel = outer; }
  }
  function ydSeedStep(step) { if (ydSeedLabel) Math.random = ydDayRandom(ydSeedLabel + '|' + step); }

  /* ----- what the day brings ----- */
  // The pool of cards is judged once against an empty dungeon, so it does not depend on what the player has built.
  function ydDailyPlan(day) {
    const live = run, raid = fl, started = userStarted, mode = window.YD.mode;
    try {
      window.YD.mode = 'auto'; userStarted = true; fl = null;
      run = {daily:{day}, wave:1, waves:[], omens:{}, bosses:{}, returners:[], deck:[], stash:[], fused:[], unlocked:new Set(YD_DAILY_KIT), items:new Map(), layout:{cells:new Map(), edges:new Map()}, yd:{mode:'auto',demo:false}, stage:ONB_FULL, famLv:{}};
      const back = new Set(['survivors']), fits = UPGRADES.filter(u => u.kind !== 'unlock' && !u.heartOnly && !back.has(u.id) && reqOk(u) && (ONB_CARD[u.id] || 1) <= ONB_FULL);
      const pool = fits.filter(u => u.group !== 'heart').map(u => u.id), gifts = fits.filter(u => u.group === 'heart').map(u => u.id);
      ydSeeded('omens',() => { for (let n = 1; n <= RUN_WAVES; n++) omenOf(n); });
      ydSeeded('bosses',() => { for (let n = 5; n <= RUN_WAVES; n += 5) run.bosses[n] = pick(Object.keys(YD_BOSSES).filter(k => YD_BOSSES[k].of === bossOf(n))); });
      const deck = ydSeeded('deck',() => { const of = (rar,n) => shuffle(pool.filter(id => UPG[id].kind === 'card' && UPG[id].rar === rar)).slice(0,n); return [...of('c',2),...of('r',1)]; });
      return {day, pool, gifts, deck, omens:run.omens, bosses:run.bosses};
    } finally { run = live; fl = raid; userStarted = started; window.YD.mode = mode; }
  }
  // One order of cards for a shop and a refresh. A card you can no longer take gives its place to the next one.
  const ydDailyFree = u => ydPlaceStands(u.place) && !(u.unique && (run.deck.includes(u.id) || (run.stash || []).includes(u.id))) && !isFused(u.id);
  function ydDailyOffer(refresh) {
    const f = .75 * Math.max(0,run.wave - 1), owed = run.shopOwed || 1, n = 4 + (mods.shopPlus || 0), ids = [];
    const chance = r => ({c:1, r:r >= 2 ? 1 : Math.min(.6,.15 + .02 * f), l:r >= 3 ? 1 : r >= 2 ? Math.min(.4,.15 + .01 * f) : Math.min(.15,.03 + .005 * f)});
    const order = ydSeeded('shop:' + run.wave + ':' + refresh,() => shuffle(run.daily.pool.slice()).map(id => ({u:UPG[id], x:Math.random()}))).filter(e => e.u);
    const take = test => { const i = order.findIndex(e => ydDailyFree(e.u) && test(e)); if (i < 0) return false; ids.push(order.splice(i,1)[0].u.id); return true; };
    if (owed >= 3) take(e => e.u.rar === 'l');
    while (ids.length < n && take(e => e.x < chance(ids.length < 3 ? owed : 1)[e.u.rar])) {}
    return ids;
  }
  function ydDailyGifts(pk,n) {
    const order = ydSeeded('gift:' + pk.lv + ':' + (pk.refresh || 0),() => ({cards:shuffle(run.daily.gifts.slice()).map(id => UPG[id]).filter(Boolean), want:Array.from({length:n},() => Math.random() < .7 ? 'r' : 'l')}));
    const left = order.cards.filter(u => ydDailyFree(u) && !(u.id === 'crystal' && (run.heartCards || []).includes('crystal'))), ids = [];
    for (const rar of order.want) { const u = left.find(c => c.rar === rar) || left[0]; if (u) { ids.push(u.id); left.splice(left.indexOf(u),1); } }
    return ids;
  }
  function ydDailyRune() {
    return ydSeeded('rune:' + run.wave + ':' + (run.shop?.wave === run.wave ? run.shop.rerolls : 0),() => shuffle(Object.keys(FAMILIES).filter(f => FAMILIES[f].items.some(x => run.unlocked.has(x))))).find(f => (run.famLv[f] || 0) < RUNE_MAX) || null;
  }

  /* ----- the book of days ----- */
  function ydDailyResult(r) {
    const held = Array.isArray(r.waves) ? r.waves.filter(w => w && !w.partial && !ydWaveLost(w)).length : 0;
    return {held, total:Math.round(r.total || 0)};
  }
  function ydDailyBook(checkpoint) {
    let b = null; try { b = JSON.parse(localStorage.getItem(YD_DAILY_KEY)); } catch {}
    const days = Object.fromEntries(Object.entries(b?.days || {}).filter(([d,r]) => ydValidDay(d) && r && typeof r === 'object'));
    const book = {v:1, done:ydNat(b?.done), streak:ydNat(b?.streak), best:ydNat(b?.best), last:ydValidDay(b?.last) ? b.last : '', days};
    // A pre-RC3 checkpoint could survive a failed book write. Never replace
    // an existing result or another device's reservation with a local copy.
    const r = checkpoint === undefined ? loadSave(true)?.run : checkpoint, day = r?.daily?.day;
    if (r?.daily?.scored && r.id && ydValidDay(day) && !days[day] && day > book.last && !r.yd?.demo)
      days[day] = {id:r.id, ...ydDailyResult(r), end:'', at:ydNat(r.startedAt)};
    return book;
  }
  function ydDailySave(b) {
    for (const k of Object.keys(b.days).sort().slice(0,-YD_DAILY_KEEP)) delete b.days[k];
    const data = JSON.stringify(b);
    // Retry once for a transient storage failure. A persistent failure leaves
    // the challenge window open, with no attempt counted or checkpoint lost.
    for (let i=0;i<2;i++) try {
      localStorage.setItem(YD_DAILY_KEY,data);
      if (localStorage.getItem(YD_DAILY_KEY) === data) { ydCloudMark(); return true; }
    } catch {}
    return false;
  }

  /* ----- the challenge in the cloud ----- */
  // It travels inside the career counters: older versions of the game and the server take a career with unknown counters, and an
  // older version leaves them out. The book is plain numbers, one a day. The attempt in progress is the only object there.
  const YD_DAILY_RUN = 'm_dayrun', YD_DAILY_ENDS = ['','end','win','quit'];
  const ydDailyCloudKey = k => /^m_day(_\d{8}|run|book|id|last|streak)$/.test(k);
  let ydDailyCloudPart = 'raid';   // what the server takes: raid, save or book, and none after a refusal of all of them
  const ydDailyHash = id => { let h = 2166136261; for (const c of String(id)) h = Math.imul(h ^ c.charCodeAt(0),16777619); return h >>> 0; };
  function ydDailyCloud(part,day,c) {
    const order = ['none','book','save','raid'], level = Math.min(order.indexOf(part),order.indexOf(ydDailyCloudPart));
    if (!level) return {};
    const b = day?.book || ydDailyBook(), num = day => +day.replace(/-/g,''), days = Object.keys(b.days).sort().slice(-YD_DAILY_KEEP), out = {m_daybook:1};
    for (const d of days) { const r = b.days[d]; out['m_day_' + num(d)] = Math.min(15,ydNat(r.held)) + 16 * (r.end ? Math.max(1,YD_DAILY_ENDS.indexOf(r.end)) : 0) + 128 * Math.min(1e9,ydNat(r.total)); }
    if (days.length) { const r = b.days[days.at(-1)]; out.m_dayid = r.mark ?? ydDailyHash(r.id); }
    if (b.last) { out.m_daylast = num(b.last); out.m_daystreak = b.streak; }
    // The counters of the career follow the book.
    if (b.done) out.m_daily = Math.max(ydNat(c.m_daily),b.done); if (b.best) out.m_streak = Math.max(ydNat(c.m_streak),b.best);
    if (level > 1) try {
      const local = !day || day.keep;
      const save = local ? JSON.parse(localStorage.getItem(ydSaveKey(true)) || 'null',(k,v) => ydSnapshotLocal.has(k) ? undefined : v) : day.save;
      if (save && ydDailyOpen(b,save.run)) {
        let raid = null;
        if (level > 2 && save.stage === 'build') try { raid = local ? ydSnapshotRaid(save) : day.raid; } catch {}
        out[YD_DAILY_RUN] = {save,raid};
      }
    } catch {}
    return out;
  }
  // The book as it came. No id of an attempt but the last one, and that one only as its hash.
  function ydDailyReadCloud(career) {
    if (!ydNat(career?.m_daybook)) return null;
    // A date that is not one (a changed save) is passed over.
    const text = n => { const d = String(n).replace(/^(\d{4})(\d\d)(\d\d)$/,'$1-$2-$3'); return ydValidDay(d) ? d : ''; }, days = {};
    for (const k of Object.keys(career).filter(k => /^m_day_\d{8}$/.test(k)).sort()) {
      const n = ydNat(career[k]), d = text(k.slice(6)); if (d) days[d] = {id:'', held:n % 16, total:Math.floor(n / 128), end:YD_DAILY_ENDS[Math.floor(n / 16) % 8] ?? 'end', at:0};
    }
    const newest = Object.keys(days).at(-1), run = career[YD_DAILY_RUN]?.save?.run, mark = ydNat(career.m_dayid);
    if (newest) { days[newest].mark = mark; if (run?.daily.day === newest && ydDailyHash(run.id) === mark) { days[newest].id = run.id; delete days[newest].mark; } }
    return {v:1, done:ydNat(career.m_daily), streak:ydNat(career.m_daystreak), best:ydNat(career.m_streak), last:ydNat(career.m_daylast) ? text(career.m_daylast) : '', days};
  }
  // Two devices, one book. A completed result beats a stale checkpoint, even if the devices began offline with different ids.
  function ydDailyMerge(chosen,other) {
    const days = {...other.days,...chosen.days}, over = r => !!r?.end && r.end !== 'quit';
    for (const d of Object.keys(chosen.days)) {
      const a = chosen.days[d], b = other.days[d], same = b && (a.mark ?? ydDailyHash(a.id)) === (b.mark ?? ydDailyHash(b.id));
      if (over(b) && !over(a)) days[d] = b;
      else if (same) days[d] = {...(b.end && !a.end ? b : a), id:a.id || b.id};
    }
    for (const d of Object.keys(days)) { days[d] = {...days[d]}; if (days[d].id) delete days[d].mark; }   // the mark stands in for an id that did not come along
    const late = chosen.last >= other.last ? chosen : other, last = late.last;
    let streak = chosen.last === other.last ? Math.max(chosen.streak,other.streak) : late.streak, n = 0;
    for (let d = last; d && over(days[d]); d = ydDayBefore(d)) n++;
    // The older book may go on where the days of the newer one begin.
    const old = late === chosen ? other : chosen; let gap = 0;
    for (let d = last; d > old.last && over(days[d]); d = ydDayBefore(d)) if (ydDayBefore(d) === old.last) gap = n && Math.round((ydDayStart(last) - ydDayStart(old.last)) / 86400000) + old.streak;
    streak = Math.max(streak,n,gap);
    // Older counters may include days already beyond the retention limit. Only later days are certainly new.
    const later = Object.keys(days).filter(d => d > old.last && over(days[d])).length;
    const done = Math.max(late.done,old.done + later,Object.values(days).filter(over).length);
    for (const d of Object.keys(days).sort().slice(0,-YD_DAILY_KEEP)) delete days[d];
    return {v:1, last, streak, best:Math.max(chosen.best,other.best,streak), done, days};
  }
  function ydDailyOpen(book,r) {
    if (!r?.daily || !ydValidDay(r.daily.day)) return false;
    const row = book.days[r.daily.day];
    return !r.daily.scored || !!row && !row.end && (row.id === r.id || row.mark === ydDailyHash(r.id));
  }
  // Reconciliation is pure: opening a comparison and cancelling it cannot consume a day or delete a checkpoint.
  const ydDailyRemote = career => ({book:ydDailyReadCloud(career), ...career[YD_DAILY_RUN]});
  function ydDailyJoin(first,second) {
    const blank = {days:{}, last:'', streak:0, best:0, done:0};
    const book = ydDailyMerge(first.book || blank,second?.book || blank);
    const open = [first,second].filter(a => a?.book && ydDailyOpen(book,a.save?.run));
    const keep = open.find(a => a.save.run.daily.scored) || open.find(a => a === first);
    return keep ? {...keep,book} : {book,save:null,raid:null};
  }
  function ydDailyArrives(career,mine,upload=false) {
    const remote = ydDailyRemote(career);
    if (!remote.book && !upload) return mine ? null : {book:null,save:null,raid:null};
    const here = mine && {book:ydDailyBook(),save:loadSave(true),keep:true};
    return upload ? ydDailyJoin(here,remote) : ydDailyJoin(remote,here);
  }
  // A streak lives until a whole day is missed.
  const ydDailyStreak = (b = ydDailyBook()) => b.last === ydDayKey() || b.last === ydDayBefore(ydDayKey()) ? b.streak : 0;
  function ydDailyStart(practice=false,previous=null) {
    const day = ydDayKey(), book = ydDailyBook(), id = ydNewRunId();
    const scored = !practice && ydDailyScorable(book,day);
    const old = previous?.run, row = book.days[old?.daily?.day];
    const drop = old?.daily?.scored && row && ydDailyOpen(book,old);
    if (drop) row.end = 'quit';
    // Reserve the id before newRun can write the first build checkpoint.
    if (scored) book.days[day] = {id, held:0, total:0, end:'', at:Date.now()};
    if ((drop || scored) && !ydDailySave(book)) return false;
    closeModal(); userStarted = true; ydClearRaid(true); window.YD.mode = 'auto';
    newRun(false,ONB_FULL,{...ydDailyPlan(day),scored,id});
    saveRun('build');
    return true;
  }
  function ydDailyScore(end) {
    if (!run.daily.scored) return;
    const book = ydDailyBook(run), day = run.daily.day, row = book.days[day];
    if (!ydDailyOpen(book,run)) return;
    if (!row.id) { row.id = run.id; delete row.mark; }
    Object.assign(row,ydDailyResult(run),{at:Date.now()});
    if (end) {
      row.end = end;
      if (end !== 'quit' && day > book.last) {
        book.streak = book.last === ydDayBefore(day) ? book.streak + 1 : 1; book.last = day; book.done++; book.best = Math.max(book.best,book.streak);
      }
    }
    const victory = row.held === RUN_WAVES && run.wave === RUN_WAVES && run.won && !ydDefeated() && (!end || end === 'win');
    ydDailyPayout(row.held,!!victory);
    ydDailySave(book);
    if (end && end !== 'quit') ydDailyCredit(book,row);
  }
  // The receipt in the profile holds what this attempt has already paid, so a reload cannot pay a wave twice.
  function ydDailyPayout(held,victory) {
    if (!run.daily?.scored) return;
    const p = ydAlbumOwner(false), i = p.receipts.findIndex(r => r.id === run.id), paid = Math.max(ydNat(run.ydCoins),i < 0 ? 0 : ydNat(p.receipts[i].total)), due = ydDailyPay(held,victory);
    run.ydCoins = Math.max(paid,due);
    if (due <= paid) return;
    if (i >= 0) p.receipts.splice(i,1);
    ydAddReceipt(p,{id:run.id, wave:run.wave, total:due, xp:0});
    p.coins += run.ydWaveCoins = due - paid;
    ydSaveProfile(p,false);
  }
  // The contracts read counters of the career. The Crowns wait in the office like for any other contract.
  function ydDailyCredit(book,row) {
    const p = ydAlbumOwner(false), c = p.career, claimed = new Set(p.claimed);
    c.m_daily = Math.max(ydNat(c.m_daily),book.done); c.m_streak = Math.max(ydNat(c.m_streak),book.best); c.m_daywave = Math.max(ydNat(c.m_daywave),row.held);
    for (const q of YD_CAREER) if (q.ledger && !claimed.has(q.id)) { const n = q.ledger(c); if (n) c[q.id] = Math.min(q.goal,n); }
    ydRotateBoards(p,Date.now(),false,true);
    for (const kind of YD_PERIODS) for (const q of p[kind].slots) if (q.id === 'challenge' && !q.done) q.progress = Math.min(ydSlotGoal(q,kind),q.progress + 1);
    ydSaveProfile(p,false);
  }

  /* ----- the window in the office ----- */
  function ydDailyLabel() {
    const sv = loadSave(true), b = ydDailyBook(sv?.run || null), row = b.days[ydDayKey()];
    return sv ? L('w toku, fala ','in progress, wave ') + sv.run.wave : row ? L('wynik ','score ') + row.held + '/' + RUN_WAVES : L('nowe, zostało ','new, ') + ydDailyLeft() + L('',' left');
  }
  function ydDailyPane(card,back = () => ydOffice(card,{room:'study'})) {
    const day = ydDayKey(), plan = ydDailyPlan(day), sv = loadSave(true), book = ydDailyBook(sv?.run || null), row = book.days[day], streak = ydDailyStreak(book);
    const pane = ydPane(card,'daily',L('Wyzwanie dnia','Daily challenge')), body = el('div','yd-scroll dy-body'), foot = el('div','dy-foot'), button = pane.querySelector('#yd-back'), fresh = button.cloneNode(true);
    fresh.addEventListener('click',back); button.replaceWith(fresh);
    const box = (title,...kids) => { const s = el('section','dy-box'); s.append(el('h3','',title),...kids); body.append(s); return s; };
    const top = el('div','dy-top'), when = el('div'); when.append(el('b','',ydDayName(day,true)),el('span','',L('Następne za ','Next one in ') + ydDailyLeft()));
    const mark = el('div','dy-streak' + (streak ? ' on' : '')), pic = ydProjectIcon('mem_days'); pic.setAttribute('aria-hidden','true');
    mark.append(pic,el('b','',streak),el('span','',L('seria dni','day streak'))); mark.title = L('Najdłuższa seria: ','Longest streak: ') + book.best;
    top.append(when,mark); body.append(top);
    const result = el('p','dy-result' + (row ? ' on' : ''));
    const eligible = ydDailyScorable(book,day);
    result.textContent = !row ? eligible
      ? L('Tylko pierwsza próba daje wynik i korony. Obroń wszystkie ' + RUN_WAVES + ' fal, by zdobyć łącznie ' + ydDailyPay(RUN_WAVES) + ' koron, w tym ' + YD_DAILY_FIRST + ' za zwycięstwo w wyzwaniu dnia.',
          'Only the first attempt scores and pays Crowns. Hold all ' + RUN_WAVES + ' waves to earn ' + ydDailyPay(RUN_WAVES) + ' Crowns in total, including ' + YD_DAILY_FIRST + ' for winning the daily challenge.')
      : L('Dostępny jest trening bez koron.', 'Practice is available without Crown rewards.')
      : row.end || !sv || !sv.run.daily?.scored || sv.run.daily.day !== day ? L('Twój wynik: ','Your score: ') + row.held + '/' + RUN_WAVES + L(' fal, ',' waves, ') + row.total + L(' Esencji.',' Essence.') + ' ' + L('Możesz trenować bez nagrody.','You can still practise without rewards.')
      : L('Liczone podejście trwa. Fale: ','The scored attempt is on. Waves: ') + row.held + '/' + RUN_WAVES + '.';
    body.append(result);
    const deck = el('div','dy-cards');
    for (const id of plan.deck) { const d = el('div','rf-card'); ydInspectCard(d,id,() => ({badge:L('Talia na start','Starting deck')})); d.append(ART.cardImg(id,false,true,false),el('span','',UPG[id].name)); deck.append(d); }
    box(L('Talia na start','Starting deck'),deck);
    const signs = el('div','dy-signs');
    for (const [n,id] of Object.entries(plan.omens)) if (OMENS[id]) { const im = el('img','ch-sign'); im.src = ART.omen(id); im.alt = ''; const t = el('div'); t.append(el('b','',OMENS[id].name),el('span','',L('fala ','wave ') + n)); const d = el('div','dy-sign'); d.append(im,t); d.title = OMENS[id].text; signs.append(d); }
    for (const [n,id] of Object.entries(plan.bosses)) { const t = el('div'); t.append(el('b','',YD_BOSSES[id].name[0]),el('span','',L('boss, fala ','boss, wave ') + n)); const d = el('div','dy-sign'); d.append(ydBossFigure(id),t); d.title = YD_BOSSES[id].rule; signs.append(d); }
    box(L('Omeny i bossowie','Omens and bosses'),signs);
    const kit = el('div','dy-kit');
    for (const id of YD_DAILY_KIT) if (!YD_BASIC.includes(id)) { const i = ydProjectIcon(id); i.title = ITEMS[id].name; i.setAttribute('role','img'); i.setAttribute('aria-label',ITEMS[id].name); kit.append(i); }
    box(L('Dostępne w tym lochu','Available in this dungeon'),kit);
    box(L('Zasady','Rules'),el('p','',L('Każdy dostaje ten sam loch, talię, oferty kart, bohaterów, omeny i bossów. Walki potoczą się różnie. Premie z biura nie działają, a pułapki odpalają się same. EXP nie ma, ale liczą się zlecenia za ukończone wyzwania.',
      'Everyone gets the same dungeon, deck, card offers, heroes, omens and bosses. The fights will differ. Office bonuses are off and traps fire on their own. There is no EXP, but contracts for finished challenges count.')),
      el('p','',L('W pierwszej próbie każda obroniona fala daje ' + YD_DAILY_WAVE + ' koron. Za obronę wszystkich ' + RUN_WAVES + ' fal dostajesz jeszcze ' + YD_DAILY_ALL + ' koron oraz jednorazową premię ' + YD_DAILY_FIRST + ' koron za wyzwanie dnia. Trening nie daje koron.',
        'Each wave held on your first attempt pays ' + YD_DAILY_WAVE + ' Crowns. Hold all ' + RUN_WAVES + ' waves for ' + YD_DAILY_ALL + ' extra Crowns and a one-time daily challenge bonus of ' + YD_DAILY_FIRST + ' Crowns. Practice pays no Crowns.')),
      el('p','',L('Wynik to obronione fale, a przy remisie zdobyta Esencja. Nowe wyzwanie jest o północy UTC, w Polsce o 1:00 zimą i o 2:00 latem.','The score is the waves you hold, then the Essence you earn. A new challenge comes at midnight UTC.')));
    const past = Object.keys(book.days).filter(k => k !== day).sort().reverse().slice(0,6);
    if (past.length) { const list = el('div','dy-past'); for (const k of past) { const r = book.days[k], d = el('div','rf-line'); d.append(el('span','',ydDayName(k)),el('b','',ydNat(r.held) + '/' + RUN_WAVES + ' · ' + ydNat(r.total))); list.append(d); } box(L('Poprzednie dni','Previous days'),list); }
    const go = ydButton(foot,'dy-go',!eligible ? L('Trening','Practice') : L('Rozpocznij','Begin'),() => {
      if (day !== ydDayKey() || eligible !== ydDailyScorable(ydDailyBook(),day)) return ydDailyPane(card,back);
      if (sv && !go.dataset.sure) { go.dataset.sure = '1'; go.textContent = L('Porzuć obecne i zacznij','Drop the current one and start'); return; }
      if (!ydDailyStart(false,sv)) {
        result.textContent = L('Nie udało się zapisać próby. Zwolnij miejsce i spróbuj ponownie.',
          'Could not save your attempt. Free some space and try again.');
        result.setAttribute('role','alert'); body.scrollTop=0;
        go.textContent = L('Spróbuj ponownie','Retry');
      }
    },sv ? 'yd-minor' : 'yd-major');
    if (sv) { const on = ydButton(foot,'dy-resume',L('Kontynuuj, fala ','Continue, wave ') + sv.run.wave + (sv.run.daily.day === day ? '' : ' (' + ydDayName(sv.run.daily.day) + ')'),() => { closeModal(); userStarted = true; if (!resumeRun(true)) openModal({type:'start'}); },'yd-major'); go.before(on); }
    pane.insertBefore(body,fresh); pane.insertBefore(foot,fresh); foot.prepend(fresh); ydScroller(body); (foot.querySelector('.yd-major') || fresh).focus({preventScroll:true});
  }
