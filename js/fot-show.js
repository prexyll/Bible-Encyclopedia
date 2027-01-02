// The operator session: schedule, stored media and the Live output. It lives outside the page,
// so moving around the app keeps the schedule and the connection to the projector window.
const FOTShow = (() => {
  const DRAFT = 'fot-schedule-v2', SAVED = 'fot-schedules-v2', CHANNEL = 'fot-live-v1', ZOOM = 'fot-live-zoom';
  const listeners = new Set();
  const tell = what => listeners.forEach(fn => fn(what));
  const storage = () => { try { return globalThis.localStorage; } catch { return null; } };
  const read = (key, fallback) => { try { return JSON.parse(storage()?.getItem(key)) || fallback; } catch { return fallback; } };
  const write = (key, value) => { try { storage().setItem(key, JSON.stringify(value)); return true; } catch { return false; } };

  // ---------- schedule ----------
  const restore = list => (Array.isArray(list) ? list : []).flatMap(x => { try { return [FOTServiceSchedule.item(x)]; } catch { return []; } });
  let schedule = null;
  const items = () => schedule ||= Object.freeze(restore(read(DRAFT, [])));
  function commit(next) {
    schedule = next;
    const stored = write(DRAFT, next);
    tell('schedule');
    return stored;
  }
  const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const add = item => { const id = newId(); commit(FOTServiceSchedule.insert(items(), { ...item, id })); return id; };
  const update = (id, item) => commit(Object.freeze(items().map(x => x.id === id ? FOTServiceSchedule.item({ ...item, id }) : x)));
  const remove = i => commit(FOTServiceSchedule.remove(items(), i));
  const move = (from, to) => commit(FOTServiceSchedule.move(items(), from, to));
  const savedNames = () => Object.keys(read(SAVED, {})).sort();
  function saveAs(name) {
    const key = String(name || '').trim().slice(0, 80);
    if (!key) throw Error('Type a name for the schedule.');
    const all = read(SAVED, {});
    all[key] = items();
    if (!write(SAVED, all)) throw Error('This browser could not save the schedule. Use Export instead.');
    tell('saved');
    return key;
  }
  function open(name) {
    const list = read(SAVED, {})[name];
    if (!list) throw Error('Saved schedule not found.');
    commit(Object.freeze(restore(list)));
  }
  function forget(name) { const all = read(SAVED, {}); delete all[name]; write(SAVED, all); tell('saved'); }
  const exportText = () => JSON.stringify({ format: 'fot-schedule', version: 2, items: items() }, null, 2);
  function importText(text) {
    let data = null; try { data = JSON.parse(text); } catch { /* said below */ }
    if (data?.format !== 'fot-schedule' || !Array.isArray(data.items) || data.items.length > 500) throw Error('This is not a saved schedule file.');
    const good = restore(data.items);
    if (data.items.length && !good.length) throw Error('Nothing in this file can be used. Your schedule was not changed.');
    commit(Object.freeze(good));
    return good.length;
  }

  // ---------- media files (kept in this browser only; memory if storage is blocked) ----------
  const memory = new Map();
  let database;
  const openDb = () => database ||= new Promise(ok => {
    try {
      const request = indexedDB.open('fot-media', 1);
      request.onupgradeneeded = () => request.result.createObjectStore('files');
      request.onsuccess = () => ok(request.result);
      request.onerror = request.onblocked = () => ok(null);
    } catch { ok(null); }
  });
  const media = {
    async put(blob) {
      const id = 'm' + newId();
      memory.set(id, blob);
      const db = await openDb();
      if (db) await new Promise(ok => { try { const t = db.transaction('files', 'readwrite'); t.objectStore('files').put(blob, id); t.oncomplete = t.onerror = t.onabort = ok; } catch { ok(); } });
      return id;
    },
    async get(id) {
      if (memory.has(id)) return memory.get(id);
      const db = await openDb();
      if (!db) return null;
      return new Promise(ok => { const r = db.transaction('files').objectStore('files').get(id); r.onsuccess = () => ok(r.result || null); r.onerror = () => ok(null); });
    },
  };

  // ---------- Live output ----------
  const live = { screen: 'slide', standby: { kind: 'logo' }, deck: [], index: 0, title: '', alert: null, private: false, zoom: 1, rebuild: null };
  const stored = Number(read(ZOOM, 1));
  if (stored >= .7 && stored <= 1.4) live.zoom = stored;
  let target = null, ready = false, notice = 'Open Live Window before going live.';
  // What the projector window last said it is showing, and when. No recent answer means not connected.
  let shown = null, seen = 0, beat = null, last = 'false idle';
  const file = () => location.protocol === 'file:';
  // A file:// page has no usable origin; the window reference check below still applies.
  const origin = () => file() ? '*' : location.origin;
  const slideNow = () => live.standby ? null : live.deck[live.index] || null;
  const view = () => ({ screen: live.screen, standby: live.standby, slide: slideNow(), alert: live.alert, zoom: live.zoom });
  const connected = () => Boolean(ready && target && !target.closed && Date.now() - seen < 3500);
  // What the projector is presenting, apart from whether it is connected: 'live' a slide is on screen ·
  // 'standby' a standby screen · 'black' blanked · 'idle' nothing, or no projector to show it.
  const output = () => !connected() ? 'idle' : shown?.screen === 'black' ? 'black' : shown?.content === 'slide' ? 'live' : shown?.content === 'standby' ? 'standby' : 'idle';
  const signal = () => connected() + ' ' + output();
  function check() { const now = signal(); if (now !== last) { last = now; tell('live'); } }
  function watch() {
    if (beat || typeof setInterval !== 'function') return;
    beat = setInterval(() => { if (target && !target.closed) send({ action: 'ping' }); check(); }, 1000);
    beat.unref?.();
  }
  function send(message) {
    if (!target || target.closed) return false;
    target.postMessage({ channel: CHANNEL, ...message }, origin());
    return true;
  }
  function changed() {
    if (connected()) send({ action: 'state', state: view() });
    tell('live');
  }
  function status(text) { notice = text; last = signal(); tell('live'); }

  // ---------- the projector's shape ----------
  let screenSize = null, settle = null, revision = 0;
  // How much of the lesson a slide carries, to stay at the same place when the text is divided again.
  const weight = s => (s.body || '').replace(/\s/g, '').length || (s.rows ? s.rows.length - 1 : 1);
  function samePlace(before, index, after) {
    const at = before.slice(0, index).reduce((n, s) => n + weight(s), 0);
    for (let i = 0, sum = 0; i < after.length; i++) if ((sum += weight(after[i])) > at) return i;
    return after.length - 1;
  }
  async function reshape() {
    if (typeof FOTSlides === 'undefined') return;
    const next = FOTSlides.shapeFor(screenSize?.width, screenSize?.height, live.zoom), now = FOTSlides.shape();
    if (next.width === now.width && next.height === now.height) return changed();
    FOTSlides.setShape(next);
    const mine = ++revision, deck = live.deck;
    let rebuilt = null;
    // A deck that cannot be built again (a locked hymnal, a removed photo) stays as it is and is fitted.
    if (live.rebuild && deck.length) try { rebuilt = await live.rebuild(); } catch { rebuilt = null; }
    if (mine !== revision) return;
    if (rebuilt?.length && live.deck === deck) { live.index = samePlace(deck, live.index, rebuilt); live.deck = rebuilt; }
    changed();
    tell('shape');
  }
  // A window being dragged or resized reports many sizes; the text is divided again when it comes to rest.
  function measured({ width, height }) {
    if (!(width > 0 && height > 0) || (screenSize?.width === width && screenSize?.height === height)) return;
    screenSize = { width, height };
    clearTimeout(settle); settle = setTimeout(reshape, 250);
  }
  // Presenting on this device itself (js/phone-show.js): its own screen gives the shape, and null gives the usual one back.
  function fit(size) {
    if (connected()) return;
    if (size) return measured(size);
    screenSize = null; clearTimeout(settle); reshape();
  }
  function zoomBy(step) {
    const zooms = FOTSlides.ZOOMS, at = Math.max(0, zooms.indexOf(live.zoom));
    live.zoom = zooms[Math.max(0, Math.min(zooms.length - 1, at + step))];
    write(ZOOM, live.zoom);
    return reshape();
  }
  if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('message', event => {
    if (event.source !== target || !target || event.data?.channel !== CHANNEL) return;
    if (!file() && event.origin !== location.origin) return;
    if (event.data.action === 'hello') send({ action: 'pair' });
    if (event.data.action === 'ready') { ready = true; seen = Date.now(); status('Live window connected.'); send({ action: 'state', state: view() }); measured(event.data); }
    if (event.data.action === 'shown' && ready) { shown = { screen: event.data.screen, content: event.data.content }; seen = Date.now(); check(); measured(event.data); }
    if (event.data.action === 'zoom' && ready) zoomBy(event.data.step > 0 ? 1 : -1);
    if (event.data.action === 'bye') { ready = false; shown = null; status('Live window closed.'); }
  });
  async function openWindow(mode = 'auto') {
    // The popup must be created synchronously inside the operator's click.
    target = window.open('fot-live.html', 'fot-live', 'width=1280,height=720');
    ready = false; shown = null;
    watch();
    if (!target) return status('Popup blocked. Allow popups for this app and try again.');
    status('Live window opened. Waiting for connection.');
    const handle = target;
    for (const wait of [300, 900, 2000, 4000]) setTimeout(() => { if (handle === target && !ready) send({ action: 'pair' }); }, wait);
    if (mode !== 'single' && 'getScreenDetails' in window) {
      try {
        const details = await window.getScreenDetails();
        const other = details.screens.find(s => s !== details.currentScreen);
        if (other && handle && !handle.closed) { handle.moveTo(other.availLeft, other.availTop); handle.resizeTo(other.availWidth, other.availHeight); }
        else if (mode === 'second') status('No second display found. Move the Live window manually.');
      } catch { status('Screen placement permission unavailable. Move the Live window manually.'); }
    } else if (mode === 'second') status('Automatic placement is not available here. Move the Live window manually.');
  }
  function reconnect() {
    if (!target || target.closed) { ready = false; return status('Live window is closed. Open a new Live window.'); }
    ready = false;
    status('Reconnecting Live window…');
    send({ action: 'pair' });
  }
  function go(deck, index = 0, { title = '', isPrivate = false, rebuild = null } = {}) {
    if (!deck?.length) throw Error('Preview something before going live.');
    Object.assign(live, { deck: deck.slice(), index: Math.max(0, Math.min(index, deck.length - 1)), title, private: isPrivate, standby: null, screen: 'slide', rebuild });
    changed();
  }
  function step(delta) {
    const next = live.index + delta;
    if (live.standby || next < 0 || next >= live.deck.length) return;
    live.index = next; live.screen = 'slide';
    changed();
  }
  function standby(kind, message = '', lang = 'en', background) {
    FOTServiceSchedule.standby(kind, message || (kind === 'custom' ? '' : 'x'));
    live.standby = { kind, message, lang, ...(background ? { background } : {}) }; live.screen = 'slide';
    changed();
  }
  const black = () => { live.screen = live.screen === 'black' ? 'slide' : 'black'; changed(); };
  function setAlert(text, mode = 'fixed', lang = 'en') {
    const value = String(text || '').trim().slice(0, 300);
    if (!value) throw Error('Type the announcement first.');
    live.alert = { text: value, mode: mode === 'scroll' ? 'scroll' : 'fixed', lang };
    changed();
  }
  const clearAlert = () => { live.alert = null; changed(); };
  // Giving up the activation removes the Cebuano words from the projector at once.
  function dropPrivate() {
    if (!live.private) return;
    Object.assign(live, { deck: [], index: 0, title: '', private: false, standby: { kind: 'logo' }, rebuild: null });
    changed();
  }
  const toggleMedia = () => send({ action: 'media' });
  // Heard on every page, so giving up the activation in Hymnal also clears a private slide that is still Live.
  if (typeof FOTHymnVault !== 'undefined') FOTHymnVault.subscribe(reason => { if (reason === 'user' || reason === 'leave') dropPrivate(); });

  return Object.freeze({
    items, add, update, remove, move, saveAs, open, forget, savedNames, exportText, importText, media,
    live, view, openWindow, reconnect, go, step, zoomBy, fit, reshape, samePlace, standby, black, setAlert, clearAlert, dropPrivate, toggleMedia,
    connected, output, notice: () => notice,
    subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
  });
})();
if (typeof module !== 'undefined' && module.exports) module.exports = FOTShow;
