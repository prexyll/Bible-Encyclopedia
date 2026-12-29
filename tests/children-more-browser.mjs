// Children and Youth Ministry: every activity beyond the first fourteen, a lesson in the Presentation Control Center,
// the lesson plan and printed sheets, and progress kept on the device.
// Run:  node tests/children-more-browser.mjs
import assert from 'node:assert/strict';
import {chromium, launchOptions, root, fileURL} from './browser-support.mjs';

const app = fileURL(root), browser = await chromium.launch(launchOptions);
// The activities of ministry/games-more.js, by age. Ages 3–6 have none that needs reading or writing.
const ALL = ['whosaid', 'riddles', 'mysteries', 'correction', 'review', 'places', 'journeys', 'family', 'kings', 'prophets', 'prophecy', 'crossword', 'wordsearch', 'bingo', 'secret', 'taboo', 'escape', 'facts', 'rightly', 'salvation', 'doctrine', 'situations', 'gospel', 'apologetics', 'quizshow', 'challenge', 'progressive', 'charades', 'drawing', 'treasure', 'peer', 'discussion'];
const LITTLE = ['whosaid', 'riddles', 'mysteries', 'places', 'family', 'bingo', 'taboo', 'facts', 'salvation', 'doctrine', 'situations', 'gospel', 'quizshow', 'challenge', 'progressive', 'charades', 'drawing', 'treasure', 'peer', 'discussion'];

