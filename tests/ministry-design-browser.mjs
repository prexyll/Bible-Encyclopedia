// The ministry's pages and the game stage: the search, levels, pages and filters find the right lessons, and coming back
// keeps the place; every page fits every screen and can be read in all five themes; points, turns, pause and results are
// right; the keyboard, sound and full screen work. All 46 activities on every screen: tests/ministry-games-browser.mjs.
// What the questions say: tests/ministry-content-browser.mjs.
// Run:  node tests/ministry-design-browser.mjs [words of a part]
import assert from 'node:assert/strict';
import {chromium, launchOptions, root, fileURL, chooseLanguage} from './browser-support.mjs';
import {HOME, SIZES, THEMES, cards, look, open, scores, seeded, turn} from './ministry-play.mjs';

const app = fileURL(root), browser = await chromium.launch(launchOptions), errors = [];
// The same questions in the same order in every run, so a failure always comes back. SEED=7 tries another order.
const SEED = Number(process.env.SEED || 259); console.log(`SEED=${SEED}`);
const page = async ({size = [1280, 720], theme = 'classic', lang = 'EN', ...rest} = {}) => {
  const context = await browser.newContext({viewport: {width: size[0], height: size[1]}, ...rest}), p = await context.newPage();
  p.setDefaultTimeout(15000);
  p.on('pageerror', e => errors.push(e.message));
  await p.addInitScript(seeded, SEED);
  await p.addInitScript(t => { if (location.protocol !== 'about:' && !localStorage.getItem('be-theme')) localStorage.setItem('be-theme', t); }, theme);
  p.at = async hash => { await p.goto('about:blank'); await p.goto(app + hash); await p.waitForSelector('.mh h1'); await p.evaluate(() => document.fonts.ready); };
  await p.goto(app); if (lang !== 'EN') await chooseLanguage(p, lang.toLowerCase());
  return p;
};
const ok = async (p, where, game) => assert.deepEqual(await p.evaluate(look, game), [], where);
const parts = {};

parts['pages, every size and theme'] = async () => {
  await Promise.all(Object.entries(SIZES).map(async ([name, size], i) => {
    const p = await page({size, theme: THEMES[i % 5], lang: ['EN', 'TL', 'CEB'][i % 3]});
    for (const x of ['', '/LE', '/BA', '/RT', '/LE/games', '/RT/games', '/BA/games/J13', '/progress/BA', '/resources/RT', '/LE/J01', '/RT/T12']) { await p.at(HOME + x); await ok(p, `${name} ${x || 'home'}`); }
    await p.context().close();
  }));
};

