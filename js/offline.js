// Install, offline use and safe updates. Loaded after the first page; the first page does not wait for it.
// The file list is offline-manifest.json (tools/build-offline.mjs). Installing is the one step: the large library then
// downloads by itself, in the installed app or when the browser confirms the installation. A plain website visit
// downloads none of it. Every file is checked against its SHA-256 before it counts, and a stopped download continues.
// A new version waits until nothing is being taught, presented or printed; the old one stays complete until then. It
// opens by itself: at once if the page was not touched, else at the next page change, when the window is put away, or
// after a quiet spell (reading() in js/main.js). Nothing is asked of the reader.
const FOTOffline = (() => {
  if (typeof window === 'undefined' || typeof navigator === 'undefined' || !navigator.serviceWorker || typeof location === 'undefined' || location.protocol !== 'https:' || !window.caches) return null;
  const N = +document.currentScript?.src.match(/[?&]v=(\d+)/)?.[1];
  const SHELL = `be-v${N}`, LIBRARY = 'fot-content', STAGED = 'fot-content-next', MARK = 'X-FOT-Hash';
  const WANT = 'fot-offline', HAD = 'fot-offline-ready', INSTALLED = 'fot-installed', HIDE = 'fot-install-hide', BUSY = 'fot-busy';
  // Offline copy. off: not asked for. checking, downloading, ready, failed.
  const state = { phase: 'off', done: 0, total: 0, message: '' };
  let repair = false; // files that were saved before are gone
  let checkAll = false; // the repair button was pressed
  let taken = 0; // another window took the download over: what this one started stops
  // New version. none, installing (app files arriving), downloading (library files), ready (waiting for a safe moment),
  // applying, failed.
  const update = { phase: 'none', done: 0, total: 0, message: '' };
  let size = null; // {download, space} in bytes, from the file list
  let running = false, again = 0, timer = 0, hideTimer = 0, dismissed = '', related = false, accepted = false, registration = null, steps = false, free = null;

  const read = key => { try { return localStorage.getItem(key); } catch { return null; } };
  const write = (key, value) => { try { value === null ? localStorage.removeItem(key) : localStorage.setItem(key, value); } catch {} };
  let updated = false; // this version has just replaced an older one: the reader is told once
  const standalone = () => ['standalone', 'minimal-ui', 'window-controls-overlay'].some(m => matchMedia(`(display-mode: ${m})`).matches) || navigator.standalone === true;
  const wanted = () => read(WANT) === '1';

  // ---------- Checking and downloading ----------
  // Windows line ends do not change a file, so they are left out of the check, as tools/build-offline.mjs does.
  const hashOf = async (url, buffer) => {
    let bytes = new Uint8Array(buffer);
    if (!/\.(?:png|woff2)(?:\?|$)/.test(url) && bytes.includes(13)) bytes = bytes.filter((b, i) => b !== 13 || bytes[i + 1] !== 10);
    return [...new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))].slice(0, 8).map(b => b.toString(16).padStart(2, '0')).join('');
  };
  const copy = (buffer, type, hash) => new Response(buffer, { headers: { 'Content-Type': type || 'application/octet-stream', [MARK]: hash } });
  const find = (cache, url) => cache.match(url, { ignoreVary: true });

  // Is this file already saved and correct? App files are hashed every time; library files were hashed when saved.
  // deep: read a library file again even when it is marked (the repair button).
  async function saved(cache, [url, , hash], library, deep) {
    const kept = await find(cache, url);
    if (!kept) return false;
    const mark = library && kept.headers.get(MARK);
    if (mark && !deep) return mark === hash;
    const buffer = await kept.arrayBuffer();
    if (await hashOf(url, buffer) !== hash) { if (mark === hash) await cache.delete(url); return false; } // damaged: a retry must fetch it
    if (library && mark !== hash) await cache.put(url, copy(buffer, kept.headers.get('content-type'), hash)); // opened earlier: keep it
    return true;
  }
  async function fetchFile(cache, [url, , hash]) {
    // fot-offline: sw.js lets this go to the server, and the hash makes a new address after every change.
    const response = await fetch(`${url}${url.includes('?') ? '&' : '?'}fot-offline=${hash}`, { cache: 'no-store', priority: 'low', signal: AbortSignal.timeout?.(180000) });
    if (!response.ok) throw new Error(`${url}: ${response.status}`);
    const buffer = await response.arrayBuffer();
    if (await hashOf(url, buffer) !== hash) throw new Error(`${url}: the server has another version`);
    await cache.put(url, copy(buffer, response.headers.get('content-type'), hash));
  }
  const pause = ms => new Promise(ok => setTimeout(ok, ms));
  // Fetch a list of [cache, file], four at a time. stillNeeded() is false when this version has been replaced.
  async function download(missing, onFile, stillNeeded) {
    if (!missing.length) return;
    if (navigator.onLine === false) throw new Error('No internet connection. Connect once to finish.');
    navigator.storage?.persist?.().catch(() => {}); // ask the browser not to clear it when space is low
    let next = 0, failed = 0, inARow = 0, stop = null;
    const worker = async () => {
      while (!stop && next < missing.length) {
        const [cache, file] = missing[next++];
        for (let attempt = 1; !stop; attempt++) {
          if (!await stillNeeded()) { stop = new Error('A new version is ready. The download continues after it opens.'); break; }
          try { await fetchFile(cache, file); inARow = 0; onFile(file); break; }
          catch (error) {
            if (error?.name === 'QuotaExceededError') stop = new Error('Not enough free space on this device.');
            else if (navigator.onLine === false) stop = new Error('The internet connection stopped. It continues when you reconnect.');
            else if (attempt < 3) await pause(1000 * attempt * attempt);
            else { failed++; if (++inARow >= 6) stop = new Error('The server cannot be reached. It will try again.'); break; }
          }
        }
      }
    };
    await Promise.all([worker(), worker(), worker(), worker()]);
    if (stop) throw stop;
    if (failed) throw new Error(`${failed} file${failed === 1 ? '' : 's'} could not be downloaded.`);
  }
  // A new version deletes this one's cache. Writing to it again would bring the old one back.
  let replaced = false; // a newer version has taken over while this window stays open
  const current = async () => !replaced && await caches.has(SHELL);
  // One window downloads at a time. It says so every two seconds, and a window that waits shows its progress.
  // A phone can freeze the browser tab that was installing; after 15 silent seconds the app on screen takes over.
  const talk = typeof BroadcastChannel === 'function' ? new BroadcastChannel(WANT) : null;
  let heard = 0, queued = false;
  if (talk) talk.onmessage = e => { heard = Date.now(); if (queued && running && e.data.total) set(state, 'downloading', e.data.done, e.data.total); };
  async function oneAtATime(work) {
    if (!navigator.locks) return work();
    const held = async () => {
      queued = false;
      const say = () => { heard = Date.now(); talk?.postMessage(state.phase === 'downloading' ? { done: state.done, total: state.total } : { total: 0 }); };
      const beat = setInterval(say, 2000); say();
      try { return await work(); } finally { clearInterval(beat); }
    };
    const wait = new AbortController();
    heard = Date.now(); queued = true;
    const watch = setInterval(() => { if (!document.hidden && talk && Date.now() - heard > 15000) wait.abort(); }, 1000);
    try {
      return await navigator.locks.request(WANT, { signal: wait.signal }, () => { clearInterval(watch); return held(); });
    } catch (error) {
      if (!wait.signal.aborted) throw error;
      return await navigator.locks.request(WANT, { steal: true }, held);
    } finally { clearInterval(watch); }
  }

  async function fileList() {
    const list = await (await fetch(`offline-manifest.json?v=${N}`)).json();
    if (list.version !== N) throw new Error('The file list is from another version.');
    // The browser's own records add about a tenth to the files (measured: 58 MB of files use 64 MB).
    size = { download: list.download, space: 1.1 * [...list.shell, ...list.library].reduce((n, f) => n + f[1], 0) };
    return list;
  }
  // Room left for this site, where the browser can tell. null when it cannot.
  async function room() {
    const e = await navigator.storage?.estimate?.().catch(() => null);
    return free = e?.quota ? Math.max(0, e.quota - (e.usage || 0)) : null;
  }
  async function copyLibrary() {
    await navigator.serviceWorker.ready;
    if (!await current()) return;
    const mine = taken, deep = checkAll;
    checkAll = false;
    const list = await fileList(), shell = await caches.open(SHELL), library = await caches.open(LIBRARY);
    const items = [...list.shell.map(f => [shell, f, false]), ...list.library.map(f => [library, f, true])];
    const total = items.reduce((n, x) => n + x[1][1], 0), missing = [];
    let done = 0;
    for (const [cache, file, mark] of items) {
      if (await saved(cache, file, mark, deep)) done += file[1];
      else missing.push([cache, file]);
    }
    // Ready before with this same version, and files are now gone: the device cleared them.
    repair = read(HAD) === String(N) && missing.length > 0;
    if (missing.length) {
      const need = missing.reduce((n, x) => n + x[1][1], 0), left = await room();
      if (left !== null && left < need * 1.1) throw new Error(`Not enough storage: about ${mb(need)} MB is needed and ${mb(left)} MB is free. Free some space, then retry.`);
      set(state, 'downloading', done, total);
      await download(missing, file => set(state, 'downloading', done += file[1], total), async () => mine === taken && await current());
    }
    // Final pass: everything on the list is there. Only now may it say ready.
    for (const [cache, file, mark] of items) {
      const kept = await find(cache, file[0]);
      if (!kept || (mark && kept.headers.get(MARK) !== file[2])) throw new Error('A saved file is missing. Retry the download.');
    }
    const keep = new Set(list.library.map(f => new URL(f[0], document.baseURI).href));
    for (const request of await library.keys()) if (!keep.has(request.url)) await library.delete(request);
    write(HAD, String(N)); repair = false;
    set(state, 'ready', total, total);
  }
  async function run() {
    if (running) return;
    running = true; clearTimeout(timer);
    if (state.phase !== 'ready') set(state, 'checking', state.done, state.total);
    try {
      await oneAtATime(copyLibrary); // a second window waits, then only has to check
      again = 0;
    } catch (error) {
      // Another window of the app took the download over.
      if (error?.name === 'AbortError') { taken++; set(state, 'checking', state.done, state.total); timer = setTimeout(run, 5000); return; }
      const why = error?.name === 'TypeError' ? 'The download could not reach the server.' : error?.message || 'The download stopped.';
      // Say so when this device had everything before: the browser can clear saved files when space runs low.
      set(state, 'failed', state.done, state.total, !repair ? why : `Some saved files were removed from this device. ${/storage|space/i.test(why) ? why : 'Connect to the internet, then tap Repair download.'}`);
      if (navigator.onLine !== false) timer = setTimeout(run, [30000, 120000, 600000, 1800000][Math.min(again++, 3)]);
    } finally { running = false; }
    if (checkAll && state.phase === 'ready') return run(); // the repair button was pressed while a check was running
  }
  const start = () => { write(WANT, '1'); dismissed = ''; return run(); };
  // The button under More → About, for recovery: every saved file is read again, and what is wrong is fetched.
  const repairNow = () => { checkAll = true; if (state.phase === 'ready') set(state, 'checking', state.done, state.total); return start(); };

  // ---------- New versions ----------
  let preparing = false, prepared = null, retryAt = 0;
  // sw.js says how much of the app files has arrived. later: library files it changes, which prepare() downloads after them.
  let first = 0, later = 0;
  if (typeof BroadcastChannel === 'function') new BroadcastChannel('fot-update').onmessage = ({ data }) => {
    if (!(data.version > N) || !navigator.serviceWorker.controller || preparing) return;
    first = data.total; later = wanted() ? data.later : 0;
    set(update, 'installing', data.done, first + later);
  };
  // The library files the waiting version changes are fetched beside the old ones, which stay in use.
  async function prepare(worker) {
    preparing = true;
    try {
      if (wanted()) await oneAtATime(async () => {
        const next = Math.max(0, ...(await caches.keys()).map(k => +(k.match(/^be-v(\d+)$/)?.[1] || 0)).filter(v => v > N));
        const file = next && await (await caches.open(`be-v${next}`)).match(`offline-manifest.json?v=${next}`);
        if (!file) throw new Error('The new version is not complete yet.');
        const list = await file.json(), library = await caches.open(LIBRARY), staged = await caches.open(STAGED), missing = [];
        // Left over from a version that was overtaken: it must not be moved in at the switch.
        const fresh = new Map(list.library.map(f => [new URL(f[0], document.baseURI).href, f[2]]));
        for (const request of await staged.keys()) if ((await staged.match(request)).headers.get(MARK) !== fresh.get(request.url)) await staged.delete(request);
        // Only files already saved here and now changed. Ones never downloaded do not hold the update back.
        for (const f of list.library) if (await find(library, f[0]) && !await saved(library, f, true) && !await saved(staged, f, true)) missing.push([staged, f]);
        const total = missing.reduce((n, x) => n + x[1][1], 0);
        let done = 0;
        // The app files were the first part of the same download, so the figure goes on from there.
        const before = later ? first : 0;
        set(update, 'downloading', before, before + total);
        await download(missing, f => set(update, 'downloading', before + (done += f[1]), before + total), async () => registration.waiting === worker);
      });
      prepared = worker; retryAt = 0;
      set(update, 'ready', update.total, update.total);
    } catch (error) {
      retryAt = Date.now() + 60000;
      set(update, 'failed', 0, 0, error?.message || 'The update could not be downloaded.');
    } finally { preparing = false; }
  }
  const inUse = () => (typeof presenting === 'function' && presenting()) || (typeof holdingHymns === 'function' && holdingHymns());
  // While this window teaches, presents or holds imported hymns, it holds a shared lock that every window can see.
  let release = null, holding = null; // holding: ends when the lock is given back
  function markBusy() {
    if (!navigator.locks) return;
    // release is set before the lock is granted: a second look in between must not ask for another, which nobody gives back.
    if (inUse() && !release) { const over = new Promise(done => { release = done; }); holding = navigator.locks.request(BUSY, { mode: 'shared' }, () => over); }
    else if (!inUse() && release) { release(); release = null; }
  }
  // Chrome can lose the switch when it is asked for while the page is still loading its own files (found in v260: the
  // version waited until the app was closed). So first the page is calm for half a second; ten seconds at most.
  async function calm() {
    for (let quiet = 0, tries = 0; tries < 100; tries++) {
      quiet = document.readyState === 'complete' && !Object.keys(onTheWay).length ? quiet + 1 : 0;
      if (quiet > 5) return true;
      await pause(100);
    }
    return false;
  }
  // Switch to the waiting version. It is never done while something is in use. page: the reader moved from the page at
  // this address to another, which is drawn from the start anyway. Without it, the reader must not be reading or working.
  let asked = Promise.resolve(); // one question at a time
  const apply = page => asked = asked.then(() => change(page)).catch(() => false);
  async function change(page) {
    const worker = registration?.waiting, may = () => !inUse() && !switchedTooOften() && (page || typeof reading !== 'function' || !reading());
    if (!worker || prepared !== worker || !may() || !await calm() || !may()) return false;
    // This window may have stopped presenting or playing just now: give its lock back before looking for others.
    if (release) { markBusy(); await holding; }
    // Unsaved words on the Presentation desk stay, and turning from one text to the next is still reading.
    if (page && (deskWork() || (TEXT_PAGE.test(new URL(page).hash) && TEXT_PAGE.test(location.hash)))) return false;
    if (navigator.locks && (await navigator.locks.query()).held.some(l => l.name === BUSY)) return false;
    // After a page change the page reloads at once, even though the screen was just touched.
    const reload = () => { if (!inUse()) reloadHere(); };
    if (page) navigator.serviceWorker.addEventListener('controllerchange', reload, { once: true });
    const answer = await new Promise(ok => {
      const channel = new MessageChannel();
      channel.port1.onmessage = e => ok(e.data);
      setTimeout(() => ok('silent'), 4000);
      worker.postMessage({ type: 'fot-apply' }, [channel.port2]);
    });
    if (answer === 'ok') set(update, 'applying', 0, 0);
    else {
      navigator.serviceWorker.removeEventListener('controllerchange', reload);
      // Lost all the same: loading the page again lets the switch through. Once only for each version.
      const stuck = 'fot-stuck';
      if (answer === 'silent' && may() && sessionStorage.getItem(stuck) !== String(N)) { sessionStorage.setItem(stuck, String(N)); reloadHere(); }
    }
    return answer === 'ok';
  }
  async function tick() {
    markBusy();
    registration ||= await navigator.serviceWorker.getRegistration();
    const worker = registration?.waiting, controlled = !!navigator.serviceWorker.controller;
    // A newer one still arriving goes first.
    if (registration?.installing && controlled && !preparing) return set(update, 'installing', update.phase === 'installing' ? update.done : 0, update.phase === 'installing' ? update.total : 0);
    if (!worker || !controlled) {
      if (preparing) return;
      prepared = null;
      if (update.phase !== 'none') set(update, 'none', 0, 0);
      return;
    }
    if (preparing) return;
    if (prepared !== worker) { if (Date.now() < retryAt) return; await prepare(worker); } // then switch, with no wait
    await apply();
  }
  const look = () => { tick().catch(() => {}); };
  // Look at once when something happens, not only every two seconds.
  async function watch() {
    registration ||= await navigator.serviceWorker.getRegistration();
    const follow = worker => worker?.addEventListener('statechange', look);
    follow(registration?.installing);
    registration?.addEventListener('updatefound', () => { follow(registration.installing); look(); });
    look();
  }

  // ---------- Installing ----------
  const agent = () => {
    const ua = navigator.userAgent;
    if (/FBAN|FBAV|FB_IAB|Instagram|Line\/|MicroMessenger|; wv\)/.test(ua)) return 'inapp';
    if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return 'ios';
    if (/Android/.test(ua)) return /Firefox\//.test(ua) ? 'firefoxandroid' : 'android';
    if (/Edg\//.test(ua)) return 'edge';
    if (/Firefox\//.test(ua)) return 'other';
    if (/Chrome\/|Chromium\//.test(ua)) return 'chrome';
    return /Macintosh/.test(ua) && /Safari\//.test(ua) ? 'macsafari' : 'other';
  };
  // What happens after the browser's own steps. Nothing more has to be tapped.
  const THEN = 'Open Foundation of Truth from its new icon while you have internet. The download starts by itself; wait for “Offline Ready”.';
  const STEPS = {
    ios: ['Open this page in Safari.', 'Tap the Share button (a square with an arrow pointing up).', 'Tap “Add to Home Screen”. If you see “Open as Web App”, leave it on. Tap Add.', THEN],
    macsafari: ['In Safari, open the File menu (or the Share button).', 'Choose “Add to Dock”, then Add. This needs macOS Sonoma 14 or later.', THEN],
    android: ['Tap the ⋮ menu at the top right.', 'Tap “Add to Home screen”, then “Install”.', THEN],
    firefoxandroid: ['Tap the ⋮ menu.', 'Tap “Install” or “Add to Home screen”.', THEN],
    chrome: ['Click the install icon at the right end of the address bar.', 'Or open the ⋮ menu, then “Cast, save, and share”, then “Install page as app…”.', THEN],
    edge: ['Open the ⋯ menu at the top right.', 'Choose “Apps” (it may be under “More tools”), then “Install this site as an app”.', THEN],
    inapp: ['You are inside another app’s browser, which cannot install.', 'Open this page in Safari (iPhone, iPad) or Chrome (Android), then install from there.'],
    other: ['This browser cannot install the app.', 'To install, use Chrome or Edge, or Safari on iPhone, iPad and Mac. You can still download the content for offline use here.'],
  };
  const installState = () => standalone() ? 'standalone' : installOffer ? 'offer' : related || accepted || read(INSTALLED) === '1' ? 'installed' : 'manual';
  // The one Install button: the browser's own prompt where there is one, and the steps for this device where not.
  async function install() {
    const offer = installOffer;
    if (!offer) { steps = !steps; return box(); }
    offer.prompt();
    const choice = await offer.userChoice;
    installOffer = null; // the browser allows each offer once
    if (choice.outcome !== 'accepted') { steps = true; return show(); }
    accepted = true;
    start(); // the person confirmed the installation: the download needs no second button
    show();
  }

  // ---------- What the reader sees ----------
  const percent = x => x.total ? Math.floor(100 * x.done / x.total) : 0;
  const mb = n => Math.max(1, Math.round(n / 1e6));
  const cost = () => size ? `about ${mb(size.download)} MB to download and ${mb(size.space)} MB of space` : 'a large download';
  const offlineWords = () => state.phase === 'ready' ? 'Offline Ready'
    : state.phase === 'downloading' ? `Downloading — ${percent(state)}%`
    : state.phase === 'checking' ? 'Checking offline content…'
    : state.phase === 'failed' ? 'Download Incomplete'
    : 'Offline content not downloaded';

  const chip = document.createElement('div');
  chip.id = 'offline-chip'; chip.hidden = true; chip.setAttribute('role', 'region'); chip.setAttribute('aria-label', 'Install and offline use');
  chip.innerHTML = '<button type="button" class="offline-install" hidden>Install Offline App</button><span class="offline-size"></span><a href="#/about/install"></a><button type="button" class="offline-x" aria-label="Hide">×</button>';
  const [chipInstall, chipSize, chipLink, chipClose] = chip.children;
  // One tap: the browser's own prompt where there is one. Elsewhere, the steps for this device.
  chipInstall.onclick = () => { if (installOffer) return install(); steps = true; location.hash = '#/about/install'; };
  chipClose.onclick = () => { dismissed = chip.dataset.kind; if (dismissed === 'install') write(HIDE, '1'); chip.hidden = true; };
  // Written only when it changes: box() runs again each time the page changes.
  const put = (node, key, value) => { if (node[key] !== value) node[key] = value; };

  // Where the download button stands in for the automatic start: the installed app (if it has not started), and
  // browsers that cannot say the app was installed. Not Safari: its installed app keeps separate storage.
  const byHand = (how, browser) => how === 'standalone' || how === 'installed' || ['other', 'firefoxandroid'].includes(browser);

  const updateWords = () => update.phase === 'applying' ? 'Updating Foundation of Truth. Please wait…'
    : `Updating Foundation of Truth${update.total ? ` — ${percent(update)}%` : ''}. You can keep using it.`;
  const updating = () => ['installing', 'downloading', 'applying'].includes(update.phase);
  function box() {
    const view = document.getElementById('view'), name = document.body.dataset.view;
    if (name === 'more') {
      const cards = view.querySelector('.cards');
      if (cards && !document.getElementById('offline-card')) cards.insertAdjacentHTML('afterbegin', '<a class="card" id="offline-card" href="#/about/install"><b></b><span>Use Foundation of Truth without internet</span></a>');
      const title = document.querySelector('#offline-card b');
      if (title) put(title, 'textContent', standalone() ? 'Offline use' : 'Install Offline App');
      return;
    }
    if (name !== 'about') return;
    let el = document.getElementById('offline-box');
    if (!el) {
      const version = view.querySelector('.page #fot-version');
      if (!version) return;
      el = document.createElement('section'); el.id = 'offline-box';
      el.innerHTML = '<h2>Install app and offline use</h2>'
        + '<div data-part="install"><p class="offline-state" role="status"></p><p class="hint"></p><ol></ol><button type="button" class="btn main">Install Offline App</button></div>'
        + '<div data-part="copy"><p class="offline-state" role="status"></p><progress max="100" aria-label="Offline download"></progress><p class="hint"></p><button type="button" class="btn"></button></div>'
        + '<div data-part="update" hidden><p class="offline-state"></p><progress max="100" aria-label="Update download"></progress></div>';
      el.querySelector('[data-part=install] button').onclick = install;
      el.querySelector('[data-part=copy] button').onclick = repairNow;
      version.closest('p').after(el);
      if (location.hash === '#/about/install') requestAnimationFrame(() => el.scrollIntoView({ block: 'start' }));
      if (wanted()) run(); // opening this page checks the saved files again
      else Promise.all([fileList(), room()]).then(box, () => {});
    }
    const part = key => el.querySelector(`[data-part=${key}]`);

    const [iState, iNote, iSteps, iButton] = part('install').children, how = installState(), browser = agent();
    const done = how === 'standalone' || how === 'installed';
    put(iState, 'textContent', done ? 'Installed' : how === 'offer' || !['other', 'inapp'].includes(browser) ? 'Install Available' : 'Install not available in this browser');
    put(iNote, 'textContent', how === 'standalone' ? 'You are using the installed app.'
      : how === 'installed' ? 'Open Foundation of Truth from its icon on your desktop or home screen.'
      : ['other', 'inapp'].includes(browser) ? 'The button shows what to do.'
      : `${how === 'offer' ? 'Puts Foundation of Truth on this device with its own icon' : 'This browser installs from its own menu; the button shows the steps'}. Everything for use without internet then downloads by itself: ${cost()}.`);
    const list = !done && steps ? STEPS[browser].map(s => `<li>${s}</li>`).join('') : '';
    if (iSteps.dataset.steps !== list) { iSteps.dataset.steps = list; iSteps.innerHTML = list; }
    put(iSteps, 'hidden', !list);
    put(iButton, 'hidden', done);
    if (iButton.getAttribute('aria-expanded') !== String(!!list)) iButton.setAttribute('aria-expanded', String(!!list));

    const [cState, cBar, cNote, cButton] = part('copy').children, phase = state.phase;
    put(el, 'className', `offline-${phase}`);
    put(cState, 'textContent', offlineWords());
    put(cBar, 'hidden', phase !== 'downloading' && phase !== 'failed');
    cBar.setAttribute('value', percent(state));
    put(cNote, 'textContent', phase === 'ready' ? `All public content is saved and checked on this device (${mb(state.total)} MB). Internet videos and your private hymns are not included.`
      : phase === 'downloading' ? `${mb(state.done)} of ${mb(state.total)} MB saved on this device (${size ? `about ${mb(size.download)} MB to download` : 'compressed while downloading'}). You can keep using the app. If you close it, the download continues next time.`
      : phase === 'failed' ? state.message
      : phase === 'checking' ? 'Making sure every file is saved and correct.'
      : `All Bibles, lessons, maps, drawings, dictionaries and Presentation: ${cost()}. Private Cebuano hymns are never included.`
        + (byHand(how, browser) ? '' : ' It downloads by itself after you install.')
        + (size && free !== null && free < size.space ? ` Warning: only ${mb(free)} MB of storage is free here. Free some space first.` : ''));
    // Recovery only. Before installing, it is offered just where the browser cannot confirm an installation.
    put(cButton, 'hidden', phase === 'checking' || phase === 'downloading' || (phase === 'off' && !byHand(how, browser)));
    put(cButton, 'textContent', phase === 'ready' ? 'Check and repair offline content'
      : phase !== 'failed' ? 'Download offline content' : repair ? 'Repair download' : 'Retry download');

    const box2 = part('update'), [uState, uBar] = box2.children;
    put(uState, 'textContent', updateWords());
    uBar.setAttribute('value', percent(update));
    put(uBar, 'hidden', !updating() || !update.total);
    put(box2, 'hidden', !updating());
  }
  function show() {
    const phase = state.phase;
    let kind = '', words = '';
    // A version that is waiting for a safe moment, or one that will be tried again, needs no words.
    if (updating()) { kind = 'update'; words = updateWords(); }
    else if (updated && phase !== 'downloading' && phase !== 'failed') { kind = 'updated'; words = 'Foundation of Truth is up to date.'; }
    else if (phase === 'downloading' || phase === 'failed' || phase === 'ready') {
      kind = phase;
      words = (phase === 'ready' ? '✓ ' : '') + offlineWords() + (phase === 'downloading' && size ? ` of about ${mb(size.download)} MB` : '');
    }
    else if (phase === 'off' && !['standalone', 'installed'].includes(installState()) && read(HIDE) !== '1') kind = 'install';
    const fresh = chip.dataset.kind !== kind;
    put(chipLink, 'textContent', words);
    put(chipInstall, 'hidden', kind !== 'install');
    put(chipLink, 'hidden', kind === 'install');
    if (kind.startsWith('update')) chipLink.removeAttribute('href'); // a message only: nothing to do
    else if (!chipLink.hasAttribute('href')) chipLink.setAttribute('href', '#/about/install');
    put(chipSize, 'textContent', kind === 'install' && size ? `about ${mb(size.download)} MB` : '');
    chip.dataset.kind = kind;
    chip.className = `offline-${kind}`;
    if (fresh) {
      clearTimeout(hideTimer);
      chip.hidden = !kind || kind === dismissed;
      if (kind === 'ready') hideTimer = setTimeout(() => { chip.hidden = true; }, 6000);
      if (kind === 'updated') hideTimer = setTimeout(() => { updated = false; chip.hidden = true; }, 8000);
    }
    box();
  }
  function set(target, phase, done, total, message = '') {
    const changed = phase !== target.phase || percent(target) !== percent({ done, total }) || message !== target.message;
    Object.assign(target, { phase, done, total, message });
    if (changed) show();
  }

  loadStyle('offline');
  document.getElementById('body').before(chip); // in the layout, under the header: it covers nothing
  new MutationObserver(box).observe(document.getElementById('view'), { childList: true, subtree: true });
  document.addEventListener('fot-install', () => { accepted = false; write(INSTALLED, null); show(); });
  // Installed from the button or from the browser's menu: the download starts.
  addEventListener('appinstalled', () => { accepted = true; write(INSTALLED, '1'); installOffer = null; start(); show(); });
  navigator.getInstalledRelatedApps?.().then(apps => { related = apps.length > 0; show(); }, () => {});
  // A desktop browser can move this very page into the new app window.
  matchMedia('(display-mode: standalone)').addEventListener?.('change', () => { if (standalone()) { write(INSTALLED, '1'); start(); } show(); });
  addEventListener('online', () => { retryAt = 0; if (wanted()) run(); });
  addEventListener('offline', () => { if (state.phase === 'downloading') set(state, 'failed', state.done, state.total, 'The internet connection stopped. It continues when you reconnect.'); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && state.phase === 'failed' && wanted()) run(); });
  setInterval(look, 2000);
  // Putting the window away, or coming back, is a good moment; so is moving to another page.
  document.addEventListener('visibilitychange', look);
  addEventListener('hashchange', e => { apply(e.oldURL).catch(() => {}); });
  let had = !!navigator.serviceWorker.controller; // the first save of the app replaces nothing
  navigator.serviceWorker.addEventListener('controllerchange', () => { replaced = had; had = true; });
  watch().catch(() => {});
  // The files of the version before this one go when every open window has this version (sw.js, tidy).
  const tidy = () => { if (!replaced) navigator.serviceWorker.controller?.postMessage({ type: 'fot-tidy' }); };
  if (navigator.locks) navigator.locks.request(`fot-window-${N}`, { mode: 'shared' }, () => { tidy(); return new Promise(() => {}); }).catch(() => {});
  else tidy();
  // sw.js leaves this note when it replaces an older version.
  caches.open(SHELL).then(async c => { if (await c.delete('fot-updated')) { updated = true; show(); } }).catch(() => {});
  show();
  fileList().then(show, () => {}); // for the size shown beside the button
  // A teacher who saved the ministry pack gets its changes by themselves too (ministry/pack.js).
  if (read('fot-ministry')) fetchScript(`ministry/pack.js?v=${N}`).then(() => FOTMinistryPack.refresh()).catch(() => {});
  // Opened from its icon: download or resume by itself. On iPhone and iPad this is the only place it starts.
  if (standalone()) { write(INSTALLED, '1'); start(); }
  else if (wanted()) run();

  return Object.freeze({ start, install, repair: repairNow, apply: () => apply(), get state() { return { ...state }; }, get update() { return { ...update }; } });
})();
