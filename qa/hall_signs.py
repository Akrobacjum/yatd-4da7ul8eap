"""Every room and corridor has a sign with its name, multiplier and places (a corridor's is smaller), also in a large, looped dungeon.
CHROMIUM=/path/to/chromium python qa/hall_signs.py   (after build.py)   HALL_SHOTS=dir keeps pictures.
"""
import os
from pathlib import Path
import tempfile
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
HOOK = '  // An example dungeon sits behind'
INSPECT = r"""
window.hallQA = seed => {
  window.pinSigns = true;
  Math.random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  window.YD.mode = 'auto'; ydPlay(false); while (modalKind) closeModal();
  const use = (tool, n) => { for (let i = 0; i < n; i++) { const m = toolMarkers(tool); if (!m.length) return; fl.essence = 9999; applyTool(m[Math.floor(Math.random() * m.length)]); } };
  use('dig', 6); use('tunnel', 3); for (let i = 0; i < 6; i++) use('expand', 1); use('k_goblin', 2);
  setTrayOpen(false); updateTray(); resize();
  const own = ydWallSign, seen = [];
  ydWallSign = function (w, rows, T, standing, most) { if (standing) seen.push({ w, rows, most }); return own.apply(this, arguments); };
  for (let i = 0; i < 6; i++) { seen.length = 0; draw(); }
  ydWallSign = own;
  const tiles = new Set(); let twice = 0;
  for (const { w } of seen) for (let v = w.p; v <= w.q; v++) { const k = w.side ? w.k + ',' + v : v + ',' + w.k; if (tiles.has(k)) twice++; tiles.add(k); }
  const small = seen.filter(s => s.most), halls = fl.rooms.filter(r => r.kind === 'hall');
  return { rooms: fl.rooms.length - halls.length, halls: halls.length, signs: small.length, big: seen.length - small.length, twice,
    want: halls.map(r => '×' + dec(depthMult(r.id).toFixed(1)) + ' ' + roomCap(r)).sort(),
    got: small.map(s => s.rows.length === 2 && s.rows[0][0][0] === 'Korytarz' ? s.rows[1][0][0] + ' ' + s.rows[1][1][0].cap : 'wrong').sort(),
    plain: seen.filter(s => !s.most && s.rows[0][0][0] === 'Pokój').length, bare: fl.rooms.filter(r => r.kind === 'room' && !r.rk && !r.rt).length,
    size: Math.min(...small.map(s => Math.min(s.most, (s.w.q - s.w.p + 1 - .3) / (ydSignLength(s.rows) + 13)))) };
};
"""

def main():
    html = (ROOT / 'index.html').read_text()
    assert html.count(HOOK) == 1
    html = html.replace('function frame(now) {', 'function frame(now) { if(window.pinSigns)return;').replace(HOOK, INSPECT + HOOK)
    shots = os.environ.get('HALL_SHOTS')
    with tempfile.TemporaryDirectory() as work, sync_playwright() as pw:
        file = Path(work) / 'index.html'
        file.write_text(html)
        browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
        for seed in (7402, 11, 23, 4711):
            p = browser.new_page(locale='pl-PL', viewport=dict(width=412, height=800), is_mobile=True, has_touch=True, device_scale_factor=2)
            errors = []
            p.on('pageerror', lambda e: errors.append(str(e)))
            p.goto(file.as_uri())
            r = p.evaluate('s=>hallQA(s)', seed)
            print(seed, r, flush=True)
            if shots: p.screenshot(path=f'{shots}/halls-{seed}.png')
            assert not errors, errors
            assert r['halls'] >= 5 and r['signs'] == r['halls'] and r['got'] == r['want'], r
            assert r['big'] == r['rooms'] and r['plain'] == r['bare'] > 0, r
            assert not r['twice'], 'signs share a wall'
            assert r['size'] >= .015, 'a sign too small to read'
            p.close()
        browser.close()

if __name__ == '__main__': main()