parts['lessons: levels, pages, search, filters and coming back'] = async () => {
  const p = await page(); await p.addInitScript(() => { if (location.protocol !== 'about:' && !localStorage.getItem('fot-ministry-progress')) localStorage.setItem('fot-ministry-progress', JSON.stringify({done: {'RT-F01': 1, 'BA-F02': 1}, best: {'BA-trivia': 7}, box: {}})); });
  await p.at(HOME); assert.equal(await p.locator('.mh-age').count(), 4);
  for (const [age, count] of [['LE', 105], ['BA', 105], ['RT', 125]]) {
    await p.at(`${HOME}/${age}`); const seen = [], titles = () => p.$$eval('.mh-lesson a', l => l.map(a => [a.hash.split('/').at(-1), a.textContent]));
    assert.equal(await p.locator('.mh-lesson').count(), 12, 'twelve on a page');
    // Regression (v256): the list's own page button also said "Back", beside the Back of the header.
    assert.match(await p.locator('.mh-pages button').first().innerText(), /Previous/); assert.equal(await p.locator('#view button, #view a').filter({hasText: /^\s*(Back|Return)\s*$/}).filter({visible: true}).count(), 0, 'one Back, in the header');
    for (const level of await p.$$eval('[data-level]', l => l.map(b => b.dataset.level).filter(x => x !== 'all'))) {
      await p.click(`[data-level="${level}"]`);
      for (;;) { const now = await titles(); assert.ok(now.every(([id]) => id[0] === level)); now.forEach(([id, t]) => { seen.push(id); assert.equal(parseInt(t), seen.filter(x => x[0] === level).length, `${id} keeps its number`); }); const next = p.locator('.mh-pages button:last-child:not(:disabled)'); if (!await next.count()) break; await next.click(); }
    }
    assert.equal(seen.length, count); assert.equal(new Set(seen).size, count, 'each lesson once');
    await p.click('[data-level=all]'); await p.selectOption('[name=size]', '48'); assert.equal(await p.locator('.mh-lesson').count(), 48);
  }
  await p.at(`${HOME}/BA`); const find = async q => { await p.fill('.mh-find input', q); await p.waitForTimeout(400); return p.$$eval('.mh-lesson', l => l.map(x => [x.querySelector('a').hash.split('/').at(-1), x.textContent])); };
  assert.ok((await find('This Is My Beloved Son')).some(([id]) => id === 'J05'), 'by the lesson’s own title');
  assert.ok((await find('Jesus Is Baptized')).some(([id]) => id === 'J05'), 'by its subject');
  const genesis = await find('Genesis 3'); assert.ok(genesis.length && genesis.some(([, t]) => /Genesis 3/.test(t)), 'by reference');
  const topic = await find('forgiveness'); assert.ok(topic.some(([, t]) => !/forgiv/i.test(t)), 'by topic, also where the title does not name it'); assert.equal((await find('zzzz')).length, 0);
  await p.click('[data-reset]'); await p.click('[data-show=taught]'); assert.deepEqual(await p.$$eval('.mh-lesson a', l => l.map(a => a.hash.split('/').at(-1))), ['F02']);
  await p.click('[data-show=not]'); await p.selectOption('[name=size]', '12'); assert.match(await p.textContent('[role=status]'), /(^|\D)104(\D|$)/);
  // Open a lesson from page 2 of a search, and come back to the same place.
  await p.click('[data-show=all]'); await p.click('[data-level=T]'); await p.click('[data-page="2"]'); const before = await p.textContent('.mh-list');
  await p.click('.mh-lesson a'); await p.waitForSelector('article'); const opened = (await p.evaluate(() => location.hash)).split('/').at(-1); await p.goBack(); await p.waitForSelector('.mh-lesson');
  assert.equal(await p.textContent('.mh-list'), before, 'the same level and page'); assert.match(await p.getAttribute('.mh-btn.key', 'href'), new RegExp(`/BA/${opened}$`), 'continue with the last lesson');
  await p.click('[data-done]'); const kept = await p.evaluate(() => JSON.parse(localStorage.getItem('fot-ministry-progress')));
  assert.equal(Object.keys(kept.done).length, 3); assert.ok(kept.done['RT-F01'] && kept.done['BA-F02'] && kept.best['BA-trivia'] === 7, 'the records of before are kept');
  await p.context().close();
};

parts['all activities are offered, with their pictures, words and marks'] = async () => {
  for (const lang of ['EN', 'TL', 'CEB']) {
    const p = await page({lang}); await p.at(`${HOME}/BA/games`); assert.equal(await p.locator('[data-game]').count(), 46); assert.equal(await p.locator('.mh-group').count(), 6);
    const cards = await p.$$eval('[data-game]', l => l.map(b => [b.dataset.game, FOTIcons.has(b.dataset.game), b.querySelector('b').textContent.trim(), b.textContent.trim().length > b.querySelector('b').textContent.trim().length + 10]));
    assert.deepEqual(cards.filter(([, sign, name, about]) => !sign || !name || !about), []); assert.equal(new Set(cards.map(c => c[2])).size, 46, 'each has its own name');
    await p.at(`${HOME}/LE/games`); assert.equal(await p.locator('[data-game]').count(), 32); assert.equal(await p.locator('.mh [role=note]').count() >= 1, true, 'the draft note');
    await p.context().close();
  }
};

