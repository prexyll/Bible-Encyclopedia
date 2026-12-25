// Offline support when the app is served over https. Bible books are kept after they are first opened.
const V = 'be-v221';
const CORE = ['./', 'index.html', 'fot-live.html', 'icon.svg', 'manifest.webmanifest',
  'css/fonts.css', 'css/fonts/fot-sans-regular.woff2', 'css/fonts/fot-sans-bold.woff2',
  'css/fonts/fot-sans-italic.woff2', 'css/fonts/fot-sans-bolditalic.woff2', 'css/app.css', 'css/themes.css', 'css/teaching.css', 'css/presentation.css', 'css/fot-stage.css', 'css/fot-hymnal.css', 'css/fot-control.css', 'css/word-verses.css', 'css/links-map.css', 'js/word-verses.js', 'css/gospel-harmony.css', 'css/reading-calendar.css', 'css/jesus.css',
  'data/fot-daniel-lesson.js', 'data/fot-gospel-five-things.js', 'data/fot-gospel-roads.js', 'data/fot-gospel-three-standards.js',
  ...['comparative-studies','historical-studies','church-history','bible-history-lessons','bc-ad-lessons','calendar-lessons','fot-english-hymns','teaching-library','books','reading-plan','gospel-harmony','gospel-chronology','history','timeline','places','survey','terms','visuals','lessons','passage-notes','atlas','atlas-hills','atlas-holy','map-study','map-wild','curriculum-lessons','discipleship','jesus-lessons','related-studies','topic-lessons','theology','strongs','xrefs'].map(f => `data/${f}.js`),
  ...['topic-lessons','discipleship','bible-notes','comparative-studies','church-history','bible-history-lessons','bc-ad-lessons','calendar-tools','calendar-lessons','themes','reading-calendar','reading-calendar-view','art','scenes','stories','calendar','core','lesson-view','curriculum','lesson-figures','visual-art','visuals','atlas','timeline','biblestory','dispensations','ceb','map','prophecy','survey','lines','words','bible','theology','study','trail','teaching-reader','teaching','main','presentation','gospel-harmony','fot-hymnal','fot-hymn-slides','fot-private-hymn-slides','fot-hymn-crypto','fot-hymnal-view','fot-hymnal-app','fot-service-schedule','fot-hymn-editor','fot-media','fot-media-player','fot-library-art','fot-library','fot-library-view','fot-control-center','fot-slides','fot-translate','fot-content','fot-hymn-vault','fot-show','fot-bible-search','fot-office','fot-hymn-sheet','jesus-lessons'].map(f => `js/${f}.js`)];
const N = V.slice(4);
// Same ?v= address as index.html, so files the page already downloaded are not downloaded twice.
const PAGE = ['./', 'index.html'], FILES = CORE.filter(f => !PAGE.includes(f)).map(f => /^(js|css|data)\/.*\.(?:css|js)$/.test(f) ? `${f}?v=${N}` : f);
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(V), page = await fetch(new Request('index.html', { cache: 'reload' })), html = await page.clone().text();
  // Right after a release the server can still send the old page. Stop here; the browser tries again on the next visit.
  if (!page.ok || !html.includes(`?v=${N}"`)) throw new Error('index.html is not version ' + N);
  await c.addAll(FILES);
  for (const p of PAGE) await c.put(p, page.clone());
  await self.skipWaiting();
})()));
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
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  const save = async r => { if (r.ok) await (await caches.open(V)).put(e.request, r.clone()); return r; };
  e.respondWith((async () => {
    const c = await caches.open(V), kept = await c.match(e.request, { ignoreSearch: e.request.mode === 'navigate' });
    if (kept) {
      // Saved copy first, so the app opens at once. A new version number replaces the app files.
      // Bible, Strong's and dictionary files have no version number, so refresh those quietly for next time.
      if (!url.search && url.pathname.includes('/data/')) e.waitUntil(fetch(e.request).then(save).catch(() => {}));
      return kept;
    }
    return fetch(e.request).then(save).catch(async () => (await c.match(e.request, { ignoreSearch: true })) || Response.error());
  })());
});

