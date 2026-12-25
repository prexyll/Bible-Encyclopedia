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
  // Not used by the app: a catalogue file nothing loads, and the font notes.
  const unused = ['js/fot-media-catalog.js', 'css/fonts/LICENSE.md', 'css/fonts/README.md', 'data/strongs/NOTICE.txt'];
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
  const page = { ok: true, text: async () => `?v=${N}"`, json: async () => ({ version: N }), clone() { return this; } };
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

test('a new version waits until the app says it is safe', async () => {
  const update = worker([`be-v${N - 1 < 220 ? 220 : N - 1}`, `be-v${N}`]);
  if (N > 220) { await update.run('install'); assert.equal(update.skipped(), 0); }
  // Versions before 220 cannot ask, and a first install has nothing to interrupt.
  for (const names of [['be-v219', `be-v${N}`], [`be-v${N}`]]) { const w = worker(names); await w.run('install'); assert.equal(w.skipped(), 1, names.join()); }
});
