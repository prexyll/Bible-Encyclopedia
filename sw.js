// Offline support when the app is served over https. This saves the app itself. The large library (Bibles,
// dictionaries, cross references) is downloaded by js/offline.js, or saved as each book is opened.
const V = 'be-v259';
const CORE = ['./', 'index.html', 'fot-live.html', 'icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png', 'manifest.webmanifest', 'offline-manifest.json', 'css/offline.css', 'js/offline.js',
  'css/fonts.css', 'css/fonts/fot-sans-regular.woff2', 'css/fonts/fot-sans-bold.woff2',
  'css/fonts/fot-sans-italic.woff2', 'css/fonts/fot-sans-bolditalic.woff2', 'css/app.css', 'css/themes.css', 'css/teaching.css', 'css/presentation.css', 'css/fot-stage.css', 'css/fot-hymnal.css', 'css/fot-control.css', 'css/word-verses.css', 'css/guide.css', 'js/guide.js', 'css/menus.css', 'js/menus.js', 'js/home.js', 'js/ui-words.js', 'css/links-map.css', 'js/word-verses.js', 'css/gospel-harmony.css', 'css/reading-calendar.css', 'css/jesus.css', 'css/print-studio.css',
  'css/fonts/print-serif-regular.woff2', 'css/fonts/print-serif-bold.woff2', 'css/fonts/print-verse-italic.woff2',
  'data/fot-daniel-lesson.js', 'data/fot-gospel-five-things.js', 'data/fot-gospel-roads.js', 'data/fot-gospel-three-standards.js',
  ...['timeline-people','timeline-books','comparative-studies','historical-studies','church-history','bible-history-lessons','bc-ad-lessons','calendar-lessons','fot-english-hymns','teaching-library','books','reading-plan','gospel-harmony','gospel-chronology','history','timeline','places','survey','terms','visuals','lessons','passage-notes','atlas','atlas-hills','atlas-holy','map-study','map-wild','curriculum-lessons','discipleship','jesus-lessons','related-studies','topic-lessons','encyclopedia-index','encyclopedia-terms','encyclopedia-people','encyclopedia-places','theology','strongs','xrefs','print-tracts','timeline-people.tl','timeline-people.ceb','timeline-books.tl','timeline-books.ceb','topic-lessons.tl','topic-lessons.ceb'].map(f => `data/${f}.js`),
  ...['timeline-people','timeline-books','topic-lessons','discipleship','bible-notes','comparative-studies','church-history','bible-history-lessons','bc-ad-lessons','calendar-tools','calendar-lessons','themes','reading-calendar','reading-calendar-view','art','scenes','stories','calendar','core','lesson-view','curriculum','lesson-figures','visual-art','visuals','atlas','timeline','biblestory','dispensations','ceb','map','prophecy','survey','lines','words','bible','theology','study','trail','teaching-reader','teaching','main','presentation','gospel-harmony','fot-hymnal','fot-hymn-slides','fot-private-hymn-slides','fot-hymn-crypto','fot-hymnal-view','fot-hymnal-app','fot-service-schedule','fot-hymn-editor','fot-media','fot-media-player','fot-library-art','fot-library','fot-library-view','fot-control-center','fot-slides','fot-translate','fot-content','fot-hymn-vault','fot-show','fot-bible-search','fot-office','fot-hymn-sheet','jesus-lessons','encyclopedia','print-art','print-qr','print-layout','print-studio'].map(f => `js/${f}.js`)];
