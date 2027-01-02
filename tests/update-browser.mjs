// Automatic updates, checked in a real Chromium: an older cached release, a browser tab and the installed app.
// Run:  node tests/update-browser.mjs            (Linux without a screen: xvfb-run -a node tests/update-browser.mjs)
// Needs Playwright, the openssl command (the app only updates itself over https) and the git history of this repository.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import https from 'node:https';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { chromium, root, output, copyOf } from './browser-support.mjs';
const { devices } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');

// Releases that are already on readers' devices.
const RELEASED = { v236: 'fe3ae4d', v238: 'db83413', v239: 'd2b9ba4', v240: 'f589232', v241: '2c7a7f1', v242: '9d827f3', v243: '6be0d6b', v244: '09d1096', v245: 'ca66f02', v255: '7945584', v256: '865d613', v257: '1379be2', v258: '63e5151', v259: '7fb22bf', v260: '40fd5a2', v261: '896f3d9', v262: '81737383', v263: 'c5c26ba5', v264: '37211575', v265: 'ec023e54', v266: '24b84f78' };
// Two tests share this file, so that neither is near the runner's time limit:
//   update-browser          every release: from the previous one (the last of RELEASED), then everything after it
//   update-history-browser  readers who stayed away: every older release, and the installed app from v238 onward
const HISTORY = process.env.FOT_UPDATE === 'history';
const PREVIOUS = Object.keys(RELEASED).at(-1), INSTALLED = HISTORY ? 'v238' : PREVIOUS;
const work = fs.mkdtempSync(path.join(os.tmpdir(), 'fot-update-'));
fs.mkdirSync(output, { recursive: true });
const ITEMS = ['index.html', 'fot-live.html', 'sw.js', 'icon.svg', 'manifest.webmanifest', 'offline-manifest.json', 'css', 'data', 'icons', 'js', 'ministry', 'tools/build-offline.mjs'];
const versionOf = dir => +fs.readFileSync(path.join(dir, 'sw.js'), 'utf8').match(/be-v(\d+)/)[1];

// This working copy, and copies of it published as the two following versions.
const now = path.join(work, 'now');
for (const item of ITEMS) fs.cpSync(path.join(root, item), path.join(now, item), { recursive: true });
const N = versionOf(now);
function link(from, to) {
  if (!fs.statSync(from).isDirectory()) return fs.linkSync(from, to);
  fs.mkdirSync(to, { recursive: true });
  for (const name of fs.readdirSync(from)) link(path.join(from, name), path.join(to, name));
}
function publish(from, version, changed = []) {
  const dir = path.join(work, 'v' + version), old = versionOf(from);
  link(from, dir);
  // A changed file is removed first: writing into a linked file would change the earlier release too.
  const edit = (file, pairs) => {
    const at = path.join(dir, file), text = pairs.reduce((s, [a, b]) => s.replaceAll(a, b), fs.readFileSync(at, 'utf8'));
    fs.rmSync(at); fs.writeFileSync(at, text);
  };
  for (const file of ['index.html', 'fot-live.html']) edit(file, [[`?v=${old}"`, `?v=${version}"`]]);
  edit('sw.js', [[`be-v${old}`, `be-v${version}`]]);
  edit('js/main.js', [[`'v${old}'`, `'v${version}'`]]);
  edit('js/study.js', [[`>v${old}<`, `>v${version}<`]]);
  for (const file of changed) { const at = path.join(dir, file), text = fs.readFileSync(at, 'utf8'); fs.rmSync(at); fs.writeFileSync(at, `${text}\n// changed in v${version}\n`); }
  fs.rmSync(path.join(dir, 'offline-manifest.json'));
  execFileSync(process.execPath, [path.join(dir, 'tools/build-offline.mjs')], { stdio: 'ignore' });
  return dir;
}
// release[N] is this working copy; the later ones are the releases that follow it.
const release = { [N]: now };
for (let v = N + 1; v <= N + 6; v++) release[v] = publish(release[v - 1], v);
const next = release[N + 1];
// A bigger release, straight after this one.
const larger = publish(now, N + 7, ['js/timeline.js', 'js/scenes.js', 'js/prophecy.js', 'js/map.js', 'js/ceb.js']);

