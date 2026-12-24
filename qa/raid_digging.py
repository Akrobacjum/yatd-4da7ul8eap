"""Digging, chambers, effects and objects in a paused raid (0.36.1).

rules: each tool once, what it refuses, what a step back restores, a checkpoint in the middle of a changed raid.
fuzz:  many raids with random edits. No hero or monster may stand in rock, no edit may close the last open way, every step
       back is exact and every raid ends.
Run python build.py first. FUZZ=<raids> sets how many raids the fuzz plays (default 16), ONLY=rules|fuzz|taps picks a part.
"""
import json, os, tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
HOOK = '  // An example dungeon sits behind'
ONLY = os.environ.get('ONLY')
TEST = r"""
window.rd = (() => {
  const need = (v, k) => { if (!v) throw Error(k); };
  const calm = () => { for (let i = 0; modalKind && i < 15; i++) closeModal(); };
  const DIG = ['dig', 'tunnel', 'secret', 'expand', 'demolish'];
  const rtTools = Object.keys(ROOMTYPES), rkTools = Object.keys(KINDS), objects = ['crate', ...Object.keys(BUILDINGS)];
  let rnd = Math.random;
  const seeded = s => () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296);
  function start(seed, extra = 3) {
    calm(); userStarted = true; S.volume = S.music = 0; Object.assign(window.YD, { mode: 'auto', demo: false });
    rnd = seeded(seed); Math.random = rnd; newRun(false); calm();
    [...DIG, ...rtTools, ...rkTools, ...objects, 'goblin', 'rats', 'spider', 'archer', 'ghost', 'bats', 'hound', 'arrows', 'fire', 'web', 'gate', 'loot', 'portrait', 'cage', 'trapdoor'].forEach(t => run.unlocked.add(t));
    run.wave = 1 + (seed % 9); run.next = makeWave(run.wave); run.nextFor = run.wave; run.builtFor = run.wave;
    fl.essence = 900;
    for (let i = 0; i < extra; i++) { const l = toolMarkers('dig'); applyTool(l[rnd() * l.length | 0]); }
    for (let i = 0; i < 2; i++) { const l = toolMarkers('tunnel'); if (l.length) applyTool(l[rnd() * l.length | 0]); }
    fill(12); clearUndo();
  }
  function fill(n) {
    const types = ['goblin', 'rats', 'spider', 'archer', 'ghost', 'bats', 'hound', 'arrows', 'fire', 'web', 'gate', 'loot', 'portrait', 'cage', 'trapdoor', 'crate', 'rune', 'signpost'];
    for (let i = 0, put = 0; i < 6000 && put < n; i++) { const t = types[rnd() * types.length | 0], x = rnd() * WW | 0, y = rnd() * WH | 0; if (canPlace(t, x, y) && tryPlace(t, x, y)) put++; }
  }
  const go = () => { startWave(); calm(); need(fl.phase === 'raid', 'raid'); fl.essence = Math.max(fl.essence, 250); };
  const pause = () => { if (!trayIsOpen()) setTrayOpen(true, true); need(raidWorkshop(), 'workshop'); };
  const play = () => { if (trayIsOpen()) setTrayOpen(false, true); paused = false; };
  const sig = () => JSON.stringify([WW, WH, [...fl.tiles], [...fl.roomAt], [...fl.known], fl.rooms.map(r => [r.id, r.kind, r.key, r.lvl, r.rt, r.rk, r.form || 0, !!r.seen, !!r.visited, r.tiles.length, !!r.secret, r.doors.map(d => key(d.x, d.y))]),
    [...fl.doors].map(([k, d]) => [k, d.a, d.b, d.secret || 0, d.closedUntil]).sort(), [...fl.items].map(([k, i]) => [k, i.type, i.x, i.y, i.lvl, i.hp, i.gx, i.gy, i.homeX ?? null, i.homeY ?? null]), [...fl.objects].map(([k, o]) => [k, o.kind]).sort(),
    [...run.layout.cells].map(([k, c]) => [k, c.x0, c.y0, c.x1, c.y1, c.lvl || 0, c.rt || 0, c.rk || 0, c.form || 0, c.objs]).sort(), [...run.layout.edges].map(([k, e]) => [k, e.pa, e.pb, e.lvl || 0, !!e.secret]).sort(),
    Math.round(fl.essence * 1000), run.freeDigs, [...(fl.secretFound || [])], [...(fl.dugNow || [])], fl.ydHomes ? [...fl.ydHomes].sort() : 0, fl.ydTransit ? [...fl.ydTransit].sort() : 0, fl.zones.length, fl.ghosts.length]);
  function sound(at) {
    const f = (x, y) => tileAt(x, y) === FLOOR || tileAt(x, y) === DOOR;
    need([fl.tiles, fl.roomAt, fl.known, fl.danger].every(a => a.length === WW * WH), at + ': array sizes');
    fl.rooms.forEach((r, i) => need(r && r.id === i, at + ': room number ' + i));
    fl.roomAt.forEach(r => need(r < 0 || fl.rooms[r].kind !== 'gone', at + ': a tile of a filled-in room'));
    fl.heroes.forEach(h => { if (h.dead || h.fled || h.gone) return; need(f(h.x, h.y) && f(h.tx, h.ty), at + ': hero in rock ' + [h.x, h.y]); need(h.nx == null || f(h.nx, h.ny), at + ': step into rock'); need(h.room < 0 || fl.rooms[h.room].kind !== 'gone', at + ': hero in a gone room'); need(!ydTaken(h.x, h.y) || h.nx != null, at + ': furniture on a hero ' + [h.x, h.y]); });
    need(!fl.gem || !ydTaken(fl.gem.x, fl.gem.y), at + ': furniture on the Gloomheart');
    fl.items.forEach((it, k) => { need(k === key(it.x, it.y), at + ': item key'); const t = tileAt(it.x, it.y); need(t !== ROCK && (ITEMS[it.type].slot === 'wall') === (t === WALL), at + ': ' + it.type + ' lost its tile');
      if (MONSTERS[it.type] && !DRIFT[it.type]) need(f(Math.floor(it.gx), Math.floor(it.gy)), at + ': ' + it.type + ' walks in rock'); });
    fl.objects.forEach(o => need(tileAt(o.x, o.y) === FLOOR, at + ': furniture in rock'));
    need(openWay(run.layout, run.layout.cells, run.layout.edges), at + ': no open way to the heart');
    need(allConnected(run.layout, run.layout.cells, run.layout.edges), at + ': cut in two');
    need(fl.rooms.filter(r => r.kind !== 'gone').length === run.layout.cells.size + run.layout.edges.size, at + ': rooms and layout differ');
  }
  const heroesOut = () => { const ex = new Map(); exitGoals().forEach(g => ex.set(g, 1)); const q = [...ex.keys()]; for (let i = 0; i < q.length; i++) for (const d of DIRS) { const x = q[i] % WW + d[0], y = (q[i] / WW | 0) + d[1], j = y * WW + x, D = fl.doors.get(key(x, y)); if (!ex.has(j) && (tileAt(x, y) === FLOOR && passable(x, y) || D && !secretShut(D))) { ex.set(j, 1); q.push(j); } } return alive().filter(h => !ex.has(h.y * WW + h.x)).length; };
  const around = () => { const A = ydPlan(), in_ = new Set(alive().map(h => roomOf(h.x, h.y))); return JSON.stringify(A.rooms.filter(a => in_.has(a.R.id)).map(a => [a.R.key, a.theme, a.shapes.map(p => [p.t, p.x, p.y])])); };
  // One random edit, as a player could make it. Returns the tool, or null when nothing could be done.
  function edit() {
    const groups = [['dig'], ['tunnel'], ['demolish'], ['secret'], ['expand'], rtTools, rkTools, objects], g = groups[rnd() * groups.length | 0], t = g[rnd() * g.length | 0];
    if (TOOLS[t]) {
      const list = toolMarkers(t); if (!list.length) return null;
      const m = list[rnd() * list.length | 0], shut = toolBlock(m), was = sig(), stuck = heroesOut(), decor = around();
      const unmask = t === 'secret' && m.has && !m.known, ok = applyTool(m);
      if (shut && !unmask) need(!ok && sig() === was, 'refused ' + t + ' changed something: ' + shut);
      if (ok) { need(heroesOut() <= stuck, t + ' cut a hero off'); need(around() === decor, t + ' moved the furniture round a hero: ' + decor + ' -> ' + around() + ' m ' + JSON.stringify(m)); }
      return ok ? t : null;
    }
    for (let i = 0; i < 400; i++) { const x = rnd() * WW | 0, y = rnd() * WH | 0; if (canPlace(t, x, y)) { need(!raidRoomBusy(roomOf(x, y)), 'object next to a hero'); return tryPlace(t, x, y) ? t : null; } }
    return null;
  }
  function fuzz(seed) {
    const prior = Math.random, did = {}, out = { seed, edits: 0, undone: 0, resumed: 0 };
    try {
      start(seed, 2 + seed % 4); out.wave = run.wave; go(); sound('start');
      let end = 0;
      for (let i = 0; i < 12000; i++) {
        realNow += .05; step(.05); if (i % 10 === 0) sound('step ' + i + ' after ' + out.last);
        if (fl.ending !== null || fl.finishing) { end = 1; break; }
        if (rnd() < .025 && alive().length) {
          pause(); fl.essence = Math.max(fl.essence, 120);
          for (let k = 1 + (rnd() * 4 | 0); k--;) {
            const before = sig(), t = edit(); if (!t) continue;
            out.last = t; sound('after ' + t); if (rnd() < .04) draw();
            if (rnd() < .3) { undo(); const now = sig(); need(now === before, 'undo of ' + t + ' differs'); out.undone++; sound('undo ' + t); } else { out.edits++; did[t] = (did[t] || 0) + 1; }
          }
          if (rnd() < .15) { need(ydSaveRaid(), 'saved'); const a = sig(); calm(); need(resumeRun() && fl.phase === 'raid', 'resumed'); need(sig() === a, 'checkpoint differs'); sound('resumed'); out.resumed++; }
          play();
        }
        particles.length = floats.length = orbs.length = 0;
      }
      need(end, 'the raid never ended, plan ' + fl.party.plan + ', heroes ' + JSON.stringify(alive().map(h => [h.type, h.state, h.intent, h.x, h.y])));
      out.sec = Math.round(fl.time); out.stolen = fl.stats.crystalStolen || 0;
      finishWave(); calm(); if (!ydDefeated() && !run.won) { afterSummary(); calm(); need(fl.phase === 'build', 'next build'); sound('next build'); need(![...fl.rooms].some(r => r.kind === 'gone'), 'empty slots stay'); }
      out.did = did; return out;
    } finally { Math.random = prior; }
  }
  // the rules
  const lone = (x, y) => { spawnHero(makeHero('warrior', 8, 1, new Set())); return Object.assign(fl.heroes.at(-1), { x, y, tx: x, ty: y, room: roomOf(x, y), nx: null, ny: null, prog: 0, hp: 500, max: 500, courage: 900, inv: [], state: 'walk', trait: null, path: [] }); };
  const quiet = () => { fl.queue = []; fl.gateOpen = true; fl.time = 2; fl.heroes.length = 0; };
  const mid = R => R.tiles.find(t => walkable(t[0], t[1]) && !fl.items.has(key(t[0], t[1])));
  const rooms = () => fl.rooms.filter(R => R.kind === 'room');
  function rules() {
    const prior = Math.random, seen = [];
    try {
      start(4, 5); go(); quiet();
      const E = rooms().find(R => R.key === run.layout.entrance), t = mid(E), h = lone(...t);
      // running: nothing
      play(); need(!applyTool(toolMarkers('dig')[0]) && !toolMarkers('dig').some(m => !toolBlock(m)), 'a running raid is closed');
      pause();
      for (const tool of [...DIG, ...rtTools, ...rkTools]) {
        const m = toolMarkers(tool).find(m => !toolBlock(m)); if (!m) { seen.push('no place for ' + tool); continue; }
        const was = sig(), money = fl.essence, cost = toolCost(tool, m), n = run.layout.cells.size;
        need(applyTool(m), tool + ' in a paused raid'); sound(tool); need(sig() !== was, tool + ' did nothing');
        if (tool === 'dig') need(run.layout.cells.size === n + 1 && fl.essence <= money - cost + 60, 'dig pays');
        if (ROOMTYPES[tool]) need(rooms().find(R => R.key === m.room).rt === (m.has ? null : ROOMTYPES[tool]), 'effect on');
        if (KINDS[tool]) need(rooms().find(R => R.key === m.room).rk === (m.has ? null : KINDS[tool]), 'chamber on');
        undo(); need(sig() === was, tool + ' undo');
      }
      for (const o of objects) {
        let at = null; for (const R of rooms()) { at = R.tiles.find(t => canPlace(o, t[0], t[1])); if (at) break; } need(at, 'place for ' + o);
        need(!E.tiles.some(t => canPlace(o, t[0], t[1])), o + ' next to a hero');
        const was = sig(); need(tryPlace(o, ...at), o + ' placed'); need(o === 'crate' ? fl.objects.get(key(...at)).built : fl.items.get(key(...at)).type === o && inB(o, roomOf(...at)), o + ' stands and works'); sound(o); undo(); need(sig() === was, o + ' undo');
      }
      // where the hero stands
      need(toolMarkers('dig').filter(m => m.from === E.key).every(m => toolBlock(m) && !applyTool(m)), 'no digging from a room with a hero');
      need(toolMarkers('r_fog').filter(m => m.room === E.key).every(m => toolBlock(m)), 'no effect there');
      // dug now: not to be filled in again
      const m = toolMarkers('dig').find(m => !toolBlock(m)); need(applyTool(m), 'dig'); const k = cellKey(m.tx, m.ty);
      const d = toolMarkers('demolish').find(q => q.room === k); need(d && toolBlock(d) && !applyTool(d), 'fresh room stays'); need(rooms().find(R => R.key === k).tiles.every(q => !fl.known[q[1] * WW + q[0]]), 'nobody knows it');
      // the Gloomheart is out
      const old = toolMarkers('demolish').find(q => !toolBlock(q)); need(old, 'something to fill in');
      const g = mid(rooms().at(-1)); fl.gem = { x: g[0], y: g[1], at: fl.time, why: 'foe', fx: -1, fy: -1, by: -1, since: -9, last: -9 };
      need(toolMarkers('demolish').every(q => toolBlock(q)), 'nothing closes while the Gloomheart is out'); need(!canPlace('crate', ...g) && !canPlace('rune', ...g), 'nothing on the Gloomheart'); fl.gem = null;
      // a hero behind the only passage
      need(applyTool(old), 'fill in');
      // checkpoint and cloud
      need(ydSaveRaid(), 'save'); const was = sig(); need(resumeRun() && sig() === was, 'load'); sound('load');
      return { seen, gone: fl.rooms.filter(R => R.kind === 'gone').length, packet: cloudOk() };
    } finally { Math.random = prior; }
  }
function cloudOk() { const c = ydCloudSnapshot(); need(c.raid && !c.fallback, 'cloud copy keeps the raid'); need(ydUnpackGraph(ydCheckSnapshot(JSON.parse(JSON.stringify(c))).raid.nodes).fl.rooms.some(r => r.kind === 'gone'), 'with its empty slot'); return true; }
  // real taps: where a marker or a free place is on the screen
  function ui() { start(9, 4); go(); quiet(); lone(...mid(rooms().find(R => R.key === run.layout.entrance))); fl.essence = 900; pause(); clearUndo(); resize(); cam.manualUntil = realNow + 900; cam.s = Math.max(40, cam.s); }
  const at = (x, y) => { centerOn(x, y); const q = W2S(x, y, 0), r = cv.getBoundingClientRect(); return [r.left + OX + q[0], r.top + OY + q[1]]; };
  const tap = t => { if (TOOLS[t]) { const m = toolMarkers(t).find(m => !toolBlock(m) && !m.has); return m ? at(m.x, m.y) : null; }
    for (const R of rooms()) for (const [x, y] of R.tiles) if (canPlace(t, x, y)) return at(x + .5, y + .5); return null; };
  const closed = () => { const m = toolMarkers('dig').find(m => m.from === run.layout.entrance); return m ? at(m.x, m.y) : null; };
  return { ui, tap, closed, state: () => ({ sites:JSON.stringify(run.finds38), sig: sig(), sel: selected, ess: fl.essence, popup: modalKind, phase: fl.phase }), rules, fuzz, start, go, pause, play, calm, sound, sig, edit, mid, rooms };
})();
"""

