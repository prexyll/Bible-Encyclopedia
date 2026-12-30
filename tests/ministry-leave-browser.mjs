// A reader leaves a ministry page, comes back or changes the language while something still loads or a game is open.
// What comes late may then touch nothing: no page error, no message, no old words over the new page, no sheet or slides
// of the page before. (v254: closing a game drew the Activities page although its cards were gone.)
// Run:  node tests/ministry-leave-browser.mjs
import assert from 'node:assert/strict';
import {chromium, launchOptions, root, serve} from './browser-support.mjs';
import {HOME, start, finish} from './ministry-play.mjs';

const served = await serve(root), browser = await chromium.launch(launchOptions), failed = [];
const visit = async (at, lang = 'en') => {
  const context = await browser.newContext({viewport: {width: 1024, height: 700}, serviceWorkers: 'block', reducedMotion: 'reduce'}), p = await context.newPage(); p.setDefaultTimeout(15000);
  p.errors = []; p.alerts = []; p.on('pageerror', e => p.errors.push(e.message)); p.on('dialog', d => { p.alerts.push(d.message()); return d.dismiss(); });
  await p.addInitScript(l => { localStorage.setItem('be-lang', localStorage.getItem('be-lang') || l); globalThis.__prints = 0; window.print = () => { __prints++; }; }, lang);
  // Files are held until they are let go: only then does a page that is no longer there get its answer.
  p.hold = async (files, answer = r => r.continue()) => { const waiting = []; let open = false; await p.route(files, r => { if (open) return answer(r); waiting.push(r); }); return {asked: async () => { for (let i = 0; i < 200 && !waiting.length; i++) await p.waitForTimeout(25); assert.ok(waiting.length, `${files} was not asked for`); }, letGo: async () => { open = true; await Promise.all(waiting.map(answer)); await p.waitForTimeout(400); }}; };
  p.go = h => p.evaluate(x => { location.hash = x; }, h);
  await p.goto(served.url + at); await p.locator('.mh h1').waitFor(); return p;
};
const quiet = p => { assert.deepEqual(p.errors, [], 'page errors'); assert.deepEqual(p.alerts, [], 'messages'); };
const parts = {
  // The address is the same again before the browser says that it changed: the page is new, its cards are not there yet.
  'a game is open, the reader leaves and is back at once': async () => {
    for (const age of ['LE', 'BA', 'RT']) for (const other of [`${HOME}/${age}`, HOME, '#/bible/43/3']) {
      const p = await visit(`${HOME}/${age}/games`); await p.locator('[data-game="trivia"]').click(); await start(p);
      await p.evaluate(h => { const back = location.hash; location.hash = h; location.hash = back; }, other);
      await p.locator('#game-stage').waitFor({state: 'detached'}); await p.locator('#view [data-game="trivia"]').waitFor(); quiet(p);
      assert.equal(await p.locator('#view [data-game]').count(), age === 'LE' ? 32 : 46); await p.context().close();
    }
  },
  // The Activities page is drawn again under the open game and still waits for its files when the game closes.
  'a game closes while the page under it still loads': async () => {
    for (const age of ['LE', 'BA', 'RT']) {
      const p = await visit(`${HOME}/${age}/games`), held = await p.hold(`**/data/quiz.${age}.tl.js*`); await p.locator('[data-game="trivia"]').click(); await start(p);
      await p.evaluate(() => document.querySelector('#langs [data-lang="tl"]').click()); await held.asked();
      if (await p.locator('#game-stage').count()) { await p.locator('[data-act=exit]').click(); await p.locator('[data-act=leave]').click(); await p.locator('#game-stage').waitFor({state: 'detached'}); }
      await held.letGo(); await p.locator('#view [data-game="trivia"]').waitFor(); quiet(p); assert.match(await p.locator('.mh').innerText(), /Mga gawain/); await p.context().close();
    }
  },
  'a game is closed as usual: its best score is on the card, and the card has the focus': async () => {
    const p = await visit(`${HOME}/BA/games`); await p.locator('[data-game="facts"]').click(); await start(p);
    while (!await p.locator('.gs-end').count()) { await finish(p); await p.locator('.gs-play [data-act=next]').click(); }
    await p.locator('[data-act=exit]').click(); await p.locator('#game-stage').waitFor({state: 'detached'});
    assert.match(await p.locator('[data-game="facts"]').innerText(), /★ \d+/); assert.equal(await p.evaluate(() => document.activeElement.dataset.game), 'facts'); quiet(p); await p.context().close();
  },
  'the words of a search come after the reader has left, or has left and come back': async () => {
    for (const back of [false, true]) {
      const p = await visit(`${HOME}/BA`), held = await p.hold('**/data/quiz.BA.*'); await p.fill('.mh-find input', 'faith'); await held.asked();
      await p.go('#/teach'); await p.locator('.section-grid').waitFor(); if (back) { await p.go(`${HOME}/BA`); await p.locator('.mh-find input').waitFor(); await p.fill('.mh-find input', 'Moses'); }
      const before = await p.locator('#view').innerHTML(); await held.letGo(); quiet(p);
      if (!back) assert.equal(await p.locator('#view').innerHTML(), before); else { assert.equal(await p.inputValue('.mh-find input'), 'Moses'); assert.ok(await p.locator('.mh-lesson').count()); }
      await p.context().close();
    }
  },
  'the language changes while a page waits for the first one: the last choice stays': async () => {
    for (const [at, file] of [['/BA', 'titles.en'], ['/BA/games', 'quiz.BA.en'], ['/BA/J05', 'BA-J05.en'], ['/resources/BA', 'resources.en']]) {
      const p = await visit(HOME), held = await p.hold(`**/data/${file}.js*`); await p.go(HOME + at); await held.asked();
      await p.locator('#langs [data-lang="tl"]').click(); await p.locator('.mh-nav').waitFor(); await p.waitForFunction(() => [...document.querySelectorAll('[data-verse]')].every(d => d.textContent.trim())); const seen = await p.locator('.mh').innerText(); await held.letGo(); quiet(p);
      assert.equal(await p.locator('.mh').innerText(), seen, `${at}: English came over the Tagalog page`); await p.context().close();
    }
  },
  'slides, a printed sheet and the service schedule come too late': async () => {
    for (const [name, file] of [['slides', '**/ministry/classroom.js*'], ['student', '**/ministry/classroom.js*'], ['schedule', '**/js/fot-control-center.js*'], ['slides', '**/data/bible/**']]) for (const back of [false, true]) {
      const p = await visit(`${HOME}/BA/J05`); await p.waitForFunction(() => [...document.querySelectorAll('[data-verse]')].every(d => d.textContent.trim()));
      if (file.includes('bible')) await p.evaluate(() => { const real = verses; globalThis.__late = []; globalThis.verses = (...a) => new Promise(go => __late.push(() => go(real(...a)))); });
      const held = file.includes('bible') ? {asked: () => p.waitForFunction(() => __late.length), letGo: async () => { await p.evaluate(() => __late.splice(0).forEach(f => f())); await p.waitForTimeout(400); }} : await p.hold(file);
      await p.locator(`[data-tool="${name}"]`).click(); await held.asked(); await p.go(`${HOME}/BA/J06`); if (back) { await p.waitForTimeout(150); await p.go(`${HOME}/BA/J05`); } await p.locator(`[data-tools] a[href$="/${back ? 'J05' : 'J06'}"]`).waitFor(); await held.letGo();
      quiet(p); assert.equal(await p.locator('#ministry-slides').count(), 0, `${name}: slides of the page before`); assert.equal(await p.evaluate(() => __prints), 0, `${name}: printed`); assert.equal((await p.locator('[data-tool-note]').innerText()).trim(), ''); await p.context().close();
    }
  },
  'a file fails after the reader has left: no message on the next page': async () => {
    for (const [at, button] of [['/BA/J05', '[data-tool="student"]'], ['/resources/BA', '[data-sheet="record"]']]) {
      const p = await visit(HOME + at), held = await p.hold('**/ministry/classroom.js*', r => r.abort()); await p.locator(button).click(); await held.asked(); await p.go('#/teach'); await p.locator('.section-grid').waitFor(); await held.letGo(); quiet(p); await p.context().close();
    }
    // Still there: the reader is told.
    const p = await visit(`${HOME}/resources/BA`), held = await p.hold('**/ministry/classroom.js*', r => r.abort()); await p.locator('[data-sheet="record"]').click(); await held.asked(); await held.letGo(); assert.ok((await p.locator('[data-note]').innerText()).trim()); assert.deepEqual(p.errors, []); await p.context().close();
  },
  'nothing of a ministry page answers on the page after it': async () => {
    for (const at of ['', '/BA', '/BA/games', '/BA/J05', '/resources/BA', '/progress/BA']) {
      const p = await visit(HOME + at); await p.go('#/print'); await p.waitForFunction(() => !document.querySelector('#view .mh') && document.querySelector('#view h1'));
      await p.evaluate(() => { const box = document.createElement('div'); box.innerHTML = '<select name="size"><option>12<option>24</select><button data-cat="1" data-level="x" data-tool="student" data-jump="0">x</button>'; document.querySelector('#view').append(box); box.querySelector('select').dispatchEvent(new Event('change', {bubbles: true})); box.querySelector('select').dispatchEvent(new Event('input', {bubbles: true})); box.querySelector('button').click(); });
      await p.waitForTimeout(50); quiet(p); await p.context().close();
    }
  },
};
try {
  await Promise.all([0, 1, 2].map(async k => { for (const [i, [name, run]] of Object.entries(parts).entries()) if (i % 3 === k) try { await run(); console.log(`PASS ${name}`); } catch (e) { failed.push(name); console.log(`FAIL ${name}: ${e.message.slice(0, 500)}`); } }));
  assert.deepEqual(failed, []);
} finally { await browser.close(); await served.close(); }
