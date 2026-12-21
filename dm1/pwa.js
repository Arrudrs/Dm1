(() => {
  if (window.top !== window) return;
  const isAndroidWebView = location.hostname === 'appassets.androidplatform.net' || Boolean(window.PilotoNative);
  const actions = document.querySelector('[data-pwa-actions]');
  const install = document.querySelector('[data-pwa-install]');
  const instructions = document.querySelector('[data-pwa-help]');
  const status = document.querySelector('[data-pwa-status]');

  if (isAndroidWebView) {
    if (actions) actions.hidden = true;
    if (install) install.hidden = true;
    return;
  }
  if (!window.isSecureContext || location.protocol === 'file:' || !('serviceWorker' in navigator)) return;

  if (actions) actions.hidden = false;
  let pendingPrompt = null;
  function markInstalled() {
    pendingPrompt = null;
    if (install) install.hidden = true;
    if (instructions) instructions.hidden = true;
  }

  if (matchMedia('(display-mode: standalone)').matches || navigator.standalone === true) markInstalled();
  window.addEventListener('appinstalled', markInstalled);
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    pendingPrompt = event;
    if (install) install.hidden = false;
    if (instructions) instructions.hidden = true;
  });

  if (install) {
    install.addEventListener('click', async () => {
      if (!pendingPrompt) return;
      const prompt = pendingPrompt;
      pendingPrompt = null;
      install.hidden = true;
      try {
        await prompt.prompt();
        const choice = await prompt.userChoice;
        if (choice.outcome === 'accepted') return;
      } catch {
        // O menu do navegador continua disponível quando o diálogo nativo falha.
      }
      if (instructions) instructions.hidden = false;
    });
  }

  navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).then(async () => {
    await navigator.serviceWorker.ready;
    if (status) status.textContent = '✓ Pronto para uso offline neste navegador';
  }).catch(() => {
    if (status) status.textContent = '';
  });
})();
