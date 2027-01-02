// Offline use and installation, checked in a real Chromium with an installed app window.
// Run:  node tests/offline-browser.mjs            (Linux without a screen: xvfb-run -a node tests/offline-browser.mjs)
// Needs Playwright and the openssl command (for a throw-away local certificate; the app only installs over https).
// Optional: PLAYWRIGHT_MODULE, VERIFY_OUTPUT (screenshots and results).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import https from 'node:https';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { chromium, root, output } from './browser-support.mjs';
import { lockedHymnal, keptWords, ASSET } from './hymnal-support.mjs';

const work = fs.mkdtempSync(path.join(os.tmpdir(), 'fot-offline-'));
const site = path.join(work, 'site');
fs.mkdirSync(output, { recursive: true });
// A copy of the app, so that a new version can be published during the test.
for (const item of ['index.html', 'fot-live.html', 'sw.js', 'icon.svg', 'manifest.webmanifest', 'offline-manifest.json', 'css', 'data', 'icons', 'js', 'ministry', 'tools/build-offline.mjs']) fs.cpSync(path.join(root, item), path.join(site, item), { recursive: true });
const version = +fs.readFileSync(path.join(site, 'sw.js'), 'utf8').match(/be-v(\d+)/)[1];
const list = JSON.parse(fs.readFileSync(path.join(site, 'offline-manifest.json'), 'utf8'));

