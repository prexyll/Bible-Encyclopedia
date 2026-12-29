// The optional offline pack of the Children and Youth Ministry. Only for the website and the installed app (a folder
// opened from disk already works offline). It is kept apart from the standard offline download: its own file list
// (ministry/pack.json) and its own storage, so nothing of the ministry comes without being asked for.
// Downloaded once, it keeps itself up to date: js/offline.js calls refresh() when the app opens.
var FOTMinistryPack = globalThis.FOTMinistryPack || (() => { // the file can be asked for twice
  const CACHE = 'fot-ministry', LIBRARY = 'fot-content', KEY = 'fot-ministry', MARK = 'X-FOT-Hash';
  const supported = () => typeof caches !== 'undefined' && location.protocol === 'https:' && !!navigator.serviceWorker;
  const wanted = () => { try { return (localStorage.getItem(KEY) || '').split(',').filter(Boolean); } catch { return []; } };
  const want = list => { try { list.length ? localStorage.setItem(KEY, list.join(',')) : localStorage.removeItem(KEY); } catch {} };
  const address = url => new URL(url.split('?')[0], document.baseURI).href;
  const version = () => +new URL(document.querySelector('link[href^="css/app.css"]').href).search.match(/v=(\d+)/)?.[1];
  const hashOf = async (buffer, url) => {
    let bytes = new Uint8Array(buffer);
    // Line ends are made the same only in text files: a WebP picture may hold the same two bytes anywhere.
    if (/\.(?:js|css|html|svg|json)(?:\?|$)/.test(url) && bytes.includes(13)) bytes = bytes.filter((b, i) => b !== 13 || bytes[i + 1] !== 10); // as tools/build-offline.mjs
    return [...new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))].slice(0, 8).map(b => b.toString(16).padStart(2, '0')).join('');
  };
  // fot-offline: sw.js lets the request go to the server.
  const get = async (url, hash) => {
    const response = await fetch(`${url}${url.includes('?') ? '&' : '?'}fot-offline=${hash}`, { cache: 'no-store', signal: AbortSignal.timeout?.(60000) });
    if (!response.ok) throw new Error(`${url}: ${response.status}`);
    return response;
  };
  async function list() {
    const manifest = await (await get('ministry/pack.json', version())).json();
    if (manifest.version !== version()) throw new Error('The ministry file list is from another version.');
    return manifest;
  }
  // Bible books are shared with the app's library; ministry files have their own storage.
  const cacheFor = url => caches.open(url.startsWith('data/bible/') ? LIBRARY : CACHE);
  async function missing(files) {
    const out = [];
    for (const [url, size, hash] of files) {
      const kept = await (await cacheFor(url)).match(address(url), { ignoreVary: true });
      if (!kept || (kept.headers.get(MARK) !== hash && await hashOf(await kept.arrayBuffer(), url) !== hash)) out.push([url, size, hash]);
    }
    return out;
  }
  // Everything is fetched and checked before anything is replaced: a failed download keeps the last working pack.
  async function fetchAll(files, progress = () => {}) {
    const staged = [];
    let done = 0;
    const total = files.reduce((n, f) => n + f[1], 0);
    for (const [url, size, hash] of files) {
      const response = await get(url, hash), buffer = await response.arrayBuffer();
      if (await hashOf(buffer, url) !== hash) throw new Error(`${url}: the server has another version`);
      staged.push([url, hash, buffer, response.headers.get('content-type') || 'text/javascript']);
      progress(done += size, total);
    }
    for (const [url, hash, buffer, type] of staged)
      await (await cacheFor(url)).put(address(url), new Response(buffer, { headers: { 'Content-Type': type, [MARK]: hash } }));
  }
  const size = files => files.reduce((n, f) => n + f[1], 0);
  async function status(lang) {
    // A saved pack is brought up to date first, so that the page does not ask for what is already on its way.
    if (wanted().includes(lang)) await refresh().catch(() => {});
    const manifest = await list().catch(() => null);
    if (!manifest) return { saved: wanted().includes(lang), known: false };
    const files = manifest.files[lang] || [], left = await missing(files);
    return { saved: !left.length, known: true, total: size(files), left: size(left) };
  }
  async function download(lang, progress) {
    navigator.storage?.persist?.().catch(() => {});
    await fetchAll(await missing((await list()).files[lang]), progress);
    want([...new Set([...wanted(), lang])]);
  }
  // A pack is a language, 'art' for the pictures or 'coloring' for the coloring sheets. Removing one keeps the others. Bible books stay: the app uses them.
  async function remove(lang) {
    const left = wanted().filter(x => x !== lang), cache = await caches.open(CACHE);
    want(left);
    if (!left.length) return caches.delete(CACHE);
    const manifest = await list().catch(() => null);
    if (!manifest) return;
    const keep = new Set(left.flatMap(x => (manifest.files[x] || []).map(f => address(f[0]))));
    for (const request of await cache.keys()) if (!keep.has(request.url)) await cache.delete(request);
  }
  let running = null; // one update at a time: the app's start and the ministry page may both ask
  const refresh = () => running ||= update().finally(() => { running = null; });
  async function update() {
    if (!supported() || !wanted().length || navigator.onLine === false) return false;
    const manifest = await list(), files = new Map(wanted().flatMap(x => manifest.files[x] || []).map(f => [f[0], f]));
    await fetchAll(await missing([...files.values()]));
    return true;
  }
  return Object.freeze({ supported, status, download, remove, refresh });
})();
