// Children and Youth Ministry: the activities are fair. In every activity the score rises only for a right answer, two
// teams take turns, playing again starts from nothing, and the time can run out without giving a point. No round asks
// the same question twice, and no question has two right answers.
// Run:  node tests/children-games-browser.mjs
import assert from 'node:assert/strict';
import {chromium, launchOptions, root, fileURL} from './browser-support.mjs';

const app = fileURL(root), browser = await chromium.launch(launchOptions);
// Runs in the page: plays by chance and reports what is not as it should be.
const play = async ({lang, repeats}) => {
  const faults = [], one = (s, el = document) => el.querySelector('#ministry-games ' + s), all = s => [...document.querySelectorAll('#ministry-games ' + s)];
  const wait = async (s, what) => { for (let i = 0; !one(s); i++) { if (i > 2000) throw Error(`never shown: ${s} (${what})`); await new Promise(r => setTimeout(r, 5)); } };
  const any = list => list[Math.floor(Math.random() * list.length)];
  const scores = () => one('[data-head]').textContent.split(' · ').map(x => x.match(/: (\d+)$/)).filter(Boolean).map(m => +m[1]);
  const turn = () => +one('[data-head]').textContent.match(/(\d)$/)[1] - 1;
  const open = async (kind, teams, level) => {
    await wait('[data-game]', kind);
    one(`input[name=teams][value="${teams}"]`).checked = true;
    one('[name=level]').value = level;
    one(`[data-game="${kind}"]`).click();
    await wait('[data-round]', kind);
  };
  const said = card => (card.querySelector('[data-made], [data-verse-text]') ? '' : card.querySelector('div')?.textContent) || '';
  const kinds = all('[data-game]').map(b => b.dataset.game);
  let rounds = 0, answers = 0;
  for (const kind of kinds) for (const teams of [1, 2]) for (const level of kind === 'crossword' ? [1] : [1, 3]) {
    await open(kind, teams, level);
    const where = `${kind}, teams ${teams}, level ${level}`, asked = [];
    if (scores().length !== teams || scores().some(Boolean)) faults.push(`${where}: does not start from nothing`);
    if (kind === 'crossword') { one('[data-menu]').click(); continue; }
    for (let step = 0; !one('[data-again]'); step++) {
      if (step > 3000) throw Error('never ends: ' + where);
      const before = scores(), team = kind !== 'drill' && teams === 2 ? turn() : 0, next = one('[data-next]');
      if (next) {
        next.click();
        if (!one('[data-again]') && teams === 2 && kind !== 'drill' && turn() === team) faults.push(`${where}: the turn does not pass after a question`);
        continue;
      }
      const card = one('[data-card]');
      const usable = s => [...card.querySelectorAll(s)].filter(b => !b.disabled);
      // What each kind of card counts as right, read from what it then shows.
      let gained = null, points = 1;
      const pick = usable('[data-pick]'), lock = usable('[data-lock]'), answer = usable('[data-answer]');
      if (pick.length) {
        asked.push(said(card));
        const names = pick.map(b => b.textContent);
        if (names.length < 2) faults.push(`${where}: only one choice`);
        if (new Set(names).size !== names.length) faults.push(`${where}: the same choice twice: ${names}`);
        const chosen = any(pick); chosen.click();
        if (all('[data-pick]').filter(b => b.textContent.startsWith('✓ ')).length !== 1) faults.push(`${where}: not one right answer is marked`);
        gained = chosen.textContent.startsWith('✓ '); answers++;
      } else if (lock.length) {
        const first = lock.length === all('[data-lock]').length, chosen = any(lock); chosen.click();
        gained = first && chosen.textContent.startsWith('✓ ');
      } else if (answer.length) {
        points = +card.querySelector('p').textContent.match(/\d/)[0];
        const words = (chosen => { chosen.click(); return chosen.textContent; })(any(answer));
        gained = one('[data-card] [role=status]').textContent.includes(` ✓ ${words}.`) && !one('[data-card] [role=status]').textContent.startsWith({en: 'Not', tl: 'Hindi', ceb: 'Dili'}[lang]);
        if (!one('[data-next]') && teams === 2 && turn() === team) faults.push(`${where}: the turn does not pass`);
      } else if (card.querySelector('button[data-cell]')) { any(usable('[data-cell]')).click(); gained = false; }
      else if (card.querySelector('[data-side]')) {
        const name = any(usable('[data-side="0"]')), act = any(usable('[data-side="1"]')); name.click(); act.click();
        gained = name.dataset.key === act.dataset.key;
      } else if (card.querySelector('[data-bingo]')) {
        const chosen = any(usable('[data-bingo][aria-pressed=false]')); chosen.click();
        gained = !!one('[data-next]');
        if (chosen.getAttribute('aria-pressed') === 'true' && !gained && teams === 2 && turn() === team) faults.push(`${where}: the turn does not pass`);
      } else if (card.querySelector('[data-at]')) {
        const cells = all('[data-at]'), size = Math.sqrt(cells.length), left = all('[data-w]').find(x => !x.style.textDecoration.includes('line-through')).textContent;
        const line = cells.flatMap((_, i) => [1, size].map(by => [...left].map((_, k) => by === 1 && i % size + k >= size ? null : cells[i + by * k]))).find(at => at.every((c, k) => c?.textContent === left[k]));
        line[0].click(); line.at(-1).click(); gained = true;
        if (!one('[data-next]') && teams === 2 && turn() === team) faults.push(`${where}: the turn does not pass`);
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
      else { const b = usable('[data-hide], [data-flip], [data-check]')[0]; if (!b) throw Error('nothing to do: ' + where); b.click(); gained = false; }
      const after = scores();
      if (after.some((n, i) => n !== before[i] + (i === team && gained ? points : 0))) faults.push(`${where}: ${before} became ${after}, ${gained ? 'right' : 'not right'}, team ${team + 1}`);
    }
    const texts = asked.filter(Boolean);
    if (kind !== 'truefalse' && new Set(texts).size !== texts.length) faults.push(`${where}: a question comes twice`);
    one('[data-again]').click();
    await wait('[data-round]', kind);
    if (scores().some(Boolean)) faults.push(`${where}: playing again keeps the old score`);
    one('[data-menu]').click();
    rounds++;
  }

  // What chance shows only now and then is asked for many times.
  const readings = kind => async (n = 0) => {
    for (; n < repeats; n++) {
      await open(kind, 1, 3);
      while (!one('[data-again]')) {
        const card = one('[data-card]'), texts = [];
        for (const cell of card.querySelectorAll('button[data-cell]')) if (!cell.disabled && cell.dataset.cell.startsWith('1,')) { cell.click(); break; }
        const choices = [...card.querySelectorAll('[data-pick], [data-answer]')], refs = choices.map(b => refList(b.textContent)[0]);
        const verse = card.querySelector('div')?.textContent || '';
        if (choices.length && refs.every(Boolean)) {
          const span = r => [r.b * 1e6 + r.c * 1e3 + (r.v || 0), r.b * 1e6 + r.c2 * 1e3 + (r.v2 || 999)];
          choices[0].click();
          const shown = (card.querySelector('[role=status]') || one('[data-result]')).querySelector('[data-ref]').dataset.ref.split('.').map(Number);
          const [a, z] = span({b: shown[0], c: shown[1], v: shown[2], c2: shown[3], v2: shown[4]});
          const right = refs.filter(r => { const [from, to] = span(r); return from <= a && z <= to; });
          if (right.length !== 1) faults.push(`${kind}: ${right.length} right answers for “${verse.slice(0, 60)}”: ${choices.map(b => b.textContent)}`);
          texts.push(verse);
        }
        if (kind === 'quizshow') break;
        if (!one('[data-next]')) card.querySelector('[data-pick]').click();
        one('[data-next]').click();
      }
      one('[data-menu]').click();
    }
  };
  if (kinds.includes('reference')) { await readings('reference')(); await readings('quizshow')(); }
  for (const kind of ['progressive', 'challenge']) for (let n = 0; n < repeats; n++) {
    await open(kind, 1, 3);
    const asked = [];
    while (!one('[data-again]')) {
      asked.push(one('[data-card] div').childNodes[0].textContent + (one('[data-card] div').querySelector('br') ? '' : one('[data-card] div').textContent.slice(one('[data-card] div').childNodes[0].textContent.length)));
      one('[data-pick]').click(); one('[data-next]').click();
    }
    if (new Set(asked).size !== asked.length) faults.push(`${kind}: a question comes twice`);
    one('[data-menu]').click();
  }
  // A name keeps its capital wherever it is offered in place of another word.
  for (const kind of kinds.filter(k => ['verse', 'correction'].includes(k))) for (let n = 0; n < repeats; n++) {
    await open(kind, 1, 3);
    while (!one('[data-again]')) {
      const small = one('[data-card]').textContent.match(/(?<!\p{L})(jesus|cristo|christ|jehova|israel)(?!\p{L})/u);
      if (small) faults.push(`${kind}: “${small[0]}” written small`);
      one('[data-pick], #ministry-games [data-word]').click(); one('[data-next]').click();
    }
    one('[data-menu]').click();
  }
  return {faults: [...new Set(faults)], rounds, answers};
};
try {
  await Promise.all([['en', 'BA'], ['tl', 'RT'], ['ceb', 'LE']].map(async ([lang, age]) => {
    const context = await browser.newContext({viewport: {width: 390, height: 844}});
    const page = await context.newPage(), errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.addInitScript(l => localStorage.setItem('be-lang', l), lang);
    await page.goto(app + `#/teach/children/${age}/games`);
    await page.locator('#ministry-games [data-game="bingo"]').waitFor();
    const {faults, rounds, answers} = await page.evaluate(play, {lang, repeats: 12});
    assert.deepEqual(faults, [], `${age} ${lang}`);

    // Time out: the answer is shown, no point is given, and the round goes on. On the quiz board the time is for one
    // question, and the other questions stay open.
    await page.clock.install();
    const box = page.locator('#ministry-games');
    await box.locator('[name=seconds]').selectOption('30');
    await box.locator('input[name=teams][value="2"]').check();
    await box.locator('[data-game="trivia"]').click();
    await box.locator('[data-pick]').first().waitFor();
    await page.clock.runFor(30500);
    await box.locator('[data-next]').waitFor();
    assert.match(await box.locator('[data-head]').innerText(), /: 0 .*: 0 /);
    assert.equal(await box.locator('[data-pick]', {hasText: '✓'}).count(), 1);
    await box.locator('[data-next]').click();
    await box.locator('[data-menu]').click();
    await box.locator('[name=seconds]').selectOption('30');
    await box.locator('[data-game="quizshow"]').click();
    await box.locator('button[data-cell]').first().click();
    await page.clock.runFor(30500);
    await box.locator('button[data-cell]:not([disabled])').first().waitFor();
    assert.equal(await box.locator('button[data-cell]:not([disabled])').count(), 8, 'only the question whose time ran out is used');
    assert.match(await box.locator('[data-head]').innerText(), /: 0 .*: 0 .* 2$/, 'no point, and the turn passes');
    assert.equal(await box.locator('[data-next]').count(), 0);
    // One lesson has little content: every activity it offers has something to play.
    const mine = {LE: 'F08', BA: 'T12', RT: 'R16'}[age];
    await page.goto(app + `#/teach/children/${age}/games/${mine}`);
    await page.waitForFunction(id => document.querySelector(`#view a[href$="/${id}"]`) && document.querySelector('#ministry-games [data-game]'), mine);
    for (const game of await box.locator('[data-game]').evaluateAll(b => b.map(x => x.dataset.game))) {
      await box.locator(`[data-game="${game}"]`).click();
      await page.waitForFunction(() => document.querySelector('#ministry-games [data-round]') || document.querySelector('#ministry-games [role=alert]')?.textContent);
      assert.ok(await box.locator('[data-round]').count(), `${game}, ${mine} ${lang}: nothing to play`);
      assert.notEqual(await box.locator('[data-pick]').count(), 1, `${game}, ${mine} ${lang}: only one choice`);
      await box.locator('[data-menu]').click();
    }
    assert.deepEqual(errors, [], lang);
    await context.close();
    console.log(`PASS ${age} ${lang}: ${rounds} rounds, ${answers} choices checked`);
  }));
} finally { await browser.close(); }
