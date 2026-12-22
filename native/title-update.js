// Installed by the APK and the Windows host, including on future signed game
// pages. The script has no network or disk access and never selects a URL.
(() => {
  'use strict';
  if (self !== top || window.ydNativeUpdate || location.pathname === '/checking.html') return;

  const q = s => document.querySelector(s);
  const local = (pl, en) => document.documentElement.lang === 'pl' ? pl : en;
  // The same numbering as in the game: technical 1.36.0 is shown as 0.36.0.
  const shown = v => v.replace(/^\d+/, n => Math.max(0, n - 1));
  const title = () => q('#card[data-page="title"] #yd-start');
  const office = () => q('#overlay.home #card[data-page="office"] .of-frame.of-overview');
  const clearOffice = () => !document.hidden && !q('dialog[open],#yd-intro') && office()?.getClientRects().length;
  let state = 'checking', version = '', timer, accepted = false, blocker;
  const busy = () => ['checking','downloading','updated'].includes(state);

  // The game enables Start when its artwork and fonts are ready. Leave that
  // gate intact. Both the game and the updater must be ready to start.
  window.addEventListener('click', event => {
    if (busy() && event.target.closest?.('#yd-start')) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  }, true);

  const css = `
    html[data-yd-check] #card[data-page=title] #yd-start {display:none!important}
    #card #yd-app-update,#card #yd-update-ready,#yd-app-restart{
      display:flex;align-items:center;justify-content:center;gap:.55em;
      min-height:clamp(46px,7vh,78px);box-sizing:border-box;padding:7px 8px;
      position:relative;overflow:hidden;text-align:center;
      color:#ffebbe;font:700 clamp(16px,2.55vh,27px)/1.08 var(--font-body);
      border:1px solid #d6aa6a;border-radius:2px;text-shadow:0 2px #1a1016;
      background:linear-gradient(#392a2e,#1c181f);
      box-shadow:inset 0 0 0 3px #17131b,inset 0 0 0 4px #78593d,0 3px 8px #0009
    }
    #card #yd-app-update svg,#card #yd-update-ready svg,#yd-app-restart svg{
      display:block;flex:none;width:1.28em;height:1.28em;shape-rendering:crispEdges
    }
    #card #yd-app-update::after,#yd-app-restart::after{
      content:"";position:absolute;bottom:2px;left:1%;width:32%;height:3px;
      background:linear-gradient(90deg,transparent,#dd873e 24%,#ffed91 55%,#f0a94c 76%,transparent);
      animation:yd-install 1.25s steps(30) infinite alternate
    }
    @keyframes yd-install{to{transform:translateX(205%)}}
    @media(prefers-reduced-motion:reduce){#card #yd-app-update::after,#yd-app-restart::after{animation:none;width:98%}}
    #card #yd-update-ready{
      flex:none;width:min(100%,460px);min-height:42px;align-self:center;cursor:pointer;
      font-size:clamp(16px,2.15vh,22px);background:linear-gradient(#792e27,#461a20);
      box-shadow:inset 0 0 0 2px #38181c,inset 0 0 0 3px #bb7e55,0 3px 8px #0009
    }
    #card #yd-update-ready:is(:hover,:focus-visible){border-color:#ffdf91;filter:brightness(1.2)}
    #yd-app-restart{position:fixed;inset:0;margin:auto;padding:15px 25px;max-width:92vw}
    #yd-app-restart::backdrop{background:#080812cf}
    #card[data-page=title] .yd-version[data-update-note]{white-space:nowrap;letter-spacing:.08em}
    #card[data-page=title] .yd-version[data-update-note]::after{content:"  ·  " attr(data-update-note);color:#ffd296}
    @media(orientation:landscape) and (max-height:480px){#card #yd-app-update{min-height:42px}}
  `;
  // A small hourglass hand-drawn on the same integer grid as the menus.
  const icon = '<svg aria-hidden="true" viewBox="0 0 16 16">'+
    '<path fill="#844931" d="M2 1h12v2H2zM2 14h12v2H2zM3 3h2v3H3zM11 3h2v3h-2zM3 11h2v3H3zM11 11h2v3h-2z"/>'+
    '<path fill="#f3bd69" d="M2 0h12v2H2zM2 13h12v2H2z"/><path fill="#fff1ba" d="M2 0h7v1H2zM2 13h7v1H2z"/>'+
    '<path fill="#a2c2bf" d="M5 3h6v3h-1v1H9v2h1v1h1v3H5v-3h1V9h1V7H6V6H5z"/>'+
    '<path fill="#473243" d="M6 3h4v3H9v1H7V6H6zM7 10h2v1h1v2H6v-2h1z"/>'+
    '<path fill="#ffb951" d="M6 4h4v1H9v1H7V5H6zM7 7h1v2H7zM7 11h2v1h1v1H6v-1h1z"/></svg>';

  function label(node, text) {
    if (node.textContent === text) return;
    node.innerHTML = icon;
    node.append(document.createTextNode(text));
  }
  function show() {
    if (!document.head) return;
    if (!q('#yd-update-style')) {
      const style = document.createElement('style');
      style.id = 'yd-update-style';
      style.textContent = css;
      document.head.append(style);
    }
    const start = title();
    const locking = busy() && !!start;
    document.documentElement.toggleAttribute('data-yd-check', locking);
    let status = q('#yd-app-update');
    if (locking) {
      if (!status) {
        status = document.createElement('div');
        status.id = 'yd-app-update';
        status.setAttribute('role','status');
        start.after(status);
      }
      const text = state === 'updated' ? local('Uruchamianie…','Launching…') :
        state === 'downloading' ? local('Pobieranie','Downloading') + (version ? ' '+shown(version) : '…') :
        local('Sprawdzanie wersji…','Checking version…');
      label(status, text);
    } else status?.remove();
    const mark = q('#card[data-page="title"] .yd-version');
    if (mark) {
      if (state === 'offline') mark.dataset.updateNote = 'Offline';
      else if (['invalid','storage'].includes(state)) mark.dataset.updateNote = local('Wersja lokalna','Local copy');
      else delete mark.dataset.updateNote;
    }

    // Only the office overview may offer a restart. No unsolicited restart
    // inside a run, while editing a profile, or during a save confirmation.
    const action = q('#yd-update-ready');
    if (state !== 'updated' || accepted || !clearOffice()) { action?.remove(); return; }
    if (action) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.id = 'yd-update-ready';
    label(button,local('Uruchom aktualizację','Apply update')+(version?' '+shown(version):''));
    button.addEventListener('click', () => {
      if (state !== 'updated' || !clearOffice() || !button.isConnected) return;
      blocker = document.createElement('dialog');
      blocker.id = 'yd-app-restart';
      label(blocker,local('Uruchamianie…','Launching…'));
      blocker.oncancel = e => e.preventDefault();
      document.body.append(blocker);
      blocker.showModal();
      accepted = true;
      button.remove();
      armTimeout();
    });
    office().querySelector('.of-bar')?.after(button);
  }

  function armTimeout() {
    clearTimeout(timer);
    // Failsafe for a lost native callback. A verified pending update in a
    // running game never expires and may be applied later at the office.
    if (!busy() || (state === 'updated' && !accepted && !title())) return;
    timer = setTimeout(() => {
      accepted = false;
      blocker?.remove();
      state = 'offline';
      show();
    }, state === 'updated' ? 15000 : state === 'checking' ? 25000 : 120000);
  }

  window.ydNativeUpdate = (next, release) => {
    if (next !== 'probe') {
      const change = state !== next;
      state = next;
      version = typeof release === 'string' && /^\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(release) ? release : '';
      if (state !== 'updated' && accepted) {accepted = false; blocker?.remove()}
      show();
      if (change || state === 'checking') armTimeout();
      if (state === 'updated' && !document.hidden && (title() || accepted)) return 'apply';
    }
    return title() || document.readyState === 'loading' ? 'title' : 'away';
  };

  function init() {
    show();
    // Only watch page changes, never the many animated elements on the map.
    const card = q('#card');
    if (card) new MutationObserver(show).observe(card,{childList:true});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',init,{once:true});
  else init();
  armTimeout();
})();
