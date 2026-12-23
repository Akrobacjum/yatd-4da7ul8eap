"""The hidden passage (0.36.1): taking its false wall down between waves and in a paused one, monsters that know it from the
start, heroes who still have to find it, and an open way to the Gloomheart that no demolition may close."""
import os
import tempfile
from pathlib import Path

from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parents[1]
SIZES = [(390, 844, 'pl', True), (320, 568, 'en', True), (844, 390, 'en', True), (1280, 720, 'pl', False)]
HOOK = '  // An example dungeon sits behind'
TEST = r"""
window.hp = (() => {
  const need = (v, k) => { if (!v) throw Error(k); };
  const calm = () => { for (let i = 0; modalKind && i < 15; i++) closeModal(); };
  const hall = ek => fl.rooms.find(r => r.key === ek), edge = ek => run.layout.edges.get(ek);
  const doorScreen = ek => { const d = hall(ek).doors[0]; centerOn(d.x + .5, d.y + .5); const p = W2S(d.x + .5, d.y + .5, (WA.cur?.[d.y * WW + d.x] || 0) / 2), r = stage.getBoundingClientRect(); return [r.left + p[0], r.top + p[1]]; };
  let ek;
  const free = () => toolMarkers('secret').find(m => canDemolishEdge(run.layout, m.edge));   // part of a loop
  // A dungeon with a loop, so that one passage can be hidden.
  function build(s = 0) {
    calm(); userStarted = true; Object.assign(window.YD, { mode: 'auto', demo: false });
    let seed = 8410 + s * 977; const old = Math.random; Math.random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
    try { newRun(false); calm(); } finally { Math.random = old; }
    ['secret', 'tunnel', 'demolish', 'dig'].forEach(t => run.unlocked.add(t));
    fl.essence = 500;
    for (let i = 0; i < 6 && !free(); i++) { const t = toolMarkers('tunnel')[0] || toolMarkers('dig')[0]; need(t, 'no way to make a loop'); applyTool(t); }
    clearUndo(); fl.items.clear();
    ek = free().edge;
    return ek;
  }
  function hide() { const m = toolMarkers('secret').find(o => o.edge === ek); need(m && !m.has && applyTool(m), 'hiding'); }
  function raid() {
    startWave(); calm(); fl.queue = []; fl.gateOpen = true; fl.time = 2; fl.items.clear(); fl.objects.clear();
  }
  function hero(x, y) {
    spawnHero(makeHero('warrior', 8, 1, new Set()));
    return Object.assign(fl.heroes.at(-1), { x, y, tx: x, ty: y, room: roomOf(x, y), nx: null, ny: null, prog: 0, stamina: 60, inv: [], state: 'walk', trait: null,
      hp: 500, max: 500, shield: 0, fear: 0, courage: 500, thinkT: 9, scan: 9 });
  }
  function unit(type, x, y) {
    const m = { x, y, type, lvl: 1, branch: 'A', hp: ITEMS[type].hp, max: ITEMS[type].hp, cd: 0, anim: 0, disabled: false, detected: false, jamUntil: 0, gx: x + .5, gy: y + .5, flash: 0, spent: 0, power: 1, shot: .5 };
    fl.items.set(key(x, y), m); return m;
  }
  const beside = (d, r) => { const [u, v] = DIRS.find(([u, v]) => roomOf(d.x + u, d.y + v) === r); return [d.x + u, d.y + v]; };

  return {
    rules() {
      build();
      const e0 = fl.essence; hide();
      need(fl.essence === e0 - ITEMS.secret.cost && edge(ek).secret && hall(ek).doors.every(d => d.secret === ek), 'hidden and paid');
      need(secretBack(ek) === ITEMS.secret.cost && removeSecret(ek) === ITEMS.secret.cost, 'refund');
      need(fl.essence === e0 && !edge(ek).secret && L_ok(), 'removed, corridor stays');
      undo(); need(edge(ek).secret && hall(ek).doors.every(d => d.secret === ek) && fl.essence === e0 - ITEMS.secret.cost, 'undo');
      applyTool(toolMarkers('secret').find(o => o.edge === ek)); need(!edge(ek).secret && fl.essence === e0, 'the tool gives the same refund');
      hide(); edge(ek).secretKnown = true;
      need(removeSecret(ek) === 0 && fl.essence === e0 - ITEMS.secret.cost, 'a found one gives nothing back');
      hide();
      // no demolition may leave the hidden passage as the only way in
      let tried = 0;
      for (let i = 0; i < 40; i++) {
        const m = toolMarkers('demolish').find(o => o.edge !== ek && !(o.room && edge(ek) && ek.split('|').includes(o.room))); if (!m) break;
        applyTool(m); tried++;
        need(openWay(run.layout, run.layout.cells, run.layout.edges), 'the open way to the heart is gone');
        need(shortestPath().length, 'no path for the heroes');
      }
      build(); hide();
      const e1 = fl.essence, back = expandRefund(edge(ek).lvl || 0) + ITEMS.secret.cost;
      need(applyTool({ tool: 'demolish', edge: ek }) && !edge(ek) && fl.essence === e1 + back, 'filling the hidden corridor in');
      return { tried };
      function L_ok() { return !!hall(ek) && hall(ek).doors.every(d => !d.secret && passable(d.x, d.y)); }
    },
    lastWay() {   // everything stays joined through the hidden passage, but the heroes would face a wall
      let guarded = 0, seeds = 0;
      for (let s = 1; s < 60 && guarded < 3; s++) {
        build(s); hide(); seeds++; const L = run.layout;
        L.edges.forEach((e, k) => { if (e.secret) return; const left = new Map(L.edges); left.delete(k);
          if (allConnected(L, L.cells, left) && !openWay(L, L.cells, left)) { guarded++; need(!canDemolishEdge(L, k) && !toolMarkers('demolish').some(m => m.edge === k), 'last open way demolished'); } });
      }
      need(guarded, 'the case did not occur'); return { guarded, seeds };
    },
    monsters() {
      build(); hide(); raid();
      const H = hall(ek), [a, b] = H.doors, ra = a.a === H.id ? a.b : a.a, rb = b.a === H.id ? b.b : b.a;
      need(!passable(a.x, a.y) && monsterPass(a.x, a.y), 'who may pass');
      need(ydHearing(ra, 1).has(rb), 'monsters hear through it');
      const [hx, hy] = fl.rooms[rb].tiles.filter(([u, v]) => walkable(u, v)).sort((p, q) => Math.hypot(p[0] - b.x, p[1] - b.y) - Math.hypot(q[0] - b.x, q[1] - b.y))[3];
      const h = hero(hx, hy), m = unit('goblin', ...beside(a, ra));
      ydRaiseAlarm(ra, h, 60, 1); let through = false;
      for (let i = 0; i < 900 && roomOf(m.x, m.y) !== rb; i++) { fl.time += .05; ydGroundTick(.05); if (m.walking && tileAt(Math.floor(m.gx), Math.floor(m.gy)) === DOOR) through ||= fl.doors.get(key(Math.floor(m.gx), Math.floor(m.gy))).secret === ek; }
      need(roomOf(m.x, m.y) === rb && through, 'the goblin takes the hidden passage');
      need(!fl.secretFound.has(ek) && !passable(a.x, a.y) && !passable(b.x, b.y), 'that does not give it away');
      const A = beside(a, ra), dist = () => bfs(A[0], A[1], { noDanger: true }).dist[beside(b, rb)[1] * WW + beside(b, rb)[0]], long = dist();
      secretFind(ek, h); const short = dist(); need(passable(a.x, a.y) && short < long, 'found: a shortcut for heroes');
      a.closedUntil = fl.time + 5; need(!monsterPass(a.x, a.y), 'a closed gate stops monsters too');
      return { long, short };
    },
    wave() {
      build(); hide(); raid(); paused = true; setTrayOpen(true); need(editing(), 'paused workshop');
      const H = hall(ek), [a] = H.doors, ra = a.a === H.id ? a.b : a.a, h = hero(...beside(a, ra));
      need(secretBlock(ek) && removeSecret(ek) === null && edge(ek).secret, 'heroes beside it');
      const away = fl.rooms.find(r => r.kind === 'room' && !H.doors.some(d => d.a === r.id || d.b === r.id)), t = away.tiles.find(q => walkable(...q));
      Object.assign(h, { x: t[0], y: t[1], tx: t[0], ty: t[1], room: away.id });
      const e0 = fl.essence; need(removeSecret(ek) === ITEMS.secret.cost && fl.essence === e0 + ITEMS.secret.cost, 'removed in a wave');
      need(passable(a.x, a.y) && !H.secret && !hall(ek).doors.some(d => d.secret), 'open in the live map');
      undo(); need(edge(ek).secret && hall(ek).doors.every(d => d.secret === ek) && !passable(a.x, a.y) && fl.essence === e0, 'undo in a wave');
      // a checkpoint of the wave keeps both states
      const load = () => ydUnpackGraph(JSON.parse(JSON.stringify(ydPackGraph({ run, fl }))));
      need([...load().fl.doors.values()].filter(d => d.secret === ek).length === 2, 'checkpoint with it');
      removeSecret(ek); const s = load(); need(![...s.fl.doors.values()].some(d => d.secret) && !s.run.layout.edges.get(ek).secret, 'checkpoint without it');
      return true;
    },
    save() {   // an older save holds the same two fields on the edge
      build(); hide(); saveRun('build'); return ek;
    },
    loaded: k => { ek = k; calm(); return !!run && edge(k).secret === true && hall(k).doors.every(d => d.secret === k); },
    ready() { build(); hide(); selected = null; updateTray(); calm(); return ek; },
    raidShow(gone) { this.stage(1); fl.items.clear(); fl.heroes.length = 0; if (gone) { setTrayOpen(true); need(removeSecret(ek) !== null, 'removal'); setTrayOpen(false); paused = true; } const d = hall(ek).doors[0]; cam.s = 60; centerOn(d.x + .5, d.y + .5); },
    doorHeight: () => { const d = hall(ek).doors[0]; return WA.cur[d.y * WW + d.x]; },
    door: () => doorScreen(ek), hidden: () => !!edge(ek)?.secret, corridor: () => !!edge(ek), known: () => { edge(ek).secretKnown = true; }, again: () => { calm(); hide(); selected = null; updateTray(); },
    essence: () => fl.essence, kind: () => modalKind, unmark: () => { edge(ek).secretKnown = false; },
    stage(phase) {   // a goblin on its way through, for a picture
      build(); hide(); raid(); const H = hall(ek), [a, b] = H.doors, ra = a.a === H.id ? a.b : a.a, rb = b.a === H.id ? b.b : b.a;
      const t = fl.rooms[rb].tiles.filter(q => walkable(...q) && Math.hypot(q[0] - b.x, q[1] - b.y) > 2.5)[0],   // not in the doorway itself
         h = hero(...t), m = unit('goblin', ...beside(a, ra));
      ydRaiseAlarm(ra, h, 60, 1);
      const goal = phase ? .85 : .2, inHall = () => Math.hypot(m.gx - a.x - .5, m.gy - a.y - .5) < goal && (!phase || roomOf(Math.floor(m.gx), Math.floor(m.gy)) === H.id);
      let i = 0; for (; i < 900 && !inHall(); i++) { fl.time += .05; ydGroundTick(.05); }
      need(i < 900, 'the goblin did not come by');
      paused = true; cam.s = 60; centerOn(a.x + .5, a.y + .5); return [m.gx, m.gy, a.x, a.y];
    }
  };
})();
"""