parts['links: an old one still leads there; from lesson to lesson; the right lesson everywhere'] = async () => {
  const p = await page();
  for (const [old, now] of [['/design', ''], ['/design/BA', '/BA'], ['/design/RT/games', '/RT/games']]) { await p.at(HOME + old); await p.waitForFunction(h => location.hash === h, HOME + now); }
  const {ready, order} = await p.evaluate(async () => { const add = FOTChildren.add; let c; FOTChildren.add = (k, v) => { if (k === 'course') c = v; add(k, v); }; await new Promise(r => { const s = document.createElement('script'); s.src = 'ministry/data/course.js'; s.onload = r; document.head.append(s); }); return {ready: c.ready, order: c.lessons.map(l => l.id)}; });
  for (const age of ['LE', 'BA', 'RT']) {
    const ids = order.filter(id => ready[`${age}-${id}`]); await p.at(`${HOME}/${age}/${ids[0]}`); assert.equal(await p.locator('[data-beside=back]').count(), 0);
    for (const [i, id] of ids.entries()) { // the whole way through the course with "next lesson"
      await p.waitForFunction(h => location.hash === h && document.querySelector('[data-tools] a')?.getAttribute('href') === h.replace(/\/([^/]+)$/, '/games/$1'), `${HOME}/${age}/${id}`);
      assert.equal(await p.locator('.mh').getAttribute('data-age'), age); if (i) assert.equal(await p.locator('[data-beside=back]').getAttribute('href'), `${HOME}/${age}/${ids[i - 1]}`);
      if (i < ids.length - 1) await p.locator('[data-beside=next]').evaluate(a => a.click()); else assert.equal(await p.locator('[data-beside=next]').count(), 0);
    }
  }
  // Activities of one lesson, and back to that lesson.
  await p.at(`${HOME}/BA/T12`); const title = await p.textContent('.mh h1'); await p.click('[data-tools] a'); await p.waitForSelector('[data-game]'); assert.ok((await p.textContent('.mh-head')).includes(title)); await p.click('.mh-head a[href$="/BA/T12"]'); await p.waitForSelector('article'); assert.equal(await p.textContent('.mh h1'), title);
  // The four entries at the top are on every page and keep the age group.
  for (const x of ['/RT', '/RT/games', '/RT/F10', '/resources/RT', '/progress/RT']) { await p.at(HOME + x); assert.deepEqual(await p.$$eval('.mh-nav a', l => l.map(a => a.hash)), ['/RT', '/RT/games', '/resources/RT', '/progress/RT'].map(y => HOME + y), x); }
  await p.context().close();
};

parts['true or false: whole sentences in three languages'] = async () => {
  const p = await page(); let whole = 0, asked = 0;
  await p.at(`${HOME}/BA/games`); await p.waitForFunction(() => typeof FOTGames !== 'undefined');
  for (const lang of ['en', 'tl', 'ceb']) for (const age of ['LE', 'BA', 'RT']) {
    const r = await p.evaluate(async ([age, lang]) => {
      await new Promise((yes, no) => { const s = document.createElement('script'); s.src = `ministry/data/quiz.${age}.${lang}.js`; s.onload = yes; s.onerror = no; const add = FOTChildren.add; FOTChildren.add = (k, v) => { window.quizRead = v; add(k, v); }; document.head.append(s); });
      const list = Object.values(window.quizRead.quiz).flat(), faults = []; let whole = 0;
      for (const q of list) { const one = FOTGames.whole(q); if (one) whole++; q.choices.forEach((c, i) => { const s = FOTGames.sentence(q, i, x => x), join = s.replace(/<[^>]+>/g, ' ');
        if (one && /_{2}/.test(join) || /undefined|The answer given|Ang ibinigay na sagot|Ang gihatag nga tubag/.test(join)) faults.push(join); if (!s.includes(c.trim())) faults.push(`without its answer: ${join}`);
        const stem = q.q.replace(/\s*(\.\.\.|…)$/, '').replace(/-$/, '').split('____')[0].trim(); if (!join.startsWith(stem)) faults.push(`not the words of the lesson: ${join}`); }); }
      return {all: list.length, whole, faults};
    }, [age, lang]);
    assert.deepEqual(r.faults, []); whole += r.whole; asked += r.all;
  }
  console.log(`     ${asked} quiz questions: ${whole} make one sentence, ${asked - whole} stay a question with an answer under it`);
  await p.context().close();
};

