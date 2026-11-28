const scope = new URL(self.registration.scope);
const cachePrefix = `santas-list:${scope.pathname}:`;
const cacheName = `${cachePrefix}1`;
const shell = scope.href;
const assets = new Set([
  'manifest.webmanifest', 'icons/tree-192.png', 'icons/tree-512.png',
  'fonts/dm-serif-display-regular.woff2', 'fonts/dm-serif-display-italic.woff2', 'fonts/nunito.woff2',
].map(path => new URL(path, scope).href));

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(
    [...assets, shell].map(url => new Request(url, { cache: 'reload' })),
  )));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const oldCaches = (await caches.keys()).filter(name => name.startsWith(cachePrefix) && name !== cacheName);
    await Promise.all(oldCaches.map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  const isAppPage = event.request.mode === 'navigate' && url.origin === scope.origin &&
    [scope.pathname, `${scope.pathname}index.html`, `${scope.pathname}Santas-List-illustrated.html`].includes(url.pathname);
  if (!isAppPage && !assets.has(url.href)) return;
  const cachedUrl = isAppPage ? shell : url.href;
  event.respondWith(caches.open(cacheName).then(async cache => (await cache.match(cachedUrl)) || fetch(event.request)));
});
