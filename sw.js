// Iraci Variedades — service worker (cache do app/site para abrir rápido e offline)
const CACHE = 'iraci-variedades-v1';
const CORE = [
  './',
  './index.html',
  './manifest.json',
  './img/logo-perfil.jpg',
  './icons/icon-192.png',
  './icons/icon-512.png'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE).then(cache => cache.addAll(CORE)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  // páginas: rede primeiro (preço sempre atualizado), cache como reserva offline
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request)
        .then(resp => {
          const copia = resp.clone();
          caches.open(CACHE).then(cache => cache.put('./index.html', copia));
          return resp;
        })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }
  // imagens e demais arquivos: cache primeiro
  event.respondWith(
    caches.match(event.request).then(hit => hit || fetch(event.request).then(resp => {
      const copia = resp.clone();
      caches.open(CACHE).then(cache => cache.put(event.request, copia));
      return resp;
    }))
  );
});