const N = V.slice(4);
// The library has its own cache, so a new version does not download it again. tools/build-offline.mjs lists these folders.
const LIBRARY = 'fot-content', STAGED = 'fot-content-next', CONTENT = /\/(?:data\/(?:bible|plus|strongs|webster|tsk)|js\/generated)\//;
// Same ?v= address as index.html, so files the page already downloaded are not downloaded twice.
const PAGE = ['./', 'index.html'], LIST = 'offline-manifest.json';
const FILES = CORE.filter(f => !PAGE.includes(f) && f !== LIST).map(f => /^(js|css|data)\/.*\.(?:css|js)$/.test(f) ? `${f}?v=${N}` : f);
// Files that did not change are copied from the version already on the device, so an update downloads only what is new.
// That keeps it short on a slow connection. A copy is used only if it matches the new file list byte for byte.
async function reuse(files, listed, into) {
  const earlier = (await caches.keys()).filter(k => /^be-v\d+$/.test(k) && k !== V), missing = [];
  const hashes = new Map(listed.map(([url, , hash]) => [url.split('?')[0], hash]));
  for (const file of files) {
    const path = file.split('?')[0];
    let found = false;
    for (const name of earlier) {
      const kept = await (await caches.open(name)).match(path, { ignoreSearch: true, ignoreVary: true });
      if (!kept) continue;
      let bytes = new Uint8Array(await kept.clone().arrayBuffer());
      // Windows line ends do not change a file (tools/build-offline.mjs).
      if (!/\.(?:png|woff2)$/.test(path) && bytes.includes(13)) bytes = bytes.filter((b, i) => b !== 13 || bytes[i + 1] !== 10);
      const hash = [...new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))].slice(0, 8).map(b => b.toString(16).padStart(2, '0')).join('');
      if (hash !== hashes.get(path)) continue;
      await into.put(file, kept); found = true; break;
    }
    if (!found) missing.push(file);
  }
  return missing;
}
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(V), page = await fetch(new Request('index.html', { cache: 'reload' })), html = await page.clone().text();
  // Right after a release the server can still send the old page. Stop here; the browser tries again on the next visit.
  if (!page.ok || !html.includes(`?v=${N}"`)) throw new Error('index.html is not version ' + N);
  const list = await fetch(new Request(`${LIST}?v=${N}`, { cache: 'reload' }));
  const listed = list.ok && await list.clone().json();
  if (listed?.version !== +N) throw new Error('The offline file list is not version ' + N);
  // Files without a version number are checked with the server, not taken from the browser's ten-minute memory.
  await c.addAll((await reuse(FILES, listed.shell || [], c)).map(f => f.includes('?') ? f : new Request(f, { cache: 'no-cache' })));
  await c.put(`${LIST}?v=${N}`, list);
  for (const p of PAGE) await c.put(p, page.clone());
  // A new version waits until the app says it is safe (js/offline.js), so nothing changes under a presentation.
  // Versions before 221 cannot say that, so they are replaced at once, as before. So is a first install.
  const older = (await caches.keys()).filter(k => /^be-v\d+$/.test(k) && k !== V);
  if (older.every(k => +k.slice(4) < 221)) await self.skipWaiting();
})()));
self.addEventListener('message', e => {
  if (e.data?.type !== 'fot-apply') return;
  e.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    // Never switch while a projector window is open.
    if (windows.some(w => w.url.startsWith(self.registration.scope) && new URL(w.url).pathname.endsWith('/fot-live.html'))) return e.ports[0]?.postMessage('busy');
    await self.skipWaiting();
    e.ports[0]?.postMessage('ok');
  })());
});
self.addEventListener('activate', e => e.waitUntil((async () => {
  const newer = self.registration.installing || self.registration.waiting; // its cache must not be deleted while it fills
  const previous = (await caches.keys()).filter(x => x.startsWith('be-') && x !== V && !(newer && +x.slice(4) > +N)), library = await caches.open(LIBRARY);
  // Library files downloaded for this version while the earlier one was still in use.
  const staged = await caches.open(STAGED);
  for (const request of await staged.keys()) await library.put(request, await staged.match(request));
  await caches.delete(STAGED);
  // Books and dictionaries saved by an earlier version move to the library cache.
  for (const name of previous) {
    const old = await caches.open(name);
    for (const request of await old.keys()) {
      const url = new URL(request.url), key = url.origin + url.pathname;
      if (url.origin !== location.origin || !CONTENT.test(url.pathname) || await library.match(key)) continue;
      const response = await old.match(request); if (response) await library.put(key, response);
    }
    await caches.delete(name);
  }
  // The page says once that it was updated (js/offline.js). A first install has nothing to say.
  if (previous.length) await (await caches.open(V)).put('fot-updated', new Response(''));
  await self.clients.claim();
})()));
async function libraryFile(e, url) {
  const key = url.origin + url.pathname, c = await caches.open(LIBRARY), kept = await c.match(key, { ignoreVary: true });
  const get = async () => { const r = await fetch(e.request); if (r.ok) await c.put(key, r.clone()).catch(() => {}); return r; };
  if (!kept) return get();
  // A file from the offline download is already checked. One saved by opening it is refreshed quietly for next time.
  if (!kept.headers.has('X-FOT-Hash')) e.waitUntil(get().catch(() => {}));
  return kept;
}
async function ministryFile(e) {
  // A saved pack of this very version comes first: nothing is downloaded, or kept, twice (ministry/pack.js).
  const pack = await caches.open('fot-ministry');
  if ((await pack.match('ministry/pack.json'))?.headers.get('X-FOT-Version') === N) {
    const own = await pack.match(e.request, { ignoreSearch: true, ignoreVary: true });
    if (own) return own;
  }
  const c = await caches.open(V), kept = await c.match(e.request);
  if (kept) return kept;
  try {
    const r = await fetch(e.request);
    if (r.ok) { await c.put(e.request, r.clone()).catch(() => {}); return r; }
    return (await pack.match(e.request, { ignoreSearch: true, ignoreVary: true })) || r;
  } catch {
    return (await pack.match(e.request, { ignoreSearch: true, ignoreVary: true })) || Response.error();
  }
}
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  // Never saved here: the private hymnal package, and the offline download's own requests (it checks them first).
  if (url.pathname.includes('/data/private/') || url.searchParams.has('fot-offline')) return;
  if (CONTENT.test(url.pathname)) return e.respondWith(libraryFile(e, url));
  // Children and Youth Ministry: from the server or this version's copy, else from its own optional offline pack.
  if (url.pathname.includes('/ministry/')) return e.respondWith(ministryFile(e));
  const save = async r => { if (r.ok) await (await caches.open(V)).put(e.request, r.clone()); return r; };
  e.respondWith((async () => {
    const c = await caches.open(V), kept = await c.match(e.request, { ignoreSearch: e.request.mode === 'navigate' });
    // Saved copy first, so the app opens at once. A new version number replaces the app files.
    if (kept) return kept;
    return fetch(e.request).then(save).catch(async () => (await c.match(e.request, { ignoreSearch: true })) || Response.error());
  })());
});