parts['points, turns, pause and results'] = async () => {
  const p = await page({reducedMotion: 'reduce'});
  await open(p, 'BA', 'challenge', {teams: 4, seconds: 60}); const questions = +(await p.textContent('.gs-count')).split('/')[1]; assert.equal(questions % 4, 0, 'the same number of questions for each team');
  const points = [0, 0, 0, 0];
  for (let i = 0; i < questions; i++) {
    assert.equal(await turn(p), i % 4); assert.deepEqual(await scores(p), points);
    await p.locator('[data-pick]').first().click(); const right = await p.locator('.gs-why.good').count(); points[i % 4] += right;
    assert.equal(await p.locator('.gs-tile.right').count(), 1); assert.deepEqual(await scores(p), points, 'a point only for the right answer');
    if (i === 0) { // pause: the time stands still, scores can be corrected, the turn can be given
      await p.keyboard.press('p'); await p.click('[data-fix="1,1"]'); points[1]++; await p.keyboard.press('p'); assert.deepEqual(await scores(p), points); }
    if (i === 1) { await p.keyboard.press('ArrowRight'); const at = await p.textContent('.gs-time'); await p.keyboard.press('p'); await p.waitForTimeout(2200); assert.ok(+at - +(await p.textContent('.gs-time')) <= 1, 'the time waits'); assert.equal(await p.$eval('.gs-main', e => getComputedStyle(e).visibility), 'hidden'); await p.keyboard.press('p'); continue; }
    await p.click('[data-act=next]');
  }
  const top = Math.max(...points), first = points.filter(x => x === top).length, title = await p.textContent('.gs-end h2');
  assert.match(title, top === 0 ? /Thank you/ : first > 1 ? /tie/ : /wins/); assert.equal(await p.locator('.gs-podium .top').count(), top ? first : 0);
  await p.click('[data-act=replay]'); await p.waitForSelector('[data-score]'); assert.deepEqual(await scores(p), [0, 0, 0, 0]);
  // Quiz Show: the team that chose gets the points of the question; each question is used once.
  await open(p, 'RT', 'quizshow', {teams: 2}); const show = [0, 0];
  for (let i = 0; i < 9; i++) { const who = await turn(p); assert.equal(who, i % 2); await p.locator('[data-cell]:not(:disabled)').first().click(); const worth = +(await p.textContent('.gs-label')).match(/(\d) /)[1]; await p.locator('[data-pick]').first().click(); if (await p.locator('.gs-why.good').count()) show[who] += worth; assert.deepEqual(await scores(p), show); await p.click('[data-to-board]'); }
  await p.click('[data-act=next]'); await p.waitForSelector('.gs-end');
  // Matching: a wrong pair gives nothing, and the turn passes. Scramble: a point only without a mistake.
  await open(p, 'BA', 'match', {teams: 2}); const a = await p.getAttribute('[data-side="0"]', 'data-pair'); await p.locator('[data-side="0"]').first().click(); await p.click(`[data-side="1"]:not([data-pair="${a}"])`); assert.deepEqual(await scores(p), [0, 0]); assert.equal(await turn(p), 1);
  await p.locator('[data-side="0"]').first().click(); await p.click(`[data-side="1"][data-pair="${a}"]`); assert.deepEqual(await scores(p), [0, 1]); assert.equal(await turn(p), 0);
  // One group: the best score is kept as before. Time that runs out gives no point.
  await open(p, 'LE', 'truefalse', {seconds: 15}); await p.waitForSelector('.gs-why', {timeout: 20000}); assert.deepEqual(await scores(p), [0]); await p.click('[data-act=next]');
  let sum = 0; while (!await p.locator('.gs-end').count()) { await p.keyboard.press('t'); sum += await p.locator('.gs-why.good').count(); await p.keyboard.press('ArrowRight'); }
  assert.equal(await p.evaluate(() => JSON.parse(localStorage.getItem('fot-ministry-progress') || '{"best":{}}').best['LE-truefalse'] || 0), sum); assert.match(await p.textContent('.gs-end'), /Accuracy/);
  await p.click('[data-act=leave]'); assert.equal(await p.locator('#game-stage').count(), 0); assert.equal(await p.evaluate(() => document.body.classList.contains('gs-open')), false);
  await p.context().close();
};

