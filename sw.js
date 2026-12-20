// Offline support when the app is served over https. Bible books are kept after they are first opened.
const V = 'be-v126';
const CORE = ['./', 'index.html', 'icon.svg', 'manifest.webmanifest',
  'css/app.css', 'css/themes.css', 'css/teaching.css', 'css/presentation.css', 'css/gospel-harmony.css','css/reading-calendar.css',
  ...['books','reading-plan','gospel-harmony','history','timeline','places','survey','terms','lessons','passage-notes','theology','strongs','xrefs'].map(f => `data/${f}.js`),
  ...['themes','reading-calendar','reading-calendar-view','art','scenes','stories','calendar','core','timeline','biblestory','dispensations','ceb','map','prophecy','survey','lines','words','bible','theology','study','trail','teaching-reader','teaching','main','presentation','gospel-harmony'].map(f => `js/${f}.js`)];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(CORE)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil((async () => {
  const previous = (await caches.keys()).filter(x => x.startsWith('be-') && x !== V), current = await caches.open(V);
  const dataPath = new URL('data/', self.registration.scope).pathname;
  // The approved data is unchanged. Preserve previously opened books/dictionaries during the cache upgrade.
  for (const name of previous) {
    const old = await caches.open(name);
    for (const request of await old.keys()) {
      const url = new URL(request.url);
      if (url.origin !== location.origin || !url.pathname.startsWith(dataPath) || await current.match(request, {ignoreSearch:true})) continue;
      const response = await old.match(request); if (response) await current.put(request, response);
    }
    await caches.delete(name);
  }
  await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  // newest file when online, saved file when offline
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(V).then(s => s.put(e.request, c))); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || Response.error())));
});