TAPS = {'dig': ('dungeon', 'dig'), 'secret': ('dungeon', 'dig'), 'expand': ('dungeon', 'dig'), 'demolish': ('dungeon', 'dig'), 'k_goblin': ('dungeon', 'kind'),
        'r_fog': ('dungeon', 'effect'), 'crate': ('object', None), 'altar': ('object', None)}

def taps(pw, shell, lang, w, h, touch):
    """Tabs, tiles, the map and the undo button with real clicks or taps in one shell."""
    html = (ROOT / (shell + '.html')).read_text(encoding='utf8').replace(HOOK, TEST + HOOK)
    b = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
    c = b.new_context(viewport=dict(width=w, height=h), locale=lang, reduced_motion='reduce', service_workers='block', has_touch=touch, is_mobile=touch)
    p = c.new_page(); p.set_default_timeout(5000); errs = []; p.on('pageerror', lambda e: errs.append(str(e)))
    if shell == 'desktop': p.add_init_script('window.YATD_DESKTOP=true')
    url = 'https://yatd.example/'
    p.route('**/*', lambda r: r.fulfill(body=html, content_type='text/html; charset=utf-8') if r.request.url == url else r.abort())
    p.goto(url); p.evaluate('rd.ui()'); p.wait_for_timeout(700)
    press = (lambda x, y: p.touchscreen.tap(x, y)) if touch else (lambda x, y: p.mouse.click(x, y))
    hit = lambda q: p.locator(q).tap() if touch else p.locator(q).click()
    state = lambda: p.evaluate('rd.state()')
    for t, (tab, sub) in TAPS.items():
        hit('#tab-' + tab)
        if sub: hit('#sub-' + sub)
        hit('#item-' + t); was = state(); assert was['sel'] == t, (t, was['sel'])
        q = p.evaluate('t => rd.tap(t)', t); assert q, 'no place for ' + t
        if os.environ.get('SHOTS') and t in ('dig', 'demolish', 'altar'): p.wait_for_timeout(300); p.screenshot(path=f"{os.environ['SHOTS']}/{shell}-{t}.png")
        p.wait_for_timeout(350); press(*q); now = state()
        if t=='dig' and now['popup']=='find38':
            assert now['phase']=='raid' and now['sig']!=was['sig']
            p.wait_for_timeout(350)
            hit('#card button.btn.primary')
            now=state()
        assert now['sig'] != was['sig'] and not now['popup'] and now['phase'] == 'raid', t
        p.wait_for_timeout(350); hit('#btn-undo') if touch else p.keyboard.press('Control+z')
        assert state()['sig'] == was['sig'], 'undo ' + t
        assert state()['sites']==was['sites'], 'restore discoveries '+t
        if state()['sel'] == t: hit('#item-' + t)
    # a wall next to a hero: refused, with a reason
    hit('#tab-dungeon'); hit('#sub-dig'); hit('#item-dig'); was = state(); q = p.evaluate('rd.closed()')
    if q:
        p.wait_for_timeout(350); press(*q); assert state()['sig'] == was['sig'], 'dug next to a hero'
    assert not errs, errs
    print('PASS taps', shell, lang, w, h, 'touch' if touch else 'mouse', 'closed wall ' + ('tried' if q else 'none'), flush=True)
    b.close()

