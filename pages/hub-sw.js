// This URL previously hosted the WuWa worker. Its successor owns only the shared home.
const cacheName = 'game-tools-home-v2';
const root = self.registration.scope;
const shell = ['./', './index.html', './hub.css', './hub.js', './shared/theme.css', './manifest.webmanifest',
  './games/', './wuwa/icons/source.png', './shared/rapi.webp', './shared/mark.svg',
  './shared/icon-192.png', './shared/icon-512.png'];
const urls = new Set(shell.map(path => new URL(path, root).href));
self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(shell)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith('wuwa-planner-') ||
      (key.startsWith('game-tools-home-') && key !== cacheName)).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  url.search = '';
  url.hash = '';
  if (event.request.method !== 'GET' || !urls.has(url.href)) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    try {
      const response = await fetch(event.request);
      if (response.ok) await cache.put(url.href, response.clone());
      return response;
    } catch {
      return (await cache.match(url.href)) || Response.error();
    }
  })());
});
