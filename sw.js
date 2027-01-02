// Offline support when the app is served over https. This saves the app itself. The large library (Bibles,
// dictionaries, cross references) is downloaded by js/offline.js, or saved as each book is opened.
const V = 'be-v267';
const CORE = ['./', 'index.html', 'fot-live.html', 'icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png', 'manifest.webmanifest', 'offline-manifest.json', 'css/offline.css', 'js/offline.js',
  'css/fonts.css', 'css/fonts/fot-sans-regular.woff2', 'css/fonts/fot-sans-bold.woff2',
  'css/fonts/fot-sans-italic.woff2', 'css/fonts/fot-sans-bolditalic.woff2', 'css/app.css', 'css/themes.css', 'css/teaching.css', 'css/presentation.css', 'css/phone-show.css', 'css/fot-stage.css', 'css/fot-hymnal.css', 'css/fot-control.css', 'css/word-verses.css', 'css/guide.css', 'js/guide.js', 'css/menus.css', 'js/menus.js', 'js/home.js', 'js/ui-words.js', 'css/links-map.css', 'js/word-verses.js', 'css/gospel-harmony.css', 'css/reading-calendar.css', 'css/jesus.css', 'css/print-studio.css',
  'css/fonts/print-serif-regular.woff2', 'css/fonts/print-serif-bold.woff2', 'css/fonts/print-verse-italic.woff2',
  'data/fot-daniel-lesson.js', 'data/fot-gospel-five-things.js', 'data/fot-gospel-roads.js', 'data/fot-gospel-three-standards.js',
  ...['timeline-people','timeline-books','comparative-studies','historical-studies','church-history','bible-history-lessons','bc-ad-lessons','calendar-lessons','tribes','tribulation','fot-english-hymns','fot-cebuano-locked','teaching-library','books','reading-plan','gospel-harmony','gospel-chronology','history','timeline','places','survey','terms','visuals','lessons','passage-notes','atlas','atlas-hills','atlas-holy','map-study','map-wild','curriculum-lessons','discipleship','jesus-lessons','related-studies','topic-lessons','encyclopedia-index','encyclopedia-terms','encyclopedia-people','encyclopedia-places','theology','strongs','xrefs','print-tracts','print-sets','timeline-people.tl','timeline-people.ceb','timeline-books.tl','timeline-books.ceb','topic-lessons.tl','topic-lessons.ceb'].map(f => `data/${f}.js`),
  ...['timeline-people','timeline-books','timeline-words.tl','timeline-words.ceb','tribes','tribulation','topic-lessons','discipleship','bible-notes','comparative-studies','church-history','bible-history-lessons','bc-ad-lessons','calendar-tools','calendar-lessons','themes','reading-calendar','reading-progress','reading-calendar-view','reading-schedule','art','scenes','stories','calendar','core','lesson-view','curriculum','lesson-figures','visual-art','drawing-art','drawing-pics','visuals','atlas','timeline','biblestory','dispensations','ceb','map','prophecy','survey','lines','words','bible','theology','study','trail','teaching-reader','teaching','main','presentation','gospel-harmony','fot-hymnal','fot-hymn-slides','fot-private-hymn-slides','fot-activation','fot-my-songs','fot-hymnal-view','fot-hymnal-app','fot-service-schedule','fot-hymn-editor','fot-media','fot-media-player','fot-library-art','fot-library','fot-library-view','fot-control-center','fot-slides','fot-translate','fot-content','fot-hymn-vault','fot-show','fot-live','phone-show','fot-bible-search','fot-office','fot-hymn-sheet','jesus-lessons','encyclopedia','print-art','print-qr','print-layout','print-base','print-pages','print-docs','print-handouts','print-booklets','print-cards','print-charts','print-custom','print-studio','print-home'].map(f => `js/${f}.js`)];
