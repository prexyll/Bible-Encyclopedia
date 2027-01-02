// Bingo, crossword, teaching cards and class record belong to the chosen lesson (owner's report, 2026-12-29: the same words were
// printed for every lesson). On Teacher resources every one of the 335 lessons is chosen one after another in three languages, and
// what is on the paper is compared with the lesson's own source text: words, clues, answers, cards, title and number.
// Run:  node tests/ministry-lesson-sheets-browser.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {chromium, launchOptions, root, serve} from './browser-support.mjs';

const read = f => fs.readFileSync(path.join(root, f), 'utf8'), list = f => { const t = read(f); return JSON.parse(t.slice(t.indexOf(',', t.indexOf('FOTChildren.add(')) + 1, t.lastIndexOf(')'))); };
const LANGS = ['en', 'tl', 'ceb'], SHEETS = ['bingo', 'crossword', 'teaching', 'record'];
// Only the letters: how a sentence is cut or quoted does not matter, its words do. Remarks and references in brackets are compared apart.
const raw = s => s.replace(/\[[^\]]*\]/g, '').toUpperCase().replace(/[^\p{L}]/gu, ''), letters = s => raw(s.replace(/\([^)]*\)/g, ''));
const browser = await chromium.launch(launchOptions), server = await serve(root), errors = [], faults = [];
const open = async (lang, first = '#/teach/children/resources') => {
  const page = await browser.newPage(); page.on('pageerror', e => errors.push(`${lang}: ${e.message}`));
  await page.addInitScript(l => { localStorage.setItem('be-lang', l); window.sheets = []; window.print = () => { window.sheets.push(document.querySelector('#ministry-print').cloneNode(true)); }; }, lang);
  await page.goto(server.url + first); return page;
};
const printed = page => page.evaluate(() => window.sheets.length);
try {
  // The checks wait until every language is read: while they run, the web server of this test answers nobody.
  let count = 0, left = LANGS.length, everyone; const allRead = new Promise(ok => { everyone = ok; });
  await Promise.all(LANGS.map(async lang => {
    const page = await open(lang); await page.locator('#view [data-sheet=record]').waitFor();
    const got = await page.evaluate(async sheetsOf => {
      const $1 = q => document.querySelector('#view ' + q), wait = async (f, what) => { const from = performance.now(); for (let n = 0; !f(); n++) { if (n > 2500) throw Error(`${what}: ${Math.round(performance.now() - from)} ms, ${document.visibilityState}, note “${$1('[data-note]')?.textContent}”, sheets ${window.sheets.length}`); await new Promise(r => setTimeout(r, 3)); } }, out = [];
      const text = e => e ? e.textContent.replace(/\s+/g, ' ').trim() : '', all = (e, q) => [...e.querySelectorAll(q)].map(text);
      for (const age of ['LE', 'BA', 'RT']) {
        const a = $1('[data-of-age]'), l = $1('[data-of-lesson]'); a.value = age; a.dispatchEvent(new Event('change', {bubbles: true}));
        for (const id of [...l.options].map(o => o.value).filter(Boolean)) {
          l.value = id; l.dispatchEvent(new Event('change', {bubbles: true})); const one = {age, id};
          for (const kind of sheetsOf) {
            const button = $1(`[data-sheet=${kind}]`); button.click();
            await wait(() => window.sheets.length || $1('[data-note]').textContent, `${age}-${id} ${kind}`); await wait(() => !button.disabled, `${age}-${id} ${kind} stays busy`);
            const x = window.sheets.pop(); if (!x) { one[kind] = null; continue; } x.querySelector('style').remove(); one.told = {...one.told, [kind]: all(x, '.how li').length}; x.querySelectorAll('.how').forEach(e => e.remove()); one.refs ??= 0; if (kind === 'teaching') { const refs = x.querySelectorAll('.cut a'); one.refs = refs.length; refs.forEach(a => a.remove()); }
            const first = x.querySelector('.page');
            one[kind] = {heads: all(x, 'h1'), subs: all(x, 'h1 + p'), text: text(x), items: all(x, kind === 'crossword' ? ':scope > ul > li' : 'ul > li'), cells: all(x, '.bingo td'), cards: all(x, '.cut'), lines: all(x, '.wide tr'),
              first: first && {letters: all(first, 'td').map(s => s.replace(/\d/g, '')).join(''), clues: all(first, 'li')}};
          }
          const entry = {}; // the verse as the app's own Bible has it
          for (const s of [one.teaching?.cards[0] || '']) entry.verse = s;
          one.verse = entry.verse; out.push(one);
        }
      }
      return out;
    }, SHEETS);
    assert.equal(got.length, 335); await page.close();
    if (!--left) everyone(); await allRead;
    const more = list(`ministry/data/more.${lang}.js`).terms, before = {}, course = list('ministry/data/course.js');
    for (const one of got) {
      const name = `${one.age}-${one.id}.${lang}`, bad = s => faults.push(`${name}: ${s}`), lesson = list(`ministry/data/${one.age}-${one.id}.${lang}.js`), bare = s => s.replace(/\s*\(?\[[^\]]*\]\)?/g, '').replace(/\s+/g, ' ').trim();
      const source = letters(read(`content-review/children-youth/${one.age}-${one.id}.${lang}.txt`)), parts = [...lesson.doctrine, ...lesson.explanation.map(x => x[1]), ...lesson.discussion.map(x => x[1])].map(letters), verse = raw(one.verse);
      const terms = more.filter(x => x.lessons.includes(one.id)), title = bare(lesson.title.replace(/[[\]]/g, ''));
      for (const kind of SHEETS) {
        const x = one[kind]; count++; if (!x) { bad(`${kind} was not printed`); continue; }
        if (!x.heads.length || x.heads.some(h => h !== title) || x.subs.some(s => !s.includes(`${one.age}-${one.id}`))) bad(`${kind} has the heading ${x.heads[0]}`);
        const others = (x.text.match(/\b(?:LE|BA|RT)-[FTJLR]\d\d\b/g) || []).filter(c => c !== `${one.age}-${one.id}`); if (others.length) bad(`${kind} names ${others[0]}`);
        if (/undefined|NaN|\[object/.test(x.text)) bad(`${kind} prints a word of the program`);
      }
      if (faults.length > 40) break;
      // A word and its clue: from the quiz, from a word the course explains for this lesson, or a sentence with the word left out.
      const check = (kind, word, clue) => {
        const w = letters(word), full = letters(clue.replace(/_{3,}/g, word));
        const quiz = lesson.quiz.some(q => letters(q.choices[q.correct]) === w && letters(q.q) === letters(clue)), term = terms.some(t => letters(t.word) === w && letters(t.meaning) === letters(clue));
        if (!quiz && !term && !(clue.includes('_____') && (source.includes(full) || verse.includes(raw(clue.replace(/ \([^()]*\)$/, '').replace(/_{3,}/g, word))) || parts.some(p => p.includes(full))))) bad(`${kind}: ${word} = ${clue}`);
        if (new RegExp(`(?<!\\p{L})${word}(?!\\p{L})`, 'iu').test(clue)) bad(`${kind}: the clue gives the answer ${word}`);
      };
      const pairs = one.bingo.items.map(s => [s.slice(0, s.indexOf(':')), s.slice(s.indexOf(':') + 2)]); if (pairs.length < 9) bad(`bingo has ${pairs.length} words`);
      pairs.forEach(([a, b]) => check('bingo', a, b)); const known = new Set(pairs.map(p => p[0]));
      if (one.bingo.cells.length !== 54 || one.bingo.cells.some(c => !known.has(c))) bad('a bingo card holds a word that the leader does not read');
      const key = one.crossword.items.map(s => s.split(': ').at(-1)), clues = one.crossword.first.clues.map(s => s.replace(/ \(\d+\)$/, '')); // "3. clue"
      if (key.length < 5 || key.length !== clues.length) bad(`crossword: ${key.length} answers, ${clues.length} clues`);
      if (one.crossword.first.letters) bad('the crossword to fill in shows letters');
      for (const s of one.crossword.items) { const no = s.split('.')[0], word = s.split(': ').at(-1), at = clues.filter(c => c.startsWith(`${no}. `)).map(c => c.slice(no.length + 2)); if (!at.some(c => { const n = faults.length; check('crossword', word, c); const ok = faults.length === n; faults.length = n; return ok; })) bad(`crossword: no true clue for ${word}`); }
      const said = one.teaching.cards.map(letters);
      for (const s of [...lesson.doctrine, ...lesson.discussion.map(x => x[0]), ...lesson.discussion.map(x => x[1]), ...lesson.application]) if (!said.some(c => c.includes(letters(s)))) bad(`teaching cards without: ${s.slice(0, 60)}`);
      // How to use the sheet stands on the sheet itself: for the children, and for the leader on the leader's page.
      if (one.told.bingo < 7 || one.told.crossword < 3 || one.told.teaching < 4) bad(`instructions are missing: ${JSON.stringify(one.told)}`);
      const refs = [...lesson.doctrine, ...lesson.discussion.map(x => x[0]), ...lesson.discussion.map(x => x[1]), ...lesson.application].join().match(/\[[^\]]+\]/g) || [];
      if (one.refs < refs.length) bad(`teaching cards show ${one.refs} Bible references of ${refs.length}`);
      if (!one.record.lines[1].includes(`${one.age}-${one.id}`)) bad('the class record has no lesson on its first line');
      // Two lessons one after another: the paper is another paper.
      for (const [kind, now] of [['bingo', [...known].sort().join()], ['teaching', one.teaching.cards.join()]]) { if (before[kind] === now) bad(`${kind} is the same as for the lesson before`); before[kind] = now; }
    }
    assert.ok(course.lessons.length);
  }));
  assert.deepEqual(faults.slice(0, 12), []);
  console.log(`PASS ${count} sheets: bingo, crossword, teaching cards and class record of 335 lessons in three languages, compared with the source`);

  // Without a lesson nothing is guessed: the teacher is asked to choose. An empty class record needs no lesson.
  const page = await open('en'); await page.locator('#view [data-sheet=bingo]').waitFor();
  assert.equal(await page.locator('[data-of-lesson]').inputValue(), '');
  for (const kind of ['bingo', 'crossword', 'teaching']) { await page.locator(`[data-sheet=${kind}]`).click(); assert.equal(await page.locator('[data-note]').textContent(), 'Choose a lesson.'); }
  assert.equal(await printed(page), 0);
  await page.locator('[data-sheet=record]').click(); await page.waitForFunction(() => window.sheets.length === 1);
  // The lesson that was open is the one chosen, for each age group.
  for (const [age, id] of [['LE', 'F09'], ['BA', 'T05'], ['RT', 'R12']]) {
    await page.evaluate(h => { location.hash = h; }, `#/teach/children/${age}/${id}`); await page.locator(`#view .mh[data-age=${age}] [data-tools]`).waitFor();
    await page.locator(`#view .mh-nav a[href="#/teach/children/resources/${age}"]`).click(); await page.locator('#view [data-of-lesson]').waitFor();
    assert.deepEqual([await page.locator('[data-of-age]').inputValue(), await page.locator('[data-of-lesson]').inputValue()], [age, id]);
  }
  // Another lesson chosen while the first one is still loading: the first one is not printed.
  await page.evaluate(() => { window.sheets.length = 0; });
  await page.evaluate(() => { const l = document.querySelector('[data-of-lesson]'); l.value = 'J09'; document.querySelector('[data-sheet=teaching]').click(); l.value = 'J10'; });
  await page.waitForFunction(() => !document.querySelector('[data-sheet=teaching]').disabled); assert.equal(await printed(page), 0);
  await page.locator('[data-sheet=teaching]').click(); await page.waitForFunction(() => window.sheets.length === 1);
  assert.match(await page.evaluate(() => window.sheets[0].textContent), /RT-J10/);
  await page.close(); assert.deepEqual(errors, []);
  console.log('PASS the lesson is asked for, remembered, and never mixed with another');
} finally { await browser.close(); await server.close(); }
