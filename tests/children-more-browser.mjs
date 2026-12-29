// Children and Youth Ministry: every activity beyond the first fourteen, a lesson in the Presentation Control Center,
// the lesson plan and printed sheets, and progress kept on the device.
// Run:  node tests/children-more-browser.mjs
import assert from 'node:assert/strict';
import {chromium, launchOptions, root, fileURL} from './browser-support.mjs';
import {start, finish, scores, look} from './ministry-play.mjs';

const app = fileURL(root), browser = await chromium.launch(launchOptions);
// The activities of ministry/games-more.js, by age. Ages 3–6 have none that needs reading or writing.
const ALL = ['whosaid', 'riddles', 'mysteries', 'correction', 'review', 'places', 'journeys', 'family', 'kings', 'prophets', 'prophecy', 'crossword', 'wordsearch', 'bingo', 'secret', 'taboo', 'escape', 'facts', 'rightly', 'salvation', 'doctrine', 'situations', 'gospel', 'apologetics', 'quizshow', 'challenge', 'progressive', 'charades', 'drawing', 'treasure', 'peer', 'discussion'];
const LITTLE = ['whosaid', 'riddles', 'mysteries', 'places', 'family', 'bingo', 'taboo', 'facts', 'salvation', 'doctrine', 'situations', 'gospel', 'quizshow', 'challenge', 'progressive', 'charades', 'drawing', 'treasure', 'peer', 'discussion'];

