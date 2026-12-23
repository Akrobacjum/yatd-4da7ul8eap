"""A hidden passage looks like the wall it hides in, in both directions, and opens for the player to see once it is found.
CHROMIUM=/path/to/chromium python qa/hidden_passage.py   (after build.py)
"""
import os
from pathlib import Path
import tempfile
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
HOOK = '  // An example dungeon sits behind'
INSPECT = r"""
window.hiddenQA = seed => {
  window.pinPassage = true; const out = { bad: [] }, no = (ok, what) => { if (!ok) out.bad.push(what); };
  Math.random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  window.YD.mode = 'auto'; ydPlay(false); while (modalKind) closeModal();
  for (const t of ['dig', 'tunnel', 'secret', 'k_goblin', 'k_ogre']) run.unlocked.add(t);
  const use = (tool, n) => { for (let i = 0; i < n; i++) { const m = toolMarkers(tool).filter(q => !q.has); if (!m.length) return; fl.essence = 9999; applyTool(m[Math.floor(Math.random() * m.length)]); } };
  use('dig', 6); use('tunnel', 4); use('k_goblin', 1); use('k_ogre', 1);
  const before = fl.tiles.slice(); use('secret', 20); while (modalKind) closeModal();
  setTrayOpen(false); updateTray(); resize();
  no(before.every((t, i) => t === fl.tiles[i]), 'hiding a passage changed the map');
  const ends = [...fl.doors.values()].filter(d => d.secret), at = d => d.y * WW + d.x;
  const beside = d => (d.horiz ? [[0, -1], [0, 1]] : [[-1, 0], [1, 0]]).map(q => wallH(d.x + q[0], d.y + q[1]));
  const slab = ydFalseSlab, eyes = ydFalseLips, stones = ydFalseRubble; let faces = [], lips = [], broken = [];
  ydFalseSlab = (x, y, face, h) => { faces.push(x + ',' + y + face); return slab(x, y, face, h); };
  ydFalseLips = (l, T) => { lips.push(...l.filter(i => ydFalseAt(i))); return eyes(l, T); };
  ydFalseRubble = (d, part) => { broken.push(key(d.x, d.y)); return stones(d, part); };
  const look = () => ends.forEach(d => { centerOn(d.x + .5, d.y + .5); cam.manualUntil = 1e9; realNow += .5; draw(); });
  const shut = what => { ends.forEach(d => { const h = Math.max(...beside(d)); no(h > 0 && Math.abs(WA.cur[at(d)] - h) < 1e-6, what + ': not as high as its wall'); }); no(!broken.length, what + ': broken while hidden'); };
  out.ends = ends.length; out.east = ends.filter(d => d.horiz).length;
  for (const lvl of [0, 2, 3]) {
    GFX.mode = 'ultra'; GFX.lvl = lvl; resize(); faces = []; lips = []; broken = []; wcClear(); look(); shut('level ' + lvl);
    const up = ends.filter(d => wallUp(WA.cur[at(d)])); if (!lvl) { out.standing = up.length; out.flat = ends.length - up.length; }
    if (detT(cam.s) >= 12) up.forEach(d => { const f = key(d.x, d.y) + (d.horiz ? 'E' : 'S'); no(faces.includes(f) || wallH(d.x + (d.horiz ? 1 : 0), d.y + (d.horiz ? 0 : 1)) > 0, 'no slab on the face across the passage ' + f); });
    ends.filter(d => !up.includes(d)).forEach(d => no(lips.includes(at(d)), 'no eye on a flat wall'));
  }
  GFX.lvl = 0; resize(); faces = []; look(); look(); const kept = faces.length; look(); no(faces.length === kept, 'the slab is painted again every frame');
  // known to the next party: open while building
  const edges = [...run.layout.edges.values()].filter(e => e.secret);
  edges.forEach(e => e.secretKnown = true); broken = []; look(); ends.forEach(d => no(WA.cur[at(d)] === 0 && broken.includes(key(d.x, d.y)), 'a known passage still looks shut'));
  edges.forEach(e => e.secretKnown = false); broken = []; look(); shut('forgotten again');
  // a wave: hidden, moving with the walls, then found
  startWave(); while (modalKind) closeModal(); let moved = 0;
  for (let i = 0; i < 240; i++) { realNow += .05; step(.05); while (modalKind) closeModal(); if (fl.phase !== 'raid') break; draw(); ends.forEach(d => { if (ydFalseOpen(d)) return; const h = Math.max(...beside(d)); no(Math.abs(WA.cur[at(d)] - h) < 1e-6, 'left behind by a moving wall'); if (WA.moving.has(at(d))) moved++; }); }
  out.moved = moved; const first = ends.find(d => secretShut(d));
  if (first && fl.phase === 'raid') { secretFind(first.secret, null); broken = []; look(); no(WA.cur[at(first)] === 0 && broken.length > 1, 'found, but still shut'); }
  out.bad = [...new Set(out.bad)]; return out;
};
"""

def main():
    html = (ROOT / 'index.html').read_text()
    assert html.count(HOOK) == 1
    html = html.replace('function frame(now) {', 'function frame(now) { if(window.pinPassage)return;').replace(HOOK, INSPECT + HOOK)
    total = dict(east=0, south=0, standing=0, flat=0, moved=0)
    with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
        file = Path(work) / 'index.html'
        file.write_text(html)
        browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
        for seed in (7402, 11, 23):
            p = browser.new_page(locale='pl-PL', viewport=dict(width=412, height=800), is_mobile=True, has_touch=True, device_scale_factor=2)
            errors = []
            p.on('pageerror', lambda e: errors.append(e.stack))
            p.goto(file.as_uri())
            r = p.evaluate('s=>hiddenQA(s)', seed)
            print(seed, r, flush=True)
            assert not errors, errors
            assert r['ends'] and not r['bad'], r
            total['east'] += r['east']; total['south'] += r['ends'] - r['east']
            for k in ('standing', 'flat', 'moved'): total[k] += r[k]
            p.close()
        browser.close()
    assert all(total.values()), total
    print('PASS', total)

if __name__ == '__main__': main()
