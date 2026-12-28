const PREFIX = 'piloto-dm1:';
const CACHE = PREFIX + 'v4.8-alfa';
const CORE = [
  'index.html',
  'dm1-sync.js',
  'pwa.js',
  'marked.min.js',
  'tailwind.min.js',
  'supabase-config.js',
  'manifest.webmanifest',
  'icon-192.png',
  'icon-512.png',
  'icon-maskable-192.png',
  'icon-maskable-512.png',
  'apple-touch-icon.png',
  'logo.png',
  'logobranca.png',
  '3.png'
].map(file => new URL(file, self.registration.scope).href);

const staticUrls = new Set(CORE);
const homeUrl = new URL('index.html', self.registration.scope).href;

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(CORE.map(url => new Request(url, { cache: 'reload' })));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    const oldKeys = keys.filter(k => (k.startsWith(PREFIX) || k.startsWith('piloto-dm1-')) && k !== CACHE);
    await Promise.all(oldKeys.map(k => caches.delete(k)));
    await self.clients.claim();
    if (oldKeys.length) {
      const windows = await self.clients.matchAll({ type: 'window' });
      for (const win of windows) win.postMessage({ type: 'UPDATE_AVAILABLE', version: 'v4.8-alfa' });
    }
  })());
});

self.addEventListener('message', event => {
  if (event.data === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.endsWith('.apk') || url.pathname.endsWith('.zip')) return;

  url.search = '';
  url.hash = '';
  const key = (url.href === self.registration.scope || url.pathname.endsWith('/')) ? homeUrl : url.href;
  if (!staticUrls.has(key)) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const cached = await cache.match(key);
    if (req.mode === 'navigate' || key === homeUrl) {
      try {
        const res = await fetch(req, { signal: AbortSignal.timeout(3500) });
        if (res.ok) {
          await cache.put(key, res.clone());
          return res;
        }
        return cached || res;
      } catch {
        if (cached) return cached;
        return new Response('Offline — recarregue quando houver conexão.', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
      }
    }
    if (cached) return cached;
    return fetch(req);
  })());
});
