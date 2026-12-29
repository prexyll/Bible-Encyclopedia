// Children and Youth Ministry: the activities are fair. In every activity the score rises only for a right answer, two
// teams take turns, playing again starts from nothing, and the time can run out without giving a point. No round asks
// the same question twice, and no question has two right answers.
// Run:  node tests/children-games-browser.mjs
import assert from 'node:assert/strict';
import {chromium, launchOptions, root, fileURL} from './browser-support.mjs';

const app = fileURL(root), browser = await chromium.launch(launchOptions);
// Runs in the page: plays by chance and reports what is not as it should be.
const play = async ({lang, repeats}) => {
  const faults = [], one = (s, el = document) => el.querySelector('#game-stage ' + s), all = s => [...document.querySelectorAll('#game-stage ' + s)];
  const wait = async (s, what) => { for (let i = 0; !one(s); i++) { if (i > 2000) throw Error(`never shown: ${s} (${what})`); await new Promise(r => setTimeout(r, 5)); } };
  const any = list => list[Math.floor(Math.random() * list.length)];
  const scores = () => all('[data-score]').map(b => +b.textContent);
  const turn = () => all('.gs-team').findIndex(x => x.classList.contains('on'));
  const words = b => b.querySelector('[data-fit]').textContent, marks = (b, sign) => b.querySelector('kbd').textContent === sign;
  const open = async (kind, teams, level) => {
    document.querySelector(`#view [data-game="${kind}"]`).click();
    await wait('.gs-setup', kind);
    one(`input[name=teams][value="${teams}"]`).click();
    one('[name=level]').value = level; one('[name=seconds]').value = 0;
    one('.gs-play [data-act=start]').click();
    await wait('[data-score]', kind);
  };
  const leave = () => { one('[data-act=exit]').click(); const sure = one('.gs-over [data-act=leave]'); if (sure) sure.click(); if (one('.gs-play')) faults.push('the game does not close'); };
  const said = card => card.querySelector('.gs-frame')?.textContent || '';
  const kinds = [...document.querySelectorAll('#view [data-game]')].map(b => b.dataset.game);
  let rounds = 0, answers = 0, read = 0;
  for (const kind of kinds) for (const teams of [1, 2]) for (const level of [1, 3]) {
    await open(kind, teams, level);
    const where = `${kind}, teams ${teams}, level ${level}`, asked = [];
    if (scores().length !== teams || scores().some(Boolean)) faults.push(`${where}: does not start from nothing`);
    for (let step = 0; !one('.gs-end'); step++) {
      if (step > 3000) throw Error('never ends: ' + where);
      const before = scores(), team = kind !== 'drill' && teams === 2 ? turn() : 0, next = one('.gs-play [data-act=next], .gs-play [data-to-board]');
      if (next) {
        next.click();
        if (one('.gs-play [data-act=next], .gs-play [data-to-board]') && !one('.gs-grid')) faults.push(`${where}: a new card is answered already`);
        if (!one('.gs-end') && !one('.gs-play [data-act=next]') && teams === 2 && kind !== 'drill' && turn() === team) faults.push(`${where}: the turn does not pass after a question`);
        continue;
      }
      const card = one('.gs-play');
      const usable = s => [...card.querySelectorAll(s)].filter(b => !b.disabled);
      // What each kind of card counts as right, read from what it then shows.
      let gained = null, points = 1;
      const pick = usable('[data-pick]'), lock = usable('[data-lock]');
      if (pick.length) {
        asked.push(said(card));
        const names = pick.map(words);
        if (names.length < 2) faults.push(`${where}: only one choice`);
        if (new Set(names).size !== names.length) faults.push(`${where}: the same choice twice: ${names}`);
        const chosen = any(pick); chosen.click();
        if (all('[data-pick]').filter(b => marks(b, '✓')).length !== 1) faults.push(`${where}: not one right answer is marked`);
        gained = marks(chosen, '✓'); answers++;
        if (one('.gs-why').classList.contains('good') !== gained) faults.push(`${where}: the message does not fit the answer`);
        const worth = one('.gs-label')?.textContent.match(/ · (\d) /); if (worth && kind === 'quizshow') points = +worth[1];
        const kept = scores(); any(all('[data-pick]')).click(); if (scores().join() !== kept.join()) faults.push(`${where}: a second choice is counted`);
      } else if (lock.length) {
        const first = lock.length === all('[data-lock]').length, chosen = any(lock); chosen.click();
        gained = first && marks(chosen, '✓');
      } else if (card.querySelector('button[data-cell]')) { any(usable('[data-cell]')).click(); gained = false; }
      else if (card.querySelector('[data-side]')) {
        const name = any(usable('[data-side="0"]')), act = any(usable('[data-side="1"]')); name.click(); act.click();
        gained = name.dataset.pair === act.dataset.pair;
      } else if (card.querySelector('[data-bingo]')) {
        const chosen = any(usable('[data-bingo][aria-pressed=false]')); chosen.click();
        gained = !!one('.gs-play [data-act=next]');
        if (chosen.getAttribute('aria-pressed') === 'true' && !gained && teams === 2 && turn() === team) faults.push(`${where}: the turn does not pass`);
      } else if (card.querySelector('[data-at]')) {
        const cells = all('[data-at]'), size = Math.sqrt(cells.length), left = all('[data-words] li').find(x => !x.classList.contains('in')).textContent;
        const line = cells.flatMap((_, i) => [1, size].map(by => [...left].map((_, k) => by === 1 && i % size + k >= size ? null : cells[i + by * k]))).find(at => at.every((c, k) => c?.textContent === left[k]));
        line[0].click(); line.at(-1).click(); gained = true;
        if (!one('.gs-play [data-act=next]') && teams === 2 && turn() === team) faults.push(`${where}: the turn does not pass`);
      } else if (card.querySelector('[data-piece]')) {
        let clean = true;
        while (usable('[data-piece]').length) { const n = usable('[data-piece]').length; any(usable('[data-piece]')).click(); if (usable('[data-piece]').length === n) clean = false; }
        gained = clean;
      } else if (card.querySelector('[data-said]')) { const chosen = any(usable('[data-said]')); const yes = chosen.dataset.said === '1'; chosen.click(); gained = yes; }
      else if (card.querySelector('[data-team]')) {
        const chosen = any(usable('[data-team]')), to = +chosen.dataset.team; chosen.click();
        const after = scores(); if (after.some((n, i) => n !== before[i] + (i === to))) faults.push(`${where}: the point went to another team`);
        continue;
      } else if (card.querySelector('[data-word]')) { any(usable('[data-word]')).click(); gained = scores()[team] > before[team]; }
      else if (card.querySelector('input[data-cell]')) {
        // Letters typed by the clues: wrong ones are refused and nothing is lost; all right gives the point.
        const terms = globalThis.__cross.words;
        if (step % 2 === 0) { one('[data-check]').click(); if (one('.gs-play [data-act=next]')) faults.push(`${where}: an empty crossword is accepted`); }
        all('[data-clue-of]').forEach(li => { li.click(); const word = terms.find(x => li.textContent.includes(x.clue)).word; const on = all('input[data-cell].on'); [...word].forEach((c, i) => { on[i].value = c; }); });
        one('[data-check]').click(); gained = true;
        if (!one('.gs-play [data-act=next]')) throw Error('the right letters are refused: ' + where);
      }
      else { const b = usable('[data-hide], [data-flip], [data-check], [data-go], [data-look], [data-start]')[0]; if (!b) throw Error('nothing to do: ' + where); b.click(); gained = false; }
      const after = scores();
      if (after.some((n, i) => n !== before[i] + (i === team && gained ? points : 0))) faults.push(`${where}: ${before} became ${after}, ${gained ? 'right' : 'not right'}, team ${team + 1}`);
    }
    const texts = asked.filter(Boolean);
    if (kind !== 'truefalse' && new Set(texts).size !== texts.length) faults.push(`${where}: a question comes twice`);
    one('.gs-end [data-act=replay]').click();
    for (let i = 0; one('.gs-end'); i++) { if (i > 2000) throw Error('does not start again: ' + where); await new Promise(r => setTimeout(r, 5)); }
    if (scores().some(Boolean)) faults.push(`${where}: playing again keeps the old score`);
    leave();
    rounds++;
  }

  // What chance shows only now and then is asked for many times.
  const readings = kind => async (n = 0) => {
    for (; n < repeats; n++) {
      await open(kind, 1, 3);
      while (!one('.gs-end')) {
        const card = one('.gs-play');
        const cell = [...card.querySelectorAll('button[data-cell]')].find(x => !x.disabled && x.dataset.cell.startsWith('1,')); if (!cell && kind === 'quizshow') break; if (cell) cell.click(); // the other games have no board
        const choices = [...card.querySelectorAll('[data-pick]')], refs = choices.map(b => refList(words(b))[0]);
        const verse = card.querySelector('.gs-frame')?.textContent || '';
        if (choices.length && refs.every(Boolean)) {
          const span = r => [r.b * 1e6 + r.c * 1e3 + (r.v || 0), r.b * 1e6 + r.c2 * 1e3 + (r.v2 || 999)];
          choices[0].click();
          const shown = card.querySelector('.gs-why [data-ref]').dataset.ref.split('.').map(Number);
          const [a, z] = span({b: shown[0], c: shown[1], v: shown[2], c2: shown[3], v2: shown[4]});
          const right = refs.filter(r => { const [from, to] = span(r); return from <= a && z <= to; });
          if (right.length !== 1) faults.push(`${kind}: ${right.length} right answers for “${verse.slice(0, 60)}”: ${choices.map(b => b.textContent)}`);
          read++;
        }
        if (!card.querySelector('.gs-why')) card.querySelector('[data-pick]').click();
        one('.gs-play [data-act=next], .gs-play [data-to-board]').click();
      }
      leave();
    }
  };
  if (kinds.includes('reference')) { await readings('reference')(); await readings('quizshow')(); }
  for (const kind of ['progressive', 'challenge']) for (let n = 0; n < repeats; n++) {
    await open(kind, 1, 3);
    const asked = [];
    while (!one('.gs-end')) {
      one('.gs-given')?.remove();
      asked.push(one('.gs-frame').textContent);
      one('[data-pick]').click(); one('.gs-play [data-act=next]').click();
    }
    if (new Set(asked).size !== asked.length) faults.push(`${kind}: a question comes twice`);
    leave();
  }
  // A name keeps its capital wherever it is offered in place of another word.
  for (const kind of kinds.filter(k => ['verse', 'correction'].includes(k))) for (let n = 0; n < repeats; n++) {
    await open(kind, 1, 3);
    while (!one('.gs-end')) {
      const small = one('.gs-play').textContent.match(/(?<!\p{L})(jesus|cristo|christ|jehova|israel)(?!\p{L})/u);
      if (small) faults.push(`${kind}: “${small[0]}” written small`);
      one('[data-pick], #game-stage [data-word]').click(); one('.gs-play [data-act=next]').click();
    }
    leave();
  }
  return {faults: [...new Set(faults)], rounds, answers, read};
};
try {
  await Promise.all([['en', 'BA'], ['tl', 'RT'], ['ceb', 'LE']].map(async ([lang, age]) => {
    const context = await browser.newContext({viewport: {width: 390, height: 844}});
    const page = await context.newPage(), errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.addInitScript(l => localStorage.setItem('be-lang', l), lang);
    await page.goto(app + `#/teach/children/${age}/games`);
    await page.locator('#view [data-game="bingo"]').waitFor();
    // The crossword the page makes is kept, so that the test can type its words.
    await page.locator('#view [data-game="bingo"]').click(); await page.locator('.gs-setup').waitFor(); await page.keyboard.press('Escape');
    await page.evaluate(() => { const make = FOTMore.crossword; FOTMore.crossword = items => { const made = make(items); globalThis.__cross = {words: made.words.map(p => ({clue: p.clue, word: p.letters}))}; return made; }; });
    const {faults, rounds, answers, read} = await page.evaluate(play, {lang, repeats: 12});
    assert.ok(age === 'LE' || read > 100, `${read} readings compared`);
    assert.deepEqual(faults, [], `${age} ${lang}`);

    // Time out: the answer is shown, no point is given, and the round goes on. On the quiz board the time is for one
    // question, and the other questions stay open.
    await page.clock.install();
    const box = page.locator('#game-stage'), start = async (kind, teams, seconds) => { await page.locator(`#view [data-game="${kind}"]`).click(); await box.locator(`.gs-who label:has([value="${teams}"])`).click(); await box.locator('[name=seconds]').selectOption(String(seconds)); await box.locator('.gs-play [data-act=start]').click(); await box.locator('[data-score]').first().waitFor(); };
    const scores = () => box.locator('[data-score]').allInnerTexts(), leave = async () => { await box.locator('[data-act=exit]').click(); await box.locator('.gs-over [data-act=leave]').click(); await box.waitFor({state: 'detached'}); };
    await start('trivia', 2, 30);
    await box.locator('[data-pick]').first().waitFor();
    await page.clock.runFor(30500);
    await box.locator('.gs-play [data-act=next]').waitFor();
    assert.deepEqual(await scores(), ['0', '0']);
    assert.equal(await box.locator('[data-pick].right').count(), 1);
    await box.locator('.gs-play [data-act=next]').click();
    await leave();
    await start('quizshow', 2, 30);
    await page.clock.runFor(60000);
    assert.equal(await box.locator('button[data-cell]:not([disabled])').count(), 9, 'the time waits until a question is chosen');
    await box.locator('button[data-cell]').first().click();
    await page.clock.runFor(30500);
    await box.locator('[data-to-board]').click();
    assert.equal(await box.locator('button[data-cell]:not([disabled])').count(), 8, 'only the question whose time ran out is used');
    assert.deepEqual(await scores(), ['0', '0'], 'no point');
    assert.equal(await box.locator('.gs-team').nth(1).getAttribute('aria-current'), 'true', 'the turn passes');
    assert.equal(await box.locator('.gs-play [data-act=next]').count(), 0);
    await leave();
    // One lesson has little content: every activity it offers has something to play.
    const mine = {LE: 'F08', BA: 'T12', RT: 'R16'}[age];
    await page.goto(app + `#/teach/children/${age}/games/${mine}`);
    await page.waitForFunction(id => document.querySelector(`#view a[href$="/${id}"]`) && document.querySelector('#view [data-game]'), mine);
    for (const game of await page.locator('#view [data-game]').evaluateAll(b => b.map(x => x.dataset.game))) {
      for (const teams of [1, 4]) {
        await page.locator(`#view [data-game="${game}"]`).click();
        await box.locator(`.gs-who label:has([value="${teams}"])`).click();
        await box.locator('.gs-play [data-act=start]').click();
        await page.waitForFunction(() => document.querySelector('#game-stage [data-score]') || document.querySelector('#game-stage [role=alert]')?.textContent);
        assert.equal(await box.locator('[data-score]').count(), teams, `${game}, ${mine} ${lang}, ${teams}: nothing to play: ${await box.innerText()}`);
        assert.notEqual(await box.locator('[data-pick]').count(), 1, `${game}, ${mine} ${lang}: only one choice`);
        await leave();
      }
    }
    assert.deepEqual(errors, [], lang);
    await context.close();
    console.log(`PASS ${age} ${lang}: ${rounds} rounds, ${answers} choices checked, ${read} readings compared`);
  }));
} finally { await browser.close(); }
