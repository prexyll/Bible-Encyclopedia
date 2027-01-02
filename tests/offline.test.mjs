// Offline use: the file list is complete and current, private files stay out, and sw.js keeps its rules.
// Run: node --test tests/offline.test.mjs   After changing an app or data file: node tools/build-offline.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { build, LIBRARY_DIRS } from '../tools/build-offline.mjs';

const root = new URL('../', import.meta.url);
const read = f => fs.readFileSync(new URL(f, root), 'utf8').replaceAll('\r\n', '\n');
const walk = dir => fs.readdirSync(new URL(dir, root), { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(`${dir}/${e.name}`) : [`${dir}/${e.name}`]);
const list = JSON.parse(read('offline-manifest.json'));
const sw = read('sw.js'), N = +sw.match(/const V = 'be-v(\d+)'/)[1];
const plain = url => url.split('?')[0];

test('offline-manifest.json is current (run node tools/build-offline.mjs)', () => {
  const now = JSON.parse(build());
  assert.equal(list.version, N);
  assert.deepEqual(list.shell, now.shell);
  assert.deepEqual(list.library, now.library);
  // Compression differs a little between machines.
  assert.ok(Math.abs(list.download - now.download) < now.download * .05);
});

test('every public app and data file is on the list', () => {
  const listed = new Set([...list.shell, ...list.library].map(x => plain(x[0])));
  // Not used by the app: a catalogue file nothing loads, the font notes, and the reader of the older hymnal file, which only the Administrator panel uses (v267).
  const unused = ['js/fot-media-catalog.js', 'js/fot-hymn-crypto.js', 'css/fonts/LICENSE.md', 'css/fonts/README.md', 'data/strongs/NOTICE.txt'];
  const missing = ['css', 'data', 'icons', 'js'].flatMap(walk).filter(f => !f.startsWith('data/private/') && !unused.includes(f) && !listed.has(f));
  assert.deepEqual(missing, []);
  for (const page of ['index.html', 'fot-live.html']) {
    for (const m of read(page).matchAll(/(?:src|href)="((?:js|css|data|icons)\/[^"?]+)/g)) assert.ok(listed.has(m[1]), `${page}: ${m[1]}`);
  }
});

test('the three Bibles and all dictionaries are in the library part', () => {
  const names = new Set(list.library.map(x => x[0]));
  for (const edition of ['KJV', 'ADB', 'BUGNA']) for (let b = 1; b <= 66; b++) assert.ok(names.has(`data/bible/${edition}/${b}.js`), `${edition} ${b}`);
  for (const dir of ['plus', 'tsk']) for (let b = 1; b <= 66; b++) assert.ok(names.has(`data/${dir}/${b}.js`), `${dir} ${b}`);
  assert.ok(names.has('data/webster/index.js'));
  assert.ok(names.has('js/generated/dictionary-index.js'));
});

test('nothing private is listed', () => {
  for (const [url] of [...list.shell, ...list.library]) assert.doesNotMatch(url, /private\/|encrypted|\.sqlite|hymnal_review|hymnal_private/i);
});

test('the first page does not load the offline code', () => {
  const html = read('index.html'), first = html.replace(html.match(/<template id="later">[\s\S]*?<\/template>/)[0], '');
  assert.doesNotMatch(first, /offline\.(js|css)|offline-manifest/);
});

// ---------- sw.js in a small stand-in browser ----------
function worker(cacheNames) {
  const on = {};
  let skipped = 0;
  const cache = { match: async () => undefined, put: async () => {}, addAll: async () => {}, keys: async () => [] };
  const caches = { open: async () => cache, keys: async () => cacheNames, delete: async () => true };
  const self = { addEventListener: (type, fn) => { on[type] = fn; }, skipWaiting: async () => { skipped++; }, clients: { claim: async () => {}, matchAll: async () => [] }, registration: { scope: 'https://example.test/app/' } };
  const page = { ok: true, text: async () => `?v=${N}"`, json: async () => ({ version: N, shell: [], library: [] }), clone() { return this; } };
  new Function('self', 'caches', 'fetch', 'Request', 'location', sw)(self, caches, async () => page, class { constructor(u) { this.url = u; } }, { origin: 'https://example.test' });
  const run = async (type, event = {}) => { let wait; on[type]({ ...event, waitUntil: p => { wait = p; } }); await wait; };
  return { on, run, skipped: () => skipped };
}
const asked = (on, url) => { let answered = false; on.fetch({ request: { method: 'GET', url, mode: 'cors' }, respondWith: p => { answered = true; p.catch?.(() => {}); }, waitUntil: () => {} }); return answered; };

test('sw.js never touches the private hymnal package or the download’s own requests', () => {
  const { on } = worker([]);
  assert.equal(asked(on, 'https://example.test/app/data/private/fot-cebuano-encrypted.json'), false);
  assert.equal(asked(on, 'https://example.test/app/data/bible/KJV/1.js?fot-offline=abc'), false);
  assert.equal(asked(on, 'https://example.test/app/data/bible/KJV/1.js'), true);
});

test('sw.js sends the library folders to their own cache', () => {
  const pattern = new Function('return ' + sw.match(/CONTENT = (\/.*\/);/)[1])();
  for (const dir of LIBRARY_DIRS) assert.match(`/app/${dir}/x.js`, pattern);
  for (const [url] of list.shell) assert.doesNotMatch('/app/' + plain(url), pattern);
});