// Plays one round: every second card right, the others wrong. The points of the end are the points that were earned.
async function round(page, game, where) {
  const box = page.locator('#game-stage');
  await page.locator(`#view [data-game="${game}"]`).click();
  await start(page);
  for (let n = 0; !await box.locator('.gs-end').count(); n++) {
    assert.ok(n < 40, 'never ends: ' + where);
    const [before] = await scores(page);
    const kind = await finish(page, n % 2 === 0).catch(e => { throw Error(`${where}, card ${n + 1}: ${e.message}`); }); // says which game stopped
    if (kind === 'cross') { // a wrong check keeps the round open
      await box.locator('[data-check]').click();
      assert.equal(await box.locator('.gs-play [data-act=next]').count(), 0, 'wrong letters are not accepted: ' + where);
      break;
    }
    const [after] = await scores(page);
    if (['choice', 'lock', 'order', 'hide', 'flash', 'spot', 'secret', 'reveal', 'drill'].includes(kind)) assert.equal(after - before, n % 2 === 0 ? 1 : 0, `${where}, card ${n + 1}`);
    assert.doesNotMatch(await box.innerText(), /undefined|NaN|\[object|\[[A-Z1-3]/, where);
    assert.deepEqual(await page.evaluate(look, true), [], `${where}, card ${n + 1}`);
    await box.locator('.gs-play [data-act=next]').click();
  }
  await box.locator('[data-act=exit]').click();
  if (await box.locator('.gs-over [data-act=leave]').count()) await box.locator('.gs-over [data-act=leave]').click();
  await box.waitFor({state: 'detached'});
}

try {
  await Promise.all([['en', 390, 844], ['tl', 1366, 768], ['ceb', 844, 390]].map(async ([lang, width, height]) => {
    const context = await browser.newContext({viewport: {width, height}, reducedMotion: 'reduce'});
    const page = await context.newPage(), errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(app + '#/time');
    await page.evaluate(l => localStorage.setItem('be-lang', l), lang);
    await page.reload();
    for (const [age, wanted] of [['LE', LITTLE], ['BA', ALL], ['RT', ALL]]) {
      await page.goto(app + `#/teach/children/${age}/games`);
      await page.locator(`#view .mh[data-age=${age}] [data-game="bingo"]`).waitFor();
      const offered = await page.locator('#view [data-game]').evaluateAll(b => b.map(x => x.dataset.game));
      assert.deepEqual(offered.filter(g => ALL.includes(g)).sort(), [...wanted].sort(), `${age} ${lang}`);
      assert.equal(offered.length, age === 'LE' ? 32 : 46, `${age} ${lang}`);
      assert.equal(await page.locator('#view .mh-group').count(), 6, 'six groups');
      // Each language plays one age group whole; together the three cover every age.
      if (age === {en: 'BA', tl: 'RT', ceb: 'LE'}[lang]) for (const game of wanted) await round(page, game, `${game} ${age} ${lang}`);
    }

    // One lesson offers only what has content for it.
    await page.goto(app + '#/teach/children/BA/games/J13');
    await page.locator('#view a[href$="/BA/J13"]').first().waitFor();
    await page.locator('#view [data-game="riddles"]').waitFor();
    const one = await page.locator('#view [data-game]').evaluateAll(b => b.map(x => x.dataset.game));
    for (const game of ['bingo', 'crossword', 'doctrine', 'taboo', 'salvation', 'books', 'match', 'categories']) assert.ok(!one.includes(game), game);
    for (const game of ['riddles', 'drawing', 'treasure', 'discussion', 'situations', 'wordsearch', 'secret']) {
      assert.ok(one.includes(game), game);
      await round(page, game, `lesson ${game} ${lang}`);
    }

    // Regression: in Tagalog NANG also stands inside NANGAKAUPO, and a learner who marked it there was told it was wrong.
    // Chance picks and places the words, so rounds are opened until eight have a word inside a longer one.
    // Lessons whose memory verse has such words: MALE in FEMALE, NIYA in KANIYA, NIYA in KANIYA.
    {
      await page.goto(app + `#/teach/children/RT/games/${{en: 'T02', tl: 'J14', ceb: 'T05'}[lang]}`);
      const inside = await page.evaluate(async () => {
        const one = s => document.querySelector('#game-stage ' + s), all = s => [...document.querySelectorAll('#game-stage ' + s)], seen = [];
        const wait = async f => { for (let i = 0; !f(); i++) { if (i > 1000) throw Error('never shown: ' + f); await new Promise(r => setTimeout(r, 5)); } };
        for (let n = 0; n < 300 && seen.length < 8; n++) {
          const card = () => document.querySelector('#view [data-game="wordsearch"]');
          await wait(card); card().click();
          await wait(() => one('.gs-setup')); one('.gs-play [data-act=start]').click();
          await wait(() => one('[data-words] li'));
          const cells = all('[data-at]'), size = Math.sqrt(cells.length), words = all('[data-words] li').map(x => x.textContent);
          const long = words.find(x => words.some(y => y !== x && x.includes(y))), short = words.find(y => y !== long && long?.includes(y));
          const line = long && cells.flatMap((_, i) => [1, size].map(step => [...long].map((_, k) => step === 1 && i % size + k >= size ? undefined : cells[i + step * k])))
            .find(at => at.every((cell, k) => cell?.textContent === long[k]));
          if (line) {
            const from = long.indexOf(short), at = line.slice(from, from + short.length);
            at[0].click();
            at.at(-1).click();
            seen.push({short, long, found: all('[data-words] li')[words.indexOf(short)].classList.contains('in'), marked: at.every(x => x.classList.contains('in'))});
          }
          one('[data-act=exit]').click(); one('.gs-over [data-act=leave]').click();
        }
        return seen;
      });
      assert.equal(inside.length, 8, 'rounds with a word inside a longer one');
      assert.deepEqual(inside.filter(x => !x.found || !x.marked), [], 'a word marked inside a longer one is found');
    }

    // The lesson becomes ordinary slides in the service schedule, and the Control Center shows them.
    await page.goto(app + '#/teach/children/BA/T12');
    await page.locator('#view [data-tool="schedule"]').click();
    await page.locator('#view [data-tool-note] a[href="#/control"]').waitFor();
    const item = await page.evaluate(() => FOTShow.items().at(-1));
    assert.equal(item.type, 'text');
    assert.equal(item.language, lang);
    assert.ok(item.data.slides.length > 10);
    assert.doesNotMatch(JSON.stringify(item.data), /\[\[|\[[A-Z1-3]|undefined/);
    const shown = await page.evaluate(async () => { const x = FOTShow.items().at(-1); const made = await FOTContent.build(x.data, x.language); return {slides: made.slides.length, items: FOTShow.items().length}; });
    assert.ok(shown.slides >= item.data.slides.length, 'the Control Center makes every slide, without translating');
    await page.locator('#view [data-tool-note] a').click();
    await page.getByText(item.title, {exact: false}).first().waitFor();

    // Taught marks: on the lesson, counted on the age page, kept after a reload.
    await page.goto(app + '#/teach/children/BA/T12');
    const taught = page.locator('#view [data-taught]');
    await taught.click();
    assert.equal(await taught.getAttribute('aria-pressed'), 'true');
    await page.reload();
    assert.equal(await page.locator('#view [data-taught]').getAttribute('aria-pressed'), 'true');
    await page.goto(app + '#/teach/children/BA');
    await page.locator('#view .mh-lesson').first().waitFor();
    assert.match(await page.locator('#view .mh-head p').innerText(), /(^|\D)1 \S+ 105 /);
    await page.locator('#view [data-level=all]').click(); await page.locator('#view [data-show=taught]').click();
    assert.deepEqual(await page.locator('#view .mh-lesson a').evaluateAll(l => l.map(a => a.hash)), ['#/teach/children/BA/T12']);
    assert.match(await page.locator('#view .mh-lesson').innerText(), /✓/);
    await page.goto(app + '#/teach/children/progress/BA'); await page.locator('#view .mh h1').waitFor();
    assert.match(await page.locator('#view').innerText(), /1 \/ 105/);

    // Lesson plan and activity sheet.
    await page.goto(app + '#/teach/children/BA/J13');
    for (const kind of ['plan', 'activity']) {
      await page.evaluate(() => { window.printed = 0; window.print = () => { window.printed++; }; });
      await page.locator(`#view [data-tool="${kind}"]`).click();
      await page.waitForFunction(() => window.printed === 1);
      const text = await page.locator('#ministry-print').evaluate(x => { const c = x.cloneNode(true); c.querySelector('style').remove(); return c.textContent; });
      assert.doesNotMatch(text, /undefined|NaN|\[\[/, `${kind} ${lang}`);
      assert.ok(text.length > 500, kind);
      await page.evaluate(() => dispatchEvent(new Event('afterprint')));
    }

    // Sheets for any lesson, and erasing what is kept.
    await page.goto(app + '#/teach/children/resources');
    for (const kind of ['bingo', 'crossword', 'teaching', 'record']) {
      await page.evaluate(() => { window.printed = 0; window.print = () => { window.printed++; }; });
      await page.locator(`#view [data-sheet="${kind}"]`).click();
      await page.waitForFunction(() => window.printed === 1);
      const text = await page.locator('#ministry-print').evaluate(x => { const c = x.cloneNode(true); c.querySelector('style').remove(); return c.textContent; });
      assert.doesNotMatch(text, /undefined|NaN/, `${kind} ${lang}`);
      await page.evaluate(() => dispatchEvent(new Event('afterprint')));
    }
    page.once('dialog', d => d.accept());
    await page.locator('#view [data-clear]').click();
    assert.equal(await page.evaluate(() => localStorage.getItem('fot-ministry-progress')), null);
    assert.deepEqual(errors, [], lang);
    await context.close();
    console.log(`PASS ${lang}`);
  }));
} finally { await browser.close(); }
