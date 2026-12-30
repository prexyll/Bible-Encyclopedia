// The optional ministry pack: nothing is fetched until asked for; saved lessons open with their verses without internet
// after a restart; a changed lesson reaches the pack by itself; a failed download keeps what was there; it can be removed.
// One age group can be saved alone; an interrupted download goes on where it stopped; files in common come once.
// Run:  node tests/children-pack-browser.mjs   (needs Playwright and openssl, like offline-browser)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import https from 'node:https';
import crypto from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {chromium, root} from './browser-support.mjs';
import {play, leave} from './ministry-play.mjs';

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
const net = {down: false, fail: null, slow: 0, requests: []};
const types = {'.js': 'application/javascript', '.css': 'text/css', '.html': 'text/html', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.json': 'application/json', '.woff2': 'font/woff2'};
const server = https.createServer({key: fs.readFileSync(path.join(work, 'key.pem')), cert}, async (req, res) => {
  const url = new URL(req.url, 'https://localhost');
  if (net.down) return req.socket.destroy();
  net.requests.push(url.pathname);
  if (net.fail?.(url)) { res.statusCode = 503; return res.end(); }
  if (net.slow && url.searchParams.has('fot-offline')) await new Promise(r => setTimeout(r, net.slow));
  if (req.socket.destroyed) return;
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
  const context = await chromium.launchPersistentContext(path.join(work, 'profile'), {channel: 'chromium', headless: false, args: ['--ignore-certificate-errors-spki-list=' + spki, '--js-flags=--max-old-space-size=128'], /* little memory, as on a cheap phone */ viewport: {width: 390, height: 844}});
  const page = context.pages()[0] || await context.newPage();
  page.on('pageerror', e => errors.push(e.message));
  return {context, page};
};
const ministry = () => net.requests.filter(p => p.includes('/ministry/'));
const cached = page => page.evaluate(async () => (await (await caches.open('fot-ministry')).keys()).map(r => new URL(r.url).pathname.split('/ministry/')[1]).sort());
// The files a pack download asked for since a moment, and how often one was asked for again.
const asked = from => net.requests.slice(from).filter(p => /\/(ministry|data\/bible)\//.test(p) && !p.endsWith('pack.json'));
const card = page => page.locator('#ministry-offline');
let context, page;
try {
  ({context, page} = await start());
  step('install');
  await page.goto(home); await page.evaluate(() => navigator.serviceWorker.ready.then(() => 1));
  await page.waitForTimeout(1500); await page.reload(); await page.waitForTimeout(1000);
  assert.deepEqual(ministry(), [], 'nothing of the ministry until it is opened');
  // Regression: an age group ticked before the sizes are known was a page error.
  await page.evaluate(() => {
    new MutationObserver((_, watch) => { const b = document.querySelector('#ministry-offline input'); if (!b) return; watch.disconnect(); b.click(); b.click(); window.ticked = !document.querySelector('#ministry-offline [data-size]').textContent; }).observe(document.body, {childList: true, subtree: true});
    location.hash = '#/teach/children';
  });
  await card(page).getByRole('button', {name: /Save lessons/}).waitFor();
  assert.equal(await page.evaluate(() => window.ticked), true, 'ticked before the size was there');
  assert.deepEqual(await cached(page), [], 'opening the page saves no pack');
  // A download that fails keeps nothing half done and can be tried again.
  net.fail = url => url.pathname.includes('/data/bible/KJV/44.js');
  await card(page).getByRole('button', {name: /Save lessons/}).click();
  await page.waitForFunction(() => document.querySelector('#ministry-offline [role=status]').textContent.includes('did not finish'));
  assert.deepEqual(await cached(page), []);
  net.fail = null;
  const came = asked(0).filter(p => p.includes('/ministry/data/')), again = net.requests.length;
  await card(page).getByRole('button', {name: /Save lessons/}).click();
  await page.waitForFunction(() => document.querySelector('#ministry-offline [role=status]').textContent.startsWith('Saved'));
  assert.ok(came.length > 20, 'some lessons came before the failure');
  assert.deepEqual(asked(again).filter(p => came.includes(p)), [], 'trying again downloads only what is still missing');
  const files = await cached(page);
  assert.ok(files.includes('view.js') && !files.some(f => f.startsWith('art/') || /^data\/(art|cards|coloring)\./.test(f)) && ['games.js', 'games-more.js', 'scenes.js', 'stage.js', 'home.js', 'icons.js', 'ministry.css', 'ui.en.js', 'data/titles.en.js'].every(f => files.includes(f)) && files.includes('data/play.en.js') && files.includes('data/course.js') && files.some(f => f.endsWith('.en.js')) && !files.some(f => /\.(tl|ceb)\.js$/.test(f)), files.join());
  console.log('PASS download, failure and retry:', files.length, 'files');
  // Without internet, after closing the browser: every saved lesson and its verses.
  await context.close(); net.down = true; ({context, page} = await start());
  await page.goto(home + '#/teach/children');
  await page.locator('#view .mh-age[href="#/teach/children/LE"]').waitFor();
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
  const match = async () => { await page.evaluate(() => { location.hash = '#/teach/children/LE/games'; }); await page.locator('#view .mh[data-age=LE] [data-game="match"]').waitFor(); await play(page, 'match'); };
  await match();
  assert.ok((await page.locator('#game-stage [data-side="0"]').allInnerTexts()).every(x => x.trim()) && !await page.locator('#game-stage .gs-play img').count(), 'words when no picture is saved');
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
  await page.waitForFunction(() => { const i = [...document.querySelectorAll('#game-stage .gs-play img')]; return i.length === 3 && i.every(x => x.complete && x.naturalWidth); });
  assert.ok(!(await cached(page)).some(f => f.includes('coloring')), 'coloring sheets are not part of the pictures');
  console.log('PASS pictures: separate, optional, offline once saved');
  // The whole new interface without internet: its pages, and every activity of an age group.
  for (const x of ['', '/LE', '/BA', '/RT', '/progress/BA', '/resources/BA', '/BA/games']) { await page.evaluate(h => { location.hash = h; }, '#/teach/children' + x); await page.waitForFunction(h => location.hash === h && document.querySelector('#view .mh h1') && getComputedStyle(document.querySelector('#view .mh-badge, #view .mh-age')).display !== 'inline', '#/teach/children' + x); }
  await page.locator('#view .mh[data-age=BA] [data-game="quizshow"]').waitFor();
  const all = await page.locator('#view [data-game]').evaluateAll(l => l.map(b => b.dataset.game)); assert.equal(all.length, 46);
  for (const kind of all) { await play(page, kind); await page.locator('#game-stage [data-score]').first().waitFor(); await leave(page); }
  console.log('PASS the new pages and all 46 activities open without internet');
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
  // One download serves the three languages: saved in English, the sheets print offline in the others, and the page says that they are saved.
  await context.close(); net.down = false; ({context, page} = await start());
  await page.goto(home + '#/teach/children'); await page.locator('#ministry-coloring').waitFor();
  const oneSet = async () => (await cached(page)).filter(f => /coloring/.test(f)).sort(), sheetsKept = await oneSet();
  for (const [lang, title, button, saved] of [['tl', 'Mga pahinang kukulayan', 'I-print ang pahinang kukulayan', 'Naka-save'], ['ceb', 'Mga panid nga koloran', 'I-print ang panid nga koloran', 'Na-save']]) {
    await page.evaluate(l => localStorage.setItem('be-lang', l), lang); await page.goto('about:blank'); await page.goto(home + '#/teach/children');
    await page.waitForFunction(s => document.querySelector('#ministry-coloring [role=status]')?.textContent.startsWith(s), saved);
    assert.equal(await page.locator('#ministry-coloring h2').innerText(), title);
    await page.evaluate(() => { location.hash = '#/teach/children/LE/J01'; }); await page.locator('[data-tool="coloring"]').waitFor(); // the lesson itself is kept by a visit
    await context.close(); net.down = true; ({context, page} = await start());
    await page.goto(home + '#/teach/children/LE/J01'); await page.locator('[data-tool="coloring"]').waitFor();
    assert.equal(await page.locator('[data-tool="coloring"]').innerText(), button);
    await color(); await page.waitForFunction(() => window.printed === 1 && document.querySelector('#ministry-print img').naturalWidth > 1400);
    await page.evaluate(() => dispatchEvent(new Event('afterprint')));
    assert.deepEqual(await oneSet(), sheetsKept, lang + ': the same files, none twice');
    await context.close(); net.down = false; ({context, page} = await start()); await page.goto(home + '#/teach/children');
  }
  await page.evaluate(() => localStorage.setItem('be-lang', 'en'));
  await context.close(); net.down = true; ({context, page} = await start()); await page.goto(home + '#/teach/children'); await page.evaluate(() => { window.print = () => { window.printed++; }; }); // a real print window would stop the test
  console.log('PASS coloring sheets: separate, optional, printed offline once saved, in three languages from one download');
  // Without internet too, each lesson prints itself: one after another, in one window that is not reloaded.
  for (const id of ['LE/T01', 'BA/J05', 'RT/L07', 'LE/F08', 'BA/T26', 'RT/R02']) for (const kind of ['student', 'teacher', 'activity', 'plan']) {
    await page.evaluate(h => { location.hash = h; window.printed = 0; }, '#/teach/children/' + id);
    await page.locator(`#view [data-tools] a[href="#/teach/children/${id.replace('/', '/games/')}"]`).waitFor();
    await page.locator(`#view [data-tool="${kind}"]`).click(); await page.waitForFunction(() => window.printed === 1);
    assert.deepEqual(await page.evaluate(() => { const b = document.querySelector('#ministry-print'); return [b.dataset.lesson, b.querySelector('h1').textContent === document.querySelector('#view h1').textContent]; }), [id.replace('/', '-') + '.en', true], `${id} ${kind}`);
  }
  console.log('PASS lessons printed one after another without internet');
  // A changed lesson reaches the saved pack by itself the next time the app opens online.
  const file = path.join(site, 'ministry/data/LE-F08.en.js'), before = net.requests.length;
  fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace('God’s Free Gift', 'God’s Free Gift (changed)'));
  execFileSync(process.execPath, [path.join(site, 'tools/build-offline.mjs')], {stdio: 'ignore'});
  await context.close(); net.down = false; ({context, page} = await start());
  await page.goto(home);
  // Asked again and again from here: waitForFunction takes the promise of an async function for a yes.
  for (let n = 0; !await page.evaluate(async () => (await (await (await caches.open('fot-ministry')).match('ministry/data/LE-F08.en.js')).text()).includes('(changed)')); n++) { assert.ok(n < 100, 'the change never came'); await page.waitForTimeout(200); }
  assert.deepEqual(asked(before).map(p => p.split('/').pop()), ['LE-F08.en.js'], 'an update downloads only the changed file');
  console.log('PASS automatic pack update');
  // A saved lesson is not downloaded again when it is opened with internet, nor kept a second time.
  {
    const from = net.requests.length;
    await page.evaluate(() => { location.hash = '#/teach/children/LE/F08'; });
    await page.getByRole('heading', {name: /\(changed\)/}).first().waitFor();
    assert.deepEqual(asked(from), [], 'the saved lesson opens from the device');
  }
  // One age group in another language, with the app closed in the middle of the download.
  await page.evaluate(() => { localStorage.setItem('be-lang', 'tl'); location.hash = '#/teach/children'; });
  await page.reload();
  const save = () => card(page).locator('button').first(), group = age => card(page).locator(`input[value="tl.${age}"]`);
  await save().filter({hasText: 'MB'}).waitFor();
  const size = async () => +(await save().innerText()).match(/([\d.]+) MB/)[1], whole = await size();
  await group('BA').uncheck(); await group('RT').uncheck();
  assert.ok(await size() < whole * 0.8, 'one age group is less to download');
  const from = net.requests.length;
  net.slow = 150;
  await save().click();
  while (asked(from).length < 40) await page.waitForTimeout(100);
  await context.close();
  const first = asked(from), rest = net.requests.length;
  net.slow = 0;
  ({context, page} = await start());
  await page.goto(home);
  await page.waitForFunction(() => localStorage.getItem('fot-ministry').split(',').includes('tl.LE'), null, {polling: 300, timeout: 60000});
  const second = asked(rest);
  assert.ok(second.length > 50, `the rest came by itself: ${second.length}`);
  assert.ok(second.filter(p => first.includes(p)).length <= 6, 'only the files that were on their way come again');
  assert.deepEqual([...first, ...second].filter(p => /\/ministry\/[\w-]+\.js$|course\.js/.test(p)), [], 'the program files are shared by the languages');
  const both = await cached(page);
  assert.ok(both.includes('data/LE-F08.tl.js') && !both.some(f => /(BA|RT)[-.].*tl\.js$/.test(f)) && both.includes('data/RT-F10.en.js'), 'only the chosen group was added');
  assert.ok(!(await page.evaluate(() => caches.keys())).includes('fot-ministry-next'), 'nothing is left aside');
  await context.close(); net.down = true; ({context, page} = await start());
  await page.goto(home + '#/teach/children/LE/games/F08');
  await page.locator('#view [data-game="verse"]').waitFor(); await play(page, 'verse');
  await page.locator('#game-stage [data-pick]').first().waitFor();
  console.log(`PASS one age group; interrupted after ${first.length} files, ${second.length} more after the restart`);
  await page.evaluate(() => { location.hash = '#/teach/children'; });
  await card(page).locator('[data-size]').first().filter({hasText: '✓'}).waitFor(); // also without internet the page says what is saved
  await card(page).locator('button').nth(1).click();
  await card(page).locator('button').nth(1).waitFor({state: 'hidden'});
  assert.ok(!(await cached(page)).some(f => f.endsWith('.tl.js')) && (await cached(page)).includes('data/LE-F08.en.js'), 'removed without internet; English stays');
  await context.close(); net.down = false; ({context, page} = await start());
  await page.goto(home); await page.evaluate(() => localStorage.setItem('be-lang', 'en')); await page.reload();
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
} finally { await context?.close(); server.close(); fs.rmSync(work, {recursive: true, force: true, maxRetries: 10}); }