parts['full screen, keyboard, sound, verse and leaving'] = async () => {
  const p = await page(); await open(p, 'BA', 'trivia', {}, 'F02'); await p.waitForTimeout(500);
  await p.click('[data-act=full]'); await p.waitForFunction(() => document.fullscreenElement?.id === 'game-stage'); await p.keyboard.press('f'); await p.waitForFunction(() => !document.fullscreenElement);
  assert.equal(await p.getAttribute('[data-act=sound]', 'aria-pressed'), 'false', 'quiet until it is turned on'); await p.keyboard.press('m'); assert.equal(await p.getAttribute('[data-act=sound]', 'aria-pressed'), 'true');
  // The round holds questions with and without a verse under the answer (tests/ministry-quiz-links.test.mjs lists them). Each card shows
  // exactly the verses its question names; the first one that names a verse is used below. The order is the same in every run (SEED).
  const made = await cards(p), names = made.map(c => (c.why.match(/data-ref=/g) || []).length), at = names.findIndex(Boolean);
  assert.ok(names.includes(0) && at >= 0, `this round has both kinds: ${names}`);
  const answer = async i => { await p.waitForSelector('[data-pick]:not(:disabled)'); await p.keyboard.press('a'); await p.waitForSelector('.gs-why'); assert.equal(await p.locator('.gs-why a.ref').count(), names[i], made[i].ask); assert.ok((await p.textContent('.gs-why p')).trim(), 'it always says why'); };
  for (let i = 0; i <= at; i++) { if (i) await p.click('[data-act=next]'); await answer(i); }
  await p.locator('.gs-why a.ref').first().click(); await p.waitForSelector('.gs-verse'); assert.ok((await p.textContent('.gs-verse')).length > 20); await p.keyboard.press('Escape'); assert.equal(await p.locator('.gs-tile.right').count(), 1, 'the game is still there');
  await p.keyboard.press('Escape'); assert.match(await p.textContent('.gs-panel'), /Leave this game/); await p.keyboard.press('Escape'); assert.equal(await p.locator('.gs-panel').count(), 0);
  for (let i = at + 1; i < made.length; i++) { await p.click('[data-act=next]'); await answer(i); }
  await p.goBack(); await p.waitForFunction(() => !document.querySelector('#game-stage')); await p.context().close();
};

parts['letters can be read in all five themes'] = async () => {
  await Promise.all(THEMES.map(async theme => {
    const p = await page({theme, reducedMotion: 'reduce'}); const faint = () => p.evaluate(() => {
      const rgb = c => { const m = c.match(/[\d.]+/g).map(Number); return /^color\(srgb/.test(c) ? [m[0] * 255, m[1] * 255, m[2] * 255, m[3] ?? 1] : [m[0], m[1], m[2], m[3] ?? 1]; }, light = c => { const [r, g, b] = c.map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
      const out = []; for (const e of document.querySelectorAll('.mh *, .gs *')) { if (e.closest('svg, .gs-tile.other, :disabled, .mh-none, #ministry-offline') || ![...e.childNodes].some(n => n.nodeType === 3 && n.data.trim()) || !e.getClientRects().length) continue;
        let b = e, back; while (b) { const c = rgb(getComputedStyle(b).backgroundColor); if (c[3] > .9) { back = c; break; } b = b.parentElement; } const a = light(rgb(getComputedStyle(e).color).slice(0, 3)), z = light((back || [255, 255, 255]).slice(0, 3)), ratio = (Math.max(a, z) + .05) / (Math.min(a, z) + .05); if (ratio < 4.5) out.push(`${e.textContent.trim().slice(0, 25)} ${ratio.toFixed(1)}`); } return [...new Set(out)]; });
    for (const x of ['', '/LE', '/BA', '/RT', '/BA/games', '/progress/RT', '/resources/BA', '/LE/J01']) { await p.at(HOME + x); assert.deepEqual(await faint(), [], `${theme} ${x || 'home'}`); }
    for (const [age, kind, teams] of [['LE', 'trivia', 1], ['BA', 'challenge', 3], ['RT', 'quizshow', 2]]) { await open(p, age, kind, {teams}); assert.deepEqual(await faint(), [], `${theme} ${kind}`); }
    await p.context().close();
  }));
};

const some = process.argv.slice(2), queue = Object.entries(parts).filter(([n]) => !some.length || some.some(x => n.includes(x)));
let failed = 0;
for (const [name, part] of queue) try { const t = Date.now(); await part(); console.log(`PASS ${name} (${((Date.now() - t) / 1000).toFixed(0)} s)`); } catch (e) { failed++; console.log(`FAIL ${name}: ${e.message.slice(0, 900)}`); }
await browser.close();
if (errors.length) { failed++; console.log('Errors in the page:', [...new Set(errors)].slice(0, 5)); }
process.exitCode = failed ? 1 : 0;
