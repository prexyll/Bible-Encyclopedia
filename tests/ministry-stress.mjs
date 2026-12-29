// Stress test of the Children and Youth Ministry: lessons, activities, class slides, quizzes, pictures and offline
// downloads, all quickly and at the same time, in two windows, with little memory, a processor 4× slower, and a weak
// connection that is cut again and again. Afterwards everything must still work, also without internet.
// Run:  node tests/run.mjs stress        SEED=123 STEPS=600 repeats or lengthens a run; the seed is printed.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {chromium, launchOptions, root} from './browser-support.mjs';
import {slowServer} from './slow-network-support.mjs';
import {play} from './ministry-play.mjs';

const SEED = Number(process.env.SEED || 1 + Math.floor(Math.random() * 1e6)), STEPS = Number(process.env.STEPS || 300);
let state = SEED;
const random = n => { state = (state * 48271) % 2147483647; return state % n; };
const pick = list => list[random(list.length)];
const read = name => { const t = fs.readFileSync(path.join(root, 'ministry/data', name), 'utf8'); return JSON.parse(t.slice(t.indexOf(',', t.indexOf('FOTChildren.add(')) + 1, t.lastIndexOf(')'))); };
const lessons = Object.keys(read('course.js').ready).map(key => key.replace('-', '/'));
// The lessons with a picture: art.js, or art.en.js once the artwork branch is joined.
const drawn = [...new Set(Object.values(read(['art.en.js', 'art.js'].find(f => fs.existsSync(path.join(root, 'ministry/data', f)))))
  .filter(x => x.lesson).flatMap(x => (x.ages || [x.age]).map(age => `${age}/${x.lesson}`)))];

// Each does something if the thing is on the page, and says whether it did, so that the run can prove it acted. n is
// a number from the seed. They run in the page and do not wait for anything to settle.
const IN_LESSON = () => 'teach/children/' + (random(3) ? pick(lessons) : pick(drawn)), IN_GAMES = () => `teach/children/${pick(['LE', 'BA', 'RT'])}/games${random(3) ? '' : '/' + pick(lessons).split('/')[1]}`;
const ACTIONS = {
  'start an activity': {home: IN_GAMES, act: n => {
    for (const s of ['[data-act=exit]', '.gs-over [data-act=leave]']) { const b = document.querySelector('#game-stage ' + s); if (b) b.click(); } // a game is open: back to the list first
    if (document.querySelector('#game-stage')) return false;
    const list = [...document.querySelectorAll('#view [data-game]')], one = s => document.querySelector('#game-stage ' + s);
    if (!list.length) return false;
    list[n % list.length].click();
    if (!one('.gs-setup')) return false;
    one(`input[name=teams][value="${n % 4 + 1}"]`).click();
    one('[name=level]').value = n % 3 + 1;
    if (n % 5 === 0) one('[name=seconds]').selectedIndex = 1;
    one('.gs-play [data-act=start]').click();
    return true;
  }},
  'play': {home: IN_GAMES, act: n => {
    let did = 0;
    if (!document.querySelector('#game-stage')) { const b = document.querySelector('#view [data-game]'); if (!b) return false; b.click(); } // no game yet
    for (let i = 0; i < 12; i++) {
      const list = [...document.querySelectorAll('#game-stage :is(.gs-play, .gs-over:not([hidden])) button')].filter(b => !b.disabled);
      if (!list.length) break;
      list[(n + i * 7) % list.length].click(); did++;
      if (n % 9 === i) { const b = document.querySelector('#game-stage [data-act=pause]'); if (b) b.click(); } // the click before may have left the game
    }
    return did > 0;
  }},
  'class slides': {home: IN_LESSON, act: n => {
    if (!document.querySelector('#ministry-slides')) { const b = document.querySelector('#view [data-tool="slides"]'); if (!b) return false; b.click(); return true; }
    const key = k => dispatchEvent(new KeyboardEvent('keydown', {key: k, bubbles: true, cancelable: true}));
    for (let i = 0; i < n % 25; i++) { key(i % 6 === 5 ? 'ArrowLeft' : 'ArrowRight'); const a = document.querySelector('#ministry-slides [data-answer]'); if (a) a.click(); }
    const show = document.querySelector('#ministry-slides [data-show]'); // words, picture or both
    if (show) { show.selectedIndex = n % 3; show.dispatchEvent(new Event('change', {bubbles: true})); }
    if (n % 4 === 0) key('Escape');
    return true;
  }},
  'quiz of the lesson': {home: IN_LESSON, act: n => { const b = [...document.querySelectorAll('#view [data-quiz] button')].filter(x => !x.disabled); if (!b.length) return false; for (let i = 0; i < 4; i++) b[(n + i * 3) % b.length].click(); return true; }},
  'print': {home: IN_LESSON, act: n => { const b = [...document.querySelectorAll('#view [data-tool]:not([data-tool="slides"],[data-tool="schedule"])')]; if (!b.length) return false; b[n % b.length].click(); return true; }},
  'language': {act: n => { const b = document.querySelectorAll('#langs [data-lang]'); b[n % b.length].click(); return true; }},
  'choose, save or remove offline': {home: () => 'teach/children', act: n => {
    const card = [...document.querySelectorAll('#ministry-offline, #ministry-pictures, #ministry-coloring')], at = card[n % 5 < 3 ? 0 : n % card.length]; // mostly the lessons
    const tick = at ? [...at.querySelectorAll('input[type=checkbox]')] : [], button = at ? [...at.querySelectorAll('button')].filter(b => !b.disabled && b.getClientRects().length) : [];
    if (tick.length) tick[n % tick.length].click();
    if (!button.length) return false;
    button[n % 7 ? 0 : button.length - 1].click();
    return true;
  }},
};

