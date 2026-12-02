/* global self, caches, fetch */
const scope = self.registration.scope;
const prefix = `foodata-shell:${encodeURIComponent(scope)}:`;
const cacheName = prefix + '__BUILD_HASH__';
const files = new Set(__SHELL_FILES__.map(file => new URL(file, scope).href));
const index = new URL('index.html', scope).href;

self.addEventListener('install', event => {
  // Installation is atomic; a partial download must not replace the working shell.
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(
    Array.from(files, url => new Request(url, { cache: 'reload' }))
  )));
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(prefix) && key !== cacheName) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  // Only known shell resources: never cache an API request, query, or response.
  let key = url.href;
  if (request.mode === 'navigate' && !url.search && key === scope) key = index;
  if (!files.has(key)) return;
  event.respondWith(caches.open(cacheName).then(async cache =>
    (await cache.match(key)) || fetch(request)
  ));
});