// Plays one round with whatever the card offers, as a learner who guesses.
async function round(page, game, where) {
  const box = page.locator('#ministry-games');
  await box.locator(`[data-game="${game}"]`).click();
  await box.locator('[data-round]').waitFor();
  const total = +(await box.locator('[data-head]').innerText()).match(/\/ (\d+)/)[1];
  for (let n = 0; n < total; n++) {
        await page.evaluate(() => { // one guess of every kind, then the answer is shown by the card itself
          const card = document.querySelector('#ministry-games [data-card]');
          const click = s => card.querySelector(s).click(); // fails when the thing is not there
          for (let i = 0; i < 2000 && !document.querySelector('#ministry-games [data-next]'); i++) {
            const all = s => [...card.querySelectorAll(s)].filter(b => !b.disabled);
            const one = list => list[Math.floor(Math.random() * list.length)];
            if (card.querySelector('[data-answer]')) one(all('[data-answer]')).click();
            else if (card.querySelector('[data-cell]:not(input)') && all('[data-cell]').length) all('[data-cell]')[0].click();
            else if (card.querySelector('input[data-cell]')) { click('[data-check]'); card.querySelectorAll('input[data-cell]').forEach(x => { if (!x.value) x.value = 'A'; }); if (i > 3) break; }
            else if (card.querySelector('[data-lock]')) one(all('[data-lock]')).click();
            else if (card.querySelector('[data-bingo]')) { if (i % 5 === 4) click('[data-next-clue]'); else one(all('[data-bingo]')).click(); }
            else if (card.querySelector('[data-at]')) break;
            else if (card.querySelector('[data-word]')) click('[data-word]');
            else if (card.querySelector('[data-side]')) { const l = all('[data-side="0"]')[0]; l.click(); card.querySelector(`[data-side="1"][data-key="${l.dataset.key}"]`).click(); }
            else if (card.querySelector('[data-piece]')) one(all('[data-piece]')).click();
            else if (card.querySelector('[data-pick]')) click('[data-pick]');
            else if (card.querySelector('[data-hide]')) click('[data-hide]');
            else if (card.querySelector('[data-said]')) click('[data-said]');
            else if (card.querySelector('[data-team]')) click('[data-team]');
            else if (card.querySelector('[data-flip]')) click('[data-flip]');
            else if (card.querySelector('[data-check]')) click('[data-check]');
            else break;
          }
        });
        if (game === 'wordsearch') {
          // every listed word is found by its ends
          const words = await box.locator('[data-w]').allInnerTexts();
          const found = await page.evaluate(words => {
            const cells = [...document.querySelectorAll('#ministry-games [data-at]')], size = Math.sqrt(cells.length), at = (y, x) => cells[y * size + x];
            let n = 0;
            for (const w of words) search: for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) for (const [dy, dx] of [[1, 0], [0, 1]]) {
              if ([...w].every((c, i) => at(y + dy * i, x + dx * i) && y + dy * i < size && x + dx * i < size && at(y + dy * i, x + dx * i).textContent === c)) {
                at(y, x).click(); at(y + dy * (w.length - 1), x + dx * (w.length - 1)).click(); n++; break search; }
            }
            return n;
          }, words);
          if (found !== words.length) throw Error(`found ${found} of ${words.length}`);
        }
        if (game === 'crossword') { // a wrong check keeps the round open; the typed answers then finish it
          await box.locator('[data-check]').click();
          assert.equal(await box.locator('[data-next]').count(), 0, 'wrong letters are not accepted: ' + where);
          await box.locator('[data-menu]').click();
          return;
        }
    const text = await box.innerText();
    assert.doesNotMatch(text, /undefined|NaN|\[object|\[[A-Z1-3]/, where);
    assert.ok(await page.evaluate(() => { const v = document.querySelector('#view'); return v.scrollWidth - v.clientWidth; }) <= 1, 'too wide: ' + where);
    try {
      await box.locator('[data-next]').click({timeout: 3000});
    } catch (e) {
      throw Error(`${where}, ${n + 1} of ${total}: ${e.message}\n${text}`); // says which game stopped
    }
  }
  await box.locator('[data-menu]').click();
  await box.locator('[data-game]').first().waitFor();
}

try {
  for (const [lang, width, height] of [['en', 390, 844], ['tl', 1366, 768], ['ceb', 844, 390]]) {
    const context = await browser.newContext({viewport: {width, height}});
    const page = await context.newPage(), errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(app + '#/time');
    await page.evaluate(l => localStorage.setItem('be-lang', l), lang);
    await page.reload();
    for (const [age, wanted] of [['LE', LITTLE], ['BA', ALL], ['RT', ALL]]) {
      await page.goto(app + `#/teach/children/${age}/games`);
      await page.locator('#ministry-games [data-game="bingo"]').waitFor();
      const offered = await page.locator('#ministry-games [data-game]').evaluateAll(b => b.map(x => x.dataset.game));
      assert.deepEqual(offered.filter(g => ALL.includes(g)).sort(), [...wanted].sort(), `${age} ${lang}`);
      assert.equal(offered.length, age === 'LE' ? 32 : 46, `${age} ${lang}`);
      assert.equal(await page.locator('#ministry-games h2').count(), 6, 'six groups');
      // Each language plays one age group whole; together the three cover every age.
      if (age === {en: 'BA', tl: 'RT', ceb: 'LE'}[lang]) for (const game of wanted) await round(page, game, `${game} ${age} ${lang}`);
    }

    // One lesson offers only what has content for it.
    await page.goto(app + '#/teach/children/BA/games/J13');
    await page.locator('#ministry-games [data-game="riddles"]').waitFor();
    const one = await page.locator('#ministry-games [data-game]').evaluateAll(b => b.map(x => x.dataset.game));
    for (const game of ['bingo', 'crossword', 'doctrine', 'taboo', 'salvation', 'books']) assert.ok(!one.includes(game), game);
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
        const one = s => document.querySelector('#ministry-games ' + s), all = s => [...document.querySelectorAll('#ministry-games ' + s)], seen = [];
        const wait = async s => { for (let i = 0; !one(s); i++) { if (i > 1000) throw Error('never shown: ' + s); await new Promise(r => setTimeout(r, 5)); } };
        for (let n = 0; n < 300 && seen.length < 8; n++) {
          await wait('[data-game="wordsearch"]');
          one('[data-game="wordsearch"]').click();
          await wait('[data-w]');
          const cells = all('[data-at]'), size = Math.sqrt(cells.length), words = all('[data-w]').map(x => x.textContent);
          const long = words.find(x => words.some(y => y !== x && x.includes(y))), short = words.find(y => y !== long && long?.includes(y));
          const line = long && cells.flatMap((_, i) => [1, size].map(step => [...long].map((_, k) => step === 1 && i % size + k >= size ? undefined : cells[i + step * k])))
            .find(at => at.every((cell, k) => cell?.textContent === long[k]));
          if (line) {
            const from = long.indexOf(short), at = line.slice(from, from + short.length);
            at[0].click();
            at.at(-1).click();
            seen.push({short, long, found: one(`[data-w="${words.indexOf(short)}"]`).style.textDecoration.includes('line-through'), marked: at.every(x => x.style.fontWeight === '900')});
          }
          one('[data-menu]').click();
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
    assert.match(await page.locator('#view [data-done-count]').innerText(), /^1 \/ 105 /);
    assert.match(await page.locator('#view a[href="#/teach/children/BA/T12"]').innerText(), /✓/);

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
  }
} finally { await browser.close(); }
