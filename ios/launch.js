(() => {
  'use strict';
  const label = (p, e) => document.documentElement.lang.startsWith('pl') ? p : e;
  const byId = id => document.getElementById(id);
  const scope = new URL('./', location.href).href;
  const standalone = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
  const supported = 'serviceWorker' in navigator && window.isSecureContext && 'caches' in window;
  let busy = false;
  function launch() {
    // Navigation happens only at launch, never on a saved game or an active raid.
    if (standalone) location.replace('./play.html');
    else location.assign('./play.html');
  }
  async function start() {
    if (busy) return;
    busy = true;
    byId('guide').hidden = true;
    byId('loading').hidden = false;
    byId('retry').hidden = true;
    byId('status').textContent = label('Przygotowuję grę…','Preparing the game…');
    if (!supported) return launch();
    try {
      const local = await navigator.serviceWorker.getRegistration(scope);
      if (local?.scope === scope && local.active?.state === 'activated') return launch();
      const reg = await navigator.serviceWorker.register('./sw.js', {
        scope, updateViaCache:'none'
      });
      if (reg.scope !== scope) throw Error('wrong scope');
      if (reg.active?.state === 'activated') return launch();
      byId('status').textContent = label('Pobieram grę do grania offline…','Downloading the game for offline play…');
      const worker = reg.installing || reg.waiting || reg.active;
      if (!worker) throw Error('no worker');
      await new Promise((resolve,reject) => {
        const end = ok => {
          clearTimeout(timer);
          worker.removeEventListener('statechange',changed);
          ok ? resolve() : reject(Error('installation failed'));
        };
        function changed() {
          if (worker.state === 'activated') end(true);
          if (worker.state === 'redundant') end(false);
        }
        const timer = setTimeout(()=>end(false),150000);
        worker.addEventListener('statechange',changed);
        changed();
      });
      if (standalone) navigator.storage?.persist?.().catch(()=>{});
      launch();
    } catch (_) {
      // Registration can fail offline even with an active offline installation.
      const prior = await navigator.serviceWorker.getRegistration(scope).catch(()=>null);
      if (prior?.scope === scope && prior.active) return launch();
      busy = false;
      byId('status').textContent = label(
        'Pobieranie nie powiodło się. Sprawdź połączenie i wolne miejsce na urządzeniu.',
        'Download failed. Check your connection and free space.');
      byId('retry').hidden = false;
      const link = document.createElement('a');
      link.href = '../';
      link.textContent = label('Graj przez internet','Play online');
      byId('loading').querySelector('a')?.remove();
      byId('loading').append(link);
    }
  }
  byId('retry').addEventListener('click', start);
  byId('play').addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    start();
  });
  window.addEventListener('pageshow', event => {
    if (!event.persisted || standalone) return;
    busy = false;
    byId('guide').hidden = false;
    byId('loading').hidden = true;
  });
  if (standalone) start();
})();
