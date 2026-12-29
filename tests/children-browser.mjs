// Children and Youth Ministry: the fourth entry under Teach. Nothing of it is on the first page; each lesson file is
// loaded only when opened; quotations, verses and quiz work in the three languages; a lesson that cannot load says so.
// Run:  node tests/children-browser.mjs [computer|phone|landscape]
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {chromium, launchOptions, root, fileURL} from './browser-support.mjs';
import {look} from './ministry-play.mjs';

const app = fileURL(root), browser = await chromium.launch(launchOptions), shots = 'work/test-results/children';
fs.mkdirSync(shots, {recursive: true});
const LESSONS = [['LE', 'F08'], ['BA', 'F09'], ['RT', 'F10']];
const written = fs.readdirSync('ministry/data');
// Plays one whole round by using whatever the card offers, as a learner who guesses.
async function round(page, game, teams, where, shot, wide, level) {
  const box = page.locator('#game-stage');
  await page.locator(`#view [data-game="${game}"]`).click();
  await box.locator(`.gs-who label:has([value="${teams}"])`).click();
  if (level) await box.locator('[name=level]').selectOption(level);
  await box.locator('.gs-play [data-act=start]').click();
  await page.waitForFunction(() => document.querySelector('#game-stage [data-score]') && !document.querySelector('#game-stage .gs-setup'));
  const total = await box.locator('.gs-dots u').count() || 1;
  for (let n = 0; n < total; n++) {
    const card = box.locator('.gs-play');
    if (await box.locator('.gs-banner').count()) await box.locator('.gs-banner').evaluateAll(b => b.forEach(x => x.remove()));
    const click = async selector => card.locator(selector).first().click();
    if (await card.locator('[data-pick]').count()) {
      if (await card.locator('[data-clue]').count()) {
        await click('[data-clue]');
        assert.equal(await card.locator('[data-clue-card]:not(.shut)').count(), 2, where);
      }
      await click('[data-pick="0"]');
      const points = await box.locator('[data-score]').allInnerTexts();
      await card.locator('[data-pick="1"]').evaluate(b => b.click()); // a second choice is not counted
      assert.deepEqual(await box.locator('[data-score]').allInnerTexts(), points, where);
      assert.equal(await card.locator('[data-pick].right').count(), 1, where);
      assert.match(await card.locator('[data-pick].right').innerText(), /^✓/, where);
      assert.equal(await card.locator('[data-clue]').count(), 0, 'no more clues after the answer: ' + where);
    } else if (await card.locator('[data-piece]').count()) {
      // Try every piece until all are placed; a wrong one is refused and nothing is lost.
      for (let tries = 0; await card.locator('[data-piece]').count(); tries++) {
        assert.ok(tries < 80, where);
        const pieces = card.locator('[data-piece]'), count = await pieces.count();
        await pieces.nth(tries % count).click();
      }
      assert.ok(await card.locator('[data-slots] li.in').count() >= 3, where);
      assert.doesNotMatch(await box.locator('.gs-why').innerText(), /marked|Minarkahan|Gimarkahan/, where);
    } else if (await card.locator('[data-side]').count()) {
      const pairs = await card.locator('[data-side="0"]').count();
      for (let i = 0; i < pairs; i++) {
        const left = card.locator('[data-side="0"]:not([disabled])').first(), pair = await left.getAttribute('data-pair');
        await left.click();
        await card.locator(`[data-side="1"][data-pair="${pair}"]`).click();
      }
      assert.equal(await card.locator('button[data-side]:not([disabled])').count(), 0, where);
    } else if (await card.locator('[data-hide]').count()) {
      const before = await card.locator('[data-shown]').textContent();
      while (await card.locator('[data-hide]').count()) await click('[data-hide]');
      assert.doesNotMatch(await card.locator('[data-shown]').textContent(), /\p{L}/u, where);
      await click('[data-check]');
      assert.equal(await card.locator('[data-verse-text]').evaluate(e => e.firstChild.textContent), before, 'the verse comes back exactly: ' + where);
      await click(n % 2 ? '[data-said="1"]' : '[data-said="0"]');
      assert.doesNotMatch(await box.locator('.gs-why').innerText(), /marked|Minarkahan|Gimarkahan/, where);
    } else if (await card.locator('[data-flip]').count()) {
      await click('[data-flip]');
      await click(n % 2 ? '[data-said="1"]' : '[data-said="0"]');
      assert.doesNotMatch(await box.locator('.gs-why').innerText(), /marked|Minarkahan|Gimarkahan/, where);
    } else {
      await click('[data-go]');
      await click('[data-check]');
      await click(n % 2 ? `[data-team="${teams - 1}"]` : '[data-team="-1"]');
      assert.doesNotMatch(await box.locator('.gs-why').innerText(), /marked|Minarkahan|Gimarkahan/, where);
    }
    if (!n) {
      assert.deepEqual(await page.evaluate(look, true), [], where);
      assert.ok(!/\[|undefined|NaN/.test(await box.innerText()), where);
      if (shot) await page.screenshot({path: shot});
    }
    await click('[data-act=next]');
  }
  await box.locator('.gs-end').waitFor();
  const sum = +(await box.locator('.gs-end dd').first().innerText()).match(/\d+/)[0];
  assert.ok(sum >= 0 && sum <= total * 6, `${where}: ${sum}`);
  await box.locator('.gs-end [data-act=leave]').click();
  await box.waitFor({state: 'detached'});
}
try {
  // The three languages at the same time; each screen after the other.
  await Promise.all(['en', 'tl', 'ceb'].map(async lang => { for (const [width, height, name] of [[1366, 768, 'computer'], [390, 844, 'phone'], [844, 390, 'landscape']].filter(x => !process.argv[2] || process.argv[2] === x[2])) {
    const context = await browser.newContext({viewport: {width, height}, hasTouch: width < 1000, isMobile: width < 700, reducedMotion: 'reduce'});
    await context.addInitScript(l => { try { localStorage.setItem('be-lang', l); } catch {} }, lang);
    const page = await context.newPage(), errors = [], asked = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('request', r => { if (r.url().includes('/ministry/')) asked.push(r.url().split('/ministry/')[1].split('?')[0]); });
    const wide = () => page.evaluate(() => { const v = document.querySelector('#view'); return v.scrollWidth - v.clientWidth; });
    await page.goto(app + '#/time'); await page.waitForTimeout(800);
    await page.goto(app + '#/teach');
    const entries = page.locator('#view .section-link');
    await entries.nth(3).waitFor();
    assert.equal(await entries.count(), 4);
    assert.equal(await entries.nth(3).getAttribute('href'), '#/teach/children');
    assert.deepEqual(asked, [], 'nothing of the ministry before it is opened');
    if (lang === 'en') await page.screenshot({path: `${shots}/teach-${name}.png`});
    await entries.nth(3).click();
    await page.locator('#view .mh-age[href="#/teach/children/LE"]').waitFor();
    assert.deepEqual(asked, ['view.js', 'data/course.js', 'ministry.css', `ui.${lang}.js`, 'icons.js', 'home.js'], 'only what the first page shows, and one language');
    for (const [age, id] of LESSONS) {
      await page.goto(app + '#/teach/children/' + age);
      // Every written lesson opens from the list, once, under its level.
      await page.locator('#view [data-level]').first().waitFor();
      assert.equal(await page.locator('#view [data-level]:not([data-level=all])').count(), age === 'RT' ? 5 : 4, 'four levels, and Real Life for youth only');
      await page.locator('#view [data-level=all]').click();
      await page.locator('#view [name=size]').selectOption('48');
      const listed = [];
      for (;;) { listed.push(...await page.locator('#view .mh-lesson a').evaluateAll(l => l.map(a => a.hash.split('/').at(-1)))); const next = page.locator('#view .mh-pages button:last-child:not(:disabled)'); if (!await next.count()) break; await next.click(); }
      assert.deepEqual(listed.sort(), written.filter(f => f.startsWith(`${age}-`) && f.endsWith('.en.js')).map(f => f.slice(3, 6)).sort(), 'exactly the written lessons open');
      await page.locator(`#view [data-level=${id[0]}]`).click();
      const link = page.locator(`#view .mh-lesson a[href="#/teach/children/${age}/${id}"]`);
      await link.click();
      await page.locator('#view [data-quiz]').first().waitFor();
      await page.waitForFunction(() => [...document.querySelectorAll('#view [data-verse]')].every(d => d.querySelector('.vs')));
      const where = `${age}-${id} ${lang} ${name}`;
      assert.equal(await page.locator('#view article').getAttribute('lang'), {en: 'en', tl: 'fil', ceb: 'ceb'}[lang], where);
      assert.match(await page.locator('#view [role=note]').first().innerText(), /Draft|Burador/, where);
      assert.ok(!(await page.locator('#view article').innerText()).includes('[' ), 'every verse mark became a link: ' + where);
      assert.ok(await page.locator('#view article a.ref').count() >= 5, where);
      assert.ok(await wide() <= 1, 'nothing runs off the side: ' + where);
      assert.equal(asked.filter(f => f.startsWith(`data/${age}-${id}.`)).join(), `data/${age}-${id}.${lang}.js`, 'only this lesson in this language');
      if (lang === 'en' || name === 'computer') await page.screenshot({path: `${shots}/${age}-${lang}-${name}.png`});
      // A wrong choice shows the right one and why; the right choice says so.
      const box = page.locator('#view [data-quiz="0"]');
      const right = await page.evaluate(k => FOTChildren && k, `${age}-${id}`) && JSON.parse(fs.readFileSync(`ministry/data/${age}-${id}.${lang}.js`, 'utf8').split(`FOTChildren.add("${age}-${id}.${lang}",`)[1].trim().slice(0, -2)).quiz[0].correct;
      await box.locator(`[data-choice="${right === 0 ? 1 : 0}"]`).click();
      assert.match(await box.locator('[role=status]').innerText(), /Not yet|Hindi pa|Dili pa/, where);
      assert.equal(await box.locator(`[data-choice="${right}"].main`).count(), 1, where);
      assert.match(await box.locator(`[data-choice="${right}"]`).innerText(), /^✓ /, where);
      assert.match(await box.locator(`[data-choice="${right === 0 ? 1 : 0}"]`).innerText(), /^✗ /, where);
      await box.locator(`[data-choice="${right}"]`).click();
      assert.deepEqual((await box.locator('[data-choice]').allInnerTexts()).filter(x => /^[✓✗]/.test(x)).length, 1, 'one mark after the right choice: ' + where);
      assert.match(await box.locator('[role=status]').innerText(), /Correct|Tama|Husto/, where);
      await page.locator('#view details summary').click();
      assert.ok(await page.locator('#view details li').count() >= 5, where);
      assert.ok(await wide() <= 1, 'teacher guide: ' + where);
    }
    await page.locator('#back').click();
    await page.locator(`#view .mh-lesson a[href="#/teach/children/RT/F10"]`).waitFor();
    if (lang !== 'en') {
      // A lesson with no translation yet is shown in English and says so. Stated here, so it stays tested
      // after every lesson is translated.
      const course = JSON.parse(fs.readFileSync('ministry/data/course.js', 'utf8').split('FOTChildren.add("course",')[1].trim().slice(0, -2));
      course.ready['LE-T01'] = ['en'];
      await page.evaluate(c => FOTChildren.add('course', c), course);
      await page.goto(app + '#/teach/children/LE/T01');
      await page.locator('#view [data-quiz]').first().waitFor();
      assert.equal(await page.locator('#view article').getAttribute('lang'), 'en');
      assert.equal(await page.locator('#view [role=note]').count(), 2, 'says it is in English, and that it is a draft');
    }
    // Activities: each engine plays a full round from the lessons' own questions and verses.
    // Regression: they once loaded every lesson file of the age group. Now one question index serves them all.
    await page.goto(app + '#/time'); await page.reload();
    asked.length = 0;
    await page.goto(app + '#/teach/children/BA/games');
    await page.locator('#view [data-game="trivia"]').waitFor();
    assert.deepEqual(asked.filter(f => /^data\/(LE|BA|RT)-/.test(f)), [], 'no lesson file for the activities');
    assert.equal(asked.filter(f => f === `data/quiz.BA.${lang}.js`).length, 1);
    // A Bible book that does not load is said, and the next try works.
    await page.evaluate(() => { window.realBook = window.loadBook; window.loadBook = () => Promise.reject(new Error('offline')); });
    await page.locator('#view [data-game="verse"]').click();
    await page.locator('#game-stage .gs-play [data-act=start]').click();
    await page.locator('#game-stage [role=alert]:not(:empty)').waitFor();
    await page.locator('#game-stage [data-act=exit]').click();
    await page.evaluate(() => { window.loadBook = window.realBook; });
    for (const [game, teams] of [['trivia', 1], ['truefalse', 2], ['who', 1], ['detective', 2], ['verse', 1], ['scramble', 1], ['disappear', 2], ['match', 2], ['books', 1], ['timeline', 2], ['drill', 2], ['flashcards', 2], ['reference', 1], ['categories', 2]]) {
      await round(page, game, teams, `${game} ${lang} ${name}`, lang === 'en' || name === 'phone' ? `${shots}/${game}-${lang}-${name}.png` : '', wide);
    }
    // One lesson: its own activities, its classroom view, its printed sheets.
    await page.goto(app + '#/teach/children/BA/T12');
    await page.locator('#view [data-tools] a').click();
    await page.locator('#view [data-game="who"]').waitFor();
    assert.deepEqual((await page.locator('#view [data-game]').evaluateAll(b => b.map(x => x.dataset.game))).filter(g => ['match', 'books', 'categories', 'timeline'].includes(g)), [], 'T12 has no timeline event, and book games belong to no lesson');
    for (const game of ['trivia', 'who', 'detective', 'verse', 'flashcards', 'reference', 'drill']) {
      await round(page, game, 1, `lesson ${game} ${lang} ${name}`, '', wide);
    }
    await page.goto(app + '#/teach/children/BA/T12');
    await page.locator('#view [data-tool="slides"]').click();
    const slides = page.locator('#ministry-slides');
    await slides.waitFor();
    assert.equal(await page.evaluate(() => presenting()), true, 'an update waits while the class is looking');
    const total = +(await slides.locator('[data-at]').innerText()).split('/')[1];
    assert.ok(total > 10);
    for (let n = 1; n < total; n++) {
      if (await slides.locator('[data-answer]').count()) await slides.locator('[data-answer]').click();
      assert.ok(await slides.locator('[data-slide]').evaluate(x => x.scrollWidth - x.clientWidth) <= 1, `slide ${n} ${lang} ${name}`);
      if (n === 4 && lang === 'en') await page.screenshot({path: `${shots}/slides-${name}.png`});
      await page.keyboard.press('ArrowRight');
    }
    assert.equal(await slides.locator('[data-at]').innerText(), `${total} / ${total}`);
    assert.doesNotMatch(await slides.innerText(), /\[|undefined|NaN/);
    await page.keyboard.press('Escape');
    assert.equal(await slides.count(), 0);
    assert.equal(await page.evaluate(() => presenting()), false);
    for (const kind of ['student', 'teacher']) {
      await page.evaluate(() => { window.printed = 0; window.print = () => { window.printed++; }; });
      await page.locator(`#view [data-tool="${kind}"]`).click();
      await page.waitForFunction(() => window.printed === 1);
      const text = await page.locator('#ministry-print').textContent();
      assert.doesNotMatch(text.replace(/<style>[\s\S]*<\/style>/, ''), /undefined|NaN/, kind);
      assert.equal(text.includes('✓'), kind === 'teacher', 'the student sheet does not give the answers');
      if (lang === 'en' && name === 'computer') {
        await page.emulateMedia({media: 'print'});
        await page.screenshot({path: `${shots}/sheet-${kind}.png`, fullPage: true});
        await page.emulateMedia({media: 'screen'});
      }
      await page.evaluate(() => dispatchEvent(new Event('afterprint')));
      assert.equal(await page.locator('#ministry-print').count(), 0);
    }
    await page.goto(app + '#/teach/children/resources');
    await page.locator('#view article h2').first().waitFor();
    assert.equal(await page.locator('#view article h2').count(), 6);
    assert.ok(await wide() <= 1, 'resources ' + name);
    // Each age starts at its own level, and ages 3–6 have no Sword Drill.
    for (const [age, level] of [['LE', '1'], ['BA', '2'], ['RT', '3']]) {
      await page.goto(app + `#/teach/children/${age}/games`);
      await page.locator(`#view .mh[data-age=${age}] [data-game="who"]`).waitFor();
      assert.equal(await page.locator('#view [data-game="drill"]').count(), age === 'LE' ? 0 : 1);
      await page.locator('#view [data-game="who"]').click();
      assert.equal(await page.locator('#game-stage [name=level]').inputValue(), level, `${age} ${lang} ${name}`);
      await page.keyboard.press('Escape');
    }
    // Every level of every activity plays through, on one screen size.
    if (name === 'phone') for (const level of ['1', '2', '3']) for (const game of ['trivia', 'truefalse', 'who', 'detective', 'verse', 'scramble', 'disappear', 'match', 'books', 'timeline', 'drill']) {
      await round(page, game, 1, `${game} level ${level} ${lang}`, '', wide, level);
    }
    // The timer is off until chosen. When it runs out the answer is shown; leaving the page stops it.
    if (lang === 'en') {
      await page.clock.install();
      await page.goto(app + '#/time'); await page.reload(); await page.goto(app + '#/teach/children/BA/games');
      const stage = page.locator('#game-stage'), begin = async (game, seconds) => { await page.locator(`#view [data-game="${game}"]`).click(); if (seconds) await stage.locator('[name=seconds]').selectOption(seconds); await stage.locator('.gs-play [data-act=start]').click(); await stage.locator('[data-score]').first().waitFor(); };
      for (const game of ['who', 'scramble', 'match', 'disappear', 'drill']) {
        await page.locator(`#view [data-game="${game}"]`).click();
        assert.equal(await stage.locator('[name=seconds]').inputValue(), '0', 'the timer is off until chosen');
        assert.equal(await page.evaluate(() => presenting()), true, 'an update waits during a round');
        await page.keyboard.press('Escape');
        await begin(game, '30');
        if (game === 'drill') { assert.ok(await stage.locator('[data-time]').isHidden(), 'the clock starts with the reference'); await stage.locator('[data-go]').click(); }
        assert.equal(await stage.locator('[data-time]').innerText(), '30');
        await page.clock.runFor(31000);
        await page.waitForFunction(() => /Time is up/.test(document.querySelector('#game-stage').textContent), null, {polling: 50});
        if (game === 'drill') await stage.locator('[data-team="-1"]').click();
        await stage.locator('.gs-play [data-act=next]').waitFor();
        assert.equal(await stage.locator('[data-score]').first().innerText(), '0', 'no point when the time runs out');
        await stage.locator('[data-act=exit]').click(); await stage.locator('.gs-over [data-act=leave]').click();
        assert.equal(await page.evaluate(() => presenting()), false);
      }
      await begin('who', '30');
      await page.evaluate(() => { location.hash = '#/teach'; });
      await page.locator('#view a[href="#/teach/children"]').waitFor();
      await page.clock.runFor(60000);
      assert.equal(await page.evaluate(() => presenting()), false);
      assert.equal(await stage.count(), 0, 'the game is gone with its page');
    }
    // A lesson file that does not come says so and can be tried again.
    if (lang === 'en') {
      await page.goto(app + '#/time'); await page.reload(); await page.goto(app + '#/teach/children');
      await page.locator('#view .mh-age[href="#/teach/children/LE"]').waitFor();
      await page.evaluate(() => { window.realFetch = fetchScript; window.fetchScript = src => src.includes('ministry/data/LE-F08') ? Promise.reject(new Error(src)) : window.realFetch(src); location.hash = '#/teach/children/LE/F08'; });
      await page.locator('#view [role=alert]').waitFor();
      await page.evaluate(() => { window.fetchScript = window.realFetch; });
      await page.getByRole('button', {name: 'Retry'}).click();
      await page.locator('#view [data-quiz]').first().waitFor();
    }
    assert.deepEqual(errors, []);
    await context.close();
    console.log(`PASS ${lang} ${name}`);
  } }));
} finally { await browser.close(); }