// ---------- the web server: caches for ten minutes like GitHub Pages; what it serves can be swapped ----------
execFileSync('openssl', ['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-days', '2', '-keyout', path.join(work, 'key.pem'), '-out', path.join(work, 'cert.pem'), '-subj', '/CN=localhost', '-addext', 'subjectAltName=DNS:localhost'], { stdio: 'ignore' });
const cert = fs.readFileSync(path.join(work, 'cert.pem'));
const spki = crypto.createHash('sha256').update(new crypto.X509Certificate(cert).publicKey.export({ type: 'spki', format: 'der' })).digest('base64');
const net = { dir: now, down: false, delay: null, stale: null, hold: null, requests: [] };
const types = { '.js': 'application/javascript', '.css': 'text/css', '.html': 'text/html', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.json': 'application/json', '.webmanifest': 'application/manifest+json' };
const server = https.createServer({ key: fs.readFileSync(path.join(work, 'key.pem')), cert }, (req, res) => {
  const url = new URL(req.url, 'https://localhost');
  if (net.down || (net.lose?.path === url.pathname && net.lose.times-- > 0)) return req.socket.destroy();
  net.requests.push(url.pathname);
  const name = decodeURIComponent(url.pathname).replace(/\/$/, '/index.html');
  // stale: the server still hands out the previous page right after a release.
  const file = path.join(net.stale && name === '/index.html' ? net.stale : net.dir, name);
  const send = () => setTimeout(() => {
    if (!fs.existsSync(file)) { res.statusCode = 404; return res.end(); }
    res.setHeader('Content-Type', types[path.extname(file)] || 'application/octet-stream');
    res.setHeader('Cache-Control', 'max-age=600');
    res.end(fs.readFileSync(file));
  }, net.delay?.(url) || 0);
  // hold: the new version's own request for index.html waits until the test lets it through, so that an install can be
  // made to fail at one exact moment. The page being opened is not held.
  if (net.hold && name === '/index.html' && req.headers['sec-fetch-dest'] !== 'document') net.hold.then(send);
  else send();
});
await new Promise(r => server.listen(0, r));
const base = `https://localhost:${server.address().port}/`, home = base + 'index.html';

const errors = [], results = {};
const step = name => console.log('…', name);
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function until(what, check, ms = 60000) {
  for (const end = Date.now() + ms; ;) {
    const value = await check().catch(() => null);
    if (value) return value;
    if (Date.now() > end) throw new Error('Timed out waiting for ' + what);
    await sleep(200);
  }
}
// Short folder names: with the name of the situation in it, a path in the browser's own cache passed the 260 characters that
// Windows allows, and nothing could be saved for offline use (2027-01-02).
const profiles = [], folder = name => { if (!profiles.includes(name)) profiles.push(name); return 'p' + profiles.indexOf(name); };
async function launch(profile, device = {}) {
  const { defaultBrowserType, ...settings } = device;
  const ctx = await chromium.launchPersistentContext(path.join(work, folder(profile)), {
    channel: 'chromium', headless: false, viewport: { width: 1280, height: 800 }, ...settings,
    args: ['--ignore-certificate-errors-spki-list=' + spki, '--autoplay-policy=no-user-gesture-required'],
  });
  // Counts the loads of each window, and notes every update message and anything that covered the page (up to v259).
  // These run in every document. The browser's blank and "no connection" pages refuse storage and hold no app.
  await ctx.addInitScript(() => { if (/^(about|chrome-error):$/.test(location.protocol)) return; sessionStorage.setItem('test-loads', String(+sessionStorage.getItem('test-loads') + 1)); });
  await ctx.addInitScript(() => { if (/^(about|chrome-error):$/.test(location.protocol)) return; new MutationObserver(() => {
    const main = document.querySelector('script[src^="js/main.js"]'); if (!main) return;
    const from = main.src.split('v=')[1], words = document.querySelector('#offline-chip.offline-update a')?.textContent;
    if (document.getElementById('updating')) localStorage.setItem('test-screen', from);
    const said = JSON.parse(localStorage.getItem('test-said') || '[]');
    if (words && said.at(-1) !== words) localStorage.setItem('test-said', JSON.stringify([...said, words]));
  }).observe(document, { childList: true, subtree: true, attributes: true, characterData: true }); });
  return ctx;
}
// Every time a page is loaded, its address is noted, so reload loops are seen.
function watch(page) {
  if (page.loads) return page;
  page.loads = [];
  page.on('pageerror', e => errors.push(e.stack || e.message));
  page.on('load', () => page.loads.push(page.url()));
  return page;
}
const version = page => page.evaluate(() => +document.querySelector('script[src^="js/main.js"]').src.split('v=')[1]);
const onVersion = (page, v, ms) => until(`version ${v}`, async () => await version(page) === v && await page.evaluate(() => typeof FOTOffline === 'object' && !!FOTOffline), ms);
// When the first saving does not finish in time, the report says how far it came: the workers, the saved files, the last requests.
const saving = page => Promise.race([sleep(5000).then(() => 'no answer from the page'), page.evaluate(async () => {
  const reg = await navigator.serviceWorker.getRegistration(), one = w => w && w.state, caches_ = {};
  for (const name of await caches.keys()) caches_[name] = (await (await caches.open(name)).keys()).length;
  return { controller: one(navigator.serviceWorker.controller), registered: !!reg, installing: one(reg?.installing), waiting: one(reg?.waiting), active: one(reg?.active), caches_, offline: typeof FOTOffline, online: navigator.onLine };
}).catch(e => e.message)]);
const ready = page => until('offline code', () => page.evaluate(() => navigator.serviceWorker.controller && typeof FOTOffline === 'object' && !!FOTOffline)).catch(async e => {
  throw new Error(`${e.message}: ${JSON.stringify(await saving(page))}; requests: ${net.requests.length}, the last: ${net.requests.slice(-12).join(' ')}; open connections: ${await new Promise(ok => server.getConnections((_, n) => ok(n)))}`);
});
const chip = page => page.evaluate(() => { const c = document.getElementById('offline-chip'); return c && !c.hidden ? c.innerText.replace(/\s+/g, ' ').trim() : ''; });
const caches_ = page => page.evaluate(async () => (await caches.keys()).filter(k => k.startsWith('be-')).join());
const screenSeen = page => page.evaluate(() => { const v = +localStorage.getItem('test-screen'); localStorage.removeItem('test-screen'); return v; });
// Everything the update bar said since the last look, and the percentages in it.
const said = page => page.evaluate(() => { const v = JSON.parse(localStorage.getItem('test-said') || '[]'); localStorage.removeItem('test-said'); return v; });
const UPDATE_WORDS = /^Updating Foundation of Truth(?: — \d+%)?\. (?:You can keep using it\.|Please wait…)$|^Updating Foundation of Truth\. Please wait…$/;
const check = page => page.evaluate(() => navigator.serviceWorker.getRegistration().then(r => r.update()).catch(() => {}));
async function open(ctx, hash = '') {
  const page = watch(ctx.pages()[0] || await ctx.newPage());
  await page.goto(home + hash);
  await ready(page);
  return page;
}
// The person scrolls down the About page, with the mouse, and stays there.
async function read(page) {
  await page.evaluate(() => { location.hash = '#/about'; });
  await sleep(500);
  await page.locator('#view').hover();
  await page.mouse.wheel(0, 500);
  await until('the scroll', () => page.evaluate(() => document.querySelector('#view').scrollTop > 40), 5000);
}

// What a church keeps on the device.
const save = page => page.evaluate(async () => {
  const kept = {
    'fot-print-church': JSON.stringify({ name: 'Test Church', pastor: 'Pastor Test', address: '1 Test Street', services: 'Sunday 9 am' }),
    'fot-print-settings': JSON.stringify({ lang: 'tl', paper: 'a4' }),
    'fot-print-presets': JSON.stringify([{ name: 'A4 four up' }]),
    'fot-schedule-v2': JSON.stringify([{ id: 'a', type: 'bible', title: 'John 3:16', b: 43, c: 3, from: 16, to: 16 }]),
    'fot-schedules-v2': JSON.stringify({ 'Sunday morning': [{ id: 'b', type: 'bible', title: 'Psalm 23', b: 19, c: 23, from: 1, to: 6 }] }),
    'be-theme': 'navy', 'be-lang': 'tl', 'be-map-modern': '1',
    // Daily Bible reading (v261): a personal plan with completed chapters.
    'fot-reading': JSON.stringify({ v: 1, mode: 'own', year: 2027, start: '2026-11-02', from: '2026-11-02', done: { 1: [1, 2, 3], 2: [1] }, past: {} }),
  };
  for (const [k, v] of Object.entries(kept)) localStorage.setItem(k, v);
  // A media file and a hymn the person added, as the Presentation desk stores them.
  const db = await new Promise((ok, bad) => { const r = indexedDB.open('fot-media', 1); r.onupgradeneeded = () => r.result.createObjectStore('files'); r.onsuccess = () => ok(r.result); r.onerror = bad; });
  await new Promise((ok, bad) => { const t = db.transaction('files', 'readwrite'); t.objectStore('files').put(new Blob(['a church picture'], { type: 'image/png' }), 'm1'); t.oncomplete = ok; t.onerror = bad; });
  db.close();
  // Since v267: My Songs, and the hymnal activation with its key, which no script can read or copy. The stores of the app itself.
  const store = async (name, place, options, put) => {
    const d = await new Promise((ok, bad) => { const r = indexedDB.open(name, 1); r.onupgradeneeded = () => r.result.createObjectStore(place, options); r.onsuccess = () => ok(r.result); r.onerror = bad; });
    await new Promise((ok, bad) => { const t = d.transaction(place, 'readwrite'); put(t.objectStore(place)); t.oncomplete = ok; t.onerror = bad; });
    d.close();
  };
  const curve = { name: 'ECDH', namedCurve: 'P-256' }, pair = await crypto.subtle.generateKey(curve, false, ['deriveBits']), raw = new Uint8Array(await crypto.subtle.exportKey('raw', pair.publicKey));
  await store('fot-device', 'keep', undefined, s => { s.put({ privateKey: pair.privateKey, raw, made: '2027-01-02' }, 'installation'); s.put({ code: 'A-TEST-PASSWORD', serial: 7 }, 'activation'); });
  await store('fot-my-songs', 'hymns', { keyPath: 'id' }, s => s.put({ id: 'h1', title: 'A song of the church' }));
  return kept;
});
async function stillSaved(page, kept) {
  const found = await page.evaluate(async keys => {
    const db = await new Promise(ok => { const r = indexedDB.open('fot-media', 1); r.onsuccess = () => ok(r.result); });
    const blob = await new Promise(ok => { const r = db.transaction('files').objectStore('files').get('m1'); r.onsuccess = () => ok(r.result); });
    db.close();
    const read = (name, place, keys) => new Promise((ok, bad) => { const r = indexedDB.open(name, 1); r.onerror = bad; r.onsuccess = () => { const t = r.result.transaction(place), asked = keys.map(k => t.objectStore(place).get(k)); t.onerror = bad; t.oncomplete = () => { r.result.close(); ok(asked.map(x => x.result)); }; }; });
    const [mine, activation] = await read('fot-device', 'keep', ['installation', 'activation']), [song] = await read('fot-my-songs', 'hymns', ['h1']);
    // The saved private key still belongs to the saved public key: both sides of one exchange agree.
    const curve = { name: 'ECDH', namedCurve: 'P-256' }, other = await crypto.subtle.generateKey(curve, false, ['deriveBits']), bits = async (key, pub) => new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: pub }, key, 256)).join();
    const key = !mine.privateKey.extractable && await bits(mine.privateKey, other.publicKey) === await bits(other.privateKey, await crypto.subtle.importKey('raw', mine.raw, curve, false, []));
    return { values: Object.fromEntries(keys.map(k => [k, localStorage.getItem(k)])), media: blob && await blob.text(), key, code: activation.code, song: song.title };
  }, Object.keys(kept));
  assert.deepEqual(found, { values: kept, media: 'a church picture', key: true, code: 'A-TEST-PASSWORD', song: 'A song of the church' });
}