// ---------- the web server, with switches for "no internet" and "failing files" ----------
execFileSync('openssl', ['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-days', '2', '-keyout', path.join(work, 'key.pem'), '-out', path.join(work, 'cert.pem'), '-subj', '/CN=localhost', '-addext', 'subjectAltName=DNS:localhost'], { stdio: 'ignore' });
const cert = fs.readFileSync(path.join(work, 'cert.pem'));
const spki = crypto.createHash('sha256').update(new crypto.X509Certificate(cert).publicKey.export({ type: 'spki', format: 'der' })).digest('base64');
const net = { down: false, fail: null, delay: 0, requests: [] };
const types = { '.js': 'application/javascript', '.css': 'text/css', '.html': 'text/html', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.json': 'application/json', '.webmanifest': 'application/manifest+json' };
const server = https.createServer({ key: fs.readFileSync(path.join(work, 'key.pem')), cert }, (req, res) => {
  const url = new URL(req.url, 'https://localhost');
  if (net.down) return req.socket.destroy();
  net.requests.push(url.pathname + url.search);
  if (net.fail?.(url)) { res.statusCode = 503; return res.end(); }
  const file = path.join(site, decodeURIComponent(url.pathname).replace(/\/$/, '/index.html'));
  setTimeout(() => {
    if (!file.startsWith(site) || !fs.existsSync(file)) { res.statusCode = 404; return res.end(); }
    res.setHeader('Content-Type', types[path.extname(file)] || 'application/octet-stream');
    res.setHeader('Cache-Control', 'max-age=600');
    res.end(fs.readFileSync(file));
  }, net.delay);
});
await new Promise(r => server.listen(0, r));
const base = `https://localhost:${server.address().port}/`, home = base + 'index.html';

const errors = [], results = {};
const step = name => console.log('…', name);
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function until(what, check, ms = 90000) {
  for (const end = Date.now() + ms; ;) {
    const value = await check().catch(() => null);
    if (value) return value;
    if (Date.now() > end) throw new Error('Timed out waiting for ' + what);
    await sleep(250);
  }
}
const launch = (profile, options = {}) => chromium.launchPersistentContext(path.join(work, profile), {
  channel: 'chromium', headless: false, viewport: { width: 1280, height: 800 },
  args: ['--ignore-certificate-errors-spki-list=' + spki], ...options,
});
const watch = page => { page.on('pageerror', e => errors.push(e.stack || e.message)); return page; };
const state = page => page.evaluate(() => typeof FOTOffline === 'object' && FOTOffline ? FOTOffline.state : null);
const phase = (page, wanted, ms) => until(`offline ${wanted}`, async () => { const s = await state(page); return s?.phase === wanted && s; }, ms);
const open = async (ctx, hash = '') => {
  const page = watch(ctx.pages()[0] || await ctx.newPage());
  await page.goto(home + hash);
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => 1));
  await until('offline code', () => page.evaluate(() => typeof FOTOffline === 'object' && !!FOTOffline));
  return page;
};
const go = async (page, hash) => { await page.evaluate(h => { location.hash = h; }, hash); await sleep(150); };
const box = (page, part) => page.locator(`#offline-box [data-part=${part}]`);
const text = locator => locator.innerText().then(t => t.replace(/\s+/g, ' '));
// The installed app, opened the way its icon opens it.
async function launchApp(ctx) {
  const tab = ctx.pages()[0] || await ctx.newPage();
  const cdp = await ctx.newCDPSession(tab), before = new Set(ctx.pages());
  await cdp.send('PWA.launch', { manifestId: home });
  return watch(await until('the app window', async () => {
    for (const p of ctx.pages()) if (!before.has(p) && await p.evaluate(() => matchMedia('(display-mode: standalone)').matches).catch(() => false)) return p;
  }, 30000));
}
const libraryRequests = from => net.requests.slice(from).filter(u => /fot-offline=/.test(u) && /\/(data\/(bible|plus|strongs|webster|tsk)|js\/generated)\//.test(u));

// Everything a reader can open, read from the saved files. Nothing here was opened while online.
async function readEverything(page) {
  await page.evaluate(() => loadLater(Object.keys(LATER)));
  return page.evaluate(async () => {
    const out = { verses: {}, plus: 0, tsk: 0, strongs: 0, webster: 0 };
    for (const ed of ['KJV', 'ADB', 'BUGNA']) {
      out.verses[ed] = 0;
      for (const book of BIBLE_BOOKS) {
        const chapters = await loadBook(ed, book.id);
        if (chapters.length !== book.counts.length || chapters.some(c => !c.length)) throw new Error(`${ed} ${book.id} is incomplete`);
        out.verses[ed] += chapters.reduce((n, c) => n + c.length, 0);
      }
    }
    for (let b = 1; b <= 66; b++) { if ((await loadPlus(b)).length) out.plus++; if (Object.keys((await loadTsk(b)).out).length) out.tsk++; }
    for (const [letter, max] of [['H', 8674], ['G', 5624]]) for (let i = 1; i <= max; i += 500) { if ((await strongEntry(letter + i))?.word) out.strongs++; }
    const index = await loadWords('webster', 'index');
    for (let i = 0; i < index.length; i++) if ((await loadWords('webster', i)).length) out.webster++;
    return Object.assign(out, {
      websterFiles: index.length, dictionary: (await loadDictionaryIndex()).length,
      lessons: LESSONS.length, theology: THEO_CATS.reduce((n, c) => n + c[3], 0), jesus: JESUS_LESSONS.length,
      discipleship: DISCIPLESHIP.steps.length, notes: PASSAGE_NOTES.length, drawings: FOT_VISUALS.length,
    });
  });
}
const BROKEN = /could not (be )?(load|open)|could not load|Loading…|Dictionary index unavailable|Open it once while you are online/i;
const PAGES = ['#/home', '#/time', '#/bible/19/117', '#/bible/66/22/21', '#/links/45/8/28', '#/words/G26', '#/words/browse/all/3', '#/survey/34', '#/search/mercy', '#/study/lesson', '#/study/lesson/57', '#/study/lesson/129', '#/study/lesson/bible-notes', '#/study/lesson/discipleship', '#/study/lesson/discipleship/14', '#/study/lesson/jesus-52', '#/study/theo', '#/study/theo/285', '#/study/visuals', '#/study/comparative', '#/study/story', '#/gospel', '#/prophecy', '#/prophecy/weeks', '#/end', '#/map', '#/map/wilderness', '#/trail', '#/lines', '#/dispensations', '#/story', '#/calendar', '#/calendar-lessons', '#/calendar-tools', '#/reading', '#/bc-ad', '#/bible-history', '#/church-history', '#/missionary-history', '#/philippine-history', '#/hymnal', '#/control', '#/about', '#/more'];
async function openPages(page, pages = PAGES) {
  for (const hash of pages) {
    await go(page, hash);
    await until(hash, () => page.evaluate(b => { const v = document.querySelector('#view'); return v.innerText.length > 20 && !new RegExp(b, 'i').test(v.innerText) && !!v.querySelector('h1,h2,svg,.vrow,input'); }, BROKEN.source), 20000);
  }
}

try {
  // ---------- 1. A first visit in a browser tab downloads no library ----------
  step('first visit in a browser tab');
  let ctx = await launch('desktop'), page = await open(ctx);
  await sleep(3000);
  assert.equal(libraryRequests(0).length, 0, 'The library was downloaded on a plain visit');
  assert.equal(net.requests.filter(u => u.startsWith('/data/bible/')).length, 0);
  assert.equal((await state(page)).phase, 'off');
  await until('the size', async () => (await text(page.locator('#offline-chip'))) === 'Install Offline App about 17 MB ×');
  assert.equal(await page.locator('#offline-chip .offline-install').isVisible(), true);
  await page.screenshot({ path: path.join(output, 'desktop-install-bar.png') });
  await go(page, '#/about');
  await until('the size on About', async () => /Install Available .*downloads by itself: about 17 MB to download.*Install Offline App/.test(await text(box(page, 'install'))));
  assert.equal(await box(page, 'copy').locator('button').isVisible(), false, 'A second download button before installing');
  assert.equal(await page.locator('#offline-box button:visible').count(), 1);
  await page.screenshot({ path: path.join(output, 'desktop-about-before-install.png') });
  const cdp = await ctx.newCDPSession(page);
  assert.deepEqual((await cdp.send('Page.getInstallabilityErrors')).installabilityErrors, []);
  results.nativePrompt = await page.evaluate(() => !!installOffer);
  // The browser's prompt, stood in for (a real one cannot be clicked from a test). Saying no downloads nothing.
  const fakeOffer = outcome => page.evaluate(o => { const e = new Event('beforeinstallprompt', { cancelable: true }); e.prompt = () => { window.__prompts = (window.__prompts || 0) + 1; }; e.userChoice = Promise.resolve({ outcome: o }); installOffer = e; document.dispatchEvent(new Event('fot-install')); }, outcome);
  await fakeOffer('dismissed');
  await go(page, '#/time');
  await page.locator('#offline-chip .offline-install').click();
  await until('native prompt', () => page.evaluate(() => window.__prompts === 1), 5000);
  await sleep(1500);
  assert.equal((await state(page)).phase, 'off', 'Declining the installation started the download');
  assert.equal(libraryRequests(0).length, 0);

  // ---------- 2. Install, open the app: it downloads by itself; an interrupted download continues ----------
  step('install, then the installed app downloads by itself');
  let served = 0;
  net.fail = url => url.searchParams.has('fot-offline') && url.pathname.startsWith('/data/') && ++served > 120;
  await page.evaluate(() => { addEventListener('appinstalled', () => localStorage.setItem('test-appinstalled', '1')); });
  await cdp.send('PWA.install', { manifestId: home, installUrlOrBundleUrl: home });
  await cdp.send('PWA.changeAppUserSettings', { manifestId: home, displayMode: 'standalone' });
  await sleep(1500);
  results.appinstalledOnInstall = await page.evaluate(() => localStorage.getItem('test-appinstalled') === '1');
  await ctx.close();
  ctx = await launch('desktop'); let app = await launchApp(ctx);
  const partial = await phase(app, 'failed', 120000); // nothing was tapped
  assert.ok(partial.done < partial.total, 'Said complete while files were missing');
  assert.equal(await text(app.locator('#offline-chip a')), 'Download Incomplete');
  const kept = await app.evaluate(async () => (await (await caches.open('fot-content')).keys()).length);
  assert.ok(kept >= 100 && kept < list.library.length, `kept ${kept}`);
  step(`interrupted with ${kept} library files saved; closing the app`);
  await ctx.close();
  net.fail = null; net.delay = 150; // slow enough to see the progress
  let from = net.requests.length;
  ctx = await launch('desktop'); app = await launchApp(ctx);
  await until('progress and size', async () => /Downloading — \d+% of about 17 MB/.test(await text(app.locator('#offline-chip'))), 60000);
  await app.screenshot({ path: path.join(output, 'app-downloading.png') });
  net.delay = 0;
  await phase(app, 'ready', 180000);
  assert.equal(libraryRequests(from).length, list.library.length - kept, 'Saved files were downloaded again');
  assert.equal(await text(app.locator('#offline-chip a')), '✓ Offline Ready');
  results.storage = await app.evaluate(async () => ({ usedMB: +((await navigator.storage.estimate()).usage / 1e6).toFixed(1), persisted: await navigator.storage.persisted() }));
  results.downloadedMB = +((list.shell.concat(list.library).reduce((n, f) => n + f[1], 0)) / 1e6).toFixed(1);
  await go(app, '#/about');
  await until('installed state', async () => /^Installed You are using/.test(await text(box(app, 'install'))));
  assert.match(await text(box(app, 'copy')), /Offline Ready .*Check and repair offline content/);
  await app.screenshot({ path: path.join(output, 'app-ready-about.png') });
  await ctx.close();

  // ---------- 3. No internet: close, reopen, and read what was never opened ----------
  step('no internet: cold start of the installed app');
  net.down = true;
  ctx = await launch('desktop'); await ctx.setOffline(true); app = await launchApp(ctx);
  await phase(app, 'ready');
  results.offline = await readEverything(app);
  assert.deepEqual(results.offline.verses.KJV > 31000, true);
  const { plus, tsk, strongs, webster, websterFiles, jesus, discipleship, theology, lessons, notes, drawings, dictionary } = results.offline;
  assert.deepEqual({ plus, tsk, strongs, jesus, discipleship, theology, webster }, { plus: 66, tsk: 66, strongs: 30, jesus: 52, discipleship: 14, theology: 285, webster: websterFiles });
  assert.ok(lessons >= 129 && notes > 0 && drawings === 78 && dictionary > 14000, JSON.stringify(results.offline));
  step('no internet: opening every part of the app');
  await openPages(app);
  await go(app, '#/gospel');
  results.gospelRecords = await app.evaluate(() => GOSPEL_HARMONY.length);
  assert.equal(results.gospelRecords, 320);
  step('no internet: Teaching Mode and Presentation');
  await go(app, '#/study/theo/1'); await app.locator('#teach-enter').click();
  await until('teaching', () => app.evaluate(() => Teaching.active));
  await app.screenshot({ path: path.join(output, 'offline-teaching.png') });
  await app.evaluate(() => Teaching.exit());
  await go(app, '#/control');
  await app.locator('.fot-go').waitFor();
  const popup = ctx.waitForEvent('page');
  await app.getByRole('button', { name: 'Open Live Window' }).click();
  const projector = watch(await popup);
  await until('projector connection', () => app.evaluate(() => FOTShow.connected()));
  await app.getByRole('button', { name: 'John 3:16', exact: false }).first().waitFor({ timeout: 1000 }).catch(() => {});
  await until('preview', () => app.evaluate(() => !document.querySelector('.fot-go').disabled));
  await app.locator('.fot-go').click();
  await until('LIVE', () => app.evaluate(() => FOTShow.output() === 'live'));
  await projector.screenshot({ path: path.join(output, 'offline-projector.png') });
  await app.screenshot({ path: path.join(output, 'offline-presentation.png') });
  await projector.close();

  // ---------- 4. The Cebuano hymnal: activated and opened with no internet, and its words reach no storage ----------
  step('the locked hymnal works offline; its words stay out of storage');
  const hymnal = await lockedHymnal(i => 'ZZPRIVATE words ' + i, i => 'ZZPRIVATE title ' + i);
  await go(app, '#/hymnal');
  assert.equal(await app.evaluate(async f => Boolean(await caches.match(new URL(f, location.href), { ignoreSearch: true })), ASSET), true, 'the locked hymnal is saved with the app');
  await app.evaluate(text => { globalThis.madeUp = text; }, hymnal.file.slice(hymnal.file.indexOf('=') + 1).trim().replace(/;$/, ''));
  await app.evaluate(async () => { await loadLater(['hymnal', 'present', 'cebuano']); });
  const installation = await app.evaluate(async () => (await FOTActivation.installation()).id);
  await app.evaluate(async code => { await FOTActivation.activate(code, JSON.parse(madeUp)); if ((await FOTActivation.reopen(JSON.parse(madeUp))).hymns.length !== 254) throw new Error('not opened again'); delete globalThis.madeUp; }, await hymnal.password(installation));
  results.privateLeaks = await app.evaluate(async () => {
    await fetch('data/private/fot-cebuano-encrypted.json').catch(() => {});
    const leaks = [];
    for (const name of await caches.keys()) {
      const cache = await caches.open(name);
      for (const request of await cache.keys()) if (request.url.includes('/data/private/') || (await (await cache.match(request)).text()).includes('ZZPRIVATE')) leaks.push(name + ' ' + request.url);
    }
    for (const storage of [localStorage, sessionStorage]) if (JSON.stringify(storage).includes('ZZPRIVATE')) leaks.push('web storage');
    return leaks;
  });
  assert.doesNotMatch(await keptWords(app), /ZZPRIVATE/);
  await app.evaluate(() => FOTActivation.forget());
  assert.deepEqual(results.privateLeaks, []);

  // ---------- 5. Saved files removed by the device: noticed, and repaired ----------
  step('evicted files: detect and repair');
  await app.evaluate(async () => { const c = await caches.open('fot-content'); for (const f of ['data/bible/ADB/40.js', 'data/strongs/G3.js']) await c.delete(f); });
  await go(app, '#/about');
  await phase(app, 'failed');
  await until('repair button', async () => /Download Incomplete .*removed from this device.*Repair download/.test(await text(box(app, 'copy'))))
    .catch(async e => { throw new Error(e.message + ': ' + await text(box(app, 'copy'))); });
  assert.notEqual(await text(app.locator('#offline-box [data-part=copy] .offline-state')), 'Offline Ready');
  await app.screenshot({ path: path.join(output, 'offline-repair.png') });
  net.down = false; await ctx.setOffline(false); from = net.requests.length;
  await box(app, 'copy').locator('button').click();
  await phase(app, 'ready');
  assert.equal(libraryRequests(from).length, 2);
  step('damaged file: the repair button reads every file again');
  await app.evaluate(async () => {
    const c = await caches.open('fot-content'), url = 'data/bible/BUGNA/43.js', kept = await c.match(url);
    await c.put(url, new Response('broken', { headers: kept.headers })); // still marked as checked
  });
  from = net.requests.length;
  await until('the button', async () => /Check and repair offline content/.test(await text(box(app, 'copy'))));
  await box(app, 'copy').locator('button').click();
  await until('repaired', async () => (await state(app)).phase === 'ready' && libraryRequests(from).length === 1 && await app.evaluate(async () => (await (await (await caches.open('fot-content')).match('data/bible/BUGNA/43.js')).text()).length > 1000));

  // Two looks at the same moment as a presentation starts took two locks and gave one back: no new version could open
  // until the app was closed (found in v255).
  step('the lock of a presentation is given back');
  const busy = () => app.evaluate(async () => (await navigator.locks.query()).held.filter(l => l.name === 'fot-busy').length);
  const looks = on => app.evaluate(on => { document.body.classList.toggle('presenting', on); for (let i = 0; i < 2; i++) document.dispatchEvent(new Event('visibilitychange')); }, on);
  await looks(true); await until('the lock', async () => await busy() > 0, 10000); await sleep(500);
  assert.equal(await busy(), 1, 'more than one lock for one presentation');
  await looks(false); await sleep(1000);
  assert.equal(await busy(), 0, 'the lock stayed after the presentation');

  // ---------- 6. A new version: downloaded beside the old one, never switched under a presentation ----------
  step('new version while presenting');
  // The changed Bible file fails first: the old version stays complete and in use. The failure is switched on before the
  // new version is published, because the app looks for updates by itself and could otherwise install it first.
  net.fail = url => url.searchParams.has('fot-offline') && url.pathname === '/data/bible/KJV/1.js';
  const next = version + 1, edit = (file, change) => fs.writeFileSync(path.join(site, file), change(fs.readFileSync(path.join(site, file), 'utf8')));
  for (const file of ['index.html', 'fot-live.html']) edit(file, s => s.replaceAll(`?v=${version}`, `?v=${next}`));
  edit('sw.js', s => s.replace(`be-v${version}`, `be-v${next}`));
  edit('js/main.js', s => s.replaceAll(`'v${version}'`, `'v${next}'`));
  edit('js/study.js', s => s.replaceAll(`>v${version}<`, `>v${next}<`));
  edit('data/bible/KJV/1.js', s => s + '\n// changed in the next version\n');
  execFileSync(process.execPath, [path.join(site, 'tools/build-offline.mjs')], { stdio: 'ignore' });
  await go(app, '#/control');
  await app.locator('.fot-go').waitFor();
  const popup2 = ctx.waitForEvent('page');
  await app.getByRole('button', { name: 'Open Live Window' }).click();
  const live = watch(await popup2);
  await until('projector connection', () => app.evaluate(() => FOTShow.connected()));
  await until('preview', () => app.evaluate(() => !document.querySelector('.fot-go').disabled));
  await app.locator('.fot-go').click();
  await until('LIVE', () => app.evaluate(() => FOTShow.output() === 'live'));
  await app.evaluate(() => { window.__sameLoad = true; });
  await app.evaluate(() => navigator.serviceWorker.getRegistration().then(r => r.update()));
  await until('update failure', () => app.evaluate(() => FOTOffline.update.phase === 'failed'), 120000);
  const during = () => app.evaluate(async () => ({
    same: window.__sameLoad === true, live: FOTShow.output(), caches: (await caches.keys()).sort(),
    waiting: !!(await navigator.serviceWorker.getRegistration()).waiting,
    old: (await (await (await caches.open('fot-content')).match('data/bible/KJV/1.js')).text()).includes('changed in the next version'),
  }));
  let now = await during();
  assert.deepEqual({ same: now.same, live: now.live, waiting: now.waiting, old: now.old }, { same: true, live: 'live', waiting: true, old: false });
  assert.ok(now.caches.includes(`be-v${version}`), 'The previous version was removed early');
  net.fail = null;
  await app.evaluate(() => dispatchEvent(new Event('online'))); // try again at once
  await until('update downloaded', () => app.evaluate(() => FOTOffline.update.phase === 'ready'), 60000);
  await sleep(6000);
  now = await during();
  assert.deepEqual({ same: now.same, live: now.live, waiting: now.waiting, old: now.old }, { same: true, live: 'live', waiting: true, old: false }, 'The update was applied under a LIVE presentation');
  assert.equal(await app.evaluate(() => FOTOffline.apply()), false);
  assert.equal(await app.locator('#offline-chip').isVisible(), false, 'A status bar over the Presentation desk');
  await app.screenshot({ path: path.join(output, 'offline-update-while-live.png') });
  await go(app, '#/about');
  // Nothing to read or do while it waits.
  assert.equal(await box(app, 'update').isVisible(), false);
  await app.screenshot({ path: path.join(output, 'offline-update-about.png') });
  step('presentation ends: the new version takes over');
  await live.close();
  // Two quiet minutes, stood in for: nobody has touched the screen since.
  await app.evaluate(() => { lastTouch = Date.now() - 180000; document.querySelector('#view').scrollTop = 0; });
  await until('the new version', () => app.evaluate(v => window.__sameLoad !== true && document.querySelector('script[src*="js/core.js"]').src.endsWith('v=' + v), next), 60000);
  await until('offline code', () => app.evaluate(() => typeof FOTOffline === 'object' && !!FOTOffline));
  await phase(app, 'ready', 120000);
  const after = await app.evaluate(async () => ({ caches: (await caches.keys()).sort(), bible: (await (await (await caches.open('fot-content')).match('data/bible/KJV/1.js')).text()).includes('changed in the next version') }));
  assert.deepEqual(after, { caches: [`be-v${next}`, 'fot-content'].sort(), bible: true });
  step('a reader is left alone, and the next page change installs it');
  await go(app, '#/about');
  // A real scroll: a page nobody has touched is not being read, and would update at once.
  await app.locator('#view').hover();
  await app.mouse.wheel(0, 300);
  await until('the scroll', () => app.evaluate(() => document.querySelector('#view').scrollTop > 40), 5000);
  await app.evaluate(() => { window.__sameLoad = true; });
  const newest = next + 1;
  for (const file of ['index.html', 'fot-live.html']) edit(file, s => s.replaceAll(`?v=${next}`, `?v=${newest}`));
  edit('sw.js', s => s.replace(`be-v${next}`, `be-v${newest}`));
  execFileSync(process.execPath, [path.join(site, 'tools/build-offline.mjs')], { stdio: 'ignore' });
  await app.evaluate(() => navigator.serviceWorker.getRegistration().then(r => r.update()));
  await until('update ready', () => app.evaluate(() => FOTOffline.update.phase === 'ready'), 60000);
  await sleep(4000);
  assert.equal(await app.evaluate(() => window.__sameLoad), true, 'Updated while the reader was reading');
  await go(app, '#/time');
  await until('the newest version', () => app.evaluate(v => window.__sameLoad !== true && document.querySelector('script[src*="js/core.js"]').src.endsWith('v=' + v), newest), 30000);
  await until('offline code', () => app.evaluate(() => typeof FOTOffline === 'object' && !!FOTOffline));
  await phase(app, 'ready', 120000);
  await ctx.close();
  step('new version, no internet');
  net.down = true;
  ctx = await launch('desktop'); await ctx.setOffline(true); app = await launchApp(ctx);
  await phase(app, 'ready');
  await openPages(app, ['#/bible/1/1', '#/study/lesson/jesus-1', '#/map', '#/control']);
  await ctx.close();
  net.down = false;

  // ---------- 7. Phones: emulated screen and browser name, in this same Chromium ----------
  step('Android phone (emulated): install, automatic download, then offline');
  const { devices } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright').then(m => m.default || m);
  const emulate = name => { const d = { ...devices[name] }; delete d.defaultBrowserType; return d; };
  const phone = emulate('Pixel 7'), iphone = emulate('iPhone 14');
  ctx = await launch('android', phone); page = await open(ctx);
  assert.equal(await page.locator('#offline-chip').isVisible(), true);
  // The status bar is part of the layout: it must not lie over the page.
  assert.equal(await page.evaluate(() => document.querySelector('#offline-chip').getBoundingClientRect().bottom <= document.querySelector('#body').getBoundingClientRect().top + .5), true);
  await sleep(2000);
  await page.screenshot({ path: path.join(output, 'android-install-bar.png') });
  assert.equal((await state(page)).phase, 'off');
  net.delay = 100;
  await page.evaluate(() => { const e = new Event('beforeinstallprompt', { cancelable: true }); e.prompt = () => {}; e.userChoice = Promise.resolve({ outcome: 'accepted' }); installOffer = e; document.dispatchEvent(new Event('fot-install')); });
  await page.locator('#offline-chip .offline-install').click(); // the one and only tap
  await until('progress', async () => /Downloading — \d+% of about 17 MB/.test(await text(page.locator('#offline-chip'))), 30000);
  await page.screenshot({ path: path.join(output, 'android-downloading.png') });
  net.delay = 0;
  await phase(page, 'ready', 180000);
  await page.screenshot({ path: path.join(output, 'android-ready.png') });
  await ctx.close();
  net.down = true;
  ctx = await launch('android', phone); await ctx.setOffline(true); page = await open(ctx);
  await phase(page, 'ready');
  const mobile = await readEverything(page);
  assert.deepEqual(mobile, results.offline);
  await openPages(page);
  await go(page, '#/bible/40/5'); await page.screenshot({ path: path.join(output, 'android-offline-bible.png') });
  await ctx.close();
  net.down = false;

  step('Android (emulated): installed from the browser menu');
  ctx = await launch('android-menu', phone); page = await open(ctx);
  await page.evaluate(() => dispatchEvent(new Event('appinstalled')));
  await until('the download starts', async () => ['downloading', 'ready'].includes((await state(page)).phase), 30000);
  await ctx.close();

  step('iPhone (emulated): the Safari tab only explains; the Home Screen app downloads');
  const noPrompt = () => addEventListener('beforeinstallprompt', e => e.stopImmediatePropagation(), true);
  ctx = await launch('iphone-tab', iphone); await ctx.addInitScript(noPrompt);
  from = net.requests.length;
  page = await open(ctx);
  await sleep(3000);
  await page.locator('#offline-chip .offline-install').click();
  await until('steps', async () => /Add to Home Screen.*download starts by itself/.test(await text(box(page, 'install'))), 10000);
  await sleep(1500);
  assert.equal(libraryRequests(from).length, 0, 'The Safari tab downloaded the library');
  assert.equal(await box(page, 'copy').locator('button').isVisible(), false, 'A download button in the Safari tab');
  await page.screenshot({ path: path.join(output, 'iphone-install-steps.png') });
  await ctx.close();
  // The Home Screen app has its own storage, so it is a new profile; iOS says navigator.standalone.
  const onHomeScreen = () => Object.defineProperty(navigator, 'standalone', { get: () => true });
  ctx = await launch('iphone-app', iphone); await ctx.addInitScript(noPrompt); await ctx.addInitScript(onHomeScreen);
  page = await open(ctx);
  await phase(page, 'ready', 180000); // nothing was tapped
  await page.screenshot({ path: path.join(output, 'iphone-app-ready.png') });
  await ctx.close();
  net.down = true;
  ctx = await launch('iphone-app', iphone); await ctx.addInitScript(noPrompt); await ctx.addInitScript(onHomeScreen); await ctx.setOffline(true);
  page = await open(ctx);
  await phase(page, 'ready');
  assert.deepEqual(await readEverything(page), results.offline);
  await openPages(page, ['#/bible/1/1', '#/study/lesson/jesus-1', '#/map', '#/more']);
  await ctx.close();
  net.down = false;

  // The tab that installed may be frozen by the phone while it downloads. The app must not wait for it for ever.
  step('a second window shows the progress, and takes over from a frozen one');
  ctx = await launch('frozen');
  await ctx.addInitScript(() => { if (/^(about|chrome-error):$/.test(location.protocol)) return; const ask = navigator.locks.request.bind(navigator.locks); navigator.locks.request = (name, ...rest) => { if (rest[0]?.steal) window.__tookOver = true; return ask(name, ...rest); }; });
  page = await open(ctx);
  net.delay = 400;
  await page.evaluate(() => { FOTOffline.start(); });
  await phase(page, 'downloading', 30000);
  const second = watch(await ctx.newPage());
  await second.goto(home);
  await until('offline code', () => second.evaluate(() => typeof FOTOffline === 'object' && !!FOTOffline));
  const mirrored = await phase(second, 'downloading', 30000);
  assert.ok(mirrored.total > 0 && mirrored.done < mirrored.total);
  const frozen = await ctx.newCDPSession(page);
  await frozen.send('Debugger.enable');
  let paused = false;
  frozen.once('Debugger.paused', () => { paused = true; });
  // Its code stops, as in a frozen tab, and it keeps the lock. Asking for a pause "at the next statement" did not
  // always take effect, so it stops on a statement of its own, and nothing is judged until the browser confirms it.
  const held = frozen.send('Runtime.evaluate', { expression: 'debugger' }); // answered when it runs again
  await until('the tab to stop', async () => paused, 10000);
  const stopped = Date.now(); // the server stays slow, so the frozen tab cannot have finished first
  await until('the takeover', () => second.evaluate(() => window.__tookOver === true), 60000);
  results.takeoverSeconds = Math.round((Date.now() - stopped) / 1000);
  assert.ok(results.takeoverSeconds >= 10, 'Took over a window that was still working');
  net.delay = 0;
  await phase(second, 'ready', 120000);
  await frozen.send('Debugger.resume');
  await held;
  await page.bringToFront();
  await phase(page, 'ready', 60000);
  await ctx.close();

  step('install steps for each device (browser name emulated)');
  const agents = {
    iphone: ['Mozilla/5.0 (iPhone; CPU iPhone OS 26_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1', /Share.*Add to Home Screen.*Tap Add.*download starts by itself/],
    ipad: ['Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Safari/605.1.15', /Share.*Add to Home Screen/, 5],
    mac: ['Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Safari/605.1.15', /Add to Dock/],
    android: ['Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36', /Add to Home screen.*Install/],
    windowsChrome: ['Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36', /Install page as app/],
    windowsEdge: ['Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36 Edg/140.0.0.0', /Install this site as an app/],
    firefox: ['Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:140.0) Gecko/20100101 Firefox/140.0', /cannot install/],
    facebook: ['Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 [FBAN/FBIOS;FBAV/480.0]', /another app’s browser.*Safari/],
  };
  for (const [name, [userAgent, expected, touch]] of Object.entries(agents)) {
    ctx = await launch('agent-' + name, { userAgent, viewport: { width: 390, height: 800 } });
    await ctx.addInitScript(points => { addEventListener('beforeinstallprompt', e => e.stopImmediatePropagation(), true); if (points) Object.defineProperty(navigator, 'maxTouchPoints', { get: () => points }); }, touch || 0);
    page = await open(ctx, '#/about');
    const install = box(page, 'install');
    await install.locator('button').click();
    await until(name, async () => expected.test(await text(install.locator('ol'))), 10000);
    if (name === 'iphone') await page.screenshot({ path: path.join(output, 'iphone-install-steps.png') });
    // A browser that cannot confirm an installation keeps a download button; the others need none.
    assert.equal(await box(page, 'copy').locator('button').isVisible(), name === 'firefox', name + ' download button');
    await ctx.close();
  }

  // ---------- 8. Not enough space, and the five themes ----------
  step('storage warning and themes');
  ctx = await launch('small');
  await ctx.addInitScript(() => { if (/^(about|chrome-error):$/.test(location.protocol)) return; navigator.storage.estimate = async () => ({ quota: 20e6, usage: 5e6 }); });
  page = await open(ctx, '#/about');
  await until('warning', async () => /Warning: only 15 MB/.test(await text(box(page, 'copy'))));
  from = net.requests.length;
  await page.evaluate(() => dispatchEvent(new Event('appinstalled'))); // installing starts the download
  await phase(page, 'failed', 30000);
  assert.match((await state(page)).message, /Not enough storage/);
  assert.equal(libraryRequests(from).length, 0);
  const themes = await page.locator('#theme-menu button').count();
  assert.equal(themes, 5);
  for (let i = 0; i < themes; i++) {
    await page.locator('#theme-toggle').click(); await page.locator('#theme-menu button').nth(i).click();
    await page.locator('#offline-box').scrollIntoViewIfNeeded();
    await page.screenshot({ path: path.join(output, `offline-theme-${i + 1}.png`) });
  }
  await ctx.close();

  assert.deepEqual(errors, [], 'Page errors');
  fs.writeFileSync(path.join(output, 'offline-results.json'), JSON.stringify(results, null, 2));
  console.log(JSON.stringify(results));
  console.log('PASS one-step install, automatic download, no download on a plain visit, iPhone Home Screen, frozen tab takeover, damaged file repair, interrupted and resumed download, cold start without internet, every Bible, dictionary, lesson and page, Teaching, Presentation, private hymns, repair, safe update, storage warning, five themes');
} finally {
  server.closeAllConnections(); server.close();
  fs.rmSync(work, { recursive: true, force: true });
}
