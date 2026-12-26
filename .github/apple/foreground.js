(() => {
  'use strict';
  if (!('serviceWorker' in navigator)) return;
  // A new worker stages the next version behind the running game.
  // Never reload an office, dialog, tutorial or raid.
  const sw = navigator.serviceWorker;
  const script = new URL('./sw.js',location.href).href;
  let current = sw.controller;
  let changed = false;
  let lastCheck = 0;
  function refreshTitle() {
    if (!changed || document.hidden || !document.querySelector('#card[data-page="title"] #yd-start:enabled')
      || document.querySelector('dialog[open],#yd-intro')) return;
    changed = false;
    location.replace('./play.html');
  }
  sw.addEventListener('controllerchange', ()=>{
    const next = sw.controller;
    if (next?.scriptURL !== script) return;
    if (current?.scriptURL === script && next !== current) changed = true;
    current = next;
    refreshTitle();
  });
  function check() {
    if (document.hidden) return;
    refreshTitle();
    if (Date.now()-lastCheck<30000) return;
    lastCheck = Date.now();
    sw.getRegistration('./').then(reg=>{
      if (reg?.scope === new URL('./',location.href).href) return reg.update();
      return sw.register('./sw.js',{scope:'./',updateViaCache:'none'});
    }).catch(()=>{});
  }
  window.addEventListener('pageshow',check);
  document.addEventListener('visibilitychange',check);
  setInterval(check, 300000);
})();
