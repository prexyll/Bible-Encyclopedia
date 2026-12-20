// Offline support when the app is served over https. Bible books are kept after they are first opened.
const V = 'be-v102';
const CORE = ['./', 'index.html', 'icon.svg', 'manifest.webmanifest', 'css/app.css', 'css/themes.css', ...['books', 'history', 'timeline', 'places', 'survey', 'terms', 'lessons', 'passage-notes', 'theology', 'strongs', 'xrefs'].map(f => `data/${f}.js`), ...['themes', 'art', 'scenes', 'stories', 'calendar', 'core', 'timeline', 'biblestory', 'dispensations', 'ceb', 'map', 'prophecy', 'survey', 'lines', 'words', 'bible', 'theology', 'study', 'trail', 'main'].map(f => `js/${f}.js`)];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(CORE)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('be-') && x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  // newest file when online, saved file when offline
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(V).then(s => s.put(e.request, c))); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || Response.error())));
});
