
  /* ================= Esencja ================= */
  // Carried over between waves, refilled after each wave, and during a wave fed by pain, fear and souls.
  let orbs = [];
  function regenParts() { const base = S.regenBase / 10 * mods.regen; return { base, total: base }; }
  // Prototype 1.01: no purse limit. heart = the part the hungry heart took first.
  // 1.02 (author): two separate flights. While a combo lasts, violet Groza orbs fly from the heroes into the Groza box of the
  // equation, in real time (grozaOrbs); when the chain is cashed in, red Esencja orbs leave the result box (from = 'eq') for
  // the big number (the purse) and the ♥ (the heart's share).
  const ORB_MAX = 90;
  function gainEssence(from, amt, stat, heart) {
    if (!fl || !((amt || 0) + (heart || 0) > 0)) return;
    const before = Math.floor(fl.essence);
    if (amt > 0) { fl.essence += amt; fl.stats[stat] = (fl.stats[stat] || 0) + amt; }
    if (from === 'eq') {
      const e = $('#eq-e'), r = e && e.getBoundingClientRect();
      if (r && r.width) {
        const put = (n, to) => { for (let i = 0; i < n && orbs.length < ORB_MAX; i++) orbs.push({ ax: r.left + r.width * (0.25 + 0.5 * Math.random()), ay: r.top + r.height * (0.3 + 0.4 * Math.random()), t: -i * 0.035 - Math.random() * 0.05, dur: 0.5 + Math.random() * 0.2, to }); };
        put(Math.min(24, Math.max(heart > 0 ? 1 : 0, Math.round((heart || 0) / 0.6))), 'heart');
        put(Math.min(30, Math.max(amt > 0 ? 1 : 0, Math.round((amt || 0) / 0.4))), 'score');
      }
    }
    if (Math.floor(fl.essence) !== before) { updateTray(); essPulse(); }
  }
  // violet orbs carrying Groza from a hero to the equation (the Groza number there grows as they land)
  function grozaOrbs(h, g) {
    if (!fl || !h || !(g > 0) || reduceMotion) return;
    if (h.gOrbC !== fl.chain) { h.gOrb = 0; h.gOrbC = fl.chain; }   // a crumb left from the last chain stays there
    h.gOrb = (h.gOrb || 0) + g;
    const n = Math.min(5, Math.floor(h.gOrb / 0.08)); if (!n) return;
    const v = h.gOrb / n; h.gOrb = 0;
    const p = heroScreen(h), C = fl.chain;
    for (let i = 0; i < n; i++) {
      if (orbs.length >= ORB_MAX) { break; }
      orbs.push({ x: p.x + (Math.random() - 0.5) * 12, y: p.y + (Math.random() - 0.5) * 12, t: -i * 0.06, dur: 0.45 + Math.random() * 0.2, to: 'groza', v, c: C });
      if (C) C.fly = (C.fly || 0) + v;   // counted per chain, so orbs still flying from a cashed-in chain never dent the next one
    }
  }
  // 1.10 (author: like the Groza ones, for consistency): gold orbs carry Chciwość from the loot that raised it to its box in
  // the equation, ice-blue ones carry Combo from the trap that raised it (+0,25 a step) to the Combo box. Each box shows its
  // number less what is still flying, so it grows as they land. fl.gFly / fl.kFly = what is in the air; a combo that ends
  // starts a new count (fl.kRun), so orbs left from the old one never dent the new one.
  function tileScreen(x, y, z) {
    const V = splitViews(); let c = cam;
    if (V) { let b = null, bd = 1e9; fl.heroes.forEach(h => { if (h.dead || h.fled || h.gone) return; const p = heroPos(h), d = (p.x - x) * (p.x - x) + (p.y - y) * (p.y - y); if (d < bd) { bd = d; b = h; } }); c = V[b ? SPLIT.gid.get(b.id) || 0 : 0]; }
    return { x: vX(x, y) * c.s - c.ox, y: vY(x, y, z || 0) * c.s - c.oy };
  }
  function boxOrbs(to, x, y, v, n) {
    if (!fl || fl.phase !== 'raid' || !(v > 0) || reduceMotion) return;
    const p = tileScreen(x + 0.5, y + 0.5, 0.4), f = fl, each = v / n;
    for (let i = 0; i < n; i++) {
      if (orbs.length >= ORB_MAX) break;
      orbs.push({ x: p.x + (Math.random() - 0.5) * 12, y: p.y + (Math.random() - 0.5) * 12, t: -i * 0.07, dur: 0.5 + Math.random() * 0.2, to, v: each, f, k: f.kRun || 0 });
      if (to === 'greed') f.gFly = (f.gFly || 0) + each; else f.kFly = (f.kFly || 0) + each;
    }
  }
  const greedOrbs = (x, y, g) => boxOrbs('greed', x, y, g, clamp(Math.round(g / 0.04), 1, 6));
  const comboOrbs = (x, y) => boxOrbs('combo', x, y, 0.25, 3);
  function comboReset() { fl.kRun = (fl.kRun || 0) + 1; fl.kFly = 0; }
  const lootMult = h => 1 + 0.25 * Math.min(4, h.inv.length);   // a hero carrying gear sheds more when hurt
  function regenTick(dt) {
    const r = regenParts();
    if (r.total <= 0) return;
    const before = Math.floor(fl.essence);
    const gain = r.total * dt;
    fl.essence += gain; fl.stats.essBase += gain;
    if (Math.floor(fl.essence) !== before) { updateTray(); essPulse(); }
  }
  function essPulse() {}   // Prototype 1.0: the big number counts up by itself (tickScore); an orb landing in it gives it a knock (scoreHit)
  function scoreHit() { const e = $('#h-score'); if (!e || realNow - (scoreHit.t || -1) < 0.1) return; scoreHit.t = realNow; e.classList.remove('hit'); void e.offsetWidth; e.classList.add('hit'); }
  function grozaHit() { const e = $('#eq-g'); if (!e || realNow - (grozaHit.t || -1) < 0.09) return; grozaHit.t = realNow; e.classList.remove('hit'); void e.offsetWidth; e.classList.add('hit'); }
  function boxHit(id) { const e = $('#' + id); if (!e || realNow - (boxHit[id] || -1) < 0.09) return; boxHit[id] = realNow; e.classList.remove('hit'); void e.offsetWidth; e.classList.add('hit'); }
  function heartHit() { const e = $('#h-heart'); if (!e || realNow - (heartHit.t || -1) < 0.12) return; heartHit.t = realNow; e.classList.remove('hit'); void e.offsetWidth; e.classList.add('hit'); }

  /* ================= sound ================= */
  let actx = null;
  function sfx(type) {
    if (!(S.volume > 0)) return;
    try {
      if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)();
      if (actx.state === 'suspended') actx.resume();
      const cfg = { warn: [880, 'triangle', 0.12, 1320], go: [1480, 'square', 0.04], crit: [220, 'square', 0.22, 55], ok: [620, 'sine', 0.14, 520], miss: [150, 'sawtooth', 0.18, 70] }[type];
      if (!cfg) return;
      const t = actx.currentTime, g = actx.createGain(), o = actx.createOscillator();
      o.type = cfg[1]; o.frequency.setValueAtTime(cfg[0], t);
      if (cfg[3]) o.frequency.exponentialRampToValueAtTime(cfg[3], t + cfg[2]);
      g.gain.setValueAtTime(S.volume * (type === 'go' ? 0.08 : 0.2), t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + cfg[2]);
      o.connect(g); g.connect(actx.destination);
      o.start(t); o.stop(t + cfg[2] + 0.02);
    } catch (e) {}
  }

  /* ================= music ================= */
  // One 16-bar score in five synchronized arrangements. The bass and
  // chord progression stay in phase as the instrumentation and meter change.
  const M_SCENES = ['A','B','market','march','prophecy'];
  const MUS = { on: false, bpm: 96, step: 0, next: 0, timer: null, bus: null, mix: null, lfo: null, noise: null, want: 'A', cur: 'A', g: { A: null, B: null } };
  const M_BARS = [   // root (bass), chord voicing (MIDI)
    [45, [57, 60, 64, 67, 71]], [41, [53, 57, 60, 64]], [38, [57, 60, 62, 65]], [40, [56, 59, 62, 64]],
    [45, [57, 60, 64, 67, 71]], [48, [55, 59, 60, 64]], [46, [58, 62, 65, 69]], [40, [56, 59, 62, 65]]
  ];
  // the lead: [bar 0-15, 8th step 0-7, note, length in 8ths]
  const M_LEAD = [
    [0, 0, 76, 3], [0, 3, 74, 1], [0, 4, 72, 2], [0, 6, 71, 2], [1, 0, 69, 4], [1, 4, 72, 2], [1, 6, 76, 2],
    [2, 0, 77, 3], [2, 3, 76, 1], [2, 4, 74, 2], [2, 6, 72, 1], [2, 7, 69, 1], [3, 0, 71, 4], [3, 4, 68, 2], [3, 6, 64, 2],
    [4, 0, 76, 2], [4, 2, 79, 2], [4, 4, 76, 1], [4, 5, 74, 1], [4, 6, 72, 2], [5, 0, 71, 3], [5, 3, 72, 1], [5, 4, 76, 4],
    [6, 0, 77, 2], [6, 2, 74, 2], [6, 4, 69, 2], [6, 6, 70, 2], [7, 0, 68, 2], [7, 2, 71, 2], [7, 4, 74, 1], [7, 5, 77, 1], [7, 6, 76, 2],
    [8, 0, 81, 2], [8, 2, 76, 2], [8, 6, 72, 1], [8, 7, 74, 1], [9, 0, 76, 6],
    [10, 0, 74, 1], [10, 1, 76, 1], [10, 2, 77, 2], [10, 4, 81, 2], [10, 6, 79, 2], [11, 0, 80, 4], [11, 4, 76, 2], [11, 6, 71, 2],
    [12, 0, 84, 2], [12, 2, 83, 1], [12, 3, 81, 1], [12, 4, 76, 4], [13, 0, 79, 2], [13, 2, 76, 2], [13, 4, 72, 2], [13, 6, 71, 2],
    [14, 0, 74, 2], [14, 2, 77, 2], [14, 4, 81, 2], [14, 6, 77, 2], [15, 0, 76, 4], [15, 4, 74, 1], [15, 5, 71, 1], [15, 6, 68, 2]
  ];
  const mhz = n => 440 * Math.pow(2, (n - 69) / 12);
  function musicWant() {
    if (modalKind === 'shop') return 'market';
    if (!fl || fl.phase !== 'raid' || paused || trayIsOpen() || fl.finishing) return 'A';
    const boss = run && bossOf(run.wave);
    if (boss === 'final') return 'prophecy';
    if (boss || run?.next?.some(h => h.nemesis)) return 'march';
    return 'B';
  }
  function musicInit() {
    if (MUS.bus || !actx) return;
    const a = actx;
    MUS.bus = a.createGain(); MUS.bus.gain.value = 0;
    const warm = a.createBiquadFilter(); warm.type = 'lowpass'; warm.frequency.value = 5200; warm.Q.value = 0.3;
    // a short room: a reverb from decaying noise
    const ir = a.createBuffer(2, Math.floor(a.sampleRate * 1.6), a.sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3.2); }
    const verb = a.createConvolver(); verb.buffer = ir; const wet = a.createGain(); wet.gain.value = 0.22;
    MUS.bus.connect(warm); warm.connect(a.destination); warm.connect(verb); verb.connect(wet); wet.connect(a.destination);
    for (const scene of M_SCENES) {
      const out = MUS.g[scene] = a.createGain();
      out.gain.value = scene === 'A' ? 1 : 0;
      out.connect(MUS.bus);
    }
    // the tape wobble: a slow wave on the pitch of every tuned voice (a few cents)
    MUS.lfo = a.createOscillator(); MUS.lfo.frequency.value = 0.35; MUS.lfoG = a.createGain(); MUS.lfoG.gain.value = 9; MUS.lfo.connect(MUS.lfoG); MUS.lfo.start();
    const nb = a.createBuffer(1, a.sampleRate, a.sampleRate), nd = nb.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1; MUS.noise = nb;
    // an echo for the lead (a dotted eighth)
    MUS.echo = a.createDelay(1); MUS.echo.delayTime.value = 60 / MUS.bpm * 0.75; const fb = a.createGain(); fb.gain.value = 0.28; const ew = a.createGain(); ew.gain.value = 0.3;
    MUS.echo.connect(fb); fb.connect(MUS.echo); MUS.echo.connect(ew); ew.connect(MUS.bus);
  }
  // one tuned note: wave type, frequency, start, length, volume, an attack and a release; the wobble on its pitch
  function mNote(bus, type, f, t, len, vol, att, rel, cut, echo) {
    const a = actx, o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.value = f; MUS.lfoG.connect(o.detune);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + att); g.gain.setValueAtTime(vol, t + Math.max(att, len - rel)); g.gain.exponentialRampToValueAtTime(0.0001, t + len + rel);
    let out = g;
    if (cut) { const fl2 = a.createBiquadFilter(); fl2.type = 'lowpass'; fl2.frequency.value = cut; g.connect(fl2); out = fl2; }
    o.connect(g); out.connect(bus); if (echo) out.connect(MUS.echo);
    o.start(t); o.stop(t + len + rel + 0.05);
    o.onended = () => { try { MUS.lfoG.disconnect(o.detune); } catch (e) {} };
  }
  function mDrum(bus, kind, t, vol) {
    const a = actx;
    if (kind === 'kick') {
      const o = a.createOscillator(), g = a.createGain(); o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.14);
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3); o.connect(g); g.connect(bus); o.start(t); o.stop(t + 0.32); return;
    }
    const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); s.buffer = MUS.noise;
    const len = kind === 'hat' ? 0.04 : kind === 'open' ? 0.22 : 0.16;
    f.type = kind === 'snare' ? 'bandpass' : 'highpass'; f.frequency.value = kind === 'snare' ? 1900 : 7200; f.Q.value = kind === 'snare' ? 0.8 : 0.5;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    s.connect(f); f.connect(g); g.connect(bus); s.start(t, Math.random() * 0.5); s.stop(t + len + 0.02);
    if (kind === 'snare') { const o = a.createOscillator(), g2 = a.createGain(); o.frequency.value = 185; g2.gain.setValueAtTime(vol * 0.5, t); g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.09); o.connect(g2); g2.connect(bus); o.start(t); o.stop(t + 0.1); }
  }
  // One sixteenth. Only render audible arrangements, including crossfades.
  function mStep(i, t) {
    const sx = 60 / MUS.bpm / 4, bar = Math.floor(i / 16) % 16, s16 = i % 16, s8 = s16 / 2, ch = M_BARS[bar % 8], nextRoot = M_BARS[(bar + 1) % 8][0];
    const live = k => MUS.g[k].gain.value > 0.004 || MUS.want === k;
    if (live('A')) {   // Loch: swung eighths
      const bus = MUS.g.A, swing = (s16 % 4 === 2) ? sx * 0.32 : 0, tt = t + swing;
      if (s16 % 2 === 0) {
        if (s16 === 0) ch[1].forEach((n, k) => { mNote(bus, 'square', mhz(n), t, sx * 15, 0.022, 0.08, 0.5, 1300); mNote(bus, 'sine', mhz(n + 12), t, sx * 15, 0.012 - k * 0.001, 0.12, 0.6); });   // organ chord, one per bar
        const bp = { 0: ch[0], 4: ch[0] + 7, 8: ch[0] + 12, 12: ch[0] + 10, 14: nextRoot - 1 }[s16];
        if (bp) mNote(bus, 'triangle', mhz(bp), tt, sx * 1.8, 0.16, 0.01, 0.08);
        M_LEAD.forEach(L => { if (L[0] === bar && L[1] * 2 === s16) mNote(bus, 'square', mhz(L[2]), tt, sx * 2 * L[3] * 0.92, 0.035, 0.02, 0.12, 2400, true); });
        if (s16 === 0 || s16 === 10) mDrum(bus, 'kick', tt, 0.5);
        if (s16 === 4 || s16 === 12) mDrum(bus, 'snare', tt, 0.12);
        mDrum(bus, 'hat', tt, s16 % 4 ? 0.025 : 0.04);
      }
    }
    if (live('B')) {   // Fala: straight sixteenths, the same chords pushed
      const bus = MUS.g.B;
      if (s16 % 2 === 0) {
        if (s16 % 4 === 2) ch[1].forEach(n => mNote(bus, 'square', mhz(n), t, sx * 0.9, 0.016, 0.005, 0.05, 1800));   // offbeat organ stabs
        const bp = [ch[0], ch[0], ch[0] + 12, ch[0], ch[0] + 7, ch[0], ch[0] + 12, nextRoot - 1][s8];
        mNote(bus, 'sawtooth', mhz(bp), t, sx * 1.6, 0.08, 0.005, 0.04, 900);
      }
      const up = ch[1].map(n => n + 12), arp = [0, 1, 2, 3, 2, 1, 0, 1][s16 % 8];   // a chiptune arpeggio over the chord
      mNote(bus, 'square', mhz(up[arp % up.length]), t, sx * 0.7, 0.018, 0.003, 0.03, 3200);
      if (bar >= 8) M_LEAD.forEach(L => { if (L[0] === bar && L[1] * 2 === s16) mNote(bus, 'square', mhz(L[2] + 12), t, sx * 2 * L[3] * 0.9, 0.03, 0.01, 0.1, 3600, true); });   // the theme, an octave up
      if ([0, 6, 8, 11].includes(s16)) mDrum(bus, 'kick', t, 0.6);
      if (s16 === 4 || s16 === 12) mDrum(bus, 'snare', t, 0.2);
      mDrum(bus, s16 === 14 ? 'open' : 'hat', t, s16 % 2 ? 0.018 : 0.035);
    }
    if (live('market')) {
      // The merchant: hollow plucked arpeggios, answered by two glass chimes.
      const bus = MUS.g.market, tones = ch[1];
      if (s16 === 0 || s16 === 8)
        mNote(bus, 'triangle', mhz(ch[0] + (s16 ? 7 : 0)), t, sx*3, .185, .008, .22);
      if (s16 % 2 === 0) {
        const k = [0,2,1,3,2,1,3,1][s8], n = tones[k] + (bar % 2 ? 12 : 0);
        const t0 = t + (s8 % 2 ? sx*.2 : 0);
        mNote(bus, 'triangle', mhz(n), t0, sx*1.1, .098, .007, .2, 2000);
        if (s8 === 3 || s8 === 6) {
          mNote(bus, 'sine', mhz(n+12), t0, sx*2, .061, .01, .4, 0, true);
          mNote(bus, 'sine', mhz(n+24), t0, sx*.56, .019, .01, .12);
        }
      }
      if (s16===4 || s16===12) mDrum(bus,'hat',t,.033);
    }
    if (live('march')) {
      // A brass-like call above a walking military bass. Short rolls in bar four.
      const bus = MUS.g.march, pick = [0,0,2,3,1,1,0,2][s8];
      if (s16 % 2 === 0) {
        const note = ch[1][pick];
        mNote(bus,'triangle',mhz(ch[0]+(s8%4===3 ? 7 : 0)), t, sx*1.65,.17,.009,.08);
        if ([0,3,4,6].includes(s8)) {
          mNote(bus,'sawtooth',mhz(note),t,sx*1.8,.047,.03,.13,1150);
          mNote(bus,'square',mhz(note+12),t,sx*1.5,.024,.025,.11,2000);
        }
      }
      if (s16===0 || s16===8 || s16===11) mDrum(bus,'kick',t,.5);
      if (s16===4 || s16===12) mDrum(bus,'snare',t,.18);
      if (bar%4===3 && s16>12) mDrum(bus,'snare',t,.05+(s16-13)*.02);
    }
    if (live('prophecy')) {
      // A low organ choir against a double heartbeat and a 3+3+2 bell pattern.
      const bus = MUS.g.prophecy, upper = [81,79,77,76,81,84,82,80][bar%8];
      if (s16 === 0) {
        mNote(bus,'sawtooth',mhz(ch[0]),t,sx*15,.073,.06,.37,520);
        for (const n of ch[1]) {
          mNote(bus,'triangle',mhz(n),t,sx*14,.046,.33,.41);
          mNote(bus,'sine',mhz(n+12),t,sx*14,.018,.8,.55);
        }
      }
      if (s16===0 || s16===6 || s16===12) {
        const n = s16===6 ? ch[1][2]+12 : upper;
        mNote(bus,'sine',mhz(n),t,sx*2,.062,.015,.42,0,true);
        mNote(bus,'square',mhz(n-12),t,sx*1.2,.028,.007,.16,2100);
      }
      if (s16%8===0 || s16%8===2) mDrum(bus,'kick',t,s16 % 8 === 0 ? .55 : .33);
      if (s16%2 && bar>=8) mDrum(bus,'hat',t,.027);
      if (bar%2 && s16===12) mDrum(bus,'snare',t,.14);
    }
  }
  function musicTick() {
    if (!actx || !MUS.bus) return;
    const want = musicWant(), a = actx, now = a.currentTime;
    if (want !== MUS.want) {   // crossfade, both arrangements stay in step
      MUS.want = want;
      M_SCENES.forEach(k => { const g = MUS.g[k].gain; g.cancelScheduledValues(now); g.setValueAtTime(g.value, now); g.linearRampToValueAtTime(k === want ? 1 : 0, now + 1.2); });
    }
    const vol = (S.music || 0) * 0.55;
    if (Math.abs(MUS.bus.gain.value - vol) > 0.001) { MUS.bus.gain.cancelScheduledValues(now); MUS.bus.gain.setTargetAtTime(vol, now, 0.15); }
    if (!(S.music > 0)) return;
    const sx = 60 / MUS.bpm / 4;
    if (MUS.next < now - 0.1) MUS.next = now + 0.05;   // after a pause (hidden tab, a stall): carry on from now, no catch-up burst
    while (MUS.next < now + 0.22) { mStep(MUS.step, MUS.next); MUS.step = (MUS.step + 1) % 256; MUS.next += sx; }
  }
  // music starts with the first touch (browsers allow sound only after one)
  function musicStart() {
    try {
      if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)();
      if (actx.state === 'suspended') actx.resume();
      musicInit();
      if (!MUS.timer && !document.hidden) {
        MUS.next = Math.max(MUS.next || 0, actx.currentTime + 0.1);
        MUS.timer = setInterval(() => {
          if (document.hidden) return;
          try { musicTick(); } catch (e) {}
          if (!(S.music > 0)) { clearInterval(MUS.timer); MUS.timer = 0; }
        }, 60);
      }
    } catch (e) {}
  }
  document.addEventListener('pointerdown', () => { if (S.music > 0) musicStart(); }, { capture: true });
  document.addEventListener('keydown', () => { if (S.music > 0) musicStart(); }, { capture: true });
  document.addEventListener('visibilitychange', () => {
    if (!actx) return;
    try {
      if (document.hidden) {
        clearInterval(MUS.timer); MUS.timer = 0;
        actx.suspend();
      } else if (S.music > 0) musicStart();
    } catch (e) {}
  });

  // Vibration on phones that have it (Android); a game setting turns it off.
  function buzz(ms) { if (!S.haptics || !navigator.vibrate) return; try { navigator.vibrate(ms); } catch (e) {} }

  /* ================= skill checks ================= */
  // A hero walks into a ready trap: time slows and a bar appears at the trap. Tap the MAP on green (graze 70%)
  // or red (critical 180%, may kill). Taps on buttons and the tray never answer a check. No tap = the trap waits.
  const CHECK_DUR = 1.15;
  const CHECK_PREP = 0.5;
  const CHECK_SLOW = 0.25;   // 1.09: the world's speed under a check
  const BASE_DMG = { alarmplate: 0, returngate: 18, bellkeeper: 9, tracker: 18, pendulum: 45, snare: 25, miasma: 0, oilslick: 0, bolt: 22, flood: 0, bell: 0, falsedoor: 0, tar: 25, skeleton: 20, zombie: 15, lich: 25, imp: 0, hound: 30, siren: 0, demon: 40, sapper: 0, warlord: 30, rats: 8,   // 1.26
    spikes: 35, arrows: 25, fire: 20, gate: 60, powder: 60, mimic: 40, trapdoor: 20, goblin: 35, archer: 22, spider: 30, ogre: 45, ghost: 5, web: 0, cage: 0, portrait: 0, shaman: 0,
    eyes: 0, bones: 0, mirror: 0, creak: 0, coffin: 0, musicbox: 0, shade: 0, bats: 6 };
  function predictedDmg(it, pw) {
    const D = S.dmg, burn = 18 * D;   // the skull counts the burn too
    pw *= lvlPow(it) * mods.pactPower;   // the skull knows about upgrades too
    if (it.type === 'fire') return 20 * D * mods.fireDmg * pw * trapBoost(it) + burn * (t3(it) ? 2 : 1);
    if (it.type === 'arrows') return 25 * D * pw * trapBoost(it) + (mods.arrowBurn ? burn : 0);
    if (it.type === 'spikes') return 35 * D * mods.spikeDmg * (1 + 0.04 * (run.stacks.hunger || 0) * mods.hunger) * pw * trapBoost(it) + (t3(it) ? burn : 0);
    const m = { spikes: mods.spikeDmg, gate: mods.gateCrush, mimic: mods.mimicDmg, trapdoor: mods.fallDmg }[it.type] || 1;
    return BASE_DMG[it.type] * D * m * (MONSTERS[it.type] ? it.power : 1) * pw * trapBoost(it);
  }
  // 1.24 (C): the tiles of an area as numbers in a Set, kept with the area's (remembered) list: checkTick asked this of every element
  // twice a step, each time making a Set of text keys
  const AREA_KEYS = new WeakMap();
  function areaKeys(A) { let s = AREA_KEYS.get(A); if (s && s.ww === WW) return s; s = new Set(); A.forEach(t => s.add(t[1] * WW + t[0])); s.ww = WW; AREA_KEYS.set(A, s); return s; }
  function heroesInArea(it) {
    if (it.type === 'returngate') { const h = ydReturnTarget(it); return h ? [h] : []; }
    if (it.type === 'ghost') { const r = roomOf(it.x, it.y); return alive().filter(h => h.room === r); }
    const keys = areaKeys(areaOf(it)); return alive().filter(h => keys.has(h.ty * WW + h.tx) && (it.type !== 'trapdoor' || !tdSafe(h, it)));   // 1.24: not one it cannot take any more; 1.24 (C): numeric keys, kept with a remembered area
  }
  function checkWanted(it) {
    if (it.walking) return false;
    if (!ACTIVE[it.type] || it.disabled || it.cd > 0 || it.jamUntil > fl.time || (it.skipUntil || 0) > fl.time || (MONSTERS[it.type] && it.hp <= 0)) return false;
    if (it.type === 'gate') return alive().some(h => (h.tx === it.x && h.ty === it.y) || (h.nx === it.x && h.ny === it.y) || (h.path.length && h.path[0][0] === it.x && h.path[0][1] === it.y && Math.abs(h.tx - it.x) + Math.abs(h.ty - it.y) <= 1));   // 1.24 (C, addendum 2: the author): only one at most 1 tile from the door (in it, stepping into it, or next to it and going in; was 1-2 steps)
    if (it.type === 'shaman') {
      const r = roomOf(it.x, it.y); let need = false;
      fl.items.forEach(m => { if (MONSTERS[m.type] && m !== it && m.hp > 0 && m.hp < 0.6 * m.max && roomOf(m.x, m.y) === r) need = true; });
      return need;
    }
    if (it.type === 'ghost') return alive().some(h => { const p = heroPos(h); return h.room === roomOf(it.x, it.y) && Math.hypot(p.x - it.gx, p.y - it.gy) <= 3; });
    if (it.type === 'trapdoor') {   // 1.24: one past his falls who stands at an unknown trapdoor sees it (the party knows it from then on)
      if (!it.detected) { const s = alive().find(h => (h.tdFalls || 0) >= tdCap(h) && areaOf(it).some(t => t[0] === h.tx && t[1] === h.ty)); if (s) { learnTrap(it, 'seen', s); fl.stats.tdSeen = (fl.stats.tdSeen || 0) + 1; } }
      return heroesInArea(it).length > 0;
    }
    if (it.type === 'cage') return heroesInArea(it).some(h => !caged(h));   // v14.1: the one inside does not trigger it again
    return heroesInArea(it).length > 0;
  }
  const NO_KILL = { alarmplate: 1, web: 1, shaman: 1, cage: 1, portrait: 1, eyes: 1, bones: 1, mirror: 1, creak: 1, coffin: 1, musicbox: 1, shade: 1 };
  // what reaches the hero after his own protection: a talisman's ward, armour (acid halves both), a curse (+30%)
  function takenK(h, it) {
    const acid = inB('acid', h.room) ? 0.5 : 1, ar = gearR(h, 'armor');
    return (fl.time < h.wardUntil && !(it.type === 'arrows' && t3(it)) ? 1 - h.wardK * acid : 1) * (ar ? 1 - (1 - Math.pow(0.92, ar * itemPow(h))) * acid : 1) * (h.cursed ? 1.3 : 1);
  }
  const lethalFor = (it, pw) => !NO_KILL[it.type] && heroesInArea(it).some(h => (it.type !== 'gate' || (h.tx === it.x && h.ty === it.y)) && h.hp + h.shield <= predictedDmg(it, pw) * trapMult(h, it.type, it) * takenK(h, it));
  const SERIES_MAX = 6;
  // Shapes: a bar (blades and mechanisms), a ring (fire, the portrait, webs), a pulse closing in (falls and cages), a swinging
  // needle (monsters, three passes). The zones sit at a random spot of the shape. The needle is faster against stronger heroes
  // (the strongest one in the area); an upgraded trap gets wider zones (level 2: +15%, level 3: +30%).
  // v14: seven shapes, every kind of element has its own: bar (blades and bars), dial (fire), fuse (powder: the spark speeds up),
  // double dial (scares: two chances), spiral (webs and spiders), closing ring (falls and cages), pendulum (monsters).
  const CHECK_SHAPE = { alarmplate: 'pulse', returngate: 'bar', bellkeeper: 'double', tracker: 'swing', pendulum: 'swing', snare: 'pulse', miasma: 'spiral', oilslick: 'ring', bolt: 'double', flood: 'pulse', bell: 'fuse', falsedoor: 'double', tar: 'fuse',   // 1.26
    skeleton: 'swing', zombie: 'swing', lich: 'double', imp: 'double', hound: 'swing', siren: 'double', demon: 'swing', sapper: 'bar', warlord: 'swing', rats: 'pulse',
    spikes: 'bar', arrows: 'bar', gate: 'bar', mimic: 'bar', powder: 'fuse', fire: 'ring', portrait: 'double', ghost: 'double', web: 'spiral', spider: 'spiral',
    trapdoor: 'pulse', cage: 'pulse', goblin: 'swing', archer: 'swing', ogre: 'swing', shaman: 'swing',
    eyes: 'double', bones: 'pulse', mirror: 'ring', creak: 'bar', coffin: 'fuse', musicbox: 'spiral', shade: 'double', bats: 'swing' };   // v15.1
  // 1.24 (D, P0-6): checks by shape in the wave's stats: checkByShape[shape] = { ok, crit, miss, skip } (+ auto: fired by itself in the
  // calm gap of P1-3)
  function shapeStat(shape, res) { const B = fl.stats.checkByShape || (fl.stats.checkByShape = {}), o = B[shape] || (B[shape] = { ok: 0, crit: 0, miss: 0, skip: 0 }); o[res] = (o[res] || 0) + 1; }
  // 1.24 (D, P1-6; testers: 81% misses on the trapdoor's pulse, 32% on the monsters' swing against the bar's ~half): the graze window
  // of these two x S.okPulse / S.okSwing (the crit strip as before). Measured at wave 4 (t124d_data widths, 16 checks each, a 390 px
  // phone), how long the bead stays in the graze window and its size: bar 0,42 s (113 px); pulse 0,40 -> 0,64 s (a ring band of
  // 18 -> 28 px); swing 0,26 -> 0,45 s a pass (it has two; the zones sit in the fast middle of the arc; 49 -> 81 px).
  const OK_WIDE = { pulse: () => S.okPulse || 1, swing: () => S.okSwing || 1 };
  // 1.24 (D, P1-3; a tester got 23 checks in 29 s of wave 1): in waves 1-S.calmWaves and while the guide runs, after a check the next
  // one waits S.calmGap s (game time; the world runs at its normal speed then); what wants a check meanwhile fires by itself as a
  // graze (not remembered: it still asks later), counted in stats.calmAuto and checkByShape[shape].auto. From wave 3 as before.
  const calmChecks = () => S.calmGap > 0 && !!run && (run.wave <= S.calmWaves || run.tut >= 0);
  function calmFire() {
    for (const it of fl.items.values()) {
      if (!checkWanted(it) || skullHolds(it) || !needsCheck(it)) continue;
      if (fire(it, mods.okPw)) { fl.stats.calmAuto = (fl.stats.calmAuto || 0) + 1; bt(it.type).ok++; shapeStat(CHECK_SHAPE[it.type] || 'bar', 'auto'); }
    }
  }
  const SHAPE_NAME = L({ bar: 'pasek', ring: 'tarcza', fuse: 'lont', double: 'podwójna tarcza', spiral: 'spirala', pulse: 'krąg', swing: 'wahadło' },
    { bar: 'bar', ring: 'dial', fuse: 'fuse', double: 'double dial', spiral: 'spiral', pulse: 'ring', swing: 'pendulum' });
  const SHAPE_DUR = { bar: 1, ring: 1.15, pulse: 0.95, swing: 1.55, fuse: 1.25, double: 1.2, spiral: 1.25 }, LVL_ZONE = [1, 1, 1.15, 1.3];
  // Swing: there and back (two passes). It speeds up towards the middle and slows near the ends (±35%), a pendulum.
  // v12 had three passes of a full pendulum (20% crits in the real run), v12.1 two slow ones (86%, "too slow").
  const SWING_PASSES = 2, SWING_EASE = 0.35;
  const checkPos = (c, u) => {
    u = clamp(u, 0, 1);
    if (c.shape === 'fuse') return Math.pow(u, 1.7);   // the spark crawls, then races
    if (c.shape !== 'swing') return u;
    const k = Math.min(SWING_PASSES - 1, Math.floor(u * SWING_PASSES)), s = u * SWING_PASSES - k;
    const q = s - SWING_EASE * Math.sin(2 * Math.PI * s) / (2 * Math.PI);
    return k % 2 ? 1 - q : q;
  };
  // A stronger hero makes the needle quicker: +1.5% "difficulty" a level, the needle by its square root (level 11 +7%, level 21 +14%).
  const CHECK_LV_SPEED = 0.015;
  // 1.05 (testers: no time to watch the heroes, a check every 2-5 s and the world standing ~38% of a wave; the author's rules):
  // one check decides how a trap works for the rest of the wave. A crit or a graze is remembered and the trap then fires by
  // itself with that strength; a miss (or no tap) asks again the next time it fires. A hit that would kill always asks (the
  // skull), and letting that one go switches the trap off until it can hit without killing.
  // 1.09 (author): the answer stays with the trap from wave to wave. Only an upgrade asks again (the answer belongs to a level),
  // or the heroes putting the trap out of use in any way (disarmed, smashed, a monster killed, jammed, its furniture broken);
  // moving it, or taking it down and putting it back on the same spot, keeps it. A miss asks again the next time it fires, and a
  // hit that would kill always asks (the skull). Kept as two plain fields, so the save keeps them too.
  const memOf = it => it.memRes && it.memLvl === (it.lvl || 1) ? it.memRes : null;
  function forgetMem(it, quiet) { if (!it.memRes) return; it.memRes = null; if (!quiet) { fl.stats.memLost = (fl.stats.memLost || 0) + 1; bt(it.type).memLost = (bt(it.type).memLost || 0) + 1; } }
  const putOut = it => !it.worn && (it.disabled || it.broken || it.jamUntil > fl.time);   // the heroes stopped it (worn: its own limit or a card)
  const memPw = it => { const m = memOf(it); return m === 'crit' ? mods.critPw : m === 'ok' ? mods.okPw : 0; };
  function skullHolds(it) {   // switched off at a skull: it stays off while its hit (the remembered one, or a graze) would kill
    if (!it.skullOff) return false;
    if (lethalFor(it, memPw(it) || mods.okPw)) return true;
    it.skullOff = false; return false;
  }
  const needsCheck = it => { const pw = memPw(it); return !pw || lethalFor(it, pw); };
  function checkTick() {
    if (fl.check || fl.ending !== null) return;
    if (combatMode() !== 'classic') { combatFire(); return; }
    // what already has an answer fires by itself; with a finger held on the map (fast-forward) everything does,
    // and what has no answer yet fires at graze strength (v14)
    for (const it of fl.items.values()) {
      if (it.memRes && putOut(it)) forgetMem(it);
      if (!checkWanted(it) || skullHolds(it)) continue;
      const pw = memPw(it);
      if (ff) { if (fire(it, pw || mods.okPw)) { fl.stats.autoFires = (fl.stats.autoFires || 0) + 1; if (!pw) bt(it.type).ok++; } }
      else if (pw && !lethalFor(it, pw) && fire(it, pw)) { fl.stats.memFires = (fl.stats.memFires || 0) + 1; bt(it.type).memFires = (bt(it.type).memFires || 0) + 1; }
    }
    if (ff || fl.time < fl.checkGap) return;
    if (calmChecks() && fl.time < (fl.calmUntil || 0)) { calmFire(); return; }   // 1.24 (D, P1-3)
    for (const it of fl.items.values()) {
      if (!checkWanted(it) || skullHolds(it) || !needsCheck(it)) continue;
      const inA = heroesInArea(it), shape = CHECK_SHAPE[it.type] || 'bar';
      const maxL = inA.reduce((a, h) => Math.max(a, h.lvl), 1);
      const kz = S.checkDiff * (1 + 0.02 * Math.min(10, run.wave - 1)) / LVL_ZONE[it.lvl || 1], ks = S.checkDiff * (1 + CHECK_LV_SPEED * Math.min(20, maxL - 1));
      const rw = 0.09 / kz, lo = shape === 'swing' ? 0.08 : 0.12;
      const gw = Math.min(0.4 / kz * (OK_WIDE[shape] ? OK_WIDE[shape]() : 1), 0.96 - lo - rw);   // 1.24 (D, P1-6): wider for the pulse and the swing, never off the shape
      // where the zones sit: anywhere on the shape (the critical strip before or after the green one; in a pulse always inside)
      const start = lo + Math.random() * Math.max(0, 0.96 - lo - gw - rw);
      let g0, g1, r0, r1, z2 = null;
      if (shape === 'double') {   // two smaller windows, one in each half of the dial: two chances, less room
        const g = gw * 0.7, r = rw * 0.85, a = 0.08 + Math.random() * Math.max(0, 0.46 - 0.08 - g - r), b = 0.52 + Math.random() * Math.max(0, 0.94 - 0.52 - g - r);
        g0 = a; g1 = a + g; r0 = g1; r1 = r0 + r; z2 = { g0: b, g1: b + g, r0: b + g, r1: b + g + r };
      } else if (shape !== 'pulse' && Math.random() < 0.5) { r0 = start; r1 = r0 + rw; g0 = r1; g1 = g0 + gw; }
      else { g0 = start; g1 = g0 + gw; r0 = g1; r1 = r0 + rw; }
      // Seria: everything else that is ready to fire right now joins this check, so one tap answers the whole volley
      const extra = [];
      if (S.series) for (const o of fl.items.values()) { if (o !== it && extra.length < SERIES_MAX && checkWanted(o) && !skullHolds(o) && needsCheck(o)) extra.push(o); }
      const all = [it].concat(extra);
      const lock = new Map(all.map(o => [o, heroesInArea(o)]));   // 1.09: who it aims at, pinned (they keep walking in the slow motion)
      fl.check = { it, extra, shape, maxL, lock, t0: realNow + CHECK_PREP, prepT0: realNow, go: false, dur: CHECK_DUR / Math.sqrt(ks) * SHAPE_DUR[shape], g0, g1, r0, r1, z2, rot: Math.random() * Math.PI * 2,
        lethalOk: all.some(o => lethalFor(o, mods.okPw)), lethalCrit: all.some(o => lethalFor(o, mods.critPw)), result: null, resT: 0 };
      fl.stats.checks++; all.forEach(o => { bt(o.type).checks++; });
      if (extra.length) { fl.stats.volleys = (fl.stats.volleys || 0) + 1; fl.stats.volleyTraps = (fl.stats.volleyTraps || 0) + extra.length; }
      fl.check.note = [inA.some(h => h.state === 'disarm' && h.item === it) ? L('rozbraja ją!', 'disarming it!') : '',
        inA.some(h => h.crystal) ? L('niesie kryształ!', 'has the crystal!') : '',
        it.type === 'spikes' && inA.some(held) ? L('stoi: ×', 'standing: ×') + dec(1.5) : '',
        inA.some(caged) ? L('w klatce +50%', 'caged +50%') : '',
        inA.some(webbed) && it.type !== 'web' ? L('w sieci +30%', 'webbed +30%') : '',
        it.type === 'spikes' && mods.stickySpikes && inA.some(webbed) ? L('lepkie kolce ×', 'sticky spikes ×') + dec(1 + mods.stickySpikes) : '',
        calmReady(it) ? L('cisza ×', 'calm ×') + dec(1 + mods.calmStorm) : '',
        TRAPS[it.type] && mods.bloodRite && fl.stats.kills ? L('krew ×', 'blood ×') + fmt2(1 + mods.bloodRite * fl.stats.kills) : '',
        inA.some(h => h.type === 'warrior' && fl.time < h.shieldUpUntil) ? L('tarcza -', 'shield -') + Math.round((1 - Math.min(...inA.filter(h => h.type === 'warrior' && fl.time < h.shieldUpUntil).map(h => h.R.shield))) * 100) + '%' : '',
        inA.some(h => h.fear >= 0.6 * h.courage) ? L('blisko ucieczki', 'about to flee') : '',
        inA.some(h => fl.time < h.wardUntil) ? L('talizman', 'charm') : '',
        maxL >= 12 ? L('poz. ' + maxL + ': szybciej', 'lvl ' + maxL + ': faster') : ''].filter(Boolean).join(' · ');
      sfx('warn');
      if (run.checkHints > 0 && run.tut < 0) { run.checkHints--; setHint(L('Skill check: po "Uwaga!" stuknij mapę. Obwódka to draśnięcie, wypełniona strefa to krytyk, czaszka znaczy, że ktoś zginie. Pułapka pamięta trafiony wynik, też w kolejnych falach, i dalej bije sama.', 'Skill check: after "Watch out!", tap the map. The outline is a graze, the filled zone a crit, a skull means someone dies. The trap remembers a hit, in later waves too, and keeps striking on its own.')); }
      if (run.tut >= 0) tutEvent('check');
      return;
    }
  }
  function resolveCheck(p) {   // p (tests): a position on the shape; a tap: where the needle is right now
    const c = fl.check;
    if (!c || c.result) return;
    if (p === undefined) { if (realNow < c.t0) return; p = checkPos(c, (realNow - c.t0) / c.dur); }
    let res = 'miss', pw = 0;
    const z = c.z2;
    if ((p >= c.r0 && p <= c.r1) || (z && p >= z.r0 && p <= z.r1)) { res = 'crit'; pw = mods.critPw; }
    else if ((p >= c.g0 && p <= c.g1) || (z && p >= z.g0 && p <= z.g1)) { res = 'ok'; pw = mods.okPw; }
    c.result = res; c.resT = realNow; c.p = p; shapeStat(c.shape, res);   // 1.24 (D, P0-6)
    const all = [c.it].concat(c.extra || []);
    // 1.05: the answer stays (1.09: from wave to wave); a skull check of a trap that already had one decides only this hit
    if (res !== 'miss') all.forEach(o => { if (!memOf(o)) { o.memRes = res; o.memLvl = o.lvl || 1; } o.skullOff = false; });
    tl('ch', c.it.type, c.it.x, c.it.y, res, heroesInArea(c.it).length, all.length - 1, c.maxL || 1, Math.round((p - (c.r0 + c.r1) / 2) * 100));   // v36: the strongest level near it and how far from the red strip the tap landed (in % of the shape)
    sfx(res); if (res === 'crit') buzz(25);
    all.forEach(o => { bt(o.type)[res === 'crit' ? 'crit' : res === 'ok' ? 'ok' : 'miss']++; });
    if (run.tut >= 0) tutEvent('resolved');
    // 1.04: a tester grazed 37 times in a row and never aimed at the crit: after 6 checks without one, say it once a run
    if (res === 'crit') run.noCrit = 0; else run.noCrit = (run.noCrit || 0) + 1;
    if (run.noCrit >= 6 && !run.critHinted) { run.critHinted = true; setHint(L('Celuj w wypełnioną strefę: krytyk bije ok. 2,5 raza mocniej niż draśnięcie (obwódka).', 'Aim for the filled zone: a crit hits about 2.5 times harder than a graze (the outline).')); }
    if (res === 'miss') {
      all.forEach(o => { o.cd = cdOf(o.type) * 0.5 || 1; });
      floatTile(c.it.x, c.it.y, L('Pudło', 'Miss'), '#a69bbb', 15, -0.8); fl.stats.checkMiss++;
      tutSpikeSure(c);   // 1.24 (B, P1-5)
      return;
    }
    const victims = new Set();
    all.forEach(o => heroesInArea(o).concat((c.lock && c.lock.get(o)) || []).forEach(h => victims.add(h)));
    const lk = o => c.lock && c.lock.get(o);
    fire(c.it, pw, { lock: lk(c.it) });
    (c.extra || []).forEach(o => { if (fl.items.get(key(o.x, o.y)) === o && !o.disabled && !(o.jamUntil > fl.time) && !(MONSTERS[o.type] && o.hp <= 0)) fire(o, pw, { lock: lk(o) }); });
    if (res === 'crit') {
      fl.stats.checkCrit++; shake = Math.max(shake, 0.22); floatTile(c.it.x, c.it.y, all.length > 1 ? L('SERIA: KRYTYK!', 'VOLLEY CRIT!') : L('KRYTYK!', 'CRIT!'), '#ff6b6b', 19, -1.2);
      knockCriticalLoot(victims);
    }
    else { fl.stats.checkOk++; floatTile(c.it.x, c.it.y, L('Draśnięcie', 'Graze'), '#8be38f', 14, -1.2); }
  }
  function knockCriticalLoot(victims) {
      victims.forEach(h => {   // a critical knocks a piece of gear out of the hero's pack (v13: no Esencja for it, so loot is a risk again)
        if (h.dead || !h.inv.length) return;
        const lost = h.inv.splice(rand(0, h.inv.length - 1), 1)[0];
        const q = heroPos(h); burst(q.x, q.y, rarColor(lost.r), 10);
        floatHero(h, L(G3(HITEMS[lost.type].g, 'Wypadł', 'Wypadła', 'Wypadły') + ' ' + HITEMS[lost.type].name + '!', 'Dropped ' + HITEMS[lost.type].name + '!'), '#c3b2ff', 14, -1.0);
        // 1.20: it lands next to him (it used to vanish), no greed for it, and he wants it back (lootDecision); no room: gone as before
        if (dropItem(h, lost, 0, true, { knocked: true })) {
          fl.stats.gearKnocked = (fl.stats.gearKnocked || 0) + 1; tl('kn', h.id, lost.type);
          if (Math.random() < 0.6) fl.party.queueSay.push({ id: h.id, text: pick(SAY.gearKnocked), at: fl.time + 0.3, prio: 2 });
        }
      });
  }
  function skipCheck() {
    const c = fl.check; if (!c || c.result) return;
    c.result = 'skip'; c.resT = realNow; fl.stats.checkSkip++; shapeStat(c.shape, 'skip');   // 1.24 (D, P0-6)
    // 1.05: let go at a skull, the trap stays quiet while its hit would kill; otherwise it asks again next time
    [c.it].concat(c.extra || []).forEach(o => { o.skipUntil = fl.time + 1.2; bt(o.type).skip++; if ((c.lethalOk || c.lethalCrit) && lethalFor(o, memPw(o) || mods.okPw)) { o.skullOff = true; fl.stats.skullOff = (fl.stats.skullOff || 0) + 1; } });
    tl('ch', c.it.type, c.it.x, c.it.y, 'skip', heroesInArea(c.it).length);
    if (c.lethalOk && c.lethalCrit) { fl.stats.skipLethal++; bt(c.it.type).skipLethal++; }
    tutSpikeSure(c);   // 1.24 (B, P1-5)
  }
  // 1.24 (B, P1-5: a tester's spikes never went off in the guide): in the guide's first wave every spikes go off at least once. A miss
  // or a let-go check of spikes that have not fired yet still springs them, at graze strength (once each).
  function tutSpikeSure(c) {
    const it = c && c.it;
    if (!run || run.tut < 0 || run.wave !== 1 || !it || it.type !== 'spikes' || it.tutSure || (it.w && it.w.f > 0)) return false;
    if (fl.items.get(key(it.x, it.y)) !== it || it.disabled) return false;
    it.tutSure = true; it.cd = 0; it.skipUntil = 0; it.jamUntil = 0;
    const ok = fire(it, mods.okPw, { lock: c.lock && c.lock.get(it) });
    if (ok) { floatTile(it.x, it.y, L('Kolce i tak kłują', 'Spikes strike anyway'), '#ffd27a', 13, -1.3); fl.stats.tutSpike = (fl.stats.tutSpike || 0) + 1; }
    return ok;
  }
  function clearCheck() { fl.check = null; fl.checkGap = fl.time + 0.25; if (calmChecks()) fl.calmUntil = fl.time + S.calmGap; }   // 1.24 (D, P1-3): the calm gap
  function updateCheck() {
    const c = fl.check;
    if (!c) return;
    if (c.result) { if (realNow - c.resT > 0.35) clearCheck(); return; }
    if (!c.go && realNow >= c.t0) { c.go = true; sfx('go'); }
    if ((realNow - c.t0) / c.dur >= 1) skipCheck();
  }

  /* ================= simulation step (game time) ================= */
  const heroCode = h => h.gone ? 'g' : h.state === 'caged' ? 'c' : h.crystal ? 'k' : h.fleeing ? 'f' : h.state === 'rest' ? 'r' : h.state === 'fight' ? 'b' : h.state === 'disarm' ? 'x' : h.state === 'boss' ? 'h' : h.lost ? 'l' : fl.time < h.panicUntil ? 'p' : 'w';
  function takeCrystal(atHeart) {
    const P = fl.party, carrier = atHeart.slice().sort((a, b) => b.hp - a.hp)[0];
    if (!carrier) return;
    fl.gemFlight = null;
    carrier.crystalAt = fl.time; carrier.crystalSource = 'heart';
    carrier.crystal = true; carrier.fleeing = false; P.carrierId = carrier.id; P.plan = 'escape'; P.steal = 0;
    fl.stats.crystalTaken++; tl('ct', carrier.id); buzz(70);
    floatTile(fl.heart.x, fl.heart.y, L('Kryształ skradziony!', 'Crystal stolen!'), '#ff6b6b', 18, -1.2); shake = Math.max(shake, 0.2);
    say(carrier, pick(SAY.steal), 4, 2.2);
    alive().forEach(h => {   // 1.17: those who see it or hear it head out (h.plan); the rest learn when they rejoin
      if (h !== carrier && !perceives(h, carrier, true)) return;
      h.plan = 'escape'; if (h.state === 'boss' || h.state === 'rest' || h.state === 'talk') h.state = 'walk'; h.needPlan = true; if (h !== carrier && Math.random() < 0.4) say(h, pick(SAY.escape), 2);
    });
    if (!tutPop('theft')) setHint(L('Kryształ skradziony! Zabij niosącego, zanim dojdzie do wyjścia, a kryształ wróci do serca.', 'Crystal stolen! Kill the carrier before they reach the exit and the crystal returns to the heart.'));
  }
  const stealNeed = () => (5 + 1.5 * (mods.heavyCrystal || 0)) / Math.pow(2, mods.glass);   // Szklane serce: the crystal comes loose 2 times faster per copy; 1.26: 5 s (was 4), Ciężki kryształ +1,5 s
  function step(dt) {
    fl.time += dt;
    gameLaterRun();   // 1.26
    fl.cardMult = cardMultNow();
    fl.quietCheckT = (fl.quietCheckT || 0) - dt;
    if (fl.quietCheckT <= 0) { fl.quietCheckT = 0.1; fl.quiet = quietNow(); }   // v15.1: checked 10 times a second (was 5)
    if (fl.quiet) { fl.quietT += dt; if (autoFFOn()) fl.autoFFTime += dt; } else fl.quietT = 0;
    fl.cclock += dt * (fl.quiet ? S.comboQuiet : 1);   // 1.12.1: in the quiet the combo clock runs slower (S.comboQuiet), not stopped (1.11.1) and not at full speed (1.12)
    chainTick();   // Prototype 1.01: a combo chain that ran out is cashed in
    if (mods.hauntedGallery) fl.portraitRooms = portraitRooms();
    if (fl.echoQ && fl.echoQ.length) {   // Echo mechanizmów
      const due = fl.echoQ.filter(e => e.at <= fl.time);
      fl.echoQ = fl.echoQ.filter(e => e.at > fl.time);
      due.forEach(e => { if (fl.items.get(key(e.it.x, e.it.y)) === e.it && fire(e.it, e.pw, { echo: true })) { floatTile(e.it.x, e.it.y, 'Echo!', '#ffd27a', 14, -1.1); fl.stats.echoes = (fl.stats.echoes || 0) + 1; } });
    }
    if (ff) fl.stats.ffTime += dt;
    if ((UI.speed || 1) > 1) fl.stats.speedTime = (fl.stats.speedTime || 0) + dt;
    if (fl.queue.length) {
      // the rest of the party waits at the door while the ones inside run out; then they go in as a new group
      const routed = fl.party.plan === 'flee' && fl.heroes.length > 0;
      if (routed && alive().length && (fl.holdT = (fl.holdT || 0) + dt) < 8) { /* waiting outside */ }
      else {
        if (routed) regroupAtDoor();
        fl.spawnTimer -= dt;
        if (fl.spawnTimer <= 0) { spawnHero(fl.queue.shift()); fl.spawnTimer = 0.3; }   // they come in together
      }
    }
    fl.items.forEach(it => {
      if (it.cd > 0) { it.cd = Math.max(0, it.cd - dt); if (it.detected && it.cd <= 0.3 && it.cd + dt > 0.3) fl.threatDirty = true; }
      if (it.jamUntil && it.jamUntil <= fl.time && it.jamUntil > fl.time - dt - 1e-6) fl.threatDirty = true;
      if (it.anim > 0) it.anim = Math.max(0, it.anim - dt);
    });
    if (fl.zones.length) fl.zones = fl.zones.filter(z => z.until > fl.time);
    hazardsTick(dt); plagueAirTick(dt);   // 1.26: Wyziewy, Kolczatki, Morowe powietrze
    regenTick(dt);
    if (fl.silence) fl.stats.silenceTime += dt;
    if (fl.threatDirty) rebuildThreat();
    fl.doors.forEach(d => { if (d.wasClosed && d.closedUntil <= fl.time) { d.wasClosed = false; replanAll(); } });
    fl.party.thinkT -= dt;
    if (fl.party.thinkT <= 0) { partyThink(0.25 - fl.party.thinkT); fl.party.thinkT = 0.25; checkThresholds(run.total + fl.score); }
    sayTick();   // 1.10: lines waiting for their turn
    if (fl.tl) {   // once a second: where everyone is, how hurt and how scared (for the test log)
      fl.tl.smpT -= dt;
      if (fl.tl.smpT <= 0 && fl.tl.smp.length < 1200) {
        fl.tl.smpT = 1;
        const row = [Math.round(fl.time)];
        fl.heroes.forEach(h => { if (!h.dead && !h.fled) row.push(h.id, h.tx, h.ty, Math.round(h.hp), Math.round(h.fear), heroCode(h)); });
        fl.tl.smp.push(row);
      }
    }
    fl.disarmKeys = null;
    fl.heroes.forEach(h => { if (h.state === 'disarm' && h.item && !h.dead && h.item.detected) { fl.disarmKeys = fl.disarmKeys || new Set(); areaOf(h.item).forEach(t => fl.disarmKeys.add(key(t[0], t[1]))); } });
    // 1.04: the party gathers at the door while "Fala N" shows, then goes in (testers met the first check 0,1-0,9 s after
    // the start and often missed it): no hero moves and no trap fires until then
    if (!fl.gateOpen && fl.time >= GATE_T) { fl.gateOpen = true; const L = leader(); if (L) say(L, pick(SAY.gate), 2, 1.6); }   // 1.17: the leader ('za mną'), not the first one in
    if (fl.gateOpen) {
      fl.heroes.forEach(h => { if (!h.dead && !h.fled) updateHero(h, dt); });
      checkTick();
    }
    tickEncounters();
    monstersTick(dt);
    // at the heart: they pry a crystal loose while the heart burns them
    const P = fl.party, atHeart = alive().filter(h => h.state === 'boss' && !rooted(h) && h.type !== 'cultist');   // 1.26: held fast he cannot pry, a cultist drinks instead
    if (!atHeart.length && P.steal > 0) P.steal = Math.max(0, P.steal - 0.5 * dt);   // 1.17 (6.8 #12): pried loose half way and left, the crystal settles back
    if (atHeart.length && P.plan === 'assault' && fl.ending === null) {
      // 1.26 (5.4) Ostatni zryw: one of them below 30% HP: the whole group pries x1,5 (desperation)
      const zryw = atHeart.some(h => h.hp < 0.3 * h.max);
      if (zryw && !fl.zrywSaid) { fl.zrywSaid = true; const d = atHeart.find(h => h.hp < 0.3 * h.max); floatHero(d, L('Ostatni zryw!', 'Last push!'), '#ff9a3c', 15, -1); say(d, pick(SAY.lastPush), 4, 2); fl.stats.lastPush = (fl.stats.lastPush || 0) + 1; }
      // Keep at least one second of visible effort even for a full party
      // with Glass Heart. Being tired reduces leverage but never blocks theft.
      const effort = atHeart.reduce((total, h, i) => total + (i ? .5 : 1) * (h.winded ? .75 : 1), 0);
      P.steal += dt * Math.min(stealNeed(), effort * (zryw ? 1.5 : 1));
      fl.stats.stealMax = Math.max(fl.stats.stealMax || 0, P.steal / stealNeed());
      fl.heartHit = 0.12;
      damage(atHeart[0], 5 * dt, HEART);
      // 1.26 (5.4) Serce krzyczy: from wave 2 every thief at the heart (not a boss, not a cultist) loses 6% of his courage a second to fear
      if (run.wave >= 2) atHeart.forEach(h => { if (!h.boss && h.type !== 'cultist') addFear(h, (0.06 + (mods.heartCry || 0)) * h.courage * dt * (omenK(run.wave, 'heartCry') || 1), null, 'heartcry'); });
      if (run.wave >= 2 && !fl.cryShown) { fl.cryShown = true; floatTile(fl.heart.x, fl.heart.y, L('Serce krzyczy!', 'Heart screams!'), '#ff9ab0', 15, -1.6); tutPop('heartCry'); }
      // 1.05 (author: wave 1 should not be able to take a crystal even from an empty dungeon): the heart will not let the first
      // party have it. It burns their courage and the crystal does not come loose; sooner or later they run
      // (a replay of an empty dungeon: without giving up they circled the heart for 100 s, panicking and coming back)
      if (run.wave === 1) {
        atHeart.forEach(h => addFear(h, 0.3 * h.courage * dt, null, 'heart'));
        if (P.steal >= 0.85 * stealNeed()) {
          P.steal = 0.85 * stealNeed(); fl.stats.repelled = 1;
          say(atHeart[0], pick(SAY.heartRepel), 4, 2.2); floatTile(fl.heart.x, fl.heart.y, LL('Serce ich odpycha!', 'Heart repels them!'), '#ff9ab0', 15, -1);
          atHeart.forEach(h => { addFear(h, 0.4 * h.courage, null, 'heart'); if (!h.fleeing && !h.dead) startFlee(h); });
          P.plan = 'leave'; alive().forEach(h => { h.needPlan = true; if (h.state === 'rest' || h.state === 'talk' || h.state === 'boss') h.state = 'walk'; });
          const L = atHeart.find(h => !h.fleeing && !h.dead) || alive().find(h => !h.fleeing && atHeart.some(a => canHear(h, a))); if (L) say(L, pick(SAY.leave), 3);   // 1.17: one who was there
        }
      }
      // 1.04: the heart's burn can kill the last one prying in this very tick (a bot found it: the step threw, the game froze)
      if (P.steal >= stealNeed()) { const by = atHeart.filter(h => !h.dead && !h.fled && !h.gone && h.state === 'boss' && !rooted(h)); if (by.length) takeCrystal(by); }
    }
    // 1.26 Kultysta: Spijanie: he takes back what the heart already ate (fl.fed), 6 x (1 + 0,05 L) a second; it has to be fed again
    { const dr = alive().filter(h => h.state === 'drink'); if (dr.length && fl.ending === null) dr.forEach(h => { const x = Math.min(fl.fed, 6 * (1 + 0.05 * h.lvl) * dt); if (x > 0) { fl.fed -= x; h.drank = (h.drank || 0) + x; fl.stats.essDrained = (fl.stats.essDrained || 0) + x; fl.heartHit = 0.12; if (fl.time - (h.drinkFT || -9) > 1.5) { if (!h.drinkSaid || Math.random() < 0.15) { h.drinkSaid = true; say(h, pick(SAY.cultDrink), 2); } h.drinkFT = fl.time; floatTile(fl.heart.x, fl.heart.y, L('Spija −', 'Drinks −') + fmtE(x / dt * 1.5), '#c86a7a', 13, -1.1); } } }); }
    if (fl.heartHit > 0) fl.heartHit -= dt;
    // 1.12.1: patience runs at half speed while the party talks it over or rests (longer scenes do not cut their search short)
    fl.patT = (fl.patT || 0) + dt * (fl.time < fl.party.talkUntil || (fl.party.plan === 'retreat' && fl.party.restSince > 0) ? 0.5 : 1);
    if (!fl.fearless && fl.ending === null && fl.patT >= (omenK(run.wave, 'patience') || S.waveTime) + (mods.patience || 0)) becomeImpatient();   // 1.26 Pośpiech: 60 s
    if (fl.ending === null && !fl.exhausted && fl.patT >= S.waveTime + 60) waveExhausted();   // 1.24: worn out, they walk out (up to 1.23 they were teleported out here)
    if (fl.ending === null && (fl.exhausted || fl.patT >= S.waveTime)) homeRunTick(dt);   // 1.27.3: the way home (stuck ones walk out by themselves)
    if (fl.ending === null && fl.patT >= S.waveTime + 150) waveForceOut();
    if (fl.ending === null && fl.time >= (fl.longAt || 240)) { fl.longAt = fl.time + 120; try { logLong(); } catch (e) { perfErr(e); } }   // 1.27.4: a long wave reports itself   // 1.24: the true safety net: nobody stays forever
    if (fl.ending === null && fl.queue.length === 0 && fl.heroes.length && fl.heroes.every(h => h.dead || h.fled)) fl.ending = 1.2;
    fl.heroes.forEach(h => { if (h.bubble && h.bubble.until <= fl.time) h.bubble = null; });
  }

  /* ================= main loop (real time) ================= */
  function timeScale() {
    if (!fl || modalOpen || fl.phase !== 'raid' || paused) return 0;
    if (fl.check && !fl.check.result) return tutCheckHold() ? 0 : CHECK_SLOW;   // 1.09 (author: more time to watch the heroes): slowed, not stopped (was 0.06); 1.15.1: the guide's first check stops the world
    const sp = 1;   // v14: no speed button; holding the finger speeds up
    if (ff) return Math.max(S.ffSpeed, sp);
    return Math.max(sp, ffAuto);   // nothing happening: the game hurries on by itself (1.02: speeds up smoothly, slows down at once)
  }
  let ffAuto = 1;
  const GATE_T = 1.8;   // s at the door before a wave goes in
  // 1.13 (author: the quiet goes on while they rest and talk it over): talks, the stop before a known room and rests are
  // quiet like any other moment with nothing of yours near (1.12.1 held the fast-forward back in the scenes)
  const autoFFOn = () => S.autoFF > 1 && fl && fl.phase === 'raid' && fl.quietT > 0.3 && !fl.check && fl.gateOpen;   // v15.1: after 0,3 s of quiet (was 0,8)
  // "Quiet" = nobody near anything of yours: no hero within a step of the tiles a ready trap, a monster or loot reaches
  // (1.02; up to 1.01 the whole room counted), nobody fighting, caged, disarming or at the heart.
  // Resting after a retreat counts as quiet, and so (1.13) does the stop before a known room: they only talk there.
  // (Up to 1.12.1 that stop, P.prep, was never quiet; the rush into the room is still caught by the rule below.)
  const QUIET = { r: 1, cd: 1 };   // 1.02: steps from a hero to anything of yours that still count as quiet (0 = the old room rule)
  const quietNow = () => !quietWhy();
  function quietWhy() {   // 1.02: names what keeps it from being quiet (null = quiet); the tests read it
    if (fl.ending !== null) return 'ending';
    const crew = alive(), inPit = fl.heroes.filter(h => h.gone && !h.dead && !h.fled);
    // 1.13 (author: quiet while a hero is down a trapdoor, and while all of them sit in cages): nobody left up here but
    // the ones in a trapdoor, or everyone caged, is quiet: nothing happens until they climb out or a cage opens
    if (!crew.length) return inPit.length ? null : 'empty';
    if (crew.every(h => caged(h))) return null;
    for (const h of crew) {
      if (h.sip) return 'potion';
      if (h.state === 'fight' || h.state === 'disarm' || h.state === 'boss' || h.state === 'free' || h.state === 'loot' || h.state === 'smash') return h.state;   // 1.20: searching a body
      if (caged(h)) return 'caged';
    }
    const live = it => (ACTIVE[it.type] && !it.disabled && !(MONSTERS[it.type] && it.hp <= 0)) || isLoot(it.type);
    if (!QUIET.r) {   // the old rule (up to 1.01): a whole room is busy if anything of yours is in it or reaches into it
      const busyRooms = new Set();
      fl.items.forEach(it => { if (live(it)) { busyRooms.add(slotRoom(it.type, it.x, it.y)); areaOf(it).forEach(t => busyRooms.add(roomOf(t[0], t[1]))); } });
      for (const h of crew) {
        if (busyRooms.has(roomOf(h.tx, h.ty))) return 'room';
        if (h.nx !== null && busyRooms.has(roomOf(h.nx, h.ny))) return 'next';
      }
      return null;
    }
    // 1.02: busy only when a hero is a few steps from the tiles a trap, monster or loot actually reaches
    const hot = new Set(), pits = new Set(inPit.map(h => h.y * WW + h.x));   // 1.13: a trapdoor with someone down it is no threat to the others
    fl.items.forEach(it => { if (live(it) && !((it.cd || 0) > QUIET.cd) && !pits.has(it.y * WW + it.x)) { hot.add(it.y * WW + it.x); areaOf(it).forEach(t => hot.add(t[1] * WW + t[0])); } });   // a trap still reloading can't surprise anyone
    for (const h of crew) {
      let front = [[h.tx, h.ty]]; const seen = new Set([h.ty * WW + h.tx]);
      if (hot.has(h.ty * WW + h.tx)) return 'near';
      for (let d = 0; d < QUIET.r && front.length; d++) {
        const nxt = [];
        for (const [x, y] of front) for (const [dx, dy] of DIRS) {
          const tx = x + dx, ty = y + dy, k = ty * WW + tx;
          if (seen.has(k)) continue; seen.add(k);
          if (hot.has(k)) return 'near';
          if (passable(tx, ty)) nxt.push([tx, ty]);
        }
        front = nxt;
      }
    }
    return null;
  }
  let lastT = performance.now(), lastInputAt = 0, frameNo = 0;
  ['pointerdown', 'pointermove', 'wheel', 'keydown'].forEach(ev => window.addEventListener(ev, e => {
    if (ev === 'pointermove' && e.clientX === FP.mx && e.clientY === FP.my) return;   // 1.24 (C): a browser's own move with the mouse standing still (sent after the page changes under it) is no input: it kept waking the loop
    if (ev === 'pointermove') { FP.mx = e.clientX; FP.my = e.clientY; }
    lastInputAt = realNow; FP.input = performance.now(); if (ev !== 'pointermove' || e.buttons) FP.touch = FP.input; kick();   // 1.24 (C): FP.input wakes the loop; FP.touch (a finger or a pressed button) runs it at 60
  }, { capture: true, passive: true }));
  ['pointerup', 'pointercancel'].forEach(ev => window.addEventListener(ev, () => { FP.input = FP.touch = performance.now(); kick(); }, { capture: true, passive: true }));   // 1.24 (C)
  // 1.24 (C, the author: phones get hot): frame pacing. Up to 1.23 every display refresh ran the game and drew the whole map (a 90 or
  // 120 Hz phone 90-120 times a second, building half of that when idle). Now: the raid as it runs at most 60 frames a second;
  // building, a paused raid and the screens between waves 30 (60 while a finger is on the map or moves it, the tray folds or the
  // camera tilts); with nothing moving and nothing touched for 2 s the picture stands still: a frame is drawn only when something on
  // it changed (FP.sig), the clocks go on once a second. A tap, a key, a resize or a test hook (window.__yatd) wakes it at once.
  const FP = { raf: false, ticket: 0, poll: 0, due: 0, iv: 0, input: -1e9, touch: -1e9, mx: null, my: null, wake: false, sig: '', last: 0, still: 0, drawn: 0, skipped: 0, modes: { fast: 0, calm: 0, still: 0 }, parked: false, pageHidden: false };
  const IV_FAST = 1000 / 60, IV_CALM = 1000 / 30, IV_STILL = 1000;
  const fpBusy = () => orbs.length > 0 || floats.length > 0 || particles.length > 0 || shake > 0 || (fl && fl.fx.length > 0) || (WA.moving && WA.moving.size > 0) || (!modalOpen && run && run.tut >= 0);
  function frameIv(now) {
    // Let animations finish under translucent sheets, then leave the map intact.
    // Scrolling through an inventory doesn't require redrawing that backdrop.
    if (modalOpen) return FP.wake || TRAY.t < 1 || VIEW.t < 1 || fpBusy() ? IV_CALM : IV_STILL;
    if (fl && fl.phase === 'raid' && !paused) {
      if (GFX.mode === 'eco' && !fl.check && !pointers.size && VIEW.t >= 1 && TRAY.t >= 1) return IV_CALM;
      return IV_FAST;
    }
    const since = now - FP.input;
    if (pointers.size > 0 || now - FP.touch < 250 || TRAY.t < 1 || VIEW.t < 1 || movingKey || holdInfo) return IV_FAST;
    if (since < 2000 || FP.wake || fpBusy()) return IV_CALM;
    return IV_STILL;
  }
  const frameSig = () => fl ? [fl.phase, modalOpen ? 1 : 0, paused ? 1 : 0, FW, FH, OX, OY, cw, ch, DPR, cam.s, cam.ox, cam.oy, VIEW.p, fl.items.size, fl.tiles && fl.tiles.length, selected || '', run ? run.wave : 0, SPLIT.k].join('|') : 'none|' + FW + '|' + FH;
  // The title and office own their canvases. No dungeon timer or RAF while
  // covered by them, including when a touch gesture moves the office camera.
  const fpCovered = () => FP.pageHidden || document.hidden || (modalOpen && modalKind === 'start');
  function kick() {
    if (FP.raf || fpCovered()) return;
    clearTimeout(FP.poll); FP.poll = 0;
    FP.raf = true; FP.ticket = requestAnimationFrame(frameR);
  }
  function fpSync() {
    if (fpCovered()) {
      if (FP.raf) cancelAnimationFrame(FP.ticket);
      clearTimeout(FP.poll); FP.raf = false; FP.poll = FP.ticket = 0;
      FP.parked = true; FP.runs = false;
      FP.iv = IV_STILL;
      document.documentElement.classList.add('still');
      GQ.pending = null;
      PERF.last = GQ.last = GQ.ht = GQ.hn = 0;
      GQ.hjs.length = GQ.js.length = GQ.t = 0;
      return;
    }
    if (FP.parked) lastT = performance.now();
    FP.parked = false; FP.due = 0; FP.wake = true; FP.sig = '';
    kick();
  }
  document.addEventListener('visibilitychange', fpSync);
  window.addEventListener('pagehide', () => { FP.pageHidden = true; fpSync(); });
  window.addEventListener('pageshow', () => { FP.pageHidden = false; fpSync(); });
  // Closing a modal can be programmatic (restore, a timer, or Android back).
  new MutationObserver(fpSync).observe(document.getElementById('overlay'), {
    attributes: true, attributeFilter: ['class','hidden']
  });
  const frameR = now => { FP.raf = false; FP.ticket = 0; frame(now); };
  function frame(now) {   // 1.24 (C): paced (see FP)
    if (fpCovered()) { fpSync(); return; }
    const iv = frameIv(now);
    if (iv < FP.iv) FP.due = 0;   // faster now (a tap, the raid goes on): at once
    if ((iv === IV_STILL) !== (FP.iv === IV_STILL)) document.documentElement.classList.toggle('still', iv === IV_STILL);   // the endless CSS decorations stand still too (p0: html.still)
    FP.iv = iv;
    if (iv === IV_STILL) {   // still: only a changed picture is drawn; the clocks go on once a second
      const sig = frameSig();
      if (sig === FP.sig && now - FP.last < IV_STILL - 1) {
        FP.skipped++; clearTimeout(FP.poll); FP.poll = setTimeout(kick, IV_STILL - (now - FP.last)); return;
      }
      FP.still = sig === FP.sig ? 1 : 0;   // 1 = the clocks only, no drawing
    } else {
      if (now < FP.due - 2) { FP.skipped++; kick(); return; }
      // Realign after stalls. The old half-frame deadline followed a hitch
      // with a redundant 8 ms interval on a 120 Hz phone.
      FP.due = (now - FP.due >= iv * .5 ? now : FP.due) + iv; FP.still = 0;
    }
    FP.last = now; FP.wake = false; FP.modes[iv === IV_FAST ? 'fast' : iv === IV_CALM ? 'calm' : 'still']++;
    const runs = !!(fl && fl.phase === 'raid' && !paused && !modalOpen);
    if (runs && !FP.runs && now - lastT > IV_CALM + 5) { realNow += (now - lastT - IV_FAST) / 1000; lastT = now - IV_FAST; }   // the raid goes on after a still stretch: the clock gets the real gap, the world one frame (as when every frame ran)
    FP.runs = runs;
    if (GQ.pending != null) {
      const level = GQ.pending;
      GQ.pending = null;
      if (GFX.mode === 'auto' && !FP.still) {
        const due = FP.due;
        gfxSet(level);
        FP.due = due; // resize is followed immediately by this frame's draw
      }
    }
    const t0 = performance.now();
    try { frameBody(now); } catch (e) { perfErr(e); try { e.seen = 1; } catch (_) { } setTimeout(() => { throw e; }); }   // thrown again outside the loop: the console (and the tests) still see it
    const js = performance.now() - t0; perfNote(now, js); gfxNote(now, js, !FP.still, runs);   // 1.28.0: gfxNote
    if (iv === IV_STILL && !FP.raf && !FP.wake && frameIv(now) === IV_STILL) {
      clearTimeout(FP.poll); FP.poll = setTimeout(kick, IV_STILL);
    } else kick();
  }
  // 1.04: how smoothly the wave runs on the player's device goes to the wave log (a lag was reported in wave 1 only and could not
  // be reproduced here): the gaps between frames and the time the game's own code takes, counted only while the wave is on screen
  // and running (no pause, no card open). An error in a frame no longer stops the game (the next frame is always asked for) and
  // the first few go to the log too.
  // 1.05: also how long the world stood still under a skill check (ms of frames with a check up) and the wave's real running time
  const PERF = { gaps: [], js: [], last: 0, made0: 0, direct: 0, split: 0, errs: [], fz: 0, ms: 0, sim: [], drw: [], steps: [], T: [], walls: [], so: [], wc: [0, 0, 0] };
  // 1.28.0 (analysis 26.10: telemetry first): per frame the simulation's and the drawing's own time, the steps, the tile size on
  // screen, how many wall blocks and depth-sorted things were drawn
  const DRAWN = { w: 0, so: 0, T: 0, wh: 0, wb: 0, wl: 0 }, FRAME = { sim: 0, drw: 0, steps: 0 };
  function perfReset() { PERF.sim = []; PERF.drw = []; PERF.steps = []; PERF.T = []; PERF.walls = []; PERF.so = []; PERF.wc = [0, 0, 0]; PERF.gaps = []; PERF.js = []; PERF.last = 0; PERF.made0 = TC.made || 0; PERF.direct = 0; PERF.split = 0; PERF.fz = 0; PERF.ms = 0; PERF.gl = [0, 0, 0]; PERF.gch = 0; }
  const perfErr = e => {   // the message and where: the function and the line of the built file
    if (PERF.errs.length >= 8) return;
    const at = /at (?:(\S+) \()?.*?:(\d+):\d+\)?/.exec(String((e && e.stack) || '').split('\n')[1] || '');
    PERF.errs.push(String((e && e.message) || e).slice(0, 160) + (at ? ' @' + (at[1] || '?') + ':' + at[2] : ''));
  };
  window.addEventListener('error', ev => { if (!(ev.error && ev.error.seen)) perfErr(ev.error || ev.message); });
  function perfNote(now, js) {
    const on = !!(fl && fl.phase === 'raid' && !paused && !modalOpen && document.visibilityState !== 'hidden');
    if (on && PERF.last) { const g = Math.min(100, now - PERF.last); PERF.ms += g; if (fl.check && !fl.check.result) PERF.fz += g; (PERF.gl || (PERF.gl = [0, 0, 0]))[GFX.lvl] += g; }   // 1.28.0: PERF.gl, time at each graphics level
    if (on && PERF.last && PERF.gaps.length < 40000) {
      PERF.gaps.push(Math.round((now - PERF.last) * 10) / 10); PERF.js.push(Math.round(js * 10) / 10);
      PERF.sim.push(Math.round(FRAME.sim * 10) / 10); PERF.drw.push(Math.round(FRAME.drw * 10) / 10); PERF.steps.push(FRAME.steps); PERF.T.push(Math.round(DRAWN.T)); PERF.walls.push(DRAWN.w); PERF.so.push(DRAWN.so);
      if (!PERF.wc || PERF.gaps.length === 1) PERF.wc = [0, 0, 0];
      PERF.wc[0] += DRAWN.wh; PERF.wc[1] += DRAWN.wb; PERF.wc[2] += DRAWN.wl;   // 1.28.0: the wall cache: blocks pasted, stamps made, blocks drawn live
      if (TC.direct) PERF.direct++;
      if (SPLIT.k > 0.5) PERF.split++;
    }
    PERF.last = on ? now : 0;
  }
  const med = (a, k) => { if (!a.length) return null; const s = a.slice().sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(s.length * k))]; };   // 1.28.0
  function devInfo() {   // 1.28.0: what the device is (cores, memory in GB where the browser tells, the phone model from the user agent)
    const ua = (typeof navigator !== 'undefined' && navigator.userAgent) || '', m = /Android[^;)]*;\s*([^;)]+?)(?:\s+Build|[;)])/.exec(ua);
    return { cores: (navigator && navigator.hardwareConcurrency) || null, mem: (navigator && navigator.deviceMemory) || null, model: m ? m[1].trim().slice(0, 40) : /iPhone|iPad/.test(ua) ? (/iPad/.test(ua) ? 'iPad' : 'iPhone') : /Mac OS X/.test(ua) ? 'Mac' : /Windows/.test(ua) ? 'Windows' : /Linux/.test(ua) ? 'Linux' : '?' };
  }
  function perfSummary() {
    const n = PERF.gaps.length; if (n < 20) return null;
    const g = PERF.gaps.slice().sort((a, b) => a - b), j = PERF.js.slice().sort((a, b) => a - b), q = (a, k) => a[Math.min(a.length - 1, Math.floor(a.length * k))];
    let sum = 0; PERF.gaps.forEach(x => { sum += x; });
    return { frames: n, fps: Math.round(n / sum * 10000) / 10, gapMed: q(g, 0.5), gapP90: q(g, 0.9), gapMax: g[n - 1], slow: Math.round(g.filter(x => x > 50).length / n * 1000) / 10,
      jsMed: q(j, 0.5), jsP90: q(j, 0.9), jsMax: j[n - 1], realSec: Math.round(PERF.ms / 100) / 10, frozen: PERF.ms > 0 ? Math.round(PERF.fz / PERF.ms * 1000) / 10 : 0, dpr: DPR, w: Math.round(cw), h: Math.round(ch), direct: Math.round(PERF.direct / n * 100), split: Math.round(PERF.split / n * 100), chunks: (TC.made || 0) - PERF.made0,
      simMed: med(PERF.sim, 0.5), simP90: med(PERF.sim, 0.9), drawMed: med(PERF.drw, 0.5), drawP90: med(PERF.drw, 0.9), stepsMed: med(PERF.steps, 0.5), stepsMax: med(PERF.steps, 1), tileMed: med(PERF.T, 0.5), tileMin: med(PERF.T, 0), wallsMed: med(PERF.walls, 0.5), soMed: med(PERF.so, 0.5), soMax: med(PERF.so, 1), wcHit: PERF.wc ? Math.round(PERF.wc[0] / Math.max(1, PERF.wc[0] + PERF.wc[2]) * 1000) / 10 : null, wcMade: PERF.wc ? PERF.wc[1] : null, wcLive: PERF.wc ? PERF.wc[2] : null, wcMB: Math.round(WC.px * 4 / 1e5) / 10, dev: devInfo(),   // 1.28.0
      gfxMode: GFX.mode, gfxLvl: GFX.lvl, gfxScale: GFX.scale, gfxSec: (PERF.gl || [0, 0, 0]).map(x => Math.round(x / 100) / 10), gfxCh: PERF.gch || 0 };   // 1.28.0: graphics: the mode, the level and resolution now, seconds at levels 0/1/2, level changes in the wave
  }
  // 1.28.0 (analysis 26.10, proposal 4): automatic graphics quality. Only frames the game really draws are watched: the running raid,
  // and the build while a finger moves the map (the fast pace); idle frames and the 30-a-second build pace say nothing. Every second
  // of such frames is one window: its median JS time and its fps. Two bad windows in a row (JS over GQ_JS_BAD ms or fewer than
  // GQ_FPS_BAD frames a second) step GFX.lvl down (0 -> 1 -> 2; at 2 a big canvas also draws at a lower resolution, GFX.scale); a
  // long run of good windows (well under budget: GQ.up of them with JS under GQ_JS_GOOD and GQ_FPS_GOOD fps) steps it back up. A level
  // the device fell from after coming back up to it waits twice as long the next time (no flapping). Settings: 'auto' (this), 'full'
  // (always 0, full resolution), 'eco' (always 2). Saved per device ('yatd-gfx').
  const GQ_JS_BAD = 12, GQ_FPS_BAD = 45, GQ_JS_GOOD = 7, GQ_FPS_GOOD = 53, GQ_UP0 = 20, GQ_UPMAX = 160, GQ_BIG = 0.8e6, GQ_SCALE = 0.75;
  const GQ = { js: [], t: 0, bad: 0, good: 0, skip: 0, up: GQ_UP0, rose: -1, last: 0, ch: 0, hud: null, hn: 0, hjs: [], ht: 0, pending: null };
  try { const v = localStorage.getItem('yatd-gfx'); if (v === 'full' || v === 'eco') GFX.mode = v; } catch (e) {}
  if (GFX.mode === 'eco') GFX.lvl = 2;
  // Only the dungeon bitmap is scaled. DOM text, taps and camera coordinates
  // stay in CSS pixels. Full mode retains the previous 2x ceiling.
  const coarsePointer = window.matchMedia && window.matchMedia('(pointer: coarse)');
  function gfxScaleFor(base) {
    if (GFX.mode === 'full') return 1;
    if (coarsePointer && coarsePointer.matches) {
      const maxDpr = GFX.lvl === 2 ? 1.25 : GFX.lvl === 1 ? 1.5 : 1.65;
      return Math.min(1, maxDpr / base);
    }
    return GFX.lvl === 2 && FW * FH * base * base > GQ_BIG ? GQ_SCALE : 1;
  }
  function gfxSet(lvl) {   // a new level: the caches follow by themselves (they are keyed by the zoom step and DPR)
    lvl = clamp(lvl, 0, 2); if (lvl === GFX.lvl) return;
    if (GFX.mode === 'auto') { if (lvl > GFX.lvl && GQ.rose === GFX.lvl) GQ.up = Math.min(GQ_UPMAX, GQ.up * 2); GQ.rose = lvl < GFX.lvl ? lvl : -1; }   // falling again from a level it came back up to: twice as long a wait next time
    GFX.lvl = lvl; GQ.ch++; PERF.gch = (PERF.gch || 0) + 1; GQ.bad = GQ.good = 0; GQ.skip = 1; GQ.js = []; GQ.t = 0;
    if (fl) resize(); else FP.wake = true;
  }
  function setGfxMode(m) {   // from the Settings
    if (m !== 'auto' && m !== 'full' && m !== 'eco') return;
    GFX.mode = m; try { localStorage.setItem('yatd-gfx', m); } catch (e) {}
    GQ.up = GQ_UP0; GQ.rose = -1; GQ.pending = null;
    GQ.bad = GQ.good = GQ.t = GQ.js.length = GQ.last = 0;
    const want = m === 'eco' ? 2 : 0;
    if (want !== GFX.lvl) gfxSet(want); else if (fl) resize();
  }
  function gfxNote(now, js, drew, runs) {
    if (drew && GQ.hud) { GQ.hn++; GQ.hjs.push(js); }
    if (GQ.hud && now - GQ.ht >= 500) {   // the test's fps counter (#perf): frames drawn a second, the median JS ms, the level
      const dt = (now - GQ.ht) / 1000, j = GQ.hjs.sort((a, b) => a - b)[GQ.hjs.length >> 1] || 0;
      if (GQ.ht) GQ.hud.textContent = Math.round(GQ.hn / dt) + ' fps  ' + j.toFixed(1) + ' ms  L' + GFX.lvl + (GFX.scale < 1 ? ' x' + GFX.scale : '');
      GQ.ht = now; GQ.hn = 0; GQ.hjs = [];
    }
    const on = drew && (runs || FP.iv === IV_FAST) && document.visibilityState !== 'hidden';
    const g = now - GQ.last; GQ.last = on ? now : 0;
    if (!on || GFX.mode !== 'auto' || g > 250 || g <= 0) return;   // (the first frame after a gap has no gap of its own)
    GQ.js.push(js); GQ.t += g;
    if (GQ.t < 1000) return;
    const n = GQ.js.length, jm = GQ.js.sort((a, b) => a - b)[n >> 1], fps = n / (GQ.t / 1000);
    GQ.js = []; GQ.t = 0; GQ.w = [Math.round(jm * 10) / 10, Math.round(fps)];   // (the last window, for the tests)
    if (GQ.skip) { GQ.skip--; return; }   // the window right after a change: the caches were being made anew
    // Resizing clears a canvas instantly. Apply changes at the start of the
    // next painted frame so the just-completed frame survives presentation.
    if (jm > GQ_JS_BAD || fps < GQ_FPS_BAD) {
      GQ.good = 0;
      if (++GQ.bad >= 2 && GFX.lvl < 2) GQ.pending = GFX.lvl + 1;
    } else {
      GQ.bad = 0;
      if (jm < GQ_JS_GOOD && fps >= GQ_FPS_GOOD) {
        if (++GQ.good >= GQ.up && GFX.lvl > 0) GQ.pending = GFX.lvl - 1;
      } else GQ.good = Math.max(0, GQ.good - 2);
    }
  }
  function perfHud(on) {   // 1.28.0: the small fps counter in the top corner (the performance test only)
    if (!on) { if (GQ.hud) GQ.hud.remove(); GQ.hud = null; GQ.hn = GQ.hjs.length = GQ.ht = 0; return; }
    if (GQ.hud) return;
    const d = document.createElement('div'); d.id = 'perf-hud';
    d.style.cssText = 'position:fixed;top:calc(env(safe-area-inset-top, 0px) + 2px);right:4px;z-index:9999;pointer-events:none;font:11px/1.2 ui-monospace,monospace;color:#cfe8c8;background:rgba(0,0,0,0.6);padding:2px 5px;border-radius:3px;white-space:pre';
    document.body.appendChild(d); GQ.hud = d; GQ.ht = 0;
  }
  function frameBody(now) {
    const rdt = clamp((now - lastT) / 1000, 0, fl && fl.phase === 'raid' && !paused && !modalOpen ? 0.05 : 1.2);
    lastT = now; realNow += rdt;
    trayTick(rdt);   // 1.08: before the camera, which keeps the middle of the map while the stage changes
    if (run && fl) {
      if (fl.check) { if (modalOpen || paused) { fl.check.t0 += rdt; fl.check.prepT0 += rdt; fl.check.resT += rdt; } else updateCheck(); }
      if (paused && fl.phase === 'raid') fl.stats.pauseTime += rdt;
      const ffWant = autoFFOn() ? S.autoFF : 1; ffAuto = ffWant > ffAuto ? Math.min(ffWant, ffAuto + rdt * 4) : ffWant;
      const dt = rdt * timeScale(); FRAME.sim = 0; FRAME.steps = 0;
      if (dt > 0) {   // fast-forward runs in small steps so nothing tunnels through
        speechClock += rdt;   // time to read, independent of raid speed and frozen while paused
        const n = Math.ceil(dt / 0.05), s0 = performance.now();
        for (let i = 0; i < n && fl.phase === 'raid'; i++) step(dt / n);
        FRAME.sim = performance.now() - s0; FRAME.steps = n;   // 1.28.0
      }
      if (fl.gemFlight && !paused && !modalOpen) {
        fl.gemFlight.age += rdt;
        if(fl.gemFlight.age >= fl.gemFlight.duration + .22 || fl.phase !== 'raid') fl.gemFlight=null;
      }
      if (fl.phase === 'raid' && fl.ending !== null && !modalOpen && !paused) {
        fl.ending -= rdt;
        if (fl.ending <= 0) { fl.ending = null; finishWave(); }
      }
      fl.items.forEach(it => { if (it.preview > 0) it.preview -= rdt; });
      if (fl.fx.length) {
        fl.fx.forEach(f => { f.life -= rdt; });
        fl.fx = fl.fx.filter(f => f.life > 0);
      }
      autoCam(rdt);
      updateHud();
      combatUI();
      if (run.tut >= 0) tutTick();
    }
    orbs.forEach(o => { o.t += rdt; });
    if (orbs.some(o => o.t >= o.dur && o.to === 'score')) scoreHit();
    if (orbs.some(o => o.t >= o.dur && o.to === 'heart')) heartHit();
    if (orbs.some(o => o.t >= o.dur && o.to === 'groza')) { grozaHit(); orbs.forEach(o => { if (o.t >= o.dur && o.to === 'groza' && o.c) { o.c.fly = (o.c.fly || 0) - o.v; if (o.c.fly < 1e-6) o.c.fly = 0; } }); }
    if (orbs.some(o => o.t >= o.dur && (o.to === 'greed' || o.to === 'combo'))) {
      orbs.forEach(o => {
        if (o.t < o.dur || !o.f) return;
        if (o.to === 'greed') { boxHit('eq-c'); o.f.gFly = Math.max(0, (o.f.gFly || 0) - o.v); if (o.f.gFly < 1e-6) o.f.gFly = 0; }
        else if (o.to === 'combo') { boxHit('eq-k'); if (o.k === (o.f.kRun || 0)) { o.f.kFly = Math.max(0, (o.f.kFly || 0) - o.v); if (o.f.kFly < 1e-6) o.f.kFly = 0; } }
      });
    }
    if (orbs.length) orbs = orbs.filter(o => o.t < o.dur);
    floats.forEach(f => { f.life -= rdt; f.lift += 0.9 * rdt; });
    if (floats.length) floats = floats.filter(f => f.life > 0);
    const drag = particles.length ? Math.pow(0.9, rdt * 60) : 1;
    particles.forEach(p => {
      p.life -= rdt;
      if (p.ring) p.r += (p.maxR - p.r) * Math.min(1, rdt * 12);
      else { p.x += p.vx * rdt; p.y += p.vy * rdt; p.vx *= drag; p.vy *= drag; }
    });
    if (particles.length) particles = particles.filter(p => p.life > 0);
    if (shake > 0) shake = Math.max(0, shake - rdt);
    // 1.03: building with nothing touched for 2 s: every other frame was enough. 1.24 (C): the pacing (FP) does it now: building 30
    // a second, still when idle (the clocks only, unless the picture changed)
    if (!FP.still) {
      const d0 = performance.now();
      draw();
      FRAME.drw = performance.now() - d0;
      FP.drawn++;
      FP.sig = FP.runs || FP.iv === IV_FAST ? '' : frameSig();
    }
  }

  /* ================= camera ================= */
  // 1.07 (author): an isometric camera. Both views turn the dungeon by 45 degrees (north-west is at the top of the screen) and
  // differ only in tilt: building = high isometry (55 degrees), the wave and its preview = 2:1 isometry (30 degrees). The tray
  // decides: open = building view, folded = wave view; a change of tilt is animated around the centre of the screen.
  // The camera itself works as before, only in "view" units instead of tiles: view = the dungeon turned and tilted,
  // screen = view * cam.s - cam.ox/oy. vX/vY take a point of the dungeon (tiles, z = height in tiles) into view units.
  const PITCH_BUILD = 55, PITCH_RAID = 30, HM = 1.25;   // HM: headroom over the top row (walls, figures) in tiles
  const VIEW = { p: PITCH_BUILD, from: PITCH_BUILD, to: PITCH_BUILD, t: 1, dur: 0.45 };
  let SP = Math.sin(PITCH_BUILD * Math.PI / 180), CP = Math.cos(PITCH_BUILD * Math.PI / 180);
  const R2 = Math.SQRT1_2;
  const vX = (x, y) => (x - y + WH) * R2;
  const vY = (x, y, z) => (x + y) * R2 * SP + (HM - (z || 0)) * CP;
  const viewW = () => (WW + WH) * R2, viewH = () => (WW + WH) * R2 * SP + HM * CP;
  function fromView(u, v) { const a = u / R2 - WH, b = (v - HM * CP) / (R2 * SP); return { x: (a + b) / 2, y: (b - a) / 2 }; }
  // a point of the dungeon on the screen (with the camera being drawn: in a split screen, that half's)
  const W2S = (x, y, z) => [vX(x, y) * cam.s - cam.ox, vY(x, y, z) * cam.s - cam.oy];
  const camCentre = () => fromView((cam.ox + cw / 2) / cam.s, (cam.oy + ch / 2) / cam.s);
  function setPitchNow(p) { VIEW.p = p; SP = Math.sin(p * Math.PI / 180); CP = Math.cos(p * Math.PI / 180); }
  // which view the moment asks for: the tray open = building, folded = the wave (its preview between waves)
  function wantPitch() { return !fl || trayIsOpen() ? PITCH_BUILD : PITCH_RAID; }
  function viewTick(rdt) {
    const want = wantPitch();
    if (want !== VIEW.to) {
      VIEW.from = VIEW.p; VIEW.to = want; VIEW.t = 0;
      if (want === PITCH_BUILD) { SPLIT.k = 0; SPLIT.want = false; SPLIT.c = null; SPLIT.cams = [null, null]; }   // building: one screen
    }
    if (VIEW.t >= 1) return;
    const c = cw > 0 ? camCentre() : null;
    VIEW.t = reduceMotion ? 1 : Math.min(1, VIEW.t + rdt / VIEW.dur);
    const e = VIEW.t * VIEW.t * (3 - 2 * VIEW.t);
    setPitchNow(VIEW.from + (VIEW.to - VIEW.from) * e);
    if (c) centerOn(c.x, c.y);
  }
  const viewSettling = () => VIEW.t < 1;
  // Building: you move it. Raid: it follows the party and zooms out as they spread; a drag takes over for a few seconds.
  const fitScale = () => Math.min(cw / viewW(), ch / viewH());
  const buildScale = () => clamp(cw / 10.5, fitScale(), 44 * UIZ);   // 1.25: closer on a big screen (the dungeon was small in the middle of a monitor)
  let MAX_S = 72;   // 1.25: x UIZ (applyLayout)
  // free: a drag, the touchpad or the keys move it: a dungeon smaller than the view still moves a quarter of the view each way
  // (1.25, author: on a computer dragging did nothing; with the whole dungeon in view the camera stood in the middle)
  function clampCam(free) {
    const mw = viewW() * cam.s, mh = viewH() * cam.s, fx = free ? cw * 0.25 : 0, fy = free ? ch * 0.25 : 0;
    cam.ox = mw <= cw ? clamp(cam.ox, (mw - cw) / 2 - fx, (mw - cw) / 2 + fx) : clamp(cam.ox, -cw * 0.3, mw - cw * 0.7);
    cam.oy = mh <= ch ? clamp(cam.oy, (mh - ch) / 2 - fy, (mh - ch) / 2 + fy) : clamp(cam.oy, -ch * 0.3, mh - ch * 0.7);
  }
  function centerOnView(u, v) { cam.ox = u * cam.s - cw / 2; cam.oy = v * cam.s - ch / 2; clampCam(); }
  function centerOn(tx, ty) { centerOnView(vX(tx, ty), vY(tx, ty, 0)); }
  function zoomAt(ns, sx, sy) {
    const wx = (sx + cam.ox) / cam.s, wy = (sy + cam.oy) / cam.s;
    cam.s = clamp(ns, fitScale() * 0.95, MAX_S);
    cam.ox = wx * cam.s - sx; cam.oy = wy * cam.s - sy; clampCam();
  }
  // a point on the screen -> the spot of the floor under it (tiles)
  const toWorld = (sx, sy) => { const V = splitViews(), c = V ? V[splitSide(sx, sy)] : cam; return fromView((sx + c.ox) / c.s, (sy + c.oy) / c.s); };
  // The lens closes in on a tight formation, with extra vertical room for
  // silhouettes and the tutorial. The build camera has its own wider scale.
  const raidLens = () => Math.min(MAX_S, Math.max(59,buildScale()*1.60));
  function autoCam(rdt) {
    viewTick(rdt);
    if (!fl || fl.phase !== 'raid') { SPLIT.k = 0; SPLIT.want = false; SPLIT.c = null; return; }
    if (paused || trayIsOpen()) return;
    if (realNow < cam.manualUntil) { SPLIT.want = false; SPLIT.k = Math.max(0, SPLIT.k - rdt * 3); return; }   // a drag takes the camera: one screen
    const pts = alive().map(heroPos);
    if (fl.check && fl.check.it) pts.push({ x: fl.check.it.x + 0.5, y: fl.check.it.y + 0.5 });
    if (!pts.length) { pts.push({ x: fl.ent.x + 0.5, y: fl.ent.y + 0.5 }); }
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    pts.forEach(p => { const u = vX(p.x, p.y), v = vY(p.x, p.y, 0.5); x0 = Math.min(x0, u); y0 = Math.min(y0, v); x1 = Math.max(x1, u); y1 = Math.max(y1, v); });
    const bw = x1 - x0 + 3.8, bh = y1 - y0 + 3.7;
    // 1.04: with the tutorial coach at the top of the map the party is framed in the space below it (the door is at the top)
    const ins = coachInset, hc = ins + (ch - ins) / 2;
    const fit = Math.min(cw / bw, (ch - ins) / bh);
    const ts = clamp(fit, fitScale(), raidLens());
    const k = 1 - Math.exp(-rdt * 3.45);
    // Back away faster than we push in, to keep a sudden dash on screen.
    const zoom = 1 - Math.exp(-rdt * (ts < cam.s ? 4.8 : 2.45));
    const cx = (cam.ox + cw / 2) / cam.s, cy = (cam.oy + hc) / cam.s;
    const tx = (x0 + x1) / 2, ty = (y0 + y1) / 2;
    cam.s += (ts - cam.s) * zoom;
    const nx = cx + (tx - cx) * k, ny = cy + (ty - cy) * k;
    cam.ox = nx * cam.s - cw / 2; cam.oy = ny * cam.s - hc; clampCam();
    // the automatic camera keeps the dungeon in frame instead of showing the void around it
    const mw = viewW() * cam.s, mh = viewH() * cam.s, pad = cam.s * 0.6;
    if (mw > cw) cam.ox = clamp(cam.ox, -pad, mw - cw + pad);
    if (mh > ch) cam.oy = clamp(cam.oy, -pad - ins, mh - ch + pad);
    splitCam(rdt, Math.min(cw / bw, ch / bh));
  }
  // Split when the full party no longer fits at a readable scale. A
  // separate threshold for rejoining prevents chatter near the boundary.
  const SPLIT = { k: 0, want: false, ang: 0, c: null, gid: new Map(), polys: null, tg: [null, null], cams: [null, null] };
  const SPLIT_T = 24;
  const splitSide = (sx, sy) => ((sx - cw / 2) * Math.cos(SPLIT.ang) + (sy - ch / 2) * Math.sin(SPLIT.ang)) > 0 ? 1 : 0;
  function splitPolys(ang, full) {   // the screen cut in two: [the side away from the direction, the side towards it]
    const n = [Math.cos(ang), Math.sin(ang)], c = [cw / 2, ch / 2], R = full ? [[-OX, -OY], [FW - OX, -OY], [FW - OX, FH - OY], [-OX, FH - OY]] : [[0, 0], [cw, 0], [cw, ch], [0, ch]];   // 1.24 (B): full = the whole canvas (drawing), else the view (framing)
    const cut = sg => {
      const out = [];
      for (let i = 0; i < 4; i++) {
        const p = R[i], q = R[(i + 1) % 4], dp = sg * ((p[0] - c[0]) * n[0] + (p[1] - c[1]) * n[1]), dq = sg * ((q[0] - c[0]) * n[0] + (q[1] - c[1]) * n[1]);
        if (dp <= 0) out.push(p);
        if ((dp < 0 && dq > 0) || (dp > 0 && dq < 0)) { const t = dp / (dp - dq); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); }
      }
      return out;
    };
    return [cut(1), cut(-1)];
  }
  function polyCentroid(P) {
    let a = 0, x = 0, y = 0;
    for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length], f = p[0] * q[1] - q[0] * p[1]; a += f; x += (p[0] + q[0]) * f; y += (p[1] + q[1]) * f; }
    return Math.abs(a) < 1e-6 ? [cw / 2, ch / 2] : [x / (3 * a), y / (3 * a)];
  }
  function rayOut(P, o, d) {   // how far from o along d until the polygon's edge
    let best = 1e9;
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length], ex = q[0] - p[0], ey = q[1] - p[1], den = d[0] * ey - d[1] * ex;
      if (Math.abs(den) < 1e-9) continue;
      const t = ((p[0] - o[0]) * ey - (p[1] - o[1]) * ex) / den, u = ((p[0] - o[0]) * d[1] - (p[1] - o[1]) * d[0]) / den;
      if (t > 0 && u >= 0 && u <= 1) best = Math.min(best, t);
    }
    return best;
  }
  function splitCam(rdt, sMerge) {
    const crew = alive().filter(h => !h.gone);
    let want = S.split !== 0 && crew.length >= 2 && fitScale() < SPLIT_T && sMerge < SPLIT_T * (SPLIT.want ? 1.12 : 1);
    if (crew.length >= 2 && (want || SPLIT.k > 0)) {
      const P = crew.map(h => { const p = heroPos(h); return { x: vX(p.x, p.y), y: vY(p.x, p.y, 0.5), id: h.id }; });   // 1.07: in view units
      const mean = g => ({ x: g.reduce((s, p) => s + p.x, 0) / g.length, y: g.reduce((s, p) => s + p.y, 0) / g.length });
      const group = (a, b) => {   // two groups by k-means, a few rounds
        let ga = [], gb = [];
        for (let r = 0; r < 4; r++) {
          ga = []; gb = [];
          P.forEach(p => ((p.x - a.x) ** 2 + (p.y - a.y) ** 2 <= (p.x - b.x) ** 2 + (p.y - b.y) ** 2 ? ga : gb).push(p));
          if (!ga.length || !gb.length) break;
          a = mean(ga); b = mean(gb);
        }
        return [ga, gb];
      };
      let G = SPLIT.c ? group(SPLIT.c[0], SPLIT.c[1]) : null;
      if (!G || !G[0].length || !G[1].length) {   // the two heroes farthest apart start it
        let best = -1, a = P[0], b = P[1];
        P.forEach(p => P.forEach(q => { const d = (p.x - q.x) ** 2 + (p.y - q.y) ** 2; if (d > best) { best = d; a = p; b = q; } }));
        G = group({ x: a.x, y: a.y }, { x: b.x, y: b.y });
      }
      if (G[0].length && G[1].length) {
        const ca = mean(G[0]), cb = mean(G[1]);
        SPLIT.c = [ca, cb]; SPLIT.gid = new Map(); G[0].forEach(p => SPLIT.gid.set(p.id, 0)); G[1].forEach(p => SPLIT.gid.set(p.id, 1));
        const box = G.map(g => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; g.forEach(p => { x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x); y1 = Math.max(y1, p.y); }); return [x0, y0, x1, y1]; });
        if (fl.check && fl.check.it) {   // the trap of a running check belongs on the screen of the group it is closest to
          const t = { x: vX(fl.check.it.x + 0.5, fl.check.it.y + 0.5), y: vY(fl.check.it.x + 0.5, fl.check.it.y + 0.5, 0.5) }, i = (t.x - ca.x) ** 2 + (t.y - ca.y) ** 2 <= (t.x - cb.x) ** 2 + (t.y - cb.y) ** 2 ? 0 : 1, B = box[i];
          box[i] = [Math.min(B[0], t.x), Math.min(B[1], t.y), Math.max(B[2], t.x), Math.max(B[3], t.y)];
        }
        const ta = Math.atan2(cb.y - ca.y, cb.x - ca.x);
        if (SPLIT.k <= 0) SPLIT.ang = ta;
        else { let d = ta - SPLIT.ang; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; SPLIT.ang += clamp(d, -2.4 * rdt, 2.4 * rdt); }
        SPLIT.polys = splitPolys(SPLIT.ang); SPLIT.fullPolys = splitPolys(SPLIT.ang, true);   // 1.24 (B): the halves go on under the HUD
        const m = 1.55, fit = [0, 1].map(i => {
          const B = box[i], P2 = SPLIT.polys[i], o = polyCentroid(P2);
          const ex = Math.min(rayOut(P2, o, [1, 0]), rayOut(P2, o, [-1, 0])), ey = Math.min(rayOut(P2, o, [0, 1]), rayOut(P2, o, [0, -1]));
          return { o, cx: (B[0] + B[2]) / 2, cy: (B[1] + B[3]) / 2, s: 0.9 * Math.min(ex / ((B[2] - B[0]) / 2 + m), ey / ((B[3] - B[1]) / 2 + m)) };
        });
        const s = clamp(Math.min(fit[0].s, fit[1].s), fitScale(), raidLens()), kk = 1 - Math.exp(-rdt * 3);
        fit.forEach((f, i) => {
          const tg = { s, wx: f.cx, wy: f.cy, ax: f.o[0], ay: f.o[1] };
          const cur = SPLIT.k <= 0 || !SPLIT.cams[i] ? { s: cam.s, wx: (f.o[0] + cam.ox) / cam.s, wy: (f.o[1] + cam.oy) / cam.s, ax: f.o[0], ay: f.o[1] } : SPLIT.cams[i];
          SPLIT.cams[i] = { s: cur.s + (tg.s - cur.s) * kk, wx: cur.wx + (tg.wx - cur.wx) * kk, wy: cur.wy + (tg.wy - cur.wy) * kk, ax: cur.ax + (tg.ax - cur.ax) * kk, ay: cur.ay + (tg.ay - cur.ay) * kk };
        });
      } else want = false;
    } else want = false;
    SPLIT.want = want;
    SPLIT.k = clamp(SPLIT.k + (want ? 1 : -1) * rdt * 2, 0, 1);
    if (SPLIT.k <= 0) { SPLIT.c = null; SPLIT.cams = [null, null]; }
  }
  // the camera(s) to draw with: null = one screen; else for each half its outline and a camera blended in from the main one
  function splitViews() {
    if (!(SPLIT.k > 0.01) || !SPLIT.polys || !SPLIT.cams[0] || !SPLIT.cams[1]) return null;
    const e = SPLIT.k * SPLIT.k * (3 - 2 * SPLIT.k);
    return [0, 1].map(i => {
      const c = SPLIT.cams[i], mx = (c.ax + cam.ox) / cam.s, my = (c.ay + cam.oy) / cam.s;   // where the main camera has this half's anchor
      const s = cam.s + (c.s - cam.s) * e, wx = mx + (c.wx - mx) * e, wy = my + (c.wy - my) * e;
      return { poly: (SPLIT.fullPolys || SPLIT.polys)[i], s, ox: wx * s - c.ax, oy: wy * s - c.ay, e };   // 1.24 (B): drawn over the whole canvas
    });
  }
  // a hero's place on the screen (in a split screen: in the half of his group)
  function heroScreen(h) {
    const p = heroPos(h), V = splitViews(), c = V ? V[SPLIT.gid.get(h.id) || 0] : cam;
    return { x: vX(p.x, p.y) * c.s - c.ox, y: vY(p.x, p.y, 0.6) * c.s - c.oy };
  }
  // 1.25 (author: the prototype on a phone, a tablet and a computer): the screen decides the layout. --ui (the short side / 600,
  // 1 to 1,3 in steps of 0,05) makes the interface bigger on a tablet or a monitor (CSS zoom on the HUD, the tray, the buttons and the
  // cards; the canvas draws its panels that much bigger too). html.wide: wider than tall and taller than a phone held sideways (more
  // than 560 px): the build in a panel on the right, the HUD in the top left corner over the map (a phone sideways keeps the 1.24
  // column). html.mouse: a mouse is the pointer (a touch takes it away again): hover tips and the texts say click.
  let ZOOM_OK = true; try { ZOOM_OK = !window.CSS || CSS.supports('zoom', '2'); } catch (e) {}   // a browser without CSS zoom (Firefox before 126) keeps the phone's size
  function applyLayout() {
    const w = innerWidth, h = innerHeight, de = document.documentElement;
    const z = ZOOM_OK ? clamp(Math.round(Math.min(w, h) / 600 * 20) / 20, 1, 1.3) : 1, wide = w >= h * 1.1 && h > 560;
    if (z !== UIZ || de.style.getPropertyValue('--ui') === '') { UIZ = z; MAX_S = 72 * z; de.style.setProperty('--ui', String(z)); }
    de.classList.toggle('big', z > 1); de.classList.toggle('wide', wide);
  }
  try { if (matchMedia('(hover: hover) and (pointer: fine)').matches) document.documentElement.classList.add('mouse'); } catch (e) {}
  ['pointerdown', 'pointermove'].forEach(ev => window.addEventListener(ev, e => {
    const m = e.pointerType === 'mouse'; if (ev === 'pointermove' && !m) return;
    if (m !== document.documentElement.classList.contains('mouse')) document.documentElement.classList.toggle('mouse', m);
  }, { capture: true, passive: true }));
  applyLayout();
  function resize() {
    applyLayout();
    const base = Math.max(1, Math.min(2, window.devicePixelRatio || 1));   // 1.03: at most 2x (3x is 2,25 times the pixels for little to see)
    const rect = stage.getBoundingClientRect();
    const had = cw > 0, cx = had ? (cam.ox + cw / 2) / cam.s : 0, cy = had ? (cam.oy + ch / 2) / cam.s : 0;
    cw = Math.max(60, Math.floor(rect.width)); ch = Math.max(60, Math.floor(rect.height));
    // 1.08: folding and unfolding the tray never makes the canvas anew (a new one is blank until drawn, and costs); ch is only how
    // much of the map shows. 1.24 (B, no frame): the canvas is the whole screen, the HUD and the tray stand on it; the camera
    // frames the dungeon in the free part (#stage), which starts at OX, OY.
    const de = document.documentElement;
    FW = Math.max(cw, de.clientWidth || innerWidth); FH = Math.max(ch, de.clientHeight || innerHeight); OX = Math.round(rect.left); OY = Math.round(rect.top);
    GFX.scale = gfxScaleFor(base); DPR = base * GFX.scale;   // 1.28.0: graphics level 2 on a big canvas: fewer pixels (the page's size and every tap stay in CSS pixels)
    const W = Math.round(FW * DPR), H = Math.round(FH * DPR); FP.wake = true; kick();   // 1.24 (C): a new size is drawn at once
    if (cv.width !== W || cv.height !== H) {
      FP.due = 0; // the backing bitmap is now empty, paint on the very next refresh
      cv.width = W; cv.height = H;
    }
    if (cv.style.width !== FW + 'px') cv.style.width = FW + 'px';
    if (cv.style.height !== FH + 'px') cv.style.height = FH + 'px';
    if (had) { cam.s = clamp(cam.s, fitScale() * 0.95, MAX_S); centerOnView(cx, cy); }
  }

