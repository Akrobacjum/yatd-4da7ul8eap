  const LOCK = ydPixelMarkup('lock','lock');
  $('#btn-settings').prepend(ydPixelIcon('gear'));
  $('#btn-undo').prepend(ydPixelIcon('undo'));
  $('#h-heart').prepend(ydPixelIcon('heart'));
  let tab = 'traps';
  try { tab = localStorage.getItem('yatd-tab') || 'traps'; } catch (e) {}
  if (!TABS.some(t => t.id === tab)) tab = 'traps';
  // Small preferences of this browser: which panels are open, and the speed button.
  const UI = (() => { const d = { hintOpen: false, trayBuild: true, speed: 1 }; try { return Object.assign(d, JSON.parse(localStorage.getItem('yatd12-ui') || '{}')); } catch (e) { return d; } })();
  function saveUI() { try { localStorage.setItem('yatd12-ui', JSON.stringify(UI)); } catch (e) {} }
  // 1.03: every further loot of the same kind already lying in the dungeon makes the next one 25% dearer (author's run: 223
  // Relikwie at 10 each). Loot the heroes dropped does not count; what you paid comes back when you take it off.
  const LOOT_STEP = 1.15;   // 1.26: 1,25 -> 1,15 (greed builds were the weakest)
  const lootCount = t => { let n = 0; if (fl) fl.items.forEach(it => { if (it.type === t && !it.dropped) n++; }); return n; };
  const costOf = t => MODES[t] ? 0 : TOOLS[t] ? toolCost(t) : BUILDINGS[t] ? Math.ceil(ITEMS[t].cost * mods.buildingCost) : LOOT_KIND[t] ? Math.ceil(ITEMS[t].cost * Math.pow(LOOT_STEP, lootCount(t)) - 1e-9) : ITEMS[t].cost;
  const upgCost = it => Math.ceil(ITEMS[it.type].cost * UPG_COST[(it.lvl || 1) + 1] * (1 - (mods.upgDisc || 0)));   // 1.26 Kuźnia ciemności
  // v14.1: the tray is one row scrolled sideways; each tab remembers where it was scrolled to
  const trayScroll = {}; let trayTab = null;

  const isOpenT = t => !!run && run.unlocked.has(t);
  // 1.14 (author: subcategories in the build bar, side by side like the tabs): the sub of each tab with subs (TABS[].subs),
  // remembered in this browser; a row of sub-tabs under the tabs shows only when at least two of the tab's subs have something
  // this stage brings (else all of the tab, as before). The row keeps its height on every tab, so the map does not jump.
  let subOf = {};
  try { subOf = JSON.parse(localStorage.getItem('yatd-sub') || '{}') || {}; } catch (e) {}
  const subsOn = tb => (tb.subs || []).filter(s => s.items.some(t => onbOk(t)));
  // 1.15.1 (author: the sub-tabs did not show in the first run, so there was nothing to switch): a tab with sub-tabs always shows
  // them; one with nothing of this stage of learning yet is dimmed with a lock and says in which run it comes (subStage)
  const curSub = tb => { const on = subsOn(tb); return !on.length ? null : on.find(s => s.id === subOf[tb.id]) || on[0]; };
  const subStage = s => Math.min(...s.items.map(t => ONB_ITEM[t] || 1));
  const subWhen = s => run && run.onbW ? L('od fali ' + ONB_WAVE[subStage(s)], 'from wave ' + ONB_WAVE[subStage(s)]) : L('od ' + subStage(s) + '. runu', 'from run ' + subStage(s));   // 1.24 (B): the first run opens it with a wave
  function pickTab(id, t) {   // to a tab, and to the sub that holds t (the guide points at a tile)
    tab = id; const tb = TABS.find(x => x.id === id), s = tb && t && (tb.subs || []).find(x => x.items.includes(t));
    if (s) subOf[id] = s.id; updateTray();
  }
  // Shift only the horizontal strip, and only on a fresh selection.
  // Refreshes from changing essence must never fight manual scrolling.
  function revealBuildTile(tray,b){
    const bounds=tray.getBoundingClientRect(),tile=b.getBoundingClientRect(),pad=9;
    if(tile.right>bounds.right-pad||tile.left<bounds.left+pad)
      tray.scrollLeft+=Math.round((tile.left+tile.right-bounds.left-bounds.right)/2);
  }
  function trayFade() { const t = $('#tray'); t.classList.toggle('fade-l', t.scrollLeft > 4); t.classList.toggle('fade-r', t.scrollLeft + t.clientWidth < t.scrollWidth - 4); }
  function updateTray() {
    const tray = $('#tray'), tabs = $('#tabs');
    if (!tray.dataset.scrollHook) { tray.dataset.scrollHook = '1'; tray.addEventListener('scroll', () => { if (trayTab) trayScroll[trayTab] = tray.scrollLeft; trayFade(); }, { passive: true }); }
    if (!tabs.children.length) {
      TABS.forEach(tb => {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'tab'; b.id = 'tab-' + tb.id; b.setAttribute('role', 'tab'); b.textContent = tb.label;
        if(tb.id==='deck')ydDeckTab(b);
        b.addEventListener('click', () => {
          if (b.classList.contains('off')) { nope(b, ''); note(tb.label + ': ' + subWhen(tb) + '.'); return; }   // 1.27.1: a tab of a later stage stays in its place, locked
          if (trayTab) trayScroll[trayTab] = tray.scrollLeft; tab = tb.id; try { localStorage.setItem('yatd-tab', tab); } catch (e) {} updateTray();
          if (tb.id === 'dungeon' && run) { const fl2 = Object.keys(FAMILIES).filter(f => run.famLv && run.famLv[f]); setHint(L('Loch: kopanie, przejścia, komnaty i klimat pokoi. Rodziny: ', 'Dungeon: digging, passages, lairs and room moods. Families: ') + (fl2.length ? fl2.map(f => FAMILIES[f].name + ' ' + run.famLv[f]).join(', ') : L('żadna nie ma jeszcze poziomu', 'none has a level yet')) + '.'); }   // 1.26
          if (tb.id === 'deck' && run) setHint(L('Talia: ' + deckUsed() + ' z ' + run.deckSize + ' kart. ', 'Deck: ' + deckUsed() + ' of ' + run.deckSize + ' cards. ')+ydInspectHint()+L(' Między falami przeciągnij na Sklep, by sprzedać.', ' Between waves, drag onto Shop to sell.'));
        });
        tabs.appendChild(b);
      });
      ITEM_ORDER.forEach(t => {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'item' + (TOOLS[t] ? ' tool' : ''); b.id = 'item-' + t;
        if (ART.has(t)) { b.classList.add('art'); b.innerHTML = '<span class="scene"><img alt="" draggable="false"><span class="cost"></span></span><span class="nm"></span><span class="sl"></span>'; }   // 1.26: a painted scene (its picture comes when the tile is first shown)
        else b.innerHTML = '<span class="top">' + ydPixelMarkup('hammer','ic') + '<span class="cost"></span></span><span class="nm"></span><span class="sl"></span>';
        b.querySelector('.nm').textContent = ITEMS[t].name;
        { const tn = ART.tintOf && ART.tintOf(t); if (tn) { b.style.setProperty('--fam', tn[1]); b.classList.add('fam'); } }   // 1.27.1: the family colour on the tile
        if (ITEMS[t].name.length >= 9) b.classList.add('longnm');
        b.querySelector('.sl').textContent = ITEMS[t].tag;
        if (LOOT_COLOR[t]) b.querySelector('.sl').style.color = LOOT_COLOR[t];
        else if (ROOMTYPES[t]) b.querySelector('.sl').style.color = RT_INFO[ROOMTYPES[t]].color;
        else if (KINDS[t]) b.querySelector('.sl').style.color = KIND_INFO[KINDS[t]].color;   // 1.15
        ydKeepReading(b,()=>tipFor===t&&b.classList.contains('holding'));
        b.addEventListener('pointerdown', e => {   // Prototype 1.0: hold a tile to read what it does
          if (e.button > 0) return;
          try{b.setPointerCapture(e.pointerId)}catch(_){}
          hideTip(); tipEat = false; tipAt = [e.clientX, e.clientY];
          tipTimer = setTimeout(() => { tipTimer = 0; tipEat = true; showTip(t, b); }, 380);
        });
        b.addEventListener('pointermove', e => {
          if(e.isPrimary&&e.buttons&&(tipTimer||tipFor===t)&&Math.hypot(e.clientX-tipAt[0],e.clientY-tipAt[1])>ydReadSlop(e,tipFor===t)){
            tipEat=true;hideTip();
          }
        });
        ['pointerup', 'pointercancel', 'pointerleave','lostpointercapture'].forEach(ev => b.addEventListener(ev, e => { if (ev === 'pointerup' && e.button === 2) return; if (tipTimer || tipFor) hideTip(); }));
        // 1.25: with a mouse the tip comes when the pointer rests on the tile, and a right click shows it at once
        ydHoverTile(b,t);
        b.addEventListener('contextmenu', e => { e.preventDefault(); if (tipFor === t || (e.pointerType && e.pointerType !== 'mouse')) return; clearTimeout(tipTimer); tipTimer = 0; showTip(t, b, 'hover'); });   // 1.27.2: a phone's long press also fires contextmenu: the tip played its animation twice
        b.addEventListener('click', () => {
          if (tipEat) { tipEat = false; return; }   // the end of a hold is not a tap
          if (!fl || !run || (fl.phase !== 'build' && fl.phase !== 'raid')) return;
          if (MODES[t]) {
            if (!editing()) { nope(b, L('najpierw pauza', 'pause first')); return; }
            selected = selected === t ? null : t; movingKey = null; movingObj = null; updateTray();
            if(selected===t)revealBuildTile(tray,b);
            return;
          }
          if (!isOpenT(t)) { nope(b, KINDS[t] && run.unlocked.has(t) ? L('brak rodziny', 'no family yet') : L('zablokowane', 'locked')); return; }
          if (fl.essence < costOf(t)) { nope(b, L('za mało Esencji', 'need Essence')); return; }
          selected = selected === t ? null : t; movingKey = null; movingObj = null;   // choosing from the tray puts down what was in hand
          updateTray();
          if(selected===t)revealBuildTile(tray,b);
        });
        tray.appendChild(b);
      });
    }
    // 1.12: what a later run brings is not in the tray at all (a tab with nothing in it yet is gone too)
    const tabOn = tb => !tb.items.length || tb.items.some(t => onbOk(t));
    if (!tabOn(TABS.find(tb => tb.id === tab) || TABS[0])) tab = 'traps';
    const cur = TABS.find(tb => tb.id === tab) || TABS[0];
    // 1.27.1 (author: in the tutorial the Obiekty tab vanished): a tab with nothing of this stage yet stays, dimmed with a lock, like the sub-tabs
    TABS.forEach(tb => { const tbb = $('#tab-' + tb.id), on = tabOn(tb); tbb.hidden = false; tbb.classList.toggle('off', !on); tbb.setAttribute('aria-disabled', String(!on)); tbb.title = on ? '' : tb.label + ': ' + subWhen(tb); tbb.setAttribute('aria-selected', String(tb === cur)); });
    const cs = curSub(cur), sb = $('#subs'), view = cur.id + (cs ? '/' + cs.id : '');
    sb.classList.toggle('none', !cs || subsOn(cur).length<2);
    if (cs && sb.dataset.tab !== cur.id) {
      sb.dataset.tab = cur.id; sb.innerHTML = '';
      cur.subs.forEach(s => {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'sub'; b.id = 'sub-' + s.id; b.dataset.sub = s.id; b.innerHTML = '<span class="sl"></span>' + LOCK; b.querySelector('.sl').textContent = s.label;
        b.addEventListener('click', () => {
          if (b.classList.contains('off')) { nope(b, s.label + ': ' + subWhen(s)); return; }   // 1.15.1: not in this stage yet (1.24 B: a wave of the first run)
          if (trayTab) trayScroll[trayTab] = tray.scrollLeft;
          subOf[cur.id] = s.id; try { localStorage.setItem('yatd-sub', JSON.stringify(subOf)); } catch (e) {}
          updateTray();
        });
        sb.appendChild(b);
      });
    }
    if (cs) sb.querySelectorAll('.sub').forEach(b => { const s = cur.subs.find(q => q.id === b.dataset.sub), on = subsOn(cur).includes(s); b.hidden = false; b.classList.toggle('off', !on); b.setAttribute('aria-disabled', String(!on)); b.title = on ? '' : s.label + ': ' + subWhen(s); b.setAttribute('aria-pressed', String(b.dataset.sub === cs.id)); });
    let shown = 0;
    ITEM_ORDER.forEach(t => {
      const b = $('#item-' + t);
      b.hidden = !cur.items.includes(t) || !onbOk(t) || (cs && !cs.items.includes(t));
      if (!b.hidden) { b.style.setProperty('--d', String(Math.min(9, shown++))); if (b.classList.contains('art') && !b.dataset.art) { b.dataset.art = '1'; b.querySelector('.scene img').src = ART.tile(t); } }
      const cst = b.querySelector('.cost');
      cst.textContent = MODES[t] ? '' : String(costOf(t)); cst.classList.toggle('nocost', !!MODES[t]);
      const locked = !run || !isOpenT(t);
      const playable = fl && (fl.phase === 'build' || fl.phase === 'raid');
      const off = locked || !playable || fl.essence < costOf(t);
      if (off && selected === t) selected = null;
      b.classList.toggle('off', off);
      b.setAttribute('aria-pressed', String(selected === t));
      b.setAttribute('aria-label', ITEMS[t].name + ' ' + ITEMS[t].tag + L(', koszt ', ', costs ') + costOf(t) + L(' Esencji', ' Essence') + (locked ? L(', zablokowane', ', locked') : ''));
      const lk = b.querySelector('.lock');
      if (locked && !lk) b.insertAdjacentHTML('beforeend', LOCK);
      if (!locked && lk) lk.remove();
    });
    renderDeckTiles(cur.id === 'deck' && !!run);
    { let n = 0; tray.querySelectorAll('.item').forEach(b => { if (!b.hidden && n < 10) b.dataset.k = String(++n % 10); else delete b.dataset.k; }); }   // 1.25: the number keys 1-9 and 0 take these tiles
    if (trayTab !== view) { trayTab = view; tray.scrollLeft = trayScroll[view] || 0; tray.classList.remove('deal'); void tray.offsetWidth; tray.classList.add('deal'); clearTimeout(updateTray.dealT); updateTray.dealT = setTimeout(() => tray.classList.remove('deal'), 700); }   // 1.09: a new tab deals its tiles in
    trayFade();
    if (fl && fl.phase === 'build') updateAction();
  }
  // Prototype 1.0: what a tile does shows while you hold it (the description no longer sits under the map for good)
  let tipTimer = 0, tipFor = null, tipEat = false, tipAt = [0, 0];
  function ydInspectHint(){
    return ydTouchTips()?L('Przytrzymaj kartę, by przeczytać opis.','Hold a card to read it.'):L('Najedź na kartę, by przeczytać opis.','Hover over a card to read it.');
  }
  function ydHoverTile(b,t){
    ydHoverTip(b,()=>{
      if(tipTimer||tipFor)return null;
      showTip(t,b,'hover');
      return $('#tip');
    },()=>{if(tipFor===t)hideTip()});
  }
  function showTip(t, b, how) {
    if (tipFor === t && !$('#tip').hidden) return;   // 1.27.2: already up, do not play it again
    const box = $('#tip'), I = ITEMS[t]; box.innerHTML = '';
    const h = el('div', 'th'); h.appendChild(el('b', null, I.name)); if (!MODES[t]) { if (!I.guild) h.appendChild(el('span', null, costOf(t) + L(' Esencji', ' Essence'))); const pic = ydProjectIcon(t); pic.setAttribute('aria-hidden', 'true'); h.prepend(pic); } box.appendChild(h);   // 0.37.0: the picture of the element, as on its tile
    if (I.tag) box.appendChild(el('div', 'tg', I.tag));
    if (tagChips(t).length) box.appendChild(tagRow(t, true));   // 1.24 (B, P1-4) Rani / Straszy; 1.27.6: place, reach, family
    box.appendChild(el('p', null, I.desc));
    { const row = ydReactRow(t); if (row) box.appendChild(row); }
    // 1.27 (UI/UX, author: details in small print): numbers and exceptions (I.more), the family, the loot price step
    { const fine = [];
      if (I.more) fine.push(I.more);
      const family=FAMILY_OF[t],level=famLv(t);
      if(level && FAMILIES[family]){
        const scale=ydRunePower(t),power=ydBindingPercent(.08*scale);
        const effect=power+(family==='treasure'?L(' chciwości',' greed'):L(' mocy',' power'));
        const recovery=I.cd?' · −'+ydBindingNumber(4*scale)+L('% odnowy','% cooldown'):'';
        fine.push(FAMILIES[family].glyph+' '+FAMILIES[family].name+L(' · poz. ',' · lv. ')+level+' · '+effect+recovery+'.');
      }
      if (LOOT_KIND[t]) { const n = lootCount(t); fine.push(L('Każdy kolejny taki łup jest o 15% droższy' + (n ? ' (w lochu już: ' + n + ')' : '') + '.', 'Each extra one costs 15% more' + (n ? ' (placed: ' + n + ')' : '') + '.')); }
      if (fine.length) box.appendChild(el('div', 'fine', fine.join(' '))); }


    box.hidden = false; box.style.animation = 'none'; void box.offsetWidth; box.style.animation = '';
    // 1.25: zoomed on a big screen, so its place is given in its own (unzoomed) pixels; in the side panel it stands left of the panel, level with the tile
    const z = UIZ, side = document.documentElement.classList.contains('wide');
    box.classList.toggle('side', side); box.style.top = ''; box.style.right = ''; box.style.bottom = '';
    box.style.left='';box.style.width='';box.style.transform='';box.style.transformOrigin='';
    box.classList.remove('yd-narrow','yd-compact');delete box.dataset.side;
    const tech = b.classList.contains('tech-node');
    box.classList.toggle('tech-tip', tech);
    if (ydTouchTips()) ydPlaceTouchTip(box,b,z);
    else if (tech) {
      const r = b.getBoundingClientRect(), h = box.offsetHeight * z;
      const y = r.top >= h + 14 || r.top > innerHeight - r.bottom ? r.top - h - 9 : r.bottom + 9;
      box.style.top = (Math.max(6, Math.min(innerHeight - h - 6, y)) / z) + 'px';
    }
    else if (side) { const dr = $('#drawer').getBoundingClientRect(), br = b.getBoundingClientRect(); box.style.right = ((innerWidth - dr.left + 10) / z).toFixed(1) + 'px'; box.style.top = (Math.max(8, Math.min(br.top, innerHeight - box.offsetHeight * z - 8)) / z).toFixed(1) + 'px'; }
    else {
      // A long monster description may need some of the tab row in landscape.
      const aboveDrawer = innerHeight - $('#drawer').getBoundingClientRect().top + 6;
      box.style.bottom = (Math.max(6, Math.min(aboveDrawer, innerHeight - box.offsetHeight * z - 6)) / z).toFixed(1) + 'px';
    }
    tipFor = t; if (how !== 'hover') b.classList.add('holding');
    if (!tech) tutFlags.tipN = (tutFlags.tipN || 0) + 1;   // 1.24 (B): the guide's 'hold' step (1.25: a hover or a right click counts)
    if (how !== 'hover') buzz(12);
  }
  const effWords = t => (HURTS(t) ? [L('Rani', 'Hurts')] : []).concat(SCARES(t) ? [L('Straszy', 'Scares')] : []);   // 1.24 (B, P1-4)
  // 1.27.6 (author: more tags in the descriptions): where it goes, how far it reaches, its family, beside Rani / Straszy
  const TAG_REACH = { far: ['archer', 'arrows', 'eyes', 'portrait', 'mirror', 'bolt', 'frostbreath', 'boulder'],
    area: ['bellkeeper', 'web', 'bones', 'miasma', 'oilslick', 'flood', 'musicbox', 'bell', 'powder', 'shaman', 'lich', 'siren', 'coffin', 'fire', 'pendulum', 'creak', 'weepdoll', 'stormjar', 'mourner', 'mara', 'hoarder'],
    tile: ['alarmplate', 'returngate', 'spikes', 'trapdoor', 'cage', 'snare', 'bait', 'gate', 'tar', 'falsedoor', 'knobless', 'pushfloor', 'junkheap'] };
  const reachOf = t => TAG_REACH.far.includes(t) ? 'far' : TAG_REACH.area.includes(t) ? 'area' : TAG_REACH.tile.includes(t) ? 'tile' : MONSTERS[t] || t === 'mimic' ? 'near' : null;
  function tagChips(t, tip = false) {   // [[text, class]]: Rani / Straszy, then the place, the reach, the family
    const I = ITEMS[t], out = effWords(t).map(w => [w, w === L('Rani', 'Hurts') ? 'hurt' : 'scare']); if (!I) return out;
    const place = MONSTERS[t] ? L('Potwór', 'Monster') : BUILDINGS[t] || t === 'crate' ? L('Obiekt', 'Object') : LOOT_KIND[t] || t === 'bait' ? L('Łup', 'Loot') : ({ floor: L('Podłoga', 'Floor'), wall: L('Ściana', 'Wall'), door: L('Drzwi', 'Door'), object: L('Na meblu', 'On furniture') })[I.slot];
    if (place) out.push([place, 'place']);
    // Only the shared hold popup shows the monster's normal movement.
    if (tip && MONSTERS[t]) {
      const motion = YD_HUNTER[t] ? L('Pościg', 'Pursuit') : YD_PATROL[t] || DRIFT[t] ? 'Patrol' : L('Posterunek', 'Guard');
      out.push([motion, 'reach yd-motion']);
    }
    const r = reachOf(t); if (r) out.push([({ near: L('Zwarcie', 'Melee'), far: L('Dystans', 'Ranged'), area: L('Obszar', 'Area'), tile: L('Jedno pole', 'One tile') })[r], 'reach']);
    const f = FAMILY_OF[t] && FAMILIES[FAMILY_OF[t]]; if (f) { out.push([f.glyph + ' ' + f.name, 'fam']); out[out.length - 1].push(f.color); }
    return out;
  }
  const tagRow = (t, tip = false) => { const r = el('div', 'tlb'); tagChips(t, tip).forEach(([w, c, col]) => { const s = el('span', c, w); if (col) s.style.setProperty('--fam', col); r.appendChild(s); }); return r; };
  function hideTip() {
    clearTimeout(tipTimer); tipTimer = 0;
    if (tipFor) { const b = $('#item-' + tipFor); if (b) b.classList.remove('holding'); tipFor = null; }
    $('#tip').hidden = true;
  }
  // The deck tab: one tile per slot, filled or empty. Rebuilt only when the deck changes.
  const trayDnD = { tray: true, blocked: () => modalOpen, slots: () => [...$('#tray').querySelectorAll('.dslot[data-ck]')], done: () => { $('#tray').dataset.deck = ''; updateTray(); } };   // 1.27.8
  function renderDeckTiles(show) {
    const tray = $('#tray'), k = show ? run.deck.join(',') + '|' + (run.fused || []).join(',') + '|' + run.deckSize + '|' + JSON.stringify(run.stacks || {}) + '|' + (run.stash || []).join(',') + '|' + (run.freePicks || 0) + '|' + (run.heartPicks || []).length + '|' + (fl ? fl.phase : '') + '|' + JSON.stringify(run.famLv || {}) : '';
    if (tray.dataset.deck === k) return;
    tray.dataset.deck = k;
    tray.querySelector('.yd-rack')?.remove();
    $('#subs .yd-hand-actions')?.remove();
    tray.classList.toggle('yd-hand',show);
    if (!show) return;
    const rack=el('div','yd-rack'),buttons=el('div','yd-hand-actions');
    const slots=el('div','slots'),hand=el('div','hand-zone'),stash=el('div','stash-zone');
    const raidNow = !!(fl && fl.phase === 'raid');   // v14: during a wave the shop and the stash are out of reach and out of sight
    if (!raidNow) { const b = document.createElement('button'), build = fl && fl.phase === 'build';   // the shop tile: back to the shop screen while building
      const hp = (run.heartPicks || []).length;
      b.type = 'button'; b.className = 'yd-key shoptile' + ((run.freePicks > 0 || hp) && build ? ' gift' : '') + (hp && build ? ' heartgift' : ''); b.id = 'tile-shop';
      b.innerHTML = '<span class="dtag"></span><span class="dnm">' + L('Sklep', 'Shop') + '</span>';
      b.querySelector('.dtag').textContent = !build ? L('między falami', 'between waves') : hp ? L('♥ Dar Gloomhearta', "♥ Gloomheart's Gift") + (run.freePicks > 0 ? ' + ' + run.freePicks : '') : run.freePicks > 0 ? L('gratis: ', 'free: ') + run.freePicks : L('wróć do sklepu', 'back to shop');
      b.disabled = !build; b.addEventListener('click', () => { if (!modalOpen && build) openModal({ type: 'shop' }); });
      buttons.appendChild(b); }
    { // 1.27.1 (author): the families' levels (what the Family Runes do) are one tap away in the Deck tab
      const lv = run.famLv || {}, tot = Object.keys(FAMILIES).reduce((s, f) => s + Math.min(RUNE_MAX, lv[f] || 0), 0), b = document.createElement('button');
      b.type = 'button'; b.className = 'yd-key famtile'; b.id = 'tile-families';
      b.innerHTML = '<span class="dtag"></span><span class="dnm">' + L('Rodziny', 'Families') + '</span>';
      b.querySelector('.dtag').textContent = tot ? L('runy: ', 'runes: ') + tot : L('bez run', 'no runes');
      b.addEventListener('click', () => { if (!modalOpen && run) { const un = fl && fl.phase === 'raid' && !paused; if (un) setPaused(true); openModal({ type: 'families', unpause: un }); } });
      buttons.appendChild(b); }
    // 1.27.5 (brief B): the ordinary cards in the deck's slots, then the Heart's Gift cards (no slots) in their own row
    const ordI = run.deck.map((id, i) => i).filter(i => !isGift(run.deck[i])), giftI = run.deck.map((id, i) => i).filter(i => isGift(run.deck[i]));
    for (let s = 0; s < Math.max(run.deckSize, ordI.length) + giftI.length; s++) {
      const gift = s >= Math.max(run.deckSize, ordI.length), i = gift ? giftI[s - Math.max(run.deckSize, ordI.length)] : ordI[s] != null ? ordI[s] : -1;
      const u = i >= 0 ? UPG[run.deck[i]] : null, b = document.createElement('button');
      b.type = 'button'; b.className = 'item dslot ' + (u ? 'rar-' + u.rar : 'empty') + (u && isFused(u.id) ? ' fused' : '') + (gift ? ' giftcard' : '');   // 1.24: ★
      if (u) {
        b.innerHTML = '<span class="dtag"></span><span class="dnm"></span>';
        { const ca = ART.cardImg(u.id,false,true,isFused(u.id)); if (ca) { b.prepend(ca); b.classList.add('hasart'); } }   // 1.26: the card's picture on its tile
        b.querySelector('.dtag').textContent = gift ? L('♥ Gloomheart', '♥ Gloomheart') : u.grows ? L('rośnie: ', 'grows: ') + (run.stacks[u.id] || 0) : u.tag; b.querySelector('.dnm').textContent = cardName(u.id);
        b.setAttribute('aria-label', u.name + ', ' + RAR_NAME[u.rar] + L(' karta. ', ' card. ') + u.text);
        if (u.id === 'copyist' || u.id === 'soulmirror') { const t = copyTarget(u.id); b.querySelector('.dtag').textContent = t ? L('kopiuje: ', 'copies: ') + cardName(t) : L('nic nie kopiuje', 'copies nothing'); }   // 1.27.8: what it copies, right on the tile
        cardGestures(b, 'd', i, trayDnD);   // drag to move, hold to inspect
      } else { b.innerHTML = '<span class="dnm">' + L('wolne miejsce', 'free slot') + '</span>'; b.disabled = true; b.dataset.ck = 'd'; b.dataset.ci = -1; }   // 1.27.8: a drop target
      ydDeckSlot(hand,b,u);
    }
    if (!raidNow) for (let i = 0; i < stashCap(); i++) {   // the stash: inactive cards waiting for their turn (hidden during a wave)
      const u = UPG[(run.stash || [])[i]], b = document.createElement('button');
      b.type = 'button'; b.className = 'item dslot stash ' + (u ? 'rar-' + u.rar : 'empty');
      b.innerHTML = '<span class="dtag"></span><span class="dnm"></span>';
      b.querySelector('.dtag').textContent = L('schowek', 'stash'); b.querySelector('.dnm').textContent = u ? cardName(u.id) : L('pusto', 'empty');   // 1.24: ★
      if (u) { cardGestures(b, 's', i, trayDnD); } else { b.disabled = true; b.dataset.ck = 's'; b.dataset.ci = -1; }   // 1.27.8
      ydDeckSlot(stash,b,u);
    }
    slots.append(hand);
    if(!raidNow)slots.append(stash);
    // The shop and the families sit on the rail that carries the subcategories in the other tabs.
    $('#subs').append(buttons);
    rack.append(slots);tray.append(rack);
    ydArrangeHand(tray,hand,stash,slots,raidNow);
  }
  // The slot order also determines which card Copyist sees.
  function moveCard(fk, fi, tk, ti) {
    if (!run || !fl || fl.phase !== 'build') return false;
    const ordN = deckUsed(); run.stash = run.stash || [];
    if (fk === 'd') {
      const id = run.deck[fi]; if (!id || isGift(id)) return false;   // a Heart's Gift card stays where it is (no slot, no order)
      if (tk === 'd') { const to = ti < 0 || ti >= ordN || isGift(run.deck[ti]) ? ordN - 1 : ti; if (to === fi) return false; run.deck.splice(fi, 1); run.deck.splice(to, 0, id); }
      else { const sid = ti >= 0 ? run.stash[ti] : null; if (sid) { run.deck[fi] = sid; run.stash[ti] = id; } else { if (run.stash.length >= stashCap()) return false; run.deck.splice(fi, 1); run.stash.push(id); } }
    } else {
      const id = run.stash[fi]; if (!id) return false;
      if (tk === 's') { if (ti === fi) return false; run.stash.splice(fi, 1); run.stash.splice(ti < 0 ? run.stash.length : Math.min(ti, run.stash.length), 0, id); }
      else { const did = ti >= 0 ? run.deck[ti] : null; if (did && !isGift(did)) { run.deck[ti] = id; run.stash[fi] = did; } else { if (deckFull()) return false; run.stash.splice(fi, 1); deckAdd(id); const j = run.deck.indexOf(id), to = ti >= 0 && ti < deckUsed() ? ti : -1; if (to >= 0 && to !== j) { run.deck.splice(j, 1); run.deck.splice(to, 0, id); } } }
    }
    ydObserve('card',{action:'move',result:tk,x:fi,y:ti});
    fl.stats.cardDrags = (fl.stats.cardDrags || 0) + 1;
    recomputeMods(); updateTray(); saveRunSoon(); return true;
  }
  function cardGestures(b, k, i, opt) {
    b.dataset.ck = k; b.dataset.ci = i;
    ydHoverTip(b,()=>{
      if(!fl||!['build','raid'].includes(fl.phase)||opt.blocked?.())return null;
      const id=(k==='d'?run.deck:run.stash)[i];
      return id&&ydDeckTip(b,id,k);
    });
    b.addEventListener('pointerdown', e => {
      if (e.button > 0 || !e.isPrimary || !fl || !['build','raid'].includes(fl.phase) || (opt.blocked && opt.blocked())) return;
      const arr = k === 'd' ? run.deck : run.stash, id = arr[i]; if (!id) return;
      const sx = e.clientX, sy = e.clientY, pid = e.pointerId; let drag = null, held = false, tgt = null;
      const canDrag = fl.phase==='build' && !(k === 'd' && isGift(id));
      b.classList.add('pressing');
      let tip;
      const holdT=setTimeout(()=>{
        if(drag||!b.isConnected)return;
        held=true;b._eat=true;
        tip=ydDeckTip(b,id,k);
      },240);
      const shop=canDrag?$('#tile-shop'):null;
      const over=(x,y)=>{
        const under=document.elementFromPoint(x,y);
        if(shop?.isConnected&&!shop.disabled&&shop.contains(under))return shop;
        const slot=under?.closest('[data-ck]');
        return slot && opt.slots().includes(slot)?slot:null;
      };
      const move = ev => {
        if (ev.pointerId !== pid) return;
        const dx = ev.clientX - sx, dy = ev.clientY - sy;
        if (!drag) {
          if (Math.hypot(dx, dy) < ydReadSlop(ev,held)) return;
          clearTimeout(holdT); tip?.remove(); b.classList.remove('pressing');
          if (!canDrag) { stop(); return; }
          if(shop)ydPriceTarget(shop,id);
          drag = el('div','yd-lifted yd-moving-card');
          const picture=ART.cardImg(id,false,true,isFused(id));if(picture)drag.append(picture);
          ydFoil(drag,id);
          drag.append(el('b','',cardName(id)));
          document.body.appendChild(drag); b.classList.add('dragging'); try { b.setPointerCapture(pid); } catch (er) {}
        }
        ev.preventDefault();
        drag.style.transform='translate('+ev.clientX+'px,'+ev.clientY+'px) translate(-50%,calc(-100% - 24px))';
        const t = over(ev.clientX, ev.clientY); if (t !== tgt) { if (tgt) tgt.classList.remove('droptarget'); tgt = t;
          if(shop&&tgt===shop)drag.dataset.sale=shop.dataset.price;
          else delete drag.dataset.sale;
          if (tgt && tgt !== b) tgt.classList.add('droptarget'); }
      };
      const up = ev => {
        if (ev.pointerId !== pid) return;
        const was=drag,t=was&&ev.type==='pointerup'?over(ev.clientX,ev.clientY):null;stop();
        if (ev.type==='pointercancel'||held&&!was){b._eat=true;setTimeout(()=>{b._eat=false},400);return}
        if (was) {
          b._eat = true; setTimeout(() => { b._eat = false; }, 400);
          if (b.isConnected && !modalOpen && t?.isConnected && t !== b && (k==='d'?run.deck:run.stash)[i]===id) {
            if(t===shop){
              const gain=ydTradeCard(k,i,id);
              if(gain){opt.done();saveRun('build');setHint(ydSoldMessage(id,gain));buzz(14)}
              return;
            }
            const tk = t.dataset.ck, ti = +t.dataset.ci, u = UPG[id];
            const ok = moveCard(k, i, tk, ti); buzz(ok ? 12 : 20);
            opt.done(ok ? (k !== tk ? u.name + (tk === 's' ? L(': w schowku.', ': to the stash.') : L(': w talii.', ': into the deck.')) : '') : (tk === 'd' && deckFull() ? L('Talia pełna: upuść kartę na inną, żeby je zamienić.', 'The deck is full: drop it on a card to swap them.') : L('Schowek pełny.', 'The stash is full.')));
          }
        }
      };
      const cleanup = () => { if(shop)ydPriceTarget(shop,null);clearTimeout(holdT); tip?.remove(); b.classList.remove('pressing', 'dragging'); if (drag) drag.remove(); drag = null; if (tgt) tgt.classList.remove('droptarget'); };
      const cancel = () => {b._eat=true; stop(); setTimeout(()=>{b._eat=false},400)};
      const escape = ev => {if(ev.key==='Escape'){ev.preventDefault();ev.stopImmediatePropagation();cancel()}};
      addEventListener('keydown',escape,true);addEventListener('blur',cancel);addEventListener('resize',cancel);
      addEventListener('pointerdown',cancel,true);document.addEventListener('visibilitychange',cancel);
      b.addEventListener('lostpointercapture',cancel);
      const stop = () => { cleanup();removeEventListener('pointerdown',cancel,true);document.removeEventListener('visibilitychange',cancel);
        b.removeEventListener('lostpointercapture',cancel);removeEventListener('keydown',escape,true);removeEventListener('blur',cancel);removeEventListener('resize',cancel);removeEventListener('pointermove', move, true); removeEventListener('pointerup', up, true); removeEventListener('pointercancel', up, true); };
      addEventListener('pointermove', move, { capture: true, passive: false }); addEventListener('pointerup', up, true); addEventListener('pointercancel', up, true);
    });
    b.addEventListener('keydown',e=>{
      if(!['Enter',' '].includes(e.key)||e.repeat||modalOpen)return;
      const id=(k==='d'?run.deck:run.stash)[i];if(!id)return;
      e.stopPropagation();e.preventDefault();
      const tip=ydDeckTip(b,id,k);
      const hide=()=>{tip.remove();removeEventListener('keyup',hide);b.removeEventListener('blur',hide)};
      addEventListener('keyup',hide);b.addEventListener('blur',hide);
    });
    b.addEventListener('click', e => { if (b._eat) { e.stopImmediatePropagation(); e.preventDefault(); b._eat = false; } }, true);
    b.addEventListener('contextmenu', e => e.preventDefault());
  }
  function actLabel(b, main, sub) {
    const k = main + '|' + (sub || '');
    if (b.dataset.k === k) return false;
    b.dataset.k = k; b.textContent = main;
    if (sub) { const s = document.createElement('small'); s.textContent = sub; b.appendChild(s); }
    return true;
  }
  // The disabled wave button already has room for two lines. Keep the
  // world visible and never give away a route before a theft. A short BFS
  // ignores tactical detours but honours grates, blockers and BOTH exits.
  let ydExitScan=null;
  function ydStepsOut(h){
    const start=h.y*WW+h.x;
    let c=ydExitScan;
    if(!c||c.floor!==fl||c.queue.length!==WW*WH){
      c=ydExitScan={floor:fl,queue:new Int32Array(WW*WH),dist:new Int32Array(WW*WH),until:-1};
    }
    if(c.start===start && fl.time<c.until)return c.steps;
    c.start=start;c.until=fl.time+.4;c.steps=-1;
    const {queue,dist}=c,ends=exitGoals();
    dist.fill(-1);dist[start]=0;queue[0]=start;
    let write=1;
    for(let i=0;i<write;i++){
      const n=queue[i];
      if(ends.includes(n)){ c.steps=dist[n];break; }
      for(const [dx,dy] of DIRS){
        const x=n%WW+dx,y=Math.floor(n/WW)+dy,j=y*WW+x;
        if(dist[j]!==-1||!passable(x,y))continue;
        queue[write++]=j;dist[j]=dist[n]+1;
      }
    }
    return c.steps;
  }
  function ydChaseLabel(b){
    const p=fl.party, h=carrierOf();
    let state,main,sub;
    if(h){
      const dist=ydStepsOut(h);
      const hand=h.crystalSource==='handoff'&&fl.time-h.crystalAt<2;
      state=dist>=0&&dist<=5?'danger':'carry';
      main=(hand?L('Podanie · ','Pass · '):L('Pościg · ','Chase · '))+h.nm[0];
      const condition=rooted(h)?L('Spętanie','Rooted'):h.returnCut?.until>fl.time?L('Bez eskorty','Isolated'):
        statusOn(h,'marked')?L('Znamię','Marked'):L('Gloomheart','Gloomheart');
      sub=condition+' · '+(dist<0?L('droga zamknięta','path blocked'):L('do wyjścia ','tiles to exit ')+dist);
    }else if(fl.crystalLost&&run.oneHeart){
      state='danger';main=L('Gloomheart skradziony','Gloomheart stolen');sub=L('Wynieśli je z lochu','The heroes escaped');
    }else if(fl.gem){
      state='pry';main=L('Gloomheart na ziemi','Gloomheart dropped');
      sub=L('Mogą go znów podnieść','They may pick it up again');
    }else if((run.wave>1 || campaignPressure()) && p?.steal>.01){
      state='pry';main=L('Kradzież · ','Theft · ')+Math.min(99,Math.floor(100*p.steal/stealNeed()))+'%';
      sub=L('Powstrzymaj kradzież Gloomhearta','Interrupt the theft');
    }else if(Number.isFinite(fl.lastRescue)&&fl.time-fl.lastRescue<2.8){
      state='saved';main=L('Gloomheart wrócił','Gloomheart returned');
      sub=L('Znów bije w komnacie','It beats in its chamber again');
    }
    if(!state)return false;
    if(b.dataset.chase!==state)b.dataset.chase=state;
    actLabel(b,main,sub);return true;
  }
  function updateAction() {
    ydAction();combatUI();
    const b = $('#btn-action'), build = !!(fl && fl.phase === 'build'), raid = !!(fl && fl.phase === 'raid');
    if(b.dataset.chase)delete b.dataset.chase;
    if(!raid)ydExitScan=null;
    $('#btn-undo').hidden = raid && !raidWorkshop();   // 0.36.0: the same controls whenever you can change something
    updateUndoBtn();
    b.classList.remove('focus-on', 'silence-on', 'ready');
    if (!fl || !run) { b.disabled = true; return; }
    if (build) {
      const left = Math.floor(fl.essence), need = run.tut >= 0 && !run.oneHeart ? 0 : hungerNeed(run.wave), nH = (run.next ? run.next.length : 0) + L(' bohaterów', ' heroes');
      b.disabled = false; b.classList.add('ready');
      // 1.27.5 (brief D): from wave 2 the heart's hunger and your reserve under the button; red when the heart is at risk and the
      // reserve is under 20% of the hunger (the same rule as the warning on the heart's bar)
      if (need > 0) { actLabel(b, L('Wypuść falę ', 'Release wave ') + run.wave, nH + L(' · głód ' + need + ' · zapas ' + left, ' · hunger ' + need + ' · reserve ' + left)); const sm = b.querySelector('small'); if (sm) sm.classList.toggle('low', reserveLow()); }
      else actLabel(b, L('Wypuść falę ', 'Release wave ') + run.wave, nH + (left >= 6 ? L(' · zostało ' + left + ' Esencji', ' · ' + left + ' Essence left') : ''));
      return;
    }
    if (fl.phase === 'raid') {   // v14: no silence: the button only says how to speed up
      b.disabled = true;
      if (paused && trayIsOpen()) { actLabel(b, L('Pauza', 'Paused'), PC() ? L('Klik: przenieś · 2×: ulepsz', 'Click: move · 2×: upgrade') : L('Stuknij: przenieś · 2×: ulepsz', 'Tap: move · 2×: upgrade')); return; }   // 1.08
      if(ydChaseLabel(b))return;
      actLabel(b, L('Fala trwa', 'Wave running'), PC() ? L('przytrzymaj F albo mapę: szybciej', 'hold F or the map: faster') : L('przytrzymaj mapę: szybciej', 'hold the map: faster'));
      return;
    }
    b.disabled = true; actLabel(b, L('Koniec fali', 'Wave over'));
  }
  function updatePauseBtn() { }   // 1.07: the pause button is gone (kept as a name for older callers)
  function setPaused(v, quiet) {   // quiet: the tutorial's own pause says it itself
    if (!fl || fl.phase !== 'raid') { paused = false; return; }
    if (!v && trayIsOpen()) v = true;   // 1.07: while the build tray is open in a wave, time stands still whatever else closes
    if (paused !== v) tl('pa', v ? 1 : 0);
    paused = v; if (paused) ff = false;
    updateAction();   // 1.08: the button says when the game stands
    if (!quiet) setHint(paused ? L('Pauza. Możesz przesuwać mapę, budować i stuknąć bohatera, żeby zobaczyć jego kartę.', 'Paused. You can move the map, build, and tap a hero to see their card.') : L('Gramy dalej.', 'Playing on.'));
  }
  const hudCache = {};
  // Prototype 1.0: the big number counts up to what you have (and down when you spend); it glows while it grows and a +N rises from it.
  const SC = { shown: null, last: null, t: 0, acc: 0, accT: 0, upTo: 0, downTo: 0, cry: null };
  const reduceMotion = (() => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } })();
  function tickScore() {
    const target = Math.floor(fl.essence), now = performance.now(), dt = Math.min(0.1, Math.max(0, (now - SC.t) / 1000)), e = $('#h-score');
    SC.t = now;
    if (SC.shown === null || reduceMotion) SC.shown = target;
    if (SC.last !== null && target !== SC.last) {
      const d = target - SC.last;
      if (d > 0) { SC.acc += d; SC.upTo = now + 420; } else { SC.downTo = now + 450; floater(String(d), true); }
    }
    SC.last = target;
    const diff = target - SC.shown;
    if (diff) SC.shown += Math.sign(diff) * Math.min(Math.abs(diff), Math.max(1, Math.ceil(Math.abs(diff) * Math.min(1, dt * 8))));
    setText('h-score', String(SC.shown));
    if (SC.acc > 0 && now - SC.accT > 480) { floater('+' + SC.acc); SC.acc = 0; SC.accT = now; }   // the gains of the last half second in one +N
    const up = now < SC.upTo || SC.shown < target, down = !up && (now < SC.downTo || SC.shown > target);
    if (hudCache.scoreUp !== up) { hudCache.scoreUp = up; e.classList.toggle('up', up); }
    if (hudCache.scoreDown !== down) { hudCache.scoreDown = down; e.classList.toggle('down', down); }
  }
  function floater(txt, spend) {
    const host = $('#h-mid'); if (!host || reduceMotion || host.querySelectorAll('.floater').length >= 4) return;
    const f = el('span', 'floater' + (spend ? ' spend' : ''), txt); host.appendChild(f);
    f.addEventListener('animationend', () => f.remove()); setTimeout(() => f.remove(), 1600);
  }
  function crystalAlarm() {
    const c = $('#h-cry'), s = $('#stage');
    c.classList.remove('lost'); s.classList.remove('alarm'); void c.offsetWidth; c.classList.add('lost'); s.classList.add('alarm');
    clearTimeout(crystalAlarm.t); crystalAlarm.t = setTimeout(() => { c.classList.remove('lost'); s.classList.remove('alarm'); }, 1000);
  }
  // the banner over the map when a wave comes in
  function showBanner(big, small) {
    const b = $('#banner'); if (!b) return;
    b.querySelector('b').textContent = big; b.querySelector('span').textContent = small || '';
    b.hidden = false; b.classList.remove('show'); void b.offsetWidth; b.classList.add('show');
    clearTimeout(showBanner.t); showBanner.t = setTimeout(() => { b.hidden = true; b.classList.remove('show'); }, 2200);
  }
  function setText(id, v) { if (hudCache[id] !== v) { hudCache[id] = v; $('#' + id).textContent = v; } }
  const mmss = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  const fmtK = n => n >= 10000 ? dec((n / 1000).toFixed(1)) + 'k' : String(Math.round(n));
  function updateHud() {
    setText('h-wave', run.yd?.demo ? L('Fala ','Wave ')+run.wave+'/5' : run.wave <= RUN_WAVES ? L('Fala ', 'Wave ') + run.wave + '/' + RUN_WAVES : L('Fala ', 'Wave ') + run.wave + ' ∞');
    ydWaveButton();
    if(fl.phase==='raid'&&!(paused&&trayIsOpen())){
      const action=$('#btn-action');
      if(!ydChaseLabel(action)&&action.dataset.chase)updateAction();
    }
    const tot = run.total + (fl.phase === 'raid' ? fl.score : 0), raidNow = fl.phase === 'raid';
    // the big number is the Esencja in your purse; in a wave, under it, what this wave has brought so far (the heart's share too)
    tickScore();
    { const af = fl.phase === 'build' && !modalOpen && Math.floor(fl.essence) >= cheapestItem().cost; if (hudCache.afford !== af) { hudCache.afford = af; $('#h-score').classList.toggle('afford', af); } }   // 1.24 (D, P1-2): Esencja that buys something pulses
    setText('h-best', raidNow ? L('Esencja · fala +', 'Essence · wave +') + fmtE(fl.score) : L('Esencja', 'Essence'));
    { const rk = rankOf(tot); setText('h-rank', raidNow ? '' : rk.next ? rk.name + ' · ' + rk.next[1] + L(' za ', ' in ') + Math.ceil(Math.max(0, rk.next[0] - tot)) : L('ranga: ', 'rank: ') + rk.name); }   // the run's harvest gives the rank (hidden in a wave: the formula needs the room)
    // Prototype 1.01: the heart takes its share of THIS wave's Esencja first. In a wave the bar fills as it eats; between waves
    // the row says how much the next wave has to bring.
    // 1.26: the heart's row: the hunger (red) until it is fed, then the Nasycenie to the next level (gold); the thin gold line under it
    // is the Nasycenie at any time; the small number is the heart's level. In the build: what it wants and what the purse covers.
    { const need = hungerNeed(run.wave), inW = fl.phase === 'raid' || fl.phase === 'summary', fed = inW ? Math.min(fl.fed || 0, need) : 0, ok = !!need && fed >= need - 0.001;
      const risk = !inW && hungerRisk(), last = run.waves[run.waves.length - 1], purse = Math.floor(fl.essence);
      const HL = run.heartLv || 0, s0 = heartLvAt(HL), s1 = heartLvAt(HL + 1), sf = clamp(((run.satiety || 0) - s0) / Math.max(1, s1 - s0), 0, 1);
      const held = fl.phase === 'raid' ? Math.floor(fl.stats.titheHeld || 0) : 0;   // the Tithe the Heart collects after this wave
      const row = $('#h-hrow'), k = (run.oneHeart ? 1 : 0) + '|' + (need ? 1 : 0) + '|' + (ok ? 1 : 0) + '|' + Math.floor(fed) + '|' + need + '|' + (inW ? 1 : 0) + '|' + (risk ? 1 : 0) + '|' + HL + '|' + Math.floor(run.satiety || 0) + '|' + (inW ? 0 : purse) + '|' + (heartUpBlocked() ? 1 : 0) + '|' + held;
      if (hudCache.hunger !== k) {
        hudCache.hunger = k;
        row.classList.toggle('off', !need); row.classList.toggle('fed', ok); row.classList.toggle('hungry', !!need && !ok && inW); row.classList.toggle('warn', !!risk);
        row.title = run.oneHeart && need && !ok
          ? L('Gloomheart potrzebuje ' + need + ' Esencji. Po fali dobierze brak z sakiewki. Jeśli i to nie wystarczy, Gloomheart umrze z głodu.',
              'The Gloomheart needs ' + need + ' Essence. After the wave it takes any shortfall from your purse. If that is not enough, the Gloomheart will starve to death.')
          : risk ? L('Głód: ' + need + ' Esencji. Jeśli fala da mniej, Gloomheart weźmie brak z sakiewki (masz ' + purse + '), a gdy i tego zabraknie, Gloomheart straci 1 PŻ' + (last ? ' (ostatnia fala dała ' + Math.round(last.score) + ')' : '') + '.',
          'Hunger: ' + need + ' Essence. If the wave brings less, the Gloomheart takes the rest from your purse (you have ' + purse + '), and if that runs out too, the Gloomheart loses 1 HP' + (last ? ' (last wave: ' + Math.round(last.score) + ')' : '') + '.') : L('Gloomheart: stuknij, żeby zobaczyć Głód, Nasycenie i Ofiarę', 'Gloomheart: tap to see Hunger, Satiety and Offering');
        $('#h-hfill').style.width = (need ? (ok ? sf : Math.min(1, fed / need)) * 100 : 0).toFixed(1) + '%';
        $('#h-sfill').style.width = (sf * 100).toFixed(1) + '%';
        { const wt = heartUpBlocked(); row.classList.toggle('waiting', wt); if (wt && !risk) row.title = L('Nasycenie pełne: następny poziom w kolejnej fali', 'Satiety full: next level next wave'); }   // 1.27.5 (brief A)
        $('#h-hlv').textContent = HL ? String(HL) : '';
        $('#h-hlabel').textContent = !need ? (HL ? L('Gloomheart poz. ' + HL, 'Gloomheart lvl ' + HL) : L('Gloomheart głodny od fali 2', 'hungry from wave 2')) : ok ? (held ? L('syte · Danina po fali: ' + held, 'full · Tithe after the wave: ' + held) : L('syte · Danina ' + Math.round(titheNow() * 100) + '% → poz. ' + (HL + 1), 'full · Tithe ' + Math.round(titheNow() * 100) + '% → lvl ' + (HL + 1))) : inW ? L('Gloomheart ', 'Gloomheart ') + Math.floor(fed) + '/' + need
          : purse >= need ? L('Gloomheart chce ' + need + ' · sakiewka ' + purse, 'Gloomheart wants ' + need + ' · purse ' + purse) : risk ? L('⚠ Głód ', '⚠ Hunger ') + need + L(' · zapas ', ' · reserve ') + purse : L('Gloomheart chce ' + need + ' · sakiewka ' + purse, 'Gloomheart wants ' + need + ' · purse ' + purse);
      }
    }
    const out = fl.party && (fl.party.carrierId >= 0 || fl.gem) && fl.phase === 'raid' ? 1 : 0;
    // Keep saved counters intact. Starvation kills the Heart even if the
    // old theft counter still reads 1. A handoff keeps the same HUD icon.
    const starved = ydStarved(), heartHP = starved ? 0 : run.crystals;
    if(hudCache.crystals!==heartHP || hudCache.out!==out || hudCache.capacity!==run.maxCrystals){
      hudCache.crystals=heartHP;hudCache.out=out;hudCache.capacity=run.maxCrystals;
      const hearts=[];
      for(let i=0;i<run.maxCrystals;i++){
        hearts.push(ydPixelIcon(i>=heartHP?'lost':i===heartHP-out?'carried':'crystal'));
      }
      $('#h-cry').replaceChildren(...hearts);
    }
    const crystalState = run.oneHeart ? (!heartHP ? 'lost' : out ? 'carried' : 'safe') : 'legacy';
    if (hudCache.crystalState !== crystalState || hudCache.starved !== starved) {
      hudCache.crystalState = crystalState;hudCache.starved = starved;
      const heart = $('#h-cry');
      heart.title = !run.oneHeart ? L('PŻ Gloomhearta','Gloomheart HP')
        : starved ? L('Gloomheart umarł z głodu','The Gloomheart starved')
        : !heartHP ? L('Gloomheart skradziony','Gloomheart stolen')
        : out ? L('Powstrzymaj nosiciela przed wyjściem!', 'Stop the carrier before the exit!')
        : L('Gloomheart','Gloomheart');
      heart.dataset.state = crystalState;
      heart.setAttribute('aria-label', heart.title);
    }
    { const c = 2 * run.crystals - out; if (SC.cry != null && c < SC.cry && fl.phase !== 'build') crystalAlarm(); SC.cry = c; }   // stolen or eaten: the crystals shake, the map flashes red
    setText('h-time', fl.phase === 'build' ? L('budowa', 'build') : fl.phase === 'raid' ? (paused ? L('pauza', 'paused') : fl.fearless ? (fl.storm ? L('szturm!', 'assault!') : L('odwrót', 'retreat')) : fl.party && fl.party.council ? L('narada', 'council') : mmss(Math.max(0, S.waveTime - (fl.patT || 0)))) : L('koniec', 'over'));
    { const bw = (fl.phase === 'raid' ? Math.min(1, (fl.patT || 0) / S.waveTime) * 100 : 0).toFixed(1) + '%'; if (hudCache.bar !== bw) { hudCache.bar = bw; const bar = $('#h-bar'); bar.style.width = bw; bar.classList.toggle('ok', false); } }   // 1.24 (C): written only when it changes (a style written every frame made the browser lay the page out again)
    const pipsOn = fl.phase !== 'raid';
    if (hudCache.pipsOn !== pipsOn) { hudCache.pipsOn = pipsOn; $('#h-barwrap').hidden = pipsOn; $('#h-pips').hidden = !pipsOn; }
    if (pipsOn) renderPips();
    // The equation row (the Balatro line). Prototype 1.01: while a combo lasts its Groza piles up here and the line shows what it
    // will pay (Groza x Chciwość x Combo = Esencja); when the combo ends it is cashed in (the line glows for a moment, orbs fly).
    // Nothing going on: Groza 0 and the multipliers as they stand now (dim). Between waves: the greed a wave starts with.
    const cm = 1 + 0.25 * (comboNow() - 1), raid = fl.phase === 'raid', wait = false;   // 1.12: the combo clock never waits now
    const C = raid ? fl.chain : null, PY = raid && !C && fl.lastPay && fl.time - fl.lastPay.t <= 1.6 ? fl.lastPay : null, B = C || PY;
    const gNow = C ? Math.max(0, C.g - (C.fly || 0)) : 0;   // 1.02: the Groza box grows as the violet orbs land in it
    // 1.10: Chciwość and Combo grow as their orbs land too (what is still flying is not shown yet)
    let vC = B ? B.greed : raid ? fl.greed : greedStartNow(), vK = B ? B.cm : raid ? cm : 1;
    if (raid && fl.gFly > 1e-6) vC = Math.min(vC, fl.greed - fl.gFly);
    if (raid && fl.kFly > 1e-6 && comboLive() && (C || !PY)) vK = Math.max(1, Math.min(vK, cm - fl.kFly));
    const eqG = C ? '+' + fmtG(gNow) : PY ? fmtG(PY.g) : '0', eqC = fmt2(vC), eqK = fmt2(vK);
    const eqE = C ? '+' + fmtE(chainValue(C,gNow)) : PY ? '+' + fmtE(PY.e) : '+0';   // 1.16.1: × S.essK, as the payout (the box showed ~10% less, then jumped)
    const txt = [eqG, eqC, eqK, eqE, C ? 1 : PY ? 2 : 0, wait ? 1 : 0, raid ? 1 : 0, mods.regen].join('|');
    const eq = $('#h-eq');
    if (hudCache.eqOn !== raid) { hudCache.eqOn = raid; eq.hidden = false; eq.classList.toggle('eq-off', !raid); eq.setAttribute('aria-hidden', String(!raid)); eq.tabIndex = raid ? 0 : -1; $('#h-rankrow').hidden = true; }   // 1.27 (UI/UX): the equation is a wave thing; in the build it showed zeros. 1.27.1 (author): it slides in and out
    if (!eq.dataset.hook) { eq.dataset.hook = '1'; const open = () => { if (!run || !fl || modalOpen) return; const un = fl.phase === 'raid' && !paused; if (un) setPaused(true); openModal({ type: 'esencja', unpause: un }); };
      eq.addEventListener('click', open); eq.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } }); }
    if (hudCache.mult !== txt) {
      hudCache.mult = txt;
      const now = performance.now(), pops = hudCache.pops = hudCache.pops || {};
      const set = (id, v) => { const b = $('#' + id + ' b'); if (b.textContent !== v) { b.textContent = v; if (B && now - (pops[id] || 0) > 220) { pops[id] = now; const e = $('#' + id); e.classList.remove('pop'); void e.offsetWidth; e.classList.add('pop'); } } };
      set('eq-g', eqG); set('eq-c', eqC); set('eq-k', eqK); set('eq-e', eqE);
      $('#eq-c i').textContent = raid ? L('Chciwość', 'Greed') : L('Chciwość start', 'Greed start'); $('#eq-k i').textContent = wait ? L('Combo czeka', 'Combo waits') : 'Combo';
      const vein = mods.regen !== 1; $('#eq-r').hidden = !vein; $('#eq-rop').hidden = !vein; if (vein) $('#eq-r b').textContent = fmt2(mods.regen);
      eq.classList.toggle('idle', !B); eq.classList.toggle('chain', !!C); eq.classList.toggle('paid', !!PY);
    }
  }
  const fmtG = v => v < 1 ? dec((Math.round(v * 100) / 100).toFixed(2)) : fmtE(v);   // small Groza with two decimals
  // Prototype 1.0: no hint box under the map any more. A message pops up for a moment (a longer one stays longer) and goes away;
  // a tap closes it. Over the map in the game, just above the big button on the screens between waves.
  let hintMsg = null;
  // Ten pips for the run between waves: green = held, red = a crystal lost, gold = the next wave; a diamond marks a boss.
  function renderPips() {
    const base = Math.floor((run.wave - 1) / 10) * 10, k = run.wave + '|' + run.waves.map(w => w.crystalLost || w.hunger?.ate || w.hunger?.starved ? 1 : 0).join('');
    if (hudCache.pips === k) return; hudCache.pips = k;
    const box = $('#h-pips'); box.innerHTML = '';
    for (let n = base + 1; n <= base + (run.yd?.demo?5:10); n++) {
      const w = run.waves.find(x => x.wave === n), i = el('i');
      if (w) i.className = w.crystalLost || w.hunger?.ate || w.hunger?.starved ? 'lost' : 'done'; else if (n === run.wave) i.className = 'cur';
      if (n % 5 === 0) i.classList.add('boss');
      i.title = L('Fala ', 'Wave ') + n + (n % 10 === 0 ? L(' (finał)', ' (finale)') : n % 5 === 0 ? L(' (czempion)', ' (champion)') : '');
      box.appendChild(i);
    }
    box.setAttribute('aria-label', run.yd?.demo ? L('Fala ','Wave ')+run.wave+'/5' : L('Postęp runu: fala ' + run.wave + ' z ' + RUN_WAVES, 'Run progress: wave ' + run.wave + ' of ' + RUN_WAVES));
  }
  // 1.12 (author: the message box at the top of the map goes, all of it): what it explained is in the onboarding cards (Nowe w
  // tym runie), in the tile tips (hold a tile) and on the screens; what a tap did wrong is said for a moment right where you
  // tapped (note), and a tray tile you cannot take shakes and says why on itself (nope). setHint stays, as a no-op.
  function setHint(t) {}
  let lastTapT = null;
  function note(t, x, y) {
    if (!fl || !t) return;
    const p = x != null ? { x, y } : lastTapT; if (!p) return;
    addFloat(p.x + 0.5, p.y + 0.5, t, '#ffc2b8', 13, -0.3, 'note');
  }
  function nope(b, t) {
    if (!b) return; const sl = b.querySelector('.sl'); buzz(15);
    b.classList.remove('nope'); void b.offsetWidth; b.classList.add('nope');
    if (sl) { if (sl.dataset.was == null) sl.dataset.was = sl.textContent; sl.textContent = t; }
    clearTimeout(b.nopeT); b.nopeT = setTimeout(() => { b.classList.remove('nope'); if (sl && sl.dataset.was != null) { sl.textContent = sl.dataset.was; delete sl.dataset.was; } }, 1500);
  }
  function hideToast() {
    const box = $('#toast'); clearTimeout(setHint.t1); if (box.hidden) return;
    box.classList.add('bye'); clearTimeout(setHint.t2);
    setHint.t2 = setTimeout(() => { box.hidden = true; box.classList.remove('bye'); hintMsg = null; }, 300);
  }
  function placeToast() {
    const box = $('#toast'), foot = modalOpen ? document.querySelector('#card .scr-foot') : null, fr = foot && foot.getBoundingClientRect();
    box.style.top = ''; box.style.bottom = ''; box.style.left = '';
    const z = UIZ;   // 1.25: zoomed on a big screen: its place in its own pixels
    if (fr && fr.height) box.style.bottom = ((innerHeight - fr.top + 8) / z).toFixed(1) + 'px';
    else if (modalOpen) box.style.top = 'max(12px, var(--safe-top))';
    else {   // 1.04: under the coach when it sits at the top of the map
      const co = $('#coach'), cr = !co.hidden && co.classList.contains('top') ? co.getBoundingClientRect() : null, sr = stage.getBoundingClientRect();
      box.style.top = ((cr ? cr.bottom + 8 : sr.top + 8) / z).toFixed(1) + 'px';
      if (document.documentElement.classList.contains('wide')) box.style.left = ((sr.left + sr.width / 2) / z).toFixed(1) + 'px';   // 1.25: over the map, not over the panel
    }
  }
  $('#toast').addEventListener('click', hideToast);
  $('#h-wave').addEventListener('click', () => { if (run && fl && !modalOpen && fl.phase === 'build') openModal({ type: 'news' }); });   // the wave's news again (1.12.1: a card, the top hint is gone)

  // The element tray folds away and comes back on a tap of its handle; a wave folds it as it starts (1.09: again, after 1.08 took
  // that out: the author's complaint was the handle's width, a whole-row hit area). Between waves it remembers you.
  function trayIsOpen() { const d = $('#drawer'); return !!d && !d.classList.contains('closed'); }
  // 1.07 (author): in a wave the tray is the pause: open = time stops and the camera tilts to the building view (high isometry),
  // folded = the game goes on in the wave view (2:1). Between waves a folded tray previews the wave view.
  function setTrayOpen(open, byUser) {
    const d = $('#drawer'), was = !d.classList.contains('closed');
    d.classList.toggle('closed', !open); $('#app').classList.toggle('trayclosed', !open);
    $('#tray-toggle').setAttribute('aria-expanded', String(open));
    $('#tray-label').textContent = open ? L('▼ Budowa', '▼ Build') : L('▲ Budowa', '▲ Build');   // 1.06 (author): one button that looks the same both ways, only the arrow turns
    if (byUser && fl && fl.phase === 'build') { UI.trayBuild = open; saveUI(); }
    if (byUser && !open) tutFlags.trayFolded = true;   // 1.08: the tutorial asks you to fold it and unfold it
    if (was !== open) { if (!open && fl && fl.phase === 'raid') { selected = null; movingKey = null; movingObj = null; carryCache = null; clearUndo(); } hideTip(); }   // 1.08: the stage follows the tray frame by frame (trayPaint)
    if (was !== open && fl && fl.phase === 'raid') {
      if (open) { setPaused(true, true); fl.stats.trayPauses = (fl.stats.trayPauses || 0) + 1; if ((UI.trayPauseHint || 0) < 3 && run && run.tut < 0) { UI.trayPauseHint = (UI.trayPauseHint || 0) + 1; saveUI(); setHint(L('Stuknij pułapkę lub potwora na mapie, żeby ulepszyć. Wybierz Wznów, by grać dalej.', 'Tap a trap or monster on the map to upgrade it. Select Resume to keep playing.')); } }
      else if (!tutPopNow) { setPaused(false, true); ff = false; }
      updateAction();
    }
  }
  // 1.08 (author): the tray folds and unfolds in the time the camera takes to tilt, on the same curve, so the two are one motion.
  // The frame loop sets its body's height frame by frame; the map's stage takes what is left and keeps its middle.
  const TRAY = { k: 1, from: 1, to: 1, t: 1 }, TRAY_GAP = 6;   // TRAY_GAP: .drawer's gap in the CSS
  function trayTick(rdt) {
    const want = trayIsOpen() ? 1 : 0;
    if (want !== TRAY.to) { TRAY.from = TRAY.k; TRAY.to = want; TRAY.t = 0; }
    if (TRAY.t >= 1) return;
    TRAY.t = reduceMotion || document.documentElement.classList.contains('wide') ? 1 : Math.min(1, TRAY.t + rdt / VIEW.dur);   // 1.25: the side panel folds at once (it is not under the map)
    const e = TRAY.t * TRAY.t * (3 - 2 * TRAY.t);   // the camera's curve (viewTick)
    trayPaint(TRAY.from + (TRAY.to - TRAY.from) * e);
  }
  function trayPaint(k) {
    const b = $('#drawer-body'), d = $('#drawer'); TRAY.k = k;
    if (k <= 0.002) { b.style.display = 'none'; b.style.height = ''; b.style.overflow = ''; d.style.rowGap = ''; }
    else if (k >= 0.998) { b.style.display = ''; b.style.height = ''; b.style.overflow = ''; d.style.rowGap = ''; }
    else { b.style.display = ''; b.style.overflow = 'hidden'; b.style.height = (b.scrollHeight * k).toFixed(1) + 'px'; d.style.rowGap = (TRAY_GAP * k).toFixed(2) + 'px'; }
    if (fl) { const r = stage.getBoundingClientRect(); if (Math.floor(r.height) !== ch || Math.floor(r.width) !== cw) resize(); }
  }
  // how much of the map's full height the tray's body takes now (0 when folded): the canvas is drawn that much taller
  function trayCover() { const b = $('#drawer-body'); if (!b || b.style.display === 'none') return 0; return b.getBoundingClientRect().height + (parseFloat(getComputedStyle($('#drawer')).rowGap) || 0); }
  $('#tray-toggle').addEventListener('click', () => setTrayOpen($('#drawer').classList.contains('closed'), true));
  /* ================= undo (between waves and in a paused one) ================= */
  // Every change to the dungeon in the build phase can be taken back: placing, upgrading, moving, removing, digging.
  let undoStack = [];
  function cloneLayout(L) {
    try { return structuredClone(L); } catch (e) {}
    const c = Object.assign({}, L);
    c.cells = new Map([...L.cells].map(([k, v]) => [k, Object.assign({}, v, { objs: v.objs.map(o => o.slice()) })]));
    c.edges = new Map([...L.edges].map(([k, v]) => [k, Object.assign({}, v)]));
    if (L.breach) c.breach = Object.assign({}, L.breach);
    return c;
  }
  // In a paused wave the pieces on the board are live: heroes and volleys hold on to them. A step back there puts the old
  // values into the same things and never swaps them for copies. Playing on clears these steps.
  function raidUndo(label) {
    const copy = c => c && (c instanceof Map ? new Map(c) : new Set(c));
    return { label, raid: true, layout: cloneLayout(run.layout), items: [...fl.items].map(([k, it]) => [k, it, { ...it }, it.ydMob && { ...it.ydMob }]), objects: [...fl.objects].map(([k, o]) => [k, o, { ...o }]),
      homes: copy(fl.ydHomes), transit: copy(fl.ydTransit), essence: fl.essence, placements: run.ydPlacements, byType: JSON.parse(JSON.stringify(fl.byType)), built: fl.stats.built, cooling: (fl.cooling || []).slice(), mem: { ...run.memSpots },
      map: raidMap(), freeDigs: run.freeDigs, rumorTiles: new Map(run.rumor.tiles) };
  }
  function undoRaid(u) {
    const back = (o, was) => { for (const k of Object.keys(o)) if (!(k in was)) delete o[k]; return Object.assign(o, was); };
    fl.items.clear(); u.items.forEach(([k, it, was, mob]) => { back(it, was); if (mob) back(it.ydMob, mob); fl.items.set(k, it); });
    fl.objects.clear(); u.objects.forEach(([k, o, was]) => fl.objects.set(k, back(o, was)));
    run.layout = u.layout; raidMapBack(u.map); run.freeDigs = u.freeDigs; run.rumor.tiles = u.rumorTiles; fl.ydHomes = u.homes; fl.ydTransit = u.transit; fl.essence = u.essence; run.ydPlacements = u.placements;
    fl.byType = u.byType; fl.stats.built = u.built; fl.cooling = u.cooling; run.memSpots = u.mem; syncSecrets(); fl.bRooms = computeBRooms(); replanAll();
    if (!ydSaveRaid()) note(L('Nie udało się zapisać najazdu.', 'Could not save this raid.'));
  }
  function pushUndo(label) {
    if (!editing() || !run) return;
    if (fl.phase === 'raid') { undoStack.push(raidUndo(label)); if (undoStack.length > 30) undoStack.shift(); updateUndoBtn(); return; }
    undoStack.push({ label, layout: cloneLayout(run.layout), items: [...run.items.entries()].map(([k, it]) => [k, Object.assign({}, it)]), essence: fl.essence, placements:run.ydPlacements,
      freeDigs: run.freeDigs, byType: JSON.parse(JSON.stringify(fl.byType)), built: fl.stats.built, patched: fl.stats.patched, rumorTiles: new Map(run.rumor.tiles) });
    if (undoStack.length > 30) undoStack.shift();
    updateUndoBtn();
  }
  function undo() {
    if (!editing()) { updateUndoBtn(); return; }
    const u = undoStack.pop(); if (!u) { updateUndoBtn(); return; }
    if (u.raid) {
      if (fl.phase !== 'raid') { clearUndo(); return; }
      undoRaid(u); fl.threatDirty = true; dropCarry(); updateTray(); updateUndoBtn(); setHint(L('Cofnięte: ', 'Undone: ') + u.label + '.'); return;
    }
    run.layout = u.layout; run.ydPlacements=u.placements; run.items.clear(); u.items.forEach(([k, it]) => run.items.set(k, it));
    fl.essence = u.essence; run.freeDigs = u.freeDigs; fl.byType = u.byType; fl.stats.built = u.built; fl.stats.patched = u.patched; run.rumor.tiles = u.rumorTiles;
    rebuildDungeon(true); fl.threatDirty = true; movingKey = null; movingObj = null; carryCache = null;
    updateTray(); updateUndoBtn(); setHint(L('Cofnięte: ', 'Undone: ') + u.label + '.'); saveRunSoon();
  }
  function clearUndo() { undoStack = []; updateUndoBtn(); }
  function updateUndoBtn() {
    const b = $('#btn-undo'), n = undoStack.length, badge = $('#undo-n');
    b.disabled = !n || !editing(); badge.hidden = !n; badge.textContent = String(n);
    b.setAttribute('aria-label', n ? L('Cofnij: ', 'Undo: ') + undoStack[n - 1].label : L('Nic do cofnięcia', 'Nothing to undo'));
  }
  $('#btn-undo').addEventListener('click', () => { if (!modalOpen) undo(); });
  /* ================= speed ================= */
  function updateSpeedBtn() { return; const b = $('#btn-speed'), v = UI.speed || 1; $('#speed-l').textContent = '×' + v; b.classList.toggle('on', v > 1); b.setAttribute('aria-label', L('Prędkość ×' + v + ' (stuknij, żeby zmienić)', 'Speed ×' + v + ' (tap to change)')); }


  /* ================= modals ================= */
  function queueModal(m) { if (modalOpen) modalQueue.push(m); else openModal(m); }
  function closeModal() {
    if(modalKind==='shop')ydCancelLift();
    if(modalKind==='news')$('#h-wave').focus({preventScroll:true});
    if(modalKind==='shop'&&run&&fl?.phase==='build'){delete run.ydShop;saveRun('build');}
    $('#overlay').classList.remove('home'); modalOpen = false; modalKind = null; curModal = null; $('#overlay').hidden = true;
    if (modalQueue.length) { openModal(modalQueue.shift()); return; }
    if (run && run.afterModals) { const f = run.afterModals; run.afterModals = null; f(); }
  }
  function openModal(m) {
    $('#overlay').classList.toggle('home',m.type==='start');
    if (fl && run && fl.phase === 'build' && (m.type === 'news' || (m.type === 'hero' && m.entry))) notePreview();   // 1.24 (D, P0-6): the next wave looked at
    if (fl && run && fl.phase === 'raid' && m.type === 'hero') noteFearUi('card');   // 1.24 (D, P0-6): a hero card in the wave (it shows his fear)
    modalOpen = true; modalKind = m.type; curModal = m; ff = false; updateAction(); hideToast(); hideTip();
    const card = $('#card'); delete card.dataset.dialog; delete card.dataset.page; delete card.dataset.outcome; card.innerHTML = ''; const scr = m.type === 'shop' || m.type === 'wave' || m.type === 'end' || m.type === 'raidmap' || m.type === 'runs', top = m.type === 'breach'; card.className = 'card enter' + (scr ? ' screen' : '') + (top ? ' topsheet' : '');
    card.scrollTop = 0; $('#overlay').classList.toggle('screenbg', scr); $('#overlay').classList.toggle('top', top);   // 1.01: the breach sheet sits at the top, the map stays in view
    clearTimeout(openModal.t); openModal.t = setTimeout(() => card.classList.remove('enter'), 900);   // the entrance plays once, not on every tap inside
    ({ start: renderStart, menu: renderMenu, settings: renderSettings, tests: renderTests, upgrade: renderUpgrade, wave: renderWave, name: renderName, unspent: renderUnspent, end: renderEnd, raidmap: renderRaidMap, runs: renderRuns, families: renderFamilies, item: renderItem, breach: renderBreach, passage: renderPassage, hungerTip: renderHungerTip, onb: renderOnb, news: renderNews, shop: renderShop, hero: renderHero, esencja: renderEsencja, keys: renderKeys, heart: renderHeart, branch: renderBranch, law: renderLaw })[m.type](card, m);
    $('#overlay').hidden = false;
    if (FP.parked) fpSync();   // from the raid map back to another card the overlay itself does not change
    ydDialogPages(card,m.type);
    if(m.type==='shop'&&run&&fl?.phase==='build'){run.ydShop=true;saveRun('build');}
  }
  function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function btn(cls, title, sub, onClick) {
    const b = el('button', 'btn ' + (cls || '')); b.type = 'button';
    b.appendChild(el('b', null, title)); if (sub) b.appendChild(el('span', null, sub));
    b.addEventListener('click', onClick); return b;
  }
  // Records of this browser: best score, furthest wave, wins.
  function loadRecords() {
    const d = { best: loadBest(), wave: 0, wins: 0, runs: 0 };
    try { return Object.assign(d, JSON.parse(localStorage.getItem('yatd15-records') || '{}')); } catch (e) { return d; }
  }
  function saveRecords(r) { try { localStorage.setItem('yatd15-records', JSON.stringify(r)); ydCloudMark(); } catch (e) {} }
  // Prototype 1.0, the web version: full screen from the tap that starts the game (Android; on an iPhone only "Add to Home Screen"
  // takes the browser away), the browser's install prompt when it offers one, and a plain line about what gets saved.
  const WEB = !!window.YATD_WEB;
  const deviceId = (() => { try { let d = localStorage.getItem('yatd-device'); if (!d) { d = Date.now().toString(36) + Math.random().toString(36).slice(2, 8); localStorage.setItem('yatd-device', d); } return d; } catch (e) { return 'nostore'; } })();
  const standalone = () => { try { return matchMedia('(display-mode: fullscreen)').matches || matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; } catch (e) { return false; } };
  const isIOS = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  // In the PC program the window itself may cover the screen; the launcher keeps ydNativeFull up to date.
  const isFull = () => !!(document.fullscreenElement || document.webkitFullscreenElement || window.ydNativeFull);
  function goFullscreen() {
    if (standalone() || isFull() || UI.noFull) return;
    const d = document.documentElement, f = d.requestFullscreen || d.webkitRequestFullscreen; if (!f) return;
    try { const p = f.call(d, { navigationUI: 'hide' }); if (p && p.then) p.catch(() => {}); } catch (e) {}
  }
  function leaveFullscreen() {
    const f = document.exitFullscreen || document.webkitExitFullscreen; if (!f || !isFull()) return;
    try {
      // The launcher follows the page, so entering and leaving brings its window back.
      if (window.ydNativeFull && !document.fullscreenElement) document.documentElement.requestFullscreen().then(() => document.exitFullscreen()).catch(() => {});
      else f.call(document);
    } catch (e) {}
  }
  let installEvt = null;
  const ydCanFullscreen=()=>isFull()||(!standalone() && !!(document.fullscreenEnabled||document.webkitFullscreenEnabled));
  function ydFullControl(card){
    if(!ydCanFullscreen())return;
    const b=btn('','','',()=>{
      UI.noFull=isFull();saveUI();
      if(UI.noFull)leaveFullscreen();else goFullscreen();
    });
    b.id='yd-full';card.append(b);ydFullStatus();
  }
  function ydFullStatus(){
    const b=$('#yd-full');
    if(b){b.querySelector('b').textContent=isFull()?L('Wyjdź z pełnego ekranu','Exit full screen'):L('Pełny ekran','Full screen');b.setAttribute('aria-pressed',String(isFull()))}
  }
  for(const name of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(name,ydFullStatus);
  window.addEventListener('beforeinstallprompt', e=>{e.preventDefault();installEvt=e});
  window.addEventListener('appinstalled',()=>{installEvt=null});
  document.addEventListener('gesturestart', e => e.preventDefault(), { passive: false });   // iPhone: no pinch zoom of the whole page
  function webStartRow(card) {
    if (!WEB) return;
    const row = el('div', 'webrow');
    if (!standalone()) {
      if (installEvt) { const ib = btn('', L('Zainstaluj grę', 'Install the game'), L('ikona na ekranie, pełny ekran, bez paska przeglądarki', 'home screen icon, full screen, no browser bar'), () => { const ev = installEvt; installEvt = null; ev.prompt(); (ev.userChoice || Promise.resolve()).then(restart); }); ib.id = 'start-install'; row.appendChild(ib); }
      else if (isIOS()) row.appendChild(el('p', 'note', L('iPhone: stuknij Udostępnij, a potem "Do ekranu początkowego". Gra otworzy się wtedy z ikony, na pełnym ekranie.', 'iPhone: tap Share, then "Add to Home Screen". The game then opens from its icon, full screen.')));
      else row.appendChild(el('p', 'note', L('Gra przejdzie na pełny ekran, gdy zaczniesz. Możesz też wybrać w menu przeglądarki "Dodaj do ekranu głównego".', 'The game goes full screen when you start. You can also pick "Add to Home screen" in the browser menu.')));
    }
    row.appendChild(el('p', 'note', L('Ta testowa wersja wysyła autorowi przebieg Twoich gier, żeby mógł ją poprawić. Bez danych osobowych, imię tylko wtedy, gdy je wpiszesz.', 'This test version sends the author a record of your games to help improve it. No personal data, and your name only if you type one.')));
    card.appendChild(row);
  }
  // 1.24 (D, P0-5): the web version asks for a name (or a nickname) before the first new run while none is set; "Pomiń" skips it
  // for good on this device (the field on the start card stays). Either way the run gets a playerId (p2 playerIdNow).
  const NAME_ASKED = 'yatd-name-asked';
  function withName(go) {
    let asked = ''; try { asked = localStorage.getItem(NAME_ASKED) || ''; } catch (e) {}
    if (!WEB || (playerName || '').trim() || asked) { go(); return; }
    openModal({ type: 'name', go });
  }
  function renderName(card, m) {
    card.appendChild(el('div', 'sub', L('Zanim zaczniesz', 'Before you start')));
    card.appendChild(el('h2', null, L('Jak masz na imię?', 'What is your name?')));
    card.appendChild(el('p', null, L('Imię albo pseudonim. Dzięki temu autor odróżni Twoje gry od gier innych osób, nawet na tym samym telefonie.', "A name or a nickname. It lets the author tell your games from other people's, even on the same phone.")));
    const lab = el('label', 'field'); lab.textContent = L('Imię albo pseudonim', 'Name or nickname');
    const inp = el('input'); inp.type = 'text'; inp.id = 'name-ask'; inp.maxLength = 40; inp.placeholder = L('np. Kasia', 'e.g. Sam'); inp.value = playerName || '';
    lab.appendChild(inp); card.appendChild(lab);
    const setAsked = v => { try { localStorage.setItem(NAME_ASKED, v); } catch (e) {} };
    const ok = btn('primary', L('Graj', 'Play'), null, () => {
      const v = inp.value.trim().slice(0, 40); if (!v) { inp.focus(); return; }
      playerName = v; try { localStorage.setItem('yatd-name', v); } catch (e) {}
      setAsked('name'); playerIdNow(); m.go();
    }); ok.id = 'name-ok';
    const skip = el('button', 'link', L('Pomiń', 'Skip')); skip.type = 'button'; skip.id = 'name-skip';
    skip.addEventListener('click', () => { setAsked('skipped'); playerIdNow(); m.go(); });
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); ok.click(); } });
    card.appendChild(ok); card.appendChild(skip);
  }
  function renderMenu(card, m) {
    const live = run && !run.over && fl && (fl.phase === 'build' || fl.phase === 'raid' || fl.phase === 'summary');
    const back = () => { closeModal(); if (m.unpause && fl && fl.phase === 'raid') setPaused(false); };
    card.appendChild(el('div', 'sub', live ? waveName() + L(' · Esencja ', ' · Essence ') + Math.floor(fl.essence) : 'Menu'));
    card.appendChild(el('h2', null, 'Menu'));
    const box = el('div', 'choices');
    const g = btn('primary', L('Wróć do gry', 'Back to game'), null, back); g.id = 'menu-back'; box.appendChild(g);
    box.appendChild(btn('', L('Ustawienia', 'Settings'), L('Język, grafika, dźwięk i sterowanie', 'Language, graphics, sound and controls'), () => { closeModal(); openModal({ type: 'settings', back: 'menu', unpause: m.unpause }); }));
    if (PC()) box.appendChild(btn('', L('Sterowanie', 'Controls'), L('mysz, touchpad i klawiatura', 'mouse, touchpad and keyboard'), () => { closeModal(); openModal({ type: 'keys', unpause: m.unpause }); }));   // 1.25
    if (ydCanFullscreen()) {   // the web version: full screen on and off
      const full = isFull(); box.appendChild(btn('', full ? L('Wyjdź z pełnego ekranu', 'Exit full screen') : L('Pełny ekran', 'Full screen'), window.YATD_DESKTOP ? 'F11' : full ? L('wróci pasek przeglądarki', 'the browser bar comes back') : L('bez paska przeglądarki', 'no browser bar'), () => { UI.noFull = full; saveUI(); if (full) leaveFullscreen(); else goFullscreen(); back(); }));
    }
    const note = el('p', 'note', '');
    if (live) box.appendChild(btn('', L('Zapisz i wyjdź', 'Save & exit'), L('Wróć do biura', 'Return to the office'), () => {
      if (!ydCheckpoint()) { note.textContent=L('Brak miejsca na zapis. Gra dalej trwa.', 'Could not save. Your game is still running.'); return; }
      closeModal(); openModal({ type: 'start' });
    }));
    if (live && run.waves.length + (fl.phase === 'raid' ? 1 : 0) > 0) {
      const q = btn('', L('Zakończ run', 'End run'), L('zachowasz zdobyte Korony', 'keep earned Crowns'), () => {
        if (!q.dataset.sure) { q.dataset.sure = '1'; q.querySelector('b').textContent = L('Na pewno? Stuknij jeszcze raz', 'Sure? Tap again'); return; }
        closeModal(); quitRun();
      });
      box.appendChild(q);
    }
    card.appendChild(box); card.appendChild(note);
  }
  // 1.25: the controls on a computer
  function renderKeys(card, m) {
    card.appendChild(el('div', 'sub', 'Menu')); card.appendChild(el('h2', null, L('Sterowanie', 'Controls')));
    const t = el('table', 'keys');
    L([['Lewy przycisk', 'wybór, budowa, skill check'],
     ['Klik na elemencie', 'przenosi: kliknij nowe pole albo ten sam element, żeby go odłożyć'],
     ['Dwuklik na elemencie', 'ulepsza'], ['Przytrzymanie elementu', 'usuwa ze zwrotem Esencji'],
     ['Przeciągnij', 'przesuwa mapę (lewym albo środkowym przyciskiem)'],
     ['Prawy przycisk', 'na kafelku: opis; na postawionym elemencie: usuń (kliknij drugi raz, żeby potwierdzić)'],
     ['Najechanie', 'opis kafelka, elementu na mapie albo bohatera'],
     ['Kółko', 'przybliża i oddala'], ['Touchpad', 'dwa palce przesuwają mapę, szczypanie przybliża'],
     ['W A S D, strzałki', 'przesuwają mapę'], ['+ / -', 'przybliża i oddala'],
     ['1-9, 0', 'kafelki w pasku (numer w rogu kafelka)'], ['Q / E', 'poprzednia i następna zakładka'],
     ['Enter', 'wypuść falę'], ['Spacja', 'skill check'], ['F (przytrzymaj)', 'przyspieszenie w fali'],
     ['B, P', 'pasek budowy (w fali: pauza)'], ['Ctrl+Z', 'cofnij (także w zapauzowanej fali)'], ['Esc', 'odłóż to, co masz w ręce']],
     [['Left button', 'select, build, skill check'],
     ['Click an element', 'moves it: click a new tile, or the same element to put it back'],
     ['Double-click an element', 'upgrades it'], ['Hold an element', 'removes it and refunds Essence'],
     ['Drag', 'moves the map (left or middle button)'],
     ['Right button', 'on a tile: its description; on a placed item: remove it (click again to confirm)'],
     ['Hover', 'describes a tile, an item on the map or a hero'],
     ['Wheel', 'zooms in and out'], ['Touchpad', 'two fingers move the map, pinch to zoom'],
     ['W A S D, arrows', 'move the map'], ['+ / -', 'zoom in and out'],
     ['1-9, 0', 'tiles in the bar (number in the tile corner)'], ['Q / E', 'previous and next tab'],
     ['Enter', 'release the wave'], ['Space', 'skill check'], ['F (hold)', 'speed up a wave'],
     ['B, P', 'build bar (in a wave: pause)'], ['Ctrl+Z', 'undo (in a paused wave too)'], ['Esc', 'put down what you are holding']]).forEach(r => {
      const tr = el('tr'); const a = el('td'); r[0].split(', ').forEach((x, i) => { if (i) a.appendChild(document.createTextNode(', ')); a.appendChild(el('kbd', null, x)); }); tr.appendChild(a); tr.appendChild(el('td', null, r[1])); t.appendChild(tr); });
    if(combatMode()!=='classic') {
      t.querySelectorAll('tr').forEach(r=>{if(r.cells[1].textContent==='skill check')r.remove();else r.cells[1].textContent=r.cells[1].textContent.replace(', skill check','');});

    }
    card.appendChild(t);
    const g = btn('primary', L('Wróć do gry', 'Back to game'), null, () => { closeModal(); if (m.unpause && fl && fl.phase === 'raid') setPaused(false); }); card.appendChild(g);
  }
  // The office already owns #card. Keep the actual map, zoom and controls
  // underneath a modal dialog instead of replacing them with the demo dungeon.
  function ydOfficeSettings(){
    if($('#yd-settings-window'))return;
    const opener=$('#yd-settings'),sheet=el('dialog','card enter');
    sheet.id='yd-settings-window';
    sheet.setAttribute('aria-labelledby','yd-settings-title');
    sheet.addEventListener('close',()=>{
      sheet.remove();
      if(opener?.isConnected)opener.focus({preventScroll:true});
    },{once:true});
    document.body.append(sheet);
    renderSettings(sheet,{sheet});
    sheet.querySelector('h2').id='yd-settings-title';
    sheet.showModal();
    sheet.scrollTop=0;
  }
  const settingsBack = m => () => {
    if(m.sheet){m.sheet.close();return}
    closeModal();
    if (m.back === 'start') openModal({ type: 'start' });
    else if (m.back === 'menu') openModal({ type: 'menu', unpause: m.unpause });
  };
  function sliderRow(sd) {
    if (sd.toggle) {
      const lab = el('label', 'toggle'); lab.appendChild(el('span', null, sd.label));
      const inp = el('input'); inp.type = 'checkbox'; inp.id = 'sl-' + sd.k; inp.checked = !!S[sd.k];
      inp.addEventListener('change', () => { S[sd.k] = inp.checked ? 1 : 0; saveSettings(); });
      lab.appendChild(inp); return lab;
    }
    const wrap = el('div', 'slider'), lab = el('label'); lab.setAttribute('for', 'sl-' + sd.k);
    const val = el('b'), show = () => { val.textContent = sd.fmt ? sd.fmt(S[sd.k]) : String(S[sd.k]); };
    show(); lab.appendChild(el('span', null, sd.label)); lab.appendChild(val);
    const inp = el('input'); inp.type = 'range'; inp.id = 'sl-' + sd.k; inp.min = sd.min; inp.max = sd.max; inp.step = sd.step; inp.value = S[sd.k];
    inp.addEventListener('input', () => {
      S[sd.k] = parseFloat(inp.value); show(); saveSettings(); applyLook();
      if(sd.k==='volume')ydEffects.volume(S.volume);
    });
    if(sd.k==='volume')inp.addEventListener('change',()=>sfx('ok'));
    wrap.appendChild(lab); wrap.appendChild(inp); return wrap;
  }
  // 1.02: settings that change the page itself (the extra gap at the top of the screen)
  function applyLook() { try { document.documentElement.style.setProperty('--top-extra', Math.max(0, S.topPad || 0) + 'px'); } catch (e) {} }
  applyLook();
  // Keep the live settings mounted while switching groups. Only the visible
  // group can receive focus, and every group shares the same fixed frame.
  function renderSettings(card, m) {
    card.classList.add('yd-settings');
    const title = el('h2', null, L('Ustawienia','Settings'));
    const nav = el('nav','yd-opt-nav'), body = el('div','yd-opt-body'), row = el('div','row');
    nav.setAttribute('aria-label',L('Kategorie ustawień','Settings categories'));
    card.append(title,nav,body,row);
    const groups = [];
    function group(key,label) {
      const panel = el('section','yd-opt-'+key);
      const button = ydButton(nav,'yd-opt-'+key,label,() => {
        for(const [tab,part] of groups) {
          part.hidden = tab !== button;
          tab.setAttribute('aria-pressed',String(!part.hidden));
        }
      });
      panel.id = 'yd-options-'+key;
      panel.setAttribute('aria-labelledby',button.id);
      panel.hidden = !!groups.length;
      button.setAttribute('aria-controls',panel.id);
      button.setAttribute('aria-pressed',String(!panel.hidden));
      body.append(panel);
      groups.push([button,panel]);
      return panel;
    }
    const display = group('display',L('Obraz','Display'));
    const audio = group('audio',L('Dźwięk','Sound'));
    const game = group('game',L('Gra','Play'));
    const lang = el('div','langrow'), languages = el('div','seg');
    languages.id = 'lang-seg';
    for(const [code,label] of [['en','English'],['pl','Polski']]) {
      const b = ydButton(languages,'',label,() => {
        if(code===LANG)return;
        if(userStarted && !ydCheckpoint()) { b.textContent=L('Błąd zapisu','Save failed'); return; }
        try { localStorage.setItem('yatd-lang',code); location.reload(); } catch(_){}
      },code===LANG?'on':'');
      b.dataset.lang = code;
      b.setAttribute('aria-pressed',String(code===LANG));
    }
    lang.append(el('span',null,L('Język','Language')),languages);
    const rates = [
      ['auto30',L('Oszczędny','Saver'),L('auto, 30 FPS','auto, 30 FPS'),L('Gra sama dobiera poziom i trzyma 30 klatek. Mniej grzeje telefon i oszczędza baterię.', 'The game picks the level and aims for 30 frames. Cooler phone, longer battery life.')],
      ['auto60',L('Płynny','Smooth'),L('auto, 60 FPS','auto, 60 FPS'),L('Gra sama dobiera poziom, żeby utrzymać 60 klatek. Zużywa więcej baterii.', 'The game picks the level to keep 60 frames. Uses more battery.')],
      ['manual',L('Ręczny','Manual'),L('stały poziom','fixed level')]
    ];
    const modes = [
      ['ultra','Ultra',L('Pełna ostrość, wszystkie światła, cząsteczki i detale.', 'Full sharpness, every light, particle and detail.')],
      ['high',L('Wysoki','High'),L('Wszystkie światła i detale. Niższa ostrość, bez kurzu i dymu w powietrzu.', 'Every light and detail. Lower sharpness, no dust or smoke in the air.')],
      ['medium',L('Średni','Medium'),L('Prostsze światło i mniej cząsteczek. Bez plam światła na podłodze i miękkich cieni.', 'Simpler light and fewer particles. No pools of light on the floor or soft shadows.')],
      ['low',L('Niski','Low'),L('Najprostszy obraz: 30 kl./s, bez świateł i ozdób. Dla starych telefonów.', 'The simplest picture: 30 fps, no lights or decorations. For old phones.')]
    ];
    const graphics = el('div','langrow'), choices = el('div','seg'), why = el('p','note gfxwhy');
    const rate = el('div','seg');
    choices.id = 'gfx-seg';rate.id = 'gfx-rate';
    choices.setAttribute('role','group');choices.setAttribute('aria-label',L('Poziom grafiki','Graphics level'));
    why.setAttribute('aria-live','polite');
    function showMode() {
      for(const b of choices.children) {
        const on = b.dataset.gfx === GFX.mode;
        b.classList.toggle('on',on);
        b.setAttribute('aria-pressed',String(on));
        b.disabled = !!GFX.auto;
        b.title = GFX.auto ? L('Najpierw wybierz tryb Ręczny.','Choose Manual first.') : '';
      }
      for(const b of rate.children) {
        const on = b.dataset.rate === (GFX.auto ? GFX.mode : 'manual');
        b.classList.toggle('on',on);
        b.setAttribute('aria-pressed',String(on));
      }
      why.textContent = GFX.auto ? rates.find(([v])=>v===GFX.mode)[3] : modes.find(([v])=>v===GFX.mode)[2];
    }
    for(const [v,label,sub] of rates) {
      // Manual starts from the level on screen, so nothing changes until the player picks another.
      const b = ydButton(rate,'','',()=>{
        if(v!=='manual')setGfxMode(v);
        else if(GFX.auto)setGfxMode(Object.keys(GFX_LEVELS)[GFX.lvl]);
        showMode();
      });
      b.append(el('b',null,label),el('small',null,sub));
      b.dataset.rate = v;
    }
    for(const [v,label] of modes) {
      const b = ydButton(choices,'',label,()=>{ setGfxMode(v); showMode(); });
      b.dataset.gfx = v;
    }
    showMode();
    graphics.append(el('span',null,L('Grafika','Graphics')),rate,choices);
    const actions = el('div','yd-opt-actions');
    const anim = btn('','','',()=>{ UI.calmTitle=!UI.calmTitle; saveUI(); motion(); });
    function motion() {
      anim.querySelector('b').textContent=L('Ruch w menu','Title motion')+' · '+(UI.calmTitle?L('wyłączony','off'):L('włączony','on'));
      anim.setAttribute('aria-pressed',String(!UI.calmTitle));
    }
    motion();
    actions.append(anim);
    display.append(lang,graphics,why,actions);
    ydFullControl(actions);
    for(const sd of GAME_SETTINGS) {
      if(combatMode()!=='classic' && ['series','checkDiff'].includes(sd.k))continue;
      if(PC() && ['haptics','topPad'].includes(sd.k))continue;
      const panel = sd.k==='topPad'?display:['volume','music','haptics'].includes(sd.k)?audio:game;
      panel.append(sliderRow(sd));
    }
    if(!ydDemo)ydPrivacySettings(group('reports',L('Dane','Data')));
    const data = group('data',L('Zapis','Save'));
    ydChangelogSettings(data);
    if(typeof ydArchiveSettings==='function')ydArchiveSettings(data);
    ydResetSettings(data);
    if(/perf/.test(location.hash + location.search))data.append(btn('',L('Test wydajności','Performance test'),L('Loch z fali 17 i licznik klatek. Zastępuje obecny run.','Wave 17 and a frame counter. Replaces the current run.'),()=>{ m.sheet?.close(); closeModal(); perfTest(); }));
    data.append(el('p','note',L('Ustawienia zapisują się na tym urządzeniu.', 'Settings are saved on this device.')));
    row.append(btn('primary',L('Gotowe','Done'),null,settingsBack(m)));
  }
  // 1.28.0: the author's phone test. With #perf in the address the Settings show "Test wydajności": it loads the wave-17 dungeon of
  // the analysis (26.10: 18 rooms, 107 elements; the same loader as the frame-time benchmark) in the build, its wave ready to go,
  // and shows a small counter in the top corner: frames a second, the frame's median JS ms, the graphics level (L0-L2, xscale).
  const PERF_F17 = '{"cells":[[4,0,34,2,37,6,1,[[36,5,"crate",1],[36,2,"crate",1],[36,3,"crate",1]],"crypt","goblin"],[4,1,36,10,38,12,0,[],null,null],[3,1,26,11,29,14,6,[],"crypt","goblin"],[4,2,34,18,38,22,2,[[37,21,"shelf",0],[36,21,"crate",0],[35,21,"crate",1],[37,20,"shelf",0],[34,21,"crate",1],[37,19,"crate",1],[36,19,"crate",1],[35,19,"crate",1]],"swamp","goblin"],[3,2,26,19,29,22,7,[[28,19,"crate",1],[27,21,"crate",1]],"gears","armory"],[2,2,18,19,21,22,3,[[21,20,"crate",1],[20,20,"crate",1],[19,20,"crate",1],[19,21,"crate",1]],"vault","goblin"],[2,1,18,12,22,14,1,[[22,13,"crate",1],[21,13,"crate",1],[20,13,"crate",1],[19,13,"crate",1]],"fog","goblin"],[2,0,18,3,20,6,1,[],"fog","goblin"],[3,0,26,2,30,5,1,[[28,4,"crate",1],[29,4,"crate",1],[30,4,"crate",1],[26,4,"crate",1]],"crypt","ogre"],[1,0,10,3,14,6,0,[[14,4,"crate",0]],null,"haunt"],[1,1,11,11,14,13,0,[[11,12,"barrel",0],[14,12,"statue",0]],null,"haunt"],[3,3,26,26,30,30,0,[[26,30,"crate",0],[29,27,"barrel",0],[30,27,"shelf",0]],"fog","haunt"],[3,4,27,35,29,38,0,[],"fog","haunt"],[2,4,18,34,21,37,0,[],"grotto","prison"],[3,5,26,42,30,44,0,[[29,43,"shelf",0],[26,43,"crate",0]],"grotto","prison"],[4,4,34,36,38,38,0,[[38,36,"barrel",0],[37,38,"statue",0]],"grotto","prison"],[4,3,34,26,38,30,0,[[37,27,"statue",0]],"grotto","prison"],[2,3,18,26,21,29,0,[[19,27,"crate",0]],"grotto","prison"]],"edges":[["4,0","4,1",0,35,37,0],["4,1","4,2",0,37,36,0],["3,2","4,2",1,19,20,0],["2,2","3,2",1,19,20,0],["2,1","2,2",0,21,19,1],["2,0","2,1",0,18,20,1],["2,0","3,0",1,5,2,0],["3,0","3,1",0,27,28,0],["1,0","2,0",1,3,5,0],["1,1","2,1",1,11,13,0],["3,2","3,3",0,28,29,0],["3,3","3,4",0,27,28,0],["2,4","3,4",1,37,38,0],["3,4","3,5",0,27,27,0],["3,4","4,4",1,36,38,0],["3,3","4,3",1,26,29,0],["2,3","3,3",1,26,29,0]],"entrance":"4,0","heart":"3,1","entX":35,"items":[["lpotion",30,2,1],["lpotion",30,3,1],["trapdoor",32,19,1],["trapdoor",19,17,1],["trapdoor",36,8,1],["trapdoor",20,8,1],["trapdoor",24,5,1],["goblin",28,12,3],["goblin",27,11,3],["goblin",29,11,3],["archer",28,14,3],["goblin",34,18,3],["goblin",35,20,3],["goblin",37,5,3],["shackles",36,6,1],["acid",26,14,1],["goblin",37,3,3],["ogre",28,11,3],["ogre",27,4,3],["shade",12,12,3],["shade",13,12,3],["shade",12,5,3],["shade",12,4,3],["trapdoor",28,8,1],["archer",21,12,3],["goblin",19,12,3],["goblin",19,19,3],["pendulum",29,18,3],["pendulum",29,23,3],["loot",35,22,1],["lpotion",34,22,1],["altar",37,11,1],["lcursed",38,11,1],["lcursed",37,10,1],["lcursed",36,11,1],["lcursed",37,12,1],["lcursed",36,12,1],["lcursed",36,10,1],["lcursed",38,10,1],["lcursed",38,12,1],["loot",26,19,1],["loot",21,22,1],["loot",20,22,1],["loot",11,11,1],["loot",11,13,1],["loot",10,3,1],["loot",10,6,1],["loot",18,3,1],["loot",19,3,1],["loot",20,3,1],["shackles",28,20,1],["pendulum",27,18,3],["pendulum",27,23,3],["pendulum",30,21,3],["falsedoor",21,15,1],["falsedoor",18,7,1],["loot2",37,6,1],["lpotion",37,2,1],["ogre",37,4,3],["ogre",26,20,3],["rune",28,21,1],["warlord",27,13,3],["shaman",29,13,3],["shaman",19,4,3],["goblin",18,21,3],["archer",18,22,3],["loot3",20,21,1],["sapper",18,20,3],["shaman",19,22,3],["loot",22,12,1],["shaman",27,19,3],["goblin",38,22,3],["archer",37,22,3],["shaman",36,22,3],["goblin",28,2,3],["goblin",28,3,3],["shaman",29,3,3],["cage",34,38,1],["cage",27,42,1],["cage",21,37,1],["cage",21,26,1],["cage",34,29,1],["gate",27,41,1],["gate",22,37,1],["gate",22,26,1],["gate",31,26,1],["gate",33,38,1],["shade",36,37,1],["shade",28,43,1],["shade",19,36,1],["shade",19,28,1],["ghost",28,28,1],["ghost",28,36,1],["ghost",29,29,1],["ghost",27,29,1],["ghost",29,37,1],["goblin",20,5,3],["goblin",18,6,3]],"deck":["monsterroar","cursed","resonance","pack","monster","essence","copyist","secondheart","warden","heartpatience","heartdread","kingsfeast","heartguide","heavycrystal"],"upgrades":["monsterroar","u-web","cursed","u-falsedoor","secondheart","warden","resonance","u-snare","u-shade","pack","monster","u-hound","heartpatience","u-pendulum","cursed","monster","u-siren","warden","infusion","infusion","u-lich","u-tar","u-spider","monsterroar","essence","usurer","u-skeleton","u-bell","u-miasma","heartpatience","copyist","u-demon","u-coffin","u-oilslick","heartdread","kingsfeast","u-ogre","u-mirror","u-bats","essence","pack","u-shaman","crystal","u-zombie","infusion","heartguide","u-musicbox","u-sapper","u-bait","u-ghost","u-cage","heartdread","kingsfeast","u-creak","u-imp","u-mimic","u-fire","u-flood","cooldown","u-rats","u-bolt","u-warlord","heavycrystal","infusion"]}';
  function perfTest() {
    const doc = JSON.parse(PERF_F17);
    while (modalKind) closeModal();
    newRun(false); run.ydBenchmark=true; while (modalKind) closeModal();
    const Lt = { cells: new Map(), edges: new Map(), entrance: doc.entrance, heartKey: doc.heart, entX: doc.entX };
    doc.cells.forEach(c => { const o = { cx: c[0], cy: c[1], x0: c[2], y0: c[3], x1: c[4], y1: c[5], lvl: c[6], born: 0, objs: c[7].map(q => q[3] ? [q[0], q[1], q[2], 1] : [q[0], q[1], q[2]]) }; if (c[8]) o.rt = c[8]; if (c[9]) o.rk = c[9]; Lt.cells.set(c[0] + ',' + c[1], o); });
    doc.edges.forEach(e => { const k = e[0] < e[1] ? e[0] + '|' + e[1] : e[1] + '|' + e[0]; Lt.edges.set(k, { key: k, a: e[0], b: e[1], horiz: !!e[2], pa: e[3], pb: e[4], lvl: e[5], born: 0 }); });
    run.layout = Lt; run.wave = 17; run.total = 763; run.crystals = run.maxCrystals;
    run.deck = (doc.deck || []).slice(); recomputeMods();

    run.items.clear();
    const LM = [1, 1, 1.5, 2.2];
    doc.items.forEach(([type, x, y, lvl]) => { const T = ITEMS[type]; if (!T) return; lvl = lvl || 1; const hp = T.hp ? T.hp * mods.monster * LM[lvl] : 0; run.items.set(x + ',' + y, { type, x, y, cd: 0, anim: 0, disabled: false, hp, max: hp, power: mods.monster * (T.hp ? LM[lvl] : 1), shot: 0.5, flash: 0, preview: 0, gx: x + 0.5, gy: y + 0.5, lvl, spent: T.cost, dropped: false }); run.unlocked.add(type); });
    startBuild(true);
    run.next = makeWave(run.wave);
    perfHud(true);
  }
  // Test sliders: the balance knobs for testing, kept apart from the player's settings.
  function renderTests(card, m) {
    card.appendChild(el('h2', null, L('Ustawienia testowe', 'Test settings')));
    card.appendChild(el('p', 'note', L('Suwaki balansu do testów. Działają od razu i zapisują się na tym urządzeniu. Esencja na start i miejsca w talii zmieniają się od nowego runu.', 'Balance sliders for testing. They apply at once and are saved in this browser. Starting Essence and deck slots change from the next run.')));
    SLIDERS.forEach(sd => card.appendChild(sliderRow(sd)));
    const row = el('div', 'row');
    row.appendChild(btn('', L('Przywróć domyślne', 'Reset to defaults'), L('także ustawienia gry', 'game settings too'), () => { S = Object.assign({}, DEFAULTS); saveSettings(); closeModal(); openModal(m); }));
    row.appendChild(btn('primary', L('Gotowe', 'Done'), null, settingsBack(m)));
    card.appendChild(row);
  }
  // Three cards to choose from. Rarity follows the source: a wave gives mostly common cards (a rare one now and then),
  // Office purchases are frozen for this raid. Only compatible boosts can roll.
  const reqOk = u => !YD_JOINED[u.id] && ydPlaceStands(u.place) && ydCardVisible(u) && (!u.addon || (stageOf()>=u.stage && (!run.tutorial || run.wave>4))) && (!u.req || (typeof u.req === 'function' ? u.req() : run.unlocked.has(u.req)));
  function upgradePicks(r) {
    const has = id => run.deck.includes(id) || (run.stash || []).includes(id);

    const f = 0.75 * Math.max(0, run.wave - 1), rareP = r >= 2 ? 1 : Math.min(0.6, 0.15 + 0.02 * f), legP = r >= 3 ? 1 : r >= 2 ? Math.min(0.4, 0.15 + 0.01 * f) : Math.min(0.15, 0.03 + 0.005 * f);
    const rarOk = u => u.rar === 'c' || (u.rar === 'r' && Math.random() < rareP) || (u.rar === 'l' && Math.random() < legP);   // the more famous the dungeon, the better the cards
    const pool = UPGRADES.filter(u => u.kind !== 'unlock' && !u.heartOnly && u.group !== 'heart' && reqOk(u) && (ONB_CARD[u.id] || 1) <= stageOf() && !(u.unique && has(u.id)) && !isFused(u.id) && rarOk(u));   // 1.26: Odrost only in the Dar serca row   // 1.24: no third copy of a fused ★ card
    const picks = [];
    if (r === 3) { const leg = shuffle(pool.filter(u => u.rar === 'l')); if (leg.length) picks.push(leg[0]); }
    if(!picks.length && pool.length && campaignPressure())picks.push(ydRelatedChoice(pool));
    const rest = shuffle(pool.filter(u => !picks.includes(u)));

    while (picks.length < 3 && rest.length) picks.push(rest.shift());
    return shuffle(picks);
  }
  // v14: the shop between waves (like Balatro): free picks for waves held and points thresholds, four cards for Esencja,
  // a reroll that gets dearer (back to the base price every wave), selling, and a stash of inactive cards.
  const SHOP_PRICE = { c: 5, r: 9, l: 14 }, STASH_BASE = 3;   // Prototype 1.01: higher prices; 1.26: 5 / 9 / 14 (less Esencja in the game)
  const stashCap = () => STASH_BASE + (mods.stashPlus || 0);
  const priceOf = u => Math.max(1, ydDcShop(u) + Math.round((u.kind === 'unlock' ? 7 : SHOP_PRICE[u.rar]) * (1 - (mods.shopDisc || 0))));
  const sellOf = u => Math.round(RAR_SELL[u.rar] * (mods.sellK || 1));
  const sellFor = id => UPG[id] ? sellOf(UPG[id]) * (isFused(id) ? 2 : 1) : 0;   // 1.24: a fused ★ card sells for two
  const fuses = u => !!u && u.kind === 'card' && !u.unique && ownsCard(u.id) && !isFused(u.id);   // 1.24: taking it fuses it with the one you have
  const unfuse = id => { if (run.fused) run.fused = run.fused.filter(x => x !== id); };   // 1.24: sold: the ★ goes with it
  const cardName = id => (isFused(id) ? '★ ' : '') + (UPG[id] ? UPG[id].name : id);   // 1.24
  const rerollCost = () => run.shop && run.shop.rerolls < (mods.freeReroll || 0) ? 0 : 4 + Math.ceil((run.wave || 1) / 2) + 2 * (run.shop ? run.shop.rerolls - (mods.freeReroll || 0) : 0);   // 1.26: 2, 3, 4... 1.28.2 (author: dearer, like Balatro's 5 a reroll): the first one about a common card (5 in waves 1-2, 6 in 3-4... 9 in 9-10), then +2 each
  function shopRoll(refresh = 0) {
    if (run.daily) return ydDailyOffer(refresh);
    const owed = run.shopOwed || 1, ids = upgradePicks(owed).map(u => u.id);
    const n = 4 + (mods.shopPlus || 0);   // 1.26 Wiedza mroku: one more
    for (let k = 0; k < 6 && ids.length < n; k++) { const more = upgradePicks(1).map(u => u.id).filter(id => !ids.includes(id)); if (more.length) ids.push(more[0]); }
    return ids.filter(id => !(UPG[id].unique && (run.stash || []).includes(id)) && !isFused(id)).slice(0, n);   // 1.24: isFused
  }
  // 1.26 (10.2) Runa rodu: one in every shop, a family weighted 3 when one of its elements stands in the dungeon (else 1), never one at 5
  function runeRoll() {
    if (run.daily) return ydDailyRune();
    const has = new Set(); if (fl) fl.items.forEach(it => { if (FAMILY_OF[it.type] && !it.temp && !it.dropped) has.add(FAMILY_OF[it.type]); });
    const fs = Object.keys(FAMILIES).filter(f => FAMILIES[f].items.some(x=>run.unlocked.has(x)) && (run.famLv[f] || 0) < RUNE_MAX && (stageOf() >= 2 || has.has(f))), w = fs.map(f => has.has(f) ? 3 : 1), tot = w.reduce((a, b) => a + b, 0);
    let x = Math.random() * tot; for (let i = 0; i < fs.length; i++) { x -= w[i]; if (x <= 0) return fs[i]; }
    return fs[0] || null;
  }
  function runeBuy() {
    const f = run.shop && run.shop.rune; if (!f || !fl || fl.phase !== 'build') return 'no';
    if (!Object.hasOwn(FAMILIES,f) || run.famLv[f] >= RUNE_MAX) return 'no';
    const lv = run.famLv[f] || 0, c = runePrice(lv); if (fl.essence < c) return 'ess';
    fl.essence -= c; run.famLv[f] = lv + 1; run.shop.rune = null; run.shop.runeDone = f; (run.runes = run.runes || []).push(f); fl.stats.runes = (fl.stats.runes || 0) + 1;   // 1.27.1: its slot stays, empty (1.27.5: the two counts were cut off by this comment since 1.27.1)
    ydBindingReward('rune:'+f);
    ydRecordCollection();
    run.essence = fl.essence; fl.threatDirty = true; updateTray(); saveRunSoon(); return 'ok';
  }
  function shopRefresh(fresh) {
    const same = run.shop && run.shop.wave === run.wave;
    run.famLv = run.famLv || {};
    run.shop = { wave: run.wave, ids: shopRoll(same && !fresh ? run.shop.rerolls : 0), rerolls: same && !fresh ? run.shop.rerolls : 0, ad: same && !fresh ? run.shop.ad : false, rune: runeRoll() };
    if (fresh) run.shopOwed = 1;
    run.stash = run.stash || []; ydShopSeen();
  }
  function shopBuy(i, destination) {
    const id = run.shop.ids[i], u = UPG[id]; if (!u || !fl || fl.phase !== 'build') return 'no';
    const free = run.freePicks > 0, price = free ? 0 : priceOf(u);
    if (!free && fl.essence < price) return 'ess';
    const fz=fuses(u), ordinary=u.kind==='card'&&!fz&&!isGift(id);
    if(destination==='s'&&!ordinary)return 'hand';
    if(destination==='d'&&ordinary&&deckFull())return 'deck';
    const toStash=ordinary&&(destination==='s'||deckFull());   // 1.24: a second copy needs no slot (1.27.5: deckFull counts the ordinary cards)
    if (toStash && run.stash.length >= stashCap()) return 'full';
    if (free) run.freePicks--; else fl.essence -= price;
    run.shop.ids[i] = null;
    sfx(fz?'improve':'card');
    if (toStash) { run.stash.push(id); ydTakeUpgrade(id); } else applyUpgrade(u);
    run.essence = fl.essence; recomputeMods(); updateTray(); saveRunSoon();
    return toStash ? 'stash' : fz ? 'fused' : 'ok';
  }
  // 1.26 Dar serca (4.5; 1.26.1: rare 70% / legendary 30%, the Serce cards only here): every heart level waits in run.heartPicks for a free card from the Serce group: 3 to choose from (Dziesięcina:
  // 4), rarity 55 / 35 / 10%; at levels 3, 5, 7 (and every second after) one option is Regrowth (legacy runs need a missing crystal). A pick waits
  // (in the shop) until taken; the offer of a pick stays the same once rolled (pk.ids).
  function heartOffer() {
    const pk = run && run.heartPicks && run.heartPicks[0]; if (!pk) return null;
    const regrow = heartRegrowLv(pk.lv) && (run.oneHeart || run.crystals < run.maxCrystals);
    if (pk.ids && (pk.regrow === regrow)) return pk;
    const has = id => run.deck.includes(id) || (run.stash || []).includes(id);
    const pool = UPGRADES.filter(u => u.group === 'heart' && !u.heartOnly && u.kind !== 'unlock' && reqOk(u) && !(u.unique && has(u.id)) && !isFused(u.id) && !(u.id === 'crystal' && (run.heartCards || []).includes('crystal')));   // 1.27.5 (brief C): Żarłoczne serce once a run
    const n = 3 + (mods.titheChoice || 0), ids = run.daily ? ydDailyGifts(pk, n) : [];
    if (!run.daily) for (let k = 0; k < n; k++) {
      const r = Math.random(), want = r < 0.7 ? 'r' : 'l';   // 1.26.1: rare 70%, legendary 30% (the Serce cards are only here)
      const left = pool.filter(u => !ids.includes(u.id)), of = left.filter(u => u.rar === want);
      const choices=of.length?of:left;
      const u=choices.length?(k===(regrow?1:0)&&campaignPressure()?ydRelatedChoice(choices):pick(choices)):null;
      if(u)ids.push(u.id);
    }
    if (regrow) ids.splice(0, ids.length >= n ? 1 : 0, 'regrow');
    pk.ids = ids; pk.regrow = regrow;
    return pk;
  }
  function heartTake(i) {
    const pk = heartOffer(); if (!pk || !fl || fl.phase !== 'build') return 'no';
    const id = pk.ids[i], u = UPG[id]; if (!u) return 'no';
    const fz = fuses(u), toS = u.kind === 'card' && !fz && !isGift(id) && deckFull();   // 1.27.5 (brief B): a gift card never goes to the stash
    if (toS && run.stash.length >= stashCap()) return 'full';
    run.heartPicks.shift();
    sfx(fz?'improve':'card');
    if (toS) { run.stash.push(id); ydTakeUpgrade(id); } else applyUpgrade(u);
    (run.heartCards = run.heartCards || []).push(id);
    fl.heartPick = { lv: pk.lv, took: id, offer: pk.ids.slice() }; fl.stats.heartPicks = (fl.stats.heartPicks || 0) + 1; (fl.heartPicksLog = fl.heartPicksLog || []).push({ lv: pk.lv, took: id, offer: pk.ids.slice(), phase: fl.phase });   // 1.27.5 (brief E): every pick of the build
    run.essence = fl.essence; recomputeMods(); updateTray(); saveRunSoon();
    return toS ? 'stash' : fz ? 'fused' : 'ok';
  }
  function shopReroll(ad, heart) {
    if (!fl || fl.phase !== 'build') return false;
    if (ad) return false;
    const c = rerollCost(); if (fl.essence < c) return false; fl.essence -= c; run.shop.rerolls++; run.ydRerolls = (run.ydRerolls || 0) + c;
    ydObserve('shop',{action:'reroll',cost:c,balance:fl.essence});
    // 1.27.4 (author: Refresh did nothing over the Heart's Gift): with the Heart's Gift open it draws new heart cards (the offers stay)
    const pk = heart && run.heartPicks && run.heartPicks[0];
    if (pk) { pk.refresh = (pk.refresh || 0) + 1; delete pk.ids; delete pk.regrow; heartOffer(); fl.stats.heartRerolls = (fl.stats.heartRerolls || 0) + 1; run.essence = fl.essence; updateTray(); saveRunSoon(); return true; }
    run.shop.ids = shopRoll(run.shop.rerolls); ydShopSeen(); run.shop.rune = runeRoll(); run.shop.runeDone = null; run.essence = fl.essence; updateTray(); saveRunSoon(); return true;
  }
  function toStash(i) {
    if (run.stash.length >= stashCap() || !run.deck[i] || isGift(run.deck[i])) return false;   // 1.27.5: a gift card frees no slot, it stays
    run.stash.push(run.deck.splice(i, 1)[0]); recomputeMods(); updateTray(); saveRunSoon(); return true;
  }
  function fromStash(i) {
    if (deckFull() || !run.stash[i]) return false;
    deckAdd(run.stash.splice(i, 1)[0]); recomputeMods(); updateTray(); saveRunSoon(); return true;
  }
  function sellStash(i) {
    const u = UPG[run.stash[i]]; if (!u) return 0;
    const g = sellFor(u.id); ydObserve('card',{card:u.id,action:'sell',amount:g,result:'s'}); run.stash.splice(i, 1); (run.sold = run.sold || []).push(u.id); unfuse(u.id); addEss(g); return g;   // 1.24: sellFor, unfuse
  }
  // v15.1: the screens between waves (shop, wave summary, end of the run) fill one screen and never scroll. Their layout stays
  // put whatever you tap: the same boxes in the same places; a list that would not fit its box drops its last rows (and says so).
  function fitList(box) {
    const go = () => {
      const old = box.querySelector('.more'); if (old) old.remove();
      const rows = [...box.children]; rows.forEach(r => { r.style.display = ''; });
      if (box.scrollHeight <= box.clientHeight + 1) return;
      const gap = parseFloat(getComputedStyle(box).rowGap) || 0, H = box.clientHeight;
      let hidden = 0;
      const more = el('div', 'more', '');
      if (!box.classList.contains('grid2')) {   // keep rows in their order while they fit; a long one that does not fit makes way for shorter ones after it
        const hs = rows.map(r => r.getBoundingClientRect().height), room = H - 16 - gap;
        let used = 0;
        rows.forEach((r, i) => { const need = (used ? gap : 0) + hs[i]; if (used + need <= room) used += need; else { r.style.display = 'none'; hidden++; } });
      }
      box.appendChild(more);
      while (box.scrollHeight > box.clientHeight + 1) { const vis = rows.filter(r => r.style.display !== 'none'); if (vis.length <= 1) break; vis[vis.length - 1].style.display = 'none'; hidden++; more.textContent = '+' + hidden + L(' więcej', ' more'); }
      if (hidden) more.textContent = '+' + hidden + L(' więcej', ' more'); else more.remove();
    };
    requestAnimationFrame(go);
  }
  function scrHead(card, sub, title, big, bigSub, count) {
    const h = el('div', 'scr-head'), t = el('div', 'ttl');
    t.appendChild(el('div', 'sub', sub)); t.appendChild(el('h2', null, title)); h.appendChild(t);
    if (big != null) {
      const b = el('div', 'scr-big'), n = el('b', null, big); b.appendChild(n); if (bigSub) b.appendChild(el('span', null, bigSub)); h.appendChild(b);
      if (count && card.classList.contains('enter') && !reduceMotion) countUp(n, count[0], count[1]);   // Prototype 1.0: the harvest counts up when the screen opens
    }
    card.appendChild(h); return h;
  }
  function countUp(e, to, fmt) {
    const t0 = performance.now(), ms = 900;
    const tick = now => { const u = Math.min(1, Math.max(0, (now - t0) / ms)); e.textContent = fmt(to * (1 - Math.pow(1 - u, 3))); if (u < 1 && e.isConnected) requestAnimationFrame(tick); else e.textContent = fmt(to); };
    e.style.minWidth = fmt(to).length + 'ch'; e.style.textAlign = 'right';   // the box keeps its final width: the title next to it never re-wraps mid-count
    e.textContent = fmt(0); requestAnimationFrame(tick);
  }
  function panel(parent, title, right, cls) {
    const p = el('div', 'panel' + (cls ? ' ' + cls : ''));
    if (title) { const h = el('h3'); h.appendChild(el('span', null, title)); if (right) h.appendChild(el('span', 'r', right)); p.appendChild(h); }
    parent.appendChild(p); return p;
  }
  // The bars use one scale for gross Essence and hunger requirements.
  // A grey bar marks theft or starvation. Only old runs spend a crystal on hunger.
  function waveChart(parent, W, curWave) {
    const n = Math.max(run.yd?.demo?5:RUN_WAVES, curWave || 0, ...W.map(w => w.wave));
    const maxS = Math.max(1, ...W.map(w => w.score), ...W.map(w => (w.hunger && w.hunger.need) || 0));
    const ch = el('div', 'wchart'); ch.setAttribute('aria-label', L('Esencja w kolejnych falach', 'Essence per wave'));
    for (let k = 1; k <= n; k++) {
      const w = W.find(q => q.wave === k), c = el('div', 'wc' + (k === curWave ? ' cur' : '') + (w ? '' : ' future')), col = el('div', 'col');
      if (w) {
        const pct = Math.max(3, Math.round(100 * w.score / maxS)), bar = el('i', w.crystalLost || w.hunger?.ate || w.hunger?.starved ? 'lost' : '');
        bar.style.height = pct + '%'; bar.title = L('Fala ', 'Wave ') + k + ': ' + w.score + L(' Esencji', ' Essence'); col.appendChild(bar);
        if (w.hunger && w.hunger.need) { const t = el('u'); t.style.bottom = Math.round(100 * w.hunger.need / maxS) + '%'; col.appendChild(t); }
        if (k === curWave) col.appendChild(el('em', null, String(w.score)));   // 1.05: at the foot of the bar (CSS), readable on any height
      }
      c.appendChild(col); c.appendChild(el('span', null, String(k))); ch.appendChild(c);
    }
    // Keep the most recent scores visible and page backwards in endless mode.
    if(n>RUN_WAVES){
      const columns=[...ch.children],stride=6;
      let end=n;
      const prev=ydButton(ch,'','‹',()=>move(-stride));
      ch.prepend(prev);
      const next=ydButton(ch,'','›',()=>move(stride));
      prev.setAttribute('aria-label',L('Wcześniejsze fale','Earlier waves'));
      next.setAttribute('aria-label',L('Późniejsze fale','Later waves'));
      function move(by){
        end+=by;
        columns.forEach((column,i)=>column.hidden=i<end-stride||i>=end);
        prev.disabled=end<=stride;next.disabled=end>=n;
      }
      move(0);
    }
    parent.appendChild(ch); return ch;
  }
  const frow = (list, text, k) => list.appendChild(el('div', 'frow' + (k ? ' k-' + k : ''), text));
  const ordEn = n => n + (n % 10 === 1 && n % 100 !== 11 ? 'st' : n % 10 === 2 && n % 100 !== 12 ? 'nd' : n % 10 === 3 && n % 100 !== 13 ? 'rd' : 'th');   // 1.27: 2nd, 3rd (English only)

  /* ----- the wave summary ----- */
  // 1.05 (testers: the summary was a lot): one screen with what matters now: the harvest and the heart's share (the old reckoning
  // screen is folded in), Esencja, the heart, the crystals, the chart, three curiosities of the wave and the next party at a glance.
  // Where the Esencja came from, the hero list, the elements and the numbers sit under Szczegóły.
  // 1.26: the heart's part of the wave summary: the purse it took from (an animated bar), the Danina, a new level, Odrodzenie, the theft near-miss
  function heartLines(body, H) {
    const s = fl.stats, box = el('div', 'heartsum'); box.id = 'wave-heart';
    if (H && !H.starved && !H.fedWave && (H.tookPurse || 0) > 0) {
      const p0 = Math.max(1, H.purse0 || 0), p1 = Math.max(0, p0 - (H.tookPurse || 0)) - (H.ate ? (H.lostPurse || 0) : 0);
      const r = el('div', 'purse-take' + (H.ate || H.starved ? ' ate' : '')), bar = el('div', 'pbar'), fill = el('i'); bar.appendChild(fill);
      r.appendChild(el('span', null, H.ate ? L('♥ Gloomheart opróżnił sakiewkę (' + Math.round(p0) + ') i straciło 1 PŻ', '♥ The Gloomheart drained your purse (' + Math.round(p0) + ') and lost 1 HP') : L('♥ Gloomheart wziął ' + fmtE(H.tookPurse) + ' z sakiewki (', '♥ The Gloomheart took ' + fmtE(H.tookPurse) + ' from your purse (') + Math.round(p0) + ' → ' + Math.round(Math.max(0, p1)) + ')'));
      r.appendChild(bar); box.appendChild(r);
      fill.style.width = '100%';
      setTimeout(() => { fill.style.width = (100 * Math.max(0, p1) / p0).toFixed(1) + '%'; }, reduceMotion ? 0 : 450);
    }
    const bits = [];
    if ((s.satietyGain || 0) >= 1) bits.push(L('Nasycenie +', 'Satiety +') + Math.round(s.satietyGain) + L(' (Danina ', ' (Tithe ') + fmtE(s.essTithe || 0) + ')');
    if (!ydDefeated() && s.heartUp) bits.push(L('Gloomheart ma poziom ' + (run.heartLv || 0) + ': w sklepie czeka Dar Gloomhearta', 'Gloomheart level ' + (run.heartLv || 0) + ": a Gloomheart's Gift waits in the shop"));
    if (!ydDefeated() && heartUpBlocked()) bits.push(L('Nasycenie pełne: poziom Gloomhearta wejdzie na początku budowy', 'Satiety full: the Gloomheart levels up when the build starts'));   // 1.27.5 (brief A)
    if (!ydDefeated() && s.revived) bits.push(L('powalone potwory wstaną: ' + s.revived + ' (Głód następnej fali +' + s.revived + ')', 'fallen monsters will rise: ' + s.revived + ' (next Hunger +' + s.revived + ')'));
    if (s.feastPts >= 1) bits.push(L('Uczta: +', 'Feast: +') + fmtE(s.feastPts) + L(' (zabici przez potwory)', ' (monster kills)'));
    if (run.oneHeart && s.crystalSaved) bits.push(L('odzyskany Gloomheart ×', 'Gloomheart recovered ×') + s.crystalSaved);
    if (s.lastChaseSeconds!=null) bits.push(L('ostatni pościg ','last chase ')+dec(s.lastChaseSeconds.toFixed(1))+' s');
    if (s.handOvers) bits.push(L('przekazania Gloomhearta ×','Gloomheart handoffs ×')+s.handOvers);
    if (s.trackerPins) bits.push(L('ogar zatrzymał nosiciela ×','hound pins ×')+s.trackerPins);
    if (s.gateBrands) bits.push(L('krata odcięła eskortę ×','escorts cut off ×')+s.gateBrands);
    if (run.oneHeart && s.secondHeart) bits.push(L('Drugi Gloomheart spętał lub spowolnił nosiciela', 'Second Gloomheart rooted or slowed the carrier'));
    if (s.bloodIncome) bits.push(L('Kredyt krwi +', 'Blood Credit +') + fmtE(s.bloodIncome));
    if (s.bindingIncome) bits.push(L('Oprawy i albumy +', 'Frames and albums +') + preciseEssence(s.bindingIncome));
    if (!fl.crystalLost && !s.crystalTaken && (s.stealMax || 0) >= 0.3) { const left = Math.max(0, (1 - s.stealMax) * stealNeed()), ls = fmt2(left).replace(/[.,]?0+$/, ''); if (left < 3) bits.push(L('do wyrwania Gloomhearta zabrakło ' + ls + ' s', 'the thief was ' + ls + ' s from taking the Gloomheart')); }
    if (s.reactN) bits.push(L('reakcje: ', 'reactions: ') + Object.entries(s.reactions || {}).map(([k, v]) => REACTIONS[k].name + ' ' + v).join(', '));
    if (bits.length) box.appendChild(el('p', 'note', bits.join(' · ') + '.'));
    if (box.children.length) body.appendChild(box);
  }
  const ITEM_GLYPH = {
    potion: '<path d="M9 2h6v2h-1v4.2l4.6 7.6A3.6 3.6 0 0 1 15.5 21h-7a3.6 3.6 0 0 1-3.1-5.2L10 8.2V4H9z"/>',
    charm: '<path d="M12 2l8 3v6c0 5-3.6 9-8 11-4.4-2-8-6-8-11V5z"/>',
    amulet: '<path d="M7 2l5 8 5-8h2l-5.6 9.2A5 5 0 1 1 10.6 11.2L5 2z"/>',
    boots: '<path d="M7 2h7v10l6 3.5V21H4v-4h3z"/>',
    bomb: '<path d="M10.5 7.4V5h3v2.4a7.5 7.5 0 1 1-3 0z M14 4.2l2.6-2.4 1.4 1.4-2.4 2.6z"/>',
    weapon: '<path d="M18.5 2H22v3.5L9.5 18l1.5 1.5-1.5 1.5-1.5-1.5L5 22.5 1.5 19 4.5 16 3 14.5 4.5 13 6 14.5z"/>',
    armor: '<path d="M6 3l3 1.5h6L18 3l4 4-3 3v11H5V10L2 7z"/>',
    lantern: '<path d="M9 2h6v2h2v3l-1 1v9l1 1v3H7v-3l1-1V8L7 7V4h2z M10 9v7h4V9z"/>',   // 1.20
    crowbar: '<path d="M18 2l3 1-1 3-2-1L6 19c-1 1-1 2 0 3l-1 1c-2-1-2-3-1-5L17 4z"/>'
  };
  // 1.20: where a hero's item comes from (the hero card, the next party's icons)
  function srcText(it, h) {
    if (it.gaveNm) return L(' - od ', ' - from ') + nameGen({ nm: it.gaveNm, female: it.gaveFem });
    const s = it.src || 'kit';
    if (s === 'trophy') return L(' - trofeum z fali ', ' - trophy from wave ') + (it.wave || '?');
    if (s === 'relic') return L(' - relikwia z Twojego lochu', ' - a relic from your dungeon');
    if (s === 'loot') return L(' - z Twojego lochu', ' - from your dungeon');
    if ((s === 'body' || (h && it.ownerNm && it.ownerNm[0] !== h.nm[0])) && it.ownerNm) { const on = nameGen({ nm: it.ownerNm, female: it.ownerFem }); return L(' - z rzeczy ' + on, ' - from ' + on + "'s things"); }
    return s === 'guild' ? L(' - od gildii', ' - from the guild') : L(' - z domu', ' - from home');
  }
  function classIconSvg(type, color, cls='ci') {
    const rows=CLASS_ICON[type];
    if (!rows) return '';
    const path=rows.map((row,y) => Array.from(row.matchAll(/#+/g),
      m=>'M'+m.index+' '+y+'h'+m[0].length+'v1H'+m.index+'Z').join('')).join('');
    return '<svg class="'+cls+'" viewBox="0 0 11 11" shape-rendering="crispEdges" aria-hidden="true"><path fill="'+color+'" d="'+path+'"/></svg>';
  }
  const DMG_SHORT = L({ pierce: 'kłute', blunt: 'obuch.', fire: 'ogień', poison: 'trucizna', shock: 'porażenie' }, { pierce: 'pierce', blunt: 'blunt', fire: 'fire', poison: 'poison', shock: 'shock' });
  // what a hero entry is weak to: class and (when known) body; the strongest first
  function weakOf(e, known) {
    const k = Object.assign({}, CLASS_RES[e.type] || {});
    if (e.phys && known) { const P = PHYS[e.phys]; for (const t in P.res) k[t] = (k[t] || 1) * P.res[t]; }
    return Object.keys(k).filter(t => k[t] >= 1.1).sort((a, b) => k[b] - k[a]).map(t => DMG_SHORT[t]);
  }
  // 2-3 curiosities of the wave: the favourite trap is the usual first, the rest by lot (kept while the screen is open)
  function waveFun() {
    const s = fl.stats, out = [], B = fl.byType, act = Object.keys(B).filter(k => ITEMS[k] && !TOOLS[k] && (TRAPS[k] || MONSTERS[k]));
    const best = (f, ok) => act.filter(k => ok ? ok(B[k]) : true).sort((a, b) => f(B[b]) - f(B[a]))[0];
    const fav = best(b => b.fires, b => b.fires >= 2);
    if (fav) out.push({ k: 'fav', l: L('Ulubiona pułapka', 'Favourite trap'), v: ITEMS[fav].name, d: L(B[fav].fires + '× w akcji', 'fired ' + B[fav].fires + '×') });
    const pool = [];
    const longest = fl.heroes.filter(h => h.entry && h.tormentTime >= 1).sort((a,b) => b.tormentTime - a.tormentTime)[0];
    if (longest) out.push({ k:'torment', l:L('Najdłużej w bólu lub strachu','Longest in pain or fear'),
      v:longest.nm[0] + ' · ' + Math.floor(longest.tormentTime + 1e-8) + ' s',
      d:L('Premia do Grozy','Dread bonus') + ' +' + Math.floor(100 * tormentBonus(longest) + 1e-8) + '%' });
    const quiet = best(b => b.passivePts + (b.memFires || 0), b => b.passivePts >= 1 || (b.memFires || 0) >= 3);
    if (quiet) { const b = B[quiet]; pool.push({ k: 'quiet', l: L('Cichy pomocnik', 'Silent helper'), v: ITEMS[quiet].name, d: (b.memFires || 0) >= 3 ? L(b.memFires + ' ' + plural(b.memFires, 'cios', 'ciosy', 'ciosów') + ' bez stuknięcia', b.memFires + ' hits without a tap') : L(fmtE(b.passivePts) + ' Esencji bez skill checku', fmtE(b.passivePts) + ' Essence, no skill check') }); }
    const hs = fl.heroes.filter(h => h.entry);
    const taken = h => Object.values(h.dmgBy || {}).reduce((a, v) => a + v, 0);
    const mvp = hs.filter(h => !h.dead).sort((a, b) => taken(b) - taken(a))[0];
    if (mvp && taken(mvp) >= 20) { const tk = Math.round(taken(mvp)); pool.push({ k: 'mvp', l: L('MVP bohaterów', 'Hero MVP'), v: mvp.nm[0] + ' (' + className(mvp).toLowerCase() + ')', d: L('przyjął' + (mvp.female ? 'a' : '') + ' ' + tk + ' ' + plural(tk, 'obrażenie', 'obrażenia', 'obrażeń') + ' i ' + fate(mvp), 'took ' + tk + ' damage and ' + fate(mvp)) }); }
    const scared = hs.filter(h => h.fleeing && !h.dead && !h.carriedOut).sort((a, b) => (b.fear / b.courage) - (a.fear / a.courage))[0];
    if (scared) { const top = Object.entries(scared.fearBy || {}).sort((a, b) => b[1] - a[1])[0]; pool.push({ k: 'scared', l: L(scared.female ? 'Najbardziej przerażona' : 'Najbardziej przerażony', 'Most scared'), v: scared.nm[0] + ' (' + className(scared).toLowerCase() + ')', d: top ? L('najbardziej bał' + (scared.female ? 'a' : '') + ' się: ', 'feared most: ') + fearSrcName(top[0]) : L('uciekł' + (scared.female ? 'a' : ''), 'fled') }); }
    if (s.maxCombo >= 3) pool.push({ k: 'combo', l: L('Najwyższe combo', 'Top combo'), v: '×' + fmt2(1 + 0.25 * (s.maxCombo - 1)), d: L(s.maxCombo + (s.maxCombo >= 5 ? ' różnych pułapek' : ' różne pułapki') + ' pod rząd', s.maxCombo + ' different traps in a row') });
    const ck = s.checkCrit + s.checkOk + s.checkMiss;
    if (ck >= 3) pool.push({ k: 'crit', l: L('Krytyki', 'Crits'), v: s.checkCrit + L(' z ', ' of ') + ck, d: L('skill checków w tej fali', 'skill checks this wave') });
    if (s.gotLost >= 1) pool.push({ k: 'lost', l: L('Zgubieni', 'Got lost'), v: String(s.gotLost), d: L(Math.round(s.loneTime || 0) + ' s w samotności', Math.round(s.loneTime || 0) + ' s alone') });
    if (s.splits >= 1 && (s.splitTime || 0) >= 4) pool.push({ k: 'split', l: L('Rozdzieleni', 'Split up'), v: L(s.splits + (s.splits === 1 ? ' raz' : ' razy'), s.splits + (s.splits === 1 ? ' time' : ' times')), d: L(Math.round(s.splitTime) + ' s na zwiadzie' + (s.splitLost ? ', zabłądzili: ' + s.splitLost : ''), Math.round(s.splitTime) + ' s scouting' + (s.splitLost ? ', got lost: ' + s.splitLost : '')) });   // 1.16
    if ((s.looks || 0) >= 2) pool.push({ k: 'look', l: L('Zwiedzali', 'Looked around'), v: L(s.looks + ' razy', s.looks + ' times'), d: L((s.goldFound ? 'znaleźli ' + s.goldFound + ' ' + (s.goldFound === 1 ? 'monetę' : s.goldFound < 5 ? 'monety' : 'monet') : 'nic nie znaleźli') + (s.lookTraps ? ', obudzili pułapkę: ' + s.lookTraps : ''), (s.goldFound ? 'found ' + s.goldFound + (s.goldFound === 1 ? ' coin' : ' coins') : 'found nothing') + (s.lookTraps ? ', woke a trap: ' + s.lookTraps : '')) });
    if (s.councils) pool.push({ k: 'council', l: L('Narada', 'Council'), v: s.councilStorm ? L('szturm', 'attack') : s.councilMore ? L('jeszcze chwila', 'a bit longer') : L('do domu', 'go home'), d: s.goHome ? L('przegłosowani wrócili sami: ', 'the outvoted went home: ') + s.goHome : L('zdecydowali razem', 'decided together') });
    if (s.disarmed >= 2) pool.push({ k: 'dis', l: L('Rozbrojone', 'Disarmed'), v: L(s.disarmed + (s.disarmed >= 5 ? ' pułapek' : ' pułapki'), s.disarmed + ' traps'), d: L('wyłączyli bohaterowie', 'by the heroes') });
    if (s.lootSeen >= 2) pool.push({ k: 'loot', l: L('Łup', 'Loot'), v: s.loot + L(' z ', ' of ') + s.lootSeen, d: L('zobaczonych skarbów zabrali', 'treasures seen were taken') });
    shuffle(pool); while (out.length < 3 && pool.length) out.push(pool.shift());
    return out;
  }
  // Gross score, purse deposits and office rewards belong to different budgets.
  function waveAmounts() {
    const s = fl.stats, H = fl.hunger;
    const heart = s.essHeart ?? Math.min(H?.need || 0, fl.fed || 0);
    const tithe = s.essTithe ?? H?.tithe ?? 0;
    const mine = s.essWave ?? Math.max(0, fl.score - heart - tithe);
    return { heart, tithe, mine, purse: s.heartTook ?? H?.tookPurse ?? 0 };
  }

  function waveBrief(body, card, m) {
    const s = fl.stats, H = fl.hunger, {heart, tithe, mine, purse} = waveAmounts();
    const amountText = H?.starved ? preciseEssence : fmtE;
    const nx = ydNextParty();
    const thieves = fl.heroes.filter(h => h.carriedOut);
    const detail = tab => { m.details = true; m.tab = tab; card.classList.remove('enter'); card.replaceChildren(); renderWave(card,m); };
    const ledger = el('section','ws-ledger');
    const total = el('div','ws-total');
    const balance = el('strong','', String(Math.floor(run.essence))); balance.id = 'wave-balance';
    total.append(ART.cardImg('miser'), el('span','',L('Esencja w sakiewce','Essence in purse')), balance);
    const book = el('div','ws-book');
    const entry = (label, amount, cls, key) => {
      const row = el('div',cls), number = el('b',null,amount);
      if (key) number.id = key;
      row.append(el('span',null,label),number); book.append(row);
    };
    if (heart > 0 || tithe > 0 || H) {
      entry(L('Zebrana Esencja','Essence collected'),amountText(fl.score), 'ws-gross', 'wave-score');
      if(s.essGlut>0) entry(L('Obżarstwo','Gluttony'),'+' + fmtE(s.essGlut),'ws-income');
      entry(s.essSurplus > 0 ? L('Dla Gloomhearta łącznie','Gloomheart total') : tithe > 0 ? L('Głód i danina', 'Hunger and tithe') : L('Dla Gloomhearta', 'To the Gloomheart'),
        heart + tithe ? '−' + amountText(heart + tithe) : '0','ws-cost','wave-share');
      entry(L('Twój udział','Your share'), '+' + fmtE(mine),'ws-share','wave-mine');
    } else {
      entry(L('Groza','Dread'),fmtG(fl.base),'ws-gross');
      entry(L('Średni mnożnik','Average multiplier'),'×' + fmt2(fl.base > 0 ? fl.score / fl.base : 1),'ws-factor');
      entry(L('Zebrana Esencja','Essence collected'),'+' + amountText(fl.score),'ws-share','wave-score');
    }
    if (purse > 0) entry(L('Gloomheart pobrał z sakiewki','Gloomheart took from purse'), '−' + amountText(purse), 'ws-cost', 'wave-purse-loss');
    entry(L('Dochód po fali','Income after wave'), '+' + fmtE(run.lastIncome || 0), 'ws-income');
    const meter = el('div','ws-heart' + (H?.ate || H?.starved ? ' broken' : ''));
    const status = H?.starved ? L('Gloomheart umarł z głodu','The Gloomheart starved')
      : !H && run.oneHeart && fl.crystalLost ? L('Głód pominięty','Hunger skipped')
      : !H ? (run.wave === 1 ? L('Głód od fali 2','Hunger from wave 2') : L('Bez rozliczenia głodu','No hunger charge'))
      : H.ate ? L('Głód osłabił Gloomheart','Hunger weakened the Gloomheart')
      : H.credit ? L('Kredyt krwi','Blood credit') : H.fedWave ? L('Gloomheart syty','Gloomheart full') : L('Głód przed dopłatą','Before purse payment');
    const hunger=el('span',null,status);
    hunger.prepend(ydPixelIcon('heart'));meter.append(hunger);
    if (H) {
      const fill = el('i');
      const fed = Math.min(H.need,H.starved ? fl.fed : H.fedAmt ?? fl.fed ?? 0);
      fill.style.setProperty('--fed',100 * fed / Math.max(1,H.need) + '%');
      meter.append(el('b',null,amountText(fed) + ' / ' + H.need), fill);
      meter.title = L('Z fali przed dopłatą z sakiewki','From the wave before using the purse');
    }
    ledger.append(total,book,meter);
    const story = el('section','ws-story'), event = el('div','ws-event');
    const tale = el('div','ws-tale'), thief = thieves[0];
    const fav = Object.keys(fl.byType).filter(k => ITEMS[k] && !TOOLS[k] && fl.byType[k].fires)
      .sort((a,b) => fl.byType[b].fires - fl.byType[a].fires)[0];
    const near = (s.stealMax || 0) >= .65;
    let art, caption, line;
    if (thief || fl.crystalLost) {
      art = thief ? ydPortrait({...thief,crystal:true}) : ART.cardImg('trails');
      caption = thief ? heroName(thief) : L('Kradzież','Theft');
      line = H?.ate ? L('Kradzież i głód osłabiły Gloomheart.', 'Theft and hunger weakened the Gloomheart.')
        : thieves.length > 1 ? L('Kradzieże odebrały Gloomheartowi tyle PŻ: ', 'Gloomheart HP lost to theft: ') + thieves.length
        : L(thief?.female ? 'Wyniosła Gloomheart z lochu.' : 'Wyniósł Gloomheart z lochu.', 'Escaped with the Gloomheart.');
    } else if (H?.starved) {
      art = ART.cardImg('hunger');
      caption = L('Głód Gloomhearta','Hunger');
      line = hungerDeficit(H);
    } else if (H?.ate || H?.credit || purse > 0) {
      art = ART.cardImg(H.ate ? 'hunger' : 'bloodpact');
      caption = H.ate ? L('Głód wygrał', 'Hunger won') : H.credit ? L('Kredyt krwi', 'Blood credit') : L('Głodny Gloomheart','A hungry Gloomheart');
      line = H.ate ? L('Gloomheart opróżnił sakiewkę i stracił 1 PŻ.', 'The Gloomheart drained your purse and lost 1 HP.')
        : H.credit ? L('W kolejnej fali głód wzrośnie o ', 'Next wave, hunger increases by ') + H.credit + '.'
        : L('Gloomheart pobrał ', 'The Gloomheart took ') + fmtE(purse) + L(' Esencji z sakiewki.', ' Essence from your purse.');
    } else if (run.oneHeart && s.crystalSaved && !fl.victory && !run.demoDone && !s.heartUp) {
      art = ART.cardImg(s.secondHeart ? 'secondheart' : 'heavycrystal');
      caption = L('Udany pościg','Successful chase');
      line = s.secondHeart ? L('Drugi Gloomheart opóźnił ucieczkę.', 'Second Gloomheart delayed the escape.')
        : L('Gloomheart wrócił do komnaty.', 'The Gloomheart returned to its chamber.');
    } else if (fl.victory || run.demoDone || s.heartUp || near || s.secondHeart) {
      art = ART.cardImg(fl.victory ? 'greed' : 'crystal');
      caption = fl.victory || run.demoDone ? L('Loch ocalał','The dungeon stands') : s.heartUp ? L('Gloomheart rośnie','Gloomheart leveled up') : L('O włos','A close call');
      line = fl.victory || run.demoDone ? L('Ostatnia drużyna nie zniszczyła Gloomhearta.', 'The Gloomheart survived the final party.')
        : s.heartUp ? L('W sklepie czeka Dar Gloomhearta.', "A Gloomheart's Gift awaits in the shop.")
        : s.secondHeart && run.oneHeart ? L('Drugi Gloomheart zatrzymał lub spowolnił nosiciela.', 'Second Gloomheart rooted or slowed the carrier.')
        : s.secondHeart ? L('Drugi Gloomheart udaremnił kradzież.', 'Second Gloomheart stopped the theft.') : L('Bohaterowie prawie wyrwali Gloomheart.', 'The heroes nearly stole the Gloomheart.');
    } else if (fav) {
      const source = [...fl.items.values()].find(it=>it.type===fav);
      art = (source && (MONSTERS[fav] || ACTIVE[fav]) && ydLevelPreview(source)) || ART.cardImg(UPG[fav] ? fav : MONSTERS[fav] ? 'monster' : 'sharp');
      caption = ITEMS[fav].name;
      line = L('Najwięcej aktywacji w fali', 'Most triggers this wave') + ' · ' + fl.byType[fav].fires + '×';
    } else {
      art = ART.cardImg(s.scared ? 'panic' : s.kills ? 'harvest' : 'maze');
      caption = s.scared ? L('Nogi za pas','On the run') : s.kills ? L('Żniwa lochu','Dungeon harvest') : L('Komnata bezpieczna','Safe and sound');
      line = s.scared ? L('Im dłużej się boją, tym lepiej.', 'The longer they tremble, the better.')
        : s.kills ? L('Żywy bohater może dać więcej Grozy.', 'A living hero can earn more Dread.') : L('Gildia chyba wysłała turystów.', 'The guild must have sent tourists.');
    }
    if (fl.victory && s.keepBonus) caption = L('Bez kradzieży', 'No theft') + ' · +' + s.keepBonus + ' ♛';
    tale.append(el('b',null,caption),el('span',null,line)); event.append(art,tale);
    const counts = el('div','ws-counts');
    const count = (n,label,cls) => {const e=el('div',cls); e.append(el('b',null,n),el('span',null,label)); counts.append(e)};
    count('+' + fmtG(s.tormentG || 0),L('Premia Grozy','Bonus Dread'),'torment');
    count(s.scared,L('Spłoszeni','Scared off'),'scared');
    count(s.loot,L('Zabrany łup','Loot taken'),'loot');
    const forecast = el('button','ws-forecast');
    forecast.id='wave-forecast'; forecast.type='button';
    const copy = el('div'), lineup = el('div','ws-lineup');
    if (nx?.length) {
      const fog = !mods.revealAll && nx.some(e=>e.fog);
      copy.append(el('b',null,L('Fala ','Wave ') + (run.wave+1) + '  ›'),
        el('span',null,(fog ? L('Mgła','Fog') : L('Herosi','Party') + ' ' + nx.length) + L('  ·  Głód ','  ·  Hunger ') + hungerNeed(run.wave+1)));
      if (fog) lineup.append(el('b',null,'?'));
      else {
        nx.slice(0,3).forEach(e=>lineup.append(ydPortrait(e)));
        if (nx.length > 3) lineup.append(el('b',null,'+'+(nx.length-3)));
      }
      forecast.setAttribute('aria-label',L('Zwiad na następną falę','Scout the next wave'));
      forecast.addEventListener('click',()=>ydSummaryScout(m));
    } else {
      copy.append(el('b',null,L('Historia fal  ›','Wave history  ›')),el('span',null,L('Zobacz rozliczenie','See the accounts')));
      forecast.addEventListener('click',()=>detail('ledger'));
    }
    forecast.append(copy,lineup);
    story.append(event,counts,forecast);

    // Keep the run history directly on the result screen. Reuse the ledger's
    // recorded scores, including the hunger threshold on each bar.
    const history = el('section','ws-history');
    const label = el('div','ws-chart-label'), title = L('Esencja z fal','Essence per wave');
    const legend = el('div','ws-legend');
    legend.append(el('span','need',L('Głód','Hunger')),el('span','loss',run.oneHeart ? L('Porażka','Defeat') : L('Utrata PŻ Gloomhearta','Gloomheart HP lost')));
    label.append(el('b',null,title),legend);
    history.append(label);
    const chart = waveChart(history,run.waves,run.wave);
    chart.id = 'wave-history';
    const columns=chart.querySelectorAll('.wc');
    for (const w of run.waves) {
      const col = columns[w.wave - 1];
      if (!col) continue;
      const hint = L('Fala ','Wave ') + w.wave + ' · ' + w.score + L(' Esencji',' Essence') +
        (w.hunger?.need ? L(' · Głód ',' · Hunger ') + w.hunger.need : '') +
        (w.hunger?.starved ? L(' · Głód Gloomhearta',' · Starvation') : w.crystalLost && run.oneHeart ? L(' · Kradzież Gloomhearta',' · Gloomheart stolen') : w.crystalLost || w.hunger?.ate ? L(' · Utrata PŻ Gloomhearta',' · Gloomheart HP lost') : '');
      col.title = hint;
      col.querySelector('i')?.removeAttribute('title');
      col.setAttribute('role','img');
      col.setAttribute('aria-label',hint);
    }
    body.append(ledger,history,story);
  }

  function renderWave(card, m) {
    const H = fl.hunger, ate = !!H?.ate;
    card.classList.add('ws');
    card.classList.toggle('ws-report',!!m.details);
    card.classList.toggle('ws-loss',!!fl.crystalLost || ate);
    const title = fl.crystalLost ? L('Gloomheart traci 1 PŻ','Gloomheart loses 1 HP') : ate ? L('Gloomheart osłabł','Gloomheart weakened') : L('Fala odparta','Wave held');
    const header = el('header','ws-head'), left = el('div');
    left.append(el('span',null,waveName()+'  ·  '+mmss(fl.time)),el('h2',null,title));
    if(run.ydWaveXP){
      const up=run.ydLevelAfter>run.ydLevelBefore;
      const earned=el('small','profile-xp'+(up?' is-level':''),'+'+run.ydWaveXP+' EXP'+(up?' · ↑ '+ydLevelLabel(run.ydLevelAfter):''));
      earned.id='wave-xp';left.append(earned);
    }
    header.append(left);
    const stat = (id, sprite, value, label) => {
      const box = el('div','ws-stat'), total = el('b',null,value);
      box.id = id;total.prepend(ydPixelIcon(sprite));
      box.append(total,el('span',null,label));header.append(box);return box;
    };
    stat('wave-crystals',run.crystals?'heart':'lost',run.crystals+'/'+run.maxCrystals,run.oneHeart ? L('Gloomheart','Gloomheart') : L('PŻ Gloomhearta','Gloomheart HP'));
    const crowns=run.daily&&!run.daily.scored?stat('wave-day','trophy','-',L('Trening','Practice')):stat('wave-crowns','crown','+'+(run.ydWaveCoins||0),L('Korony','Crowns'));
    m.rewards??=ydReportRewards();
    if(!run.daily&&m.rewards.jobs.length)crowns.append(ydUnclaimedLabel(m.rewards));
    const body = el('div',m.details ? 'ws-detail' : 'ws-brief');
    card.append(header,body);
    if (m.details) waveDetails(body,card,m);
    else waveBrief(body,card,m);
    if (H?.ate && !m.alarmed) { m.alarmed = true; setTimeout(() => { if (modalKind === 'wave') crystalAlarm(); }, reduceMotion ? 0 : 900); }
    if (!m.details) ydWaveStrip(card,m);
    // the way on
    const foot = el('div', 'scr-foot'); card.appendChild(foot);
    const pu = run.pendingUpgrades, fp = pu.length + (run.freePicks || 0) + (mods.patron && run.wave % 2 === 0 ? mods.patron : 0);
    const nb = btn('primary', ydShopCta(), fp ? L('Gratis × ', 'Free × ') + fp + (pu.some(p => p.src === 'boss') ? ' ★' : '') : null, () => { closeModal(); afterSummary(); });
    nb.id = 'wave-next'; foot.appendChild(nb);
    const mr = el('div', 'minirow'), dn = el('p', 'note', '');
    const det = el('button', 'mini' + (m.details ? '' : ' strong'), m.details ? L('‹ Wróć', '‹ Back') : L('Szczegóły', 'Details')); det.type = 'button'; det.id = 'wave-details';
    det.addEventListener('click', () => { m.details = !m.details; if (m.details) m.tab = 'ledger'; card.classList.remove('enter'); card.innerHTML = ''; renderWave(card, m); });
    mr.appendChild(det);
    const sq = el('button', 'mini', L('Zapisz i wyjdź', 'Save & exit')); sq.type = 'button'; sq.id = 'wave-save'; sq.title = L('Zapisz run i wróć do menu', 'Save the run and go to the menu'); sq.addEventListener('click', () => { saveRun('summary'); closeModal(); openModal({ type: 'start' }); }); mr.appendChild(sq);
    if (m.details) {
      const q = el('button', 'mini', L('Zakończ', 'End run')); q.type = 'button'; q.id = 'wave-retire';
      q.addEventListener('click', () => { if (!q.dataset.sure) { q.dataset.sure = '1'; q.textContent = L('Na pewno?', 'Are you sure?'); return; } closeModal(); endRun(L('Run zakończony po fali ' + run.wave + '.', 'You ended the run after wave ' + run.wave + '.'), 'quit'); });
      mr.appendChild(q);
    }
    foot.appendChild(mr);
    dn.textContent = m.logNote || L('Zapisuję falę...', 'Saving the wave...'); if (m.details && m.tab === 'ledger') body.querySelector('.flist').appendChild(dn);   // 1.27: the save note is for testers: only under Szczegóły
    const resizeReport=m.details&&ydReportPages(body.querySelector('.flist'),'wave-'+m.tab,body.querySelector('.seg .on').textContent,m);
    if (!m.logNote) Promise.resolve(run.lastLog).then(() => { m.logNote = (logText(run.logState) || '') + L(' Run zapisany na tym urządzeniu.', ' Run saved locally.'); if (dn.isConnected) {dn.textContent = m.logNote;resizeReport();} });
  }

  // Each detailed report can span several pages of complete rows.
  function waveLedger(body, m) {
    const s = fl.stats, H = fl.hunger, ate = !!(H?.ate || H?.starved);
    const {heart:heartTotal, tithe, mine} = waveAmounts();
    const heart = Math.max(0,heartTotal - (s.essSurplus || 0));
    { const fp = el('p', 'note fearline'); fp.id = 'wave-fear-line';   // 1.24 (B, P1-4): scaring is a way too, so it is said even at 0
      fp.innerHTML = L('Przetrzymani przez co najmniej ', 'Held for at least ') + TORMENT_GOAL_SECONDS + ' s · <b>' + (s.tormented || 0) + '</b><br>' +
        '<span class="sc">' + L('Spłoszeni', 'Scared off') + ' <b>' + s.scared + '</b></span> · ' + L('Zabici', 'Killed') + ' <b>' + s.kills + '</b>';
      body.appendChild(fp); }
    crystalWhy(body, H, H?.fedAmt ?? fl.fed ?? 0);   // 1.24 (D, P0-2)
    heartLines(body, H);   // 1.26: what the heart took, the Danina, a new level, the monsters that will stand up
    // the reckoning (1.01-1.04 had a screen of its own): Groza x the multipliers = Esencja, the heart's share, what is yours
    const rk = el('div', 'reck' + (ate ? ' ate' : ''));
    const part = (cls, html) => { const sp = el('span', cls); sp.innerHTML = html; rk.appendChild(sp); };
    part('g', L('Groza ', 'Dread ') + '<b>' + fmtG(fl.base) + '</b> × ' + L('średni mnożnik ', 'average multiplier ') + fmt2(fl.base > 0 ? fl.score / fl.base : 1) + ' = <b class="e">' + (H?.starved ? preciseEssence(fl.score) : fmtE(fl.score)) + '</b>');
    if (H?.starved) part('h', '♥ <b>−' + preciseEssence(heart) + '</b> ' + L('i', 'and') + ' <b>−' + preciseEssence(fl.stats.heartTook || 0) + '</b>' + L(' z sakiewki', ' from purse'));
    else if (H) part('h', H.fedWave ? '♥ <b>−' + fmtE(heart) + '</b>' : H.ate ? '♥ ' + L('za mało: ', 'short: ') + '<b>−' + fmtE(heart) + ' −' + fmtE(H.tookPurse || 0) + L(' z sakiewki · −1 PŻ Gloomhearta', ' from purse · −1 Gloomheart HP') + '</b>' : '♥ <b>−' + fmtE(heart) + '</b> ' + L('i', 'and') + ' <b>−' + fmtE(H.tookPurse || 0) + '</b>' + L(' z sakiewki', ' from purse'));
    if (s.essGlut > 0) part('m', L('Obżarstwo +', 'Gluttony +') + fmtE(s.essGlut));
    if (s.essSurplus > 0) part('h', L('Nadwyżka dla Gloomhearta −','Excess to Gloomheart −') + fmtE(s.essSurplus));
    if (tithe > 0) part('t', L('Danina ', 'Tithe ') + '<b>' + fmtE(tithe) + '</b>');
    part('m', L('dla Ciebie ', 'yours ') + '<b>+' + fmtE(mine) + '</b>' + (run.lastIncome ? ' <small>' + L('+' + run.lastIncome + ' dochodu po fali', '+' + run.lastIncome + ' income after the wave') + '</small>' : ''));
    body.appendChild(rk);
    fl.heroes.filter(h => h.nemesis).forEach(h => {   // 1.23: the bounty on a Nemezis of this wave: paid, or he got away (and comes back)
      const p = el('p', 'note', L('Nagroda za głowę: ', 'Bounty: ') + bountyOf(h.entry) + L(' Esencji · ', ' Essence · ') + heroName(h) + ': ' + (h.dead ? L('wypłacona.', 'paid.') : h.fled ? L((h.female ? 'uciekła' : 'uciekł') + ', wróci z wyższą nagrodą.', 'got away, will be back with a higher bounty.') : L('wciąż w lochu.', 'still in the dungeon.'))); p.style.color = '#ffd27a'; body.appendChild(p);
    });

    if(run.ydWaveXP){
      body.append(el('div','yd-unlock','+'+run.ydWaveXP+' EXP · '+L('Poziom konta ','Account level ')+run.ydLevelAfter));
      ydAccountMilestones.forEach((min,i)=>{
        if(run.ydLevelBefore<min&&run.ydLevelAfter>=min){
          const face=ydAvatarName(i+10),frame=ydFrameName(i+1);
          body.append(el('div','yd-unlock',ydLevelLabel(min)+L(' · Awatar „',' · Avatar “')+face+
            L('” i ramka „','” and frame “')+frame+L('”. Odbierz nagrodę w Karierze.','”. Claim your reward in Career.')));
        }
      });
    }
    if(run.ydWaveCoins)body.appendChild(el('div','yd-unlock','♛ +'+run.ydWaveCoins+L(' do skarbca',' to treasury')));
    if(run.ydReadyQuests?.length){
      const jobs=el('div','yd-unlock ws-unclaimed');
      jobs.append(el('b','',ydOfficeRewardsTitle()));
      for(const name of run.ydReadyQuests){
        const q=m.rewards.jobs.find(q=>q.name===name);
        jobs.append(el('div','',q?name+' · '+ydReportRewardValue(q):name));
      }
      body.append(jobs);
    }
    for(const q of run.ydQuests||[])body.appendChild(el('div','yd-unlock',q));
    for(const award of run.ydAwards||[])body.appendChild(el('div','yd-unlock','✦ '+award));
    waveChart(panel(body, L('Esencja z fal', 'Essence per wave'), L('kreska oznacza głód','tick marks hunger')), run.waves, run.wave);
    m.fun = m.fun || waveFun();
    if (m.fun.length) {
      const fr = el('div', 'fun');
      m.fun.forEach(f => { const d = el('div', 'fs'); d.appendChild(el('span', null, f.l)); d.appendChild(el('b', null, f.v)); d.appendChild(el('small', null, f.d)); fr.appendChild(d); });
      body.appendChild(fr);
    }
  }
  function waveDetails(body, card, m) {
    const s = fl.stats, H = fl.hunger;
    const TABS_W = [['ledger',L('Bilans','Ledger')], ['heroes', L('Herosi', 'Heroes')], ['items', L('Obrona', 'Defense')], ['nums', L('Liczby', 'Numbers')]], cur = m.tab || 'ledger';
    const seg = el('div', 'seg');
    if (ydNextParty().length) TABS_W.splice(1,0,['scout',L('Zwiad','Scout')]);
    TABS_W.forEach(([id, label]) => {
      const b = el('button', id === cur ? 'on' : '', label);
      b.type = 'button'; b.id = 'wtab-' + id;
      if (id === 'scout') {
        b.setAttribute('aria-haspopup','dialog');
        b.setAttribute('aria-label',L('Raport zwiadu','Scout report'));
        b.addEventListener('click',()=>ydSummaryScout(m));
      } else {
        b.setAttribute('aria-pressed',String(cur===id));
        b.addEventListener('click', () => { if (m.tab === id) return; m.tab = id; card.classList.remove('enter'); card.innerHTML = ''; renderWave(card, m); });
      }
      seg.appendChild(b);
    });
    body.appendChild(seg);
    const box = el('div', 'panel segpanel'), list = el('div', 'flist' + (cur === 'nums' ? ' grid2' : '')); box.appendChild(list); body.appendChild(box);
    if (cur === 'ledger') {
      const src = [[L('Rany', 'Wounds'), s.dmgPts, '#ff8a7a'], [L('Strach', 'Fear'), s.fearPts, '#c3b2ff'], [L('Ucieczki', 'Fled'), s.scarePts, '#8a6fe0'], [L('Zabici', 'Kills'), s.killPts, '#d8434f'], [L('Łup', 'Loot'), s.lootPts, '#f2b94b'],
        ['Combo', s.comboPts || 0, '#a9d4da'], [L('Reakcje', 'Reactions'), s.reactPts || 0, '#ff9a3c'], [L('Uczta', 'Feast'), s.feastPts || 0, '#ff9aa4'], [L('Inne', 'Other'), (s.crystalPts || 0) + (s.lostPts || 0) + (s.lonePts || 0) + (s.splitPts || 0) + (s.healPts || 0), '#7d7590']].filter(r => r[1] > 0.05);
      const tot = src.reduce((a, r) => a + r[1], 0) || 1;
      const ps = panel(list, L('Skąd Esencja', 'Where Essence came from'), L('Groza ', 'Dread ') + fmtE(fl.base) + L(' × średnio ', ' × avg ') + fmt2(fl.base > 0 ? fl.score / fl.base : 1));
      const sb = el('div', 'srcbar'); src.forEach(r => { const i = el('i'); i.style.width = (100 * r[1] / tot).toFixed(1) + '%'; i.style.background = r[2]; i.title = r[0]; sb.appendChild(i); }); ps.appendChild(sb);
      const lg = el('div', 'srclg');
      src.slice().sort((a, b) => b[1] - a[1]).slice(0, 4).forEach(r => { const d = el('span'), dot = el('i'); dot.style.background = r[2]; d.appendChild(dot); d.appendChild(document.createTextNode(r[0] + ' ' + fmtE(r[1]))); lg.appendChild(d); });
      if (!src.length) lg.appendChild(el('span', null, L('Ta fala nic nie dała.', 'This wave earned nothing.')));
      ps.appendChild(lg);
      frow(list,L('Premia Grozy za czas w bólu lub strachu · +','Bonus Dread for time spent wounded or afraid · +') + fmtG(s.tormentG || 0) +
        L(' (wliczona w rany i strach).',' (included in wounds and fear).'));
      waveLedger(list, m);
      if(s.bodies)frow(list,L('Odkrycia ciał · ','Bodies discovered · ')+s.bodies+
        (s.bodiesAfterNews?L('  (w tym po usłyszeniu wieści · ','  (after hearing the news · ')+s.bodiesAfterNews+')':''));
      if (!ydNextParty().length) { list.tabIndex=0; return; }
      // Last wave's accounting stays in the ledger. Scouting uses one shared report.
      const items = [s.swaps ? L('wymiany: ', 'swaps: ') + s.swaps : '', s.potionsGiven ? L('podane mikstury: ', 'potions given: ') + s.potionsGiven : '', s.charms ? L('talizmany: ', 'charms: ') + s.charms : '', s.amulets ? L('amulety: ', 'amulets: ') + s.amulets : '', s.boots ? L('buty: ', 'boots: ') + s.boots : '',
        s.gearGiven ? L('przekazane: ', 'handed over: ') + s.gearGiven : '', s.bodyLoot ? L('z ciał: ', 'from bodies: ') + s.bodyLoot : '', s.gearKnocked ? L('wybite: ', 'knocked away: ') + s.gearKnocked : '', s.lanternOut ? L('zgaszone latarnie: ', 'lanterns out: ') + s.lanternOut : '', s.bombCook ? L('bomby w ogniu: ', 'bombs in fire: ') + s.bombCook : ''].filter(Boolean);   // 1.20
      if (H && H.ate) frow(list, L('Gloomheart chciał ' + H.need + ' Esencji. Fala dała ' + fmtE(fl.score) + ', z sakiewki wzięło ' + fmtE(H.tookPurse || 0) + '. Zabrakło Esencji. Gloomheart stracił 1 PŻ.', 'The Gloomheart wanted ' + H.need + ' Essence. The wave gave ' + fmtE(fl.score) + ', your purse ' + fmtE(H.tookPurse || 0) + '. Not enough Essence. The Gloomheart lost 1 HP.'), 'heart');
      else if (H && !H.fedWave) frow(list, L('Gloomheart chciał ' + H.need + ' Esencji, fala dała ' + fmtE(fl.score) + '. Brakujące ' + fmtE(H.tookPurse || 0) + ' wzięło z Twojej sakiewki' + (H.credit ? ' (Kredyt krwi: Głód następnej fali +' + H.credit + ')' : '') + '.', 'The Gloomheart wanted ' + H.need + ' Essence, the wave gave ' + fmtE(fl.score) + '. It took the missing ' + fmtE(H.tookPurse || 0) + ' from your purse' + (H.credit ? ' (Blood Credit: next Hunger +' + H.credit + ')' : '') + '.'), 'heart');
      else if (H) frow(list, L('Gloomheart wziął pierwsze ' + H.need + ' Esencji' + (H.fedAt != null ? ' (syte w ' + mmss(H.fedAt) + ')' : '') + ', potem Daninę ' + fmtE(H.tithe || 0) + ' do Nasycenia.', 'The Gloomheart took the first ' + H.need + ' Essence' + (H.fedAt != null ? ' (full at ' + mmss(H.fedAt) + ')' : '') + ', then a Tithe of ' + fmtE(H.tithe || 0) + ' for Satiety.'), 'heart');
      if (s.essSurplus > 0) frow(list, surplusRule(run.wave), 'heart');
      frow(list, L('Esencja: +' + run.lastIncome + ' po fali' + (run.lastInterest ? ' (odsetki ' + run.lastInterest + ')' : '') + ', masz ' + Math.floor(run.essence) + '.', 'Essence: +' + run.lastIncome + ' after the wave' + (run.lastInterest ? ' (interest ' + run.lastInterest + ')' : '') + ', you have ' + Math.floor(run.essence) + '.'), 'ess');
      frow(list, m.out ? L('Plotki: uciekinierzy opowiedzą o ' + nWord(m.rr, 'pokoju', 'pokojach', 'pokojach') + ' i ' + nWord(m.rt, 'pułapce', 'pułapkach', 'pułapkach') + ', które ich zraniły albo przestraszyły. Przestaw je albo postaw Zasłonę.', 'Rumours: runaways will tell of ' + nWord(m.rr, '', '', '', 'room', 'rooms') + ' and ' + nWord(m.rt, '', '', '', 'trap', 'traps') + ' that hurt or scared them. Move them or place a Veil.') : L('Nikt nie wyszedł żywy: Twoje sekrety są bezpieczne.', 'Nobody got out alive: your secrets are safe.'));
      if (s.treasureTale) frow(list, L('Opowieści o skarbach: następna fala zaczyna z Chciwością +', 'Treasure tales: the next wave starts with Greed +') + fmt2(s.treasureTale) + '.', 'ess');
      if (s.greedKept) frow(list, L('Zabrany łup: chciwość +' + fmt2(s.greedKept) + ' do końca runu (razem +' + fmt2(run.greedKeep) + ').', 'Loot taken: greed +' + fmt2(s.greedKept) + ' for the rest of the run (total +' + fmt2(run.greedKeep) + ').'), 'ess');
      frow(list, L('Gildia słyszy o chciwości ×' + fmt2(run.greedRep || 1) + ': przywódca +' + f1(huntersLv()) + ' poziomu' + (huntersN(run.greedRep || 1) ? ', przyjdą łowcy skarbów (' + huntersN(run.greedRep || 1) + ')' : '') + '.', 'The guild hears of greed ×' + fmt2(run.greedRep || 1) + ': leader +' + f1(huntersLv()) + ' levels' + (huntersN(run.greedRep || 1) ? ', treasure hunters coming (' + huntersN(run.greedRep || 1) + ')' : '') + '.'));
      if (s.breach || s.breachOpen) {
        const price = breachPatchCost(run.wave + 1);
        frow(list, (s.breach ? L('Ta fala weszła przez wyłom. ', 'This wave came in through the breach. ') : L('Wyłom wciąż jest otwarty. ', 'The breach is still open. ')) +
          L('Przed następną falą naprawa kosztuje ' + price + ' Esencji.', 'Patching it before the next wave costs ' + price + ' Essence.'), 'wave');
      }
      if (s.preps) frow(list, L('Drużyna szykowała się ' + s.preps + '× przed groźnym pokojem. Przeciw temu: Runa, Ołtarz, Wabik.', 'The party got ready ' + s.preps + '× before a dangerous room. Counters: Rune, Altar, Decoy.'));
      if (s.runeBlocks || s.altarBlocks || s.alarms) frow(list, L('Budowle zadziałały: ', 'Buildings worked: ') + [s.runeBlocks ? L('runa ', 'rune ') + s.runeBlocks + '×' : '', s.altarBlocks ? L('ołtarz ', 'altar ') + s.altarBlocks + '×' : '', s.alarms ? L('wabik ', 'decoy ') + s.alarms + '×' : ''].filter(Boolean).join(', ') + '.');
      if (s.detours || s.gotLost) frow(list, L('Błądzenie: złe skręty ' + s.detours + ', zgubieni ' + s.gotLost + '.', 'Wandering: wrong turns ' + s.detours + ', got lost ' + s.gotLost + '.'));
      if (items.length) frow(list, L('Przedmioty bohaterów: ', 'Hero items: ') + items.join(', ') + '.');
      if (s.faithOut) frow(list, L('Kapłanowi zabrakło wiary ' + s.faithOut + '×.', 'The priest ran out of faith ' + s.faithOut + '×.'));
      if (s.sapped) frow(list, L('Saperzy rozmontowali na dobre: ', 'Sappers took apart for good: ') + s.sapped + '.');
      { const rk = rankOf(run.total); frow(list, L('Ranga runu: ', 'Run rank: ') + rk.name + ' (' + Math.round(run.total) + L(' Esencji', ' Essence') + (rk.next ? L(', następna: ' + rk.next[1] + ' od ' + rk.next[0], ', next: ' + rk.next[1] + ' at ' + rk.next[0]) : '') + ').'); }
    } else if (cur === 'heroes') {
      fl.heroes.forEach(h => {
        const r = el('div', 'hrow'), l = el('span');
        const ic = el('span', 'hi'); ic.innerHTML = classIconSvg(h.type, h.T.color); l.appendChild(ic);
        l.appendChild(el('b', null, heroName(h))); l.appendChild(el('small', null, ' ' + className(h).toLowerCase() + ' ' + h.lvl + (h.boss ? ' · boss' : '')));
        r.appendChild(l); r.appendChild(el('span', 'f-' + (h.dead ? 'dead' : h.carriedOut ? 'crystal' : h.fleeing ? 'scared' : 'left'), fate(h)));
        list.appendChild(r);
      });
      if (!fl.heroes.length) frow(list, L('Brak bohaterów.', 'No heroes.'));
    } else if (cur === 'items') {
      const rows = Object.keys(fl.byType).filter(k => !TOOLS[k] && ITEMS[k]).map(k => ({ k, b: fl.byType[k], pts: fl.byType[k].pts + fl.byType[k].passivePts + fl.byType[k].fearPts })).filter(r => r.pts > 0.05 || r.b.placed > 0).sort((a, b) => b.pts - a.pts);
      const mx = Math.max(0.01, ...rows.map(r => r.pts));
      rows.forEach(r => { const d = el('div', 'irow'), bar = el('i'); bar.style.width = Math.max(2, Math.round(100 * r.pts / mx)) + '%'; const bw = el('span', 'bw'); bw.appendChild(bar); d.appendChild(el('span', null, ITEMS[r.k].name)); d.appendChild(bw); d.appendChild(el('b', null, fmtE(r.pts) + ' · ' + r.b.hits + L(' traf.', ' hits'))); list.appendChild(d); });
      if (!rows.length) frow(list, L('Żaden element nic nie dał w tej fali.', 'No element earned anything this wave.'));
    } else if (cur === 'nums') {
      const cell = (label, v) => { const c = el('div', 'cell'); c.appendChild(el('span', null, label)); c.appendChild(el('b', null, String(v))); list.appendChild(c); };
      if (combatMode()==='classic') {
      cell(L('Krytyk / draśn. / pudło', 'Crit / graze / miss'), s.checkCrit + ' / ' + s.checkOk + ' / ' + s.checkMiss);
      cell(L('Ciosy z pamięci', 'Hits from memory'), String(s.memFires || 0));
      } else {
        cell(L('Automatyczne aktywacje', 'Automatic triggers'), s.autoFires||0);

      }
      cell(L('Najwyższe combo', 'Top combo'), '×' + fmt2(1 + 0.25 * (s.maxCombo - 1)));
      cell(L('Łup: zobaczony / zabrany', 'Loot: seen / taken'), s.lootSeen + ' / ' + s.loot);
      cell(L('Rozbrojone / odczynione', 'Disarmed / dispelled'), s.disarmed + ' / ' + s.blessed);
      cell(L('Plotki: pokoje / pułapki', 'Rumours: rooms / traps'), s.rumorRooms + ' / ' + s.rumorTraps);
      cell(L('Zapadnie / klatki', 'Trapdoors / cages'), s.falls + ' / ' + s.cages);
      cell(L('Gloomheart / dla Ciebie', 'Gloomheart / yours'), fmtE(waveAmounts().heart + waveAmounts().tithe) + ' / ' + fmtE(waveAmounts().mine));
      cell(L('Czas / przyspieszenie', 'Time / fast-forward'), mmss(fl.time) + ' / ' + Math.round(s.ffTime) + ' s');
      cell(L('Osobno: zwiad / sam / zgubiony (s)', 'Apart: scouting / alone / lost (s)'), Math.round(s.splitTime || 0) + ' / ' + Math.round(s.loneTime || 0) + ' / ' + Math.round(s.lostTime || 0));   // 1.17: these rows were only in the unused statsTable
      cell(L('Rozglądania / monety / pułapki z szukania', 'Look-arounds / coins / traps found searching'), (s.looks || 0) + ' / ' + (s.goldFound || 0) + ' / ' + (s.lookTraps || 0));
      cell(L('Narada: dom / szturm / chwila · sami do domu', 'Council: home / attack / wait · went home alone'), (s.councilHome || 0) + ' / ' + (s.councilStorm || 0) + ' / ' + (s.councilMore || 0) + ' · ' + (s.goHome || 0));
      cell(L('Słyszane zza ściany / wieści o śmierci', 'Heard through walls / news of deaths'), (s.heard || 0) + ' / ' + (s.newsDeaths || 0));
      cell(L('Rozłam: grupy / bunty (udane) / obrażeni / powroty', 'Rifts: groups / mutinies (won) / sulking / rejoined'), (s.rifts || 0) + ' / ' + (s.mutinies || 0) + ' (' + (s.mutinyWins || 0) + ') / ' + (s.sulks || 0) + ' / ' + (s.merges || 0));   // 1.19
      cell(L('Ekwipunek: z ciał / podane (amulety) / przydział / oferty / za ciężkie / latarnia ratuje / łom', 'Gear: from bodies / given (amulets) / assigned / offers / too heavy / lantern saves / crowbar'), (s.bodyLoot || 0) + ' / ' + (s.gearGiven || 0) + ' (' + (s.amuletGiven || 0) + ') / ' + (s.lootAssign || 0) + ' / ' + (s.lootOffer || 0) + ' / ' + (s.tooHeavy || 0) + ' / ' + (s.lanternSaves || 0) + ' / ' + ((s.crowbarGate || 0) + (s.crowbarCage || 0)));   // 1.20
      cell(L('Więzi: pary / żałoba (zemsta) / nie zostawię (uratowani) / mistrz: uwagi, pochwały / kpiny / kłótnie (przerwane) / sprzeciw nad ciałem / zakłady: wygrane-przegrane', 'Bonds: pairs / grief (revenge) / leave no one (saved) / mentor: notes, praise / mockery / quarrels (stopped) / protest over a body / bets: won-lost'),
        (s.bonds || 0) + ' / ' + (s.griefs || 0) + ' (' + (s.revengeVows || 0) + ') / ' + (s.noLeave || 0) + ' (' + (s.noLeaveSaved || 0) + ') / ' + (s.mentorWatch || 0) + ', ' + (s.mentorProud || 0) + ' / ' + (s.rivalMock || 0) + ' / ' +
        (s.quarrels || 0) + ' (' + (s.quarrelStops || 0) + ') / ' + (s.lootDeadObject || 0) + ' / ' + (s.betsWon || 0) + '-' + (s.betsLost || 0));   // 1.21
      cell(L('Finał: eskorta / przekazania / ostatni bastion / poświęcenia / ty pierwszy / opukane / nie tędy / szyk', 'Finale: escort / hand-overs / last stand / sacrifices / you first / walls tapped / not this way / formation'),
        (s.escortForms || 0) + ' (' + (s.guardSoaks || 0) + ') / ' + (s.handOvers || 0) + ' / ' + (s.lastStands || 0) + ' / ' + (s.sacrifices || 0) + ' (' + (s.sacrificeFired || 0) + ') / ' + (s.youFirst || 0) + ' / ' +
        (s.taps || 0) + ' (' + (s.tapFound || 0) + ') / ' + (s.notThisWay || 0) + ' / ' + (s.frontLines || 0) + ', ' + (s.woundedBack || 0));   // 1.22
      cell(L('Zawzięci: w fali / nagrody (Esencja) / urazy (załatwione) / ostrzeżenia / pamięć poległych', 'Vengeful: in wave / bounties (Essence) / grudges (settled) / warnings / memory of the fallen'),
        (s.nemeses || 0) + ' / ' + (s.bounties || 0) + ' (' + Math.round(s.essBounty || 0) + ') / ' + (s.grudgeHits || 0) + ' (' + (s.grudgeDone || 0) + ') / ' + (s.nemesisWarn || 0) + ' / ' + (s.fallenMemory || 0));   // 1.23
      cell(L('Kwestie o tym, co widzieli / zamienione / pominięte', 'Lines about what they saw / swapped / dropped'), (s.sawTalk || 0) + ' / ' + (s.lineSwap || 0) + ' / ' + (s.lineDrop || 0));   // 1.17.1
    }
    list.tabIndex = 0;
  }

  /* ----- the shop ----- */
  // 1.05 (a tester bought Chór potępionych without a single portrait): does the card work with what stands in the dungeon?
  const MON_T = Object.keys(MONSTERS), LOOT_T = ['loot', 'lpotion', 'loot2', 'loot3', 'lcursed', 'heavychest'];
  const CARD_NEEDS = { spikes: ['spikes'], walls: ['arrows', 'fire', 'portrait', 'eyes', 'mirror'], powder: ['powder'], arrows: ['arrows'], gate: ['gate'], web: ['web'], fire: ['fire'], mimic: ['mimic'],
    trapdoor: ['trapdoor'], cage: ['cage'], portrait: ['portrait'], spider: ['spider'], ghost: ['ghost'], monster: MON_T, loottrap: LOOT_T, sticky: ['spikes'], wildfire: ['fire', 'powder', 'arrows'],
    choir: ['portrait'], hgallery: ['ghost', 'portrait'], firepit: ['trapdoor'], cageghost: ['cage'], monsterroar: MON_T, sharp: ['spikes', 'arrows', 'archer', 'goblin', 'mimic', 'bats'], heavy: ['gate', 'ogre', 'trapdoor', 'boulder', 'junkheap', 'jailer', 'slaggolem', 'hoarder', 'bridgetroll'],
    oil: ['fire', 'powder'], venom: ['spider', 'shaman', 'jelly'], pack: MON_T, well: ['trapdoor'], golddust: ['loot'], reliquary: ['loot3'], greed: LOOT_T, nopick: LOOT_T,
    // 1.18: a komnata (k_) or a room effect (r_) in the dungeon; the card's req asks the same when the shop rolls it, this says it
    // again when it was taken down after the roll ("Brak w lochu: Kuźnia.")
    drawers: ['k_junk'], cell: ['k_prison'], frames: ['k_gallery'], restock: ['k_forge'], lullsleep: ['k_nursery'], ambush: ['k_goblin'], cocoons: ['k_spider'],
    cauldron: ['k_ogre'], batscatter: ['k_bats'], skullwall: ['k_ossuary'], strip: ['k_armory'], falsecall: ['k_haunt'], wisps: ['r_fog'], mire: ['r_swamp'],
    farecho: ['r_grotto'], risen: ['r_crypt'], vaultsnap: ['r_vault'], deepsleep: ['r_haven'], gearlink: ['r_gears'], body: ['r_hush'], blackice: ['r_ice'], tainted: ['lpotion'] };
  const CARD_ALL = { hgallery: true };   // 1.18: needs every one of them (a ghost in a room with a portrait), not just one
  const needHas = t => ITEMS[t] && ITEMS[t].tool && (KINDS[t] || ITEMS[t].rt) ? fl.rooms.some(R => KINDS[t] ? R.rk === KINDS[t] : R.rt === ITEMS[t].rt) : [...fl.items.values()].some(it => it.type === t && !it.temp);
  function kindShort(u) {
    if (u.kind === 'unlock') return L('odblokowanie', 'unlock') + effWords(u.unlock).map(w => ' · ' + w.toLowerCase()).join('');   // 1.24 (B, P1-4)
    if (u.kind === 'instant') return RAR_NAME[u.rar] + L(' · od razu', ' · instant');
    const n = run.deck.filter(x => x === u.id).length;
    return RAR_NAME[u.rar] + (u.unique ? L(' · unikat', ' · unique') : '') + (fuses(u) ? L(' · połączy się w ★', ' · fuses into ★') : n ? L(' · w talii: ', ' · in deck: ') + n : '');   // 1.24
  }
  function renderShop(card, m) {
    const build = fl && fl.phase === 'build';
    ydCancelLift();
    run.stash = run.stash || [];
    const free = run.freePicks > 0, rerender = () => { card.classList.remove('enter'); card.innerHTML = ''; renderShop(card, m); };
    const head = scrHead(card, L('Fala ', 'Wave ') + run.wave, L('Sklep', 'Shop'), String(Math.floor(fl.essence)), L('Esencji', 'Essence'));
    if (!build) { card.appendChild(el('p', 'note', L('Sklep działa między falami.', 'The shop opens between waves.'))); card.appendChild(btn('primary', L('Zamknij', 'Close'), null, closeModal)); return; }
    card.classList.add('market');
    if (free) head.insertBefore(el('span', 'free-count', L('Gratis × ', 'Free × ') + run.freePicks), head.lastChild);
    // 1.15.1 (author: the tutorial's tip in the shop was gone at once, before it could be read): a card over the top of the shop
    // that stays until Rozumiem or until a card is taken (it was a message over the big button, fading after 2 s)
    if (run.tutorial && !run.shopTipDone) {
      const tip = el('div', 'shoptip'); tip.id = 'shop-tip';
      tip.appendChild(el('div', null, ydInspectHint()+L(' Przeciągnij do talii, żeby kupić. Przeciągnij z talii na oferty, żeby sprzedać.',
        ' Drag to your deck to buy. Drag back onto the offers to sell.')));
      const row = el('div', 'crow'); row.appendChild(el('span', 'step', L('Samouczek', 'Tutorial')));
      const ok = el('button', 'next', L('Rozumiem', 'Got it')); ok.type = 'button'; ok.id = 'shop-tip-ok'; ok.addEventListener('click', () => { run.shopTipDone = true; rerender(); }); row.appendChild(ok);
      tip.appendChild(row); card.appendChild(tip);
    }
    const body = el('div', 'scr-body'); card.appendChild(body);
    // Every offer stays visible. Selecting a card never spends Essence.
    const stage = el('div', 'shopstage'); body.appendChild(stage);
    const og = el('div', 'offers cards');
    og.dataset.zone='sell';
    // 1.26 Dar serca: a heart level waits: its cards take the offers' place until one is taken (or Później)
    const hk = heartOffer(), heartView = !!hk && !m.heartLater;
    const runeOn = !heartView && run.shop.rune && FAMILIES[run.shop.rune];
    const picks = heartView ? hk.ids.map((_, i) => ({ k: 'h', i })) : run.shop.ids.map((id, i) => UPG[id] ? { k: 'o', i } : null).filter(Boolean).concat(runeOn ? [{ k: 'r', i: 0 }] : []);
    const dragContext={card,m,rerender,heartView,hk};
    const cardTile = o => {
      const b = el('div', 'offer ccard ' + o.cls); b.id = o.id; b.tabIndex = 0; b.setAttribute('aria-pressed', 'false'); b.setAttribute('role', 'button'); b.setAttribute('aria-label', o.name + (o.price ? ', ' + o.price : ''));
      if (o.art && o.pick.k !== 'r') o.art.dataset.cardId = (heartView ? hk.ids : run.shop.ids)[o.pick.i];
      b.appendChild(o.art || el('div', 'cardart blank'));
      b.appendChild(el('b', null, o.name));
      b.appendChild(el('span', 'pr' + (o.ess ? ' ess' : ''), o.price));
      if (o.theme) b.appendChild(ydThemeSign(o.theme));
      if (o.badge) b.appendChild(el('i', 'cbadge', o.badge));
      ydCardInput(b,o.pick,dragContext);
      og.appendChild(b); return b;
    };
    const boughtTile = (id, extra) => { const b = el('div', 'offer ccard bought'); b.id = id; b.appendChild(el('b', null, L('Kupione', 'Bought'))); if (extra) b.appendChild(el('span', 'rdone', extra)); og.appendChild(b); return b; };
    if (heartView) {
      stage.classList.add('heartview');
      const hd = head.querySelector('.ttl'); hd.id = 'heart-head';
      hd.querySelector('h2').textContent = L('Dar Gloomhearta', "Gloomheart's Gift");
      hd.querySelector('.sub').textContent = L('Poziom ', 'Level ') + hk.lv;
      const bonus = head.querySelector('.free-count') || head.insertBefore(el('span', 'free-count'), head.lastChild);
      bonus.textContent = '♥ × ' + run.heartPicks.length;
      hk.ids.forEach((id, i) => { const u = UPG[id]; cardTile({ id: 'heart-offer-' + i, cls: 'Gloomheart rar-' + u.rar, art: ART.cardImg(u.id, false, true,fuses(u)), name: u.name, price: L('za darmo', 'free'), badge: fuses(u) ? '★' : '', theme: ydCardTheme(u), pick: { k: 'h', i } }); });
    } else {
      const view = ydFitView(), best = ydBestOffer(view);
      run.shop.ids.forEach((id, i) => {
        const u = UPG[id]; if (!u) { boughtTile('offer-' + i); return; }
        const price = priceOf(u), poor = !free && fl.essence < price, fit = cardFit(u, view);
        cardTile({ id: 'offer-' + i, cls: 'rar-' + u.rar + (u.kind === 'unlock' ? ' unlock' : '') + (poor ? ' poor' : '') + (fuses(u) ? ' fuse' : ''), art: ART.cardImg(u.id, false, true,fuses(u)), name: u.name,
          price: free ? L('za darmo', 'free') : String(price), ess: !free, badge: fuses(u) ? '★' : fit?.state === 'no' ? '!' : id === best ? '✓' : '', theme: ydCardTheme(u), pick: { k: 'o', i } });
      });
      // 1.26 Runa rodu: one rune a shop, a card in its family's colour (1.27.1: once bought its place stays, empty)
      if (runeOn) {
        const f = run.shop.rune, F = FAMILIES[f], lv = run.famLv[f] || 0, c = runePrice(lv);
        let art = null; { const ru = ART.runeTall ? ART.runeTall(f, lv + 1) : ART.rune && ART.rune(f); if (ru) { art = el('img', 'cardart runeart'); art.src = ru; art.alt = ''; art.draggable = false; } }
        const b = cardTile({ id: 'shop-rune', cls: 'rune' + (fl.essence < c ? ' poor' : ''), art, name: L('Runa · ', 'Rune · ') + F.name, price: String(c), ess: true, pick: { k: 'r', i: 0 } });
        b.style.setProperty('--fam', F.color);
      } else if (!heartView && run.shop.runeDone && FAMILIES[run.shop.runeDone]) {
        const F = FAMILIES[run.shop.runeDone], b = boughtTile('shop-rune', F.glyph + ' ' + F.name + ' · ' + L('poz. ', 'lvl ') + (run.famLv[run.shop.runeDone] || 0));
        b.classList.add('rune'); b.style.setProperty('--fam', F.color);
      }
    }
    // Gifts and regular offers share a slot size, even if a rune was bought.
    const slots = Math.max(1, og.children.length, run.shop.ids.length + (FAMILIES[run.shop.rune || run.shop.runeDone] ? 1 : 0));
    og.style.setProperty('--offer-count', slots);
    body.classList.toggle('three-across', slots > 4);
    og.classList.add('n' + og.children.length);
    stage.appendChild(og);
    const hint=el('div','shop-hint');
    hint.append(el('span','',picks.length?(ydTouchTips()?L('Przytrzymaj, by obejrzeć.', 'Hold to inspect.'):L('Najedź, by obejrzeć.','Hover to inspect.'))+L(' Przeciągnij do talii.', ' Drag to your deck.'):L('Kupiono wszystko','Sold out')));
    stage.append(hint);
    // Refresh offers with Essence only.
    const acts = el('div', 'acts');
    const act = (id, title, sub, off, fn) => { const b = el('button'); b.type = 'button'; b.id = id; b.appendChild(el('b', null, title)); b.appendChild(el('span', / (Esencji|Essence)$/.test(sub) ? 'ess' : null, sub)); b.disabled = !!off; b.addEventListener('click', fn); acts.appendChild(b); return b; };
    const rc = rerollCost();
    act('shop-reroll', L('Odśwież', 'Refresh'), rc ? rc + L(' Esencji', ' Essence') : L('gratis', 'free'), fl.essence < rc, () => { if (shopReroll(false, heartView)) { m.pick = null; m.msg = L('Nowa oferta.', 'New offer.'); } else m.msg = L('Za mało Esencji na odświeżenie.', 'Not enough Essence to refresh.'); rerender(); });

    // the deck and the stash: every slot has its place, empty ones too
    const gifts = run.deck.length - deckUsed();
    const dk = panel(body, L('Talia ', 'Deck ') + deckUsed() + '/' + run.deckSize + (gifts ? '  ♥ ' + gifts : ''), L('Schowek ', 'Stash ') + run.stash.length + '/' + stashCap() + L(' · nieaktywne', ' · inactive'), 'deckp');
    const themes = ydThemeCounter();
    if (themes) dk.firstChild.firstChild.after(themes);
    const g = el('div', 'slots');
    const hand=el('div','hand-zone'),stash=el('div','stash-zone');
    hand.dataset.zone='d';stash.dataset.zone='s';
    hand.setAttribute('aria-label',L('Talia','Deck'));stash.setAttribute('aria-label',L('Schowek','Stash'));
    g.append(hand,stash);
    const slot = (u, k, i, empty) => {
      const b = el('button', 'slot' + (k === 's' ? ' st' : '') + (u ? ' rar-' + u.rar : ' empty') + (u && isFused(u.id) ? ' fused' : '')); b.type = 'button';   // 1.24: ★
      b.dataset.ck=k;b.dataset.ci=i;
      if(u)ydCardInput(b,{k,i},dragContext);
      else b.setAttribute('aria-disabled','true');
      const label = u ? cardName(u.id) : empty;
      const slotName=(k === 's' ? L('Schowek · ', 'Stash · ') : '') + label;
      b.setAttribute('aria-label', slotName);
      if (u) {
        const image = ART.cardImg(u.id, false, true,isFused(u.id));
        if (image) b.appendChild(image);
        if (ydCardTheme(u)) b.appendChild(ydThemeSign(ydCardTheme(u)));
        b.appendChild(el('b', null, label));
        if (isGift(u.id) || isFused(u.id)) b.appendChild(el('i', 'seal', isGift(u.id) ? '♥' : '★'));
      } else b.appendChild(el('span', 'vacant', k === 's' ? '◇' : '+'));
      (k==='d'?hand:stash).appendChild(b);
    };
    { const ordI = run.deck.map((id, i) => i).filter(i => !isGift(run.deck[i])), giftI = run.deck.map((id, i) => i).filter(i => isGift(run.deck[i]));   // 1.27.5: the slots, then the gift cards
      for (let s = 0; s < Math.max(run.deckSize, ordI.length); s++) slot(ordI[s] != null ? UPG[run.deck[ordI[s]]] : null, 'd', ordI[s] != null ? ordI[s] : -1, L('wolne', 'empty'));
      giftI.forEach(i => { slot(UPG[run.deck[i]], 'd', i, ''); hand.lastChild.classList.add('giftslot'); }); }
    for (let i = 0; i < stashCap(); i++) slot(UPG[run.stash[i]], 's', i, L('schowek', 'stash'));
    dk.appendChild(g);
    if (hand.children.length+stash.children.length > 16) body.classList.add('many-cards');
    const foot = el('div', 'scr-foot'); card.appendChild(foot);
    const hp = (run.heartPicks || []).length;
    const done = btn('primary', L('Buduj falę ', 'Build wave ') + run.wave, null, closeModal); done.id = 'shop-close';
    done.title = free || hp ? L('Darmowe karty poczekają.', 'Free cards will wait.') : L('Wrócisz tu z zakładki Talia.', 'Reopen from the Deck tab.');
    foot.appendChild(acts);
    if (heartView) ydButton(foot,'heart-later',L('Później','Later'),()=>{m.heartLater=true;rerender()},'mini heartback');
    else if (hk) ydButton(foot,'heart-back',L('♥ Dar × ', '♥ Gift × ') + hp,()=>{m.heartLater=false;rerender()},'mini heartback');
    foot.appendChild(done);
    if (m.msg) { const status = el('div', 'shopmsg', m.msg); status.setAttribute('role', 'status'); card.appendChild(status); m.msg = ''; }
    // A single observer on the permanent modal also handles device rotation.
    if (!card.marketResize) {
      card.marketResize = new ResizeObserver(() => fitMarket(card));
      card.marketResize.observe(card);
    }
    requestAnimationFrame(() => fitMarket(card));
  }

  function fitMarket(card) {
    const slots = card.querySelector('.deckp .slots');
    if (!slots || !slots.clientWidth) return;
    ydFanCards(slots);
    // Select the matching composition when the device rotates, keeping
    // faces clear of the price and title even on low landscape screens.
    for (const img of card.querySelectorAll('img[data-card-id]')) {
      if (!img.clientWidth) continue;
      const wide = img.clientWidth > img.clientHeight, id = img.dataset.cardId;
      if (img.dataset.format === (wide ? 'wide' : 'tall')) continue;
      img.dataset.format = wide ? 'wide' : 'tall';
      const fused=img.dataset.fused==='1';
      const source = wide ? ART.card(id,fused) : ART.cardTall(id,fused);
      if (source && img.src !== source) img.src = source;
    }

  }

  // 1.05: buying a crystal back for Esencja is gone (only a card, Żarłoczne serce, or the continue after a lost run give one back);
  // kept for old tests only, nothing in the game calls it
  const crystalCost = () => 40 + 30 * (run.crystalsBought || 0);
  // 1.24 (D, P1-2; testers started waves 6-9 with 119-449 Esencja unspent): the cheapest element the player could put down now (traps,
  // monsters, loot, buildings; no tools, room types or komnaty), for the pulsing counter and the question before a wave
  let cheapK = '', cheapV = Infinity, cheapT = null;
  function cheapestItem() {
    if (!run || !fl) return { cost: Infinity, t: null };
    const k = fl.items.size + '|' + run.unlocked.size + '|' + (run.stage || 0) + '|' + mods.buildingCost;
    if (k !== cheapK) {
      cheapK = k; cheapV = Infinity; cheapT = null;
      ITEM_ORDER.forEach(t => { if (!ITEMS[t] || TOOLS[t] || MODES[t] || ROOMTYPES[t] || KINDS[t] || !onbOk(t) || !isOpenT(t)) return; const c = costOf(t); if (c > 0 && c < cheapV) { cheapV = c; cheapT = t; } });
    }
    return { cost: cheapV, t: cheapT };
  }
  // the question before a wave: more than half of the build's starting Esencja left and enough for the cheapest element; never in the
  // guide; "Nie pytaj więcej" is kept on this device ('yatd-noask-ess'). stats.unspentAsk / unspentGo go to the wave record.
  const NOASK_KEY = 'yatd-noask-ess';
  function askUnspent() {
    if (!run || !fl || fl.phase !== 'build' || run.tut >= 0) return false;
    let no = ''; try { no = localStorage.getItem(NOASK_KEY) || ''; } catch (e) {}
    if (no) return false;
    const e = Math.floor(fl.essence), e0 = run.essAtStart != null ? run.essAtStart : e, ch = cheapestItem();
    if (!ch.t || e < ch.cost || !(e > 0.5 * e0)) return false;
    if (run.oneHeart ? e - hungerReserve(run.wave) < ch.cost : e <= hungerNeed(run.wave)) return false;   // 1.26: a purse kept for the hunger is a choice (the heart takes from it after a hungry wave)
    fl.stats.unspentAsk = (fl.stats.unspentAsk || 0) + 1;
    openModal({ type: 'unspent', e, ch });
    return true;
  }
  // 1.25.1 (playtest brief: say what to buy, not only "you have X"): one or two things worth the Esencja left, each with why.
  // Candidates: what the tray offers now (open, unlocked, affordable) with a free spot in the dungeon. Score: a trap 3, a monster
  // 2,6, loot 1,6, a building 1; + up to 1,5 for the dearer (stronger) of what is affordable; + 1-2 for what scored in the last wave;
  // + 2 for loot when the heart is hungry (greed multiplies Esencja); + 0,6 when it fits on (or covers) the heroes' way. The second
  // is of another kind and fits in what the first leaves, when there is one.
  function suggestBuys(e) {
    if (!run || !fl) return [];
    const onWay = new Set(shortestPath().map(p => key(p[0], p[1]))), last = run.waves.length ? run.waves[run.waves.length - 1] : null;
    const lastPts = t => { const r = last && last.items && last.items[t]; return r ? (r.pts || 0) + (r.fearPts || 0) : 0; };
    const hr = hungerRisk(), C = [];
    ITEM_ORDER.forEach(t => {
      const I = ITEMS[t]; if (!I || TOOLS[t] || MODES[t] || ROOMTYPES[t] || KINDS[t] || !onbOk(t) || !isOpenT(t)) return;
      const c = costOf(t); if (!(c > 0) || c > e) return;
      let spots = 0, way = false;
      for (let y = 0; y < WH; y++) for (let x = 0; x < WW; x++) {
        if (!canPlace(t, x, y)) continue;
        spots++;
        if (!way && (onWay.has(key(x, y)) || (ACTIVE[t] && areaOf({ type: t, x, y }).some(a => onWay.has(key(a[0], a[1])))))) way = true;
      }
      if (!spots) return;
      const kind = TRAPS[t] ? 'trap' : MONSTERS[t] ? 'monster' : isLoot(t) ? 'loot' : BUILDINGS[t] ? 'building' : 'other';
      let sc = { trap: 3, monster: 2.6, loot: 1.6, building: 1, other: 0.5 }[kind] + Math.min(1.5, 1.5 * c / Math.max(3, e));
      const lp = lastPts(t), why = [];
      if (lp > 0) { sc += 1 + Math.min(1, lp / 200); why.push(L('mocne w ostatniej fali (' + Math.round(lp) + ' pkt)', 'strong last wave (' + Math.round(lp) + ' pts)')); }
      if (kind === 'loot' && hr) { sc += 2; why.push(L('chciwość pomoże nakarmić Gloomheart', 'greed helps feed the Gloomheart')); }
      if (way) { sc += 0.6; if (kind !== 'loot') why.push(L('stoi na trasie bohaterów', "on the heroes' path")); }
      if (!why.length) why.push(I.tag || '');
      C.push({ t, c, kind, sc, why: why[0] });
    });
    C.sort((a, b) => b.sc - a.sc);
    if (!C.length) return [];
    const a = C[0], rest = C.slice(1);
    const b = rest.find(q => q.kind !== a.kind && q.c <= e - a.c) || rest.find(q => q.c <= e - a.c) || rest.find(q => q.kind !== a.kind);
    return b ? [a, b] : [a];
  }
  function flashSuggest(ts) {   // the suggested tiles pulse in the tray for 6 s
    document.querySelectorAll('#tray .item.suggest').forEach(b => b.classList.remove('suggest'));
    ts.forEach(t => { const b = $('#item-' + t); if (b) b.classList.add('suggest'); });
    clearTimeout(flashSuggest.t); flashSuggest.t = setTimeout(() => document.querySelectorAll('#tray .item.suggest').forEach(b => b.classList.remove('suggest')), 6000);
  }
  function renderUnspent(card, m) {
    card.appendChild(el('div', 'sub', L('Przed falą ', 'Before wave ') + run.wave));
    card.appendChild(el('h2', null, L('Masz ' + m.e + ' Esencji', 'You have ' + m.e + ' Essence')));
    const reserve = run.oneHeart ? hungerReserve(run.wave) : 0;
    const sg = suggestBuys(m.e - reserve);
    fl.stats.unspentPicks = sg.map(q => q.t);
    const remaining = Math.max(0,m.e - reserve);
    card.appendChild(el('p', null, reserve
      ? L('Po odłożeniu ' + reserve + ' Esencji na głód zostanie Ci ' + remaining + ' na obronę. Wzmocnić loch przed falą?',
          'Keeping ' + reserve + ' Essence for hunger leaves ' + remaining + ' for defence. Reinforce the dungeon before the wave?')
      : sg.length ? L('Możesz jeszcze wzmocnić obronę przed falą.', 'You can still reinforce your defences before the wave.')
      : L('Najtańszy element to ', 'Your cheapest option is ') + ITEMS[m.ch.t].name + ' (' + m.ch.cost + ').'));
    const lab = el('label', 'askno'), cb = el('input'); cb.type = 'checkbox'; cb.id = 'unspent-noask'; lab.appendChild(cb); lab.appendChild(document.createTextNode(L(' Nie pytaj więcej', " Don't ask again")));
    const keep = () => { if (cb.checked) try { localStorage.setItem(NOASK_KEY, '1'); } catch (e) {} };
    // a suggestion: to its tab, the tile picked (its free spots light up on the map), the tile pulses
    const take = t => {
      keep(); fl.stats.unspentPick = t; closeModal();
      const tb = TABS.find(x => x.items.includes(t)); if (!trayIsOpen()) setTrayOpen(true, true); if (tb) pickTab(tb.id, t);
      selected = t; movingKey = null; movingObj = null; updateTray(); flashSuggest([t]);
    };
    if (sg.length) {
      const box = el('div', 'choices sugg');
      sg.forEach(q => { const b = btn('gold', ITEMS[q.t].name + ' · ' + q.c + L(' Esencji', ' Essence'), q.why, () => take(q.t)); b.id = 'unspent-sug-' + q.t; b.dataset.t = q.t; box.appendChild(b); });
      card.appendChild(box);
    }
    const row = el('div', 'row');
    const back = btn(sg.length ? '' : 'primary', L('Buduj dalej', 'Keep building'), null, () => { keep(); closeModal(); if (sg.length) { const tb = TABS.find(x => x.items.includes(sg[0].t)); if (!trayIsOpen()) setTrayOpen(true, true); if (tb) pickTab(tb.id, sg[0].t); flashSuggest(sg.map(q => q.t)); } }); back.id = 'unspent-back';
    const go = btn('', L('Wypuść falę', 'Release wave'), L('mimo to', 'anyway'), () => { keep(); fl.stats.unspentGo = (fl.stats.unspentGo || 0) + 1; closeModal(); startWave(); }); go.id = 'unspent-go';
    row.appendChild(back); row.appendChild(go); card.appendChild(row); card.appendChild(lab);
  }
  function buyCrystal() {
    if (run?.oneHeart) return false;
    const c = crystalCost();
    if (!fl || fl.phase !== 'build' || run.crystals >= run.maxCrystals || fl.essence < c) return false;
    fl.essence -= c; run.essence = fl.essence; run.crystals++; run.crystalsBought = (run.crystalsBought || 0) + 1; crystalEv(1, 'other', 'buy');   // 1.24 (D, P0-2)
    tl('cb', c); updateTray(); saveRunSoon(); return true;
  }
  function addEss(n) { fl.essence += n; run.essence = fl.essence; updateTray(); }
  function applyUpgrade(u) {
    if (!u || u.kind==='unlock') return;
    else if (u.kind === 'instant') { const c0 = run.crystals; u.apply(); crystalEv(run.crystals - c0, 'card', u.id); }   // 1.24 (D, P0-2): Żarłoczne serce, Pakt
    else if (fuses(u)) fuseCard(u.id);   // 1.24: the second copy fuses with the first
    else { deckAdd(u.id); recomputeMods(); }   // 1.27.5: ordinary cards before the gift cards
    ydTakeUpgrade(u.id); updateTray();
  }
  function sellCard(i) {
    const id = run.deck[i], u = UPG[id]; if (!u) return 0;
    const g = sellFor(id); ydObserve('card',{card:id,action:'sell',amount:g,result:'d'}); run.deck.splice(i, 1); (run.sold = run.sold || []).push(id); unfuse(id);   // 1.24: a fused ★ card sells for two
    addEss(g); recomputeMods();
    return g;
  }
  // plural(): p1_config.js (1.27)
  const slotsTxt = n => n + ' ' + plural(n, 'miejsce', 'miejsca', 'miejsc');
  const capFirst = t => t.charAt(0).toUpperCase() + t.slice(1);
  function kindLabel(u) {
    if (u.kind === 'unlock') return L('Odblokowanie na stałe · bez miejsca w talii', 'Permanent unlock · no deck slot') + effWords(u.unlock).map(w => ' · ' + w).join('');   // 1.24 (B, P1-4)
    if (u.kind === 'instant') return capFirst(RAR_NAME[u.rar]) + L(' · jednorazowa, bez miejsca w talii', ' · one-off, no deck slot');
    const n = run.deck.filter(x => x === u.id).length;
    return capFirst(RAR_NAME[u.rar]) + L(' karta', ' card') + (u.unique ? L(' · tylko jedna', ' · unique') : '') + (fuses(u) ? L(' · połączy się w ★', ' · fuses into ★') : n ? L(' · w talii: ', ' · in deck: ') + n : '');   // 1.24
  }
  function cardBtn(u, onClick, extra) {
    const b = el('button', 'btn cardpick rar-' + u.rar + (u.kind === 'unlock' ? ' unlock' : '')); b.type = 'button';
    b.appendChild(el('span', 'ck', kindLabel(u)));
    b.appendChild(el('b', null, u.name)); b.appendChild(el('span', null, u.text));
    if (fuses(u)) { b.classList.add('fuse'); b.appendChild(el('span', 'cx', L('Połączy się w ★: ', 'Fuses into ★: ') + fuseText(u).replace(/^★ [^:]+: /, ''))); }   // 1.24
    if (extra) b.appendChild(el('span', 'cx', extra));
    b.addEventListener('click', onClick); return b;
  }
  // The three cards (and the reroll), used by the card modal and by the wave summary.
  function renderPickSection(box, card, m) {
    // the same three when you come back from the "deck full" screen, and after "save and quit" (kept on the pending pick, so it lands in the save)
    const src = m.src || null;
    if (!m.picks && src && src.picks) m.picks = src.picks.map(id => UPG[id]).filter(Boolean);
    if (!m.picks || !m.picks.length) m.picks = upgradePicks((m && m.rarity) || 1);
    if (src && !src.picks) { src.picks = m.picks.map(u => u.id); saveRunSoonSummary(); }
    const ch = el('div', 'choices');
    m.picks.forEach(u => ch.appendChild(cardBtn(u, () => takeCard(card, m, u))));
    box.appendChild(ch);
    if (!fl.rerolled && !(src && src.rerolled)) {
      const rb = el('button', 'link', L('Losuj ponownie (raz na falę)', 'Reroll (once per wave)')); rb.type = 'button';
      rb.addEventListener('click', () => { fl.rerolled = true; if (src) { src.rerolled = true; src.picks = null; } m.picks = null; card.replaceChildren(); renderUpgrade(card, m); });
      box.appendChild(rb);
    }
  }
  const pickSub = src => src.src === 'thr' ? L('Próg ' + src.thr + ' pkt: rzadkie karty', src.thr + ' pts reached: rare cards') : src.src === 'boss' ? (src.wave === RUN_WAVES ? L('Finał przetrwany', 'Finale survived') : L('Fala z bossem przetrwana', 'Boss wave survived')) + L(': legendarna karta', ': legendary card') : L('Fala ' + (src.wave || run.wave) + ' odparta', 'Wave ' + (src.wave || run.wave) + ' held');
  function ydPickBook(card,m,key) {
    const title=card.querySelector('h2'),choices=card.querySelector('.choices');
    const link=card.querySelector('.link'),list=el('div','report-options');
    const box=choices.parentNode===card?choices:choices.parentNode;
    for(const node of [...card.children]) {
      if(node===title||node===link)continue;
      if(node===box)list.append(...choices.children);
      else list.append(node);
    }
    card.dataset.page='pick';
    card.replaceChildren(title,list);
    if(link)card.append(link);
    ydReportPages(list,key,title.textContent,m);
  }
  function renderUpgrade(card, m) {
    const src = (m && m.src) || {};
    card.appendChild(el('div', 'sub', pickSub(src)));
    card.appendChild(el('h2', null, L('Wybierz kartę', 'Pick a card')));
    if (run.tutorial && !run.upgrades.length) card.appendChild(el('p','tipnote',L('Wzmocnienia trafiają do talii i działają do końca gry lub sprzedaży karty.', 'Boosts stay in your deck until you sell them or finish the run.')));
    card.appendChild(el('p', 'note', L('Talia: ' + run.deck.length + ' z ' + run.deckSize + '. Druga kopia karty łączy się z pierwszą w ★ (jedno miejsce, moc ×2,5 i cecha).', 'Deck: ' + run.deck.length + ' of ' + run.deckSize + '. A second copy fuses with the first into ★ (one slot, ×2.5 power and a trait).')));   // 1.24
    const box = el('div'); renderPickSection(box, card, m); card.appendChild(box);
    card.appendChild(el('p', 'note', L('Kartę dostajesz za każdą przetrwaną falę. Im dalej, tym częściej trafiają się rzadkie i legendarne.', 'You get a card for every wave you hold. The further you go, the more often rare and legendary ones show up.')));
    ydPickBook(card,m,'pick-cards');
  }
  function finishPick(m) { closeModal(); if (m && m.onDone) m.onDone(); }
  function takeCard(card, m, u) {
    if (u.kind === 'card' && !fuses(u) && !isGift(u.id) && deckFull()) { card.innerHTML = ''; card.scrollTop = 0; renderReplace(card, m, u); return; }   // 1.24: a second copy needs no slot
    applyUpgrade(u); finishPick(m);
    setHint(u.kind === 'unlock' ? u.name + L(': odblokowane na stałe.', ': unlocked for good.') : u.kind === 'instant' ? u.name + '.' : L('Nowa karta w talii: ', 'New card in deck: ') + u.name + ' (' + run.deck.length + '/' + run.deckSize + ').');
  }
  // Deck full: sell one card to make room, or pass on the new one (it is sold for you).
  function renderReplace(card, m, u) {
    card.appendChild(el('div', 'sub', L('Talia pełna · ', 'Deck full · ') + run.deck.length + L(' z ', ' of ') + run.deckSize));
    card.appendChild(el('h2', null, L('Co sprzedajesz?', 'Which card do you sell?')));
    card.appendChild(el('p', null, L('Nowa karta: ', 'New card: ') + u.name + ' (' + u.tag + L('). Sprzedana karta przestaje działać i oddaje Esencję.', '). A sold card stops working and gives back Essence.')));
    const box = el('div', 'choices');
    run.deck.forEach((id, i) => {
      const c = UPG[id]; if (!c) return;   // 1.18: a card gone from the game (u-portrait) in an old save
      box.appendChild(cardBtn(c, () => {
        const got = sellCard(i);
        deckAdd(u.id); ydTakeUpgrade(u.id); recomputeMods();
        finishPick(m); setHint(L('Sprzedane: ', 'Sold: ') + c.name + ' (+' + got + L(' Esencji). Nowa karta: ', ' Essence). New card: ') + u.name + '.');
      }, L('Sprzedaj za ' + sellFor(id) + ' Esencji', 'Sell for ' + sellFor(id) + ' Essence')));   // 1.24: sellFor
    });
    const no = el('button', 'btn pass'); no.type = 'button';
    no.appendChild(el('b', null, L('Nie biorę: ', 'Skip: ') + u.name)); no.appendChild(el('span', null, L('Talia bez zmian, za odrzuconą kartę +' + RAR_SELL[u.rar] + ' Esencji.', 'Your deck stays as is, +' + RAR_SELL[u.rar] + ' Essence for the skipped card.')));
    no.addEventListener('click', () => { addEss(RAR_SELL[u.rar]); (run.sold = run.sold || []).push(u.id); finishPick(m); setHint(L('Odrzucona karta: ', 'Skipped card: ') + u.name + ' (+' + RAR_SELL[u.rar] + L(' Esencji).', ' Essence).')); });
    box.appendChild(no);
    card.appendChild(box);
    const back = el('button', 'link', L('Wróć do wyboru', 'Back to the cards')); back.type = 'button';
    back.addEventListener('click', () => { card.innerHTML = ''; card.scrollTop = 0; if (m.back) m.back(card); else renderUpgrade(card, m); });
    card.appendChild(back);
    ydPickBook(card,m,'sell-card');
  }
  // A placed element, tapped between waves: what it does, its level, upgrade it or take it down (full refund).
  // 1.26: going to level 3 takes a branch, A or B (tapUpgrade and the item card ask first; a call without one takes A)
  // 1.27.5 (6.7 of the 1.26 plan, faster building): every element of this type and level in the same room in one tap, one undo
  // step (the element card's "Ulepsz wszystkie w pokoju"; at level 2 the trait window asks once for all of them)
  // Raid upgrades act on the live objects. Never replace references held by
  // a hero or a volley, nor let a stale sheet spend funds after resuming.
  const raidWorkshop = () => fl?.phase === 'raid' && paused && trayIsOpen() && !fl.finishing && fl.ending == null;
  // 0.36.0 (author): one edit mode. Whatever a tap, a click, a held finger, a key or the undo button does between waves, it does
  // in a paused wave too, digging and new objects included (raid_digging.js). Only rooms with heroes stay closed.
  const editing = () => fl?.phase === 'build' || raidWorkshop();
  // 1.36.0 (author): during a wave a room with heroes in it is closed for changes. A doorway counts for both of its sides.
  const editRooms = (type, x, y) => { const d = fl.doors.get(key(x, y)); return d ? [d.a, d.b] : [slotRoom(type, x, y)]; };
  function heroesIn(rooms) {
    const here = rooms.filter(r => r >= 0);
    return alive().some(h => here.includes(h.room) || here.includes(roomOf(h.tx, h.ty)) || here.includes(roomOf(Math.floor(h.x), Math.floor(h.y))));
  }
  const RAID_BUSY = () => L('W tym pokoju są bohaterowie. Poczekaj, aż wyjdą.', 'Heroes are in this room. Wait until they leave.');
  function raidEditBlock(it) {
    const rooms = editRooms(it.type, it.x, it.y);
    if (it.walking) rooms.push(roomOf(Math.floor(it.gx), Math.floor(it.gy)));
    if (heroesIn(rooms)) return RAID_BUSY();
    if (alive().some(h => h.foe === it || h.item === it || h.disarmT === it || h.cageIt === it || h.lootIt === it || h.smashIt?.ref === it))
      return L('Bohater właśnie się tym zajmuje.', 'A hero is busy with it right now.');
    return '';
  }
  // Moving works for everything you can pick up: traps, monsters, buildings and loot, also what the heroes have dropped.
  function raidMoveBlock(it) {
    if (!raidWorkshop()) return L('Najpierw wstrzymaj najazd.', 'Pause the raid first.');
    if (it.temp) return L('To przywołana jednostka.', 'This is a summoned unit.');
    if (it.down || (MONSTERS[it.type] && !(it.hp > 0))) return L('Potwór poległ.', 'This monster has fallen.');
    if (it.broken || it.disabled || it.jamUntil > fl.time) return L('Element jest unieruchomiony.', 'This element is disabled.');
    const check = fl.check;
    if (check && (check.it === it || check.extra?.includes(it) || check.lock?.has(it)))
      return L('Najpierw dokończ próbę zręczności.', 'Finish the skill check first.');
    return raidEditBlock(it);
  }
  function raidUpgradeBlock(it) {
    if (!raidWorkshop()) return L('Najpierw wstrzymaj najazd.', 'Pause the raid first.');
    if (it.temp || it.dropped) return L('To przywołana jednostka.', 'This is a summoned unit.');
    if (it.down || (MONSTERS[it.type] && !(it.hp > 0))) return L('Potwór poległ.', 'This monster has fallen.');
    if (it.broken || it.disabled || it.jamUntil > fl.time) return L('Pułapka jest unieruchomiona.', 'This trap is disabled.');
    const check = fl.check;
    if (check && (check.it === it || check.extra?.includes(it) || check.lock?.has(it)))
      return L('Najpierw dokończ próbę zręczności.', 'Finish the skill check first.');
    return raidEditBlock(it);
  }
  function canUpgradeNow(it) {
    if (!it || !fl || !ACTIVE[it.type] || (it.lvl || 1) >= ydLevelCap(it.type) || fl.items.get(key(it.x, it.y)) !== it) return false;
    return fl.phase === 'build' || !raidUpgradeBlock(it);
  }
  function sameInRoom(it) { const r = slotRoom(it.type, it.x, it.y), lv = it.lvl || 1; return [...fl.items.values()].filter(o => o.type === it.type && (o.lvl || 1) === lv && !o.dropped && slotRoom(o.type, o.x, o.y) === r && canUpgradeNow(o)); }
  const upgradeAllCost = list => list.reduce((s, o) => s + upgCost(o), 0);
  function upgradeAll(it, branch) {
    if (!canUpgradeNow(it)) return 0;
    const list = sameInRoom(it);
    if (list.length < 2 || fl.essence < upgradeAllCost(list)) return 0;
    pushUndo(L('ulepszenie wszystkich: ', 'upgrade all: ') + ITEMS[it.type].name);
    let n = 0; list.forEach(o => { if (upgradeItem(o, branch, true)) n++; });
    if (n) {
      fl.stats.upgradeAll = (fl.stats.upgradeAll || 0) + 1;
      commitUpgrades();
    }
    return n;
  }
  function commitUpgrades() {
    sfx('improve');
    updateTray();
    if (fl.phase === 'build') saveRunSoon();
    else {
      fl.threatDirty = true;
      if (!ydSaveRaid()) note(L('Nie udało się zapisać najazdu.', 'Could not save this raid.'));
    }
  }
  function upgradeItem(it, branch, batch) {
    if (!canUpgradeNow(it)) return false;
    const c = upgCost(it), was = it.lvl || 1, raid = fl.phase === 'raid';
    if (fl.essence < c || (raid && was === 2 && TRAITS_B[it.type] && branch !== 'A' && branch !== 'B')) return false;
    if (!batch) pushUndo(L('ulepszenie: ', 'upgrade: ') + ITEMS[it.type].name);
    fl.essence -= c; it.spent = (it.spent ?? ITEMS[it.type].cost) + c; it.lvl = was + 1;
    ydObserve('upgrade',{item:it.type,cost:c,level:it.lvl,x:it.x,y:it.y});
    if (it.lvl === 3) it.branch = branch === 'B' && TRAITS_B[it.type] ? 'B' : 'A';
    if (mods.heartMem && it.memRes && it.memLvl === was) it.memLvl = it.lvl;   // 1.26 Pamięć serca
    if (MONSTERS[it.type]) {
      const k = LVL_MON[it.lvl] / LVL_MON[was], fraction = raid ? it.hp / it.max : 1;
      it.max = Math.round(it.max * k);
      it.hp = it.max * fraction;
      it.power *= k;
      if (it.baseMax) it.baseMax = Math.round(it.baseMax * k);
    }
    if (raid) tl('up', it.type, it.x, it.y, it.lvl, it.branch || '', c);
    bt(it.type).spent += c; bt(it.type).upgraded = (bt(it.type).upgraded || 0) + 1; fl.stats.upgrades = (fl.stats.upgrades || 0) + 1; tutFlags.upgraded = true;
    const ux = it.walking ? it.gx - .5 : it.x, uy = it.walking ? it.gy - .5 : it.y;
    floatTile(ux, uy, L('Poziom ', 'Level ') + it.lvl + (it.lvl === 3 && branchTrait(it) ? ': ' + branchTrait(it)[0] : ''), '#ffb35c', 15, -0.8);
    it.popR = realNow; burst(ux + 0.5, uy + 0.5, '#ffb35c', 12); particles.push({ ring: true, x: ux + 0.5, y: uy + 0.5, r: 0.2, maxR: 1.1, life: 0.4, color: '#ffb35c' });   // 1.09: an upgrade glows and pops
    if (!batch) commitUpgrades();
    return true;
  }
  // 1.09: a puff of dust and a ring on a tile (placing, moving, taking down)
  function dustAt(x, y) { if (reduceMotion) return; burst(x + 0.5, y + 0.5, '#9a9286', 7); particles.push({ ring: true, x: x + 0.5, y: y + 0.5, r: 0.15, maxR: 0.85, life: 0.32, color: '#b9b2a6' }); }
  function removeItem(it) {
    pushUndo(L('zdjęcie: ', 'remove: ') + ITEMS[it.type].name);
    const back = itemBack(it), raid = fl.phase === 'raid';   // loot left by heroes (spent 0) gives nothing back
    if (raid) {
      if (it.ydMob) ydStopGround(it);
      if (it.homeX != null) fl.ydHomes?.delete(key(it.homeX, it.homeY));
      if (it.cd > ARM_TIME) (fl.cooling ||= []).push({ type: it.type, until: fl.time + it.cd });   // built again, it still has to recover
    }
    fl.items.delete(key(it.x, it.y)); fl.essence += back; if (!it.dropped) { bt(it.type).placed--; bt(it.type).spent -= back; } fl.threatDirty = true;
    if (it.memRes) { run.memSpots = run.memSpots || {}; run.memSpots[key(it.x, it.y)] = [it.type, it.memRes, it.memLvl || 1]; }   // 1.09: put back here, it remembers
    dustAt(it.x, it.y);   // 1.09: a puff where it stood
    updateTray(); if (raid) raidEdited('rm', it.type, it.x, it.y); else saveRunSoon();
    return back;
  }
  function raidEdited(...log) {
    tl(...log); fl.bRooms = computeBRooms(); fl.threatDirty = true; replanAll();
    if (!ydSaveRaid()) note(L('Nie udało się zapisać najazdu.', 'Could not save this raid.'));
  }
  // Przenieś: free, keeps the level. The element is lifted off for the check, so its own spot does not count as taken.
  function moveTarget(it, wx, wy) {
    const k0 = key(it.x, it.y); fl.items.delete(k0);
    const loads = roomLoads();
    let best = null, bd = 1.0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const x = Math.floor(wx) + dx, y = Math.floor(wy) + dy;
      if ((x === it.x && y === it.y) || !canMoveTo(it, x, y, loads)) continue;
      const d = Math.hypot(wx - (x + 0.5), wy - (y + 0.5)); if (d < bd) { bd = d; best = [x, y]; }
    }
    fl.items.set(k0, it);
    return best;
  }
  function moveItem(it, x, y) {
    if (!fl) return false;
    const raid = fl.phase === 'raid', fromX = it.x, fromY = it.y;
    if (raid ? (raidMoveBlock(it) || !canMoveTo(it, x, y)) : fl.phase !== 'build') return false;
    pushUndo(L('przeniesienie: ', 'move: ') + ITEMS[it.type].name);
    fl.items.delete(key(it.x, it.y)); dustAt(it.x, it.y);
    if (raid) {
      if (MONSTERS[it.type]) {   // it starts afresh from the new post, with its wounds
        if (it.ydMob) ydStopGround(it);
        if (it.homeX != null) { fl.ydHomes?.delete(key(it.homeX, it.homeY)); it.homeX = it.homeY = null; }
        it.walking = false; it.hunt = null;
      }
      if (TRAPS[it.type]) it.cd = Math.max(it.cd || 0, ARM_TIME);   // re-armed like a trap built during a wave, so moving it is no free extra shot
      it.detected = it.rumored = false; if (!isLoot(it.type)) it.seenWave = 0;   // nobody has seen it here yet (but the same treasure raises Greed once a wave)
    }
    it.x = x; it.y = y; it.gx = x + 0.5; it.gy = y + 0.5; it.preview = 1.4; it.popR = realNow; dustAt(x, y);   // 1.09: lifted with a puff, put down with a pop
    fl.items.set(key(x, y), it); fl.threatDirty = true;
    floatTile(x, y, L('Przeniesione', 'Moved'), '#d8d2c4', 13, -0.6); tutFlags.moved = true;
    updateTray();
    if (raid) {
      fl.stats.raidMoves = (fl.stats.raidMoves || 0) + 1;
      ydObserve('raidMove', { item: it.type, x, y });
      raidEdited('mv', it.type, fromX, fromY, x, y);
    } else saveRunSoon();
    return true;
  }
  // the element under (or right next to) a tap, any kind
  function itemAt(wx, wy) {
    const direct = fl.items.get(key(Math.floor(wx), Math.floor(wy)));
    if (direct) return direct;
    let best = null, bd = 0.85;
    for (const d of DIRS8) {
      const it = fl.items.get(key(Math.floor(wx) + d[0], Math.floor(wy) + d[1])); if (!it) continue;
      const dist = Math.hypot(wx - (it.x + 0.5), wy - (it.y + 0.5)); if (dist < bd) { bd = dist; best = it; }
    }
    return best;
  }
  const branchTrait = it => (it.lvl || 1) >= 3 ? (it.branch === 'B' ? TRAITS_B[it.type] : TRAITS[it.type]) : null;   // 1.26
  function tapUpgrade(it) {
    const T = ITEMS[it.type], lvl = it.lvl || 1;
    if (!ACTIVE[it.type]) { note(L('Tego nie ulepszysz', "Can't be upgraded"), it.x, it.y); return; }
    if (lvl >= 3) { note(L('Poziom 3 to maks', 'Level 3 is max'), it.x, it.y); return; }
    if (lvl >= ydLevelCap(it.type)) { note(L('Poziom ' + (lvl + 1) + ' odblokujesz w biurze', 'Unlock level ' + (lvl + 1) + ' in the office'), it.x, it.y); return; }
    if (fl.phase === 'raid' && raidUpgradeBlock(it)) { note(raidUpgradeBlock(it), it.x, it.y); return; }
    const c = upgCost(it);
    if (fl.essence < c) { note(L('Za mało Esencji (', 'Not enough Essence (') + c + ')', it.x, it.y); return; }
    if (lvl === 2 && TRAITS_B[it.type]) { openModal({ type: 'branch', k: key(it.x, it.y) }); return; }   // 1.26: level 3 asks A or B
    upgradeItem(it);   // it says "Poziom N" over the tile itself (1.12.1: the second, same note is gone)
  }
  function tapMove(wx, wy) {
    const cur = movingKey && fl.items.get(movingKey);
    if (!cur) {
      const it = itemAt(wx, wy);
      if (!it) { movingKey = null; setHint(L('Stuknij element, który chcesz przenieść.', 'Tap an element to move it.')); return; }
      movingKey = key(it.x, it.y); setHint(L('Przenosisz: ' + ITEMS[it.type].name + '. Stuknij nowe miejsce (podświetlone) albo ten sam element, żeby go odłożyć.', 'Moving: ' + ITEMS[it.type].name + '. Tap a new spot (highlighted), or the element again to put it back.'));
      return;
    }
    if (Math.floor(wx) === cur.x && Math.floor(wy) === cur.y) { movingKey = null; setHint(L('Odłożone. Stuknij inny element, żeby go przenieść.', 'Put back. Tap another element to move it.')); return; }
    const t = moveTarget(cur, wx, wy);
    if (!t) { note(L('Tu nie pasuje', "Doesn't fit here")); return; }
    moveItem(cur, t[0], t[1]); movingKey = null;
    setHint(ITEMS[cur.type].name + L(' przeniesione za darmo. Plotki o starym miejscu są już nieaktualne.', ' moved for free. Rumours about its old spot are now out of date.'));
  }
  function renderItem(card, m) {
    if(m.furniture){
      const o=fl.objects.get(m.k);
      if(!o||!editing()){card.append(btn('',L('Zamknij','Close'),null,closeModal));return}
      const loot=fl.items.get(m.k),cost=objBack(o)+(loot?itemBack(loot):0);
      const head=el('div','yd-item-head'),row=el('div','row');
      head.append(el('h2','',objName(o)));
      const shut=raidObjBlock(o);
      if(shut){card.append(el('div','sub',L('Obiekt','Object')),head,el('p','lead',shut),btn('primary',L('Zamknij','Close'),null,closeModal));return}
      card.append(el('div','sub',L('Obiekt','Object')),head,el('p','lead',L('Wybierz wolne pole w pokoju, z dala od drzwi.','Pick a free spot in a room, away from doors.')));
      if(loot)card.append(el('p','note',L('Razem z obiektem przeniesiesz lub usuniesz też jego zawartość.','Contents move with the object and are removed with it.')));
      const move=btn('',L('Przenieś','Move'),L('Za darmo','Free'),()=>{closeModal();pickUpObj(o)});
      move.id='sheet-move';
      const remove=btn('',L('Usuń','Remove'),cost?'+'+cost+L(' Esencji',' Essence'):L('Bez zwrotu','No refund'),()=>{closeModal();holdRemove({o,x:o.x,y:o.y})});
      remove.id='sheet-remove';row.append(move,remove);
      card.append(row,btn('',L('Zamknij','Close'),null,closeModal));
      return
    }
    const it = fl.items.get(m.k), raid = raidWorkshop();
    if (!it || (fl.phase !== 'build' && !raid)) { card.appendChild(el('p', null, L('Tego elementu już tu nie ma.', 'This element is gone.'))); card.appendChild(btn('primary', L('Zamknij', 'Close'), null, closeModal)); return; }
    const T = ITEMS[it.type], lvl = it.lvl || 1, up = !!ACTIVE[it.type], tr = TRAITS[it.type], loot = isLoot(it.type);
    card.appendChild(el('div', 'sub', (BUILDINGS[it.type] ? L('Obiekt', 'Object') : MONSTERS[it.type] ? L('Potwór', 'Monster') : TRAPS[it.type] ? L('Pułapka', 'Trap') : loot ? (it.dropped ? L('Łup po bohaterze', 'Dropped by a hero') : L('Łup', 'Loot')) : 'Element') + (up ? L(' · poziom ' + lvl + ' z 3', ' · level ' + lvl + ' of 3') : '')));
    const head=el('div','yd-item-head'),preview=ydLevelPreview(it);
    if(preview)head.append(preview);
    head.append(el('h2',null,T.name+(up?' '+['','I','II','III'][lvl]+(lvl===3?' '+(it.branch||'A'):''):'')));
    card.append(head);
    if (tagChips(it.type).length) { const tr0 = tagRow(it.type); tr0.classList.add('sheettags'); card.appendChild(tr0); }   // 1.27.6
    { const row = ydReactRow(it.type, it); if (row) card.appendChild(row); }
    const block = raid ? up ? raidUpgradeBlock(it) : raidMoveBlock(it) : '';
    if (raid) {
      const status = MONSTERS[it.type] ? Math.ceil(it.hp) + '/' + it.max + L(' PŻ · zachowuje procent życia', ' HP · keeps current HP percentage') :
        it.cd > 0 ? L('Odnowienie · ', 'Cooldown · ') + dec(it.cd.toFixed(1)) + ' s' : L('Gotowa', 'Ready');
      card.appendChild(el('p', 'lead', up ? (block || status) + ' · ' + Math.floor(fl.essence) + L(' Esencji', ' Essence') : block || T.desc));
      if (up && !block && lvl >= 3) card.appendChild(el('p', 'note', L('Maksymalny poziom', 'Maximum level')));
    } else if (up) {   // what it did last wave: the quickest way to see what deserves an upgrade
      const s = (it.lf === undefined ? L('Nowy: jeszcze nie walczył.', 'New: has not fought yet.') : it.lf === 0 ? L('Ostatnia fala: ani razu nie zadziałał.', 'Last wave: never fired.') :
        L('Ostatnia fala: zadziałał ' + it.lf + '×, trafienia: ' + it.lh + ', Esencja: ' + it.lp + (it.lk ? ', zabici: ' + it.lk : '') + '.', 'Last wave: fired ' + it.lf + '×, ' + it.lh + ' hits, ' + it.lp + ' Essence' + (it.lk ? ', kills: ' + it.lk : '') + '.')) + healLine(it);   // 1.24 (C, addendum 2)
      card.appendChild(el('p', 'lead', s));
    }
    if (loot && it.dropped) {   // 1.20: whose things they are
      const who = it.fromNm ? { nm: it.fromNm, female: it.fromFem } : null;
      card.appendChild(el('p', 'lead', it.body != null && who ? L('Rzeczy poległego: ' + it.fromNm[0] + ' (fala ' + it.fromWave + '): ' + (it.gold ? it.gold + (it.gold === 1 ? ' moneta' : ' monet') : itemLabel(it.item)) + '. Następni mogą to zabrać.', 'A fallen hero\'s things: ' + it.fromNm[0] + ' (wave ' + it.fromWave + '): ' + (it.gold ? it.gold + (it.gold === 1 ? ' coin' : ' coins') : itemLabel(it.item)) + '. Others may take them.') :
        it.knocked != null && who ? L('Wybite bohaterowi ' + nameGen(who) + ' krytykiem: ' + itemLabel(it.item) + '.', 'Knocked from ' + nameGen(who) + ' by a crit: ' + itemLabel(it.item) + '.') :
        it.gold ? L('Sakwa poległego bohatera: ' + it.gold + (it.gold === 1 ? ' moneta.' : ' monet.'), 'A fallen hero\'s pouch: ' + it.gold + (it.gold === 1 ? ' coin.' : ' coins.')) : it.item ? L('Zostawił to bohater: ' + itemLabel(it.item) + '. Następni mogą to podnieść.', 'A hero left this: ' + itemLabel(it.item) + '. Others may pick it up.') : L('Zostawił to bohater.', 'A hero left this.')));
    }
    if (loot && it.item && it.item.cursed) card.appendChild(el('p', 'note', L('Przeklęty: klątwa przejdzie na tego, kto go weźmie.', 'Cursed: the curse passes to whoever takes it.')));
    if (it.type === 'mimic' && it.belly && it.belly.length) card.appendChild(el('p', 'note', L('W brzuchu: ' + it.belly.length + (it.belly.length === 1 ? ' przedmiot' : it.belly.length < 5 ? ' przedmioty' : ' przedmiotów') + ' (gryzie o ' + 10 * Math.min(6, it.belly.length) + '% mocniej). Wypluje je, gdy wysadzi go bomba albo rozbije topór.', 'In its belly: ' + it.belly.length + (it.belly.length === 1 ? ' item' : ' items') + ' (bites ' + 10 * Math.min(6, it.belly.length) + '% harder). It spits them out if a bomb blows it up or an axe smashes it.')));
    const r = roomOf(it.x, it.y), rt = rtOf(r);
    const d = el('details'); d.appendChild(el('summary', null, L('Opis', 'Description')));
    d.appendChild(el('p', null, T.desc));
    if (T.more) d.appendChild(el('p', 'note', T.more));   // 1.27: the details under the one-line description
    if (up) d.appendChild(el('p', 'note', L('Moc teraz: ', 'Power now: ') + (TRAPS[it.type] ? '×' + fmt2(LVL_POW[lvl]) : L('HP i siła ×', 'HP and strength ×') + fmt2(LVL_MON[lvl])) + '. ' + (lvl >= 3 && branchTrait(it) ? L('Cecha ', 'Trait ') + (it.branch || 'A') + ': ' + branchTrait(it)[0] + ' (' + branchTrait(it)[1] + ').' : tr ? L('Poziom 3 daje cechę do wyboru: A ', 'Level 3 adds a trait of your choice: A ') + tr[0] + ' (' + tr[1] + ')' + (TRAITS_B[it.type] ? L(' albo B ', ' or B ') + TRAITS_B[it.type][0] + ' (' + TRAITS_B[it.type][1] + ')' : '') + '.' : '') + L(' Ulepszenie nie zajmuje miejsca w pokoju.', ' Upgrades take no room space.')+(TRAPS[it.type] && combatMode()==='classic'?L(' Wyższy poziom pułapki poszerza strefy skill checku.', ' A higher trap level widens the skill check zones.'):'')));
    if (rt) d.appendChild(el('p', 'note', L('Pokój: ', 'Room: ') + RT_INFO[rt].name + '. ' + ITEMS[RT_INFO[rt].item].desc.replace(/^[^\s:]+ \([^)]*\): /, '').replace(/ (Stuknij znacznik pokoju|Tap the room marker)\.$/, '')));
    if (KIND_OF[it.type] && inKind(it)) d.appendChild(el('p', 'note', L('Komnata: ', 'Lair: ') + KIND_INFO[KIND_OF[it.type]].name + '. ' + (lvl >= 3 ? L('Ma już 3. poziom, więc komnata daje mu +', 'Already level 3, so the lair gives it +') + Math.round((KIND_POW - 1) * 100) + L('% mocy.', '% power.') : L('Cecha 3. poziomu działa bez ulepszania', 'Its level 3 trait works without upgrading') + (tr ? ': ' + tr[0] + ' (' + tr[1] + ')' : '') + '.')));
    else if (KIND_OF[it.type]) d.appendChild(el('p', 'note', L('Pasuje do komnaty: ' + KIND_INFO[KIND_OF[it.type]].name + ' (zakładka Loch, Komnaty). Tam ma cechę 3. poziomu bez ulepszania.', 'Fits a lair: ' + KIND_INFO[KIND_OF[it.type]].name + ' (Dungeon tab, Lairs). There it gets its level 3 trait without upgrading.')));
    if (it.dropped) d.appendChild(el('p', 'note', L('Łup po bohaterach nic Cię nie kosztował, więc zdjęcie nic nie zwraca. Możesz go przenieść.', 'Dropped loot cost you nothing, so removing it refunds nothing. You can move it.')));
    if (!up && innerHeight>=600) d.open = true;
    card.appendChild(d);
    if (block) { card.appendChild(btn('primary', L('Zamknij', 'Close'), null, closeModal)); return; }
    const row = el('div', 'row');
    if (up && lvl < 3 && lvl >= ydLevelCap(it.type)) {   // the level is still locked in the development tree
      const lb = btn('', L('Poziom ', 'Level ') + (lvl + 1) + L(' zablokowany', ' locked'), L('odblokujesz go w biurze', 'unlock it at the office'), () => {});
      lb.id = 'sheet-locked'; lb.disabled = true; row.appendChild(lb);
    } else if (up && lvl < 3) {
      const c = upgCost(it), next = lvl + 1;
      const ub = btn('primary', L('Ulepsz → ', 'Upgrade → ') + next, c + L(' Esencji · ', ' Essence · ') + (next === 3 && tr ? (TRAITS_B[it.type] ? L('cecha A albo B', 'trait A or B') : L('cecha: ', 'trait: ') + tr[0]) : L('moc ×', 'power ×') + fmt2(TRAPS[it.type] ? LVL_POW[next] : LVL_MON[next])), () => {
        if (lvl === 2 && TRAITS_B[it.type]) { closeModal(); openModal({ type: 'branch', k: m.k, back: m }); return; }   // 1.26
        if (upgradeItem(it)) { card.innerHTML = ''; renderItem(card, m); ydDialogPages(card,'item'); setHint(T.name + L(': poziom ', ': level ') + it.lvl + '.'); }
      });
      ub.id = 'sheet-upgrade';
      if (fl.essence < c) { ub.disabled = true; ub.querySelector('span').textContent = c + L(' Esencji (masz ' + Math.floor(fl.essence) + ')', ' Essence (you have ' + Math.floor(fl.essence) + ')'); }
      row.appendChild(ub);
      const all = sameInRoom(it);   // 1.27.5: all of this kind in the room
      if (all.length >= 2) {
        const ca = upgradeAllCost(all), arow = el('div', 'row');
        const ab = btn('', L('Ulepsz wszystkie w pokoju', 'Upgrade all in this room'), all.length + ' × → ' + next + ' · ' + ca + L(' Esencji', ' Essence'), () => {
          if (lvl === 2 && TRAITS_B[it.type]) { closeModal(); openModal({ type: 'branch', k: m.k, back: m, all: true }); return; }
          const n = upgradeAll(it); if (n) { card.innerHTML = ''; renderItem(card, m); ydDialogPages(card,'item'); setHint(T.name + L(': ulepszone ' + n + ', poziom ', ': ' + n + ' upgraded, level ') + next + '.'); }
        });
        ab.id = 'sheet-upgrade-all'; if (fl.essence < ca) { ab.disabled = true; ab.querySelector('span').textContent = all.length + ' × · ' + ca + L(' Esencji (masz ' + Math.floor(fl.essence) + ')', ' Essence (you have ' + Math.floor(fl.essence) + ')'); }
        arow.appendChild(ab); card.appendChild(arow);
      }
    }
    const mb = btn('', L('Przenieś', 'Move'), raid && TRAPS[it.type] ? L('za darmo, uzbroi się po ', 'free, re-arms in ') + dec(ARM_TIME) + ' s' : L('za darmo, poziom zostaje', 'free, keeps level'), () => { closeModal(); selected = null; pickUp(it); updateTray(); });
    mb.id = 'sheet-move'; row.appendChild(mb);
    const back = itemBack(it);
    const rb = btn('', L('Usuń', 'Remove'), back ? '+' + back + L(' Esencji', ' Essence') : L('bez zwrotu', 'no refund'), () => { const got = removeItem(it); closeModal(); updateUndoBtn(); setHint(T.name + L(' zdjęte', ' removed') + (got ? ' (+' + got + L(' Esencji).', ' Essence).') : '.')); });
    rb.id = 'sheet-remove'; row.appendChild(rb);
    card.appendChild(row);
    card.appendChild(btn('', L('Zamknij', 'Close'), null, closeModal));
  }
  // 1.26: the level 3 choice: two traits side by side (A is the one a komnata gives free)
  function renderBranch(card, m) {
    const it = fl.items.get(m.k); if (!canUpgradeNow(it) || (it.lvl || 1) !== 2) { card.appendChild(el('p', null, L('Tego już nie ulepszysz.', "You can't upgrade this any more."))); card.appendChild(btn('primary', L('Zamknij', 'Close'), null, closeModal)); return; }
    const all = m.all ? sameInRoom(it) : null, many = all && all.length >= 2;   // 1.27.5: one choice for all of them in the room
    const T = ITEMS[it.type], A = TRAITS[it.type], B = TRAITS_B[it.type], c = many ? upgradeAllCost(all) : upgCost(it), poor = fl.essence < c, kind = KIND_OF[it.type] && inKind(it);
    card.appendChild(el('div', 'sub', T.name + (many ? ' × ' + all.length : '') + L(' · poziom 3 · ', ' · level 3 · ') + c + L(' Esencji', ' Essence')));
    card.appendChild(el('h2', null, L('Wybierz cechę', 'Pick a trait')));
    card.appendChild(el('p', 'note', L('Ten sam wzrost mocy, inny wygląd i zdolność.', "Same power boost, different looks and abilities.") + (kind ? L(' Komnata i tak daje mu cechę A: wybierz B, a będzie miał obie.', ' Its lair already gives it trait A: pick B and it gets both.') : '')));
    const box = el('div', 'choices branch');
    [['A', A], ['B', B]].forEach(([k, t]) => { if (!t) return; const b = btn(k === 'B' ? 'gold' : '', k + ': ' + t[0], t[1], () => { if (many ? upgradeAll(it, k) : upgradeItem(it, k)) { closeModal(); setHint(T.name + L(': poziom 3, ', ': level 3, ') + t[0] + '.'); if (m.back && fl.phase === 'build') openModal(m.back); } }); b.id = 'branch-' + k; const img=ydLevelPreview(it,3,k);if(img)b.prepend(img);b.disabled = poor; box.appendChild(b); });
    card.appendChild(box);
    card.appendChild(btn('primary', poor ? L('Za mało Esencji (', 'Not enough Essence (') + c + ')' : L('Anuluj', 'Cancel'), null, () => { closeModal(); if (m.back) openModal(m.back); }));
  }
  // v14: the full card of a hero: tap him in a wave (the game pauses), or tap a row of the party list / the next-wave list
  const TRAIT_TEXT = L({ greedy: 'idzie po łup mimo ryzyka', coward: 'panikuje wcześniej, śmierć towarzysza straszy go mocniej', brave: 'śmierć towarzysza zamienia w furię', careful: 'sprawdza podłogę, rzadziej wpada w pułapki',
    superstitious: 'rekwizyty strachu i Nawiedzenie straszą go 1,4 raza mocniej, nie tknie przeklętego łupu, nie wejdzie pierwszy do pokoju z portretem albo lustrem', curious: 'widzi łup z daleka (+4 pola), idzie sprawdzić usłyszaną pułapkę, dwa razy dokładniej przeszukuje meble, jako przywódca chętniej się rozgląda', loyal: 'zawsze ratuje uwięzionych, biegnie na wołanie o pomoc nawet przez pułapki, za przyjaciela ślubuje zemstę', hothead: 'szarżuje na każdego potwora w pokoju (także na ogra), częściej idzie przez znane pułapki, raz na falę zamiast paniki wpada w furię, wytrzymuje 10% więcej strachu' },
    { greedy: 'goes for loot despite the risk', coward: "panics sooner, a friend's death scares them more", brave: "turns a friend's death into fury", careful: 'checks the floor, falls into traps less often',
    superstitious: "scare props and Haunting scare them 1.4× more, won't touch cursed loot, won't enter a room with a portrait or mirror first", curious: 'sees loot from afar (+4 tiles), checks out traps they hear, searches furniture twice as well, looks around more as leader', loyal: 'always frees the trapped, runs to calls for help even through traps, vows revenge for a friend', hothead: 'charges every monster in the room (even an ogre), walks through known traps more often, once a wave flies into a rage instead of panicking, takes 10% more fear' });   // 1.26
  const STATE_TEXT = L({ drink: 'pije Esencję z Gloomhearta', walk: 'idzie', rest: 'odpoczywa', talk: 'naradza się', wait: 'czeka', boss: 'wyrywa Gloomheart', disarm: 'rozbraja', free: 'uwalnia kogoś', fight: 'walczy', smash: 'rozbija' },
    { drink: 'drinks Essence from the Gloomheart', walk: 'walking', rest: 'resting', talk: 'conferring', wait: 'waiting', boss: 'tearing the Gloomheart free', disarm: 'disarming', free: 'freeing someone', fight: 'fighting', smash: 'smashing' });
  // v15.1: a tap on the equation row: what each part means, and where this wave's Esencja came from
  function renderEsencja(card, m) {
    const raid = fl.phase === 'raid', s = fl.stats, cm = 1 + 0.25 * (comboNow() - 1);
    card.appendChild(el('div', 'sub', raid ? waveName() + L(' · fala trwa', ' · wave on') : waveName() + L(' · budowa', ' · building')));
    card.appendChild(el('h2', null, L('Skąd Esencja', 'Where Essence comes from')));
    card.appendChild(el('p', null, L('Groza zbiera się przez całą serię. Chciwość i Combo mnożą ją przy wypłacie. Od drugiej fali najpierw karmisz Gloomheart, a po fali oddajesz część nadwyżki jako Daninę.', 'Dread builds during a streak. Greed and Combo multiply it at payout. From wave two, you feed the Gloomheart first and pay a Tithe from the surplus after the wave.')));
    const example=el('section','pay-sample');
    example.append(el('strong','',L('Ta sama Groza, trzy wypłaty','Same Dread, three payouts')));
    const demo=el('table');
    const row=(tag,values)=>{
      const tr=el('tr');for(const text of values)tr.append(el(tag,'',text));demo.append(tr);
    };
    row('th',[L('Groza','Dread'),L('Chciwość','Greed'),'Combo',L('Esencja','Essence')]);
    for(const [greed,cm] of [[1,1],[1.5,1],[1.5,1.25]]){
      const amount=chainValue({g:10,greed,cm});
      row('td',['10','×'+fmt2(greed),'×'+fmt2(cm),dec(String(Math.round(amount*100)/100))]);
    }
    example.append(demo,el('small','',L('Przed nakarmieniem Gloomhearta. Wliczono przelicznik ×','Before feeding the Gloomheart. Includes ×')+fmt2(S.essK)+L(' i stałe premie.',' conversion and permanent bonuses.')));
    card.append(example);
    card.appendChild(el('h2', 'h2small', L('Co daje Grozę?', 'What earns Dread?')));
    card.appendChild(el('p','note',tormentRule()));
    if (campaignPressure()) {
      card.appendChild(el('p','note', L('Tarcza chroni przed bólem. Rany dają od 50% bazowej Grozy przy pełnym szyku do 80% po jego rozbiciu. Strach zachowuje pełną wartość.',
        'Shields prevent pain. Wounds earn 50% of their base Dread at full guard, rising to 80% as guard fades. Fear keeps its full value.')));
      card.appendChild(el('p','note',surplusRule(run.wave)));
    }
    card.appendChild(el('p','note',L('Zdarzenia w głębi lochu dają więcej Grozy. Mnożnik w rogu komnaty rośnie od ×1 przy wejściu do ×','Earn more Dread deep in the dungeon. The multiplier in the corner rises from ×1 near the entrance to ×')+fmtE(S.depthMax)+L(' przy Gloomhearcie.',' near the Gloomheart.')));
    const gt = el('table', 'stats');
    [[L('Rany (pułapki, łup)', 'Wounds (traps, loot)'), L('całe HP bohatera = ', "a hero's full HP = ") + fmtE(GZ.dmg)], [L('Rany od potworów walczących same', 'Wounds from monsters fighting alone'), L('całe HP = ', 'full HP = ') + fmt2(GZ.dmg * MON_FACTOR)], [L('Strach', 'Fear'), L('pełny pasek = ', 'full bar = ') + fmtE(GZ.fear)], [L('Ucieczka ze strachu', 'Fleeing in fear'), fmtE(GZ.scare) + L(' (boss 2 razy tyle)', ' (boss ×2)')],
     [L('Śmierć bohatera', 'Hero death'), fmtE(GZ.kill) + L(' (boss 2 razy tyle)', ' (boss ×2)')], [L('Zgubiony / samotny / na zwiadzie', 'Lost / alone / scouting'), fmt2(GZ.lost) + ' / ' + fmt2(GZ.alone) + ' / ' + fmt2(GZ.split) + L(' na sekundę', ' per second')], [L('Zabrany łup', 'Loot taken'), fmt2(GZ.loot) + L(' × rzadkość', ' × rarity')], [L('Leczenie kapłana', 'Priest healing'), fmt2(GZ.heal) + L(' za całe HP', ' per full HP')],
     [L('Sieć / klatka', 'Web / cage'), fmt2(GZ.web) + ' / ' + fmt2(GZ.cage)], [L('Odzyskany Gloomheart', 'Gloomheart recovered'), fmtE(GZ.crystal)]]
      .forEach(r => { const tr = el('tr'); tr.appendChild(el('td', null, r[0])); tr.appendChild(el('td', null, r[1])); gt.appendChild(tr); });
    card.appendChild(gt);
    card.appendChild(el('h2', 'h2small', L('Chciwość ×', 'Greed ×') + fmt2(raid ? fl.greed : greedStartNow()) + (raid ? '' : L(' na start', ' at start'))));
    const gb = greedBonusParts();
    card.appendChild(el('p', 'note', L('Rośnie, gdy drużyna pierwszy raz w tej fali zauważy dany łup. Wystarczy go zobaczyć. Stałe premie wynoszą ', 'Grows the first time the party spots each piece of bait in a wave. They need only see it. Permanent bonuses add ') + (gb.length ? gb.map(p => p[0] + ' +' + fmt2(p[1])).join(', ') : L('0', '0')) + (run.greedKeep > 0.001 ? L(', zabrany łup +', ', loot taken +') + fmt2(run.greedKeep) : '') + L('. Im większa chciwość, tym wolniej rośnie (dodatki są podane przed tym spowolnieniem).', '. The higher your greed, the slower it grows (bonuses are shown before that slowdown).')));
    card.appendChild(el('h2', 'h2small', 'Combo ×' + fmt2(raid ? cm : 1)));
    { const cw = fmt2(S.comboWin).replace(/[.,]00$/, '').replace(/0$/, ''), p1 = Math.round(COMBO_POW * 100), p6 = Math.round(COMBO_POW * 600);
    card.appendChild(el('p', 'note', L('Różne pułapki pod rząd w ciągu ' + cw + ' s (w Zębatkach liczy się też ta sama, w Grocie okno jest 1,5 raza dłuższe): +0,25 za stopień, najwyżej ×2,5. Końcowe combo mnoży całą Grozę serii. Każdy stopień wzmacnia też rany i strach od pułapek o ' + p1 + '% (przy ×2,5 o ' + p6 + '%). Opłaca się więc stawiać różne pułapki blisko siebie.', "Different traps in a row within " + cw + ' s (in Gears the same one counts too, in a Grotto the window is 1.5× longer): +0.25 per step, up to ×2.5. The final combo multiplies the whole streak\'s Dread. Each step also boosts trap wounds and fear by ' + p1 + '% (at ×2.5 by ' + p6 + '%), so it pays to group different traps close together.') + (mods.regen !== 1 ? L(' Żyła esencji mnoży jeszcze ×', ' Essence Vein multiplies by another ×') + fmt2(mods.regen) + '.' : ''))); }
    if (raid || fl.phase === 'summary') {
      card.appendChild(el('h2', 'h2small', L('W tej fali', 'This wave')));
      const pt = el('table', 'stats');
      [[L('Rany', 'Wounds'), s.dmgPts], [L('Strach', 'Fear'), s.fearPts], [L('Ucieczki ze strachu (', 'Fled in fear (') + s.scared + ')', s.scarePts], [L('Zabici (', 'Kills (') + s.kills + ')', s.killPts], [L('Łup', 'Loot'), s.lootPts], [L('Odzyskany Gloomheart', 'Gloomheart recovered'), s.crystalPts], [L('Zgubieni i samotni', 'Lost and alone'), (s.lostPts || 0) + (s.lonePts || 0)], [L('Zwiad (celowo osobno)', 'Scouting (split on purpose)'), s.splitPts || 0], [L('Leczenie kapłana', 'Priest healing'), s.healPts], [L('Combo wstecz', 'Combo (retroactive)'), s.comboPts || 0]]
        .filter(r => r[1] > 0).forEach(r => { const tr = el('tr'); tr.appendChild(el('td', null, r[0])); tr.appendChild(el('td', null, fmtE(r[1]) + L(' Esencji', ' Essence'))); pt.appendChild(tr); });
      [[L('Groza razem', 'Total Dread'), fmtE(fl.base)], [L('W tym premia za czas', 'Including time bonus'), '+' + fmtG(s.tormentG || 0)], [L('Średnio na punkt Grozy', 'Average per Dread point'), '×' + fmt2(fl.base > 0 ? fl.score / fl.base : 1)], [L('= Esencja z fali', '= Essence this wave'), fmtE(fl.score)]].forEach(r => { const tr = el('tr', 'sum'); tr.appendChild(el('td', null, r[0])); tr.appendChild(el('td', null, r[1])); pt.appendChild(tr); });
      card.appendChild(pt);
    }
    card.appendChild(btn('primary', L('Zamknij', 'Close'), null, () => { closeModal(); if (m.unpause) setPaused(false); }));
  }
  function renderHero(card, m) {
    tutFlags.heroCard = true;
    const live = m.id != null ? fl.heroes[m.id] : null, e = live ? live.entry : m.entry;
    if (!e) { card.appendChild(el('p', null, L('Tego bohatera już nie ma.', 'This hero is gone.'))); card.appendChild(btn('primary', L('Zamknij', 'Close'), null, () => { closeModal(); if (m.unpause) setPaused(false); })); return; }
    const h = live || e, T = HEROES[e.type], R = levelStats(e.lvl), fem = e.female, known = live ? live.known : new Set(e.known || []);
    const all = mods.revealAll;
    card.appendChild(el('div', 'sub', T.name[fem ? 1 : 0] + L(' · poz. ', ' · lvl ') + e.lvl + ' ' + (e.boss ? bossName(e) : R.name[fem ? 1 : 0]).toLowerCase() + [e.returning ? (e.nemesis ? L(fem ? ' · zawzięta' : ' · zawzięty', ' · vengeful') : L(fem ? ' · powracająca' : ' · powracający', ' · returning')) : '', e.hunter ? L(fem ? ' · łowczyni skarbów' : ' · łowca skarbów', ' · treasure hunter') : '', e.recruit ? L(' · rekrut', ' · recruit') : ''].join('')));
    const hh = el('h2', null, nemName(e)); hh.style.color = T.color; card.appendChild(hh);   // 1.23: with his title
    const tiles = el('div', 'statrow');
    statTile(tiles, Math.round(live ? live.hp : e.hp) + '/' + e.max, 'HP', live && live.hp < 0.35 * e.max ? 'bad' : '');
    const cou = live ? live.courage : e.courage;
    statTile(tiles, live ? Math.round(100 * live.fear / cou) + '%' : '0%', L('strach · odwaga ', 'fear · courage ') + Math.round(cou), live && live.fear > 0.6 * cou ? 'bad' : '');
    if (e.type === 'priest' && live) statTile(tiles, live.faith + '/' + live.faithMax, L('wiara', 'faith'));
    else statTile(tiles, String((live ? live.inv : e.inv).length), L('przedmioty', 'items'));
    card.appendChild(tiles);
    ydInspect(card,h);
    const exit=ydButton(card,'yd-hero-close','×',()=>window.yatdBack(),'yd-x');exit.setAttribute('aria-label',L('Zamknij','Close'));
    const ul = el('ul', 'conseq');
    const add = t => { if (t) ul.appendChild(el('li', null, t)); };
    if (live) {
      const st = live.dead ? L(fem ? 'Zginęła.' : 'Zginął.', 'Dead.') : live.fled ? (live.carriedOut ? L((fem ? 'Wyniosła' : 'Wyniósł') + ' Gloomheart.', 'Carried out the Gloomheart.') : live.fleeing ? L((fem ? 'Uciekła' : 'Uciekł') + ' ze strachu.', 'Fled in fear.') : L((fem ? 'Wyszła' : 'Wyszedł') + ' z lochu.', 'Left the dungeon.')) :
        [live.fleeing ? L('UCIEKA', 'FLEEING') : '', live.crystal ? L('NIESIE GLOOMHEART', 'CARRYING THE GLOOMHEART') : '', caged(live) ? L('w klatce', 'caged') : '', live.lost ? L(fem ? 'zgubiona' : 'zgubiony', 'lost') : live.goHome ? L(live.female ? 'wraca sama do domu' : 'wraca sam do domu', 'going home alone') : inG2(live) ? (fl.party.g2.leaderId === live.id ? L('prowadzi drugą grupę', 'leads the second group') : L('w drugiej grupie', 'in the second group')) : live.split ? L('na zwiadzie', 'scouting') : live.look && !live.look.done ? L('rozgląda się', 'looking around') : live.alone ? L(fem ? 'sama' : 'sam', 'alone') : '', fl.time < live.burnUntil ? (live.burnBy === 'spikes' ? L('krwawi', 'bleeding') : L('płonie', 'burning')) : '', live.cursed ? L(fem ? 'przeklęta' : 'przeklęty', 'cursed') : '', fl.time < live.shakenUntil ? L(fem ? 'wstrząśnięta śmiercią' : 'wstrząśnięty śmiercią', 'shaken by a death') : '', STATE_TEXT[live.state] || ''].filter(Boolean).join(', ');
      add(L('Teraz: ', 'Now: ') + st + '.');
      if (!live.dead && !live.fled) {
        add(L('Ból i strach · ', 'Pain and fear · ') + Math.floor((live.tormentTime || 0) + 1e-8) +
          ' s · +' + Math.floor(100 * tormentBonus(live) + 1e-6) + L('% Grozy za kolejne rany i strach.', '% Dread from further wounds and scares.'));
        if (campaignPressure()) { add(vanguardStats(vanguard(live))); add(vanguardRule()); }
        const remaining = t => dec((Math.ceil((t - fl.time) * 10) / 10).toFixed(1)) + ' s';
        const expiry = {slow:live.slowUntil, root:Math.max(live.rootUntil || -1, live.stunUntil || -1),
          burn:live.burnUntil, bleed:live.bleedUntil, oiled:live.oilUntil, wet:live.wetUntil, marked:live.markUntil,
          seduced:live.seduceUntil, dazed:live.dazedUntil};
        for (const k of statusList(live)) {
          const s = STATUS[k], stacks = k === 'poison' ? live.poison : k === 'infected' ? live.plague : 0;
          const name = k === 'root' && live.frostUntil > fl.time ? REACTIONS.frost.name : s.name;
          const label = el('strong', '', name + (stacks ? ' ×' + stacks : ' · ' + remaining(expiry[k])));
          label.style.color = s.color;
          const row = el('li');
          row.append(label, document.createTextNode(' · ' + s.desc + '.'));
          ul.append(row);
        }
        if (live.blindUntil > fl.time) add(L('Oślepienie · ', 'Blinded · ') + remaining(live.blindUntil) + L(' · nie wykrywa nowych pułapek.', ' · cannot spot new traps.'));
      }
      if (live.type === 'cultist' && live.drank > 0) add(L('Wypił' + (fem ? 'a' : '') + ' z Gloomhearta ' + fmtE(live.drank) + ' Esencji (' + (fem ? 'zabita' : 'zabity') + ' odda połowę).', 'Drank ' + fmtE(live.drank) + ' Essence from the Gloomheart (gives back half if killed).'));
    }
    add(L('Charakter: ', 'Character: ') + (e.trait ? HERO_TRAITS[e.trait].name[fem ? 1 : 0] + ' (' + TRAIT_TEXT[e.trait] + ')' : L(fem ? 'zwyczajna' : 'zwyczajny', 'ordinary')) + '.');
    { const bm = bondMate(e, live); if (bm) add(bondLabel(e.bond, bm) + (bm.dead ? L(bm.female ? ' (zginęła)' : ' (zginął)', ' (dead)') : '') + '.'); }   // 1.21: his bond
    add(L('Umie: ', 'Skills: ') + CLASS_SKILL[e.type] + '.');
    add(L('Klasa: ', 'Class: ') + CLASS_RES_TEXT[e.type] + '.');
    if (e.hunter) add(L((fem ? 'Łowczyni' : 'Łowca') + ' skarbów: idzie po łup, nawet gdy to groźne (znak sakiewki).', 'Treasure hunter: goes for loot even when it is dangerous (bag icon).'));
    add(L('Ciało: ', 'Body: ') + (e.phys && (known.has('phys') || all) ? PHYS[e.phys].name[fem ? 1 : 0] + ' (' + PHYS[e.phys].text + ')' : L('nie wiadomo', 'unknown')) + '.');
    add(L('Fobia: ', 'Phobia: ') + (e.phobia && (known.has('phobia') || all) ? PHOBIAS[e.phobia].name + L(' (straszy 2 razy mocniej)', ' (scares 2× more)') : L('nie wiadomo', 'unknown')) + '.');
    if (e.scar) add(L('Blizna: ', 'Scar: ') + e.scar + (e.times > 1 && !e.nemesis ? L(' (wraca już po raz ' + e.times + '.)', ' (back for the ' + ordEn(e.times) + ' time)') : '') + '.');
    if (e.nemesis) {   // 1.23: what makes him a Nemezis
      const g = e.nemesis.grudge;
      add(L((fem ? 'Zawzięta' : 'Zawzięty') + ': wraca ' + (e.times || 1) + '. raz (od fali ' + e.nemesis.since + '). Zna pokoje, w których był' + (fem ? 'a' : '') + ', i nie ucieka ze strachu, póki ma ponad 15% życia.', 'Vengeful: back for the ' + ordEn(e.times || 1) + ' time (since wave ' + e.nemesis.since + '). Knows the rooms they have seen and won\'t flee in fear above 15% HP.'));
      if (g && ITEMS[g.type]) add(L('Uraza: ', 'Grudge: ') + ITEMS[g.type].name + (g.x != null ? '' : L(' (gdziekolwiek)', ' (anywhere)')) + '.');
      add(L('Nagroda za głowę: ', 'Bounty: ') + bountyOf(e) + L(' Esencji', ' Essence') + (e.bountyPaid ? L(' (wypłacona)', ' (paid)') : '') + '.');
    }
    { const n = live ? (live.tdFalls || 0) : 0, cap = tdCap(h); if (n || [...fl.items.values()].some(it => it.type === 'trapdoor')) add(L('Zapadnie: ', 'Trapdoors: ') + n + '/' + cap + (n >= cap ? L(fem ? ' (już jej nie grożą)' : ' (już mu nie grożą)', ' (no longer a threat)') : cap === 1 ? L(' (elita albo poz. 12+: spada raz)', ' (elite or lvl 12+: falls only once)') : '') + '.'); }   // 1.24
    if (live && live.trauma && Object.keys(live.trauma).length) add(L('Trauma w tej fali: ', 'Trauma this wave: ') + Object.keys(live.trauma).map(k => DMG_TYPES[k]).join(', ') + L(' (straszy 1,5 raza mocniej).', ' (scares 1.5× more).'));
    card.appendChild(ul);
    card.appendChild(el('h2', 'h2small', L('Ekwipunek', 'Gear')));
    const inv = live ? live.inv : e.inv, il = el('ul', 'conseq');
    if (!inv.length) il.appendChild(el('li', null, L('Nic przy sobie.', 'Carries nothing.')));
    inv.forEach(it => { const H = HITEMS[it.type]; const cd = live && fl.time < (it.cdUntil || 0) ? L(', odnowienie ', ', cooldown ') + Math.ceil(it.cdUntil - fl.time) + ' s' : '';
      const nm = H.tool ? capFirst(H.name) + (live && it.type === 'lantern' && fl.time < (it.outUntil || 0) ? L(' (zgaszona)', ' (out)') : '') : capFirst(adj(H.g, it.r) + ' ' + H.name) + L(' (moc ', ' (power ') + it.r + (it.charges != null ? L(', użycia: ', ', uses: ') + it.charges : '') + cd + ')';
      const li = el('li', 'yd-carried'), pic = document.createElement('canvas'); pic.width = pic.height = 40; pic.setAttribute('aria-hidden', 'true');
      pic.getContext('2d').drawImage(ydSolidPic(it.type), 0, 0);
      li.append(pic, el('span', null, nm + srcText(it, h) + (it.cursed ? L(', przeklęty', ', cursed') : ''))); il.appendChild(li); });   // 1.20: where it comes from
    if (live && live.gold) il.appendChild(el('li', null, L('Sakwa: ' + live.gold + ' ' + plural(live.gold, 'moneta', 'monety', 'monet') + ' (spowalnia).', 'Pouch: ' + live.gold + (live.gold === 1 ? ' coin' : ' coins') + ' (slows them down).')));
    { const ld = loadOf(h), cy = carryOf(h), f1 = v => dec(v.toFixed(1)); il.appendChild(el('li', null, L('Ciężar: ', 'Load: ') + f1(ld) + ' / ' + f1(cy) + ' kg' + (burden(h) < 1 ? L(' (zwalnia)', ' (slowed)') : '') + '.')); }   // 1.20 Udźwig
    if (live && live.fled && !live.dead && (live.loot || live.gold)) il.appendChild(el('li', null, L((fem ? 'Zabrała' : 'Zabrał') + ' z lochu: ' + (live.loot || 0) + ' łupu, ' + (live.gold || 0) + ' monet.', 'Took from the dungeon: ' + (live.loot || 0) + ' loot, ' + (live.gold || 0) + ' coins.')));
    il.classList.add('yd-gear');card.appendChild(il);
    if (live && !live.queued) {
      const db = Object.entries(live.dmgBy || {}).filter(x => x[1] >= 1).map(x => DMG_TYPES[x[0]] + ' ' + Math.round(x[1])).join(', ');
      const fb = Object.entries(live.fearBy || {}).filter(x => x[1] >= 1).sort((a, b) => b[1] - a[1]).slice(0, 4).map(x => fearSrcName(x[0]) + ' ' + Math.round(x[1])).join(', ');
      const sw = sawNames(live);   // 1.17.1: what he has seen (what he can talk about)
      if (db || fb || sw) { const dl = el('ul', 'conseq'); if (db) dl.appendChild(el('li', null, L('Rany w tej fali: ', 'Wounds this wave: ') + db + '.')); if (fb) dl.appendChild(el('li', null, L('Strach w tej fali: ', 'Fear this wave: ') + fb + '.')); if (sw) dl.appendChild(el('li', null, L((fem ? 'Widziała' : 'Widział') + ' w tej fali: ', 'Saw this wave: ') + sw + '.')); card.appendChild(el('h2', 'h2small', L('Ta fala', 'This wave'))); card.appendChild(dl); }
    }
    card.appendChild(el('p', 'note', L('Ciało i fobię poznajesz, gdy się zdradzą (dymek), z plotek z karczmy albo gdy bohater wraca z blizną.', 'You learn body and phobia when they show (speech bubble), from tavern rumours, or when a hero comes back with a scar.')));
    card.dataset.page='hero';
    const list=el('div','hero-report');
    let section;
    for(const node of [...card.children]){
      if(node===hh||node===exit)continue;
      if(node.matches('h2')){
        section=el('section','report-section');
        section.append(node);list.append(section);
      }else if(node.matches('ul')){
        if(!section){section=el('section','report-section');list.append(section)}
        section.append(node);section=null;
      }else list.append(node);
    }
    card.append(list);
    card.appendChild(btn('primary', m.back ? L('Wróć', 'Back') : L('Zamknij', 'Close'), null, () => { closeModal(); if (m.back) { openModal(m.back); $('#card').classList.remove('enter'); } else if (m.unpause) setPaused(false); }));
    ydReportPages(list,'hero-report',hh.textContent,m);
  }
  // The first hungry wave explains itself, only in the tutorial.
  function ydTeachHunger(){
    if(run.wave!==2||run.hungerTip||!run.guided||/^quit/.test(run.tutLog?.ended||''))return;
    run.hungerTip=true;queueModal({type:'hungerTip'});
  }
  function renderHungerTip(card) {
    card.appendChild(el('div', 'sub', L('Fala 2', 'Wave 2')));
    card.appendChild(el('h2', null, L('Gloomheart jest głodny', 'The Gloomheart is hungry')));
    const cost = hungerNeed(run.wave);
    card.appendChild(el('p', 'lead', L('Zdobądź w tej fali ' + cost + ' Esencji, żeby nakarmić Gloomheart.', 'Earn ' + cost + ' Essence this wave to feed the Gloomheart.')));
    card.appendChild(el('p', null, run.oneHeart
      ? L('Po fali Gloomheart dobierze brak z sakiewki. Gdy zabraknie Esencji, przegrasz. Stuknij ♥, żeby sprawdzić głód.',
          'After the wave the Gloomheart takes any shortfall from your purse. If it runs out, you lose. Tap ♥ to check hunger.')
      : L('Brakującą część Gloomheart zabierze z Twoich zapasów. Jeśli ich zabraknie, Gloomheart straci 1 PŻ. Stuknij ♥, by sprawdzić głód.',
      'The Gloomheart takes any shortfall from your reserves. If you run out, the Gloomheart loses 1 HP. Tap ♥ to check hunger.')));
    card.appendChild(btn('primary', L('Rozumiem', 'Got it'), null, closeModal));
  }
  // The breach, tapped between waves: what it means and the patch.
  function renderBreach(card, m) {
    const B = run.layout.breach;
    if (!B || !fl.breach || fl.phase !== 'build') { card.appendChild(el('p', null, L('Wyłomu już nie ma.', 'The breach is gone.'))); card.appendChild(btn('primary', L('Zamknij', 'Close'), null, closeModal)); return; }
    // 1.01: the camera goes to the breach and leaves it in view under this sheet (about two thirds down the map), with a pulse
    centerOn(fl.breach.x + 0.5, fl.breach.y + 0.5); cam.oy -= ch * 0.18; clampCam(); fl.breachPing = realNow;
    const title = B.fresh ? L('Nowy wyłom!', 'New breach!')
      : B.born ? L('Wyłom od fali ', 'Breach since wave ') + B.born : L('Wyłom w ścianie', 'A breach in the wall');
    card.appendChild(el('h2', null, title));
    card.appendChild(el('p', 'lead', B.fresh
      ? L('Gildia przebiła tunel do tego pokoju. Jeśli zostawisz wyłom, cała drużyna wejdzie tędy.', 'The guild dug into this room. Leave the breach open and the whole party will enter here.')
      : L('Drużyna wybiera wyłom albo drzwi. Zwykle idzie tam, gdzie według plotek jest mniej pułapek.', 'The party picks the breach or the door, usually the way rumoured to have fewer traps.')));
    const price = breachPatchCost(), next = breachPatchCost(run.wave + 1);
    const reason = m?.blocked === 'demolish'
      ? L('Zanim zasypiesz ten pokój, załataj wyłom. ', 'Patch the breach before filling in this room. ')
      : m?.blocked ? L('Zanim zaczniesz tu kopać, załataj wyłom. ', 'Patch the breach before digging here. ')
        : L('Bastion chroni pokój przed nowym wyłomem. ', 'A Bastion protects a room from new breaches. ');
    card.appendChild(el('p', 'note', reason + L('W następnej fali naprawa będzie kosztować ' + next + ' Esencji.', 'Next wave, repairs will cost ' + next + ' Essence.')));
    const row = el('div', 'row');
    const pb = btn('primary', L('Załataj', 'Patch it'), price + L(' Esencji', ' Essence'), () => { if (patchBreach()) { closeModal(); setHint(L('Wyłom załatany. Gildia może przebić nowy w kolejnych falach (Bastion chroni pokój).', 'Breach patched. The guild may dig a new one later (Bastion protects a room).')); } });
    pb.id = 'sheet-patch';
    if (fl.essence < price) { pb.disabled = true; pb.querySelector('span').textContent = price + L(' Esencji (masz ' + Math.floor(fl.essence) + ')', ' Essence (you have ' + Math.floor(fl.essence) + ')'); }
    row.appendChild(pb); row.appendChild(btn('', L('Zostaw', 'Leave it'), B.fresh ? L('wejdą tędy', 'they enter here') : L('niech wybierają', 'let them choose'), closeModal));
    card.appendChild(row);
  }
  // 0.36.1: the sheet of a hidden passage: take the false wall down, hide a found one again, or fill the corridor in
  function renderPassage(card, m) {
    const e = run.layout.edges.get(m.edge);
    if (!e || !e.secret || !editing()) { card.appendChild(el('p', null, L('Tego przejścia już tu nie ma.', 'This passage is gone.'))); card.appendChild(btn('primary', L('Zamknij', 'Close'), null, closeModal)); return; }
    const shut = secretBlock(m.edge), found = secretIsFound(m.edge), build = fl.phase === 'build', row = el('div', 'row');
    card.appendChild(el('h2', null, ITEMS.secret.name));
    card.appendChild(el('p', 'lead', !found ? L('Bohaterowie widzą tu ścianę, dopóki ktoś nie odkryje przejścia. Potwory znają je i chodzą nim swobodnie.', 'Heroes see a wall here until someone finds the passage. Monsters know it and walk through freely.')
      : build ? L('Bohaterowie opowiedzieli o tym przejściu w gildii. Następna drużyna zna je od wejścia.', 'Heroes told the guild about this passage. The next party knows it from the start.')
        : L('Bohaterowie odkryli to przejście. Do końca fali jest dla nich zwykłym skrótem.', 'The heroes have found this passage. It is an ordinary shortcut for them until the wave ends.')));
    if (shut) card.appendChild(el('p', 'note', shut));
    else {
      const fill = onbOk('demolish') && canDemolishEdge(run.layout, m.edge) && !toolBlock({ tool: 'demolish', edge: m.edge }), back = secretBack(m.edge);
      card.appendChild(el('p', 'note', L('Po usunięciu ściany zostaje zwykły korytarz.', 'Removing the wall leaves an ordinary corridor.') + (fill ? L(' Zasypanie usuwa cały korytarz.', ' Filling it in removes the whole corridor.') : '')));
      if (build && found && onbOk('secret')) {
        const cost = ITEMS.secret.cost, hb = btn('', L('Ukryj znów', 'Hide again'), cost + L(' Esencji', ' Essence'), () => { closeModal(); applyTool({ tool: 'secret', edge: m.edge, has: true, known: true }); });
        hb.id = 'sheet-hide'; hb.disabled = fl.essence < cost; row.appendChild(hb);
      }
      const gain = n => n ? '+' + n + L(' Esencji', ' Essence') : L('bez zwrotu', 'no refund');
      const rb = btn('', L('Usuń ścianę', 'Remove wall'), gain(back), () => { closeModal(); const got = removeSecret(m.edge); if (got !== null) setHint(secretGone(got)); });
      rb.id = 'sheet-unmask'; row.appendChild(rb);
      if (fill) { const fb = btn('', L('Zasyp', 'Fill in'), gain(back + expandRefund(e.lvl || 0)), () => { closeModal(); applyTool({ tool: 'demolish', edge: m.edge }); }); fb.id = 'sheet-fill'; row.appendChild(fb); }
    }
    const cb = btn(shut ? 'primary' : '', L('Zamknij', 'Close'), null, closeModal); cb.id = 'sheet-close'; row.appendChild(cb);
    card.appendChild(row);
  }
  const fate = h => h.dead ? L(h.female ? 'zginęła' : 'zginął', 'died') : h.carriedOut ? L(h.female ? 'wyniosła Gloomheart' : 'wyniósł Gloomheart', 'escaped with the Gloomheart') : h.fled ? (h.fleeing ? L(h.female ? 'uciekła ze strachu' : 'uciekł ze strachu', 'fled in fear') : L(h.female ? 'wyszła' : 'wyszedł', 'left')) : '?';
  // where the fear came from, in plain words
  const FEAR_SRC = { dmg: L('rany', 'wounds'), death: L('śmierć towarzyszy', 'fallen friends'), lost: L('zgubienie', 'getting lost'), alone: L('samotność', 'being alone'), split: L('rozdzielenie (zwiad)', 'split up (scouting)'), echo: L('echo groty', 'grotto echo'), curse: L('klątwa', 'curse'), panic: L('panika', 'panic'), lowhp: L('ciężkie rany', 'bad wounds'), ambush: L('zasadzki', 'ambushes'),
    burden: L('ciężar Gloomhearta', 'weight of the Gloomheart'), carrier: L('klątwa Gloomhearta', 'Gloomheart curse'), roar: L('ryk potworów', 'monster roars'), haunt: L('nawiedzone klatki', 'haunted cages'), cageAlone: L('porzucenie w klatce', 'left in a cage'), lull: L('kołysanka', 'lullaby'), other: L('inne', 'other'),
    heart: L('żar Gloomhearta', "Gloomheart's glow"), screams: L('krzyki uciekających', 'screams of the fleeing'), phobia: L('fobia', 'phobia'), nightmare: L('koszmary', 'nightmares'), heartcry: L('krzyk Gloomhearta', "Gloomheart's cry"), burn: L('płomienie', 'flames'), siren: L('zew kusicielki', "Temptress's call"), steam: L('para', 'steam'), bell: L('dzwon żałobny', 'Funeral Bell'), example: L('los bossa', 'the boss in trouble') };   // 1.26   // 1.12.1: these showed as raw keys
  const fearSrcName = k => FEAR_SRC[k] || (ITEMS[k] ? ITEMS[k].name.toLowerCase() : k);
  function statTile(box, v, label, cls) { const d = el('div', 'stat' + (cls ? ' ' + cls : '')); d.appendChild(el('b', null, v)); d.appendChild(el('span', null, label)); box.appendChild(d); }
  function itemsTable(byType) {
    const rows = Object.keys(byType).filter(k => !TOOLS[k]).map(k => ({ k, b: byType[k], pts: byType[k].pts + byType[k].passivePts + byType[k].fearPts })).filter(r => r.b.placed > 0 || r.pts > 0).sort((a, b) => b.pts - a.pts);
    const wrap = el('div');
    if (!rows.length) return wrap;
    wrap.appendChild(el('p', 'note', L('Co zadziałało (trafienia · Esencja):', 'What worked (hits · Essence):')));
    const t = el('table', 'stats');
    rows.forEach(r => { const tr = el('tr'); tr.appendChild(el('td', null, ITEMS[r.k].name + (ITEMS[r.k].rarity ? ' ' + ITEMS[r.k].tag : ''))); tr.appendChild(el('td', null, r.b.hits + ' · ' + Math.round(r.pts))); t.appendChild(tr); });
    wrap.appendChild(t);
    return wrap;
  }
  function statsTable(s) {
    const t = el('table', 'stats');
    [[L('Skill checki: krytyk / draśnięcie / pudło / odpuszczone', 'Skill checks: crit / graze / miss / skipped'), s.checkCrit + ' / ' + s.checkOk + ' / ' + s.checkMiss + ' / ' + s.checkSkip],
     [L('Łup: zobaczony / zabrany / odpuszczony (ryzyko)', 'Loot: seen / taken / left (risk)'), s.lootSeen + ' / ' + s.loot + ' / ' + s.lootSkipped],
     [L('Narady · zwiady · samotne wypady · zbiórki · odwroty', 'Talks · scouting · solo trips · regroups · retreats'), s.talks + ' · ' + s.scouts + ' · ' + s.wanders + ' · ' + s.regroups + ' · ' + s.retreats],
     [L('Zwiedzanie: rozglądania / odmowy / znalezione monety / pułapki odpalone przy szukaniu', 'Exploring: looks / refusals / coins found / traps set off while searching'), (s.looks || 0) + ' / ' + (s.lookNo || 0) + ' / ' + (s.goldFound || 0) + ' / ' + (s.lookTraps || 0)],
     [L('Narada po 2 min: do domu / szturm / jeszcze chwila · wrócili sami', 'Council after 2 min: go home / storm / a bit longer · left on their own'), (s.councilHome || 0) + ' / ' + (s.councilStorm || 0) + ' / ' + (s.councilMore || 0) + ' · ' + (s.goHome || 0)],
     [L('Wieści: pułapki usłyszane zza ściany / śmierć przekazana później / łup zostawiony na rozkaz', 'News: traps heard through walls / deaths told later / loot left on orders'), (s.heard || 0) + ' / ' + (s.newsDeaths || 0) + ' / ' + (s.lootObey || 0)],
     [L('Osobno: na zwiadzie / sam / zgubiony (s)', 'Apart: scouting / alone / lost (s)'), Math.round(s.splitTime || 0) + ' / ' + Math.round(s.loneTime || 0) + ' / ' + Math.round(s.lostTime || 0) + (s.splitLost ? L(' · zabłądzili ze zwiadu: ', ' · lost while scouting: ') + s.splitLost : '')],
     [L('Paniki · ucieczki · ucieczki całej drużyny', 'Panics · flights · whole party fled'), s.panics + ' · ' + s.flees + ' · ' + s.partyFlees],
     [L('Pułapki zapamiętane / niezapamiętane / wykryte', 'Traps remembered / not remembered / spotted'), s.learned + ' / ' + s.notLearned + ' / ' + s.detected],
     [L('Rozbrojone (z tego rozmontowane) / nieudane / odczynione przez kapłana', 'Disarmed (of them dismantled) / failed / undone by a priest'), s.disarmed + ' (' + (s.sapped || 0) + ') / ' + s.disarmFails + ' / ' + s.blessed],
     [L('Pułapki wyczute przez maga', 'Traps sensed by a mage'), s.sensed || 0],
     [L('Przygotowania: razy / osłony / zakłócenia / rozbrojenia z progu', 'Preparations: times / wards / jams / disarmed from the door'), s.preps + ' / ' + s.wards + ' / ' + s.jams + ' / ' + s.prepDisarms],
     [L('Plotki: pokoje / pułapki / fałszywe', 'Rumours: rooms / traps / false'), s.rumorRooms + ' / ' + s.rumorTraps + ' / ' + s.rumorFalse],
     [L('Zapadnie · klatki · uratowani · porzuceni', 'Trapdoors · cages · rescued · abandoned'), s.falls + ' · ' + s.cages + ' · ' + s.rescues + ' · ' + s.abandons],
     [L('Samoobrona: uniki, tarcze, talizmany, bariery', 'Self-defence: dodges, shields, charms, barriers'), s.dodges + ', ' + s.shields + ', ' + s.charms + ', ' + s.barriers],
     [L('Przebiegnięcia przy przeładowaniu', 'Dashes past a reloading trap'), s.timing],
     [L('Najwyższe combo', 'Best combo'), '×' + fmt2(1 + 0.25 * (s.maxCombo - 1))],
     [L('Potwory, które zginęły', 'Monsters lost'), s.monstersLost],
     [L('Esencja: dla Gloomhearta / dla Ciebie / z combo wstecz / relikwie', 'Essence: Gloomheart / you / combo back-pay / relics'), Math.round(s.essHeart || 0) + ' / ' + Math.round(s.essWave || 0) + ' / ' + Math.round(s.comboPts || 0) + ' / ' + Math.round(s.essDrop || 0)],
     [L('Czas · pauza · przyspieszenie', 'Time · pause · fast-forward'), mmss(fl.time) + ' · ' + Math.round(s.pauseTime) + ' s · ' + Math.round(s.ffTime) + ' s']
    ].forEach(r => { const tr = el('tr'); tr.appendChild(el('td', null, r[0])); tr.appendChild(el('td', null, String(r[1]))); t.appendChild(tr); });
    return t;
  }
  // A small deficit must stay visible even when the usual HUD rounds it to zero.
  const preciseEssence = value => dec(String(Math.round(value * 100) / 100));
  function hungerDeficit(H) {
    return H?.shortfall > 0 ? L('Zabrakło ', 'Short by ') + dec(String(H.shortfall)) + L(' Esencji.', ' Essence.')
      : L('Zabrakło Esencji.', 'Not enough Essence.');
  }
  /* ================= save between waves (this browser only) ================= */
  // Saved when a build phase starts, while you build, right before a wave and after each wave. A tab closed mid-wave
  // comes back to the build before that wave. The wave timelines stay out of the save (they are in the database).
  const SAVE_KEY = window.YD.demo ? 'yatd-demo-v3' : 'yatd-preview-v3', SAVE_VER = 1;
  const ydSaveKey = daily => daily ? SAVE_KEY + '-daily' : SAVE_KEY;   // the daily challenge never touches the campaign
  let saveTimer = null, userStarted = false;   // the demo dungeon behind the start screen never saves
  function saveRunSoon() { clearTimeout(saveTimer); saveTimer = setTimeout(() => saveRun('build'), 700); }
  function saveRunSoonSummary() { if (fl && fl.phase === 'summary') { clearTimeout(saveTimer); saveTimer = setTimeout(() => saveRun('summary'), 300); } }
  function saveRun(stage) {
    if (!userStarted || !run || run.over || fl?.phase==='raid' || fl?.phase!==stage) return false;   // Prototype 1.0: the tutorial run is saved too (it goes on as a full run)
    try {
      ydNcCarryHome();
      if (fl && fl.phase === 'build' && stage === 'build') run.essence = fl.essence;
      const prim = o => { const c = {}; for (const k in o) { const v = o[k]; if (v === null || typeof v !== 'object' && typeof v !== 'function') c[k] = v; } if (o.item) c.item = Object.assign({}, o.item); if (o.fromNm) c.fromNm = o.fromNm.slice(); if (o.belly) c.belly = o.belly.map(x => Object.assign({}, x)); return c; };   // loot left by a hero keeps its exact item (1.20: and whose it was; a mimic its belly)
      const data = JSON.stringify({ v: SAVE_VER, gv: LOG_VERSION, entryGuard: true, stage, at: Date.now(), run }, function (k, v) {
        if (k === 'afterModals' || k === 'lastLog') return undefined;
        if (k === 'waveDocs') return v.map(d => Object.assign({}, d, { timeline: null }));
        if (k === 'items' && v instanceof Map) return { __m: [...v.entries()].map(e => [e[0], prim(e[1])]) };
        if (v instanceof Map) return { __m: [...v.entries()] };
        if (v instanceof Set) return { __s: [...v] };
        return v;
      });
      localStorage.setItem(ydSaveKey(run.daily), data);
      if (!run.daily) ydCloudMark();
      return true;
    } catch (e) { return false; }
  }
  function loadSave(daily = false) {
    try {
      const raw = localStorage.getItem(ydSaveKey(daily)); if (!raw) return null;
      const sv = JSON.parse(raw, (k, v) => v && typeof v === 'object' && v.__m ? new Map(v.__m) : v && typeof v === 'object' && v.__s ? new Set(v.__s) : v);
      return sv && sv.v === SAVE_VER && sv.run && sv.run.layout ? sv : null;
    } catch (e) { return null; }
  }
  function clearSave(daily = !!run?.daily) { ydClearRaid(daily); clearTimeout(saveTimer); try { localStorage.removeItem(ydSaveKey(daily)); if (!daily) ydCloudMark(); } catch (e) {} }
  function resumeRun(daily = false) {
    const sv = loadSave(daily); if (!sv || !!sv.run.yd?.demo !== window.YD.demo) return false;
    coachHide();
    run = sv.run;
    const legacyParty = !sv.entryGuard || !run.yd || run.yd.difficulty != null;
    ydRestoreControls();
    if (ydRestoreRaid(sv)) { ydRecordCollection(); return true; }
    if (!run.stage) run.stage = ONB_FULL;   // 1.12: a run saved before is the full game
    Object.assign(run, { afterModals: null, over: false, best: loadBest(), resumed: (run.resumed || 0) + 1, logState: '' });
    run.stacks = run.stacks || {};
    run.sessNew = true;   // 1.24 (D, P0-3): a resumed run is a new session
    // v14 fields for a run saved by v13: returning heroes, the stash, the shop; cards removed in v14 (Labirynt) drop out of the deck
    if (!run.returners) run.returners = [];
    if (!Array.isArray(run.fallen)) run.fallen = [];   // 1.23: a run saved before 1.23 has no fallen (its returners have no nemesis: plain returners)
    if (!run.stash) run.stash = [];
    if (typeof run.freePicks !== 'number') run.freePicks = 0;
    if (!sv.gv || sv.gv < 40) {   // v15: points became Esencja (about 150 old points = 1); the heart's store starts empty
      run.total = Math.round((run.total || 0) / 150); run.rankIdx = null;
      (run.waves || []).forEach(w => { w.score = Math.round((w.score || 0) / 150); });
    }
    if (run.rankIdx == null) run.rankIdx = rankOf(run.total || 0).i;   // v14.1: ranks are announced, no card thresholds
    delete run.hungerStore;   // 1.01: no heart store any more (what was in it is gone, the heart eats from the wave itself)
    if (!run.shopOwed) run.shopOwed = 1;
    if (run.nextFor == null) run.nextFor = run.wave;   // 1.05: a run saved by 1.04 (the next party was made at the start of the build)
    if (run.builtFor == null) run.builtFor = run.wave;



    if (!sv.gv || sv.gv < 38) run.shop = null;
    run.deck = run.deck.filter(id => UPG[id]); run.stash = run.stash.filter(id => UPG[id]);
    if (!Array.isArray(run.fused)) run.fused = [];   // 1.24: a run saved before: two copies of a card become one ★ card (a third one is sold)
    { const seen = new Set(), keep = []; run.deck.forEach(id => { if (!seen.has(id)) { seen.add(id); keep.push(id); } else if (!UPG[id].unique && !run.fused.includes(id)) run.fused.push(id); else run.essence = (run.essence || 0) + RAR_SELL[UPG[id].rar]; });
      run.deck = keep; run.stash = run.stash.filter(id => { if (!seen.has(id)) { seen.add(id); return true; } if (!UPG[id].unique && !run.fused.includes(id)) run.fused.push(id); else run.essence = (run.essence || 0) + RAR_SELL[UPG[id].rar]; return false; }); }
    run.fused = run.fused.filter(id => run.deck.includes(id) || run.stash.includes(id));
    ydRecordCollection();
    if (run.shop && run.shop.ids) run.shop.ids = run.shop.ids.map(id => id && UPG[id] ? id : null);   // 1.18: a card gone from the game (u-portrait) is no offer
    mods = buildMods();   // 1.24: with the fused ★ cards
    // Update only the waiting party’s health. Never reroll it or alter a live raid.
    if (legacyParty && sv.gv >= 38) for (const h of run.next || []) {
      const hp = partyHeroHp(h.type, levelStats(h.lvl).hp, run.nextFor, h.boss);
      const inquisitor = run.nextFor === 8 && h.nemesis && !h.returning;
      h.hp = h.max = inquisitor ? ydInquisitorHp(hp) : hp;
    }
    floats = []; particles = []; paused = false; ff = false; selected = null;
    if (sv.stage === 'summary') {   // the wave was over: show what was left to pick, then build
      setupFl('summary');
      resize(); cam.s = buildScale(); centerOn((fl.ent.x + fl.heart.x) / 2 + 0.5, (fl.ent.y + fl.heart.y) / 2 + 0.5);
      updateTray(); updateAction();
      afterSummary();
    } else {
      startBuild(true);
      if (!sv.gv || sv.gv < 38) { run.next = makeWave(run.wave); setHint(waveHint()); saveRun('build'); }   // a run saved before v14: the next party by the new rules (bodies, phobias, returners)
      tutResume(); if(ydLawDue())queueModal({type:'law'}); if(run.ydShop)queueModal({type:'shop'});   // a tutorial run: the coach comes back at its step
    }
    return true;
  }

  /* ================= test log: database + download ================= */
  // Version 31. runs/<runId> holds the summary (status active / win / end / quit), updated after every wave and at the end.
  // waves/<runId>_<nn> holds one wave: its summary, the heroes, the dungeon as it stood when the wave started, and a timeline
  // (events plus a sample of every hero once a second). Closing the tab loses at most the wave in progress.
  const LOG_VERSION = 65;   // 1.30: controls, currencies, unlocks, stamina, mana and consumables.
  //   // 1.28.0: waves.summary.perf gets simMed/P90, drawMed/P90, stepsMed/Max, tileMed/Min, wallsMed, soMed/Max, dev {cores, mem, model} and the graphics level fields; 63: 1.27.5 (brief "Serce hamuje" E): waves.summary heartPicks (every Heart's Gift pick of the build: lv, took, offer, phase), heartUpBlocked, satietyOver, deckUsed, giftCards, reserveAtGo, reserveWarn; stats heartUpBlocked, heartRerolls, upgradeAll, repeatPlace, homeRun, hushFound
  //   // 1.26: waves.summary satiety, satietyGain, heartLv, heartPick, regrow, feastPts, tithePts, ofiara, revived, stealMax, omen; stats essTithe, essDrained, reactN, antidotes, flasks, tracked, calls, freed, lootRetreat, crownPays...
  // 61:   // 1.25.1: waves.summary.previewVis {buildSec, sec, openSec, coveredSec, firstAt} (how long the next wave's preview was on screen in the build), stats.unspentPick / unspentPicks (the buy hint in the unspent-Esencja question). 1.25 (60): runs.screen (w, h, ui, wide, mouse, touch: which layout and pointer the run was played with). Before: 1.24 Part B (the same 59): runs: tut.stepTimes (seconds on each step, by TUT order) and tut.stepIds; stage now follows the wave in the first run (runs.stage = the stage reached); waves: fearUi.bar (taps on a fear bar), stats.tutSpike (the guide's spikes sprung once). 1.24 Part D (59):runs: status one of win/end/quit/active (won => win), playerId, crystals0 + crystalEvents [{t, delta, cause, wave, why}] (cause stolen/hunger/saved/card/other), activeSec, sessions [{start, end}], endBonus (total = sum of waveMini.sc + endBonus); waves summary: crystalEvents, essenceAtStart, essenceAtWaveStart, itemsCount, roomsCount, previewOpened, fearUi {card, bar}, stats.checkByShape {shape: {ok, crit, miss, skip, auto}}, stats.calmAuto, unspentAsk, unspentGo; settings calmWaves, calmGap, okPulse, okSwing. 58, 1.24 Part A adds runs/waves fused (the fused ★ card ids), stats: exhausted, forcedOut, tdSeen; timeline xh (worn out: how many inside) fo (forced out: id, x, y, state). 1.23 adds heroes[].nem and stats: nemeses, nemesisNew, nemesisDropped, nemRooms, nemTraps, nemesisReply, nemesisWarn, nemesisBoast, nemesisRage, nemesisDown, nemesisOut, nemesisCrystal, grudgeHits, grudgeDone, bounties, essBounty, bountyTalk, fallenMemory; timeline nn nm ng nd nx nr nb no nw2 bn fm. 1.22 adds stats: escortForms, escortGuards, guardSoaks, guardSoakDmg, handOvers, lastStands, lastStandT, sacrifices, sacrificeFired, youFirst, taps, tapFound, notThisWay, notThisWayMoved, frontLines, woundedBack, nearExit; timeline ef gs ho lx le sf sd yf tp tf nw fm wb ne. 1.21 adds heroes[].bond (type[:role]:id) and stats: bonds, bondsBy, bondLines, griefs, revengeVows, revengeFights, grownUp, noLeave, noLeaveSaved, mentorWatch, mentorProud, rivalMock, quarrels, quarrelStops, quarrelWins, quarrelSulks, bets, betsWon, betsLost, betsOff; timeline bo bk gf vw gu rm mw mp qq nl ns ob bt be. 1.20 adds heroes[].endSrc/took/load and stats: lootFallen, predecessorSeen, bodyLoot, bodyLootBy, gearGiven, gearTrades, amuletGiven, tooHeavy, loadSlowT, lootAssign, lootRival, lootOffer, lootOfferTaken, lanternSaves, lanternOut, lanterns, lanternGrope, crowbarGate, crowbarCage, gearKnocked, gearBack, mimicAte, mimicSpill, bombCook, bombFriendly, bombHeld, returnGear, cursePassed, greedBody, lootDeadObject; timeline gv bl pr qa qo qr la lm kn mx bx bf2 rq st (st: gear knocked off in a Zbrojownia, it was sp). 58: Prototype 1.13 (1.13.1 the same fields: solo lines when alone; 1.13.2 adds stats.swapWay: idle heroes who swapped places to let one pass; 1.13.3 the same fields: a shorter scene before a deadly room; 1.14 adds found (runs file): what the run started with from earlier discoveries; 1.15 adds layout cell [9]: the room's komnata (KIND_INFO id or null); 1.13.4 adds stats.disarmQuit: a thief who gave up a trap after it went off in his face twice, and stats.restBy: a retreating hero who sat down next to a friend resting in his way): conversations (stats.convos = exchanges started, stats.convoNo = why one did not start: breath, talk, queue, luck, hush, alone, fit), talks only for the ones standing together (h.talkUntil), alone a hero talks to himself (SOLO) or keeps quiet, nobody stands still in a trap (stats.toSafety); the check at the top of the map; talks, rests, the stop before a room, a hero down a trapdoor and everyone caged are quiet
  // 57: Prototype 1.12.1: one hero a tile (stats.sidesteps, squeezes, makeWay), longer talks and rests, patience at half speed in scenes (fl.patT), combo clock x S.comboQuiet in the quiet, window 3 s, wound Groza and fear against HP without comboHp
  // 56: Prototype 1.12: the first runs (stage 1-4, guided), combo +12% damage and fear a step, the combo window 2,5 s of wave time
  // 55: Prototype 1.11.1: the heart eats its need again (stats.essHeart is back), the need is 37 x 1,25^(wave-2), about half a typical wave
  // 54: Prototype 1.11: the heart takes no Esencja, a wave must reach hungerNeed (60 x 1,25^(wave-2)) or a crystal goes (hunger.fedAmt = how far the bar got; stats.essHeart is gone)
  // 53: Prototype 1.10: 4 heroes a wave (+ the boss), the greed curve, room types haven/gears/hush/ice (stats.slips, naps, hushUnlearned, hushLost), loot taken by steps
  // 52: Prototype 1.09: a check answer stays with the trap between waves (stats.memLost: answers lost to the heroes; memFires counts every remembered hit), checks slow the world to x0,25 instead of stopping it (frozen = the share of the wave under a check, slowed), quiet x1,5 and a held finger x3 for everyone (settings.autoFF 1.5, ffSpeed 3), the tray folds at a wave's start again, walls 2x high; 51: Prototype 1.08: the tray folds only on a tap (a wave let out with it open starts paused: in stats.pauseTime), a held finger x5 (settings.ffSpeed 5, was 3), quiet x2,5 for old saves too; 50: Prototype 1.07: the isometric camera, the build tray is the pause (a wave has trayPauses: how often the tray stopped it; stats.pauseTime: how long); 49: Prototype 1.06: heroes drawn as figurines, one build-bar button (no change in the data); 48: Prototype 1.05: a check's result kept for the wave (memFires, skullOff), checks per minute (cpm) and the share of the wave frozen by checks (frozen, perf.realSec), the classes of each party (bard, barbarian), rumours only of what hurt or scared (max 3, 2 waves), tutorial progress in the run summary (tut: furthest step, skipped, how it ended), new stats (songs, bardCalls, answers, rages, smashes, disputes, healCalls); 47: Prototype 1.04: wave summaries carry perf (frame gaps, js time, dpr, direct tiles share) and errors, the party waits at the gate 1,8 s, start traps near the heart, tutorial cards; 46: Prototype 1.03: greed risk without a ceiling (leader levels, hunters), loot dearer per copy, Odwrotna chciwość reworked (taken loot x3), split screen; 45: Prototype 1.02: auto fast-forward (autoFF time) counts steps to the tiles a ready trap reaches instead of whole rooms, the settle screen waits for Dalej; 44: Prototype 1.01: combo chains cashed in at the end (cp event), the heart eats first from the wave (fed, fedAt, essHeart), no purse limit or store, retreat after patience, new prices, fixed gate, fog loses heroes, stronger early waves, 6 tabs; 43: Prototype 1.0: new look, hold a tile for its text, full card texts in the shop, a double tap upgrades, buildings block like a crate, 7 tabs; 42: v15.2 tap moves / hold removes, two starting traps (18 Esencja), one-screen shop and summaries; 41: v15.1 scare elements (Strach tab), fear 1.6, scare 2.5, wound fear 25%/18%, tales of treasure;  40: v15 one currency (score = Esencja harvested, hunger in Esencja, crystal bought); 39: crystal dropped in fear, cage deaths; 38: v14 shop, damage types, phobias, returners, hunger bar; 33: deck of cards; 34: fame, item levels, buildings, traits, guild; 35: Groza x Chciwość, typed loot, powers, faith, room types, lasting breach, check shapes; 36: check event + level near it and tap offset, hunters replace, rookies
  function snapshotLayout() {
    const L = run.layout;
    return { WW, WH, entrance: L.entrance, heart: L.heartKey, entX: L.entX, essence: Math.round(fl.essence), breach: L.breach ? Object.assign({}, L.breach) : null, greedKeep: Math.round(run.greedKeep * 100) / 100,
      cells: [...L.cells.values()].map(c => [c.cx, c.cy, c.x0, c.y0, c.x1, c.y1, c.lvl || 0, c.objs.map(o => [o[0], o[1], o[2], o[3] ? 1 : 0]), c.rt || null, c.rk || null]),   // 1.15: [9] the komnata
      edges: [...L.edges.values()].filter(e => !e.broken).map(e => [e.a, e.b, e.horiz ? 1 : 0, e.pa, e.pb, e.lvl || 0]),
      items: [...fl.items.values()].map(it => [it.type, it.x, it.y, it.lvl || 1, it.dropped ? 1 : 0]) };
  }
  // 1.24 (D, P0-1; two runs had status active with won true): one status: win (won at wave 10, also when it went on and fell later),
  // end (lost: no crystal left, also while the player still has to pick "Zakończ run" or the ad, or closed the tab there), quit (left
  // from the menu), active (going on, or the tab was closed in the middle)
  const runStatus = () => run.demoDone ? 'demo' : run.won ? 'win' : run.result === 'quit' ? 'quit' : (run.result === 'end' || ydDefeated()) ? 'end' : 'active';
  function runSummary() {
    const dur = Math.round((Date.now() - run.startedAt) / 1000), scSum = run.waves.reduce((a, w) => a + (w.score || 0), 0);   // 1.24 (D)
    crystalSync();   // 1.24 (D, P0-2): a change nobody logged shows up as 'other'
    return { version: LOG_VERSION, runId: run.id, release:'0.37.1', mode:run.yd?.mode, crowns:run.ydCoins||0, projects:[...run.unlocked], startedAt: new Date(run.startedAt).toISOString(), at: new Date().toISOString(),
      player: (playerName || '').slice(0, 40), playerId: playerIdNow(), device: deviceId, web: WEB ? 1 : 0, tutorial: run.tutorial, stage: run.stage || ONB_FULL, guided: !!run.guided, status: runStatus(), won: run.won, waves: run.waves.length,   // 1.24 (D): playerId, status
      total: Math.round(run.total), endBonus: Math.round(run.total) - scSum, best: loadBest(), resumed: run.resumed || 0, stacks: Object.assign({}, run.stacks), crystals: run.crystals, continueUsed: run.continueUsed,   // 1.24 (D, P0-4): endBonus
      oneHeart: !!run.oneHeart, starved: ydStarved(), defeatCause: run.defeatCause || null,
      crystals0: run.crystals0 != null ? run.crystals0 : null, crystalEvents: (run.crystalEv || []).slice(),   // 1.24 (D, P0-2)
      screen: { w: innerWidth, h: innerHeight, ui: UIZ, wide: document.documentElement.classList.contains('wide') ? 1 : 0, mouse: PC() ? 1 : 0, touch: (navigator.maxTouchPoints || 0) > 0 ? 1 : 0 },   // 1.25
      activeSec: Math.min(dur, Math.round(run.activeSec || 0)), sessions: (run.sessions || []).map(s => ({ start: new Date(s[0]).toISOString(), end: new Date(s[1]).toISOString() })),   // 1.24 (D, P0-3)
      ...ydCollectionReport(run),
      upgrades: run.upgrades.slice(), deck: run.deck.slice(), fused: (run.fused || []).slice(), deckSize: run.deckSize, found: (run.foundAtStart || []).slice(), sold: (run.sold || []).slice(), fires: run.fires, durationSec: Math.round((Date.now() - run.startedAt) / 1000), buildSec: Math.round(run.buildSec), raidSec: Math.round(run.raidSec),
      settings: Object.assign({}, S),
      waveMini: run.waves.map(w => ({ w: w.wave, sc: w.score, t: w.time, lost: w.crystalLost ? 1 : 0, starved: w.hunger?.starved ? 1 : 0, defeatCause: w.defeatCause || null, k: w.stats.kills, s: w.stats.scared, lv: w.heroes.map(h => h.lvl), part: w.partial ? 1 : 0, fps: w.perf ? w.perf.fps : null, cpm: w.cpm, fz: w.frozen })),
      tut: run.tutorial ? Object.assign({ steps: TUT.length, now: run.tut }, run.tutLog || {}, { stepIds: TUT.map(q => q.id), stepTimes: TUT.map((q, k) => run.tutLog && run.tutLog.stepTimes && run.tutLog.stepTimes[k] != null ? Math.round(run.tutLog.stepTimes[k] * 10) / 10 : null) }) : null };   // 1.05: how far the tutorial got (1.24 B, P1-5: seconds on each step)
  }
  const docBytes = d => new TextEncoder().encode(JSON.stringify(d)).length;
  // 1.24 (D, P0-6): the next wave looked at in the build phase (the news card, the party list, a card of the next party; Part B's
  // preview calls it too) and the fear shown in the wave (card: a hero card opened in the wave; bar: Part B's fear bar tapped)
  function notePreview() { if (run && fl && fl.phase === 'build') run.previewN = (run.previewN || 0) + 1; }
  function noteFearUi(k) { if (!fl || fl.phase !== 'raid') return; const F = fl.fearUi || (fl.fearUi = { card: 0, bar: 0 }); F[k] = (F[k] || 0) + 1; }
  // 1.24 (D, P0-3; durationSec is wall time: 68494 s for a run played over days): run.activeSec counts real seconds while the page is
  // visible, the run is the player's and he is there (a wave running on screen, or a touch in the last ACT_IDLE s); run.sessions =
  // [start, end] (ms) of every sitting: a new run, a resumed one, or back after SESSION_GAP s away. A 1 s timer, so it does not
  // depend on the frame loop.
  const ACT_IDLE = 60, SESSION_GAP = 300;
  let actLast = Date.now(), actInput = Date.now();
  ['pointerdown', 'keydown', 'wheel'].forEach(ev => window.addEventListener(ev, () => { actInput = Date.now(); }, { capture: true, passive: true }));
  function activeTick() {
    const now = Date.now(), dt = Math.min(5, Math.max(0, (now - actLast) / 1000)); actLast = now;
    if (!run || run.over || !userStarted || document.visibilityState === 'hidden') return;
    const playing = !!(fl && fl.phase === 'raid' && !paused && !modalOpen);
    if (!playing && now - actInput > ACT_IDLE * 1000) return;
    run.activeSec = (run.activeSec || 0) + dt;
    pvTick(dt);   // 1.25.1
    const ss = run.sessions || (run.sessions = []), cur = ss[ss.length - 1];
    if (!cur || run.sessNew || now - cur[1] > SESSION_GAP * 1000) { ss.push([Math.round(now - dt * 1000), now]); run.sessNew = false; } else cur[1] = now;
    if (ss.length > 80) ss.splice(0, ss.length - 80);
  }
  setInterval(() => { try { activeTick(); } catch (e) {} }, 1000);
  // The old preview was drawn continuously on the canvas. Count time only
  // when the new sheet or one of its dossiers is actually visible.
  function previewState() {
    if(!modalOpen)return 'none';
    return modalKind==='news'||(modalKind==='hero' && curModal.entry)?'vis':'covered';
  }
  function pvTick(dt) {
    if (!run || !fl || fl.phase !== 'build') return;
    const P = run.pv || (run.pv = { buildSec: 0, sec: 0, openSec: 0, coveredSec: 0, firstAt: null });
    P.buildSec += dt;
    const s = previewState();
    if (s === 'vis') { P.sec += dt; P.openSec += dt; if (P.firstAt == null) P.firstAt = P.buildSec; }
    else if (s === 'covered') P.coveredSec += dt;
  }
  function pvTake() { const P = run && run.pv; if (!P) return null; const r1 = x => x == null ? null : Math.round(x * 10) / 10; return { buildSec: r1(P.buildSec), sec: r1(P.sec), openSec: r1(P.openSec), coveredSec: r1(P.coveredSec), firstAt: r1(P.firstAt) }; }
  // 1.24 (D, P0-2): the summary says in one red line why a crystal went (the testers lost crystals to hunger without noticing)
  function crystalWhy(body, H, heart) {
    const lines = [];
    if (H?.starved) lines.push(L('Gloomheart potrzebował ', 'The Gloomheart needed ') + H.need + L(' Esencji. Dostało ', ' Essence. It got ') +
      preciseEssence(fl.fed) + L(' z fali i ', ' from the wave and ') + preciseEssence(fl.stats.heartTook || 0) + L(' z sakiewki. ', ' from your purse. ') + hungerDeficit(H));
    if (H && H.ate) lines.push(L('Głód odebrał Gloomheartowi 1 PŻ. Gloomheart potrzebował ' + H.need + ' Esencji, fala dała ' + fmtE(heart) + ', a sakiewka tylko ' + fmtE(H.tookPurse || 0) + '. Gloomheart zjadł też resztę sakiewki.', 'Hunger cost the Gloomheart 1 HP. It needed ' + H.need + ' Essence, the wave gave ' + fmtE(heart) + ' and your purse only ' + fmtE(H.tookPurse || 0) + '. The Gloomheart ate the rest of your purse too.'));
    fl.heroes.filter(h => h.carriedOut).forEach(h => lines.push(L(heroName(h) + ' (' + className(h).toLowerCase() + ' ' + h.lvl + ') ' + (h.female ? 'wyniosła' : 'wyniósł') + ' Gloomheart z lochu.', heroName(h) + ' (' + className(h).toLowerCase() + ', level ' + h.lvl + ') escaped with the Gloomheart.')));
    if (!lines.length) return;
    const p = el('p', 'note crywhy', lines.join(' ')); p.id = 'wave-crystal-why'; body.appendChild(p);
  }
  // 1.24 (D, P0-2): in the build phase, a warning when hunger may eat a crystal in the coming wave: the last wave brought less than
  // 1,25 x what the heart wants now, or the heart ate a crystal last time
  const hungerReserve = n => Math.ceil(hungerNeed(n) * (mods.stoneHeart ? .75 : 1));
  const reserveLow = () => { const need = run && (run.oneHeart || run.tut < 0) ? hungerNeed(run.wave) : 0; return need > 0 && hungerRisk() > 0 && Math.floor(fl.essence) < 0.2 * need; };   // 1.27.5 (brief D)
  function hungerRisk() {
    const need = run ? hungerNeed(run.wave) : 0; if (!need || !fl || fl.phase !== 'build') return 0;
    const last = run.waves[run.waves.length - 1];
    return (!last || last.score < need * 1.25 || (last.hunger && last.hunger.ate)) && fl.essence < (run.oneHeart ? hungerReserve(run.wave) : need) ? need : 0;   // 1.26: a purse that covers the hunger is no risk
  }
  // 1.26: the heart's card (a tap on the heart's row): this wave's hunger and where it comes from, the purse, the Danina and the
  // Nasycenie to the next level, what the levels give, and the Ofiara (in the build)
  // 1.27.1 (author): every family, its level from the Family Runes and what that does in the game
  function renderFamilies(card, m) {
    card.appendChild(el('div', 'sub', L('Talia · rodziny', 'Deck · families')));
    card.appendChild(el('h2', null, L('Rodziny i Runy rodów', 'Families and Family Runes')));
    card.appendChild(el('p', 'note', L('Każdy element należy do jednej rodziny. Runa rodu ze sklepu podnosi poziom rodziny (najwyżej ' + RUNE_MAX + ') i działa od razu na wszystkie jej elementy.', 'Every element belongs to one family. A Family Rune from the shop raises the family level (up to ' + RUNE_MAX + ') and works at once on all its elements.')));
    const lv = run.famLv || {}, placed = {}; if (fl && fl.items) fl.items.forEach(it => { const f = FAMILY_OF[it.type]; if (f) placed[f] = (placed[f] || 0) + 1; });
    const list = el('div', 'famlist');
    Object.keys(FAMILIES).filter(f => FAMILIES[f].items.some(x=>onbOk(x))).sort((a, b) => (lv[b] || 0) - (lv[a] || 0) || (placed[b] || 0) - (placed[a] || 0)).forEach(f => {
      const F = FAMILIES[f], n = Math.min(RUNE_MAX, lv[f] || 0), row = el('div', 'famrow' + (n ? ' on' : ''));
      { const ru = ART.rune && ART.rune(f, n); if (ru) { const im = el('img', 'runeimg'); im.src = ru; im.alt = ''; row.appendChild(im); } else row.appendChild(el('span', 'fg', F.glyph)); }
      const tx = el('div', 'ft'), hd = el('div', 'fh'); hd.innerHTML = '<b style="color:' + F.color + '">' + F.glyph + ' ' + F.name + '</b>';
      const pips = el('span', 'fpips'); for (let i = 1; i <= RUNE_MAX; i++) pips.appendChild(el('i', i <= n ? 'f' : '')); hd.appendChild(pips); tx.appendChild(hd);
      tx.appendChild(el('span', 'fe', !n ? L('Poziom 0: bez premii.', 'Level 0: no bonus.') : f === 'treasure' ? L('Poziom ' + n + ': łup podbija Chciwość o ' + 8 * n + '% mocniej.', 'Level ' + n + ': loot raises Greed ' + 8 * n + '% more.') : L('Poziom ' + n + ': +' + 8 * n + '% mocy, -' + 4 * n + '% odnowienia, statusy o ' + 8 * n + '% dłużej.', 'Level ' + n + ': +' + 8 * n + '% power, -' + 4 * n + '% cooldown, statuses last ' + 8 * n + '% longer.')));
      tx.appendChild(el('span', 'fi', F.items.filter(t => ITEMS[t] && onbOk(t)).map(t => ITEMS[t].name).join(', ') + (placed[f] ? L(' · w lochu: ', ' · in the dungeon: ') + placed[f] : '')));
      row.appendChild(tx); list.appendChild(row);
    });
    card.appendChild(list);
    card.appendChild(btn('primary', L('Zamknij', 'Close'), null, () => { closeModal(); if (m.unpause) setPaused(false); }));
  }
  function renderHeart(card, m) {
    const hl = run.heartLv || 0, s0 = heartLvAt(hl), s1 = heartLvAt(hl + 1), sat = Math.floor(run.satiety || 0), build = fl.phase === 'build';
    const n = build ? run.wave : fl.phase === 'summary' ? run.wave + 1 : run.wave, P = hungerParts(n), need = hungerNeed(n);
    card.appendChild(el('div', 'sub', L('Gloomheart · poziom ', 'Gloomheart · level ') + hl));
    card.appendChild(el('h2', null, need ? L('Głód fali ' + n + ': ' + need, 'Wave ' + n + ' Hunger: ' + need) : L('Gloomheart', 'Gloomheart')));
    const ul = el('ul', 'conseq');
    ul.appendChild(el('li', null, L('Gloomheart je pierwszy: z wypłat w fali bierze swoją część, aż się naje (czerwony pasek).', 'The Gloomheart eats first: it takes its share of each payout until it is full (red bar).')));
    ul.appendChild(el('li', null, run.oneHeart
      ? L('Po fali Gloomheart pobiera z sakiewki ' + (mods.stoneHeart ? '75% brakującej Esencji' : 'brakującą Esencję') + '. Jeśli i to nie wystarczy, Gloomheart umrze z głodu.',
          'After the wave, the Gloomheart takes ' + (mods.stoneHeart ? '75% of the shortfall' : 'the shortfall') + ' from your purse. If that is not enough, the Gloomheart will starve to death.')
      : L('Fala dała za mało? Po fali Gloomheart bierze brak z sakiewki' + (mods.stoneHeart ? ' (Kamienny Gloomheart: 75% braku)' : '') + '. Gdy sakiewka nie wystarczy, Gloomheart opróżnia ją i traci 1 PŻ.', 'Wave fell short? Afterwards the Gloomheart takes the rest from your purse' + (mods.stoneHeart ? ' (Stone Gloomheart: 75% of it)' : '') + '. If the purse is short too, the Gloomheart drains your purse and loses 1 HP.')));
    if (campaignPressure(n)) ul.appendChild(el('li', null, surplusRule(n)));
    ul.appendChild(el('li', null, L('Po fali syty Gloomheart zbiera Daninę: ' + Math.round(titheNow() * 100) + '% Esencji powyżej progu ' + surplusStart(n) + ' idzie w Nasycenie (złoty pasek). W trakcie fali Danina czeka przy nim, poza sakiewką. Pełne Nasycenie to nowy poziom Gloomhearta.', 'After the wave a full Gloomheart collects its Tithe: ' + Math.round(titheNow() * 100) + '% of the Essence above the limit of ' + surplusStart(n) + ' goes to Satiety (gold bar). During the wave the Tithe waits beside it, outside your purse. Fill it to level up the Gloomheart.')));
    ul.appendChild(el('li', null, run.oneHeart
      ? L('Gloomheart może awansować raz na falę. Każdy poziom daje darmową kartę poza limitem talii. Od poziomu 3 co drugi poziom możesz wybrać Odrost i obniżyć głód tej fali o 15.',
          'The Gloomheart can level up once per wave. Its free gift takes no deck slot. At levels 3, 5, 7 and so on, pick Regrowth to reduce hunger by 15 this wave.')
      : L('Każdy poziom daje darmową kartę z rzędu Dar Gloomhearta. Karty Daru nie zajmują miejsc w talii. Najwyżej 1 poziom na falę. Poziomy 3, 5, 7: może trafić się Odrost (+1 PŻ Gloomhearta).', "Each level gives a free card from the Gloomheart's Gift row. Gloomheart's Gift cards take no deck slots. At most 1 level per wave. Levels 3, 5, 7: Regrowth may show up (+1 Gloomheart HP).")));   // 1.27.5 (brief A, B)
    card.appendChild(ul);
    if (P) {
      const parts = [L('podstawa ', 'base ') + P.base];
      if (P.revive) parts.push('+' + P.revive + L(' powalone potwory', ' downed monsters')); if (P.demon) parts.push('+' + P.demon + L(' demony', ' demons')); if (P.credit) parts.push('+' + P.credit + L(' Kredyt krwi', ' Blood Credit'));
      if (P.regrowth) parts.push('−' + P.regrowth + L(' Odrost', ' Regrowth'));
      if (P.granary) parts.push('−' + P.granary + L(' Spichlerz dusz', ' Soul Granary')); if (P.blood) parts.push('−' + P.blood + L(' Głód krwi', ' Bloodlust'));
      if (run.oneHeart && run.ravenous) parts.push(L('Żarłoczny Gloomheart −8% w podstawie', 'Ravenous Gloomheart −8% in base'));
      if (run.oneHeart && run.pactDebt) parts.push(L('Cyrograf +', 'Soul Contract +') + 5 * run.pactDebt + L('% w podstawie', '% in base'));
      const info = parts.length > 1 ? [parts.join(' · ') + '.'] : [];
      if (build) {
        const rate = mods.stoneHeart ? .75 : 1;
        const minimum = Math.ceil((need - fl.essence / rate) * 100 - 1e-7) / 100;
        info.push(L('W sakiewce masz ', 'You have ') + preciseEssence(fl.essence) + L(' Esencji.', ' Essence in your purse.'));
        info.push(minimum <= 0 ? L('Zapas wystarczy na cały głód.', 'Your reserve covers all hunger.')
          : L('Zdobądź co najmniej ', 'Earn at least ') + preciseEssence(minimum) + (run.oneHeart
            ? L(' Esencji z fali, żeby nakarmić Gloomheart.', ' Essence this wave to feed the Gloomheart.')
            : L(' Esencji z fali, żeby uniknąć utraty PŻ Gloomhearta.', ' Essence this wave to avoid losing Gloomheart HP.')));
      }
      if (info.length) card.appendChild(el('p', 'note', info.join(' ')));
    }
    const sb = el('div', 'satbar'); const si = el('i'); si.style.width = (100 * clamp((sat - s0) / Math.max(1, s1 - s0), 0, 1)).toFixed(1) + '%'; sb.appendChild(si); sb.appendChild(el('span', null, L('Nasycenie ', 'Satiety ') + sat + ' / ' + s1 + (heartUpBlocked() ? L(' · poziom w następnej fali', ' · level next wave') : L(' do poziomu ', ' to level ') + (hl + 1))));
    card.appendChild(sb);
    const nx = hl + 1, gift = [L('karta Dar Gloomhearta', "a Gloomheart's Gift card")].concat(heartRegrowLv(nx) ? [run.oneHeart ? L('Odrost jako opcja', 'Regrowth available') : L('może trafić się Odrost', 'maybe Regrowth')] : []);
    card.appendChild(el('p', 'note', L('Poziom ', 'Level ') + nx + ': ' + gift.join(', ') + '.' + ((run.heartPicks || []).length ? L(' Dar Gloomhearta czeka w sklepie: ', " Gloomheart's Gift waiting in the shop: ") + run.heartPicks.length + '.' : '')));
    const row = el('div', 'row');
    if (build) {
      const left = ofiaraLeft(), done = run.ofiaraW === run.wave ? run.ofiaraN : 0;
      const ob = btn('gold', L('Ofiaruj ', 'Offer ') + Math.min(left, 10), left ? L('Esencja z sakiewki w Nasycenie 1:1 (do ' + OFIARA_MAX + ' między falami, użyte ' + done + ')', 'purse Essence to Satiety 1:1 (up to ' + OFIARA_MAX + ' per build, used ' + done + ')') : done >= OFIARA_MAX ? L('limit na tę przerwę wykorzystany', 'limit for this build used') : L('brak Esencji', 'no Essence'), () => { ofiara(10); closeModal(); if (modalKind !== 'shop') openModal({ type: 'heart' }); });
      ob.id = 'heart-ofiara'; ob.disabled = !left; row.appendChild(ob);
      if (left > 10) { const oa = btn('', L('Ofiaruj ', 'Offer ') + left, L('cały limit', 'the whole limit'), () => { ofiara(left); closeModal(); if (modalKind !== 'shop') openModal({ type: 'heart' }); }); oa.id = 'heart-ofiara-all'; row.appendChild(oa); }
    }
    row.appendChild(btn('primary', L('Zamknij', 'Close'), null, () => { closeModal(); if (m.unpause) setPaused(false); }));
    card.appendChild(row);
  }
  function logWave(partial) {
    const w = run.waves[run.waves.length - 1];
    const doc = { version: LOG_VERSION, runId: run.id, wave: run.wave, at: new Date().toISOString(), partial: !!partial, summary: w,
      heroes: fl.heroes.map(h => ({ id: h.id, name: h.nm[0], female: h.female, type: h.type, lvl: h.lvl, boss: h.boss, trait: h.trait, max: h.max, courage: h.courage,
        stamina:Math.round(h.stamina||0), staminaMax:h.staminaMax||0, mana:Math.round(h.mana||0), manaMax:h.manaMax||0, tonics:h.tonics||0, rations:h.rations||0,
        kit: h.entry.inv.map(i => i.type + i.r), end: h.inv.map(i => i.type + i.r), endSrc: h.inv.map(i => (i.src || 'kit')[0]), took: h.loot || 0, load: Math.round(loadOf(h) * 10) / 10, gold: h.gold || 0, cursed: h.cursed ? 1 : 0, lost: h.lost ? 1 : 0, hunter: h.hunter ? 1 : 0,   // 1.20: endSrc, took, load (1.21: the comment stood before cursed, lost and hunter and cut them off)
        bond: h.bond ? h.bond.type + (h.bond.role ? ':' + h.bond.role : '') + ':' + h.bond.id : null,   // 1.21
        nem: h.nemesis ? (h.entry.times || 1) : 0,   // 1.23: a Nemezis (his return count)
        out: h.dead ? 'dead' : h.carriedOut ? 'crystal' : h.fleeing ? 'scared' : h.fled ? 'left' : 'inside' })),
      entry: fl.spawnAt || 'ent', checkShapes: CHECK_SHAPE,
      layout: run.waveStart, timeline: fl.tl ? { ev: fl.tl.ev, smp: fl.tl.smp } : null, upgrades: run.upgrades.slice(), deck: run.deck.slice(), fused: (run.fused || []).slice(), deckSize: run.deckSize, mods: Object.assign({}, mods) };   // 1.24: fused
    // stay well under the 256 KiB document limit: drop the per-second samples first, then trim events
    if (doc.timeline && docBytes(doc) > 230000) { doc.timeline.smp = doc.timeline.smp.filter((r, i) => i % 3 === 0); doc.timeline.thinned = 3; }
    while (doc.timeline && docBytes(doc) > 230000 && doc.timeline.ev.length > 100) { doc.timeline.ev = doc.timeline.ev.slice(0, Math.floor(doc.timeline.ev.length * 0.7)); doc.timeline.cut = true; }
    run.waveDocs.push(doc);
    run.lastLog = pushLog(doc);
  }
  // 1.27.4 (author: a hero stood still for minutes; the run file holds only finished waves, so that wave was never saved): a
  // wave that drags on (4 min, then every 2 min) sends what everyone is doing right now to the log
  // (waves/<run>_<wave>_long<n>, kind 'long'); the run file (Menu) adds the same snapshot of a wave still going on.
  const LONG_DOCS = [];
  function longDoc() {
    const P = fl.party, r2 = v => Math.round(v * 10) / 10, near = new Map();
    const heroes = fl.heroes.map(h => {
      if (!h.dead && !h.fled) fl.items.forEach(it => { if (Math.abs(it.x - h.tx) <= 3 && Math.abs(it.y - h.ty) <= 3) near.set(key(it.x, it.y), [it.type, it.x, it.y, r2(it.cd || 0), it.disabled ? 1 : 0, Math.round(it.hp || 0), it.down ? 1 : 0]); });
      return { id: h.id, type: h.type, lvl: h.lvl, out: h.dead ? 'dead' : h.fled ? 'left' : h.gone ? 'gone' : 'in', x: h.tx, y: h.ty, nx: h.nx, ny: h.ny, prog: r2(h.prog || 0),
        state: h.state, intent: h.intent, plan: h.plan || null, planOf: planOf(h), room: h.room, rt: h.room >= 0 && fl.rooms[h.room] ? fl.rooms[h.room].rt || null : null,
        path: (h.path || []).slice(0, 8), timer: r2(h.timer || 0), thinkT: r2(h.thinkT || 0), needPlan: !!h.needPlan, hp: Math.round(h.hp), max: Math.round(h.max), fear: Math.round(h.fear), courage: Math.round(h.courage),
        panic: r2(Math.max(0, (h.panicUntil || 0) - fl.time)), fleeing: !!h.fleeing, crystal: !!h.crystal, lost: !!h.lost, alone: !!h.alone, homeRun: !!h.homeRun, homeStuckT: r2(h.homeStuckT || 0),
        homeBest: h.homeBest == null ? null : Math.round(h.homeBest), homeBestAgo: h.homeBestT == null ? null : r2(fl.time - h.homeBestT), noPathT: r2(h.noPathT || 0), blockT: r2(h.blockT || 0),
        foe: h.foe ? [h.foe.type, h.foe.x, h.foe.y, Math.round(h.foe.hp || 0)] : null, rooted: !!rooted(h), slow: fl.time < h.slowUntil, cageLeft: caged(h) ? r2((h.cageUntil || 0) - fl.time) : null,
        stand: !!(h.stand && !h.stand.done), sac: !!(h.sac && !h.sac.done), split: !!h.split, wander: r2(Math.max(0, (h.wanderUntil || 0) - fl.time)), talk: r2(Math.max(0, (h.talkUntil || 0) - fl.time)), passing: h.passing == null ? null : h.passing };
    });
    const doors = []; fl.doors.forEach((d, k) => { if (doorClosed(d) || secretShut(d)) doors.push([k, doorClosed(d) ? r2(d.closedUntil - fl.time) : 'secret']); });
    const tlx = fl.tl ? { ev: fl.tl.ev.slice(-400), smp: fl.tl.smp.slice(-90) } : null;
    return { version: LOG_VERSION, runId: run.id, wave: run.wave, kind: 'long', at: new Date().toISOString(), t: r2(fl.time), patT: r2(fl.patT || 0), waveTime: S.waveTime, exhausted: !!fl.exhausted, fearless: !!fl.fearless,
      ending: fl.ending, queue: fl.queue.length, score: Math.round(fl.score || 0), essence: Math.round(fl.essence), party: { plan: P.plan, leaderId: P.leaderId, council: !!P.council, councilMore: !!P.councilMore, waitUntil: r2((P.waitUntil || 0) - fl.time), talkUntil: r2((P.talkUntil || 0) - fl.time), g2: !!P.g2, steal: r2(P.steal || 0) },
      heroes, near: [...near.values()], doors, stats: roundStats(fl.stats), timeline: tlx, layout: run.waveStart, deck: run.deck.slice(), fused: (run.fused || []).slice(), upgrades: run.upgrades.slice() };
  }
  function logLong() {
    const doc = longDoc(); doc.n = LONG_DOCS.filter(d => d.runId === run.id && d.wave === run.wave).length + 1;
    LONG_DOCS.push(doc); if (LONG_DOCS.length > 6) LONG_DOCS.shift();
    run.lastLog=pushLog(doc);
  }

  /* ================= input ================= */
  function trapNear(wx, wy) {
    const tx = Math.floor(wx), ty = Math.floor(wy);
    const direct = fl.items.get(key(tx, ty));
    if (direct && ACTIVE[direct.type]) return direct;
    let best = null, bd = 0.85;
    for (const d of DIRS8) {
      const it = fl.items.get(key(tx + d[0], ty + d[1]));
      if (!it || !ACTIVE[it.type]) continue;
      const dist = Math.hypot(wx - (it.x + 0.5), wy - (it.y + 0.5));
      if (dist < bd) { bd = dist; best = it; }
    }
    return best;
  }
  function snapTile(type, wx, wy) {
    let best = null, bd = 1.0;
    const loads = roomLoads();
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const x = Math.floor(wx) + dx, y = Math.floor(wy) + dy;
      if (!canPlace(type, x, y, loads)) continue;
      const d = Math.hypot(wx - (x + 0.5), wy - (y + 0.5));
      if (d < bd) { bd = d; best = [x, y]; }
    }
    return best;
  }
  // v15.1: between waves a tap picks a thing up (tap the new spot to put it down there), a finger held on it takes it down
  // with a refund, whatever is chosen on the tray. It works on everything: your traps, monsters, loot, buildings and crates,
  // the traps the dungeon starts with and the dungeon's own furniture (that one gives nothing back: you never paid for it).
  const HOLD_DEL = 0.55;
  const objOn = (x, y) => (fl && fl.objects.get(key(x, y))) || null;
  function cellOf(x, y) { const r = roomOf(x, y), R = r >= 0 ? fl.rooms[r] : null; return R && R.kind === 'room' ? run.layout.cells.get(R.key) || null : null; }
  // What taking a thing down gives back. In a wave a wounded monster returns only its healthy share, and treasure that has
  // already raised Greed returns nothing.
  function itemBack(it) {
    const all = it.spent != null ? it.spent : ITEMS[it.type].cost;
    if (fl.phase !== 'raid') return all;
    if (isLoot(it.type) && it.seenWave === run.wave) return 0;
    return MONSTERS[it.type] && it.max > 0 ? Math.floor(all * clamp(it.hp / it.max, 0, 1)) : all;
  }
  const healLine = it => it.type === 'shaman' && it.lhl > 0 ? L(' Wyleczył potworom ' + it.lhl + ' HP.', ' Healed monsters for ' + it.lhl + ' HP.') : '';   // 1.24 (C, addendum 2): the shaman's heals of the last wave
  function itemInfo(it) {
    const T = ITEMS[it.type], lvl = it.lvl || 1, back = itemBack(it);
    const last = (!ACTIVE[it.type] ? '' : it.lf === undefined ? '' : it.lf === 0 ? L(' Ostatnia fala: ani razu.', ' Last wave: never fired.') : L(' Ostatnia fala: ' + it.lf + '× w akcji, trafienia: ' + it.lh + ', Esencja: ' + it.lp + '.', ' Last wave: ' + it.lf + '× fired, ' + it.lh + ' hits, ' + it.lp + ' Essence.')) + healLine(it);   // 1.24 (C, addendum 2)
    const up = ACTIVE[it.type] && lvl < ydLevelCap(it.type) ? upgCost(it) : 0, full = (UI.carryTips || 0) < 3;
    if (full) { UI.carryTips = (UI.carryTips || 0) + 1; saveUI(); }
    if (!full) return T.name + (ACTIVE[it.type] ? L(' (poziom ', ' (level ') + lvl + ')' : '') + L(': stuknij nowe miejsce.', ': tap a new spot.') + (up ? L(' Dwa stuknięcia: ulepsz za ' + up + '.', ' Double tap: upgrade for ' + up + '.') : '') + last;
    return T.name + (ACTIVE[it.type] ? L(' (poziom ', ' (level ') + lvl + ')' : '') + L(' w ręce: stuknij nowe miejsce albo ten sam element, żeby odłożyć.', ' in hand: tap a new spot, or tap it again to put it back.') + (up ? L(' Dwa szybkie stuknięcia: ulepsz za ' + up + ' Esencji.', ' Double tap: upgrade for ' + up + ' Essence.') : '') + L(' Przytrzymaj, żeby zdjąć (', ' Hold to remove (') + (back ? '+' + back + L(' Esencji', ' Essence') : L('bez zwrotu', 'no refund')) + ').' + last;
  }
  const objName = o => o.built ? L('Skrzynia', 'Crate') : L('Mebel', 'Furniture');
  const objBack = o => o.built ? ITEMS.crate.cost : 0;
  function objInfo(o) { if(PC())return objName(o)+L(' · Wskaż wolne pole w pokoju. Esc anuluje ruch.', ' · Click a free tile in a room. Esc cancels the move.');return objName(o) + L(' w ręce: stuknij wolne pole w pokoju (nie przy drzwiach). Stuknij ' + (o.built ? 'ją' : 'go') + ' jeszcze raz, żeby odłożyć.', ' in hand: tap a free spot in a room (not by a door), or tap it again to put it back.') + L(' Przytrzymaj, żeby ' + (o.built ? 'zdjąć (+' + ITEMS.crate.cost + ' Esencji).' : 'usunąć (bez zwrotu, to mebel lochu).'), ' Hold to remove it' + (o.built ? ' (+' + ITEMS.crate.cost + ' Essence).' : ' (no refund, it came with the dungeon).')) + (fl.items.get(key(o.x, o.y)) ? L(' To, co na ' + (o.built ? 'niej' : 'nim') + ' stoi, przeniesiesz razem z ' + (o.built ? 'nią' : 'nim') + '.', ' What stands on it moves with it.') : ''); }
  function pickUp(it) {
    const shut = fl.phase === 'raid' && raidMoveBlock(it); if (shut) { note(shut, it.x, it.y); return; }
    movingObj = null; movingKey = key(it.x, it.y); carryCache = null;
    setHint(PC()?ITEMS[it.type].name+L(' · Wskaż podświetlone pole. Esc anuluje ruch.',' · Click a highlighted tile. Esc cancels the move.'):itemInfo(it));
  }
  function raidObjBlock(o) {
    if (fl.phase !== 'raid') return '';
    if (heroesIn([roomOf(o.x, o.y)])) return RAID_BUSY();
    const on = fl.items.get(key(o.x, o.y));
    if (alive().some(h => h.smashIt?.ref === o)) return L('Bohater właśnie się tym zajmuje.', 'A hero is busy with it right now.');
    return on ? raidMoveBlock(on) : '';
  }
  function pickUpObj(o) { const shut = raidObjBlock(o); if (shut) { note(shut, o.x, o.y); return; } movingKey = null; movingObj = key(o.x, o.y); carryCache = null; setHint(objInfo(o)); }
  function dropCarry(msg) { movingKey = null; movingObj = null; carryCache = null; if (msg) setHint(msg); }
  // furniture goes where a crate could stand: free floor of a room, not by a door or the heart, the room stays in one piece
  function objTargetOk(o, x, y) {
    if (!editing() || (x === o.x && y === o.y) || (fl.phase === 'raid' && heroesIn([roomOf(x, y)]))) return false;
    const c0 = cellOf(o.x, o.y); if (!c0) return false;
    const idx = c0.objs.findIndex(q => q[0] === o.x && q[1] === o.y); if (idx < 0) return false;
    const saved = c0.objs.splice(idx, 1)[0]; fl.objects.delete(key(o.x, o.y));
    let ok = false;
    try { ok = crateOk(x, y, true); } finally { c0.objs.splice(idx, 0, saved); fl.objects.set(key(o.x, o.y), o); }
    return ok;
  }
  function objTarget(o, wx, wy) {
    let best = null, bd = 1.0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const x = Math.floor(wx) + dx, y = Math.floor(wy) + dy;
      if (!objTargetOk(o, x, y)) continue;
      const d = Math.hypot(wx - (x + 0.5), wy - (y + 0.5)); if (d < bd) { bd = d; best = [x, y]; }
    }
    return best;
  }
  function moveObj(o, x, y) {
    const c0 = cellOf(o.x, o.y), c1 = cellOf(x, y); if (!c0 || !c1) return false;
    const idx = c0.objs.findIndex(q => q[0] === o.x && q[1] === o.y); if (idx < 0) return false;
    pushUndo(L('przeniesienie: ', 'move: ') + objName(o).toLowerCase());
    const e = c0.objs.splice(idx, 1)[0]; e[0] = x; e[1] = y; c1.objs.push(e);
    const on = fl.items.get(key(o.x, o.y)), fromX = o.x, fromY = o.y;   // powder, a mimic or a music box rides along
    if (on) { fl.items.delete(key(o.x, o.y)); on.x = x; on.y = y; on.gx = x + 0.5; on.gy = y + 0.5; fl.items.set(key(x, y), on); }
    if (fl.phase === 'raid') {   // the map stays, only this piece changes its tile
      fl.objects.delete(key(fromX, fromY)); o.x = x; o.y = y; fl.objects.set(key(x, y), o);
      if (on && TRAPS[on.type]) on.cd = Math.max(on.cd || 0, ARM_TIME);
      raidEdited('mv', o.kind, fromX, fromY, x, y);
    } else { rebuildDungeon(true); saveRunSoon(); }
    fl.threatDirty = true; dustAt(x, y);
    floatTile(x, y, L('Przeniesione', 'Moved'), '#d8d2c4', 13, -0.6); updateTray();
    return true;
  }
  function removeObj(o) {
    pushUndo(L('usunięcie: ', 'remove: ') + objName(o).toLowerCase());
    let back = 0;
    const on = fl.items.get(key(o.x, o.y));
    if (on) { const b = itemBack(on); fl.items.delete(key(o.x, o.y)); back += b; if (!on.dropped) { bt(on.type).placed--; bt(on.type).spent -= b; } }
    const c = cellOf(o.x, o.y); if (c) c.objs = c.objs.filter(q => !(q[0] === o.x && q[1] === o.y));
    if (o.built) { back += ITEMS.crate.cost; bt('crate').placed--; bt('crate').spent -= ITEMS.crate.cost; }
    fl.essence += back;
    if (fl.phase === 'raid') { fl.objects.delete(key(o.x, o.y)); raidEdited('rm', o.kind, o.x, o.y); } else { rebuildDungeon(true); saveRunSoon(); }
    fl.threatDirty = true; updateTray();
    return back;
  }
  // what a finger is on: an element (exact tile, or right next to it when nothing is chosen), else a piece of furniture
  const secretDoor = (x, y) => { const d = fl.doors.get(key(x, y)); return d && d.secret && !fl.items.has(key(x, y)) ? d : null; };   // its own trap comes first
  function holdTarget(wx, wy) {
    const x = Math.floor(wx), y = Math.floor(wy), sd = secretDoor(x, y);
    if (sd) return { edge: sd.secret, x, y };
    const it = fl.items.get(key(x, y)) || (!selected ? itemAt(wx, wy) : null);
    if (it) return { it, x: it.x, y: it.y };
    const o = objOn(x, y); return o ? { o, x: o.x, y: o.y } : null;
  }
  function holdRemove(t) {
    if (!editing()) return;
    if (t.edge) {
      const shut = secretBlock(t.edge); if (shut) { note(shut, t.x, t.y); return; }
      const got = removeSecret(t.edge); if (got === null) return;
      floatTile(t.x, t.y, got ? '+' + got + L(' Esencji', ' Essence') : L('Usunięte', 'Removed'), got ? '#ff7a86' : '#d8d2c4', 14, -0.6);
      setHint(secretGone(got) + L(' Cofnij przywróci.', ' Undo brings it back.')); buzz(30); updateUndoBtn(); return;
    }
    const shut = t.it ? fl.phase === 'raid' && raidMoveBlock(t.it) : raidObjBlock(t.o); if (shut) { note(shut, t.x, t.y); return; }
    if (t.it) {
      if (fl.items.get(key(t.it.x, t.it.y)) !== t.it) return;
      if (movingKey === key(t.it.x, t.it.y)) dropCarry();
      const T = ITEMS[t.it.type], got = removeItem(t.it);
      floatTile(t.x, t.y, got ? '+' + got + L(' Esencji', ' Essence') : L('Zdjęte', 'Removed'), got ? '#ff7a86' : '#d8d2c4', 14, -0.6);
      setHint(T.name + L(': zdjęte', ': removed') + (got ? ' (+' + got + L(' Esencji).', ' Essence).') : L(' (bez zwrotu).', ' (no refund).')) + L(' Cofnij przywróci.', ' Undo brings it back.'));
    } else if (t.o) {
      if (fl.objects.get(key(t.o.x, t.o.y)) !== t.o) return;
      if (movingObj === key(t.o.x, t.o.y)) dropCarry();
      const nm = objName(t.o), got = removeObj(t.o);
      floatTile(t.x, t.y, got ? '+' + got + L(' Esencji', ' Essence') : L('Usunięte', 'Removed'), got ? '#ff7a86' : '#d8d2c4', 14, -0.6);
      setHint(nm + L(': usunięte', ': removed') + (got ? ' (+' + got + L(' Esencji).', ' Essence).') : '.') + L(' Cofnij przywróci.', ' Undo brings it back.'));
    }
    buzz(30); updateUndoBtn();
  }
  // a tap while building: true = handled here (pick up, put down, swap what is in hand)
  function buildTap(wx, wy) {
    const x = Math.floor(wx), y = Math.floor(wy);
    let cur = movingKey && fl.items.get(movingKey), curO = movingObj && fl.objects.get(movingObj);
    if (!cur) movingKey = null; if (!curO) movingObj = null;
    const direct = fl.items.get(key(x, y)), dirO = objOn(x, y);
    if (cur || curO) {
      if ((cur && x === cur.x && y === cur.y) || (curO && x === curO.x && y === curO.y && !(direct && direct !== cur))) { dropCarry(L('Odłożone. Stuknij inny element, żeby go przenieść.', 'Put back. Tap another one to move it.')); return true; }
      if (direct && direct !== cur) { pickUp(direct); return true; }
      if (cur) {
        const t = moveTarget(cur, wx, wy);
        if (t) { moveItem(cur, t[0], t[1]); dropCarry(ITEMS[cur.type].name + L(': przeniesione za darmo. Plotki o starym miejscu są już nieaktualne.', ': moved for free. Rumours about the old spot are now out of date.')); return true; }
        if (dirO) { pickUpObj(dirO); return true; }
        note(fl.phase === 'raid' && canPlace(cur.type, x, y, roomLoads(), true) ? RAID_BUSY() : L('Tu nie pasuje', 'Does not fit here')); if (0) setHint(ITEMS[cur.type].name + L(' tu nie pasuje: potrzebne miejsce typu ' + SLOT_LABEL[ITEMS[cur.type].slot] + ' w pokoju z wolnym miejscem. Stuknij ' + ITEMS[cur.type].name.toLowerCase() + ' jeszcze raz, żeby odłożyć.', ' does not fit here. Tap it again to put it back.'));
        return true;
      }
      if (dirO && dirO !== curO) { pickUpObj(dirO); return true; }
      const t = objTarget(curO, wx, wy);
      if (t) { const nm = objName(curO); moveObj(curO, t[0], t[1]); dropCarry(nm + L(': przeniesione.', ': moved.')); return true; }
      note(L('Tu nie pasuje', 'Does not fit here'));
      return true;
    }
    if (selected && TOOLS[selected] && toolMarkers(selected).some(m => Math.hypot(wx - m.x, wy - m.y) < 0.7)) return false;   // a tool's marker wins
    if (direct) { pickUp(direct); return true; }
    const sel = selected && !TOOLS[selected] && !MODES[selected] ? selected : null;
    if (sel && snapTile(sel, wx, wy) && !(dirO && ITEMS[sel].slot !== 'object')) return false;   // a free spot for what is chosen: place it
    const near = !sel ? itemAt(wx, wy) : null;
    if (near) { pickUp(near); return true; }
    if (dirO) { pickUpObj(dirO); return true; }
    return false;
  }
  // 1.07: a tap in the isometric view. The floor under the finger is the default; but what stands (a trap, a monster, a piece
  // of furniture) or hangs on a wall shows above its own tile, so a tap on its picture counts as a tap on its tile. With a
  // wall trap in hand, a tap on a wall's face or a cut wall picks that wall.
  let TAP = null;   // the screen point of the tap being handled (for the heroes, picked on the screen)
  function withTapCam(sx, sy, fn) {
    const V = splitViews(); if (!V) return fn();
    const v = V[splitSide(sx, sy)], keep = { s: cam.s, ox: cam.ox, oy: cam.oy };
    cam.s = v.s; cam.ox = v.ox; cam.oy = v.oy;
    try { return fn(); } finally { cam.s = keep.s; cam.ox = keep.ox; cam.oy = keep.oy; }
  }
  function tapWorld(sx, sy) {
    return withTapCam(sx, sy, () => {
      const g = fromView((sx + cam.ox) / cam.s, (sy + cam.oy) / cam.s), T = cam.s, gx = Math.floor(g.x), gy = Math.floor(g.y);
      let best = null, bd = 1e9, bdep = -1e9;
      const hit = (x, y, p, hw, hh, dep) => {   // the tap inside the picture (a box around p): the nearest to the camera wins
        const dx = Math.abs(sx - p[0]) / hw, dy = Math.abs(sy - p[1]) / hh;
        if (dx > 1 || dy > 1) return;
        const d = dx + dy;
        if (dep > bdep + 0.01 || (Math.abs(dep - bdep) <= 0.01 && d < bd)) { best = { x: x + 0.5, y: y + 0.5 }; bd = d; bdep = dep; }
      };
      const carried=movingKey && fl.items.get(movingKey);
      const wallChoice=carried?.type||selected;
      const wallType=ITEMS[wallChoice]?.slot==='wall'?wallChoice:null, loads=wallType?roomLoads():null;
      for (let y = gy - 1; y <= gy + 3; y++) for (let x = gx - 1; x <= gx + 3; x++) {
        if (x < 0 || y < 0 || x >= WW || y >= WH) continue;
        const it = fl.items.get(key(x, y)), o = fl.objects.get(key(x, y));
        if (it && !DRIFT[it.type] && !it.walking && !flatItem(it)) {
          if (WALL_ITEM[it.type]) { const w = wallSpot(it); hit(x, y, W2S(w.x, w.y, w.z), T * 0.42, T * 0.42, x + y + 1.2); }
          else hit(x, y, W2S(x + 0.5, y + 0.5, 0.42), T * 0.4, T * 0.55, x + y + 1);
          if (it.type === 'cage') hit(x, y, W2S(x + 0.5, y + 0.5, 0.47 + ydCageLift(it)), T * 0.5, T * 0.6, x + y + 0.8);   // the cage itself, up on its chain
        }
        if (o) hit(x, y, W2S(x + 0.5, y + 0.5, 0.4), T * 0.42, T * 0.5, x + y + 0.9);
        if (!selected && !movingKey && !movingObj && editing() && secretDoor(x, y) && !secretIsFound(secretDoor(x, y).secret)) { const h = WA.cur?.[y * WW + x] || 0; hit(x, y, W2S(x + 0.5, y + 0.5, h * 0.5), T * 0.5, T * (0.35 + h * 0.4), x + y + 0.7); }   // 0.36.1: the false wall itself, as high as it stands
        if (wallType && fl.tiles[y * WW + x] === WALL && !it && canPlace(wallType, x, y, loads)) { const w = wallSpot({ x, y }); hit(x, y, W2S(w.x, w.y, w.z), T * 0.5, T * 0.5, -1000); }   // 1.24: free wall spots lose to anything standing there and, among themselves, the nearest wins (by depth a neighbouring low wall stole the tap: 15-30% of near-wall spots could not be tapped)
      }
      // A flying creature or a pursuing hound can stand far from its den.
      if (!selected && editing() && !movingKey && !movingObj) fl.items.forEach(it => {
        if ((DRIFT[it.type] || it.walking) && it.gx != null && !it.down && !it.temp)
          hit(it.x, it.y, W2S(it.gx, it.gy, it.walking ? .55 : .75), T * .38, T * .5, it.gx + it.gy + 1);
      });
      return best || g;
    });
  }
  // the hero whose figure is under the finger (or close to it), on the screen
  function heroAtScreen(sx, sy) {
    let best = null, bd = 1e9;
    alive().forEach(h => {
      if (h.gone) return;
      const p = heroPos(h), V = splitViews(), c = V ? V[SPLIT.gid.get(h.id) || 0] : cam;
      const fx = vX(p.x, p.y) * c.s - c.ox, fy = vY(p.x, p.y, 0) * c.s - c.oy, H = figH(c.s, h.boss, h.type), top = fy - H;
      const d = Math.hypot(sx - fx, clamp(sy, top, fy) - sy), lim = Math.max(22, H * 0.45);
      if (d < lim && d < bd) { bd = d; best = h; }
    });
    return best;
  }
  const DOUBLE_TAP_MS = 380, DOUBLE_CLICK_MS = 500;   // 0.36.1: a mouse does what a finger does; its double click may be as slow as in Windows
  let lastTap = null, lastEmptyTap = null, lastPlaced = null;
  function handleTap(wx, wy, mouse=false) {
    if (!fl || !run) return;
    const x = Math.floor(wx), y = Math.floor(wy); lastTapT = { x, y };
    // In a wave the figure under the finger comes before the floor and the treasure it stands on.
    const direct = fl.items.get(key(x, y)), hero = fl.phase === 'raid' && !selected && !movingKey && !movingObj && (!direct || isLoot(direct.type)) && TAP && heroAtScreen(TAP[0], TAP[1]);
    const edit = editing() && !hero;
    if (edit && !selected && !movingKey && !movingObj && secretDoor(x, y)) { lastTap = lastEmptyTap = rcMark = null; openModal({ type: 'passage', edge: secretDoor(x, y).secret }); return; }   // 0.36.1
    if (edit) {   // Prototype 1.0: two quick taps on a placed element upgrade it (the first tap picked it up: put it back)
      const tx = Math.floor(wx), ty = Math.floor(wy), now = performance.now(), it2 = fl.items.get(key(tx, ty)) || (!selected || MODES[selected] ? itemAt(wx, wy) : null);
      if (it2 && lastTap && lastTap.it === it2 && now - lastTap.t < (mouse ? DOUBLE_CLICK_MS : DOUBLE_TAP_MS)) { lastTap = null; if (movingKey === key(it2.x, it2.y)) dropCarry(); tapUpgrade(it2); return; }
      lastTap = it2 ? { it: it2, t: now } : null;
      // 1.27.5 (6.7 of the 1.26 plan: repeat the last action where you tap): with nothing in hand, two quick taps on a free spot
      // put the last placed element there again (if it fits and you can pay)
      if (!it2 && !selected && !movingKey && !movingObj && lastPlaced && ITEMS[lastPlaced] && run.unlocked.has(lastPlaced)) {
        if (lastEmptyTap && now - lastEmptyTap.t < DOUBLE_TAP_MS && Math.hypot(wx - lastEmptyTap.wx, wy - lastEmptyTap.wy) < 0.9) {
          lastEmptyTap = null; const t = snapTile(lastPlaced, wx, wy) || [tx, ty]; if (tryPlace(lastPlaced, t[0], t[1])) fl.stats.repeatPlace = (fl.stats.repeatPlace || 0) + 1; return;
        }
        lastEmptyTap = { t: now, wx, wy };
      } else lastEmptyTap = null;
    }
    if (edit && selected === 'upgrade') { const it = itemAt(wx, wy); if (it) tapUpgrade(it); else setHint(L('Stuknij postawioną pułapkę albo potwora. Koszt ulepszenia widać nad nim.', 'Tap a placed trap or monster. The upgrade cost shows above it.')); return; }
    if (edit && buildTap(wx, wy)) return;
    if (edit && selected && TOOLS[selected]) {
      let best = null, bd = 1.8;
      toolMarkers(selected).forEach(m => { const d = Math.hypot(wx - m.x, wy - m.y); if (d < bd) { bd = d; best = m; } });
      if (best) applyTool(best); else setHint(L('Stuknij jeden ze znaczników na mapie.', 'Tap one of the markers on the map.'));
      return;
    }
    const outside = x < 0 || y < 0 || x >= WW || y >= WH;   // 1.24 (B): a tap above a hero at the map's top edge lands outside it, but his figure and bars are on the screen
    if (outside && fl.phase !== 'raid') return;
    const k = key(x, y), it = fl.items.get(k);
    if (fl.phase === 'build') {
      if (selected && !TOOLS[selected]) { const t = snapTile(selected, wx, wy); if (tutWayOnly(selected, t || [x, y])) return; if (t) { tryPlace(selected, t[0], t[1]); return; } }   // 1.24 (B, P1-5): tutWayOnly
      if (fl.breach && !selected && Math.hypot(wx - (fl.breach.x + 0.5), wy - (fl.breach.y + 0.5)) <= 1.1) { openModal({ type: 'breach' }); return; }   // patch it?
      if (selected) { const t = snapTile(selected, wx, wy) || [x, y]; tryPlace(selected, t[0], t[1]); return; }
      const s = slotOf(x, y);
      setHint((s ? L('To miejsce: ' + SLOT_LABEL[s] + '. Wybierz na pasku budowy coś, co tu pasuje.', 'This spot: ' + SLOT_LABEL[s] + '. Pick something from the build bar that fits here.') : L('Wybierz element na pasku budowy, a pasujące miejsca się podświetlą.', 'Pick an element from the build bar and the spots that fit will light up.')) + (PC()?L(' Postawiony element: kliknij, żeby przenieść, przytrzymaj, żeby usunąć.', ' Placed ones: click to move, hold to remove.'):L(' Postawiony element: stuknij, żeby przenieść, przytrzymaj, żeby zdjąć.', ' Placed ones: tap to move, hold to remove.')));
      return;
    }
    if (fl.phase !== 'raid') return;
    if (selected && !TOOLS[selected] && !outside) { const t = snapTile(selected, wx, wy) || [x, y]; tryPlace(selected, t[0], t[1]); return; }
    // v14: no more putting traps to sleep; a tap on a hero opens his full card (the game pauses)
    const fb = TAP ? fearBarAt(TAP[0], TAP[1]) : null; if (fb) noteFearUi('bar');   // 1.24 (B, P1-4): the fear bar looked at
    const best = (TAP ? heroAtScreen(TAP[0], TAP[1]) : null) || fb;   // 1.07: the figure under the finger, on the screen   // the distance to the figure, feet to head
    if (best) { if (!paused) setPaused(true); openModal({ type: 'hero', id: best.id, unpause: true }); }
  }
  function tryPlace(type, x, y) {
    const T = ITEMS[type], cost = costOf(type);
    if (T.tool) return false;
    if (!run.unlocked.has(type)) { note(L('Zablokowane', 'Locked'), x, y); return false; }
    if (fl.essence < cost) { note(L('Za mało Esencji', 'Not enough Essence'), x, y); return false; }
    if (BUILDINGS[type] && !canPlace(type, x, y)) {
      const r = roomOf(x, y);
      if (fl.phase === 'raid' && raidRoomBusy(r)) { note(RAID_BUSY(), x, y); return false; }
      if (r >= 0 && fl.rooms[r].kind !== 'room') { note(L('Tylko w pokoju', 'Only in a room'), x, y); return false; }
      if (r >= 0 && [...fl.items.values()].some(o => o.type === type && roomOf(o.x, o.y) === r)) { note(L('Już stoi w tym pokoju', 'Already in this room'), x, y); return false; }
      if (!fl.items.has(key(x, y)) && !blockerOk(x, y)) { note(L('Zablokuje przejście', 'Would block the way'), x, y); return false; }
    }
    if (!canPlace(type, x, y)) {
      if (slotOf(x, y) === T.slot && !fl.items.has(key(x, y)) && roomFull(type, x, y)) { const R = fl.rooms[slotRoom(type, x, y)]; note(L((R.kind === 'hall' ? 'Korytarz' : 'Pokój') + ' pełny (', (R.kind === 'hall' ? 'Corridor' : 'Room') + ' full (') + roomCap(R) + ')', x, y); if (0) setHint(L((R.kind === 'hall' ? 'Ten korytarz' : 'Ten pokój') + ' jest pełny (' + roomCap(R) + '). Rozbuduj go albo wykop nowy pokój (zakładka Loch), albo zdejmij coś stąd.', 'Full (' + roomCap(R) + '). Expand it, dig a new room (Dungeon tab) or remove something.')); return false; }
      if (type === 'crate') { note(fl.phase === 'raid' && raidRoomBusy(roomOf(x, y)) ? RAID_BUSY() : L('Tu nie pasuje', 'Does not fit here'), x, y); return false; }
      note(L('Tu nie pasuje', 'Does not fit here'), x, y); return false;
    }
    pushUndo(L('postawienie: ', 'place: ') + T.name);
    ydCountPlacement(type);
    lastPlaced = type;   // 1.27.5: two taps on a free spot put it down again
    if (type === 'crate') {
      const c = run.layout.cells.get(fl.rooms[roomOf(x, y)].key);
      c.objs.push([x, y, 'crate', 1]);
      fl.essence -= T.cost; bt(type).placed++; bt(type).spent += T.cost; fl.stats.built++;
      sfx('build');
      if (fl.phase === 'raid') { fl.objects.set(key(x, y), { kind: 'crate', x, y, built: true }); dustAt(x, y); raidEdited('bd', type, x, y); } else rebuildDungeon();
      updateTray();
      setHint(L('Skrzynia stoi. Możesz postawić na niej Proch albo Mimika (zakładka Pułapki).', 'Crate placed. You can put Gunpowder or a Mimic on it (Traps tab).'));
      return true;
    }
    const hp = MONSTERS[type] ? ITEMS[type].hp * mods.monster : 0;
    fl.items.set(key(x, y), { type, x, y, cd: fl.phase === 'raid' && TRAPS[type] && !mods.quickArm ? ARM_TIME : 0, quick: fl.phase === 'raid' && !!TRAPS[type] && !!mods.quickArm, anim: 0,   /* 1.18 Szybki montaż: its first shot +50% */ disabled: false, hp, max: hp, power: mods.monster, shot: 0.5, flash: 0, preview: 1.4, gx: x + 0.5, gy: y + 0.5, lvl: 1, spent: cost });
    if (fl.phase === 'raid' && TRAPS[type] && fl.cooling) {   // taken down a moment ago and built again: it goes on recovering
      const i = fl.cooling.findIndex(q => q.type === type && q.until > fl.time), it = fl.items.get(key(x, y));
      if (i >= 0) { it.cd = Math.max(it.cd, fl.cooling[i].until - fl.time); it.quick = false; fl.cooling.splice(i, 1); }
    }
    { const ms = run.memSpots && run.memSpots[key(x, y)]; if (ms && ms[0] === type && ms[2] === 1) { const it = fl.items.get(key(x, y)); it.memRes = ms[1]; it.memLvl = 1; } }   // 1.09: put back on its spot, it remembers its answer
    fl.items.get(key(x, y)).popR = realNow; dustAt(x, y);   // 1.09: it lands with a pop
    fl.essence -= cost; bt(type).placed++; bt(type).spent += cost;
    sfx(MONSTERS[type]?'enlist':'build');
    if (fl.phase === 'build') saveRunSoon();
    if (fl.phase === 'raid') {
      fl.stats.built++; tl('bd', type, x, y);
      // built in plain sight: whoever stands in that room (or within 3 tiles) sees it appear
      const it = fl.items.get(key(x, y)), r = roomOf(x, y);
      const witness = TRAPS[type] && alive().find(h => (r >= 0 && h.room === r && fl.rooms[r].kind === 'room') || Math.hypot(h.tx - x, h.ty - y) <= 3);
      if (witness) { learnTrap(it, 'seen', null); say(witness, pick(SAY.seenBuilt), 3); }
      if (MONSTERS[type]) fl.threatDirty = true;
      if (BUILDINGS[type]) { fl.bRooms = computeBRooms(); fl.threatDirty = true; replanAll(); if (!ydSaveRaid()) note(L('Nie udało się zapisać najazdu.', 'Could not save this raid.')); }
    }
    updateTray();
    if (fl.phase === 'raid' && isLoot(type)) replanAll();
    if (ACTIVE[type]) setHint(T.name + L(': podświetlony obszar to zasięg. Stuknij, żeby przenieść, stuknij dwa razy, żeby ulepszyć, przytrzymaj, żeby zdjąć.', ': the lit area is its range. Tap to move, double tap to upgrade, hold to remove.'));   // 1.05: it still said one tap upgrades
    else if (BUILDINGS[type]) { const d = T.desc; setHint(T.name + L(' stoi. ', ' placed. ') + d.charAt(0).toUpperCase() + d.slice(1)); }
    return true;
  }
  /* ================= 1.25: a mouse, a touchpad and the keys ================= */
  // A right click on a placed element (or furniture) asks first: the element is marked and the hint says what it gives back; a second
  // right click on it within 3 s takes it down (as a held finger does). In a wave a right click does nothing.
  let rcMark = null;
  function rightClick(p) {
    if (!editing()) return;
    const w = tapWorld(p.x, p.y), t = holdTarget(w.x, w.y);
    if (!t) { rcMark = null; return; }
    if (rcMark && rcMark.x === t.x && rcMark.y === t.y && realNow - rcMark.t < 3) { rcMark = null; holdRemove(t); return; }
    rcMark = { x: t.x, y: t.y, t: realNow };
    const back = t.it ? itemBack(t.it) : t.edge ? secretBack(t.edge) : 0;
    floatTile(t.x, t.y, L('Zdjąć' + (back ? ' za +' + back : '') + '? Prawy jeszcze raz', 'Remove' + (back ? ' for +' + back : '') + '? Right-click again'), '#d8d2c4', 13, -0.6);   // (the hint line is gone since 1.17: the question floats over the element)
  }
  // the tip over what rests under the mouse on the map: a hero (in a wave), an element, a piece of furniture
  let hovT = 0, hovKey = '';
  function hideHov() { clearTimeout(hovT); hovT = 0; const h = $('#hov'); if (h && !h.hidden) h.hidden = true; hovKey = ''; document.documentElement.classList.remove('hovpt'); }
  function hovWhat(p) {
    if (fl.phase === 'raid') { const h = heroAtScreen(p.x, p.y); if (h) return { k: 'h' + h.id, h }; }
    if ((fl.phase !== 'build' && fl.phase !== 'raid') || movingKey || movingObj) return null;   // with something in hand the tip would cover the lit tiles
    const w = tapWorld(p.x, p.y), it = fl.items.get(key(Math.floor(w.x), Math.floor(w.y))) || itemAt(w.x, w.y);
    if (it && ITEMS[it.type]) return { k: 'i' + it.x + ',' + it.y, it };
    const o = editing() ? objOn(Math.floor(w.x), Math.floor(w.y)) : null;
    return o ? { k: 'o' + o.x + ',' + o.y, o } : null;
  }
  function hoverAt(p, cx, cy) {
    if (!fl || modalOpen || pointers.size) { hideHov(); return; }
    const w = hovWhat(p), k = w ? w.k : '';
    document.documentElement.classList.toggle('hovpt', !!w);
    const box = $('#hov');
    if (k && k === hovKey && !box.hidden) { placeHov(box, cx, cy); return; }
    clearTimeout(hovT); if (!box.hidden) box.hidden = true; hovKey = k;
    if (!w) return;
    hovT = setTimeout(() => { hovT = 0; if (hovKey === k && fl && !modalOpen && !pointers.size) showHov(w, cx, cy); }, 300);
  }
  function placeHov(box, cx, cy) {
    const z = UIZ, bw = box.offsetWidth * z, bh = box.offsetHeight * z;
    const x = cx + 18 + bw > innerWidth - 8 ? cx - 14 - bw : cx + 18, y = Math.min(innerHeight - bh - 8, cy + 20);
    box.style.left = (Math.max(8, x) / z).toFixed(1) + 'px'; box.style.top = (Math.max(8, y) / z).toFixed(1) + 'px';
  }
  const hovRemove = (box, back) => box.appendChild(el('div', 'hk', L('Przytrzymaj: usuń (', 'Hold: remove (') + (back ? '+' + back : L('bez zwrotu', 'no refund')) + ')'));
  function showHov(w, cx, cy) {
    const box = $('#hov'); box.innerHTML = '';
    if (w.h) {
      const h = w.h; box.appendChild(el('b', null, heroName(h)));
      box.appendChild(el('div', 'hs', h.T.name[h.female ? 1 : 0] + L(' · poz. ', ' · lvl ') + h.lvl + (h.boss ? ' · ' + bossName(h) : '')));
      box.appendChild(el('div', null, L('Życie ', 'HP ') + Math.max(0, Math.ceil(h.hp)) + '/' + Math.round(h.max) + L(' · strach ', ' · fear ') + Math.round(100 * clamp(h.fear / h.courage, 0, 1)) + '%' + (h.crystal ? L(' · niesie Gloomheart!', ' · has the Gloomheart!') : '')));
      box.appendChild(el('div', 'hk', L('Kliknij: karta bohatera', 'Click: hero card')));
    } else if (w.it) {
      const it = w.it, I = ITEMS[it.type], lb = effWords(it.type);
      box.appendChild(el('b', null, I.name + ((it.lvl || 1) > 1 ? L(' · poz. ', ' · lvl ') + it.lvl : '')));
      if (I.tag) box.appendChild(el('div', 'hs', I.tag));
      if (lb.length || tagChips(it.type).length) box.appendChild(tagRow(it.type));   // 1.27.6: with place, reach, family
      const d = I.desc; box.appendChild(el('div', null, d.charAt(0).toUpperCase() + d.slice(1)));
      { const row = ydReactRow(it.type, it); if (row) box.appendChild(row); }
      if (editing()) {
        const up = ACTIVE[it.type] && (it.lvl || 1) < ydLevelCap(it.type) ? upgCost(it) : 0;
        box.appendChild(el('div', 'hk', L('Klik: przenieś', 'Click: move') + (up ? L(' · dwuklik: ulepsz (', ' · double-click: upgrade (') + up + ')' : '')));
        hovRemove(box, itemBack(it));
      }
    } else if (w.o) {
      box.appendChild(el('b', null, objName(w.o)));
      const on = fl.items.get(key(w.o.x, w.o.y));
      box.appendChild(el('div', 'hk', L('Klik: przenieś', 'Click: move')));
      hovRemove(box, objBack(w.o) + (on ? itemBack(on) : 0));
    }
    box.hidden = false; placeHov(box, cx, cy);
  }
  // a touchpad: two fingers move the map, a pinch zooms (the browser sends it as a wheel with Ctrl); a mouse wheel zooms
  let padUntil = 0, gs0 = 0;
  function wheelIsPad(e, dx, dy) { return e.deltaMode === 0 && (dx !== 0 || Math.abs(dy) < 40 || dy % 1 !== 0); }
  // WASD and the arrows move the camera while they are held
  const PANKEYS = { KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] };
  const keyPan = new Set(); let keyPanRaf = 0, keyPanT = 0;
  function keyPanGo() {
    if (keyPanRaf) return; keyPanT = performance.now();
    const step = now => {
      const dt = Math.min(0.05, Math.max(0, (now - keyPanT) / 1000)); keyPanT = now;
      if (!keyPan.size || !fl || modalOpen) { keyPanRaf = 0; keyPan.clear(); return; }
      let vx = 0, vy = 0; keyPan.forEach(k => { vx += PANKEYS[k][0]; vy += PANKEYS[k][1]; });
      const sp = 650 * dt; cam.ox += vx * sp; cam.oy += vy * sp; clampCam(true); cam.manualUntil = realNow + 4; FP.input = FP.touch = performance.now(); kick();
      keyPanRaf = requestAnimationFrame(step);
    };
    keyPanRaf = requestAnimationFrame(step);
  }
  window.addEventListener('blur', () => keyPan.clear());
  function keyZoom(k) { if (!fl) return; zoomAt(cam.s * (k > 0 ? 1.15 : 1 / 1.15), cw / 2, ch / 2); cam.manualUntil = realNow + 5; }
  function keyTab(d) {
    const tabs = [...document.querySelectorAll('#tabs .tab')].filter(b => !b.hidden), i = tabs.findIndex(b => b.getAttribute('aria-selected') === 'true');
    if (tabs.length) tabs[(i + d + tabs.length) % tabs.length].click();
  }
  const pointers = new Map();
  let gesture = null, holdTimer = null;
  const localXY = e => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left - OX, y: e.clientY - r.top - OY }; };   // 1.24 (B): in the view (the canvas is the whole screen)
  cv.addEventListener('pointerdown', e => {
    if (!fl || modalOpen) return;
    e.preventDefault(); hideHov();
    if (e.button !== 2) rcMark = null;
    if (e.button === 2) { if (!pointers.size) rightClick(localXY(e)); return; }   // 1.25: a right click = a held finger, after asking
    try { cv.setPointerCapture(e.pointerId); } catch (err) {}
    const p = localXY(e); pointers.set(e.pointerId, p);
    if (pointers.size === 1 && e.button === 1) { gesture = { type: 'pan', sx: p.x, sy: p.y, ox: cam.ox, oy: cam.oy, moved: false, handled: true }; return; }   // 1.25: the middle button only drags
    if (pointers.size === 1) {
      // a skill check is answered by a tap on the MAP (and only there)
      if (fl.phase === 'raid' && fl.check && !fl.check.result && !paused) {
        resolveCheck();
        gesture = { type: 'pan', sx: p.x, sy: p.y, ox: cam.ox, oy: cam.oy, moved: false, handled: true };
        return;
      }
      gesture = { type: 'pan', sx: p.x, sy: p.y, ox: cam.ox, oy: cam.oy, moved: false, handled: false };
      clearTimeout(holdTimer); holdInfo = null;
      if (editing()) {   // v15.1: a finger held on something takes it down (0.36.1: a mouse button too)
        const w = tapWorld(p.x, p.y), t = holdTarget(w.x, w.y);
        if (t && !(fl.phase === 'raid' && heroAtScreen(p.x, p.y))) {
          holdInfo = { x: t.x, y: t.y, t0: realNow, dur: HOLD_DEL };
          holdTimer = setTimeout(() => { if (gesture && !gesture.moved && pointers.size === 1 && editing() && !modalOpen) { gesture.handled = true; holdRemove(t); } holdInfo = null; }, HOLD_DEL * 1000);
        }
      }
      if (fl.phase === 'raid' && (!paused || tutHoldOk())) holdTimer = setTimeout(() => {   // hold still = fast-forward (1.15.1: also the hold the guide asks for, which lets the game go)
        if (gesture && !gesture.moved && pointers.size === 1 && fl.phase === 'raid' && (!paused || tutHoldOk())) { if (paused) { tutPausedIt = false; setPaused(false, true); } if (paused) return; ff = true; gesture.handled = true; tutFlags.ffUsed = true; tl('ff', 1); }
      }, 280);
    } else if (pointers.size === 2) {
      ff = false; clearTimeout(holdTimer); holdInfo = null;
      const [a, b] = [...pointers.values()];
      gesture = { type: 'pinch', d0: Math.hypot(a.x - b.x, a.y - b.y) || 1, s0: cam.s };
      cam.manualUntil = realNow + 5;
    }
  });
  cv.addEventListener('pointermove', e => {
    if (!pointers.has(e.pointerId)) { if (e.pointerType === 'mouse' && !e.buttons) hoverAt(localXY(e), e.clientX, e.clientY); return; }   // 1.25: the hover tip
    const p = localXY(e); pointers.set(e.pointerId, p);
    if (!gesture) return;
    if (gesture.type === 'pinch' && pointers.size >= 2) {
      const [a, b] = [...pointers.values()];
      zoomAt(gesture.s0 * (Math.hypot(a.x - b.x, a.y - b.y) || 1) / gesture.d0, (a.x + b.x) / 2, (a.y + b.y) / 2);
      cam.manualUntil = realNow + 5;
    } else if (gesture.type === 'pan') {
      const dx = p.x - gesture.sx, dy = p.y - gesture.sy;
      // 1.25 (author: dragging did not work on a computer): a mouse pressed still for 0,3 s turned on the fast-forward and the drag
      // after it moved nothing. Now moving away (14 px with a mouse, 26 with a finger, which trembles) ends the fast-forward and drags.
      if (ff && !gesture.moved && Math.hypot(dx, dy) > (e.pointerType === 'mouse' ? 14 : 26)) { ff = false; tl('ff', 0); gesture.moved = true; }
      if (!gesture.moved && Math.hypot(dx, dy) > 8 && !ff) { gesture.moved = true; clearTimeout(holdTimer); holdInfo = null; }
      if (gesture.moved) { document.documentElement.classList.add('dragging'); cam.ox = gesture.ox - dx; cam.oy = gesture.oy - dy; clampCam(true); cam.manualUntil = realNow + 4; }
    }
  });
  // A touch that opened a window: some browsers then send its click to whatever button now lies under the finger. Only a new
  // press counts there; the keyboard's clicks have no pointer behind them and stay valid.
  function freshPress() {
    const box = $('#overlay'), stop = e => { if (e.pointerType === 'touch' || e.sourceCapabilities?.firesTouchEvents || e.detail) { e.preventDefault(); e.stopImmediatePropagation(); } };
    const done = () => { box.removeEventListener('click', stop, true); removeEventListener('pointerdown', done, true); clearTimeout(t); };
    box.addEventListener('click', stop, true); addEventListener('pointerdown', done, true);
    const t = setTimeout(done, 700);
  }
  function endPointer(e) {
    if (!pointers.has(e.pointerId)) return;
    pointers.delete(e.pointerId); if (!pointers.size) document.documentElement.classList.remove('dragging');
    clearTimeout(holdTimer); holdInfo = null;
    if (ff) { ff = false; gesture = null; tl('ff', 0); return; }
    if (!gesture) return;
    if (gesture.type === 'pinch') { if (!pointers.size) gesture = null; return; }
    if (!gesture.moved && !gesture.handled && e.type === 'pointerup') {
      const w = tapWorld(gesture.sx, gesture.sy); TAP = [gesture.sx, gesture.sy]; try { handleTap(w.x, w.y, e.pointerType==='mouse'); } finally { TAP = null; }
      if (modalOpen && e.pointerType !== 'mouse') freshPress();
    }
    gesture = null;
  }
  cv.addEventListener('pointerup', endPointer);
  cv.addEventListener('pointercancel', endPointer);
  cv.addEventListener('wheel', e => {
    if (!fl) return;
    e.preventDefault(); hideHov();
    const p = localXY(e), u = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? ch : 1, dx = e.deltaX * u, dy = e.deltaY * u;
    if (e.ctrlKey) zoomAt(cam.s * Math.exp(-clamp(dy, -50, 50) * 0.01), p.x, p.y);   // 1.25: a touchpad pinch (and Ctrl + wheel)
    else if (realNow < padUntil || wheelIsPad(e, dx, dy)) { padUntil = realNow + 0.35; cam.ox += dx; cam.oy += dy; clampCam(true); }   // 1.25: two fingers on a touchpad move the map (they zoomed)
    else zoomAt(cam.s * (dy < 0 ? 1.15 : 1 / 1.15), p.x, p.y);   // a mouse wheel: a step of zoom
    cam.manualUntil = realNow + 5;
  }, { passive: false });
  // 1.25: Safari sends a touchpad pinch as its own gesture (a touch pinch on an iPad comes as two pointers and is handled above)
  cv.addEventListener('gesturestart', e => { e.preventDefault(); gs0 = cam.s; });
  cv.addEventListener('gesturechange', e => { if (!fl || pointers.size > 1 || !gs0) return; e.preventDefault(); const p = localXY(e); zoomAt(gs0 * e.scale, p.x, p.y); cam.manualUntil = realNow + 5; });
  cv.addEventListener('gestureend', () => { gs0 = 0; });
  cv.addEventListener('contextmenu', e => e.preventDefault());
  cv.addEventListener('pointerleave', hideHov);
  $('#btn-action').addEventListener('click', () => {
    if (!fl || modalOpen) return;
    if (fl.phase === 'build') { if (askUnspent()) return; startWave(); return; }   // 1.24 (D, P1-2): the question about unspent Esencja first
  });
  // 1.07: leaving the app in a wave opens the build tray: the game waits paused, and folding the tray plays on
  document.addEventListener('visibilitychange', () => { if (document.hidden && fl && fl.phase === 'raid') { if (!trayIsOpen()) setTrayOpen(true); else if (!paused) setPaused(true); } });
  document.addEventListener('keydown', e => {
    if (!fl || modalOpen || (e.target && e.target.tagName === 'INPUT')) return;
    if (e.code === 'Space' && fl.phase === 'raid') { e.preventDefault(); if (fl.check && !fl.check.result) resolveCheck(); }
    if (e.code === 'KeyP' && fl.phase === 'raid' && !tutPopNow) setTrayOpen(!trayIsOpen(), true);
    if (e.code === 'KeyF' && fl.phase === 'raid' && (!paused || tutHoldOk()) && !ff) { if (paused) { tutPausedIt = false; setPaused(false, true); } if (!paused) { ff = true; tutFlags.ffUsed = true; tl('ff', 1); } }
    if (e.code === 'Escape' && (selected || movingKey || movingObj)) { selected = null; movingKey = null; movingObj = null; updateTray(); setHint(L('Wybierz element i stuknij pasujące miejsce.', 'Pick an element and tap a spot where it fits.')); }
    if (e.code === 'KeyZ' && (e.ctrlKey || e.metaKey) && editing()) { e.preventDefault(); undo(); }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    // 1.25: the keys (the list: Menu > Sterowanie)
    const k = e.code, game = !e.target || e.target === document.body || !!(e.target.closest && e.target.closest('#app'));
    if (PANKEYS[k] && game) { e.preventDefault(); keyPan.add(k); keyPanGo(); return; }
    if (k === 'Equal' || k === 'NumpadAdd') { keyZoom(1); return; }
    if (k === 'Minus' || k === 'NumpadSubtract') { keyZoom(-1); return; }
    const dg = /^(?:Digit|Numpad)([0-9])$/.exec(k);
    if (dg && game) { const b = document.querySelector('#tray .item[data-k="' + dg[1] + '"]'); if (b && !b.hidden) { e.preventDefault(); b.click(); } return; }
    if ((k === 'KeyQ' || k === 'KeyE') && game) { keyTab(k === 'KeyQ' ? -1 : 1); return; }
    if ((k === 'Enter' || k === 'NumpadEnter') && game && fl.phase === 'build') { e.preventDefault(); $('#btn-action').click(); return; }
    if (k === 'KeyB' && (fl.phase === 'build' || (fl.phase === 'raid' && !tutPopNow))) setTrayOpen(!trayIsOpen(), true);
  });
  document.addEventListener('keyup', e => { keyPan.delete(e.code); if (e.code === 'KeyF' && ff) { ff = false; tl('ff', 0); } });
  function dungeonBounds() {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    fl.rooms.forEach(R => R.tiles.forEach(t => { x0 = Math.min(x0, t[0]); y0 = Math.min(y0, t[1]); x1 = Math.max(x1, t[0]); y1 = Math.max(y1, t[1]); }));
    return x0 > x1 ? { x0: 0, y0: 0, x1: WW, y1: WH } : { x0: x0 - 1.5, y0: Math.max(-1, y0 - 2), x1: x1 + 2.5, y1: y1 + 2.5 };
  }

  { const hr = $('#h-hrow'), go = () => { if (modalOpen || !run || !fl) return; const pause = fl.phase === 'raid' && !paused; if (pause) setPaused(true); openModal({ type: 'heart', unpause: pause }); }; hr.addEventListener('click', go); hr.addEventListener('keydown', e => { if (e.key === 'Enter') go(); }); }   // 1.26: the heart's card
  $('#btn-settings').addEventListener('click', () => { if (!modalOpen) { const pause = !!(fl && fl.phase === 'raid' && !paused); if (pause) setPaused(true); openModal({ type: 'menu', unpause: pause }); } });
  window.addEventListener('resize', () => { applyLayout(); if (fl){resize();ydAction()} coachSync(); hideHov(); });   // 1.25: the layout follows the screen (a tablet turned, a window resized)
  try { new ResizeObserver(() => { if (fl) resize(); }).observe(stage); } catch (e) {}   // the tray grows to two rows on the deck tab

  /* ================= interactive tutorial ================= */
  // A coach panel over the bottom of the map, one step at a time. Each step waits for the thing it asks for.
  let tutFlags = {}, tutT = 0, tutLast = 0, tutPausedIt = false;   // 1.15.1: the game stands because a step of the guide said so
  const countType = t => [...fl.items.values()].filter(it => it.type === t).length;
  // 1.24 (B, P1-5: a tester's spikes never fired in the guide): the guide's spikes go on the heroes' way (from a quarter of it on,
  // like the ring), so a hero steps on them in wave 1 (and tutSpikeSure makes them go off)
  function tutWayOnly(type, t) {
    const st = run && run.tut >= 0 ? TUT[run.tut] : null;
    if (!st || st.id !== 'place' || type !== 'spikes' || !t || !fl || fl.phase !== 'build') return false;
    const P = shortestPath(), n = P.length, k0 = Math.floor(n * 0.25);
    for (let k = k0; k < n; k++) if (P[k][0] === t[0] && P[k][1] === t[1]) return false;
    note(L('Na ich trasie: pole z kółkiem', 'On their path: the ringed tile'), t[0], t[1]); tutFlags.offWay = (tutFlags.offWay || 0) + 1;
    return true;
  }
  function tutPathTile(frac, type) {
    const P = shortestPath();
    for (let k = Math.floor(P.length * frac); k < P.length; k++) if (canPlace(type, P[k][0], P[k][1])) return P[k];
    return null;
  }
  const trayOpen = () => !$('#drawer').classList.contains('closed');
  // Three actions to launch the first wave. The player can launch early or
  // leave the guide at any time. A classic check is the only timed lesson.
  const guideStyle = document.createElement('style');
  guideStyle.textContent = `
    #app.guide-first #tabs, #app.guide-first #subs,
    #app.guide-first #tray .item:not(#item-spikes) {display:none!important}
    #app.guide-first #tray {padding:3px 4px;box-sizing:content-box}
    #app.guide-first #tray::after {content:attr(data-guide);align-self:center;line-height:1.35;
      color:var(--muted);font-size:13px;padding:0 6px;max-width:230px;grid-column:span 2}
    #app.guide-first #tray #item-spikes {outline-offset:-2px}
    #coach .guide-payout{display:grid;gap:3px;line-height:1.26}
    .guide-payout b{color:#cdb3ff}
    .guide-payout div:nth-child(2) b{color:#ffda82}
    .guide-payout div:nth-child(3) b{color:#ffa8a0}
    #coach .guide-payout+div{font-weight:bold;color:#fff4d9}
    #coach:has(.guide-payout){width:auto;max-width:480px;margin:auto}
    #coach.guide-live {pointer-events:none;padding:7px 10px;line-height:1.3;font-size:13px}
    #h-wave[role="button"] {cursor:pointer}
    @media(max-height:500px){
      #coach:not(.top){padding:6px 9px;gap:3px;font-size:13px}
      #coach.top.guide-live{top:29px;font-size:12px}
      #coach:has(.guide-payout){bottom:3px;line-height:1.18}
      #coach .guide-payout{gap:2px}
      #coach .crow button{padding-block:4px}
    }
    @media(prefers-reduced-motion:reduce){.tut-hl{animation:none!important}}
  `;
  document.head.appendChild(guideStyle);



  function guidePayout() {
    const list=el('div','guide-payout');
    for(const [term,rule] of [
      [L('Groza','Dread'), L(' rośnie od ran i strachu.', ' rises with pain and fear.')],
      [L('Chciwość','Greed'), L(' rośnie przy łupie i mnoży Grozę.', ' multiplies Dread. Loot raises Greed.')],
      [L('Esencja','Essence'), L(' za serię rośnie z Combo.', ' pays per streak. Combo boosts it.')]
    ]){
      const row=el('div');row.append(el('b','',term),rule);list.append(row);
    }
    return list;
  }
  function guidePowerTip() {
    if (combatMode() === 'auto') return L('Pułapki odpalają się same ze zwykłą siłą. Stuknij bohatera, żeby zobaczyć jego ekwipunek.', 'Traps fire at normal strength. Tap a hero to inspect their gear.');



    return PC() ? L('Gdy pokaże się celownik, traf w jasne pole spacją lub kliknięciem.', 'When the meter appears, press Space or click in time with the bright zone.') :
      L('Gdy pojawi się celownik, stuknij mapę w chwili, gdy znacznik wejdzie w jasne pole.', 'Tap the map when the moving marker enters the bright zone.');
  }
  const TUT = [
    { id: 'spikes', text: () => run.oneHeart
        ? L('Od fali 2 przegrasz, jeśli wyniosą Gloomheart. Wybierz Kolce.', 'From wave 2, you lose if heroes escape with the Gloomheart. Choose Spikes.')
        : L('Obroń Gloomheart. Wybierz Kolce.', 'Protect the Gloomheart. Choose Spikes.'),
      hl: ['#item-spikes'], prep: () => { selected = null; movingKey = null; movingObj = null; pickTab('traps', 'spikes'); setTrayOpen(true); },
      done: () => selected === 'spikes' || countType('spikes') > tutFlags.sp0 },
    { id: 'place', text: L('Postaw kolce w złotym kręgu. Tędy przejdą bohaterowie.', 'Place the spikes in the gold ring. Heroes will walk right over them.'),
      prep: () => { selected = 'spikes'; movingKey = null; movingObj = null; pickTab('traps', 'spikes'); setTrayOpen(true); },
      tile: () => tutPathTile(0.25, 'spikes'), done: () => countType('spikes') > tutFlags.sp0 },
    { id: 'go', text: L('Wypuść falę i stuknij wzór u góry.', 'Start the wave, then tap the formula.'),
      hl: ['#btn-action'], prep: () => { selected = null; movingKey = null; movingObj = null; updateTray(); },
      done: () => fl.phase === 'raid' },
    { id: 'novice', text: guidePowerTip, raid: true, live: true, hideAfter: 6 },
    { id: 'check', text: () => PC() ?
      L('Spacja lub klik na mapie, gdy znacznik jest w obwódce. Jasne pole daje krytyk.', 'Press Space or click the map inside the outline. The bright zone lands a critical hit.') :
      L('Stuknij mapę, gdy znacznik jest w obwódce. Jasne pole daje krytyk.', 'Tap the map when the marker is inside the outline. The bright zone lands a critical hit.'),
      raid: true, done: () => tutFlags.resolved || !fl.check },
    { id: 'loot', wave: 2, build: true, text: () => run.oneHeart
      ? L('Połóż łup przed kolcami. Jego widok podnosi Chciwość. Od tej fali głód może zakończyć run. Zostaw zapas Esencji.',
          'Place loot before the spikes. Seeing it raises Greed. From this wave, hunger can end your run. Save some Essence.')
      : L('Połóż łup za kolcami. Wystarczy, że go zobaczą, a Chciwość wzrośnie. Od tej fali najpierw karmisz Gloomheart.',
      'Place loot past the spikes. Just seeing it raises Greed. From this wave, you feed the Gloomheart first.'), hl: ['#tab-loot'],
      prep: () => { pickTab('loot'); setTrayOpen(true); }, next: true },
    { id: 'monster', wave: 3, build: true, text: () => PC() ?
      L('Postaw goblina przy kolcach. Najedź na jego kafelek, by poznać zdolności. Kliknij pułapkę dwa razy, by ją ulepszyć.', 'Put a goblin near spikes. Hover over its tile to see its skills. Double-click a trap to upgrade it.') :
      L('Postaw goblina przy kolcach. Przytrzymaj jego kafelek, by poznać zdolności. Stuknij pułapkę dwa razy, by ją ulepszyć.', 'Put a goblin near spikes. Hold its tile to see its skills. Double-tap a trap to upgrade it.'),
      hl: ['#tab-monster'], prep: () => { pickTab('monster'); setTrayOpen(true); }, next: true }
  ];
  const guideStep = id => TUT.findIndex(s => s.id === id);
  const FIRST_RAID_STEP = guideStep('novice'), READY_STEP = guideStep('go');
  // Keep the catalogue of first encounters available between waves.
  const TUT_POP = {
    pay: L('Przetrzymaj rannych i przestraszonych. Kolejne rany i strach dadzą więcej Grozy. Chciwość i Combo mnożą ją przy wypłacie. Czerwone kule to Esencja.', 'Keep wounded or frightened heroes inside. Further wounds and scares earn more Dread. Greed and Combo multiply it at payout. Red orbs are Essence.'),
    pursuit: L('Pierwsze wyrwanie Gloomhearta w fali wywołuje alarm na 6 s i skraca o połowę pozostały czas odnowienia pułapek podłogowych. Powstrzymaj nosiciela, zanim dotrze do wyjścia.', 'The first theft each wave sounds a 6-second alarm and halves the remaining cooldown of floor traps. Stop the carrier before they reach the exit.'),
    theft: L('Wyrwali Gloomheart! Wystrasz lub zabij nosiciela, zanim dotrze do wyjścia. Gloomheart wróci do komnaty.', "They have the Gloomheart! Scare or kill the carrier before they escape. The Gloomheart will return to its chamber."),
    flee: L('Bohater ucieka ze strachu (pełny fioletowy pierścień). Dostaniesz za to Esencję, ale opowie innym o Twoich pułapkach.', "A hero flees in fear (full purple ring). You get Essence for it, but they will tell others about your traps."),
    // 1.12: the full game (run 4 of the first ones): the first time each of these shows up
    body: L('Słabość albo odporność! Ten bohater obrywa mocniej albo słabiej od jednego typu obrażeń. Stuknij go, żeby sprawdzić.', "Weakness or resistance! This hero takes more or less damage from one damage type. Tap them to check."),
    phobia: L('Fobia! Ten bohater właśnie zobaczył to, czego boi się najbardziej. Stuknij go, żeby sprawdzić, co to.', "Phobia! This hero just saw the thing they fear most. Tap them to see what it is."),
    returner: L('Powracający! Ten bohater kiedyś Ci uciekł. Wraca silniejszy i pamięta Twój loch.', "A returner! This hero escaped you once. Now they are back, stronger, and they remember your dungeon."),
    // 1.26: the new rules explain themselves the first time they happen, in every run (once in this browser)
    heartLv: L('Gloomheart rośnie! Każdy poziom daje darmową kartę w sklepie (Dar Gloomhearta). Złoty pasek to Nasycenie: napełnia go Danina, czyli część nadwyżki, którą Gloomheart zbiera po fali. Najwyżej 1 poziom na falę.', "The Gloomheart grows! Each level gives a free card in the shop (Gloomheart's Gift). The gold bar is Satiety: the Tithe fills it with part of your surplus, collected after the wave. At most 1 level per wave."),
    heartCry: L('Gloomheart rani pierwszego napastnika i straszy zwykłych bohaterów, którzy próbują go wyrwać. Razem wyrwą go szybciej. Unieruchom jednego z nich, żeby przerwać jego próbę.', 'The Gloomheart wounds the first attacker and scares ordinary heroes trying to tear it free. They work faster together. Root a hero to interrupt their attempt.'),
    status: L('Status! Ikonka nad bohaterem to stan, np. Spowolniony albo Podpalony. Co nakłada pułapka, zobaczysz w jej opisie.', "Status! The icon over the hero is a status, like Slowed or Burning. A trap's description tells you what it applies."),
    reaction: L('Reakcja! Status i pasujące obrażenia dały coś mocniejszego, np. olej i ogień to Pożar. Reakcja daje Grozę i krok combo.', "Reaction! A status met the right damage and made something stronger, like oil and fire making a Blaze. Reactions give Dread and a combo step."),
    revive: L('Potwór powalony! Wstanie przed następną falą, ale Gloomheart będzie wtedy głodniejszy o 1 Esencję.', "Monster down! It gets back up before the next wave, but the Gloomheart will want 1 more Essence then."),
    omen: L('Omen! Ta fala ma specjalną zasadę. Trudniejszy omen daje nagrodę, łatwiejszy podnosi głód Gloomhearta.', "Omen! This wave has a special rule. A harder omen gives a reward; an easier one makes the Gloomheart hungrier."),
    cultist: L('Kultysta wysysa z Gloomhearta Esencję. Gdy zginie, odda połowę.', "The cultist drains Essence from the Gloomheart. If they die, you get half of it back.")
  };
  const tutPopNow = null; // Kept for older input hooks and the check meter.
  function coachSync() { const co = $('#coach'); coachInset = !co.hidden && co.classList.contains('top') ? Math.round(co.getBoundingClientRect().bottom - stage.getBoundingClientRect().top) : 0; }   // 1.25: on the screen (the coach is zoomed on a big screen)   // read once per change, not every frame
  // 1.12: the cards show in the first runs (with the guide or not), each once in this browser
  const POPS_KEY = 'yatd-pops';
  const popsSeen = () => { try { return JSON.parse(localStorage.getItem(POPS_KEY) || '{}') || {}; } catch (e) { return {}; } };
  // Non-blocking discoveries. The player can review them in Tavern news,
  // instead of losing sight of a combo to a chain of mandatory popups.
  function tutPop(id) {
    if (!run || !fl || fl.phase !== 'raid' || (fl.finishing && id !== 'heartLv') || !TUT_POP[id] || id === 'check') return false;
    const notes = run.guideNotes || (run.guideNotes = []);
    if (id === 'theft' && singleCampaign()) id = 'pursuit';
    if (!notes.includes(id)) notes.push(id);
    return false;
  }
  function tutPopDrop() { if ($('#coach').classList.contains('top')) coachHide(); }
  function coachHide() { tutClearHl(); const box = $('#coach'); box.hidden = true; box.classList.remove('top', 'pop'); coachSync(); }
  // 1.12: the first runs: 1-4 = the run to play next (ONB_STAGES), 5 = learnt (the full game, no cards). A browser that
  // has played before 1.12 starts at 5. A run moves it on when it ends (one quit before wave 5 does not).
  const ONB_KEY = 'yatd-onb', COACH_KEY = 'yatd-coach';
  function onbStage() { try { const v = parseInt(localStorage.getItem(ONB_KEY), 10); if (v >= 1 && v <= 5) return v; } catch (e) {} return loadRecords().runs > 0 ? 5 : 1; }
  function setOnb(v) { try { localStorage.setItem(ONB_KEY, String(v)); } catch (e) {} }
  const coachDone = () => { try { return localStorage.getItem(COACH_KEY) === '1'; } catch (e) { return false; } };
  function onbDone(r) {
    if (!r || !r.guided || (r.result === 'quit' && r.wave < 5)) return;
    if (onbStage() <= 4) setOnb(5);   // 1.24 (B): the guided run (one now) teaches the game; the next run is the full game
  }
  // a run of the first ones: the guide with the first (once: a first run left in the middle starts again without it), a card with what is new for the others
  function startGuided() {   // 1.24 (B): the first run: stage 1, opening the rest with its waves (onbAdvance); the guide unless done before
    newRun(!coachDone(), 1); run.guided = true;
    saveRun('build');
  }
  // 1.26 (15): an omen as a small box: its picture, name, rule, and the reward or the price
  // 1.27 (author: the champion and the hero of the prophecy get a card like an omen on the screens between waves)
  function bossBox(e) {
    const d = el('div', 'omenbox bossbox'); if (!e || !e.boss) return d;
    const T = HEROES[e.type], fem = !!e.female, fin = e.boss === 'final';
    const ic = el('div', 'bossimg' + (fin ? ' fin' : '')); ic.appendChild(ydPortrait(e)); d.appendChild(ic);
    const t = el('div', 'omentx');
    const B = ydBossDef(e);
    t.appendChild(el('b', null, bossName(e) + (e.nm && e.nm[0] ? ': ' + e.nm[0] : '')));
    t.appendChild(el('span', null, T.name[fem ? 1 : 0] + ', ' + L('poziom ', 'level ') + e.lvl + '. ' + B.rule));
    t.appendChild(el('span', 'weak', L('Słaby punkt: ', 'Weak spot: ') + B.weak));
    t.appendChild(el('span', 'good', fin ? L('Przetrwaj tę falę, a run jest wygrany.', 'Survive this wave and the run is won.') : L('Nagroda: po fali legendarna karta w ofercie.', 'Reward: a legendary card on offer after the wave.')));
    d.appendChild(t); return d;
  }
  function omenBox(id) {
    const O = OMENS[id], d = el('div', 'omenbox'); if (!O) return d;
    { const u = ART.omen && ART.omen(id); if (u) { const im = el('img', 'omenimg'); im.src = u; im.alt = ''; d.appendChild(im); } }
    const t = el('div', 'omentx'); t.appendChild(el('b', null, 'Omen: ' + O.name)); t.appendChild(el('span', null, O.text));
    if (O.reward) t.appendChild(el('span', 'good', L('Nagroda: ', 'Reward: ') + O.reward + '.')); if (O.cost) t.appendChild(el('span', 'bad', L('Za to ', 'Price: ') + O.cost + '.'));
    if (!O.reward && !O.cost) t.appendChild(el('span', 'unk', L('Bez nagrody: zmienia tylko zasady.', 'No reward: it only changes the rules.')));
    d.appendChild(t); return d;
  }
  $('#h-wave').addEventListener('keydown', ev => {
    if ((ev.key === 'Enter' || ev.key === ' ') && !modalOpen && fl && fl.phase === 'build') {
      ev.preventDefault(); ev.stopPropagation(); $('#h-wave').click();
    }
  });
  function renderOnb(card) {   // 1.24 (B): the stages this wave of the first run opens (m.stages), or the run's stage (a run saved before)
    const m = curModal || {}, list = (m.stages && m.stages.length ? m.stages : [run.stage || ONB_FULL]).filter(k => ONB_STAGES[k]), s = list[list.length - 1], perWave = !!(m.stages && m.stages.length);
    card.appendChild(el('div', 'sub', (perWave ? L('Fala ', 'Wave ') + run.wave : 'Run ' + s + L(' z 4', ' of 4')) + L(' · nauka', ' · learning')));
    card.appendChild(el('h2', null, L('Nowe: ', 'New: ') + list.map(k => ONB_STAGES[k].name.toLowerCase()).join(', ')));
    const lesson = [null, null,
      L('Pełny fioletowy pierścień strachu wypędza bohatera z lochu.', 'Fill a hero’s purple ring of fear to drive them out.'),
      L('Gildia wysyła specjalistów. Sprawdź skład fali u góry ekranu i sprawdź ich słabości.', 'The guild sends specialists. Check the incoming party at the top and look for weaknesses.'),
      L('Szukaj słabości i fobii na kartach bohaterów. Uważaj na wyłomy, przez które ominą Twój plan.', 'Look for weaknesses and phobias on hero cards. Watch for breaches that bypass your traps.')];
    if (lesson[s]) card.appendChild(el('p','lead',lesson[s]));
    const more = el('details'); more.appendChild(el('summary',null,L('Wszystkie nowości', 'All new rules')));
    const ul = el('ul', 'conseq'); list.forEach(k => ONB_STAGES[k].news.forEach(t => ul.appendChild(el('li', null, t)))); more.appendChild(ul);
    card.appendChild(more);
    const b = btn('primary', L('Gramy', "Let's go"), null, closeModal); b.id = 'onb-go'; card.appendChild(b);
  }
  function tutStart() { tutFlags = { sp0: countType('spikes') }; run.tut = 0; run.tutLog = { max: 0, skipped: [], ended: null }; tutShow(); }
  // 1.05: how far the tutorial got (logged with the run): the furthest step, the steps skipped, how it ended
  const tutLogOf = () => run.tutLog || (run.tutLog = { max: 0, skipped: [], ended: null });
  function tutClearHl() {
    $('#app').classList.remove('guide-first'); $('#coach').classList.remove('guide-live'); $('#h-wave').classList.remove('guide-party');
    document.querySelectorAll('.tut-hl').forEach(e => e.classList.remove('tut-hl'));
  }
  function tutShow() {
    const st = TUT[run.tut], box = $('#coach');
    tutClearHl();
    if (!st) { tutEnd(); return; }
    tutT = 0; tutLast = realNow; st.cached = undefined;
    { const lg = tutLogOf(); lg.max = Math.max(lg.max, run.tut + 1); }
    const raid = fl.phase === 'raid';
    const letGo = () => { if (tutPausedIt) { tutPausedIt = false; if (paused) setPaused(false, true); } };
    if ((st.build && raid) || (st.raid && !raid) || (st.wave && run.wave < st.wave)) { letGo(); box.hidden = true; coachSync(); return; }   // 1.04: a step of the other phase waits out of sight (1.12: and one of a later wave; 1.15.1: and one already read)
    if (st.id === 'spikes' || st.id === 'place') {
      $('#app').classList.add('guide-first');
      $('#tray').dataset.guide = L('Kłują, gdy ktoś na nie wejdzie.', 'They pierce anyone who steps on them.');

    }
    if (st.prep) st.prep();
    box.classList.toggle('top', raid);   // 1.04: in a wave the coach sits at the top of the map (1.12.1: and the check right under it)
    box.innerHTML = '';
    if(st.id==='go')box.append(guidePayout());
    box.appendChild(el('div', null, typeof st.text === 'function' ? st.text() : st.text));
    if (st.live) { box.classList.add('guide-live'); box.hidden = false; coachSync(); return; }
    if (st.id === 'go') $('#h-wave').classList.add('guide-party');
    const row = el('div', 'crow');
    const holds = raid && st.raid;
    row.appendChild(el('span', 'step', holds ? (st.id === 'check' ? L('Gra czeka na Twój ruch', 'Your move') : L('Gra stoi', 'Paused')) : (run.wave === 1 ? L('Budowa ', 'Build ') + (run.tut + 1) + '/3' : L('Fala ', 'Wave ') + run.wave)));
    const right = el('span'); right.style.display = 'flex'; right.style.alignItems = 'center'; right.style.whiteSpace = 'nowrap';
    const end = el('button', 'skip', L('Pomiń pomoc', 'Skip guide')); end.type = 'button';
    end.addEventListener('click', () => { tutLogOf().ended = 'quit@' + (st.id || run.tut); tutEnd(); });
    if (run.tut < TUT.length - 1) right.appendChild(end);
    if (st.next) { const nx = el('button', 'next', run.tut === TUT.length - 1 ? L('Gramy!', "Let's play!") : L('Dalej', 'Next')); nx.type = 'button'; nx.style.marginLeft = '12px'; nx.addEventListener('click', () => { if (st.pause) setPaused(false, true); if (run.tut === TUT.length - 1) tutLogOf().ended = 'done'; tutAdvance(); }); right.appendChild(nx); }
    row.appendChild(right); box.appendChild(row);
    box.hidden = false; coachSync();
    (st.hl || []).forEach(sel => { const e = $(sel); if (e) { e.classList.add('tut-hl'); if (e.classList.contains('item') && e.parentElement) { const t = e.parentElement; t.scrollLeft = Math.max(0, e.offsetLeft - 8); } } });   // a highlighted tile scrolls into view
    if (holds && st.id !== 'check') { if (!paused) setPaused(true, true); tutPausedIt = true; } else letGo();   // the check step: the world stands while the check waits (timeScale)
    // Show the stakes first, then frame the actual placement ring above
    // the coach. Neither view changes the player's chosen zoom.
    const t = st.id === 'spikes' ? [fl.heart.x, fl.heart.y] : tutTarget();
    if (t && fl.phase === 'build') {
      centerOn(t[0] + 0.5, t[1] + 0.5);
      cam.oy += ch * (st.id === 'spikes' ? 0.08 : 0.14);
      clampCam(); cam.manualUntil = 0;
    }
  }
  function tutTarget() {
    const st = run && run.tut >= 0 ? TUT[run.tut] : null;
    if (!st || !st.tile || fl.phase !== 'build') return null;
    if (st.cached === undefined) st.cached = st.tile();
    return st.cached;
  }
  function tutAdvance() { run.tut++; tutShow(); }
  const tutHoldOk = () => !!run && run.tut >= 0 && !!TUT[run.tut] && !!TUT[run.tut].hold && tutPausedIt && !modalOpen;   // the guide's pause that a held finger ends
  const tutCheckHold = () => !!run && run.tut >= 0 && !!TUT[run.tut] && TUT[run.tut].id === 'check';   // the guide's first check: the world stands
  function tutTick() {
    const st = TUT[run.tut];
    if (!st) return;
    const dT = Math.min(0.1, realNow - tutLast);
    tutT += dT; tutLast = realNow;
    { const lg = tutLogOf(), a = lg.stepTimes || (lg.stepTimes = []); a[run.tut] = (a[run.tut] || 0) + dT; }   // 1.24 (B, P1-5): seconds on each step (tut.stepTimes)
    // Early launch, keyboard shortcuts, or a deselected tile must never strand a step.
    if (fl.phase === 'raid' && run.wave === 1 && run.tut < FIRST_RAID_STEP) { run.tut = FIRST_RAID_STEP; tutShow(); return; }
    if (fl.phase === 'raid' && run.wave >= 2 && st.build && st.wave <= run.wave) { tutAdvance(); return; }
    if (fl.phase === 'build' && run.wave === 1 && (st.id === 'spikes' || st.id === 'place')) {
      if (countType('spikes') > tutFlags.sp0 || (st.id === 'place' && !tutTarget()) || fl.essence < costOf('spikes')) { run.tut = READY_STEP; tutShow(); return; }
      if (tab !== 'traps' || $('#item-spikes').hidden || (st.id === 'place' && selected !== 'spikes')) { run.tut = 0; tutShow(); return; }
    }
    if (st.raid && fl.phase !== 'raid') return;
    if (st.build && fl.phase !== 'build') return;
    if (st.wave && run.wave < st.wave) return;
    if (st.next) return;
    if (st.hideAfter && tutT >= st.hideAfter && !$('#coach').hidden) { $('#coach').hidden = true; tutClearHl(); coachSync(); }   // said; the step waits for its event
    if ((st.done && st.done()) || (st.wait && tutT >= st.wait)) tutAdvance();
  }
  function tutEvent(ev) {
    if (ev === 'check' && combatMode() === 'classic' && run.wave === 1 && !tutFlags.resolved) {
      run.tut = guideStep('check');
      tutShow();
    }
    if (ev === 'resolved') tutFlags.resolved = true;
    if (ev === 'tool') tutFlags.tool = true;
  }
  // 1.12: a new wave's build jumps to its first step (what was left of the wave before is let go)
  function tutOnBuild() { const i = TUT.findIndex(s => s.wave === run.wave); if (run.tut >= 0 && i >= 0 && run.tut < i) { run.tut = i; tutShow(); } else if (run.tut >= 0 && $('#coach').hidden) tutShow(); }
  // The host can restore either a build or a live wave, including older
  // saves whose tutorial indexes no longer correspond to these lessons.
  function tutResume() {
    if (!run || !run.tutorial || run.tut < 0 || !fl) return;
    if (run.wave >= 4) { tutEnd(); return; }
    tutFlags = { sp0: countType('spikes') };
    const st = TUT[run.tut];
    if (run.wave === 1) {
      if (fl.phase === 'raid') run.tut = FIRST_RAID_STEP;
      else if (!st || st.raid || [...fl.items.values()].some(it => it.type === 'spikes' && !it.sys)) run.tut = READY_STEP;
    } else if (!st || !st.wave || st.wave < run.wave) run.tut = TUT.findIndex(s => s.wave === run.wave);
    tutShow();
  }
  // Is there still a free spot the player can afford for spikes or arrows? (cached until the dungeon or the purse changes)
  let tutSpotKey = '', tutSpotVal = true;
  function tutAnySpot() {
    const k = fl.items.size + '|' + Math.floor(fl.essence);
    if (tutSpotKey === k) return tutSpotVal;
    tutSpotKey = k; tutSpotVal = false;
    for (let y = 0; y < WH && !tutSpotVal; y++) for (let x = 0; x < WW; x++) {
      if ((fl.essence >= costOf('spikes') && canPlace('spikes', x, y)) || (fl.essence >= costOf('arrows') && canPlace('arrows', x, y))) { tutSpotVal = true; break; }
    }
    return tutSpotVal;
  }
  function tutEnd() { tutPausedIt = false; if (run) run.tut = -1; try { localStorage.setItem(COACH_KEY, '1'); } catch (e) {} coachHide(); if (paused) setPaused(false, true); }

  /* ================= boot ================= */
  // An example dungeon sits behind the start screen so the page is never empty.
  newRun(false);
  openModal({ type: 'start' });
  kick();   // 1.24 (C): the paced loop (p6 FP)

  // Hook for automated checks; no effect on normal play.
  const yatd = { longDoc: () => longDoc(), logLong: () => logLong(), get LONG_DOCS() { return LONG_DOCS; }, homeRunTick: dt => homeRunTick(dt), tapUpgrade: it => tapUpgrade(it), upgradeAll: (it, b) => upgradeAll(it, b), sameInRoom: it => sameInRoom(it), handleTap: (x, y) => handleTap(x, y), get lastPlaced() { return lastPlaced; },   /* 1.27.4 */ deckUsed: () => deckUsed(), deckFull: () => deckFull(), deckAdd: id => deckAdd(id), isGift: id => isGift(id), heartLevelCheck: s => heartLevelCheck(s), heartUpBlocked: () => heartUpBlocked(), reserveLow: () => reserveLow(), updateAction: () => updateAction(), copyOk: v => copyOk(v),   /* 1.27.5 */ tagChips: t => tagChips(t), get DRAWN() { return DRAWN; }, get WC() { return WC; }, drawNow: () => draw(),   /* 1.28.0 */ devInfo: () => devInfo(), get TRAPS() { return TRAPS; }, get MONSTERS() { return MONSTERS; },   /* 1.27.7 */ get MUS() { return MUS; }, get WA() { return WA; }, wallCovers, memOf, needsCheck, timeScale, get CHECK_SLOW() { return CHECK_SLOW; }, musicWant, camCentre, TRAY, get cwch() { return [cw, ch, cv.width, cv.height]; }, w2s: (x, y, z) => { const p = W2S(x, y, z || 0); return [p[0] + OX, p[1] + OY]; }, get OXY() { return [OX, OY, FW, FH]; }, get UIZ() { return UIZ; }, get uiRects() { return uiRects; }, fitScale: () => fitScale(), buildScale: () => buildScale(), applyLayout,   /* 1.25 */ suggestBuys, previewState, pvTake, flashSuggest, isOpenT,   /* 1.25.1 */ satietyAdd, ofiara, ofiaraLeft, hungerParts, hungerTab, heartOffer, heartTake, heartLvAt, titheNow, feastIn, setStatus, statusOn, statusList, clearStatus, rooted, reaction, reactHit, gateSplit, bestHealer, t3B, t3b, STATUS, REACTIONS, OMENS, omenK, omenOf, secretFind, secretOk, heroAI126, partyPool, essMultNow, copyTarget, hurtMonster, statusList, newClassTick, hazardsTick, houndTrack, superRoom, sapperCovered, demonCount, OFIARA_MAX, roomLoads, roomCap, ACTIVE, /* 1.26 */   /* 1.24 (B): w2s on the canvas (the tests add the canvas' corner) */ centerOn, trayIsOpen, get VIEW() { return VIEW; }, wallH, tapWorld, tutPop, get tutPopNow() { return tutPopNow; }, get paused() { return paused; }, get TC() { return TC; }, get PERF() { return PERF; }, perfSummary, frame, quietWhy, autoFFOn: () => autoFFOn(), standOk: (h, x, y) => standOk(h, x, y), talkGroup: h => talkGroup(h), startPrep: r => startPrep(r), pickTab: (id, t) => pickTab(id, t), makeHero: (t, l, n) => makeHero(t, l, n, new Set()), QUIET, get SPLIT() { return SPLIT; }, splitViews, heroScreen, toWorld, lootCount, walkable, passable, blockerOk, rebuildDungeon, BUILDINGS, get realNow() { return realNow; }, crystalCost, buyCrystal, payChain, chainTick, essIn, comboLive, becomeImpatient: () => becomeImpatient(), partyThink: dt => partyThink(dt), hungerNeed, feedHeart, typeMult, phobiaMult, collectReturners, damage, addFear, shopBuy, shopReroll, toStash, fromStash, sellStash, shopRefresh, stashCap, priceOf, rerollCost, greedBonusParts,
    get S() { return S; }, get fl() { return fl; }, get run() { return run; }, get mods() { return mods; }, get modalKind() { return modalKind; }, get cam() { return cam; },
    get ff() { return ff; }, setFF: v => { ff = v; }, setArm: v => { ARM_TIME = v; },
    step, fire, tryPlace, canPlace, startWave, newRun, closeModal, setPaused, finishWave: () => finishWave(), afterSummary, proceedToBuild,
    resolveCheck: p => resolveCheck(p), skipCheck: () => skipCheck(), clearCheck: () => clearCheck(), areaOf, slotOf, shortestPath, frontier, toolMarkers, applyTool, toolCost, get WW() { return WW; }, get WH() { return WH; }, TUT, UPGRADES, UPG, ITEMS, startBuild, applyUpgrade, makeWave, levelStats, recomputeMods, sellCard, upgradePicks, cardMultNow, openModal, queueModal, renderDeckTiles, saveRun, loadSave, resumeRun, clearSave, upgradeItem, removeItem, waveCurve, waveBase, computeBRooms, inB, decoyAlarm, guildAdapt, quietNow, setUser: v => { userStarted = v; }, get userStarted() { return userStarted; }, ignite, trapBoost, calmReady, landFallen, fall, planBreach: () => planBreach(), tutAnySpot, galleryK, stealNeed, portraitRooms, addFear, setTab: t => { tab = t; updateTray(); }, undo, pushUndo, get undoN() { return undoStack.length; }, setTrayOpen, UI, moveItem, moveTarget, setMode: (m, k) => { selected = m; movingKey = k || null; updateTray(); }, get selected() { return selected; }, get movingKey() { return movingKey; }, rankOf, dungeonBounds, regroupAtDoor: () => regroupAtDoor(),
    lookDone, councilDone, chooseTarget, canHearShout, answerLost, perceiveThink: (L, c) => perceiveThink(L, c), startFlee, cardFit, CARD_NEEDS, monstersTick, rebuildThreat, updateHero, onEnter, hiddenAmbush, skullK, cellLand, vaultSnap, riseGhost, restockForge, stripGear, framesWake, falseCall, taintedSip, reqOk, freshMods, shoutRange,   // 1.18
    crystalEv, crystalSync, runSummary: () => runSummary(), runStatus: () => runStatus(), activeTick, playerIdNow, askUnspent, cheapestItem, hungerRisk, calmChecks, calmFire, OK_WIDE, shapeStat, notePreview, noteFearUi, withName, recordWave, logWave, quitRun, get WEB() { return WEB; },   // 1.24 D
    shamanHeal, healFlush, SHAMAN_GZ, healLine,   // 1.24 C
    get AFXN() { return AFXN; }, AFX, afx, heroFx, trapFx, drawAfx: () => drawAfx(cam.s), tutWayOnly, tutSpikeSure, onbAdvance, onbWaveStage, ONB_WAVE, fearBarAt, get fearRects() { return FEARR.slice(0, fearRN); }, effWords, HURTS, SCARES, tutLogOf: () => tutLogOf(), get tutFlags() { return tutFlags; }, startRage: (h, w, d) => startRage(h, w, d), fogRoll: (h, dt) => fogRoll(h, dt), handleTap: (x, y) => handleTap(x, y), setTap: v => { TAP = v; },   // 1.24 B
    buildMods, fuseCard, isFused, ownsCard, fuseGroup, fuseElems, fusePow, fuseText, applyFrac, fuseApply, sellFor, fuses, cardName, FUSE_GROUP, FUSE_POW, waveExhausted, waveForceOut, tdCap, tdSafe, earlyW, waveBase0, earlyHpK, lvlPow, EARLY_W, renderHero: (c, m) => renderHero(c, m), checkWanted, heroesInArea, get floats() { return floats; }, costOf, upgCost, isExitTile, hpK0, atW, rivalJab, rivalScare, tutW1,   // 1.24
    nemesisEntry, nemesisSpawn, nemesisThink, grudgeItem, grudgeJob, grudgeAdd, nemName, bountyOf, nemHold, nemK, nemOf, nemBoast, nemWarn, nemGrudgeLook, nemesisKilled, rememberFallen, fallenRoom, bountyTalk, NEM_TITLE,   // 1.23
    finalThink, finOf, carrierOf, escortThink, escortGoal, guardOf, handThink, threatNear, standStart, standThink, standing, sacrificing, sacStart, sacTick, sacHold, reachAvoid, youFirst, tapRoom, tapStep, notThisWay, formThink, formedFoe, backTile, takeCrystal, crystalReturns, gemDown, gemUp, gemHome, carrierTick, carrierBlocked, letGo, learnTrap, pathFrom, exitGoals, LINE_NEEDS, byId, heroPos, hdist,   // 1.22
    makeBonds, bondOf, bondLabel, bondMate, bondTalk, griefOf, bondHurt, mentorWatch, mentorProud, quarrel, quarrelWon, noLeave, rescueThink, betThink, betStart, betEnd, bondThink, decideCage, missLost, lootBanned, mateBody, vowK, convoStart, riftThink, CONVO, raging, cageHero,   // 1.21
    shareThink, loadOf, carryOf, burden, claimScore, lootReassign, onLootDead, onLootRival, lanternNear, litLantern, dropAt, bodyLoot, CLASS_FIT, CARRY, fitOf, canTake, lootOffer, mimicSpill, douseLantern, bombCook, fogRoll, hasCrowbar, srcText, smashDone, bombJob, heroAbilities, scanTraps, LOOT_GREED, itemLabel, canSee, setGreed, freeCaged, SOLO,   // 1.20
    patchBreach, chooseEntrance, useCharm, useAmulet, useBoots, giveItem, dropItem, pickup, itemValue, getLost, startSplit, onScout, splitting, lookRoll, lookSpots, hearFar, councilVote, nameGen, g2Start, g2End, g2Think, g2Leader, inG2, groupLeaderOf, mutinyThink, sulkThink, councilDone, lineOk, lineTags, fitLine, TRAPS, MONSTERS, isLoot, SAY, knowsTag, sawSweep, sawItem, sawAdd, itemTags, sayNow, LINE_NEEDS, setSayHook: f => { sayHook = f; }, say, nameFill, GZ, maybeDetour, lostChance, checkPos, CHECK_SHAPE, isRt, rtOf, t3, kindPow, inKind, slotRoom, servedRooms, kindProps, PROP, PROP_PLAN, KIND_WALL3D, snapshotLayout, KINDS, KIND_INFO, KIND_OF, RT_INFO, nbrRooms, roomCount, sizeMult,
    rollItem, curse, comboNow, get orbs() { return orbs; }, boxOrbs, tileScreen, bfs, say: (h, t, p, d, how) => say(h, t, p, d, how), sayTick, floorBusy, readT, talkAs: (d, l) => talkAs(d, l), greedCurve, greedRaw, addGreed, waveSize, partySize, safestRoom: h => safestRoom(h), planHero: h => planHero(h), lootSeen: it => lootSeen(it), kill: (h, k, a) => kill(h, k, a), damage, loadRecords, breachPatchCost, get BREACH_PATCH() { return breachPatchCost(); }, HITEMS, LOOT_KIND, noticeLoot, lootDecision, leader, alive, heroExit, driftTarget, SCARE, CURSED, DRIFT, TABS, objTargetOk, roomOf, dropCarry, holdRemove, buildTap, onbStage, setOnb, onbDone, startGuided, endRun: (r, x) => endRun(r, x), revealPhobia, revealPhys, ONB_STAGES, ONB_CARD, ONB_ITEM, comboHp, onbOk, coachDone,
    get movingObj() { return movingObj; },
    get FP() { return FP; }, frameIv, frameSig, IV_FAST, IV_CALM, IV_STILL,   // 1.24 C
    GFX, GQ, setGfxMode, gfxSet, perfTest, perfHud, detT,   // 1.28.0
  };
  // 1.24 (C): a test reaching into the game through its hooks wakes the paced loop (as a tap does), so what it changed is drawn
  window.__yatd = new Proxy(yatd, { get(t, k) { if (k !== 'FP') { FP.input = FP.touch = performance.now(); kick(); } return t[k]; } });   // (reading FP itself wakes nothing: the tests watch the pacing through it)
})();
</script>