const server = await slowServer(root, 'fast', {secure: true}), {net} = server;
const browser = await chromium.launch({...launchOptions, args: [...(launchOptions.args || []), server.trust, '--js-flags=--max-old-space-size=128']});
const done = {lessons: 0, 'connection cut': 0, 'picture failed': 0, turned: 0}, log = [];
try {
  const context = await browser.newContext({viewport: {width: 1024, height: 700}});
  await context.addInitScript(() => { window.print = () => setTimeout(() => dispatchEvent(new Event('afterprint')), 20); });
  const pages = [await context.newPage(), await context.newPage()], tools = [];
  let loads = 0;
  for (const page of pages) {
    page.on('load', () => loads++);
    page.on('dialog', d => d.dismiss());
    page.on('crash', () => { throw new Error('a page crashed'); });
    await page.goto(server.url + '#/teach/children');
    const cdp = await context.newCDPSession(page);
    await cdp.send('Performance.enable');
    await cdp.send('Emulation.setCPUThrottlingRate', {rate: 4});
    tools.push(cdp);
  }
  await pages[0].evaluate(() => navigator.serviceWorker.ready.then(() => 1));
  // What a page keeps in memory after everything it does not need any more was thrown away.
  const memory = async cdp => {
    await cdp.send('HeapProfiler.collectGarbage');
    const {metrics} = await cdp.send('Performance.getMetrics'), of = name => metrics.find(m => m.name === name).value;
    return {mb: of('JSHeapUsedSize') / 1e6, nodes: of('Nodes'), listeners: of('JSEventListeners')};
  };
  const go = (page, hash) => page.evaluate(h => { location.hash = '#/' + h; }, hash);
  const weak = () => Object.assign(net, {latency: 40, bytesPerSecond: 1.5e6, offline: false, fail: null});
  weak();
  console.log(`SEED=${SEED} STEPS=${STEPS}: ${lessons.length} lessons, ${drawn.length} with a picture`);
  let early = null;
  for (let i = 0; i < STEPS; i++) {
    const page = pages[random(4) ? 0 : 1], what = random(10);
    if (what < 3) {
      const hash = random(4) ? IN_LESSON() : IN_GAMES();
      log.push(hash); done.lessons++;
      await go(page, hash);
    } else if (what === 3) {
      const kind = pick(['connection cut', 'picture failed', 'turned']);
      log.push(kind); done[kind]++;
      if (kind === 'turned') await page.setViewportSize(pick([{width: 1024, height: 700}, {width: 390, height: 844}, {width: 844, height: 390}, {width: 1920, height: 1080}]));
      else if (kind === 'picture failed') net.fail = net.fail ? null : /ministry\/art\//;
      else { net.offline = true; await page.waitForTimeout(pick([100, 400, 900])); net.offline = false; }
    } else {
      const name = pick(Object.keys(ACTIONS)), {home, act} = ACTIONS[name], n = random(1000);
      let did = await page.evaluate(act, n);
      if (!did && home) {
        await go(page, home());
        for (let wait = 0; !did && wait < 6; wait++) { await page.waitForTimeout(pick([100, 200, 400])); did = await page.evaluate(act, n); }
      }
      if (did) { done[name] = (done[name] || 0) + 1; log.push(name); }
    }
    await page.waitForTimeout(pick([0, 0, 0, 30, 100, 250]));
    if (i === Math.floor(STEPS / 3)) early = await memory(tools[0]);
    if (i % 25 === 24) for (const p of pages) {
      const left = await p.evaluate(() => ({slides: document.querySelectorAll('#ministry-slides').length, lesson: /children\/(LE|BA|RT)\/[FTJLR]\d\d$/.test(location.hash), sheets: document.querySelectorAll('#ministry-print').length, games: document.querySelectorAll('#game-stage').length, gamesPage: /children\/(LE|BA|RT)\/games/.test(location.hash), closed: document.body.classList.contains('gs-open')}));
      assert.ok(left.games <= (left.gamesPage ? 1 : 0) && left.closed === !!left.games, 'a game stayed on another page: ' + JSON.stringify(left));
      assert.ok(left.slides <= (left.lesson ? 1 : 0) && left.sheets <= 1, 'something of an earlier page stayed: ' + JSON.stringify(left));
    }
  }
  assert.equal(loads, pages.length, 'a page reloaded itself');
  const never = [...Object.keys(done), ...Object.keys(ACTIONS)].filter(k => !done[k]);
  assert.ok(done.lessons > STEPS / 6 && !never.length, `never done: ${never}; ${JSON.stringify(done)}`);
  console.log('done:', JSON.stringify(done));

  // Everything must still answer. First every lesson with a picture: it comes whole, one quickly after another.
  Object.assign(net, {latency: 0, bytesPerSecond: Infinity, offline: false, fail: null});
  const page = pages[0], open = async (p, lesson) => {
    await go(p, 'teach/children/' + lesson);
    await p.waitForFunction(id => location.hash.endsWith(id) && document.querySelector(`#view a[href="#/teach/children/${id.replace('/', '/games/')}"]`) && [...document.querySelectorAll('#view [data-verse]')].every(d => d.querySelector('.vs')), lesson, {timeout: 60000});
  };
  await page.setViewportSize({width: 1024, height: 700});
  const some = drawn.filter((_, i) => i % Math.ceil(drawn.length / 40) === 0);
  for (const lesson of some) {
    await open(page, lesson);
    const files = await page.waitForFunction(() => { const i = [...document.querySelectorAll('#view svg[data-picture] image')]; return i.length && i.map(x => x.getAttribute('href')); }, null, {timeout: 60000}).then(x => x.jsonValue());
    const good = await page.evaluate(list => Promise.all(list.map(async src => { const i = new Image(); i.src = src; await i.decode(); return i.naturalWidth > 100; })), files);
    assert.ok(good.every(Boolean), lesson + ': ' + files);
  }
  console.log(`PASS pictures: ${some.length} lessons with a picture opened, each picture whole`);

  // Memory: long use does not fill it.
  await go(page, 'teach/children');
  await page.locator('#ministry-offline button').first().waitFor({timeout: 60000});
  await page.waitForTimeout(500);
  const late = await memory(tools[0]);
  console.log(`memory after a third of the steps ${early.mb.toFixed(1)} MB, ${early.nodes} nodes; at the end ${late.mb.toFixed(1)} MB, ${late.nodes} nodes`);
  assert.ok(late.mb < Math.max(60, early.mb * 1.6) && late.listeners < 5000, `memory grows: ${JSON.stringify([early, late])}`);

  // The downloads: whatever happened to them, they can be finished, and hold exactly the files of the list.
  await pages[1].close();
  await page.evaluate(() => { document.querySelector('#langs [data-lang="en"]').click(); });
  await page.reload();
  const packs = () => page.evaluate(() => (localStorage.getItem('fot-ministry') || '').split(','));
  for (const [id, wanted] of [['#ministry-offline', ['en.LE', 'en.BA', 'en.RT']], ['#ministry-pictures', ['art']]]) {
    const card = page.locator(id), save = card.locator('button').first();
    await card.waitFor({timeout: 60000});
    for (const box of await card.locator('input[type=checkbox]').all()) await box.check();
    // What was begun goes on by itself; for the rest the button is used, as a teacher would.
    for (let n = 0, now = await packs(); !wanted.every(x => now.includes(x)) || now.some(x => x.endsWith('~')) && id === '#ministry-pictures'; n++, now = await packs()) {
      assert.ok(n < 300, `${id} was never whole: ${await packs()}, ${await card.innerText()}`);
      await save.evaluate(b => { if (!b.hidden && !b.disabled) b.click(); });
      await page.waitForTimeout(300);
    }
  }
  const kept = await page.evaluate(async () => {
    const {files} = await (await fetch('ministry/pack.json')).json(), saved = localStorage.getItem('fot-ministry').split(',');
    const want = new Map(saved.flatMap(id => ['app', id.split('.')[0], id]).flatMap(part => files[part] || []).map(f => [f[0].split('?')[0], f[1]]));
    const bad = [];
    for (const [url, size] of want) {
      const hit = await caches.match(new URL(url, location.href).href, {ignoreSearch: true, ignoreVary: true});
      if (!hit || (await hit.arrayBuffer()).byteLength !== size) bad.push(url);
    }
    const aside = await caches.has('fot-ministry-next') ? (await (await caches.open('fot-ministry-next')).keys()).length : 0;
    return {saved, bad, files: want.size, aside};
  });
  assert.ok(['en.LE', 'en.BA', 'en.RT', 'art'].every(id => kept.saved.includes(id)), 'saved: ' + kept.saved);
  assert.deepEqual(kept.bad, [], 'files that are missing or not whole');
  assert.equal(kept.aside, 0, 'files of an unfinished download stayed');
  console.log(`PASS offline downloads: ${kept.files} files whole after ${done['choose, save or remove offline']} quick changes and ${done['connection cut']} cuts`);

  // Without internet: lessons with their verses and pictures, the slides, an activity.
  net.offline = true;
  await page.reload();
  for (const lesson of [...Array.from({length: 12}, () => pick(lessons)), pick(drawn)]) await open(page, lesson);
  await page.locator('#view svg[data-picture] image').first().waitFor({state: 'attached', timeout: 30000});
  await page.locator('#view [data-tool="slides"]').click();
  // The class view opens as it was last used. "Picture only" can be a single slide, so the words are chosen for the next step.
  await page.locator('#ministry-slides [data-show]').selectOption('text');
  await page.locator('#ministry-slides [data-go="1"]').click();
  await page.locator('#ministry-slides [data-shut]').click();
  await go(page, 'teach/children/BA/games');
  await page.locator('#view .mh[data-age=BA] [data-game="verse"]').waitFor({timeout: 60000}); await play(page, 'verse');
  await page.locator('#game-stage [data-pick]').first().waitFor({timeout: 60000});
  console.log('PASS without internet afterwards: 13 lessons, a picture, slides and an activity');
} catch (error) {
  console.error('last moves:', log.slice(-25).join('  '));
  throw error;
} finally {
  await browser.close();
  await server.close();
}
console.log('PASS ministry stress');