const N = V.slice(4);
// The library has its own cache, so a new version does not download it again. tools/build-offline.mjs lists these folders.
const LIBRARY = 'fot-content', STAGED = 'fot-content-next', CONTENT = /\/(?:data\/(?:bible|plus|strongs|webster|tsk)|js\/generated)\//;
// Same ?v= address as index.html, so files the page already downloaded are not downloaded twice.
const PAGE = ['./', 'index.html'], LIST = 'offline-manifest.json';
const FILES = CORE.filter(f => !PAGE.includes(f) && f !== LIST).map(f => /^(js|css|data)\/.*\.(?:css|js)$/.test(f) ? `${f}?v=${N}` : f);
// An update downloads only what is new; files that did not change are copied from the versions already on the device.
// Every file, copied or downloaded, must match the new file list byte for byte before this version may be used. What has
// arrived stays in this version's own cache, so an update that was interrupted goes on where it stopped.
// The first failure is reported when all have stopped.
async function each(list, count, work) {
  let next = 0, failed = null;
  await Promise.all(Array.from({ length: count }, async () => {
    while (!failed && next < list.length) await work(list[next++]).catch(error => { failed = error; });
  }));
  if (failed) throw failed;
}
async function hashOf(url, buffer) {
  let bytes = new Uint8Array(buffer);
  // Windows line ends do not change a file (tools/build-offline.mjs).
  if (!/\.(?:png|woff2)(?:\?|$)/.test(url) && bytes.includes(13)) bytes = bytes.filter((b, i) => b !== 13 || bytes[i + 1] !== 10);
  return [...new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))].slice(0, 8).map(b => b.toString(16).padStart(2, '0')).join('');
}
// Copies what is right already. Returns the rows [address, size, hash] that must be downloaded.
async function reuse(rows, into) {
  const kept = new Map(), missing = []; // path → every saved copy, the ones of this version first, then the newest
  for (const name of (await caches.keys()).filter(k => /^be-v\d+$/.test(k)).sort((a, b) => (b === V) - (a === V) || b.slice(4) - a.slice(4))) {
    const cache = await caches.open(name);
    for (const request of await cache.keys()) { const path = new URL(request.url).pathname; kept.set(path, [...(kept.get(path) || []), [cache, request]]); }
  }
  await each(rows, 6, async row => {
    for (const [cache, request] of kept.get(new URL(row[0], self.registration.scope).pathname) || []) {
      const copy = await cache.match(request, { ignoreVary: true });
      if (!copy || await hashOf(row[0], await copy.clone().arrayBuffer()) !== row[2]) continue;
      if (cache !== into || request.url !== new URL(row[0], self.registration.scope).href) await into.put(row[0], copy);
      return;
    }
    missing.push(row);
  });
  return missing;
}
async function bring([url, , hash], into, arrived) {
  for (let attempt = 1; ; attempt++) {
    let got = 0;
    try {
      // Files without a version number are checked with the server, not taken from the browser's ten-minute memory.
      const response = await fetch(new Request(url, { cache: attempt > 1 ? 'reload' : url.includes('?') ? 'default' : 'no-cache' }), { signal: AbortSignal.timeout?.(180000) });
      if (!response.ok) throw new Error(`${url}: ${response.status}`);
      const parts = [], reader = response.body.getReader();
      for (let part; !(part = await reader.read()).done;) { parts.push(part.value); got += part.value.length; arrived(part.value.length); }
      const body = await new Blob(parts).arrayBuffer();
      if (await hashOf(url, body) !== hash) throw new Error(`${url} is not the file on the list of version ${N}`);
      return await into.put(url, new Response(body, { headers: { 'Content-Type': response.headers.get('content-type') || 'application/octet-stream' } }));
    } catch (error) {
      arrived(-got);
      if (attempt === 3 || error?.name === 'QuotaExceededError') throw error;
      await new Promise(ok => setTimeout(ok, 1000 * attempt));
    }
  }
}
// Library files (Bibles, dictionaries) that this device has and this version changes: js/offline.js downloads them next.
async function changedLibrary(rows) {
  if (!await caches.has(LIBRARY)) return 0;
  const library = await caches.open(LIBRARY), hashes = new Map(rows.map(([url, size, hash]) => [new URL(url, self.registration.scope).href, [size, hash]]));
  const [requests, responses] = [await library.keys(), await library.matchAll()];
  return requests.reduce((sum, request, i) => {
    const mark = responses[i]?.headers.get('X-FOT-Hash'), row = hashes.get(request.url);
    return sum + (mark && row && row[1] !== mark ? row[0] : 0);
  }, 0);
}
// Ministry pages opened before go on working without internet: their unchanged files are kept too.
async function keepMinistry(into) {
  const used = new Set();
  for (const name of (await caches.keys()).filter(k => /^be-v\d+$/.test(k) && k !== V)) for (const request of await (await caches.open(name)).keys()) if (request.url.includes('/ministry/')) used.add(new URL(request.url).pathname);
  if (!used.size) return;
  const pack = await (await fetch(`ministry/pack.json?v=${N}`)).json(), rows = new Map(Object.values(pack.files).flat().map(row => [row[0], row]));
  if (pack.version === +N) await reuse([...rows.values()].filter(row => used.has(new URL(row[0], self.registration.scope).pathname)), into);
}
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(V), page = await fetch(new Request('index.html', { cache: 'reload' })), html = await page.clone().text();
  // Right after a release the server can still send the old page. Stop here; the browser tries again on the next visit.
  if (!page.ok || !html.includes(`?v=${N}"`)) throw new Error('index.html is not version ' + N);
  const list = await fetch(new Request(`${LIST}?v=${N}`, { cache: 'reload' }));
  const listed = list.ok && await list.clone().json();
  if (listed?.version !== +N) throw new Error('The offline file list is not version ' + N);
  const rows = new Map(listed.shell.map(row => [row[0], row])), wanted = FILES.map(f => rows.get(f));
  if (wanted.includes(undefined)) throw new Error('A file is missing from the list of version ' + N);
  const missing = await reuse(wanted, c), total = missing.reduce((sum, row) => sum + row[1], 0), later = await changedLibrary(listed.library);
  const news = typeof BroadcastChannel === 'function' ? new BroadcastChannel('fot-update') : null;
  let done = 0, told = 0;
  const tell = () => { told = Date.now(); news?.postMessage({ version: +N, done, total, later }); };
  tell();
  // Six at a time: on a slow line whole files arrive early, and those are kept if the connection breaks.
  await each(missing.sort((a, b) => a[1] - b[1]), 6, row => bring(row, c, bytes => { done += bytes; if (Date.now() - told > 200) tell(); }));
  tell(); news?.close();
  await keepMinistry(c).catch(() => {});
  // The page and the list go in last: with them this version is complete.
  for (const p of PAGE) await c.put(p, page.clone());
  await c.put(`${LIST}?v=${N}`, list);
  // A new version waits until the app says it is safe (js/offline.js), so nothing changes under a presentation.
  // Versions before 221 cannot say that, so they are replaced at once, as before. So is a first install.
  const older = (await caches.keys()).filter(k => /^be-v\d+$/.test(k) && k !== V);
  if (older.every(k => +k.slice(4) < 221)) await self.skipWaiting();
})()));
// The files of earlier versions go once no window needs them: a page that is still open under the old version keeps
// getting its own files until then, never a mixture of two versions.
async function tidy() {
  // Every window of this version holds this lock (js/offline.js), so the others are older.
  const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
  const mine = navigator.locks ? (await navigator.locks.query()).held.filter(l => l.name === 'fot-window-' + N).length : 1;
  if (windows.length > mine) return;
  for (const name of await caches.keys()) if (/^be-v\d+$/.test(name) && +name.slice(4) < +N) await caches.delete(name);
}
self.addEventListener('message', e => {
  if (e.data?.type === 'fot-tidy') return e.waitUntil(tidy());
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
    // Those of v221 and later stay until the new page is open: tidy(). Older versions were always replaced at once.
    if (!/^be-v\d+$/.test(name) || +name.slice(4) < 221) await caches.delete(name);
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
  const c = await caches.open(V), kept = await c.match(e.request, { ignoreVary: true });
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
  // Never saved here: the older private hymnal package, and the offline download's own requests (it checks them first).
  if (url.pathname.includes('/data/private/') || url.searchParams.has('fot-offline')) return;
  if (CONTENT.test(url.pathname)) return e.respondWith(libraryFile(e, url));
  // Children and Youth Ministry: from the server or this version's copy, else from its own optional offline pack.
  if (url.pathname.includes('/ministry/')) return e.respondWith(ministryFile(e));
  // A window still open under an earlier version gets that version's files.
  const asked = url.searchParams.get('v');
  if (asked && asked !== N && !url.pathname.endsWith(LIST)) return e.respondWith((async () => {
    const own = await caches.has('be-v' + asked) && await (await caches.open('be-v' + asked)).match(e.request, { ignoreVary: true });
    return own || fetch(e.request);
  })());
  const save = async r => { if (r.ok) await (await caches.open(V)).put(e.request, r.clone()); return r; };
  e.respondWith((async () => {
    const c = await caches.open(V), kept = await c.match(e.request, { ignoreSearch: e.request.mode === 'navigate' });
    // Saved copy first, so the app opens at once. A new version number replaces the app files.
    if (kept) return kept;
    return fetch(e.request).then(save).catch(async () => (await c.match(e.request, { ignoreSearch: true })) || Response.error());
  })());
});