async function installedApp(profile, dir) {
  net.dir = dir;
  let ctx = await launch(profile);
  const page = await open(ctx);
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('PWA.install', { manifestId: home, installUrlOrBundleUrl: home });
  await cdp.send('PWA.changeAppUserSettings', { manifestId: home, displayMode: 'standalone' });
  await sleep(1500);
  await ctx.close();
  return async () => {
    ctx = await launch(profile);
    const tab = ctx.pages()[0] || await ctx.newPage(), before = new Set(ctx.pages());
    await (await ctx.newCDPSession(tab)).send('PWA.launch', { manifestId: home });
    const app = watch(await until('the app window', async () => {
      for (const p of ctx.pages()) if (!before.has(p) && await p.evaluate(() => matchMedia('(display-mode: standalone)').matches).catch(() => false)) return p;
    }, 30000));
    return { ctx, app };
  };
}

try {
  // ---------- 1. A release already on the device, opened in a browser tab after the new one is published ----------
  for (const [name, commit] of Object.entries(RELEASED).filter(([n]) => (n !== PREVIOUS) === HISTORY)) {
    step(`browser tab with ${name} saved`);
    net.dir = copyOf(commit);
    let ctx = await launch('tab-' + name), page = await open(ctx);
    const kept = await save(page);
    await ctx.close();
    net.dir = now;
    ctx = await launch('tab-' + name);
    const start = Date.now();
    page = watch(ctx.pages()[0] || await ctx.newPage());
    await page.goto(home);
    await onVersion(page, N, 45000); // nothing was pressed: no Ctrl+Shift+R, no cache clearing
    results[`tab ${name} seconds`] = +((Date.now() - start) / 1000).toFixed(1);
    await until('old files removed', async () => await caches_(page) === `be-v${N}`);
    await stillSaved(page, kept);
    assert.equal(await chip(page), 'Foundation of Truth is up to date. ×');
    await page.screenshot({ path: path.join(output, `update-done-${name}.png`) });
    await sleep(8000);
    assert.equal(page.loads.length, 2, `Expected one reload, saw ${page.loads.length - 1}`);
    await ctx.close();
  }

  // ---------- 2. The same for the installed app, with the whole offline library saved ----------
  step(`installed app with ${INSTALLED} and its offline library saved`);
  const launchApp = await installedApp('app', copyOf(RELEASED[INSTALLED]));
  let { ctx, app } = await launchApp();
  await until('offline ready', () => app.evaluate(() => FOTOffline.state.phase === 'ready'), 180000);
  const kept = await save(app);
  await ctx.close();
  net.dir = now;
  let start = Date.now();
  ({ ctx, app } = await launchApp());
  await onVersion(app, N, 60000);
  results[`installed app ${INSTALLED} seconds`] = +((Date.now() - start) / 1000).toFixed(1);
  await until('offline ready again', () => app.evaluate(() => FOTOffline.state.phase === 'ready'), 120000);
  await stillSaved(app, kept);
  assert.equal(await app.evaluate(() => matchMedia('(display-mode: standalone)').matches), true);

  await ctx.close();
  // ---------- 3. From this version on: every later release is fetched as the app opens ----------
  // Opened the way a person opens it; nothing is touched.
  async function openNewest(open_, from, to, label) {
    net.dir = release[to];
    const before = net.requests.length, start = Date.now(), { ctx: context, page } = await open_();
    await onVersion(page, to);
    results[`${label} v${from} to v${to} seconds`] = +((Date.now() - start) / 1000).toFixed(1);
    assert.notEqual(await screenSeen(page), from, `${label}: something covered v${from} during the update`);
    for (const words of await said(page)) assert.match(words, UPDATE_WORDS);
    await until('message', async () => (await chip(page)).startsWith('Foundation of Truth is up to date.'), 15000);
    assert.equal(await page.locator('#updating').count(), 0);
    await until('old files removed', async () => await caches_(page) === `be-v${to}`);
    // Only what changed was downloaded, so a slow connection is enough.
    const fetched = net.requests.slice(before).filter(u => !/\/(data\/(bible|plus|strongs|webster|tsk)|js\/generated)\//.test(u));
    assert.ok(fetched.length < 30, `${label}: ${fetched.length} files downloaded for one release: ${fetched.join(' ')}`);
    return { ctx: context, page };
  }
  const browser = (profile, device) => async () => {
    const context = await launch(profile, device), page = watch(context.pages()[0] || await context.newPage());
    await page.goto(home);
    return { ctx: context, page };
  };
  const phones = { 'Android phone (emulated)': devices['Pixel 7'], 'iPhone-sized screen (emulated, Chromium)': devices['iPhone 13'] };
  const installed = async () => { const { ctx: context, app: page } = await launchApp(); return { ctx: context, page }; };
  // For the older releases, the app installed with v238 goes on through the later releases too.
  for (const [label, device] of [['desktop browser', {}], ...Object.entries(phones), ['installed app', null]].filter(([, d]) => !HISTORY || d === null)) {
    step(`${label}: three releases one after another, then three missed while closed`);
    const opener = device === null ? installed : browser('consecutive-' + label.replace(/\W+/g, '-'), device);
    let run;
    if (device !== null) { net.dir = now; run = await opener(); await ready(run.page); await save(run.page); await run.ctx.close(); }
    for (const [from, to] of [[N, N + 1], [N + 1, N + 2], [N + 2, N + 3], [N + 3, N + 6]]) {
      run = await openNewest(opener, from, to, label);
      await stillSaved(run.page, kept);
      if (to !== N + 6) { await run.ctx.close(); continue; }
      await sleep(5000);
      assert.equal(await run.page.evaluate(() => +sessionStorage.getItem('test-loads')), 2, `${label}: expected one reload`);
      // ---------- no internet after all those updates ----------
      await run.ctx.close();
      net.down = true;
      run = await opener();
      await onVersion(run.page, N + 6);
      assert.equal(await screenSeen(run.page), 0);
      await run.page.evaluate(() => { location.hash = '#/bible/43/3/16'; });
      if (device === null) await until('John 3:16', () => run.page.evaluate(() => /sanglibutan|For God so loved/.test(document.querySelector('#view').innerText)));
      net.down = false;
      await run.ctx.close();
    }
  }

  if (!HISTORY) { // The rest is about the release being made; it is not run a second time for the older releases.

  step('what the app looks like while it updates');
  for (const [name, device] of [['desktop', {}], ['phone', devices['Pixel 7']]]) {
    net.dir = now;
    let context = await launch('look-' + name, device), page = await open(context);
    await context.close();
    net.dir = next;
    net.delay = url => url.pathname === '/index.html' ? 4000 : 0;
    context = await launch('look-' + name, device);
    page = watch(context.pages()[0] || await context.newPage());
    await page.goto(home);
    await until('the message', async () => UPDATE_WORDS.test((await chip(page)).replace(' ×', '')));
    assert.equal(await page.locator('#updating').count(), 0, 'Something covers the page');
    assert.ok(await page.evaluate(() => document.querySelector('#view').innerText.length > 100), 'The page cannot be read during the update');
    assert.equal(await page.locator('button:visible', { hasText: /update|refresh|reload/i }).count(), 0);
    await page.screenshot({ path: path.join(output, `update-screen-${name}.png`) });
    await onVersion(page, N + 1);
    await until('message', async () => (await chip(page)).startsWith('Foundation of Truth is up to date.'), 15000);
    await page.screenshot({ path: path.join(output, `update-done-${name}-message.png`) });
    net.delay = null;
    await context.close();
  }

  // Opened on a page that loads files of its own: the switch came while they were loading, and Chrome lost it (found while
  // v260 was made). Several times, because it was a matter of milliseconds.
  step('opened on the Timeline, the story and Prophecy: the new version opens there too');
  for (const hash of ['#/time', '#/story', '#/prophecy', '#/time']) {
    net.dir = now;
    const profile = 'opened-on-' + hash.slice(2) + '-' + Math.random().toString(36).slice(2, 6);
    let context = await launch(profile); await open(context); await sleep(3000); await context.close();
    net.dir = next;
    context = await launch(profile);
    const page = watch(context.pages()[0] || await context.newPage());
    await page.goto(home + hash);
    await onVersion(page, N + 1, 15000);
    assert.equal(await page.evaluate(() => location.hash), hash);
    await context.close();
  }

  // ---------- 4. Opening when the update cannot be had ----------
  // The device has this release; a newer one is published while the app is closed.
  // Each case gets its own Chrome profile. A short folder name: with the case's title in it, Chrome's own files passed
  // Windows' 260-character limit and the app could not save itself.
  let cases = 0;
  const closedThenPublished = async (name, publishWith, body, prepare) => {
    step(name);
    net.dir = now; net.down = false; net.delay = null; net.stale = null; net.hold = null;
    const profile = 'closed-' + ++cases;
    let context = await launch(profile), page = await open(context);
    await context.close();
    publishWith();
    context = await launch(profile);
    await prepare?.(context);
    page = watch(context.pages()[0] || await context.newPage());
    await page.goto(home);
    try { await body(page, context); } finally { net.delay = null; net.stale = null; net.hold = null; net.down = false; await context.close(); }
  };
  const usable = async page => {
    assert.equal(await page.locator('#updating').count(), 0, 'Something covers the page');
    await page.evaluate(() => { location.hash = '#/prophecy'; });
    await until('a page of the app', () => page.evaluate(() => document.querySelector('#view').innerText.length > 20));
  };

  await closedThenPublished('slow connection: the saved version is usable at once, the figures are true, and the new one follows', () => {
    // A bigger release: seven app files changed.
    net.dir = larger; net.delay = url => url.pathname === '/index.html' ? 3000 : /\.js$/.test(url.pathname) ? 1500 + 700 * (url.pathname.length % 5) : 0;
  }, async page => {
    const start = Date.now();
    await until('a readable page', () => page.evaluate(() => document.querySelector('#view').innerText.length > 100), 5000);
    results['slow connection: readable after seconds'] = +((Date.now() - start) / 1000).toFixed(1);
    await until('the message', async () => (await chip(page)).startsWith('Updating Foundation of Truth'), 15000);
    assert.equal(await version(page), N);
    await usable(page);
    await onVersion(page, N + 7);
    assert.equal(await screenSeen(page), 0, 'Something covered the page');
    const words = await said(page), figures = words.map(w => +w.match(/(\d+)%/)?.[1]).filter(n => n >= 0);
    for (const w of words) assert.match(w, UPDATE_WORDS);
    assert.ok(figures.length >= 3, 'No progress was shown: ' + words.join(' | '));
    assert.ok(figures.every((n, i) => !i || n >= figures[i - 1]) && figures.at(-1) <= 100, 'The figures went back: ' + figures);
  });

  await closedThenPublished('the connection breaks halfway: nothing that has arrived is downloaded again', () => {
    net.dir = larger; net.delay = url => /\/(timeline|scenes)\.js$/.test(url.pathname) ? 4000 : 0;
  }, async page => {
    await until('the first files', () => page.evaluate(async v => { const c = await caches.open('be-v' + v); return (await c.keys()).some(r => r.url.includes('js/prophecy.js')); }, N + 7), 20000);
    net.down = true; server.closeAllConnections();
    await sleep(6000);
    assert.equal(await version(page), N); await usable(page);
    net.down = false; net.delay = null; net.requests.length = 0;
    await page.reload(); // opened again later
    await onVersion(page, N + 7);
    const again = net.requests.filter(u => /\/(prophecy|map|ceb|main|study)\.js$/.test(u));
    assert.deepEqual(again, [], 'Files that had arrived were downloaded again');
    assert.ok(net.requests.some(u => u.endsWith('/js/timeline.js')));
  });

  await closedThenPublished('no internet while opening', () => { net.dir = next; net.down = true; }, async page => {
    await ready(page);
    await sleep(3000);
    assert.equal(await screenSeen(page), 0);
    assert.equal(await version(page), N);
    await usable(page);
    // The connection returns: the new version arrives by itself. (The page is opened again: it was just used.)
    await page.reload();
    await ready(page);
    net.down = false;
    await page.evaluate(() => dispatchEvent(new Event('online')));
    await onVersion(page, N + 1);
  });

  // The question for a new version was lost, and nobody asked again for half an hour (found in v260, older than that).
  await closedThenPublished('the first question for a new version is lost: the app asks again by itself', () => {
    net.dir = next; net.lose = { path: '/sw.js', times: 3 }; // Chrome itself tries more than once
  }, async page => {
    await until('the lost question', async () => net.lose.times < 3, 10000);
    net.lose.times = Math.min(net.lose.times, 0);
    await onVersion(page, N + 1, 40000);
  });

  await closedThenPublished('the update fails: the last working version stays, and it is tried again', () => { net.dir = next; net.stale = now; }, async page => {
    await ready(page);
    await sleep(4000);
    assert.equal(await version(page), N);
    await usable(page);
    net.stale = null;
    const start = Date.now();
    await page.reload(); // opened again, later: nothing on the page is in use
    await onVersion(page, N + 1, 100000);
    results['opened again after a failed update seconds'] = +((Date.now() - start) / 1000).toFixed(1);
    await sleep(4000);
    assert.equal(await version(page), N + 1);
  });

  // The install is made to fail (the server still sends the old page) while the message is up.
  let letThrough;
  const holdInstall = () => { let release; net.hold = new Promise(ok => { release = ok; }); return () => { net.hold = null; release(); }; };
  await closedThenPublished('the install fails while the message is up: it goes away, and the saved version works', () => {
    net.dir = next; net.stale = now; letThrough = holdInstall();
  }, async page => {
    await until('the message', async () => (await chip(page)).startsWith('Updating Foundation of Truth'), 15000);
    await usable(page);
    letThrough();
    await until('the message to go', async () => !(await chip(page)).startsWith('Updating'), 5000);
    assert.equal(await version(page), N);
    await usable(page);
    // The last working version also still opens with no internet.
    net.down = true;
    await page.reload();
    await ready(page);
    assert.equal(await version(page), N);
    await usable(page);
  });

  await closedThenPublished('too many switches in ten minutes: no reload loop', () => {}, async (page, context) => {
    await ready(page);
    await page.evaluate(() => localStorage.setItem('fot-switches', JSON.stringify(Array.from({ length: 6 }, (_, i) => Date.now() - 100000 + i * 6000))));
    net.dir = next;
    await page.reload();
    await ready(page);
    await sleep(8000);
    assert.equal(await screenSeen(page), 0);
    assert.equal(await version(page), N);
    await usable(page);
  });

  step('a presentation in another window is never interrupted');
  {
    net.dir = now;
    const context = await launch('presenting'), page = await open(context, '#/control');
    const popup = context.waitForEvent('page');
    await page.getByRole('button', { name: 'Open Live Window' }).click();
    const projector = watch(await popup);
    await until('projector connection', () => page.evaluate(() => FOTShow.connected()));
    await until('preview', () => page.evaluate(() => !document.querySelector('.fot-go').disabled));
    await page.locator('.fot-go').click();
    await until('LIVE', () => page.evaluate(() => FOTShow.output() === 'live'));
    await page.evaluate(() => { window.__sameLoad = true; });
    await sleep(3000);
    net.dir = next;
    const second = watch(await context.newPage());
    await second.goto(home);
    await sleep(10000);
    assert.equal(await screenSeen(second), 0, 'Something covered the page during a presentation');
    assert.deepEqual(await page.evaluate(() => ({ same: window.__sameLoad === true, live: FOTShow.output() })), { same: true, live: 'live' });
    assert.equal(await version(second), N);
    await context.close();
  }

  // ---------- 5. A release published while the app is in use ----------
  const scenario = async (name, hash, body) => {
    step(name);
    net.dir = now; net.down = false; net.delay = null; net.stale = null;
    const context = await launch(name.replace(/\W+/g, '-')), page = await open(context, hash);
    await sleep(1500);
    await page.locator('#view').hover();
    await page.mouse.wheel(0, 500);
    await until('the scroll', () => page.evaluate(() => document.querySelector('#view').scrollTop > 40), 5000);
    await page.evaluate(() => { window.__sameLoad = true; });
    try { await body(page, context); } finally { await context.close(); }
  };
  const publishNext = async page => { net.dir = next; await check(page); };
  const waiting = page => until('update waiting', () => page.evaluate(() => FOTOffline.update.phase === 'ready'));
  const untouched = async page => { await sleep(7000); assert.equal(await page.evaluate(() => window.__sameLoad), true, 'Reloaded under the reader'); assert.equal(await version(page), N); };
  // The window is put away (another app in front): stood in for, as every test tab counts as visible.
  const putAway = page => page.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')); });

  await scenario('reading a psalm: left alone, and turning the page does not reload', '#/bible/19/119', async page => {
    await publishNext(page);
    await waiting(page);
    assert.equal(await chip(page), 'Install Offline App about 17 MB ×', 'A waiting update needs no words');
    await untouched(page);
    await page.evaluate(() => { location.hash = '#/bible/19/120'; });
    await untouched(page);
    await page.evaluate(() => { location.hash = '#/time'; });
    await onVersion(page, N + 1, 20000);
    assert.equal(await page.evaluate(() => location.hash), '#/time');
    assert.equal(await page.locator('#back').isVisible(), true, 'The Back button was lost');
  });
  await scenario('reading a psalm: updated while put away, at the same verse', '#/bible/19/119', async page => {
    const place = await page.evaluate(() => document.querySelector('#view').scrollTop);
    await publishNext(page);
    await waiting(page);
    await untouched(page);
    await putAway(page);
    await onVersion(page, N + 1, 20000);
    await until('the same place', async () => Math.abs(await page.evaluate(() => document.querySelector('#view').scrollTop) - place) < 5, 10000);
    await sleep(5000);
    assert.equal(page.loads.length, 2);
  });
  await scenario('printing is never interrupted', '#/about', async page => {
    await page.evaluate(() => dispatchEvent(new Event('beforeprint')));
    await publishNext(page);
    await waiting(page);
    await page.evaluate(() => { location.hash = '#/time'; });
    await putAway(page);
    await untouched(page);
    await page.evaluate(() => { dispatchEvent(new Event('afterprint')); location.hash = '#/prophecy'; });
    await onVersion(page, N + 1, 20000);
  });
  await scenario('Teaching Mode is never interrupted', '#/study/lesson/57', async page => {
    await page.locator('#teach-enter').click();
    await until('teaching', () => page.evaluate(() => Teaching.active));
    await publishNext(page);
    await waiting(page);
    await putAway(page);
    await untouched(page);
    assert.equal(await page.evaluate(() => Teaching.active), true);
    assert.equal(await page.evaluate(() => FOTOffline.apply()), false, 'The lesson was stopped');
    await page.evaluate(async () => { await Teaching.exit(); location.hash = '#/time'; });
    await onVersion(page, N + 1, 20000);
  });
  // The slides in the app's own window, started and closed with their own buttons (owner request 2026-12-30).
  await scenario('a slide presentation is never interrupted, and the update follows its Exit button', '#/study/lesson/57', async page => {
    await page.locator('#present-launch').click();
    const slide = () => page.locator('#presentation-count').innerText(), exit = page.locator('[data-present-close]'), next = page.locator('[data-present-next]');
    await until('the slides', () => next.isEnabled()); await next.click(); await next.click();
    const shown = await slide(); await screenSeen(page);
    await publishNext(page);
    await waiting(page);
    await untouched(page);
    assert.equal(await page.evaluate(() => document.body.classList.contains('presenting')), true); assert.equal(await slide(), shown, 'Another slide');
    assert.equal(await page.evaluate(() => FOTOffline.apply()), false, 'The presentation was stopped');
    assert.equal(await screenSeen(page), 0, 'Something covered the slides');
    await next.click(); assert.notEqual(await slide(), shown, 'The slides still turn');
    await exit.click(); await until('closed', async () => !await page.evaluate(() => document.body.classList.contains('presenting')));
    assert.match(page.url(), /lesson\/57$/);
    await page.evaluate(() => { location.hash = '#/time'; });
    await onVersion(page, N + 1, 20000);
    assert.equal((await page.evaluate(async () => (await navigator.locks.query()).held.filter(l => l.name === 'fot-busy').length)), 0, 'The lock of the presentation stayed');
    await page.evaluate(() => { location.hash = '#/study/lesson/57'; }); await page.locator('#present-launch').click(); await until('the slides again', () => next.isEnabled());
  });
  await scenario('typed words are not thrown away', '#/about', async page => {
    await page.locator('#q').fill('mercy');
    await publishNext(page);
    await waiting(page);
    await putAway(page);
    await untouched(page);
    assert.equal(await page.locator('#q').inputValue(), 'mercy');
  });
  await scenario('a song or video is playing', '#/about', async page => {
    await page.evaluate(() => {
      // Two seconds of silence, repeated.
      const rate = 8000, data = new Uint8Array(44 + rate * 2), view = new DataView(data.buffer);
      data.set(new TextEncoder().encode('RIFF'), 0); view.setUint32(4, data.length - 8, true); data.set(new TextEncoder().encode('WAVEfmt '), 8);
      view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true); view.setUint32(24, rate, true); view.setUint32(28, rate, true); view.setUint16(32, 1, true); view.setUint16(34, 8, true);
      data.set(new TextEncoder().encode('data'), 36); view.setUint32(40, rate * 2, true); data.fill(128, 44);
      const audio = document.createElement('audio'); audio.loop = true; audio.src = URL.createObjectURL(new Blob([data], { type: 'audio/wav' }));
      document.body.append(audio); return audio.play();
    });
    await publishNext(page);
    await waiting(page);
    await page.evaluate(() => { location.hash = '#/prophecy'; });
    await untouched(page);
    assert.equal(await page.evaluate(() => FOTOffline.apply()), false, 'The music was stopped');
    await page.evaluate(() => document.querySelector('audio').pause());
    await page.evaluate(() => { location.hash = '#/time'; });
    await onVersion(page, N + 1, 20000);
  });

  } // !HISTORY

  assert.deepEqual(errors, [], 'Page errors');
  fs.writeFileSync(path.join(output, 'update-results.json'), JSON.stringify(results, null, 2));
  console.log(JSON.stringify(results));
  console.log(HISTORY ? 'PASS every older release, and the installed app from v238, update by themselves; saved data kept'
    : `PASS ${PREVIOUS} updates by itself; later releases are fetched while the app is used on desktop, phone screens and the installed app, one after another; saved data kept; offline, slow, failed and looping cases; presentation, Teaching Mode, Bible reading, printing, typed words and music are not interrupted`);
} catch (error) {
  console.error(error); // before the clean-up, which can fail too while Chrome is still closing
  throw error;
} finally {
  server.closeAllConnections(); server.close();
  try { fs.rmSync(work, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 }); } catch (error) { console.warn('Temporary folder left behind: ' + error.message); }
}
