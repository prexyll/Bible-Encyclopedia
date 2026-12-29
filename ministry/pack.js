// The optional offline packs of the Children and Youth Ministry. Only for the website and the installed app (a folder
// opened from disk already works offline). They are kept apart from the standard offline download: their own file list
// (ministry/pack.json) and their own storage, so nothing of the ministry comes without being asked for.
// A pack is one age group in one language ('en.LE'), or 'art' for the pictures. What packs have in common is kept once.
// Once saved, a pack keeps itself up to date: js/offline.js calls refresh() when the app opens.
var FOTMinistryPack = globalThis.FOTMinistryPack || (() => { // the file can be asked for twice
  const CACHE = 'fot-ministry', NEXT = 'fot-ministry-next', LIBRARY = 'fot-content', KEY = 'fot-ministry', LIST = 'ministry/pack.json';
  const MARK = 'X-FOT-Hash', MADE = 'X-FOT-Version'; // sw.js reads MADE on the kept list
  const supported = () => typeof caches !== 'undefined' && location.protocol === 'https:' && !!navigator.serviceWorker;
  // The packs asked for on this device. One whose download has not finished yet ends in ~.
  const asked = () => { try { return (localStorage.getItem(KEY) || '').split(',').filter(Boolean); } catch { return []; } };
  const ask = list => { try { list.length ? localStorage.setItem(KEY, list.join(',')) : localStorage.removeItem(KEY); } catch {} };
  const bare = id => id.replace('~', ''), saved = () => asked().filter(x => !x.endsWith('~'));
  const mark = (ids, end) => ask([...asked().filter(x => !ids.includes(bare(x))), ...ids.map(id => id + end)]);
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
  // The list on the server, or without internet the one kept with the saved packs.
  async function list(kept) {
    const response = await get(LIST, version()).catch(async error => (kept && await (await caches.open(CACHE)).match(address(LIST))) || Promise.reject(error));
    const manifest = await response.json();
    if (manifest.version !== version()) throw new Error('The ministry file list is from another version.');
    return manifest;
  }
  // The files of these packs, each once: 'en.LE' is made of the parts app, en and en.LE.
  function filesOf(manifest, ids) {
    const files = new Map();
    for (const id of ids) for (const part of ['app', id.split('.')[0], id]) for (const file of manifest.files[part] || []) files.set(file[0].split('?')[0], file);
    return [...files.values()];
  }
  // Bible books are shared with the app's library; ministry files have their own storage.
  const cacheFor = url => url.startsWith('data/bible/') ? LIBRARY : CACHE;
  async function missing(files) {
    const open = { [CACHE]: await caches.open(CACHE), [LIBRARY]: await caches.open(LIBRARY) }, out = [];
    for (let i = 0; i < files.length; i += 20) out.push(...(await Promise.all(files.slice(i, i + 20).map(async file => {
      const kept = await open[cacheFor(file[0])].match(address(file[0]), { ignoreVary: true });
      return kept && (kept.headers.get(MARK) === file[2] || await hashOf(await kept.arrayBuffer(), file[0]) === file[2]) ? null : file;
    }))).filter(Boolean));
    return out;
  }
  const sum = (files, n) => files.reduce((total, f) => total + (f[n] ?? f[1]), 0);
  const waiting = async () => { if (!await caches.has(NEXT)) return new Map(); const next = await caches.open(NEXT); return new Map(await Promise.all((await next.keys()).map(async r => [r.url, (await next.match(r)).headers.get(MARK)]))); };

  // Each file is checked and put aside as it arrives, so little memory is used and an interrupted download goes on where
  // it stopped, also after the app was closed. Only when all are there do they take the place of the old ones: until
  // then the last working pack stays. Files that did not change are not downloaded.
  async function bring(manifest, ids, progress = () => {}) {
    const all = filesOf(manifest, ids), files = await missing(all), next = await caches.open(NEXT), there = await waiting();
    const staged = file => there.get(address(file[0])) === file[2], left = files.filter(file => !staged(file));
    const total = sum(files, 3);
    let done = total - sum(left, 3), failed = null;
    if (total) progress(done, total);
    const one = async ([url, , hash, size]) => {
      for (let again = 1; ; again++) {
        try {
          const response = await get(url, hash), buffer = await response.arrayBuffer();
          if (await hashOf(buffer, url) !== hash) throw new Error(`${url}: the server has another version`);
          await next.put(address(url), new Response(buffer, { headers: { 'Content-Type': response.headers.get('content-type') || 'text/javascript', [MARK]: hash } }));
          return progress(done += size, total);
        } catch (error) {
          if (again === 3 || failed || navigator.onLine === false) throw error;
          await new Promise(r => setTimeout(r, again * 500));
        }
      }
    };
    // Three at a time. After a failure the others finish the file they are on, and what came is kept.
    await Promise.all([1, 2, 3].map(async () => { while (left.length && !failed) await one(left.shift()).catch(error => { failed ||= error; }); }));
    if (failed) throw failed;
    for (const [url] of files) {
      await (await caches.open(cacheFor(url))).put(address(url), await next.match(address(url)));
      await next.delete(address(url));
    }
    await keepOnly(manifest, ids);
    // The list is kept too, for use without internet.
    await (await caches.open(CACHE)).put(address(LIST), new Response(JSON.stringify(manifest), { headers: { 'Content-Type': 'application/json', [MADE]: `${manifest.version}` } }));
  }
  // What no saved pack uses any more is removed.
  async function keepOnly(manifest, ids) {
    const cache = await caches.open(CACHE), keep = new Set([LIST, ...filesOf(manifest, ids).map(f => f[0])].map(address));
    for (const request of await cache.keys()) if (!keep.has(request.url)) await cache.delete(request);
  }
  const unfinished = () => asked().filter(x => x.endsWith('~')).map(bare);
  const tidy = () => unfinished().length || caches.delete(NEXT);

  // One change at a time, in every window.
  let last = Promise.resolve(), downloading = 0, updating = null;
  const alone = work => last = last.catch(() => {}).then(() => navigator.locks ? navigator.locks.request('fot-ministry-pack', work) : work());

  // How these packs stand: saved is true when every file of them is on the device; left is what is still to download, and
  // begun is true when a download of one of them was started and has not finished.
  // of(ids) answers the same for some of them without looking again.
  async function status(packs) {
    const ids = [packs].flat();
    // A saved pack is brought up to date first, so that the page does not ask for what is already on its way.
    if (!downloading && ids.some(id => saved().includes(id))) await update().catch(() => {});
    const manifest = await list(true).catch(() => null);
    if (!manifest) return { known: false, saved: ids.every(id => saved().includes(id)), of: some => ({ saved: some.every(id => saved().includes(id)), left: 0, begun: false }) };
    const out = new Set((await missing(filesOf(manifest, ids))).map(f => f[0])), there = await waiting();
    const of = some => {
      const files = filesOf(manifest, some), away = files.filter(f => out.has(f[0]));
      return { saved: !away.length && some.every(id => saved().includes(id)), begun: some.some(id => unfinished().includes(id)), total: sum(files, 3), stored: sum(files, 1), left: sum(away.filter(f => there.get(address(f[0])) !== f[2]), 3) };
    };
    return { known: true, ...of(ids), of };
  }
  function download(packs, progress) {
    const ids = [packs].flat();
    navigator.storage?.persist?.().catch(() => {});
    if (ids.some(id => !saved().includes(id))) mark(ids.filter(id => !saved().includes(id)), '~');
    // The packs already saved are brought to the same version in the same step, so that no two versions mix.
    downloading++;
    return alone(async () => {
      await bring(await list(), [...new Set([...saved(), ...ids])], progress);
      // Not one that was taken off again while it was on its way.
      mark(ids.filter(id => asked().some(x => bare(x) === id)), '');
      await tidy();
    }).finally(() => { downloading--; });
  }
  // Removing a pack keeps the others. Bible books stay: the app uses them.
  function remove(packs) {
    const ids = [packs].flat();
    ask(asked().filter(x => !ids.includes(bare(x))));
    return alone(async () => {
      if (!asked().length) return Promise.all([caches.delete(CACHE), caches.delete(NEXT)]);
      const manifest = await list(true).catch(() => null);
      if (manifest) await keepOnly(manifest, saved());
      await tidy();
    });
  }
  // Saved packs: only the files that changed.
  const update = () => updating ||= alone(async () => {
    if (!supported() || !saved().length || navigator.onLine === false) return false;
    await bring(await list(), saved());
    await tidy(); // nothing stays aside once nothing is unfinished
    return true;
  }).finally(() => { updating = null; });
  // When the app opens: update, then go on with a download that was interrupted.
  async function refresh() {
    const done = await update(), rest = unfinished();
    if (!rest.length || !supported() || navigator.onLine === false) return done;
    await download(rest);
    return true;
  }
  return Object.freeze({ supported, status, download, remove, refresh });
})();
