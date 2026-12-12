// Service worker do Piloto Automático DM1
// - Abre instantaneamente e funciona 100% offline (usa a cópia salva no aparelho).
// - Em segundo plano, busca a versão mais nova no site. Se mudou, avisa o app
//   ("Nova versão disponível") e a próxima abertura já usa a versão nova.
const CACHE = 'piloto-dm1-v3';
const ARQUIVOS = [
  './',
  './index.html',
  './tailwind.min.js',
  './supabase-config.js',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  './apple-touch-icon.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

function versao(resp) {
  if (!resp) return '';
  return resp.headers.get('etag') || resp.headers.get('last-modified') || resp.headers.get('content-length') || '';
}

// Qual versão cada aba aberta recebeu, e qual é a mais nova salva.
const servido = new Map();
let atual = '';

function desatualizado(id) {
  const v = servido.get(id);
  return !!(v && atual && v !== atual);
}

async function avisarClientes() {
  const lista = await self.clients.matchAll({ type: 'window' });
  lista.forEach((c) => { if (desatualizado(c.id)) c.postMessage('UPDATE_AVAILABLE'); });
}

self.addEventListener('message', (e) => {
  if (e.data === 'CHECK_UPDATE' && e.source && desatualizado(e.source.id)) e.source.postMessage('UPDATE_AVAILABLE');
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return; // deixa outros sites passarem direto

  const ehPagina = req.mode === 'navigate' || url.pathname.endsWith('/') || url.pathname.endsWith('/index.html');
  const chave = ehPagina ? './index.html' : req;

  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const salvo = await cache.match(chave, { ignoreSearch: true });
    const cid = e.resultingClientId || e.clientId;

    const daRede = fetch(req, { cache: 'no-cache' }).then(async (resp) => {
      if (resp && resp.ok) {
        await cache.put(chave, resp.clone());
        if (ehPagina) {
          atual = versao(resp);
          if (!salvo && cid) servido.set(cid, atual);
          await avisarClientes();
        }
      }
      return resp;
    }).catch(() => null);

    if (salvo) {
      if (ehPagina && cid) {
        servido.set(cid, versao(salvo));
        if (!atual) atual = versao(salvo);
      }
      e.waitUntil(daRede); // atualiza em segundo plano
      return salvo;
    }
    const resp = await daRede;
    return resp || (await cache.match('./index.html')) || new Response('Sem conexão', { status: 503 });
  })());
});
