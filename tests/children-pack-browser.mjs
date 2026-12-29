// The optional ministry pack: nothing is fetched until asked for; saved lessons open with their verses without internet
// after a restart; a changed lesson reaches the pack by itself; a failed download keeps what was there; it can be removed.
// Run:  node tests/children-pack-browser.mjs   (needs Playwright and openssl, like offline-browser)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import https from 'node:https';
import crypto from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {chromium, root} from './browser-support.mjs';

const work = fs.mkdtempSync(path.join(os.tmpdir(), 'fot-pack-')), site = path.join(work, 'site');
for (const item of ['index.html', 'fot-live.html', 'sw.js', 'icon.svg', 'manifest.webmanifest', 'offline-manifest.json', 'css', 'data', 'icons', 'js', 'ministry', 'tools/build-offline.mjs'])
  fs.cpSync(path.join(root, item), path.join(site, item), {recursive: true});
// The lesson pictures are one small test picture; the picture cards and coloring sheets are the real ones. A real 1×1 WebP, followed by the two bytes of a Windows line end.
const picture = Buffer.concat([Buffer.from('UklGRhoAAABXRUJQVlA4TA0AAAAvAAAAEAcQERGIiP4HAA==', 'base64'), Buffer.from([13, 10, 0, 13, 10, 255])]);
fs.mkdirSync(path.join(site, 'ministry/art/scenes'), {recursive: true});
fs.writeFileSync(path.join(site, 'ministry/art/scenes/test.webp'), picture);
fs.writeFileSync(path.join(site, 'ministry/data/art.en.js'), 'FOTChildren.add("art.en",{"SCN-F08-LE-01":{"size":[100,100],"alt":"A gift","lesson":"F08","ages":["LE"],"layers":[["scenes/test.webp",0,0,100,100,0]]}});\n');
execFileSync(process.execPath, [path.join(site, 'tools/build-offline.mjs')], {stdio: 'ignore'});
execFileSync('openssl', ['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-days', '2', '-keyout', path.join(work, 'key.pem'), '-out', path.join(work, 'cert.pem'), '-subj', '/CN=localhost', '-addext', 'subjectAltName=DNS:localhost'], {stdio: 'ignore'});
const cert = fs.readFileSync(path.join(work, 'cert.pem'));
const spki = crypto.createHash('sha256').update(new crypto.X509Certificate(cert).publicKey.export({type: 'spki', format: 'der'})).digest('base64');
const net = {down: false, fail: null, requests: []};
const types = {'.js': 'application/javascript', '.css': 'text/css', '.html': 'text/html', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.json': 'application/json', '.woff2': 'font/woff2'};
const server = https.createServer({key: fs.readFileSync(path.join(work, 'key.pem')), cert}, (req, res) => {
  const url = new URL(req.url, 'https://localhost');
  if (net.down) return req.socket.destroy();
  net.requests.push(url.pathname);
  if (net.fail?.(url)) { res.statusCode = 503; return res.end(); }
  const file = path.join(site, decodeURIComponent(url.pathname).replace(/\/$/, '/index.html'));
  if (!file.startsWith(site) || !fs.existsSync(file)) { res.statusCode = 404; return res.end(); }
  res.setHeader('Content-Type', types[path.extname(file)] || 'application/octet-stream');
  res.end(fs.readFileSync(file));
});
await new Promise(r => server.listen(0, r));
const home = `https://localhost:${server.address().port}/index.html`;
const errors = [];
const step = name => console.log('…', name);
const start = async () => {
  const context = await chromium.launchPersistentContext(path.join(work, 'profile'), {channel: 'chromium', headless: false, args: ['--ignore-certificate-errors-spki-list=' + spki], viewport: {width: 390, height: 844}});
  const page = context.pages()[0] || await context.newPage();
  page.on('pageerror', e => errors.push(e.message));
  return {context, page};
};
const ministry = () => net.requests.filter(p => p.includes('/ministry/'));
const cached = page => page.evaluate(async () => (await (await caches.open('fot-ministry')).keys()).map(r => new URL(r.url).pathname.split('/ministry/')[1]).sort());
const card = page => page.locator('#ministry-offline');
try {
  let {context, page} = await start();
  step('install');
  await page.goto(home); await page.evaluate(() => navigator.serviceWorker.ready.then(() => 1));
  await page.waitForTimeout(1500); await page.reload(); await page.waitForTimeout(1000);
  assert.deepEqual(ministry(), [], 'nothing of the ministry until it is opened');
  await page.evaluate(() => { location.hash = '#/teach/children'; });
  await card(page).getByRole('button', {name: /Save lessons/}).waitFor();
  assert.deepEqual(await cached(page), [], 'opening the page saves no pack');
  // A download that fails keeps nothing half done and can be tried again.
  net.fail = url => url.pathname.includes('/data/bible/KJV/44.js');
  await card(page).getByRole('button', {name: /Save lessons/}).click();
  await page.waitForFunction(() => document.querySelector('#ministry-offline [role=status]').textContent.includes('did not finish'));
  assert.deepEqual(await cached(page), []);
  net.fail = null;
  await card(page).getByRole('button', {name: /Save lessons/}).click();
  await page.waitForFunction(() => document.querySelector('#ministry-offline [role=status]').textContent.startsWith('Saved'));
  const files = await cached(page);
  assert.ok(files.includes('view.js') && !files.some(f => f.startsWith('art/') || /^data\/(art|cards|coloring)\./.test(f)) && files.includes('games.js') && files.includes('data/play.en.js') && files.includes('data/course.js') && files.some(f => f.endsWith('.en.js')) && !files.some(f => /\.(tl|ceb)\.js$/.test(f)), files.join());
  console.log('PASS download, failure and retry:', files.length, 'files');
  // Without internet, after closing the browser: every saved lesson and its verses.
  await context.close(); net.down = true; ({context, page} = await start());
  await page.goto(home + '#/teach/children');
  await page.locator('#view a[href="#/teach/children/LE"]').waitFor();
  const lessons = files.map(f => f.match(/data\/(..)-([FTJLR]\d\d)\.en\.js/)).filter(Boolean);
  for (const [, age, id] of lessons) {
    await page.evaluate(h => { location.hash = h; }, `#/teach/children/${age}/${id}`);
    await page.waitForFunction(h => location.hash === h && document.querySelector('#view [data-quiz]') && [...document.querySelectorAll('#view [data-verse]')].every(d => d.querySelector('.vs')), `#/teach/children/${age}/${id}`);
  }
  console.log('PASS offline after restart:', lessons.length, 'lessons with verses');
  // Without the pictures saved, the lesson is whole and nothing broken stays on the page.
  await page.evaluate(() => { location.hash = '#/teach/children/LE/F08'; });
  await page.waitForFunction(() => location.hash.endsWith('LE/F08') && document.querySelector('#view [data-quiz]') && !document.querySelector('#view svg[data-picture]'));
  // Show to the class, offline: without the pictures the text is shown and the teacher is told; with them, picture and text.
  const show = async () => { await page.locator('#view [data-tool="slides"]').click(); await page.locator('#ministry-slides').waitFor(); };
  const list = page.locator('#ministry-slides [data-show]');
  await show();
  if (await list.count()) { await list.selectOption('both'); await page.waitForFunction(() => document.querySelector('#ministry-slides [role=status]').textContent.includes('could not be loaded')); }
  assert.ok((await page.locator('#ministry-slides [data-words]').innerText()).trim() && !await page.locator('#ministry-slides svg').count());
  await page.keyboard.press('Escape');
  // Without the picture cards saved, ages 3–6 play with words.
  const match = async () => { await page.evaluate(() => { location.hash = '#/teach/children/LE/games'; }); await page.locator('#ministry-games [data-game="match"]').click(); await page.locator('#ministry-games [data-round]').waitFor(); };
  await match();
  assert.ok((await page.locator('#ministry-games [data-side="0"]').allInnerTexts()).every(x => x.trim()) && !await page.locator('#ministry-games [data-card] img').count(), 'words when no picture is saved');
  // The pictures are their own download, after which the lesson shows them without internet.
  await context.close(); net.down = false; ({context, page} = await start());
  await page.goto(home + '#/teach/children');
  await page.locator('#ministry-pictures').getByRole('button', {name: /Save pictures/}).click();
  await page.waitForFunction(() => document.querySelector('#ministry-pictures [role=status]').textContent.startsWith('Saved'));
  assert.ok((await cached(page)).includes('art/scenes/test.webp'));
  await context.close(); net.down = true; ({context, page} = await start());
  await page.goto(home + '#/teach/children/LE/F08');
  await page.locator('#view svg[data-picture] image').waitFor({state: 'attached'});
  assert.equal(await page.locator('#view svg[data-picture]').getAttribute('aria-label'), 'A gift');
  await show(); await page.locator('#ministry-slides [data-show]').selectOption('both'); await page.locator('#ministry-slides svg[data-picture]').waitFor();
  await page.locator('#ministry-slides [data-show]').selectOption('picture'); await page.locator('#ministry-slides [data-only] svg').waitFor(); await page.keyboard.press('Escape');
  console.log('PASS show to the class offline, without and with saved pictures');
  await match();
  await page.waitForFunction(() => { const i = [...document.querySelectorAll('#ministry-games [data-card] img')]; return i.length === 3 && i.every(x => x.complete && x.naturalWidth); });
  assert.ok(!(await cached(page)).some(f => f.includes('coloring')), 'coloring sheets are not part of the pictures');
  console.log('PASS pictures: separate, optional, offline once saved');
  // Coloring sheets: not saved, the reader is told and nothing prints; saved, the sheet prints without internet.
  const color = async () => { await page.evaluate(() => { window.printed = 0; window.print = () => { window.printed++; }; location.hash = '#/teach/children/LE/J01'; }); await page.locator('[data-tool="coloring"]').click(); };
  let told = ''; page.once('dialog', d => { told = d.message(); d.accept(); });
  await color(); await page.waitForFunction(() => !document.querySelector('[data-tool="coloring"]').disabled);
  assert.match(told, /could not be loaded/); assert.equal(await page.evaluate(() => window.printed), 0);
  await context.close(); net.down = false; ({context, page} = await start());
  await page.goto(home + '#/teach/children');
  await page.locator('#ministry-coloring').getByRole('button', {name: /Save coloring sheets/}).click();
  await page.waitForFunction(() => document.querySelector('#ministry-coloring [role=status]').textContent.startsWith('Saved'));
  await context.close(); net.down = true; ({context, page} = await start());
  await page.goto(home + '#/teach/children');
  await color(); await page.waitForFunction(() => window.printed === 1 && document.querySelector('#ministry-print img').naturalWidth > 1400);
  await page.evaluate(() => dispatchEvent(new Event('afterprint')));
  console.log('PASS coloring sheets: separate, optional, printed offline once saved');
  // A changed lesson reaches the saved pack by itself the next time the app opens online.
  const file = path.join(site, 'ministry/data/LE-F08.en.js');
  fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace('God’s Free Gift', 'God’s Free Gift (changed)'));
  execFileSync(process.execPath, [path.join(site, 'tools/build-offline.mjs')], {stdio: 'ignore'});
  await context.close(); net.down = false; ({context, page} = await start());
  await page.goto(home);
  await page.waitForFunction(async () => { const c = await caches.open('fot-ministry'); for (const r of await c.keys()) if (r.url.includes('LE-F08.en')) return (await (await c.match(r)).text()).includes('(changed)'); }, null, {polling: 500});
  console.log('PASS automatic pack update');
  await page.evaluate(() => { location.hash = '#/teach/children'; });
  await card(page).getByRole('button', {name: /Remove/}).click();
  await card(page).getByRole('button', {name: /Save lessons/}).waitFor();
  assert.ok((await cached(page)).includes('art/scenes/test.webp'), 'removing the words keeps the pictures');
  await page.locator('#ministry-pictures').getByRole('button', {name: /Remove/}).click();
  await page.locator('#ministry-pictures').getByRole('button', {name: /Save pictures/}).waitFor();
  assert.ok((await cached(page)).some(f => f.startsWith('art/coloring/')), 'removing the pictures keeps the coloring sheets');
  await page.locator('#ministry-coloring').getByRole('button', {name: /Remove/}).click();
  await page.locator('#ministry-coloring').getByRole('button', {name: /Save coloring sheets/}).waitFor();
  assert.deepEqual(await cached(page), []);
  console.log('PASS remove');
  assert.deepEqual(errors, []);
  await context.close();
} finally { server.close(); fs.rmSync(work, {recursive: true, force: true}); }