def test():
    game = (ROOT / 'index.html').read_text(encoding='utf-8')
    assert game.count(HOOK) == 1
    only = os.environ.get('YATD_WIDTH')   # one screen size, to run the sizes side by side
    shots = os.environ.get('YATD_SCREENSHOTS')
    with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
        path = Path(work) / 'index.html'
        path.write_text(game.replace(HOOK, TEST + HOOK), encoding='utf-8')
        browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'), args=['--no-sandbox'])
        for w, h, lang, touch in SIZES if not only else [z for z in SIZES if z[0] == int(only)]:
            page = browser.new_page(locale=lang, viewport=dict(width=w, height=h), is_mobile=touch, has_touch=touch)
            errors = []
            page.on('pageerror', lambda e: errors.append(e.stack))
            page.route('https://**/*', lambda route: route.abort())
            page.goto(path.as_uri())

            def shot(name):
                if shots:
                    page.screenshot(path=str(Path(shots) / f'passage-{name}-{w}.png'))
            if w == 390:
                for part in ('rules', 'lastWay', 'monsters', 'wave'):
                    print(part, page.evaluate(f'hp.{part}()'))
            page.evaluate('hp.ready()')
            page.wait_for_timeout(500)

            def press():
                x, y = page.evaluate('hp.door()')
                page.wait_for_timeout(120)
                page.touchscreen.tap(x, y) if touch else page.mouse.click(x, y)
                page.wait_for_timeout(250)
            shot('map')
            press()
            assert page.evaluate('hp.kind()') == 'passage', page.evaluate('hp.kind()')
            assert page.locator('#card').evaluate('n=>n.scrollWidth<=n.clientWidth+2')
            for b in ('#sheet-unmask', '#sheet-fill', '#sheet-close'):
                assert page.locator(b).is_visible(), b
            shot('sheet')
            before = page.evaluate('hp.essence()')
            page.locator('#sheet-unmask').click()
            assert not page.evaluate('hp.hidden()') and page.evaluate('hp.corridor()') and page.evaluate('hp.essence()') == before + 6
            page.evaluate('hp.again()')
            page.evaluate('hp.known()')
            press()
            shot('found')
            before = page.evaluate('hp.essence()')
            page.locator('#sheet-hide').click()
            assert page.evaluate('hp.hidden()') and page.evaluate('hp.essence()') == before - 6
            press()
            page.locator('#sheet-fill').click()
            assert not page.evaluate('hp.corridor()')
            key = page.evaluate('hp.save()')
            print('Sheet', lang, w, h, key, errors, flush=True)
            assert not errors, errors
            if shots:   # pictures of the wave, with the removed wall
                for i in (0, 1):
                    page.evaluate(f'hp.stage({i})')
                    page.wait_for_timeout(3000)
                    shot(f'goblin{i}')
                for gone in ('false', 'true'):
                    page.evaluate(f'hp.raidShow({gone})')
                    page.wait_for_timeout(3000)
                    shot(f'raid-gone-{gone}')
                    assert (page.evaluate('hp.doorHeight()') == 0) == (gone == 'true'), 'the wall does not follow the removal'
            page.close()
        browser.close()


if __name__ == '__main__':
    test()