// The service worker with real caches (in memory) and a server that sends the real files of this folder.
const SITE = 'https://example.test/app/';
function device({ names = {}, windows = 1, locks = 1 } = {}) {
  const on = {}, stores = new Map(), asked = [], server = { change: null };
  let skipped = 0;
  const href = r => new URL(typeof r === 'string' ? r : r.url, SITE).href;
  const store = files => { const m = new Map(files); return {
    m, match: async (r, o = {}) => { const h = href(r); return (o.ignoreSearch ? [...m].find(([k]) => k.split('?')[0] === h.split('?')[0])?.[1] : m.get(h))?.clone(); },
    put: async (r, x) => { m.set(href(r), x); }, delete: async r => m.delete(href(r)), keys: async () => [...m.keys()].map(url => ({ url })), matchAll: async () => [...m.values()].map(x => x.clone()) }; };
  for (const [name, files] of Object.entries(names)) stores.set(name, store(files.map(([u, x]) => [href(u), new Response(x)])));
  const caches = { open: async n => { if (!stores.has(n)) stores.set(n, store([])); return stores.get(n); }, has: async n => stores.has(n), keys: async () => [...stores.keys()], delete: async n => stores.delete(n) };
  const self = { addEventListener: (type, fn) => { on[type] = fn; }, skipWaiting: async () => { skipped++; }, clients: { claim: async () => {}, matchAll: async () => Array(windows).fill({}) }, registration: { scope: SITE } };
  const fetch = async request => {
    const path = new URL(href(request)).pathname.replace('/app/', '') || 'index.html';
    asked.push(path);
    return server.change?.(path) || new Response(fs.readFileSync(new URL(path, root)));
  };
  const navigator = { locks: { query: async () => ({ held: Array(locks).fill({ name: 'fot-window-' + N }) }) } };
  // Waits between tries are cut short.
  new Function('self', 'caches', 'fetch', 'Request', 'location', 'navigator', 'setTimeout', 'BroadcastChannel', sw)(self, caches, fetch, class { constructor(u, o) { Object.assign(this, { url: u }, o); } }, { origin: 'https://example.test' }, navigator, fn => setImmediate(fn), undefined);
  const run = async (type, event = {}) => { let wait; on[type]({ ...event, waitUntil: p => { wait = p; } }); await wait; };
  return { run, stores, asked, server, skipped: () => skipped };
}
const OLD = `be-v${Math.max(221, N - 1)}`, NEW = `be-v${N}`;
// Every file of the release before this one, a few of them different.
const before = (changed = [], version = N - 1) => list.shell.map(([url]) => { const path = plain(url) === './' ? 'index.html' : plain(url); return [url.replace(/\?v=\d+/, '?v=' + version), changed.includes(path) ? 'an older text' : fs.readFileSync(new URL(path, root))]; });
const complete = d => d.stores.get(NEW).m.has(`${SITE}offline-manifest.json?v=${N}`);

test('a new version waits until the app says it is safe', async () => {
  const update = device({ names: { [OLD]: before() } });
  await update.run('install'); assert.equal(update.skipped(), 0); assert.ok(complete(update));
  // Versions before 221 cannot ask, and a first install has nothing to interrupt.
  for (const names of [{ 'be-v219': before() }, {}]) { const w = device({ names }); await w.run('install'); assert.equal(w.skipped(), 1); }
});

test('an update downloads the changed files only', async () => {
  const d = device({ names: { [OLD]: before(['js/map.js', 'css/app.css']) } });
  await d.run('install');
  assert.deepEqual(d.asked.sort(), ['css/app.css', 'index.html', 'js/map.js', 'offline-manifest.json']);
  assert.equal(d.stores.get(NEW).m.size, list.shell.length + 1);
});

test('an interrupted update goes on where it stopped', async () => {
  const d = device({ names: { [OLD]: before(['js/map.js', 'css/app.css', 'js/prophecy.js']) } });
  d.server.change = path => { if (path === 'js/prophecy.js') throw new TypeError('no connection'); };
  await assert.rejects(d.run('install'));
  assert.equal(complete(d), false, 'an incomplete version counted as complete');
  assert.ok(d.stores.has(OLD), 'the working version was removed');
  d.server.change = null; d.asked.length = 0;
  await d.run('install');
  assert.deepEqual(d.asked.sort(), ['index.html', 'js/prophecy.js', 'offline-manifest.json'], 'what had arrived was downloaded again');
  assert.ok(complete(d));
});

test('a damaged or wrong file is never accepted', async () => {
  const d = device({ names: { [OLD]: before(['js/map.js']) } });
  let bad = true;
  d.server.change = path => path === 'js/map.js' && bad ? new Response('<html>Please log in to this Wi-Fi</html>') : null;
  await assert.rejects(d.run('install'), /js\/map\.js/);
  assert.equal(complete(d), false); assert.equal(d.skipped(), 0);
  bad = false; await d.run('install'); assert.ok(complete(d));
});

test('the earlier version’s files stay while a window still uses them', async () => {
  const names = () => ({ [OLD]: before(), [NEW]: before([], N) }), tidy = async d => { await d.run('message', { data: { type: 'fot-tidy' } }); return d.stores.has(OLD); };
  const open = device({ names: names() }); await open.run('activate');
  assert.ok(open.stores.has(OLD), 'removed before the new page was open');
  assert.equal(await tidy(device({ names: names(), windows: 2, locks: 1 })), true);
  assert.equal(await tidy(device({ names: names(), windows: 2, locks: 2 })), false);
});