def page_of(pw, work, **ctx):
    b = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'), args=['--no-sandbox'])
    c = b.new_context(**ctx); p = c.new_page(); errs = []
    p.on('pageerror', lambda e: errs.append(str(e)))
    p.goto(work.as_uri())
    return b, p, errs

def test():
    game = (ROOT / 'index.html').read_text(encoding='utf8')
    assert game.count(HOOK) == 1
    with tempfile.TemporaryDirectory() as d, sync_playwright() as pw:
        f = Path(d) / 'index.html'; f.write_text(game.replace(HOOK, TEST + HOOK), encoding='utf8')
        b, p, errs = page_of(pw, f)
        if ONLY in (None, 'rules'):
            print('rules', json.dumps(p.evaluate('rd.rules()'), ensure_ascii=False)); assert not errs, errs
        if ONLY in (None, 'fuzz'):
            n, first, total, bad = int(os.environ.get('FUZZ', 16)), int(os.environ.get('SEED', 1)), {}, []
            for s in range(first, first + n):
                try: r = p.evaluate('s => rd.fuzz(s)', s)
                except Exception as e: bad.append((s, str(e)[:1500])); print('FAIL', bad[-1], flush=True); continue
                for k, v in r['did'].items(): total[k] = total.get(k, 0) + v
                total['raids'] = total.get('raids', 0) + 1; total['undone'] = total.get('undone', 0) + r['undone']; total['resumed'] = total.get('resumed', 0) + r['resumed']; total['longest'] = max(total.get('longest', 0), r['sec'])
            print('fuzz', json.dumps(total)); assert not bad and not errs, (len(bad), errs)
        b.close()
        if ONLY in (None, 'taps'):   # needs web.html, desktop.html and android.html; ONE=<name> runs one
            for a in [('desktop', 'pl', 1366, 768, False), ('web', 'en', 1024, 600, False), ('android', 'pl', 844, 390, True), ('android', 'en', 390, 844, True)]:
                if os.environ.get('ONE', a[0]) == a[0]: taps(pw, *a)

if __name__ == '__main__':
    test()
